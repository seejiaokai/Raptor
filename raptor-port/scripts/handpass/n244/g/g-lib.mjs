// n244 g-lib v1 (chat 244's FULL check, walker G, 4 Dec 26) - S2 card answers + the posting guard: postings stored by
// the OLD build, the day passing, roles, the failed save. Brief: docs/superpowers/briefs/2026-12-04-msq-s2-u6c-walk-brief.md;
// scenarios ...-u6c-scenarios.md (group G).
// COPIED from walker E's scripts/handpass/n235/e/e-lib.mjs and the cards kit's docs/mock/2026-12-03-msq-s2-u6-cards2/k-lib.mjs
// (both untouched). Changed here: the build is the frozen u6c build D:/wt/u6c-dist-3b1e19143 (bundle index-BSYqDXQl.js),
// or with { old: true } the OLD build D:/wt/u6-dist-04d3d97a1 (bundle index-BiAznLCM.js, before the guard) - walker G only,
// to write the old store; served inside the browser (serveDist, no port held); his PC = Chromium STARTED at 1.25, window
// 1536x730, nothing emulated. A world is a name in .tmp/n244-g/worlds/ or a file path. Every press at a part's own middle.
import { mkdirSync, appendFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { serveDist, layWorld, LAUNCH, chromium } from '../../../drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
export const NEW = { dist: 'D:/wt/u6c-dist-3b1e19143', bundle: 'index-BSYqDXQl.js' }
export const OLD = { dist: 'D:/wt/u6-dist-04d3d97a1', bundle: 'index-BiAznLCM.js' }
export const ORIGIN = 'http://localhost:4744'
process.env.G_OUT ||= resolve(ROOT, 'docs/img/handpass/2026-12-04-msq-s2-u6c/g')
export const OUT = process.env.G_OUT; mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n244-g'); mkdirSync(TMP, { recursive: true })
export const VERSION = 'n244 g-lib v1 (4 Dec 26, walker G, his PC 1.25 1536x730, served in-browser at ' + ORIGIN + ')'
const LOG = resolve(TMP, process.env.G_LOG || 'run-log.txt')
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
export const nrm = s => String(s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
say(VERSION, new Date().toISOString())
export const WORLD = n => JSON.parse(readFileSync(existsSync(n) ? n : resolve(TMP, 'worlds', n + '.json'), 'utf8'))

let browser = null
export async function closeAll() { if (browser) await browser.close().catch(() => {}); browser = null }
export async function open(worldName, { old = false, suffix = '', clock = null } = {}) {
  const B = old ? OLD : NEW
  if (!browser) browser = await chromium.launch({ ...LAUNCH, args: ['--force-device-scale-factor=1.25', '--window-size=1536,730'] })
  const ctx = await browser.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: null })
  if (clock) { await ctx.clock.install({ time: clock }); say('  clock installed at', String(clock)) }
  await serveDist(ctx, ORIGIN, B.dist)
  if (worldName) say('  laid', worldName, await layWorld(ctx, WORLD(worldName), ORIGIN), 'keys')
  const page = await ctx.newPage()
  const s = { ctx, page, errs: [], who: null, old }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say('  !' + t); s.errs.push(t) } })
  page.on('requestfailed', r => { const t = `REQFAIL ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) } })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(ORIGIN + '/' + suffix)
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(B.bundle)) throw new Error('not the frozen bundle: ' + js)
  const vp = await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio])
  say('  opened', worldName, old ? 'OLD' : 'NEW', 'bundle ok', B.bundle, 'window', vp, suffix)
  return s
}
export async function done(s) { await s.ctx.close().catch(() => {}) }
/* the browser's whole store, READ by the page's own storage (no write) - the old store's world file */
export async function readStore(s) {
  const items = await s.page.evaluate(() => Object.keys(localStorage).map(k => ({ name: k, value: localStorage.getItem(k) })))
  return { cookies: [], origins: [{ origin: ORIGIN, localStorage: items }] }
}
/* the day's stand-in: Playwright's clock moved with the page open, then the page told it is seen again (walker E's way) */
export async function moveDay(s, iso) {
  await s.ctx.clock.setSystemTime(new Date(iso)); await s.ctx.clock.runFor(70000)
  await s.page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')) })
  await s.ctx.clock.runFor(5000); await sleep(900)
  say('  day moved to', iso, await s.page.evaluate(() => new Date().toString()))
}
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
/* a part not pinned that may be off screen: brought into view (a cell in the grid's own scroller - scrollIntoView on the
   cell, which is not pinned and not what the scenario is about), then pressed at its middle */
export async function bring(s, sel, ms = 500) {
  const l = vis(s, sel).first()
  if (!(await l.count())) { say('  bring: not drawn', sel); return null }
  await l.scrollIntoViewIfNeeded().catch(() => {}); await sleep(200)
  return pressAt(s, sel, ms)
}
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) {
  await pressAt(s, `#topnav a[data-page="${name}"]`, 900)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await sleep(400) }
  if (await boxOf(s, '.adm-back')) await pressAt(s, '.adm-back', 600)
  const sel = await s.page.evaluate(label => {
    const c = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => b.getBoundingClientRect().width > 1 && new RegExp('^\\s*' + label).test(b.textContent))
    if (!c) return null; document.querySelectorAll('[data-gwalk]').forEach(e => e.removeAttribute('data-gwalk')); c.setAttribute('data-gwalk', label); return `#page-admin button.adm-cat[data-gwalk="${label}"]`
  }, label)
  if (!sel) { say('  adminCat: none', label); return false }
  await pressAt(s, sel, 900)
  return true
}
export async function users(s) { const r = await adminCat(s, 'Users'); await s.page.waitForFunction(() => (document.getElementById('accPeopleHead')?.getBoundingClientRect().height || 0) > 0, null, { timeout: 10000 }).catch(() => say('  users: no People heading')); await settle(s); return r }
export async function pick(s, num) {
  if (!(await vis(s, '#sqnMenuBtn').count())) { say('  pick: no picker'); return false }
  await pressAt(s, '#sqnMenuBtn', 500)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-gwalk', 'pick'); return true }, num)
  if (!ok) { say('  pick: no row', num); await s.page.keyboard.press('Escape'); return false }
  await pressAt(s, '.sqm-row[data-gwalk="pick"]', 1400)
  say('  picked', num)
  return true
}
export const settle = s => s.page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }), null, { timeout: 20000 }).catch(() => say('  settle: timed out'))
/* pictures: <name>.png at the browser's density, cropped to a clip (viewport coordinates) */
export async function shot(s, name, clip = null) {
  const file = resolve(OUT, `${name}.png`)
  const vp = await s.page.evaluate(() => [innerWidth, innerHeight])
  const opt = { path: file }
  if (clip) {
    const x = Math.max(0, clip.x - 8), y = Math.max(0, clip.y - 8)
    const width = Math.min(vp[0], clip.x + clip.w + 8) - x, height = Math.min(vp[1], clip.y + clip.h + 8) - y
    if (width > 4 && height > 4) opt.clip = { x, y, width, height }
  }
  await s.page.mouse.move(2, vp[1] - 2); await sleep(150)
  await s.page.screenshot(opt)
  return `${name}.png`
}
/* the users page map, top to bottom (walker E's, U6's ids) */
export const map = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1 || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.opacity !== '0' && c.display !== 'none' }
  const t = e => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const top = document.querySelector('#accTop')
  if (!top || !shown(top)) return { none: true, page: window.CURPAGE ?? null }
  const root = top.parentElement
  const SEL = '#accWaitHead, .od-head .adm-sub, h4.od-ghead, #accViewToggle, .od-gnomatch, #accOtherNone, .acc-row[data-person], #accArchToggle, [data-fold], [data-testid="acc-fold-people"] > :first-child, [data-testid="acc-fold-outgoing"] > :first-child, [data-testid="acc-fold-incoming"] > :first-child'
  const whereOf = e => e.closest('#accOutList') ? 'o' : e.closest('#accInList') ? 'i' : e.closest('#accOtherList') ? 'x' : e.closest('#accViewList') ? 'v' : e.closest('#accArchList') ? 'a' : e.closest('[data-testid="acc-fold-outgoing"]') ? 'fo' : e.closest('[data-testid="acc-fold-incoming"]') ? 'fi' : e.closest('[data-testid="acc-fold-people"]') ? 'fp' : e.closest('[data-testid="acc-folds"]') ? 'f' : 'p'
  const items = [...root.querySelectorAll(SEL)].filter(shown)
  const toks = []
  for (const e of items) {
    let k
    if (e.id === 'accWaitHead') k = 'WAITING'
    else if (e.matches('.od-head .adm-sub')) k = 'HEAD:' + t(e)
    else if (e.matches('h4.od-ghead')) k = 'G:' + t(e)
    else if (e.id === 'accViewToggle') k = 'VO:' + t(e)
    else if (e.matches('.acc-row[data-person]')) {
      const nm = (e.querySelector('.acc-name')?.childNodes[0]?.textContent || t(e.querySelector('.acc-name'))).trim()
      const tag = [...e.querySelectorAll('.od-po, [data-testid^="po-tag-"]')].filter(shown).map(t).join('|')
      k = `${whereOf(e)}:${nm}${tag ? '<' + tag + '>' : ''}`
    }
    else if (e.id === 'accArchToggle') k = 'ARCH:' + t(e)
    else if (e.matches('[data-fold]')) k = 'FOLD:' + t(e)
    else k = 'PART:' + t(e).slice(0, 40)
    toks.push(k)
  }
  return { toks, y: Math.round(scrollY) }
})
export function compact(m) {
  if (!m || m.none) return '(no users page: ' + (m?.page ?? '?') + ')'
  const out = []
  for (const k of m.toks) {
    const mm = k.match(/^(p|a|o|i|x|v|f|fo|fi|fp):(.*)$/)
    const last = out[out.length - 1]
    if (mm && last && Array.isArray(last) && last[0] === mm[1]) last[1].push(mm[2])
    else if (mm) out.push([mm[1], [mm[2]]])
    else out.push(k)
  }
  return out.map(x => Array.isArray(x) ? (x[1].length > 6 ? `${x[0]}(${x[1].length} rows: ${x[1].slice(0, 2).join(',')}…${x[1].slice(-1).join(',')})` : `${x[0]}(${x[1].join(',')})`) : x).join(' / ')
}
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')

