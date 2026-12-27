// rw-lib v1 (chat 226, U4 re-walk after fix rounds 1-3, 1 Dec 26) - one fresh Opus re-walker. Brief:
// docs/superpowers/briefs/2026-12-01-msq-s2-u4-rewalk-brief.md. Copied from n226/d/d-lib.mjs (desktop: sign-in, the
// users-page map, pictures) and n226/p/p-lib.mjs + p-more.mjs (phone: WebKit, touch, the two pictures a tap).
// MODE=d: Chromium STARTED at 125% device scaling (--force-device-scale-factor=1.25, deviceScaleFactor 1.25), 1536 x 864.
// MODE=p: WebKit, 402 x 874, touch, isMobile, deviceScaleFactor 3; every tap: a picture ~40 ms after the lift, then the
// settled one. Every world on real storage (no ?fresh=1), the real clock left running, every set-up a press in the app.
// The build: this checkout's dist, served by the walker at http://localhost:4746/ (vite preview); BUNDLE names its file.
import { mkdirSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
export const MODE = process.env.MODE || 'd'
export const PHONE = MODE === 'p'
export const URL_ = 'http://localhost:4746/'
export const BUNDLE = process.env.BUNDLE
if (!BUNDLE) throw new Error('set BUNDLE to the served index-*.js name')
export const OUT = process.env.RW_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-01-msq-s2-u4/rw', MODE); mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n226-rw'); mkdirSync(TMP, { recursive: true })
export const VERSION = `n226 rw-lib v1 (1 Dec 26, U4 re-walk, mode ${MODE}, bundle ${BUNDLE} at :4746)`
const LOG = resolve(TMP, `run-log-${MODE}.txt`)
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
say(VERSION, new Date().toISOString())

let browser = null
export async function launch(kind = PHONE ? 'p' : 'd') {
  if (!browser) browser = kind === 'p' ? await webkit.launch() : await chromium.launch({ args: ['--force-device-scale-factor=1.25'] })
  return browser
}
export async function closeAll() { if (browser) await browser.close().catch(() => {}); browser = null }
export const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))

export async function mk({ state = undefined } = {}) {
  const b = await launch()
  const ctx = await b.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: state,
    ...(PHONE ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 }) })
  const page = await ctx.newPage()
  const s = { ctx, page, errs: [], who: null, n: 0 }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say('  !' + t); s.errs.push(t) } })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) } })
  page.on('requestfailed', r => { const t = `REQFAILED ${r.url().slice(0, 120)} ${r.failure()?.errorText || ''}`; say('  !' + t); s.errs.push(t) })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); s.errs.push('DIALOG ' + d.message().slice(0, 120)); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(URL_)
  await page.waitForSelector('#luser', { timeout: 30000, state: 'attached' })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the built bundle: ' + js)
  return s
}
export async function done(s) { await s.ctx.close().catch(() => {}) }
export const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9', us9: 'us9', mako: 'x' }
export const WHO = { saber: 'ad', hunter: 'ad2', ranger: 'us', kestrel: 'ad9', osprey: 'us9', mako: 'mako' }
const QUIET = '*{scroll-behavior:auto !important}'
export async function signIn(s, u) {
  const { page } = s
  if (WHO[u]) u = WHO[u]
  if (!(await page.locator('#luser:visible').count())) await page.goto(URL_)
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', PASS[u] ?? 'x')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day, #page-viewsched, #page-admin, #accForm', { state: 'attached', timeout: 30000 }).catch(() => {})
  await sleep(1200)
  await page.addStyleTag({ content: QUIET }).catch(() => {})
  s.who = u
  say('  signed in', u)
}
export async function signOut(s) {
  const p = s.page
  if (PHONE && !(await p.locator('#drawerLogout:visible').count()) && await p.locator('#burger:visible').count()) { await p.locator('#burger').tap(); await sleep(600) }
  const b = p.locator('#logout:visible, #drawerLogout:visible').first()
  if (await b.count()) { if (PHONE) await b.tap(); else await b.click() }
  else { const r = p.getByRole('button', { name: /sign out|log ?out/i }).filter({ visible: true }).first(); if (PHONE) await r.tap(); else await r.click() }
  await p.waitForSelector('#luser:visible', { timeout: 20000 }); await sleep(700)
  say('  signed out', s.who); s.who = null
}
export async function as(s, who) { if (s.who) await signOut(s); await signIn(s, who) }
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
const L = (s, t) => typeof t === 'string' ? vis(s, t).first() : t

