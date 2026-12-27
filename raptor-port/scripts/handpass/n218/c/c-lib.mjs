// c-lib - walker C of chat 218's FULL bug check of D2826 (29 Nov 26). The frozen build at http://localhost:4861/
// (bundle index-4V0gMb40.js) is served by the host; nothing here builds or writes app code. Every world is a fresh
// browser context on real storage (never ?fresh=1), Singapore time, the page clock installed and left RUNNING.
// A planted move (the host's call 1) is written only by plantMove(), before sign-in, and each line that uses one says so.
import { mkdirSync, existsSync, appendFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const LAUNCH = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
export const ORIGIN = 'http://localhost:4861'
export const BUNDLE = 'index-4V0gMb40.js'
export const OUT = process.env.C_OUT || resolve(ROOT, 'docs/img/handpass/2026-11-29-msq-s2-d2826/c')
mkdirSync(OUT, { recursive: true })
const LOG = resolve(OUT, process.env.C_LOG || 'log.txt')
export const VERSION = 'c-lib v1 (29 Nov 26)'
export const PASS = { ad: 'a', us: 'us', ad2: 'a2', ad9: 'a9', us9: 'us9' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey' }
export const PID = { ad: 'stiff', us: 'bane', ad2: 'prowler', ad9: 'kes9', us9: 'osp9' }
export const T = s => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(s) ? s : s + '+08:00')
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const nrm = s => String(s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
say(VERSION, 'out', OUT)

let BR = { d: null, p: null }
export async function closeAll() { for (const k of ['d', 'p']) if (BR[k]) { await BR[k].close().catch(() => {}); BR[k] = null } }

/* the note watcher: every change to #toastEl's words and opacity, stamped with the page's clock and a real counter.
   Installed before the page's own script, so it survives reloads (each reload starts a new log). */
const WATCH = () => {
  window.__nl = []; window.__nlk = 0
  const hook = () => {
    const t = document.getElementById('toastEl'); if (!t || t.__w) return !!t
    t.__w = 1
    /* the note's element is made with its first words already in it: that first saying is logged as it is attached */
    window.__nl.push({ k: ++window.__nlk, at: new Date().toString().slice(16, 24), kinds: ['words', 'attach'], text: t.textContent.replace(/\s+/g, ' ').trim(), op: t.style.opacity })
    new MutationObserver(recs => {
      const kinds = [...new Set(recs.map(r => r.type === 'attributes' ? 'style' : 'words'))]
      window.__nl.push({ k: ++window.__nlk, at: new Date().toString().slice(16, 24), kinds, text: t.textContent.replace(/\s+/g, ' ').trim(), op: t.style.opacity })
    }).observe(t, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style'] })
    return true
  }
  new MutationObserver(() => hook()).observe(document, { childList: true, subtree: true })
}

export async function world({ phone = false, now = '2026-07-15T23:40:00', moves = [], scale = 1, state = undefined } = {}) {
  const P = phone ? 'p' : 'd'
  if (!BR[P]) BR[P] = phone ? await webkit.launch() : await chromium.launch({ ...LAUNCH, ...(scale !== 1 ? { args: [`--force-device-scale-factor=${scale}`] } : {}) })
  const ctx = await BR[P].newContext({
    timezoneId: 'Asia/Singapore', locale: 'en-GB',
    ...(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
      : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 }),
    storageState: state,
  })
  await ctx.clock.install({ time: T(now) })
  await ctx.addInitScript(WATCH)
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
  if (moves.length) {
    for (const m of moves) say('  SETUP planted move (host call 1)', m, await plantMove(page, m))
    await page.reload(); await page.waitForSelector('#luser', { timeout: 20000 }); await sleep(600)
  }
  return w
}
/* where a callsign stands in the saved data: each Leave War profile (its squadron and post-in) */
export const whereIs = (w, cs) => w.page.evaluate(cs => {
  const out = []
  for (const k of Object.keys(localStorage)) {
    const m = /^raptor:leavewar\/([^@]+)@profile:(.+)$/.exec(k); if (!m) continue
    try { const v = JSON.parse(localStorage.getItem(k)); if (v?.post?.callsign === cs) out.push({ unit: m[1], pid: m[2], from: v.post.from, seat: v.post.seat, q: v.post.q }) } catch {}
  }
  return out
}, cs)
/* the base world, made once by Saber's own presses and copied into each scenario's fresh browser */
export async function baseWorld(file) {
  if (existsSync(file) && !process.env.FRESH) return file
  const w = await world({ now: '2026-07-15T22:00:00' })
  await signIn(w, 'ad')
  await make150(w)
  await givePlan(w, PID.ad2, '149', 'plan')
  await go(w, 'viewsched')
  await signOut(w)
  writeFileSync(file, JSON.stringify(await w.ctx.storageState()))
  say('  base world saved', file, 'errs', w.errs)
  await close(w)
  return file
}
export async function close(w) { await w.ctx.close().catch(() => {}) }

/* the move PLANTED (no screen saves one): his old squadron from 1 Jan, the new from the move day */
export async function plantMove(page, m) {
  return page.evaluate(m => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('raptor:settings/home:'))
    const has = keys.some(k => { try { return JSON.parse(localStorage.getItem(k)).pid === m.pid } catch { return false } })
    const id = n => 'h' + (Date.now() + n).toString(36) + Math.random().toString(36).slice(2, 6)
    const out = []
    if (!has) { const a = id(0); localStorage.setItem('raptor:settings/home:' + a, JSON.stringify({ id: a, pid: m.pid, unit: m.from, from: '2026-01-01' })); out.push(a) }
    const b = id(1); localStorage.setItem('raptor:settings/home:' + b, JSON.stringify({ id: b, pid: m.pid, unit: m.to, from: m.day })); out.push(b)
    return out
  }, m)
}
export const unitIdOf = (w, num) => w.page.evaluate(num => {
  for (const k of Object.keys(localStorage)) { if (!k.startsWith('raptor:settings/unit:')) continue; try { const v = JSON.parse(localStorage.getItem(k)); if (v && String(v.num) === String(num)) return v.id } catch {} }
  return null
}, num)

