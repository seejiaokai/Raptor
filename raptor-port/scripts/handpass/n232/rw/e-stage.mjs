// e-stage - walker E's staged worlds on top of world.json, every step a press by Kestrel on 149 (chat 230's u5-stage).
//   pu      - Raven out Overseas Sqn 4 Jan 27; Heron archived + restored post-in 14 Dec 26; Merlin archived   (PU-D)
//   fourout - Harrier none 20 Dec 26, Raven Overseas 4 Jan 27, Shrike SANS 11 Jan 27, Merlin Delete 18 Jan 27; Heron post-in 14 Dec 26
//   u23     - Raven Overseas 4 Jan 27, Osprey SANS 11 Jan 27, Heron post-in 14 Dec 26
//   u24     - Raven SANS 4 Jan 27, Heron post-in 14 Dec 26
// node scripts/handpass/n232/e/e-stage.mjs [pu,fourout,u23,u24]
import { world, signIn, signOut, users, sleep, say, FACT, close, closeAll } from './e-lib.mjs'
import { st, save, postOut, archive, archiveRestore, groups, logLayout } from './e-more.mjs'
say('e-stage v1')
const ONLY = (process.argv[2] || 'pu,fourout,u23,u24').split(',')
async function stage(from, to, fn) {
  if (!ONLY.includes(to)) return
  const w = await world({ phone: false, state: st(from) })
  try {
    await signIn(w, 'ad9')
    await fn(w)
    await users(w); await w.page.evaluate(() => scrollTo(0, 0))
    FACT(to + '.groups', await groups(w)); await logLayout(w, to)
    await signOut(w)
    await save(w, to)
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}
await stage('world', 'pu', async w => {
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await archiveRestore(w, 'Heron', '2026-12-14')
  await archive(w, 'Merlin')
})
await stage('world', 'fourout', async w => {
  await postOut(w, 'Harrier', null, '2026-12-20')
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await postOut(w, 'Shrike', 'sans', '2027-01-11')
  await postOut(w, 'Merlin', 'delete', '2027-01-18')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('world', 'u23', async w => {
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await postOut(w, 'Osprey', 'sans', '2027-01-11')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('world', 'u24', async w => {
  await postOut(w, 'Raven', 'sans', '2027-01-04')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
/* the drawings' worlds (chat 230's u5-stage): base2, out3, out2; and U41's: fourout + Osprey SANS 11 Jan 27 */
await stage('world', 'base2', async w => {
  await users(w)
  const { foldUnit, foldSel, tap, lineBtn, noteNow } = await import('./e-lib.mjs')
  const u = await foldUnit(w, 150); await tap(w, foldSel(u), 700)
  await tap(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row .acc-tap`, 700)
  await tap(w, lineBtn(149, 'view'), 400)
  await tap(w, '#accEdSave', 1000)
  FACT('mako.saved', await noteNow(w))
})
await stage('base2', 'out3', async w => {
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await postOut(w, 'Shrike', 'sans', '2027-01-11')
  await postOut(w, 'Merlin', 'delete', '2027-01-18')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('base2', 'out2', async w => {
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await postOut(w, 'Shrike', 'sans', '2027-01-11')
})
await stage('fourout', 'u41', async w => { await postOut(w, 'Osprey', 'sans', '2027-01-11') })
await closeAll()