/* pictures: viewport pictures, cropped to a clip in viewport coordinates when given */
export async function shot(s, name, clip = null) {
  const file = `${OUT}/${name}.png`
  const vp = s.page.viewportSize()
  const opt = { path: file, scale: 'css' }
  if (clip) {
    const x = Math.max(0, clip.x - 8), y = Math.max(0, clip.y - 8)
    const width = Math.min(vp.width, clip.x + clip.w + 8) - x, height = Math.min(vp.height, clip.y + clip.h + 8) - y
    if (width > 4 && height > 4) opt.clip = { x, y, width, height }
  }
  await s.page.screenshot(opt)
  return `${name}.png`
}
/* the users page's own band: from the top bar down to the last part drawn, within the screen */
export async function uclip(s) {
  return s.page.evaluate(() => {
    const shown = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
    const all = [...document.querySelectorAll('#accTop, #accAddBlock, #accWaitHead, #admWaiting, hr.adm-sep, #accNoMatch, .od-head, #accShowing, [data-testid="acc-groups"], #accArchived, #accArchToggle, #accArchList, [data-testid="acc-folds"]')].filter(shown)
    if (!all.length) return null
    const l = Math.min(...all.map(e => e.getBoundingClientRect().left)), r = Math.max(...all.map(e => e.getBoundingClientRect().right))
    const bot = Math.max(...all.map(e => e.getBoundingClientRect().bottom))
    return { x: Math.max(0, l - 12), y: 0, w: Math.min(innerWidth, r + 12) - Math.max(0, l - 12), h: Math.min(innerHeight, bot + 12) }
  })
}
export async function ushot(s, name) { return shot(s, name, await uclip(s)) }
/* the same, with a part brought into the middle of the screen first (its state is what the step asserted) */
export async function fshot(s, name, sel) {
  await s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); if (e) e.scrollIntoView({ block: 'center' }) }, sel)
  await sleep(150)
  return ushot(s, name)
}
/* a press: desktop a click and the settled picture; phone a tap, a picture ~40 ms after the lift (the finger's point
   left where it pressed), then the settled picture. Returns the picture names. */
