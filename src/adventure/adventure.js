// ============================================================
// ADVENTURE MODE
// D&D-themed adventure with branching paths and combat
// ============================================================

const Adventure = {
    // States: 'map', 'selecting_warriors', 'battle', 'victory', 'defeat'
    state: 'map',
    selectedLevel: null,
    battleState: null,
    selectedWarriors: [],
    maxWarriors: 3,
    animFrame: 0,
    mapScrollY: 0,

    update(dt) {
        this.animFrame += dt * 0.06;

        if (this.state === 'map') {
            this.updateMap(dt);
        } else if (this.state === 'selecting_warriors') {
            this.updateWarriorSelection(dt);
        } else if (this.state === 'battle') {
            this.updateBattle(dt);
        } else if (this.state === 'victory') {
            this.updateVictory(dt);
        } else if (this.state === 'defeat') {
            this.updateDefeat(dt);
        }
    },

    updateMap(dt) {
        // Check for level node clicks
        if (Input.mouseClicked) {
            for (const level of ADVENTURE_LEVELS) {
                const isUnlocked = GameState.adventureProgress.unlockedLevels.includes(level.id);
                if (!isUnlocked) continue;

                const px = level.position.x - 20;
                const py = level.position.y - 20 - this.mapScrollY;
                const size = 40;

                if (Input.mouseX >= px && Input.mouseX <= px + size &&
                    Input.mouseY >= py && Input.mouseY <= py + size) {
                    this.selectedLevel = level;
                    this.state = 'selecting_warriors';
                    this.selectedWarriors = [];
                    break;
                }
            }
        }

        // Scroll map
        if (Input.keys['ArrowUp']) this.mapScrollY = Math.max(-100, this.mapScrollY - 3);
        if (Input.keys['ArrowDown']) this.mapScrollY = Math.min(200, this.mapScrollY + 3);
    },

    updateWarriorSelection(dt) {
        if (Input.keysPressed['Escape']) {
            this.state = 'map';
            this.selectedLevel = null;
            return;
        }

        // Handle warrior selection clicks
        if (Input.mouseClicked) {
            const startY = 180;
            const cardH = 45;
            const startX = 140;
            const cardW = 360;

            for (let i = 0; i < GameState.warriors.length; i++) {
                const cy = startY + i * (cardH + 5);
                if (Input.mouseX >= startX && Input.mouseX <= startX + cardW &&
                    Input.mouseY >= cy && Input.mouseY <= cy + cardH) {

                    const warrior = GameState.warriors[i];
                    const idx = this.selectedWarriors.indexOf(warrior);
                    if (idx !== -1) {
                        this.selectedWarriors.splice(idx, 1);
                    } else if (this.selectedWarriors.length < this.maxWarriors) {
                        this.selectedWarriors.push(warrior);
                    }
                    break;
                }
            }

            // Start battle button
            if (this.selectedWarriors.length > 0) {
                const btnX = 240;
                const btnY = CANVAS_HEIGHT - 60;
                if (Input.mouseX >= btnX && Input.mouseX <= btnX + 160 &&
                    Input.mouseY >= btnY && Input.mouseY <= btnY + 40) {
                    this.startBattle();
                }
            }
        }
    },

    startBattle() {
        if (!this.selectedLevel || this.selectedWarriors.length === 0) return;

        // Create battle state
        const enemies = [];
        for (const enemyGroup of this.selectedLevel.enemies) {
            const def = ENEMY_TYPES[enemyGroup.type];
            for (let i = 0; i < enemyGroup.count; i++) {
                enemies.push({
                    type: enemyGroup.type,
                    name: def.name,
                    hp: def.maxHp,
                    maxHp: def.maxHp,
                    attack: def.attack,
                    defense: def.defense,
                    isAttacking: false,
                    attackTimer: 0,
                    deathTimer: 0,
                    alive: true,
                });
            }
        }

        this.battleState = {
            warriors: this.selectedWarriors.map(w => ({
                ...w,
                isAttacking: false,
                attackTimer: 0,
                battleHp: w.hp,
            })),
            enemies: enemies,
            turnTimer: 0,
            currentTurn: 'warriors',
            currentAttacker: 0,
            battleLog: ['Battle begins!'],
            phase: 'fighting', // 'fighting', 'won', 'lost'
        };

        this.state = 'battle';
    },

    updateBattle(dt) {
        if (!this.battleState) return;
        const dtSec = dt / 1000;
        const bs = this.battleState;

        if (bs.phase !== 'fighting') {
            // Wait for click to proceed
            if (Input.mouseClicked) {
                if (bs.phase === 'won') {
                    this.handleVictory();
                } else {
                    this.state = 'map';
                    this.battleState = null;
                }
            }
            return;
        }

        bs.turnTimer += dtSec;

        // Auto-battle with turn timer
        if (bs.turnTimer >= 1.0) {
            bs.turnTimer = 0;

            if (bs.currentTurn === 'warriors') {
                // Warrior attacks
                const aliveWarriors = bs.warriors.filter(w => w.battleHp > 0);
                const aliveEnemies = bs.enemies.filter(e => e.alive);

                if (aliveWarriors.length > 0 && aliveEnemies.length > 0) {
                    const attacker = aliveWarriors[bs.currentAttacker % aliveWarriors.length];
                    const target = aliveEnemies[0]; // Focus fire on first enemy

                    // Calculate damage
                    let damage = Math.max(1, attacker.attack - target.defense);

                    // Power-up bonus
                    if (GameState.hasPowerUp('attack_boost')) {
                        damage = Math.floor(damage * 1.5);
                    }

                    // Add some randomness
                    damage = Math.floor(damage * (0.8 + Math.random() * 0.4));

                    target.hp -= damage;
                    attacker.isAttacking = true;
                    setTimeout(() => { attacker.isAttacking = false; }, 300);

                    bs.battleLog.push(attacker.name + ' hits ' + target.name + ' for ' + damage + ' damage!');

                    // Particles
                    GameState.addParticles(
                        CANVAS_WIDTH * 0.65 + Math.random() * 40,
                        180 + Math.random() * 40,
                        5, COLORS.DAMAGE, 30
                    );

                    if (target.hp <= 0) {
                        target.alive = false;
                        target.hp = 0;
                        bs.battleLog.push(target.name + ' defeated!');
                        GameState.addParticles(
                            CANVAS_WIDTH * 0.65 + 16,
                            200, 12, '#ffcc00', 50
                        );
                    }

                    bs.currentAttacker++;
                }

                // Check if all enemies dead
                if (aliveEnemies.filter(e => e.alive).length === 0 ||
                    bs.enemies.every(e => !e.alive)) {
                    bs.phase = 'won';
                    bs.battleLog.push('VICTORY!');
                } else {
                    bs.currentTurn = 'enemies';
                    bs.currentAttacker = 0;
                }
            } else {
                // Enemy attacks
                const aliveWarriors = bs.warriors.filter(w => w.battleHp > 0);
                const aliveEnemies = bs.enemies.filter(e => e.alive);

                if (aliveEnemies.length > 0 && aliveWarriors.length > 0) {
                    const attacker = aliveEnemies[bs.currentAttacker % aliveEnemies.length];
                    const target = aliveWarriors[Math.floor(Math.random() * aliveWarriors.length)];

                    let damage = Math.max(1, attacker.attack - target.defense);

                    // Shield power-up
                    if (GameState.hasPowerUp('shield')) {
                        damage = Math.floor(damage * 0.5);
                    }

                    damage = Math.floor(damage * (0.8 + Math.random() * 0.4));
                    target.battleHp -= damage;
                    attacker.isAttacking = true;
                    setTimeout(() => { attacker.isAttacking = false; }, 300);

                    bs.battleLog.push(attacker.name + ' hits ' + target.name + ' for ' + damage + '!');

                    GameState.addParticles(
                        CANVAS_WIDTH * 0.2 + Math.random() * 40,
                        180 + Math.random() * 40,
                        5, COLORS.DAMAGE, 30
                    );

                    if (target.battleHp <= 0) {
                        target.battleHp = 0;
                        bs.battleLog.push(target.name + ' has fallen!');
                    }

                    bs.currentAttacker++;
                }

                // Check if all warriors dead
                if (aliveWarriors.filter(w => w.battleHp > 0).length === 0 ||
                    bs.warriors.every(w => w.battleHp <= 0)) {
                    bs.phase = 'lost';
                    bs.battleLog.push('DEFEAT...');
                } else {
                    bs.currentTurn = 'warriors';
                    bs.currentAttacker = 0;
                }
            }
        }
    },

    handleVictory() {
        const level = this.selectedLevel;
        if (!level) return;

        // Mark level as completed
        if (!GameState.adventureProgress.completedLevels.includes(level.id)) {
            GameState.adventureProgress.completedLevels.push(level.id);
        }

        // Unlock branch levels
        for (const branchId of level.branches) {
            if (!GameState.adventureProgress.unlockedLevels.includes(branchId)) {
                GameState.adventureProgress.unlockedLevels.push(branchId);
            }
        }

        // Give rewards
        GameState.gold += level.reward.gold;
        GameState.fuel += Math.floor(level.reward.gold * 0.1);

        // Heal warriors and give XP
        for (const warrior of this.battleState.warriors) {
            const realWarrior = GameState.warriors.find(w => w.id === warrior.id);
            if (realWarrior) {
                realWarrior.hp = Math.min(realWarrior.maxHp, warrior.battleHp > 0 ? warrior.battleHp + 20 : Math.floor(realWarrior.maxHp * 0.3));
                realWarrior.xp += level.reward.xp;

                // Level up check
                const xpNeeded = realWarrior.level * 100;
                if (realWarrior.xp >= xpNeeded) {
                    realWarrior.xp -= xpNeeded;
                    realWarrior.level++;
                    realWarrior.maxHp += 15;
                    realWarrior.hp = realWarrior.maxHp;
                    realWarrior.attack += 3;
                    realWarrior.defense += 2;
                    GameState.addNotification(realWarrior.name + ' leveled up to ' + realWarrior.level + '!', COLORS.XP);
                }
            }
        }

        GameState.addNotification('Level complete! +' + level.reward.gold + ' gold', COLORS.GOLD);

        this.state = 'map';
        this.battleState = null;
        this.selectedLevel = null;
    },

    draw() {
        if (this.state === 'map') {
            this.drawMap();
        } else if (this.state === 'selecting_warriors') {
            this.drawWarriorSelection();
        } else if (this.state === 'battle') {
            this.drawBattle();
        }
    },

    drawMap() {
        const pr = PixelRenderer;

        // Background
        pr.drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, '#1a1a2e');

        // Title
        pr.drawText('ADVENTURE MAP', CANVAS_WIDTH / 2, 8, COLORS.GOLD, 18, 'center');
        pr.drawText('Click a level node to begin!', CANVAS_WIDTH / 2, 30, '#888', 11, 'center');

        // Draw connections between levels first
        for (const level of ADVENTURE_LEVELS) {
            for (const branchId of level.branches) {
                const target = ADVENTURE_LEVELS.find(l => l.id === branchId);
                if (!target) continue;

                const isUnlocked = GameState.adventureProgress.unlockedLevels.includes(branchId);
                const color = isUnlocked ? '#555577' : '#333344';

                pr.drawLine(
                    level.position.x, level.position.y - this.mapScrollY,
                    target.position.x, target.position.y - this.mapScrollY,
                    color, 2
                );
            }
        }

        // Draw level nodes
        for (const level of ADVENTURE_LEVELS) {
            const isUnlocked = GameState.adventureProgress.unlockedLevels.includes(level.id);
            const isCompleted = GameState.adventureProgress.completedLevels.includes(level.id);
            const px = level.position.x;
            const py = level.position.y - this.mapScrollY;

            // Node circle
            const nodeSize = 18;
            let nodeColor;
            if (isCompleted) {
                nodeColor = COLORS.PATH_COMPLETED;
            } else if (isUnlocked) {
                nodeColor = level.id === ADVENTURE_LEVELS.length - 1 ? COLORS.PATH_BOSS : COLORS.PATH_NORMAL;
            } else {
                nodeColor = COLORS.PATH_LOCKED;
            }

            // Draw node
            pr.drawRect(px - nodeSize, py - nodeSize, nodeSize * 2, nodeSize * 2, nodeColor);
            pr.drawRectOutline(px - nodeSize, py - nodeSize, nodeSize * 2, nodeSize * 2,
                isCompleted ? '#88ff88' : (isUnlocked ? '#ffcc00' : '#444'), 2);

            // Level number
            pr.drawText(level.id.toString(), px, py - 5, '#fff', 14, 'center');

            // Level name
            pr.drawText(level.name, px, py + nodeSize + 4, isUnlocked ? '#ddd' : '#555', 10, 'center');

            // Completion star
            if (isCompleted) {
                pr.drawText('*', px + nodeSize - 4, py - nodeSize - 2, COLORS.GOLD, 14);
            }

            // Hover info
            if (isUnlocked &&
                Input.mouseX >= px - nodeSize && Input.mouseX <= px + nodeSize &&
                Input.mouseY >= py - nodeSize && Input.mouseY <= py + nodeSize) {
                // Tooltip
                const tw = 180;
                const th = 60;
                const tx = Math.min(px + nodeSize + 5, CANVAS_WIDTH - tw - 5);
                const ty = py - th / 2;

                pr.drawRect(tx, ty, tw, th, 'rgba(0,0,0,0.9)');
                pr.drawRectOutline(tx, ty, tw, th, COLORS.GOLD, 1);
                pr.drawText(level.name, tx + 4, ty + 4, COLORS.GOLD, 12);
                pr.drawText(level.description, tx + 4, ty + 20, '#aaa', 9);
                pr.drawText('Reward: ' + level.reward.gold + 'g, ' + level.reward.xp + 'xp', tx + 4, ty + 40, '#8f8', 10);
            }

            // Pulsing glow for unlocked, not-completed levels
            if (isUnlocked && !isCompleted) {
                const glowAlpha = 0.15 + Math.sin(this.animFrame * 0.05) * 0.1;
                pr.ctx.globalAlpha = glowAlpha;
                pr.drawRect(px - nodeSize - 4, py - nodeSize - 4, nodeSize * 2 + 8, nodeSize * 2 + 8, '#ffcc00');
                pr.ctx.globalAlpha = 1;
            }
        }

        // Scroll indicators
        if (this.mapScrollY > -100) {
            pr.drawText('[UP] Scroll up', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 30, '#555', 10, 'center');
        }
        if (this.mapScrollY < 200) {
            pr.drawText('[DOWN] Scroll down', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 16, '#555', 10, 'center');
        }
    },

    drawWarriorSelection() {
        const pr = PixelRenderer;
        const level = this.selectedLevel;
        if (!level) return;

        pr.drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 'rgba(20,20,40,0.95)');

        // Level info
        pr.drawText(level.name, CANVAS_WIDTH / 2, 20, COLORS.GOLD, 18, 'center');
        pr.drawText(level.description, CANVAS_WIDTH / 2, 45, '#aaa', 11, 'center');

        // Enemy preview
        pr.drawText('Enemies:', 20, 70, '#ff6666', 13);
        let ex = 30;
        for (const enemyGroup of level.enemies) {
            const def = ENEMY_TYPES[enemyGroup.type];
            pr.drawText(def.name + ' x' + enemyGroup.count, ex, 90, '#ccc', 11);
            ex += 140;
        }

        // Divider
        pr.drawLine(20, 115, CANVAS_WIDTH - 20, 115, '#444', 1);

        // Warrior selection
        pr.drawText('Select Warriors (max ' + this.maxWarriors + '):', 20, 125, COLORS.GOLD, 13);
        pr.drawText('Selected: ' + this.selectedWarriors.length + '/' + this.maxWarriors, CANVAS_WIDTH - 20, 125, '#aaa', 11, 'right');

        if (GameState.warriors.length === 0) {
            pr.drawText('No warriors available! Recruit some first.', CANVAS_WIDTH / 2, 200, '#888', 14, 'center');
        }

        const startY = 180;
        const cardH = 45;
        const startX = 140;
        const cardW = 360;

        for (let i = 0; i < GameState.warriors.length; i++) {
            const warrior = GameState.warriors[i];
            const cy = startY + i * (cardH + 5);
            const isSelected = this.selectedWarriors.includes(warrior);
            const isHovered = Input.mouseX >= startX && Input.mouseX <= startX + cardW &&
                              Input.mouseY >= cy && Input.mouseY <= cy + cardH;

            // Card
            pr.drawRect(startX, cy, cardW, cardH, isSelected ? '#334433' : (isHovered ? '#333355' : '#222244'));
            pr.drawRectOutline(startX, cy, cardW, cardH, isSelected ? '#44ff44' : (isHovered ? '#ffcc00' : '#444'), 1);

            // Warrior info
            WarriorSprites.drawMini(startX + 8, cy + 8, warrior.type);
            pr.drawText(warrior.name + ' Lv' + warrior.level, startX + 30, cy + 6, isSelected ? '#44ff44' : '#ddd', 12);
            pr.drawText('HP:' + warrior.hp + '/' + warrior.maxHp + '  ATK:' + warrior.attack + '  DEF:' + warrior.defense, startX + 30, cy + 22, '#888', 10);

            // Health bar
            pr.drawHealthBar(startX + 260, cy + 8, 80, 5, warrior.hp, warrior.maxHp);

            if (isSelected) {
                pr.drawText('SELECTED', startX + 280, cy + 28, '#44ff44', 10);
            }
        }

        // Start battle button
        if (this.selectedWarriors.length > 0) {
            const btnX = 240;
            const btnY = CANVAS_HEIGHT - 60;
            const isHovered = Input.mouseX >= btnX && Input.mouseX <= btnX + 160 &&
                              Input.mouseY >= btnY && Input.mouseY <= btnY + 40;

            pr.drawRect(btnX, btnY, 160, 40, isHovered ? '#553300' : '#442200');
            pr.drawRectOutline(btnX, btnY, 160, 40, COLORS.GOLD, 2);
            pr.drawText('START BATTLE', btnX + 80, btnY + 12, COLORS.GOLD, 14, 'center');
        }

        // Back button
        pr.drawText('[ESC] Back to Map', 20, CANVAS_HEIGHT - 20, '#666', 10);
    },

    drawBattle() {
        const pr = PixelRenderer;
        const bs = this.battleState;
        if (!bs) return;

        // Battle background
        const level = this.selectedLevel;
        pr.drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, level ? level.bgColor : '#1a1a2a');

        // Draw ground
        pr.drawRect(0, CANVAS_HEIGHT * 0.6, CANVAS_WIDTH, CANVAS_HEIGHT * 0.4, '#333322');
        for (let i = 0; i < 20; i++) {
            pr.drawPixel(
                Math.random() * CANVAS_WIDTH,
                CANVAS_HEIGHT * 0.6 + Math.random() * CANVAS_HEIGHT * 0.4,
                2, '#444433'
            );
        }

        // Title bar
        pr.drawRect(0, 0, CANVAS_WIDTH, 30, 'rgba(0,0,0,0.7)');
        pr.drawText(level ? level.name : 'Battle', CANVAS_WIDTH / 2, 8, COLORS.GOLD, 14, 'center');

        // Draw warriors (left side)
        pr.drawText('YOUR WARRIORS', 80, 50, '#88aaff', 11, 'center');
        for (let i = 0; i < bs.warriors.length; i++) {
            const w = bs.warriors[i];
            const wx = 40 + (i % 2) * 70;
            const wy = 80 + Math.floor(i / 2) * 80;

            if (w.battleHp > 0) {
                WarriorSprites.drawBattle(wx, wy, w.type, w.battleHp, w.maxHp, w.isAttacking, this.animFrame);
                pr.drawText(w.name, wx, wy + 36, '#aaa', 9);
            } else {
                // Dead warrior
                pr.ctx.globalAlpha = 0.4;
                WarriorSprites.drawBattle(wx, wy, w.type, 0, w.maxHp, false, this.animFrame);
                pr.ctx.globalAlpha = 1;
                pr.drawText('FALLEN', wx + 4, wy + 12, '#ff4444', 10);
            }
        }

        // VS indicator
        pr.drawText('VS', CANVAS_WIDTH / 2, 140, '#ff4444', 20, 'center');

        // Draw enemies (right side)
        pr.drawText('ENEMIES', CANVAS_WIDTH - 100, 50, '#ff6666', 11, 'center');
        for (let i = 0; i < bs.enemies.length; i++) {
            const e = bs.enemies[i];
            const ex = CANVAS_WIDTH - 140 + (i % 2) * 70;
            const ey = 80 + Math.floor(i / 2) * 80;

            if (e.alive) {
                EnemySprites.draw(ex, ey, e.type, e.hp, e.maxHp, this.animFrame);
                pr.drawText(e.name, ex, ey + 36, '#aaa', 9);
            } else {
                pr.ctx.globalAlpha = 0.3;
                EnemySprites.draw(ex, ey, e.type, 0, e.maxHp, this.animFrame);
                pr.ctx.globalAlpha = 1;
                pr.drawText('DEAD', ex + 8, ey + 12, '#888', 10);
            }
        }

        // Turn indicator
        const turnText = bs.currentTurn === 'warriors' ? "Warriors' Turn" : "Enemies' Turn";
        const turnColor = bs.currentTurn === 'warriors' ? '#88aaff' : '#ff6666';
        pr.drawRect(CANVAS_WIDTH / 2 - 80, 170, 160, 20, 'rgba(0,0,0,0.7)');
        pr.drawText(turnText, CANVAS_WIDTH / 2, 173, turnColor, 12, 'center');

        // Battle log
        pr.drawRect(10, CANVAS_HEIGHT - 120, CANVAS_WIDTH - 20, 110, 'rgba(0,0,0,0.8)');
        pr.drawRectOutline(10, CANVAS_HEIGHT - 120, CANVAS_WIDTH - 20, 110, '#444', 1);
        pr.drawText('Battle Log', 20, CANVAS_HEIGHT - 115, '#888', 10);

        const logStart = Math.max(0, bs.battleLog.length - 6);
        for (let i = logStart; i < bs.battleLog.length; i++) {
            const logY = CANVAS_HEIGHT - 100 + (i - logStart) * 15;
            const isVictory = bs.battleLog[i].includes('VICTORY');
            const isDefeat = bs.battleLog[i].includes('DEFEAT');
            const color = isVictory ? '#44ff44' : (isDefeat ? '#ff4444' : '#bbb');
            pr.drawText(bs.battleLog[i], 20, logY, color, 11);
        }

        // Victory/Defeat overlay
        if (bs.phase === 'won') {
            pr.drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 'rgba(0,40,0,0.6)');
            pr.drawText('VICTORY!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30, '#44ff44', 28, 'center');
            pr.drawText('+' + this.selectedLevel.reward.gold + ' gold  +' + this.selectedLevel.reward.xp + ' xp',
                CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10, COLORS.GOLD, 16, 'center');
            pr.drawText('Click to continue', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40, '#aaa', 12, 'center');
        } else if (bs.phase === 'lost') {
            pr.drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 'rgba(40,0,0,0.6)');
            pr.drawText('DEFEAT', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20, '#ff4444', 28, 'center');
            pr.drawText('Your warriors have fallen...', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 15, '#aaa', 14, 'center');
            pr.drawText('Click to return to map', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40, '#888', 12, 'center');
        }
    },

    updateVictory(dt) {},
    updateDefeat(dt) {},
};
