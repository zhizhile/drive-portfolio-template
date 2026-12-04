import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import wasm from 'vite-plugin-wasm'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import { profile } from './sources/data/template.js'

const here = relative => fileURLToPath(new URL(relative, import.meta.url))
const htmlText = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char])

function portfolioMetadata() {
  const title = htmlText([profile.name, profile.profession].filter(Boolean).join(' · ') || '3D 作品集')
  const description = htmlText(profile.intro || '开车探索作品，跟随漫画看项目。')
  return {
    name: 'portfolio-metadata',
    transformIndexHtml(html) {
      return html
        .replace(/<title>[^<]*<\/title>/i, () => `<title>${title}</title>`)
        .replace(/(<meta (?:name|property|itemprop)="(?:name|twitter:title|og:title|og:site_name|apple-mobile-web-app-title)" content=")[^"]*/g, (_, prefix) => prefix + title)
        .replace(/(<meta (?:name|property|itemprop)="(?:description|og:description|twitter:description)" content=")[^"]*/g, (_, prefix) => prefix + description)
    }
  }
}

export default defineConfig({
  root: here('./sources/'),
  publicDir: here('./static/'),
  cacheDir: here('./.cache/vite/'),
  base: './',
  // These are presentation settings, not credentials. No local .env is needed.
  define: {
    'import.meta.env.VITE_GAME_PUBLIC': JSON.stringify('1'),
    'import.meta.env.VITE_COMPRESSED': JSON.stringify('1'),
    'import.meta.env.VITE_DAY_CYCLE_PROGRESS': JSON.stringify('0.12'),
    'import.meta.env.VITE_YEAR_CYCLE_PROGRESS': JSON.stringify('0.875'),
    'import.meta.env.VITE_WHISPERS_COUNT': JSON.stringify('0'),
    'import.meta.env.VITE_PLAYER_SPAWN': JSON.stringify('landing'),
    'import.meta.env.VITE_SERVER_URL': JSON.stringify(''),
    'import.meta.env.VITE_LOG': false,
    'import.meta.env.VITE_MUSIC': false,
  },
  resolve: {
    alias: [{ find: /^seedrandom$/, replacement: here('./sources/seeded-random.js') }],
  },
  server: { host: '127.0.0.1', port: 4278, strictPort: true, open: false },
  build: {
    outDir: here('../dist/'),
    // All scene and demo assets are emitted together.
    emptyOutDir: true,
    sourcemap: false,
  },
  plugins: [wasm(), nodePolyfills(), portfolioMetadata()],
})
