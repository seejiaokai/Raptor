import * as K from '../kr-p-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, tapAt, vis, bringAndTap } = K
const J = x => JSON.stringify(x)
const s = await K.open('wb3', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
await K.pick(s, 149); await sleep(900)
say('picked', J((await observe(page)).unit))
await K.go(s, 'inputs'); await sleep(800)
say('inputs page btns', J(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)).slice(0, 30))))
await K.shot(s, 'w34p-0-inputs')
await tapAt(s, await tagBtn(page, '^List$', 'list'), null, 800)
await tapAt(s, '#inNew', null, 900)
await page.selectOption('#inpEditPerson', { index: 1 })
await tapAt(s, await tagBtn(page, '^14$', 'd14'), null, 400)
await tapAt(s, '#inpEditRmk', null, 300); await page.keyboard.type('wb 149 phone', { delay: 20 })
await tapAt(s, await tagBtn(page, '^Add$', 'add'), null, 1500)
if (await vis(s, 'button:has-text("No document")').count()) await tapAt(s, await tagBtn(page, '^No document$', 'nodoc'), null, 1800)
const o0 = await observe(page)
say('set-up', J({ unit: o0.unit, band: o0.band, retry: o0.retry }))
await K.shot(s, 'w34p-1-setup')
const win = () => page.evaluate(() => { const e = document.getElementById('inpEditRmk'); return e && e.getBoundingClientRect().width > 1 ? 'OPEN v=' + e.value : 'closed' })
const reopen = async () => { if ((await win()) === 'closed') { await tapAt(s, '#inNew', null, 900); await tapAt(s, await tagBtn(page, '^14$', 'd14'), null, 300); await tapAt(s, '#inpEditRmk', null, 300); await page.keyboard.type('wb W34 words', { delay: 20 }) } }
const nt = () => page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); const cs = getComputedStyle(t); return { text: t.textContent.replace(/\s+/g, ' ').trim(), vis: r.width > 1 && cs.opacity !== '0', box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], lines: Math.round(t.querySelector('.bk-words')?.getBoundingClientRect().height / 14) || null } })
async function report(name) { const o = await observe(page); say('DOOR', name, J({ unit: o.unit, page: o.page, win: await win(), toast: await nt(), band: o.band.length, retryTop: o.retry.map(r => r.top), drawer: o.drawerOpen, focus: o.focus, badge: o.badge })) }
// no reopen on the phone: the Input window covers the top bar
say('window', await win())
const closeDrawer = async () => { for (let i = 0; i < 3 && await vis(s, '#drawerNav').count(); i++) { await page.touchscreen.tap(395, 700); await sleep(600) } }
// door 1: the burger pick of 142
await tapAt(s, '#burger', 'w34p-1b-burger-first', 1000)
say('after first burger tap', J({ drawer: (await observe(page)).drawerOpen, win: await win(), focus: (await observe(page)).focus }))
if (!(await vis(s, '#drawerNav').count())) await tapAt(s, '#burger', 'w34p-1c-burger-second', 1000)
say('drawer open now', J((await observe(page)).drawerOpen))
if (!(await vis(s, '#drawerSqnList').count())) await tapAt(s, '#drawerSqnBtn', null, 500)
await page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '142'); r.setAttribute('data-wb', 'r142') })
await tapAt(s, '[data-wb="r142"]', 'w34p-2-pick142', 1500)
await report('1-burger-pick142')
await closeDrawer()
// door 2: the burger's view switch
// no reopen on the phone: the Input window covers the top bar
await K.openBurger(s)
await tapAt(s, '#drawerRole', 'w34p-3-switch-member', 1500)
await report('2-burger-switch-member')
await closeDrawer()
// door 3: bell line of the other squadron's own input
// no reopen on the phone: the Input window covers the top bar
await tapAt(s, '#notifyBell', null, 900)
await page.evaluate(() => { const l = [...document.querySelectorAll('.bl-line')].find(e => /You were added/.test(e.textContent)); if (l) l.setAttribute('data-wb', 'ownline') })
await tapAt(s, '[data-wb="ownline"]', 'w34p-4-bell-line', 1500)
await report('3-bell-line-142')
if (await vis(s, '.bell-list').count()) await tapAt(s, '#notifyBell', null, 600)
// door 4: undo / redo
say('undo/redo', J(await page.evaluate(() => ['undoBtn', 'redoBtn'].map(i => i + ':' + document.getElementById(i)?.disabled))))
// no reopen on the phone: the Input window covers the top bar
await tapAt(s, '#redoBtn', 'w34p-5-redo', 1200); await report('4a-redo')
await tapAt(s, '#undoBtn', 'w34p-6-undo', 1500); await report('4b-undo')
// door 5: Edit on 142 -> in Admin -> Users
await K.users(s); await sleep(600)
await bringAndTap(s, await tagBtn(page, '^▸ 142 · 60 people', 'g142'), null, 700)
await bringAndTap(s, await page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row')].filter(b => b.getBoundingClientRect().width > 1 && /^Ace/.test(b.textContent.trim())).pop(); r.setAttribute('data-wb', 'ace'); return '[data-wb="ace"]' }), null, 800)
await tapAt(s, await tagBtn(page, '^Edit on 142', 'e142'), 'w34p-7-edit-on-142', 1500)
await report('5-edit-on-142')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
