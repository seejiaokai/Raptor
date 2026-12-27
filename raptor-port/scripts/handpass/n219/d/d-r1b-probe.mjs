// d-r1b-probe v1 - re-walker D (chat 219): a follow-up of R1b, a RECORD only - what Ranger's row Save, pressed in the gap
// and answered "Saved", wrote: Ranger's row on 142 opened afterwards, its Role box read and pictured. Same set-up as R1b
// (Saber's move 142 -> 150 PLANTED, host's call 1); no other press than R1b's.
import * as L from './d-lib.mjs'
const { say, J, scen } = L
say('d-r1b-probe v1')
const W = await L.world()
await scen('R1b-probe', { state: W, user: null, move: { pid: 'stiff', to: '150' } }, async s => {
  const pics = []
  for (const [i, cs] of ['Newface', 'Twofer'].entries()) await L.request(s, 'newcomer' + i, cs)
  await L.signIn(s, 'ad', 'a'); await L.adminCat(s, 'Users')
  const r = await L.openRanger(s); await L.openGive(s, 'Newface'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  const before = await s.page.evaluate(() => document.querySelector('[data-person="bane"]')?.innerText.replace(/\s+/g, ' ').slice(0, 120))
  await L.gapAt(s)
  await L.hit(s, '#accEdSave', 300)
  const said = (await L.noteNow(s)).text
  await s.page.clock.resume(); await s.page.waitForTimeout(3000)
  await L.pick(s, '142'); await L.adminCat(s, 'Users')
  const where = { bar: await L.barSq(s), page: await L.curPage(s), rows: await s.page.evaluate(() => [...document.querySelectorAll('[data-person="bane"]')].map(e => ({ h: Math.round(e.getBoundingClientRect().height), t: e.innerText.replace(/\s+/g, ' ').slice(0, 60) }))) }
  say('  probe where', J(where))
  const f = L.vis(s, '#accFind').first(); await f.fill('Ranger'); await s.page.waitForTimeout(600)
  const t = L.vis(s, '[data-person="bane"] .acc-tap').first(); await t.click({ timeout: 8000 }); await s.page.waitForTimeout(700)
  const role = await s.page.evaluate(() => document.querySelector('#accEdRole')?.value ?? null)
  const rowTxt = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person="bane"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 200)))
  await L.vis(s, '#page-admin .acc-row[data-person="bane"]').first().scrollIntoViewIfNeeded()
  pics.push(await L.shot(s, 'R1b-probe-ranger-142'))
  return { ok: null, pics, saw: `Ranger's role changed in the open row ${J(r)}; row before ${J(before)}; at the gap press said ${J(said)}; Ranger on 142 afterwards, opened: Role box ${role}; row ${J(rowTxt)}` }
})
await L.closeAll()
