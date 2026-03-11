// ============================================================
// SIDEBAR
// Building menu and other side panels
// ============================================================

const Sidebar = {
    visible: false,

    init() {
        document.getElementById('sidebar-close').addEventListener('click', () => {
            this.hide();
        });
    },

    show(title) {
        this.visible = true;
        document.getElementById('sidebar').classList.remove('hidden');
        document.getElementById('sidebar-title').textContent = title || 'Menu';
    },

    hide() {
        this.visible = false;
        document.getElementById('sidebar').classList.add('hidden');
        GameState.selectedBuilding = null;
    },

    showBuildingMenu() {
        this.show('Buildings');
        const content = document.getElementById('sidebar-content');
        content.innerHTML = '';

        for (const [type, def] of Object.entries(BUILDING_TYPES)) {
            const item = document.createElement('div');
            item.className = 'sidebar-item';

            const canAfford = GameState.gold >= def.goldCost;
            if (!canAfford) item.classList.add('disabled');

            item.innerHTML = `
                <div class="sidebar-item-name">${def.name}</div>
                <div class="sidebar-item-desc">${def.description}</div>
                <div class="sidebar-item-cost">Cost: ${def.goldCost} gold${def.fuelCost ? ', ' + def.fuelCost + ' fuel' : ''}</div>
                <div class="sidebar-item-desc">Size: ${def.sizeX || 1}x${def.sizeY || 1}</div>
            `;

            item.addEventListener('click', () => {
                if (GameState.gold >= def.goldCost) {
                    GameState.selectedBuilding = type;
                    GameState.addNotification('Place ' + def.name + ' on the grid (right-click to cancel)', '#aaa');

                    // Highlight selected item
                    document.querySelectorAll('.sidebar-item').forEach(el => el.style.borderColor = '');
                    item.style.borderColor = '#ffcc00';
                }
            });

            content.appendChild(item);
        }

        // Warrior purchase section
        const divider = document.createElement('div');
        divider.style.cssText = 'border-top: 1px solid #ffcc0044; margin: 16px 0 8px 0; padding-top: 8px;';
        divider.innerHTML = '<div style="color: #ffcc00; font-size: 13px; text-align: center;">Quick Recruit</div>';
        content.appendChild(divider);

        for (const [type, def] of Object.entries(WARRIOR_TYPES)) {
            const item = document.createElement('div');
            item.className = 'sidebar-item';
            if (GameState.gold < def.cost) item.classList.add('disabled');

            item.innerHTML = `
                <div class="sidebar-item-name">${def.name}</div>
                <div class="sidebar-item-desc">${def.description}</div>
                <div class="sidebar-item-cost">Cost: ${def.cost} gold</div>
            `;

            item.addEventListener('click', () => {
                GameState.purchaseWarrior(type);
                this.showBuildingMenu(); // Refresh
            });

            content.appendChild(item);
        }
    },

    showPowerUpMenu() {
        this.show('Power-Ups');
        const content = document.getElementById('sidebar-content');
        content.innerHTML = '';

        for (const [type, def] of Object.entries(POWERUP_TYPES)) {
            const item = document.createElement('div');
            item.className = 'sidebar-item';

            const canAfford = GameState.gold >= def.goldCost;
            const isActive = GameState.hasPowerUp(type);
            if (!canAfford || isActive) item.classList.add('disabled');

            item.innerHTML = `
                <div class="sidebar-item-name">${def.name} ${isActive ? '(ACTIVE)' : ''}</div>
                <div class="sidebar-item-desc">${def.description}</div>
                <div class="sidebar-item-cost">Cost: ${def.goldCost} gold | Duration: ${def.duration}s</div>
            `;

            item.addEventListener('click', () => {
                if (canAfford && !isActive) {
                    PowerUpManager.purchase(type);
                    this.showPowerUpMenu(); // Refresh
                }
            });

            content.appendChild(item);
        }

        // Show active power-ups
        if (GameState.activePowerUps.length > 0) {
            const activeDiv = document.createElement('div');
            activeDiv.style.cssText = 'border-top: 1px solid #ffcc0044; margin-top: 16px; padding-top: 8px;';
            activeDiv.innerHTML = '<div style="color: #44ff44; font-size: 13px; margin-bottom: 8px;">Active Power-Ups</div>';

            for (const pu of GameState.activePowerUps) {
                const puDiv = document.createElement('div');
                puDiv.style.cssText = 'color: #aaa; font-size: 11px; margin-bottom: 4px;';
                puDiv.textContent = pu.name + ' - ' + Math.ceil(pu.timer) + 's remaining';
                activeDiv.appendChild(puDiv);
            }

            content.appendChild(activeDiv);
        }
    },

    // Periodically refresh sidebar if visible
    refresh() {
        if (!this.visible) return;

        if (GameState.mode === GAME_MODES.SANDBOX) {
            this.showBuildingMenu();
        } else if (GameState.mode === GAME_MODES.POWERUPS) {
            this.showPowerUpMenu();
        }
    },
};
