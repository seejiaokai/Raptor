// chat 371 — his D3959 drawn before it is built (D1625): View-only Sched, signed in as a member (Ranger), two published
// days of the drawing's world: Monday (Original, 7 changes new to him on the working draft, none waiting) and Wednesday
// (AL6, one change waiting as AL7). A day, three pictures a size: (1) today's issued face, no History button; (2) the
// working-draft face as built; (3) the issued face WITH the History button — ONE transform: the app's own button markup
// (Thursday's, as the app drew it on this same page, its day number and day name changed) put into the heading's status
// group right after the selector, where the working face draws what waits; the built stylesheet places it. Nothing is
// saved; the dashed cyan outline (an outline, no room taken) only marks what the picture is about.
// His iPhone: WebKit, 402 x 874, 3x, touch (r3-lib's newWorld); his PC: Chromium 1229 x 584 at 2.5x (1536 at 125%).
// usage (from raptor-port): D360_BUILD=<this branch's dist> D360_PORT=4361 node <this file> D|P
// (port 4361: the drawing's world D:/raptor-work/361/world.json is saved for that origin)
import { chromium, webkit, newWorld, ORIGIN, login, goPage, mk } from 'file:///D:/raptor-work/361/r3-lib.mjs'
const SIZE = process.argv[2] || 'D', phone = SIZE === 'P'
const OUT = mk(process.env.N6_OUT || 'D:/raptor-work/371/n6/')
const browser = await (phone ? webkit : chromium).launch()
const { page, errors } = await newWorld(browser, { phone, storageState: 'D:/raptor-work/361/world.json' })
await page.goto(ORIGIN + '/')
await login(page, 'us', 'us')
await goPage(page, 'viewsched')
const D = di => `#vWeek .day[data-day="${di}"]`
const mark = sel => page.evaluate(sel => {
  if (!document.getElementById('m371')) { const s = document.createElement('style'); s.id = 'm371'; s.textContent = '.m371{outline:2px dashed #22d3ee!important;outline-offset:2px!important}'; document.head.appendChild(s) }
  document.querySelectorAll('.m371').forEach(e => e.classList.remove('m371'))
  if (sel) document.querySelectorAll(sel).forEach(e => e.classList.add('m371'))
}, sel)
const showDay = async di => {
  await page.evaluate(sel => document.querySelector(sel).scrollIntoView({ block: 'start', inline: 'start' }), D(di))
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200))); await page.waitForTimeout(250)
  await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur())
}
// the crop: the heading plus the line(s) under it, where a PC draws the waiting count
const shot = async (name, sel, pad = 8, below = phone ? 44 : 40) => {
  await page.waitForTimeout(300)
  const b = await page.locator(sel).first().boundingBox(), vp = page.viewportSize()
  const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad)
  await page.screenshot({ path: OUT + `${SIZE}-${name}.png`, clip: { x, y, width: Math.min(b.width + 2 * pad, vp.width - x), height: Math.min(b.height + 2 * pad + below, vp.height - y) } })
}
const headH = di => page.evaluate(s => Math.round(document.querySelector(s + ' .day-head').getBoundingClientRect().height * 10) / 10, D(di))
const stat = di => page.evaluate(sel => document.querySelector(sel + ' .day-head .dstat').outerHTML.replace(/<svg.*?<\/svg>/g, '<svg/>'), D(di))
const thursday = await page.evaluate(sel => document.querySelector(sel + ' .day-head .dhist')?.outerHTML || null, D(3))
if (!thursday) throw new Error('no History button on Thursday to copy')
const H = {}
for (const [di, tag, dow] of [[0, 'mon', 'Monday'], [2, 'wed', 'Wednesday']]) {
  await showDay(di)
  if (await page.locator(D(di) + ' .day-head .dhist').count()) throw new Error(tag + ': the issued face already has a History button — not "today"')
  await mark(null); await shot(`${tag}-1-issued-today`, D(di) + ' .day-head'); H[tag] = { today: await headH(di) }
  await page.selectOption(D(di) + ' select.dver', 'working'); await page.waitForTimeout(900); await showDay(di)
  console.log(tag, 'WORKING', await stat(di))
  const own = await page.evaluate(sel => document.querySelector(sel + ' .day-head .dhist')?.outerHTML || null, D(di))
  await mark(D(di) + ' .dpend'); await shot(`${tag}-2-working-built`, D(di) + ' .day-head')
  const btn = own || thursday.replace(/data-chgday="3"/, `data-chgday="${di}"`).replace(/on Thursday/, 'on ' + dow)
  await page.selectOption(D(di) + ' select.dver', 'issued'); await page.waitForTimeout(900); await showDay(di)
  await page.evaluate(({ sel, btn }) => {
    const st = document.querySelector(sel + ' .day-head .dstat')
    const t = document.createElement('template'); t.innerHTML = btn
    st.insertBefore(t.content.firstElementChild, st.querySelector('select.dver').nextSibling)
  }, { sel: D(di), btn })
  if (await page.locator(D(di) + ' .day-head .dhist:visible').count() !== 1) throw new Error(tag + ': the drawn-in button is not on screen')
  await mark(D(di) + ' .day-head .dhist'); await shot(`${tag}-3-issued-with-history`, D(di) + ' .day-head'); H[tag].withButton = await headH(di)
  console.log(tag, 'ISSUED+BUTTON (copied from', own ? 'its own working face)' : 'Thursday)', await stat(di))
  if (tag === 'wed') {
    // press the drawn-in button: the app's own handler for data-chgday opens what it opens; picture it and read its tab
    await mark(null)
    await page.locator(D(di) + ' .day-head .dhist').click(); await page.waitForTimeout(900)
    const win = await page.evaluate(() => {
      const w = [...document.querySelectorAll('.chgwin')].find(e => e.getBoundingClientRect().width > 0)
      if (!w) return null
      const on = [...w.querySelectorAll('[aria-selected="true"], .on, .active')].map(e => e.textContent.trim()).filter(Boolean).slice(0, 4)
      return { on, text: w.innerText.replace(/\s+/g, ' ').slice(0, 600) }
    })
    console.log('wed PRESSED ->', JSON.stringify(win))
    if (win) await page.screenshot({ path: OUT + `${SIZE}-wed-4-pressed.png` })
  }
}
console.log('heading height, css px:', JSON.stringify(H), 'errors', JSON.stringify(errors))
await browser.close()
