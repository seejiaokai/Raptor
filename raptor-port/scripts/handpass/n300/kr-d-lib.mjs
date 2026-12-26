// n300 kr-d-lib v1 (chat A300's FULL check of KR-3/KR-4, 6 Dec 26) - Chromium desktop 1536x960. COPIED from scripts/handpass/n244/d/d-lib.mjs
// (the original untouched); only the constants are changed: everything is read from the environment, so each walker has
// its own picture folder and scratch folder. Settings: KR_DIST the frozen folder, KR_BUNDLE its bundle, KR_OUT the
// walker's picture folder (under docs/img/handpass/2026-12-06-msq-s1-kr/), KR_TMP its scratch folder (worlds read from
// KR_WORLDS). The build is served INSIDE the browser (no port bound); the real clock runs.
import { mkdirSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { serveDist, layWorld, LAUNCH, chromium } from '../../drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../..')
export const DIST = process.env.KR_DIST || 'D:/wt/kr-dist-f3fd5255c'
export const BUNDLE = process.env.KR_BUNDLE || 'index-hSkUfSMO.js'
export const ORIGIN = 'http://localhost:4831'
export const OUT = process.env.KR_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-06-msq-s1-kr/host'); mkdirSync(OUT, { recursive: true })
export const TMP = process.env.KR_TMP || resolve(ROOT, '.tmp/n300-host'); mkdirSync(TMP, { recursive: true })
export const VERSION = 'n300 kr-d-lib v1 (6 Dec 26, KR FULL check, Chromium desktop 1536x960, bundle ' + BUNDLE + ' served in-browser at ' + ORIGIN + ', pictures ' + OUT + ')'
const LOG = resolve(TMP, process.env.KR_LOG || 'run-log.txt')
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
say(VERSION, new Date().toISOString())
export const WORLD = n => JSON.parse(readFileSync(resolve(process.env.KR_WORLDS || resolve(ROOT, '.tmp/n300-worlds'), n + '.json'), 'utf8'))
export async function saveWorld(s, name) { const dir = process.env.KR_WORLDS || resolve(ROOT, '.tmp/n300-worlds'); mkdirSync(dir, { recursive: true }); const st = await s.ctx.storageState(); writeFileSync(resolve(dir, name + '.json'), JSON.stringify(st)); return st.origins.reduce((n, o) => n + o.localStorage.length, 0) }

let browser = null
export async function closeAll() { if (browser) await browser.close().catch(() => {}); browser = null }
export async function open(worldName, { w = 1536, h = 960, path = '/' } = {}) {
  if (!browser) browser = await chromium.launch({ ...LAUNCH })
  const ctx = await browser.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: { width: w, height: h } })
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
  const vp = await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio])
  say('  opened', worldName, 'bundle ok', js.split('/').pop(), 'window', vp)
  return s
}
export async function done(s) { await s.ctx.close().catch(() => {}) }
export const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9', us9: 'us9', mako: 'x' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey', mako: 'Mako' }
export async function signIn(s, u, p) {
  const { page } = s
  p = p ?? PASS[u] ?? 'x'
  await page.waitForSelector('#luser:visible', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await pressAt(s, '#loginForm button[type=submit]', 0)
  const ok = await page.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin, #accessWaiting'), null, { timeout: 20000 }).then(() => true, () => false)
  await sleep(900)
  s.who = u
  say('  signed in', u, CS[u] || '', ok ? '' : '(app not ready?)')
}
export async function signOut(s) {
  for (const sel of ['#logout', '#logoutBtn']) {
    if (await vis(s, sel).count()) { await pressAt(s, sel, 0); await s.page.waitForSelector('#luser:visible', { timeout: 15000 }); await sleep(500); s.who = null; return }
  }
  if (await vis(s, '#roleBadge').count()) { await pressAt(s, '#roleBadge', 500); for (const sel of ['#logout', 'button:has-text("Sign out")']) if (await vis(s, sel).count()) { await pressAt(s, sel, 0); await s.page.waitForSelector('#luser:visible', { timeout: 15000 }); await sleep(500); s.who = null; return } }
  throw new Error('no sign-out control found')
}
export async function as(s, who) { if (s.who) await signOut(s); await signIn(s, who) }
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
/* A PRESS AT THE PART'S OWN PLACE: its box measured where it stands, the mouse pressed at its middle. Nothing scrolled
   first (the brief's trap 1). Returns the point, or null if the part is not drawn. */
export async function boxOf(s, sel) {
  return s.page.evaluate(sel => {
    const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(n).visibility !== 'hidden' })
    if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }
  }, sel)
}
export async function pressAt(s, sel, ms = 400, { dx = 0.5, dy = 0.5 } = {}) {
  const b = typeof sel === 'string' ? await boxOf(s, sel) : sel
  if (!b) { say('  pressAt: not drawn', sel); return null }
  const x = b.x + b.w * dx, y = b.y + b.h * dy
  const vh = await s.page.evaluate(() => innerHeight)
  if (y < 0 || y > vh) say('  pressAt: off screen', sel, Math.round(y))
  await s.page.mouse.click(x, y)
  if (ms) await sleep(ms)
  return { x: Math.round(x), y: Math.round(y) }
}
/* a part that may be off screen and is NOT pinned (a row, a button in the list): brought into view by a wheel the way a
   person would, then pressed at its middle */
