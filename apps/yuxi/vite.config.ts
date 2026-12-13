import { defineConfig } from 'vite'
export default defineConfig(({ mode }) => ({
  base: './',
  plugins:
    mode === 'vista'
      ? [
          {
            name: 'vista-navigation',
            transformIndexHtml(html) {
              return {
                html: html.replace('<title>漫游玉溪 · 云南', '<title>漫游玉溪 · 远境 Vista'),
                tags: [
                  { tag: 'meta', attrs: { name: 'vista-region', content: 'yuxi' }, injectTo: 'head' },
                ],
              }
            },
          },
        ]
      : [],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 780,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three'
        },
      },
    },
  },
}))
