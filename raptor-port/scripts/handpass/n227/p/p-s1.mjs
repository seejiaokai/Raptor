// p-s1 - walker P (phone 402, WebKit, touch), D3004-D3007 walk: S1-S4 (line O about Osprey - a Pilot, CAT A, Member, read
// off his row), Astra's A1 (Mako, a third squadron's man on People), A2 (four ticks that keep him, with a search) and A9
// (his own account's line opens nothing) - world A. ONLY=S1,S2,S3,S4,A1,A2,A9
import { say, FACT, close, closeAll, sleep, shot, dump, tap, foldSel, foldUnit } from './p-lib.mjs'
import { ck, rec, typeFind } from './p-more.mjs'
import { openAs, six, lineId, tapLine, tickOnly, rings, headOf, showOf, foldsOf, bellLines, openBell, closeBell, toEnd } from './p-wlib.mjs'
say('p-s1 v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const one = (L, pid, at = 'people') => L.ring.length === 1 && L.ring[0].pid === pid && L.ring[0].at.startsWith(at) && L.ring[0].whole
const allBack = L => L.find === '' && L.ticks.length === 0 && /^Filter \(unlit\)/.test(L.filter) && !showOf(L.tree) && /HEAD:People · \d+ \| COLS/.test(L.tree) && !/NOMATCH/.test(L.tree)
let FULLHEAD = null

/* one landing from a set-up: ticks, then the search, then the line */
async function land(w, O, name, ticks, find = null) {
  await sleep(6200)
  await tickOnly(w, ticks)
  if (find !== null) await typeFind(w, find)
  const B = await six(w, { panel: false })
  const p = await tapLine(w, O.id, name, 1300)
  const L = await six(w)
  return { B, L, p }
}

if (run('S1') || run('S2') || run('S3') || run('S4') || run('A2')) {
  const w = await openAs('A', 'ad9')
  try {
    const O = await lineId(w, /^Osprey.*now SANS/)
    FULLHEAD = headOf((await six(w, { panel: false })).tree)
    FACT('fullHead', FULLHEAD)
    if (run('S1')) {
      const { B, L, p } = await land(w, O, 'S1-1-wsos-hides', ['seat:WSOs'])
      ck('S1.1 WSOs ticked (Osprey a Pilot), tap the line about Osprey: search empty, "Filter" unlit, no Showing line, People\'s full count, Osprey ringed, whole ring in sight, no note', allBack(L) && headOf(L.tree) === FULLHEAD && one(L, 'osp9') && !L.toast, { before: { filter: B.filter, show: showOf(B.tree), tree: B.tree }, after: L }, p)
      ck('S1.2 the Filter panel opened: no box ticked', L.ticks.length === 0, { ticks: L.ticks })
      await sleep(6500)
      const L3 = await six(w); const p3 = await shot(w, 'S1-3-after-six-seconds')
      ck('S1.3 past six seconds: the ring gone, the page otherwise as in step 1 (the ticks not back)', L3.ring.length === 0 && allBack(L3), L3, [p3])
      /* 4 - the page scrolled to its foot first */
      await tickOnly(w, ['seat:WSOs'])
      /* (with WSOs ticked People is short: "▸ 142" opened by hand makes the page long enough to stand at its foot) */
      await tap(w, foldSel(await foldUnit(w, 142)), 600)
      const sy0 = await toEnd(w)
      const pf = await shot(w, 'S1-4-a-scrolled-to-foot')
      const p4 = await tapLine(w, O.id, 'S1-4-from-the-foot', 1300)
      const L4 = await six(w)
      ck('S1.4 the page first at its foot: the same landing, his row brought into view, ringed, not under the top bar; no sideways scroll', sy0.to > 1000 && L4.find === '' && L4.ticks.length === 0 && one(L4, 'osp9') && !L4.wide, { scrolledBefore: sy0, filter: L4.filter, folds: foldsOf(L4.tree), ring: L4.ring, ringMiddle: L4.ring[0] ? Math.round((L4.ring[0].top + L4.ring[0].bottom) / 2) : null, wide: L4.wide, sy: L4.sy }, [pf, ...p4])
    }
    if (run('S2')) {
      let r = await land(w, O, 'S2-1-pilots-and-admin', ['seat:Pilots', 'role:admin'])
      ck('S2.1 Pilots (keeps) and Admin (hides) ticked: both ticks gone, "Filter" unlit, the whole list back, Osprey ringed - his own seat\'s box NOT left ticked', allBack(r.L) && one(r.L, 'osp9'), { before: { filter: r.B.filter, tree: r.B.tree }, after: r.L }, r.p)
      r = await land(w, O, 'S2-2-three-groups', ['seat:Pilots', 'cat:A', 'role:admin'])
      ck('S2.2 three ticks across the three groups (Pilots, CAT A, Admin): all three go', allBack(r.L) && one(r.L, 'osp9'), { before: { filter: r.B.filter }, after: r.L }, r.p)
      r = await land(w, O, 'S2-3-pilots-and-wsos', ['seat:Pilots', 'seat:WSOs'])
      ck('S2.3 Pilots and WSOs, one group, both keep him: both ticks STAY, "Filter · 2" lit, the Showing line as it was, Osprey ringed', r.L.ticks.join() === 'seat:Pilots*,seat:WSOs*' && /^Filter · 2 \(lit\)/.test(r.L.filter) && showOf(r.L.tree) === showOf(r.B.tree) && one(r.L, 'osp9'), { before: { filter: r.B.filter, show: showOf(r.B.tree) }, after: r.L }, r.p)
    }
    if (run('A2')) {
      const four = ['seat:Pilots', 'seat:WSOs', 'cat:A', 'role:member']
      for (const [k, find] of [['zzqq', 'zzqq'], ['empty', ''], ['osprey', 'Osprey']]) {
        const r = await land(w, O, 'A2-' + k, four, find)
        ck(`A2 four ticks that all keep Osprey (Pilots + WSOs, CAT A, Member), search "${find}": the search cleared, all four ticks stay, Osprey ringed`, r.L.find === '' && r.L.ticks.length === 4 && /^Filter · 4 \(lit\)/.test(r.L.filter) && one(r.L, 'osp9'), { before: { find: r.B.find, filter: r.B.filter, tree: r.B.tree }, after: r.L }, r.p)
      }
    }
    if (run('S3')) {
      let r = await land(w, O, 'S3-1-pilots-keeps', ['seat:Pilots'])
      ck('S3.1 Pilots ticked (keeps him): the tick stays - "Filter · 1" lit, the Showing line with the same figures, the box ticked in the panel; Osprey ringed', r.L.ticks.join() === 'seat:Pilots*' && /^Filter · 1 \(lit\)/.test(r.L.filter) && showOf(r.L.tree) === showOf(r.B.tree) && one(r.L, 'osp9'), { before: { show: showOf(r.B.tree) }, after: r.L }, r.p)
      r = await land(w, O, 'S3-2-pilots-zzqq', ['seat:Pilots'], 'zzqq')
      ck('S3.2 Pilots and "zzqq" ("Nobody matches." alone): the search emptied, the tick STAYS, People back with its Showing line, Osprey ringed', r.B.tree === 'TOP | NOMATCH' && r.L.find === '' && r.L.ticks.join() === 'seat:Pilots*' && !!showOf(r.L.tree) && one(r.L, 'osp9'), { before: { tree: r.B.tree, filter: r.B.filter }, after: r.L }, r.p)
      r = await land(w, O, 'S3-3-pilots-osp', ['seat:Pilots'], 'osp')
      ck('S3.3 Pilots and "osp" (finds him): he is ringed, the tick stays', r.L.ticks.join() === 'seat:Pilots*' && one(r.L, 'osp9'), { before: { tree: r.B.tree }, after: r.L }, r.p)
      rec('S3.3 the search after the landing - emptied or kept (expected: emptied)', { before: r.B.find, after: r.L.find })
      await typeFind(w, '')
    }
    if (run('S4')) {
      let r = await land(w, O, 'S4-1-wsos-zzqq', ['seat:WSOs'], 'zzqq')
      ck('S4.1 WSOs and "zzqq": the search empty AND every tick gone, the whole page back (full count, no Showing line, every fold heading), Osprey ringed; never "Nobody matches." left', allBack(r.L) && headOf(r.L.tree) === FULLHEAD && foldsOf(r.L.tree).length === 2 && one(r.L, 'osp9'), { before: { tree: r.B.tree }, after: r.L }, r.p)
      r = await land(w, O, 'S4-2-wsos-osp', ['seat:WSOs'], 'osp')
      ck('S4.2 WSOs and "osp" (finds nobody, the tick hiding him): as step 1', allBack(r.L) && one(r.L, 'osp9'), { before: { tree: r.B.tree }, after: r.L }, r.p)
      r = await land(w, O, 'S4-3-wsos-ranger', ['seat:WSOs'], 'Ranger')
      ck('S4.3 WSOs and "Ranger", tap the line about Osprey: search empty, ticks gone, "▸ 142" folded as before the search, Osprey ringed on People', allBack(r.L) && one(r.L, 'osp9') && foldsOf(r.L.tree).every(f => /▸/.test(f)), { before: { tree: r.B.tree }, after: r.L }, r.p)
      rec('S4.3 what "Ranger" showed with WSOs ticked before the tap (Ranger is a Pilot, so the tick hides him too)', r.B.tree)
    }
  } finally { done(w); await close(w) }
}

if (run('A1')) {
  const w = await openAs('A', 'ad9')
  try {
    const M = await lineId(w, /^Mako.*Given Plan of 149 · Saber/)
    const row = (await six(w, { panel: false })).tree
    await tickOnly(w, ['seat:Pilots', 'cat:B', 'role:member'])
    const B = await six(w, { panel: false })
    const p = await tapLine(w, M.id, 'A1-mako-three-ticks', 1300)
    const L = await six(w)
    ck('A1 Mako (150, Pilot, CAT B - read off his row - admin, Plan of 149) hidden by Pilots + CAT B + Member ("Filter · 3"): tap his "Given Plan of 149" line - all three ticks go, Mako ringed on People', /^Filter · 3 \(lit\)/.test(B.filter) && !/Mako/.test(B.tree) && allBack(L) && one(L, 'pmx48sny8rh1abg'), { before: { filter: B.filter, tree: B.tree }, after: L }, p)
  } finally { done(w); await close(w) }
}

if (run('A9')) {
  const w = await openAs('A', 'mako', 150)
  try {
    const M = await lineId(w, /^Mako.*Given Plan of 149: full access/)
    await tickOnly(w, ['seat:Pilots']); await typeFind(w, 'Mako')
    const B = await six(w)
    const p = await tapLine(w, M.id, 'A9-own-line', 1300)
    const bellStill = await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count()
    await closeBell(w)
    const L = await six(w)
    ck('A9 Mako\'s own "Given Plan of 149: full access to 149" line, tapped on 150\'s page with "Mako" typed and Pilots ticked: it opens nothing; the squadron, the search and the tick stay', /^150/.test(L.bar) && L.find === 'Mako' && L.ticks.join() === 'seat:Pilots*' && L.ring.length === 0 && L.page === 'admin', { line: M?.t, before: { bar: B.bar, find: B.find, ticks: B.ticks }, after: L, bellStillOpenAfterTap: bellStill }, p)
    rec('A9 beside it: Kestrel\'s admin line about the same grant gives the ruled landing - walked as A1', 'see A1')
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-s1-results.json')
await closeAll()
