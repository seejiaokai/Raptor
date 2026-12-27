// e-u32b v1 (walker E, chat 226, 1 Dec 26) - U32's overlong-callsign picture measured (lesson 23b: side-by-side boxes on
// one line): the Add form's Callsign/Name and Initials boxes, without and with the "at most 14 letters" line; and the same
// in Give access (New person). Base world + wait.json, Kestrel on 149. node scripts/handpass/n226/e/e-u32b.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, row, dump, picEl } from './e-lib.mjs'
say('e-u32b v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'wait.json'), 'utf8')) })
const p = w.page
const geo = (a, b) => p.evaluate(([a, b]) => { const r = s => { const e = document.querySelector(s); if (!e) return null; const x = e.getBoundingClientRect(); return { top: Math.round(x.top * 10) / 10, h: Math.round(x.height * 10) / 10 } }; return { [a]: r(a), [b]: r(b) } }, [a, b])
try {
  await signIn(w, 'ad9'); await users(w)
  await tap(w, '#accAddOpen', 600)
  await p.fill('#accAddCs', 'Walkshort'); await sleep(200); const g0 = await geo('#accAddCs', '#accAddIni')
  const s0 = await picEl(w, 'U32b-add-normal', '#accAddBlock .adm-2col', 6)
  await p.fill('#accAddCs', 'Walkverylongname'); await sleep(300); const g1 = await geo('#accAddCs', '#accAddIni')
  const s1 = await picEl(w, 'U32b-add-overlong', '#accAddBlock .adm-2col', 6)
  await tap(w, '#accAddCancel', 400)
  await tap(w, p.locator('#admWaiting .acc-row.req').filter({ hasText: 'nova@mail' }).locator('[data-approve]'), 700)
  await p.fill('#apvCs', 'Novaverylongname'); await sleep(300); const g2 = await geo('#apvCs', '#apvIni')
  const s2 = await picEl(w, 'U32b-give-overlong', '#apvCs', 60)
  const d = g => Math.abs(Object.values(g)[0].top - Object.values(g)[1].top)
  row('U32 (23b) Callsign and Initials boxes on one line, with and without the overlong line', d(g0) <= 1 && d(g1) <= 1 && d(g2) <= 1 ? 'PASS' : 'FAIL', { addNormal: g0, addOverlong: g1, giveOverlong: g2, gapAddOverlong: d(g1), gapGiveOverlong: d(g2) }, [s0, s1, s2])
  FACT('errs', w.errs)
  dump('u32b.json')
} finally { await close(w); await closeAll() }
