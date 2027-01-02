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

## 💻 Local Development

### Prerequisites

* **Node.js 20+** and **npm 10+** — the runtime daemon ships with **zero production dependencies**, so `npm install` only pulls the dev toolchain (`electron`, `electron-builder`).
* **Windows 10/11** — the prebuilt `server/bin/kontrol-wininput.exe` and `Nefarius.ViGEm.Client.dll` are checked in, so input injection and the virtual XInput pad work out of the box. The optional ViGEmBus kernel driver installer lives in `drivers/ViGEmBusSetup.exe`.
* **macOS** — compile the CoreGraphics helper once with `clang` (command below) and grant Accessibility permissions to the terminal or app.
* **Linux** — `npm start`, `npm run check` and `npm test` all work for UI, protocol and validation work, but there is no native input bridge: control messages are accepted and dropped at the input layer.

### Command Reference

| Command | Description |
| --- | --- |
| `npm install` | Install dev dependencies (Electron + electron-builder) |
| `npm start` | Start the **headless daemon** (`server/daemon.js`) — pure Node.js, no Electron |
| `npm run electron` | Launch the **Electron host** (`electron/main.js`): spawns the daemon, opens the Command Hub window and adds the system tray icon |
| `npm run dev` | Alias of `npm run electron` |
| `npm run check` | Syntax-check every `.js` / `.cjs` / `.mjs` file in `server/`, `electron/`, `public/`, `test/` and `tools/` (cross-platform, no dependencies) |
| `npm test` | Run the full `node:test` suite through `test/test-loop.js` |
| `node test/validation.test.js` | Run a single test file directly |
| `npm run build:win` | Package the Windows NSIS installer + portable `.exe` into `dist/` |
| `npm run build:mac` | Package the macOS `.dmg` + `.zip` (arm64 & x64) into `dist/` |
| `npm run dist` | Package for the host platform |

### Typical Dev Loop

```bash
# 1. Clone the repository
git clone https://github.com/Bexx1107/mashina-kontrol.git
cd mashina-kontrol

# 2. Install dev toolchain
npm install

# 3. Fast gates before booting anything
npm run check    # syntax gate over every JS file
npm test         # unit + static UI contract tests

# 4. Run the full desktop host (daemon + Electron window + tray)
npm run electron

# ...or run the headless daemon only (serves the PWA on http://localhost:3480)
npm start
```

### Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `KONTROL_PORT` | `3480` | HTTP + WebSocket listen port (`server/daemon.js`, forwarded by `electron/main.js`) |
| `KONTROL_PIN` | `""` | Pins the pairing PIN for the run instead of reading/creating `.pin` |
| `ALLOW_SHELL_MACROS` | unset (`false`) | Set to `true` to permit `MACRO_EXEC` with a `SHELL` action (`validateShellCommand` still rejects chaining/redirection) |
| `KONTROL_RESOURCES_PATH` | `""` | Extra lookup root for `server/bin/kontrol-macinput` in packaged builds (set automatically by Electron to `process.resourcesPath`) |

### Runtime Files (gitignored)

| File | Written by | Purpose |
| --- | --- | --- |
| `.pin` | `server/daemon.js` | Persisted 4–6 digit pairing PIN, reused across restarts and read by the Electron host |
| `presets.json` | `/api/presets` (POST) | Saved client presets / layout state |
| `daemon.log` | `server/daemon.js` | Mirror of all console output so daemon diagnostics survive a closed terminal |

### Rebuilding the Native Input Helpers

```bash
# macOS — CoreGraphics / ApplicationServices input bridge
mkdir -p server/bin
clang -framework ApplicationServices -framework CoreGraphics -O2 \
  -o server/bin/kontrol-macinput server/src/KontrolMacInput.c
chmod +x server/bin/kontrol-macinput
```

```powershell
# Windows — Win32 SendInput bridge (csc.exe ships with .NET Framework 4.x)
& "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /optimize+ `
  /win32icon:app.ico /out:server\bin\kontrol-wininput.exe server\src\KontrolWinInput.cs
