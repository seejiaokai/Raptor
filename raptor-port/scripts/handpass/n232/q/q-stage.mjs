// q-stage - the set-ups, each made by presses on the phone (Kestrel signed in on 149) from the base world, saved for
// reuse as fresh copies (never ?fresh=1). node scripts/handpass/n232/q/q-stage.mjs [names,...]  (from raptor-port/)
//   pu       - Raven Overseas Sqn 4 Jan 27; Heron archived + restored post-in 14 Dec 26; Merlin archived (PU-P)
//   fourout  - Harrier none 20 Dec 26; Raven Overseas 4 Jan 27; Shrike SANS 11 Jan 27; Merlin Delete 18 Jan 27; Heron post-in 14 Dec 26
//   u23      - Raven Overseas 4 Jan 27; Osprey SANS 11 Jan 27; Heron post-in 14 Dec 26
//   u24      - Raven SANS 4 Jan 27; Heron post-in 14 Dec 26
//   base2    - Mako given View of 149 by Kestrel (150's fold)
//   out3     - base2 + Raven Overseas 4 Jan, Shrike SANS 11 Jan, Merlin Delete 18 Jan; Heron post-in 14 Dec
//   out2     - base2 + Raven Overseas 4 Jan, Shrike SANS 11 Jan
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, lay, layShort, close, closeAll, TMP, noteNow, foldUnit, foldSel, lineBtn, postOut, archive, archiveRestore, shot, folder } from './q-lib.mjs'
say('q-stage v1')
folder('stage')
const ONLY = (process.argv[2] || 'pu,fourout,u23,u24,base2,out3,out2').split(',')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const lines = []
async function stage(from, to, fn) {
  if (!ONLY.includes(to)) return
  const w = await world({ phone: true, state: st(from) })
  try {
    await signIn(w, 'ad9')
    await fn(w)
    await users(w)
    const L = await lay(w)
    FACT(to + '.149', layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) }))
    FACT(to + '.people', L.items.filter(i => i.k === 'ROW' && i.g === 'PEO').map(i => i.name).join(','))
    await signOut(w)
    writeFileSync(resolve(TMP, to + '.json'), JSON.stringify(await w.ctx.storageState()))
    say('  saved', to, 'errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}
const po = async (w, cs, o, iso) => { const r = await postOut(w, cs, o, iso, { picPre: `stage-${cs}-${o || 'none'}-sheet` }); lines.push(r); if (!r.ok) say('  POST FAILED', JSON.stringify(r)); return r }
async function makoView(w) {
  await users(w)
  const u = await foldUnit(w, 150); await tap(w, foldSel(u), 700)
  await tap(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row .acc-tap`, 700)
  await tap(w, lineBtn(149, 'view'), 400)
  await tap(w, '#accEdSave', 1000)
  FACT('mako.saved', await noteNow(w))
}
await stage('world', 'pu', async w => {
  await po(w, 'Raven', 'overseas', '2027-01-04')
  await archiveRestore(w, 'Heron', '2026-12-14')
  FACT('merlin.arch', await archive(w, 'Merlin'))
})
await stage('world', 'fourout', async w => {
  await po(w, 'Harrier', null, '2026-12-20')
  await po(w, 'Raven', 'overseas', '2027-01-04')
  await po(w, 'Shrike', 'sans', '2027-01-11')
  await po(w, 'Merlin', 'delete', '2027-01-18')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('world', 'u23', async w => {
  await po(w, 'Raven', 'overseas', '2027-01-04')
  await po(w, 'Osprey', 'sans', '2027-01-11')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('world', 'u24', async w => {
  await po(w, 'Raven', 'sans', '2027-01-04')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('world', 'base2', makoView)
await stage('base2', 'out3', async w => {
  await po(w, 'Raven', 'overseas', '2027-01-04')
  await po(w, 'Shrike', 'sans', '2027-01-11')
  await po(w, 'Merlin', 'delete', '2027-01-18')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('base2', 'out2', async w => {
  await po(w, 'Raven', 'overseas', '2027-01-04')
  await po(w, 'Shrike', 'sans', '2027-01-11')
})
FACT('sheetlines', lines.map(l => `${l.cs} ${l.outcome} ${l.d1}: "${l.line}" note="${l.note}" del="${l.delCard || ''}"`))
await closeAll()
