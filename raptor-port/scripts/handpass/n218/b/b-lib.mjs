// b-lib v1 (29 Nov 26) - chat 218, walker B of D2826's FULL bug check: Hunter's own move and the other side.
// Brief: docs/superpowers/briefs/2026-11-29-msq-s2-d2826-walker-brief.md; share: "Walker B" of
// docs/superpowers/briefs/2026-11-29-msq-s2-d2826-scenarios.md. The app is the FROZEN build served at 4861 (bundle
// index-4V0gMb40.js) - never rebuilt here. Built from scripts/handpass/n204/q2425-lib.mjs (mk, clockTo, world) and
// draw-q25.mjs (writeHome), WITHOUT their toast patch: every note seen here is the app's own.
//   world()        Saber's presses on a desktop: Admin -> Squadrons -> "+ New squadron" 150 (first admin Kestrel); Admin ->
//                  Users -> Hunter's row -> Access to 149: Plan -> Save; and one stranger's Request access to 142
//                  ("Newface", newface@mail) from the sign-in card. The saved data is copied into each scenario's FRESH
//                  browser (Playwright's storage copy) - a stated shared start, each scenario its own world after that.
//   mk(dev)        'd' = desktop Chromium 1536x864; 'p' = phone WebKit 390x844, touch, 3x. Singapore time; the page clock
//                  installed at `clock` and left RUNNING; every note element change logged by a MutationObserver.
//   plantMove()    THE MOVE ONLY IS PLANTED (the host's call 1): his home rows, the old squadron from 1 Jan, the new from
//                  the move day, written at the sign-in card, then a reload. Everything else is a press.
import { mkdirSync, existsSync, writeFileSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const LAUNCH = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
export const URL_ = process.env.B_URL || 'http://localhost:4861/'
export const BUNDLE = 'index-4V0gMb40.js'
export const OUT = process.env.B_OUT || resolve(ROOT, 'docs/img/handpass/2026-11-29-msq-s2-d2826/b'); mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n218-b'); mkdirSync(TMP, { recursive: true })
export const T = s => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(s) ? s : s + '+08:00')
export const EVE = '2026-07-15T23:40:00', MOVE_DAY = '2026-07-16'
export const PASS = { ad: 'a', us: 'us', ad2: 'a2', ad9: 'a9', us9: 'us9' }
export const PID = { ad: 'stiff', us: 'bane', ad2: 'prowler', ad9: 'kes9', us9: 'osp9' }
const LOG = resolve(OUT, 'log.txt')
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const FACT = (k, v) => say(`FACT ${k}=${JSON.stringify(v)}`)
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const nrm = s => String(s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
say('b-lib v1 (29 Nov 26) - url', URL_, 'pictures', OUT)

/* the note log: every change of #toastEl (its words replaced, its style) with the page clock and the real clock */
const NOTE_WATCH = () => {
  window.__nlog = []
  const rec = (why) => { const t = document.getElementById('toastEl'); if (!t) return; window.__nlog.push({ why, d: Date.now(), p: Math.round(performance.now()), text: (t.textContent || '').replace(/\s+/g, ' ').trim(), op: t.style.opacity }) }
  const hook = t => { if (t.__w) return; t.__w = 1; new MutationObserver(ms => { for (const m of ms) rec(m.type === 'attributes' ? 'style' : 'text') }).observe(t, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style'] }); rec('made') }
  const start = () => { const t = document.getElementById('toastEl'); if (t) hook(t); new MutationObserver(() => { const t = document.getElementById('toastEl'); if (t) hook(t) }).observe(document.body, { childList: true }) }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start)
}

const browsers = {}
export async function mk(dev = 'd', { clock = EVE, storageState } = {}) {
  const phone = dev === 'p'
  if (!browsers[dev]) browsers[dev] = phone ? await webkit.launch() : await chromium.launch(LAUNCH)
  const ctx = await browsers[dev].newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState,
    ...(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1536, height: 864 } }) })
  if (clock) await ctx.clock.install({ time: T(clock) })
  await ctx.addInitScript(NOTE_WATCH)
  const page = await ctx.newPage()
  const s = { ctx, page, dev, phone, errs: [], shots: [] }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say(m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say(t); s.errs.push(t) } })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say(t); s.errs.push(t) } })
  page.on('dialog', d => { say(`DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  return s
}
export async function closeAll() { for (const k of Object.keys(browsers)) { await browsers[k].close().catch(() => {}); delete browsers[k] } }
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function open(s) {
  await s.page.goto(URL_); await s.page.waitForSelector('#luser', { timeout: 20000 })
  const js = await s.page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
}
export async function signIn(s, u, p = PASS[u]) {
  const { page } = s
  if (!(await page.locator('#luser:visible').count())) { await open(s) }
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
  await page.waitForTimeout(900)
  say('signed in', u)
}
/* a press: a tap on the phone (a picture within ~100ms of the lift, then the settled one - D1281), a click on the desktop */
export async function press(s, l, name = null, settle = 600) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (s.phone) {
    await l.tap({ timeout: 8000 })
    if (name) { await sleep(40); await pic(s, name + '-tap') }
  } else {
    const b = await l.boundingBox()
    if (b) { await s.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await s.page.mouse.down(); await s.page.mouse.up() } else await l.click({ timeout: 8000 })
  }
  await sleep(settle)
  if (name && s.phone) await pic(s, name + '-settled')
}
export async function pic(s, name, clip) {
  const file = `${name}.png`
  await s.page.screenshot({ path: resolve(OUT, file), ...(clip ? { clip } : {}) }).catch(e => say('PICFAIL', name, String(e).slice(0, 100)))
  s.shots.push(file); return file
}
export async function signOut(s) {
  const { page } = s
  if (s.phone && await page.locator('#burger:visible').count()) { await page.locator('#burger').tap(); await sleep(600) }
  const b = page.locator('#logout').filter({ visible: true }).first()
  if (await b.count()) { if (s.phone) await b.tap(); else await b.click() }
  else { const g = page.getByRole('button', { name: /sign out|log ?out/i }).filter({ visible: true }).first(); if (s.phone) await g.tap(); else await g.click() }
  await page.waitForSelector('#luser', { timeout: 20000 }); await sleep(700)
  say('signed out')
}
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) {
  const { page } = s
  if (s.phone) { await page.locator('#burger').tap(); await sleep(600); await page.locator(`#drawerNav a[data-page="${name}"]`).filter({ visible: true }).first().tap() }
  else await vis(s, `#topnav a[data-page="${name}"]`).first().click()
  await page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 10000 }).catch(() => say('go: CURPAGE never read', name))
  await sleep(900)
}
/* an Admin section by its card (the phone's category list, the desktop's left column) */
export async function adminCat(s, label, name = null) {
  if (await curPage(s) !== 'admin') await go(s, 'admin')
  if (await vis(s, '.adm-back').count()) await press(s, '.adm-back', null, 500)
  await press(s, vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^' + label) }).first(), name, 800)
}
export const cats = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 0).map(b => b.innerText.replace(/\s+/g, ' ').trim()))
export async function pickSq(s, num) {
  if (s.phone) { await s.page.locator('#burger:visible').count() } // the picker sits in the bar on both
  await press(s, '#sqnMenuBtn', null, 500)
  const row = vis(s, '#sqnMenu .sqm-row').filter({ has: s.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  await press(s, row, null, 1000)
  FACT('picked', { want: num, bar: await barSq(s) })
}
export const barSq = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const m = [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].find(shown)
  return m ? m.textContent.replace(/\s+/g, ' ').trim() : null
})
export const badge = s => s.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null)
/* the page names a person can reach: desktop the drawn top-bar names; phone the side menu's names (not display:none) */
export const navTabs = s => s.page.evaluate(() => {
  const top = [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 0)
  const list = top.length ? top : [...document.querySelectorAll('#drawerNav a[data-page]')].filter(a => getComputedStyle(a).display !== 'none' && !a.closest('[hidden]'))
  return list.map(a => a.dataset.page).filter((v, i, a) => a.indexOf(v) === i)
})
export const boxOf = (s, sel) => s.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }
}, sel)
export const formNow = s => s.page.evaluate(() => {
  const f = document.querySelector('#accAddBlock'); const v = id => document.querySelector(id)?.value ?? null
  return f && f.getBoundingClientRect().height > 0 ? { open: true, cs: v('#accAddCs'), ini: v('#accAddIni'), seat: v('#accAddSeat'), cat: v('#accAddCat'), name: v('#accAddName'), role: v('#accAddRole'), postIn: document.querySelector('#accAddPostIn')?.getAttribute('data-value') ?? null, opener: !!document.querySelector('#accAddOpen') } : { open: false, opener: !!([...document.querySelectorAll('#accAddOpen')].find(b => b.getBoundingClientRect().width > 0)) }
})
/* the note as DRAWN now: words, inline + computed opacity, box, inside the screen */
export const noteNow = s => s.page.evaluate(() => {
  const t = document.getElementById('toastEl'); if (!t) return { shown: false }
  const c = getComputedStyle(t), r = t.getBoundingClientRect()
  const inside = r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5
  return { shown: +c.opacity > 0.05 && c.visibility !== 'hidden' && c.display !== 'none' && r.width > 1, text: (t.textContent || '').replace(/\s+/g, ' ').trim(), op: +(+c.opacity).toFixed(2), at: t.dataset.at || null, box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, inside, vw: innerWidth, vh: innerHeight }
})
export const nlog = s => s.page.evaluate(() => window.__nlog || [])
/* how many times the note's words were SET to a sentence (each childList change = one toast() / one batch flush) */
export async function sayings(s, since = 0) {
  /* 'made' is the note element's first appearance (its words were set before it was added to the page) */
  const l = (await nlog(s)).filter(e => e.p >= since && (e.why === 'text' || e.why === 'made') && e.text)
  return l.map(e => e.text)
}
export const perfNow = s => s.page.evaluate(() => Math.round(performance.now()))
export async function noteClip(s) {
  const n = await noteNow(s); if (!n.box || n.box.w < 2) return null
  const pad = 12, x = Math.max(0, n.box.x - pad), y = Math.max(0, n.box.y - pad)
  return { x, y, width: Math.min(n.vw, n.box.x + n.box.w + pad) - x, height: Math.min(n.vh, n.box.y + n.box.h + pad) - y }
}
/* wait for the note to show (real clock, the page clock running), picture it at once, then read it settled */
export async function catchNote(s, name, timeout = 9000, since = 0) {
  const t0 = Date.now()
  /* a NEW note only: one set since `since` (a receipt still fading from before is not it) */
  while (Date.now() - t0 < timeout) { if ((await sayings(s, since)).length) { const n = await noteNow(s); if (n.shown && n.text) break } await sleep(40) }
  if (!(await sayings(s, since)).length) return { seen: false, first: await noteNow(s) }
  const first = await noteNow(s)
  if (!first.shown) return { seen: false, first }
  const f1 = await pic(s, name + '-first')
  await sleep(350)
  const n = await noteNow(s)
  const clip = await noteClip(s)
  const f2 = await pic(s, name + '-note')
  const f3 = clip ? await pic(s, name + '-note-close', clip) : null
  return { seen: true, first, settled: n, pics: [f1, f2, f3].filter(Boolean) }
}
/* T: the page clock jumped to 23:59:57, then left to RUN in real time through 00:00:01 (the app's own wake fires) */
export async function midnightT(s) {
  const now = await s.page.evaluate(() => Date.now())
  const ms = T('2026-07-15T23:59:57').getTime() - now
  if (ms > 0) await s.page.clock.fastForward(ms)
  FACT('clock', { at: await s.page.evaluate(() => new Date().toString()) })
}
export async function waitClock(s, iso, max = 15000) {
  const t0 = Date.now(); while (Date.now() - t0 < max) { if (await s.page.evaluate(x => Date.now() >= x, T(iso).getTime())) return true; await sleep(100) } return false
}
export const unitIdOf = (s, num) => s.page.evaluate(num => {
  for (const k of Object.keys(localStorage)) { if (!k.startsWith('raptor:settings/unit:')) continue
    try { const v = JSON.parse(localStorage.getItem(k)); if (v && String(v.num) === String(num)) return v.id } catch {} }
  return null
}, num)
/* SETUP - THE MOVE ONLY IS PLANTED (no screen saves a move; the host's call 1) */
export async function plantMove(s, { pid, from = 'u142', to, day = MOVE_DAY }) {
  const res = await s.page.evaluate(m => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('raptor:settings/home:'))
    const has = keys.some(k => { try { return JSON.parse(localStorage.getItem(k)).pid === m.pid } catch { return false } })
    const id = n => 'h' + (Date.now() + n).toString(36) + Math.random().toString(36).slice(2, 6)
    const out = []
    if (!has) { const a = id(0); localStorage.setItem('raptor:settings/home:' + a, JSON.stringify({ id: a, pid: m.pid, unit: m.from, from: '2026-01-01' })); out.push(a) }
    const b = id(1); localStorage.setItem('raptor:settings/home:' + b, JSON.stringify({ id: b, pid: m.pid, unit: m.to, from: m.day })); out.push(b)
    return { hadRow: has, wrote: out }
  }, { pid, from, to, day })
  await s.page.reload(); await s.page.waitForSelector('#luser', { timeout: 20000 }); await sleep(500)
  FACT('PLANTED move', { pid, from, to, day, ...res })
}
/* the saved roster: is a callsign on it, and whose */
export const rosterHas = (s, cs) => s.page.evaluate(cs => {
  const hits = []
  for (const k of Object.keys(localStorage)) { const v = localStorage.getItem(k); if (v && v.includes('"' + cs + '"') && /people|person|home|account/i.test(k)) hits.push(k) }
  return hits
}, cs)