```

The Windows daemon also recompiles `server/src/KontrolWinInput.cs` on demand using the same `csc.exe` location if the `.exe` is missing.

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

### 🗂️ Repository Map

| Path | Responsibility |
| --- | --- |
| `server/daemon.js` | The whole host engine in one file: HTTP server, static PWA hosting, RFC 6455 WebSocket upgrade, PIN authentication, 8-player lobby, telemetry broadcast and platform input dispatch |
| `server/validation.js` | Pure, dependency-free payload validators (`validateMacroPayload`, `validateKeySpec`, `validateTextPayload`, `validateShellCommand`, `validateClaimSlotPayload`, …) |
| `server/src/KontrolWinInput.cs` | Win32 `SendInput` + ViGEmBus bridge, compiled to `server/bin/kontrol-wininput.exe` |
| `server/src/KontrolMacInput.c` | CoreGraphics / ApplicationServices bridge, compiled to `server/bin/kontrol-macinput` on macOS |
| `server/src/KontrolLauncher.cs` | Windows native launcher shim source (kept out of the packaged app) |
| `server/bin/` | Shipped helpers + the `Nefarius.ViGEm.Client.dll` assembly and `vigem_pkg/` reference package |
| `electron/main.js` · `electron/preload.js` | Desktop shell: spawns the daemon with `ELECTRON_RUN_AS_NODE=1`, polls `/api/info` until it is ready, loads the Command Hub window and owns the tray menu |
| `public/index.html` · `public/kontrol.css` · `public/kontrol.js` | Zero-install PWA: the 6 decks, hardware themes, connection-state indicator and error boundary |
| `public/ws-reconnect.js` | Testable UMD reconnect scheduler shared by the PWA and `node:test`: capped 1.5× exponential backoff (`computeReconnectDelay`), retry countdown (`remainingSeconds`) and the timer/countdown state machine (`createReconnectScheduler`) |
| `public/presentation.html` | Standalone speaker teleprompter view |
| `public/qrcode.js` · `public/sw.js` · `public/manifest.json` | QR pairing renderer, service worker and PWA manifest |
| `drivers/ViGEmBusSetup.exe` | Bundled offline ViGEmBus installer (invoked by `/api/driver/install`) |
| `test/` | `node:test` suites auto-discovered by `test/test-loop.js` |
| `tools/` | Developer utilities — `tools/check-syntax.js` (`npm run check`) and `tools/create-icon.ps1` |
| `.github/workflows/release.yml` | Tag-driven macOS build: compiles `kontrol-macinput` with `clang`, runs `electron-builder --mac --publish never`, uploads `.dmg` / `.zip` artifacts |

### 🔌 Control Channel (WebSocket)

Every client connects to the same port as the HTTP server (`ws://<host>:3480`) and is tracked by an 8-slot lobby:

1. **Handshake** — the daemon sends `CLIENT_INFO`; remote clients receive `AUTH_REQUIRED` until they answer `AUTH { pin }` (localhost loopback is trusted automatically). Frames from unauthenticated sockets are dropped.
2. **Session** — after `AUTH_SUCCESS` the daemon pushes `SLOT_STATE`, then broadcasts `CLIENT_COUNT` and `INPUT_TELEMETRY` to the desktop hub monitor.
3. **Keepalive** — `PING` → `PONG` JSON frames plus WebSocket ping/pong opcodes, with held keys released on disconnect.

| Client → Daemon | Payload | Notes |
| --- | --- | --- |
| `AUTH` | `{ pin }` | Pairing PIN from `.pin` / `KONTROL_PIN` |
| `CLAIM_SLOT` / `RELEASE_SLOT` | `{ slot, name, color }` | Slot 1–8, name sanitized to ≤ 16 chars, `#RRGGBB` colour; disconnected slots stay in `reconnecting` for an 8s grace period |
| `BTN_DOWN` / `BTN_UP` / `BTN_TAP` | `{ key }` | Validated key spec; drives the virtual pad on Windows or falls back to scan-code injection |
| `STICK_MOVE` | `{ stick, x, y }` | Analog thumbstick (`LEFT`/`RIGHT`, axes clamped to `[-1, 1]`) |
| `TYPE_TEXT` | `{ text }` | ≤ 4096 chars, control characters rejected |
| `MOUSE_MOVE` / `MOUSE_CLICK` / `MOUSE_SCROLL` | `{ dx, dy }` / `{ button }` / `{ direction }` | Trackpad events (deltas clamped to `±32767`, button `1`–`5`, direction `-1`/`0`/`1`) |
| `MACRO_EXEC` | `{ action: 'KEY' \| 'TEXT' \| 'SHELL', key, text, cmd }` | `SHELL` only when `ALLOW_SHELL_MACROS=true` |
| binary frame | `[0x03][int16 dx][int16 dy]` | Compact trackpad motion frame on opcode `0x2` |

### 🌐 HTTP Surface

| Endpoint | Method | Behaviour |
| --- | --- | --- |
| `/api/info` | `GET` | Version, platform, hostname, uptime, LAN interfaces, ViGEm status; the pairing PIN is only returned to loopback requests |
| `/api/pin` | `GET` / `POST` | Read or rotate the pairing PIN; `POST` requires loopback or an `X-Pairing-PIN` header |
| `/api/driver/install` | any | Launches the bundled ViGEmBus installer (or falls back to `winget`); Windows only |
| `/api/presets` | `GET` / `POST` | Reads/writes `presets.json`; `POST` requires loopback or the PIN and is capped at 256 KB |
| `/*` | `GET` | Static files from `public/`, with path-traversal rejection (403) |

### 🖥️ Platform Input Bridges

* **`win32`** — `Win32InputHelper` spawns `server/bin/kontrol-wininput.exe` and pipes commands over stdin. When ViGEm is available, slots 1–4 get real virtual Xbox 360 pads via `Nefarius.ViGEm.Client.dll`; otherwise mapped buttons fall back to `SendInput` scan codes.
* **`darwin`** — `MacInputHelper` locates `kontrol-macinput` (packaged resources, `KONTROL_RESOURCES_PATH`, `app.asar.unpacked`, or `server/bin`) and dispatches CoreGraphics events.
* **other (`linux`, …)** — no native bridge: the daemon serves the PWA, authenticates clients and validates payloads, then drops input calls at the input layer.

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

