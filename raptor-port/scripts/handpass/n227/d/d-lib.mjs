// d-lib v2 (chat 227, walker D, 1 Dec 26) - the walk of D3004-D3007 (Admin -> Users: "Nobody matches." at the 18px gap;
// a bell tap on a man the Filter's ticks hide lets go of every tick), desktop. Brief:
// docs/superpowers/briefs/2026-12-01-msq-s2-d3004-walk-brief.md. Copied from chat 226's scripts/handpass/n226/d/d-lib.mjs
// (unchanged there). The app is the build raptor-port/dist of claude/msq-s2-d3004-227 (657ebbc24) served at
// http://localhost:4761/ - never rebuilt here. A Chromium STARTED
// at 125% device scaling (--force-device-scale-factor=1.25 and deviceScaleFactor 1.25) on a 1536 x 864 window. Every
// world on real storage (no ?fresh=1), the real clock left running. Every set-up through the app's own controls.
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const { chromium } = createRequire(resolve(ROOT, 'package.json'))('playwright')
export const URL_ = 'http://localhost:4761/'
export const BUNDLE = process.env.BUNDLE || 'index-Cf90xx2_.js'
export const OUT = process.env.D_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-01-msq-s2-d3004/d'); mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n227-d'); mkdirSync(TMP, { recursive: true })
export const VERSION = 'n227 d-lib v2 (1 Dec 26, D3004 walk, bundle ' + BUNDLE + ' at :4761)'
const LOG = resolve(TMP, 'run-log.txt')
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
say(VERSION, new Date().toISOString())

let browser = null
export async function launch() {
  if (!browser) browser = await chromium.launch({ args: ['--force-device-scale-factor=1.25'] })
  return browser
}
export async function closeAll() { if (browser) await browser.close().catch(() => {}); browser = null }

export async function mk({ state = undefined, w = 1536, h = 864 } = {}) {
  const b = await launch()
  const ctx = await b.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: state, viewport: { width: w, height: h }, deviceScaleFactor: 1.25 })
  const page = await ctx.newPage()
  const s = { ctx, page, errs: [], who: null }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say('  !' + t); s.errs.push(t) } })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) } })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(URL_)
  await page.waitForSelector('#luser, #vWeek .day', { timeout: 30000, state: 'attached' })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  return s
}
export async function done(s) { await s.ctx.close().catch(() => {}) }
export const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9', us9: 'us9', mako: 'x' }
export const WHO = { saber: 'ad', hunter: 'ad2', ranger: 'us', kestrel: 'ad9', osprey: 'us9', mako: 'mako' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey', mako: 'Mako' }
const QUIET = '*{scroll-behavior:auto !important}'
export async function signIn(s, u, p) {
  const { page } = s
  if (WHO[u]) u = WHO[u]
  p = p ?? PASS[u] ?? 'x'
  if (!(await page.locator('#luser:visible').count())) { await page.goto(URL_) }
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day, #accForm, #accessWaiting', { state: 'attached', timeout: 30000 }).catch(() => {})
  await page.waitForTimeout(1000)
  await page.addStyleTag({ content: QUIET }).catch(() => {})
  s.who = u
  say('  signed in', u, CS[u] || '')
}
export async function signOut(s) {
  const { page } = s
  for (const sel of ['#logout', '#logoutBtn', '#signOut', '[data-action="signout"]', 'button:has-text("Sign out")']) {
    const l = page.locator(sel).filter({ visible: true }).first()
    if (await l.count()) { await l.click(); await page.waitForSelector('#luser', { timeout: 15000 }); await page.waitForTimeout(500); s.who = null; return }
  }
  throw new Error('no sign-out control found')
}
export async function as(s, who) { if (s.who) await signOut(s); await signIn(s, who) }
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function hit(s, l, ms = 450) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await l.click({ timeout: 8000 })
  await s.page.waitForTimeout(ms)
}
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) {
  await hit(s, vis(s, `#topnav a[data-page="${name}"]`).first(), 900)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await s.page.waitForTimeout(500) }
  if (await vis(s, '.adm-back').count()) await hit(s, '.adm-back', 500)
  const c = vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^\\s*' + label) }).first()
  if (!(await c.count())) return false
  await hit(s, c, 800)
  return true
}
export const users = s => adminCat(s, 'Users')
export async function pick(s, num) {
  if (!(await vis(s, '#sqnMenuBtn').count())) { say('  pick: no picker'); return false }
  await hit(s, '#sqnMenuBtn', 500)
  const row = vis(s, '.sqm-row').filter({ has: s.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  if (!(await row.count())) { say('  pick: no row', num); await s.page.keyboard.press('Escape'); return false }
  await hit(s, row, 1200)
  say('  picked', num, 'bar', await barSq(s))
  return true
}
export const barSq = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const m = [...document.querySelectorAll('.topbar .mark, #sqnMenuBtn')].find(shown)
  const t = m ? m.textContent.replace(/\s+/g, ' ').trim() : ''
  return (t.match(/\d{3}/) || [null])[0]
})
export const badge = s => s.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null)

