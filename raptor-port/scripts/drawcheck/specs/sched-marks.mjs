// The drawing check's part list for the schedule's marks and words — the pictures round's group 3 (his "All as
// recommended", 8 Nov 26): D1784 the waiting mark on an Unavailable row (drawing A of question 5, pr-sched.mjs q1),
// D1785 the unreadable week's notice and refusal (drawing A of question 6, pr-sched.mjs q2), D1792 (a) the drawn eye and
// (d) the Reset arrow (round 5, pr-marks.mjs r5a, r5d). All drawn on main at 6e6c55667 (notes-sched.md, notes-marks.md).
// The dotted mark itself (an underline, an outline) is not a measure this check takes: it is judged by eye beside the
// drawing (the check's side-by-side pictures); what IS measured is that the mark moved nothing — the name's place, size,
// tint and letters — and the notice's and refusal's words and box, the eye's and the arrow's place and size.
// HIS D3271 (4 Dec 26, "Yes, version E"): the look banner's drawing of record is now his version E
// (docs/mock/2026-12-04-banner-q2b/img-wb/), not the 8 Nov drawing. Its parts (the "Viewing the issued" bar and the
// bar's eye) are measured by the bar-* states below, recorded from that drawing's own script (br-opts.mjs OPTS=E WB=1)
// in its own world — Mon 13 Jul published, two amendments, AL1 looked at; the eye-week-* and eye-board-* states keep
// only the plans selector and its eye, still the 8 Nov drawing. The 8 Nov records' bar parts, and the whole
// eye-board-bar-desk record, are no longer checked: kept as the history of what that drawing was. [PLAN-BANNER-IN-USE]
// Record version E (from raptor-port/, a build of this branch in dist/; its own pictures to a scratch folder):
//   OUT=<scratch> OPTS=E WB=1 SIZE=D|P DRAWCHECK_SPEC=scripts/drawcheck/specs/sched-marks.mjs DRAWCHECK_DIST=dist \
//     DRAWCHECK_APPROVED=docs/mock/2026-12-04-banner-q2b/img-wb DRAWCHECK_DRAWN_ON='<the build>' \
//     node --import ./scripts/drawcheck/record.mjs scripts/handpass/br-opts.mjs
// Record the drawings (from raptor-port/; the drawing scripts' own pictures go to a scratch folder):
//   HP_URL=http://localhost:4291 HP_SHOTS=<scratch> PR_ONLY=q1,q2 DRAWCHECK_SPEC=scripts/drawcheck/specs/sched-marks.mjs \
//     DRAWCHECK_DIST=<a build of 6e6c55667> DRAWCHECK_ORIGIN=http://localhost:4291 \
//     DRAWCHECK_APPROVED=docs/img/handpass/2026-11-07-pictures-round DRAWCHECK_DRAWN_ON='main at 6e6c55667' \
//     node --import ./scripts/drawcheck/record.mjs scripts/handpass/pr-sched.mjs
//   … the same with PRM_ONLY=r5a,r5d and scripts/handpass/pr-marks.mjs
// Check a build:  node scripts/drawcheck/check.mjs scripts/drawcheck/specs/sched-marks.mjs --dist <build> --out <folder>
// HOW THE BUILD GETS THERE: as the drawings did — the clock at Mon 13 Jul 09:00, Saber signed in; Wed 15 Jul published
// from the board's sign strip; LL for Bolt and Saint's Meeting "Safety brief" filed through the input window (q1); the
// Wednesday's saved row damaged before the app reads it (q2); Mon 13 Jul published and its Original looked at from the
// plans menu (r5a); Mon 13 Jul's first warning hidden on the board (r5d).
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import * as L from '../../handpass/sm-lib.mjs'

const sleep = ms => new Promise(r => setTimeout(r, ms))
async function open(page, origin) {
  await page.context().clock.install({ time: new Date('2026-07-13T09:00:00') })
  await page.goto(origin + '/')
  await page.addStyleTag({ content: '*{scroll-behavior:auto!important}' }).catch(() => {})
  await signInHere(page)
}
async function signInHere(page) {
  await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(600)
}
const W = (page, phone) => ({ page, phone })
const centre = (page, sel) => page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().height > 0); if (e) e.scrollIntoView({ block: 'center', inline: 'center' }) }, sel)
const blur = page => page.evaluate(() => { const a = document.activeElement; if (a && a.blur) a.blur() })
const press = async (page, sel, phone) => { const l = page.locator(sel).filter({ visible: true }).first(); if (phone) await l.tap(); else await l.click() }

