import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Link previews (WhatsApp, Instagram…) need an absolute image URL. It comes
 * from SITE_URL, or from what Netlify/Vercel expose while they build; with
 * neither, the tag falls back to a relative path.
 */
function siteUrl() {
  const env = process.env
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
  const url = env.SITE_URL || env.URL || (vercel ? `https://${vercel}` : '')
  return url.replace(/\/+$/, '')
}

function ogImage(): Plugin {
  return {
    name: 'og-image-url',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const base = siteUrl()
        return html.replaceAll('%OG_IMAGE%', base ? `${base}/og-image.jpg` : 'og-image.jpg')
      },
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), ogImage()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  build: { target: 'es2020', assetsInlineLimit: 2048, chunkSizeWarningLimit: 900 },
})
