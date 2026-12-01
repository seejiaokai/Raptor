// d-s7 v1 (chat 227, walker D) - S7 (A7 folded): an archived man (Merlin, archived by his own posting - "Merlin · Posted out
// · archived" on Kestrel's bell); S10 (A8, A10 folded): a deleted man's line (Shrike, posted out with Delete - "Shrike ·
// Posted out · deleted") and "Edit on 142 →". World o.json. Merlin's row reads "no sign-in · Pilot · CAT B": WSOs hides
// him, Pilots keeps him.
// node scripts/handpass/n227/d/d-s7.mjs [ONLY=s7,s10a,s10b]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, as, users, pick, hit, vis, sleep, say, J, map, compact, rowsIn, find, clearFind, foldTap, archTap, rowTap, openRow,
  filterOpen, filterClose, tick, clearTicks, shot, pShot, row, want, TMP, FB, ringed, bellTap, bellLines, bellClose, six, sixStr, barSq, noteNow } from './d-lib.mjs'
say('d-s7 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const M = /Merlin.*Posted out · archived/
const D = /Shrike.*Posted out · deleted/
const ticksSet = async (s, list) => { await clearTicks(s); for (const [g, v] of list) await tick(s, g, v) }
async function land(s, re, name) { const t = await bellTap(s, re); const p = await shot(s, name); const x = await six(s); return { t, p, x } }
const fresh = async (f, who = 'kestrel') => { const s = await mk({ state: W(f) }); await signIn(s, who); await users(s); return s }
const arch = x => x.folds.find(f => /Archived/.test(f)) || ''
const ringA = x => x.ring.length === 1 && x.ring[0].name === 'Merlin' && x.ring[0].where === 'archived' && x.ring[0].onScreen && x.ring[0].hitSelf

if (want('s7')) {
  const s = await fresh('o.json')
  try {
    const m0 = await map(s)
    await tick(s, 'seat', 'WSOs'); const b1 = await six(s)
    const l1 = await land(s, M, 'S7-1-landed-archived')
    row('S7.1 WSOs ticked (hides Merlin), Archived shut, the line about Merlin: ticks gone, Archived open on him, ringed and in view, People back in full', /ARCH:▸ Archived · 1/.test(C(m0)) && !arch(b1) && l1.x.fb === 'Filter' && l1.x.ticks.length === 0 && /▾ Archived · 1/.test(arch(l1.x)) && ringA(l1.x) && /^HEAD:People · 8$/.test(l1.x.head) && !l1.x.showing ? 'PASS' : 'FAIL',
      `before any tick: ${C(m0)}; with WSOs: ${sixStr(b1)}; line "${l1.t}"; after: ${sixStr(l1.x)}`, l1.p)
    await sleep(6500)
    /* 2: Archived shut by hand, Pilots ticked (keeps him), tap again */
    await archTap(s); await ticksSet(s, [['seat', 'Pilots']]); const b2 = await six(s)
    const l2 = await land(s, M, 'S7-2-pilots-kept')
    row('S7.2 Archived shut by hand, Pilots (keeps him): the tick stays, Archived opens, Merlin ringed; RECORD what Archived lists under the tick', l2.x.fb === 'Filter · 1*' && J(l2.x.ticks) === J(['seat:Pilots']) && /▾ Archived/.test(arch(l2.x)) && ringA(l2.x) ? 'PASS' : 'FAIL',
      `before: ${sixStr(b2)}; after: ${sixStr(l2.x)}; Archived lists ${J(rowsIn(l2.x.m, 'a'))}`, l2.p)
    await sleep(6500)
    /* A7: Archived shut, Pilots ticked, "zzqq", tap: the tick stays, the search clears, Archived opens on him */
    await archTap(s); await find(s, 'zzqq'); const bA = await six(s)
    const lA = await land(s, M, 'S7-A7-pilots-zzqq')
    row('S7 A7 Archived shut, Pilots (keeps) and "zzqq": the search clears, the tick stays, Archived opens on him ringed', lA.x.find === '' && J(lA.x.ticks) === J(['seat:Pilots']) && /▾ Archived/.test(arch(lA.x)) && ringA(lA.x) ? 'PASS' : 'FAIL', `before: ${sixStr(bA)}; after: ${sixStr(lA.x)}`, lA.p)
    await sleep(6500)
    /* 3: WSOs (hides) and "Merli" -> "Nobody matches." alone; tap */
    await ticksSet(s, [['seat', 'WSOs']]); await find(s, 'Merli'); const b3 = await six(s); const pb3 = await pShot(s, 'S7-3a-wsos-merli', { maxH: 300 })
    const l3 = await land(s, M, 'S7-3b-landed')
    row('S7.3 WSOs + "Merli" ("Nobody matches." - D2993): search empty, ticks gone, Archived open on him, ringed', b3.nomatch.length === 1 && l3.x.find === '' && l3.x.fb === 'Filter' && l3.x.ticks.length === 0 && /▾ Archived/.test(arch(l3.x)) && ringA(l3.x) ? 'PASS' : 'FAIL',
      `before: ${sixStr(b3)}; after: ${sixStr(l3.x)}`, [pb3, l3.p])
    await sleep(6500)
    /* 4: a search of his own typed and cleared: Archived stays open */
    await find(s, 'zz'); const mz = await map(s); await clearFind(s); const m4 = await map(s)
    row('S7.4 (A7) "zz" typed then cleared: Archived stays open (the landing set it open with no search), Merlin still there', /▾ Archived/.test(C(m4)) && rowsIn(m4, 'a').includes('Merlin') ? 'PASS' : 'FAIL', `with "zz": ${C(mz)} || cleared: ${C(m4)}`, await pShot(s, 'S7-4-after-own-search', { maxH: 900 }))
    /* A7: open the archived row: its own controls */
    await rowTap(s, 'Merlin', 'a'); const o = await openRow(s); const po = await pShot(s, 'S7-A7-archived-row-open', { maxH: 1200 })
    row('S7 A7 open the archived row: its own controls (Restore, Delete), no live person\'s editor', o && o.name === 'Merlin' && o.btns.some(b => /Restore/.test(b)) && !o.btns.some(b => /accEdSave/.test(b)) ? 'PASS' : 'FAIL', J(o), po)
    row('S7 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s10a')) {
  /* S10.1 + A8: the deleted man's line, with two ticks and a search set */
  const s = await fresh('o.json')
  try {
    await ticksSet(s, [['seat', 'Pilots'], ['role', 'member']]); await find(s, 'Osprey')
    const b = await six(s); const y0 = await s.page.evaluate(() => Math.round(scrollY)); const pb = await pShot(s, 'S10-1a-before', { maxH: 400, from: 'bar' })
    const t1 = await bellTap(s, D); const n1 = await noteNow(s); const p1 = await shot(s, 'S10-1b-after-tap')
    /* the list stays open after a line that opens nothing (first run's picture): it is shut by the bell itself first */
    const open1 = await vis(s, '[data-testid="bell-list"]').count()
    await bellClose(s)
    const x1 = await six(s); const y1 = await s.page.evaluate(() => Math.round(scrollY))
    const t2 = await bellTap(s, D); await bellClose(s); const x2 = await six(s)
    const bl = await bellLines(s)
    const kept = x => x.fb === 'Filter · 2*' && J(x.ticks) === J(['seat:Pilots', 'role:member']) && x.ring.length === 0
    row('S10.1 (A8) the deleted man\'s line, Pilots + Member and "Osprey" set: opens nothing, rings nothing; both ticks still ticked, "Filter · 2" lit - tapped twice; RECORD the search and the page', t1 && kept(x1) && kept(x2) ? 'PASS' : (t1 ? 'FAIL' : 'NOT WALKED'),
      `before: ${sixStr(b)} scrollY ${y0}; line "${t1}", note "${n1}"; after 1st: ${sixStr(x1)} scrollY ${y1}; after 2nd ("${t2}"): ${sixStr(x2)}; the search after: "${x1.find}" / "${x2.find}"; the line still on the bell: ${bl.some(l => D.test(l.t))}; the bell list left open after the first tap: ${!!open1}`, [pb, p1])
    row('S10a errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s10b')) {
  /* S10.2 + A10: Hunter picked to 149, ticks that keep Ranger, "Edit on 142 →" on Ranger's short row */
  const s = await fresh('o.json', 'hunter')
  try {
    await pick(s, 149); await users(s)
    await foldTap(s, 142)
    const rtext = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].map(r => r.textContent.replace(/\s+/g, ' ').trim()).find(t => t.startsWith('Ranger')) || null)
    const cat = (rtext?.match(/CAT (\w+)/) || [])[1]; const seat = /WSO/.test(rtext || '') ? 'WSOs' : 'Pilots'
    await ticksSet(s, [['seat', seat], ['cat', cat]])
    const b = await six(s)
    if (!/▾ 142/.test(b.folds.join())) await foldTap(s, 142)
    await rowTap(s, 'Ranger', 142); const o0 = await openRow(s)
    await hit(s, '#accEdEditOn', 1200)
    const p = await shot(s, 'S10-2-edit-on-142')
    const x = await six(s); const o1 = await openRow(s); const bar = await barSq(s)
    row('S10.2 Hunter on 149, ticks keeping Ranger (seat + CAT, "Filter · 2"), "Edit on 142 →": 142\'s page, every tick gone, search empty, Ranger\'s row open and ringed', bar === '142' && x.find === '' && x.fb === 'Filter' && x.ticks.length === 0 && x.ring.length === 1 && x.ring[0].name === 'Ranger' && x.ring[0].onScreen && o1?.name === 'Ranger' && !o1.short ? 'PASS' : 'FAIL',
      `Ranger's short row "${rtext}" -> ticks ${seat} + CAT ${cat}; before: ${sixStr(b)}; short row open ${o0?.short}; after: bar ${bar}; ${sixStr(x)}; open ${o1?.name} short=${o1?.short}`, p)
    /* A10: Cancel, then an ordinary squadron pick - not another "Edit on" landing */
    await hit(s, '#accEdCancel', 400); await sleep(6000)
    await pick(s, 149); await users(s); await pick(s, 142); await users(s)
    const xa = await six(s); const oa = await openRow(s)
    row('S10 A10 Cancel, then an ordinary pick (149, back to 142): nothing opened or ringed - not another "Edit on" landing', !oa && xa.ring.length === 0 ? 'PASS' : 'FAIL', `${sixStr(xa)}; open row ${J(oa)}`, await pShot(s, 'S10-A10-ordinary-pick', { maxH: 420, from: 'bar' }))
    row('S10b errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
