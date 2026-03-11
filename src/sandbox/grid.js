// ============================================================
// GRID RENDERER
// Renders the 20x20 sandbox grid with terrain
// ============================================================

const Grid = {
    // Precomputed terrain colors for variation
    terrainMap: [],

    init() {
        // Generate terrain variation map
        this.terrainMap = [];
        for (let y = 0; y < GRID_SIZE; y++) {
            this.terrainMap[y] = [];
            for (let x = 0; x < GRID_SIZE; x++) {
                const r = Math.random();
                if (r < 0.6) {
                    this.terrainMap[y][x] = COLORS.GRASS_1;
                } else if (r < 0.85) {
                    this.terrainMap[y][x] = COLORS.GRASS_2;
                } else {
                    this.terrainMap[y][x] = COLORS.GRASS_3;
                }
                // Add some dirt patches
                if (Math.random() < 0.05) {
                    this.terrainMap[y][x] = COLORS.DIRT;
                }
            }
        }
    },

    draw() {
        const pr = PixelRenderer;

        // Draw terrain tiles
        for (let y = 0; y < GRID_SIZE; y++) {
            for (let x = 0; x < GRID_SIZE; x++) {
                const px = x * TILE_SIZE;
                const py = y * TILE_SIZE;

                // Base terrain
                pr.drawRect(px, py, TILE_SIZE, TILE_SIZE, this.terrainMap[y][x]);

                // Add pixel noise for texture
                if (Math.random() < 0.15) {
                    const nx = px + Math.floor(Math.random() * TILE_SIZE);
                    const ny = py + Math.floor(Math.random() * TILE_SIZE);
                    pr.drawPixel(nx, ny, 1, this.terrainMap[y][x] === COLORS.DIRT ? '#9b7924' : '#4a9d4a');
                }

                // Grid lines (subtle)
                pr.drawRectOutline(px, py, TILE_SIZE, TILE_SIZE, 'rgba(255,255,255,0.05)', 1);
            }
        }
    },

    // Draw building placement preview
    drawPlacementPreview(gridX, gridY, buildingType) {
        if (!buildingType) return;

        const def = BUILDING_TYPES[buildingType];
        if (!def) return;

        const sizeX = def.sizeX || 1;
        const sizeY = def.sizeY || 1;
        const px = gridX * TILE_SIZE;
        const py = gridY * TILE_SIZE;
        const w = sizeX * TILE_SIZE;
        const h = sizeY * TILE_SIZE;

        // Check if placement is valid
        let valid = true;
        for (let dy = 0; dy < sizeY; dy++) {
            for (let dx = 0; dx < sizeX; dx++) {
                const cx = gridX + dx;
                const cy = gridY + dy;
                if (cx >= GRID_SIZE || cy >= GRID_SIZE || cx < 0 || cy < 0) {
                    valid = false;
                    break;
                }
                if (GameState.grid[cy][cx] !== null) {
                    valid = false;
                    break;
                }
            }
        }

        // Draw preview
        const color = valid ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)';
        const borderColor = valid ? '#00ff00' : '#ff0000';

        PixelRenderer.drawRect(px, py, w, h, color);
        PixelRenderer.drawRectOutline(px, py, w, h, borderColor, 2);

        // Draw building name
        PixelRenderer.drawText(def.name, px + 2, py + 2, borderColor, 10);
    },

    // Highlight a cell
    highlightCell(gridX, gridY, color) {
        const px = gridX * TILE_SIZE;
        const py = gridY * TILE_SIZE;
        PixelRenderer.drawRectOutline(px, py, TILE_SIZE, TILE_SIZE, color || '#ffffff', 2);
    },
};
