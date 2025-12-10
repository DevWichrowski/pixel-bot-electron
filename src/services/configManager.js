const Store = require('electron-store');

const schema = {
    regions: {
        type: 'object',
        properties: {
            hp: { type: ['object', 'null'] },
            mana: { type: ['object', 'null'] }
        },
        default: { hp: null, mana: null }
    },
    healer: {
        type: 'object',
        properties: {
            healEnabled: { type: 'boolean', default: true },
            healThreshold: { type: 'number', default: 75 },
            healHotkey: { type: 'string', default: 'F1' },
            criticalEnabled: { type: 'boolean', default: true },
            criticalThreshold: { type: 'number', default: 50 },
            criticalHotkey: { type: 'string', default: 'F2' },
            criticalIsPotion: { type: 'boolean', default: false },
            manaEnabled: { type: 'boolean', default: true },
            manaThreshold: { type: 'number', default: 60 },
            manaHotkey: { type: 'string', default: 'F4' }
        },
        default: {}
    },
    eater: {
        type: 'object',
        properties: {
            enabled: { type: 'boolean', default: false },
            foodType: { type: 'string', default: 'fire_mushroom' },
            hotkey: { type: 'string', default: ']' }
        },
        default: {}
    },
    haste: {
        type: 'object',
        properties: {
            enabled: { type: 'boolean', default: false },
            hotkey: { type: 'string', default: 'x' }
        },
        default: {}
    },
    skinner: {
        type: 'object',
        properties: {
            enabled: { type: 'boolean', default: false },
            hotkey: { type: 'string', default: '[' }
        },
        default: {}
    }
};

class ConfigManager {
    constructor() {
        this.store = new Store({ schema });
        console.log('✅ Config loaded');
    }

    get(key) {
        return this.store.get(key);
    }

    set(key, value) {
        this.store.set(key, value);
        console.log(`✅ Config saved: ${key}`);
    }

    getAll() {
        return {
            regions: this.store.get('regions'),
            healer: this.store.get('healer'),
            eater: this.store.get('eater'),
            haste: this.store.get('haste'),
            skinner: this.store.get('skinner')
        };
    }

    setAll(config) {
        if (config.regions) this.store.set('regions', config.regions);
        if (config.healer) this.store.set('healer', config.healer);
        if (config.eater) this.store.set('eater', config.eater);
        if (config.haste) this.store.set('haste', config.haste);
        if (config.skinner) this.store.set('skinner', config.skinner);
    }

    reset() {
        this.store.clear();
        console.log('🔄 Config reset');
    }

    // Convenience methods
    setHPRegion(region) {
        const regions = this.store.get('regions') || {};
        regions.hp = region;
        this.store.set('regions', regions);
    }

    setManaRegion(region) {
        const regions = this.store.get('regions') || {};
        regions.mana = region;
        this.store.set('regions', regions);
    }
}

module.exports = { ConfigManager };
