const { exec } = require('child_process');

// Try to use robotjs for native key presses (much faster)
let robot = null;
try {
    robot = require('robotjs');
    console.log('⌨️ KeyPress: Using robotjs (native, fast)');
} catch (e) {
    console.log('⌨️ KeyPress: robotjs not available, using PowerShell');
}

class KeyPressService {
    constructor() {
        this.useRobot = robot !== null;
        this.keyQueue = [];
        this.isProcessing = false;
        console.log(`⌨️ KeyPress service ready (Windows, ${this.useRobot ? 'native' : 'PowerShell'})`);
    }

    /**
     * Get Windows virtual key code for PowerShell fallback
     */
    getVirtualKeyCode(key) {
        const normalizedKey = key.toLowerCase();

        const winKeyCodes = {
            'f1': 0x70, 'f2': 0x71, 'f3': 0x72, 'f4': 0x73,
            'f5': 0x74, 'f6': 0x75, 'f7': 0x76, 'f8': 0x77,
            'f9': 0x78, 'f10': 0x79, 'f11': 0x7A, 'f12': 0x7B,
            'space': 0x20, 'return': 0x0D, 'enter': 0x0D,
            'escape': 0x1B, 'esc': 0x1B, 'tab': 0x09, 'backspace': 0x08,
            '[': 0xDB, ']': 0xDD, '-': 0xBD, '=': 0xBB,
            ';': 0xBA, "'": 0xDE, ',': 0xBC, '.': 0xBE, '/': 0xBF
        };

        // Letters A-Z
        if (normalizedKey.length === 1 && normalizedKey >= 'a' && normalizedKey <= 'z') {
            return 0x41 + normalizedKey.charCodeAt(0) - 'a'.charCodeAt(0);
        }
        // Numbers 0-9
        if (normalizedKey.length === 1 && normalizedKey >= '0' && normalizedKey <= '9') {
            return 0x30 + parseInt(normalizedKey);
        }

        return winKeyCodes[normalizedKey];
    }

    /**
     * Convert key to robotjs format
     */
    getRobotKey(key) {
        const normalized = key.toLowerCase();

        // robotjs uses different naming
        const mapping = {
            'escape': 'escape',
            'esc': 'escape',
            'return': 'enter',
            'space': 'space',
            'backspace': 'backspace',
            'tab': 'tab'
        };

        return mapping[normalized] || normalized;
    }

    /**
     * Press key using robotjs (native, instant)
     */
    pressKeyNative(key) {
        try {
            const robotKey = this.getRobotKey(key);
            robot.keyTap(robotKey);
            console.log(`⌨️ [native] Pressed: ${key}`);
            return true;
        } catch (error) {
            console.warn(`⚠️ Native key press failed for "${key}":`, error.message);
            return false;
        }
    }

    /**
     * Press key using PowerShell (fallback)
     */
    pressKeyPowerShell(key) {
        const keycode = this.getVirtualKeyCode(key);

        if (keycode === undefined) {
            console.warn(`⚠️ Unknown key: ${key}`);
            return false;
        }

        // Optimized PowerShell command (single line, faster)
        const psCommand = `powershell -NoProfile -Command "Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class KB{[DllImport(\\\"user32.dll\\\")]public static extern void keybd_event(byte k,byte s,uint f,UIntPtr e);}';[KB]::keybd_event(${keycode},0,0,[UIntPtr]::Zero);Start-Sleep -Milliseconds 30;[KB]::keybd_event(${keycode},0,2,[UIntPtr]::Zero)"`;

        exec(psCommand, (error) => {
            if (error) {
                console.error(`❌ PowerShell key press failed "${key}":`, error.message);
            } else {
                console.log(`⌨️ [PS] Pressed: ${key}`);
            }
        });

        return true;
    }

    /**
     * Press a key - uses fastest available method
     * @param {string} key - Key name (e.g., "F1", "x", "[")
     */
    pressKey(key) {
        if (!key) return false;

        if (this.useRobot) {
            return this.pressKeyNative(key);
        } else {
            return this.pressKeyPowerShell(key);
        }
    }
}

module.exports = { KeyPressService };
