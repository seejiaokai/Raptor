/* The running app for the drag-window drawings (22 Dec 26). Serves the build already in the questions copy; changes nothing there. */
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
export const APP = 'C:/Users/User/projects/Raptor/.claude/worktrees/agent-a76dc86f16a79e98f/raptor-port/'
export const OUT = 'D:/raptor-work/530/drag-mock3/'
const { chromium } = createRequire(APP + 'package.json')('@playwright/test')
const late = await import('file:///' + APP + 'scripts/handpass/walk-late.mjs')
export const finishWalk = late.finishWalk
let browser, BASE
const preview = late.walkPreview()
export async function start() { browser = await late.launchWalk(preview, chromium, { headless: true }); BASE = late.walkAddress(browser); return browser }
export const stop = () => browser?.close()
export const T = s => `[data-testid="${s}"]`
export const S = T('select-sheet')
export const STATES = OUT + 'raw/'
export const GHOST = 'riddler', DASH = 'spaceman', CUT = 'psy'
export const iso = d => '2026-12-' + String(d).padStart(2, '0')
export async function world({ phone = false, fresh = false, from = 'world-old' } = {}) {
  const ctx = await browser.newContext({ ...(phone ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } }), deviceScaleFactor: 2, timezoneId: 'Asia/Singapore',
    ...(!fresh && existsSync(STATES + from + '.json') ? { storageState: JSON.parse(readFileSync(STATES + from + '.json', 'utf8').replace(/http:\/\/localhost:\d+/g, new URL(BASE).origin)) } : {}) })
  const p = await ctx.newPage(); p.setDefaultTimeout(8000)
  const errors = []; p.on('pageerror', e => errors.push(String(e)))
  await p.clock.setFixedTime(new Date('2026-11-27T12:46:00+08:00'))
  const L = s => p.locator(s).locator('visible=true').first()
  const w = { ctx, p, errors, L, phone }
  const nap = ms => p.waitForTimeout(ms)
  w.nap = nap
  w.press = async s => { const l = L(s); phone ? await l.tap() : await l.click(); await nap(250) }
  w.vis = async s => (await p.locator(s).locator('visible=true').count()) > 0
  await p.goto(BASE + '/'); await p.waitForSelector('#luser'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a')
  await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day', { state: 'attached' }); await nap(500)
  await p.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await p.evaluate(() => window.go('leavewar')); await p.waitForSelector('[data-testid^="row-"]', { state: 'attached' }); await nap(1200)
  w.cell = (who, d) => T(`cell-${who}-${iso(d)}`)
  w.reach = async (who, d) => {
    for (let i = 0; i < 3 && !(await p.locator(w.cell(who, d)).count()); i++) { await w.press(T('month-DEC')); await nap(900) }
    await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center', inline: 'start' }), w.cell(who, d)); await nap(300)
  }
  w.drag = async (who, a, b, who2 = who) => {
    await w.reach(who, a)
    /* the first day stands clear of the pinned names */
    await p.evaluate(([a, b, ph]) => {
      const e = document.querySelector(a), s = e.closest('.mx-wrap'), r = e.getBoundingClientRect(), z = document.querySelector(b).getBoundingClientRect()
      s.scrollLeft += (r.left + z.right) / 2 - (ph ? 262 : innerWidth / 2)
    }, [w.cell(who, a), w.cell(who2, b), phone]); await nap(300)
    const at = async (m, d) => { const r = await p.locator(w.cell(m, d)).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } }
    const A = await at(who, a), B = await at(who2, b)
    if (!phone) { await p.mouse.move(A.x, A.y); await p.mouse.down(); await p.mouse.move(A.x + (a === b ? 40 : 14), A.y, { steps: 5 }); await p.mouse.move(B.x, B.y, { steps: 8 }); await p.mouse.up() }
    else {
      const c = await ctx.newCDPSession(p), t = (type, q) => c.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q.x, y: q.y }] : [] })
      await t('touchStart', A); await nap(320)
      for (let i = 1; i <= 10; i++) { await t('touchMove', { x: A.x + (B.x - A.x) * i / 10, y: A.y + (B.y - A.y) * i / 10 }); await nap(30) }
      /* a long drag scrolls the grid at its edge, as the app does: follow the last day to where it now is, then let go */
      for (let i = 0; i < 12; i++) { const N = await at(who2, b); await t('touchMove', { x: Math.min(N.x, 340), y: N.y }); await nap(25); if (N.x <= 341) break }
      await t('touchEnd'); await c.detach()
    }
    await p.waitForSelector(S, { state: 'visible' }); await nap(500)
  }
  w.close = async () => { if (await w.vis(S)) { await w.press(T('sel-cancel')); await nap(300) } }
  return w
}
