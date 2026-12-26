// a-lib v1 (chat 218, walker A, 29 Nov 26) - the FULL check of D2826 ("Add a person" half typed at his own midnight
// move). Brief: docs/superpowers/briefs/2026-11-29-msq-s2-d2826-walker-brief.md; share "Walker A - Saber's own move".
// Built from scripts/handpass/n204/q2425-lib.mjs (mk, clockTo, world) and scripts/handpass/msq/msq-rs-lib.mjs (writeHome,
// phone world). The app is the FROZEN build served at http://localhost:4861/ - never rebuilt here. Nothing here writes
// the app's code; no toast is raised by this file: every note read is the app's own.
//   world()            the shared world, made ONCE by Saber's presses (150 made, first admin Kestrel; Hunter -> 149: Plan),
//                      on a page clock of 15 Jul 2026 21:00 Singapore time; its saved data copied into each scenario.
//   mk({ phone, move, clock })  a fresh context from that saved data; `move` = { pid, to: '150'|'149', day } PLANTED into
//                      the saved data before the first load (the host's call 1 - the move has no on-screen control): his
//                      old home 142 from 1 Jan, the new from `day`. The page clock installed at `clock` and left RUNNING.
//   midT(s)            midnight by the TIMER: jump to 23:59:57 (nothing due fires), then run 8 s - the app's own 00:00:01
//                      timer fires on the way. No focus event is sent (Fable's T).
//   midA(s)            midnight ASLEEP: system time set to 00:20 with no timer fired, then pageshow/visibility/focus.
//   gapAt(s)           the clock PAUSED at 00:00:00.300 (Playwright pauseAt): past midnight, before the app's wake.
//   noteLog            an init script logs every write of the note element (#toastEl): its words, its opacity, the page
//                      clock's time - "once" is read from that log across the whole wake, never from one picture.
import { mkdirSync, existsSync, writeFileSync, readFileSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const LAUNCH = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
export const URL_ = 'http://localhost:4861/'
export const BUNDLE = 'index-4V0gMb40.js'
export const OUT = resolve(ROOT, 'docs/img/handpass/2026-11-29-msq-s2-d2826/a'); mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n218-a'); mkdirSync(TMP, { recursive: true })
export const VERSION = 'a-lib v1 (29 Nov 26)'
const LOG = resolve(TMP, 'run-log.txt')
export function say(...a) { const s = a.join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const T = s => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(s) ? s : s + '+08:00')
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const N1 = (to = '150', cs = 'Bandit', on = '142') => `You are ${to}’s from today, so ${cs} was not added to ${on}.`
export const N2 = (to = '150', on = '142') => `You are ${to}’s from today, so no one was added to ${on}.`
export const ROWN = cs => `${cs}’s row changed while it was open, so nothing was saved. Open it again.`
say(VERSION)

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

export async function mk({ phone = false, clock = '2026-07-15T23:40:00', state = undefined, move = null, tag = '' } = {}) {
  const b = await launch(phone)
  let st = state
  if (st && move) st = plant(st, move)
  const ctx = await b.newContext({
    timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: st,
    ...(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
      : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 }),
  })
  await ctx.addInitScript(NOTE_INIT)
  if (clock) await ctx.clock.install({ time: T(clock) })
  const page = await ctx.newPage()
  const s = { ctx, page, phone, P: phone ? 'p' : 'd', errs: [], tag }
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
  const o = st.origins.find(x => x.origin.startsWith('http://localhost:4861'))
  const ls = o.localStorage
  let toId = to
  if (!/^u/.test(String(to))) {
    for (const { name, value } of ls) { if (!name.startsWith('raptor:settings/unit:')) continue; try { const v = JSON.parse(value); if (String(v.num) === String(to)) toId = v.id } catch {} }
  }
  if (!/^u/.test(String(toId))) throw new Error('plant: no unit id for ' + to)
  const has = ls.some(({ name, value }) => { if (!name.startsWith('raptor:settings/home:')) return false; try { return JSON.parse(value).pid === pid } catch { return false } })
  const id = n => 'h' + (Date.now() + n).toString(36) + Math.random().toString(36).slice(2, 6)
  if (!has) { const a = id(0); ls.push({ name: 'raptor:settings/home:' + a, value: JSON.stringify({ id: a, pid, unit: from, from: '2026-01-01' }) }) }
  const bb = id(1); ls.push({ name: 'raptor:settings/home:' + bb, value: JSON.stringify({ id: bb, pid, unit: toId, from: day }) })
  const f = resolve(TMP, `state-moved-${pid}-${to}-${day}-${Math.random().toString(36).slice(2, 7)}.json`)
  writeFileSync(f, JSON.stringify(st))
  say('PLANTED move (host call 1)', JSON.stringify({ pid, from, to: toId, day, hadHomeRow: has }))
  return f
}

