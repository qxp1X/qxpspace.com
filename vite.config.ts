import { defineConfig } from 'vite'
import { renderPage } from './src/views'

export default defineConfig(({ mode }) => ({
  // Only release the curated site tree. Legacy media and instructions stay in source.
  publicDir: 'site',
  plugins: [{
    name: 'qxp-static-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const page = renderPage(html)
        return mode === 'preview'
          ? page.replace('<head>', '<head>\n    <meta name="robots" content="noindex, nofollow, noarchive" />')
          : page
      },
    },
  }],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: 'index.html',
        explore: 'explore/index.html',
        guide: 'guide/index.html',
        portfolio: 'portfolio/index.html',
        privacy: 'privacy/index.html',
      },
    },
  },
}))
