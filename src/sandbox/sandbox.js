// ============================================================
// SANDBOX MODE
// Main sandbox gameplay - building, managing base
// ============================================================

const Sandbox = {
    selectedBuildingForInfo: null,

    update(dt) {
        const cell = Input.getGridCell();
        GameState.hoveredCell = cell;

        // Handle building placement
        if (Input.mouseClicked && cell && GameState.selectedBuilding) {
            const success = GameState.placeBuilding(cell.x, cell.y, GameState.selectedBuilding);
            if (success) {
                GameState.addParticles(
                    cell.x * TILE_SIZE + TILE_SIZE / 2,
                    cell.y * TILE_SIZE + TILE_SIZE / 2,
                    8,
                    COLORS.GOLD,
                    40
                );
            }
        }

        // Handle right-click to deselect or show building info
        if (Input.rightClicked) {
            if (GameState.selectedBuilding) {
                GameState.selectedBuilding = null;
            } else if (cell) {
                const buildingId = GameState.grid[cell.y][cell.x];
                if (buildingId) {
                    this.selectedBuildingForInfo = GameState.buildings.find(b => b.id === buildingId);
                } else {
                    this.selectedBuildingForInfo = null;
                }
            }
        }

        // Handle keyboard shortcuts
        if (Input.keysPressed['Escape']) {
            GameState.selectedBuilding = null;
            this.selectedBuildingForInfo = null;
        }

        if (Input.keysPressed['Delete'] && this.selectedBuildingForInfo) {
            GameState.removeBuilding(this.selectedBuildingForInfo.id);
            this.selectedBuildingForInfo = null;
        }

        // Update resources
        GameState.updateResources(dt);
    },

    draw() {
        // Draw the grid terrain
        Grid.draw();

        // Draw buildings
        this.drawBuildings();

        // Draw placement preview
        if (GameState.selectedBuilding && GameState.hoveredCell) {
            Grid.drawPlacementPreview(
                GameState.hoveredCell.x,
                GameState.hoveredCell.y,
                GameState.selectedBuilding
            );
        }

        // Draw hovered cell highlight
        if (GameState.hoveredCell && !GameState.selectedBuilding) {
            Grid.highlightCell(GameState.hoveredCell.x, GameState.hoveredCell.y, 'rgba(255,255,255,0.3)');
        }

        // Draw building info popup
        if (this.selectedBuildingForInfo) {
            this.drawBuildingInfo(this.selectedBuildingForInfo);
        }

        // Draw warriors on the map
        this.drawWarriorsOnMap();
    },

    drawBuildings() {
        const drawnBuildings = new Set();

        for (const building of GameState.buildings) {
            if (drawnBuildings.has(building.id)) continue;
            drawnBuildings.add(building.id);

            const px = building.gridX * TILE_SIZE;
            const py = building.gridY * TILE_SIZE;
            const w = building.sizeX * TILE_SIZE;
            const h = building.sizeY * TILE_SIZE;

            // Draw building sprite
            const sprite = BUILDING_SPRITES[building.type];
            if (sprite) {
                sprite.draw(px, py, w, h, building);
            } else {
                // Fallback
                const def = BUILDING_TYPES[building.type];
                PixelRenderer.drawRect(px + 2, py + 2, w - 4, h - 4, def.color);
                PixelRenderer.drawText(def.name, px + 4, py + 4, '#fff', 10);
            }

            // Production indicator
            if (building.type === 'mine') {
                const progress = (building.production % 10) / 10;
                PixelRenderer.drawRect(px, py + h - 3, w * progress, 3, COLORS.GOLD);
            } else if (building.type === 'oil_rig') {
                const progress = (building.production % 10) / 10;
                PixelRenderer.drawRect(px, py + h - 3, w * progress, 3, COLORS.FUEL);
            } else if (building.type === 'warrior_camp') {
                const maxTime = RESOURCE_RATES.CAMP_WARRIOR_TIME / building.level;
                const progress = building.timer / maxTime;
                PixelRenderer.drawRect(px, py + h - 3, w * progress, 3, COLORS.ROMAN_HELMET);
            }
        }
    },

    drawWarriorsOnMap() {
        // Draw a count of warriors near camps
        const camps = GameState.buildings.filter(b => b.type === 'warrior_camp');
        if (camps.length > 0 && GameState.warriors.length > 0) {
            const camp = camps[0];
            const px = camp.gridX * TILE_SIZE + camp.sizeX * TILE_SIZE;
            const py = camp.gridY * TILE_SIZE;

            // Draw warrior count badge
            PixelRenderer.drawRect(px + 2, py, 24, 14, 'rgba(0,0,0,0.7)');
            PixelRenderer.drawText(
                GameState.warriors.length.toString(),
                px + 6, py + 2,
                COLORS.ROMAN_HELMET, 10
            );

            // Draw a small warrior sprite next to camp
            if (GameState.warriors.length > 0) {
                WarriorSprites.drawMini(px + 4, py + 16, GameState.warriors[0].type);
            }
        }
    },

    drawBuildingInfo(building) {
        const def = BUILDING_TYPES[building.type];
        const px = building.gridX * TILE_SIZE + building.sizeX * TILE_SIZE + 5;
        const py = building.gridY * TILE_SIZE;

        // Info panel background
        const panelW = 140;
        const panelH = 90;
        PixelRenderer.drawRect(px, py, panelW, panelH, 'rgba(0,0,0,0.85)');
        PixelRenderer.drawRectOutline(px, py, panelW, panelH, COLORS.GOLD, 1);

        // Building info
        PixelRenderer.drawText(def.name, px + 4, py + 4, COLORS.GOLD, 11);
        PixelRenderer.drawText('Level: ' + building.level, px + 4, py + 20, '#aaa', 10);
        PixelRenderer.drawText('Produced: ' + Math.floor(building.production), px + 4, py + 34, '#8f8', 10);
        PixelRenderer.drawText('[DEL] Demolish', px + 4, py + 52, '#f66', 9);
        PixelRenderer.drawText('[ESC] Close', px + 4, py + 66, '#aaa', 9);
    },
};
