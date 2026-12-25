// Step 3b: is the ring drawn, and for how long, on the two phone Board lines whose pictures show none? v1    node s3b.mjs <new|main>
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, stand, say, sleep, go, board, pic } from './press.mjs'
const build = process.argv[2], b = await browser(), p = await ready(b, build, { w: 402, h: 874, phone: true })
await go(p, 'editsched'); await board(p, 2); await hist(p, { day: 'Wed', view: 'Everything' })
const keys = await p.evaluate(() => [...document.querySelectorAll('.chgwin button.cw-l')].map(x => String(window.posKey(x.dataset.cwkey || '', window.DAYS))))
const cse = keys.find(k => /^(iu|in|i):?/.test(k) && !k.startsWith('it:')) ?? keys[0]
for (const k of [cse, 'it:2.0', 'fr:2.0.0.1', cse, 'it:2.0']) {
  await stand(p, 'foot'); await sleep(300); await pressLine(p, k, { quick: true })
  const t = await p.evaluate(async () => { const o = [], t0 = performance.now(); let last = ''; while (performance.now() - t0 < 5200) { await new Promise(r => setTimeout(r, 60)); const e = window.__lit, s = e && getComputedStyle(e), v = e ? (e.classList.contains('chgflash') ? 'on ' : 'off ') + s.outlineWidth + ' ' + s.outlineColor : 'none'; if (v !== last) { o.push(Math.round(performance.now() - t0) + 'ms ' + v); last = v } } return [o[0], o[1], '…', ...o.slice(-2)] })
  say(`${build} ${k}: ` + t.join(' | '))
  await stand(p, 'top'); await sleep(200); await pressLine(p, k, { quick: true }); await sleep(900); await pic(p, `s3b-${build}-${k.replace(/[:.]/g, '')}`)
}
flush('s3b ' + build); await b.close()