/* q1: Wed 15 Jul published, then LL for Bolt and the Meeting for Saint */
async function q1World(page, origin, phone) {
  await open(page, origin)
  const w = W(page, phone)
  const pub = await L.publishDay(w, 2); if (!pub.published) return 'Wed 15 Jul did not publish: ' + pub.why
  await L.closeBoard(w)
  if (!(await L.fileInput(w, { who: 'Bolt', type: 'LL', iso: '2026-07-15' }))) return 'the LL was not filed'
  if (!(await L.fileInput(w, { who: 'Saint', type: 'Meeting', iso: '2026-07-15', remarks: 'Safety brief', oil: 'no' }))) return 'the Meeting was not filed'
}
const reachUnavWeek = async (page, { origin, phone }) => {
  const why = await q1World(page, origin, phone); if (why) return why
  await L.goEdit(W(page, phone))
  await centre(page, '#eWeek section.day[data-day="2"] .sec-unav .pl-row'); await sleep(phone ? 900 : 400)
  await blur(page)
}
const reachUnavBoard = async (page, { origin, phone }) => {
  const why = await q1World(page, origin, phone); if (why) return why
  await L.openBoard(W(page, phone), 2)
  await centre(page, '#schedBoard .sb-panel.unav .sb-arow'); await sleep(400)
  await blur(page)
}
/* q2: Wed 15 Jul published, its saved row damaged, the page read again (the damage set again before the app reads) */
async function q2World(page, origin, phone) {
  await open(page, origin)
  const pub = await L.publishDay(W(page, phone), 2); if (!pub.published) return 'Wed 15 Jul did not publish: ' + pub.why
  await L.closeBoard(W(page, phone))
  const key = await L.weekRowKey(page, 2); if (typeof key !== 'string') return 'no single saved row for Wed 15 Jul'
  await page.context().addInitScript(k => { try { if (!sessionStorage.getItem('smdone')) { localStorage.setItem(k, '{"broken'); sessionStorage.setItem('smdone', '1') } } catch (e) {} }, key)
  await page.reload()
  if (await page.locator('#luser').count()) await signInHere(page)
  await L.goEdit(W(page, phone))
  if (!(await page.locator('#eWeek section.day[data-day="2"] .dprev-bar').count())) return 'the damaged week shows no notice'
}
const reachNotice = async (page, { origin, phone }) => {
  const why = await q2World(page, origin, phone); if (why) return why
  await centre(page, '#eWeek section.day[data-day="2"] .dprev-bar'); await sleep(phone ? 900 : 500)
}
const reachRefusal = async (page, { origin, phone }) => {
  const why = await q2World(page, origin, phone); if (why) return why
  await L.fillNew(W(page, phone), { who: 'Saint', type: 'Meeting', iso: '2026-07-16', remarks: 'Safety brief' })
  await page.locator('#inpEditSave').click(); await sleep(450)
  const t = await L.toastText(page); if (!t || !t.shown) return 'no note after the save'
}
/* r5a: Mon 13 Jul published, its Original looked at — from the week, then from the board */
async function r5aWorld(page, origin, phone) {
  await open(page, origin)
  const pub = await L.publishDay(W(page, phone), 0); if (!pub.published) return 'Mon 13 Jul did not publish: ' + pub.why
  await L.closeBoard(W(page, phone))
  await L.goEdit(W(page, phone))
}
const reachEyeWeek = async (page, { origin, phone }) => {
  const why = await r5aWorld(page, origin, phone); if (why) return why
  await press(page, '#eWeek [data-planmenu="0"]', phone); await sleep(400)
  await press(page, '[data-planpv]', phone); await sleep(800)
  if (!(await page.locator('#eWeek .planselbtn.pv').count())) return 'no look at the Original on the week'
  await blur(page)
}
const reachEyeBoard = async (page, { origin, phone }) => {
  const why = await r5aWorld(page, origin, phone); if (why) return why
  await L.openBoard(W(page, phone), 0)
  await press(page, '#schedBoard [data-planmenu="0"]', phone); await sleep(400)
  await press(page, '[data-planpv]', phone); await sleep(900)
  if (!(await page.locator('#schedBoard .planselbtn.pv').count())) return 'no look at the Original on the board'
  await blur(page)
}
/* r5d: Mon 13 Jul's first warning hidden on the board; then the week's list opened */
async function r5dWorld(page, origin, phone) {
  await open(page, origin)
  await L.openBoard(W(page, phone), 0)
  // on a phone the board's warning list is folded: its head opens it, as the drawing script did
  if (!(await page.locator('#sbWarn .wln-mute').filter({ visible: true }).count())) {
    if (await page.locator('#sbWarn .sbw-car').count()) { await press(page, '#sbWarn .sbw-car', phone); await sleep(500) }
  }
  if (!(await page.locator('#sbWarn .wln-mute').filter({ visible: true }).count())) return 'no ✕ on the board’s warning lines'
  await press(page, '#sbWarn .wln-mute', phone); await sleep(700)
  if (!(await page.locator('#sbWarn .wln.hid').count())) return 'the line did not hide'
}
const reachResetBoard = async (page, { origin, phone }) => {
  const why = await r5dWorld(page, origin, phone); if (why) return why
  await blur(page)
}
const reachResetWeek = async (page, { origin, phone }) => {
  const why = await r5dWorld(page, origin, phone); if (why) return why
  await L.closeBoard(W(page, phone))
  await L.goEdit(W(page, phone))
  await press(page, '#eWeek [data-daywarn="0"]', phone); await sleep(600)
  if (!(await page.locator('#eWeek .witem.hid .witem-mute').count())) return 'no hidden line on the week'
  await blur(page)
}
/* version E (D3271): br-opts.mjs's world, through the same walk helpers it drew with — the clock at Wed 15 Jul 09:00,
   Saber signed in, Mon 13 Jul given traffic, published, amended twice (AL1, AL2) and a draft line typed, then AL1
   looked at from the plans menu, on the week and on the board. The helpers' own tap pictures go to a scratch folder. */