const QUIET = '*{scroll-behavior:auto !important}'
export async function signIn(w, u, pass) {
  const p = w.page
  await p.waitForSelector('#luser', { timeout: 20000 })
  await p.fill('#luser', u); await p.fill('#lpass', pass ?? PASS[u] ?? u)
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
  await sleep(900)
  await p.addStyleTag({ content: QUIET }).catch(() => {})
  w.user = u
  say('  signed in', u, CS[u] || '')
}
export async function signOut(w) {
  const p = w.page
  if (w.phone && await p.locator('#burger:visible').count()) { await p.locator('#burger').tap(); await sleep(600) }
  const b = p.locator('#logout:visible, #drawerLogout:visible').first()
  if (await b.count()) { if (w.phone) await b.tap(); else await b.click() }
  else { const r = p.getByRole('button', { name: /sign out|log ?out/i }).first(); if (w.phone) await r.tap(); else await r.click() }
  await p.waitForSelector('#luser:visible', { timeout: 20000 }); await sleep(800)
  say('  signed out', w.user); w.user = null
}
export const loc = (w, t) => (typeof t === 'string' ? w.page.locator(t).filter({ visible: true }).first() : t)
export async function tap(w, t, ms = 400) { const l = loc(w, t); await l.scrollIntoViewIfNeeded().catch(() => {}); if (w.phone) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 }); await sleep(ms) }
export const curPage = w => w.page.evaluate(() => window.CURPAGE ?? null)
export async function go(w, name) {
  const p = w.page
  if (w.phone) { await tap(w, '#burger', 600); await tap(w, `#drawerNav a[data-page="${name}"]`, 1200) }
  else await tap(w, `#topnav a[data-page="${name}"]`, 1200)
  await p.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
export async function adminCat(w, label) {
  if (await curPage(w) !== 'admin') await go(w, 'admin')
  if (await w.page.locator('.adm-back:visible').count()) await tap(w, '.adm-back', 600)
  await tap(w, w.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + label) }).first(), 900)
}
export async function pick(w, num) {
  await tap(w, '#sqnMenuBtn', 500)
  const row = w.page.locator('#sqnMenu .sqm-row').filter({ visible: true }).filter({ has: w.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  await tap(w, row, 1200)
  say('  picked', num, 'bar', await barSq(w))
}
export const barSq = w => w.page.evaluate(() => {
  const m = [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].find(e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 })
  return m ? m.textContent.replace(/\s+/g, ' ').trim() : null
})
export const badge = w => w.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null)

