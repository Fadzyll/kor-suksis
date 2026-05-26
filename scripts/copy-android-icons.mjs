/**
 * copy-android-icons.mjs
 * Run AFTER: npx cap add android
 * Usage: node scripts/copy-android-icons.mjs
 *
 * Copies generated mipmap icons and splash screen into the Android project.
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const ANDROID_RES = path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
const SRC_ICONS   = path.join(ROOT, 'src', 'assets', 'android')
const SRC_SPLASH  = path.join(ROOT, 'src', 'assets', 'splash', 'splash.png')

if (!fs.existsSync(ANDROID_RES)) {
  console.error('❌ android/ folder not found. Run "npx cap add android" first.')
  process.exit(1)
}

// Copy mipmap icons
const densities = ['mipmap-mdpi','mipmap-hdpi','mipmap-xhdpi','mipmap-xxhdpi','mipmap-xxxhdpi']
for (const density of densities) {
  const srcDir  = path.join(SRC_ICONS, density)
  const destDir = path.join(ANDROID_RES, density)
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true })

  for (const file of ['ic_launcher.png', 'ic_launcher_round.png']) {
    const src  = path.join(srcDir, file)
    const dest = path.join(destDir, file)
    fs.copyFileSync(src, dest)
    console.log(`✓ ${density}/${file}`)
  }
}

// Copy splash screen to drawable
const drawableDir = path.join(ANDROID_RES, 'drawable')
if (!fs.existsSync(drawableDir)) fs.mkdirSync(drawableDir, { recursive: true })
fs.copyFileSync(SRC_SPLASH, path.join(drawableDir, 'splash.png'))
console.log('✓ drawable/splash.png')

console.log('\n✅ Android icons and splash copied successfully!')
console.log('   Run "npm run cap:sync" then "npm run cap:open" to see them in Android Studio.\n')
