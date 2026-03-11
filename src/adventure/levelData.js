// ============================================================
// ADVENTURE LEVEL DATA
// D&D-themed adventure levels with branching paths
// ============================================================

const ENEMY_TYPES = {
    goblin: {
        name: 'Goblin',
        maxHp: 40,
        attack: 8,
        defense: 3,
        speed: 4,
        color: COLORS.ENEMY_GOBLIN,
        xpReward: 15,
        goldReward: 10,
    },
    skeleton: {
        name: 'Skeleton',
        maxHp: 50,
        attack: 12,
        defense: 5,
        speed: 2,
        color: COLORS.ENEMY_SKELETON,
        xpReward: 20,
        goldReward: 15,
    },
    orc: {
        name: 'Orc Warrior',
        maxHp: 80,
        attack: 18,
        defense: 8,
        speed: 2.5,
        color: COLORS.ENEMY_ORC,
        xpReward: 30,
        goldReward: 25,
    },
    dark_mage: {
        name: 'Dark Mage',
        maxHp: 45,
        attack: 22,
        defense: 4,
        speed: 3,
        color: '#6622aa',
        xpReward: 35,
        goldReward: 30,
    },
    dragon_whelp: {
        name: 'Dragon Whelp',
        maxHp: 100,
        attack: 20,
        defense: 12,
        speed: 3.5,
        color: COLORS.ENEMY_DRAGON,
        xpReward: 50,
        goldReward: 40,
    },
    troll: {
        name: 'Cave Troll',
        maxHp: 120,
        attack: 15,
        defense: 15,
        speed: 1.5,
        color: '#558844',
        xpReward: 40,
        goldReward: 35,
    },
    lich: {
        name: 'Lich King',
        maxHp: 200,
        attack: 30,
        defense: 20,
        speed: 2,
        color: '#8844bb',
        xpReward: 100,
        goldReward: 80,
    },
    ancient_dragon: {
        name: 'Ancient Dragon',
        maxHp: 300,
        attack: 35,
        defense: 25,
        speed: 3,
        color: '#cc2222',
        xpReward: 150,
        goldReward: 120,
    },
};

const ADVENTURE_LEVELS = [
    // Level 0: Goblin Cave (Tutorial)
    {
        id: 0,
        name: 'Goblin Cave',
        description: 'A cave infested with goblins. Perfect for new warriors.',
        theme: 'cave',
        bgColor: '#2a2a1a',
        enemies: [
            { type: 'goblin', count: 2 },
        ],
        reward: { gold: 50, xp: 20 },
        branches: [1, 2], // Can go to level 1 or 2
        position: { x: 320, y: 520 },
    },
    // Level 1: Skeleton Crypt (Path A)
    {
        id: 1,
        name: 'Skeleton Crypt',
        description: 'An ancient crypt filled with undead warriors.',
        theme: 'crypt',
        bgColor: '#1a1a2a',
        enemies: [
            { type: 'skeleton', count: 3 },
        ],
        reward: { gold: 80, xp: 35 },
        branches: [3],
        position: { x: 200, y: 420 },
    },
    // Level 2: Dark Forest (Path B)
    {
        id: 2,
        name: 'Dark Forest',
        description: 'A treacherous forest with orc raiders.',
        theme: 'forest',
        bgColor: '#1a2a1a',
        enemies: [
            { type: 'goblin', count: 1 },
            { type: 'orc', count: 1 },
        ],
        reward: { gold: 70, xp: 30 },
        branches: [3, 4],
        position: { x: 440, y: 420 },
    },
    // Level 3: Mage Tower (Paths converge)
    {
        id: 3,
        name: 'Mage Tower',
        description: 'A tower occupied by dark mages.',
        theme: 'tower',
        bgColor: '#2a1a2a',
        enemies: [
            { type: 'dark_mage', count: 2 },
            { type: 'skeleton', count: 1 },
        ],
        reward: { gold: 120, xp: 50 },
        branches: [5, 6],
        position: { x: 280, y: 320 },
    },
    // Level 4: Troll Bridge (Path B continued)
    {
        id: 4,
        name: 'Troll Bridge',
        description: 'A bridge guarded by a massive cave troll.',
        theme: 'bridge',
        bgColor: '#2a2a2a',
        enemies: [
            { type: 'troll', count: 1 },
        ],
        reward: { gold: 100, xp: 45 },
        branches: [6],
        position: { x: 480, y: 320 },
    },
    // Level 5: Dragon's Lair (Path A Boss)
    {
        id: 5,
        name: "Dragon's Lair",
        description: 'A volcanic cave where a dragon whelp nests.',
        theme: 'volcanic',
        bgColor: '#2a1a0a',
        enemies: [
            { type: 'dragon_whelp', count: 1 },
            { type: 'goblin', count: 2 },
        ],
        reward: { gold: 150, xp: 70 },
        branches: [7],
        position: { x: 180, y: 220 },
    },
    // Level 6: Shadow Dungeon (Path B Boss)
    {
        id: 6,
        name: 'Shadow Dungeon',
        description: 'A dungeon shrouded in magical darkness.',
        theme: 'dungeon',
        bgColor: '#0a0a1a',
        enemies: [
            { type: 'dark_mage', count: 1 },
            { type: 'orc', count: 2 },
        ],
        reward: { gold: 140, xp: 65 },
        branches: [7],
        position: { x: 420, y: 220 },
    },
    // Level 7: Final Boss - Lich King's Throne
    {
        id: 7,
        name: "Lich King's Throne",
        description: 'The final confrontation with the Lich King!',
        theme: 'throne',
        bgColor: '#1a0a2a',
        enemies: [
            { type: 'lich', count: 1 },
            { type: 'skeleton', count: 2 },
        ],
        reward: { gold: 300, xp: 150 },
        branches: [8],
        position: { x: 320, y: 120 },
    },
    // Level 8: Bonus - Ancient Dragon
    {
        id: 8,
        name: 'Ancient Dragon',
        description: 'The ultimate challenge! Face the Ancient Dragon!',
        theme: 'volcanic',
        bgColor: '#2a0a0a',
        enemies: [
            { type: 'ancient_dragon', count: 1 },
        ],
        reward: { gold: 500, xp: 300 },
        branches: [],
        position: { x: 320, y: 40 },
    },
];