/* the world every scenario starts from - made by presses (see the head) */
const WORLD = resolve(TMP, 'state-world.json')
export async function world() {
  if (existsSync(WORLD) && !process.env.FRESH) return WORLD
  const s = await mk('d', { clock: '2026-07-15T22:00:00' })
  const { page } = s
  try {
    await open(s)
    /* Newface asks for access to 142 from the sign-in card */
    await page.fill('#luser', 'newface@mail'); await page.fill('#lpass', 'x')
    await page.click('#loginForm button[type=submit]'); await page.waitForSelector('#accessRequest')
    await page.selectOption('#accSqn', { label: '142' })
    await page.fill('#accCs', 'Newface'); await page.selectOption('#accSeat', 'RCP'); await page.selectOption('#accCat', 'C')
    await page.click('#accSend'); await page.waitForSelector('#accessWaiting')
    await page.click('#accOut'); await page.waitForSelector('#luser')
    FACT('world.newface', 'sent')
    await signIn(s, 'ad')
    await adminCat(s, 'Squadrons')
    await press(s, '#sqNew', null, 500)
    await page.fill('#sqNewNum', '150'); await page.selectOption('#sqNewPlace', 'p1').catch(() => {})
    await page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
    await press(s, '#sqNewSave', null, 1000)
    FACT('world.150', { list: nrm(await page.locator('#sqList').first().innerText().catch(() => '')).slice(0, 200) })
    await adminCat(s, 'Users')
    const r = page.locator(`[data-person="prowler"] .acc-tap`).first(); await r.scrollIntoViewIfNeeded(); await r.click()
    await page.waitForSelector('[data-testid="acc-sq"]', { timeout: 8000 }); await sleep(300)
    const b = page.locator(`[data-testid="acc-sq"] [aria-label="Access to 149"] button[data-line="plan"]`)
    if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click()
    await page.locator('#accEdSave').click(); await sleep(900)
    FACT('world.hunterPlan', { note: (await noteNow(s)).text, row: nrm(await page.locator('[data-person="prowler"]').first().innerText().catch(() => '')).slice(0, 160) })
    FACT('world.u150', await unitIdOf(s, 150))
    await go(s, 'viewsched')
    writeFileSync(WORLD, JSON.stringify(await s.ctx.storageState()))
    FACT('world.errs', s.errs)
  } finally { await s.ctx.close().catch(() => {}) }
  return WORLD
}
/* the results */
export const ROWS = []
export function row(id, dev, verdict, saw, pics = []) {
  const r = { id, dev, verdict, saw: nrm(typeof saw === 'string' ? saw : JSON.stringify(saw)).slice(0, 900), pics }
  ROWS.push(r); say(`ROW ${verdict} | ${id} | ${dev} | ${r.saw} | ${pics.join(' ')}`)
  appendFileSync(resolve(OUT, 'rows.jsonl'), JSON.stringify(r) + '\n')
}