export async function bringAndPress(s, sel, ms = 400) {
  for (let i = 0; i < 60; i++) {
    const b = await boxOf(s, sel); if (!b) { say('  bringAndPress: not drawn', sel); return null }
    const [vh, line] = await s.page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return [innerHeight, (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) + 8] })
    if (b.y >= line && b.y + Math.min(b.h, 40) <= vh - 10) return pressAt(s, b, ms)
    await s.page.mouse.move(900, 500)
    await s.page.mouse.wheel(0, b.y < line ? Math.max(-400, b.y - line - 60) : Math.min(400, b.y - vh / 2))
    await settle(s)
  }
  return null
}
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) {
  await pressAt(s, `#topnav a[data-page="${name}"]`, 700)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await sleep(400) }
  const sel = await s.page.evaluate(label => {
    const c = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => b.getBoundingClientRect().width > 1 && new RegExp('^\\s*' + label).test(b.textContent))
    if (!c) return null; c.setAttribute('data-dwalk', label); return `#page-admin button.adm-cat[data-dwalk="${label}"]`
  }, label)
  if (!sel) { say('  adminCat: none', label); return false }
  await pressAt(s, sel, 700)
  return true
}
export async function users(s) { const r = await adminCat(s, 'Users'); await waitUsers(s); await settle(s); return r }
export const waitUsers = s => s.page.waitForFunction(() => (document.getElementById('accPeopleHead')?.getBoundingClientRect().height || 0) > 0, null, { timeout: 10000 }).catch(() => say('  users: no People heading'))
export async function pick(s, num) {
  if (!(await vis(s, '#sqnMenuBtn').count())) { say('  pick: no picker'); return false }
  await pressAt(s, '#sqnMenuBtn', 500)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-dwalk', 'pick'); return true }, num)
  if (!ok) { say('  pick: no row', num); await s.page.keyboard.press('Escape'); return false }
  await pressAt(s, '.sqm-row[data-dwalk="pick"]', 1200)
  return true
}
/* settle: the scroll position unchanged over ten frames (the brief's trap 3), never a fixed wait */
export const settle = s => s.page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }), null, { timeout: 20000 }).catch(() => say('  settle: timed out'))
export const frames = (s, n = 2) => s.page.evaluate(n => new Promise(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f) }), n)

