// ============================================================
// POWER-UP SYSTEM
// Temporary power-ups for combat advantages
// ============================================================

const POWERUP_TYPES = {
    attack_boost: {
        name: 'Battle Fury',
        description: '+50% attack damage for all warriors in combat.',
        goldCost: 100,
        duration: 60, // seconds
        color: '#ff4444',
    },
    shield: {
        name: 'Divine Shield',
        description: '-50% damage taken by warriors in combat.',
        goldCost: 120,
        duration: 60,
        color: '#4488ff',
    },
    gold_rush: {
        name: 'Gold Rush',
        description: '3x gold generation from mines.',
        goldCost: 80,
        duration: 45,
        color: '#ffcc00',
    },
    rapid_training: {
        name: 'Rapid Training',
        description: '2x faster warrior training at camps.',
        goldCost: 90,
        duration: 60,
        color: '#44ff44',
    },
    healing_aura: {
        name: 'Healing Aura',
        description: 'Gradually heal all warriors over time.',
        goldCost: 150,
        duration: 30,
        color: '#44ffaa',
    },
};

const PowerUpManager = {
    healTimer: 0,

    purchase(type) {
        const def = POWERUP_TYPES[type];
        if (!def) return false;
        if (GameState.gold < def.goldCost) return false;
        if (GameState.hasPowerUp(type)) return false;

        GameState.gold -= def.goldCost;

        GameState.activePowerUps.push({
            type: type,
            name: def.name,
            timer: def.duration,
            color: def.color,
        });

        GameState.addNotification(def.name + ' activated!', def.color);
        GameState.addParticles(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 15, def.color, 60);
        return true;
    },

    update(dt) {
        const dtSec = dt / 1000;

        // Gold Rush effect
        if (GameState.hasPowerUp('gold_rush')) {
            // Additional gold from mines (2x on top of normal)
            const mines = GameState.buildings.filter(b => b.type === 'mine');
            for (const mine of mines) {
                GameState.gold += RESOURCE_RATES.MINE_GOLD_PER_SEC * 2 * mine.level * dtSec;
            }
        }

        // Rapid Training effect
        if (GameState.hasPowerUp('rapid_training')) {
            const camps = GameState.buildings.filter(b => b.type === 'warrior_camp');
            for (const camp of camps) {
                camp.timer += dtSec; // Double the timer speed
            }
        }

        // Healing Aura effect
        if (GameState.hasPowerUp('healing_aura')) {
            this.healTimer += dtSec;
            if (this.healTimer >= 2) { // Heal every 2 seconds
                this.healTimer = 0;
                for (const warrior of GameState.warriors) {
                    if (warrior.hp < warrior.maxHp) {
                        warrior.hp = Math.min(warrior.maxHp, warrior.hp + 5);
                    }
                }
            }
        }
    },

    drawPowerUpScreen() {
        const pr = PixelRenderer;

        // Background
        pr.drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 'rgba(20,20,40,0.9)');

        // Title
        pr.drawText('POWER-UPS', CANVAS_WIDTH / 2, 20, COLORS.GOLD, 20, 'center');
        pr.drawText('Purchase temporary advantages!', CANVAS_WIDTH / 2, 45, '#aaa', 12, 'center');

        // Draw power-up cards
        const cardW = 280;
        const cardH = 70;
        const startX = (CANVAS_WIDTH - cardW) / 2;
        let idx = 0;

        for (const [type, def] of Object.entries(POWERUP_TYPES)) {
            const cy = 80 + idx * (cardH + 8);
            const isActive = GameState.hasPowerUp(type);
            const canAfford = GameState.gold >= def.goldCost;

            const isHovered = Input.mouseX >= startX && Input.mouseX <= startX + cardW &&
                              Input.mouseY >= cy && Input.mouseY <= cy + cardH;

            // Card background
            pr.drawRect(startX, cy, cardW, cardH,
                isActive ? '#223322' : (isHovered && canAfford ? '#333355' : '#222244'));
            pr.drawRectOutline(startX, cy, cardW, cardH,
                isActive ? '#44ff44' : (canAfford ? (isHovered ? '#ffcc00' : '#555577') : '#333344'), 1);

            // Power-up icon (colored square)
            pr.drawRect(startX + 8, cy + 8, 20, 20, def.color);
            pr.drawRectOutline(startX + 8, cy + 8, 20, 20, '#fff', 1);

            // Info
            pr.drawText(def.name + (isActive ? ' (ACTIVE)' : ''), startX + 36, cy + 6,
                isActive ? '#44ff44' : (canAfford ? '#fff' : '#666'), 13);
            pr.drawText(def.description, startX + 36, cy + 22, '#888', 9);
            pr.drawText('Cost: ' + def.goldCost + ' gold | Duration: ' + def.duration + 's',
                startX + 36, cy + 38, canAfford ? COLORS.GOLD : '#664400', 10);

            // Active timer
            if (isActive) {
                const activePu = GameState.activePowerUps.find(p => p.type === type);
                if (activePu) {
                    pr.drawText(Math.ceil(activePu.timer) + 's left', startX + cardW - 60, cy + 50, '#44ff44', 10);
                    // Timer bar
                    const puDef = POWERUP_TYPES[type];
                    const ratio = activePu.timer / puDef.duration;
                    pr.drawRect(startX + 8, cy + cardH - 6, (cardW - 16) * ratio, 4, def.color);
                }
            }

            // Handle click
            if (isHovered && canAfford && !isActive && Input.mouseClicked) {
                this.purchase(type);
            }

            idx++;
        }

        // Active power-ups summary
        if (GameState.activePowerUps.length > 0) {
            const summaryY = 80 + Object.keys(POWERUP_TYPES).length * (cardH + 8) + 10;
            pr.drawText('Active Power-Ups: ' + GameState.activePowerUps.length, CANVAS_WIDTH / 2, summaryY, '#44ff44', 13, 'center');
        }
    },
};
