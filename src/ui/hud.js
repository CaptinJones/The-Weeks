// ============================================================
// HUD (Heads-Up Display)
// Resource display and mode switching
// ============================================================

const HUD = {
    init() {
        // Mode button handlers
        document.getElementById('btn-sandbox').addEventListener('click', () => {
            this.setMode(GAME_MODES.SANDBOX);
        });
        document.getElementById('btn-adventure').addEventListener('click', () => {
            this.setMode(GAME_MODES.ADVENTURE);
        });
        document.getElementById('btn-warriors').addEventListener('click', () => {
            this.setMode(GAME_MODES.WARRIORS);
        });
        document.getElementById('btn-powerups').addEventListener('click', () => {
            this.setMode(GAME_MODES.POWERUPS);
        });
    },

    setMode(mode) {
        GameState.mode = mode;

        // Reset states when switching modes
        GameState.selectedBuilding = null;
        Sandbox.selectedBuildingForInfo = null;
        WarriorManager.playingAs = null;

        // Reset adventure state if leaving adventure
        if (mode !== GAME_MODES.ADVENTURE) {
            Adventure.state = 'map';
        }

        // Update button styles
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));

        if (mode === GAME_MODES.SANDBOX) {
            document.getElementById('btn-sandbox').classList.add('active');
            Sidebar.showBuildingMenu();
        } else if (mode === GAME_MODES.ADVENTURE) {
            document.getElementById('btn-adventure').classList.add('active');
            Sidebar.hide();
        } else if (mode === GAME_MODES.WARRIORS) {
            document.getElementById('btn-warriors').classList.add('active');
            Sidebar.hide();
        } else if (mode === GAME_MODES.POWERUPS) {
            document.getElementById('btn-powerups').classList.add('active');
            Sidebar.showPowerUpMenu();
        }
    },

    update() {
        // Update resource displays
        document.getElementById('gold-display').textContent = 'Gold: ' + GameState.gold;
        document.getElementById('fuel-display').textContent = 'Fuel: ' + GameState.fuel;
    },

    drawNotifications() {
        const pr = PixelRenderer;
        for (const notif of GameState.notifications) {
            const alpha = Math.min(1, notif.timer);
            pr.ctx.globalAlpha = alpha;
            pr.drawText(notif.text, CANVAS_WIDTH / 2, 60 + notif.y, notif.color, 14, 'center');
            pr.ctx.globalAlpha = 1;
        }
    },

    drawParticles() {
        for (const p of GameState.particles) {
            const alpha = p.life / p.maxLife;
            PixelRenderer.drawParticle(p.x, p.y, p.size, p.color, alpha);
        }
    },

    drawActivePowerUps() {
        const pr = PixelRenderer;
        const startX = 10;
        const startY = CANVAS_HEIGHT - 24;

        for (let i = 0; i < GameState.activePowerUps.length; i++) {
            const pu = GameState.activePowerUps[i];
            const px = startX + i * 100;

            pr.drawRect(px, startY, 90, 20, 'rgba(0,0,0,0.7)');
            pr.drawRectOutline(px, startY, 90, 20, pu.color || '#ffcc00', 1);
            pr.drawText(pu.name + ' ' + Math.ceil(pu.timer) + 's', px + 4, startY + 4, pu.color || '#fff', 10);
        }
    },
};