/* the world's set-up through Saber's own presses: 150 made (first admin Kestrel), Hunter given Plan of 149 */
export async function make150(w) {
  const p = w.page
  await adminCat(w, 'Squadrons')
  await tap(w, '#sqNew', 500)
  await p.fill('#sqNewNum', '150'); await p.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await p.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await tap(w, '#sqNewSave', 1200)
  const ok = (await p.locator('#sqList').first().innerText().catch(() => '')).includes('150')
  say('  SETUP 150 made by presses:', ok)
  if (!ok) throw new Error('150 not made')
}
export async function givePlan(w, pid, num, line = 'plan') {
  const p = w.page
  await adminCat(w, 'Users')
  await tap(w, p.locator(`[data-person="${pid}"] .acc-tap`).first(), 600)
  await p.waitForSelector('[data-testid="acc-sq"]', { timeout: 8000 })
  const b = p.locator(`[data-testid="acc-sq"] [aria-label="Access to ${num}"] button[data-line="${line}"]`)
  if ((await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 300)
  await tap(w, '#accEdSave', 900)
  const n = await noteNow(w); say('  SETUP', pid, line, num, '->', n); return n
}

/* the add form */
export const form = w => w.page.evaluate(() => {
  const f = document.querySelector('#accAddBlock')
  const v = id => document.querySelector(id)?.value ?? null
  const pb = document.querySelector('#accAddPostIn')
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  return {
    open: shown(f), opener: shown(document.querySelector('#accAddOpen')),
    cs: v('#accAddCs'), ini: v('#accAddIni'), seat: v('#accAddSeat'), cat: v('#accAddCat'), sign: v('#accAddName'), role: shown(document.querySelector('#accAddRole')) ? v('#accAddRole') : '(hidden)',
    postIn: pb ? (pb.getAttribute('data-value') || '') : null, postInText: pb ? pb.innerText.replace(/\s+/g, ' ').trim() : null,
    btn: document.querySelector('#accAdd')?.textContent.trim() ?? null,
  }
})
export async function openAdd(w) { await tap(w, '#accAddOpen', 700) }
export async function typeCs(w, cs) { const l = loc(w, '#accAddCs'); if (w.phone) await l.tap(); else await l.click(); await w.page.keyboard.type(cs); await sleep(200) }
export async function setSeat(w, re = /^Pilot/i) {
  const v = await w.page.evaluate(src => { const re = new RegExp(src.s, src.f); return [...document.querySelector('#accAddSeat').options].find(o => re.test(o.textContent))?.value }, { s: re.source, f: re.flags })
  if (v != null) await w.page.selectOption('#accAddSeat', v); await sleep(150); return v
}
export async function setCat(w, c = 'C') { await w.page.selectOption('#accAddCat', c).catch(async () => { const v = await w.page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value).find(v => v)); if (v) await w.page.selectOption('#accAddCat', v) }); await sleep(150) }
export async function fillPerson(w, { cs = 'Bandit', ini = 'BD', seat = /^Pilot/i, cat = 'C', sign = null, role = null } = {}) {
  if (cs) await typeCs(w, cs)
  if (ini) await w.page.fill('#accAddIni', ini).catch(() => {})
  if (seat) await setSeat(w, seat)
  if (cat) await setCat(w, cat)
  if (sign) { await w.page.fill('#accAddName', sign); await sleep(200) }
  /* the Role list chosen by its words (its values are the app's own: Member is 'main') */
  if (role) { await w.page.selectOption('#accAddRole', { label: role === 'admin' ? 'Admin' : role === 'member' ? 'Member' : role }); await sleep(150) }
}
/* the calendar: open the box, turn to the month by its own arrows (reading its heading), tap the day */
export async function pickPostIn(w, iso, { pressPic = null } = {}) {
  const p = w.page
  await tap(w, '#accAddPostIn', 500)
  for (let i = 0; i < 30; i++) {
    const m = await p.locator('[data-testid="dcal"]').first().getAttribute('data-month').catch(() => null)
    if (!m) break
    const d = (+iso.slice(0, 4) * 12 + +iso.slice(5, 7)) - (+m.slice(0, 4) * 12 + +m.slice(5, 7))
    if (!d) break
    await tap(w, `[data-testid="dcal-${d > 0 ? 'next' : 'prev'}"]`, 350)
  }
  const day = loc(w, `[data-testid="dcal-day-${iso}"]`)
  if (w.phone) await day.tap(); else await day.click()
  if (pressPic) { await sleep(60); await shot(w, pressPic) }
  await sleep(600)
}
export const calOpen = w => w.page.evaluate(() => { const c = document.querySelector('[data-testid="dcal-card"]'); if (!c) return false; const r = c.getBoundingClientRect(); return r.width > 1 && r.height > 1 })

