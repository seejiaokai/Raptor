/* walker B — probe 2 (no assertions): Admin → Users (who has an account), the member's input window with Meeting
   chosen (does a Person list appear?), and the stranger's sign-in screen */
import { open, signIn, as, go, pic, freshOut, closeAll, signOut } from './r3w-b-lib.mjs'
console.log('r3w-b-probe2 v1')
freshOut()
const { browser, page, errors } = await open()
console.log(JSON.stringify(await signIn(page, 'ad')))
await go(page, 'admin')
if (!await page.locator('#admUsers').isVisible().catch(() => false)) { await page.locator('.adm-cat', { hasText: 'Users' }).first().click().catch(e => console.log('no Users cat', e.message)); await page.waitForTimeout(400) }
await pic(page, 'admin-users')
const accts = await page.evaluate(() => [...document.querySelectorAll('[data-acct]')].map(e => e.dataset.acct + ': ' + (e.innerText || '').replace(/\s+/g, ' ').slice(0, 90)))
console.log('accounts', accts.length); for (const a of accts) console.log('  ', a)
console.log('admUsers controls', await page.evaluate(() => [...document.querySelectorAll('#admUsers button, #admUsers input, #admUsers select')].filter(e => e.offsetWidth > 0).slice(0, 30).map(e => `${e.tagName}#${e.id}[${e.dataset.testid || ''}]"${(e.textContent || e.placeholder || '').trim().slice(0, 30)}"`).join(' | ')))
// member window with Meeting
await as(page, 'us')
await go(page, 'inputs')
await page.locator('#inpCal [data-icday="2026-11-30"]').click({ position: { x: 8, y: 8 } }); await page.waitForTimeout(400)
await page.locator('#icPopAdd').click(); await page.waitForTimeout(500)
await page.selectOption('#inpEditType', 'Meeting'); await page.waitForTimeout(400)
const pp = await page.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]'); return [...w.querySelectorAll('select, input, button, [data-testid]')].filter(e => e.offsetWidth > 0).map(e => `${e.tagName}#${e.id}[${e.dataset.testid || ''}]${e.tagName === 'SELECT' ? '{' + [...e.options].slice(0, 12).map(o => o.value + ':' + o.text).join('|') + '}' : ''}"${(e.textContent || '').trim().slice(0, 24)}"`).filter(s => !/inpEdCal-day/.test(s)).join('\n') })
console.log(pp)
await pic(page, 'member-meeting')
await closeAll(page)
await signOut(page)
await page.fill('#luser', 'stranger.walkb'); await page.fill('#lpass', 'x'); await page.click('#loginForm button[type=submit]'); await page.waitForTimeout(900)
await pic(page, 'stranger')
console.log('stranger screen', await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 400)))
console.log('errors', errors.length, errors.slice(0, 5))
await browser.close()
