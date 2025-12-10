const EventEmitter = require('events');
const { ScreenCaptureService } = require('./services/screenCapture');
const { HPManaReader } = require('./services/hpManaReader');
const { KeyPressService } = require('./services/keyPress');
const { ConfigManager } = require('./services/configManager');
const { AutoHealer } = require('./features/autoHealer');
const { AutoEater } = require('./features/autoEater');
const { AutoHaste } = require('./features/autoHaste');
const { AutoSkinner } = require('./features/autoSkinner');

class Bot extends EventEmitter {
    constructor() {
        super();

        // Services
        this.config = new ConfigManager();
        this.screenCapture = new ScreenCaptureService();
        this.reader = new HPManaReader();
        this.keyPress = new KeyPressService();

        // Features
        this.healer = new AutoHealer(this.keyPress);
        this.eater = new AutoEater(this.keyPress);
        this.haste = new AutoHaste(this.keyPress);
        this.skinner = new AutoSkinner(this.keyPress);

        // State
        this.isRunning = false;
        this.loopInterval = null;
        this.refreshRate = 100; // 100ms

        // Load config
        this.loadConfig();
    }

    loadConfig() {
        const cfg = this.config.getAll();

        // Set regions
        if (cfg.regions) {
            this.reader.setRegions(cfg.regions.hp, cfg.regions.mana);
        }

        // Set feature configs
        if (cfg.healer) this.healer.setConfig(cfg.healer);
        if (cfg.eater) this.eater.setConfig(cfg.eater);
        if (cfg.haste) this.haste.setConfig(cfg.haste);
        if (cfg.skinner) this.skinner.setConfig(cfg.skinner);
    }

    getConfig() {
        return this.config.getAll();
    }

    setConfig(newConfig) {
        this.config.setAll(newConfig);
        this.loadConfig();
    }

    setHPRegion(region) {
        this.reader.hpRegion = region;
        this.config.setHPRegion(region);
    }

    setManaRegion(region) {
        this.reader.manaRegion = region;
        this.config.setManaRegion(region);
    }

    resetConfig() {
        this.config.reset();
        this.reader.hpRegion = null;
        this.reader.manaRegion = null;
        this.loadConfig();
    }

    toggleFeature(feature, enabled) {
        switch (feature) {
            case 'heal':
                this.healer.heal.enabled = enabled;
                this.config.set('healer.healEnabled', enabled);
                break;
            case 'critical':
                this.healer.critical.enabled = enabled;
                this.config.set('healer.criticalEnabled', enabled);
                break;
            case 'mana':
                this.healer.mana.enabled = enabled;
                this.config.set('healer.manaEnabled', enabled);
                break;
            case 'criticalIsPotion':
                this.healer.criticalIsPotion = enabled;
                this.config.set('healer.criticalIsPotion', enabled);
                break;
            case 'eater':
                this.eater.toggle(enabled);
                this.config.set('eater.enabled', enabled);
                break;
            case 'haste':
                this.haste.toggle(enabled);
                this.config.set('haste.enabled', enabled);
                break;
            case 'skinner':
                this.skinner.toggle(enabled);
                this.config.set('skinner.enabled', enabled);
                break;
        }
    }

    setThreshold(feature, value) {
        const val = parseInt(value, 10);
        if (isNaN(val) || val < 1 || val > 99) return;

        switch (feature) {
            case 'heal':
                this.healer.heal.threshold = val;
                this.config.set('healer.healThreshold', val);
                break;
            case 'critical':
                this.healer.critical.threshold = val;
                this.config.set('healer.criticalThreshold', val);
                break;
            case 'mana':
                this.healer.mana.threshold = val;
                this.config.set('healer.manaThreshold', val);
                break;
        }
    }

    setHotkey(feature, key) {
        if (!key) return;

        switch (feature) {
            case 'heal':
                this.healer.heal.hotkey = key;
                this.config.set('healer.healHotkey', key);
                break;
            case 'critical':
                this.healer.critical.hotkey = key;
                this.config.set('healer.criticalHotkey', key);
                break;
            case 'mana':
                this.healer.mana.hotkey = key;
                this.config.set('healer.manaHotkey', key);
                break;
            case 'eater':
                this.eater.hotkey = key;
                this.config.set('eater.hotkey', key);
                break;
            case 'haste':
                this.haste.hotkey = key;
                this.config.set('haste.hotkey', key);
                break;
            case 'skinner':
                this.skinner.hotkey = key;
                this.config.set('skinner.hotkey', key);
                break;
        }
    }

    async start() {
        if (this.isRunning) return;

        // Check regions
        if (!this.reader.isConfigured) {
            console.log('⚠️ Set HP and Mana regions first!');
            this.emit('statusUpdate', {
                error: 'Set HP and Mana regions first!',
                isRunning: false
            });
            return;
        }

        // Initialize OCR
        await this.reader.initialize();

        this.isRunning = true;
        console.log('🤖 Bot started');

        // Start main loop
        this.loopInterval = setInterval(() => this.runLoop(), this.refreshRate);

        this.emit('statusUpdate', { isRunning: true, error: '' });
    }

    stop() {
        this.isRunning = false;

        if (this.loopInterval) {
            clearInterval(this.loopInterval);
            this.loopInterval = null;
        }

        console.log('🤖 Bot stopped');
        this.emit('statusUpdate', { isRunning: false });
    }

    async runLoop() {
        try {
            // Capture regions
            let hpBuffer = null;
            let manaBuffer = null;

            if (this.reader.hpRegion) {
                hpBuffer = await this.screenCapture.captureRegion(this.reader.hpRegion);
            }
            if (this.reader.manaRegion) {
                manaBuffer = await this.screenCapture.captureRegion(this.reader.manaRegion);
            }

            // Read status
            const status = await this.reader.readStatus(hpBuffer, manaBuffer);

            // Emit status update
            this.emit('statusUpdate', {
                isRunning: this.isRunning,
                hp: status.hp,
                mana: status.mana,
                stats: {
                    ...this.healer.getStats(),
                    ...this.eater.getStats(),
                    ...this.haste.getStats(),
                    ...this.skinner.getStats()
                }
            });

            // Process healing
            if (this.healer.criticalIsPotion) {
                this.healer.checkCriticalAndManaWithPriority(
                    status.hp.current, status.hp.max,
                    status.mana.current, status.mana.max
                );
                // Normal heal still independent
                this.healer.checkAndHeal(status.hp.current, status.hp.max);
            } else {
                this.healer.checkAndHeal(status.hp.current, status.hp.max);
                this.healer.checkAndRestoreMana(status.mana.current, status.mana.max);
            }

            // Other features
            this.eater.checkAndEat();
            this.haste.checkAndCast();

        } catch (error) {
            console.error('❌ Bot loop error:', error);
        }
    }
}

module.exports = { Bot };
