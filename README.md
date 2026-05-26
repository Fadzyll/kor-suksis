# KOR SUKSIS — Lampiran A Generator

Desktop (Windows + Mac) and Android app for generating **Borang JPJKK/KSS/004/22** (Lampiran A) and Daftar Kedatangan automatically.

> **Data stays 100% local — no internet, no server, no cloud.**

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | HTML + CSS + Vanilla JS | All 7 pages |
| Build | Vite 5 | Dev server + bundler |
| Desktop | Tauri 2 | `.exe` (Windows) + `.dmg` (Mac) |
| Android | Capacitor 6 + `@capacitor-community/sqlite` | `.apk` |
| Database | SQLite (Tauri/Capacitor) / localStorage (web) | Auto-detected at runtime |
| PDF | jsPDF 2 | Lampiran A + Daftar Kedatangan |

---

## Prerequisites

Install these **once** on your machine before anything else.

### All platforms
- [Node.js 20+](https://nodejs.org) — check: `node -v`
- [Git](https://git-scm.com)

### For Tauri (Windows `.exe` / Mac `.dmg`)
- [Rust](https://rustup.rs) — check: `rustc -V`
  - Windows: also install **Microsoft C++ Build Tools** (Visual Studio Installer → C++ build tools)
  - Mac: also run `xcode-select --install`

### For Capacitor (Android `.apk`)
- [Android Studio](https://developer.android.com/studio) — install with default SDK (API 34+)
- Set `ANDROID_HOME` environment variable:
  - Windows: `C:\Users\<you>\AppData\Local\Android\Sdk`
  - Mac: `~/Library/Android/sdk`
- Java 17+ (bundled with Android Studio)

---

## Project Setup

```bash
git clone https://github.com/Fadzyll/kor-suksis.git
cd kor-suksis
npm install
```

---

## 1 — Web / Dev Server

```bash
npm run dev
# Open http://localhost:5173/
```

Uses **localStorage** as database. No Rust or Android Studio needed.

---

## 2 — Desktop App (Tauri 2)

### Development (hot-reload)
```bash
npm run tauri:dev
```

Starts Vite dev server + opens a native desktop window. Data is stored in SQLite at:
- Windows: `%APPDATA%\my.korsuksis.app\suksis.db`
- Mac: `~/Library/Application Support/my.korsuksis.app/suksis.db`

### Build installer

**Windows (.exe)**
```bash
npm run tauri:build
# Output: src-tauri/target/release/bundle/nsis/KOR SUKSIS_1.0.0_x64-setup.exe
```

**Mac (.dmg)**
```bash
npm run tauri:build
# Output: src-tauri/target/release/bundle/dmg/KOR SUKSIS_1.0.0_x64.dmg
```

> Mac universal binary (Apple Silicon + Intel):
> ```bash
> rustup target add aarch64-apple-darwin x86_64-apple-darwin
> npm run tauri:build -- --target universal-apple-darwin
> ```

---

## 3 — Android App (Capacitor)

### First-time: add Android platform
```bash
npm run build                  # build web assets to dist/
npx cap add android            # scaffold android/ folder (run once only)
npm run cap:sync               # copy dist/ into android + install plugins
```

### Open in Android Studio
```bash
npm run cap:open
# Android Studio opens → click Run ▶ to install on device/emulator
```

### Every time you change frontend code
```bash
npm run cap:sync    # rebuilds dist/ and syncs to android/
```

### Build release APK
In Android Studio:
1. `Build` → `Generate Signed Bundle / APK`
2. Choose **APK**
3. Create or use an existing keystore
4. Select **release** build variant
5. Output: `android/app/release/app-release.apk`

Rename to `KorSuksis.apk` before distributing.

> **PDF on Android:** jsPDF generates the PDF in-memory and saves to `Downloads/`. No extra permissions needed.

---

## 4 — Icons & Splash Screen

All icons are generated from `src/assets/logo kor suksis.jpg` using the script below.

### Re-generate icons (if you change the logo)
```bash
npm run icons:generate
```

### After adding Android platform, copy icons into the project
```bash
npx cap add android          # first time only
npm run icons:copy-android   # copies mipmap + splash into android/app/src/main/res/
npm run cap:sync
```

**What gets generated:**

| Output | Used by |
|--------|---------|
| `src-tauri/icons/*.png / .ico / .icns` | Tauri — Windows taskbar, Mac dock, installer |
| `src/favicon.ico` + `src/assets/icons/` | Browser tab, iOS home screen |
| `src/assets/android/mipmap-*/` | Android launcher icon (all densities) |
| `src/assets/splash/splash.png` | Capacitor splash screen (2732×2732) |

---

## Project Structure

```
kor-suksis/
├── src/
│   ├── index.html          ← Dashboard
│   ├── pelajar.html        ← Add/edit/delete students
│   ├── latihan.html        ← Training sessions
│   ├── kehadiran.html      ← Attendance per session
│   ├── kelompok.html       ← Group summary + Daftar Kedatangan PDF
│   ├── jana.html           ← Generate Lampiran A PDF per student
│   ├── backup.html         ← Export/Import JSON backup
│   ├── favicon.ico         ← Browser favicon
│   ├── js/
│   │   ├── db.js           ← Database layer (localStorage + SQLite dual-mode)
│   │   ├── ui.js           ← Shared UI helpers
│   │   └── sidebar.js      ← Navigation sidebar + mobile burger menu
│   ├── css/style.css       ← All styles + responsive
│   └── assets/
│       ├── logo kor suksis.jpg  ← Master logo source
│       ├── icons/          ← favicon-*.png, apple-touch-icon.png, icon-192/512.png
│       ├── android/        ← mipmap-mdpi/hdpi/xhdpi/xxhdpi/xxxhdpi/
│       └── splash/         ← splash.png (2732×2732)
├── src-tauri/
│   ├── tauri.conf.json     ← App name, window size, bundle settings
│   ├── Cargo.toml          ← Rust deps (SQLite, dialog, fs plugins)
│   ├── capabilities/default.json  ← Permission grants
│   ├── icons/              ← All Tauri icon sizes (auto-used by build)
│   └── src/lib.rs          ← Plugin registration
├── scripts/
│   ├── generate-icons.mjs  ← Generates all icons from master logo
│   └── copy-android-icons.mjs  ← Copies icons into android/ project
├── capacitor.config.json   ← Capacitor Android + splash config
├── vite.config.js          ← Multi-page Vite build
└── package.json
```

---

## Database

`db.js` auto-detects the environment at runtime:

| Environment | Storage | Location |
|------------|---------|----------|
| `npm run dev` (browser) | localStorage | Browser |
| `npm run tauri:dev` / Tauri build | SQLite via `tauri-plugin-sql` | OS app data folder |
| Capacitor Android | SQLite via `@capacitor-community/sqlite` | Android internal storage |

**Schema:**
```sql
pelajar   (id, nama, no_ic, no_matrik, jawatan, kelompok, no_akaun, nama_bank)
latihan   (id, tarikh, masa_mula, masa_tamat, jenis_tugas, sd_masuk, sd_keluar, jumlah_jam, bulan, tahun)
kehadiran (id, pelajar_id, latihan_id, hadir)
tetapan   (id, universiti, kontinjen, daerah, kadar_elaun)
```

---

## Backup & Data Transfer

Use **Backup & Restore** page to:
- **Export** all data as a single `.json` file
- **Import** on another device to restore
- Share between units via WhatsApp, USB, or email

> The backup file contains sensitive student data (IC numbers, bank accounts). Store securely.

---

## Common Issues

| Problem | Fix |
|---------|-----|
| `localhost:5173` page not found | Make sure `vite.config.js` has `root: 'src'` |
| `tauri: command not found` | Use `npx tauri` or run `npm install` first |
| Rust build fails on Windows | Install Microsoft C++ Build Tools via Visual Studio Installer |
| Android Studio can't find SDK | Set `ANDROID_HOME` env variable, restart terminal |
| `cap sync` fails | Run `npm run build` first, then `npx cap sync android` |
| White screen in Tauri dev | Ensure `npm run dev` starts on port 5173 first |
| PDF download blocked on Android | Allow Downloads permission when prompted |
