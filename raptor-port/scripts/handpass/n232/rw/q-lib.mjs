// q-lib - walker Q (phone, WebKit, touch, 402 wide) of chat 232's walk of S2 step U5 (2 Dec 26).
// Brief: docs/superpowers/briefs/2026-12-02-msq-s2-u5-walk-brief.md; scenarios 2026-12-02-msq-s2-u5-scenarios.md.
// Copied from docs/mock/2026-12-01-msq-s2-u5-questions/u5-lib.mjs (chat 230's kit), with the walk's port, bundle and
// folders, and a reader of the U5 groups (Outgoing, Incoming, "From other squadrons", "View only").
// The frozen build D:/wt/u5-dist-8aa2f12be (bundle index-B7GzD9Y1.js) served at http://localhost:4784 - never rebuilt.
// Every world is a fresh WebKit context on real storage (never ?fresh=1), phone 402x874, touch, Singapore time, the
// real clock. Nothing here writes stored data by hand: every set-up is a press.
import { mkdirSync, appendFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
export const ORIGIN = 'http://localhost:4785'
export const BUNDLE = 'index-BgsJKOC5.js'
export const OUT = process.env.Q_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-02-msq-s2-u5/rw/p')
export const TMP = resolve(ROOT, '.tmp/n232-rw/p')
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true })
const LOG = resolve(TMP, process.env.Q_LOG || 'log.txt')
export const VERSION = 'rw q-lib (2 Dec 26, U5 RE-WALK phone, bundle index-BgsJKOC5.js at :4785, copied from walker Q q-lib)'
export const PASS = { ad: 'a', us: 'us', ad2: 'a2', ad9: 'a9', us9: 'us9', mako: 'x' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey', mako: 'Mako' }
export const PID = { ad: 'stiff', us: 'bane', ad2: 'prowler', ad9: 'kes9', us9: 'osp9' }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const nrm = s => String(s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const FACT = (k, v) => say(`FACT ${k}=${JSON.stringify(v)}`)
say(VERSION, 'out', OUT)
export const TODAY = (() => { const sg = new Date(Date.now() + 8 * 3600e3); return sg.toISOString().slice(0, 10) })()
export const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }

const BR = {}
export async function closeAll() { for (const k of Object.keys(BR)) { await BR[k].close().catch(() => {}); delete BR[k] } }

export async function world({ phone = true, state = undefined, clock = null } = {}) {
  const P = phone ? 'p' : 'd'
  if (!BR[P]) BR[P] = phone ? await webkit.launch() : await chromium.launch()
  const ctx = await BR[P].newContext({
    timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: state,
    ...(phone ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
      : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 }),
  })
  if (clock) await ctx.clock.install({ time: clock })
  const page = await ctx.newPage()
  const w = { ctx, page, phone, P, errs: [], user: null }
  page.on('console', m => { if (m.type() === 'error') { w.errs.push('CONSOLE ' + m.text().slice(0, 200)); say('  !console', m.text().slice(0, 160)) } })
  page.on('pageerror', e => { w.errs.push('PAGEERROR ' + String(e).slice(0, 200)); say('  !pageerror', String(e).slice(0, 160)) })
  page.on('response', r => { if (r.status() >= 400) { w.errs.push('HTTP' + r.status() + ' ' + r.url().slice(0, 120)); say('  !http', r.status(), r.url().slice(0, 100)) } })
  page.on('dialog', d => { say('  DIALOG', d.type(), d.message()); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(ORIGIN + '/')
  await page.waitForSelector('#luser', { timeout: 20000 })
  const js = await page.evaluate(() => [...document.scripts].map(s => s.src).find(s => /index-/.test(s)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  return w
}
export async function close(w) { await w.ctx.close().catch(() => {}) }

const QUIET = '*{scroll-behavior:auto !important}'
export async function signIn(w, u, pass) {
  const p = w.page
  if (!(await p.locator('#luser:visible').count())) { await p.goto(ORIGIN + '/'); }
  await p.waitForSelector('#luser', { timeout: 20000 })
  await p.fill('#luser', u); await p.fill('#lpass', pass ?? PASS[u] ?? 'x')
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day, #page-viewsched, #page-admin', { state: 'attached', timeout: 30000 }).catch(() => {})
  await sleep(1200)
  await p.addStyleTag({ content: QUIET }).catch(() => {})
  w.user = u
  say('  signed in', u, CS[u] || '')
}
export async function signOut(w) {
  const p = w.page
  if (w.phone && !(await p.locator('#drawerLogout:visible').count()) && await p.locator('#burger:visible').count()) { await p.locator('#burger').tap(); await sleep(600) }
  const b = p.locator('#logout:visible, #drawerLogout:visible').first()
  if (await b.count()) { if (w.phone) await b.tap(); else await b.click() }
  else { const r = p.getByRole('button', { name: /sign out|log ?out/i }).filter({ visible: true }).first(); if (w.phone) await r.tap(); else await r.click() }
  await p.waitForSelector('#luser:visible', { timeout: 20000 }); await sleep(800)
  say('  signed out', w.user); w.user = null
}
export async function as(w, u, pass) { if (w.user) await signOut(w); await signIn(w, u, pass) }
export const loc = (w, t) => (typeof t === 'string' ? w.page.locator(t).filter({ visible: true }).first() : t)
export async function tap(w, t, ms = 500) { const l = loc(w, t); await l.scrollIntoViewIfNeeded().catch(() => {}); if (w.phone) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 }); await sleep(ms) }
export const curPage = w => w.page.evaluate(() => window.CURPAGE ?? null)
export async function openBurger(w) { if (w.phone && !(await w.page.locator('#drawerNav:visible').count())) { await tap(w, '#burger', 700) } }
export async function closeBurger(w) { for (let i = 0; i < 3 && w.phone && await w.page.locator('#drawerNav:visible').count(); i++) { await w.page.touchscreen.tap(395, 700); await sleep(600) } }
export async function go(w, name) {
  const p = w.page
  if (w.phone) { await openBurger(w); await tap(w, `#drawerNav a[data-page="${name}"]`, 1200) }
  else await tap(w, `#topnav a[data-page="${name}"]`, 1200)
  await p.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
export async function navPages(w) {
  await openBurger(w)
  const r = await w.page.evaluate(() => [...document.querySelectorAll('#drawerNav a[data-page], #topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page + ':' + a.textContent.trim()))
  if (w.phone && await w.page.locator('#drawerNav:visible').count()) { await closeBurger(w) }
  return r
}
export async function adminCats(w) {
  if (await curPage(w) !== 'admin') await go(w, 'admin')
  if (await w.page.locator('.adm-back:visible').count()) await tap(w, '.adm-back', 600)
  return w.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()))
}
export async function adminCat(w, label) {
  if (await curPage(w) !== 'admin') await go(w, 'admin')
  if (await w.page.locator('.adm-back:visible').count()) await tap(w, '.adm-back', 600)
  await tap(w, w.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + label) }).first(), 900)
}
export async function users(w) { await adminCat(w, 'Users'); await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200) }
/* the squadron pick: desktop the top bar's button; phone the ☰ menu's squadron rows */
export async function pick(w, num) {
  const p = w.page
  if (await p.locator('#sqnMenuBtn:visible').count()) await tap(w, '#sqnMenuBtn', 500)
  else { await openBurger(w); if (await p.locator('#drawerSqnBtn:visible').count() && !(await p.locator('#drawerSqnList:visible').count())) await tap(w, '#drawerSqnBtn', 500) }
  const row = p.locator('.sqm-row').filter({ visible: true }).filter({ has: p.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  if (!(await row.count())) { say('  pick: no row for', num, 'offered', await offered(w)); await closeBurger(w); return false }
  await tap(w, row, 1300)
  await closeBurger(w)
  say('  picked', num, 'bar', await barSq(w))
  return true
}
export const offered = w => w.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
export const barSq = w => w.page.evaluate(() => {
  const m = [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].find(e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 })
  return m ? m.textContent.replace(/\s+/g, ' ').trim() : null
})

/* pictures: <name>.png in OUT, css scale (402 wide) unless big; a clip in viewport coordinates */
let SUB = ''
export function folder(sub) { SUB = sub; mkdirSync(resolve(OUT, sub), { recursive: true }) }
export async function shot(w, name, clip = null, big = false) {
  const rel = (SUB ? SUB + '/' : '') + `${name}.png`
  const file = resolve(OUT, rel)
  const vp = w.page.viewportSize()
  const opt = { path: file, scale: big ? 'device' : 'css' }
  if (clip) {
    const x = Math.max(0, clip.x - 6), y = Math.max(0, clip.y - 6)
    const width = Math.min(vp.width, clip.x + clip.w + 6) - x, height = Math.min(vp.height, clip.y + clip.h + 6) - y
    if (width > 4 && height > 4) opt.clip = { x, y, width, height }
  }
  await w.page.screenshot(opt).catch(e => say('  shot failed', name, String(e).slice(0, 100)))
  return rel
}
/* a full-page picture clipped to a page-coordinate band (for "top to bottom" pictures) */
export async function pageShot(w, name, y0 = 0, y1 = null) {
  const rel = (SUB ? SUB + '/' : '') + `${name}.png`
  const H = await w.page.evaluate(() => document.documentElement.scrollHeight)
  const top = Math.max(0, y0), bot = Math.min(H, y1 ?? H)
  await w.page.screenshot({ path: resolve(OUT, rel), fullPage: true, scale: 'css', clip: { x: 0, y: top, width: 402, height: Math.max(20, bot - top) } }).catch(e => say('  pageShot failed', String(e).slice(0, 100)))
  return rel
}
export const boxOf = (w, sel) => w.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }
}, sel)
/* a phone press (D1281): a picture within ~100ms of the lift, the finger's point the press point, then the settled one */
export async function press(w, t, name, settle = 800, clip = null) {
  const l = loc(w, t)
  await l.scrollIntoViewIfNeeded().catch(() => {})
  const t0 = Date.now()
  await l.tap({ timeout: 8000 })
  const a = await shot(w, name + '-tap', clip)
  const ms = Date.now() - t0
  await sleep(settle)
  const b = await shot(w, name, clip)
  return [a, b, ms]
}
/* a finger at a point (no scroll first): the tap picture and the settled one */
export async function pressXY(w, x, y, name, settle = 800) {
  await w.page.touchscreen.tap(x, y)
  const a = await shot(w, name + '-tap')
  await sleep(settle)
  return [a, await shot(w, name)]
}
export async function pressAt(w, sel, name, settle = 700) {
  const l = loc(w, sel); await l.scrollIntoViewIfNeeded().catch(() => {})
  const b = await l.boundingBox(); await w.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  const a = await shot(w, name + '-tap'); await sleep(settle); return [a, await shot(w, name)]
}