/* THE USERS PAGE, TOP TO BOTTOM: every visible part in document order, as a list of tokens - the walk's main read. */
export const map = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width <= 1 || (r.height <= 1 && e.tagName !== 'HR') || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.opacity !== '0' && c.display !== 'none' }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const top = document.querySelector('#accTop')
  if (!top || !shown(top)) return { none: true, page: window.CURPAGE ?? null }
  const root = top.parentElement
  const SEL = '#accTop, #accAddBlock, #accWaitHead, #admNoWaiting, #admWaiting .acc-row.req, hr.adm-sep, #accNoMatch, .od-head .adm-sub, #accShowing, .od-cols, .acc-row[data-person], #accArchToggle, [data-fold]'
  const items = [...root.querySelectorAll(SEL)].filter(e => !(e.closest('#accAddBlock') && e.id !== 'accAddBlock')).filter(e => !(e.closest('#admWaiting .acc-row.req') && !e.matches('.acc-row.req'))).filter(shown)
  const toks = [], geo = []
  for (const e of items) {
    const r = e.getBoundingClientRect()
    let k
    if (e.id === 'accTop') { const f = document.querySelector('#accFilter'); k = `TOP[${document.querySelector('#accFind')?.value ?? ''}|${t(f)}${f?.classList.contains('on') ? '*' : ''}|${shown(document.querySelector('#accAddOpen')) ? 'add' : 'noadd'}]` }
    else if (e.id === 'accAddBlock') k = 'ADDFORM'
    else if (e.id === 'accWaitHead') k = 'WAITING'
    else if (e.id === 'admNoWaiting') k = 'NOWAIT'
    else if (e.matches('.acc-row.req')) k = 'REQ:' + t(e.querySelector('.acc-name')) + (e.querySelector('input,select') ? '(form)' : '')
    else if (e.matches('hr')) k = 'RULE'
    else if (e.id === 'accNoMatch') k = e.closest('#accList') ? 'NOMATCH(in-list)' : 'NOMATCH'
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
/* a compact form: consecutive rows of one place joined */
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
  return out.map(x => Array.isArray(x) ? (x[1].length > 12 ? `${x[0]}[${x[1].length} rows: ${x[1].slice(0, 3).join(',')}…${x[1].slice(-2).join(',')}]` : `${x[0]}[${x[1].join(',')}]`) : x).join(' / ')
}
export const rowsIn = (m, where) => m.toks.filter(k => k.startsWith(where + ':')).map(k => k.slice(2).replace(/\{.*?\}|\(ring\)/g, ''))
export const has = (m, re) => m.toks.some(k => re.test(k))
export const count = (m, re) => m.toks.filter(k => re.test(k)).length

