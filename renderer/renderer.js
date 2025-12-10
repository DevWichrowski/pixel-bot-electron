// Renderer process - UI logic
let isRunning = false;

// Elements
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const startBtn = document.getElementById('startBtn');
const errorText = document.getElementById('errorText');

const hpValue = document.getElementById('hpValue');
const manaValue = document.getElementById('manaValue');

// Tabs
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        tab.classList.add('active');
        document.getElementById(`${tab.dataset.tab}-tab`).classList.add('active');
    });
});

// Close button
document.getElementById('closeBtn').addEventListener('click', () => {
    window.close();
});

// Start/Stop button
startBtn.addEventListener('click', async () => {
    if (isRunning) {
        await window.electronAPI.stopBot();
    } else {
        await window.electronAPI.startBot();
    }
});

// Region selection
document.getElementById('selectHPBtn').addEventListener('click', async () => {
    const region = await window.electronAPI.selectRegion('hp');
    if (region) {
        document.getElementById('hpRegionStatus').textContent = `✓ ${region.width}x${region.height}`;
    }
});

document.getElementById('selectManaBtn').addEventListener('click', async () => {
    const region = await window.electronAPI.selectRegion('mana');
    if (region) {
        document.getElementById('manaRegionStatus').textContent = `✓ ${region.width}x${region.height}`;
    }
});

// Feature toggles
const toggles = [
    { id: 'healEnabled', feature: 'heal' },
    { id: 'criticalEnabled', feature: 'critical' },
    { id: 'manaEnabled', feature: 'mana' },
    { id: 'eaterEnabled', feature: 'eater' },
    { id: 'hasteEnabled', feature: 'haste' },
    { id: 'skinnerEnabled', feature: 'skinner' },
    { id: 'criticalIsPotion', feature: 'criticalIsPotion' }
];

toggles.forEach(({ id, feature }) => {
    document.getElementById(id).addEventListener('change', (e) => {
        window.electronAPI.toggleFeature(feature, e.target.checked);
    });
});

// Threshold inputs
const thresholds = [
    { id: 'healThreshold', feature: 'heal' },
    { id: 'criticalThreshold', feature: 'critical' },
    { id: 'manaThreshold', feature: 'mana' }
];

thresholds.forEach(({ id, feature }) => {
    document.getElementById(id).addEventListener('change', (e) => {
        window.electronAPI.setThreshold(feature, e.target.value);
    });
});

// Hotkey inputs
const hotkeys = [
    { id: 'healHotkey', feature: 'heal' },
    { id: 'criticalHotkey', feature: 'critical' },
    { id: 'manaHotkey', feature: 'mana' },
    { id: 'eaterHotkey', feature: 'eater' },
    { id: 'hasteHotkey', feature: 'haste' },
    { id: 'skinnerHotkey', feature: 'skinner' }
];

hotkeys.forEach(({ id, feature }) => {
    document.getElementById(id).addEventListener('change', (e) => {
        window.electronAPI.setHotkey(feature, e.target.value);
        // Update display if applicable
        const displayId = `${feature}HotkeyDisplay`;
        const display = document.getElementById(displayId);
        if (display) {
            display.textContent = `[${e.target.value}]`;
        }
    });
});

// Food type
document.getElementById('foodType').addEventListener('change', async (e) => {
    const config = await window.electronAPI.getConfig();
    config.eater = config.eater || {};
    config.eater.foodType = e.target.value;
    await window.electronAPI.setConfig(config);
});

// Reset config
document.getElementById('resetBtn').addEventListener('click', async () => {
    await window.electronAPI.resetConfig();
    location.reload();
});

// Status updates from main process
window.electronAPI.onStatusUpdate((data) => {
    if (data.isRunning !== undefined) {
        isRunning = data.isRunning;

        if (isRunning) {
            statusDot.classList.add('running');
            statusText.textContent = 'Running';
            startBtn.textContent = '■ STOP';
            startBtn.classList.remove('start');
            startBtn.classList.add('stop');
        } else {
            statusDot.classList.remove('running');
            statusText.textContent = 'Stopped';
            startBtn.textContent = '▶ START';
            startBtn.classList.remove('stop');
            startBtn.classList.add('start');
        }
    }

    if (data.error) {
        errorText.textContent = data.error;
    } else {
        errorText.textContent = '';
    }

    if (data.hp) {
        const hp = data.hp;
        hpValue.textContent = hp.current && hp.max ? `${hp.current}/${hp.max}` : '---/---';
    }

    if (data.mana) {
        const mana = data.mana;
        manaValue.textContent = mana.current && mana.max ? `${mana.current}/${mana.max}` : '---/---';
    }
});

// Load config on start
async function loadConfig() {
    const config = await window.electronAPI.getConfig();

    if (config.healer) {
        document.getElementById('healEnabled').checked = config.healer.healEnabled ?? true;
        document.getElementById('healThreshold').value = config.healer.healThreshold ?? 75;
        document.getElementById('healHotkey').value = config.healer.healHotkey ?? 'F1';
        document.getElementById('criticalEnabled').checked = config.healer.criticalEnabled ?? true;
        document.getElementById('criticalThreshold').value = config.healer.criticalThreshold ?? 50;
        document.getElementById('criticalHotkey').value = config.healer.criticalHotkey ?? 'F2';
        document.getElementById('criticalIsPotion').checked = config.healer.criticalIsPotion ?? false;
        document.getElementById('manaEnabled').checked = config.healer.manaEnabled ?? true;
        document.getElementById('manaThreshold').value = config.healer.manaThreshold ?? 60;
        document.getElementById('manaHotkey').value = config.healer.manaHotkey ?? 'F4';
    }

    if (config.eater) {
        document.getElementById('eaterEnabled').checked = config.eater.enabled ?? false;
        document.getElementById('foodType').value = config.eater.foodType ?? 'fire_mushroom';
        document.getElementById('eaterHotkey').value = config.eater.hotkey ?? ']';
        document.getElementById('eaterHotkeyDisplay').textContent = `[${config.eater.hotkey ?? ']'}]`;
    }

    if (config.haste) {
        document.getElementById('hasteEnabled').checked = config.haste.enabled ?? false;
        document.getElementById('hasteHotkey').value = config.haste.hotkey ?? 'x';
        document.getElementById('hasteHotkeyDisplay').textContent = `[${config.haste.hotkey ?? 'x'}]`;
    }

    if (config.skinner) {
        document.getElementById('skinnerEnabled').checked = config.skinner.enabled ?? false;
        document.getElementById('skinnerHotkey').value = config.skinner.hotkey ?? '[';
        document.getElementById('skinnerHotkeyDisplay').textContent = `[${config.skinner.hotkey ?? '['}]`;
    }

    if (config.regions) {
        if (config.regions.hp) {
            document.getElementById('hpRegionStatus').textContent = `✓ ${config.regions.hp.width}x${config.regions.hp.height}`;
        }
        if (config.regions.mana) {
            document.getElementById('manaRegionStatus').textContent = `✓ ${config.regions.mana.width}x${config.regions.mana.height}`;
        }
    }
}

loadConfig();