/* the note */
export const noteNow = w => w.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
export const noteDrawn = w => w.page.evaluate(() => {
  const t = document.getElementById('toastEl'); if (!t) return null
  const c = getComputedStyle(t), r = t.getBoundingClientRect()
  return { text: t.textContent.replace(/\s+/g, ' ').trim(), opacity: c.opacity, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }
})
export const noteLog = w => w.page.evaluate(() => (window.__nl || []).slice())
export const noteMark = w => w.page.evaluate(() => (window.__nl || []).length)
/* the words said since a mark: each "words" change with words in it, in order */
export async function saidSince(w, mark) { const l = await noteLog(w); return l.slice(mark).filter(e => e.kinds.includes('words') && e.text).map(e => e.text) }

/* the clock */
export async function clockTo(w, iso, { focus = true } = {}) {
  const now = await w.page.evaluate(() => Date.now())
  const ms = T(iso).getTime() - now
  if (ms < 0) throw new Error('clockTo: behind the page clock ' + iso)
  await w.page.clock.fastForward(ms)
  await sleep(700)
  if (focus) { await w.page.evaluate(() => window.dispatchEvent(new Event('focus'))); await sleep(500) }
  say('  clock ->', iso, await w.page.evaluate(() => new Date().toString().slice(0, 24)))
}

/* pictures: <scn>-<name>-<d|p>.png, whole screen or a clip */
export async function shot(w, name, clip = null) {
  const file = resolve(OUT, `${name}-${w.P}.png`)
  const vp = w.page.viewportSize()
  let opt = { path: file }
  if (clip) {
    const x = Math.max(0, clip.x - 10), y = Math.max(0, clip.y - 10)
    const width = Math.min(vp.width, clip.x + clip.w + 10) - x, height = Math.min(vp.height, clip.y + clip.h + 10) - y
    if (width > 4 && height > 4) opt.clip = { x, y, width, height }
  }
  await w.page.screenshot(opt)
  return `${name}-${w.P}.png`
}
export const boxOf = (w, sel) => w.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }
}, sel)
/* a phone press: a picture within ~100ms of the lift, the pointer left there, then the settled one */
export async function pressPic(w, t, name, settle = 800) {
  const l = loc(w, t)
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (w.phone) await l.tap({ timeout: 8000 })
  else { const b = await l.boundingBox(); await w.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await w.page.mouse.down(); await w.page.mouse.up() }
  await sleep(50)
  const a = await shot(w, name + '-tap')
  await sleep(settle)
  const b = await shot(w, name)
  return [a, b]
}

