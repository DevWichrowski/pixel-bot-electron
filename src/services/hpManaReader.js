const { createWorker } = require('tesseract.js');
const Jimp = require('jimp');
const path = require('path');

class HPManaReader {
    constructor() {
        this.worker = null;
        this.isInitialized = false;
        this.isInitializing = false;

        this.hpRegion = null;
        this.manaRegion = null;

        // Cache last valid readings
        this.lastHP = { current: null, max: null };
        this.lastMana = { current: null, max: null };

        // Reduced debug frequency for performance
        this.debugMode = false;
        this.debugCounter = 0;
    }

    async initialize() {
        if (this.isInitialized || this.isInitializing) return;
        this.isInitializing = true;

        console.log('🔍 Initializing Tesseract OCR (Windows optimized)...');
        
        try {
            // Use legacy engine for faster processing on Windows
            // Legacy is faster than LSTM for simple digit recognition
            this.worker = await createWorker('eng', 1, {
                // Use local traineddata for faster loading
                langPath: path.join(__dirname, '../../'),
                // Legacy engine is faster for digits
                legacyCore: true,
                legacyLang: true,
            });

            // Configure for digits only - optimized for speed
            await this.worker.setParameters({
                tessedit_char_whitelist: '0123456789/',
                tessedit_pageseg_mode: '7', // Single line
                tessedit_ocr_engine_mode: '0', // Legacy engine (faster for digits)
            });

            this.isInitialized = true;
            this.isInitializing = false;
            console.log('✅ Tesseract OCR ready (Windows optimized)');
        } catch (error) {
            this.isInitializing = false;
            console.error('❌ Failed to initialize OCR:', error.message);
            throw error;
        }
    }

    async terminate() {
        if (this.worker) {
            await this.worker.terminate();
            this.worker = null;
            this.isInitialized = false;
        }
    }

    setRegions(hp, mana) {
        if (hp) {
            this.hpRegion = hp;
            console.log(`📍 HP region set: ${JSON.stringify(hp)}`);
        }
        if (mana) {
            this.manaRegion = mana;
            console.log(`📍 Mana region set: ${JSON.stringify(mana)}`);
        }
    }

    get isConfigured() {
        return this.hpRegion !== null && this.manaRegion !== null;
    }

    /**
     * Preprocess image for optimal OCR on Windows
     * Optimized pipeline for Tibia pixel fonts
     * @param {Buffer} imageBuffer 
     * @returns {Promise<Buffer>}
     */
    async preprocessImage(imageBuffer) {
        const image = await Jimp.read(imageBuffer);
        
        // Scale up 4x for better digit recognition (faster than 3x with better accuracy)
        const scale = 4;
        image.resize(
            image.bitmap.width * scale, 
            image.bitmap.height * scale, 
            Jimp.RESIZE_NEAREST_NEIGHBOR
        );
        
        // Convert to greyscale
        image.greyscale();
        
        // High contrast for crisp digits
        image.contrast(0.7);
        
        // Normalize brightness
        image.normalize();
        
        return await image.getBufferAsync(Jimp.MIME_PNG);
    }

    /**
     * Perform OCR on image buffer - Windows optimized
     * @param {Buffer} imageBuffer - PNG image buffer
     * @param {string} label - Debug label
     * @returns {Promise<{current: number, max: number}|null>}
     */
    async performOCR(imageBuffer, label = null) {
        if (!this.isInitialized || !this.worker) {
            return null;
        }

        try {
            // Preprocess for optimal recognition
            const processedBuffer = await this.preprocessImage(imageBuffer);

            // Recognize with optimized settings
            const { data: { text } } = await this.worker.recognize(processedBuffer);
            const cleanText = text.trim();

            if (label && this.debugMode) {
                console.log(`🔍 ${label} OCR: "${cleanText}"`);
            }

            const parsed = this.parseCurrentMax(cleanText);

            if (parsed && label && this.debugMode) {
                console.log(`✅ ${label}: ${parsed.current}/${parsed.max}`);
            }

            return parsed;
        } catch (error) {
            if (label) {
                console.error(`⚠️ ${label} OCR error:`, error.message);
            }
            return null;
        }
    }

    /**
     * Parse "current/max" format with enhanced cleaning
     * @param {string} text 
     * @returns {{current: number, max: number}|null}
     */
    parseCurrentMax(text) {
        // Aggressive cleaning for common OCR mistakes
        let cleaned = text
            .replace(/\s/g, '')
            .replace(/,/g, '')
            .replace(/\./g, '')
            .replace(/O/g, '0')
            .replace(/o/g, '0')
            .replace(/l/g, '1')
            .replace(/I/g, '1')
            .replace(/i/g, '1')
            .replace(/\|/g, '/')
            .replace(/\\/g, '/')
            .replace(/S/g, '5')
            .replace(/s/g, '5')
            .replace(/B/g, '8')
            .replace(/G/g, '6')
            .replace(/g/g, '9')
            .replace(/Z/g, '2')
            .replace(/z/g, '2');

        // Match pattern: digits/digits
        const match = cleaned.match(/(\d+)\/(\d+)/);
        if (!match) return null;

        const current = parseInt(match[1], 10);
        const max = parseInt(match[2], 10);

        // Validate - allow current to be 0 for dead state
        if (current > max) return null;
        if (current < 0 || max < 1 || current > 99999 || max > 99999) return null;

        return { current, max };
    }

    /**
     * Read status from captured regions - parallel OCR for speed
     * @param {Buffer} hpBuffer - HP region image
     * @param {Buffer} manaBuffer - Mana region image
     * @returns {Promise<Object>}
     */
    async readStatus(hpBuffer, manaBuffer) {
        this.debugCounter++;
        const shouldDebug = this.debugMode && this.debugCounter % 50 === 1;

        const result = {
            hp: { ...this.lastHP },
            mana: { ...this.lastMana }
        };

        // Sequential OCR (single worker, but fast)
        if (hpBuffer) {
            const hp = await this.performOCR(hpBuffer, shouldDebug ? 'HP' : null);
            if (hp) {
                result.hp = hp;
                this.lastHP = hp;
            }
        }

        if (manaBuffer) {
            const mana = await this.performOCR(manaBuffer, shouldDebug ? 'Mana' : null);
            if (mana) {
                result.mana = mana;
                this.lastMana = mana;
            }
        }

        return result;
    }

    reset() {
        this.lastHP = { current: null, max: null };
        this.lastMana = { current: null, max: null };
    }
}

module.exports = { HPManaReader };
