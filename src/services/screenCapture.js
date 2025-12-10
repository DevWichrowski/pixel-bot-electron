const { screen } = require('electron');
const screenshot = require('screenshot-desktop');
const Jimp = require('jimp');

class ScreenCaptureService {
    constructor() {
        this.scaleFactor = 1.0;
        this.lastScreenBuffer = null;
        this.lastCaptureTime = 0;
        this.captureThrottle = 50; // Min ms between full captures
    }

    /**
     * Initialize and detect display settings (Windows)
     */
    init() {
        try {
            const primaryDisplay = screen.getPrimaryDisplay();
            this.scaleFactor = primaryDisplay.scaleFactor || 1.0;
            console.log(`📺 Windows display scale: ${this.scaleFactor * 100}%`);
        } catch (error) {
            console.warn('⚠️ Could not detect display scale, using 100%');
            this.scaleFactor = 1.0;
        }
    }

    /**
     * Capture entire screen (Windows optimized)
     * Uses screenshot-desktop which is fast on Windows
     * @returns {Promise<Buffer>} PNG image buffer
     */
    async captureScreen() {
        try {
            // Throttle captures for performance
            const now = Date.now();
            if (this.lastScreenBuffer && (now - this.lastCaptureTime) < this.captureThrottle) {
                return this.lastScreenBuffer;
            }

            const imgBuffer = await screenshot({ format: 'png' });
            this.lastScreenBuffer = imgBuffer;
            this.lastCaptureTime = now;
            return imgBuffer;
        } catch (error) {
            console.error('❌ Screen capture error:', error.message);
            return null;
        }
    }

    /**
     * Capture and crop a specific region (Windows optimized)
     * @param {Object} region - {x, y, width, height}
     * @returns {Promise<Buffer>} Cropped PNG buffer
     */
    async captureRegion(region) {
        try {
            const imgBuffer = await this.captureScreen();
            if (!imgBuffer) return null;

            const image = await Jimp.read(imgBuffer);

            // Apply Windows DPI scaling
            const x = Math.round(region.x * this.scaleFactor);
            const y = Math.round(region.y * this.scaleFactor);
            const w = Math.round(region.width * this.scaleFactor);
            const h = Math.round(region.height * this.scaleFactor);

            // Safe bounds
            const cropX = Math.max(0, Math.min(x, image.bitmap.width - 1));
            const cropY = Math.max(0, Math.min(y, image.bitmap.height - 1));
            const cropW = Math.min(w, image.bitmap.width - cropX);
            const cropH = Math.min(h, image.bitmap.height - cropY);

            if (cropW <= 0 || cropH <= 0) {
                return null;
            }

            image.crop(cropX, cropY, cropW, cropH);
            return await image.getBufferAsync(Jimp.MIME_PNG);
        } catch (error) {
            console.error('❌ Region capture error:', error.message);
            return null;
        }
    }
}

module.exports = { ScreenCaptureService };
