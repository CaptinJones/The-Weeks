// ============================================================
// GAME STATE MANAGER
// Central state management for the entire game
// ============================================================

const GameState = {
    // Resources
    gold: 500,
    fuel: 100,

    // Current mode
    mode: GAME_MODES.SANDBOX,

    // Grid state (20x20 array, null = empty)
    grid: [],

    // Buildings placed
    buildings: [],

    // Warriors owned
    warriors: [],

    // Adventure progress
    adventureProgress: {
        currentLevel: 0,
        completedLevels: [],
        unlockedLevels: [0],
        selectedPath: null,
    },

    // Active power-ups
    activePowerUps: [],

    // Sandbox state
    selectedBuilding: null,
    hoveredCell: null,

    // Adventure state
    adventureState: null,

    // Time tracking
    lastUpdate: 0,
    totalTime: 0,

    // Particles for effects
    particles: [],

    // Messages/notifications
    notifications: [],

    init() {
        // Initialize empty grid
        this.grid = [];
        for (let y = 0; y < GRID_SIZE; y++) {
            this.grid[y] = [];
            for (let x = 0; x < GRID_SIZE; x++) {
                this.grid[y][x] = null;
            }
        }
        this.lastUpdate = performance.now();
    },

    // Add a building to the grid
    placeBuilding(gridX, gridY, buildingType) {
        if (gridX < 0 || gridX >= GRID_SIZE || gridY < 0 || gridY >= GRID_SIZE) return false;
        if (this.grid[gridY][gridX] !== null) return false;

        const buildingDef = BUILDING_TYPES[buildingType];
        if (!buildingDef) return false;

        // Check cost
        if (this.gold < buildingDef.goldCost) return false;
        if (buildingDef.fuelCost && this.fuel < buildingDef.fuelCost) return false;

        // Check size (buildings can be multi-tile)
        const sizeX = buildingDef.sizeX || 1;
        const sizeY = buildingDef.sizeY || 1;

        for (let dy = 0; dy < sizeY; dy++) {
            for (let dx = 0; dx < sizeX; dx++) {
                const cx = gridX + dx;
                const cy = gridY + dy;
                if (cx >= GRID_SIZE || cy >= GRID_SIZE) return false;
                if (this.grid[cy][cx] !== null) return false;
            }
        }

        // Deduct cost
        this.gold -= buildingDef.goldCost;
        if (buildingDef.fuelCost) this.fuel -= buildingDef.fuelCost;

        // Create building instance
        const building = {
            id: Date.now() + Math.random(),
            type: buildingType,
            gridX: gridX,
            gridY: gridY,
            sizeX: sizeX,
            sizeY: sizeY,
            level: 1,
            timer: 0,
            production: 0,
        };

        // Mark grid cells
        for (let dy = 0; dy < sizeY; dy++) {
            for (let dx = 0; dx < sizeX; dx++) {
                this.grid[gridY + dy][gridX + dx] = building.id;
            }
        }

        this.buildings.push(building);
        this.addNotification('Built ' + buildingDef.name + '!', COLORS.GOLD);
        return true;
    },

    // Remove a building from the grid
    removeBuilding(buildingId) {
        const idx = this.buildings.findIndex(b => b.id === buildingId);
        if (idx === -1) return;

        const building = this.buildings[idx];
        const sizeX = building.sizeX;
        const sizeY = building.sizeY;

        // Clear grid cells
        for (let dy = 0; dy < sizeY; dy++) {
            for (let dx = 0; dx < sizeX; dx++) {
                this.grid[building.gridY + dy][building.gridX + dx] = null;
            }
        }

        // Refund 50%
        const buildingDef = BUILDING_TYPES[building.type];
        this.gold += Math.floor(buildingDef.goldCost * 0.5);

        this.buildings.splice(idx, 1);
        this.addNotification('Demolished! +' + Math.floor(buildingDef.goldCost * 0.5) + ' gold', COLORS.GOLD);
    },

    // Update resource generation
    updateResources(dt) {
        const dtSec = dt / 1000;

        for (const building of this.buildings) {
            const def = BUILDING_TYPES[building.type];
            if (!def) continue;

            if (building.type === 'mine') {
                const rate = RESOURCE_RATES.MINE_GOLD_PER_SEC * building.level;
                this.gold += rate * dtSec;
                building.production += rate * dtSec;
            } else if (building.type === 'oil_rig') {
                const rate = RESOURCE_RATES.OIL_FUEL_PER_SEC * building.level;
                this.fuel += rate * dtSec;
                building.production += rate * dtSec;
            } else if (building.type === 'warrior_camp') {
                building.timer += dtSec;
                if (building.timer >= RESOURCE_RATES.CAMP_WARRIOR_TIME / building.level) {
                    building.timer = 0;
                    // Auto-produce basic warrior if we have gold
                    if (this.gold >= 25) {
                        this.gold -= 25;
                        this.addWarrior('legionary');
                        this.addNotification('Warrior trained!', COLORS.ROMAN_HELMET);
                    }
                }
            }
        }

        // Clamp resources
        this.gold = Math.floor(this.gold);
        this.fuel = Math.floor(this.fuel);
    },

    // Add a warrior
    addWarrior(type) {
        const def = WARRIOR_TYPES[type];
        if (!def) return null;

        const warrior = {
            id: Date.now() + Math.random(),
            type: type,
            name: def.name,
            hp: def.maxHp,
            maxHp: def.maxHp,
            attack: def.attack,
            defense: def.defense,
            speed: def.speed,
            level: 1,
            xp: 0,
        };
        this.warriors.push(warrior);
        return warrior;
    },

    // Purchase a warrior
    purchaseWarrior(type) {
        const def = WARRIOR_TYPES[type];
        if (!def) return false;
        if (this.gold < def.cost) return false;

        this.gold -= def.cost;
        this.addWarrior(type);
        this.addNotification('Recruited ' + def.name + '!', COLORS.ROMAN_HELMET);
        return true;
    },

    // Add notification
    addNotification(text, color) {
        this.notifications.push({
            text: text,
            color: color || '#ffffff',
            timer: 2.0,
            y: 0,
        });
    },

    // Update notifications
    updateNotifications(dt) {
        const dtSec = dt / 1000;
        for (let i = this.notifications.length - 1; i >= 0; i--) {
            this.notifications[i].timer -= dtSec;
            this.notifications[i].y += 30 * dtSec;
            if (this.notifications[i].timer <= 0) {
                this.notifications.splice(i, 1);
            }
        }
    },

    // Update particles
    updateParticles(dt) {
        const dtSec = dt / 1000;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dtSec;
            p.y += p.vy * dtSec;
            p.life -= dtSec;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    },

    // Add particles
    addParticles(x, y, count, color, speed) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = (speed || 50) * (0.5 + Math.random());
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                life: 0.5 + Math.random() * 0.5,
                maxLife: 1.0,
                color: color,
                size: 2 + Math.random() * 3,
            });
        }
    },

    // Check if a power-up is active
    hasPowerUp(type) {
        return this.activePowerUps.some(p => p.type === type && p.timer > 0);
    },

    // Update power-ups
    updatePowerUps(dt) {
        const dtSec = dt / 1000;
        for (let i = this.activePowerUps.length - 1; i >= 0; i--) {
            this.activePowerUps[i].timer -= dtSec;
            if (this.activePowerUps[i].timer <= 0) {
                this.addNotification(this.activePowerUps[i].name + ' expired!', '#ff6666');
                this.activePowerUps.splice(i, 1);
            }
        }
    },
};