/* ---------------- the Leave War (testids read from the markup: BidPicker.tsx, SelectSheet.tsx, OutcomeChips.tsx) ------- */
export const TT = id => `[data-testid="${id}"]`
export async function lw(s) {
  if (await curPage(s) !== 'leavewar') await go(s, 'leavewar')
  await sleep(1200)
  // the page taken to its top by the wheel, as a person would, before the tab is pressed
  for (let i = 0; i < 40; i++) { const y = await s.page.evaluate(() => scrollY); if (y <= 0) break; await s.page.mouse.move(700, 300); await s.page.mouse.wheel(0, -800); await sleep(120) }
  if (await vis(s, TT('lw-tab-grid')).count()) await pressAt(s, TT('lw-tab-grid'), 800)
}
export const pidOf = (s, cs) => s.page.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
/* the month strip turned until a cell of that day is drawn (the screen's own month buttons) */
export async function toCell(s, pid, iso) {
  const cell = TT(`cell-${pid}-${iso}`)
  // another year's day: the period picked in the Leave War's own period box (a native select - the driver picks the option)
  if (!(await s.page.locator(cell).count())) await period(s, iso)
  for (let i = 0; i < 16 && !(await vis(s, cell).count()); i++) {
    const want = new Date(iso + 'T00:00:00').toLocaleString('en-GB', { month: 'short' }).toUpperCase()
    const yr = iso.slice(0, 4)
    const btn = await s.page.evaluate(([want, yr]) => { const all = [...document.querySelectorAll('[data-testid^="month-"]')].filter(b => b.getBoundingClientRect().width > 1); const b = all.find(b => b.dataset.testid === 'month-' + want + '-' + yr) || all.find(b => b.dataset.testid === 'month-' + want) || all.find(b => b.dataset.testid.startsWith('month-' + want)); if (!b) return all.map(b => b.dataset.testid).join(','); document.querySelectorAll('[data-gmon]').forEach(e => e.removeAttribute('data-gmon')); b.setAttribute('data-gmon', '1'); return '' }, [want, yr])
    if (btn) { say('  toCell: no month button', want, yr, 'have', btn); break }
    await bring(s, '[data-gmon="1"]', 1100)
  }
  if (!(await vis(s, cell).count())) { say('  toCell: no cell', pid, iso); return null }
  return cell
}
/* a chip row's state: which chips, which lit */
export const chips = (s, stem) => s.page.evaluate(stem => ['overseas', 'sans', 'delete'].map(o => { const b = [...document.querySelectorAll(`[data-testid="${stem}-${o}"]`)].find(e => e.getBoundingClientRect().width > 1); return b ? o + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + (b.classList.contains('on') ? '(on)' : '') + '"' + b.textContent.replace(/\s+/g, ' ').trim() + '"' : null }).filter(Boolean), stem)
export const textOf = (s, id) => s.page.evaluate(id => { const e = [...document.querySelectorAll(`[data-testid="${id}"]`)].find(e => e.getBoundingClientRect().width > 1); return e ? e.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() : null }, id)
export const dateOf = (s, id) => s.page.evaluate(id => { const e = [...document.querySelectorAll(`[data-testid="${id}"]`)].find(e => e.getBoundingClientRect().width > 1); return e ? (e.getAttribute('data-value') ?? e.value ?? e.textContent) : null }, id)
export async function pickDate(s, boxSel, iso) {
  await pressAt(s, boxSel, 600)
  for (let i = 0; i < 16; i++) {
    const d = `.dcal-card [data-iso="${iso}"]`
    if (await vis(s, d).count()) { await pressAt(s, d, 700); return true }
    const back = iso < (await s.page.evaluate(() => { const c = [...document.querySelectorAll('.dcal-card [data-iso]')].filter(e => e.getBoundingClientRect().width > 1); return c[10]?.dataset.iso || '' }))
    const nx = `.dcal-card .dcal-nav[aria-label="${back ? 'Previous month' : 'Next month'}"]`
    if (!(await vis(s, nx).count())) break
    await pressAt(s, nx, 350)
  }
  say('  pickDate: no day', iso); await s.page.keyboard.press('Escape'); return false
}
/* the sheet's whole state for the log: title, chips, date, line, refusal/blocked/err */
export async function sheet(s, which) {
  const stem = which === 'exist' ? 'postout' : which === 'drag' ? 'sel-po' : 'po'
  const o = { chips: await chips(s, stem), date: await dateOf(s, stem + '-date'), line: await textOf(s, stem + '-line') }
  for (const k of ['blocked', 'err', 'locked', 'delete-ask', 'undo']) { const t = await textOf(s, stem + '-' + k); if (t) o[k] = t }
  if (which === 'one') { const t = await textOf(s, 'po-delete-ask'); if (t) o.ask = t; const n = await noteNow(s); if (n) o.note = n }
  const err = await s.page.evaluate(() => [...document.querySelectorAll('.po-warn .note, [role="alert"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean))
  if (err.length) o.warns = err
  return o
}
export const sheetBox = s => s.page.evaluate(() => { const e = [...document.querySelectorAll('[data-testid="postout-sheet"], [data-testid="bid-box"], .sheet, [role="dialog"]')].find(e => { const r = e.getBoundingClientRect(); return r.width > 50 && r.height > 50 }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
/* a man's day pressed on the grid (his posted-out day opens the existing sheet; an ordinary day the one-day window) */
export async function period(s, iso) {
  const yy = iso.slice(2, 4)
  const r = await s.page.evaluate(yy => { const sel = [...document.querySelectorAll('[data-testid="war-picker"]')].find(e => e.getBoundingClientRect().width > 1); if (!sel) return null; const cur = sel.selectedOptions[0]?.textContent || ''; if (new RegExp('DEC ' + yy + '\\b').test(cur)) return 'already'; const o = [...sel.options].find(o => new RegExp('DEC ' + yy + '\\b').test(o.textContent)); return o ? o.value : null }, yy)
  if (r != null && r !== 'already') { await s.page.locator(TT('war-picker')).filter({ visible: true }).first().selectOption(r); await sleep(1500); say('  period picked for', iso) }
}
export async function dayOf(s, cs, iso, ms = 900) {
  await lw(s)
  await period(s, iso)
  const pid = await pidOf(s, cs)
  if (!pid) { say('  dayOf: no row', cs); return null }
  const cell = await toCell(s, pid, iso)
  if (!cell) return null
  await bring(s, cell, ms)
  return { pid, cell }
}
export const sheetOpen = async s => (await boxOf(s, TT('postout-sheet'))) ? 'exist' : (await boxOf(s, TT('po-confirm'))) ? 'one' : (await boxOf(s, TT('bid-more'))) ? 'bid' : (await boxOf(s, TT('sel-po-confirm'))) ? 'drag' : null
/* the one-day door: an ordinary day -> More -> Post out */
export async function oneDay(s, cs, iso) {
  const d = await dayOf(s, cs, iso); if (!d) return null
  if (!(await boxOf(s, TT('bid-more')))) { say('  oneDay: no More on', cs, iso, await sheetOpen(s)); return null }
  await pressAt(s, TT('bid-more'), 500)
  if (!(await boxOf(s, TT('bid-postout')))) { say('  oneDay: no Post out in the menu'); return { ...d, menu: await s.page.evaluate(() => [...document.querySelectorAll('[role="menu"] button, .menu button, [data-testid^="bid-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).join(' | ')) } }
  await pressAt(s, TT('bid-postout'), 800)
  return d
}
/* his Users row's posting tag, on whatever Users page is on screen (own page or a fold) */
export const tagOf = (s, pid) => s.page.evaluate(pid => [...document.querySelectorAll(`[data-testid="po-tag-${pid}"]`)].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()), pid)
export const heads = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin h4.adm-sub, #page-admin .adm-sub, #page-admin [data-fold], [data-testid^="acc-fold-"] > :first-child')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter((x, i, a) => x && a.indexOf(x) === i))
export async function openFold(s, num) {
  const id = await s.page.evaluate(num => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim())); return b ? b.dataset.fold : null }, String(num))
  if (!id) { say('  openFold: none', num); return null }
  const sel = `#page-admin [data-fold="${id}"]`
  if ((await s.page.getAttribute(sel, 'aria-expanded')) !== 'true') await bring(s, sel, 800)
  return id
}
export const foldRead = (s, id) => s.page.evaluate(id => {
  const t = e => e.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const b = document.querySelector(`#page-admin [data-fold="${id}"]`)
  const root = b?.parentElement
  const parts = {}
  for (const k of ['people', 'outgoing', 'incoming']) {
    const p = [...(root || document).querySelectorAll(`[data-testid="acc-fold-${k}"]`)].find(e => e.getBoundingClientRect().height > 1)
    if (!p) continue
    parts[k] = { head: t(p.firstElementChild || p).slice(0, 40), rows: [...p.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() + ([...r.querySelectorAll('[data-testid^="po-tag-"], .od-po')].filter(x => x.getBoundingClientRect().width > 1).map(x => '<' + t(x) + '>').filter((x, i, a) => a.indexOf(x) === i).join('')) + ([...r.querySelectorAll('.po-warn, .note.warn, .acc-hold, [class*="hold"]')].filter(x => x.getBoundingClientRect().width > 1).map(x => '{' + t(x) + '}').join(''))) }
  // the fold's own one list (nobody leaving or joining): its rows straight under the fold
  if (!Object.keys(parts).length && root) parts.list = { rows: [...root.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && !r.closest('#accOutList, #accInList, #accOtherList, #accViewList')).map(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() + ([...r.querySelectorAll('[data-testid^="po-tag-"], .od-po')].filter(x => x.getBoundingClientRect().width > 1).map(x => '<' + t(x) + '>').join('')) + (/last admin/.test(r.textContent) ? '{' + (r.textContent.match(/[^.]*last admin[^.]*\.[^.]*\./) || [''])[0].trim() + '}' : '')) }
  }
  return { fold: b ? t(b) : null, expanded: b?.getAttribute('aria-expanded'), parts }
}, id)
export const results = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: String(typeof saw === 'string' ? saw : J(saw)).replace(/\s+/g, ' ').slice(0, 9000), pics: [].concat(pics) }
  results.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`); return r
}
export function dump(file) { writeFileSync(resolve(TMP, file), J(results, null, 1)) }
