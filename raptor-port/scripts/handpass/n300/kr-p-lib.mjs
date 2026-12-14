// n300 kr-p-lib v1 (chat A300's FULL check of KR-3/KR-4, 6 Dec 26) - WebKit phone 402x874. COPIED from scripts/handpass/n244/p/p-lib.mjs
// (the original untouched); only the constants are changed: everything is read from the environment, so each walker has
// its own picture folder and scratch folder. Settings: KR_DIST the frozen folder, KR_BUNDLE its bundle, KR_OUT the
// walker's picture folder (under docs/img/handpass/2026-12-06-msq-s1-kr/), KR_TMP its scratch folder (worlds read from
// KR_WORLDS). The build is served INSIDE the browser (no port bound); the real clock runs.
import { mkdirSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { serveDist, layWorld, webkit } from '../../drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../..')
export const DIST = process.env.KR_DIST || 'D:/wt/kr-dist-f3fd5255c'
export const BUNDLE = process.env.KR_BUNDLE || 'index-hSkUfSMO.js'
export const ORIGIN = 'http://localhost:4832'
export const OUT = process.env.KR_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-06-msq-s1-kr/host'); mkdirSync(OUT, { recursive: true })
export const TMP = process.env.KR_TMP || resolve(ROOT, '.tmp/n300-host'); mkdirSync(TMP, { recursive: true })
export const VERSION = 'n300 kr-p-lib v1 (6 Dec 26, KR FULL check, WebKit phone 402x874, bundle ' + BUNDLE + ' served in-browser at ' + ORIGIN + ', pictures ' + OUT + ')'
const LOG = resolve(TMP, process.env.KR_LOG || 'run-log.txt')
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
say(VERSION, new Date().toISOString())
export const WORLD = n => JSON.parse(readFileSync(resolve(process.env.KR_WORLDS || resolve(ROOT, '.tmp/n300-worlds'), n + '.json'), 'utf8'))
export async function saveWorld(s, name) { const dir = process.env.KR_WORLDS || resolve(ROOT, '.tmp/n300-worlds'); mkdirSync(dir, { recursive: true }); const st = await s.ctx.storageState(); writeFileSync(resolve(dir, name + '.json'), JSON.stringify(st)); return st.origins.reduce((n, o) => n + o.localStorage.length, 0) }

