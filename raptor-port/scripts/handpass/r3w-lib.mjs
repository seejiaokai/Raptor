/* Round 3's sentences — the walk's shared driver (chat 213, 29 Nov 26; the FULL check of `claude/round3-words-212`,
   evidence sheet docs/handpass/2026-11-29-round3-words.md). Serves a FROZEN build folder from inside the test browser
   (WALK_DIR, isr-serve.mjs — no server holds a port), writes its pictures to R3W_OUT, and signs in as the admin (ad/a)
   or the member (us/us). The Leave War's "today" is pinned far back before sign-in, as e2e/app.ts login does. */
import { mkdirSync, rmSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, webkit } from '@playwright/test'
import { serveFrozen, WALK_DIR } from './isr-serve.mjs'

export const BASE = 'http://localhost:4419'
export const OUT = process.env.R3W_OUT || ''
if (!WALK_DIR) throw new Error('WALK_DIR must name the frozen build folder')
if (!OUT) throw new Error('R3W_OUT must name this run\'s picture folder')

export const PHONE = { width: 390, height: 844 }
export const DESK = { width: 1440, height: 900 }

let n = 0
export function freshOut() { if (existsSync(OUT)) rmSync(OUT, { recursive: true }); mkdirSync(OUT, { recursive: true }) }

export async function open({ vp = DESK, who = 'a', engine = 'chromium', phone = false } = {}) {
  const B = engine === 'webkit' ? webkit : chromium
  const browser = await B.launch({ headless: true })
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, ...(phone ? { hasTouch: true, isMobile: engine !== 'webkit' } : {}) })
  await serveFrozen(ctx, BASE)
  const page = await ctx.newPage()
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
  await page.goto(BASE + '/')
  await page.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await page.waitForSelector('#luser')
  await page.evaluate(d => { const w = window; if (typeof w.lwSetMemberToday === 'function') w.lwSetMemberToday(d) }, '2000-01-01')
  await page.fill('#luser', who === 'a' ? 'ad' : who)
  await page.fill('#lpass', who === 'a' ? 'a' : who)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(500)
  return { browser, ctx, page, errors }
}

export async function go(page, to) {
  await page.evaluate(p => window.go(p), to)
  await page.waitForFunction(p => window.CURPAGE === p, to)
  await page.waitForTimeout(400)
}

/* a picture: the whole screen, or cut to a locator's box with a margin (D1273) */
export async function pic(page, name, loc = null, pad = 24) {
  n += 1
  const file = join(OUT, String(n).padStart(2, '0') + '-' + name + '.png')
  if (loc) {
    await loc.scrollIntoViewIfNeeded().catch(() => {})
    const b = await loc.boundingBox()
    if (b) {
      const vp = page.viewportSize()
      const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad)
      await page.screenshot({ path: file, clip: { x, y, width: Math.min(vp.width - x, b.width + 2 * pad), height: Math.min(vp.height - y, b.height + 2 * pad) } })
      return file
    }
  }
  await page.screenshot({ path: file })
  return file
}

const results = []
export function check(id, ok, note) { results.push({ id, ok: !!ok, note }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${note}`) }
export function record(id, note) { results.push({ id, ok: null, note }); console.log(`RECORD ${id} — ${note}`) }
export function summary() { const f = results.filter(r => r.ok === false).length, p = results.filter(r => r.ok).length; console.log(`\n${p} PASS · ${f} FAIL · ${results.filter(r => r.ok === null).length} RECORD`); return results }