export async function press(s, t, name, settle = 700) {
  const l = L(s, t)
  await l.scrollIntoViewIfNeeded().catch(() => {})
  const pics = []
  if (PHONE) {
    await l.tap({ timeout: 8000 })
    await sleep(40)
    pics.push(await shot(s, `${name}-tap`))
    await sleep(settle)
    pics.push(await ushot(s, name))
  } else {
    await l.click({ timeout: 8000 })
    await sleep(settle)
    pics.push(await ushot(s, name))
  }
  return pics
}
/* a press with no picture (set-up steps) */
export async function hit(s, t, ms = 500) {
  const l = L(s, t)
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (PHONE) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 })
  await sleep(ms)
}
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
async function openBurger(s) { if (PHONE && !(await s.page.locator('#drawerNav:visible').count())) await hit(s, '#burger', 700) }
async function closeBurger(s) { for (let i = 0; i < 3 && PHONE && await s.page.locator('#drawerNav:visible').count(); i++) { await s.page.touchscreen.tap(395, 700); await sleep(600) } }
export async function go(s, name) {
  if (PHONE) { await openBurger(s); await hit(s, `#drawerNav a[data-page="${name}"]`, 1200) }
  else await hit(s, `#topnav a[data-page="${name}"]`, 1000)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
export async function adminCat(s, label, pics = null) {
  if (await curPage(s) !== 'admin') await go(s, 'admin')
  if (await vis(s, '.adm-back').count()) { if (pics) pics.push(...await press(s, '.adm-back', pics.name + '-back', 600)); else await hit(s, '.adm-back', 600) }
  const c = vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^\\s*' + label) }).first()
  if (!(await c.count())) { say('  adminCat: none', label); return false }
  if (pics) pics.push(...await press(s, c, pics.name + '-' + label.toLowerCase(), 900)); else await hit(s, c, 900)
  return true
}
export const users = (s, pics) => adminCat(s, 'Users', pics)
export async function pick(s, num) {
  const p = s.page
  if (await p.locator('#sqnMenuBtn:visible').count()) await hit(s, '#sqnMenuBtn', 500)
  else { await openBurger(s); if (await p.locator('#drawerSqnBtn:visible').count() && !(await p.locator('#drawerSqnList:visible').count())) await hit(s, '#drawerSqnBtn', 500) }
  const row = p.locator('.sqm-row').filter({ visible: true }).filter({ has: p.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  if (!(await row.count())) { say('  pick: no row', num); return false }
  await hit(s, row, 1300)
  await closeBurger(s)
  return true
}

/* THE USERS PAGE, TOP TO BOTTOM (d-lib's map, unchanged): every visible part in document order, as tokens + boxes */
export const map = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width <= 1 || (r.height <= 1 && e.tagName !== 'HR') || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.opacity !== '0' && c.display !== 'none' }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const top = document.querySelector('#accTop')
  if (!top || !shown(top)) return { none: true, page: window.CURPAGE ?? null, toks: [], geo: [] }
  const root = top.parentElement
  const SEL = '#accTop, #accAddBlock, #accWaitHead, #admNoWaiting, #admWaiting .acc-row.req, hr.adm-sep, #accNoMatch, .od-head .adm-sub, #accShowing, .od-cols, .acc-row[data-person], #accArchToggle, [data-fold]'
  const items = [...root.querySelectorAll(SEL)].filter(e => !(e.closest('#accAddBlock') && e.id !== 'accAddBlock')).filter(e => !(e.closest('#admWaiting .acc-row.req') && !e.matches('.acc-row.req'))).filter(shown)
  const toks = [], geo = []
  for (const e of items) {
    const r = e.getBoundingClientRect()
    let k
    if (e.id === 'accTop') { const f = document.querySelector('#accFilter'); k = `TOP[${document.querySelector('#accFind')?.value ?? ''}|${t(f)}${f?.classList.contains('on') ? '*' : ''}]` }
    else if (e.id === 'accAddBlock') k = 'ADDFORM'
    else if (e.id === 'accWaitHead') k = 'WAITING'
    else if (e.id === 'admNoWaiting') k = 'NOWAIT'
    else if (e.matches('.acc-row.req')) k = 'REQ:' + t(e.querySelector('.acc-name')) + (e.querySelector('input,select') ? '(form)' : '')
    else if (e.matches('hr')) k = 'RULE'
    else if (e.id === 'accNoMatch') k = e.closest('#accList, [data-testid="acc-groups"]') ? 'NOMATCH(in-list)' : 'NOMATCH'
    else if (e.matches('.od-head .adm-sub')) k = 'HEAD:' + t(e)
    else if (e.id === 'accShowing') k = 'SHOWING:' + t(e)
    else if (e.matches('.od-cols')) k = 'COLS'
    else if (e.matches('.acc-row[data-person]')) {
      const nm = (e.querySelector('.acc-name')?.childNodes[0]?.textContent || t(e.querySelector('.acc-name'))).trim()
      const where = e.closest('#accArchList') ? 'a' : e.closest('[data-testid="acc-folds"]') ? 'f' : 'p'
      const ed = e.querySelector('.acc-edit')
      k = `${where}:${nm}${ed ? (ed.dataset.short === '1' ? '{open-short}' : '{open}') : ''}${e.classList.contains('acc-ring') ? '(ring)' : ''}`
    }
    else if (e.id === 'accArchToggle') k = 'ARCH:' + t(e)
    else if (e.matches('[data-fold]')) k = 'FOLD:' + t(e)
    toks.push(k); geo.push({ k, y: Math.round(r.top + scrollY), b: Math.round(r.bottom + scrollY), x: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) })
  }
  return { toks, geo, wide: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0, find: document.querySelector('#accFind')?.value ?? null, scrollY: Math.round(scrollY) }
})
export function compact(m) {
  if (!m || m.none) return '(no users page: ' + (m?.page ?? '?') + ')'
  const out = []
  for (const k of m.toks) {
    const mm = k.match(/^([pfa]):(.*)$/)
    const last = out[out.length - 1]
    if (mm && last && Array.isArray(last) && last[0] === mm[1]) last[1].push(mm[2])
    else if (mm) out.push([mm[1], [mm[2]]])
    else out.push(k)
  }
  return out.map(x => Array.isArray(x) ? (x[1].length > 8 ? `${x[0]}[${x[1].length} rows: ${x[1].slice(0, 2).join(',')}…${x[1].slice(-2).join(',')}${x[1].filter(r => /[{(]/.test(r)).map(r => ' *' + r).join('')}]` : `${x[0]}[${x[1].join(',')}]`) : x).join(' / ')
}
export const has = (m, re) => m.toks.some(k => re.test(k))
export const archTok = m => m.toks.find(k => k.startsWith('ARCH:')) ?? '(no Archived line)'

/* typing in the search the way a person does: the box pressed, what is there selected and deleted, the letters typed */
export async function find(s, str, ms = 500) {
  const box = vis(s, '#accFind').first()
  await box.scrollIntoViewIfNeeded().catch(() => {})
  if (PHONE) await box.tap(); else await box.click()
  await sleep(120)
  const cur = await box.inputValue()
  if (cur) { await s.page.keyboard.press(PHONE ? 'Meta+A' : 'Control+A').catch(() => {}); await s.page.keyboard.press('Control+A').catch(() => {}); await s.page.keyboard.press('Backspace'); await sleep(120) }
  for (let i = 0; i < 40 && (await box.inputValue()); i++) await s.page.keyboard.press('Backspace')
  if (str) await s.page.keyboard.type(str, { delay: 30 })
  await sleep(ms)
  return box.inputValue()
}
export const clearFind = s => find(s, '')
/* typing into any box: pressed, emptied by Backspace, typed */
export async function typeIn(s, sel, str) {
  const box = vis(s, sel).first()
  await box.scrollIntoViewIfNeeded().catch(() => {})
  if (PHONE) await box.tap(); else await box.click()
  await sleep(120)
  await s.page.keyboard.press('End').catch(() => {})
  for (let i = 0; i < 40 && (await box.inputValue()); i++) await s.page.keyboard.press('Backspace')
  await s.page.keyboard.type(str, { delay: 30 })
  await sleep(300)
  return box.inputValue()
}
export async function filterOpen(s) { if (!(await vis(s, '#accFilterPanel').count())) await hit(s, '#accFilter', 400) }
export async function filterClose(s) { if (await vis(s, '#accFilterPanel').count()) await hit(s, '#accFilter', 400) }
export const FB = s => s.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b ? b.textContent.replace(/\s+/g, ' ').trim() + (b.classList.contains('on') ? '*' : '') : null })