let browser = null
export async function closeAll() { if (browser) await browser.close().catch(() => {}); browser = null }
export async function open(worldName, { reducedMotion = false, w = 402, h = 874, path = '/' } = {}) {
  if (!browser) browser = await webkit.launch()
  const ctx = await browser.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: { width: w, height: h }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: reducedMotion ? 'reduce' : 'no-preference' })
  await serveDist(ctx, ORIGIN, DIST)
  if (worldName) say('  laid', worldName, await layWorld(ctx, WORLD(worldName), ORIGIN), 'keys')
  const page = await ctx.newPage()
  const s = { ctx, page, errs: [], who: null }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say('  !' + t); s.errs.push(t) } })
  page.on('requestfailed', r => { const t = `REQFAIL ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) } })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(ORIGIN + path)
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  say('  opened', worldName, 'bundle ok, window', await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]))
  return s
}
export async function done(s) { await s.ctx.close().catch(() => {}) }
export const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9', us9: 'us9', mako: 'x' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey', mako: 'Mako' }
export async function signIn(s, u, p) {
  const { page } = s
  p = p ?? PASS[u] ?? 'x'
  await page.waitForSelector('#luser:visible', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p) // the sign-in screen: nothing pinned there
  await tapAt(s, '#loginForm button[type=submit]', null, 0)
  const ok = await page.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin, #accessWaiting'), null, { timeout: 20000 }).then(() => true, () => false)
  await sleep(900)
  s.who = u
  say('  signed in', u, CS[u] || '', ok ? '' : '(app not ready?)')
}
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function boxOf(s, sel) {
  return s.page.evaluate(sel => {
    const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(n).visibility !== 'hidden' })
    if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }
  }, sel)
}
/* A FINGER AT THE PART'S OWN PLACE: its box measured where it stands, a tap at its middle; nothing scrolled first. If
   name is given: a picture right after the lift (scale css, fast), then the settled one after `ms`. */
export async function tapAt(s, sel, name = null, ms = 600, { dx = 0.5, dy = 0.5, clip = null } = {}) {
  const b = typeof sel === 'string' ? await boxOf(s, sel) : sel
  if (!b) { say('  tapAt: not drawn', sel); return null }
  const x = b.x + b.w * dx, y = b.y + b.h * dy
  const vh = await s.page.evaluate(() => innerHeight)
  if (y < 0 || y > vh) say('  tapAt: off screen', sel, Math.round(y))
  await s.page.touchscreen.tap(x, y)
  const pics = []
  if (name) pics.push(await shot(s, name + '-tap', clip, 'css'))
  if (ms) await sleep(ms)
  if (name) { await settle(s); pics.push(await shot(s, name, clip)) }
  return { x: Math.round(x), y: Math.round(y), pics }
}
/* a part that may be off screen and is NOT pinned: brought into view by the browser's own scroll the way a hand would
   leave it (named: WebKit takes no outside drag), then tapped at its middle */
export async function bringAndTap(s, sel, name = null, ms = 600) {
  for (let i = 0; i < 40; i++) {
    const b = await boxOf(s, sel); if (!b) { say('  bringAndTap: not drawn', sel); return null }
    const [vh, ln] = await s.page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return [innerHeight, (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) + 8] })
    if (b.y >= ln && b.y + Math.min(b.h, 40) <= vh - 10) return tapAt(s, b, name, ms)
    await scrollBy(s, b.y < ln ? b.y - ln - 60 : Math.min(500, b.y - vh / 2))
  }
  return null
}
/* the page moved by the browser itself: instant (a drag's stand-in, a step at a time) or smooth (the flick's stand-in) */
export async function scrollBy(s, dy, smooth = false) { await s.page.evaluate(([dy, sm]) => window.scrollBy({ top: dy, behavior: sm ? 'smooth' : 'instant' }), [dy, smooth]); await settle(s) }
export async function scrollToY(s, y, smooth = false) { await s.page.evaluate(([y, sm]) => window.scrollTo({ top: y, behavior: sm ? 'smooth' : 'instant' }), [y, smooth]); await settle(s) }
export const toTop = s => scrollToY(s, 0)
export async function toFoot(s, smooth = false) { await s.page.evaluate(sm => window.scrollTo({ top: document.scrollingElement.scrollHeight, behavior: sm ? 'smooth' : 'instant' }), smooth); await settle(s) }
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function openBurger(s) { if (!(await vis(s, '#drawerNav').count())) { await tapAt(s, '#burger', null, 700) } }
export async function go(s, name) {
  await openBurger(s)
  await tapAt(s, `#drawerNav a[data-page="${name}"]`, null, 1000)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
/* the Admin first screen's entries (phone) */
export const adminEntries = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))
export async function adminCat(s, label, name = null) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await sleep(300) }
  if (await vis(s, '.adm-back').count()) { await tapAt(s, '.adm-back', null, 600) }
  const sel = await s.page.evaluate(label => {
    const c = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => b.getBoundingClientRect().width > 1 && new RegExp('^\\s*' + label).test(b.textContent))
    if (!c) return null; c.setAttribute('data-pwalk', label); return `#page-admin button.adm-cat[data-pwalk="${label}"]`
  }, label)
  if (!sel) { say('  adminCat: none', label); return false }
  await tapAt(s, sel, name, 800)
  return true
}
export async function users(s, name = null) { const r = await adminCat(s, 'Users', name); await waitUsers(s); await settle(s); return r }
export const waitUsers = s => s.page.waitForFunction(() => (document.getElementById('accPeopleHead')?.getBoundingClientRect().height || 0) > 0, null, { timeout: 10000 }).catch(() => say('  users: no People heading'))
export async function pick(s, num) {
  await openBurger(s)
  if (await vis(s, '#drawerSqnBtn').count() && !(await vis(s, '#drawerSqnList').count())) await tapAt(s, '#drawerSqnBtn', null, 500)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-pwalk', 'pick'); return true }, num)
  if (!ok) { say('  pick: no row', num); return false }
  await tapAt(s, '.sqm-row[data-pwalk="pick"]', null, 1300)
  for (let i = 0; i < 3 && await vis(s, '#drawerNav').count(); i++) { await s.page.touchscreen.tap(395, 700); await sleep(600) }
  return true
}
/* settle: the scroll position unchanged over ten frames (trap 3) */
export const settle = s => s.page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }), null, { timeout: 20000 }).catch(() => say('  settle: timed out'))
export const frames = (s, n = 2) => s.page.evaluate(n => new Promise(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f) }), n)

