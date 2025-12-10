class AutoHaste {
    constructor(keyPressService) {
        this.keyPress = keyPressService;

        this.enabled = false;
        this.hotkey = 'x';

        this.nextCastTime = Infinity;
        this.castCount = 0;
    }

    setConfig(config) {
        if (config.enabled !== undefined) this.toggle(config.enabled);
        if (config.hotkey !== undefined) this.hotkey = config.hotkey;
    }

    toggle(enabled) {
        this.enabled = enabled;

        if (enabled) {
            // Schedule first cast (don't cast immediately)
            const delay = 31 + Math.random() * 2; // 31-33s
            this.nextCastTime = Date.now() + (delay * 1000);

            const nextTime = new Date(this.nextCastTime).toLocaleTimeString();
            console.log(`⚡ Auto Haste ENABLED. First cast at ${nextTime} (in ${delay.toFixed(1)}s)`);
        } else {
            console.log('⚡ Auto Haste DISABLED');
        }
    }

    checkAndCast() {
        if (!this.enabled) return;

        if (Date.now() >= this.nextCastTime) {
            this.castNow();
        }
    }

    castNow() {
        this.keyPress.pressKey(this.hotkey);
        this.castCount++;

        // Schedule next cast
        const delay = 31 + Math.random() * 2; // 31-33s
        this.nextCastTime = Date.now() + (delay * 1000);

        const nextTime = new Date(this.nextCastTime).toLocaleTimeString();
        console.log(`⚡ Cast Haste. Next at ${nextTime} (in ${delay.toFixed(1)}s)`);
    }

    getStats() {
        return { castCount: this.castCount };
    }
}

module.exports = { AutoHaste };
