# 📻 Morse Code Hero

> A modern, interactive web application to type, translate, play, and master International Morse Code — fully optimized for **Cloudflare Pages** and **Cloudflare Workers**.

![Morse Code Hero](https://raw.githubusercontent.com/whosh289-dotcom/morse-code-hero/main/public/favicon.ico)

---

## ✨ Features

### 1. 🎛️ Dual-Mode Morse Typer
- **Straight Key**: Tap / hold the physical telegraph key or keyboard (`Space` / `Enter`). Short press = Dit (`.`), long press = Dah (`-`).
- **Iambic Paddle**: Dedicated Dit (`[`) and Dah (`]`) paddles for authentic amateur radio CW practice.
- **Real-time Oscilloscope**: Live audio waveform display and Morse stream ribbon.
- **Live Text Decoding**: Auto-detects letters and words with configurable WPM speed (3–35 WPM).
- **Export & Audio Controls**: Replay transmissions, download as `.wav` audio files, backspace, and copy.

### 2. 🔄 Bidirectional Morse Translator
- Real-time two-way English ↔ Morse conversion.
- **Synchronized Audio Playback**: Highlights the current letter in real time as audio plays.
- **Optical Strobe / Flashlight**: Fullscreen blinking light mode for visual optical communication.
- **Audio File Generator**: Export any message directly into a `.wav` file.
- **Quick Presets**: Emergency SOS, CQ DX, 73 Best Regards, and Ham Radio shortcuts.

### 3. 🎮 Morse Code Hero & Koch Trainer
- **Rhythm Hero Game**: Test auditory recognition speed by guessing the character under time pressure with streak combos and confetti celebrations.
- **Koch Method CW Academy**: The gold-standard Ham Radio Morse learning method. Progressively unlocks new characters once you achieve ≥90% accuracy.

### 4. 📚 Comprehensive Reference & Dichotomic Tree
- **Filterable Chart**: Letters (A–Z), Numbers (0–9), Punctuation, Prosigns (`<SOS>`, `<AR>`, `<SK>`), and common Q-Codes (`73`, `CQ`, `QTH`, `QSL`).
- **Interactive Dichotomic Search Tree**: Visual binary decision tree showing how Morse code branches from Dit vs Dah.
- **Timing Guide**: PARIS standard breakdown and WPM calculation formulas.

### 5. 🎨 Retro & Modern Themes
- **Classic Dark**: Deep midnight navy.
- **Vintage Amber CRT**: Authentic telegraph phosphor amber glow.
- **Matrix Cyberpunk**: Terminal neon green.
- **Clean Light**: High-contrast daylight theme.

---

## 🚀 Quick Start

### Local Development
```bash
# Install dependencies
bun install   # or npm install

# Start development server
bun run dev   # or npm run dev
```

### Production Build
```bash
bun run build # or npm run build
```
The output will be built into the `dist/` directory.

---

## ☁️ Cloudflare Hosting

This project includes first-class support for **Cloudflare Pages** and **Cloudflare Workers**.

- **Cloudflare Pages**: Connect your Git repo to Cloudflare Pages, set build command to `bun run build`, and output directory to `dist`.
- **Cloudflare CLI**: Run `bunx wrangler pages deploy dist` or `bun run deploy`.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step instructions.

---

## 📜 License

MIT License.
