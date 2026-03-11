// ============================================================
// WARRIOR TYPE DEFINITIONS
// Roman-themed warrior classes
// ============================================================

const WARRIOR_TYPES = {
    legionary: {
        name: 'Legionary',
        description: 'Standard Roman foot soldier. Balanced stats.',
        cost: 50,
        maxHp: 100,
        attack: 15,
        defense: 10,
        speed: 3,
        spriteColor: '#cc8833',
        shieldColor: '#884422',
        plumeColor: '#cc2222',
    },
    centurion: {
        name: 'Centurion',
        description: 'Elite commander. High attack and defense.',
        cost: 150,
        maxHp: 150,
        attack: 25,
        defense: 18,
        speed: 2.5,
        spriteColor: '#ddaa44',
        shieldColor: '#996633',
        plumeColor: '#ff4444',
    },
    velite: {
        name: 'Velite',
        description: 'Light skirmisher. Fast but fragile.',
        cost: 75,
        maxHp: 60,
        attack: 20,
        defense: 5,
        speed: 5,
        spriteColor: '#aa7733',
        shieldColor: '#776644',
        plumeColor: '#ffffff',
    },
    praetorian: {
        name: 'Praetorian',
        description: 'Imperial guard. Highest defense.',
        cost: 250,
        maxHp: 200,
        attack: 20,
        defense: 30,
        speed: 2,
        spriteColor: '#eebb55',
        shieldColor: '#bb7744',
        plumeColor: '#8822cc',
    },
    sagittarius: {
        name: 'Sagittarius',
        description: 'Roman archer. Ranged attacks.',
        cost: 100,
        maxHp: 70,
        attack: 22,
        defense: 6,
        speed: 3.5,
        spriteColor: '#997744',
        shieldColor: '#665533',
        plumeColor: '#44aa44',
    },
};

// Warrior pixel art sprites
const WarriorSprites = {
    draw(x, y, type, facing, frame) {
        const pr = PixelRenderer;
        const def = WARRIOR_TYPES[type];
        if (!def) return;

        const f = facing || 'right';
        const animFrame = frame || 0;
        const bobY = Math.sin(animFrame * 0.1) * 2;

        // Shadow
        pr.ctx.globalAlpha = 0.3;
        pr.drawRect(x + 4, y + 28, 24, 4, '#000');
        pr.ctx.globalAlpha = 1;

        // Body / armor
        pr.drawRect(x + 10, y + 12 + bobY, 12, 12, def.spriteColor);
        // Armor detail lines
        pr.drawRect(x + 10, y + 16 + bobY, 12, 1, '#000000');
        pr.drawRect(x + 15, y + 12 + bobY, 1, 12, '#000000');

        // Legs
        pr.drawRect(x + 11, y + 24 + bobY, 4, 6, '#8b6914');
        pr.drawRect(x + 17, y + 24 + bobY, 4, 6, '#8b6914');
        // Sandals
        pr.drawRect(x + 10, y + 29 + bobY, 6, 2, '#5a3a0a');
        pr.drawRect(x + 16, y + 29 + bobY, 6, 2, '#5a3a0a');

        // Head
        pr.drawRect(x + 11, y + 4 + bobY, 10, 10, COLORS.ROMAN_SKIN);
        // Eyes
        const eyeX = f === 'right' ? x + 17 : x + 13;
        pr.drawPixel(eyeX, y + 7 + bobY, 2, '#222');
        pr.drawPixel(eyeX + 3, y + 7 + bobY, 2, '#222');

        // Helmet
        pr.drawRect(x + 9, y + 2 + bobY, 14, 5, def.spriteColor);
        pr.drawRect(x + 10, y + 1 + bobY, 12, 2, def.spriteColor);
        // Helmet plume
        pr.drawRect(x + 13, y - 2 + bobY, 6, 4, def.plumeColor);
        pr.drawRect(x + 14, y - 4 + bobY, 4, 3, def.plumeColor);
        // Nose guard
        pr.drawRect(x + 15, y + 6 + bobY, 2, 4, def.spriteColor);

        // Shield (left side)
        if (type !== 'sagittarius') {
            const shieldX = f === 'right' ? x + 2 : x + 22;
            pr.drawRect(shieldX, y + 10 + bobY, 8, 14, def.shieldColor);
            pr.drawRect(shieldX + 1, y + 11 + bobY, 6, 12, '#aa6633');
            // Shield boss
            pr.drawRect(shieldX + 2, y + 14 + bobY, 4, 4, '#ccaa66');
            pr.drawPixel(shieldX + 3, y + 15 + bobY, 2, '#eedd88');
        }

        // Weapon (right side)
        const weapX = f === 'right' ? x + 22 : x + 4;
        if (type === 'sagittarius') {
            // Bow
            pr.drawRect(weapX, y + 6 + bobY, 2, 20, '#8b6914');
            pr.drawLine(weapX + 1, y + 6 + bobY, weapX + 1, y + 26 + bobY, '#ddd', 1);
            // Arrow
            pr.drawRect(weapX + 2, y + 14 + bobY, 8, 1, '#8b6914');
            pr.drawPixel(weapX + 10, y + 13 + bobY, 2, '#999');
        } else {
            // Sword / Gladius
            pr.drawRect(weapX + 2, y + 4 + bobY, 2, 16, '#cccccc');
            pr.drawRect(weapX, y + 8 + bobY, 6, 2, '#aa8844');
            // Sword tip
            pr.drawPixel(weapX + 2, y + 2 + bobY, 2, '#dddddd');
        }
    },

    drawMini(x, y, type) {
        const pr = PixelRenderer;
        const def = WARRIOR_TYPES[type];
        if (!def) return;

        // Simplified mini warrior (8x12 pixels)
        pr.drawRect(x + 2, y, 4, 3, def.spriteColor); // helmet
        pr.drawRect(x + 1, y + 2, 6, 2, COLORS.ROMAN_SKIN); // head
        pr.drawRect(x + 1, y + 4, 6, 4, def.spriteColor); // body
        pr.drawRect(x + 1, y + 8, 2, 3, '#8b6914'); // legs
        pr.drawRect(x + 5, y + 8, 2, 3, '#8b6914');
        pr.drawRect(x + 3, y - 1, 2, 2, def.plumeColor); // plume
    },

    // Draw warrior in adventure/battle mode (larger)
    drawBattle(x, y, type, hp, maxHp, isAttacking, frame) {
        // Draw the regular sprite scaled up
        this.draw(x, y, type, 'right', frame);

        // Health bar above
        PixelRenderer.drawHealthBar(x, y - 8, 32, 4, hp, maxHp);

        // Attack animation flash
        if (isAttacking) {
            PixelRenderer.ctx.globalAlpha = 0.4;
            PixelRenderer.drawRect(x, y, 32, 32, '#ffffff');
            PixelRenderer.ctx.globalAlpha = 1;
        }
    },
};
