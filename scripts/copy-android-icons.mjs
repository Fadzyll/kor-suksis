/**
 * copy-android-icons.mjs
 * Run AFTER: npx cap add android
 * Usage: node scripts/copy-android-icons.mjs
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { execSync } from 'child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const ANDROID_RES = path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
const SRC_ICONS   = path.join(ROOT, 'src', 'assets', 'android')
const SRC_SPLASH  = path.join(ROOT, 'src', 'assets', 'splash', 'splash.png')

if (!fs.existsSync(ANDROID_RES)) {
  console.error('❌ android/ folder not found. Run "npx cap add android" first.')
  process.exit(1)
}

// Generate padded adaptive icon layers via Python + Pillow
console.log('Generating adaptive icon layers...')
const pyScript = `
from PIL import Image
import os

configs = {
    'mipmap-mdpi':    (48,  108),
    'mipmap-hdpi':    (72,  162),
    'mipmap-xhdpi':   (96,  216),
    'mipmap-xxhdpi':  (144, 324),
    'mipmap-xxxhdpi': (192, 432),
}

base_src     = r'${SRC_ICONS.replace(/\\/g, '\\\\')}'
base_android = r'${ANDROID_RES.replace(/\\/g, '\\\\')}'

for density, (launcher_px, canvas_px) in configs.items():
    src_path = os.path.join(base_src, density, 'ic_launcher.png')
    logo = Image.open(src_path).convert('RGBA')

    canvas = Image.new('RGBA', (canvas_px, canvas_px), (0, 0, 0, 0))
    logo_size = int(canvas_px * 0.66)
    logo_resized = logo.resize((logo_size, logo_size), Image.LANCZOS)
    offset = (canvas_px - logo_size) // 2
    canvas.paste(logo_resized, (offset, offset), logo_resized)

    fg_path = os.path.join(base_android, density, 'ic_launcher_foreground.png')
    canvas.save(fg_path, 'PNG')

    bg = Image.new('RGBA', (canvas_px, canvas_px), (255, 255, 255, 255))
    bg_path = os.path.join(base_android, density, 'ic_launcher_background.png')
    bg.save(bg_path, 'PNG')

    print(f'  {density}: canvas={canvas_px}px logo={logo_size}px')
`
try {
  execSync(`python -c "${pyScript.replace(/"/g, '\\"')}"`, { stdio: 'inherit' })
} catch {
  console.warn('⚠ Python/Pillow not available — skipping adaptive icon padding. Install Pillow: pip install Pillow')
}

// Copy plain mipmap PNGs
const densities = ['mipmap-mdpi','mipmap-hdpi','mipmap-xhdpi','mipmap-xxhdpi','mipmap-xxxhdpi']
for (const density of densities) {
  const srcDir  = path.join(SRC_ICONS, density)
  const destDir = path.join(ANDROID_RES, density)
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true })

  for (const file of ['ic_launcher.png', 'ic_launcher_round.png']) {
    fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file))
    console.log(`✓ ${density}/${file}`)
  }
}

// Fix adaptive icon XMLs to use PNG layers
const anydpiDir = path.join(ANDROID_RES, 'mipmap-anydpi-v26')
if (!fs.existsSync(anydpiDir)) fs.mkdirSync(anydpiDir, { recursive: true })
const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveXml)
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveXml)
console.log('✓ mipmap-anydpi-v26/ adaptive icon XMLs')

// Remove default Capacitor vector foreground
const vectorFg = path.join(ANDROID_RES, 'drawable-v24', 'ic_launcher_foreground.xml')
if (fs.existsSync(vectorFg)) {
  fs.rmSync(vectorFg)
  console.log('✓ removed drawable-v24/ic_launcher_foreground.xml')
}

// Copy splash
const drawableDir = path.join(ANDROID_RES, 'drawable')
if (!fs.existsSync(drawableDir)) fs.mkdirSync(drawableDir, { recursive: true })
if (fs.existsSync(SRC_SPLASH)) {
  fs.copyFileSync(SRC_SPLASH, path.join(drawableDir, 'splash.png'))
  console.log('✓ drawable/splash.png')
}

console.log('\n✅ Done! Rebuild APK in Android Studio to apply.\n')
