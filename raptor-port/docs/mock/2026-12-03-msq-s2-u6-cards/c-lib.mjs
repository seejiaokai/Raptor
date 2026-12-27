// c-lib - copied 3 Dec 26 from p0-lib (docs/mock/2026-12-03-msq-s2-u6-pass0) for U6's cards 70-73: the port 4761, the scratch folder .tmp/u6-cards, and his PC's pictures drawn at twice his 125% (the browser STARTED at 2.5, the window 1536x730 CSS px - the same layout, sharper) - nothing else changed.
// p0-lib - copied 3 Dec 26 from u6-lib (docs/mock/2026-12-02-msq-s2-u6-questions) for U6's Pass 0 measures: the bundle read from dist, the scratch folder .tmp/u6-p0, and world() given the Pass 0 sizes (desk = Chromium STARTED at 1.25 at 1536x730; phone/se/side WebKit; zoom as a viewport scaled); nothing else changed.
// u6-lib - copied 2 Dec 26 from u5-lib for U6's question drawings (chat 232's planner): the port, the bundle, the scratch folder and the desktop's picture density (2.5 = 125% at twice the size) changed, nothing else.
// u5-lib - copied 1 Dec 26 from u4-lib for U5's question drawings (chat 230). Was: u4-lib - copied 30 Nov 26 from n223/rp/rp-lib.mjs for U4's question drawings (chat 224); was: walker RP (phone) of chat 223's RE-WALK of U3 after fix round 2 (30 Nov 26). Brief: 2026-11-30-msq-s2-u3-rewalk-brief.md. Copied from n223/p/p-lib.mjs.
// docs/superpowers/briefs/2026-11-30-msq-s2-u3-walk-brief.md. The frozen build D:/wt/a223-u3/raptor-port/dist, served at
// http://localhost:4747 (bundle index-DJWfIlDG.js) - never rebuilt here. Built from n218/c/c-lib.mjs (sign-in, the
// squadron pick, the Admin sections, pictures) and n176/world.mjs (the world: 150 made, Mako added on 150's page).
// Every world is a fresh WebKit context on real storage (never ?fresh=1), phone 402x874, touch, Singapore time, the real
// clock. Nothing here writes stored data by hand: every set-up is a press.
import { mkdirSync, existsSync, appendFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
export const ORIGIN = 'http://localhost:4761'
export const BUNDLE = process.env.P_BUNDLE || (await import('node:fs')).readdirSync(resolve(ROOT, 'dist/assets')).find(f => /^index-.*.js$/.test(f))
export const OUT = process.env.P_OUT || HERE
export const TMP = resolve(ROOT, '.tmp/u6-cards')
export const DRAWTMP = TMP
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true })
const LOG = resolve(TMP, process.env.P_LOG || 'log.txt')
export const VERSION = 'u5-lib v1 (1 Dec 26, U5 drawings, bundle index-BgsJKOC5.js at :4746)'
export const PASS = { ad: 'a', us: 'us', ad2: 'a2', ad9: 'a9', us9: 'us9', mako: 'x' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey', mako: 'Mako' }
export const PID = { ad: 'stiff', us: 'bane', ad2: 'prowler', ad9: 'kes9', us9: 'osp9' }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const nrm = s => String(s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const FACT = (k, v) => say(`FACT ${k}=${JSON.stringify(v)}`)
say(VERSION, 'out', OUT)

const BR = {}
export async function closeAll() { for (const k of Object.keys(BR)) { await BR[k].close().catch(() => {}); delete BR[k] } }

/* PASS 0'S SIZES (the brief's §5 Pass 0): `desk` his PC — Chromium STARTED at 1.25 (--force-device-scale-factor, memory
   "His PC's display runs at 125%": an emulated picture scale hides faults), its window 1536x730 CSS px (the sweep's
   'desk'), no viewport emulation; `phone` his iPhone (WebKit 402x874, 3x, touch); `se` the shortest phone (375x667, 2x);
   `side` his phone on its side (874x402, wider than 820). `zoom` (phone sizes only): the page zoomed in Safari, drawn as a
   viewport `zoom` times smaller in CSS px at `zoom` times the density - the sweep's way for the desk sizes. */
const SIZES = { phone: [402, 874, 3], se: [375, 667, 2], side: [874, 402, 3] }
export async function world({ phone = true, state = undefined, size = phone ? 'phone' : 'desk', zoom = 1 } = {}) {
  const P = size === 'desk' ? 'desk' : 'wk'
  if (!BR[P]) BR[P] = size === 'desk'
    /* (P_DZ: his PC's browser zoomed — 0.67, 1.5, 2 — as the sweep's deskout / deskin: the scale times it, the window's
       CSS size divided by it) */
    ? await chromium.launch({ args: [`--force-device-scale-factor=${2.5 * (+process.env.P_DZ || 1)}`, `--window-size=${Math.round(1536 / (+process.env.P_DZ || 1))},${Math.round(730 / (+process.env.P_DZ || 1))}`] })
    : await webkit.launch()
  const sz = SIZES[size]
  const ctx = await BR[P].newContext({
    timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: state,
    ...(size === 'desk' ? { viewport: null }
      : { viewport: { width: Math.round(sz[0] / zoom), height: Math.round(sz[1] / zoom) }, deviceScaleFactor: sz[2] * zoom, isMobile: true, hasTouch: true }),
  })
  const page = await ctx.newPage()
  const w = { ctx, page, phone: size !== 'desk', size, zoom, P, errs: [], user: null }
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
export async function as(w, u) { if (w.user) await signOut(w); await signIn(w, u) }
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
  if (w.phone && await w.page.locator('#drawerNav:visible').count()) { await w.page.keyboard.press('Escape').catch(() => {}); await sleep(300); if (await w.page.locator('#drawerNav:visible').count()) await tap(w, '#burger', 500) }
  return r
}
export async function adminCat(w, label) {
  if (await curPage(w) !== 'admin') await go(w, 'admin')
  if (await w.page.locator('.adm-back:visible').count()) await tap(w, '.adm-back', 600)
  await tap(w, w.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + label) }).first(), 900)
}
export async function users(w) { await adminCat(w, 'Users') }
/* the squadron pick: desktop the top bar's button; phone the ☰ menu's squadron rows */
export async function pick(w, num) {
  const p = w.page
  if (await p.locator('#sqnMenuBtn:visible').count()) await tap(w, '#sqnMenuBtn', 500)
  else { await openBurger(w); if (await p.locator('#drawerSqnBtn:visible').count() && !(await p.locator('#drawerSqnList:visible').count())) await tap(w, '#drawerSqnBtn', 500) }
  const row = p.locator('.sqm-row').filter({ visible: true }).filter({ has: p.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  if (!(await row.count())) { say('  pick: no row for', num, 'offered', await offered(w)); return false }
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

/* pictures: <name>.png, cropped to a clip (page-viewport coordinates) when given */
export async function shot(w, name, clip = null) {
  const file = resolve(OUT, `${name}.png`)
  /* (his PC's size runs with no viewport emulation — the window's own size, read from the page) */
  const vp = w.page.viewportSize() || await w.page.evaluate(() => ({ width: innerWidth, height: innerHeight }))
  /* U4: the phone keeps its 3x density (the drawing guide: his iPhone's real density), the desktop 1x */
  const opt = { path: file, scale: 'device' }
  if (clip) {
    const x = Math.max(0, clip.x - 8), y = Math.max(0, clip.y - 8)
    const width = Math.min(vp.width, clip.x + clip.w + 8) - x, height = Math.min(vp.height, clip.y + clip.h + 8) - y
    if (width > 4 && height > 4) opt.clip = { x, y, width, height }
  }
  await w.page.screenshot(opt)
  return `${name}.png`
}
export const boxOf = (w, sel) => w.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }
}, sel)
/* a phone press (D1281): a picture within ~100ms of the lift, the finger's point the press point, then the settled one */
export async function press(w, t, name, settle = 800, clip = null) {
  const l = loc(w, t)
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await l.tap({ timeout: 8000 })
  await sleep(40)
  const a = await shot(w, name + '-tap', clip)
  await sleep(settle)
  const b = await shot(w, name, clip)
  return [a, b]
}
/* a finger on a greyed button: a touch at its middle (a locator tap refuses a disabled button) */
export async function pressAt(w, sel, name, settle = 700) {
  const l = loc(w, sel); await l.scrollIntoViewIfNeeded().catch(() => {})
  const b = await l.boundingBox(); await w.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await sleep(40); const a = await shot(w, name + '-tap'); await sleep(settle); return [a, await shot(w, name)]
}
/* the users page read: the people list, the folds, the archived fold, the open row */
export const usersRead = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const rowOf = r => ({ pid: r.dataset.person, name: t(r.querySelector('.acc-name')), sub: t(r.querySelector('.acc-sub')), open: !!r.querySelector('.acc-edit'), ring: r.classList.contains('acc-ring') })
  const people = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(shown).map(rowOf)
  const folds = [...document.querySelectorAll('#page-admin [data-testid="acc-folds"] [data-fold]')].filter(shown).map(b => ({ unit: b.dataset.fold, words: t(b), open: b.getAttribute('aria-expanded') === 'true', rows: [...(b.parentElement.querySelectorAll('.acc-row[data-person]'))].filter(shown).map(rowOf) }))
  const arch = document.querySelector('#accArchToggle')
  return {
    head: t([...document.querySelectorAll('#page-admin .od-head .adm-sub')].find(shown)),
    showing: t([...document.querySelectorAll('#page-admin .od-showing, #page-admin [data-testid="showing"]')].find(shown)),
    find: document.querySelector('#accFind')?.value ?? null,
    people, folds,
    arch: arch ? { words: t(arch), open: arch.getAttribute('aria-expanded') === 'true', rows: [...document.querySelectorAll('#accArchList .acc-row[data-person]')].filter(shown).map(rowOf) } : null,
    noMatch: shown(document.querySelector('#accNoMatch')) ? t(document.querySelector('#accNoMatch')) : null,
    wide: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0,
  }
})
/* the row open now: its words, its lines and buttons */
export const openRow = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(shown)
  if (!ed) return null
  const row = ed.closest('.acc-row')
  const lines = [...ed.querySelectorAll('[aria-label^="Access to "]')].filter(shown).map(g => ({ sq: g.getAttribute('aria-label').replace('Access to ', ''), btns: [...g.querySelectorAll('button[data-line]')].map(b => ({ v: b.dataset.line, pressed: b.getAttribute('aria-pressed'), disabled: b.disabled })) }))
  const btns = [...ed.querySelectorAll('button')].filter(shown).map(b => (b.id || '') + '|' + t(b) + (b.disabled ? '|off' : ''))
  const inputs = [...ed.querySelectorAll('input, select')].filter(shown).map(i => (i.id || i.tagName) + '=' + (i.value ?? '') + (i.disabled ? '|off' : ''))
  const notes = [...ed.querySelectorAll('.adm-note, .acc-note, .od-err, p')].filter(shown).map(t)
  return { pid: row?.dataset.person, short: ed.dataset.short === '1', unsaved: ed.dataset.unsaved === 'true', fold: row?.closest('[data-unit]')?.dataset.unit ?? null, inFold: !!row?.closest('[data-testid="acc-folds"]'), lines, btns, inputs, notes, text: t(ed).slice(0, 400) }
})
/* a man's row: on People (at 'people') or inside a fold (at the fold's unit id) */
export function rowSel(pid, where = 'people') {
  return where === 'people' ? `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`
    : `#page-admin [data-testid="acc-folds"] [data-unit="${where}"] .acc-row[data-person="${pid}"] .acc-tap`
}
export const foldSel = unit => `#page-admin [data-fold="${unit}"]`
export const foldUnit = (w, num) => w.page.evaluate(num => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim())); return b ? b.dataset.fold : null }, String(num))
export const pidOf = (w, cs) => w.page.evaluate(cs => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); return r ? r.dataset.person : null }, cs)
export const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
export async function typeFind(w, s) { const l = loc(w, '#accFind'); await l.tap(); await w.page.keyboard.type(s, { delay: 40 }); await sleep(500) }
export async function setFind(w, s) { await w.page.fill('#accFind', s); await sleep(500) }
/* the note */
export const noteNow = w => w.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
export const results = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: nrm(typeof saw === 'string' ? saw : JSON.stringify(saw)).slice(0, 1500), pics: [].concat(pics) }
  results.push(r)
  say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`)
  return r
}
export function dump(file) { writeFileSync(resolve(TMP, file), JSON.stringify(results, null, 1)) }
/* is the element under the top bar / pinned row? reads elementFromPoint at its middle */
export const inSight = (w, sel) => w.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return { found: false }
  const r = e.getBoundingClientRect()
  const x = r.left + Math.min(r.width / 2, 40), y = r.top + Math.min(r.height / 2, 14)
  const at = document.elementFromPoint(x, y)
  return { found: true, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, onScreen: r.top >= 0 && r.bottom <= innerHeight, hitSelf: !!(at && (e.contains(at) || at.contains(e))), hit: at ? (at.id || at.className || at.tagName).toString().slice(0, 60) : null }
}, sel)
