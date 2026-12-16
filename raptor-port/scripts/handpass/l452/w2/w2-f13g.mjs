// w2-f13g v1 (Other) - F13: Ranger files an Appointment; Hunter moves it "→ Unavail" on Edit Schedule; Ranger reopens it
import { waitNote } from './w2-lib.mjs'
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, press, noteNow } from './w2-lib.mjs'
say('w2-f13g v1 (Other)')
const s = await mk({ phone: false })
const winRead = () => s.page.evaluate(() => {
  const w = document.querySelector('.inpedwin'); if (!w) return '(no window)'
  return w.innerText.replace(/\s+/g, ' ').slice(150, 900) + ' || CTL: ' + [...w.querySelectorAll('button, input, select, textarea')].filter(e => e.getBoundingClientRect().width > 1 && !/inpEdCal/.test(e.id)).map(e => (e.id || e.dataset.testid || '') + '|' + (e.textContent || e.value || '').trim().slice(0, 16) + (e.disabled || e.readOnly ? '|OFF' : '')).join(' ; ')
})
async function ownRow(rmk) { await go(s, 'inputs'); await sleep(800); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 600); await hit(s, '#inRangeBtn', 600); await hit(s, '#inRangeAll', 800); const r = vis(s, '#page-inputs .inrow, #page-inputs tr, #page-inputs [data-iid]').filter({ hasText: rmk }).first(); return r }
await signIn(s, 'us'); await go(s, 'inputs'); await sleep(800); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 600)
await hit(s, '#inNew', 900)
await s.page.selectOption('#inpEditType', { label: 'Other' }); await s.page.fill('#inpEditRmk', 'RG-APPT')
await s.page.mouse.move(300, 600); await sleep(300)
await vis(s, '#inpEdCal button').filter({ hasText: /^14$/ }).first().click({ force: true }); await sleep(400)
await hit(s, '#inpEditSave', 900); if (await vis(s, '[data-testid=docconf-nodoc]').count()) await hit(s, '[data-testid=docconf-nodoc]', 900)
// BEFORE the move: Ranger's own window
await hit(s, '#inRangeBtn', 600); await hit(s, '#inRangeAll', 800)
let r = vis(s, '#page-inputs tr, #page-inputs .inrow, #page-inputs [data-iid]').filter({ hasText: /Ranger[\s\S]{0,24}14 Jul/ }).first()
say('RANGER ROWS', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-inputs tr')].filter(r => /Ranger/.test(r.innerText)).map(r => r.innerText.replace(/\s+/g, ' ')).slice(0, 8))))
await hit(s, r, 900); say('BEFORE window', await winRead()); await shot(s, 'f13g-1-before-window')
await hit(s, '#inpEditCancel', 600)
await signOut(s)
// Hunter moves it
await signIn(s, 'ad2'); await go(s, 'editsched'); await sleep(1500)
const togs = s.page.locator('[data-pitog]'); const nT = await togs.count(); say('pitog count', nT)
await s.page.locator("[data-pitog=\"1\"]").first().click(); await sleep(600)
const mark = () => s.page.evaluate(() => { document.querySelectorAll("[data-w2]").forEach(e => e.removeAttribute("data-w2")); const b = [...document.querySelectorAll("button.accb[data-accd=\"1\"]")].find(x => /Ranger/.test((x.closest(".pl-row")||x.parentElement.parentElement).innerText)); if (b) b.closest(".pl-row").setAttribute("data-w2","1"); return !!b }); say("marked Ranger row", await mark()); const prow = () => s.page.locator("[data-w2=\"1\"]").first()
say('row buttons', J(await prow().locator('button').evaluateAll(b => b.map(x => x.dataset.acc + '|' + x.textContent.trim()))).slice(0, 300))
await prow().scrollIntoViewIfNeeded(); await shot(s, 'f13g-3-panel-open')
const rej = prow().locator('button.accb[data-acc="x"]')
if (await rej.count()) { await rej.click(); await sleep(900); say('Reject note', await noteNow(s)); await shot(s, 'f13g-3b-after-reject') }
say('row buttons after', J(await prow().locator('button').evaluateAll(b => b.map(x => x.dataset.acc + '|' + x.textContent.trim()))).slice(0, 300))
await mark(); const u = prow().locator('button.accb[data-acc="u"]')
await u.scrollIntoViewIfNeeded(); await shot(s, 'f13g-3c-unavail-offered')
await u.click(); await sleep(900); say('after → Unavail note', await noteNow(s)); await shot(s, 'f13g-4-after-unavail')
say('Unavailable section has RG-APPT', await s.page.evaluate(() => { const e = [...document.querySelectorAll('.dsec, .sb-panel')].find(d => /UNAVAILABLE/i.test(d.innerText.slice(0, 40)) && /RG-APPT/.test(d.innerText)); return !!e }))
await signOut(s)
// Ranger after
await signIn(s, 'us'); await go(s, 'inputs'); await sleep(800); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 600)
await hit(s, '#inRangeBtn', 600); await hit(s, '#inRangeAll', 800)
r = vis(s, '#page-inputs tr, #page-inputs .inrow, #page-inputs [data-iid]').filter({ hasText: /Ranger[\s\S]{0,24}14 Jul/ }).first()
say('row text', await r.innerText().catch(() => '(none)'))
await shot(s, 'f13g-5-ranger-list')
await hit(s, r, 900); say('AFTER window', await winRead()); await shot(s, 'f13g-6-after-window')
// try kind change
const sel = s.page.locator('#inpEditType'); say('type select disabled?', await sel.isDisabled().catch(() => 'none'), 'value', await sel.inputValue().catch(() => ''))
await sel.selectOption({ label: 'LL' }, { timeout: 2000 }).catch(e => say('  select refused:', e.message.split('\n')[0]))
await sleep(500); say('after trying kind', await winRead()); await shot(s, 'f13g-7-try-kind')
const goes = await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin *')].filter(e => /goes to|where it/i.test(e.textContent) && e.children.length < 4 && e.getBoundingClientRect().width > 1).map(e => e.tagName + '|' + e.textContent.replace(/\s+/g, ' ').slice(0, 120)).slice(0, 4)); say('GOES TO lines', J(goes))
// change a remark and the time, save
await s.page.fill('#inpEditRmk', 'RG-APPT-EDITED', { timeout: 2000 }).catch(e => say('  remark refused', e.message.split('\n')[0]))
const sv = vis(s, '#inpEditSave').first(); say('save btn', await sv.count() ? await sv.textContent() : '(none)')
if (await sv.count()) { await hit(s, sv, 700); if (await vis(s, '[data-testid=docconf-nodoc]').count()) await hit(s, '[data-testid=docconf-nodoc]', 300); say('save note', await waitNote(s, 3000)); await shot(s, 'f13g-8a-refusal'); say('window open after', !!(await vis(s, '#inpEditSave').count())) } else { say('no Save: closing'); await hit(s, '#inpEditCancel', 500) }
await shot(s, 'f13g-8-after-save')
await s.page.reload(); await sleep(1200); await signIn(s, 'us')
r = await ownRow(/Ranger[\s\S]{0,24}14 Jul/)
say('after reload row', await r.innerText().catch(() => '(none)'))
await shot(s, 'f13g-9-after-reload')
await signOut(s)
await signIn(s, 'ad2'); await go(s, 'editsched'); await sleep(1500)
say('Hunter sees on Edit Schedule: Unavailable has RG-APPT-EDITED', await s.page.evaluate(() => /RG-APPT-EDITED/.test(document.body.innerText)), 'original', await s.page.evaluate(() => /RG-APPT(?!-)/.test(document.body.innerText)))
await shot(s, 'f13g-10-hunter-after')
await done(s); await closeAll()