/* THE PAGE, TOP TO BOTTOM (U5): every visible line of Admin -> Users in page order, with its place */
export const lay = w => w.page.evaluate(() => {
  const root = document.getElementById('accTop')?.parentElement
  if (!root) return { items: [], err: 'no #accTop' }
  const shown = e => { const r = e.getBoundingClientRect(); if (r.width <= 1 || r.height <= 0) return false; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') return false } return true }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const sy = scrollY
  const sel = '#accTop, #accAddBlock, h4.adm-sub, button.od-fold, #accViewToggle, #accArchToggle, [data-fold], hr.adm-sep, p.adm-note, .od-showing, [data-testid="showing"], .acc-row[data-person], #admWaiting .acc-row.req'
  const items = []
  for (const e of root.querySelectorAll(sel)) {
    if (!shown(e)) continue
    if (e.matches('h4.adm-sub') && e.querySelector('button.od-fold')) continue
    if (e.matches('p.adm-note') && e.closest('.acc-row, .acc-edit, #accAddBlock')) continue
    if (e.matches('h4.adm-sub') && e.closest('#accAddBlock')) continue
    const r = e.getBoundingClientRect()
    const it = { y: Math.round(r.top + sy), b: Math.round(r.bottom + sy), h: Math.round(r.height) }
    if (e.id === 'accTop') { it.k = 'TOP'; const a = document.getElementById('accAddOpen'); it.addFoot = a && shown(a) ? Math.round(a.getBoundingClientRect().bottom + sy) : null }
    else if (e.id === 'accAddBlock') it.k = 'ADDFORM'
    else if (e.matches('.acc-row.req')) { it.k = 'REQ'; it.t = t(e.querySelector('.acc-main')); it.req = e.dataset.req }
    else if (e.matches('.acc-row[data-person]')) {
      const g = e.closest('#accOutList') ? 'OUT' : e.closest('#accInList') ? 'IN' : e.closest('#accOtherList') ? 'OTH' : e.closest('#accViewList') ? 'VO'
        : e.closest('[data-testid="acc-groups"]') ? 'PEO' : e.closest('#accArchList') ? 'ARCH' : e.closest('[data-unit]') ? 'F' + (e.closest('[data-unit]').dataset.unit || '') : '?'
      const nm = e.querySelector('.acc-name')
      it.k = 'ROW'; it.g = g; it.pid = e.dataset.person
      it.name = nm ? t(nm.childNodes[0]) : ''
      it.sqn = t(e.querySelector('.acc-sqn')) || undefined
      it.sub = t(e.querySelector('.acc-sub')) || undefined
      it.tag = t(e.querySelector('.od-po')) || undefined
      it.open = !!e.querySelector('.acc-edit')
      it.ring = e.classList.contains('acc-ring') || undefined
      it.txt = t(e).slice(0, 160)
      it.h = Math.round(e.querySelector('.acc-tap')?.getBoundingClientRect().height ?? r.height)
    } else if (e.matches('hr')) it.k = 'RULE'
    else if (e.matches('p.adm-note')) { it.k = 'NOTE'; it.t = t(e); it.id = e.id || e.className }
    else if (e.matches('button.od-fold')) { it.k = 'GHEAD'; it.t = t(e); it.grp = e.dataset.group; it.open = e.getAttribute('aria-expanded') === 'true'; const h = e.closest('h4'); if (h) { const hr = h.getBoundingClientRect(); it.y = Math.round(hr.top + sy); it.b = Math.round(hr.bottom + sy); it.h = Math.round(hr.height) } }
    else if (e.id === 'accViewToggle') { it.k = 'VOPILL'; it.t = t(e); it.open = e.getAttribute('aria-expanded') === 'true' }
    else if (e.id === 'accArchToggle') { it.k = 'ARCH'; it.t = t(e); it.open = e.getAttribute('aria-expanded') === 'true' }
    else if (e.matches('[data-fold]')) { it.k = 'FOLD'; it.t = t(e); it.unit = e.dataset.fold; it.open = e.getAttribute('aria-expanded') === 'true' }
    else if (e.matches('h4.adm-sub')) { it.k = 'HEAD'; it.t = t(e) }
    else { it.k = 'OTHER'; it.t = t(e).slice(0, 80) }
    items.push(it)
  }
  const wide = document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0
  return { items, wide, find: document.getElementById('accFind')?.value ?? null, scrollY: sy }
})
/* the page as text, one line each */
export function layText(L) {
  return L.items.map(i => i.k === 'ROW' ? `  ${i.g}:${i.name}${i.sqn ? '[' + i.sqn + ']' : ''}${i.open ? '(OPEN)' : ''}${i.tag ? ' {' + i.tag + '}' : ''} ${i.sub ? '<' + i.sub + '>' : ''}`
    : i.k === 'TOP' ? `TOP(foot ${i.b}${i.addFoot ? ', add ' + i.addFoot : ''})` : i.k === 'RULE' ? '----' : `${i.k}${i.open === undefined ? '' : i.open ? '+' : '-'} "${i.t ?? ''}"`).join('\n')
}
export function laySay(tag, L) { say(`LAY ${tag}${L.wide ? ' WIDE ' + L.wide : ''} find=${JSON.stringify(L.find)}\n` + layText(L)) }
/* the short form: headings and rows grouped */
export function layShort(L) {
  const out = []; let cur = null
  for (const i of L.items) {
    if (i.k === 'ROW') { if (!cur || cur.g !== i.g) { cur = { g: i.g, n: [] }; out.push(cur) } cur.n.push(i.name + (i.open ? '*' : '')) }
    else { cur = null; if (i.k !== 'RULE' && i.k !== 'TOP') out.push((i.t ?? i.k)); else if (i.k === 'RULE') out.push('—') }
  }
  return out.map(x => typeof x === 'string' ? x : `${x.g}[${x.n.join(',')}]`).join(' | ')
}
/* the gap from the top row's foot (phone: the Add button's foot) to the first line under it */
export function firstGap(L) {
  const top = L.items.find(i => i.k === 'TOP'); if (!top) return null
  const foot = top.addFoot ?? top.b
  const nx = L.items.find(i => i.y >= foot - 1 && i.k !== 'TOP')
  return nx ? { gap: nx.y - foot, first: nx.k + ' ' + (nx.t ?? nx.name ?? '') } : null
}

/* the row open now: its words, its lines and buttons */
export const openRow = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(shown)
  if (!ed) return null
  const row = ed.closest('.acc-row')
  const lines = [...ed.querySelectorAll('[aria-label^="Access to "]')].filter(shown).map(g => ({ sq: g.getAttribute('aria-label').replace('Access to ', ''), btns: [...g.querySelectorAll('button[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + (b.disabled ? '(off)' : '')).join(' ') }))
  const btns = [...ed.querySelectorAll('button')].filter(shown).filter(b => !b.dataset.line).map(b => (b.id || '') + '|' + t(b) + (b.disabled ? '|off' : ''))
  const inputs = [...ed.querySelectorAll('input, select')].filter(shown).map(i => (i.id || i.tagName) + '=' + (i.value ?? '') + (i.disabled ? '|off' : ''))
  const notes = [...ed.querySelectorAll('.adm-note, .acc-note, .od-err')].filter(shown).map(t)
  const g = row?.closest('#accOutList') ? 'OUT' : row?.closest('#accInList') ? 'IN' : row?.closest('#accOtherList') ? 'OTH' : row?.closest('#accViewList') ? 'VO' : row?.closest('[data-testid="acc-groups"]') ? 'PEO' : row?.closest('#accArchList') ? 'ARCH' : 'F'
  return { pid: row?.dataset.person, g, lines, btns, inputs, notes }
})
export const rowIn = (pid, g) => {
  const L = { OUT: '#accOutList', IN: '#accInList', OTH: '#accOtherList', VO: '#accViewList', PEO: '#page-admin [data-testid="acc-groups"]', ARCH: '#accArchList' }[g]
  return `${L || `#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${g}"]`} .acc-row[data-person="${pid}"] .acc-tap`
}
export const GH = { OUT: '#accOutHead button.od-fold', IN: '#accInHead button.od-fold', OTH: '#accOtherHead button.od-fold', VO: '#accViewToggle', ARCH: '#accArchToggle' }
export const foldSel = unit => `#page-admin [data-fold="${unit}"]`
export const foldUnit = (w, num) => w.page.evaluate(num => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim())); return b ? b.dataset.fold : null }, String(num))
export const pidOf = (w, cs) => w.page.evaluate(cs => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); return r ? r.dataset.person : null }, cs)
export const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
export async function typeFind(w, s) { const l = loc(w, '#accFind'); await l.tap(); await w.page.keyboard.type(s, { delay: 40 }); await sleep(600) }
export async function clearFind(w) { const l = loc(w, '#accFind'); await l.tap(); await w.page.keyboard.press('Control+A').catch(() => {}); await w.page.fill('#accFind', ''); await sleep(600); await w.page.evaluate(() => document.activeElement?.blur?.()); await sleep(200) }
export async function setFind(w, s) { await w.page.fill('#accFind', s); await sleep(600); await w.page.evaluate(() => document.activeElement?.blur?.()); await sleep(200) }
/* the note */
export const noteNow = w => w.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
export const results = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: nrm(typeof saw === 'string' ? saw : JSON.stringify(saw)).slice(0, 1800), pics: [].concat(pics) }
  results.push(r)
  say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`)
  return r
}
export function dump(file) { writeFileSync(resolve(TMP, file), JSON.stringify(results, null, 1)) }
export const inSight = (w, sel) => w.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return { found: false }
  const r = e.getBoundingClientRect()
  const x = r.left + Math.min(r.width / 2, 40), y = r.top + Math.min(r.height / 2, 14)
  const at = document.elementFromPoint(x, y)
  return { found: true, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, onScreen: r.top >= 0 && r.bottom <= innerHeight, hitSelf: !!(at && (e.contains(at) || at.contains(e))) }
}, sel)
/* the app's one calendar opened from its box: step months forward until the day shows, then tap it */
export const TT = id => `[data-testid="${id}"]`
export const vis = (w, s) => w.page.locator(s).filter({ visible: true })
export async function pickDate(w, boxSel, iso) {
  await tap(w, boxSel, 600)
  for (let i = 0; i < 5; i++) {
    const d = vis(w, `.dcal-card [data-iso="${iso}"]`)
    if (await d.count()) { await tap(w, d.first(), 600); return true }
    const nx = vis(w, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!(await nx.count())) break
    await tap(w, nx.first(), 400)
  }
  say('  pickDate: no day', iso); return false
}
/* the Leave War's posting sheet: his cell today -> more -> Post out -> the outcome chip -> the date -> Post out */
export async function postOut(w, cs, outcome, iso, { confirm = true, picPre = null } = {}) {
  const P = w.page
  await go(w, 'leavewar'); await sleep(1500)
  if (await vis(w, TT('lw-tab-grid')).count()) await tap(w, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) await tap(w, TT('month-DEC'), 1200)
  if (!(await vis(w, cell).count())) return { ok: false, why: 'no cell' }
  await tap(w, cell, 800)
  await tap(w, TT('bid-more'), 500)
  await tap(w, TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) {
    const chip = vis(w, TT('po-' + o)).first()
    if (!(await chip.count())) continue
    const on = (await chip.getAttribute('aria-pressed')) === 'true'
    if (on !== (o === outcome)) await tap(w, chip, 400)
  }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(w, TT('po-date'), iso)
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  const line = nrm(await P.locator(TT('po-line')).first().innerText().catch(() => ''))
  const sheet = nrm(await P.locator('[role="dialog"]').filter({ visible: true }).last().innerText().catch(() => '')).slice(0, 400)
  let pre = null
  if (picPre) pre = await shot(w, picPre)
  if (!confirm) return { cs, outcome, d1, line, sheet, pre }
  await tap(w, TT('po-confirm'), 900)
  let delCard = null
  if (outcome === 'delete' && await vis(w, TT('po-delete-go')).count()) {
    delCard = nrm(await P.locator('[role="dialog"], [role="alertdialog"]').filter({ visible: true }).last().innerText().catch(() => '')).slice(0, 300)
    await tap(w, TT('po-delete-go'), 1200)
  }
  const note = await noteNow(w)
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, outcome, d1, ok: d1 === iso, line, note, delCard, pre }
  FACT('posted', r)
  return r
}
export const pidByName = pidOf
export async function archive(w, cs) {
  await users(w)
  const pid = await pidByName(w, cs)
  await tap(w, `#page-admin .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await tap(w, '#accEdArchive', 900)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  const note = await noteNow(w)
  await sleep(2500)
  return { pid, note }
}
export async function restoreFromArch(w, pid, iso) {
  if ((await w.page.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
  await tap(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 700)
  if (iso) await pickDate(w, '#accArPostIn', iso)
  await tap(w, '#accArRestore', 1200)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  return await noteNow(w)
}
/* a request through the sign-in screen: an unused sign-in, the request card, sign out */
export async function requestAccess(w, { login, cs, ini, seat = 'Pilot', cat = 'C', sqn = '149' }) {
  const p = w.page
  if (w.user) await signOut(w)
  await p.fill('#luser', login); await p.fill('#lpass', 'walk1234')
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#accForm', { timeout: 15000 }).catch(() => {})
  await sleep(600)
  if (await p.locator('#accSqn').count()) { const v = await p.evaluate(n => [...document.querySelector('#accSqn').options].find(o => o.textContent.trim() === n)?.value, sqn); await p.selectOption('#accSqn', v) }
  await p.fill('#accCs', cs); await p.fill('#accIni', ini)
  const sv = await p.evaluate(s => [...document.querySelector('#accSeat').options].find(o => o.textContent.toLowerCase().startsWith(s.toLowerCase()))?.value, seat)
  await p.selectOption('#accSeat', sv); await sleep(200)
  if (await p.locator('#accCat').count()) await p.selectOption('#accCat', cat).catch(() => {})
  await tap(w, '#accSend', 1200)
  const after = nrm(await p.locator('body').innerText()).slice(0, 200)
  if (await p.locator('#accOut:visible').count()) { await tap(w, '#accOut', 1200) }
  await p.waitForSelector('#luser:visible', { timeout: 15000 }).catch(() => {})
  FACT('requested', { login, cs, after })
  return after
}
export async function archiveRestore(w, cs, iso) { const a = await archive(w, cs); const n = await restoreFromArch(w, a.pid, iso); FACT('archRestore', { cs, a: a.note, r: n }); return n }
/* "+ Add a person" (no sign-in unless given) */
export async function addPerson(w, { cs, ini, seat = 'Pilot', cat = 'C', name = '', role = null, postIn = null, submit = true }) {
  const p = w.page
  await tap(w, '#accAddOpen', 700)
  await p.fill('#accAddCs', cs); await p.fill('#accAddIni', ini)
  const sv = await p.evaluate(s => [...document.querySelector('#accAddSeat').options].find(o => new RegExp('^' + s, 'i').test(o.textContent))?.value, seat)
  await p.selectOption('#accAddSeat', sv); await sleep(200)
  if (await p.locator('#accAddCat').count()) await p.selectOption('#accAddCat', cat).catch(() => {})
  if (name) { await p.fill('#accAddName', name); await sleep(300) }
  if (role) await p.selectOption('#accAddRole', { label: role })
  if (postIn) await pickDate(w, '#accAddPostIn', postIn)
  if (!submit) return null
  await tap(w, '#accAdd', 1200)
  const n = await noteNow(w)
  FACT('added', { cs, n })
  return n
}
