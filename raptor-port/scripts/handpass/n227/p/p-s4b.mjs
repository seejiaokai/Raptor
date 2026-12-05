// p-s4b - walker P: S4 step 3 walked again on a fresh world A as Kestrel. The first run's "▾ 142" had been opened by hand
// in S1.4, and WSOs (a Pilot-hiding tick) hid Ranger too, so the search never opened the fold. Here "▸ 142" is shut as the
// page opens, and the hiding tick is CAT IP: it hides Osprey (CAT A) and keeps Ranger (Pilot, CAT IP), so "Ranger" finds him
// under "▾ 142", opened by the search. Then the line about Osprey.
import { say, FACT, close, closeAll, sleep, shot, dump } from './p-lib.mjs'
import { ck, rec, typeFind } from './p-more.mjs'
import { openAs, six, lineId, tapLine, tickOnly, showOf, foldsOf } from './p-wlib.mjs'
say('p-s4b v1')
const w = await openAs('A', 'ad9')
try {
  const O = await lineId(w, /^Osprey.*now SANS/)
  const L0 = await six(w, { panel: false })
  await tickOnly(w, ['cat:IP']); await typeFind(w, 'Ranger')
  const B = await six(w, { panel: false }); const pb = await shot(w, 'S4-3b-before-ip-ranger')
  const p = await tapLine(w, O.id, 'S4-3b-ip-ranger', 1300)
  const L = await six(w)
  ck('S4.3 (again) CAT IP (hides Osprey, keeps Ranger) and "Ranger" (found under "▾ 142", opened by the search): tap the line about Osprey - search empty, ticks gone, "▸ 142" back to folded as it stood before the search, Osprey ringed on People',
    foldsOf(L0.tree).every(f => /▸/.test(f)) && /FOLD:▾ 142/.test(B.tree) && /Ranger/.test(B.tree) && L.find === '' && L.ticks.length === 0 && foldsOf(L.tree).every(f => /▸/.test(f)) && L.ring.length === 1 && L.ring[0].pid === 'osp9' && L.ring[0].whole,
    { foldsAtOpen: foldsOf(L0.tree), before: B.tree, after: L }, [pb, ...p])
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
dump('p-s4b-results.json')
