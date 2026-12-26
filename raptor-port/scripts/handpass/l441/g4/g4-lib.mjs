// sc-lib v1 (chat A278's helper, 5 Dec 26) - the walk of [USERS-SWITCH-CLEARS-FILTER], his D3315: on Admin -> Users
// every change of the squadron in view clears the Filter's ticks and the search. COPIED from
// scripts/handpass/n227/d/d-lib.mjs (chat 227's walk of D3004-D3007, the bell's landing - unchanged there) and the phone
// helpers of docs/mock/2026-12-04-users-switch-clears/sw-lib.mjs (the drawing's). Changed: every setting from the
// environment from the first line (walk-scripts.md §1); a phone mode (WebKit 402x874, 3x, touch); a press on the phone
// pictured within ~100ms of the lift and settled (D1281); a frame recorder for "no frame of the new squadron narrowed".
//   SC_ORIGIN  the frozen build's server (default http://localhost:4783/)
//   SC_DIST    the frozen folder; its index-*.js names the bundle every page must load (or SC_BUNDLE outright)
//   SC_OUT     the picture folder (default docs/img/handpass/2026-12-05-users-switch-clears/<SC_RUN>)
//   SC_RUN     the run's name (default 'run'); ONLY=<ids> a step filter (a filtered run writes to <out>/only-<ids>)
// Desktop: Chromium STARTED at 125% (his PC), a 1536x864 window. Phone: WebKit 402x874 at 3x, touch, iPhone-like.
// Every world on real storage in a fresh context (never ?fresh=1), Singapore time, the real clock left running unless a
// scenario installs one. Every set-up through the app's own controls; nothing written to storage by hand.
import { mkdirSync, writeFileSync, appendFileSync, readdirSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = process.cwd()
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
export const URL_ = (process.env.SC_ORIGIN || 'http://localhost:4783').replace(/\/?$/, '/')
const DIST = process.env.SC_DIST || null
export const BUNDLE = process.env.SC_BUNDLE || (DIST && existsSync(resolve(DIST, 'assets')) ? (readdirSync(resolve(DIST, 'assets')).find(f => /^index-.*\.js$/.test(f)) || '') : '')
if (!BUNDLE) throw new Error('sc-lib: name the frozen build - SC_DIST=<folder> or SC_BUNDLE=<index-....js>')
export const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
export const want = k => !ONLY.length || ONLY.includes(k)
export const RUN = process.env.SC_RUN || 'run'
const OUT0 = process.env.SC_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-05-users-switch-clears', RUN)
export const OUT = ONLY.length ? resolve(OUT0, 'only-' + ONLY.join('-')) : OUT0
/* one run, one folder (walk-scripts.md §5): an unfiltered run empties its own folder first, never a sibling's */
if (false && !ONLY.length && existsSync(OUT) && process.env.SC_KEEP !== '1') for (const f of readdirSync(OUT)) if (/\.png$/.test(f)) rmSync(resolve(OUT, f))
mkdirSync(OUT, { recursive: true })
export const TMP = OUT; mkdirSync(TMP, { recursive: true })
export const VERSION = `l441 g4-lib v1 (copy of n278 sc-lib v1) (5 Dec 26, D3315 walk, bundle ${BUNDLE} at ${URL_}, out ${OUT})`
const LOG = resolve(TMP, `log-${RUN}.txt`)
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
say(VERSION, new Date().toISOString())

const BR = {}
export async function closeAll() { for (const k of Object.keys(BR)) { await BR[k].close().catch(() => {}); delete BR[k] } }
/* a world: { phone } picks the device; { state } a saved world (made by the world script through the app's controls);
   { clock } a Date the page's clock starts at (left running) - only where a scenario names the day passing */
export async function mk({ phone = false, state = undefined, clock = null } = {}) {
  const P = phone ? 'p' : 'd'
  if (!BR[P]) BR[P] = phone ? await webkit.launch() : await chromium.launch({ args: ['--force-device-scale-factor=1.25'] })
  /* (v2, 5 Dec 26 - walker P's "Your access is suspended", reproduced by the host: Playwright's WebKit gives the FIRST
     context of a freshly launched browser only part of a storageState - 240 of the world's 384 keys, the accounts among
     the lost - the trap scripts/drawcheck/lib.mjs layWorld names. So a saved world is laid by an init script before the
     app's first script, as layWorld does, and its key count is asserted at the opening.) */
  const ctx = await BR[P].newContext({
    timezoneId: 'Asia/Singapore', locale: 'en-GB',
    ...(phone ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
      : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 }),
  })
  if (clock) { await ctx.clock.install({ time: clock }); say('  clock installed at', new Date(clock).toISOString()) }
  const origin = URL_.replace(/\/$/, '')
  const items = state ? (state.origins.find(o => o.origin === origin)?.localStorage || []) : null
  if (state && !items.length) throw new Error('sc-lib: the saved world holds nothing for ' + origin)
  if (items) await ctx.addInitScript(items => {
    if (sessionStorage.getItem('sc-laid')) return
    localStorage.clear(); for (const { name, value } of items) localStorage.setItem(name, value)
    sessionStorage.setItem('sc-laid', '1')
  }, items)
  const page = await ctx.newPage()
  const s = { ctx, page, phone, errs: [], who: null }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say('  !' + t); s.errs.push(t) } })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) } })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await ctx.route('**/*', async r=>{
    const u = new URL(r.request().url())
    if (u.origin !== origin) return r.abort()
    const file=resolve(DIST, u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1)))
    if(!file.startsWith(resolve(DIST)+String.fromCharCode(92)) || !existsSync(file))return r.fulfill({status:404,body:''})
    return r.fulfill({path:file})
  })
  await page.goto(URL_)
  await page.waitForSelector('#luser, #vWeek .day', { timeout: 30000, state: 'attached' })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  if (items) { const n = await page.evaluate(() => localStorage.length); if (n < items.length) throw new Error(`the saved world laid only ${n} of ${items.length} keys`) }
  return s
}
export async function done(s) { await s.ctx.close().catch(() => {}) }
export const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9', us9: 'us9', mako: 'x' }
export const WHO = { saber: 'ad', hunter: 'ad2', ranger: 'us', kestrel: 'ad9', osprey: 'us9', mako: 'mako' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey', mako: 'Mako' }
const QUIET = '*{scroll-behavior:auto !important}'

export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
/* a press the way the device makes it: a tap on the phone, a click on the desktop */
export async function hit(s, l, ms = 450) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (s.phone) {await l.tap({timeout:8000}); const name='phone-'+Date.now();await shot(s,name+'-lift');await sleep(620);await shot(s,name)} else await l.click({ timeout: 8000 })
  await s.page.waitForTimeout(ms)
}
/* a press pictured: on the phone a picture within ~100ms of the lift (the finger left where it pressed, D1281), then the
   settled one; on the desktop the settled one. Returns the picture names. */
