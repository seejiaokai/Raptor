// lws226-a-lib.mjs — walker A's shared driver (chat 226's FULL check, PR 875): worlds at the sheet's two sizes, sign-in on
// REAL storage, the Leave War reached, the period list read, pictures numbered per attempt folder. Run from raptor-port/.
import path from 'node:path'
import { mkdirSync, appendFileSync, writeFileSync } from 'node:fs'
import { chromium, webkit, devices } from '@playwright/test'
import { finishWalk } from './walk-late.mjs'

export const PORT = process.env.PORT || 4226
export const BASE = `http://127.0.0.1:${PORT}/`
export const ATTEMPT = process.env.ATTEMPT || 'run1'
export const OUT = path.resolve(process.env.OUT || `docs/img/handpass/2026-12-01-lw-small-226/a/${ATTEMPT}`)
mkdirSync(OUT, { recursive: true })
export const T = id => `[data-testid="${id}"]`
export const sleep = ms => new Promise(r => setTimeout(r, ms))
const WIDE = '*, *::before, *::after { font-family: Verdana, "DejaVu Sans", sans-serif !important }'
export const results = []
const logf = path.join(OUT, 'log.txt')

export async function world(size, tag) {
  let b, ctx
  const phone = size === 'phone'
  if (phone) {
    b = await webkit.launch()
    ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, timezoneId: 'Asia/Singapore' })
    await ctx.addInitScript(css => {
      const add = () => { const s = document.createElement('style'); s.dataset.wide = '1'; s.textContent = css; document.head.appendChild(s) }
      if (document.head) add(); else document.addEventListener('DOMContentLoaded', add)
    }, WIDE)
  } else {
    const w = size === 'wide' ? 2560 : 1536, h = size === 'wide' ? 1440 : 864
    b = await chromium.launch({ args: ['--force-device-scale-factor=1.25', `--window-size=${w},${h}`] })
    ctx = await b.newContext({ viewport: null, timezoneId: 'Asia/Singapore' })
  }
  const P = await ctx.newPage()
  P.setDefaultTimeout(15000)
  const S = { b, ctx, P, phone, size, tag, errs: [], n: 0 }
  P.on('pageerror', e => S.errs.push('pageerror: ' + String(e).slice(0, 240)))
  P.on('console', m => { if (m.type() === 'error') S.errs.push('console: ' + m.text().slice(0, 240)) })
  await P.clock.install({ time: new Date('2026-12-01T09:00:00+08:00') })
  return S
}

export function check(S, id, ok, what) {
  const line = `${ok ? 'PASS' : 'FAIL'} ${id} [${S?.tag ?? ''}] — ${what}`
  results.push({ id, ok: !!ok, what }); console.log(line); appendFileSync(logf, line + '\n')
  return ok
}
export function note(S, t) { const line = `note [${S?.tag ?? ''}] ${t}`; console.log(line); appendFileSync(logf, line + '\n') }

export async function shot(S, name, opts = {}) {
  const f = path.join(OUT, `${S.tag}-${String(++S.n).padStart(2, '0')}-${name}.png`)
  await S.P.screenshot({ path: f, ...opts })
  return path.relative(process.cwd(), f).replace(/\\/g, '/')
}

