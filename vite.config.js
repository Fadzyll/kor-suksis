import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  root: 'src',
  base: './',
  build: {
    rollupOptions: {
      input: {
        login:     resolve(__dirname, 'src/login.html'),
        main:      resolve(__dirname, 'src/index.html'),
        pelajar:   resolve(__dirname, 'src/pelajar.html'),
        latihan:   resolve(__dirname, 'src/latihan.html'),
        kehadiran: resolve(__dirname, 'src/kehadiran.html'),
        kelompok:  resolve(__dirname, 'src/kelompok.html'),
        jana:      resolve(__dirname, 'src/jana.html'),
        backup:    resolve(__dirname, 'src/backup.html'),
      },
      output: {
        dir: resolve(__dirname, 'dist'),
      }
    }
  }
})