export async function signIn(s, u, p) {
  const { page } = s
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
  await page.waitForTimeout(900)
}
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function hit(s, l, ms = 400) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (s.phone) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 })
  await s.page.waitForTimeout(ms)
}
/* a phone tap with its picture within ~100 ms of the lift (D1281), then the settled one */
export async function tapShot(s, l, name, settle = 700) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  const t0 = Date.now()
  if (s.phone) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 })
  const t1 = Date.now()
  await s.page.screenshot({ path: `${OUT}/${name}-press-${s.P}.png` })
  const t2 = Date.now()
  await s.page.waitForTimeout(settle)
  await s.page.screenshot({ path: `${OUT}/${name}-${s.P}.png` })
  say(`  tapShot ${name}: lift->picture ${t2 - t1} ms`)
  return t2 - t1
}
export async function shot(s, name, clip = null) {
  const file = `${OUT}/${name}-${s.P}.png`
  if (clip) {
    const vp = s.page.viewportSize(); const x = Math.max(0, clip.x - 10), y = Math.max(0, clip.y - 10)
    const c = { x, y, width: Math.max(20, Math.min(vp.width, clip.x + clip.w + 10) - x), height: Math.max(20, Math.min(vp.height, clip.y + clip.h + 10) - y) }
    await s.page.screenshot({ path: file, clip: c })
  } else await s.page.screenshot({ path: file })
  return `${name}-${s.P}.png`
}
export const boxOf = (s, sel) => s.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }
}, sel)
export const barSq = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const m = [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark, #sqnMenuBtn')].find(shown)
  const t = m ? m.textContent.replace(/\s+/g, ' ').trim() : ''
  return (t.match(/\d{3}/) || [null])[0]
})
export const badge = s => s.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null)
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
/* the note as DRAWN now: words, opacity, box inside the screen */
export const noteNow = s => s.page.evaluate(() => {
  const t = document.getElementById('toastEl'); if (!t) return { shown: false, text: '' }
  const c = getComputedStyle(t), r = t.getBoundingClientRect()
  const shown = c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.05
  return { shown, text: shown ? t.textContent.replace(/\s+/g, ' ').trim() : '', op: c.opacity, box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, at: t.dataset.at || null }
})
export const noteLog = s => s.page.evaluate(() => window.__nl || [])
/* how many times the note was SAID with these words: each write of its words (childList) carrying them */
/* (the element's first note is seen as 'made': the app makes it and writes its words in one go, before the watcher runs) */
export const saidCount = (log, words) => log.filter(e => (e.why === 'words' || e.why === 'made') && e.text.includes(words)).length
export const saidAny = log => log.filter(e => (e.why === 'words' || e.why === 'made') && e.text).map(e => e.at.slice(11, 23) + ' ' + e.text)
export async function go(s, name) {
  if (s.phone) { await hit(s, '#burger', 500); await hit(s, `#drawerNav a[data-page="${name}"]`, 900); return }
  await hit(s, vis(s, `#topnav a[data-page="${name}"]`).first(), 900)
}
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await s.page.waitForTimeout(600) }
  if (await vis(s, '.adm-back').count()) await hit(s, '.adm-back', 500)
  await hit(s, vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^' + label) }).first(), 800)
}
export async function pick(s, num) {
  await hit(s, '#sqnMenuBtn', 500)
  const row = vis(s, '#sqnMenu .sqm-row').filter({ has: s.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  await hit(s, row, 1000)
}
export const formNow = s => s.page.evaluate(() => {
  const f = document.querySelector('#accAddBlock')
  const v = id => document.querySelector(id)?.value ?? null
  const op = document.querySelector('#accAddOpen'); const ob = op?.getBoundingClientRect()
  return { open: !!(f && f.getBoundingClientRect().height > 0), cs: v('#accAddCs'), ini: v('#accAddIni'), seat: v('#accAddSeat'), cat: v('#accAddCat'), signin: v('#accAddName'), role: v('#accAddRole'), postIn: (document.querySelector('#accAddPostIn')?.getAttribute('data-value') || '') + '|' + (document.querySelector('#accAddPostIn .datebox-txt')?.textContent?.trim() || ''), opener: !!(ob && ob.height > 0), addBtn: document.querySelector('#accAdd')?.textContent?.trim() ?? null }
})
export async function openAdd(s, name = null) {
  if (name && s.phone) await tapShot(s, '#accAddOpen', name)
  else await hit(s, '#accAddOpen', 700)
  const f = await formNow(s); if (!f.open) throw new Error('the add form did not open')
  return f
}
export async function typeCs(s, cs) {
  const l = vis(s, '#accAddCs').first(); await l.scrollIntoViewIfNeeded()
  if (s.phone) await l.tap(); else await l.click()
  await s.page.keyboard.type(cs); await s.page.waitForTimeout(200)
}
export async function setSeatCat(s, seat = 'FCP', cat = 'C') {
  await s.page.selectOption('#accAddSeat', seat)
  await s.page.selectOption('#accAddCat', cat).catch(async () => { const v = await s.page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value).find(v => v)); if (v) await s.page.selectOption('#accAddCat', v) })
  await s.page.waitForTimeout(200)
}
export async function fullForm(s, cs = 'Bandit') {
  await typeCs(s, cs)
  const ini = vis(s, '#accAddIni').first(); if (await ini.count()) { await ini.fill('BD') }
  await setSeatCat(s, 'FCP', 'C')
}
/* the clock */
export const clockNow = s => s.page.evaluate(() => new Date().toString().slice(0, 24))
export async function midT(s) {
  const now = await s.page.evaluate(() => Date.now())
  const j = T('2026-07-15T23:59:57').getTime() - now
  if (j > 0) await s.page.clock.fastForward(j)
  await s.page.clock.runFor(4500)   // to 00:00:01.5: the app's 00:00:01 wake has fired; the note (about 4-5 s) still up
  await s.page.waitForTimeout(250)
  say('  midnight T: clock', await clockNow(s))
}
export async function midA(s, to = '2026-07-16T00:20:00') {
  await s.page.clock.setSystemTime(T(to))
  await s.page.evaluate(() => { window.dispatchEvent(new Event('pageshow')); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')) })
  await s.page.waitForTimeout(900)
  say('  midnight A: clock', await clockNow(s))
}
export async function gapAt(s, iso = '2026-07-16T00:00:00.300') {
  const now = await s.page.evaluate(() => Date.now())
  const j = T('2026-07-15T23:59:58').getTime() - now
  if (j > 0) await s.page.clock.fastForward(j)
  await s.page.clock.pauseAt(T(iso))
  say('  gap: paused at', await s.page.evaluate(() => new Date().toISOString()))
}
export async function pickDay(s, iso, name = null) {
  if (name && s.phone) await tapShot(s, '#accAddPostIn', name); else await hit(s, '#accAddPostIn', 600)
  const d = s.page.locator(`[data-testid="dcal-day-${iso}"]`).first()
  if (s.phone) await d.tap(); else await d.click()
  await s.page.waitForTimeout(500)
}
export async function focusNow(s) { await s.page.evaluate(() => window.dispatchEvent(new Event('focus'))); await s.page.waitForTimeout(700) }
export const rosterHas = (s, cs) => s.page.evaluate(cs => [...document.querySelectorAll('#page-admin .acc-row[data-person] .acc-name')].some(e => (e.childNodes[0]?.textContent || e.textContent).trim() === cs), cs)
/* search Users for a callsign; returns the names in view */
export async function findUsers(s, q) {
  const f = vis(s, '#accFind').first(); await f.fill(q); await s.page.waitForTimeout(500)
  const r = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.querySelector('.acc-name')?.textContent.replace(/\s+/g, ' ').trim()))
  const nm = await vis(s, '#accNoMatch').count()
  await f.fill(''); await s.page.waitForTimeout(300)
  return { rows: r, noMatch: nm > 0 }
}
/* where a callsign stands on the Users lists of the squadrons named (picked one by one through the top bar's picker,
   as a person picks); the picker is left on the last one */
