// the walk kit of the bell (its presses, its worlds): run from raptor-port/ by side.sh, which names the build, the port and the folder
import { mkdirSync, appendFileSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
const req = createRequire(process.cwd().replaceAll('\\', '/') + '/package.json')
export const { chromium, webkit } = req('playwright')
export const URL_ = process.env.WALK_URL
export const BUNDLE = readFileSync(process.env.WALK_BUILD + '/index.html', 'utf8').match(/index-[\w-]+\.js/)[0]
export const OUT = process.env.WALK_OUT
export const PIC = OUT + '/pics'
mkdirSync(PIC, { recursive: true })
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
let LOGF = OUT + '/log.txt'
export const say = (...a) => { const s = a.map(x => typeof x === 'string' ? x : J(x)).join(' '); console.log(s); try { appendFileSync(LOGF, s + '\n') } catch {} }
export const setLog = n => { LOGF = `${OUT}/${n}.txt`; say('=== ' + n + ' ' + new Date().toString().slice(0, 24) + ' bundle ' + BUNDLE) }
export const nb = t => (t || '').replace(/[\u00a0\s]+/g, ' ').trim()
const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9' }
export const NAME = { saber: 'ad', hunter: 'ad2', kestrel: 'ad9', ranger: 'us', hex: 'hex', outlaw: 'outlaw', viper: 'viper', tally: 'tally' }
export const PID = { Ranger: 'bane', Saber: 'stiff', Outlaw: 'casper', Hex: 'rocky', Tally: 'nick', Drifter: 'slipway', Hunter: 'prowler' }
let BR = null
export async function browser(kind) {
  if (BR && BR.kind === kind) return BR.b
  if (BR) await BR.b.close()
  const b = kind === 'webkit' ? await webkit.launch() : await chromium.launch(process.env.WALK_CHROME ? { executablePath: process.env.WALK_CHROME } : { channel: 'chrome' })
  BR = { kind, b }
  return b
}
export const RES = []
export const ERRS = []
export async function end() {
  if (BR) await BR.b.close(); BR = null
  say('RESULTS', RES.filter(r => r[1]).length + ' pass', RES.filter(r => !r[1]).length + ' fail'); for (const r of RES) if (!r[1]) say('  FAILED', r[0], r[2])
  say('ERRORS', ERRS)
  const { finishWalk } = await import(pathToFileURL(process.cwd() + '/scripts/handpass/walk-late.mjs').href)
  await finishWalk(process.exitCode || 0)
}
export async function world(size, tag) {
  const c = size === 'd' ? { w: 1229, h: 691 } : { w: 402, h: 874, touch: true, engine: 'webkit' }
  const b = await browser(c.engine || 'chromium')
  const ctx = await b.newContext({ timezoneId: 'Etc/GMT-8', locale: 'en-GB', viewport: { width: c.w, height: c.h },
    ...(c.touch ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { deviceScaleFactor: 1.25 }) })
  const page = await ctx.newPage()
  const s = { ctx, page, tag, touch: !!c.touch, phone: c.w < 760, n: 0, who: null, w: c.w, h: c.h }
  const err = m => { say('  !' + m); ERRS.push(tag + ' ' + m) }
  page.on('pageerror', e => err('PAGEERROR ' + String(e).slice(0, 300)))
  page.on('console', m => { if (m.type() === 'error') err('CONSOLE ' + m.text().slice(0, 300)) })
  page.on('requestfailed', r => err('REQFAILED ' + r.url().slice(0, 200) + ' ' + r.failure()?.errorText))
  page.on('response', r => { if (r.status() >= 400) err('HTTP ' + r.status() + ' ' + r.url().slice(0, 200)) })
  page.on('dialog', d => { say('  DIALOG', d.type(), d.message()); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.addInitScript(() => {
    window.__notes = []; let last = ''
    setInterval(() => { const t = document.getElementById('toastEl'); const x = t && getComputedStyle(t).opacity > 0.3 ? t.innerText.replace(/\s+/g, ' ').trim() : ''
      if (x !== last) window.__notes.push([Math.round(performance.now()), x]); last = x }, 40)
  })
  await page.goto(URL_)
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).join(' '))
  if (!js.includes(BUNDLE)) throw new Error('not the bundle: ' + js)
  return s
}
export async function shot(s, name) {
  s.n++
  const f = `${s.tag}-${String(s.n).padStart(2, '0')}-${name}.png`
  await s.page.screenshot({ path: `${PIC}/${f}` })
  say('   [pic]', f)
  return f
}
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function hit(s, l, ms = 400) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.waitFor({ state: 'visible', timeout: 8000 })
  /* the finger or the mouse itself, where the control already stands in sight: Playwright's own click scrolls a window's content first */
  const at = await l.evaluate(e => { const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return t && (e === t || e.contains(t)) ? [x, y] : null })
  if (at) { if (s.touch) await s.page.touchscreen.tap(at[0], at[1]); else await s.page.mouse.click(at[0], at[1]) }
  else if (s.touch) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 })
  await sleep(ms)
}
export const has = async (s, sel) => (await vis(s, sel).count()) > 0
/* every note shown since last asked, in order, with when it came and went */
export async function notes(s) { return s.page.evaluate(() => { const x = window.__notes.slice(); window.__notes.length = 0; return x.filter(n => n[1]).map(n => n[1]) }) }
export const noteLog = s => s.page.evaluate(() => window.__notes.slice())
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t || getComputedStyle(t).opacity <= 0.3 || t.style.opacity === '0') return ''; return t.innerText.replace(/\s+/g, ' ').trim() })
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
export async function closeFloats(s) {
  if (await has(s, '[data-testid="bell-list"]')) await s.page.keyboard.press('Escape')
  await sleep(150)
  if (await has(s, '#inpEditCancel')) await hit(s, '#inpEditCancel', 400)
  if (await has(s, '[data-testid="inped-escask-go"]')) await hit(s, '[data-testid="inped-escask-go"]', 400)
  if (await has(s, '[data-testid="win-inputsday-x"]')) await hit(s, '[data-testid="win-inputsday-x"]', 400)
}
export async function signOut(s) {
  await closeFloats(s)
  if (await has(s, '#logout')) await hit(s, '#logout', 0)
  else { await hit(s, '#burger', 600); await hit(s, '#drawerLogout', 0) }
  await s.page.waitForSelector('#luser', { timeout: 15000 }); await sleep(700); s.who = null
}
export async function as(s, who) { if (s.who === who) return; if (s.who) await signOut(s); await signIn(s, who) }
export async function go(s, name) {
  if (await has(s, `#topnav [data-page="${name}"]`)) await hit(s, `#topnav [data-page="${name}"]`, 700)
  else { await hit(s, '#burger', 600); await hit(s, `#drawer [data-page="${name}"]`, 900) }
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 })
}
export async function reload(s) {
  await sleep(1500)
  await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 30000 }); await sleep(900)
  if (await has(s, '#luser')) { const w = s.who; s.who = null; if (w) await signIn(s, w) }
}
export async function list(s) {
  if ((await s.page.evaluate(() => window.CURPAGE)) !== 'inputs') await go(s, 'inputs')
  if (await s.page.locator('#inListBtn[aria-pressed="false"]').count()) await hit(s, '#inListBtn', 400)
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
  const ti = l.getByText(t, { exact: true }).filter({ visible: true }) /* the card's middle can be its LATE mark, which opens its own note */
  await hit(s, (await b.count()) ? b.first() : (await ti.count()) ? ti.first() : l, 700)
  await s.page.waitForSelector('#inpEditPop', { timeout: 5000 })
}
export async function pickDay(s, iso) {
  for (let i = 0; i < 16; i++) {
    const d = vis(s, `[data-testid="inpEdCal-day-${iso}"], #inpEdCal [data-iso="${iso}"]`)
    if (await d.count()) { await hit(s, d.first(), 300); return }
    const here = await s.page.evaluate(() => [...document.querySelectorAll('#inpEditPop [data-iso]')].map(e => e.dataset.iso).sort()[0])
    const nx = vis(s, `#inpEditPop [aria-label="${here && here > iso ? 'Previous' : 'Next'} month"]`)
    if (!(await nx.count())) throw new Error('no month arrow; first day ' + here)
    await hit(s, nx.last(), 350)
  }
  throw new Error('day not reached ' + iso)
}
export const setKind = async (s, k) => { const l = vis(s, '#inpEditType').first(); await l.selectOption({ label: k }, { timeout: 2000 }).catch(() => l.selectOption(k, { timeout: 2000 })); await sleep(350) }
export async function setDays(s, a, b) { await pickDay(s, a); await pickDay(s, b) }
export async function puck(s, cs, on) {
  const l = vis(s, `#inpEditPop [data-pp="${PID[cs]}"]`).first()
  await l.waitFor({ state: 'visible', timeout: 5000 })
  const is = (await l.getAttribute('aria-pressed')) === 'true'
  if (is !== on) await hit(s, l, 250)
  if (((await l.getAttribute('aria-pressed')) === 'true') !== on) throw new Error(`puck ${cs} did not go ${on}`)
}
export const win = async s => (await s.page.locator('#inpEditPop').count()) ? nb(await s.page.evaluate(() => { const w = document.querySelector('.inpedwin') || document.querySelector('#inpEditPop'); return w.innerText })) : null
export const picked = s => s.page.evaluate(() => { const o = [...document.querySelectorAll('#inpEditPop [data-pp][aria-pressed="true"], #inpEditPop [data-ph][aria-pressed="true"]')].map(b => b.getAttribute('aria-label')); const l = document.querySelector('#inpEditPop #inpEditPerson'); if (l) o.push('list:' + l.selectedOptions[0]?.textContent); return o })
export async function file(s, { type, title, day, end, people = [], drop = [], ph = null, start = null, until = null, onOil = null }) {
  await list(s)
  await hit(s, '#inNew', 600)
  await setKind(s, type)
  if (people.length || ph) {
    await hit(s, '[data-testid="pp-several"]', 300)
    for (const p of people) await puck(s, p, true)
    if (ph) await hit(s, `#inpEditPop [data-ph="${ph}"]`, 250)
    for (const p of drop) await puck(s, p, false)
  }
  await setDays(s, day, end || day)
  if (start) {
    if (await has(s, '#inpEditAllday') && await vis(s, '#inpEditAllday').first().isChecked()) await hit(s, '#inpEditAllday', 250)
    await vis(s, '#inpEditStart').first().fill(start); await vis(s, '#inpEditEnd').first().fill(until)
  }
  if (title && await has(s, '#inpEditOwnTitle')) await vis(s, '#inpEditOwnTitle').first().fill(title)
  say('   filing', type, title, 'picked', await picked(s))
  await hit(s, '#inpEditSave', 700)
  if (onOil && await has(s, '[data-testid="oilconf"]')) await onOil()
  if (await has(s, '#inpEditPop')) { await shot(s, 'NOT-FILED'); throw new Error('not filed: ' + await win(s)) }
}
export async function oil(s, ans, name) {
  if (name) await shot(s, name)
  say('   OIL asked:', nb(await vis(s, '[data-testid="oilconf"]').first().innerText()))
  await hit(s, `[data-testid="oil-${ans}"]`, 250); await hit(s, '[data-testid="oilconf-save"]', 900)
}
export const foot = async s => s.page.evaluate(() => { const f = [...document.querySelectorAll('#inpEditPop .airpop-foot, .inpedwin .airpop-foot')].find(e => e.getClientRects().length); return f ? [...f.children].filter(x => x.getClientRects().length).map(x => x.textContent.trim() || x.getAttribute('aria-label')).filter(Boolean) : null })
/* a question card: what it says and its buttons */
export const card = s => s.page.evaluate(() => { const c = [...document.querySelectorAll('.askcard, [data-testid="inped-escask"]')].find(e => e.getClientRects().length); if (!c) return null; const n = x => (x || '').replace(/[\u00a0\s]+/g, ' ').trim()
  return { id: c.dataset.testid, q: n(c.querySelector('.askcard-q')?.textContent ?? c.innerText), sub: [...c.querySelectorAll('.ac-line')].map(x => n(x.textContent)), b: [...c.querySelectorAll('button')].map(x => n(x.textContent)), focus: n(document.activeElement?.textContent).slice(0, 40) } })
/* as saved: read, never written */
export const saved = (s, title) => s.page.evaluate(x => window.INPUTS.filter(r => r.title === x || (r.remarks || '').includes(x)).map(r => ({ type: r.type, who: (r.people || []).map(e => window.PEOPLE[e.p]?.cs || e.p), date: r.date, end: r.endDate || r.end || null, rmk: r.remarks || '', by: window.PEOPLE[r.by]?.cs })), title)
export async function undo(s) { await hit(s, vis(s, '#undoBtn, #mUndo, #sbUndo').first(), 900) }
export function check(id, ok, ...words) { const w = words.map(x => typeof x === 'string' ? x : J(x)).join(' '); RES.push([id, !!ok, w]); say(`${ok ? 'PASS' : 'FAIL'} ${id} — ${w}`) }
export async function run(name, fn) { say('\n## ' + name); try { await fn() } catch (e) { say(`ERR in ${name}: ${String(e.stack || e).slice(0, 700)}`); RES.push([name, false, 'script stopped: ' + String(e).slice(0, 200)]); return e } }
export const eq = (a, b) => J(a) === J(b)
export const same = (a, b) => J([...a].sort()) === J([...b].sort())
