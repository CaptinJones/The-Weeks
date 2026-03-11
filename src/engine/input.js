// ============================================================
// INPUT HANDLER
// Mouse and keyboard input management
// ============================================================

const Input = {
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    mouseClicked: false,
    rightClicked: false,
    keys: {},
    keysPressed: {},
    canvas: null,
    canvasRect: null,

    init(canvas) {
        this.canvas = canvas;
        this.canvasRect = canvas.getBoundingClientRect();

        canvas.addEventListener('mousemove', (e) => {
            this.canvasRect = canvas.getBoundingClientRect();
            this.mouseX = e.clientX - this.canvasRect.left;
            this.mouseY = e.clientY - this.canvasRect.top;
        });

        canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                this.mouseDown = true;
                this.mouseClicked = true;
            }
            if (e.button === 2) {
                this.rightClicked = true;
            }
        });

        canvas.addEventListener('mouseup', (e) => {
            if (e.button === 0) {
                this.mouseDown = false;
            }
        });

        canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });

        window.addEventListener('keydown', (e) => {
            if (!this.keys[e.key]) {
                this.keysPressed[e.key] = true;
            }
            this.keys[e.key] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        window.addEventListener('resize', () => {
            this.canvasRect = canvas.getBoundingClientRect();
        });
    },

    // Get grid cell from mouse position
    getGridCell() {
        const gx = Math.floor(this.mouseX / TILE_SIZE);
        const gy = Math.floor(this.mouseY / TILE_SIZE);
        if (gx >= 0 && gx < GRID_SIZE && gy >= 0 && gy < GRID_SIZE) {
            return { x: gx, y: gy };
        }
        return null;
    },

    // Clear per-frame input states
    clearFrame() {
        this.mouseClicked = false;
        this.rightClicked = false;
        this.keysPressed = {};
    },
};