async function eWorld(page, origin, phone) {
  process.env.ALW_OUT ||= join(tmpdir(), 'drawcheck-sched-marks-e')
  const T = await import('../../handpass/tf-walk-B-lib.mjs')
  page.size = phone ? 'P' : 'D'; page._scen = 'drawcheck'
  page.on('dialog', d => d.accept())
  await page.context().clock.install({ time: new Date('2026-07-15T09:00:00') })
  await page.goto(origin + '/')
  await page.addStyleTag({ content: '*{scroll-behavior:auto!important}' }).catch(() => {})
  await signInHere(page)
  await T.L.go(page, 'editsched')
  const fx = await T.fixtureAL2(page, 0); const bad = fx.find(x => typeof x === 'string' && x.startsWith('FAILED'))
  if (bad) return 'Mon 13 Jul’s two amendments were not made: ' + bad
  return T
}
const lookE = async (page, T, bar) => {
  const r = await T.lookAt(page, 0, 'AL1'); if (r !== 'ok') return 'no look at AL1: ' + r
  if (!(await page.locator(bar).filter({ visible: true }).count())) return 'no banner on the look at AL1'
  await page.locator(bar).filter({ visible: true }).first().scrollIntoViewIfNeeded(); await sleep(250)
  await blur(page)
}
const reachBarWeek = async (page, { origin, phone }) => {
  const T = await eWorld(page, origin, phone); if (typeof T === 'string') return T
  return lookE(page, T, '#eWeek section.day[data-day="0"] .dprev-bar')
}
const reachBarBoard = async (page, { origin, phone }) => {
  const T = await eWorld(page, origin, phone); if (typeof T === 'string') return T
  await T.L.openBoard(page, 0)
  return lookE(page, T, '#schedBoard .dprev-bar')
}

