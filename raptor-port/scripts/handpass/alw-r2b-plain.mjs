/* [AL-LOOK] his answers' build — walker B (r2b): P1, the plain-user round (F26 + A27), desktop Chromium.
   A scheduler's ordinary amendment on Wednesday through the app's own controls, every window opened and closed by each
   offered way, Undo / Redo by the top bar's buttons, Publish AL, View-only's two faces, the bell, a reload, a week away
   and back. At each stop: the day's marks, its hidden amendment words (read off the accessibility tree), its height and
   a marked seat's box against an unmarked twin.
   ALW_URL=… ALW_OUT=… ALW_TAG=r2bU ALW_SCR=… node scripts/handpass/alw-r2b-plain.mjs */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const DI = 2, DAY = L.daySel(DI)
const { b, ctx, p } = await L.world('D')
const OUTS = { steps: [] }; const dump = () => writeFileSync(path.join(SCR, 'r2b-plain.json'), JSON.stringify(OUTS, null, 1))
const geo = () => p.evaluate(d => {
  const D = document.querySelector(d); if (!D) return null
  const seats = [...D.querySelectorAll('.acrow .seat[data-slot]')].filter(s => s.getBoundingClientRect().width > 0)
  const mk = seats.filter(s => s.matches('[data-alc],[data-aln]')), un = seats.filter(s => !s.matches('[data-alc],[data-aln]'))
  const bx = e => e ? (r => [+r.width.toFixed(2), +r.height.toFixed(2)])(e.getBoundingClientRect()) : null
  return { dayH: +D.getBoundingClientRect().height.toFixed(2), markedSeat: bx(mk[0]), unmarkedSeat: bx(un[0]), nMarked: mk.length, nSeats: seats.length }
}, DAY)
/* the words a screen reader is given on the day that carry an amendment (from the accessibility tree) */
async function spoken() { const t = await p.locator(DAY).ariaSnapshot().catch(e => 'ERR ' + e.message); return t.split('\n').filter(l => /changed|waiting to go out|Empty,/i.test(l)).map(l => l.trim()) }
async function stop(name, note = '') {
  await L.weekDay(p, DI)
  const o = { name, note, st: await L.dayState(p, DI), key: (await L.keyLine(p, DAY))?.text || null, geo: await geo(), spoken: await spoken(), marks: A.compact(await L.marks(p, DAY)).length, errs: p.errs.length }
  OUTS.steps.push(o); dump()
  L.log('STOP', name, JSON.stringify({ st: o.st, key: o.key, geo: o.geo, nSpoken: o.spoken.length, marks: o.marks, note }))
  return o
}
const vis = sel => p.locator(sel).filter({ visible: true }).count()
const winUp = () => p.evaluate(() => [...document.querySelectorAll('[role=dialog], #inpEditPop, .airpop, .floatwin')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.hidden }).map(e => (e.getAttribute('aria-label') || e.id || e.className).toString().slice(0, 40)))

