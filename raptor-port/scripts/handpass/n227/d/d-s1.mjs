// d-s1 v1 (chat 227, walker D) - S1-S4 with Astra's A2 folded: which ticks a bell tap lets go of. Kestrel on 149, world
// o.json (Line O). Osprey's row reads "us9 · Pilot · CAT A · Member": WSOs (seat) and Admin (role) hide him; Pilots,
// CAT A and Member keep him.
// node scripts/handpass/n227/d/d-s1.mjs [ONLY=s1,s2,s3,s4,a2]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, users, hit, vis, sleep, say, J, map, compact, rowsIn, find, clearFind, foldTap,
  filterOpen, filterClose, tick, clearTicks, ticks, noteNow, shot, pShot, row, want, TMP, FB, ringed, bellTap, six, sixStr } from './d-lib.mjs'
say('d-s1 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const O = /Osprey.*Posted out · now SANS/
const ringOk = (x, name = 'Osprey', where = 'people') => x.ring.length === 1 && x.ring[0].name === name && x.ring[0].where.startsWith(where) && x.ring[0].onScreen && x.ring[0].hitSelf
const clean = x => x.find === '' && x.fb === 'Filter' && x.ticks && x.ticks.length === 0 && !x.showing && !x.nomatch.length
const ticksSet = async (s, list) => { await clearTicks(s); for (const [g, v] of list) await tick(s, g, v) }
/* one landing: the six things read, a picture first */
async function land(s, name, wait = 1200) {
  const t = await bellTap(s, O, { wait }); const note = await noteNow(s)
  const p = await shot(s, name)
  const x = await six(s)
  return { t, note, p, x }
}
const fresh = async () => { const s = await mk({ state: W('o.json') }); await signIn(s, 'kestrel'); await users(s); return s }

if (want('s1')) {
  const s = await fresh()
  try {
    await tick(s, 'seat', 'WSOs'); const b = await six(s); const pb = await pShot(s, 'S1-0-wsos-set', { maxH: 480, from: 'bar' })
    const l = await land(s, 'S1-1-landed')
    row('S1.1 one tick hiding him (WSOs): search empty, "Filter" unlit, no Showing line, full count, Osprey ringed in sight, no note', !rowsIn(b.m, 'p').includes('Osprey') && b.fb === 'Filter · 1*' && clean(l.x) && /^HEAD:People · 8$/.test(l.x.head) && ringOk(l.x) && !l.note ? 'PASS' : 'FAIL',
      `before: ${sixStr(b)}; line "${l.t}"; note "${l.note}"; after: ${sixStr(l.x)}`, [pb, l.p])
    row('S1.2 the Filter panel opened: no box ticked', l.x.ticks.length === 0 ? 'PASS' : 'FAIL', `ticked boxes ${J(l.x.ticks)}`, await (async () => { await filterOpen(s); const q = await shot(s, 'S1-2-panel'); await filterClose(s); return q })())
    await sleep(6500); const x3 = await six(s)
    row('S1.3 past six seconds: the ring gone, the ticks not back', x3.ring.length === 0 && clean(x3) ? 'PASS' : 'FAIL', sixStr(x3), await pShot(s, 'S1-3-after-six', { maxH: 480, from: 'bar' }))
    /* 4 (desktop form of the phone step): the page scrolled to its foot first */
    await tick(s, 'seat', 'WSOs'); await s.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300)
    const y0 = await s.page.evaluate(() => Math.round(scrollY))
    const l4 = await land(s, 'S1-4-landed-from-foot')
    const wide = await s.page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
    row('S1.4 (desktop) the page scrolled to its foot before the tap: his row brought into view, ringed, not under the top bar, no sideways scroll', clean(l4.x) && ringOk(l4.x) && !wide ? 'PASS' : 'FAIL', `scrollY before ${y0}; after: ${sixStr(l4.x)}; ring box ${J(l4.x.ring)}; sideways scroll ${wide}`, l4.p)
    row('S1 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s2')) {
  const s = await fresh()
  try {
    /* 1: his own seat (keeps) + Role Admin (hides) */
    await ticksSet(s, [['seat', 'Pilots'], ['role', 'admin']]); const b1 = await six(s)
    const l1 = await land(s, 'S2-1-pilots-admin')
    row('S2.1 Pilots (keeps) + Admin (hides): both ticks go, his own seat\'s box NOT left ticked', b1.fb === 'Filter · 2*' && !rowsIn(b1.m, 'p').includes('Osprey') && clean(l1.x) && ringOk(l1.x) ? 'PASS' : 'FAIL', `before: ${sixStr(b1)}; after: ${sixStr(l1.x)}`, l1.p)
    await sleep(6500)
    /* 2: three ticks across all three groups: Pilots, CAT A, Admin */
    await ticksSet(s, [['seat', 'Pilots'], ['cat', 'A'], ['role', 'admin']]); const b2 = await six(s)
    const l2 = await land(s, 'S2-2-three-groups')
    row('S2.2 Pilots + CAT A + Admin: all three go', b2.fb === 'Filter · 3*' && clean(l2.x) && ringOk(l2.x) ? 'PASS' : 'FAIL', `before: ${sixStr(b2)}; after: ${sixStr(l2.x)}`, l2.p)
    await sleep(6500)
    /* 3: two ticks in ONE group that keep him (Pilots + WSOs) */
    await ticksSet(s, [['seat', 'Pilots'], ['seat', 'WSOs']]); const b3 = await six(s)
    const l3 = await land(s, 'S2-3-one-group-keeps')
    row('S2.3 Pilots + WSOs (one group, either seat): nothing hidden, both stay, "Filter · 2", the Showing line as it was, ringed', l3.x.fb === 'Filter · 2*' && J(l3.x.ticks) === J(['seat:Pilots', 'seat:WSOs']) && l3.x.showing === b3.showing && ringOk(l3.x) && l3.x.find === '' ? 'PASS' : 'FAIL',
      `before: ${sixStr(b3)}; after: ${sixStr(l3.x)}`, l3.p)
    row('S2 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s3')) {
  const s = await fresh()
  try {
    await tick(s, 'seat', 'Pilots'); const b = await six(s)
    const l1 = await land(s, 'S3-1-pilots-stays')
    row('S3.1 Pilots only (keeps): the tick stays, the Showing line the same figures, ringed', l1.x.fb === 'Filter · 1*' && J(l1.x.ticks) === J(['seat:Pilots']) && l1.x.showing === b.showing && ringOk(l1.x) ? 'PASS' : 'FAIL', `before: ${sixStr(b)}; after: ${sixStr(l1.x)}`, l1.p)
    await sleep(6500)
    await find(s, 'zzqq'); const b2 = await six(s); const pb2 = await pShot(s, 'S3-2a-pilots-zzqq', { maxH: 300 })
    const l2 = await land(s, 'S3-2b-landed')
    row('S3.2 Pilots + "zzqq" ("Nobody matches." alone, Filter · 1): the search emptied, the tick STAYS, People back with its Showing line, ringed', b2.nomatch.length === 1 && b2.fb === 'Filter · 1*' && l2.x.find === '' && l2.x.fb === 'Filter · 1*' && J(l2.x.ticks) === J(['seat:Pilots']) && l2.x.showing === b.showing && ringOk(l2.x) && !l2.x.nomatch.length ? 'PASS' : 'FAIL',
      `before: ${sixStr(b2)}; after: ${sixStr(l2.x)}`, [pb2, l2.p])
    await sleep(6500)
    await find(s, 'osp'); const b3 = await six(s)
    const l3 = await land(s, 'S3-3-pilots-osp')
    row('S3.3 Pilots + "osp" (finds him): ringed, the tick stays; RECORD the search', ringOk(l3.x) && J(l3.x.ticks) === J(['seat:Pilots']) ? 'PASS' : 'FAIL', `before: ${sixStr(b3)}; after: ${sixStr(l3.x)} - the search after the landing: "${l3.x.find}" (expected emptied)`, l3.p)
    row('S3 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('a2')) {
  /* A2 folded into S3: four ticks across all groups, every one keeping him: Pilots + WSOs, CAT A, Member */
  const s = await fresh()
  try {
    await ticksSet(s, [['seat', 'Pilots'], ['seat', 'WSOs'], ['cat', 'A'], ['role', 'member']]); const b0 = await six(s)
    const out = []
    for (const q of ['zzqq', '', 'Osprey']) {
      if (q) await find(s, q); else await clearFind(s)
      const b = await six(s)
      const l = await land(s, `S3-A2-${q || 'empty'}`)
      out.push({ q, ok: l.x.fb === 'Filter · 4*' && J(l.x.ticks) === J(['seat:Pilots', 'seat:WSOs', 'cat:A', 'role:member']) && ringOk(l.x) && l.x.find === '', before: sixStr(b), after: sixStr(l.x), p: l.p })
      await sleep(6500)
    }
    row('S3 A2 four ticks keeping him (Pilots + WSOs, CAT A, Member) with "zzqq", no search, "Osprey": all four stay each time, the search emptied, ringed', rowsIn(b0.m, 'p').includes('Osprey') && out.every(o => o.ok) ? 'PASS' : 'FAIL',
      `set: ${sixStr(b0)} || ` + out.map(o => `[${o.q}] before ${o.before} -> after ${o.after}`).join(' || '), out.map(o => o.p))
    row('A2 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s4')) {
  const s = await fresh()
  try {
    await tick(s, 'seat', 'WSOs'); await find(s, 'zzqq'); const b1 = await six(s); const pb1 = await pShot(s, 'S4-1a-wsos-zzqq', { maxH: 300 })
    const l1 = await land(s, 'S4-1b-landed')
    row('S4.1 WSOs (hides) + "zzqq": search empty AND every tick gone, the whole page back, Osprey ringed; never "Nobody matches."', b1.nomatch.length === 1 && clean(l1.x) && /^HEAD:People · 8$/.test(l1.x.head) && ringOk(l1.x) && /WAITING/.test(C(l1.x.m)) && l1.x.folds.length === 3 ? 'PASS' : 'FAIL',
      `before: ${sixStr(b1)}; after: ${sixStr(l1.x)}; page ${C(l1.x.m)}`, [pb1, l1.p])
    await sleep(6500)
    await tick(s, 'seat', 'WSOs'); await find(s, 'osp'); const b2 = await six(s)
    const l2 = await land(s, 'S4-2-wsos-osp')
    row('S4.2 WSOs + "osp" (finds nobody, the tick hiding him): the same as step 1', b2.nomatch.length === 1 && clean(l2.x) && ringOk(l2.x) ? 'PASS' : 'FAIL', `before: ${sixStr(b2)}; after: ${sixStr(l2.x)}`, l2.p)
    await sleep(6500)
    /* 3: WSOs + a 142 name the search finds under "▾ 142" - Ranger first; if WSOs hides Ranger (a Pilot), a 142 WSO's name */
    await tick(s, 'seat', 'WSOs'); await find(s, 'Ranger'); let b3 = await six(s); let nm = 'Ranger'
    if (!rowsIn(b3.m, 'f').length) {
      await clearFind(s); await foldTap(s, 142); const m = await map(s); nm = rowsIn(m, 'f')[0]; await foldTap(s, 142)
      await find(s, nm); b3 = await six(s)
    }
    const pb3 = await pShot(s, 'S4-3a-wsos-142-name', { maxH: 420 })
    const l3 = await land(s, 'S4-3b-landed')
    row('S4.3 WSOs + a name found under "▾ 142" (fold opened by the search): search empty, ticks gone, "▾ 142" folded again as before the search, Osprey ringed on People', b3.folds.some(f => /▾ 142/.test(f)) && clean(l3.x) && l3.x.folds.some(f => /▸ 142/.test(f)) && ringOk(l3.x) ? 'PASS' : 'FAIL',
      `name searched "${nm}" (Ranger is a Pilot, so WSOs hides him: ${nm !== 'Ranger'}); before: ${sixStr(b3)}; after: ${sixStr(l3.x)}`, [pb3, l3.p])
    row('S4 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