/* THE JUMPS: the phone's row (never the hidden measuring spans); on its side, the desktop's list */
export const JSEL = '.od-jumps > button.od-jump[data-jump], #page-admin .adm-jumps button.adm-jump[data-jump]'
export const jumpSel = k => `.od-jumps > button.od-jump[data-jump="${k}"], #page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`
export const jumps = s => s.page.evaluate(SEL => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => [...e.querySelectorAll('*')].filter(n => n.children.length === 0 && shown(n)).map(n => n.textContent).join(' ').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() || e.textContent.replace(/\s+/g, ' ').trim()
  return [...document.querySelectorAll(SEL)].filter(shown).map(b => {
    const r = b.getBoundingClientRect()
    return { k: b.dataset.jump, t: t(b), on: b.classList.contains('on'), cur: b.getAttribute('aria-current'), off: b.classList.contains('off'), dis: b.getAttribute('aria-disabled'), y: Math.round(r.top * 10) / 10, x: Math.round(r.left * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height) }
  })
}, JSEL)
export const jstr = js => js.map(j => `${j.k}:${j.t}${j.on ? '*' : ''}${j.off ? '(grey)' : ''}`).join(' | ')
export const lit = s => s.page.evaluate(SEL => [...document.querySelectorAll(SEL)].filter(b => b.getBoundingClientRect().width > 1 && b.classList.contains('on')).map(b => b.dataset.jump), JSEL)
const HEADS = [['people', 'accPeopleHead'], ['outgoing', 'accOutHead'], ['incoming', 'accInHead'], ['others', 'accOtherHead']]
/* where each heading stands against the stopping line (the root's pad = the bar + --pin-band, fix round 1) */
export const line = s => s.page.evaluate(HEADS => {
  const cs = getComputedStyle(document.documentElement)
  const spt = parseFloat(cs.scrollPaddingTop) || 0, band = parseFloat(cs.getPropertyValue('--pin-band')) || 0
  const heads = {}
  for (const [k, id] of HEADS) {
    const e = document.getElementById(id); if (!e || e.getBoundingClientRect().height < 1) continue
    const tx = e.querySelector('.adm-sub, h4, button, span') || e
    heads[k] = { top: Math.round(e.getBoundingClientRect().top * 10) / 10, white: e.hasAttribute('data-jumpwhite') ? e.getAttribute('data-jumpwhite') || 'on' : null, color: getComputedStyle(tx).color }
  }
  return { spt, band, line: spt + band + 8, y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight), vh: innerHeight, heads }
}, HEADS)
/* the pinned parts: the search row, the jumps' row, the hairline, "‹ USERS", "+ Add a person" */
export const band = s => s.page.evaluate(() => {
  const g = e => { if (typeof e === 'string') e = document.querySelector(e); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? { y: Math.round(r.top * 10) / 10, b: Math.round(r.bottom * 10) / 10, x: Math.round(r.left * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 } : null }
  const top = document.getElementById('accTop')
  const wrap = document.querySelector('#accTop .od-topwrap') || top
  const hairOf = e => { if (!e) return 'none'; for (const p of ['::after']) { const c = getComputedStyle(e, p); if (c.content !== 'none' && c.content !== 'normal' && parseFloat(c.height) > 0) return p + ' ' + c.height + ' ' + c.backgroundColor + ' op' + c.opacity + ' bot' + c.bottom } const c = getComputedStyle(e); return parseFloat(c.borderBottomWidth) > 0 ? 'border ' + c.borderBottomWidth + ' ' + c.borderBottomColor : 'none' }
  const bar = document.querySelector('#shell > .topbar, .topbar')
  const jr = document.querySelector('.od-jumps')
  return { bar: bar ? Math.round(bar.getBoundingClientRect().bottom * 10) / 10 : null, top: g(wrap), find: g('#accFind'), filter: g('#accFilter'), add: g('#accAddOpen'), jumpsRow: g(jr), back: g([...document.querySelectorAll('#page-admin .adm-back')].find(e => e.getBoundingClientRect().width > 1)), stuck: (top?.hasAttribute('data-stuck') || wrap?.hasAttribute('data-stuck')) ?? null, hair: hairOf(wrap), y: Math.round(scrollY) }
})
export const isStuckSel = '#accTop'
/* pictures: <name>.png; clip in viewport coordinates; scale 'device' (3x, his iPhone's density) unless 'css' */
export async function shot(s, name, clip = null, scale = 'device') {
  const file = resolve(OUT, `${name}.png`)
  const vp = s.page.viewportSize()
  const opt = { path: file, scale }
  if (clip) {
    const x = Math.max(0, clip.x - 6), y = Math.max(0, clip.y - 6)
    const width = Math.min(vp.width, clip.x + clip.w + 6) - x, height = Math.min(vp.height, clip.y + clip.h + 6) - y
    if (width > 4 && height > 4) opt.clip = { x, y, width, height }
  }
  await s.page.screenshot(opt)
  return `${name}.png`
}
/* the frame recorder: every frame - time, scrollY, the lit jump(s), the white heading(s), the PAINTED heading colours */
export const recStart = s => s.page.evaluate(([HEADS, SEL]) => {
  const out = { frames: [], t0: performance.now(), scrolls: 0 }
  let on = true
  const f = () => {
    if (!on) return
    const lit = [...document.querySelectorAll(SEL)].filter(b => b.getBoundingClientRect().width > 1 && b.classList.contains('on')).map(b => b.dataset.jump).join('+')
    const wh = HEADS.filter(([k, id]) => document.getElementById(id)?.hasAttribute('data-jumpwhite')).map(([k]) => k).join('+')
    const col = HEADS.map(([k, id]) => { const e = document.getElementById(id); if (!e) return ''; const tx = e.querySelector('.adm-sub, h4, button, span') || e; const c = getComputedStyle(tx).color.match(/\d+/g); return c ? ({ people: 'p', outgoing: 'o', incoming: 'i', others: 'x' })[k] + c.slice(0, 3).join('.') : '' }).filter(Boolean).join(' ')
    out.frames.push([Math.round(performance.now() - out.t0), Math.round(scrollY), lit, wh, col]); requestAnimationFrame(f)
  }
  const sc = () => { out.scrolls++; out.lastScroll = Math.round(performance.now() - out.t0) }
  addEventListener('scroll', sc, { passive: true })
  requestAnimationFrame(f)
  window.__prec = { stop: () => { on = false; removeEventListener('scroll', sc); return out } }
}, [HEADS, JSEL])
export const recStop = s => s.page.evaluate(() => window.__prec.stop())
export function recSum(r) {
  const fr = r.frames
  const seq = i => fr.map(x => x[i]).filter((x, j, a) => j === 0 || x !== a[j - 1])
  return { n: fr.length, ms: fr.at(-1)?.[0], lastScroll: r.lastScroll ?? null, scrolls: r.scrolls, y0: fr[0]?.[1], y1: fr.at(-1)?.[1], litSeq: seq(2), whiteSeq: seq(3), twoLit: fr.filter(x => x[2].includes('+')).length, noneLit: fr.filter(x => !x[2]).length }
}
/* the users page map, top to bottom (walker D's map) */
export const map = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width <= 1 || (r.height <= 1 && e.tagName !== 'HR') || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.opacity !== '0' && c.display !== 'none' }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const top = document.querySelector('#accTop')
  const root = document.querySelector('#admUsers') // (the phone draws #accTop with no box of its own: its pinned wrap carries it)
  if (!top || !root || !shown(root)) return { none: true, page: window.CURPAGE ?? null }
  const SEL = '#accAddBlock, #accWaitHead, #admNoWaiting, #accNoMatch, .od-head .adm-sub, h4.od-ghead, #accViewToggle, .od-gnomatch, #accOtherNone, #accShowing, .acc-row[data-person], #accArchToggle, [data-fold]'
  const whereOf = e => e.closest('#accOutList') ? 'o' : e.closest('#accInList') ? 'i' : e.closest('#accOtherList') ? 'x' : e.closest('#accViewList') ? 'v' : e.closest('#accArchList') ? 'a' : e.closest('[data-testid="acc-folds"]') ? 'f' : 'p'
  const items = [...root.querySelectorAll(SEL)].filter(e => !(e.closest('#accAddBlock') && e.id !== 'accAddBlock')).filter(shown)
  const toks = []
  for (const e of items) {
    let k
    if (e.id === 'accAddBlock') k = 'ADDFORM'
    else if (e.id === 'accWaitHead') k = 'WAITING'
    else if (e.id === 'admNoWaiting') k = 'NOWAIT:' + t(e)
    else if (e.id === 'accNoMatch') k = 'NOMATCH:' + t(e)
    else if (e.matches('.od-head .adm-sub')) k = 'HEAD:' + t(e)
    else if (e.matches('h4.od-ghead')) k = 'G:' + t(e)
    else if (e.id === 'accViewToggle') k = 'VO:' + t(e)
    else if (e.matches('.od-gnomatch')) k = 'GNOMATCH:' + t(e)
    else if (e.id === 'accOtherNone') k = 'OTHERNONE:' + t(e)
    else if (e.id === 'accShowing') k = 'SHOWING:' + t(e)
    else if (e.matches('.acc-row[data-person]')) {
      const nm = (e.querySelector('.acc-name')?.childNodes[0]?.textContent || t(e.querySelector('.acc-name'))).trim()
      const ed = e.querySelector('.acc-edit')
      k = `${whereOf(e)}:${nm}${ed ? (ed.dataset.short === '1' ? '{open-short}' : '{open}') : ''}${e.classList.contains('acc-ring') ? '(ring)' : ''}`
    }
    else if (e.id === 'accArchToggle') k = 'ARCH:' + t(e)
    else if (e.matches('[data-fold]')) k = 'FOLD:' + t(e)
    toks.push(k)
  }
  return { toks, wide: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0, find: document.querySelector('#accFind')?.value ?? null, y: Math.round(scrollY) }
})
export function compact(m) {
  if (!m || m.none) return '(no users page: ' + (m?.page ?? '?') + ')'
  const out = []
  for (const k of m.toks) {
    const mm = k.match(/^(p|a|o|i|x|v|f):(.*)$/)
    const last = out[out.length - 1]
    if (mm && last && Array.isArray(last) && last[0] === mm[1]) last[1].push(mm[2])
    else if (mm) out.push([mm[1], [mm[2]]])
    else out.push(k)
  }
  return out.map(x => Array.isArray(x) ? (x[1].length > 6 ? `${x[0]}(${x[1].length} rows: ${x[1].slice(0, 2).join(',')}…${x[1].slice(-1).join(',')})` : `${x[0]}(${x[1].join(',')})`) : x).join(' / ')
}
export async function assertWhole(s, want = { people: 'People · 59', n: 4 }) {
  const r = await s.page.evaluate(() => ({ head: document.getElementById('accPeopleHead')?.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() }))
  const js = await jumps(s)
  const ok = (r.head || '').includes(want.people) && js.length === want.n
  say('  WHOLE?', ok, r.head, jstr(js))
  if (!ok) throw new Error('world not whole: ' + r.head + ' ' + jstr(js))
  return js
}
export async function rowSel(s, cs, scope = '#page-admin') {
  return s.page.evaluate(({ cs, scope }) => {
    const rows = [...document.querySelectorAll(scope + ' .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1)
    const r = rows.find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)
    if (!r) return null
    document.querySelectorAll('[data-pwrow]').forEach(e => e.removeAttribute('data-pwrow'))
    r.setAttribute('data-pwrow', cs)
    return `.acc-row[data-pwrow="${cs}"] .acc-tap`
  }, { cs, scope })
}
export const openRowInfo = s => s.page.evaluate(() => {
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1)
  if (!ed) return null
  const r = ed.getBoundingClientRect(), row = ed.closest('.acc-row')
  return { pid: row?.dataset.person, name: row?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(row.getBoundingClientRect().top), edTop: Math.round(r.top), bottom: Math.round(r.bottom), short: ed.dataset.short === '1', vals: [...ed.querySelectorAll('input,select')].filter(i => i.getBoundingClientRect().width > 1).map(i => (i.id || i.name || i.tagName) + '=' + i.value), pressed: [...ed.querySelectorAll('button[aria-pressed="true"]')].map(b => (b.closest('[aria-label]')?.getAttribute('aria-label') || '') + ':' + b.dataset.line) }
})
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
/* mark an element found by a test, so it can be tapped at its own place */
export const mark = (s, sel, re, tag) => s.page.evaluate(([sel, re, tag]) => { const e = [...document.querySelectorAll(sel)].find(b => b.getBoundingClientRect().width > 1 && new RegExp(re).test(b.textContent.replace(/\s+/g, ' ').trim())); document.querySelectorAll(`[data-pw="${tag}"]`).forEach(x => x.removeAttribute('data-pw')); if (!e) return null; e.setAttribute('data-pw', tag); return `[data-pw="${tag}"]` }, [sel, re, tag])
/* the search: a finger on the box at its own place, the keys typed; emptied by the keys (select all, Backspace) */
export async function typeFind(s, str, name = null) { await tapAt(s, '#accFind', name, 200); await s.page.keyboard.type(str, { delay: 35 }); await sleep(450) }
export async function clearFind(s, name = null) { await tapAt(s, '#accFind', name, 200); await s.page.keyboard.press('Meta+A'); await s.page.keyboard.press('Backspace'); await sleep(250); if (await s.page.evaluate(() => document.querySelector('#accFind')?.value)) { await s.page.keyboard.press('Control+A'); await s.page.keyboard.press('Backspace') } ; for (let i = 0; i < 12 && await s.page.evaluate(() => document.querySelector('#accFind')?.value); i++) await s.page.keyboard.press('Backspace'); await sleep(450) }
export const results = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: String(typeof saw === 'string' ? saw : J(saw)).replace(/\s+/g, ' ').slice(0, 2500), pics: [].concat(pics).flat() }
  results.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`); return r
}
export function dump(file) { writeFileSync(resolve(TMP, file), J(results, null, 1)) }
/* what stands at a point: the element and whether it is inside the band */
export const at = (s, x, y) => s.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); if (!e) return null; const row = e.closest('.acc-row'); return { el: (e.id || e.className || e.tagName).toString().slice(0, 50), inTop: !!e.closest('#accTop, .od-jumps'), row: row?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null } }, [x, y])
/* ---- n244 additions: the Leave War's posting doors on the phone ---- */
export const TT = id => `[data-testid="${id}"]`
export const sgToday = () => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` }
export async function lwOpen(s) {
  await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await tapAt(s, TT('lw-tab-grid'), null, 900)
}
export const pidOf = (s, cs) => s.page.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().replace(/\s+/g, ' ').startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
/* a grid cell is NOT pinned: brought into sight by the browser's own scrollIntoView (named as the set-up's scroll), then
   tapped at its own middle by a finger. Returns the tap's pictures when named. */