/* typing in the search the way a person does: a click in the box, select-all + Delete, the letters typed */
export async function find(s, str, ms = 450) {
  const box = vis(s, '#accFind').first()
  await box.click()
  await s.page.keyboard.press('Control+A'); await s.page.keyboard.press('Delete')
  if (str) await s.page.keyboard.type(str, { delay: 25 })
  await s.page.waitForTimeout(ms)
}
/* clearing by deleting the letters (D) */
export async function clearFind(s, ms = 450) {
  const box = vis(s, '#accFind').first()
  await box.click(); await s.page.keyboard.press('End')
  const v = await box.inputValue()
  for (let i = 0; i < v.length; i++) await s.page.keyboard.press('Backspace')
  await s.page.waitForTimeout(ms)
}
/* Filter: open the panel, press a tick, close by its button */
export async function filterOpen(s) { if (!(await vis(s, '#accFilterPanel').count())) await hit(s, '#accFilter', 300) }
export async function filterClose(s) { if (await vis(s, '#accFilterPanel').count()) await hit(s, '#accFilter', 300) }
export async function tick(s, g, v) {
  await filterOpen(s)
  const b = vis(s, `#accFilterPanel [data-ftick="${g}:${v}"]`).first()
  if (!(await b.count())) { say('  tick: none', g, v, await s.page.evaluate(() => [...document.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick))); return false }
  await hit(s, b, 300)
  await filterClose(s)
  return true
}
export async function clearTicks(s) {
  await filterOpen(s)
  const c = vis(s, '#accFilterClear').first()
  if (await c.count() && !(await c.isDisabled())) await hit(s, c, 300)
  else for (const t of await ticks(s)) await hit(s, vis(s, `#accFilterPanel [data-ftick="${t}"]`).first(), 250)
  await filterClose(s)
}
export const ticks = s => s.page.evaluate(() => [...document.querySelectorAll('[data-ftick][aria-pressed="true"]')].map(b => b.dataset.ftick))

/* rows: a man's row by callsign, on People ('p'), in a fold (the fold's squadron number), or Archived ('a') */
export async function rowTap(s, cs, where = 'p') {
  const sel = where === 'p' ? '#page-admin [data-testid="acc-groups"] .acc-row[data-person]'
    : where === 'a' ? '#accArchList .acc-row[data-person]'
    : '#page-admin [data-testid="acc-folds"] .acc-row[data-person]'
  const pid = await s.page.evaluate(({ sel, cs, where }) => {
    const rows = [...document.querySelectorAll(sel)].filter(r => { if (where === 'p' || where === 'a') return true; const b = r.closest('.od-arch')?.querySelector('[data-fold]'); return b && new RegExp('^[▸▾]\\s*' + where + '\\b').test(b.textContent.trim()) })
    const r = rows.find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)
    return r ? r.dataset.person : null
  }, { sel, cs, where: String(where) })
  if (!pid) { say('  rowTap: no row', cs, where); return null }
  const scope = where === 'p' ? '#page-admin [data-testid="acc-groups"]' : where === 'a' ? '#accArchList' : '#page-admin [data-testid="acc-folds"]'
  const b = vis(s, `${scope} .acc-row[data-person="${pid}"] .acc-tap`).first()
  if (await b.isDisabled()) { say('  rowTap: disabled (own row)', cs, where); return 'disabled' }
  await hit(s, b, 600)
  return pid
}
export async function foldTap(s, num, ms = 400) {
  const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + num + '\\b') }).first()
  if (!(await b.count())) { say('  foldTap: none', num); return false }
  await hit(s, b, ms); return true
}
export async function archTap(s, ms = 400) { if (!(await vis(s, '#accArchToggle').count())) { say('  archTap: none'); return false } await hit(s, '#accArchToggle', ms); return true }
export const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
export const openRow = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(shown)
  if (!ed) return null
  const row = ed.closest('.acc-row')
  const lines = [...ed.querySelectorAll('[aria-label^="Access to "]')].filter(shown).map(g => ({ sq: g.getAttribute('aria-label').replace('Access to ', ''), on: [...g.querySelectorAll('button[data-line]')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line ?? null }))
  const btns = [...ed.querySelectorAll('button')].filter(shown).map(b => (b.id || '') + '|' + t(b) + (b.disabled ? '|off' : ''))
  const inputs = [...ed.querySelectorAll('input, select')].filter(shown).map(i => (i.id || i.tagName) + '=' + (i.value ?? '') + (i.disabled ? '|off' : ''))
  return { pid: row?.dataset.person, name: (row?.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(), short: ed.dataset.short === '1', lines, btns, inputs, text: t(ed).slice(0, 500) }
})
/* the note (toast) */
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
export async function waitNote(s, ms = 2500) { const t0 = Date.now(); let n = ''; while (Date.now() - t0 < ms) { n = await noteNow(s); if (n) return n; await sleep(100) } return n }