export async function press(s, l, name, settle = 800) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (s.phone) { await l.tap({ timeout: 8000 });  const a = await shot(s, name + '-tap'); await sleep(settle); return [a, await shot(s, name)] }
  await l.click({ timeout: 8000 }); await sleep(settle); return [await shot(s, name)]
}
export async function signIn(s, u, p) {
  const { page } = s
  if (WHO[u]) u = WHO[u]
  p = p ?? PASS[u] ?? 'x'
  if (!(await page.locator('#luser:visible').count())) { await page.goto(URL_) }
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await hit(s, '#loginForm button[type=submit]', 0)
  await page.waitForSelector('#vWeek .day, #page-viewsched, #page-admin, #accForm, #accessWaiting', { state: 'attached', timeout: 30000 }).catch(() => {})
  await page.waitForTimeout(1100)
  await page.addStyleTag({ content: QUIET }).catch(() => {})
  s.who = u
  say('  signed in', u, CS[u] || '')
}
export async function openBurger(s) { if (s.phone && !(await vis(s, '#drawerNav').count()) && await vis(s, '#burger').count()) await hit(s, '#burger', 700) }
export async function closeBurger(s) { for (let i = 0; i < 3 && s.phone && await vis(s, '#drawerNav').count(); i++) { await s.page.touchscreen.tap(395, 700); await sleep(600) } }
export async function signOut(s) {
  const { page } = s
  if (s.phone) await openBurger(s)
  for (const sel of ['#logout', '#drawerLogout', '#logoutBtn', 'button:has-text("Sign out")']) {
    const l = page.locator(sel).filter({ visible: true }).first()
    if (await l.count()) { await hit(s, l, 0); await page.waitForSelector('#luser:visible', { timeout: 15000 }); await page.waitForTimeout(500); s.who = null; return }
  }
  throw new Error('no sign-out control found')
}
export async function as(s, who) { if (s.who) await signOut(s); await signIn(s, who) }
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) {
  if (s.phone) { await openBurger(s); await hit(s, vis(s, `#drawerNav a[data-page="${name}"]`).first(), 1100) }
  else await hit(s, vis(s, `#topnav a[data-page="${name}"]`).first(), 900)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
/* an Admin card: on the phone the list of cards first (its back button), then the card */
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await s.page.waitForTimeout(500) }
  if (await vis(s, '.adm-back').count()) await hit(s, '.adm-back', 500)
  const c = vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^\\s*' + label) }).first()
  if (!(await c.count())) { say('  adminCat: none', label); return false }
  await hit(s, c, 800)
  return true
}
export async function adminList(s) { if (await vis(s, '.adm-back').count()) await hit(s, '.adm-back', 600) }
export const users = s => adminCat(s, 'Users')
/* the squadron picker: the desktop's top-bar button; the phone's ☰ menu, its squadron button, a row */
/* (n278: the phone draws BOTH - the top bar's squadron button and the ☰ menu's squadron list; the phone goes by the ☰
   menu unless a step asks for the bar, `via: 'bar'`; the desktop by the bar) */
