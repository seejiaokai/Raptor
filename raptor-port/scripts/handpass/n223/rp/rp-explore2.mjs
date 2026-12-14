// rp-explore2 - the re-walk's look (not evidence): CAT choices per seat in "+ Add a person", and how many live men hold
// each CAT on 149's page (People and every fold opened).
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, usersRead, foldSel, foldUnit } from './rp-lib.mjs'
say('rp-explore2 v1')
const WORLD = resolve(TMP, 'world.json')
const w = await world({ state: WORLD })
try {
  await signIn(w, 'ad9'); await users(w)
  await tap(w, '#accAddOpen', 600)
  for (const s of ['FCP', 'RCP', 'GND']) {
    await w.page.selectOption('#accAddSeat', s); await sleep(300)
    FACT('cat.' + s, await w.page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value + ':' + o.textContent)))
  }
  await tap(w, '#accAddCancel', 500)
  for (const n of [142, 150]) { const u = await foldUnit(w, n); await tap(w, foldSel(u), 500) }
  const r = await usersRead(w)
  const all = [...r.people.map(p => '149|' + p.name + '|' + p.sub), ...r.folds.flatMap(f => f.rows.map(x => f.words.slice(2, 5) + '|' + x.name + '|' + x.sub))]
  const count = {}
  for (const s of all) { const m = s.match(/CAT (\w+)/); const c = m ? m[1] : '(none)'; (count[c] ||= []).push(s.split('|').slice(0, 2).join(':')) }
  for (const [c, l] of Object.entries(count)) FACT('holders.' + c, { n: l.length, who: l.slice(0, 12) })
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