export async function whereFound(s, cs, nums = ['142', '149', '150']) {
  const out = {}
  for (const n of nums) {
    if (await barSq(s) !== n) await pick(s, n)
    const b = await barSq(s)
    if (b !== n) { out[n] = 'not reached (bar ' + b + ')'; continue }
    await adminCat(s, 'Users')
    const f = await findUsers(s, cs)
    out[n] = f.rows.filter(r => r && r.split(' ')[0].toLowerCase() === cs.toLowerCase()).length
  }
  return out
}
export const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
export const want = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(o + '-'))
/* one scenario run: a fresh world, Saber (or `user`) signed in; fn returns { ok: true|false|null, saw, pics } (null = RECORD) */
export async function scen(id, dev, { move = { pid: 'stiff', to: '150' }, user = ['ad', 'a'], clock, state } = {}, fn) {
  if (!want(`${id}-${dev}`)) return
  const s = await mk({ phone: dev === 'p', state, move, clock })
  s.id = id
  try {
    if (user) await signIn(s, user[0], user[1])
    const r = await fn(s)
    const v = r.ok === null ? 'RECORD' : r.ok === 'NE' ? 'NOT EXERCISED' : r.ok ? 'PASS' : 'FAIL'
    row(id, dev, v, r.saw + (s.errs.length ? ' | ERRS ' + JSON.stringify(s.errs) : ''), r.pics || [])
  } catch (e) {
    row(id, dev, 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 300) + ' | ERRS ' + JSON.stringify(s.errs))
    await s.page.screenshot({ path: `${TMP}/${id}-${dev}-error.png` }).catch(() => {})
  } finally { await s.ctx.close().catch(() => {}) }
}
export const J = JSON.stringify
/* the one result line */
const ROWS = []
export function row(id, dev, verdict, saw, pics = []) {
  const r = { id, dev, verdict, saw: String(saw).replace(/\s+/g, ' ').slice(0, 900), pics: [].concat(pics) }
  ROWS.push(r); say(`ROW ${verdict} | ${id} | ${dev} | ${r.saw} | ${r.pics.join(', ')}`)
}
export function dumpRows(file) { writeFileSync(resolve(TMP, file), JSON.stringify(ROWS, null, 1)) }