const P = (name, label, draw, build, check, more = {}) => ({ name, label, draw, build: build ?? draw, check, ...more })
const D2 = '#eWeek section.day[data-day="2"]'
const unavWeekParts = [
  P('sec', 'the Unavailable list', '[data-zz="unav"]', `${D2} .sec-unav`, ['size']),
  P('row', "Bolt's LL row", '[data-zz="urow"]', { sel: `${D2} .sec-unav .pl-row`, nth: 0 }, ['place', 'size'], { rel: 'sec' }),
  P('name', 'its name "LL" (the waiting mark under it)', '[data-zz="uname"]', { sel: `${D2} .sec-unav .pl-row .nm .ntx`, nth: 0 }, ['place', 'size', 'words-place', 'colour', 'letters', 'text'], { rel: 'row' }),
]
const unavBoardParts = [
  P('panel', 'the board’s Unavailable panel', '[data-zz="bunav"]', '#schedBoard .sb-panel.unav', ['size']),
  P('row', "Bolt's LL row", '[data-zz="burow"]', { sel: '#schedBoard .sb-panel.unav .sb-arow', nth: 0 }, ['place', 'size'], { rel: 'panel' }),
  P('name', 'its name box (dotted outline, its purple tint kept)', '[data-zz="buname"]', { sel: '#schedBoard .sb-panel.unav .sb-arow .sbi-ty', nth: 0 }, ['place', 'size', 'fill', 'words-place', 'colour', 'text'], { rel: 'row' }),
]
const noticeParts = [
  P('day', 'Wednesday', D2, D2, []), // the phone drawing never named the day; its own selector finds it in both
  P('note', 'the notice', '[data-zz="note"]', `${D2} .dprev-bar`, ['place', 'size', 'fill', 'edge', 'words-place', 'colour', 'text'], { rel: 'day' }),
]
const refusalParts = [
  P('note', 'the grey "Blocked:" note', '#toastEl', null, ['place', 'size', 'fill', 'edge', 'corners', 'words-place', 'colour', 'text']),
]
const eyeParts = surf => [
  P('sel', 'the plans selector', `${surf} .planselbtn.pv`, null, ['size', 'words-place', 'text']),
  P('seleye', "the selector's eye", `${surf} .planselbtn.pv .psl svg`, `${surf} .planselbtn.pv .psl svg.pveye`, ['place', 'size'], { rel: 'sel' }),
  P('bar', 'the "Viewing the issued" banner', `${surf} .dprev-bar`, null, ['size', 'words-place', 'text']),
  P('bareye', "the banner's eye", `${surf} .dprev-bar svg`, `${surf} .dprev-bar svg.pveye`, ['place', 'size'], { rel: 'bar' }),
]
const selOnly = surf => eyeParts(surf).slice(0, 2)
// version E's bar (D3271): the same two parts, both sides read by the same selectors
const barE = bar => [
  P('bar', 'the "Viewing the issued" banner (version E)', bar, null, ['size', 'words-place', 'text']),
  P('bareye', "the banner's eye", `${bar} svg.pveye`, null, ['place', 'size'], { rel: 'bar' }),
]
const resetParts = (line, btn) => [
  P('line', 'the hidden warning line', line, null, ['size']),
  P('btn', 'its flag-again button', `${line} ${btn}`, null, ['place', 'size', 'colour'], { rel: 'line' }),
  P('arrow', 'the Reset arrow', `${line} ${btn} svg`, `${line} ${btn} svg.wmuteico`, ['place', 'size'], { rel: 'btn' }),
]
const SCHED = 'scripts/handpass/pr-sched.mjs', MARKS = 'scripts/handpass/pr-marks.mjs', BRE = 'scripts/handpass/br-opts.mjs'
const st = (id, title, phone, script, shot, reach, parts, more = {}) => ({ id, title, phone, drawing: { script, shot }, reach, parts, ...more })

