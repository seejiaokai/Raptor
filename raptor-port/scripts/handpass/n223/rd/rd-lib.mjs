// d-lib v1 (chat 223, walker D, 30 Nov 26) - the walk of S2 step U3 (Admin -> Users across squadrons), desktop.
// Brief: docs/superpowers/briefs/2026-11-30-msq-s2-u3-walk-brief.md; scenarios: ...-u3-scenarios.md (walker D's run).
// Built from scripts/handpass/n218/a/a-lib.mjs (main folder): sign-in, picture and pointer helpers. The app is the
// FROZEN build served at http://localhost:4748/ - never rebuilt here. A Chromium STARTED at 125% device scaling
// (--force-device-scale-factor=1.25 and deviceScaleFactor 1.25) on a 1536 x 864 window. Every world on real storage
// (no ?fresh=1), the real clock left running (no clock is installed). Every set-up through the app's own controls.
import { mkdirSync, existsSync, writeFileSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const { chromium } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const LAUNCH = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
export const URL_ = 'http://localhost:4748/'
export const BUNDLE = 'index-B-oKh8XS.js'
export const OUT = process.env.RD_OUT || resolve(ROOT, 'docs/img/handpass/2026-11-30-msq-s2-u3/rd'); mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n223-rd'); mkdirSync(TMP, { recursive: true })
export const VERSION = 'rd-lib v1 (re-walk, 30 Nov 26)'
const LOG = resolve(TMP, 'run-log.txt')
export function say(...a) { const s = a.join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
say(VERSION)

let browser = null
export async function launch() {
  if (!browser) browser = await chromium.launch({ ...LAUNCH, args: ['--force-device-scale-factor=1.25'] })
  return browser
}
export async function closeAll() { if (browser) await browser.close().catch(() => {}); browser = null }

export async function mk({ state = undefined, w = 1536, h = 864 } = {}) {
  const b = await launch()
  const ctx = await b.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: state, viewport: { width: w, height: h }, deviceScaleFactor: 1.25 })
  const page = await ctx.newPage()
  const s = { ctx, page, errs: [] }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say(m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say(t); s.errs.push(t) } })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say(t); s.errs.push(t) } })
  page.on('dialog', d => { say(`DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(URL_)
  await page.waitForSelector('#luser, #vWeek .day', { timeout: 30000, state: 'attached' })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  return s
}
export const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9', us9: 'us9', mako: 'x' }
export const WHO = { saber: 'ad', hunter: 'ad2', ranger: 'us', kestrel: 'ad9', osprey: 'us9', mako: 'mako' }
export async function signIn(s, u, p = PASS[u]) {
  const { page } = s
  if (WHO[u]) u = WHO[u], p = PASS[u]
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
  await page.waitForTimeout(900)
  s.who = u
}
export async function signOut(s) {
  const { page } = s
  // the sign-out control: try the known ids, then the badge menu
  for (const sel of ['#logout', '#logoutBtn', '#signOut', '[data-action="signout"]', 'button:has-text("Sign out")']) {
    const l = page.locator(sel).filter({ visible: true }).first()
    if (await l.count()) { await l.click(); await page.waitForSelector('#luser', { timeout: 15000 }); await page.waitForTimeout(400); return }
  }
  // fall back: open the role badge then press Sign out
  const b = page.locator('#roleBadge').first()
  if (await b.count()) { await b.click(); await page.waitForTimeout(300); const so = page.locator('text=Sign out').filter({ visible: true }).first(); if (await so.count()) { await so.click(); await page.waitForSelector('#luser', { timeout: 15000 }); await page.waitForTimeout(400); return } }
  throw new Error('no sign-out control found')
}
/* a reload: the sign-in does not outlive it in this build, so the same person signs in again */
export async function reload(s) {
  await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 30000 }); await s.page.waitForTimeout(500)
  if (await s.page.locator('#luser').count()) { const u = s.who; s.who = null; await signIn(s, u); return 'signed in again' }
  return 'still signed in'
}
export async function as(s, who) { if (s.who) await signOut(s); await signIn(s, who) }
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function hit(s, l, ms = 400) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await l.click({ timeout: 8000 })
  await s.page.waitForTimeout(ms)
}
/* a picture: cropped to a box (page viewport coordinates) or the whole screen */
export async function shot(s, name, clip = null) {
  const file = `${OUT}/${name}.png`
  if (clip) {
    const vp = s.page.viewportSize(); const x = Math.max(0, clip.x - 12), y = Math.max(0, clip.y - 12)
    const c = { x, y, width: Math.max(20, Math.min(vp.width, clip.x + clip.w + 12) - x), height: Math.max(20, Math.min(vp.height, clip.y + clip.h + 12) - y) }
    await s.page.screenshot({ path: file, clip: c })
  } else await s.page.screenshot({ path: file })
  return `${name}.png`
}
/* a picture of one element's area (scrolled into view first) */
export async function shotEl(s, name, sel, pad = 0) {
  const l = typeof sel === 'string' ? vis(s, sel).first() : sel
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await s.page.waitForTimeout(150)
  const r = await l.boundingBox()
  if (!r) return shot(s, name)
  return shot(s, name, { x: r.x - pad, y: r.y - pad, w: r.width + 2 * pad, h: r.height + 2 * pad })
}
export const barSq = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const m = [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark, #sqnMenuBtn')].find(shown)
  const t = m ? m.textContent.replace(/\s+/g, ' ').trim() : ''
  return (t.match(/\d{3}/) || [null])[0]
})
export const badge = s => s.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null)
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) { await hit(s, vis(s, `#topnav a[data-page="${name}"]`).first(), 900) }
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await s.page.waitForTimeout(600) }
  if (await vis(s, '.adm-back').count()) await hit(s, '.adm-back', 500)
  await hit(s, vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^' + label) }).first(), 800)
}
export async function pick(s, num) {
  await hit(s, '#sqnMenuBtn', 500)
  const row = vis(s, '#sqnMenu .sqm-row').filter({ has: s.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  await hit(s, row, 1000)
}
export const pickerOffers = async s => {
  if (!(await vis(s, '#sqnMenuBtn').count())) return ['(no picker: ' + (await barSq(s)) + ')']
  await hit(s, '#sqnMenuBtn', 500)
  const r = await s.page.evaluate(() => [...document.querySelectorAll('#sqnMenu .sqm-row')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.querySelector('.sqm-num')?.textContent.trim()))
  await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(300)
  if (await vis(s, '#sqnMenu .sqm-row').count()) { await s.page.mouse.click(5, 500); await s.page.waitForTimeout(300) }
  return r
}
/* the Users page as drawn: the fold headings, what is under each, the People rows, the counts */
export const usersNow = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const folds = [...document.querySelectorAll('[data-testid="acc-folds"] [data-fold]')].filter(shown).map(b => {
    const u = b.getAttribute('data-fold'), r = b.getBoundingClientRect()
    const list = document.querySelector(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"]`)
    const rows = list ? [...list.querySelectorAll('.acc-row')].filter(shown).map(x => ({ pid: x.dataset.person, text: t(x).slice(0, 140), open: !!x.querySelector('[data-testid="acc-sq"]') || x.classList.contains('open') })) : []
    return { unit: u, head: t(b), exp: b.getAttribute('aria-expanded'), y: Math.round(r.top), h: Math.round(r.height), x: Math.round(r.left), w: Math.round(r.width), rows }
  })
  const own = [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].filter(shown).map(x => ({ pid: x.dataset.person, name: t(x.querySelector('.acc-name')).slice(0, 60) }))
  const heads = [...document.querySelectorAll('#page-admin h2, #page-admin h3, #page-admin .acc-grp-h, #page-admin .acc-group-h')].filter(shown).map(t)
  const showing = [...document.querySelectorAll('#page-admin *')].filter(e => shown(e) && e.children.length === 0 && /^Showing \d+ of \d+/.test(t(e))).map(t)
  const filt = document.querySelector('#accFilterBtn, [data-testid="acc-filter"], button.acc-filter')
  return { folds, own, heads, showing, find: document.querySelector('#accFind')?.value ?? null, filter: filt ? t(filt) : null, scrollW: document.documentElement.scrollWidth, w: innerWidth }
})
export const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
export const want = k => !ONLY.length || ONLY.includes(k)
const ROWS = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: String(saw).replace(/\s+/g, ' ').slice(0, 6000), pics: [].concat(pics) }
  ROWS.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`)
  writeFileSync(resolve(TMP, `rows-${process.env.RUN || 'run'}.json`), JSON.stringify(ROWS, null, 1))
}