await L.signIn(p)
await L.weekDay(p, DI)
L.check('P-ORIG', (await L.publishDay(p, DI)).st.orig === true, 'Wednesday published')
await stop('published')
/* a pilot swapped (right-click off, arm the empty seat, press a free man), a man off a desk, a time cleared and retyped */
const seats = await p.evaluate(d => [...document.querySelectorAll(`${d} .acrow .seat[data-slot]`)].filter(s => s.querySelector('[data-person]')).map(s => s.dataset.slot), DAY)
L.log('swap off', await L.takeOff(p, seats[0])); L.log('swap on', await L.putAny(p, `${DAY} .seat[data-slot="${seats[0]}"]`))
await stop('swapped')
const desk = await p.evaluate(d => { const s = [...document.querySelectorAll(`${d} .seat[data-slot^="d:"]`)].find(s => s.querySelector('[data-person]')); return s && s.dataset.slot }, DAY)
L.log('desk off', desk, await L.takeOff(p, desk))
await stop('desk emptied')
await L.typeKey(p, 'ap:2.0.end', '', { root: DAY }); await stop('CP end cleared')
await L.typeKey(p, 'ap:2.0.end', '0815', { root: DAY }); await stop('CP end retyped 08:15')
/* Undo twice, Redo twice by the top bar's buttons — here, before the sign-out for Ranger's filing (a sign-out empties
   the Undo list by rule, D148) */
{
  const before = await stop('before undo')
  for (let i = 0; i < 2; i++) { await p.locator('#undoBtn').click(); await L.wait(p, 700) }
  await stop('after 2 undo')
  for (let i = 0; i < 2; i++) { await p.locator('#redoBtn').click(); await L.wait(p, 700) }
  const redo = await stop('after 2 redo')
  L.check('P-undo-redo', JSON.stringify(redo.spoken) === JSON.stringify(before.spoken) && redo.st.pend === before.st.pend && redo.key === before.key, 'Undo twice then Redo twice returns the same marks and words', { before: [before.st, before.spoken], after: [redo.st, redo.spoken] })
}
/* the late request, filed by Ranger */
await A.as(p, 'us', 'us'); L.log('Ranger files OL', await A.fileRequest(p, '2026-07-15', 'OL')); await A.as(p, 'ad', 'a')
await stop('late request filed')
/* the request's window from its row: closed by Cancel/Close, ✕, Escape, a press outside */
const rq = `${DAY} button.inpedit:is([data-aln],[data-alc])`
const closes = {}
for (const how of ['cancel', 'x', 'escape', 'outside']) {
  await L.weekDay(p, DI); await p.locator(rq).first().scrollIntoViewIfNeeded(); await p.locator(rq).first().click(); await L.wait(p, 700)
  const up = await winUp(); const pic = how === 'cancel' ? await L.pic(p, 'P-request-window') : ''
  if (how === 'cancel') await p.click('#inpEditCancel').catch(e => L.log('cancel', e.message.split('\n')[0]))
  if (how === 'x') await p.click('#inpEditClose').catch(e => L.log('x', e.message.split('\n')[0]))
  if (how === 'escape') await p.keyboard.press('Escape')
  if (how === 'outside') await p.mouse.click(1500, 840)
  await L.wait(p, 600)
  closes[how] = { opened: up, after: await winUp(), pic }
}
OUTS.closes = closes; L.log('request window closes', JSON.stringify(closes))
await stop('after the request window')
/* the pending list, the Changes window, the day details ⓘ */
const pl = p.locator(`#eWeek [data-pendlist="${DI}"]`).filter({ visible: true }).first()
if (await pl.count()) { await pl.click(); await L.wait(p, 600); OUTS.pendOpen = await winUp(); OUTS.pendPic = await L.pic(p, 'P-pending-list'); await p.keyboard.press('Escape'); await L.wait(p, 400); OUTS.pendAfter = await winUp(); if (OUTS.pendAfter.length) { await p.mouse.click(1500, 840); await L.wait(p, 400) } }
else OUTS.pendOpen = 'no pending-list button on Edit Schedule'
const hist = p.locator('#histBtn, button[aria-label*="hanges"], button[title*="hanges"]').filter({ visible: true }).first()
if (await hist.count()) { await hist.click(); await L.wait(p, 700); OUTS.histOpen = await winUp(); OUTS.histPic = await L.pic(p, 'P-changes-window'); await p.keyboard.press('Escape'); await L.wait(p, 500); OUTS.histAfter = await winUp() }
else OUTS.histOpen = 'no Changes button found'
const info = p.locator(`${DAY} button`).filter({ hasText: /^i$|^ⓘ$/ }).first()
if (await info.count()) { await info.click(); await L.wait(p, 600); OUTS.infoOpen = await winUp(); OUTS.infoPic = await L.pic(p, 'P-day-details'); await p.keyboard.press('Escape'); await L.wait(p, 400); OUTS.infoAfter = await winUp() }
L.log('windows', JSON.stringify({ pend: [OUTS.pendOpen, OUTS.pendAfter], hist: [OUTS.histOpen, OUTS.histAfter], info: [OUTS.infoOpen, OUTS.infoAfter] }))
/* the plans menu and the eye: a look at the Original, then back */
await L.weekDay(p, DI)
await p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
const orow = p.locator('.wavemenu [data-planpv]').filter({ hasText: /Original/ }).first()
if (await orow.count()) { await orow.click(); await L.wait(p, 800); OUTS.lookO = { spoken: await spoken(), key: (await L.keyLine(p, DAY))?.text || null, pic: await L.pic(p, 'P-look-original', DAY, 0) }; const back = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await back.count()) { await back.click(); await L.wait(p, 600) } }
await stop('back from the look')
/* Publish AL1 and its note */
const a1 = await L.publishAL(p, DI); OUTS.al1 = a1; L.log('AL1', JSON.stringify(a1))
await stop('AL1 out', a1.note)
/* more changes waiting: another seat emptied */
const seats2 = await p.evaluate(d => [...document.querySelectorAll(`${d} .acrow .seat[data-slot]`)].filter(s => s.querySelector('[data-person]')).map(s => s.dataset.slot), DAY)
L.log('AL2 waiting off', await L.takeOff(p, seats2[seats2.length - 1]))
const waitStop = await stop('AL2 waiting')
OUTS.waitPic = await L.pic(p, 'P-day-AL2-waiting', DAY, 0)
/* View-only's two faces, then the bell */
await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
const vs = `#vWeek select[data-vwork="${DI}"]`
for (const f of ['working', 'issued']) { await p.selectOption(vs, f).catch(() => {}); await L.wait(p, 600); OUTS['view_' + f] = { spoken: (await p.locator(L.daySel(DI, 'v')).ariaSnapshot()).split('\n').filter(l => /changed|waiting to go out|Empty,/i.test(l)).map(l => l.trim()), key: (await L.keyLine(p, L.daySel(DI, 'v')))?.text || null, pic: await L.pic(p, 'P-view-' + f, L.daySel(DI, 'v'), 0) } }
await p.selectOption(vs, 'working').catch(() => {})
await p.locator('#bell').click().catch(e => L.log('bell', e.message.split('\n')[0])); await L.wait(p, 600); OUTS.bellOpen = await winUp(); OUTS.bellPic = await L.pic(p, 'P-bell'); await p.keyboard.press('Escape'); await L.wait(p, 400)
await L.go(p, 'editsched')
/* reload, then a week away and back */
await p.reload(); await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 }); await L.wait(p, 1200)
if (await p.locator('#luser').count()) await L.signIn(p)
await L.go(p, 'editsched')
const rl = await stop('after reload')
L.check('P-reload', JSON.stringify(rl.spoken) === JSON.stringify(waitStop.spoken) && rl.key === waitStop.key && rl.geo.dayH === waitStop.geo.dayH, 'after a reload the marks, the hidden words, the key line and the day height are the same', { before: [waitStop.key, waitStop.spoken.length, waitStop.geo.dayH], after: [rl.key, rl.spoken.length, rl.geo.dayH] })
const nextWk = p.locator('#weekNext').filter({ visible: true }).first()
const prevWk = p.locator('#weekPrev').filter({ visible: true }).first()
OUTS.weekBtns = [await nextWk.count(), await prevWk.count()]
const wkHead = () => p.evaluate(() => (window.DAYS || [])[0] ? window.DAYS[0].date || window.DAYS[0].iso || JSON.stringify(window.DAYS[0]).slice(0, 60) : null)
if (OUTS.weekBtns[0] && OUTS.weekBtns[1]) { const w0 = await wkHead(); for (let i = 0; i < 12 && (await wkHead()) === w0; i++) { await nextWk.click(); await L.wait(p, 450) } OUTS.weekAway = [w0, await wkHead()]; await L.wait(p, 600); const w1 = await wkHead(); for (let i = 0; i < 12 && (await wkHead()) === w1; i++) { await prevWk.click(); await L.wait(p, 450) } OUTS.weekBackTo = await wkHead(); await L.wait(p, 900)
  const bk = await stop('week away and back')
  L.check('P-week-back', JSON.stringify(bk.spoken) === JSON.stringify(waitStop.spoken) && bk.key === waitStop.key, 'a week away and back: the same marks and words', { away: OUTS.weekAway, after: [bk.key, bk.spoken.length] })
}
OUTS.errs = p.errs; dump(); L.log('errors', JSON.stringify(p.errs))
await b.close()
