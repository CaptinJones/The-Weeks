// ============================================================
// GAME CONSTANTS
// ============================================================

const GRID_SIZE = 20;
const TILE_SIZE = 32;
const CANVAS_WIDTH = GRID_SIZE * TILE_SIZE;
const CANVAS_HEIGHT = GRID_SIZE * TILE_SIZE;

const COLORS = {
    // Terrain
    GRASS_1: '#3a7d3a',
    GRASS_2: '#4a8d4a',
    GRASS_3: '#358035',
    DIRT: '#8b6914',
    STONE: '#777788',

    // UI
    GOLD: '#ffcc00',
    FUEL: '#00ccff',
    HEALTH: '#ff4444',
    HEALTH_BG: '#441111',
    XP: '#aa66ff',

    // Buildings
    CAMP_PRIMARY: '#8b4513',
    CAMP_SECONDARY: '#a0522d',
    CAMP_FLAG: '#cc0000',
    MINE_PRIMARY: '#666677',
    MINE_SECONDARY: '#888899',
    MINE_GOLD: '#ffcc00',
    OIL_PRIMARY: '#333344',
    OIL_SECONDARY: '#555566',
    OIL_BLUE: '#0088cc',

    // Warriors
    ROMAN_ARMOR: '#cc8833',
    ROMAN_HELMET: '#ddaa44',
    ROMAN_PLUME: '#cc2222',
    ROMAN_SHIELD: '#884422',
    ROMAN_SKIN: '#ddb88c',

    // Adventure
    PATH_NORMAL: '#887744',
    PATH_BOSS: '#cc4444',
    PATH_TREASURE: '#ccaa00',
    PATH_LOCKED: '#555555',
    PATH_COMPLETED: '#44aa44',

    // Enemies
    ENEMY_GOBLIN: '#447733',
    ENEMY_SKELETON: '#ccccbb',
    ENEMY_DRAGON: '#cc2222',
    ENEMY_ORC: '#556633',

    // Effects
    DAMAGE: '#ff0000',
    HEAL: '#00ff00',
    SHIELD_EFFECT: '#4488ff',
};

const RESOURCE_RATES = {
    MINE_GOLD_PER_SEC: 2,
    OIL_FUEL_PER_SEC: 1,
    CAMP_WARRIOR_TIME: 30, // seconds to produce a warrior
};

const GAME_MODES = {
    SANDBOX: 'sandbox',
    ADVENTURE: 'adventure',
    WARRIORS: 'warriors',
    POWERUPS: 'powerups',
};

const DIRECTION = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 },
};
