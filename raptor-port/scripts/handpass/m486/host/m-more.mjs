// m-more v1 (chat 488, 20 Dec 26) - the m486 walk's further steps, over m-lib.mjs: the Board, the phone's crew drawer, a
// filing for several people on the Leave War (mouse, and a real finger), the OIL list's presses, a public holiday.
// A walker imports THIS file: everything of m-lib.mjs comes with it.
import { createRequire } from 'node:module'
import { vis, hit, sleep, say, J, go, URL_, LIST, WED } from './m-lib.mjs'
export * from './m-lib.mjs'
const { chromium } = createRequire(new URL('../../../../package.json', import.meta.url))('playwright')

/* THE BOARD of a day, opened from that day's date on Edit Schedule; true once it is up */
export async function board(s, di) {
  await go(s, 'editsched'); await sleep(700)
  for (let i = 0; i < 3; i++) {
    const d = vis(s, `#eWeek [data-sbday="${di}"]`).first()
    if (!(await d.count())) { say('  board: no date to press for day', di); return false }
    await hit(s, d, 900)
    if (await vis(s, '#schedBoard').count()) return true
  }
  say('  board: never opened', di); return false
}
export const boardDone = s => hit(s, vis(s, '#schedBoard button').filter({ hasText: /Done/ }).first(), 800)

/* the phone's crew drawer, on the page or the Board: `on` true opens it, false parks it; returns what it ended as */
export async function drawer(s, on = true) {
  const now = () => s.page.evaluate(() => document.body.classList.contains('ros-open'))
  if (await now() !== on) await hit(s, vis(s, '.ros-tab').first(), 600)
  return now()
}

/* SEVERAL PEOPLE'S DAYS PICKED ON THE LEAVE WAR: a mouse drag on the desktop; on a phone a finger held 300 ms, then slid
   (needs `openFinger`: WebKit takes no such finger - walk-scripts.md section 4). Returns the sheet's own "who" and "days" */
export async function pickDays(s, from, to) {
  const a = s.page.locator(from).first(), b = s.page.locator(to).first()
  for (let i = 0; i < 4; i++) {
    await a.evaluate(x => x.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(500)
    const p = await a.boundingBox(), q = await b.boundingBox()
    if (!p || !q) { say('  pickDays: a cell is not drawn', J({ from: !!p, to: !!q })); return null }
    const A = { x: p.x + p.width / 2, y: p.y + p.height / 2 }, B = { x: q.x + q.width / 2, y: q.y + q.height / 2 }
    if (s.cdp) {
      const f = (type, pts) => s.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(c => ({ ...c, id: 1 })) })
      await f('touchStart', [A]); await sleep(300)
      for (let k = 1; k <= 6; k++) { await f('touchMove', [{ x: A.x + (B.x - A.x) * k / 6, y: A.y + (B.y - A.y) * k / 6 }]); await sleep(30) }
      await sleep(90); await f('touchEnd', [])
    } else {
      await s.page.mouse.move(A.x, A.y); await s.page.mouse.down(); await s.page.mouse.move(A.x + 8, A.y)
      await s.page.mouse.move(B.x, B.y, { steps: 6 }); await s.page.mouse.up()
    }
    await sleep(900)
    if (await vis(s, '[data-testid="select-sheet"]').count()) return s.page.evaluate(() => {
      const q = id => (document.querySelector(`[data-testid="${id}"]`)?.textContent || '').replace(/\s+/g, ' ').trim()
      return { who: q('sel-who'), span: q('sel-span') }
    })
  }
  say('  pickDays: the sheet never opened'); return null
}
/* the drag sheet's filing: 'CSE' | 'OD' in its row, 'ATCH' | 'OTH' behind its three dots */
export async function fileFor(s, kind) {
  if (kind === 'ATCH' || kind === 'OTH') await hit(s, '[data-testid="sel-more"]', 500)
  await hit(s, `[data-testid="sel-file-${kind}"]`, 1300)
}
/* the OIL list's own buttons: 'yesall' | 'noall' | 'save' | 'later' | 'close' */
export const oilPress = (s, b, ms = 900) => hit(s, `${LIST} [data-testid="odl-${b}"]`, ms)

/* A PUBLIC HOLIDAY in the squadron in view, by the Inputs gear (a288-r-world.mjs's steps). Leaves what opened by itself */
export async function holiday(s, iso, name) {
  await go(s, 'inputs'); await sleep(700)
  await hit(s, '#inGear', 600); await hit(s, '[data-testid="iset-days"]', 700)
  if (await vis(s, '[data-testid="days-tab-holidays"]').count()) await hit(s, '[data-testid="days-tab-holidays"]', 500)
  await hit(s, '[data-testid="hol-add"]', 600)
  if (await vis(s, '[data-testid="hol-kind-ph"]').count()) await hit(s, '[data-testid="hol-kind-ph"]', 300)
  await vis(s, '[data-testid="hol-name"]').first().fill(name)
  const day = `[data-testid="holcal-day-${iso}"]`
  for (const way of ['prev', 'next']) for (let i = 0; i < 16 && !(await vis(s, day).count()); i++) {
    const b = vis(s, `[data-testid="holcal-${way}"]`).first()
    if (!(await b.count()) || await b.isDisabled()) break
    await hit(s, b, 350)
  }
  await hit(s, day, 400); await hit(s, '[data-testid="hol-save"]', 1300)
  const said = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="hol-saved"], [data-testid="hol-waiting"], [data-testid="hol-err"], [data-testid="hol-added-note"]')]
    .filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  say('  holiday', iso, name, J(said)); return said
}

/* A PHONE WITH A REAL FINGER: Chromium at his iPhone's size, touches sent over its debugging line. Only for what WebKit
   cannot be driven to do (a held drag); the sheet says so */
let FB = null
export async function openFinger({ state, clock = WED } = {}) {
  FB = FB || await chromium.launch()
  const ctx = await FB.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
  await ctx.clock.install({ time: clock })
  const items = state ? state.origins.find(o => o.origin === URL_.replace(/\/$/, ''))?.localStorage || [] : null
  if (items && !items.length) throw new Error('openFinger: the saved world holds nothing for ' + URL_)
  if (items) await ctx.addInitScript(items => {
    if (sessionStorage.getItem('sc-laid')) return
    localStorage.clear(); for (const { name, value } of items) localStorage.setItem(name, value)
    sessionStorage.setItem('sc-laid', '1')
  }, items)
  const page = await ctx.newPage(), s = { ctx, page, phone: true, errs: [], who: null }
  page.on('pageerror', e => { s.errs.push('PAGEERROR ' + String(e).slice(0, 200)) })
  page.on('console', m => { if (m.type() === 'error') s.errs.push('CONSOLE ' + m.text().slice(0, 200)) })
  page.on('response', r => { if (r.status() >= 400) s.errs.push(`HTTP${r.status()} ${r.url().slice(0, 120)}`) })
  await page.goto(URL_); await page.waitForSelector('#luser, #vWeek .day', { timeout: 30000, state: 'attached' })
  if (items) { const n = await page.evaluate(() => localStorage.length); if (n < items.length) throw new Error(`the saved world laid only ${n} of ${items.length} keys`) }
  s.cdp = await ctx.newCDPSession(page)
  return s
}
export async function closeFinger() { await FB?.close().catch(() => {}); FB = null }
