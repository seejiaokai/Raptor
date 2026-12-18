/* Walker A — W18, my part (§7.0a plain-user round): open and close the day's warning list, the Legend and the Scheduler
   Board by every way each closes (its own control, Escape, a press on empty page outside); after a hide on the week and an
   unhide on the board, look at the other places that show it (the day's count on the week and on the board, the man's
   puck ring). Also re-takes the Logic page's pictures for W8. R3W_PHONE=1: 390×844 touch. */
import { open, go, pic, freshOut, check, record, summary, DESK, PHONE } from './r3w-a-lib.mjs'
import { openList, readList, boardOn, boardOff, boardOpen, readBoardList, noteGone, toastNow, sleep } from './r3w-a-lib.mjs'
const PH = !!process.env.R3W_PHONE
console.log('r3w-a-w18 v1 —', PH ? 'phone' : 'desktop')
freshOut()
const { browser, page, errors } = await open(PH ? { vp: PHONE, phone: true } : { vp: DESK })
const press = async loc => { const b = await loc.boundingBox(); if (PH) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(450) }
/* a press on empty page: a point whose top element is the page's own background, found by looking */
async function pressOutside() {
  const pt = await page.evaluate(() => { const W = innerWidth, H = innerHeight; for (let y = H - 40; y > 120; y -= 23) for (let x = 8; x < W - 8; x += 29) { const e = document.elementFromPoint(x, y); if (!e) continue; if (e === document.body || e === document.documentElement || /^(main|page|wrap|app|shell)$/i.test(e.id) || (e.className && typeof e.className === 'string' && /(^|\s)(page|edit-board|weekwrap|vweek|wk)(\s|$)/.test(e.className) && !e.closest('button,a,input,select,[data-slot],[data-fill],.puck,.witem,.dwbox,details,#schedBoard,.day'))) return { x, y, what: e.tagName + '.' + e.className } } return null })
  if (!pt) return { pressed: false }
  if (PH) await page.touchscreen.tap(pt.x, pt.y); else await page.mouse.click(pt.x, pt.y)
  await sleep(450); return { pressed: true, ...pt }
}
const listOpen = di => page.evaluate(i => document.querySelector(`#eWeek .day[data-day="${i}"] [data-dwbox="${i}"]`)?.classList.contains('open'), di)
await go(page, 'editsched')

/* 1. the day's warning list */
const bar = page.locator('#eWeek .day[data-day="0"] [data-daywarn="0"]').first()
await bar.evaluate(e => e.scrollIntoView({ block: 'center' }))
await press(bar); const o1 = await listOpen(0)
await pic(page, 'w18-list-opened')
await press(bar); const c1 = await listOpen(0)
check('w18-list bar opens and closes', o1 === true && c1 === false, `after a press: open ${o1}; after a second press: open ${c1}`)
await press(bar); await page.keyboard.press('Escape'); await sleep(400); const c2 = await listOpen(0)
record('w18-list Escape', `list open, Escape pressed: open ${c2}`)
if (c2) await press(bar)
await press(bar); const out = await pressOutside(); const c3 = await listOpen(0)
record('w18-list outside', `list open, a press on empty page ${JSON.stringify(out)}: open ${c3}`)
await pic(page, 'w18-list-after-outside')
if (!c3) await press(bar)

