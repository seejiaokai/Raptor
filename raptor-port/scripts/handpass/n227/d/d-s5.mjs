// d-s5 v1 (chat 227, walker D) - S5 (Astra's A5 folded) and S6: a man under another squadron's fold, and a man standing in
// two places. Kestrel on 149. S5: world he.json (Saber ended Hunter's Plan of 149 -> "Hunter · Plan of 149 ended · Saber"
// on Kestrel's bell; Hunter only under "142"). S6: world.json (Hunter holds Plan of 149 -> "Hunter · Given Plan of 149 ·
// Saber"; he stands on People and under "142"). Hunter's row reads "142 · Pilot · CAT IP · admin (· also plans 149)".
// node scripts/handpass/n227/d/d-s5.mjs [ONLY=s5,a5,s6]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, users, hit, vis, sleep, say, J, map, compact, rowsIn, find, clearFind, foldTap,
  filterOpen, filterClose, tick, clearTicks, shot, pShot, row, want, TMP, FB, ringed, bellTap, six, sixStr } from './d-lib.mjs'
say('d-s5 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const ENDED = /Hunter.*Plan of 149 ended · Saber/
const GIVEN = /Hunter.*Given Plan of 149 · Saber/
const ticksSet = async (s, list) => { await clearTicks(s); for (const [g, v] of list) await tick(s, g, v) }
async function land(s, re, name) { const t = await bellTap(s, re); const p = await shot(s, name); const x = await six(s); return { t, p, x } }
const fresh = async f => { const s = await mk({ state: W(f) }); await signIn(s, 'kestrel'); await users(s); return s }
const fold142 = x => x.folds.find(f => /142/.test(f)) || ''
const ringIn = (x, where) => x.ring.length === 1 && x.ring[0].name === 'Hunter' && x.ring[0].where.startsWith(where) && x.ring[0].onScreen && x.ring[0].hitSelf

if (want('s5')) {
  const s = await fresh('he.json')
  try {
    const m0 = await map(s)
    await tick(s, 'role', 'member'); const b1 = await six(s)
    const l1 = await land(s, ENDED, 'S5-1-landed-fold')
    row('S5.1 Member ticked (hides Hunter, an admin), the "ended" line: ticks gone, "▾ 142" open, Hunter ringed inside it and in view, all 61 of 142 listed', !rowsIn(m0, 'p').includes('Hunter') && l1.x.fb === 'Filter' && l1.x.ticks.length === 0 && /▾ 142 · 61 people/.test(fold142(l1.x)) && rowsIn(l1.x.m, 'f').length === 61 && ringIn(l1.x, 'fold') ? 'PASS' : 'FAIL',
      `Hunter on People before: ${rowsIn(m0, 'p').includes('Hunter')}; before: ${sixStr(b1)}; line "${l1.t}"; after: ${sixStr(l1.x)}; rows under 142: ${rowsIn(l1.x.m, 'f').length}`, l1.p)
    await sleep(6500)
    /* 2: fold 142 by hand, Admin ticked (does it keep Hunter? read off the open fold), tap again */
    await foldTap(s, 142); await tick(s, 'role', 'admin'); await foldTap(s, 142); const keepCheck = rowsIn(await map(s), 'f'); await foldTap(s, 142)
    const b2 = await six(s)
    const l2 = await land(s, ENDED, 'S5-2-admin-kept')
    const keeps = keepCheck.includes('Hunter')
    row('S5.2 (A5) 142 folded by hand, Admin ticked: the tick STAYS, "Filter · 1"; "▾ 142" opens under the tick, only the men it keeps, Hunter ringed', keeps ? (l2.x.fb === 'Filter · 1*' && J(l2.x.ticks) === J(['role:admin']) && /▾ 142/.test(fold142(l2.x)) && rowsIn(l2.x.m, 'f').length === keepCheck.length && ringIn(l2.x, 'fold') ? 'PASS' : 'FAIL') : 'NOT WALKED',
      `under Admin the 142 fold lists ${J(keepCheck)} (keeps Hunter ${keeps}); before: ${sixStr(b2)}; after: ${sixStr(l2.x)}; rows under 142 ${J(rowsIn(l2.x.m, 'f'))}`, l2.p)
    await sleep(6500)
    /* 3: fold it, Plans 149 ticked (he no longer holds it), tap */
    await foldTap(s, 142); await ticksSet(s, [['role', 'plans']]); const b3 = await six(s)
    const l3 = await land(s, ENDED, 'S5-3-plans-hides-now')
    row('S5.3 Plans 149 ticked (he held it until the Plan ended - not now): the tick hides him today, so it goes; "▾ 142" open, Hunter ringed', l3.x.fb === 'Filter' && l3.x.ticks.length === 0 && /▾ 142/.test(fold142(l3.x)) && ringIn(l3.x, 'fold') ? 'PASS' : 'FAIL',
      `before: ${sixStr(b3)}; after: ${sixStr(l3.x)}`, l3.p)
    row('S5 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('a5')) {
  /* A5's third step: search "Hunter", fold the matching group by hand, then tap */
  const s = await fresh('he.json')
  try {
    await find(s, 'Hunter'); const b0 = await six(s); await foldTap(s, 142); const b1 = await six(s)
    const l = await land(s, ENDED, 'S5-A5-search-fold-shut')
    row('S5 A5 "Hunter" searched, "▾ 142" folded by hand during the search, the tap: the fold opens on the ringed row; nothing hides him', l.x.find === '' && /▾ 142/.test(fold142(l.x)) && ringIn(l.x, 'fold') && l.x.fb === 'Filter' ? 'PASS' : 'FAIL',
      `searched: ${sixStr(b0)}; folded: ${sixStr(b1)}; after: ${sixStr(l.x)}`, l.p)
    row('A5 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s6')) {
  const s = await fresh('world.json')
  try {
    const m0 = await map(s)
    await tick(s, 'role', 'member'); const b1 = await six(s)
    await foldTap(s, 142); const under = rowsIn(await map(s), 'f').includes('Hunter'); await foldTap(s, 142)
    const l1 = await land(s, GIVEN, 'S6-1-landed-people')
    const fold = fold142(l1.x)
    const both = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].map(e => (e.closest('[data-testid="acc-folds"]') ? 'fold' : 'people')))
    const ok = l1.x.fb === 'Filter' && l1.x.ticks.length === 0 && l1.x.ring.some(r => r.name === 'Hunter' && r.where === 'people' && r.onScreen)
    row('S6.1 Member ticked (Hunter gone from People and from under 142), the "given" line: ticks gone, Hunter ringed on People and in view THERE; RECORD the 142 fold and a second ring', ok ? (/▸ 142/.test(fold) && both.length === 1 ? 'PASS' : 'RECORD') : 'FAIL',
      `before: on People ${rowsIn(b1.m, 'p').includes('Hunter')}, under 142 with the fold opened ${under}; ${sixStr(b1)}; after: ${sixStr(l1.x)}; 142 fold "${fold}"; ringed rows (any, in the page) ${J(both)}; Hunter on People before any tick ${rowsIn(m0, 'p').includes('Hunter')}`, l1.p)
    await sleep(6500)
    await ticksSet(s, [['role', 'plans']]); const b2 = await six(s)
    const l2 = await land(s, GIVEN, 'S6-2-plans-kept')
    row('S6.2 Plans 149 ticked (keeps Hunter alone on People): the tick stays, "Filter · 1", People shows him ringed with its Showing line', l2.x.fb === 'Filter · 1*' && J(l2.x.ticks) === J(['role:plans']) && /^SHOWING:Showing 1 of/.test(l2.x.showing || '') && l2.x.ring.length >= 1 && l2.x.ring[0].name === 'Hunter' && l2.x.ring[0].where === 'people' && l2.x.ring[0].onScreen ? 'PASS' : 'FAIL',
      `before: ${sixStr(b2)}; after: ${sixStr(l2.x)}`, l2.p)
    row('S6 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
