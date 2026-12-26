// g3-F v1 - F12 / A34 / A35 (a member and other people's inputs) (PHONE=1 for the phone)
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, curPage, J, vis, hit, row, pf, press, noteNow, waitNote } from './g3-lib.mjs'
import { P, PHONE, ctl, bodyText } from './g3-h.mjs'
say('g3-F v1 ' + P)
const s = await mk({ phone: PHONE })
async function openInputs() { await go(s, 'inputs'); await sleep(900); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 700) }
/* file an input as the signed-in person: person label (admin only), type, remark, start and end date in July 2026 */
async function fileInput({ person, type, rmk, d1, d2 }) {
  await hit(s, '#inNew', 900)
  if (person) await s.page.selectOption('#inpEditPerson', { label: person })
  await s.page.selectOption('#inpEditType', { label: type })
  await s.page.fill('#inpEditRmk', rmk)
  say('   docconf', await s.page.evaluate(() => { const e = document.querySelector('[data-testid=docconf]'); return e ? e.innerText.replace(/\s+/g, ' ') + ' | btns ' + [...e.querySelectorAll('button')].map(b => b.dataset.testid + ':' + b.textContent.trim()).join(',') : '(none)' }))
  await s.page.mouse.move(300, 600); await sleep(300); { const l = vis(s, "#inpEdCal button").filter({ hasText: new RegExp("^" + d1 + "$") }).first(); if (PHONE) await l.tap({ force: true }); else await l.click({ force: true }); await sleep(400) }
  if (d2 && d2 !== d1) { const l = vis(s, "#inpEdCal button").filter({ hasText: new RegExp("^" + d2 + "$") }).first(); if (PHONE) await l.tap({ force: true }); else await l.click({ force: true }); await sleep(400) }
  say('   cal title', await s.page.evaluate(() => document.querySelector('#inpEdCal-title')?.textContent), 'days', await s.page.evaluate(() => [...document.querySelectorAll('[id^=inpEdCal-day]')].length))
  await shot(s, `${P}-F12-filing-${rmk.slice(0, 12)}`)
  await hit(s, '#inpEditSave', 900)
  { const dc = await s.page.evaluate(() => { const e = document.querySelector('[data-testid=docconf]'); return e ? e.innerText.replace(/\s+/g, ' ') + ' | btns ' + [...e.querySelectorAll('button')].map(b => (b.dataset.testid || b.id) + ':' + b.textContent.trim()).join(',') : null }); if (dc) { say('   DOC POPUP:', dc); await shot(s, `${P}-F12-docpopup`); await hit(s, '[data-testid="docconf-nodoc"]', 900) } }
  say('  filed', type, rmk, 'for', person || '(self)', 'note', await noteNow(s), 'window open', !!(await vis(s, '#inpEditSave').count()))
  if (await vis(s, '#inpEditSave').count()) { say('    window text', (await s.page.evaluate(() => document.querySelector('.inpedwin')?.innerText.replace(/\s+/g, ' ').slice(0, 300)))); await hit(s, '#inpEditCancel', 500) }
}
// ---- Hunter (an admin) files inputs for Ace and for Ranger
await signIn(s, 'ad2'); await openInputs()
await s.page.evaluate(() => { const r = document.querySelector('#inRangeBtn'); })
say('range', await vis(s, '#inRangeBtn').allTextContents())
await fileInput({ person: 'Ace', type: 'LL', rmk: 'ACE-LEAVE', d1: '14', d2: '15' })
await fileInput({ person: 'Ace', type: 'HL', rmk: 'ACE-MEDICAL', d1: '16' })
await fileInput({ person: 'Ranger', type: 'Duty', rmk: 'RANGER-DUTY-ADMIN', d1: '17' })
await shot(s, `${P}-F12-hunter-list`)
await signOut(s)
// ---- Ranger looks at everyone's inputs
await signIn(s, 'us'); await openInputs()
await s.page.selectOption('#inFPerson', { label: 'Everyone' }); await sleep(500)
await hit(s, '#inRangeBtn', 700); await shot(s, `${P}-F12-range`)
say('RANGE POP', await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /all dates|this month|next|week|year|dates/i.test(b.textContent) && b.textContent.length < 40).map(b => b.id + '|' + b.textContent.trim()).join(' ; ')))
const allDates = vis(s, 'button').filter({ hasText: /^All dates$/ }).first()
if (await allDates.count()) await hit(s, allDates, 800)
await shot(s, `${P}-F12-ranger-list`)
say('RANGER LIST', (await s.page.evaluate(() => document.querySelector('#page-inputs')?.innerText.replace(/\s+/g, ' ').slice(-700))))
say('ROWS', await s.page.evaluate(() => [...document.querySelectorAll('#page-inputs tr, #page-inputs [data-iid], #page-inputs .inrow')].filter(e => e.getBoundingClientRect().width > 1).slice(0, 8).map(e => e.tagName + '.' + e.className.slice(0, 25) + '|' + [...e.attributes].map(a => a.name + '=' + a.value.slice(0, 16)).join(',').slice(0, 90) + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 70)).join('\n')))
for (const [who, rmk] of [['Ace leave', 'ACE-LEAVE'], ['Ace medical', 'ACE-MEDICAL'], ['own duty by admin', 'RANGER-DUTY-ADMIN']]) {
  const r = vis(s, '#page-inputs tr, #page-inputs .inrow').filter({ hasText: rmk }).first()
  if (!(await r.count())) { say('no row for', rmk); continue }
  await hit(s, r, 900)
  say('WINDOW', who, await s.page.evaluate(() => { const w = document.querySelector('.inpedwin, .floatwin'); return w ? w.innerText.replace(/\s+/g, ' ').slice(0, 400) : '(no window)' }))
  say('  controls', await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin input, .inpedwin select, .floatwin button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.tagName[0] + '#' + (e.id || e.dataset.testid || '') + '|' + (e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 18) + (e.disabled ? '(off)' : '')).join(' ; ')))
  await shot(s, `${P}-F12-win-${rmk.slice(0, 8)}`)
  await s.page.keyboard.press('Escape'); await sleep(500)
  if (await vis(s, '.floatwin').count()) { const x = vis(s, '.floatwin [id^="win-"][id$="-x"]').first(); if (await x.count()) await hit(s, x, 500) }
}
// ---- try to change Ace's leave: the remark box and the Close/Save buttons
const aceRow = vis(s, '#page-inputs tr').filter({ hasText: 'ACE-LEAVE' }).first()
await hit(s, aceRow, 900)
const ro = await s.page.evaluate(() => { const r = document.querySelector('#inpEditRmk'); const t = document.querySelector('#inpEditType'); return { rmkRO: r ? (r.readOnly || r.disabled) : null, typeDis: t ? t.disabled : null, save: !!document.querySelector('#inpEditSave') } })
say('ACE LEAVE WINDOW readonly flags', J(ro))
await s.page.fill('#inpEditRmk', 'HACKED-BY-RANGER', { timeout: 2500 }).catch(e => say('  typing into Ace remark refused:', e.message.split('\n')[0]))
await shot(s, `${P}-F12-ace-typing`)
await hit(s, '#inpEditCancel', 600)
// ---- Ranger changes the duty an admin filed for him (single person: his own)
const dutyRow = vis(s, '#page-inputs tr').filter({ hasText: 'RANGER-DUTY-ADMIN' }).first()
await hit(s, dutyRow, 900)
await s.page.fill('#inpEditRmk', 'RANGER-DUTY-EDITED'); await shot(s, `${P}-A34-own-edit`)
const saveBtn = vis(s, '#inpEditSave').first(); say('own window save button', await saveBtn.count() ? await saveBtn.textContent() : '(none)')
if (await saveBtn.count()) await hit(s, saveBtn, 900)
say('after save note', await noteNow(s))
// ---- Ranger files his own leave on Inputs (July 20)
await fileInput({ person: null, type: 'LL', rmk: 'RANGER-OWN-LEAVE', d1: '20' })
say('person choices for Ranger by kind, switch OFF:')
const kinds = {}
for (const k of ['LL', 'HL', 'Duty', 'Meeting']) {
  await hit(s, '#inNew', 800); await s.page.selectOption('#inpEditType', { label: k }); await sleep(400)
  kinds[k] = await s.page.evaluate(() => ({ personSelect: !!document.querySelector('#inpEditPerson'), several: !!document.querySelector('[data-testid="pp-several"]') && document.querySelector('[data-testid="pp-several"]').getBoundingClientRect().width > 1 }))
  await hit(s, '#inpEditCancel', 500)
}
say('KINDS OFF', J(kinds))
await signOut(s)
// ---- Hunter turns the members' switch on
await signIn(s, 'ad2'); await go(s, 'inputs'); await sleep(800)
await hit(s, '#inGear', 800); await shot(s, `${P}-A35-gear`)
const box = s.page.locator('[data-testid="iset-memberfile"]'); say('switch before', await box.isChecked())
if (!(await box.isChecked())) await box.check()
await hit(s, '[data-testid="iset-save"]', 800); say('switch saved note', await noteNow(s))
await signOut(s)
await signIn(s, 'us'); await openInputs()
const kinds2 = {}
for (const k of ['LL', 'HL', 'Duty', 'Meeting']) {
  await hit(s, '#inNew', 800); await s.page.selectOption('#inpEditType', { label: k }); await sleep(400)
  kinds2[k] = await s.page.evaluate(() => ({ personSelect: !!document.querySelector('#inpEditPerson'), several: !!document.querySelector('[data-testid="pp-several"]') && document.querySelector('[data-testid="pp-several"]').getBoundingClientRect().width > 1, opts: [...document.querySelectorAll('#inpEditPerson option')].length }))
  if (k === 'Duty') await shot(s, `${P}-A35-duty-switch-on`)
  await hit(s, '#inpEditCancel', 500)
}
say('KINDS ON', J(kinds2))
await s.page.reload(); await sleep(1200); await signIn(s, 'us'); await openInputs()
await s.page.selectOption('#inFPerson', { label: 'Everyone' }); await hit(s, '#inRangeBtn', 600); await hit(s, '#inRangeAll', 800)
say('AFTER RELOAD LIST', (await s.page.evaluate(() => [...document.querySelectorAll('#page-inputs tr')].filter(r => /RANGER|ACE|HACK/.test(r.innerText)).map(r => r.innerText.replace(/\s+/g, ' ')).join(' || '))))
await shot(s, `${P}-F12-after-reload`)
await signOut(s)
await signIn(s, 'ad2'); await openInputs(); await s.page.selectOption('#inFPerson', { label: 'Everyone' }); await hit(s, '#inRangeBtn', 600); await hit(s, '#inRangeAll', 800)
say('HUNTER SEES', (await s.page.evaluate(() => [...document.querySelectorAll('#page-inputs tr')].filter(r => /RANGER|ACE|HACK/.test(r.innerText)).map(r => r.innerText.replace(/\s+/g, ' ')).join(' || '))))
await shot(s, `${P}-A34-hunter-sees`)
// ---- the switch really OFF (it was ticked by default above): Hunter unticks, Ranger looks, Hunter ticks again
await go(s, 'inputs'); await sleep(600)
await hit(s, '#inGear', 800)
const box2 = s.page.locator('[data-testid="iset-memberfile"]'); if (await box2.isChecked()) await box2.uncheck()
await hit(s, '[data-testid="iset-save"]', 800); say('switch now', 'unticked')
await signOut(s)
await signIn(s, 'us'); await openInputs()
const kinds3 = {}
for (const k of ['LL', 'HL', 'Duty', 'Meeting']) {
  await hit(s, '#inNew', 800); await s.page.selectOption('#inpEditType', { label: k }); await sleep(400)
  kinds3[k] = await s.page.evaluate(() => ({ personSelect: !!document.querySelector('#inpEditPerson'), several: !!document.querySelector('[data-testid="pp-several"]') && document.querySelector('[data-testid="pp-several"]').getBoundingClientRect().width > 1 }))
  if (k === 'Duty') await shot(s, `${P}-A35-duty-switch-off`)
  await hit(s, '#inpEditCancel', 500)
}
say('KINDS SWITCH OFF', J(kinds3))
await signOut(s)
await signIn(s, 'ad2'); await go(s, 'inputs'); await sleep(600); await hit(s, '#inGear', 800)
const box3 = s.page.locator('[data-testid="iset-memberfile"]'); if (!(await box3.isChecked())) await box3.check()
await hit(s, '[data-testid="iset-save"]', 800); say('switch restored ticked')
await signOut(s)
await done(s); await closeAll()
say('HUNTER LIST', (await s.page.evaluate(() => document.querySelector('#page-inputs')?.innerText.replace(/\s+/g, ' ').slice(-900))))
