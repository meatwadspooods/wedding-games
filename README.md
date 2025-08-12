# Yousuf & Rushmia's Wedding Connections Game

A mobile-friendly Connections game for wedding guests to play!

## Features

- 🎮 NYT Connections-style gameplay
- 📱 Made for ALL phone sizes
- 🎨 Simple and clean design
- 💡 Hint system
- 🔀 Shuffle board
- ⌨️ Keyboard shortcuts
- 📊 Stats tracking

## Setup

### Local Development

1. Clone this repository
2. Open `index.html` in VS Code
3. Install "Live Server" extension
4. Right-click `index.html` → "Open with Live Server"

### Customization

Edit `js/categories.js` to add your own categories:

```javascript
const CATEGORIES = [
    {
        title: "YOUR CATEGORY NAME",
        words: ["WORD1", "WORD2", "WORD3", "WORD4"],
        difficulty: 1,  // 1-4 (easy to hard)
        hint: "Optional hint text"
    }
];
```
