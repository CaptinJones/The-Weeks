// ============================================================
// WARRIOR MANAGEMENT
// Warrior roster display and selection
// ============================================================

const WarriorManager = {
    selectedWarrior: null,
    scrollOffset: 0,
    playingAs: null,
    playerX: 320,
    playerY: 320,
    playerFacing: 'right',
    playerFrame: 0,

    update(dt) {
        // If playing as a warrior, handle movement
        if (this.playingAs) {
            this.updatePlayerControl(dt);
        }
    },

    updatePlayerControl(dt) {
        const warrior = this.playingAs;
        if (!warrior) return;

        const dtSec = dt / 1000;
        const def = WARRIOR_TYPES[warrior.type];
        const speed = (def.speed || 3) * 40;

        let moved = false;
        if (Input.keys['ArrowUp'] || Input.keys['w']) {
            this.playerY -= speed * dtSec;
            moved = true;
        }
        if (Input.keys['ArrowDown'] || Input.keys['s']) {
            this.playerY += speed * dtSec;
            moved = true;
        }
        if (Input.keys['ArrowLeft'] || Input.keys['a']) {
            this.playerX -= speed * dtSec;
            this.playerFacing = 'left';
            moved = true;
        }
        if (Input.keys['ArrowRight'] || Input.keys['d']) {
            this.playerX += speed * dtSec;
            this.playerFacing = 'right';
            moved = true;
        }

        if (moved) {
            this.playerFrame += dt * 0.01;
        }

        // Clamp to canvas
        this.playerX = Math.max(0, Math.min(CANVAS_WIDTH - 32, this.playerX));
        this.playerY = Math.max(0, Math.min(CANVAS_HEIGHT - 32, this.playerY));

        // ESC to stop playing
        if (Input.keysPressed['Escape']) {
            this.playingAs = null;
            GameState.addNotification('Stopped controlling warrior', '#aaa');
        }
    },

    draw() {
        const pr = PixelRenderer;

        // Draw background
        Grid.draw();

        // If playing as warrior, draw the warrior on the grid
        if (this.playingAs) {
            // Draw all buildings first
            Sandbox.drawBuildings();

            // Draw the controlled warrior
            WarriorSprites.draw(
                this.playerX, this.playerY,
                this.playingAs.type,
                this.playerFacing,
                this.playerFrame
            );

            // Draw warrior info
            pr.drawRect(0, CANVAS_HEIGHT - 40, CANVAS_WIDTH, 40, 'rgba(0,0,0,0.8)');
            pr.drawText(
                'Playing as: ' + this.playingAs.name + ' | HP: ' + this.playingAs.hp + '/' + this.playingAs.maxHp + ' | ATK: ' + this.playingAs.attack,
                8, CANVAS_HEIGHT - 32, COLORS.GOLD, 12
            );
            pr.drawText('[ESC] Stop controlling | [WASD/Arrows] Move', 8, CANVAS_HEIGHT - 16, '#aaa', 10);
            return;
        }

        // Draw warrior roster
        pr.drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 'rgba(20,20,40,0.9)');

        // Title
        pr.drawText('WARRIOR ROSTER', CANVAS_WIDTH / 2, 20, COLORS.GOLD, 20, 'center');
        pr.drawText('Click a warrior to play as them!', CANVAS_WIDTH / 2, 45, '#aaa', 12, 'center');

        if (GameState.warriors.length === 0) {
            pr.drawText('No warriors yet!', CANVAS_WIDTH / 2, 120, '#888', 16, 'center');
            pr.drawText('Build Warrior Camps or buy warriors', CANVAS_WIDTH / 2, 145, '#666', 12, 'center');
            pr.drawText('from the sidebar to recruit warriors.', CANVAS_WIDTH / 2, 165, '#666', 12, 'center');

            // Draw purchase options
            this.drawPurchaseOptions(200);
            return;
        }

        // Draw owned warriors
        const startY = 70;
        const cardH = 60;
        const cardW = 280;
        const startX = (CANVAS_WIDTH - cardW) / 2;

        for (let i = 0; i < GameState.warriors.length; i++) {
            const warrior = GameState.warriors[i];
            const def = WARRIOR_TYPES[warrior.type];
            const cy = startY + i * (cardH + 8) - this.scrollOffset;

            if (cy < 50 || cy > CANVAS_HEIGHT - 80) continue;

            // Card background
            const isHovered = Input.mouseX >= startX && Input.mouseX <= startX + cardW &&
                              Input.mouseY >= cy && Input.mouseY <= cy + cardH;

            pr.drawRect(startX, cy, cardW, cardH, isHovered ? '#3a3a5a' : '#2a2a4a');
            pr.drawRectOutline(startX, cy, cardW, cardH, isHovered ? COLORS.GOLD : '#444466', 1);

            // Warrior sprite
            WarriorSprites.drawMini(startX + 8, cy + 8, warrior.type);

            // Warrior info
            pr.drawText(warrior.name, startX + 30, cy + 6, COLORS.GOLD, 13);
            pr.drawText('HP:' + warrior.hp + '/' + warrior.maxHp + '  ATK:' + warrior.attack + '  DEF:' + warrior.defense, startX + 30, cy + 22, '#aaa', 10);
            pr.drawText('SPD:' + (def.speed || 3) + '  Level:' + warrior.level, startX + 30, cy + 36, '#888', 10);

            // Health bar
            pr.drawHealthBar(startX + 180, cy + 8, 90, 6, warrior.hp, warrior.maxHp);

            // Click to play
            if (isHovered) {
                pr.drawText('[CLICK TO PLAY]', startX + 180, cy + 40, COLORS.GOLD, 9);
            }

            // Handle click
            if (Input.mouseClicked && isHovered) {
                this.playingAs = warrior;
                this.playerX = CANVAS_WIDTH / 2 - 16;
                this.playerY = CANVAS_HEIGHT / 2 - 16;
                GameState.addNotification('Now controlling ' + warrior.name + '!', COLORS.GOLD);
            }
        }

        // Draw purchase section below roster
        this.drawPurchaseOptions(startY + GameState.warriors.length * (cardH + 8) + 20);
    },

    drawPurchaseOptions(startY) {
        const pr = PixelRenderer;
        const cardW = 280;
        const startX = (CANVAS_WIDTH - cardW) / 2;

        pr.drawText('RECRUIT WARRIORS', CANVAS_WIDTH / 2, startY, '#ffcc00', 14, 'center');
        pr.drawLine(startX, startY + 18, startX + cardW, startY + 18, '#ffcc0044', 1);

        let idx = 0;
        for (const [type, def] of Object.entries(WARRIOR_TYPES)) {
            const cy = startY + 25 + idx * 50;
            if (cy > CANVAS_HEIGHT - 30) break;

            const canAfford = GameState.gold >= def.cost;
            const isHovered = Input.mouseX >= startX && Input.mouseX <= startX + cardW &&
                              Input.mouseY >= cy && Input.mouseY <= cy + 44;

            pr.drawRect(startX, cy, cardW, 44, isHovered && canAfford ? '#3a3a5a' : '#222244');
            pr.drawRectOutline(startX, cy, cardW, 44,
                canAfford ? (isHovered ? COLORS.GOLD : '#555577') : '#333344', 1);

            // Mini sprite
            WarriorSprites.drawMini(startX + 8, cy + 6, type);

            // Info
            pr.drawText(def.name, startX + 30, cy + 4, canAfford ? '#fff' : '#666', 12);
            pr.drawText(def.description, startX + 30, cy + 18, '#888', 9);
            pr.drawText('Cost: ' + def.cost + ' gold', startX + 30, cy + 30, canAfford ? COLORS.GOLD : '#664400', 10);

            if (isHovered && canAfford && Input.mouseClicked) {
                GameState.purchaseWarrior(type);
            }

            idx++;
        }
    },
};
