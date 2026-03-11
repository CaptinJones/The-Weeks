// ============================================================
// PIXEL ART RENDERER
// Utility functions for drawing pixel art on canvas
// ============================================================

const PixelRenderer = {
    ctx: null,

    init(ctx) {
        this.ctx = ctx;
        ctx.imageSmoothingEnabled = false;
    },

    // Draw a single "pixel" (scaled to tile size)
    drawPixel(x, y, size, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
    },

    // Draw a filled rectangle
    drawRect(x, y, w, h, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
    },

    // Draw a rectangle outline
    drawRectOutline(x, y, w, h, color, lineWidth) {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth || 1;
        this.ctx.strokeRect(Math.floor(x) + 0.5, Math.floor(y) + 0.5, w - 1, h - 1);
    },

    // Draw pixel art from a color map array
    // map is a 2D array of color strings (null = transparent)
    drawPixelArt(x, y, map, pixelSize) {
        const ps = pixelSize || 2;
        for (let row = 0; row < map.length; row++) {
            for (let col = 0; col < map[row].length; col++) {
                if (map[row][col]) {
                    this.drawPixel(
                        x + col * ps,
                        y + row * ps,
                        ps,
                        map[row][col]
                    );
                }
            }
        }
    },

    // Draw text with pixel font styling
    drawText(text, x, y, color, size, align) {
        this.ctx.fillStyle = color || '#ffffff';
        this.ctx.font = (size || 12) + 'px Courier New';
        this.ctx.textAlign = align || 'left';
        this.ctx.textBaseline = 'top';
        this.ctx.fillText(text, Math.floor(x), Math.floor(y));
    },

    // Draw a health bar
    drawHealthBar(x, y, w, h, current, max, fgColor, bgColor) {
        this.drawRect(x, y, w, h, bgColor || COLORS.HEALTH_BG);
        const ratio = Math.max(0, current / max);
        this.drawRect(x, y, Math.floor(w * ratio), h, fgColor || COLORS.HEALTH);
        this.drawRectOutline(x, y, w, h, '#000000', 1);
    },

    // Draw a circle (pixelated)
    drawCircle(cx, cy, radius, color) {
        this.ctx.fillStyle = color;
        for (let y = -radius; y <= radius; y++) {
            for (let x = -radius; x <= radius; x++) {
                if (x * x + y * y <= radius * radius) {
                    this.ctx.fillRect(Math.floor(cx + x), Math.floor(cy + y), 1, 1);
                }
            }
        }
    },

    // Draw line between two points
    drawLine(x1, y1, x2, y2, color, width) {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width || 1;
        this.ctx.beginPath();
        this.ctx.moveTo(Math.floor(x1), Math.floor(y1));
        this.ctx.lineTo(Math.floor(x2), Math.floor(y2));
        this.ctx.stroke();
    },

    // Clear the canvas
    clear(color) {
        this.ctx.fillStyle = color || '#2d2d44';
        this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
    },

    // Draw a sprite with shadow
    drawSpriteWithShadow(x, y, drawFunc) {
        // Shadow
        this.ctx.globalAlpha = 0.3;
        this.ctx.fillStyle = '#000000';
        this.ctx.beginPath();
        this.ctx.ellipse(x + 16, y + 30, 10, 4, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 1.0;
        // Sprite
        drawFunc(x, y);
    },

    // Flash effect
    drawFlash(x, y, w, h, color, alpha) {
        this.ctx.globalAlpha = alpha;
        this.drawRect(x, y, w, h, color);
        this.ctx.globalAlpha = 1.0;
    },

    // Draw a particle
    drawParticle(x, y, size, color, alpha) {
        this.ctx.globalAlpha = alpha;
        this.drawRect(x, y, size, size, color);
        this.ctx.globalAlpha = 1.0;
    }
};
