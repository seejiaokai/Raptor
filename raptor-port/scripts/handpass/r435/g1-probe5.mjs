// g1-probe5 v1 — the drag window's controls over a refused day (walker G1)
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, T } = G
console.log('g1-probe5 v1'); const J = JSON.stringify
G.lot('probe5-d', 'g1-probe5 v1')
const s = await G.mk('d')
await G.signInWar(s, 'us')
await G.place(s, 10, { remark: 'Wedding', files: ['a1'] })
await G.swapTo(s, 'ad'); await G.refuse(s, 10)
await press(s, T('month-FEB'), null, 600)
const a = await G.boxOf(s, `[data-testid="cell-${s.pid}-${G.iso(10)}"]`), b = await G.boxOf(s, `[data-testid="cell-${s.pid}-${G.iso(11)}"]`)
const p = s.page; await p.mouse.move(a.x + a.w / 2, a.y + a.h / 2); await p.mouse.down()
for (let i = 1; i <= 6; i++) { await p.mouse.move(a.x + a.w / 2 + (b.x - a.x) * i / 6, a.y + a.h / 2); await sleep(60) }
await p.mouse.up(); await sleep(900); await shot(s, 'p5-drag')
say('ids', J(await p.evaluate(() => { const r = document.querySelector('[data-testid="select-sheet"]') || document.querySelector('[data-testid="bid-box"]'); const vis = e => e.getBoundingClientRect().width > 1; return { ids: [...r.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid), inputs: [...r.querySelectorAll('input,textarea')].map(e => e.tagName + ':' + (e.dataset.testid || e.id) + ':' + vis(e)), text: r.innerText.replace(/\s+/g, ' ') } })))
await G.finish()
