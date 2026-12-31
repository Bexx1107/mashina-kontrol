<div align="center">

# 🎮 MASHINA KONTROL
### Ultra-Low Latency Virtual PC Game Controller, Stream Deck & Precision Trackpad

*Turn any smartphone into a physical PC game controller with sub-millisecond response, zero mobile app installation, and zero cloud relays.*

[![GitHub Release](https://img.shields.io/badge/Release-v2.1.0-FF2A2A.svg?style=for-the-badge)](https://github.com/Bexx1107/mashina-kontrol/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-00F0FF.svg?style=for-the-badge)](LICENSE)
[![Latency: <0.1ms](https://img.shields.io/badge/Latency-%3C0.1ms%20Binary%20WS-00E676.svg?style=for-the-badge)](#-architecture--latency)
[![Gamepad: Native XInput](https://img.shields.io/badge/Gamepad-Native%20XInput%20(ViGEm)-FFB800.svg?style=for-the-badge)](#-native-gamepad-engine)
[![Platform: Windows & macOS](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS-8A99AD.svg?style=for-the-badge)](#-quick-start)
[![PWA: Zero-Install](https://img.shields.io/badge/Mobile-Zero--Install%20PWA-FF00AA.svg?style=for-the-badge)](#-zero-install-mobile-experience)

<br/>

[**🪟 Windows Setup**](https://github.com/Bexx1107/mashina-kontrol/releases/latest/download/Mashina-Kontrol-Setup-2.1.0.exe) &nbsp;&bull;&nbsp; [**⚡ Windows Portable**](https://github.com/Bexx1107/mashina-kontrol/releases/latest/download/Mashina-Kontrol-Portable-2.1.0.exe) &nbsp;&bull;&nbsp; [**🍏 macOS Apple Silicon (.dmg)**](https://github.com/Bexx1107/mashina-kontrol/releases/latest/download/Mashina.Kontrol-2.1.0-arm64.dmg) &nbsp;&bull;&nbsp; [**🍏 macOS Intel (.dmg)**](https://github.com/Bexx1107/mashina-kontrol/releases/latest/download/Mashina.Kontrol-2.1.0-x64.dmg)

<br/>

---

### 🕹️ Authentic Gamepad Layouts (Xbox Standard · PlayStation DualSense · SNES Retro)
<p align="center">
  <img src="public/screenshot-gamepad-xbox.png" width="32%" alt="Xbox Standard Layout" />
  <img src="public/screenshot-gamepad-ps.png" width="32%" alt="PlayStation DualSense Layout" />
  <img src="public/screenshot-gamepad-snes.png" width="32%" alt="SNES Retro Layout" />
</p>

### 🎛️ 12-Tile Macro Deck & 🖱️ Inertial Glass Trackpad with 10-Key Numpad
<p align="center">
  <img src="public/screenshot-deck.png" width="48%" alt="12-Tile Macro Deck" />
  <img src="public/screenshot-trackpad.png" width="48%" alt="Trackpad & Numpad" />
</p>

### ⌨️ Full QWERTY Keyboard & 📽️ Stage Presentation Remote with Teleprompter
<p align="center">
  <img src="public/screenshot-keyboard.png" width="32%" alt="Full Keyboard" />
  <img src="public/screenshot-remote.png" width="32%" alt="Stage Presentation Remote" />
  <img src="public/screenshot-teleprompter.png" width="32%" alt="Speaker Teleprompter" />
</p>

### ⚙️ In-App Button Customizer & 🎨 Industrial Hardware Themes
<p align="center">
  <img src="public/screenshot-customizer-modal.png" width="48%" alt="Button Customizer & Keybinding Modal" />
  <img src="public/screenshot-themes-modal.png" width="48%" alt="Hardware Themes Selector" />
</p>

---

</div>

## ⚡ Highlights

* **🎮 Genuine Windows XInput Gamepad**: Driven by the native **ViGEmBus** kernel driver. Windows and games (*Overcooked!*, *Rocket League*, *Elden Ring*, *Steam Big Picture*, *RetroArch*, *Forza*) recognize your phone as a **real physical Xbox 360 controller**.
* **⚡ Sub-Millisecond Input Latency (<0.1ms)**: Packaged RFC 6455 binary WebSockets stream inputs directly from your touch digitizer into the Windows OS input dispatch queue.
* **📱 Zero Mobile Installation**: No App Store downloads, no signed certificates, and no sideloading. Simply scan the desktop QR code to open the ultra-smooth Progressive Web App (PWA).
* **🖐️ 100% Freely Movable & Scalable**: In Edit Mode (wrench ⚙️), every single module—D-pad, face diamond, thumbsticks, and **L1/L2 and R1/R2 shoulder clusters**—can be dragged anywhere and scaled between 50% and 200%.
* **🔒 100% Private & Local**: Zero cloud relays, zero accounts, zero analytics. Pair securely over your local Wi-Fi with an automatic 4-digit PIN.
* **👥 8-Player Couch Co-Op**: Connect up to 8 smartphones simultaneously for local multiplayer party gaming.

---

## 🛠️ The 6 Modular Decks

| Deck | Description | Key Features |
|---|---|---|
| **1. 🎮 Virtual Gamepad** | Complete replacement for physical controllers | Xbox Asymmetrical, PS Symmetrical & SNES Retro layouts. Dual dynamic thumbsticks, haptic triggers, L1/L2 & R1/R2 shoulder buttons. |
| **2. 🎛️ Stream Deck** | 12 tactile broadcast macro tiles | Discord Mute/Deafen, OBS Studio scene switching (`F13`–`F15`), clip recording (`F16`), screenshot (`Win+Shift+S`), and media transport. |
| **3. 🖱️ Glass Trackpad** | Precision laptop-grade touchpad + numpad | Momentum physics, 1-finger glide, 2-finger scroll/right-click, mechanical click rockers, and full 10-key numeric keypad. |
| **4. ⌨️ Full Keyboard** | Wireless desktop QWERTY input | Latched modifiers (`Ctrl`, `Alt`, `Shift`, `Win`), arrow keys, function keys, and instantaneous single-tap text beams. |
| **5. 📽️ Presentation Remote** | Stage clicker & teleprompter | Oversized slide controls (`F5`, `Next`, `Prev`), audience blackout (`B`) and whiteout (`W`) switches, and live elapsed timer. |
| **6. 🖥️ Command Hub** | Desktop monitor & system tray host | Live mechanical wireframe visualizer, QR pairing code, PIN editor, and multiplayer lobby slot manager. |

---

## 🚀 Quick Start

### 🪟 Windows (10 / 11)
* **[Mashina-Kontrol-Setup-2.1.0.exe](https://github.com/Bexx1107/mashina-kontrol/releases/latest/download/Mashina-Kontrol-Setup-2.1.0.exe)** *(Recommended — full Windows installer with Start Menu & Desktop shortcuts)*
* **[Mashina-Kontrol-Portable-2.1.0.exe](https://github.com/Bexx1107/mashina-kontrol/releases/latest/download/Mashina-Kontrol-Portable-2.1.0.exe)** *(Zero-install standalone executable — double-click and play)*

### 🍏 macOS (Community Preview)
* **[Mashina.Kontrol-2.1.0-arm64.dmg](https://github.com/Bexx1107/mashina-kontrol/releases/latest/download/Mashina.Kontrol-2.1.0-arm64.dmg)** *(Apple Silicon: M1 / M2 / M3 / M4 Macs)*
* **[Mashina.Kontrol-2.1.0-x64.dmg](https://github.com/Bexx1107/mashina-kontrol/releases/latest/download/Mashina.Kontrol-2.1.0-x64.dmg)** *(Intel Macs)*

> ⚠️ **Note on macOS**: macOS builds are provided as an experimental community release. While the CoreGraphics input bridge is fully implemented, testing has been performed strictly on Windows 10/11 hardware. Feedback and bug reports from Mac users are very welcome!
>
> **macOS First-Time Launch**:
> 1. Open the `.dmg` and drag **Mashina Kontrol** into your `Applications` folder.
> 2. On first open, go to **System Settings ➔ Privacy & Security** and click **"Open Anyway"** (unnotarized build).
> 3. Grant **Accessibility** permissions when prompted so the app can dispatch touch, key, and controller inputs.

### 📱 Connect in Seconds:
1. Launch **Mashina Kontrol** on your computer.
2. Scan the displayed QR code with your phone's camera (or open the local URL in Safari / Chrome).
3. Pick up your phone and play!

---

### 💻 Run From Source (Developers)

```bash
# 1. Clone the repository
git clone https://github.com/Bexx1107/mashina-kontrol.git
cd mashina-kontrol

# 2. Install dependencies
npm install

# 3. Launch the desktop Electron application
npm run electron

# Or run headless daemon (pure Node.js)
npm start
```

---

## 📦 Building & Packaging

Mashina Kontrol packages into standalone desktop installers using Electron & `electron-builder`:

```bash
# Build Windows Installer (.exe) & Portable executable
npm run build:win

# Build macOS Disk Image (.dmg) & .zip
npm run build:mac
```
Output binaries are generated in the `dist/` directory.

---

## 🔬 Architecture & Latency

```
┌─────────────────────────────────────────────────────────┐
│              SMARTPHONE / TABLET BROWSER                │
│    Gamepad · Stream Deck · Trackpad · Keys · Remote     │
│   Haptic Vibrations · Spring Thumbsticks · Multi-Touch  │
└────────────────────────────┬────────────────────────────┘
                             │
                             │ Packed RFC 6455 Binary WebSockets
                             │ Sub-0.1ms Processing · 100% Local LAN
                             ▼
┌─────────────────────────────────────────────────────────┐
│        MASHINA KONTROL ELECTRON DESKTOP DAEMON          │
│       System Tray Host · Local IP Discovery · Port 3480 │
└──────────────┬───────────────────────────┬──────────────┘
               │                           │
               ▼                           ▼
┌───────────────────────────────┐ ┌───────────────────────┐
│   Nefarius ViGEmBus Engine    │ │ Win32 SendInput Bridge│
│  Virtual Xbox 360 Controller  │ │ Scan-Code Injection   │
│  Steam, Overcooked, Emulators │ │ OBS, Discord, Desktop │
└───────────────────────────────┘ └───────────────────────┘
```

---

## 🎨 Switchable Hardware Themes

Mashina Kontrol ships with 6 built-in hardware palettes tuned for OLED battery savings and tactile contrast. Every palette drives the same semantic tokens (`--accent-on`, `--accent-hover`, `--shadow-hard`, `--touch-min`), so fills, ink and mechanical shadows stay coherent across dark, light and monochrome finishes:

* **Charcoal (CNC)** (Default) — Machined charcoal with a signal crimson accent and warm workshop-paper text.
* **Blueprint Paper** — Daylight blueprint finish with softened mechanical shadows for bright rooms.
* **Amber CRT** — Phosphor amber terminal glow with dark ink on amber accent fills.
* **1990s Japanese** — Warm beige retro-console shell with a violet accent.
* **Machined Stealth** — Near-black stealth chassis with cyan accent.
* **Graphite Mono** — Pure dark monochrome finish: signal-white accent, greyscale status LEDs and no chromatic highlights.

The active palette is stored in `localStorage` and synced to `<meta name="theme-color">`, so the mobile browser chrome follows the app background.

### 🤏 Mobile Touch Targets

Under `(hover: none) and (pointer: coarse)` and in portrait orientation, interactive controls enforce a **44px minimum hit target** (`--touch-min`) per WCAG 2.5.8 / Apple HIG — covering header actions, mode tabs, fullscreen, modal close buttons, keyboard rows, presentation aux keys, lobby swatches and edit-mode tools. Short landscape phones step down to 36px controls with a slightly taller header rather than shrinking below usability.

### 🔌 Connection Indicator & Error Boundary

Connection health is always visible in the header telemetry pill: the LED plus a compact state label (`SYNC`, `RETRY`, `OFF`, `LIVE`). When the WebSocket drops, a status banner explains the state, shows the current retry attempt and a live countdown to the next automatic reconnect (exponential backoff, 1.5× per attempt, capped at 15s), and offers a **RETRY NOW** button that immediately resets the backoff and reconnects. The banner hides itself as soon as the socket opens.

Uncaught script errors and unhandled promise rejections are caught by a global error boundary and surfaced in a dismissible `ERROR` banner (bottom-right), with repeated messages deduped over a 1.5s window and long messages truncated to 240 characters.

---

## 🛡️ Input Validation & Tests

Every control message that reaches the daemon passes through the shared helpers in [`server/validation.js`](server/validation.js) before anything is sent to the OS input engine. The helpers are pure, dependency-free and never throw — each returns `{ ok, value, error }` where `error` carries a stable `code` (`INVALID_KEY`, `EMPTY_TEXT`, `UNSAFE_COMMAND`, `SHELL_DISABLED`, …).

| Validator | Used by | What it enforces |
| --- | --- | --- |
| `validateMacroPayload` | `MACRO_EXEC` | `KEY`, `TEXT` or `SHELL` action, normalized payload, `allowShell` gate |
| `validateKeySpec` / `normalizeKeySpec` | `KEY`, `BTN_DOWN`, `BTN_UP`, `BTN_TAP` | Single printable characters, named keys (`BTN_A`, `F13`) and modifier chords (`LCONTROL+LSHIFT+M`, max 5 tokens) |
| `validateTextPayload` | `TYPE_TEXT`, `MACRO_EXEC(TEXT)` | Non-empty string, ≤ 4096 chars, no control characters (tab/newline/CR allowed) |
| `validateShellCommand` | `MACRO_EXEC(SHELL)` | Single command ≤ 512 chars — chaining (`&&`, `;`, `|`), redirection and `$(...)` are rejected even when `ALLOW_SHELL_MACROS=true` |

Rejected payloads are logged as `[WS <id>] Rejected <TYPE> payload (<code>): <message>` and dropped instead of reaching the keyboard or shell.

### 🧪 Running the Tests

The suite uses Node's built-in test runner — no extra dependencies:

```bash
npm test
# or run a single file
node test/validation.test.js
```

`test/test-loop.js` discovers every `test/*.test.js` file, so new test modules are picked up automatically. The suite also includes static UI contract tests (`test/ui-styles.test.js`) that verify CSS token definitions, palette/HTML/JS theme parity and the 44px mobile touch-target rules, plus `test/connection-state.test.js` covering the connection-state indicator, reconnect backoff and error boundary hooks.

---

## 📜 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

Part of **Mashina Studio** · [https://mashina-studio.eu](https://mashina-studio.eu)  
Crafted with precision by **Žan Zupančič / Bexx**.
