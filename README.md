# Pixel Bot (Windows)

🎮 Tibia pixel bot for Windows - auto-heal, auto-mana, auto-haste, skinner, eater.

## Features

- **Auto Heal** - Automatically heals when HP drops below threshold
- **Critical Heal** - Emergency healing at low HP (can use potions)
- **Auto Mana** - Restores mana when low
- **Auto Haste** - Automatically casts haste
- **Auto Eater** - Eats food automatically
- **Skinner** - Auto-skin corpses

## Requirements

- Windows 10/11 (64-bit)
- Node.js 20.x or newer

## Installation

```bash
# Install dependencies
npm install

# Run the application
npm start
```

## Building

```bash
# Build portable EXE
npm run build:portable

# Build installer
npm run build:installer
```

## Usage

1. Go to **CONFIG** tab
2. Click **SELECT** for HP Region and draw a box around HP values in game
3. Click **SELECT** for Mana Region and draw a box around Mana values
4. Configure hotkeys (F1, F2, F4, etc.)
5. Set thresholds (heal at 75%, critical at 50%, mana at 60%)
6. Click **START**

## Tech Stack

- Electron
- Tesseract.js (OCR)
- screenshot-desktop
- Jimp (image processing)

## License

MIT
