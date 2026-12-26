// p-probe - walker P: calibrate the reads (phone WebKit) on world A as Kestrel: the bell lines, the six things before and
// after a landing, the top bar's selector, the Undo button. Pictures to .tmp (not evidence).
import { say, FACT, close, closeAll, sleep, shot } from './p-lib.mjs'
import { openAs, six, bellLines, openBell, closeBell, lineId, tapLine, tickSet, gap, rings } from './p-wlib.mjs'
say('p-probe v1')
const w = await openAs('A', 'ad9')
try {
  await openBell(w); FACT('lines', (await bellLines(w)).map(l => l.t)); await shot(w, 'probe-bell'); await closeBell(w)
  FACT('bars', await w.page.evaluate(() => [...document.querySelectorAll('header, .topbar, [class*=topbar], #topbar')].map(e => (e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().top) + '-' + Math.round(e.getBoundingClientRect().bottom) + ':' + getComputedStyle(e).position)))
  FACT('undo', await w.page.evaluate(() => [...document.querySelectorAll('#undoBtn, #redoBtn')].map(b => ({ id: b.id, dis: b.disabled, title: b.title, aria: b.getAttribute('aria-label'), vis: b.getBoundingClientRect().width }))))
  await tickSet(w, ['seat:WSOs'])
  const b0 = await six(w); FACT('before', b0)
  const L = await lineId(w, /^Osprey.*now SANS/); FACT('line', L)
  const p = await tapLine(w, L.id, 'probe-land')
  const a = await six(w); FACT('after', a)
  FACT('gap', await gap(w))
  await sleep(6500); FACT('ring after 6.5s', await rings(w))
  await shot(w, 'probe-end')
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
