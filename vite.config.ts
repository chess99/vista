import { createServer, defineConfig } from 'vite'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'vista-city-dev',
      async configureServer(server) {
        const city = await createServer({
          root: resolve('apps/yuxi'),
          mode: 'vista',
          base: '/yuxi/',
          server: {
            middlewareMode: true,
            hmr: { server: server.httpServer!, path: 'live' },
            fs: { allow: [server.config.root] },
          },
        })
        server.middlewares.use((req, res, next) => {
          const path = req.url?.split('?')[0]
          if (path === '/yuxi') {
            res.writeHead(308, { Location: req.url!.replace(/^\/yuxi/, '/yuxi/') })
            return res.end()
          }
          if (path?.startsWith('/yuxi/')) return city.middlewares(req, res, next)
          next()
        })
        server.httpServer?.once('close', () => void city.close())
      },
    },
  ],
  build: { target: 'es2022', chunkSizeWarningLimit: 740 },
})
