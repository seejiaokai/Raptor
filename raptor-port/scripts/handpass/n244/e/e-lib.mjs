// e-lib v1 - walker E's kit for chat 244's walk of S2's card answers (4 Dec 26, an Opus 5.5 walker). Copied from the
// cards kit docs/mock/2026-12-03-msq-s2-u6-cards2/k-lib.mjs (untouched) with: his PC = Chromium STARTED at 1.25,
// window 1536x730, nothing emulated (the brief); the frozen build D:/wt/u6c-dist-3b1e19143 (index-BSYqDXQl.js) served
// inside the browser at http://localhost:4861 (checked free; nothing binds it); the worlds copied to .tmp/n244-e/worlds;
// pictures to docs/img/handpass/2026-12-04-msq-s2-u6c/e/, logs to .tmp/n244-e/.
import { mkdirSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { serveDist, layWorld, LAUNCH, chromium, webkit } from '../../../drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
export const DIST = process.env.K_DIST || 'D:/wt/u6c-dist-3b1e19143'
export const BUNDLE = process.env.K_BUNDLE || 'index-BSYqDXQl.js'
export const ORIGIN = 'http://localhost:4861'
export const OUT = process.env.E_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-04-msq-s2-u6c/e'); mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n244-e'); mkdirSync(TMP, { recursive: true })
export const WORLDS = resolve(TMP, 'worlds')
const LOG = resolve(TMP, process.env.K_LOG || 'log.txt')
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
say('e-lib v1', new Date().toISOString(), DIST, BUNDLE)
const WORLD = n => JSON.parse(readFileSync(resolve(WORLDS, n + '.json'), 'utf8'))

const browsers = {}
export async function closeAll() { for (const k of Object.keys(browsers)) { await browsers[k].close().catch(() => {}); delete browsers[k] } }
export async function open(worldName, { clock = null, w = 1536, h = 730, scale = 1.25 } = {}) {
  const key = `c${scale}-${w}x${h}`
  if (!browsers[key]) browsers[key] = await chromium.launch({ ...LAUNCH, args: [`--force-device-scale-factor=${scale}`, `--window-size=${w},${h}`] })
  const b = browsers[key]
  const ctx = await b.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: null })
  if (clock) { await ctx.clock.install({ time: clock }); say('  clock installed at', String(clock)) }
  await serveDist(ctx, ORIGIN, DIST)
  if (worldName) say('  laid', typeof worldName === 'string' ? worldName : 'a saved world', await layWorld(ctx, typeof worldName === 'string' ? WORLD(worldName) : worldName, ORIGIN), 'keys')
  const page = await ctx.newPage()
  const s = { ctx, page, errs: [], who: null, phone: false }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say('  !' + t); s.errs.push(t) } })
  page.on('requestfailed', r => { const t = `REQFAIL ${r.url().slice(0, 120)} ${r.failure()?.errorText}`; say('  !' + t); s.errs.push(t) })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP ${r.status()} ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) } })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(ORIGIN + '/')
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  say('  opened', typeof worldName === 'string' ? worldName : 'a saved world', 'bundle ok', await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]))
  return s
}
export async function done(s) { await s.ctx.close().catch(() => {}) }