export async function openPicker(s, via = null) {
  via = via || (s.phone ? 'drawer' : 'bar')
  if (via === 'bar' && await vis(s, '#sqnMenuBtn').count()) { await hit(s, '#sqnMenuBtn', 500); return 'bar' }
  await openBurger(s)
  if (await vis(s, '#drawerSqnBtn').count() && !(await vis(s, '#drawerSqnList').count())) await hit(s, '#drawerSqnBtn', 500)
  return (await vis(s, '#drawerSqnList').count()) ? 'drawer' : null
}
export const pickRow = (s, num) => vis(s, '.sqm-row').filter({ has: s.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
export async function pick(s, num, { settle = 1200, name = null, via = null } = {}) {
  const how = await openPicker(s, via)
  if (!how) { say('  pick: no picker'); return false }
  const row = pickRow(s, num)
  if (!(await row.count())) { say('  pick: no row', num, J(await offered(s))); await s.page.keyboard.press('Escape').catch(() => {}); await closeBurger(s); return false }
  if (name) await press(s, row, name, settle); else await hit(s, row, settle)
  await closeBurger(s)
  say('  picked', num, 'by', how, 'bar', await barSq(s))
  return true
}
export const offered = s => s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
export const barSq = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const m = [...document.querySelectorAll('#sqnMenuBtn, .topbar .mark, .drawer-sqn .mark, #drawerSqnBtn')].find(shown)
  const t = m ? m.textContent.replace(/\s+/g, ' ').trim() : ''
  return (t.match(/\d{3}/) || [null])[0]
})
export const badge = s => s.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null)

/* THE USERS PAGE, TOP TO BOTTOM: every visible part in document order, as a list of tokens - the walk's main read
   (d-lib's, unchanged). */
export const map = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width <= 1 || (r.height <= 1 && e.tagName !== 'HR') || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.opacity !== '0' && c.display !== 'none' }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const top = document.querySelector('#accTop')
  /* (n278: on a phone the top row is `display: contents` - no box of its own - so it counts as shown when a part of it is) */
  if (!top || !(shown(top) || [...top.children].some(shown))) return { none: true, page: window.CURPAGE ?? null }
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

