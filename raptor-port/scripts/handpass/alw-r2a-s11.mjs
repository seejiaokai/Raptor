/* [AL-LOOK] answers' walk, walker A — S11 (F11 + A25 + A26): not a pixel moves. The busy Wednesday on Edit Schedule:
   measure the RU row (2.0.1.1) and its pucks, the desk OPS-O row, the sim row and the whole day, then make a waiting change
   on each (Kraken swapped; Vector taken off the OPS-O desk; Scribe taken off the sim) and measure again; the page's
   sideways and downward scroll room before and after; then leave for Inputs and come back, reload, and count the
   words against the marks each time. ALW_SIZE=D|PC (PC: the phone-sized Chromium, for the right-click / drag-off) */
import { L, counts } from './alw-r2a-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D', SCR = process.env.ALW_SCR
const DI = 2, day = L.daySel(DI)
const { b, p } = await L.world(SIZE, `${SCR}/r2a-busy.json`)
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
const geo = () => p.evaluate(d => {
  const D = document.querySelector(d)
  const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }
  const rowOf = s => { const e = D.querySelector(`.seat[data-slot="${s}"]`); return e ? e.closest('.acrow, tr, .prow, .row, [class*="row"]') : null }
  return {
    day: box(D), ru: box(rowOf('2.0.1.1.p')), kraken: box(D.querySelector('.seat[data-slot="2.0.1.1.p"]')), otter: box(D.querySelector('.seat[data-slot="2.0.1.1.w"]')),
    desk: box(D.querySelector('[data-fill="d:2.0.2.+"]')), deskRow: box((D.querySelector('[data-fill="d:2.0.2.+"]') || D).closest('tr, [class*="row"]')),
    sim: box(D.querySelector('[data-fill="s:2.oft.0.+"]')), simRow: box((D.querySelector('[data-fill="s:2.oft.0.+"]') || D).closest('tr, [class*="row"]')),
    pageW: [document.documentElement.scrollWidth, document.documentElement.clientWidth], pageH: document.documentElement.scrollHeight,
    weekScroll: (s => s ? [s.scrollWidth, s.clientWidth, s.scrollHeight, s.clientHeight] : null)(document.querySelector('#eWeek')),
  }
}, day)
const g0 = await geo(); L.log('before', JSON.stringify(g0))
const c0 = await counts(p, day)
await L.pic(p, `S11-${SIZE}-before-ru`, `${day} .seat[data-slot="2.0.1.1.p"]`, 60)
L.log('swap Kraken', await L.takeOff(p, '2.0.1.1.p'), await L.putAny(p, `${day} .seat[data-slot="2.0.1.1.p"]`, ['krait']))
L.log('desk off', await L.takeOff(p, 'd:2.0.2'))
L.log('sim off', await L.takeOff(p, 's:2.oft.0.pax.2'))
await L.weekDay(p, DI)
const g1 = await geo(); L.log('after', JSON.stringify(g1))
const c1 = await counts(p, day)
await L.pic(p, `S11-${SIZE}-after-ru`, `${day} .seat[data-slot="2.0.1.1.p"]`, 60)
await L.pic(p, `S11-${SIZE}-after-desk`, `${day} [data-fill="d:2.0.2.+"]`, 60)
await L.pic(p, `S11-${SIZE}-after-sim`, `${day} [data-fill="s:2.oft.0.+"]`, 60)
const same = (a, b, i = [2, 3]) => a && b && i.every(k => a[k] === b[k])
const res = { ruRow: [g0.ru, g1.ru], kraken: [g0.kraken, g1.kraken], otter: [g0.otter, g1.otter], deskRow: [g0.deskRow, g1.deskRow], simRow: [g0.simRow, g1.simRow], dayH: [g0.day[3], g1.day[3]], pageW: [g0.pageW, g1.pageW], weekScroll: [g0.weekScroll, g1.weekScroll], marks: [c0.drawn, c1.drawn], words: [c0.said, c1.said] }
L.check('S11-geo-' + SIZE, same(g0.ru, g1.ru) && same(g0.kraken, g1.kraken) && same(g0.otter, g1.otter) && same(g0.deskRow, g1.deskRow, [3]) && same(g0.simRow, g1.simRow, [3]) && g0.pageW[0] === g1.pageW[0] && c1.drawn === c1.said, 'three waiting changes (a swap, a desk emptied, a sim place emptied): row heights, puck boxes and the page width unchanged; words = marks', res)
/* leave and return; reload */
await L.go(p, 'inputs').catch(() => {}); await L.wait(p, 800); await L.go(p, 'editsched'); await L.weekDay(p, DI)
const c2 = await counts(p, day)
await p.reload(); await p.waitForSelector('#luser, #eWeek .day, #vWeek .day', { state: 'attached', timeout: 30000 })
if (await p.locator('#luser').count()) await L.signIn(p)
await L.go(p, 'editsched'); await L.weekDay(p, DI); await L.wait(p, 600)
const c3 = await counts(p, day)
const g3 = await geo()
L.check('S11-return-' + SIZE, c2.drawn === c1.drawn && c2.said === c1.said && c3.drawn === c1.drawn && c3.said === c1.said && same(g3.ru, g1.ru), 'after Inputs and back, and after a reload: the same marks and words, the same row', { afterChange: [c1.drawn, c1.said], back: [c2.drawn, c2.said], reload: [c3.drawn, c3.said], ruRow: [g1.ru, g3.ru] })
L.log('errors', JSON.stringify(p.errs))
await b.close()
