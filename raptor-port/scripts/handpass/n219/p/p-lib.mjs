// p-lib v1 (chat 219, re-walker P, 29 Nov 26) - the PHONE re-walk of D2826's fix rounds 1-2.
// Brief: docs/superpowers/briefs/2026-11-29-msq-s2-d2826-rewalk-brief.md (P = WebKit, touch, 390x844, the iPhone's
// user agent). Copied from scripts/handpass/n218/a/a-lib.mjs and n218/b/b-lib.mjs (not edited), pointed at the FROZEN
// build served at http://localhost:4862/ (bundle index-RtqFkKNb.js) - never rebuilt here. No toast is raised by this
// file: every note read is the app's own.
//   world()   the shared start, made ONCE by Saber's presses on a desktop (150 made, first admin Kestrel; Hunter -> 149:
//             Plan) and, for R1, two strangers' Request access to 142 (Newface, Twofer) from the sign-in card - its saved
//             data copied into each scenario's FRESH phone world.
//   mk()      a fresh WebKit phone context from that saved data; `move` = { pid, to, day } PLANTED into the saved data
//             before the first load (the host's call 1 - the move has no on-screen control). Page clock installed and
//             left RUNNING, Singapore time.
//   tap()     every phone tap: a picture straight after the lift (time logged), then the settled one (D1281).
//   noteLog   an init script logs every write of the note element (#toastEl) across the whole run.
import { mkdirSync, existsSync, writeFileSync, readFileSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const PW = createRequire(resolve(ROOT, 'package.json'))('playwright')
const { chromium, webkit, devices } = PW
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const LAUNCH = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
export const URL_ = 'http://localhost:4862/'
export const ORIGIN = 'http://localhost:4862'
export const BUNDLE = 'index-RtqFkKNb.js'
process.env.RP_OUT ||= resolve(ROOT, 'docs/img/handpass/2026-11-29-msq-s2-d2826/rp')
export const OUT = process.env.RP_OUT; mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n219-p'); mkdirSync(TMP, { recursive: true })
export const VERSION = 'p-lib v2 (29 Nov 26)'
const LOG = resolve(TMP, 'run-log.txt')
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const T = s => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(s) ? s : s + '+08:00')
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
export const N1 = (to = '150', cs = 'Bandit', on = '142') => `You are ${to}’s from today, so ${cs} was not added to ${on}.`
export const N2 = (to = '150', on = '142') => `You are ${to}’s from today, so no one was added to ${on}.`
export const NM = (sq = '149', cs = 'Bandit') => cs ? `You are a member of ${sq} from today, so ${cs} was not added.` : `You are a member of ${sq} from today, so no one was added.`
export const NDAY = 'It is a new day, so Post in now shows today. Check it, then press Add person again.'
export const ROWN = cs => `${cs}’s row changed while it was open, so nothing was saved. Open it again.`
export const nrm = s => String(s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
say(VERSION, 'url', URL_, 'pictures', OUT)

/* the note's write log, installed before any page script runs */
const NOTE_INIT = () => {
  window.__nl = []
  const rec = (t, why) => {
    const cs = getComputedStyle(t), r = t.getBoundingClientRect()
    window.__nl.push({ why, at: new Date().toISOString(), text: (t.textContent || '').replace(/\s+/g, ' ').trim(), op: t.style.opacity, cop: cs.opacity, box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] })
  }
  const watch = t => {
    if (t.__nlw) return; t.__nlw = 1; rec(t, 'made')
    new MutationObserver(ms => { for (const m of ms) rec(t, m.type === 'attributes' ? 'style' : 'words') }).observe(t, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style'] })
  }
  const go = () => {
    const t0 = document.getElementById('toastEl'); if (t0) watch(t0)
    new MutationObserver(() => { const t = document.getElementById('toastEl'); if (t) watch(t) }).observe(document.documentElement, { childList: true, subtree: true })
  }
  if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go)
}

let browsers = {}
async function launch(phone) {
  const k = phone ? 'w' : 'c'
  if (!browsers[k]) browsers[k] = phone ? await webkit.launch() : await chromium.launch(LAUNCH)
  return browsers[k]
}
export async function closeAll() { for (const b of Object.values(browsers)) await b.close().catch(() => {}); browsers = {} }
const IPHONE_UA = devices['iPhone 13'].userAgent

