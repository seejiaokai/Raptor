// Why: (a) a wheel turned while the page glides to the change, traced frame by frame; (b) a second quick press that marked nothing: what did it land on?
// usage: s4b-trace <new|main> <state> [webkit]
import { launch, open, go, watch, lines, pic, sleep } from './lib.mjs'
import fs from 'node:fs'
const [, , build, state, engine = 'chrome'] = process.argv
const b = await launch(engine); const p = await open(b, { build, w: 1229, h: 800, state: JSON.parse(fs.readFileSync(state)) }); p.setDefaultTimeout(4000)
await go(p, 'editsched'); await p.evaluate(() => window.openScheduler(2)); await sleep(400); await p.click('#sbHist'); await sleep(300)
await p.locator('.chgwin .win-tab', { hasText: 'All changes' }).click(); await p.locator('.chgwin .cw-day', { hasText: 'Week' }).click(); await sleep(250); await watch(p)
const ls = await lines(p), by = re => ls.find(l => re.test(l.k))
await p.evaluate(() => {
  window.__t = []; const t0 = performance.now(); window.__z = () => { window.__t = []; }
  const B = () => document.querySelector('#schedBoard .sb-boardwrap'); let last = null
  const f = () => { const y = Math.round(B().scrollTop); if (y !== last) { window.__t.push(Math.round(performance.now() - t0) + ':' + y); last = y } requestAnimationFrame(f) }; f()
  for (const n of ['wheel', 'click']) window.addEventListener(n, e => window.__t.push(Math.round(performance.now() - t0) + ':' + n.toUpperCase() + (n === 'click' ? '=' + (e.target.closest('.cw-l')?.dataset.cwkey || e.target.className) : (e.deltaY + (e.defaultPrevented ? 'P' : '')))), true)
})
const pt = i => p.evaluate(i => { const e = document.querySelectorAll('.chgwin button.cw-l')[i]; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + 60, q.top + q.height / 2] }, i)
for (const [re, dy, wait] of [[/^gr:2.*rmks/, -300, 200], [/^dn:2/, 300, 200], [/^gr:2.*rmks/, -300, 350], [/^dn:2/, 300, 350]]) {
  const q = await pt(by(re).i); await sleep(150); await p.evaluate(() => window.__z()); await p.mouse.click(...q); await sleep(wait)
  await p.mouse.move(400, 450); for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, dy / 3); await sleep(30) }
  await sleep(1800); const t = await p.evaluate(() => window.__t); const w = t.findIndex(x => /WHEEL/.test(x)); console.log('WHEEL', String(re), dy, wait, '|', t.length > 30 ? t.slice(0, 3).join(' ') + ' .. ' + t.slice(Math.max(3, w - 3), w + 14).join(' ') + ' .. ' + t.slice(-3).join(' ') : t.join(' '))
}
for (const [a, c, gap] of [[/^it:1/, /^sr:1/, 200], [/^fr:1/, /^it:1/, 60], [/^gr:4/, /^ap:4.*rmks/, 300], [/^gr:4/, /^ap:4.*rmks/, 300]]) {
  const A = by(a), C = by(c); await pt(C.i); await pt(A.i); await sleep(150)
  const xy = i => p.evaluate(i => { const q = document.querySelectorAll('.chgwin button.cw-l')[i].getBoundingClientRect(); return [q.left + 60, q.top + q.height / 2] }, i)
  const qa = await xy(A.i), qc = await xy(C.i); const L = await p.evaluate(() => { const r = document.querySelector('.chgwin .cw-body').getBoundingClientRect(); return [r.top, r.bottom] })
  await p.evaluate(() => { window.__z(); window.__w.reset() }); await p.mouse.click(...qa); await sleep(gap); await p.mouse.click(...qc); await sleep(1500)
  const r = await p.evaluate(() => { const r = window.__w.read(); return [r.key, window.__w.marks, window.__t.filter(x => /CLICK/.test(x))] }); console.log('PAIR', A.k, C.k, gap, 'list', L.map(Math.round) + '', 'at', Math.round(qa[1]), Math.round(qc[1]), JSON.stringify(r))
}
await b.close()
