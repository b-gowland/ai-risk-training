// Build for the study page (study/), a separate Cloudflare Pages project.
// It shares the scenario engine, screens and styles with the app but not its
// public folder: the app's analytics init script, share image, sitemap and
// headers stay out. Only fonts, the one scene image and the favicon are copied.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SCENARIO } from './study/questions.js'

const out = resolve('dist-study')

const copyAssets = () => ({
  name: 'study-assets',
  apply: 'build',
  closeBundle() {
    mkdirSync(resolve(out, 'scenes'), { recursive: true })
    cpSync(resolve('public/fonts'), resolve(out, 'fonts'), { recursive: true })
    cpSync(resolve(`public/scenes/${SCENARIO.scene}.webp`), resolve(out, `scenes/${SCENARIO.scene}.webp`))
    cpSync(resolve('public/favicon.svg'), resolve(out, 'favicon.svg'))
    cpSync(resolve('study/_headers'), resolve(out, '_headers'))
    writeFileSync(resolve(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
  },
})

export default defineConfig({
  root: 'study',
  publicDir: false,
  base: '/',
  plugins: [react(), copyAssets()],
  build: { outDir: out, emptyOutDir: true },
})
