// chat 371 — his ask (12 Dec 26): "the new, is very orange. Can it use the same colour as the pending?" Drawn before it is
// built (D1625) on this branch's build in the drawing's saved world. ONE transform: the built stylesheet's own rule for the
// "N new" chip (.day-head .dpend.dnew,.sb-pub .dpend.dnew — solid #E5C24A) is edited IN PLACE to the "N pending" chip's
// colours (03-week.css: text #F2D699, fill rgba(229,194,74,.12), edge rgba(229,194,74,.4)); found by its exact selector,
// asserted found once. Pictures, today then proposed: Edit Schedule as the admin (Saber), Tuesday "2 new"; Wednesday's
// "1 pending" beside it for the colour; View-only Sched as a member (Ranger), Monday's working draft "7 new".
// His iPhone: WebKit 402 x 874, 3x; his PC: Chromium 1229 x 584 at 2.5x.
// usage (from raptor-port): D360_BUILD=<dist> D360_PORT=4361 node <this file> D|P
import { chromium, webkit, newWorld, ORIGIN, login, goPage, mk } from 'file:///D:/raptor-work/361/r3-lib.mjs'
const SIZE = process.argv[2] || 'D', phone = SIZE === 'P'
const OUT = mk(process.env.NEW_OUT || 'D:/raptor-work/371/new/')
const browser = await (phone ? webkit : chromium).launch()
const SEL = '.day-head .dpend.dnew,.sb-pub .dpend.dnew'
const recolour = page => page.evaluate(SEL => {
  const hits = []
  for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules } catch { continue }
    const walk = rs => { for (const r of rs) { if (r.cssRules) walk(r.cssRules); if (r.selectorText && r.selectorText.replace(/\s*,\s*/g, ',').replace(/\s+/g, ' ') === SEL) hits.push(r) } }
    walk(rules) }
  if (hits.length !== 1) return 'found ' + hits.length
  const st = hits[0].style
  st.setProperty('color', '#F2D699'); st.setProperty('background', 'rgba(229,194,74,.12)'); st.setProperty('border-color', 'rgba(229,194,74,.4)')
  return 'ok'
}, SEL)
const mark = (page, sel) => page.evaluate(sel => {
  if (!document.getElementById('m371')) { const s = document.createElement('style'); s.id = 'm371'; s.textContent = '.m371{outline:2px dashed #22d3ee!important;outline-offset:2px!important}'; document.head.appendChild(s) }
  document.querySelectorAll('.m371').forEach(e => e.classList.remove('m371'))
  if (sel) document.querySelectorAll(sel).forEach(e => e.classList.add('m371'))
}, sel)
const showDay = async (page, root, di) => {
  await page.evaluate(({ root, di }) => document.querySelector(`${root} .day[data-day="${di}"]`).scrollIntoView({ block: 'start', inline: 'start' }), { root, di })
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200))); await page.waitForTimeout(250)
  await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur())
}
const shot = async (page, name, sel, pad = 8) => {
  await page.waitForTimeout(300)
  const b = await page.locator(sel).first().boundingBox(), vp = page.viewportSize()
  const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad)
  await page.screenshot({ path: OUT + `${SIZE}-${name}.png`, clip: { x, y, width: Math.min(b.width + 2 * pad, vp.width - x), height: Math.min(b.height + 2 * pad, vp.height - y) } })
}
const errs = []
// 1. Edit Schedule, the admin
{
  const { page, errors } = await newWorld(browser, { phone, storageState: 'D:/raptor-work/361/world.json' })
  await page.goto(ORIGIN + '/'); await login(page, 'ad', 'a'); await goPage(page, 'editsched')
  const day = di => `#eWeek .day[data-day="${di}"]`
  await showDay(page, '#eWeek', 1)
  if (!(await page.locator(day(1) + ' .day-head .dnew').count())) throw new Error('Tuesday shows no "N new" — not today')
  console.log('edit tue reads', await page.locator(day(1) + ' .day-head .dnew').innerText())
  await mark(page, day(1) + ' .day-head .dnew'); await shot(page, 'edit-tue-1-today', day(1) + ' .day-head')
  await showDay(page, '#eWeek', 2)
  console.log('edit wed reads', await page.locator(day(2) + ' .day-head .dpend').first().innerText())
  await mark(page, day(2) + ' .day-head .dpend'); await shot(page, 'edit-wed-pending', day(2) + ' .day-head')
  console.log('recolour', await recolour(page))
  await showDay(page, '#eWeek', 1)
  await mark(page, day(1) + ' .day-head .dnew'); await shot(page, 'edit-tue-2-proposed', day(1) + ' .day-head')
  const c = await page.evaluate(s => getComputedStyle(document.querySelector(s)).backgroundColor, day(1) + ' .day-head .dnew')
  console.log('proposed fill painted:', c)
  errs.push(...errors); await page.context().close()
}
// 2. View-only Sched, a member, Monday's working draft
{
  const { page, errors } = await newWorld(browser, { phone, storageState: 'D:/raptor-work/361/world.json' })
  await page.goto(ORIGIN + '/'); await login(page, 'us', 'us'); await goPage(page, 'viewsched')
  const day = '#vWeek .day[data-day="0"]'
  await page.selectOption(day + ' select.dver', 'working'); await page.waitForTimeout(900)
  await showDay(page, '#vWeek', 0)
  const vis = await page.locator(day + ' .dnew:visible').count()
  if (!vis) throw new Error('Monday working draft shows no visible "N new"')
  await mark(page, day + ' .dnew'); await shot(page, 'view-mon-1-today', day + ' .day-head')
  console.log('recolour', await recolour(page))
  await mark(page, day + ' .dnew'); await shot(page, 'view-mon-2-proposed', day + ' .day-head')
  errs.push(...errors); await page.context().close()
}
console.log('errors', JSON.stringify(errs))
await browser.close()
