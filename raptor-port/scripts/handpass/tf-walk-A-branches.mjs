/* walker A — each scenario's world, made from the base world by the app's own controls (admin, desktop Chromium) and
   saved. Run one branch by name (argv[2]) or all. Each prints the day's traffic after, so the fixture is proved. */
import { world, signIn, go, log, pic, dayState, allErrs, st } from './tf-walk-A-lib.mjs'
import { setTraffic, pub, trOf, addWave, delWave, renameWave, moveWave, closeBoard, unpublish } from './tf-walk-A-fix.mjs'
log('tf-walk-A-branches v1')
const only = process.argv[2] || null
const MON = 0, TUE = 1, THU = 3
const B = {
  /* S1, S7: a line added to Monday's WAVE 1, not published */
  s1: async p => { await setTraffic(p, MON, 0, ['ALPHA 1', 'ALPHA 2', 'SECRET 9']) },
  /* Astra 1: a line edited, one removed and one added on WAVE 1; a line added on WAVE 2 — none published */
  a1: async p => { await setTraffic(p, MON, 0, ['ALPHA 1 EDITED', 'SECRET 9']); await setTraffic(p, MON, 1, ['BRAVO 1', 'BRAVO NEW']) },
  /* S2, S17, S35, Astra 5, Astra 22: S1's line, and a new wave with its own traffic moved in front of WAVE 1 */
  s2: async p => {
    await setTraffic(p, MON, 0, ['ALPHA 1', 'ALPHA 2', 'SECRET 9'])
    const gi = await addWave(p, MON, '')
    await closeBoard(p); await setTraffic(p, MON, gi, ['EARLY 1 NEW WAVE ONLY'])
    log('moved', JSON.stringify(await moveWave(p, MON, gi, 0)))
  },
  /* S3, Astra 7a: WAVE 1 deleted on the working copy */
  s3: async p => { await delWave(p, MON, 0) },
  /* S4, Astra 6-ish: WAVE 2 dragged above WAVE 1, and WAVE 1 renamed */
  s4: async p => {
    log('moved', JSON.stringify(await moveWave(p, MON, 1, 0)))
    const t = await trOf(p, MON); const gi = t.findIndex(w => w.tr.includes('ALPHA 1'))
    log('renamed', await renameWave(p, MON, gi, 'Night wave'))
  },
  /* S5: every line of WAVE 1 taken away by its ✕ */
  s5: async p => { await setTraffic(p, MON, 0, []) },
  /* S6: Tuesday's WAVE 2 was issued empty; a line added, not published */
  s6: async p => { await setTraffic(p, TUE, 1, ['NEW 1']) },
  /* Astra 8: Tuesday's WAVE 1 emptied and published (AL1 — an empty issued list), then a new line, not published */
  a8: async p => { await setTraffic(p, TUE, 0, []); log('pub', JSON.stringify(await pub(p, TUE))); await setTraffic(p, TUE, 0, ['TUE UNPUBLISHED']) },
  /* S8, S39b: both of Monday's waves deleted on the working copy (a ground day there) */
  s8: async p => { await delWave(p, MON, 1); await delWave(p, MON, 0) },
  /* S39a: a standalone line (SC) added and moved in front of WAVE 1 */
  s39: async p => { const gi = await addWave(p, MON, 'sc'); log('moved', JSON.stringify(await moveWave(p, MON, gi, 0))) },
  /* Astra 6: Thursday's two waves given the same title and different traffic, published; then swapped and changed */
  a6a: async p => {
    await setTraffic(p, THU, 0, ['THU A']); await setTraffic(p, THU, 1, ['THU B'])
    const l0 = await renameWave(p, THU, 0, '2nd wave'); const l1 = await renameWave(p, THU, 1, '2nd wave'); log('labels', l0, l1)
    log('pub', JSON.stringify(await pub(p, THU)))
    log('moved', JSON.stringify(await moveWave(p, THU, 1, 0)))
    await closeBoard(p)
    const t = await trOf(p, THU)
    await setTraffic(p, THU, t.findIndex(w => w.tr[0] === 'THU A'), ['THU A CHANGED'])
  },
  /* Astra 7: Thursday published, its WAVE 1 deleted (a), then a replacement of the same title published (b) */
  a7a: async p => {
    await setTraffic(p, THU, 1, ['THU 2'])
    log('pub', JSON.stringify(await pub(p, THU)))
    await delWave(p, THU, 0)
  },
  /* S38: Monday unpublished, its traffic changed, published again as a new Original */
  s38: async p => {
    log('unpub', JSON.stringify(await unpublish(p, MON)))
    await setTraffic(p, MON, 0, ['REPUB 1'])
    log('pub', JSON.stringify(await pub(p, MON)))
  },
  /* S30: Monday's WAVE 1 changed and published at once (AL1) */
  s30: async p => { await setTraffic(p, MON, 0, ['ALPHA 1 AL1']); log('pub', JSON.stringify(await pub(p, MON))) },
}
B.a6b = async p => { await B.a6a(p); log('pub', JSON.stringify(await pub(p, THU))) }
B.a7b = async p => {
  await B.a7a(p)
  const gi = await addWave(p, THU, '')
  const t = await trOf(p, THU); log('after add', JSON.stringify(t))
  /* the deleted wave's title, given to the replacement */
  log('renamed', await renameWave(p, THU, gi, '1st wave'))
  await closeBoard(p); await setTraffic(p, THU, gi, ['REPLACEMENT'])
  log('pub', JSON.stringify(await pub(p, THU)))
}
for (const [name, fn] of Object.entries(B)) {
  if (only && !only.split(',').includes(name)) continue
  const { b, ctx, p } = await world('D', st('base'))
  try {
    await signIn(p, 'ad', 'a'); await go(p, 'editsched')
    await fn(p); await closeBoard(p)
    for (const di of [0, 1, 3]) log(name, 'day', di, JSON.stringify(await dayState(p, di)), JSON.stringify(await trOf(p, di)))
    await pic(p, `br-${name}-D-edit`)
    await ctx.storageState({ path: st(name) })
    log('SAVED', name)
  } catch (e) { log('BRANCH FAILED', name, e.message); await pic(p, `br-${name}-FAILED`) }
  await b.close()
}
log('errors', JSON.stringify(allErrs))
