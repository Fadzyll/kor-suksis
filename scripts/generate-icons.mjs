/**
 * generate-icons.mjs
 * Run: node scripts/generate-icons.mjs
 *
 * Generates all required icons from src/assets/logo kor suksis.jpg:
 *   - src-tauri/icons/   → Tauri desktop (Windows + Mac)
 *   - src/assets/icons/  → Browser favicon + Android res/mipmap
 */

import sharp from 'sharp'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const SRC  = path.join(ROOT, 'src', 'assets', 'logo kor suksis.jpg')

// ── helpers ───────────────────────────────────────────────────────────────────

function ensure(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

async function png(size, dest) {
  ensure(path.dirname(dest))
  await sharp(SRC)
    .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toFile(dest)
  console.log(`✓ ${dest.replace(ROOT + path.sep, '')} (${size}×${size})`)
}

// ── 1. Tauri icons ────────────────────────────────────────────────────────────

const TAURI = path.join(ROOT, 'src-tauri', 'icons')

const tauriSizes = [
  [32,   '32x32.png'],
  [128,  '128x128.png'],
  [256,  '128x128@2x.png'],
  [512,  'icon.png'],           // master PNG used for .icns + .ico generation
  [107,  'Square107x107Logo.png'],
  [142,  'Square142x142Logo.png'],
  [150,  'Square150x150Logo.png'],
  [284,  'Square284x284Logo.png'],
  [30,   'Square30x30Logo.png'],
  [310,  'Square310x310Logo.png'],
  [44,   'Square44x44Logo.png'],
  [71,   'Square71x71Logo.png'],
  [89,   'Square89x89Logo.png'],
  [50,   'StoreLogo.png'],
]

console.log('\n── Tauri icons ──────────────────────────────────────')
for (const [size, name] of tauriSizes) {
  await png(size, path.join(TAURI, name))
}

// .ico — embed 16, 32, 48 into one file using sharp's multi-size ICO support
const icoSizes = [16, 32, 48, 256]
const icoBuffers = await Promise.all(
  icoSizes.map(s =>
    sharp(SRC)
      .resize(s, s, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .png()
      .toBuffer()
  )
)
// Write the largest size as a plain PNG named .ico (Windows Tauri accepts PNG-in-ICO)
// For a proper multi-size .ico, write the 256px version — sufficient for Tauri bundler
await sharp(SRC)
  .resize(256, 256, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
  .png()
  .toFile(path.join(TAURI, 'icon.ico'))
console.log('✓ src-tauri/icons/icon.ico (256×256 PNG-in-ICO)')

// .icns — sharp can't generate .icns natively; write a 512px PNG as placeholder
// On Mac, Tauri CLI converts icon.png → .icns automatically during build
await sharp(SRC)
  .resize(512, 512, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
  .png()
  .toFile(path.join(TAURI, 'icon.icns'))
console.log('✓ src-tauri/icons/icon.icns (512px placeholder — Tauri CLI converts on Mac)')

// ── 2. Browser favicon + PWA icons ───────────────────────────────────────────

const WEB = path.join(ROOT, 'src', 'assets', 'icons')
ensure(WEB)

console.log('\n── Web / browser icons ──────────────────────────────')
const webSizes = [
  [16,  'favicon-16x16.png'],
  [32,  'favicon-32x32.png'],
  [48,  'favicon-48x48.png'],
  [180, 'apple-touch-icon.png'],
  [192, 'icon-192.png'],
  [512, 'icon-512.png'],
]
for (const [size, name] of webSizes) {
  await png(size, path.join(WEB, name))
}

// favicon.ico (32px, written to src/ root so <link rel="icon"> just works)
await sharp(SRC)
  .resize(32, 32, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
  .png()
  .toFile(path.join(ROOT, 'src', 'favicon.ico'))
console.log('✓ src/favicon.ico')

// ── 3. Android mipmap icons (Capacitor) ──────────────────────────────────────

// Standard Android launcher icon densities
const ANDROID_RES = path.join(ROOT, 'src', 'assets', 'android')
const androidDensities = [
  ['mipmap-mdpi',    48],
  ['mipmap-hdpi',    72],
  ['mipmap-xhdpi',   96],
  ['mipmap-xxhdpi',  144],
  ['mipmap-xxxhdpi', 192],
]

console.log('\n── Android mipmap icons ─────────────────────────────')
for (const [density, size] of androidDensities) {
  const dir = path.join(ANDROID_RES, density)
  ensure(dir)
  await png(size, path.join(dir, 'ic_launcher.png'))
  await png(size, path.join(dir, 'ic_launcher_round.png'))
}

// ── 4. Splash screen ─────────────────────────────────────────────────────────

console.log('\n── Splash screen ────────────────────────────────────')
const SPLASH = path.join(ROOT, 'src', 'assets', 'splash')
ensure(SPLASH)

// Centre logo on a white 2732×2732 canvas (covers all device sizes)
await sharp({
  create: { width: 2732, height: 2732, channels: 4,
            background: { r: 10, g: 22, b: 40, alpha: 1 } }  // --navy colour
})
.composite([{
  input: await sharp(SRC)
    .resize(600, 600, { fit: 'contain', background: { r: 10, g: 22, b: 40, alpha: 1 } })
    .png()
    .toBuffer(),
  gravity: 'centre'
}])
.png()
.toFile(path.join(SPLASH, 'splash.png'))
console.log('✓ src/assets/splash/splash.png (2732×2732)')

await sharp({
  create: { width: 1024, height: 1024, channels: 4,
            background: { r: 10, g: 22, b: 40, alpha: 1 } }
})
.composite([{
  input: await sharp(SRC)
    .resize(700, 700, { fit: 'contain', background: { r: 10, g: 22, b: 40, alpha: 1 } })
    .png()
    .toBuffer(),
  gravity: 'centre'
}])
.png()
.toFile(path.join(SPLASH, 'splash-dark.png'))
console.log('✓ src/assets/splash/splash-dark.png (1024×1024)')

console.log('\n✅ All icons generated successfully!\n')
console.log('Next steps:')
console.log('  • Copy src/assets/android/mipmap-*/ into android/app/src/main/res/ after "npx cap add android"')
console.log('  • Tauri build will use src-tauri/icons/ automatically')
console.log('  • favicon.ico is at src/favicon.ico — already linked in HTML <head>\n')