/* THE WORLD, made once by Saber's presses */
const WORLD = resolve(TMP, 'state-world.json')
export async function world() {
  if (existsSync(WORLD) && !process.env.FRESH) return WORLD
  const s = await mk({ clock: '2026-07-15T21:00:00' })
  const { page } = s
  await signIn(s, 'ad', 'a')
  await adminCat(s, 'Squadrons')
  await hit(s, '#sqNew', 500)
  await page.fill('#sqNewNum', '150'); await page.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await hit(s, '#sqNewSave', 1200)
  say('world: 150 made', (await page.locator('#sqList').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160))
  await adminCat(s, 'Users')
  const r = page.locator('[data-person="prowler"] .acc-tap').first(); await r.scrollIntoViewIfNeeded(); await r.click()
  await page.waitForSelector('[data-testid="acc-sq"]', { timeout: 8000 }); await page.waitForTimeout(300)
  const b = page.locator('[data-testid="acc-sq"] [aria-label="Access to 149"] button[data-line="plan"]')
  if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click()
  await page.locator('#accEdSave').click(); await page.waitForTimeout(900)
  const hunter = await page.locator('[data-person="prowler"]').first().innerText()
  say('world: Hunter row:', hunter.replace(/\s+/g, ' ').slice(0, 160))
  await go(s, 'viewsched'); await page.waitForTimeout(800)
  writeFileSync(WORLD, JSON.stringify(await s.ctx.storageState()))
  say('world errs', JSON.stringify(s.errs))
  await s.ctx.close()
  return WORLD
}