/* THE JUMPS: the desktop's list under "Users" (never the phone's probes) */
export const jumps = s => s.page.evaluate(() => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => [...e.querySelectorAll('*')].length ? [...e.childNodes].map(n => n.nodeType === 3 ? n.textContent : (n.getBoundingClientRect?.().width > 1 ? n.textContent : '')).join(' ').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() : e.textContent.replace(/\s+/g, ' ').trim()
  return [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump[data-jump]')].filter(shown).map(b => {
    const r = b.getBoundingClientRect()
    return { k: b.dataset.jump, t: t(b), on: b.classList.contains('on'), cur: b.getAttribute('aria-current'), off: b.classList.contains('off'), dis: b.getAttribute('aria-disabled'), y: Math.round(r.top * 10) / 10, x: Math.round(r.left * 10) / 10, w: Math.round(r.width), h: Math.round(r.height) }
  })
})
export const jstr = js => js.map(j => `${j.k}:${j.t}${j.on ? '*' : ''}${j.off ? '(grey)' : ''}`).join(' | ')
export const lit = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump))
const HEADS = [['people', 'accPeopleHead'], ['outgoing', 'accOutHead'], ['incoming', 'accInHead'], ['others', 'accOtherHead']]
/* where each heading stands against the stopping line; which wears the white mark (attribute) and its PAINTED colour */
export const line = s => s.page.evaluate(HEADS => {
  // (fix round 1: the pad in two parts on a fixed build — the bar in scroll-padding-top, the band as --pin-band — added)
  const cs = getComputedStyle(document.documentElement)
  const pad = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0)
  const heads = {}
  for (const [k, id] of HEADS) {
    const e = document.getElementById(id); if (!e || e.getBoundingClientRect().height < 1) continue
    const tx = e.querySelector('.adm-sub, h4, button, span') || e
    heads[k] = { top: Math.round(e.getBoundingClientRect().top * 10) / 10, white: e.hasAttribute('data-jumpwhite') ? e.getAttribute('data-jumpwhite') || 'on' : null, color: getComputedStyle(tx).color }
  }
  return { pad, line: pad + 8, y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight), vh: innerHeight, heads }
}, HEADS)
/* the top row (search, Filter, + Add a person) */
export const topRow = s => s.page.evaluate(() => {
  const g = id => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 ? { y: Math.round(r.top * 10) / 10, b: Math.round(r.bottom * 10) / 10, x: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) } : null }
  const top = document.getElementById('accTop')
  const cs = top ? getComputedStyle(top) : null
  const af = top ? getComputedStyle(top, '::after') : null
  return { top: g('accTop'), find: g('accFind'), filter: g('accFilter'), add: g('accAddOpen'), stuck: top?.hasAttribute('data-stuck') ?? null, hair: af && af.content !== 'none' ? af.height + ' ' + af.backgroundColor : 'none', bar: (() => { const b = document.querySelector('.topbar, header'); return b ? Math.round(b.getBoundingClientRect().bottom * 10) / 10 : null })(), topbarH: getComputedStyle(document.documentElement).getPropertyValue('--topbar-h').trim() }
})
/* the left column */
export const column = s => s.page.evaluate(() => {
  const c = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside')
  if (!c) return null; const r = c.getBoundingClientRect()
  return { y: Math.round(r.top), b: Math.round(r.bottom), x: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), sh: c.scrollHeight, ch: c.clientHeight, cls: c.className, entries: [...c.querySelectorAll('button.adm-cat')].map(b => { const q = b.getBoundingClientRect(); return b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) + '@' + Math.round(q.top) + (b.classList.contains('on') || b.getAttribute('aria-current') ? '*' : '') }) }
})
/* pictures: <name>.png, at the browser's density, cropped to a clip (viewport coordinates) when given */
export async function shot(s, name, clip = null) {
  const file = resolve(OUT, `${name}.png`)
  const vp = await s.page.evaluate(() => [innerWidth, innerHeight])
  const opt = { path: file }
  if (clip) {
    const x = Math.max(0, clip.x - 6), y = Math.max(0, clip.y - 6)
    const width = Math.min(vp[0], clip.x + clip.w + 6) - x, height = Math.min(vp[1], clip.y + clip.h + 6) - y
    if (width > 4 && height > 4) opt.clip = { x, y, width, height }
  }
  await s.page.screenshot(opt)
  return `${name}.png`
}
/* the frame recorder: every frame - time, scrollY, the lit jump(s), the white heading(s) and the PAINTED heading colours */
export const recStart = s => s.page.evaluate(HEADS => {
  const out = { frames: [], t0: performance.now(), scrolls: 0 }
  let on = true
  const f = () => {
    if (!on) return
    const lit = [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump).join('+')
    const wh = HEADS.filter(([k, id]) => document.getElementById(id)?.hasAttribute('data-jumpwhite')).map(([k]) => k).join('+')
    const col = HEADS.map(([k, id]) => { const e = document.getElementById(id); if (!e) return ''; const tx = e.querySelector('.adm-sub, h4, button, span') || e; const c = getComputedStyle(tx).color.match(/\d+/g); return c ? ({ people: 'p', outgoing: 'o', incoming: 'i', others: 'x' })[k] + c.slice(0, 3).join('.') : '' }).filter(Boolean).join(' ')
    out.frames.push([Math.round(performance.now() - out.t0), Math.round(scrollY), lit, wh, col]); requestAnimationFrame(f)
  }
  const sc = () => { out.scrolls++; out.lastScroll = Math.round(performance.now() - out.t0) }
  addEventListener('scroll', sc, { passive: true })
  requestAnimationFrame(f)
  window.__drec = { stop: () => { on = false; removeEventListener('scroll', sc); return out } }
}, HEADS)
export const recStop = s => s.page.evaluate(() => window.__drec.stop())
/* summarise a frame record: the lit sequence, the white sequence, the first/last frame */
export function recSum(r) {
  const fr = r.frames
  const seq = i => fr.map(x => x[i]).filter((x, j, a) => j === 0 || x !== a[j - 1])
  return { n: fr.length, ms: fr.at(-1)?.[0], lastScroll: r.lastScroll ?? null, scrolls: r.scrolls, y0: fr[0]?.[1], y1: fr.at(-1)?.[1], litSeq: seq(2), whiteSeq: seq(3), twoLit: fr.filter(x => x[2].includes('+')).length, noneLit: fr.filter(x => !x[2]).length }
}
/* the users page map, top to bottom (n232 d-lib's map, U6's ids) */
export const map = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width <= 1 || (r.height <= 1 && e.tagName !== 'HR') || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.opacity !== '0' && c.display !== 'none' }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const top = document.querySelector('#accTop')
  if (!top || !shown(top)) return { none: true, page: window.CURPAGE ?? null }
  const root = top.parentElement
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
      const tag = [...e.querySelectorAll('.od-po')].filter(shown).map(t).join('')
      k = `${whereOf(e)}:${nm}${tag ? '<' + tag + '>' : ''}${ed ? (ed.dataset.short === '1' ? '{open-short}' : '{open}') : ''}${e.classList.contains('acc-ring') ? '(ring)' : ''}`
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
/* the world whole: 142's "People · 59" and four jumps (jump142/cards on 142) */
export async function assertWhole(s, want = { people: 'People · 59', n: 4 }) {
  const r = await s.page.evaluate(() => ({ head: document.getElementById('accPeopleHead')?.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() }))
  const js = await jumps(s)
  const ok = (r.head || '').includes(want.people) && js.length === want.n
  say('  WHOLE?', ok, r.head, jstr(js))
  if (!ok) throw new Error('world not whole: ' + r.head + ' ' + jstr(js))
  return js
}
/* the row of a man by callsign, anywhere on the page: returns a selector of its tap button */
export async function rowSel(s, cs, scope = '#page-admin') {
  return s.page.evaluate(({ cs, scope }) => {
    const rows = [...document.querySelectorAll(scope + ' .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1)
    const r = rows.find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)
    if (!r) return null
    document.querySelectorAll('[data-dwrow]').forEach(e => e.removeAttribute('data-dwrow'))
    r.setAttribute('data-dwrow', cs)
    return `.acc-row[data-dwrow="${cs}"] .acc-tap`
  }, { cs, scope })
}
export const openRowInfo = s => s.page.evaluate(() => {
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1)
  if (!ed) return null
  const r = ed.getBoundingClientRect(), row = ed.closest('.acc-row')
  return { pid: row?.dataset.person, name: row?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(row.getBoundingClientRect().top), bottom: Math.round(r.bottom), short: ed.dataset.short === '1', unsaved: ed.dataset.unsaved, vals: [...ed.querySelectorAll('input,select')].filter(i => i.getBoundingClientRect().width > 1).map(i => (i.id || i.name || i.tagName) + '=' + i.value), pressed: [...ed.querySelectorAll('button[aria-pressed="true"]')].map(b => (b.closest('[aria-label]')?.getAttribute('aria-label') || '') + ':' + b.dataset.line) }
})
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
/* empty the search by the keys: press the box at its middle, select all, Backspace */
export async function clearFind(s) { await pressAt(s, '#accFind', 150); await s.page.keyboard.press('Control+A'); await s.page.keyboard.press('Backspace'); await sleep(450) }
export async function typeFind(s, str) { await pressAt(s, '#accFind', 150); await s.page.keyboard.type(str, { delay: 35 }); await sleep(450) }
/* a wheel over the list, the browser's own input */
export async function wheel(s, dy, x = 900, y = 450) { await s.page.mouse.move(x, y); await s.page.mouse.wheel(0, dy) }
export async function toTop(s) { for (let i = 0; i < 80; i++) { const y = await s.page.evaluate(() => scrollY); if (y <= 0) break; await wheel(s, -600); await frames(s, 2) } await settle(s) }
export async function toFoot(s) { for (let i = 0; i < 80; i++) { const [y, m] = await s.page.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight]); if (y >= m - 1) break; await wheel(s, 600); await frames(s, 2) } await settle(s) }
export async function toY(s, target) { for (let i = 0; i < 80; i++) { const y = await s.page.evaluate(() => scrollY); if (Math.abs(y - target) < 50) break; await wheel(s, Math.max(-500, Math.min(500, target - y))); await frames(s, 2) } await settle(s) }
export const results = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: String(typeof saw === 'string' ? saw : J(saw)).replace(/\s+/g, ' ').slice(0, 2500), pics: [].concat(pics) }
  results.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`); return r
}
export function dump(file) { writeFileSync(resolve(TMP, file), J(results, null, 1)) }

/* ---- n244 additions: the Leave War's posting doors (selectors copied from the markup that draws them) ---- */
export const TT = id => `[data-testid="${id}"]`
export const sgToday = () => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` }
/* the grid's people: callsign, pid */
export const lwPeople = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="person-"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => ({ pid: e.dataset.testid.replace('person-', ''), t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) })))
export const pidOf = (s, cs) => s.page.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
/* the chips of a sheet: which drawn, which lit (aria-pressed, class on, the tick) */
export const chips = (s, pre) => s.page.evaluate(pre => ['overseas', 'sans', 'delete'].map(o => { const e = [...document.querySelectorAll(`[data-testid="${pre}-${o}"]`)].find(n => n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); return { o, t: e.textContent.trim(), on: e.getAttribute('aria-pressed') === 'true', cls: e.classList.contains('on'), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }).filter(Boolean), pre)
export const litStr = cs => cs.map(c => c.o + (c.on ? '*' : '') + (c.on !== c.cls ? '(cls!)' : '')).join(' ')
export const textOf = (s, id) => s.page.evaluate(id => { const e = [...document.querySelectorAll(`[data-testid="${id}"]`)].find(n => n.getBoundingClientRect().width > 1); if (!e) return null; return (e.getAttribute('data-value') ? '[' + e.getAttribute('data-value') + '] ' : '') + e.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim() }, id)
export const attrOf = (s, id, a) => s.page.evaluate(([id, a]) => { const e = [...document.querySelectorAll(`[data-testid="${id}"]`)].find(n => n.getBoundingClientRect().width > 1); return e ? e.getAttribute(a) : null }, [id, a])
export const shown = (s, id) => s.page.evaluate(id => !![...document.querySelectorAll(`[data-testid="${id}"]`)].find(n => { const r = n.getBoundingClientRect(); const c = getComputedStyle(n); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.opacity !== '0' }), id)
export const boxT = (s, id) => boxOf(s, TT(id))
/* a fingerprint of the browser's whole store (read only) - a change to it means something was saved */
export const storeHash = s => s.page.evaluate(() => { let h = 0; const keys = []; for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); keys.sort(); for (const k of keys) { const v = k + '=' + localStorage.getItem(k); for (let j = 0; j < v.length; j++) h = (h * 31 + v.charCodeAt(j)) | 0 } return keys.length + ':' + h })
/* the stored posting records (read only): keys whose value mentions a posting */
export const postRecs = s => s.page.evaluate(() => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); const v = localStorage.getItem(k); if (/postOut|posting|postout/i.test(v) && v.length < 4000) o.push(k + ' ' + v.slice(0, 300)) } return o })
export async function ring(s, box, label = null, where = 'below') {
  await s.page.evaluate(([b, label, where]) => {
    const r = document.createElement('div'); r.className = 'k-mark'
    Object.assign(r.style, { position: 'fixed', left: (b.x - 4) + 'px', top: (b.y - 4) + 'px', width: (b.w + 8) + 'px', height: (b.h + 8) + 'px', border: '2px dashed #14B8A6', borderRadius: '8px', zIndex: 2147483646, pointerEvents: 'none' })
    document.body.appendChild(r)
    if (label) {
      const t = document.createElement('div'); t.className = 'k-mark'; t.textContent = label
      Object.assign(t.style, { position: 'fixed', left: (b.x - 4) + 'px', zIndex: 2147483647, pointerEvents: 'none', background: '#14B8A6', color: '#04211d', font: '600 12px/1.25 Arial, sans-serif', padding: '3px 7px', borderRadius: '5px', whiteSpace: 'nowrap' })
      if (where === 'above') t.style.top = (b.y - 28) + 'px'; else if (where === 'right') { t.style.left = (b.x + b.w + 10) + 'px'; t.style.top = (b.y + b.h / 2 - 10) + 'px' } else t.style.top = (b.y + b.h + 8) + 'px'
      document.body.appendChild(t)
    }
  }, [box, label, where])
}
export const unmark = s => s.page.evaluate(() => document.querySelectorAll('.k-mark').forEach(e => e.remove()))
