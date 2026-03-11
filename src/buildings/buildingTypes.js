// ============================================================
// BUILDING TYPE DEFINITIONS
// ============================================================

const BUILDING_TYPES = {
    warrior_camp: {
        name: 'Warrior Camp',
        description: 'Trains warriors over time. Higher levels train faster.',
        goldCost: 150,
        fuelCost: 0,
        sizeX: 2,
        sizeY: 2,
        color: COLORS.CAMP_PRIMARY,
        produces: 'warriors',
    },
    mine: {
        name: 'Gold Mine',
        description: 'Generates gold over time. +2 gold/sec per level.',
        goldCost: 100,
        fuelCost: 0,
        sizeX: 1,
        sizeY: 1,
        color: COLORS.MINE_PRIMARY,
        produces: 'gold',
    },
    oil_rig: {
        name: 'Oil Rig',
        description: 'Generates fuel over time. +1 fuel/sec per level.',
        goldCost: 200,
        fuelCost: 0,
        sizeX: 1,
        sizeY: 1,
        color: COLORS.OIL_PRIMARY,
        produces: 'fuel',
    },
};

// Pixel art definitions for buildings
const BUILDING_SPRITES = {
    warrior_camp: {
        draw(x, y, w, h, building) {
            const pr = PixelRenderer;
            // Base structure - wooden walls
            pr.drawRect(x + 2, y + h * 0.3, w - 4, h * 0.65, '#6b3a1f');
            pr.drawRect(x + 4, y + h * 0.35, w - 8, h * 0.55, '#8b5a2f');

            // Roof
            pr.drawRect(x, y + h * 0.2, w, 6, '#5a2a0f');
            pr.drawRect(x + 4, y + h * 0.12, w - 8, 6, '#6b3a1f');
            pr.drawRect(x + 8, y + h * 0.06, w - 16, 5, '#5a2a0f');

            // Door
            pr.drawRect(x + w * 0.35, y + h * 0.55, w * 0.3, h * 0.4, '#3a1a0a');
            pr.drawRect(x + w * 0.37, y + h * 0.57, w * 0.12, h * 0.36, '#4a2a1a');

            // Flag pole
            pr.drawRect(x + w * 0.75, y + 2, 2, h * 0.4, '#aaa');
            // Flag
            const flagWave = Math.sin(performance.now() / 300) * 2;
            pr.drawRect(x + w * 0.77, y + 4 + flagWave, 12, 8, COLORS.CAMP_FLAG);
            pr.drawRect(x + w * 0.77, y + 6 + flagWave, 10, 4, '#ff3333');

            // Sword decoration
            pr.drawRect(x + 8, y + h * 0.4, 2, 14, '#cccccc');
            pr.drawRect(x + 5, y + h * 0.48, 8, 2, '#cccccc');

            // Shield decoration
            pr.drawRect(x + w - 18, y + h * 0.38, 10, 12, COLORS.ROMAN_SHIELD);
            pr.drawRect(x + w - 16, y + h * 0.4, 6, 8, '#aa5533');

            // Level indicator
            if (building && building.level > 1) {
                pr.drawText('Lv' + building.level, x + 2, y + 2, COLORS.GOLD, 9);
            }
        }
    },

    mine: {
        draw(x, y, w, h, building) {
            const pr = PixelRenderer;
            // Mine entrance (cave)
            pr.drawRect(x + 2, y + h * 0.3, w - 4, h * 0.7, '#555566');
            pr.drawRect(x + 4, y + h * 0.35, w - 8, h * 0.6, '#444455');

            // Cave opening
            pr.drawRect(x + w * 0.25, y + h * 0.45, w * 0.5, h * 0.55, '#222233');
            pr.drawRect(x + w * 0.3, y + h * 0.5, w * 0.4, h * 0.45, '#111122');

            // Rock top
            pr.drawRect(x, y + h * 0.25, w, 4, '#666677');
            pr.drawRect(x + 3, y + h * 0.2, w - 6, 4, '#777788');
            pr.drawRect(x + 6, y + h * 0.15, w - 12, 4, '#666677');

            // Gold sparkles
            const sparkle = Math.sin(performance.now() / 500) > 0;
            if (sparkle) {
                pr.drawPixel(x + 8, y + h * 0.5, 3, COLORS.MINE_GOLD);
                pr.drawPixel(x + w - 12, y + h * 0.55, 2, COLORS.MINE_GOLD);
            }
            pr.drawPixel(x + w * 0.4, y + h * 0.6, 2, '#ddaa00');

            // Pickaxe
            pr.drawLine(x + 6, y + h * 0.3, x + 14, y + h * 0.45, '#8b6914', 2);
            pr.drawPixel(x + 4, y + h * 0.28, 3, '#999999');

            // Cart
            pr.drawRect(x + w * 0.55, y + h * 0.75, 10, 6, '#8b6914');
            pr.drawRect(x + w * 0.57, y + h * 0.72, 6, 4, COLORS.MINE_GOLD);
            pr.drawCircle(x + w * 0.58, y + h * 0.82, 2, '#555');
            pr.drawCircle(x + w * 0.68, y + h * 0.82, 2, '#555');

            if (building && building.level > 1) {
                pr.drawText('Lv' + building.level, x + 2, y + 2, COLORS.GOLD, 9);
            }
        }
    },

    oil_rig: {
        draw(x, y, w, h, building) {
            const pr = PixelRenderer;
            // Base platform
            pr.drawRect(x + 2, y + h * 0.7, w - 4, h * 0.3, '#444455');
            pr.drawRect(x + 4, y + h * 0.72, w - 8, h * 0.25, '#333344');

            // Derrick frame
            pr.drawRect(x + w * 0.4, y + 4, 3, h * 0.7, '#555566');
            pr.drawRect(x + w * 0.55, y + 4, 3, h * 0.7, '#555566');

            // Cross supports
            pr.drawLine(x + w * 0.4, y + h * 0.3, x + w * 0.58, y + h * 0.5, '#444455', 2);
            pr.drawLine(x + w * 0.58, y + h * 0.3, x + w * 0.4, y + h * 0.5, '#444455', 2);

            // Top
            pr.drawRect(x + w * 0.35, y + 2, w * 0.3, 4, '#666677');

            // Oil barrel
            pr.drawRect(x + 4, y + h * 0.6, 8, 10, '#222233');
            pr.drawRect(x + 5, y + h * 0.62, 6, 2, COLORS.OIL_BLUE);

            // Pump arm animation
            const pumpAngle = Math.sin(performance.now() / 800) * 0.3;
            const pumpY = y + h * 0.5 + pumpAngle * 10;
            pr.drawRect(x + w * 0.6, pumpY, 10, 3, '#777788');
            pr.drawCircle(x + w * 0.72, pumpY + 1, 3, '#888899');

            // Oil drip animation
            if (Math.sin(performance.now() / 400) > 0.5) {
                pr.drawPixel(x + w * 0.47, y + h * 0.65, 2, '#111122');
            }

            if (building && building.level > 1) {
                pr.drawText('Lv' + building.level, x + 2, y + 2, COLORS.GOLD, 9);
            }
        }
    },
};
