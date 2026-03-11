// ============================================================
// MAIN GAME LOOP
// Initialization and core game loop
// ============================================================

(function() {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');

    // Set canvas size
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    // Initialize systems
    PixelRenderer.init(ctx);
    GameState.init();
    Grid.init();
    Input.init(canvas);
    HUD.init();
    Sidebar.init();

    // Show building menu by default
    Sidebar.showBuildingMenu();

    // Sidebar refresh timer
    let sidebarRefreshTimer = 0;

    // Game loop
    let lastTime = performance.now();

    function gameLoop(currentTime) {
        const dt = Math.min(currentTime - lastTime, 100); // Cap delta time
        lastTime = currentTime;
        GameState.totalTime += dt;

        // ---- UPDATE ----
        update(dt);

        // ---- RENDER ----
        render();

        // ---- CLEANUP ----
        Input.clearFrame();

        requestAnimationFrame(gameLoop);
    }

    function update(dt) {
        // Update based on current mode
        switch (GameState.mode) {
            case GAME_MODES.SANDBOX:
                Sandbox.update(dt);
                break;
            case GAME_MODES.ADVENTURE:
                Adventure.update(dt);
                break;
            case GAME_MODES.WARRIORS:
                WarriorManager.update(dt);
                break;
            case GAME_MODES.POWERUPS:
                // Power-up screen uses canvas for display
                break;
        }

        // Always update these
        GameState.updatePowerUps(dt);
        GameState.updateNotifications(dt);
        GameState.updateParticles(dt);
        PowerUpManager.update(dt);
        HUD.update();

        // Resource generation happens even outside sandbox mode
        if (GameState.mode !== GAME_MODES.SANDBOX) {
            GameState.updateResources(dt);
        }

        // Periodic sidebar refresh
        sidebarRefreshTimer += dt;
        if (sidebarRefreshTimer > 2000) {
            sidebarRefreshTimer = 0;
            Sidebar.refresh();
        }
    }

    function render() {
        // Clear canvas
        PixelRenderer.clear('#2d2d44');

        // Render based on current mode
        switch (GameState.mode) {
            case GAME_MODES.SANDBOX:
                Sandbox.draw();
                break;
            case GAME_MODES.ADVENTURE:
                Adventure.draw();
                break;
            case GAME_MODES.WARRIORS:
                WarriorManager.draw();
                break;
            case GAME_MODES.POWERUPS:
                PowerUpManager.drawPowerUpScreen();
                break;
        }

        // Always draw overlays
        HUD.drawNotifications();
        HUD.drawParticles();
        HUD.drawActivePowerUps();
    }

    // Start the game
    requestAnimationFrame(gameLoop);

    // Log game started
    console.log('Pixelated 2D Sandbox Adventure - Game Started!');
    console.log('Controls:');
    console.log('  - Click to place buildings (select from sidebar)');
    console.log('  - Right-click to deselect/view building info');
    console.log('  - ESC to cancel placement');
    console.log('  - DEL to demolish selected building');
    console.log('  - WASD/Arrows to move when playing as warrior');
})();
