const FOODS = {
    fire_mushroom: { name: 'Fire Mushroom', duration: 432 },
    brown_mushroom: { name: 'Brown Mushroom', duration: 264 }
};

class AutoEater {
    constructor(keyPressService) {
        this.keyPress = keyPressService;

        this.enabled = false;
        this.hotkey = ']';
        this.foodType = 'fire_mushroom';

        this.nextEatTime = Infinity;
        this.eatCount = 0;
    }

    get food() {
        return FOODS[this.foodType] || FOODS.fire_mushroom;
    }

    setConfig(config) {
        if (config.enabled !== undefined) this.toggle(config.enabled);
        if (config.foodType !== undefined) this.setFoodType(config.foodType);
        if (config.hotkey !== undefined) this.hotkey = config.hotkey;
    }

    setFoodType(type) {
        if (FOODS[type]) {
            this.foodType = type;
            console.log(`🍖 Food set to: ${this.food.name} (${this.food.duration}s)`);
        }
    }

    toggle(enabled) {
        this.enabled = enabled;

        if (enabled) {
            // Schedule first meal (don't eat immediately)
            const duration = this.food.duration * 2;
            const delay = duration + (Math.random() * 5 + 1); // 1-6s random
            this.nextEatTime = Date.now() + (delay * 1000);

            const nextTime = new Date(this.nextEatTime).toLocaleTimeString();
            console.log(`🍖 Auto Eater enabled. First meal at ${nextTime} (in ${Math.round(delay)}s)`);
        } else {
            console.log('🍖 Auto Eater disabled');
        }
    }

    checkAndEat() {
        if (!this.enabled) return;

        if (Date.now() >= this.nextEatTime) {
            this.eatNow();
        }
    }

    async eatNow() {
        // Press hotkey twice
        this.keyPress.pressKey(this.hotkey);

        await new Promise(r => setTimeout(r, 200 + Math.random() * 200));

        this.keyPress.pressKey(this.hotkey);
        this.eatCount += 2;

        // Schedule next meal
        const duration = this.food.duration * 2;
        const delay = duration + (Math.random() * 5 + 1);
        this.nextEatTime = Date.now() + (delay * 1000);

        const nextTime = new Date(this.nextEatTime).toLocaleTimeString();
        console.log(`🍖 Ate 2x ${this.food.name}. Next at ${nextTime} (in ${Math.round(delay)}s)`);
    }

    getStats() {
        return { eatCount: this.eatCount };
    }
}

module.exports = { AutoEater };
