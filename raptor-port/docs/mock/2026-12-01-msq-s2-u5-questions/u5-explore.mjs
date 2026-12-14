// u5-explore - read-only: what today's page shows in the states the drawings start from (out3 / out2 worlds, Kestrel).
// node docs/mock/2026-12-01-msq-s2-u5-questions/u5-explore.mjs [d|p]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, close, closeAll, TMP, foldUnit, foldSel, rowSel, lineBtn } from './u5-lib.mjs'
import { setVal } from './u5-draw-lib.mjs'
import { listing } from './u5-build.mjs'
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const dev = process.argv[2] || 'd'
const show = async (w, k, filt) => { const l = await w.page.evaluate(listing); say(`=== ${k}\n` + l.filter(x => !filt || filt.test(x)).join('\n')) }
let w = await world({ phone: dev === 'p', state: st('out3') })
try {
  await signIn(w, 'ad9'); await users(w)
  const u = await foldUnit(w, 142); await tap(w, foldSel(u), 800)
  await tap(w, rowSel('prowler', u), 800); await tap(w, lineBtn(149, 'view'), 500)
  await show(w, 'hunter open in 142, View picked', /OPEN|h4|142 ·/)
  await setVal(w, '#accFind', 'Hun'); await show(w, 'Hun typed')
  await setVal(w, '#accFind', ''); await show(w, 'cleared', /OPEN|h4|142 ·|Hunter/)
  await tap(w, '#admUsers .acc-edit #accEdCancel', 600).catch(e => say('no cancel', String(e).slice(0, 80)))
  await setVal(w, '#accFind', 'Rav'); await show(w, 'Rav typed')
  await setVal(w, '#accFind', '')
  await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Personnel"]', 500); await tap(w, '#accFilter', 400)
  await show(w, 'Personnel ticked'); say('nomatch', await w.page.evaluate(() => { const e = document.querySelector('#accNoMatch'); return e ? e.outerHTML : null }))
  await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Personnel"]', 400); await tap(w, '[data-ftick="seat:Pilots"]', 500); await tap(w, '#accFilter', 400)
  await show(w, 'Pilots ticked', /h4|Showing|Filter|142 ·|150 ·|p:/)
  say('showing html', await w.page.evaluate(() => document.querySelector('#accShowing')?.outerHTML ?? null))
  say('errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