export const pidOf = (s, cs) => s.page.evaluate(cs => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); return r ? r.dataset.person : null }, cs)
export const peopleRow = pid => `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`
export const archRow = pid => `#accArchList .acc-row[data-person="${pid}"] .acc-tap`
export const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
/* the archived row's editor: whose, its callsign box, its post-in date */
export const arEd = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const ed = [...document.querySelectorAll('#page-admin .acc-edit[data-restoring]')].find(shown)
  if (!ed) return null
  const pi = document.querySelector('#accArPostIn')
  return { pid: ed.dataset.restoring, cs: document.querySelector('#accArCs')?.value ?? null, postIn: pi?.dataset.value ?? null, postInWords: pi ? pi.textContent.replace(/\s+/g, ' ').trim() : null, btns: [...ed.querySelectorAll('button')].filter(shown).map(b => b.id + '|' + b.textContent.replace(/\s+/g, ' ').trim()) }
})
export const anyEd = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  return [...document.querySelectorAll('#page-admin .acc-edit')].filter(shown).map(e => e.dataset.editing || e.dataset.restoring || e.dataset.approving || '?')
})
/* the note (toast): the words it shows now, '' when none */
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); const r = t.getBoundingClientRect(); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' || r.height < 1 ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
/* every note seen from now on: a watcher inside the page records each text the toast takes */
export async function watchNotes(s) {
  await s.page.evaluate(() => {
    window.__rwNotes = []
    const t = document.getElementById('toastEl')
    const rec = () => { const el = document.getElementById('toastEl'); if (!el) return; const c = getComputedStyle(el); const txt = el.textContent.replace(/\s+/g, ' ').trim(); if (txt && c.opacity !== '0' && c.display !== 'none' && c.visibility !== 'hidden') { const l = window.__rwNotes; if (l[l.length - 1] !== txt) l.push(txt) } }
    const mo = new MutationObserver(rec); mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] })
    window.__rwMo = mo; if (t) rec()
  })
}
export const notesSeen = async s => { const n = await s.page.evaluate(() => { const l = window.__rwNotes || []; window.__rwNotes = []; return l }); return n }
/* a Post in date picked in the app's own calendar: the box pressed, a day pressed, the calendar gone */
export async function pickDate(s, boxSel, name) {
  const pics = await press(s, boxSel, name + '-cal', 600)
  const before = await s.page.evaluate(sel => document.querySelector(sel)?.dataset.value ?? null, boxSel)
  const iso = await s.page.evaluate(before => {
    const days = [...document.querySelectorAll('.dcal button[data-iso], .dcal-card [data-iso]')].filter(b => !b.disabled && b.getBoundingClientRect().width > 1)
    const hitb = days.find(b => b.dataset.iso !== before && /-(1[0-9]|2[0-5])$/.test(b.dataset.iso)) || days.find(b => b.dataset.iso !== before)
    return hitb ? hitb.dataset.iso : null
  }, before)
  if (!iso) { say('  pickDate: no day'); await s.page.keyboard.press('Escape'); return { iso: null, pics } }
  pics.push(...await press(s, s.page.locator(`.dcal button[data-iso="${iso}"], .dcal-card [data-iso="${iso}"]`).filter({ visible: true }).first(), name + '-day', 600))
  const after = await s.page.evaluate(sel => document.querySelector(sel)?.dataset.value ?? null, boxSel)
  say('  picked date', iso, 'box now', after)
  return { iso, after, pics }
}

export const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
export const want = k => !ONLY.length || ONLY.includes(k)
const ROWS = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: String(typeof saw === 'string' ? saw : J(saw)).replace(/\s+/g, ' ').slice(0, 4000), pics: [].concat(pics).filter(Boolean) }
  ROWS.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`)
  writeFileSync(resolve(TMP, `rows-${MODE}-${process.env.RUN || 'run'}.json`), JSON.stringify(ROWS, null, 1))
  return r
}