/* typing in the search the way a person does: a press in the box, select-all + Delete, the letters typed */
export async function find(s, str, ms = 450) {
  const box = vis(s, '#accFind').first()
  if (s.phone) await box.tap(); else await box.click()
  await s.page.keyboard.press(s.phone ? 'Meta+A' : 'Control+A').catch(() => {}); await s.page.keyboard.press('Delete')
  if (await box.inputValue()) await box.fill('')
  if (str) await s.page.keyboard.type(str, { delay: 35 })
  await s.page.waitForTimeout(ms)
}
export const blur = s => s.page.evaluate(() => document.activeElement?.blur?.())
/* the Filter: open the panel, press a tick, close by its button */
export async function filterOpen(s) { if (!(await vis(s, '#accFilterPanel').count())) await hit(s, '#accFilter', 350) }
export async function filterClose(s) { if (await vis(s, '#accFilterPanel').count()) await hit(s, '#accFilter', 350) }
export async function tick(s, key, { keepOpen = false } = {}) {
  await filterOpen(s)
  const b = vis(s, `#accFilterPanel [data-ftick="${key}"]`).first()
  if (!(await b.count())) { say('  tick: none', key, await s.page.evaluate(() => [...document.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick))); await filterClose(s); return false }
  await hit(s, b, 300)
  if (!keepOpen) await filterClose(s)
  return true
}
export const ticks = s => s.page.evaluate(() => [...document.querySelectorAll('[data-ftick][aria-pressed="true"]')].map(b => b.dataset.ftick))
export const chips = s => s.page.evaluate(() => [...document.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick))
/* what the Filter button says (lit: a trailing *), read off the drawn button */
export const FB = s => s.page.evaluate(() => { const b = [...document.querySelectorAll('#accFilter')].find(e => e.getBoundingClientRect().width > 1); return b ? b.textContent.replace(/\s+/g, ' ').trim() + (b.classList.contains('on') ? '*' : '') : null })
export const findVal = s => s.page.evaluate(() => { const b = [...document.querySelectorAll('#accFind')].find(e => e.getBoundingClientRect().width > 1); return b ? b.value : null })
export const showing = s => s.page.evaluate(() => { const e = [...document.querySelectorAll('#accShowing')].find(e => e.getBoundingClientRect().height > 1); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null })
export const panelOpen = s => s.page.evaluate(() => !!([...document.querySelectorAll('#accFilterPanel')].find(e => e.getBoundingClientRect().height > 1)))
export const lit = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on, .od-jumps > button.od-jump.on, .od-jumps [data-jump].on')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump || b.textContent.trim()))
/* the page's state in one read: the squadron in the bar, the page, the top row, the list */
export async function state(s) {
  const m = await map(s)
  return { bar: await barSq(s), page: await curPage(s), fb: await FB(s), find: await findVal(s), showing: await showing(s), panel: await panelOpen(s), lit: await lit(s), scrollY: await s.page.evaluate(() => Math.round(scrollY)), people: m.none ? null : rowsIn(m, 'p').length, head: m.none ? null : (m.toks.find(k => k.startsWith('HEAD:')) || null), nomatch: m.none ? [] : m.toks.filter(k => k.startsWith('NOMATCH')), open: m.none ? [] : m.toks.filter(k => /\{open/.test(k)), ring: m.none ? [] : m.toks.filter(k => /\(ring\)/.test(k)), add: m.none ? null : m.toks.includes('ADDFORM'), m }
}
export const stStr = x => `bar ${x.bar} · page ${x.page} · button "${x.fb}" · search "${x.find}" · ${x.showing ? 'Showing "' + x.showing + '"' : 'no Showing line'} · panel ${x.panel ? 'open' : 'shut'} · ${x.head} · People rows ${x.people} · lit ${J(x.lit)} · y ${x.scrollY}${x.nomatch.length ? ' · ' + x.nomatch.join(',') : ''}${x.open.length ? ' · open ' + x.open.join(',') : ''}${x.ring.length ? ' · ring ' + x.ring.join(',') : ''}${x.add ? ' · ADD FORM' : ''}`
/* WHOLE: the Filter reads "Filter", not lit; the search empty; no Showing line; no "Nobody matches." (the drawing's 3, 6) */
export const isWhole = x => x.fb === 'Filter' && x.find === '' && !x.showing && !x.nomatch.length
export const isNarrowed = (x, fb, f) => x.fb === fb + '*' && x.find === f

/* rows: a man's row by callsign, on People ('p'), in a fold (the fold's squadron number), or Archived ('a'), or
   anywhere drawn on the page ('any' - n278: "From other squadrons" stands outside the groups' box) */
export async function rowTap(s, cs, where = 'p') {
  if (where === 'any') {
    const pid = await s.page.evaluate(cs => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); return r ? r.dataset.person : null }, cs)
    if (!pid) { say('  rowTap: no row', cs, where); return null }
    const b = vis(s, `#page-admin .acc-row[data-person="${pid}"] .acc-tap`).first()
    if (await b.isDisabled()) { say('  rowTap: disabled (own row)', cs, where); return 'disabled' }
    await hit(s, b, 600); return pid
  }
  const sel = where === 'p' ? '#page-admin [data-testid="acc-groups"] .acc-row[data-person]'
    : where === 'a' ? '#accArchList .acc-row[data-person]'
    : '#page-admin [data-testid="acc-folds"] .acc-row[data-person]'
  const pid = await s.page.evaluate(({ sel, cs, where }) => {
    const rows = [...document.querySelectorAll(sel)].filter(r => r.getBoundingClientRect().height > 1).filter(r => { if (where === 'p' || where === 'a' || where === 'f') return true; const b = r.closest('.od-arch')?.querySelector('[data-fold]'); return b && new RegExp('^[▸▾]\\s*' + where + '\\b').test(b.textContent.trim()) })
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
export async function foldTap(s, label, ms = 400) {
  const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + label) }).first()
  if (!(await b.count())) { say('  foldTap: none', label); return false }
  await hit(s, b, ms); return true
}
export const folds = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold], #accArchToggle, #accViewToggle')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) + (b.getAttribute('aria-expanded') === 'true' ? ' (open)' : ' (shut)')))
export const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
export const openRow = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(shown)
  if (!ed) return null
  const row = ed.closest('.acc-row')
  const lines = [...ed.querySelectorAll('[aria-label^="Access to "]')].filter(shown).map(g => ({ sq: g.getAttribute('aria-label').replace('Access to ', ''), on: [...g.querySelectorAll('button[data-line]')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line ?? null }))
  const btns = [...ed.querySelectorAll('button')].filter(shown).map(b => (b.id || '') + '|' + t(b) + (b.disabled ? '|off' : ''))
  return { pid: row?.dataset.person, name: (row?.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(), short: ed.dataset.short === '1', unsaved: ed.dataset.unsaved === 'true', lines, btns, text: t(ed).slice(0, 400) }
})
export async function setLines(s, cs, want, where = 'p') {
  const pid = await rowTap(s, cs, where)
  for (const [num, v] of Object.entries(want)) {
    const b = vis(s, lineBtn(num, v)).first()
    if (!(await b.count())) { say('  no line', num, v, 'for', cs); continue }
    if ((await b.getAttribute('aria-pressed')) !== 'true') await hit(s, b, 300)
  }
  await hit(s, '#accEdSave', 300)
  const n = await waitNote(s); say('  set', cs, J(want), 'note', n); await sleep(600)
  return pid
}
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
export async function waitNote(s, ms = 2500) { const t0 = Date.now(); let n = ''; while (Date.now() - t0 < ms) { n = await noteNow(s); if (n) return n; await sleep(100) } return n }

