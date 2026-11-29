/* Walker A — W2 (F11, A16): the Scheduler Board's warning list, opened on day 0 by the day head's date. The ✕ hover on a
   Conflict and a word-kept line; ✕ pressed on each (picture straight after, note read); the flag-again hover; a Conflict's
   item time moved on the board (still overlapping) — stays hidden; the week's list behind it agrees once the board is
   closed. R3W_PHONE=1: a 390×844 touch phone (no hover; taps). */
import { open, go, pic, freshOut, check, record, summary, DESK, PHONE } from './r3w-a-lib.mjs'
import { boardOn, boardOff, boardOpen, readBoardList, toastNow, toastBox, noteGone, typeBox, openList, readList, sleep } from './r3w-a-lib.mjs'
const PH = !!process.env.R3W_PHONE
console.log('r3w-a-w2 v1 —', PH ? 'phone' : 'desktop')
freshOut()
const HOV2 = 'Hide this warning. No flag. It remains hidden when the same man is on the same 2 items or timing changed. Else it comes back.'
const HOVW = 'Hide this warning — it flags no puck and is not counted; it comes back if the situation changes'
const NOTE2 = 'Warning hidden: no flag, not counted. It stays hidden while the same man is on the same two items, even if their times change.'
const NOTEW = 'Warning hidden: no flag, not counted. It returns if the warning changes.'
const { browser, page, errors } = await open(PH ? { vp: PHONE, phone: true } : { vp: DESK })
await go(page, 'editsched')
const ob = await boardOn(page, 0)
record('W2-open', `board opened by the day head's date: ${JSON.stringify(ob)}`)
await pic(page, 'board-open')
if (PH) {
  /* a phone folds the board's list behind its heading (data-sbwtog) — tapped open */
  const was = await page.evaluate(() => document.querySelector('#schedBoard .sbwrap')?.classList.contains('open'))
  const t = page.locator('#schedBoard [data-sbwtog]').first(); const tb = await t.boundingBox()
  await page.touchscreen.tap(tb.x + tb.width / 2, tb.y + tb.height / 2); await sleep(500)
  record('W2-fold', `the list's heading tapped: open before ${was}, after ${await page.evaluate(() => document.querySelector('#schedBoard .sbwrap')?.classList.contains('open'))}`)
  await pic(page, 'board-list-unfolded')
}
let B = await readBoardList(page)
record('W2-list', `board list head "${B.head}", ${B.lines.length} lines: ${JSON.stringify(B.lines.slice(0, 6).map(l => l.text.slice(0, 80)))}`)

async function hideOn(re, wantH, wantN, tag) {
  B = await readBoardList(page)
  const l = B.lines.find(x => re.test(x.text) && x.btn === '✕')
  if (!l) { record(tag, 'no such board line with a ✕: ' + re); return null }
  const sel = `#schedBoard .sb-warn [data-woff="${l.di}.${l.ix}"]`
  const b = page.locator(sel).first()
  await b.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(250)
  if (!PH) { await b.hover(); await sleep(250) }
  const title = await b.getAttribute('title')
  check(tag + ' hover', title === wantH, `"${l.text.slice(0, 100)}" · hover "${title}"`)
  await pic(page, tag + '-line', page.locator(`#schedBoard .sb-warn .wln[data-wix="${l.ix}"]`).first(), 30)
  await noteGone(page)
  const bb = await b.boundingBox()
  if (PH) await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await pic(page, tag + '-right-after-press')
  const quick = await toastNow(page)
  await sleep(500)
  const note = await toastNow(page), box = await toastBox(page)
  check(tag + ' note', note === wantN, `"${note}" (at the picture "${quick}") box ${JSON.stringify(box)}`)
  const after = (await readBoardList(page)).lines.find(x => x.ix === l.ix)
  check(tag + ' struck', after && after.hid && after.btn === '↺', `hid ${after && after.hid} button ${after && after.btn} line hover "${after && after.lineTitle}"`)
  await pic(page, tag + '-after', page.locator(`#schedBoard .sb-warn .wln[data-wix="${l.ix}"]`).first(), 30)
  return l
}
const c = await hideOn(/^Ranger — Conflict:|Ranger.*Conflict: VL BFM/, HOV2, NOTE2, 'b-conflict')
await hideOn(/Long day: 13h30/, HOVW, NOTEW, 'b-longday')
/* the flag-again hover on the board */
{
  B = await readBoardList(page); const l = B.lines.find(x => /13h30/.test(x.text))
  if (l) { const b = page.locator(`#schedBoard .sb-warn [data-woff="${l.di}.${l.ix}"]`).first(); if (!PH) { await b.hover(); await sleep(200) } check('b-flagagain hover', (await b.getAttribute('title')) === 'Flag this again', `"${await b.getAttribute('title')}"`) }
}
/* Ranger's Conflict is VL BFM (wave 1) & Sim EP-4 12:00–13:30: move the VL BFM's take-off 12:40 → 12:50 and landing 14:05 → 14:15
   on the board (still overlapping the sim) — it must stay hidden */
if (c) {
  await noteGone(page)
  const t1 = await typeBox(page, '#schedBoard', 'ff:0.0.0.to', '1250')
  const t2 = await typeBox(page, '#schedBoard', 'ff:0.0.0.ld', '1415')
  B = await readBoardList(page)
  const l = B.lines.find(x => /Ranger/.test(x.text) && /Conflict: VL BFM/.test(x.text))
  record('b-move typed', `${t1}/${t2}; line now "${l && l.text.slice(0, 120)}"`)
  check('b-move conflict stays hidden', l && l.hid && l.btn === '↺', `hid ${l && l.hid} button ${l && l.btn}`)
  await pic(page, 'b-after-move')
}
/* the week behind it, once the board is closed */
const off = await boardOff(page)
record('b-close', `Done pressed: ${off}; board open after: ${await boardOpen(page)}`)
await openList(page, 0)
const W = await readList(page, 0)
const wl = W.lines.find(x => /Ranger/.test(x.text) && /Conflict: VL BFM/.test(x.text)), wd = W.lines.find(x => /13h30/.test(x.text))
check('b-week agrees', wl && wl.hid && wd && wd.hid, `week: conflict "${wl && wl.text.slice(0, 90)}" hid ${wl && wl.hid}; long day hid ${wd && wd.hid}; bar "${W.bar}"`)
await pic(page, 'week-after-board', page.locator('#eWeek .day[data-day="0"] [data-dwbox="0"]').first())
console.log('errors', JSON.stringify(errors))
summary()
await browser.close()
