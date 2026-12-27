// WB12 — a pick refused by "Not saved" (?savefail): the squadron unchanged, every filter kept.
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb12', 'fb-wb12 v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const dz = size.touch ? null : 1.25
  const p = await A.profile({ size, dz })
  const lay = await (await import('../../drawcheck/lib.mjs')).layWorld(p.ctx, JSON.parse((await import('node:fs')).readFileSync(`${L.WDIR}/base-${size.touch ? 'p' : 'd'}.json`, 'utf8')), A.BASE)
  const s = await A.win(p, '?savefail')
  await A.signIn(s, 'ad')
  /* make a save that fails: Admin -> Display, a colour slid, Save */
  await A.display(s); await A.dspOpen(s, 142); await A.dspSet(s, 'hue', 280); await A.dspSave(s, null)
  await sleep(1000)
  const bd = await A.band(s)
  await shot(s, `${tag}-0-band`)
  say(tag, 'band', bd)
  /* Edit Schedule's box, filtered; pick from there */
  await P.setFilter(s, 'editsched', 'Reaper')
  const before = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
  const p1 = await shot(s, `${tag}-1-editsched-filtered`)
  await L.pickVia(s, 149, `${tag}-2-pick149`); await sleep(1000)
  const w = await A.where(s); const bd2 = await A.band(s)
  const after = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
  const p3 = await shot(s, `${tag}-3-after-pick`)
  check(`${tag} WB12 Edit Schedule: pick 149 under a failed save — refused (bar ${w.picked}), box and lit pucks kept`, w.picked === '142' && after.v === 'Reaper' && after.hl === before.hl && before.hl > 0, { band: bd, bandAfter: bd2, before, after, landed: w }, [p1, p3])
  /* Balances on screen, box typed */
  await L.toBal(s); await A.press(s, L.TT('bal-view-taken'), null, 400); await L.balType(s, 'Reaper')
  const bb = await L.bal(s); const p4 = await shot(s, `${tag}-4-balances-filtered`)
  await L.pickVia(s, 149, `${tag}-5-pick149`); await sleep(1000)
  const w2 = await A.where(s); const ba = await L.bal(s)
  const p6 = await shot(s, `${tag}-6-after-pick`)
  check(`${tag} WB12 Balances: pick 149 under a failed save — refused (bar ${w2.picked}), box and Days taken kept`, w2.picked === '142' && ba.box === 'Reaper' && ba.viewTaken === 'true' && ba.people === bb.people, { band: await A.band(s), before: { box: bb.box, people: bb.people }, after: { box: ba.box, people: ba.people, taken: ba.viewTaken }, landed: w2 }, [p4, p6])
}
await A.finish()