/* the roster read: every person row on the shown Users list, by name */
export const roster = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 0).map(r => ({ pid: r.getAttribute('data-person'), name: r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || r.querySelector('.acc-name')?.textContent.trim() })))
/* the stored people: who exists with a callsign, his squadron, his post-in - read from the saved data */
export const stored = (w, cs) => w.page.evaluate(cs => {
  const out = []
  for (const k of Object.keys(localStorage)) {
    const v = localStorage.getItem(k); if (!v || !v.includes(cs)) continue
    out.push({ k: k.slice(0, 60), v: v.length > 400 ? v.slice(0, 400) + '…' : v })
  }
  return out
}, cs)

/* a stranger asks for access through the card's own route (a new sign-in -> Request access), then signs out */
export async function requestAccess(w, user, { cs, ini = '', seat = /^Pilot/i, cat = 'C', sqn = '142' } = {}) {
  const p = w.page
  await p.waitForSelector('#luser:visible', { timeout: 20000 })
  await p.fill('#luser', user); await p.fill('#lpass', 'x1'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#accForm', { timeout: 15000 }); await sleep(500)
  await p.fill('#accCs', cs); if (ini) await p.fill('#accIni', ini)
  const sv = await p.evaluate(src => { const re = new RegExp(src.s, src.f); return [...document.querySelector('#accSeat').options].find(o => re.test(o.textContent))?.value }, { s: seat.source, f: seat.flags })
  if (sv != null) await p.selectOption('#accSeat', sv)
  await sleep(200)
  if (cat) await p.selectOption('#accCat', cat).catch(() => {})
  const qv = await p.evaluate(n => [...(document.querySelector('#accSqn')?.options || [])].find(o => o.textContent.includes(n))?.value, sqn)
  if (qv != null) await p.selectOption('#accSqn', qv)
  await p.click('#accSend'); await sleep(1200)
  const after = nrm(await p.locator('body').innerText())
  say('  SETUP request access', user, cs, '->', after.slice(0, 120))
  const so = p.getByRole('button', { name: /sign out/i }).first()
  if (w.phone) await so.tap(); else await so.click()
  await p.waitForSelector('#luser:visible', { timeout: 15000 }); await sleep(600)
}
/* the controls drawn inside a scope, for a log line */
export const controls = (w, scope) => w.page.evaluate(scope => [...document.querySelectorAll(scope + ' button, ' + scope + ' input, ' + scope + ' select')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(e => `${e.tagName}#${e.id}|${(e.textContent || e.value || '').trim().slice(0, 30)}`), scope)
/* a word drawn on screen: drawn elements (wider than 1px) whose OWN trimmed text equals the word */
export const drawnWord = (w, word, scope = 'body') => w.page.evaluate(([word, scope]) => [...document.querySelectorAll(scope + ' *')].filter(e => {
  const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()
  if (own !== word) return false
  const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1
}).length, [word, scope])
export const results = []
export function row(id, dev, verdict, saw, pics = []) {
  const r = { id, dev, verdict, saw: nrm(saw).slice(0, 900), pics: [].concat(pics) }
  results.push(r)
  say(`ROW ${verdict} | ${id} | ${dev} | ${r.saw} | ${r.pics.join(', ')}`)
  return r
}
export function dump(file) { writeFileSync(resolve(OUT, file), JSON.stringify(results, null, 1)) }
