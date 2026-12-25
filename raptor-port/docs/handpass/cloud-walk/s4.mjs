// Step 4: the window dragged about, small and large; ten lines each, the widest among them. v1
// node s4.mjs <new|main> <board|edit> <1229|1536>
import fs from 'node:fs'
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, line, say, sleep, go, board, pic } from './press.mjs'
const [build, where, w] = process.argv.slice(2), W = +w, H = W === 1229 ? 800 : 864, tag = [build, where, w].join('-')
const b = await browser(); const page = await ready(b, build, { w: W, h: H })
await go(page, 'editsched'); if (where === 'board') await board(page, 2); await hist(page, { day: where === 'board' ? 'Wed' : 'Week', view: 'Everything' })
const box = () => page.locator('.chgwin').boundingBox()
const drag = async (x0, y0, x1, y1) => { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 4 }); await page.mouse.move(x1, y1, { steps: 6 }); await page.mouse.up(); await sleep(150) }
const size = async (sw, sh) => { let q = await box(); await drag(q.x + 14, q.y + 22, 34, 142); q = await box(); await drag(q.x + q.width - 4, q.y + q.height - 4, q.x + sw - 4, q.y + sh - 4) }
const put = async (x, y) => { const q = await box(); await drag(q.x + 14, q.y + 22, x + 14, y + 22) }
const keys = ['it:2.0', 'it:2.1', 'dn:2.0', 'it:2.2', 'fr:2.1.0.1', '2.0.1.0.p', 'fr:2.0.0.1', 'gr:2.1.rmks', 'ap:2.0.str', 'dr:2.0.1.rmks']
const spots = [['left', 380, 560, 10, 120], ['middle', 380, 560, (W - 380) / 2, 150], ['foot', 380, 300, (W - 380) / 2, H - 310], ['small', 280, 300, 420, 250], ['large-right', 640, 675, W - 650, 115], ['large-left', 640, 675, 10, 115], ['large-middle', 640, 675, (W - 640) / 2, 115]]
const out = []
for (const [n, sw, sh, x, y] of spots) {
  await size(sw, sh); await put(x, y); const q = await box()
  say(`-- window ${n}: ${[q.x, q.y, q.width, q.height].map(Math.round)}`)
  for (const k of keys) {
    const r = await pressLine(page, k, { name: build === 'new' ? `s4-${tag}-${n}-${k.replace(/[:.]/g, '')}` : null })
    out.push({ n, k, v: r.verdict, box: r.box, win: r.win, winMoved: r.winMoved, f: r.f, pic: r.pic }); say(line(`${n} ${k}`, r))
  }
}
fs.writeFileSync('/tmp/s4-' + tag + '.json', JSON.stringify(out))
say('page errors', page.errs); flush('s4 ' + tag); await b.close()