export async function cellTap(s, pid, iso, name = null) {
  const sel = TT(`cell-${pid}-${iso}`)
  for (let i = 0; i < 3 && !(await s.page.locator(sel).count()); i++) { await tapAt(s, TT('month-' + ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+iso.slice(5, 7) - 1]), null, 1200) }
  if (!(await s.page.locator(sel).count())) { say('  cellTap: no cell', sel); return null }
  await s.page.locator(sel).first().evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await sleep(500)
  /* the point a finger lands on must be the cell itself (a pinned head may stand over it) */
  const b = await boxOf(s, sel)
  const hit = await s.page.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return h?.closest('[data-testid^="cell-"]')?.getAttribute('data-testid') || (h ? h.tagName + '.' + h.className : 'nothing') }, [b.x + b.w / 2, b.y + b.h / 2])
  if (!hit.includes(pid)) say('  cellTap: under the finger is', hit)
  return tapAt(s, b, name, 800)
}
/* the chips of a posting sheet, by their stem: po (one-day), sel-po (drag), postout (existing) */
export const chips = (s, stem) => s.page.evaluate(stem => ['overseas', 'delete', 'sans'].map(k => {
  const e = [...document.querySelectorAll(`[data-testid="${stem}-${k}"]`)].find(n => n.getBoundingClientRect().width > 1)
  if (!e) return null
  const r = e.getBoundingClientRect(), c = getComputedStyle(e)
  return { k, on: e.getAttribute('aria-pressed') === 'true', cls: e.classList.contains('on'), t: e.textContent, x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, bg: c.backgroundColor, sw: e.scrollWidth, cw: e.clientWidth }
}).filter(Boolean), stem)
export const litChips = cs => cs.filter(c => c.on).map(c => c.k).join('+') || 'NONE'
export const chipStr = cs => cs.map(c => `${c.t}${c.on ? '[lit]' : ''}`).join(' | ')
/* what posting sheet stands: which, its line, its ask card (box), its error/note words, the viewport */
export const sheetNow = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const q = id => [...document.querySelectorAll(`[data-testid="${id}"]`)].find(shown)
  const t = e => e ? e.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim() : null
  const bx = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), b: Math.round(r.bottom), r: Math.round(r.right), h: Math.round(r.height) } }
  const sheet = ['bid-picker', 'postout-sheet', 'select-sheet', 'postin-sheet', 'raptor-sheet'].find(id => q(id)) || null
  const ask = q('po-delete-ask') || q('postout-delete-ask') || q('sel-po-delete-ask')
  const cancel = q('po-delete-cancel') || q('postout-delete-cancel') || q('sel-po-delete-cancel')
  const words = ['po-line', 'postout-line', 'sel-po-line', 'post-err', 'postout-err', 'sel-note', 'po-blocked', 'postout-blocked', 'sel-po-blocked', 'postout-locked', 'span-note'].map(id => [id, t(q(id))]).filter(x => x[1])
  const date = ['po-date', 'postout-date', 'sel-po-date'].map(id => q(id)).find(Boolean)
  const cal = [...document.querySelectorAll('.dcal-card')].find(shown)
  return { sheet, who: t(q('postout-sheet')?.querySelector('.who') || q('bid-picker')?.querySelector('.who') || q('sel-who')), ask: ask ? { text: t(ask).slice(0, 120), box: bx(ask) } : null, cancel: cancel ? bx(cancel) : null, words: Object.fromEntries(words), date: date ? (date.getAttribute('data-value') || t(date)) : null, cal: !!cal, sheetBox: bx(q(sheet || 'x')), vh: innerHeight, vw: innerWidth, y: Math.round(scrollY) }
})
/* the stored postings (read only): the Leave War's records of a person, as the built app keeps them */
export const storedPosting = (s, pid) => s.page.evaluate(pid => {
  const out = []
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/leavewar/.test(k) && localStorage.getItem(k).includes('"' + pid + '"') && /post|po/i.test(localStorage.getItem(k))) out.push(k + ' = ' + localStorage.getItem(k).slice(0, 300)) }
  return out
}, pid)
/* the font the page draws in */
export const font = s => s.page.evaluate(() => { const e = document.querySelector('#accFind') || document.body; return { family: getComputedStyle(e).fontFamily, bodyFamily: getComputedStyle(document.body).fontFamily, interLoaded: document.fonts ? [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).join(',') : '?' } })
