// Chat 292 — [PAGES-FOLLOWS-MAIN] walk: serves a folder laid out as the gh-pages branch is (main at the root, previews
// under pr/<n>/) at http://localhost:<port>/Raptor/ — ONE address, one browser store, as on his phone. A path with no
// file under it answers 404, as GitHub Pages does (no fallback to the main app).
//   node pfm-serve.mjs <site folder> <port>
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { join, extname, normalize } from 'node:path'

const [site, port = '4292'] = process.argv.slice(2)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
export function startServer(dir, p) {
  const srv = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x')
    if (!url.pathname.startsWith('/Raptor/')) { res.writeHead(404); res.end('not found'); return }
    let rel = normalize(decodeURIComponent(url.pathname.slice('/Raptor/'.length)))
    if (rel.startsWith('..')) { res.writeHead(404); res.end(); return }
    let file = join(dir, rel)
    try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html') } catch { res.writeHead(404); res.end('not found'); return }
    try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); res.end(body) }
    catch { res.writeHead(404); res.end('not found') }
  })
  return new Promise(r => srv.listen(Number(p), () => r(srv)))
}
if (site && /pfm-serve\.mjs$/.test(process.argv[1] || '')) startServer(site, port).then(() => console.log('serving ' + site + ' at http://localhost:' + port + '/Raptor/'))
