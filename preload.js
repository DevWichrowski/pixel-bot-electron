const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Bot control
    startBot: () => ipcRenderer.invoke('start-bot'),
    stopBot: () => ipcRenderer.invoke('stop-bot'),

    // Config
    getConfig: () => ipcRenderer.invoke('get-config'),
    setConfig: (config) => ipcRenderer.invoke('set-config', config),
    resetConfig: () => ipcRenderer.invoke('reset-config'),

    // Region selection
    selectRegion: (type) => ipcRenderer.invoke('select-region', type),
    sendRegionSelected: (region) => ipcRenderer.send('region-selected', region),
    sendRegionCancelled: () => ipcRenderer.send('region-cancelled'),

    // Features
    toggleFeature: (feature, enabled) => ipcRenderer.invoke('toggle-feature', feature, enabled),
    setThreshold: (feature, value) => ipcRenderer.invoke('set-threshold', feature, value),
    setHotkey: (feature, key) => ipcRenderer.invoke('set-hotkey', feature, key),

    // Status updates
    onStatusUpdate: (callback) => {
        ipcRenderer.on('status-update', (event, data) => callback(data));
    }
});
