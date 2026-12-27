// g-f v1 - walker G, G13's last part (A11): Mako (150's only admin) has his Overseas posting moved to today - held; then a
// second admin of 150 is made through Admin -> Users' own "+ Add a person" (a disposable man, callsign "Walkadm", sign-in
// "wkadm@mail", role admin), on 150's page. Does the held posting then run, once? World `cards`, Saber.
import * as G from './g-lib.mjs'
const { say, sleep, TT, J } = G
say('g-f v1')
const s = await G.open('cards'); await G.signIn(s, 'ad'); const o = {}
await G.pick(s, 150)
await G.dayOf(s, 'Mako', '2027-01-04')
await G.pickDate(s, TT('postout-date'), '2026-12-04')
o.held = await G.sheet(s, 'exist')
if (await G.boxOf(s, TT('postout-cancel'))) await G.pressAt(s, TT('postout-cancel'), 500)
await G.users(s)
await G.pressAt(s, '#accAddOpen', 800)
o.form = await s.page.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select, #accAddBlock button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.tagName) + (e.tagName === 'SELECT' ? '[' + [...e.options].map(o => o.value).join('|') + ']' : '')))
const typeIn = async (sel, v) => { await G.pressAt(s, sel, 150); await s.page.keyboard.type(v, { delay: 25 }); await sleep(250) }
await typeIn('#accAddName', 'wkadm@mail')
await typeIn('#accAddCs', 'Walkadm')
if (await G.boxOf(s, '#accAddSeat')) await s.page.locator('#accAddSeat').selectOption('FCP')
if (await G.boxOf(s, '#accAddCat')) await s.page.locator('#accAddCat').selectOption({ index: 1 })
if (await G.boxOf(s, '#accAddRole')) { const v = await s.page.evaluate(() => [...document.querySelector('#accAddRole').options].map(o => o.value)); o.roles = v; await s.page.locator('#accAddRole').selectOption(v.find(x => /admin/.test(x)) || v[0]) }
await G.shot(s, 'G13-9-add-second-admin-form', await G.boxOf(s, '#accAddBlock'))
await G.pressAt(s, '#accAdd', 1500)
o.addNote = await G.noteNow(s)
await sleep(2000)
await G.adminCat(s, 'Squadrons'); await sleep(600); await G.users(s)
o.users150 = G.compact(await G.map(s))
o.makoRow = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && /Mako/.test(r.textContent)).map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)))
await G.shot(s, 'G13-10-users150-after-second-admin')
const bell = async () => { await G.pressAt(s, '#notifyBell', 800); const l = await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /Posted out|held|waits|archived|Mako/i.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())); await G.shot(s, 'G13-11-bell', { x: 900, y: 0, w: 636, h: 600 }); await s.page.keyboard.press('Escape'); await sleep(300); return l }
o.bell = await bell()
await s.page.reload(); await sleep(2500); if (await G.boxOf(s, '#luser')) await G.signIn(s, 'ad')
await G.pick(s, 150).catch(() => {}); await G.users(s); o.afterReload = G.compact(await G.map(s))
o.bellAfterReload = await bell()
G.row('G13 / A11 second admin made', 'CHECK', { ...o, errs: s.errs }, ['G13-9-add-second-admin-form.png', 'G13-10-users150-after-second-admin.png', 'G13-11-bell.png'])
G.dump('g-f.json')
await G.done(s); await G.closeAll()