// Enemy pixel art sprites
const EnemySprites = {
    draw(x, y, type, hp, maxHp, frame) {
        const pr = PixelRenderer;
        const def = ENEMY_TYPES[type];
        if (!def) return;

        const bobY = Math.sin((frame || 0) * 0.08) * 2;

        // Shadow
        pr.ctx.globalAlpha = 0.3;
        pr.drawRect(x + 4, y + 28, 24, 4, '#000');
        pr.ctx.globalAlpha = 1;

        if (type === 'goblin') {
            // Green body
            pr.drawRect(x + 10, y + 12 + bobY, 12, 12, '#447733');
            pr.drawRect(x + 11, y + 4 + bobY, 10, 10, '#559944');
            // Big ears
            pr.drawRect(x + 6, y + 4 + bobY, 5, 4, '#559944');
            pr.drawRect(x + 21, y + 4 + bobY, 5, 4, '#559944');
            // Eyes
            pr.drawPixel(x + 13, y + 7 + bobY, 2, '#ff0');
            pr.drawPixel(x + 17, y + 7 + bobY, 2, '#ff0');
            // Mouth
            pr.drawRect(x + 13, y + 11 + bobY, 6, 1, '#222');
            // Legs
            pr.drawRect(x + 11, y + 24 + bobY, 4, 6, '#447733');
            pr.drawRect(x + 17, y + 24 + bobY, 4, 6, '#447733');
            // Club
            pr.drawRect(x + 24, y + 8 + bobY, 3, 14, '#8b6914');
            pr.drawRect(x + 23, y + 6 + bobY, 5, 4, '#666');
        } else if (type === 'skeleton') {
            // Bones
            pr.drawRect(x + 12, y + 12 + bobY, 8, 12, '#ccccbb');
            pr.drawRect(x + 11, y + 4 + bobY, 10, 10, '#ddddcc');
            // Eye sockets
            pr.drawPixel(x + 13, y + 7 + bobY, 2, '#222');
            pr.drawPixel(x + 17, y + 7 + bobY, 2, '#222');
            // Jaw
            pr.drawRect(x + 13, y + 11 + bobY, 6, 2, '#bbbbaa');
            // Ribs
            pr.drawRect(x + 12, y + 14 + bobY, 8, 1, '#aaaaaa');
            pr.drawRect(x + 12, y + 17 + bobY, 8, 1, '#aaaaaa');
            // Legs
            pr.drawRect(x + 13, y + 24 + bobY, 2, 6, '#ccccbb');
            pr.drawRect(x + 17, y + 24 + bobY, 2, 6, '#ccccbb');
            // Sword
            pr.drawRect(x + 22, y + 6 + bobY, 2, 14, '#999');
        } else if (type === 'orc') {
            // Big green body
            pr.drawRect(x + 8, y + 10 + bobY, 16, 14, '#556633');
            pr.drawRect(x + 10, y + 2 + bobY, 12, 12, '#667744');
            // Tusks
            pr.drawPixel(x + 11, y + 11 + bobY, 2, '#fff');
            pr.drawPixel(x + 19, y + 11 + bobY, 2, '#fff');
            // Eyes
            pr.drawPixel(x + 13, y + 6 + bobY, 3, '#ff2200');
            pr.drawPixel(x + 17, y + 6 + bobY, 3, '#ff2200');
            // Armor
            pr.drawRect(x + 8, y + 10 + bobY, 16, 2, '#444');
            // Legs
            pr.drawRect(x + 10, y + 24 + bobY, 5, 6, '#556633');
            pr.drawRect(x + 17, y + 24 + bobY, 5, 6, '#556633');
            // Axe
            pr.drawRect(x + 26, y + 4 + bobY, 2, 18, '#8b6914');
            pr.drawRect(x + 24, y + 4 + bobY, 6, 6, '#888');
        } else if (type === 'dark_mage') {
            // Robe
            pr.drawRect(x + 10, y + 8 + bobY, 12, 18, '#442266');
            pr.drawRect(x + 8, y + 22 + bobY, 16, 8, '#331155');
            // Hood
            pr.drawRect(x + 10, y + 2 + bobY, 12, 10, '#331155');
            pr.drawRect(x + 12, y + 0 + bobY, 8, 4, '#331155');
            // Glowing eyes
            const glow = Math.sin(performance.now() / 200) > 0;
            pr.drawPixel(x + 13, y + 6 + bobY, 2, glow ? '#ff00ff' : '#aa00aa');
            pr.drawPixel(x + 17, y + 6 + bobY, 2, glow ? '#ff00ff' : '#aa00aa');
            // Staff
            pr.drawRect(x + 24, y + 0 + bobY, 2, 28, '#8b6914');
            pr.drawPixel(x + 23, y - 2 + bobY, 4, '#aa44ff');
        } else if (type === 'dragon_whelp') {
            // Body
            pr.drawRect(x + 6, y + 10 + bobY, 20, 14, '#cc3322');
            // Head
            pr.drawRect(x + 20, y + 4 + bobY, 10, 10, '#cc3322');
            pr.drawPixel(x + 26, y + 7 + bobY, 2, '#ff0');
            // Wings
            const wingY = Math.sin(performance.now() / 300) * 3;
            pr.drawRect(x + 10, y + 2 + wingY + bobY, 8, 6, '#dd4433');
            pr.drawRect(x + 12, y + 0 + wingY + bobY, 4, 4, '#dd4433');
            // Tail
            pr.drawRect(x + 0, y + 14 + bobY, 8, 4, '#bb2211');
            // Legs
            pr.drawRect(x + 10, y + 24 + bobY, 4, 6, '#aa2211');
            pr.drawRect(x + 18, y + 24 + bobY, 4, 6, '#aa2211');
            // Fire breath
            if (Math.sin(performance.now() / 400) > 0.3) {
                pr.drawPixel(x + 30, y + 8 + bobY, 3, '#ff8800');
                pr.drawPixel(x + 33, y + 7 + bobY, 2, '#ffcc00');
            }
        } else if (type === 'troll') {
            // Big body
            pr.drawRect(x + 4, y + 6 + bobY, 24, 18, '#558844');
            pr.drawRect(x + 8, y + 0 + bobY, 16, 10, '#668855');
            // Eyes
            pr.drawPixel(x + 12, y + 3 + bobY, 3, '#ffaa00');
            pr.drawPixel(x + 18, y + 3 + bobY, 3, '#ffaa00');
            // Mouth
            pr.drawRect(x + 12, y + 8 + bobY, 8, 2, '#333');
            // Legs
            pr.drawRect(x + 8, y + 24 + bobY, 6, 6, '#558844');
            pr.drawRect(x + 18, y + 24 + bobY, 6, 6, '#558844');
            // Club
            pr.drawRect(x + 28, y + 2 + bobY, 4, 20, '#6b4914');
            pr.drawRect(x + 26, y + 0 + bobY, 8, 6, '#555');
        } else if (type === 'lich') {
            // Royal robe
            pr.drawRect(x + 8, y + 8 + bobY, 16, 18, '#442266');
            pr.drawRect(x + 6, y + 20 + bobY, 20, 10, '#331155');
            // Crown
            pr.drawRect(x + 10, y + 0 + bobY, 12, 4, '#ddaa00');
            pr.drawPixel(x + 11, y - 2 + bobY, 2, '#ddaa00');
            pr.drawPixel(x + 15, y - 3 + bobY, 2, '#ddaa00');
            pr.drawPixel(x + 19, y - 2 + bobY, 2, '#ddaa00');
            // Skull face
            pr.drawRect(x + 10, y + 4 + bobY, 12, 8, '#ccccaa');
            pr.drawPixel(x + 12, y + 6 + bobY, 3, '#440066');
            pr.drawPixel(x + 17, y + 6 + bobY, 3, '#440066');
            // Aura
            const auraAlpha = 0.2 + Math.sin(performance.now() / 300) * 0.15;
            pr.ctx.globalAlpha = auraAlpha;
            pr.drawRect(x + 2, y - 4 + bobY, 28, 36, '#8844cc');
            pr.ctx.globalAlpha = 1;
            // Staff
            pr.drawRect(x + 26, y - 4 + bobY, 2, 32, '#666');
            pr.drawPixel(x + 25, y - 6 + bobY, 4, '#ff44ff');
        } else if (type === 'ancient_dragon') {
            // Massive body
            pr.drawRect(x + 0, y + 6 + bobY, 32, 18, '#bb1111');
            pr.drawRect(x + 2, y + 8 + bobY, 28, 14, '#cc2222');
            // Head
            pr.drawRect(x + 22, y + 0 + bobY, 12, 10, '#cc2222');
            pr.drawPixel(x + 28, y + 2 + bobY, 3, '#ffcc00');
            // Horns
            pr.drawRect(x + 24, y - 4 + bobY, 2, 5, '#aa8844');
            pr.drawRect(x + 30, y - 4 + bobY, 2, 5, '#aa8844');
            // Wings
            const dWingY = Math.sin(performance.now() / 250) * 4;
            pr.drawRect(x + 4, y - 4 + dWingY + bobY, 12, 10, '#dd3333');
            pr.drawRect(x + 8, y - 8 + dWingY + bobY, 8, 6, '#dd3333');
            pr.drawRect(x + 16, y - 4 + dWingY + bobY, 8, 8, '#dd3333');
            // Legs
            pr.drawRect(x + 4, y + 24 + bobY, 6, 6, '#aa1111');
            pr.drawRect(x + 22, y + 24 + bobY, 6, 6, '#aa1111');
            // Fire
            const fireFrame = performance.now() % 600 < 300;
            if (fireFrame) {
                pr.drawRect(x + 32, y + 2 + bobY, 6, 4, '#ff8800');
                pr.drawRect(x + 36, y + 1 + bobY, 4, 3, '#ffcc00');
                pr.drawPixel(x + 39, y + 2 + bobY, 2, '#fff');
            }
        } else {
            // Generic enemy fallback
            pr.drawRect(x + 8, y + 8 + bobY, 16, 16, def.color);
            pr.drawRect(x + 10, y + 2 + bobY, 12, 10, def.color);
            pr.drawPixel(x + 12, y + 5 + bobY, 2, '#fff');
            pr.drawPixel(x + 18, y + 5 + bobY, 2, '#fff');
        }

        // Health bar
        if (hp !== undefined && maxHp !== undefined) {
            pr.drawHealthBar(x, y - 8, 32, 4, hp, maxHp);
        }
    },
};
