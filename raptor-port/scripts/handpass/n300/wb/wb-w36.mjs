import * as K from '../kr-p-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, tapAt, vis } = K
const J = x => JSON.stringify(x)
const s = await K.open('base', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
const nt = () => page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); const cs = getComputedStyle(t); return { text: t.textContent.replace(/\s+/g, ' ').trim(), vis: r.width > 1 && cs.opacity !== '0', box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], lines: Math.round((t.querySelector('.bk-words')?.getBoundingClientRect().height || 0) / 14) } })
const closeDrawer = async () => { for (let i = 0; i < 3 && await vis(s, '#drawerNav').count(); i++) { await page.touchscreen.tap(395, 700); await sleep(600) } }
await K.openBurger(s)
await tapAt(s, '#drawerRole', 'w36-1-to-member', 1500)
await closeDrawer()
const o1 = await observe(page); say('member view?', J({ badge: o1.badge, unit: o1.unit, band: o1.band.length, page: o1.page }))
await K.shot(s, 'w36-1b-member')
say('nav', J(await page.evaluate(() => [...document.querySelectorAll('#drawerNav a')].map(a => a.dataset.page))))
await K.go(s, 'inputs'); await sleep(800)
await tapAt(s, await tagBtn(page, '^List$', 'list'), null, 800)
await tapAt(s, '#inNew', null, 900)
say('person box in member view', J(await page.evaluate(() => { const e = document.getElementById('inpEditPerson'); return e ? e.tagName + ':' + (e.value || e.textContent).slice(0, 30) : 'none' })))
await tapAt(s, await tagBtn(page, '^14$', 'd14'), null, 400)
await tapAt(s, '#inpEditRmk', null, 300); await page.keyboard.type('wb W36', { delay: 20 })
await tapAt(s, await tagBtn(page, '^Add$', 'add'), 'w36-2-add', 1500)
if (await vis(s, 'button:has-text("No document")').count()) await tapAt(s, await tagBtn(page, '^No document$', 'nodoc'), null, 1800)
const o2 = await observe(page); say('after filing own input', J({ band: o2.band, badge: o2.badge, page: o2.page }))
await K.shot(s, 'w36-3-notsaved')
await K.openBurger(s)
say('drawer role text', J(await page.evaluate(() => document.getElementById('drawerRole')?.textContent.trim())))
await tapAt(s, '#drawerRole', 'w36-4-back-to-admin', 1500)
const o3 = await observe(page); say('badge/back refused', J({ badge: o3.badge, unit: o3.unit, drawer: o3.drawerOpen, t: await nt(), band: o3.band.length, retryTop: o3.retry.map(r => r.top), focus: o3.focus }))
await closeDrawer()
// the top-bar badge: on the phone is there one?
say('roleBadge visible', await vis(s, '#roleBadge').count())
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