export const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9', us9: 'us9', mako: 'x' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey', mako: 'Mako' }
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
/* a press like a person's: the part brought into sight, measured, pressed at its middle (never on a pinned part) */
export async function press(s, t, ms = 600) {
  const l = typeof t === 'string' ? vis(s, t).first() : t
  await l.scrollIntoViewIfNeeded().catch(() => {})
  const b = await l.boundingBox()
  if (!b) throw new Error('press: nothing to press ' + t)
  await s.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await sleep(ms)
}
/* a press where it stands, never scrolled to first (pinned parts, jumps, a press whose scenario is where the page stands) */
export async function pressHere(s, t, ms = 600) {
  const l = typeof t === 'string' ? vis(s, t).first() : t
  const b = await l.boundingBox()
  if (!b) throw new Error('pressHere: nothing at ' + t)
  await s.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await sleep(ms)
}
export async function signIn(s, u) {
  const p = s.page
  await p.waitForSelector('#luser:visible', { timeout: 20000 })
  await p.fill('#luser', u); await p.fill('#lpass', PASS[u] ?? 'x')
  await press(s, '#loginForm button[type=submit]', 0)
  await p.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin, #accessWaiting'), null, { timeout: 20000 }).catch(() => say('  sign-in: app not ready?'))
  await sleep(1000); s.who = u; say('  signed in', u, CS[u] || '')
}
export async function signOut(s) {
  const p = s.page
  for (const sel of ['#logout', '#drawerLogout', '#logoutBtn']) if (await vis(s, sel).count()) { await press(s, sel, 0); await p.waitForSelector('#luser:visible', { timeout: 20000 }); await sleep(600); s.who = null; return }
  throw new Error('no sign-out control')
}
export async function as(s, u) { if (s.who) await signOut(s); await signIn(s, u) }
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) {
  await press(s, `#topnav a[data-page="${name}"]`, 1200)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: never reached', name))
}
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') await go(s, 'admin')
  if (await vis(s, '.adm-back').count()) await press(s, '.adm-back', 600)
  await press(s, s.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + label) }).first(), 1000)
}
export const users = s => adminCat(s, 'Users')
export async function pick(s, num) {
  const p = s.page
  if (await vis(s, '#sqnMenuBtn').count()) await press(s, '#sqnMenuBtn', 500)
  const row = vis(s, '.sqm-row').filter({ has: p.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  if (!(await row.count())) { say('  pick: no row for', num); await p.keyboard.press('Escape'); return false }
  await press(s, row, 1400)
  say('  picked', num); return true
}
export const foldUnit = (s, num) => s.page.evaluate(num => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim())); return b ? b.dataset.fold : null }, String(num))
export async function openFold(s, num, want = true) {
  const u = await foldUnit(s, num)
  if (!u) { say('  no fold for', num); return null }
  const isOpen = await s.page.evaluate(u => [...document.querySelectorAll(`#page-admin [data-fold="${u}"]`)].some(b => b.getBoundingClientRect().width > 1 && b.getAttribute('aria-expanded') === 'true'), u)
  if (isOpen !== want) await press(s, `#page-admin [data-fold="${u}"]`, 900)
  return u
}
export const lit = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump + ':' + b.textContent.replace(/\s+/g, ' ').trim() + (b.classList.contains('on') ? '*' : '') + (b.classList.contains('off') ? '(grey)' : '')))
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
export const rest = s => s.page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }), null, { timeout: 15000 }).catch(() => {})
export const boxOf = (s, sel) => s.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }
}, sel)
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
/* a picture cut to a box (viewport coordinates); the whole window when no box */
export async function shot(s, name, clip = null, pad = 10) {
  const opt = { path: resolve(OUT, name + '.png'), scale: 'device' }
  const vw = await s.page.evaluate(() => [innerWidth, innerHeight])
  if (clip) {
    const x = Math.max(0, clip.x - pad), y = Math.max(0, clip.y - pad)
    opt.clip = { x, y, width: Math.min(vw[0], clip.x + clip.w + pad) - x, height: Math.min(vw[1], clip.y + clip.h + pad) - y }
  }
  await s.page.mouse.move(2, vw[1] - 2); await sleep(200)
  await s.page.screenshot(opt)
  say('  picture', name + '.png')
  return name + '.png'
}
/* the page's column of the list (the Users card) - a picture of what matters on Users */
export const listClip = s => s.page.evaluate(() => { const c = document.querySelector('#page-admin [data-testid="acc-groups"]')?.closest('.adm-card, .adm-pane, section') || document.querySelector('#page-admin'); const r = c.getBoundingClientRect(); return { x: Math.max(0, r.left - 10), y: 0, w: Math.min(innerWidth, r.width + 20), h: innerHeight } })
const TT = id => `[data-testid="${id}"]`
export async function pickDate(s, boxSel, iso) {
  await press(s, boxSel, 600)
  for (let i = 0; i < 20; i++) {
    const d = vis(s, `.dcal-card [data-iso="${iso}"]`)
    if (await d.count()) { await press(s, d.first(), 600); return true }
    const nx = vis(s, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!(await nx.count())) break
    await press(s, nx.first(), 350)
  }
  say('  pickDate: no day', iso); return false
}
export async function lwGrid(s) {
  if (await curPage(s) !== 'leavewar') { await go(s, 'leavewar'); await sleep(1500) }
  if (await vis(s, TT('lw-tab-grid')).count()) await press(s, TT('lw-tab-grid'), 800)
}
export const pidOf = (s, cs) => s.page.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
/* the Leave War's one-day sheet: the man's cell of today, More, Post out, the outcome (left as it opens when null), the date */
export async function postOut(s, cs, outcome, iso, todayIso, pic = null) {
  const P = s.page
  await lwGrid(s)
  const pid = await pidOf(s, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${todayIso}`)
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await press(s, TT('month-DEC'), 1200)
  if (!(await vis(s, cell).count())) return { ok: false, why: 'no cell' }
  await press(s, cell, 800)
  await press(s, TT('bid-more'), 500)
  await press(s, TT('bid-postout'), 700)
  const lit0 = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="po-"][aria-pressed="true"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid))
  if (outcome) { const chip = vis(s, TT('po-' + outcome)).first(); if ((await chip.getAttribute('aria-pressed')) !== 'true') await press(s, chip, 400) }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(s, TT('po-date'), iso)
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  const line = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  if (pic) await shot(s, pic)
  await press(s, TT('po-confirm'), 900)
  const note = await noteNow(s)
  if (await vis(s, TT('bid-cancel')).count()) { await P.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, pid, outcome: outcome || '(as opened)', lit0, d0, d1, ok: d1 === iso, line, note }
  say('  posted', JSON.stringify(r))
  return r
}
export const sgToday = () => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` }
/* every heading on Users drawn now: the page's own (h4.adm-sub), each fold's button, each fold part's heading */
export const heads = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin h4.adm-sub, #page-admin [data-fold]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
/* a fold's parts as drawn: each part's heading, its rows (callsign + tag words as drawn), "Nobody matches." */
export const foldRead = (s, u) => s.page.evaluate(u => {
  const btn = [...document.querySelectorAll(`#page-admin [data-fold="${u}"]`)].find(b => b.getBoundingClientRect().width > 1)
  if (!btn) return null
  const box = btn.closest('.od-arch'); const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const row = r => ({ cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), sub: t(r.querySelector('.acc-sub')), tag: r.querySelector('.od-po') ? t(r.querySelector('.od-po')) : null, open: r.classList.contains('od-row-on') })
  const parts = [...box.querySelectorAll(':scope > .od-grp')].map(g => ({ testid: g.dataset.testid, id: g.id || null, head: t(g.querySelector('h4')), expanded: g.querySelector('h4 button')?.getAttribute('aria-expanded') ?? null, rows: [...g.querySelectorAll('.acc-row[data-person]')].map(row), nobody: !!g.querySelector('.od-gnomatch') }))
  const flat = box.querySelector(':scope > .acc-list') ? [...box.querySelectorAll(':scope > .acc-list .acc-row[data-person]')].map(row) : null
  return { button: t(btn), expanded: btn.getAttribute('aria-expanded'), parts, flat }
}, u)
/* the squadron's own page: People head, own groups */
export const ownRead = s => s.page.evaluate(() => {
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const row = r => ({ cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), tag: r.querySelector('.od-po') ? t(r.querySelector('.od-po')) : null, sub: t(r.querySelector('.acc-sub')) })
  const grp = id => { const g = document.getElementById(id); if (!g || g.getBoundingClientRect().height < 1) return null; return { head: t(g.querySelector('h4')), rows: [...g.querySelectorAll('.acc-row[data-person]')].map(row) } }
  return { people: t(document.getElementById('accPeopleHead')), peopleRows: [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].map(row).length, outgoing: grp('accOutgoing'), incoming: grp('accIncoming'), others: t(document.getElementById('accOtherHead')) }
})
export const typeSearch = async (s, text) => { const b = await boxOf(s, '#accFind'); await s.page.mouse.click(b.x + b.w / 2, b.y + b.h / 2); await s.page.keyboard.press('Control+A'); await s.page.keyboard.press('Backspace'); if (text) await s.page.keyboard.type(text, { delay: 40 }); await sleep(700) }
export const clearSearch = s => typeSearch(s, '')
export const scrollYOf = s => s.page.evaluate(() => Math.round(scrollY))
