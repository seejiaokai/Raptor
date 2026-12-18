/* Walker A — W1 on a phone (F21, A14): Edit Schedule at 390×844, touch. The ✕ tapped on a Conflict and on a word-kept line;
   a picture straight after each tap (pointer left where it pressed), then the settled one; the note read, measured
   (whole, inside the screen, not over the control just pressed). R3W_ENGINE=webkit runs it in WebKit. */
import { open, go, pic, freshOut, check, record, summary, PHONE } from './r3w-a-lib.mjs'
import { openList, readList, toastNow, toastBox, noteGone, sleep } from './r3w-a-lib.mjs'
const ENGINE = process.env.R3W_ENGINE || 'chromium'
console.log('r3w-a-w1p v1 —', ENGINE)
freshOut()
const NOTE2 = 'Warning hidden: no flag, not counted. It stays hidden while the same man is on the same two items, even if their times change.'
const NOTEW = 'Warning hidden: no flag, not counted. It returns if the warning changes.'
const { browser, page, errors } = await open({ vp: PHONE, phone: true, engine: ENGINE })
await go(page, 'editsched')
record('W1p-page', `on ${ENGINE} phone: page ${await page.evaluate(() => window.CURPAGE)}, day 0 drawn ${await page.locator('#eWeek .day[data-day="0"]').count()}`)
await openList(page, 0)
await pic(page, 'phone-list-open')

async function tapHide(re, want, tag) {
  const L = await readList(page, 0)
  const l = L.lines.find(x => x.wdi === 0 && re.test(x.text) && x.btn === '✕')
  if (!l) { record(tag, 'no such line with a ✕'); return }
  const b = page.locator(`#eWeek .day[data-day="0"] [data-woff="0.${l.ix}"]`).first()
  await b.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(300)
  const bb = await b.boundingBox()
  const t0 = Date.now()
  await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2)
  const t1 = Date.now()
  const shot = await pic(page, tag + '-right-after-tap')
  const t2 = Date.now()
  const quick = await toastNow(page)
  record(tag + ' timing', `tap sent in ${t1 - t0}ms; picture finished ${t2 - t1}ms after the tap returned`)
  await sleep(700)
  const note = await toastNow(page), box = await toastBox(page), vp = page.viewportSize()
  await pic(page, tag + '-settled')
  check(tag + ' note', note === want, `"${note}" (at the picture: "${quick}")`)
  const inside = box && box.x >= 0 && box.x + box.w <= vp.width && box.y >= 0 && box.y + box.h <= vp.height
  const whole = box && box.sw <= box.cw + 1 && box.sh <= box.ch + 1
  const over = box && !(box.x + box.w <= bb.x || bb.x + bb.width <= box.x || box.y + box.h <= bb.y || bb.y + bb.height <= box.y)
  check(tag + ' note fits', inside && whole, `note box ${JSON.stringify(box)} on a ${vp.width}×${vp.height} screen`)
  check(tag + ' note clear of the ✕ pressed', !over, `✕ at ${JSON.stringify({ x: Math.round(bb.x), y: Math.round(bb.y), w: Math.round(bb.width), h: Math.round(bb.height) })}`)
  const after = (await readList(page, 0)).lines.find(x => x.ix === l.ix && x.wdi === 0)
  check(tag + ' struck', after && after.hid && after.btn === '↺', `hid ${after && after.hid}, button ${after && after.btn}`)
  await noteGone(page)
}
await tapHide(/^Conflict Saber/, NOTE2, 'p-conflict')
await tapHide(/^Long day Echo/, NOTEW, 'p-longday')
console.log('errors', JSON.stringify(errors))
summary()
await browser.close()