/* pictures. pShot: the users panel from the top row to the last part shown (page coordinates, capped), so the picture
   carries the whole state; scrolls to the top first. shot: a viewport picture. */
export async function shot(s, name, clip = null) {
  const file = `${OUT}/${name}.png`
  if (clip) {
    const vp = s.page.viewportSize(); const x = Math.max(0, clip.x - 12), y = Math.max(0, clip.y - 12)
    const c = { x, y, width: Math.max(20, Math.min(vp.width, clip.x + clip.w + 12) - x), height: Math.max(20, Math.min(vp.height, clip.y + clip.h + 12) - y) }
    await s.page.screenshot({ path: file, clip: c })
  } else await s.page.screenshot({ path: file })
  return `${name}.png`
}
export async function pShot(s, name, { maxH = 1500, from = 'top', keepScroll = false } = {}) {
  if (!keepScroll) { await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(120) }
  const m = await map(s)
  if (m.none) return shot(s, name)
  const top = m.geo[0], last = m.geo.reduce((a, g) => Math.max(a, g.b), 0)
  const y0 = from === 'bar' ? 0 : Math.max(0, top.y - 14)
  const x0 = Math.max(0, top.x - 16), x1 = Math.min(1536, top.x + top.w + 16)
  const h = Math.min(maxH, last - y0 + 16)
  await s.page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true, clip: { x: x0, y: y0, width: x1 - x0, height: Math.max(40, h) } })
  return `${name}.png`
}
export async function shotEl(s, name, sel, pad = 8) {
  const l = typeof sel === 'string' ? vis(s, sel).first() : sel
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await s.page.waitForTimeout(150)
  const r = await l.boundingBox()
  if (!r) return shot(s, name)
  return shot(s, name, { x: r.x - pad, y: r.y - pad, w: r.width + 2 * pad, h: r.height + 2 * pad })
}
export const boxOf = (s, sel) => s.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left * 100) / 100, y: Math.round((r.top + scrollY) * 100) / 100, w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 }
}, sel)
export const topBoxes = async s => ({ find: await boxOf(s, '#accFind'), findWrap: await boxOf(s, '#accTop .od-find'), filter: await boxOf(s, '#accFilter'), add: await boxOf(s, '#accAddOpen') })
export const focusNow = s => s.page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.className || a.tagName).toString().slice(0, 60) + ':' + (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) : null })

/* a Post in date picked through the app's own calendar: the box pressed, a day pressed (iso, else the first other enabled
   day of the shown month); returns the box's words after */
export async function pickDate(s, boxSel, iso = null) {
  await hit(s, boxSel, 500)
  const want = iso ? vis(s, `.dcal button[data-iso="${iso}"]`) : null
  let d = want && await want.count() ? want.first() : null
  if (!d) {
    const isoAny = await s.page.evaluate(() => { const g = [...document.querySelectorAll('.dcal button[data-iso]')].filter(b => !b.disabled && !b.className.includes('is-sel') && !b.getAttribute('aria-selected')); return g.length ? g[Math.min(2, g.length - 1)].dataset.iso : null })
    if (!isoAny) { say('  pickDate: no day'); await s.page.keyboard.press('Escape'); return null }
    d = vis(s, `.dcal button[data-iso="${isoAny}"]`).first(); iso = isoAny
  }
  await d.click(); await s.page.waitForTimeout(400)
  const words = await s.page.evaluate(sel => document.querySelector(sel)?.textContent.replace(/\s+/g, ' ').trim(), boxSel)
  say('  picked date', iso, '->', words)
  return { iso, words }
}