export default {
  name: 'The schedule’s marks and words — the waiting mark on Unavailable, the unreadable week, the drawn eye and Reset arrow',
  slug: 'sched-marks',
  origin: 'http://localhost:4291',
  records: fileURLToPath(new URL('../../../docs/img/handpass/2026-11-08-sched-marks/drawcheck-records/', import.meta.url)),
  states: [
    st('unav-week-desk', 'The waiting mark on Edit Schedule’s Unavailable list, desktop (D1784)', false, SCHED, 'q-unavmark-pc-unav-A', reachUnavWeek, unavWeekParts),
    st('unav-week-phone', 'The waiting mark on Edit Schedule’s Unavailable list, phone (D1784)', true, SCHED, 'q-unavmark-ph-unav-A', reachUnavWeek, unavWeekParts),
    st('unav-board-desk', 'The waiting mark on the board’s Unavailable panel, desktop (D1784)', false, SCHED, 'q-unavmark-pc-board-unav-A', reachUnavBoard, unavBoardParts),
    st('notice-desk', 'The unreadable week’s notice, desktop (D1785)', false, SCHED, 'q-readonly-pc-notice-A', reachNotice, noticeParts),
    st('notice-phone', 'The unreadable week’s notice, phone (D1785)', true, SCHED, 'q-readonly-ph-notice-A', reachNotice, noticeParts),
    st('refusal-desk', 'The refusal in the grey "Blocked:" note, desktop (D1785)', false, SCHED, 'q-readonly-pc-refusal-A', reachRefusal, refusalParts),
    st('eye-week-desk', 'The drawn eye on the week’s look, desktop (D1792 a)', false, MARKS, 'q-r5a-pc-week-drawn', reachEyeWeek, selOnly('#eWeek')),
    st('eye-week-phone', 'The drawn eye on the week’s look, phone (D1792 a)', true, MARKS, 'q-r5a-ph-week-drawn', reachEyeWeek, selOnly('#eWeek')),
    st('eye-board-sel-desk', 'The drawn eye in the board’s selector, desktop (D1792 a)', false, MARKS, 'q-r5a-pc-board-sel-drawn', reachEyeBoard, selOnly('#schedBoard')),
    st('eye-board-phone', 'The drawn eye on the board’s look, phone (D1792 a)', true, MARKS, 'q-r5a-ph-board-drawn', reachEyeBoard, selOnly('#schedBoard')),
    st('bar-week-desk', 'The look banner on the week, desktop (D3271, version E)', false, BRE, 'week-E-D', reachBarWeek, barE('#eWeek section.day[data-day="0"] .dprev-bar')),
    st('bar-week-phone', 'The look banner on the week, phone (D3271, version E)', true, BRE, 'week-E-P', reachBarWeek, barE('#eWeek section.day[data-day="0"] .dprev-bar'), { engine: 'webkit' }),
    st('bar-board-desk', 'The look banner on the board, desktop (D3271, version E)', false, BRE, 'board-E-D', reachBarBoard, barE('#schedBoard .dprev-bar')),
    st('bar-board-phone', 'The look banner on the board, phone (D3271, version E)', true, BRE, 'board-E-P', reachBarBoard, barE('#schedBoard .dprev-bar'), { engine: 'webkit' }),
    st('reset-board-desk', 'The Reset arrow on the board’s hidden warning, desktop (D1792 d)', false, MARKS, 'q-r5d-pc-board-drawn', reachResetBoard, resetParts('#sbWarn .wln.hid', '.wln-mute')),
    st('reset-board-phone', 'The Reset arrow on the board’s hidden warning, phone (D1792 d)', true, MARKS, 'q-r5d-ph-board-drawn', reachResetBoard, resetParts('#sbWarn .wln.hid', '.wln-mute')),
    st('reset-week-desk', 'The Reset arrow on the week’s hidden warning, desktop (D1792 d)', false, MARKS, 'q-r5d-pc-week-drawn', reachResetWeek, resetParts('#eWeek .witem.hid', '.witem-mute')),
    st('reset-week-phone', 'The Reset arrow on the week’s hidden warning, phone (D1792 d)', true, MARKS, 'q-r5d-ph-week-drawn', reachResetWeek, resetParts('#eWeek .witem.hid', '.witem-mute')),
  ],
  /* HIS D3298, D3299, D3300 (4 Dec 26, "B2-B7 as recommended" — [BANNER-OLD-FINDS], the questions page's B5, B6, B7): the
     six older differences the version E run found (docs/img/handpass/2026-12-04-banner-e/drawcheck-e/report.md), each
     kept as built. A colour carries no `build` (the check reads it as a number); a size or a place keeps only the value
     he saw. */
  accepted: [
    ...['unav-week-desk', 'unav-week-phone'].map(state => ({ state, part: 'name', check: 'colour',
      why: "D3298 — a name whose input waits for the next amendment wears that amendment's colour (AL1 lemon), as built, not the drawing's grey" })),
    { state: 'eye-week-desk', part: 'sel', check: 'words-place', build: 203.3,
      why: "D3299 — the week's plans selector stays where it is built, 20px further right along the day's line than drawn" },
    ...[['reset-board-phone', 40.5], ['reset-week-desk', 59.5], ['reset-week-phone', 59.5]].map(([state, build]) => ({ state, part: 'line', check: 'height', build,
      why: "D3300 — a hidden warning line grows to as many lines as its words need, as built; the drawing's words were shorter" })),
  ],
}