/* the bell (d-lib's): open, its lines, a tap on a line by a pattern */
export const ringed = s => s.page.evaluate(() => {
  const r = [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].filter(e => e.getBoundingClientRect().height > 1)
  const bar = [...document.querySelectorAll('.topbar, header')].map(e => e.getBoundingClientRect()).filter(b => b.height > 0 && b.top <= 1).reduce((a, b) => Math.max(a, b.bottom), 0)
  return r.map(e => { const b = e.getBoundingClientRect(); const at = document.elementFromPoint(b.left + 30, b.top + Math.min(b.height / 2, 16)); const where = e.closest('#accArchList') ? 'archived' : e.closest('[data-testid="acc-folds"]') ? 'fold ' + (e.closest('.od-arch')?.querySelector('[data-fold]')?.textContent.trim() || '') : 'people'; return { name: e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), where, top: Math.round(b.top), bottom: Math.round(b.bottom), bar: Math.round(bar), vh: innerHeight, onScreen: b.top >= bar - 1 && b.bottom <= innerHeight, hitSelf: !!(at && e.contains(at)), open: !!e.querySelector('.acc-edit') } })
})
export async function bellOpen(s) { if (!(await vis(s, '[data-testid="bell-list"]').count())) await hit(s, '#notifyBell', 600) }
export async function bellClose(s) { if (await vis(s, '[data-testid="bell-list"]').count()) { await s.page.keyboard.press('Escape'); await sleep(300); if (await vis(s, '[data-testid="bell-list"]').count()) await hit(s, '#notifyBell', 300) } }
export const bellLines = async s => { await bellOpen(s); const r = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(b => ({ id: b.dataset.testid, t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) }))); await bellClose(s); return r }
export async function bellTap(s, re, { wait = 1200, name = null } = {}) {
  await bellOpen(s)
  const l = vis(s, '[data-testid="bell-list"] .bl-line').filter({ hasText: re }).first()
  if (!(await l.count())) { say('  bellTap: none', String(re), J((await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 90)))))); await bellClose(s); return null }
  const t = (await l.textContent()).replace(/\s+/g, ' ').trim()
  if (name) await press(s, l, name, wait); else await hit(s, l, wait)
  return t
}

/* THE FRAME RECORDER (lessons 22, 30): from before a press until it settles, every animation frame and every change of
   the page writes one line - the squadron in the bar, the Filter button's words, the search's value, whether a Showing
   line is drawn, the People rows' first three and their count. Read after: any frame of the NEW squadron's list (its
   rows) drawn with a tick or a search on it is a FAIL. */