export const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
export const want = k => !ONLY.length || ONLY.includes(k)
const ROWS = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: String(typeof saw === 'string' ? saw : J(saw)).replace(/\s+/g, ' ').slice(0, 6000), pics: [].concat(pics).filter(Boolean) }
  ROWS.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`)
  writeFileSync(resolve(TMP, `rows-${process.env.RUN || 'run'}.json`), JSON.stringify(ROWS, null, 1))
  return r
}
/* the expectation helper: compare a compact map with expected tokens */
export function expectToks(m, want) {
  const got = m.toks.map(k => k.replace(/^([pfa]):.*/, '$1'))
  /* collapse runs of rows */
  const g2 = []; for (const k of got) { if (/^[pfa]$/.test(k) && g2[g2.length - 1] === k) continue; g2.push(k) }
  return g2
}

/* ---- added in n227 (bell helpers copied from n226/d/d-s7.mjs): the bell, the ringed row, the Filter button ---- */
export const FB = s => s.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b ? b.textContent.trim() + (b.classList.contains('on') ? '*' : '') : null })
export const ringed = s => s.page.evaluate(() => {
  const r = [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].filter(e => e.getBoundingClientRect().height > 1)
  const bar = [...document.querySelectorAll('.topbar, header')].map(e => e.getBoundingClientRect()).filter(b => b.height > 0 && b.top <= 1).reduce((a, b) => Math.max(a, b.bottom), 0)
  return r.map(e => { const b = e.getBoundingClientRect(); const at = document.elementFromPoint(b.left + 30, b.top + Math.min(b.height / 2, 16)); const where = e.closest('#accArchList') ? 'archived' : e.closest('[data-testid="acc-folds"]') ? 'fold ' + (e.closest('.od-arch')?.querySelector('[data-fold]')?.textContent.trim() || '') : 'people'; return { name: e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), where, top: Math.round(b.top), bottom: Math.round(b.bottom), bar: Math.round(bar), vh: innerHeight, onScreen: b.top >= bar - 1 && b.bottom <= innerHeight, hitSelf: !!(at && e.contains(at)), open: !!e.querySelector('.acc-edit') } })
})
export async function bellOpen(s) { if (!(await vis(s, '[data-testid="bell-list"]').count())) await hit(s, '#notifyBell', 500) }
export async function bellClose(s) { if (await vis(s, '[data-testid="bell-list"]').count()) { await s.page.keyboard.press('Escape'); await sleep(300); if (await vis(s, '[data-testid="bell-list"]').count()) await hit(s, '#notifyBell', 300) } }
export const bellLines = async s => { await bellOpen(s); const r = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(b => ({ id: b.dataset.testid, t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) }))); await bellClose(s); return r }
/* tap a line by a pattern; dbl = two clicks quickly */
export async function bellTap(s, re, { wait = 1200, dbl = false } = {}) {
  await bellOpen(s)
  const l = vis(s, '[data-testid="bell-list"] .bl-line').filter({ hasText: re }).first()
  if (!(await l.count())) { say('  bellTap: none', String(re)); await bellClose(s); return null }
  const t = (await l.textContent()).replace(/\s+/g, ' ').trim()
  if (dbl) await l.dblclick(); else await l.click()
  await sleep(wait)
  return t
}
/* the six things after a landing (Fable's (a)-(f)): search words, Filter button, the panel's ticks, Showing line and
   heading, the ringed rows, the folds' state */
export async function six(s, { panel = true } = {}) {
  const m = await map(s)
  const ring = await ringed(s)
  const fb = await FB(s)
  let tk = null
  if (panel && !m.none) { const wasOpen = await vis(s, '#accFilterPanel').count(); await filterOpen(s); tk = await ticks(s); if (!wasOpen) await filterClose(s) }
  return { find: m.find, fb, ticks: tk, showing: m.toks?.find(k => k.startsWith('SHOWING:')) || null, head: m.toks?.find(k => k.startsWith('HEAD:')) || null, ring, folds: (m.toks || []).filter(k => /^FOLD:|^ARCH:/.test(k)), nomatch: (m.toks || []).filter(k => k.startsWith('NOMATCH')), m }
}
export const sixStr = x => `search "${x.find}"; ${x.fb}; ticks ${J(x.ticks)}; ${x.head} ${x.showing || '(no Showing)'}; ring ${J(x.ring.map(r => r.name + '@' + r.where + (r.onScreen ? '' : '(OFFSCREEN ' + r.top + '-' + r.bottom + ')') + (r.hitSelf ? '' : '(covered)') + (r.open ? '{open}' : '')))}; folds ${J(x.folds)}; ${x.nomatch.join(',')}`