export async function mk({ phone = true, clock = '2026-07-15T23:40:00', state = undefined, move = null } = {}) {
  const b = await launch(phone)
  let st = state
  if (st && move) st = plant(st, move)
  const ctx = await b.newContext({
    timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: st,
    ...(phone ? { viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: IPHONE_UA }
      : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 }),
  })
  await ctx.addInitScript(NOTE_INIT)
  if (clock) await ctx.clock.install({ time: T(clock) })
  const page = await ctx.newPage()
  const s = { ctx, page, phone, P: phone ? 'p' : 'd', errs: [], pics: [] }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say(m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say(t); s.errs.push(t) } })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say(t); s.errs.push(t) } })
  page.on('dialog', d => { say(`DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(URL_)
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  return s
}

/* the move, PLANTED into the saved data before the app first loads (host's call 1) */
function plant(stateFile, { pid, to, day = '2026-07-16', from = 'u142' }) {
  const st = JSON.parse(readFileSync(stateFile, 'utf8'))
  const o = st.origins.find(x => x.origin.startsWith(ORIGIN))
  const ls = o.localStorage
  let toId = to
  if (!/^u/.test(String(to))) {
    for (const { name, value } of ls) { if (!name.startsWith('raptor:settings/unit:')) continue; try { const v = JSON.parse(value); if (String(v.num) === String(to)) toId = v.id } catch {} }
  }
  /* the seeded squadrons (142, 149) have no unit record in the saved data: their ids are u142 / u149, as b-walk used */
  if (!/^u/.test(String(toId)) && /^(142|149)$/.test(String(to))) toId = 'u' + to
  if (!/^u/.test(String(toId))) throw new Error('plant: no unit id for ' + to)
  const has = ls.some(({ name, value }) => { if (!name.startsWith('raptor:settings/home:')) return false; try { return JSON.parse(value).pid === pid } catch { return false } })
  const id = n => 'h' + (Date.now() + n).toString(36) + Math.random().toString(36).slice(2, 6)
  if (!has) { const a = id(0); ls.push({ name: 'raptor:settings/home:' + a, value: JSON.stringify({ id: a, pid, unit: from, from: '2026-01-01' }) }) }
  const bb = id(1); ls.push({ name: 'raptor:settings/home:' + bb, value: JSON.stringify({ id: bb, pid, unit: toId, from: day }) })
  const f = resolve(TMP, `state-moved-${pid}-${to}-${day}-${Math.random().toString(36).slice(2, 7)}.json`)
  writeFileSync(f, JSON.stringify(st))
  say('  PLANTED move (host call 1)', J({ pid, from, to: toId, day, hadHomeRow: has }))
  return f
}

export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
let picN = 0
/* every tap on the phone: the picture right after the lift, then the settled one (D1281); a desktop click likewise */
export async function tap(s, l, name, settle = 600) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {})
  const nm = `${s.id || 'x'}-${String(++picN).padStart(3, '0')}-${name}`
  const t1 = Date.now()
  if (s.phone) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 })
  const t2 = Date.now()
  /* CSS-pixel scale: the quickest capture WebKit gives, so the picture is the moment straight after the lift */
  await s.page.screenshot({ path: `${OUT}/${nm}-tap.png`, scale: 'css' })
  const t3 = Date.now()
  s.pics.push(`${nm}-tap.png`)
  s.lifts = (s.lifts || []).concat(t2 - t1 > 0 ? [t3 - t2] : [])
  await s.page.waitForTimeout(settle)
  await s.page.screenshot({ path: `${OUT}/${nm}-settled.png` }); s.pics.push(`${nm}-settled.png`)
  say(`    tap ${nm}: tap took ${t2 - t1} ms, lift->picture done ${t3 - t2} ms`)
  return nm
}
export async function shot(s, name, clip = null) {
  const file = `${s.id || 'x'}-${String(++picN).padStart(3, '0')}-${name}.png`
  if (clip) {
    const vp = s.page.viewportSize(); const x = Math.max(0, clip.x - 10), y = Math.max(0, clip.y - 10)
    const c = { x, y, width: Math.max(20, Math.min(vp.width, clip.x + clip.w + 10) - x), height: Math.max(20, Math.min(vp.height, clip.y + clip.h + 10) - y) }
    await s.page.screenshot({ path: `${OUT}/${file}`, clip: c })
  } else await s.page.screenshot({ path: `${OUT}/${file}` })
  s.pics.push(file); return file
}
export async function signIn(s, u, p) {
  const { page } = s
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await tap(s, '#loginForm button[type=submit]', 'signin', 200)
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
  await page.waitForTimeout(900)
}
export const barSq = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const m = [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark, #sqnMenuBtn')].find(shown)
  const t = m ? m.textContent.replace(/\s+/g, ' ').trim() : ''
  return (t.match(/\d{3}/) || [null])[0]
})
export const badge = s => s.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null)
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export const navTabs = s => s.page.evaluate(() => {
  const list = [...document.querySelectorAll('#drawerNav a[data-page]')].filter(a => getComputedStyle(a).display !== 'none' && !a.closest('[hidden]'))
  return list.map(a => a.dataset.page).filter((v, i, a) => a.indexOf(v) === i)
})
/* the note as DRAWN now: words, opacity, box inside the screen */
export const noteNow = s => s.page.evaluate(() => {
  const t = document.getElementById('toastEl'); if (!t) return { shown: false, text: '' }
  const c = getComputedStyle(t), r = t.getBoundingClientRect()
  const shown = c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.05 && r.width > 1
  return { shown, text: shown ? t.textContent.replace(/\s+/g, ' ').trim() : '', op: +(+c.opacity).toFixed(2), box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5 }
})
export const noteLog = s => s.page.evaluate(() => window.__nl || [])
/* each write of the note's words (its first is 'made': the app makes it with its words in one go) */
export const said = log => log.filter(e => (e.why === 'words' || e.why === 'made') && e.text).map(e => e.text)
export const saidAt = log => log.filter(e => (e.why === 'words' || e.why === 'made') && e.text).map(e => e.at.slice(11, 23) + ' ' + e.text)
export const count = (log, w) => said(log).filter(t => t.includes(w)).length
export async function go(s, name) {
  await tap(s, '#burger', 'burger', 500)
  await tap(s, `#drawerNav a[data-page="${name}"]`, 'nav-' + name, 900)
}
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await s.page.waitForTimeout(400) }
  if (await vis(s, '.adm-back').count()) await tap(s, '.adm-back', 'admback', 500)
  await tap(s, vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^' + label) }).first(), 'cat-' + label, 800)
}
export async function pick(s, num) {
  await tap(s, '#sqnMenuBtn', 'sqnmenu', 500)
  const row = vis(s, '#sqnMenu .sqm-row').filter({ has: s.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  await tap(s, row, 'pick' + num, 1000)
  const b = await barSq(s); if (b !== String(num)) throw new Error(`pick ${num}: bar reads ${b}`)
}
export const formNow = s => s.page.evaluate(() => {
  const f = document.querySelector('#accAddBlock')
  const v = id => document.querySelector(id)?.value ?? null
  const op = [...document.querySelectorAll('#accAddOpen')].find(b => b.getBoundingClientRect().height > 0)
  return { open: !!(f && f.getBoundingClientRect().height > 0), cs: v('#accAddCs'), ini: v('#accAddIni'), seat: v('#accAddSeat'), cat: v('#accAddCat'), signin: v('#accAddName'), role: v('#accAddRole'), postIn: (document.querySelector('#accAddPostIn')?.getAttribute('data-value') || '') + '|' + (document.querySelector('#accAddPostIn .datebox-txt')?.textContent?.trim() || ''), opener: !!op }
})
export async function openAdd(s) {
  await tap(s, '#accAddOpen', 'addopen', 700)
  const f = await formNow(s); if (!f.open) throw new Error('the add form did not open')
  return f
}
export async function typeIn(s, sel, text, name) { await tap(s, sel, name, 250); await s.page.keyboard.type(text); await s.page.waitForTimeout(200) }
export async function selectIn(s, sel, label, name) {
  await tap(s, sel, name, 250).catch(() => {})
  const v = await s.page.evaluate(([sel, label]) => [...document.querySelector(sel).options].find(o => new RegExp('^' + label, 'i').test(o.textContent.trim()) || o.value === label)?.value, [sel, label])
  if (v == null) throw new Error(`no option ${label} in ${sel}`)
  await s.page.selectOption(sel, v); await s.page.waitForTimeout(250)
}
export async function fullForm(s, cs = 'Bandit') {
  if (cs) await typeIn(s, '#accAddCs', cs, 'cs')
  if (await vis(s, '#accAddIni').count()) await typeIn(s, '#accAddIni', 'BD', 'ini')
  await selectIn(s, '#accAddSeat', 'Pilot', 'seat')
  await selectIn(s, '#accAddCat', 'C', 'cat')
}
export async function pickDay(s, iso) {
  await tap(s, '#accAddPostIn', 'postin', 500)
  for (let i = 0; i < 24; i++) {
    const at = await s.page.locator('[data-testid="dcal"]').getAttribute('data-month')
    const d = (+iso.slice(0, 4) * 12 + +iso.slice(5, 7)) - (+at.slice(0, 4) * 12 + +at.slice(5, 7)); if (!d) break
    await tap(s, d > 0 ? '[data-testid="dcal-next"]' : '[data-testid="dcal-prev"]', 'calmonth', 300)
  }
  await tap(s, s.page.locator(`[data-testid="dcal-day-${iso}"]`).first(), 'day-' + iso, 500)
}
/* the clock */
export const clockNow = s => s.page.evaluate(() => new Date().toString().slice(0, 24))
export const clockIso = s => s.page.evaluate(() => new Date().toISOString())
export async function jumpTo(s, iso) {
  const now = await s.page.evaluate(() => Date.now())
  const j = T(iso).getTime() - now
  if (j > 0) await s.page.clock.fastForward(j)
}
/* the clock left RUNNING in real time across midnight: jump to `from` (default 23:59:57), wait for 00:00:03 */
export async function runAcross(s, from = '2026-07-15T23:59:57', until = '2026-07-16T00:00:03') {
  await jumpTo(s, from)
  const t0 = Date.now()
  while (Date.now() - t0 < 60000) { if (await s.page.evaluate(x => Date.now() >= x, T(until).getTime())) break; await sleep(100) }
  say('    ran across midnight to', await clockIso(s))
}
export async function gapAt(s, iso = '2026-07-16T00:00:00.300', from = '2026-07-15T23:59:58') {
  await jumpTo(s, from)
  await s.page.clock.pauseAt(T(iso))
  say('    gap: paused at', await clockIso(s))
}
/* Users search for a callsign; the names in view */
export async function findUsers(s, q) {
  const f = vis(s, '#accFind').first(); await f.scrollIntoViewIfNeeded().catch(() => {}); await f.fill(q); await s.page.waitForTimeout(500)
  const r = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.querySelector('.acc-name')?.textContent.replace(/\s+/g, ' ').trim()))
  await f.fill(''); await s.page.waitForTimeout(300)
  return r
}
/* where a callsign stands on the Users lists of the squadrons named (picked through the top bar's picker) */
export async function whereFound(s, cs, nums = ['142', '150']) {
  const out = {}
  for (const n of nums) {
    try { if (await barSq(s) !== n) await pick(s, n) } catch (e) { out[n] = 'not reached: ' + String(e).slice(0, 60); continue }
    await adminCat(s, 'Users')
    const f = await findUsers(s, cs)
    out[n] = f.filter(r => r && r.split(' ')[0].toLowerCase() === cs.toLowerCase()).length
  }
  return out
}
/* the Quals page of the squadron in view: is the callsign on it (a drawn element whose own text is the callsign) */
export async function onQuals(s, cs) {
  await go(s, 'quals'); await s.page.waitForTimeout(600)
  return s.page.evaluate(cs => {
    const pg = document.querySelector('#page-quals') || document.body
    const hits = [...pg.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim() === cs) })
    return hits.length
  }, cs)
}
export const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
export const want = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(o))
const ROWS = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: nrm(typeof saw === 'string' ? saw : J(saw)).slice(0, 1600), pics: [].concat(pics) }
  ROWS.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.length} pictures`)
  appendFileSync(resolve(TMP, 'rows.jsonl'), J(r) + '\n')
}
/* one scenario: a fresh phone world; fn returns { ok: true|false|null|'NE', saw } (null = RECORD) */
export async function scen(id, { move = null, user = ['ad', 'a'], clock, state } = {}, fn) {
  if (!want(id)) return
  say(`\n=== ${id} ===`)
  let s
  try { s = await mk({ state, move, clock }) } catch (e) { row(id, 'NOT EXERCISED', 'world not made: ' + String(e).split('\n')[0]); return }
  s.id = id
  try {
    if (user) await signIn(s, user[0], user[1])
    const r = await fn(s)
    const v = r.ok === null ? 'RECORD' : r.ok === 'NE' ? 'NOT EXERCISED' : r.ok ? 'PASS' : 'FAIL'
    row(id, v, r.saw + ` | lifts->picture ms ${J(s.lifts || [])}` + (s.errs.length ? ' | ERRS ' + J(s.errs) : ' | errs none'), s.pics)
  } catch (e) {
    await shot(s, 'error').catch(() => {})
    row(id, 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 300) + ' | ERRS ' + J(s.errs), s.pics)
  } finally { await s.ctx.close().catch(() => {}) }
}

/* THE WORLD, made once by presses on a desktop (a stated shared start, copied into each fresh phone world) */
const WORLD = resolve(TMP, 'state-world.json')
export async function world() {
  if (existsSync(WORLD) && !process.env.FRESH) return WORLD
  const s = await mk({ phone: false, clock: '2026-07-15T21:00:00' }); s.id = 'world'
  const { page } = s
  const cl = async sel => { const l = page.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded(); await l.click(); await page.waitForTimeout(400) }
  for (const [u, cs, seat, cat] of [['newface@mail', 'Newface', 'RCP', 'C'], ['twofer@mail', 'Twofer', 'FCP', 'C']]) {
    await page.fill('#luser', u); await page.fill('#lpass', 'x'); await cl('#loginForm button[type=submit]')
    await page.waitForSelector('#accessRequest', { timeout: 15000 })
    await page.selectOption('#accSqn', { label: '142' })
    await page.fill('#accCs', cs); await page.selectOption('#accSeat', seat); await page.selectOption('#accCat', cat)
    await cl('#accSend'); await page.waitForSelector('#accessWaiting', { timeout: 10000 })
    await cl('#accOut'); await page.waitForSelector('#luser')
    say('world: request sent', cs)
  }
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await cl('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 }); await page.waitForTimeout(900)
  await cl('#topnav a[data-page="admin"]')
  const cat = async label => { await page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^' + label) }).first().click(); await page.waitForTimeout(800) }
  await cat('Squadrons')
  await cl('#sqNew')
  await page.fill('#sqNewNum', '150'); await page.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await cl('#sqNewSave'); await page.waitForTimeout(800)
  say('world: 150 made', nrm(await page.locator('#sqList').first().innerText().catch(() => '')).slice(0, 160))
  await cat('Users')
  const r = page.locator('[data-person="prowler"] .acc-tap').first(); await r.scrollIntoViewIfNeeded(); await r.click()
  await page.waitForSelector('[data-testid="acc-sq"]', { timeout: 8000 }); await page.waitForTimeout(300)
  const b = page.locator('[data-testid="acc-sq"] [aria-label="Access to 149"] button[data-line="plan"]')
  if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click()
  await page.locator('#accEdSave').click(); await page.waitForTimeout(900)
  say('world: Hunter row:', nrm(await page.locator('[data-person="prowler"]').first().innerText()).slice(0, 160))
  say('world: waiting:', nrm(await page.locator('.acc-row.req').allInnerTexts().then(a => a.join(' / '))).slice(0, 200))
  await cl('#topnav a[data-page="viewsched"]'); await page.waitForTimeout(800)
  writeFileSync(WORLD, J(await s.ctx.storageState()))
  say('world errs', J(s.errs))
  await s.ctx.close()
  return WORLD
}