export const recStart = s => s.page.evaluate(() => {
  const log = []
  const read = (why) => {
    const shown = e => !!e && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1
    const b = [...document.querySelectorAll('#accFilter')].find(shown)
    const f = [...document.querySelectorAll('#accFind')].find(shown)
    const rows = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(shown).map(r => r.dataset.person)
    const bar = [...document.querySelectorAll('#sqnMenuBtn, .topbar .mark, .drawer-sqn .mark, #drawerSqnBtn')].find(shown)
    const e = { t: Math.round(performance.now()), why, bar: ((bar?.textContent || '').match(/\d{3}/) || [null])[0], fb: b ? b.textContent.replace(/\s+/g, ' ').trim() + (b.classList.contains('on') ? '*' : '') : null, find: f ? f.value : null, showing: !![...document.querySelectorAll('#accShowing')].find(shown), n: rows.length, rows: rows.slice(0, 4).join(',') }
    const last = log[log.length - 1]
    if (!last || last.bar !== e.bar || last.fb !== e.fb || last.find !== e.find || last.showing !== e.showing || last.n !== e.n || last.rows !== e.rows) log.push(e)
  }
  const mo = new MutationObserver(() => read('mut')); mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true })
  let on = true; const raf = () => { if (!on) return; read('raf'); requestAnimationFrame(raf) }; requestAnimationFrame(raf)
  read('start')
  window.__screc = { log, stop: () => { on = false; mo.disconnect(); return log } }
})
export const recStop = s => s.page.evaluate(() => window.__screc ? window.__screc.stop() : [])
/* judge a record: `rowsNew` the new squadron's People ids (read whole after); a frame counts as the new squadron's when
   any of its first rows is one of them and none of the old's */
export function recJudge(log, rowsOld, rowsNew) {
  const isNew = e => { const r = e.rows ? e.rows.split(',') : []; return r.length > 0 && r.some(p => rowsNew.includes(p)) && !r.some(p => rowsOld.includes(p) && !rowsNew.includes(p)) }
  const bad = log.filter(e => isNew(e) && (e.fb !== 'Filter' || (e.find ?? '') !== '' || e.showing))
  return { frames: log.length, newFrames: log.filter(isNew).length, bad }
}

/* pictures */
export async function shot(s, name, clip = null) {
  const file = `${OUT}/${name}.png`
  if (clip) {
    const vp = s.page.viewportSize(); const x = Math.max(0, clip.x - 12), y = Math.max(0, clip.y - 12)
    const c = { x, y, width: Math.max(20, Math.min(vp.width, clip.x + clip.w + 12) - x), height: Math.max(20, Math.min(vp.height, clip.y + clip.h + 12) - y) }
    await s.page.screenshot({ path: file, clip: c })
  } else await s.page.screenshot({ path: file })
  return `${name}.png`
}
/* the top of the page (the bar through the first rows), after the page is at its top - as the drawing frames it */
export async function topShot(s, name) {
  await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(150)
  const vp = s.page.viewportSize()
  return shot(s, name, { x: 0, y: 0, w: vp.width, h: Math.min(s.phone ? 700 : 640, vp.height) })
}
export const boxOf = (s, sel) => s.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left * 100) / 100, y: Math.round(r.top * 100) / 100, w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 }
}, sel)
export const topBoxes = async s => ({ find: await boxOf(s, '#accFind'), filter: await boxOf(s, '#accFilter'), add: await boxOf(s, '#accAddOpen'), jumps: await boxOf(s, '.od-jumps') })
export const focusNow = s => s.page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.className || a.tagName).toString().slice(0, 60) : null })

const ROWS = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: String(typeof saw === 'string' ? saw : J(saw)).replace(/\s+/g, ' ').slice(0, 6000), pics: [].concat(pics).filter(Boolean) }
  ROWS.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`)
  writeFileSync(resolve(TMP, `rows-${RUN}${ONLY.length ? '-only-' + ONLY.join('-') : ''}.json`), JSON.stringify(ROWS, null, 1))
  return r
}
export const pf = ok => ok ? 'PASS' : 'FAIL'
export const W = n => JSON.parse(readFileSafe(resolve(TMP, 'worlds', n + '.json')))
import { readFileSync } from 'node:fs'
function readFileSafe(f) { if (!existsSync(f)) throw new Error('no saved world ' + f + ' - run sc-world.mjs first'); return readFileSync(f, 'utf8') }
