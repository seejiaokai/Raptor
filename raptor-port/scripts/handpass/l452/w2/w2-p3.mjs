// w2-p3 v1 - F12/A34 phone half: Hunter files for Ace and Ranger; Ranger (member) on a phone filters via the Filters button, reads, tries to change (PHONE=0 for desktop)
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, press, noteNow } from './w2-lib.mjs'
const PHONE = process.env.PHONE !== '0'; const P = PHONE ? 'p' : 'd'
say('w2-p3 v1 ' + P)
const s = await mk({ phone: PHONE })
async function openInputs() { await go(s, 'inputs'); await sleep(900); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 700) }
async function fileInput({ person, type, rmk, d1, d2 }) {
  await hit(s, '#inNew', 900)
  if (person) await s.page.selectOption('#inpEditPerson', { label: person })
  await s.page.selectOption('#inpEditType', { label: type })
  await s.page.fill('#inpEditRmk', rmk)
  await s.page.mouse.move(300, 600); await sleep(300)
  for (const d of [d1, d2].filter((x, i, a) => x && a.indexOf(x) === i)) { const l = vis(s, '#inpEdCal button').filter({ hasText: new RegExp('^' + d + '$') }).first(); if (PHONE) await l.tap({ force: true }); else await l.click({ force: true }); await sleep(400) }
  await shot(s, `${P}3-file-${rmk.slice(0, 12)}`)
  await hit(s, '#inpEditSave', 900); if (await vis(s, '[data-testid=docconf-nodoc]').count()) await hit(s, '[data-testid=docconf-nodoc]', 900)
  say('  filed', type, rmk, 'for', person || '(self)', 'note', await noteNow(s), 'window still open', !!(await vis(s, '#inpEditSave').count()))
  if (await vis(s, '#inpEditSave').count()) { say('   window text', await s.page.evaluate(() => document.querySelector('.inpedwin')?.innerText.replace(/\s+/g, ' ').slice(0, 300))); await hit(s, '#inpEditCancel', 500) }
}
const filt = async name => { if (PHONE) await press(s, '#inFiltersBtn', name, 700); else await sleep(200) }
await signIn(s, 'ad2'); await openInputs()
await fileInput({ person: 'Ace', type: 'LL', rmk: 'ACE-LEAVE', d1: '14', d2: '15' })
await fileInput({ person: 'Ace', type: 'HL', rmk: 'ACE-MEDICAL', d1: '16' })
await fileInput({ person: 'Ranger', type: 'Duty', rmk: 'RANGER-DUTY-ADMIN', d1: '17' })
await signOut(s)
await signIn(s, 'us'); await openInputs()
say('default filter chips', await s.page.evaluate(() => document.querySelector('#inFilterSummary')?.innerText.replace(/\s+/g, ' ')))
await shot(s, `${P}3-ranger-default`)
await filt(`${P}3-filters-open`)
await s.page.selectOption('#inFPerson', { label: 'Everyone' }); await hit(s, '#inRangeBtn', 600); await hit(s, '#inRangeAll', 800)
await shot(s, `${P}3-everyone`)
say('LIST (everyone, 16-30 Dec)', await s.page.evaluate(() => document.querySelector('#page-inputs').innerText.replace(/\s+/g, ' ').slice(0, 700)))
const rowsSel = '#page-inputs tr, #page-inputs .inrow, #page-inputs [data-iid]'
for (const rmk of ['ACE-LEAVE', 'ACE-MEDICAL', 'RANGER-DUTY-ADMIN']) {
  const r = vis(s, rowsSel).filter({ hasText: rmk }).first()
  if (!(await r.count())) { say('NO ROW', rmk); await shot(s, `${P}3-norow-${rmk.slice(0, 6)}`); continue }
  await press(s, r, `${P}3-open-${rmk.slice(0, 9)}`, 900)
  say('WINDOW', rmk, await s.page.evaluate(() => { const w = document.querySelector('.inpedwin, .floatwin'); return w ? w.innerText.replace(/\s+/g, ' ').slice(0, 350) : '(no window)' }))
  say('  controls', await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin input, .inpedwin select, .inpedwin textarea')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.tagName[0] + '#' + (e.id || e.dataset.testid || '') + '|' + (e.textContent || e.value || '').trim().slice(0, 20) + (e.disabled || e.readOnly ? '|RO' : '')).join(' ; ')))
  if (rmk !== 'RANGER-DUTY-ADMIN') {
    await s.page.fill('#inpEditRmk', 'HACKED-BY-RANGER', { timeout: 2500 }).catch(e => say('  typing refused:', e.message.split('\n')[0]))
    await shot(s, `${P}3-typed-${rmk.slice(0, 9)}`)
    const cancel = vis(s, '#inpEditCancel, #inpEditClose').first()
    if (await cancel.count()) await hit(s, cancel, 600); else await s.page.keyboard.press('Escape')
    await sleep(400)
  } else {
    await s.page.fill('#inpEditRmk', 'RANGER-DUTY-EDITED'); const sv = vis(s, '#inpEditSave').first(); say('  own save button', await sv.count() ? await sv.textContent() : '(none)')
    if (await sv.count()) await hit(s, sv, 900); say('  note', await noteNow(s)); await shot(s, `${P}3-own-saved`)
  }
}
await s.page.reload(); await sleep(1200); await signIn(s, 'us'); await openInputs()
await filt(`${P}3-reload-filters`)
await s.page.selectOption('#inFPerson', { label: 'Everyone' }); await hit(s, '#inRangeBtn', 600); await hit(s, '#inRangeAll', 800)
say('AFTER RELOAD', await s.page.evaluate(() => document.querySelector('#page-inputs').innerText.replace(/\s+/g, ' ').slice(0, 700)))
await shot(s, `${P}3-after-reload`)
await signOut(s)
await signIn(s, 'ad2'); await openInputs(); await filt(`${P}3-hunter-filters`); await s.page.selectOption('#inFPerson', { label: 'Everyone' }); await hit(s, '#inRangeBtn', 600); await hit(s, '#inRangeAll', 800)
say('HUNTER SEES', await s.page.evaluate(() => document.querySelector('#page-inputs').innerText.replace(/\s+/g, ' ').slice(0, 700)))
await shot(s, `${P}3-hunter-sees`)
await done(s); await closeAll()
