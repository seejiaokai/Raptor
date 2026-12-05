/* r3b C17 plain-user round. SIZE=D (desktop Chromium) or P (phone WebKit). */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
const SIZE = process.env.SIZE || 'D'
console.log('alw-r3b-c17 v5', SIZE)
const DAY = 2, TARGET = SIZE === 'D' ? '2026-07-15' : '2026-07-14'   /* the phone's Inputs day cell lands one day on (script offset, seen in C13) */
const { b, p } = await L.world(SIZE)
const tap = async (loc) => { await loc.scrollIntoViewIfNeeded(); const bb = await loc.boundingBox(); if (SIZE === 'D') await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 500) }
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
L.log('publish day', DAY, await L.publishDay(p, DAY))
await A.as(p, 'us', 'us')
const before = await p.evaluate(() => (window.INPUTS || []).map(i => i.iid))
L.log('member files', await A.fileRequest(p, TARGET, 'Appointment'))
const made = await p.evaluate(b4 => (window.INPUTS || []).filter(i => !b4.includes(i.iid)).map(i => ({ iid: i.iid, type: i.type, date: i.date, by: i.by, rem: i.remarks, title: i.title })), before)
L.log('new input(s)', made)
await L.pic(p, `c17-${SIZE}-1-member-filed`)
await A.as(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const iid = made[0] && made[0].iid
const dayRoot = `#eWeek section.day[data-day="${DAY}"]`
const pers = p.locator(`${dayRoot} [data-pitog="${DAY}"]`).filter({ visible: true }).first()
const progSel = `#eWeek [data-txt="gr:2.2.prog"]`
const snap = async (t) => L.log(t, JSON.stringify({ copies: (await B.copies(p, iid)).map(c => [c.shown, c.aln, c.alc, c.line, c.style, c.thick, c.text]), prog: await B.read(p, progSel).then(r => [r.text, r.aln, r.alc, r.line, r.style, r.thick]).catch(() => 'none'), pend: (await L.dayState(p, DAY)).pend }))
await snap('before unfolding Personal Inputs')
await tap(pers); await L.pic(p, `c17-${SIZE}-3-personal-unfolded`)
await snap('Personal Inputs unfolded')
const name = p.locator(`${dayRoot} [data-inpedit="${iid}"]`).filter({ visible: true }).first()
L.log('name button count', await name.count())
await tap(name); L.log('window open from the name', await p.locator('#inpEditPop').filter({ visible: true }).count()); await L.pic(p, `c17-${SIZE}-4-window`)
await tap(p.locator('#inpEditRmk')); await p.keyboard.press('Control+A'); await p.keyboard.type('edit one', { delay: 10 }); await L.wait(p, 200)
await tap(p.locator('#inpEditSave')); await L.wait(p, 800)
L.log('after save: window open', await p.locator('#inpEditPop').filter({ visible: true }).count(), 'note', await L.note(p))
await B.away(p); await p.mouse.click(SIZE === 'D' ? 700 : 8, SIZE === 'D' ? 5 : 8).catch(() => {}); await L.wait(p, 900)
await snap('after the window edit (remark = edit one)')
await L.pic(p, `c17-${SIZE}-5-after-window-edit`, progSel, 120)
/* the second route: the programme row's own box */
const prog = p.locator(progSel).first(); await tap(prog); await p.keyboard.press('Control+A'); await p.keyboard.type('APPT TWO', { delay: 10 }); await B.away(p)
await p.mouse.click(SIZE === 'D' ? 700 : 8, SIZE === 'D' ? 5 : 8).catch(() => {}); await L.wait(p, 900)
await snap('after the programme-row edit (title = APPT TWO)')
L.log('Inputs-side words for the request', await p.evaluate(i => { const x = (window.INPUTS || []).find(y => y.iid === i); return x ? { title: x.title, remarks: x.remarks, type: x.type } : null }, iid))
await L.pic(p, `c17-${SIZE}-6-after-programme-edit`, progSel, 120)
/* fold and unfold */
L.log('Personal Inputs elements now', await p.evaluate(d => [...document.querySelectorAll(`#eWeek section.day[data-day="${d}"] *`)].filter(e => e.children.length <= 3 && /Personal Inputs/i.test(e.textContent) && e.textContent.length < 60).map(e => e.tagName + '|' + e.className.toString().slice(0, 24) + '|' + e.textContent.trim().slice(0, 40) + '|vis ' + (e.getBoundingClientRect().width > 0) + '|' + JSON.stringify([...e.attributes].map(a => a.name + '=' + a.value.slice(0, 20)))), DAY))
await tap(pers); await L.pic(p, `c17-${SIZE}-7-folded`); await snap('folded')
await tap(pers); await snap('unfolded again'); await L.pic(p, `c17-${SIZE}-8-unfolded-again`)
/* the board, then Done */
L.log('board', await L.openBoard(p, DAY)); await L.pic(p, `c17-${SIZE}-9-board`)
await L.closeBoard(p); await L.wait(p, 700); L.log('board closed', !(await L.boardUp(p)), 'note', await L.note(p)); await L.weekDay(p, DAY)
await snap('after the board')
/* Undo and Redo once */
L.log('undo/redo buttons', await p.evaluate(() => [...document.querySelectorAll('#undoBtn,#redoBtn')].map(e => e.id + '|' + e.title + '|' + e.disabled)))
await tap(p.locator('#undoBtn').filter({ visible: true }).first()); await L.wait(p, 600); await snap('after Undo'); await L.pic(p, `c17-${SIZE}-10-undo`)
await tap(p.locator('#redoBtn').filter({ visible: true }).first()); await L.wait(p, 600); await snap('after Redo'); await L.pic(p, `c17-${SIZE}-11-redo`)
/* sign and publish the amendment */
L.log('AL', await L.publishAL(p, DAY).catch(e => 'FAILED ' + e.message.split('\n')[0]))
await snap('after the amendment'); await L.pic(p, `c17-${SIZE}-12-published`)
/* the member reads the issued day and the bell */
await A.as(p, 'us', 'us'); await L.go(p, 'viewsched'); await L.weekDay(p, DAY, 'viewsched')
const vroot = `#vWeek section.day[data-day="${DAY}"]`
L.log('member: key line', await L.keyLine(p, vroot), 'waiting', await p.locator(`${vroot} [data-aln]`).count())
L.log('member: appointment words on the issued day', await p.evaluate(d => [...document.querySelectorAll(`#vWeek section.day[data-day="${d}"] *`)].filter(e => e.children.length === 0 && /appt|appoint|edit one/i.test(e.textContent) && e.getBoundingClientRect().width > 0).map(e => e.textContent.trim().slice(0, 30)), DAY))
await L.pic(p, `c17-${SIZE}-13-member-day`)
L.log('bell candidates', await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0 && /bell|notif/i.test(e.id + e.title + (e.getAttribute('aria-label') || '') + e.className)).map(e => e.id + '|' + e.title + '|' + e.className.toString().slice(0, 20))))
const bell = p.locator('button#bell, #bellBtn, button[aria-label*="otif" i], button[title*="otif" i]').filter({ visible: true }).first()
if (await bell.count()) { await tap(bell); await L.wait(p, 700); await L.pic(p, `c17-${SIZE}-14-bell`); L.log('bell text', await p.evaluate(() => { const e = [...document.querySelectorAll('[role=dialog], .airpop, .bellpop, #notifPop, .notif')].filter(x => x.getBoundingClientRect().width > 0)[0]; return e ? e.innerText.slice(0, 500) : 'no panel found' })) }
L.log('errors', p.errs)
await b.close()
