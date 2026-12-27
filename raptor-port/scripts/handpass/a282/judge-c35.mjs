// The walk judge's probe for C35 (chat A282, 5 Dec 26), part of it: more kinds of bell line, each made through its own
// door, read on a bell showing two squadrons — (1) an input deleted by another admin (Hunter files a Duty for Saber, then
// deletes it); (2) Bidding opened on the Leave War by Hunter. Saber reads them with 142 and 149 on: the number each wears
// and its colour. Pictures of the list.
//   cd raptor-port && node scripts/handpass/a282/judge-c35.mjs --out <folder> --dist <build>
import * as L from './a282-lib.mjs'
const { say, row, J, sleep } = L
L.lot('judge-C35', 'a282 judge-c35 v1')
const LIST = '[data-testid="bell-list"]'
const p = await L.profile(); const s = await L.win(p)
await L.signIn(s, 'ad2')
/* (1) Hunter files a Duty for Saber on Wed 9 Dec, then deletes it */
await L.go(s, 'inputs')
await L.press(s, '[data-icday="2026-12-09"]', null, 600); await L.press(s, '#icPopAdd', null, 700)
const sab = await s.page.evaluate(() => ([...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim() === 'Saber') || {}).value)
await L.selectIn(s, '#inpEditPerson', sab); await L.selectIn(s, '#inpEditType', 'Duty'); await L.press(s, '#inpEditSave', null, 900)
if (await L.shown(s, '.floatwin.inpedwin .win-x')) await L.press(s, '.floatwin.inpedwin .win-x', null, 400)
await L.go(s, 'inputs'); await L.press(s, '[data-icday="2026-12-09"]', 'C35j-day-card', 700)
const opened = await s.page.evaluate(() => { const c = [...document.querySelectorAll('[data-iid], .ic-card, .icp-item')].find(e => /Duty/.test(e.textContent) && /Saber/.test(e.textContent) && e.getBoundingClientRect().width > 0); if (!c) return false; c.setAttribute('data-a282c', '1'); return true })
let del = null
if (opened) { await L.press(s, '[data-a282c="1"]', null, 700); if (await L.shown(s, '#inpEditDel')) { await L.press(s, '#inpEditDel', 'C35j-delete', 600); const go = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 0 && /^Delete/.test(b.textContent.trim()) && b.id !== 'inpEditDel'); if (b) { b.setAttribute('data-a282go', '1'); return b.textContent.trim() } return null }); if (go) await L.press(s, '[data-a282go="1"]', null, 800); del = go || 'one press' } }
row('C35j (1) the door: Hunter files a Duty for Saber, then deletes it', 'RECORD', { sab: !!sab, opened, del })
/* (2) Hunter opens bidding for December on the Leave War */
await L.go(s, 'leavewar'); await sleep(1500)
if (await L.shown(s, '[data-testid="lw-tab-grid"]')) await L.press(s, '[data-testid="lw-tab-grid"]', null, 800)
let bid = null
if (await L.shown(s, '[data-testid="open-chip"]')) {
  await L.press(s, '[data-testid="open-chip"]', null, 600)
  if (await L.shown(s, '[data-testid="od-month-2026-12"]')) await L.press(s, '[data-testid="od-month-2026-12"]', null, 500)
  if (await L.shown(s, '[data-testid="od-apply"]')) await L.press(s, '[data-testid="od-apply"]', 'C35j-open-bidding', 700)
  if (await L.shown(s, '[data-testid="open-dates-close"]')) await L.press(s, '[data-testid="open-dates-close"]', null, 500)
  bid = await s.page.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent.trim())
}
row('C35j (2) the door: Hunter opens bidding (December)', 'RECORD', { bid })
/* Saber reads, 142 and 149 on */
await L.as(s, 'ad', 'a'); await L.go(s, 'viewsched')
await L.bellOpen(s); await L.showSet(s, { '142': true, '149': true }); await sleep(300)
const b = await L.bellRead(s); await L.shot(s, 'C35j-saber-two-on', LIST)
row('C35j Saber, 142 and 149 on: each line, its number and colour', 'RECORD', { show: b?.show?.map(x => `${x.t}:${x.on}`), lines: b?.lines?.map(l => `${l.num ? l.num.t + ' ' + l.num.color : '(none)'} | ${l.words}${l.after ? ' | after ' + l.after.t : ''} | ${l.unread ? 'U' : 'r'}`) })
await L.finish()
