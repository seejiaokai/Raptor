/* walker B — probe 7 (W17's Reject): where Edit Schedule offers a Reject for a Meeting Ranger filed on Tue 14 Jul */
import { open, signIn, as, go, pic, freshOut, closeAll } from './r3w-b-lib.mjs'
import * as F from './r3w-b-fix.mjs'
console.log('r3w-b-probe7 v1')
freshOut()
const { browser, page, errors } = await open()
await signIn(page, 'us')
await F.toInputsCal(page); await F.allPeople(page); await F.toMonth(page, '2026-07-14')
await page.locator('#inpCal [data-icday="2026-07-14"]').click({ position: { x: 8, y: 8 } }); await page.waitForTimeout(400)
await page.locator('#icPopAdd').click(); await page.waitForTimeout(400)
await page.selectOption('#inpEditType', 'Meeting'); await page.selectOption('#inpEditPerson', 'rocky')
await page.fill('#inpEditStart', '09:00'); await page.fill('#inpEditEnd', '12:00')
await page.locator('#inpEditSave').click(); await page.waitForTimeout(700); await closeAll(page)
await as(page, 'ad'); await go(page, 'editsched')
const dump = () => page.evaluate(() => [...document.querySelectorAll('button, [role="button"], [role="menuitem"]')].filter(e => e.offsetWidth > 0 && /reject|accept|unavail|ground|new/i.test((e.textContent || '') + ' ' + (e.title || ''))).map(e => `${e.tagName}.${e.className}[${[...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(' ')}] "${(e.textContent || '').trim().slice(0, 30)}" t="${(e.title || '').slice(0, 60)}"`).slice(0, 30).join('\n'))
console.log('A\n' + await dump())
const chip = page.locator('#eWeek .day[data-day="1"]').getByText(/1 new/).first()
if (await chip.count()) { await chip.click(); await page.waitForTimeout(600); await pic(page, 'new-menu'); console.log('B\n' + await dump()); console.log('menu text', await page.evaluate(() => [...document.querySelectorAll('[role="menu"], [role="dialog"], .menu, .popover')].filter(e => e.offsetWidth > 0).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 400)).join(' || '))) }
console.log('rows with this input', await page.evaluate(() => { const i = (window.INPUTS || []).find(r => r.type === 'Meeting' && r.date === 'Jul 14'); return i ? [...document.querySelectorAll(`[data-acck="${i.iid}"], [data-inprow*="${i.iid}"], [data-src="${i.iid}"]`)].map(e => e.outerHTML.slice(0, 200)).join('\n') : 'no input' }))
console.log('errors', errors.length)
await browser.close()
