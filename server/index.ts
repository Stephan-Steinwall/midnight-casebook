// Runs everything on one computer: the game, the built website, and a file for saved rooms.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { createApp } from './app.ts'
import { FileStore } from './file-store.ts'

const PORT = Number(process.env.PORT ?? 3000), DIST = resolve('dist')
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' }
const store = new FileStore(process.env.DATA_DIR ?? './data')
createApp(store, (req, res) => {
  const path = decodeURI((req.url ?? '/').split('?')[0].replace(/%(?![0-9a-f]{2})/gi, ''))
  res.setHeader('Referrer-Policy', 'same-origin') // room codes stay out of other sites' logs
  let file = resolve(join(DIST, normalize(path)))
  const inside = file.startsWith(DIST + sep) && existsSync(file) && statSync(file).isFile()
  if (!inside && path.startsWith('/assets/')) { res.statusCode = 404; res.end(); return }
  if (!inside) file = join(DIST, 'index.html')
  if (!existsSync(file)) { res.statusCode = 503; res.end('The site has not been built yet. Run: npm run build'); return }
  res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
  res.setHeader('Cache-Control', path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache')
  createReadStream(file).pipe(res)
}).listen(PORT, () => console.log(`Midnight Casebook: http://localhost:${PORT}`))
for (const sig of ['SIGINT', 'SIGTERM'] as const) process.on(sig, () => { store.flush(); process.exit(0) })