The reconnect/backoff state machine lives in [`public/ws-reconnect.js`](public/ws-reconnect.js) (loaded before `kontrol.js`, precached by the service worker) so it can be unit-tested in Node. `kontrol.js` only supplies the callbacks: `onSchedule` flips the status to `reconnecting`, `onCountdownTick` re-renders the banner, `onAttempt` calls `initWebSocket()`, and `onChange` mirrors `attempt`/`dueAt` into `state`. `scheduleReconnect()` delegates to the scheduler, `initWebSocket()` drops any pending timer via `cancelTimer()`, and both `ws.onopen` and **RETRY NOW** call `reset()` to restart the backoff from 1.5s.

Uncaught script errors and unhandled promise rejections are caught by a global error boundary and surfaced in a dismissible `ERROR` banner (bottom-right), with repeated messages deduped over a 1.5s window and long messages truncated to 240 characters.

---

## 🛡️ Input Validation & Tests

Every control message that reaches the daemon passes through the shared helpers in [`server/validation.js`](server/validation.js) before anything is sent to the OS input engine. The helpers are pure, dependency-free and never throw — each returns `{ ok, value, error }` where `error` carries a stable `code` (`INVALID_KEY`, `EMPTY_TEXT`, `UNSAFE_COMMAND`, `SHELL_DISABLED`, `INVALID_STICK`, `INVALID_AXIS`, `INVALID_DELTA`, `INVALID_BUTTON`, `INVALID_DIRECTION`, `INVALID_SLOT`, …).

| Validator | Used by | What it enforces |
| --- | --- | --- |
| `validateMacroPayload` | `MACRO_EXEC` | `KEY`, `TEXT` or `SHELL` action, normalized payload, `allowShell` gate |
| `validateKeySpec` / `normalizeKeySpec` | `KEY`, `BTN_DOWN`, `BTN_UP`, `BTN_TAP` | Single printable characters, named keys (`BTN_A`, `F13`) and modifier chords (`LCONTROL+LSHIFT+M`, max 5 tokens) |
| `validateTextPayload` | `TYPE_TEXT`, `MACRO_EXEC(TEXT)` | Non-empty string, ≤ 4096 chars, no control characters (tab/newline/CR allowed) |
| `validateShellCommand` | `MACRO_EXEC(SHELL)` | Single command ≤ 512 chars — chaining (`&&`, `;`, `|`), redirection and `$(...)` are rejected even when `ALLOW_SHELL_MACROS=true` |
| `validateStickPayload` | `STICK_MOVE` | Stick id normalized to `LEFT`/`RIGHT`, axes clamped to `[-1, 1]`, non-finite axes rejected |
| `validateMouseMovePayload` | `MOUSE_MOVE` | Finite `dx`/`dy` deltas clamped to the int16 range (`±32767`) of the binary trackpad frame |
| `validateMouseClickPayload` | `MOUSE_CLICK` | Button defaults to `1`, must be an integer between 1 and 5 |
| `validateMouseScrollPayload` | `MOUSE_SCROLL` | Direction defaults to `0` and must be `-1`, `0` or `1` |
| `validateClaimSlotPayload` | `CLAIM_SLOT` | Slot must be an integer `1`–`8`; display name is stripped of markup characters, trimmed and capped at 16 chars (defaults to `Player <slot>`); colour must be `#RRGGBB` or falls back to the slot's palette colour |

Rejected payloads are logged as `[WS <id>] Rejected <TYPE> payload (<code>): <message>` and dropped instead of reaching the keyboard or shell. `CLAIM_SLOT` failures are answered with a `CLAIM_FAILED` frame carrying the validator message.

### 🧪 Running the Tests

The suite uses Node's built-in test runner — no extra dependencies:

```bash
npm run check   # cross-platform syntax gate over every JS file
npm test        # full suite
# or run a single file
node test/validation.test.js
```

`test/test-loop.js` discovers every `test/*.test.js` file, so new test modules are picked up automatically. The suite also includes static UI contract tests (`test/ui-styles.test.js`) that verify CSS token definitions, palette/HTML/JS theme parity and the 44px mobile touch-target rules, plus `test/connection-state.test.js` covering the connection-state indicator, reconnect wiring and error boundary hooks. `test/validation.test.js` covers the macro, text and key validators together with the analog-stick, pointer and lobby `CLAIM_SLOT` payload validators, and `test/server-wiring.test.js` statically asserts that `server/daemon.js` runs every control message through those helpers. Unit tests in `test/ws-reconnect.test.js` exercise the shared reconnect scheduler with a fake clock: backoff growth and the 15s cap, per-call base delays, `remainingSeconds`, countdown ticks, and the `cancelTimer` / `clearCountdown` / `cancel` / `reset` transitions.

---

## 📜 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

Part of **Mashina Studio** · [https://mashina-studio.eu](https://mashina-studio.eu)  
Crafted with precision by **Žan Zupančič / Bexx**.