/* the served bundle is the build's (the sheet's common section) */
export async function proveBundle(S) {
  const html = await (await fetch(BASE)).text()
  const m = html.match(/assets\/index-[^"]+\.js/)
  check(S, 'bundle', m && m[0] === 'assets/index-q6Qfxm3C.js', `served bundle ${m && m[0]}`)
}

export async function signIn(S, user = 'ad', pass = 'a', { leavewar = true } = {}) {
  const P = S.P
  await P.goto(BASE, { waitUntil: 'domcontentloaded' })
  await P.waitForSelector('#luser', { timeout: 60000 })
  await P.fill('#luser', user); await P.fill('#lpass', pass); await P.click('#loginForm button[type=submit]')
  await P.waitForSelector('#vWeek .day', { state: 'attached', timeout: 60000 })
  if (leavewar) await toWar(S)
}
export async function toWar(S) {
  await S.P.evaluate(() => window.go('leavewar')); await S.P.waitForSelector(T('war-picker'), { timeout: 30000 }); await sleep(900)
}
export async function signOut(S) {
  const P = S.P
  const r = await P.evaluate(() => { if (typeof window.signOut === 'function') { window.signOut(); return 'window.signOut' } return null })
  return r
}

/* the period list as drawn: options in order, the value chosen, the face's own text */
export const readList = P => P.evaluate(() => {
  const s = document.querySelector('[data-testid="war-picker"]')
  if (!s) return null
  const r = s.getBoundingClientRect()
  return {
    opts: [...s.options].map(o => ({ v: o.value === '\u0000new' ? 'NEW' : o.value, t: o.textContent })),
    value: s.value === '\u0000new' ? 'NEW' : s.value, face: s.selectedOptions[0]?.textContent ?? null,
    box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
  }
})
export const sheetUp = P => P.evaluate(() => {
  const s = document.querySelector('[data-testid="war-sheet"]')
  if (!s) return null
  const r = s.getBoundingClientRect(), cs = getComputedStyle(s)
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vis: cs.visibility, op: cs.opacity, inView: r.top >= 0 && r.bottom <= innerHeight + 1 && r.width > 0 }
})
export const stateWar = P => P.evaluate(() => {
  const s = document.querySelector('[data-testid="war-picker"]')
  const days = [...document.querySelectorAll('td[data-testid^="cell-"]')].map(t => t.dataset.testid.slice(-10))
  return { period: s?.value, face: s?.selectedOptions[0]?.textContent, firstDay: days.sort()[0] ?? null, lastDay: days.sort().slice(-1)[0] ?? null, nDays: new Set(days).size }
})
export async function choose(S, valueOrLabel) {
  /* choosing an option by the select's own change — what the browser does when a person picks a line */
  const P = S.P
  const l = P.locator(T('war-picker'))
  if (valueOrLabel === 'NEW') await l.selectOption({ index: 0 })
  else await l.selectOption(valueOrLabel)
  await sleep(500)
}
/* Logout: on the desktop the top bar's own; on a phone it sits in the menu (☰) — opened first, as a person does */
export async function logout(S) {
  const P = S.P
  if (!(await P.locator('#logout').isVisible().catch(() => false))) {
    const m = await P.evaluate(() => { const b = [...document.querySelectorAll('button[aria-label="Menu"]')].find(b => b.getBoundingClientRect().width); if (!b) return null; b.dataset.walkMenu = '1'; return b.getAttribute('aria-label') })
    note(S, `phone: opening the menu (${m}) for Logout`)
    const mb = P.locator('[data-walk-menu="1"]')
    if (S.phone) await mb.tap(); else await mb.click()
    await sleep(500)
  }
  const lo = (await P.locator('#drawerLogout').isVisible().catch(() => false)) ? P.locator('#drawerLogout') : P.locator('#logout')
  if (S.phone) await lo.tap(); else await lo.click()
  await P.waitForSelector('#luser', { state: 'visible', timeout: 30000 })
}

/* sign out by the top bar's Logout, then in as another, in the SAME tab (no reload) */
export async function switchUser(S, user, pass, { leavewar = true } = {}) {
  const P = S.P
  await logout(S)
  await P.fill('#luser', user); await P.fill('#lpass', pass); await P.click('#loginForm button[type=submit]')
  await P.waitForSelector('#vWeek .day', { state: 'attached', timeout: 60000 })
  if (leavewar) await toWar(S)
}

/* file one input through the REAL Inputs page (the recipe of e2e/step4-leavewar.spec.ts fileOnInputsPage): List → + Input →
   kind → man → the date on the window's calendar → Duration → (Custom) start and end → Save; returns the new input ids */
export async function fileOnInputs(S, f) {
  const P = S.P
  await P.evaluate(() => window.go('inputs')); await sleep(900)
  await P.locator('#inListBtn').click(); await sleep(300)
  if (await P.locator('[data-testid="win-inputedit"]').count()) await P.locator('#inpEditCancel').click()
  const before = await P.evaluate(() => window.INPUTS.map(r => String(r.iid)))
  await P.locator('#inNew').click(); await P.waitForSelector('#inpEditSave')
  await P.selectOption('#inpEditType', f.type)
  if (f.person) await P.selectOption('#inpEditPerson', f.person)
  for (let i = 0; i < 36 && !(await P.locator(`#inpEdCal [data-iso="${f.iso}"]`).count()); i++) {
    const at = await P.locator('[data-testid="inpEdCal"]').getAttribute('data-month')
    await P.locator(`#inpEdCal button[aria-label="${at < f.iso.slice(0, 7) ? 'Next' : 'Previous'} month"]`).click(); await sleep(350)
  }
  await P.locator(`#inpEdCal [data-iso="${f.iso}"]`).click()
  const span = f.span ?? 'all'
  if (await P.locator('#inpEditSpan').count()) await P.locator(`#inpEditSpan [data-span="${span}"]`).click()
  if (span === 'custom') { await P.locator('#inpEditStart').fill(f.start); await P.locator('#inpEditEnd').fill(f.end) }
  if (f.pic) await shot(S, f.pic)
  await P.locator('#inpEditSave').click()
  const nd = P.locator('[data-testid="docconf-nodoc"]')
  await nd.waitFor({ state: 'visible', timeout: 1500 }).then(() => nd.click(), () => {})
  await sleep(900)
  const after = await P.evaluate(() => window.INPUTS.map(r => ({ iid: String(r.iid), type: r.type, s: r.sTime, e: r.eTime, half: r.half, allday: r.allday })))
  return after.filter(r => !before.includes(r.iid))
}

export async function done(S) { await S.b.close().catch(() => {}) }
export function summary() {
  const f = results.filter(r => !r.ok)
  const s = `\n${results.length - f.length}/${results.length} PASS` + (f.length ? '\nFAILS:\n' + f.map(x => ` ${x.id} — ${x.what}`).join('\n') : '')
  console.log(s); appendFileSync(logf, s + '\n')
  /* a step that crashed left its browser open: end the run here so nothing is left running */
  setTimeout(() => finishWalk(f.length ? 1 : 0), 300)
}
export { writeFileSync }
