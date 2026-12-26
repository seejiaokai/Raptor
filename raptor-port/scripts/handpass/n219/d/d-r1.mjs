// d-r1 v1 - re-walker D (chat 219): R1 = F-S19 again, all three presses in the gap (fix round 1).
// Saber (master admin, home 142), his move 142 -> 150 from Thu 16 Jul PLANTED before the first load (host's call 1).
// On 142's Users: Ranger's row open with Role changed; Newface's Give access open with CAT changed; "+ Add a person" with
// Bandit typed; a second request (Twofer) waiting. Clock paused at 16 Jul 00:00:00.300 (before the app's 00:00:01 wake).
//   node scripts/handpass/n219/d/d-r1.mjs        (ONLY=R1a,R1b,R1c)
import * as L from './d-lib.mjs'
const { say, J, scen } = L
say('d-r1 v1')
const W = await L.world()

async function threePieces(s) {
  for (const [i, cs] of ['Newface', 'Twofer'].entries()) if (!(await L.request(s, 'newcomer' + i, cs))) throw new Error('request not sent: ' + cs)
  await L.signIn(s, 'ad', 'a')
  await L.adminCat(s, 'Users')
  const r = await L.openRanger(s)
  const g = await L.openGive(s, 'Newface')
  await L.openAdd(s)
  await L.fullForm(s, 'Bandit')
  const shown = await s.page.evaluate(() => ({ row: !!document.querySelector('#accEdSave'), give: !!document.querySelector('#apvGo'), add: !!document.querySelector('#accAddBlock'), waiting: [...document.querySelectorAll('.acc-row.req')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 40)) }))
  if (!shown.row || !shown.give || !shown.add) throw new Error('set-up incomplete ' + J(shown))
  return { r, g, shown }
}
const PRESS = {
  R1a: { what: 'Give access (Newface)', sel: '#apvGo' },
  R1b: { what: "Ranger's row Save", sel: '#accEdSave' },
  R1c: { what: 'Refuse (Twofer)', sel: null },
}
for (const id of ['R1a', 'R1b', 'R1c']) await scen(id, { state: W, user: null, move: { pid: 'stiff', to: '150' } }, async s => {
  const pics = []
  const set = await threePieces(s)
  pics.push(await L.shot(s, `${id}-before`))
  const pre = (await L.noteLog(s)).length
  await L.gapAt(s)
  const gapBar = await L.barSq(s), gapClock = await L.clockNow(s)
  const loc = PRESS[id].sel ? L.vis(s, PRESS[id].sel).first() : s.page.locator('.acc-row.req').filter({ hasText: 'Twofer' }).locator('[data-decline]').first()
  const p = await L.pressShot(s, loc, `${id}`, 250); pics.push(...p.pics)
  const nn = await L.noteNow(s)
  if (nn.shown) pics.push(await L.shot(s, `${id}-note`, nn.box))
  const atPress = L.saidTexts((await L.noteLog(s)).slice(pre))
  /* let the clock run past the app's 00:00:01 wake, watching the note element */
  await s.page.clock.resume()
  await L.waitClock(s, '2026-07-16T00:00:01.400', 10000)
  const nWake = await L.noteNow(s)
  pics.push(await L.shot(s, `${id}-afterwake`))
  await s.page.waitForTimeout(9000)
  const log = (await L.noteLog(s)).slice(pre)
  const said = L.saidTexts(log)
  const afterBar = await L.barSq(s)
  /* 142 after: Ranger's row, the waiting list, Bandit */
  if (await L.barSq(s) !== '142') await L.pick(s, '142')
  await L.adminCat(s, 'Users')
  const st142 = await s.page.evaluate(() => ({
    ranger: document.querySelector('[data-person="bane"]')?.innerText.replace(/\s+/g, ' ').slice(0, 100),
    waiting: [...document.querySelectorAll('.acc-row.req')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 50)),
    newface: [...document.querySelectorAll('.acc-row[data-person] .acc-name')].some(e => /^Newface/.test(e.textContent.trim())),
  }))
  pics.push(await L.shot(s, `${id}-142-after`))
  const wf = await L.whereFound(s, 'Bandit', ['142', '150'])
  const stored = await L.whereIs(s, 'Bandit')
  const parts = nn.text.split(' · ')
  const uniq = new Set(parts).size === parts.length
  let order
  if (id === 'R1a') order = parts.length === 3 && parts[0] === L.ROWN('Newface') && parts[1] === L.ROWN('Ranger') && parts[2] === L.N1()
  if (id === 'R1b') order = parts.length === 3 && parts[1] === L.ROWN('Newface') && parts[2] === L.N1()
  if (id === 'R1c') order = parts.length === 4 && parts[1] === L.ROWN('Ranger') && parts[2] === L.ROWN('Newface') && parts[3] === L.N1()
  const nowhere = wf['142'].users === 0 && !wf['142'].quals && wf['150'].users === 0 && !wf['150'].quals && stored.length === 0
  const ok = nn.shown && nn.inside && +nn.op > 0.9 && order && uniq && said.length === 1 && nWake.text === nn.text && nowhere
  return { ok, pics, saw: `set-up ${J(set)}; in the gap bar ${gapBar} at ${gapClock}; pressed ${PRESS[id].what}, picture ${p.ms} ms after; note drawn ${J(nn)}; parts ${J(parts)} order-ok ${order} each-once ${uniq}; said at press ${J(atPress)}; after the 00:00:01 wake (${await L.clockNow(s)}): note ${J(nWake.text)}; whole log across wake+9s ${J(L.saidAny(log))} (x${said.length}); bar after ${afterBar}; 142 after ${J(st142)}; Bandit ${J(wf)}, stored ${J(stored)}` }
})
await L.closeAll()
