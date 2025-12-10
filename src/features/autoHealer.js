const COOLDOWN = 1000; // 1 second in ms

class AutoHealer {
    constructor(keyPressService) {
        this.keyPress = keyPressService;

        // Config
        this.heal = { enabled: true, threshold: 75, hotkey: 'F1' };
        this.critical = { enabled: true, threshold: 50, hotkey: 'F2' };
        this.mana = { enabled: true, threshold: 60, hotkey: 'F4' };
        this.criticalIsPotion = false;

        // Max values (auto-detected)
        this.maxHP = null;
        this.maxMana = null;

        // Cooldown tracking
        this.lastCastTime = 0;

        // Stats
        this.healCount = 0;
        this.criticalCount = 0;
        this.manaCount = 0;
    }

    setConfig(config) {
        if (config.healEnabled !== undefined) this.heal.enabled = config.healEnabled;
        if (config.healThreshold !== undefined) this.heal.threshold = config.healThreshold;
        if (config.healHotkey !== undefined) this.heal.hotkey = config.healHotkey;
        if (config.criticalEnabled !== undefined) this.critical.enabled = config.criticalEnabled;
        if (config.criticalThreshold !== undefined) this.critical.threshold = config.criticalThreshold;
        if (config.criticalHotkey !== undefined) this.critical.hotkey = config.criticalHotkey;
        if (config.criticalIsPotion !== undefined) this.criticalIsPotion = config.criticalIsPotion;
        if (config.manaEnabled !== undefined) this.mana.enabled = config.manaEnabled;
        if (config.manaThreshold !== undefined) this.mana.threshold = config.manaThreshold;
        if (config.manaHotkey !== undefined) this.mana.hotkey = config.manaHotkey;
    }

    isOnCooldown() {
        return (Date.now() - this.lastCastTime) < COOLDOWN;
    }

    getHPPercent(current) {
        if (!this.maxHP || !current) return 100;
        return (current / this.maxHP) * 100;
    }

    getManaPercent(current) {
        if (!this.maxMana || !current) return 100;
        return (current / this.maxMana) * 100;
    }

    /**
     * Check and heal if needed
     * @param {number} currentHP 
     * @param {number} maxHP 
     * @returns {string|null} - "heal", "critical", or null
     */
    checkAndHeal(currentHP, maxHP) {
        if (maxHP && !this.maxHP) {
            this.maxHP = maxHP;
            console.log(`📊 Max HP auto-detected: ${maxHP}`);
        }

        if (!this.maxHP || this.isOnCooldown()) return null;

        const hpPercent = this.getHPPercent(currentHP);

        // Critical has priority
        if (this.critical.enabled && hpPercent < this.critical.threshold) {
            this.keyPress.pressKey(this.critical.hotkey);
            this.lastCastTime = Date.now();
            this.criticalCount++;
            console.log(`🩹 Critical heal: ${this.critical.hotkey} (${hpPercent.toFixed(0)}%)`);
            return 'critical';
        }

        // Normal heal
        if (this.heal.enabled && hpPercent < this.heal.threshold) {
            this.keyPress.pressKey(this.heal.hotkey);
            this.lastCastTime = Date.now();
            this.healCount++;
            console.log(`🩹 Heal: ${this.heal.hotkey} (${hpPercent.toFixed(0)}%)`);
            return 'heal';
        }

        return null;
    }

    /**
     * Check and restore mana if needed
     * @param {number} currentMana 
     * @param {number} maxMana 
     * @returns {boolean}
     */
    checkAndRestoreMana(currentMana, maxMana) {
        if (maxMana && !this.maxMana) {
            this.maxMana = maxMana;
            console.log(`📊 Max Mana auto-detected: ${maxMana}`);
        }

        if (!this.maxMana || this.isOnCooldown()) return false;

        const manaPercent = this.getManaPercent(currentMana);

        if (this.mana.enabled && manaPercent < this.mana.threshold) {
            this.keyPress.pressKey(this.mana.hotkey);
            this.lastCastTime = Date.now();
            this.manaCount++;
            console.log(`🔷 Mana restore: ${this.mana.hotkey} (${manaPercent.toFixed(0)}%)`);
            return true;
        }

        return false;
    }

    /**
     * Check with critical-is-potion mode (shared cooldown with mana)
     */
    checkCriticalAndManaWithPriority(currentHP, maxHP, currentMana, maxMana) {
        if (maxHP && !this.maxHP) this.maxHP = maxHP;
        if (maxMana && !this.maxMana) this.maxMana = maxMana;

        if (this.isOnCooldown()) return { heal: null, mana: false };

        const hpPercent = this.maxHP ? this.getHPPercent(currentHP) : 100;
        const manaPercent = this.maxMana ? this.getManaPercent(currentMana) : 100;

        // Critical has priority
        if (this.critical.enabled && hpPercent < this.critical.threshold) {
            this.keyPress.pressKey(this.critical.hotkey);
            this.lastCastTime = Date.now();
            this.criticalCount++;
            console.log(`🩹 Critical heal (potion): ${this.critical.hotkey}`);
            return { heal: 'critical', mana: false };
        }

        // Mana
        if (this.mana.enabled && manaPercent < this.mana.threshold) {
            this.keyPress.pressKey(this.mana.hotkey);
            this.lastCastTime = Date.now();
            this.manaCount++;
            console.log(`🔷 Mana restore: ${this.mana.hotkey}`);
            return { heal: null, mana: true };
        }

        return { heal: null, mana: false };
    }

    getStats() {
        return {
            healCount: this.healCount,
            criticalCount: this.criticalCount,
            manaCount: this.manaCount
        };
    }
}

module.exports = { AutoHealer };
