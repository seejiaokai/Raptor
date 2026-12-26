import * as K from '../kr-p-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, tapAt, vis } = K
const J = x => JSON.stringify(x)
const s = await K.open('base', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
say('start', J(await observe(page)))
await K.adminCat(s, 'Squadron config', 'w2p-0-cfg'); await sleep(600)
await tapAt(s, '#admDutyTpl', 'w2p-1-dtpl', 900)
say('boxes', J(await page.evaluate(() => [...document.querySelectorAll('#tplModal input.tm')].filter(b => b.getBoundingClientRect().width > 1).length)))
await tapAt(s, '#tplModal input.tm', null, 300)
await page.keyboard.press('Meta+A'); await page.keyboard.type('0730', { delay: 40 })
say('typed', await page.evaluate(() => document.querySelector('#tplModal input.tm').value), J((await observe(page)).focus))
await K.shot(s, 'w2p-2-typed')
// tap the burger
await tapAt(s, '#burger', 'w2p-3-burger', 1200)
say('after burger', J(await observe(page)))
if (!(await vis(s, '#drawerNav').count())) { await tapAt(s, '#burger', 'w2p-3b-burger2', 1200); say('after burger 2', J(await observe(page))) }
if (await vis(s, '#drawerSqnBtn').count() &&!(await vis(s, '#drawerSqnList').count())) { await tapAt(s, '#drawerSqnBtn', 'w2p-4-sqnbtn', 800); say('after sqn btn', J(await observe(page))) }
const ok = await page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '149'); if (!r) return false; r.setAttribute('data-wb', 'r149'); return true })
say('row149', ok)
if (ok) { await tapAt(s, '[data-wb="r149"]', 'w2p-5-pick149', 1500); const o = await observe(page); say('after pick', J(o)); say('note box', J(await page.evaluate(() => { const e = [...document.querySelectorAll('*')].filter(e => e.children.length < 4 && /Blocked:/.test(e.textContent) && e.textContent.length < 120 && e.getBoundingClientRect().width > 1); return e.map(x => [x.tagName, x.id, x.className, JSON.stringify(x.getBoundingClientRect())]) }))) }
say('stored', await page.evaluate(() => Object.keys(localStorage).join(',').slice(0, 300)))
await tapAt(s, await tagBtn(page, '^Retry$', 'retry'), 'w2p-6-retry', 1500)
say('after Retry', J(await observe(page)))
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
