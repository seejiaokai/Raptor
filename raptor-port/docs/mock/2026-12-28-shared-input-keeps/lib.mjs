// Re-walk lib (chat 624, 28 Dec 26). Run from raptor-port with the project's browser preload.
import { mkdirSync, appendFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const req = createRequire(process.cwd().replaceAll('\\', '/') + '/package.json')
export const { chromium, webkit } = req('playwright')
export const URL_ = 'http://localhost:4608/'
export const BUNDLE = 'index-B7eWQGG-.js'
export const OUT = 'D:/raptor-work/645/page/raw'
mkdirSync(OUT, { recursive: true })
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
let LOGF = OUT + '/log.txt'
export const setLog = n => { LOGF = `${OUT}/${n}.txt` }
export const say = (...a) => { const s = a.map(x => typeof x === 'string' ? x : J(x)).join(' '); console.log(s); try { appendFileSync(LOGF, s + '\n') } catch {} }
export const nb = t => (t || '').replace(/[\u00a0\s]+/g, ' ').trim()
const PASS = { ad: 'a', ad2: 'a2', us: 'us' }
export const NAME = { saber: 'ad', hunter: 'ad2', ranger: 'us', hex: 'hex', outlaw: 'outlaw', drifter: 'drifter', tally: 'tally', sansman: 'sansman' }
export const PID = { Ranger: 'bane', Saber: 'stiff', Drifter: 'slipway', Hunter: 'prowler', Cinch: 'snap', Outlaw: 'casper', Hex: 'rocky', Tally: 'nick' }
let BR = null
export async function browser(kind) {
  if (BR && BR.kind === kind) return BR.b
  if (BR) await BR.b.close()
  const b = kind === 'webkit' ? await webkit.launch() : await chromium.launch({ args: ['--force-device-scale-factor=1.25'] })
  BR = { kind, b }
  return b
}
export async function end() { if (BR) await BR.b.close(); BR = null; await sleep(300); process.exit(process.exitCode || 0) }
/* size: 'd' 1536x864 mouse; 'p' WebKit 402 touch; or {w,h,touch,engine} */
export async function world(size, tag, items = null) {
  const c = size === 'd' ? { w: 1536, h: 864 } : size === 'p' ? { w: 402, h: 874, touch: true, engine: 'webkit' } : size
  const b = await browser(c.engine || 'chromium')
  const ctx = await b.newContext({ timezoneId: 'Etc/GMT-8', locale: 'en-GB', viewport: { width: c.w, height: c.h },
    ...(c.touch ? { hasTouch: true, isMobile: true, deviceScaleFactor: 3 } : { deviceScaleFactor: 2.5 }) })
  if (items) await ctx.addInitScript(items => {
    if (sessionStorage.getItem('rw-laid')) return
    localStorage.clear(); for (const [k, v] of items) localStorage.setItem(k, v)
    sessionStorage.setItem('rw-laid', '1')
  }, items)
  const page = await ctx.newPage()
  const s = { ctx, page, tag, touch: !!c.touch, phone: c.w < 760, n: 0, errs: [], who: null, w: c.w, h: c.h }
  page.on('pageerror', e => { const m = 'PAGEERROR ' + String(e).slice(0, 300); say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = 'CONSOLE ' + m.text().slice(0, 300); say('  !' + t); s.errs.push(t) } })
  page.on('dialog', d => { say('  DIALOG', d.type(), d.message()); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.addInitScript(() => {
    window.__notes = []
    let last = ''
    setInterval(() => { const t = document.getElementById('toastEl'); const x = t && getComputedStyle(t).opacity > 0.3 ? t.innerText.replace(/\s+/g, ' ').trim() : ''
      if (x && x !== last) window.__notes.push(x); last = x }, 60)
  })
  await page.goto(URL_)
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).join(' '))
  if (!js.includes(BUNDLE)) throw new Error('not the bundle: ' + js)
  if (items) { const n = await page.evaluate(() => localStorage.length); if (n < items.length) throw new Error(`laid ${n} of ${items.length}`) }
  return s
}
export const dump = s => s.page.evaluate(() => Object.entries(localStorage).map(([k, v]) => [k, v]))
export async function shot(s, name) {
  s.n++
  const f = `${s.tag}-${String(s.n).padStart(2, '0')}-${name}.png`
  await s.page.screenshot({ path: `${OUT}/${f}` })
  say('   [pic]', f)
  return f
}
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function hit(s, l, ms = 400) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.waitFor({ state: 'visible', timeout: 8000 })
  if (s.touch) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 })
  await sleep(ms)
}
export const has = async (s, sel) => (await vis(s, sel).count()) > 0
export async function notes(s) { const n = await s.page.evaluate(() => { const x = window.__notes.slice(); window.__notes.length = 0; return x }); return n }
export async function signIn(s, who) {
  const u = NAME[who] || who
  await s.page.waitForSelector('#luser', { timeout: 20000 })
  await s.page.fill('#luser', u); await s.page.fill('#lpass', PASS[u] ?? 'x')
  await hit(s, '#loginForm button[type=submit]', 0)
  await s.page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
  await sleep(1000)
  s.who = who
  say('  -- signed in:', who)
}
export async function signOut(s) {
  await closeFloats(s)
  if (await has(s, '#logout')) await hit(s, '#logout', 0)
  else { await hit(s, '#burger', 600); await hit(s, '#drawerLogout', 0) }
  await s.page.waitForSelector('#luser', { timeout: 15000 }); await sleep(700); s.who = null
}
export async function as(s, who) { if (s.who === who) return; if (s.who) await signOut(s); await signIn(s, who) }
export async function closeFloats(s) {
  if (await has(s, '#sbDone')) await hit(s, '#sbDone', 600)
  if (await has(s, '[data-testid="bell-list"]')) await s.page.keyboard.press('Escape')
  await sleep(150)
  if (await has(s, '#inpEditCancel')) await hit(s, '#inpEditCancel', 400)
  if (await has(s, '[data-testid="win-inputsday-x"]')) await hit(s, '[data-testid="win-inputsday-x"]', 400)
}
export async function go(s, name) {
  if (await has(s, `#topnav [data-page="${name}"]`)) await hit(s, `#topnav [data-page="${name}"]`, 700)
  else { await hit(s, '#burger', 600); await hit(s, `#drawer [data-page="${name}"]`, 900) }
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 })
}
export async function reload(s) {   // a reload signs out in this app or keeps him in
  await sleep(1500)
  await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 30000 }); await sleep(900)
  if (await has(s, '#luser')) { const w = s.who; s.who = null; if (w) await signIn(s, w) }
}
/* The Inputs list, all dates, everyone */
export async function list(s) {
  if ((await s.page.evaluate(() => window.CURPAGE)) !== 'inputs') await go(s, 'inputs')
  await hit(s, '#inListBtn', 300)
  if (!/All dates/.test(await vis(s, '#inRangeBtn').first().innerText())) { await hit(s, '#inRangeBtn', 300); await hit(s, '#inRangeAll', 400) }
  const v = await s.page.locator('#inFPerson').inputValue()
  if (v !== 'all') {
    const folded = !(await has(s, '#inFPerson'))
    if (folded) await hit(s, '#inFiltersBtn', 300)
    await vis(s, '#inFPerson').first().selectOption('all'); await sleep(300)
    if (folded) await hit(s, '#inFiltersBtn', 300)
  }
}
export const rowSel = t => `#intbl tr[data-iid]:has-text("${t}"), #inList .icard:has-text("${t}")`
export async function rowText(s, t) { await list(s); const l = vis(s, rowSel(t)); const n = await l.count(); if (!n) return null; const out = []; for (let i = 0; i < n; i++) out.push(nb(await l.nth(i).innerText())); return out.join(' || ') }
export async function openRow(s, t) {
  await list(s)
  const l = vis(s, rowSel(t)).first()
  await l.waitFor({ state: 'visible', timeout: 6000 })
  const b = l.locator('[data-testid="in-open"]').filter({ visible: true })
  await hit(s, (await b.count()) ? b.first() : l, 700)
  await s.page.waitForSelector('#inpEditPop', { timeout: 5000 })
}
export async function pickDay(s, iso) {
  for (let i = 0; i < 16; i++) {
    const d = vis(s, `[data-testid="inpEdCal-day-${iso}"]`)
    if (await d.count()) { await hit(s, d.first(), 250); return }
    const nx = vis(s, '#inpEditPop .rc-nav, #inpEditPop [aria-label="Next month"], #inpEditPop [data-testid="inpEdCal-next"]')
    if (!(await nx.count())) throw new Error('no month arrow')
    await hit(s, nx.last(), 350)
  }
  throw new Error('day not reached ' + iso)
}
/* file through + Input. people: callsigns, first is the lead (null = himself); all: also press these puck labels */
export async function file(s, { type, title, day, end, people = [], drop = [], ph = null, remarks = null, group = null, pics = true, oil = null, start = null, until = null }) {
  await list(s)
  await hit(s, '#inNew', 600)
  await vis(s, '#inpEditType').first().selectOption(group ? { label: type } : type).catch(async () => { await vis(s, '#inpEditType').first().selectOption({ label: type }) })
  await sleep(250)
  if (people.length || ph) {
    await hit(s, '[data-testid="pp-several"]', 300)
    for (const p of people) await puck(s, p, true); for (const p of drop) await puck(s, p, false)
    if (ph) await hit(s, `#inpEditPop [data-ph="${ph}"]`, 250)
  }
  if (title && await has(s, '#inpEditOwnTitle')) await vis(s, '#inpEditOwnTitle').first().fill(title)
  else if (title) await vis(s, '#inpEditRmk').first().fill(title)
  if (remarks) await vis(s, '#inpEditRmk').first().fill(remarks)
  if (start && await has(s, '#inpEditAllday') && await vis(s, '#inpEditAllday').first().isChecked()) { await hit(s, '#inpEditAllday', 250) }
  if (start) { await vis(s, '#inpEditStart').first().fill(start); await vis(s, '#inpEditEnd').first().fill(until) }
  await pickDay(s, day); await pickDay(s, end || day)
  if (pics) await shot(s, 'new-filled')
  await hit(s, '#inpEditSave', 700)
  await afterSave(s, oil)
}
export async function afterSave(s, oil) {
  if (await has(s, '[data-testid="oilconf"]')) { s.oilAsked = (s.oilAsked || 0) + 1; say('   OIL asked:', nb(await vis(s, '[data-testid="oilconf"]').first().innerText())); if (oil) await oil() }
}
export async function puck(s, cs, on) {
  const l = vis(s, `#inpEditPop [data-pp="${PID[cs] || cs}"]`).first()
  await l.waitFor({ state: 'visible', timeout: 5000 })
  const is = (await l.getAttribute('aria-pressed')) === 'true'
  if (is !== on) await hit(s, l, 250)
  const now = (await l.getAttribute('aria-pressed')) === 'true'
  if (now !== on) throw new Error(`puck ${cs} did not go ${on}`)
}
export const win = async s => (await s.page.locator('#inpEditPop').count()) ? nb(await s.page.evaluate(() => { const w = document.querySelector('.inpedwin') || document.querySelector('#inpEditPop'); return w.innerText })) : null
export const picked = s => s.page.evaluate(() => [...document.querySelectorAll('#inpEditPop [data-pp][aria-pressed="true"], #inpEditPop [data-ph][aria-pressed="true"]')].map(b => (b.getAttribute('aria-label') || b.innerText).trim()))
export const foot = async s => nb(await s.page.evaluate(() => { const f = document.querySelector('#inpEditPop .airpop-foot, .inpedwin .airpop-foot'); return f ? f.innerText : '' }))
/* the bell of whoever is signed in: opens it, reads the lines */
export async function bell(s, name, pic = true) {
  if (await has(s, '#sbDone')) await hit(s, '#sbDone', 500)
  await closeFloats(s)
  const lit = await s.page.evaluate(() => { const b = [...document.querySelectorAll('.bellbtn')].find(b => b.offsetParent); return b ? b.classList.contains('on') : null })
  await hit(s, '#notifyBell', 700)
  let head = null
  if (!(await has(s, '[data-testid="bell-list"]'))) {
    head = nb(await s.page.evaluate(() => { const o = document.querySelector('[data-testid="oilconf"]'); return o ? 'OIL QUESTION FIRST: ' + o.innerText : 'no list; page ' + window.CURPAGE }))
    if (pic) await shot(s, 'bell-first-' + name)
    if (await has(s, '[data-testid="oilconf-cancel"]')) await hit(s, '[data-testid="oilconf-cancel"]', 400)
    await closeFloats(s)
    if (await has(s, '[data-testid="oilconf-cancel"]')) await hit(s, '[data-testid="oilconf-cancel"]', 400)
  }
  const lines = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => (l.classList.contains('unread') ? '*' : '') + l.innerText.replace(/[\u00a0\s]+/g, ' ').trim()))
  if (pic) await shot(s, 'bell-' + name)
  if (await has(s, '[data-testid="bell-list"]')) await hit(s, '#notifyBell', 300)
  say(`   BELL ${name}: lit=${lit} ${head ? '| ' + head + ' |' : ''} ${lines.length} lines:`, lines.slice(0, 6))
  return lines
}
export async function undo(s) { await hit(s, vis(s, '#undoBtn, #mUndo, #sbUndo').first(), 900) }
export async function redo(s) { await hit(s, vis(s, '#redoBtn, #mRedo, #sbRedo').first(), 900) }
export const RES = []
export function check(id, ok, words) { RES.push([id, ok, words]); say(`${ok ? 'PASS' : 'FAIL'} ${id} — ${words}`) }
export async function run(name, fn) { try { await fn() } catch (e) { say(`ERR in ${name}: ${String(e.stack || e).slice(0, 700)}`); process.exitCode = 1; return e } }
export async function calTo(s, want) {
  for (let i = 0; i < 14; i++) {
    const t = nb(await vis(s, '[data-testid="ic-mon"]').first().getAttribute('aria-label'))
    const [m, y] = want.split(' ')
    if (t.includes(m.slice(0, 3)) && (t.includes(y) || t.includes(y.slice(2)))) { say('   calendar on', t); return }
    await hit(s, '#icNext', 500)
  }
  throw new Error('calendar never on ' + want)
}
export async function toWeek(s, page, iso) {
  await hit(s, `#page-${page} .wk-cal, #page-${page} .filt-cal`, 500)
  for (let i = 0; i < 16 && !(await has(s, `[data-testid="wcal-day-${iso}"]`)); i++) await hit(s, '[data-testid="wcal-next"]', 350)
  await hit(s, `[data-testid="wcal-day-${iso}"]`, 1200)
}
export async function drag(s, from, to, name) {
  const t = vis(s, to).first(), f = vis(s, from).first()
  await t.scrollIntoViewIfNeeded(); await f.scrollIntoViewIfNeeded()
  const a = await f.boundingBox(), b = await t.boundingBox()
  await s.page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await s.page.mouse.down()
  await s.page.mouse.move(a.x + a.width / 2 + 8, a.y + a.height / 2 + 8, { steps: 4 })
  await s.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 15 }); await sleep(250)
  if (name) await shot(s, name)
  await s.page.mouse.up(); await sleep(900)
}