/* 2. hide on the week → the other places; unhide on the board → the other places */
let L = await readList(page, 0)
const c = L.lines.find(l => l.wdi === 0 && l.code === 'Conflict' && /Saber/.test(l.text))
const ring = () => page.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] .puck[data-person="stiff"]')].map(e => (e.className.match(/\b(warn|hard|adv|boxred)\b/g) || []).join(' ') + '|' + (e.querySelector('.lchip')?.textContent || '')).join(', '))
const before = { bar: L.bar, ring: await ring() }
await noteGone(page)
await press(page.locator(`#eWeek .day[data-day="0"] [data-woff="0.${c.ix}"]`).first())
L = await readList(page, 0)
const afterW = { bar: L.bar, ring: await ring(), line: L.lines.find(l => l.ix === c.ix) }
record('w18-hide week', `Saber's Conflict hidden on the week: bar "${before.bar}" → "${afterW.bar}"; Saber's pucks ${before.ring} → ${afterW.ring}`)
check('w18-hide count drops', /(\d+) issue/.exec(before.bar)[1] - /(\d+) issue/.exec(afterW.bar)[1] === 1 && afterW.line.hid, `${before.bar} → ${afterW.bar}`)
await pic(page, 'w18-week-after-hide', page.locator('#eWeek .day[data-day="0"]').first())
await boardOn(page, 0)
if (PH) { const t = page.locator('#schedBoard [data-sbwtog]').first(); if (!(await page.evaluate(() => document.querySelector('#schedBoard .sbwrap')?.classList.contains('open')))) await press(t) }
let B = await readBoardList(page)
const bl = B.lines.find(l => /Saber — Conflict: OPS/.test(l.text))
const bhead = await page.evaluate(() => (document.querySelector('#schedBoard [data-sbwtog]')?.innerText || '').replace(/\s+/g, ' ').trim())
check('w18-board shows it hidden', bl && bl.hid && bl.btn === '↺', `board heading "${bhead}"; line hid ${bl && bl.hid} button ${bl && bl.btn}`)
await pic(page, 'w18-board-shows-hidden')
await noteGone(page)
await press(page.locator(`#schedBoard .sb-warn [data-woff="${bl.di}.${bl.ix}"]`).first())
const said = await toastNow(page)
B = await readBoardList(page)
const bl2 = B.lines.find(l => /Saber — Conflict: OPS/.test(l.text))
const bhead2 = await page.evaluate(() => (document.querySelector('#schedBoard [data-sbwtog]')?.innerText || '').replace(/\s+/g, ' ').trim())
check('w18-board flag again', bl2 && !bl2.hid && said === 'Warning flagged again', `note "${said}"; heading "${bhead}" → "${bhead2}"`)
await pic(page, 'w18-board-after-flag-again')

/* 3. the board: Done, Escape, a press outside */
await boardOff(page); const b1 = await boardOpen(page)
check('w18-board Done closes', b1 === false, `open after Done: ${b1}`)
L = await readList(page, 0)
record('w18-week after flag again', `bar "${L.bar}"; Saber's pucks ${await ring()}; line hid ${L.lines.find(l => /Saber — Conflict: OPS/.test(l.text))?.hid}`)
await pic(page, 'w18-week-after-flag-again', page.locator('#eWeek .day[data-day="0"]').first())
await boardOn(page, 0); await page.keyboard.press('Escape'); await sleep(500); const b2 = await boardOpen(page)
record('w18-board Escape', `open after Escape: ${b2}`)
if (b2) { const o = await pressOutside(); const b3 = await boardOpen(page); record('w18-board outside', `a press on empty page ${JSON.stringify(o)}: open ${b3}`); await pic(page, 'w18-board-after-outside'); if (b3) await boardOff(page) }

/* 4. the Legend: its heading, Escape, a press outside */
await page.evaluate(() => window.scrollTo(0, 0))
const sum = page.locator('#eLegendBox > summary').first()
await sum.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(200)
const lo = () => page.evaluate(() => document.getElementById('eLegendBox').open)
await press(sum); const l1 = await lo(); await press(sum); const l2 = await lo()
check('w18-legend heading opens and closes', l1 === true && l2 === false, `open ${l1} then ${l2}`)
await press(sum); await page.keyboard.press('Escape'); await sleep(300); const l3 = await lo()
record('w18-legend Escape', `open, Escape: open ${l3}`)
if (!l3) await press(sum)
const o4 = await pressOutside(); const l4 = await lo()
record('w18-legend outside', `open, a press on empty page ${JSON.stringify(o4)}: open ${l4}`)
await pic(page, 'w18-legend-after-outside')

/* the Logic page's pictures (W8): the four names, and the key's line about a "missed brief" */
if (!PH) {
  await go(page, 'logic')
  const at = await page.evaluate(() => { const els = [...document.querySelectorAll('body *')].filter(e => e.textContent.trim().startsWith('Overlap flight brief') && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height < 40 && ![...e.children].some(c => c.textContent.trim().startsWith('Overlap flight brief'))); return els.map(e => { e.setAttribute('data-r3wa', 'ov'); return e.tagName + '.' + e.className }) })
  record('w8-logic elements', JSON.stringify(at))
  const els = page.locator('[data-r3wa="ov"]')
  for (let i = 0; i < Math.min(2, await els.count()); i++) { const e = els.nth(i); await e.evaluate(x => x.scrollIntoView({ block: 'center' })); await sleep(300); await pic(page, `w8-logic-overlap-${i + 1}`, e.locator('xpath=ancestor::*[contains(@class,"lg") or contains(@class,"card") or self::section][1]'), 10).catch(async () => pic(page, `w8-logic-overlap-${i + 1}-screen`)); await pic(page, `w8-logic-overlap-${i + 1}-screen`) }
}
console.log('errors', JSON.stringify(errors))
summary()
await browser.close()
