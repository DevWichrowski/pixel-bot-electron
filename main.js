const { app, BrowserWindow, ipcMain, screen, globalShortcut } = require('electron');
const path = require('path');
const { Bot } = require('./src/bot');

let mainWindow = null;
let regionSelectorWindow = null;
let bot = null;

function createWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;

    mainWindow = new BrowserWindow({
        width: 300,
        height: 580,
        x: 20,
        y: 100,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        resizable: false,
        skipTaskbar: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.loadFile('renderer/index.html');

    // Initialize bot
    bot = new Bot();
    bot.on('statusUpdate', (data) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('status-update', data);
        }
    });

    console.log('🤖 Pixel Bot started (Windows)');
}

// IPC Handlers
ipcMain.handle('start-bot', async () => {
    if (bot) {
        await bot.start();
        return { success: true };
    }
    return { success: false, error: 'Bot not initialized' };
});

ipcMain.handle('stop-bot', async () => {
    if (bot) {
        bot.stop();
        return { success: true };
    }
    return { success: false };
});

ipcMain.handle('get-config', async () => {
    if (bot) {
        return bot.getConfig();
    }
    return {};
});

ipcMain.handle('set-config', async (event, config) => {
    if (bot) {
        bot.setConfig(config);
        return { success: true };
    }
    return { success: false };
});

ipcMain.handle('select-region', async (event, type) => {
    return new Promise((resolve) => {
        const display = screen.getPrimaryDisplay();

        regionSelectorWindow = new BrowserWindow({
            x: display.bounds.x,
            y: display.bounds.y,
            width: display.bounds.width,
            height: display.bounds.height,
            frame: false,
            transparent: true,
            alwaysOnTop: true,
            hasShadow: false,
            resizable: false,
            movable: false,
            fullscreen: false,
            webPreferences: {
                preload: path.join(__dirname, 'preload.js'),
                contextIsolation: true,
                nodeIntegration: false
            }
        });

        regionSelectorWindow.setIgnoreMouseEvents(false);
        regionSelectorWindow.loadFile('renderer/regionSelector.html');

        ipcMain.once('region-selected', (event, region) => {
            if (regionSelectorWindow && !regionSelectorWindow.isDestroyed()) {
                regionSelectorWindow.close();
            }
            regionSelectorWindow = null;

            if (region && bot) {
                if (type === 'hp') {
                    bot.setHPRegion(region);
                } else if (type === 'mana') {
                    bot.setManaRegion(region);
                }
            }
            resolve(region);
        });

        ipcMain.once('region-cancelled', () => {
            if (regionSelectorWindow && !regionSelectorWindow.isDestroyed()) {
                regionSelectorWindow.close();
            }
            regionSelectorWindow = null;
            resolve(null);
        });
    });
});

ipcMain.handle('toggle-feature', async (event, feature, enabled) => {
    if (bot) {
        bot.toggleFeature(feature, enabled);
        return { success: true };
    }
    return { success: false };
});

ipcMain.handle('set-threshold', async (event, feature, value) => {
    if (bot) {
        bot.setThreshold(feature, value);
        return { success: true };
    }
    return { success: false };
});

ipcMain.handle('set-hotkey', async (event, feature, key) => {
    if (bot) {
        bot.setHotkey(feature, key);
        return { success: true };
    }
    return { success: false };
});

ipcMain.handle('reset-config', async () => {
    if (bot) {
        bot.resetConfig();
        return { success: true };
    }
    return { success: false };
});

app.whenReady().then(() => {
    createWindow();
});

app.on('window-all-closed', () => {
    if (bot) {
        bot.stop();
    }
    app.quit();
});

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});
