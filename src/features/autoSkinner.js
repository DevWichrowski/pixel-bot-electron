// Note: Mouse event detection in Electron is tricky cross-platform
// This implementation uses a workaround with global shortcuts or polling

class AutoSkinner {
    constructor(keyPressService) {
        this.keyPress = keyPressService;

        this.enabled = false;
        this.hotkey = '[';

        this.skinCount = 0;
    }

    setConfig(config) {
        if (config.enabled !== undefined) this.toggle(config.enabled);
        if (config.hotkey !== undefined) this.hotkey = config.hotkey;
    }

    toggle(enabled) {
        this.enabled = enabled;
        console.log(`🔪 Auto Skinner ${enabled ? 'ENABLED' : 'DISABLED'} (Hotkey: ${this.hotkey})`);
    }

    /**
     * Called when right-click is detected
     * This should be triggered from the main process via mouse hooks
     */
    async onRightClick() {
        if (!this.enabled) return;

        // Random delay 0.2-0.4s
        const delay = 200 + Math.random() * 200;
        await new Promise(r => setTimeout(r, delay));

        this.keyPress.pressKey(this.hotkey);
        this.skinCount++;
        console.log(`🔪 Skinned! (in ${(delay / 1000).toFixed(3)}s)`);
    }

    getStats() {
        return { skinCount: this.skinCount };
    }
}

module.exports = { AutoSkinner };
