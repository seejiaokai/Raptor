// a288-r-lib v1 (the re-walk of BL3 / BL4 after the code reads' fixes, chat A288, 5 Dec 26 — a copy of a283-c-lib;
// changed: default build D:/wt/a288-dist-1331cc2ef, default base http://localhost:4788, `profile({ clock })` defaulting to
// the demo week, 13 Jul 2026 07:30 +08:00 RUNNING (walk-scripts.md §1; `clock: null` for none), the R-lot helpers at the foot)
// — was: a283-c-lib v1 (walker C of chat A283, 5 Dec 26 — a copy of a283-lib with `profile({ state, scale })` laying a saved
// world by drawcheck's layWorld, and the badge / ☰ / phone-pick helpers at its foot) — was: a283-lib v1 (chat A283, 5 Dec 26, copied from a282-lib: the walk library for BL3 and BL4; only the default build folder changed) — was: a282-lib v1 (chat A282, 5 Dec 26) — the walk library for the FULL check of the two jobs on `claude/msq-b1-rest-282`
// (Job A: the sign-in line D2952, the `?savefail` switch D1666 / D2205 M2; Job B: the bell's BL0 / BL1 — D2624, D2638,
// D2652, D2730 Q1, D2731). Written from the patterns of `n244/f/f-lib.mjs` and `n149/walk/w1-view.mjs`, every control
// re-proved on the frozen build of 72408e166 (the dry run, 5 Dec 26). Plan and EXPECTED lines:
// `docs/superpowers/briefs/2026-12-05-msq-b1-rest-282-scenarios-combined.md`; the sheet: `docs/handpass/2026-12-05-msq-b1-rest-282.md`.
//
// Settings, from its first line (walk-scripts.md §1, §6): `--base <url>` (default http://localhost:4749), `--out <folder>`
// (REQUIRED — a run never writes into a folder it was not given), `--dist <built folder>` (default the frozen folder
// D:/wt/a283-dist-2002a7f94; served INSIDE the test browser at --base, index.html as the fallback — no port held; pass
// `--dist none` to drive a real server at --base instead), `--only <ids,…>` (a step filter: writes to <out>/<lot>/only-<ids>).
// Each lot: its OWN fresh browser context (a fresh profile and world — real storage, never ?fresh=1); desktop Chromium
// 1536x864 at scale 1; phone WebKit 402x874 at scale 3 with touch (an iPhone's engine and letters — walk-scripts.md §5).
// A picture right after each press (no wait — within ~100ms of the lift, the pointer left there) and one settled
// (`NN-name-0.png` / `NN-name.png`); results.json: { id, verdict PASS | FAIL | RECORD | NOT WALKED, saw, pics }.
// Console errors, page errors and any 4xx response are counted; any one fails the lot (a last row "ERRORS").
import { mkdirSync, writeFileSync, rmSync, existsSync, appendFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { serveDist, layWorld, LAUNCH, chromium, webkit } from '../../drawcheck/lib.mjs'

const argv = process.argv.slice(2)
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d }
export const BASE = arg('base', 'http://localhost:4788').replace(/\/$/, '')
export const DIST = arg('dist', 'D:/wt/a288-dist-1331cc2ef')
export const ONLY = (arg('only', '') || '').split(',').filter(Boolean)
export const want = k => !ONLY.length || ONLY.includes(k)
const OUTROOT = arg('out', null)
if (!OUTROOT) { console.error('a288: --out <folder> is required'); process.exit(2) }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify

let LOT = null, OUT = null, picN = 0
export const results = []
const browsers = {}
const sessions = []
export function lot(name, version) {
  LOT = name
  OUT = resolve(OUTROOT, name, ONLY.length ? 'only-' + ONLY.join('-') : '')
  if (existsSync(OUT) && !ONLY.length) rmSync(OUT, { recursive: true, force: true }) // one run, one folder (walk-scripts.md §5)
  mkdirSync(OUT, { recursive: true })
  say(`${version} · lot ${name} · base ${BASE} · dist ${DIST} · out ${OUT} · ${new Date().toISOString()}`)
}
export function say(...a) {
  const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')
  console.log(s); if (OUT) try { appendFileSync(join(OUT, 'run-log.txt'), s + '\n') } catch {}
}
export function row(id, verdict, saw, pics = []) {
  results.push({ id, verdict, saw, pics }); say(`  [${verdict}] ${id} :: ${J(saw).slice(0, 400)}`)
}
export const check = (id, ok, saw, pics) => row(id, ok ? 'PASS' : 'FAIL', saw, pics)

export const DESK = { eng: 'chromium', w: 1536, h: 864, scale: 1, touch: false }
export const PHONE = { eng: 'webkit', w: 402, h: 874, scale: 3, touch: true }
/* a fresh profile (context): its own world. `dz` starts Chromium at a display scale (his PC's 125%: dz 1.25 → the window
   1229x691 CSS px drawn at 1.25, walk-scripts.md §7: a STARTED scaling, never an emulated picture scale) */
export const DEMO_CLOCK = new Date('2026-07-13T07:30:00+08:00')
export async function profile({ size = DESK, dz = null, clock = DEMO_CLOCK, state = null, scale = null } = {}) {
  const key = size.eng + (dz ? '@' + dz : '')
  if (!browsers[key]) {
    const opts = size.eng === 'webkit' ? {} : { ...LAUNCH, args: dz ? [`--force-device-scale-factor=${dz}`, `--window-size=${Math.round(size.w / dz)},${Math.round(size.h / dz)}`] : [] }
    browsers[key] = await (size.eng === 'webkit' ? webkit : chromium).launch(opts)
  }
  const ctx = await browsers[key].newContext(dz
    ? { viewport: null, timezoneId: 'Asia/Singapore', locale: 'en-GB' }
    : { viewport: { width: size.w, height: size.h }, deviceScaleFactor: scale || size.scale, hasTouch: size.touch, isMobile: size.eng === 'webkit' && size.touch, timezoneId: 'Asia/Singapore', locale: 'en-GB' })
  if (clock) await ctx.clock.install({ time: clock })
  if (DIST !== 'none') await serveDist(ctx, BASE, DIST)
  if (state) await layWorld(ctx, state, BASE)
  const p = { ctx, size, dz, pages: [] }
  return p
}
/* a window of that profile (a tab): same storage, its own page */
export async function win(p, suffix = '') {
  const page = await p.ctx.newPage()
  const s = { p, page, errs: [], who: null, phone: p.size.touch, name: `${p.size.eng}${p.pages.length}` }
  p.pages.push(s); sessions.push(s)
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; s.errs.push(t); say('  !' + t) } })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; s.errs.push(t); say('  !' + t) } })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  /* the passing-note recorder rides every load of the page (a sign-in reloads it): polled by the note box's id, kept in
     sessionStorage so a reload keeps what was said before it */
  await page.addInitScript(() => {
    const get = () => { try { return JSON.parse(sessionStorage.getItem('a282notes') || '[]') } catch { return [] } }
    window.__a282notes = get()
    /* (v2: a note said AGAIN with the same words — "Saved", then "Saved" — is a new note once the box went away or its
       box was made again between them; walk-scripts.md §7, "the note recorder skips a sentence said twice") */
    let lastEl = null, gone = true
    setInterval(() => {
      const t = document.getElementById('toastEl'); const w = t && t.getBoundingClientRect().width > 1 && getComputedStyle(t).opacity !== '0' && getComputedStyle(t).visibility !== 'hidden' ? t.textContent.replace(/\s+/g, ' ').trim() : ''
      const a = window.__a282notes
      if (!w) { gone = true; return }
      if (a[a.length - 1] !== w || gone || t !== lastEl) { a.push(w); try { sessionStorage.setItem('a282notes', JSON.stringify(a)) } catch {} }
      gone = false; lastEl = t
    }, 40)
    /* a press made while a note stands restarts it: mark a press, so the same words after it count again */
    addEventListener('pointerdown', () => { gone = true }, true)
  })
  await gotoApp(s, suffix)
  return s
}
export async function gotoApp(s, suffix = '') {
  await s.page.goto(BASE + '/' + suffix)
  await s.page.waitForSelector('#luser, #vWeek .day, #page-admin', { timeout: 30000 })
  await sleep(400)
}
export async function closeAll() {
  for (const b of Object.values(browsers)) await b.close().catch(() => {})
}
/* the run's end: errors counted (a Windows-WebKit document note is the test browser's — walk-scripts.md §7 (a) — and is
   listed, never counted), results.json written, the summary printed */
export async function finish() {
  const errs = sessions.flatMap(s => s.errs.map(e => `${s.name}: ${e}`))
  const counted = errs.filter(e => !/Couldn.t save that document|IndexedDB|Blob/i.test(e))
  row('ERRORS — console errors, page errors and 4xx responses in the lot', counted.length ? 'FAIL' : 'PASS', { counted: counted.length, list: errs.slice(0, 30) })
  await closeAll()
  writeFileSync(join(OUT, 'results.json'), JSON.stringify({ lot: LOT, base: BASE, dist: DIST, at: new Date().toISOString(), results }, null, 1))
  const n = v => results.filter(r => r.verdict === v).length
  say(`\n${LOT}: ${n('PASS')} PASS · ${n('FAIL')} FAIL · ${n('RECORD')} RECORD · ${n('NOT WALKED')} NOT WALKED`)
}

/* ---------------------------------------------------------------- pictures */
export async function shot(s, name, clipSel = null) {
  picN++
  const file = `${String(picN).padStart(2, '0')}-${name}.png`
  const opt = { path: join(OUT, file) }
  if (clipSel) {
    const b = await boxOf(s, clipSel)
    if (b) { const vp = await s.page.evaluate(() => [innerWidth, innerHeight]); const x = Math.max(0, b.x - 8), y = Math.max(0, b.y - 8); opt.clip = { x, y, width: Math.min(vp[0] - x, b.w + 16), height: Math.min(vp[1] - y, b.h + 16) } }
  }
  await s.page.screenshot(opt).catch(e => say('  shot failed', name, String(e).slice(0, 100)))
  return file
}
/* ---------------------------------------------------------------- presses */
export async function boxOf(s, sel) {
  return s.page.evaluate(sel => {
    const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(n).visibility !== 'hidden' })
    if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }
  }, sel)
}
export const shown = async (s, sel) => !!(await boxOf(s, sel))
/* a press at the part's own measured middle — a mouse click on the desktop, a finger's tap on the phone; then (name
   given) one picture straight after the lift and one settled. Returns the point, or null if the part is not drawn. */
export async function press(s, sel, name = null, settleMs = 600) {
  let b = typeof sel === 'string' ? await boxOf(s, sel) : sel
  if (!b) { say('  press: not drawn', sel); return null }
  const vh = await s.page.evaluate(() => innerHeight)
  if (b.y + b.h / 2 < 0 || b.y + b.h / 2 > vh) {
    if (typeof sel === 'string') { await s.page.evaluate(sel => [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'center' }), sel); await sleep(300); b = await boxOf(s, sel) }
  }
  const x = b.x + b.w / 2, y = b.y + b.h / 2
  if (s.phone) await s.page.touchscreen.tap(x, y); else await s.page.mouse.click(x, y)
  if (name) await shot(s, name + '-0')
  if (settleMs) await sleep(settleMs)
  if (name) await shot(s, name)
  return { x: Math.round(x), y: Math.round(y) }
}
/* type into a box: pressed first, then filled */
export async function typeIn(s, sel, text) { await s.page.locator(sel).filter({ visible: true }).first().fill(text) }
export async function selectIn(s, sel, opt) { return s.page.locator(sel).filter({ visible: true }).first().selectOption(opt).then(() => true, e => { say('  select failed', sel, J(opt), String(e).slice(0, 120)); return false }) }
/* the passing note — looked up by id at every read (walk-scripts.md §7, chat 232) */
export const note = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); return r.width > 1 && getComputedStyle(t).opacity !== '0' ? t.textContent.replace(/\s+/g, ' ').trim() : null })
/* start recording every passing note from now on (polled, by id) */
export async function notesOn() { /* the recorder is laid by win() on every load — kept for the scripts' first lines */ }
export const notesSince = async (s, mark) => s.page.evaluate(m => (window.__a282notes || []).slice(m), mark)
export const notesMark = async s => s.page.evaluate(() => (window.__a282notes || []).length)

/* ---------------------------------------------------------------- sign-in */
export const PASSW = { ad: 'a', ad2: 'a2', ad9: 'a9', us: 'us', us9: 'us9' }
export async function signIn(s, u, p) {
  const { page } = s
  p = p ?? PASSW[u] ?? 'x'
  await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await press(s, '#loginForm button[type=submit]', null, 0)
  const ok = await page.waitForFunction(() => !!document.querySelector('#vWeek .day, #page-admin.on, [data-testid="access-screen"], #accessWaiting, .access-card, #reqForm'), null, { timeout: 20000 }).then(() => true, () => false)
  await sleep(900)
  s.who = u
  say('  signed in', u, ok ? '' : '(no app or access card seen)')
  return ok
}
export async function signOut(s) {
  const { page } = s
  if (await shown(s, '#luser')) { s.who = null; return }
  if (!(await shown(s, '#logout'))) { await page.keyboard.press('Escape'); await sleep(250) }
  if (await shown(s, '#accOut')) await press(s, '#accOut', null, 0)
  else if (await shown(s, '#logout')) await press(s, '#logout', null, 0)
  else { if (!(await shown(s, '#drawerLogout'))) await press(s, '#burger', null, 500); await press(s, '#drawerLogout', null, 0) }
  await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 }).catch(() => say('  signOut: no sign-in card'))
  await sleep(500); s.who = null
}
export async function as(s, u, p) { if (s.who) await signOut(s); return signIn(s, u, p) }

/* ---------------------------------------------------------------- pages */
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) {
  if (await shown(s, `#topnav a[data-page="${name}"]`)) await press(s, `#topnav a[data-page="${name}"]`, null, 700)
  else {
    /* (v2: the drawer may stand in the page off screen — its link is pressed only once it is on screen and on top) */
    const onTop = () => s.page.evaluate(n => { const a = document.querySelector(`#drawerNav a[data-page="${n}"]`); if (!a) return false; const r = a.getBoundingClientRect(); if (r.width < 1 || r.left < 0 || r.right > innerWidth) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === a || a.contains(h)) }, name)
    if (!(await onTop())) { await s.page.keyboard.press('Escape'); await sleep(200); await press(s, '#burger', null, 700) }
    await press(s, `#drawerNav a[data-page="${name}"]`, null, 900)
  }
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: CURPAGE never', name))
}
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') await go(s, 'admin')
  if (await shown(s, '.adm-back')) await press(s, '.adm-back', null, 500)
  const ok = await s.page.evaluate(label => {
    const c = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => b.getBoundingClientRect().width > 1 && new RegExp('^\\s*' + label).test(b.textContent))
    if (!c) return false; c.setAttribute('data-a282', label); return true
  }, label)
  if (!ok) { say('  adminCat: none', label); return false }
  await press(s, `#page-admin button.adm-cat[data-a282="${label}"]`, null, 700)
  return true
}
export async function users(s) { const r = await adminCat(s, 'Users'); await s.page.waitForFunction(() => (document.getElementById('accPeopleHead')?.getBoundingClientRect().height || 0) > 0, null, { timeout: 10000 }).catch(() => say('  users: no People heading')); return r }
/* the top bar's squadron picker */
export async function pick(s, num) {
  if (!(await shown(s, '#sqnMenuBtn'))) { say('  pick: no picker'); return false }
  await press(s, '#sqnMenuBtn', null, 500)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; document.querySelectorAll('[data-a282pick]').forEach(e => e.removeAttribute('data-a282pick')); r.setAttribute('data-a282pick', '1'); return true }, num)
  if (!ok) { say('  pick: no row', num); await s.page.keyboard.press('Escape'); return false }
  await press(s, '.sqm-row[data-a282pick="1"]', null, 1200)
  return true
}
export const pickedNum = s => s.page.evaluate(() => ((document.getElementById('sqnMenuBtn')?.textContent || '').match(/\d+/) || [null])[0])
export const menuOrder = async s => { await press(s, '#sqnMenuBtn', null, 400); const o = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row .sqm-num')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim())); await s.page.keyboard.press('Escape'); await sleep(250); return o }

/* ---------------------------------------------------------------- Admin → Users */
/* a man's row, by callsign as drawn: the row's own tap part pressed (the search box first, as a person would) */
export async function openRow(s, callsign) {
  if (await shown(s, '#accFind')) { await typeIn(s, '#accFind', callsign); await sleep(400) }
  /* (v2: a man of another squadron with access stands under "From other squadrons", its "View only" folded — each
     fold opened by its own toggle, as a person would, when the man is not yet in sight) */
  const findSel = () => s.page.evaluate(cs => {
    const rows = [...document.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1)
    /* (v2: a man of another squadron's name reads "Kite142" — his callsign then his home number's grey span — so the
       callsign is matched as the name's start followed by no letter, never by a word boundary) */
    const nameOf = r => { const n = r.querySelector('.acc-name, b, strong'); return (n ? n.textContent : r.textContent).trim() }
    const r = rows.find(r => nameOf(r).split(/\s|·/)[0].replace(/\d+$/, '') === cs) || rows.find(r => new RegExp('^' + cs + '(?![A-Za-z])').test(nameOf(r)))
    if (!r) return null; return `.acc-row[data-person="${r.dataset.person}"]`
  }, callsign)
  let sel = await findSel()
  if (!sel) {
    for (const t of ['#accOthers .od-fold[aria-expanded="false"]', '.od-fold[aria-expanded="false"]', '#accViewToggle']) {
      if (await shown(s, t)) { await press(s, t, null, 500); sel = await findSel(); if (sel) break }
    }
  }
  if (!sel) { say('  openRow: no row', callsign); return null }
  await press(s, sel + ' .acc-tap', null, 600)
  return sel
}
export const rowText = (s, sel) => s.page.evaluate(sel => { const r = document.querySelector(sel); return r ? r.textContent.replace(/\s+/g, ' ').trim() : null }, sel)
/* an "Access to <num>" line's choice (None / View / Plan) in the open row */
export const accessBtn = (num, v) => `[data-testid="acc-sq"] [aria-label="Access to ${num}"] button[data-line="${v}"]`
export async function closeSearch(s) { if (await shown(s, '#accFind')) { await typeIn(s, '#accFind', ''); await sleep(300) } }

/* ---------------------------------------------------------------- the doors that make the world (each through its control) */
/* "Give sign-in" on a no-sign-in row of the squadron picked: role 'main' (Member) | 'admin' */
export async function giveSignIn(s, callsign, signin, role, name = null) {
  await users(s); if (!(await openRow(s, callsign))) return null
  await typeIn(s, '#accGiveName', signin); await selectIn(s, '#accGiveRole', role)
  const m = await notesMark(s)
  await press(s, '#accGive', name, 800)
  const n = await notesSince(s, m); await closeSearch(s); return n
}
/* the Role box of a row with a sign-in, then Save: 'main' | 'admin' | 'master' */
export async function setRole(s, callsign, role, name = null) {
  await users(s); if (!(await openRow(s, callsign))) return null
  await selectIn(s, '#accEdRole', role)
  const m = await notesMark(s); await press(s, '#accEdSave', name, 800)
  const n = await notesSince(s, m); await closeSearch(s); return n
}
/* an "Access to <num>" line of a man's row: 'none' | 'view' | 'plan', then Save */
export async function setAccess(s, callsign, num, v, name = null) {
  await users(s); if (!(await openRow(s, callsign))) return null
  const at = await press(s, accessBtn(num, v), null, 300)
  if (!at) { say('  setAccess: no line', callsign, num, v); await press(s, '#accEdCancel', null, 300); await closeSearch(s); return null }
  const m = await notesMark(s); await press(s, '#accEdSave', name, 800)
  const n = await notesSince(s, m); await closeSearch(s); return n
}
/* "+ New squadron": its number, Home base, a first admin by the menu's words ("Kestrel · 149"); Save — or Cancel */
export async function newSquadron(s, num, adminLabel, { cancel = false, name = null } = {}) {
  await adminCat(s, 'Squadrons')
  await press(s, '#sqNew', null, 400)
  await typeIn(s, '#sqNewNum', String(num))
  if (adminLabel) await s.page.locator('#sqNewAdmin').selectOption({ label: adminLabel }).catch(() => say('  newSquadron: no admin', adminLabel))
  const m = await notesMark(s)
  await press(s, cancel ? '#sqNewCancel' : '#sqNewSave', name, 900)
  return notesSince(s, m)
}
/* "+ Add a person" on the squadron picked, with or without a sign-in */
export async function addPerson(s, { cs, ini, seat = 'FCP', cat = null, signin = '', role = 'main' }, name = null) {
  await users(s); await press(s, '#accAddOpen', null, 500)
  await typeIn(s, '#accAddCs', cs); await typeIn(s, '#accAddIni', ini); await selectIn(s, '#accAddSeat', seat)
  if (cat) await selectIn(s, '#accAddCat', cat); else await s.page.locator('#accAddCat').selectOption({ index: 1 }).catch(() => {})
  if (signin) { await typeIn(s, '#accAddName', signin); await sleep(200); if (await shown(s, '#accAddRole')) await selectIn(s, '#accAddRole', role) }
  const m = await notesMark(s); await press(s, '#accAdd', name, 900)
  return notesSince(s, m)
}
/* a stranger's request on the sign-in card: sign in with an unknown name, fill "Request access", send; the pass read */
export async function requestAccess(s, signin, sqnId, cs, ini, seat = 'RCP', name = null) {
  await signIn(s, signin, 'x')
  if (!(await shown(s, '#accSqn'))) { say('  requestAccess: no request card'); return null }
  await selectIn(s, '#accSqn', sqnId); await typeIn(s, '#accCs', cs); await typeIn(s, '#accIni', ini); await selectIn(s, '#accSeat', seat)
  await s.page.locator('#accCat').selectOption({ index: 1 }).catch(() => {})
  await press(s, '#accSend', name, 900)
  return s.page.evaluate(() => { const c = document.querySelector('.acc-pass, .login-card'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null })
}
export async function leavePass(s) { if (await shown(s, '#accOut')) await press(s, '#accOut', null, 800); s.who = null; await s.page.waitForSelector('#luser', { state: 'visible', timeout: 15000 }).catch(() => {}) }
/* Users' "Waiting for access": Give access on the request whose sign-in is `signin`; On the roster (pick by callsign) or
   New person; a role; then Give access (or Cancel) */
export async function approve(s, signin, { mode = 'roster', callsign = null, role = 'main', cancel = false, name = null } = {}) {
  await users(s)
  const ok = await s.page.evaluate(sg => { const w = document.getElementById('admWaiting') || document; const rows = [...w.querySelectorAll('*')].filter(e => e.children.length && e.textContent.includes(sg) && [...e.querySelectorAll('button')].some(b => b.textContent.trim() === 'Give access')); const r = rows[rows.length - 1]; if (!r) return false; const b = [...r.querySelectorAll('button')].find(b => b.textContent.trim() === 'Give access'); document.querySelectorAll('[data-a282apv]').forEach(e => e.removeAttribute('data-a282apv')); b.setAttribute('data-a282apv', '1'); return true }, signin)
  if (!ok) { say('  approve: no request', signin); return null }
  await press(s, '[data-a282apv="1"]', null, 500)
  await press(s, mode === 'roster' ? '#apvModeRoster' : '#apvModeNew', null, 300)
  if (mode === 'roster' && callsign) await s.page.locator('#apvPid').selectOption({ label: callsign }).catch(() => say('  approve: no roster pick', callsign))
  await selectIn(s, '#apvRole', role)
  const m = await notesMark(s)
  await press(s, cancel ? '#apvCancel' : '#apvGo', name, 900)
  return notesSince(s, m)
}
/* Inputs: a day of the month on screen pressed, "+ Input", a person (the select's value = his id) and a type, Add */
export async function fileInput(s, iso, personId, type = 'Training', name = null) {
  await go(s, 'inputs')
  if (!(await shown(s, `[data-icday="${iso}"]`))) { say('  fileInput: day not on screen', iso); return null }
  await press(s, `[data-icday="${iso}"]`, null, 600)
  await press(s, '#icPopAdd', null, 700)
  /* (v2: the dry run's first try opened an input that stood on the day — the form proved a NEW input before it is filled) */
  const title = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin.inpedwin')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').slice(0, 30))[0] || null)
  if (!/New input/.test(title || '')) { say('  fileInput: not a new input', title); if (await shown(s, '.floatwin.inpedwin .win-x')) await press(s, '.floatwin.inpedwin .win-x', null, 400); return null }
  const have = await s.page.evaluate(v => [...document.querySelectorAll('#inpEditPerson option')].some(o => o.value === v), personId)
  if (!have) { say('  fileInput: person not offered', personId); await press(s, '#inpEditCancel', null, 400); return false }
  await selectIn(s, '#inpEditPerson', personId); await selectIn(s, '#inpEditType', type)
  const m = await notesMark(s); await press(s, '#inpEditSave', name, 900)
  const n = await notesSince(s, m)
  if (await shown(s, '.floatwin.inpedwin .win-x')) await press(s, '.floatwin.inpedwin .win-x', null, 400)
  return n
}
export const personOptions = s => s.page.evaluate(() => [...document.querySelectorAll('#inpEditPerson option')].map(o => o.value))

/* ---------------------------------------------------------------- the bell */
export const bellSel = s => s.page.evaluate(() => {
  const vis = id => { const b = document.getElementById(id); if (!b) return false; const r = b.getBoundingClientRect(); if (r.width < 1) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === b || b.contains(h)) }
  return vis('sbBell') ? '#sbBell' : vis('notifyBell') ? '#notifyBell' : null
})
export const bellLit = s => s.page.evaluate(() => { const b = ['sbBell', 'notifyBell'].map(i => document.getElementById(i)).find(b => b && b.getBoundingClientRect().width > 0); return b ? b.classList.contains('on') : null })
export const bellOpenNow = s => s.page.evaluate(() => { const l = document.querySelector('[data-testid="bell-list"]'); return !!l && l.getBoundingClientRect().height > 1 && getComputedStyle(l).visibility !== 'hidden' })
export async function bellOpen(s, name = null) {
  if (await bellOpenNow(s)) return true
  const sel = await bellSel(s); if (!sel) { say('  bellOpen: no bell in sight'); return false }
  await press(s, sel, name, 500)
  return bellOpenNow(s)
}
export async function bellClose(s) { if (await bellOpenNow(s)) { await s.page.keyboard.press('Escape'); await sleep(300) } }
/* every drawn line of the list, measured: its words, unread, the number box first (text, PAINTED colour, left, width),
   the bold name's left, the box after the name (text, colour), the age, the line's own top */
export const bellRead = s => s.page.evaluate(() => {
  const L = document.querySelector('[data-testid="bell-list"]'); if (!L || L.getBoundingClientRect().height < 1) return null
  const r1 = v => Math.round(v * 10) / 10
  const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); if (r.width < 1) return null; const cs = getComputedStyle(e); return { t: e.textContent.trim(), color: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor, left: r1(r.left), w: r1(r.width), h: r1(r.height) } }
  const lines = [...L.querySelectorAll('.bl-line')].map(b => {
    const r = b.getBoundingClientRect()
    const col = b.querySelector('.bl-col'), num = col ? col.querySelector('.bl-sqn') : null
    const name = b.querySelector('.bl-name'), after = name ? (name.nextElementSibling && name.nextElementSibling.classList.contains('bl-sqn') ? name.nextElementSibling : null) : null
    const dot = b.querySelector('.bl-dot')
    const words = [...b.querySelectorAll('.bl-name, .bl-day, .bl-what')].map(e => e.textContent.replace(/\s+/g, ' ').trim()).join(' / ')
    return { id: b.dataset.testid, words, unread: b.classList.contains('unread'), top: r1(r.top), bottom: r1(r.bottom), inView: r.top >= L.getBoundingClientRect().top - 1 && r.bottom <= (L.querySelector('.bl-foot')?.getBoundingClientRect().top ?? innerHeight) + 1,
      col: col ? { left: r1(col.getBoundingClientRect().left), w: r1(col.getBoundingClientRect().width) } : null,
      num: box(num), name: name ? { left: r1(name.getBoundingClientRect().left), t: name.textContent.trim() } : null, after: box(after),
      dot: dot ? { bg: getComputedStyle(dot).backgroundColor, w: r1(dot.getBoundingClientRect().width) } : null,
      ago: (b.querySelector('.bl-ago')?.textContent || '').trim() }
  })
  const show = [...L.querySelectorAll('[data-testid="bell-show"] button')].map(b => { const cs = getComputedStyle(b); const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), on: b.getAttribute('aria-pressed') === 'true', color: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor, left: r1(r.left), top: r1(r.top), w: r1(r.width) } })
  const showRow = L.querySelector('[data-testid="bell-show"]')
  const lr = L.getBoundingClientRect()
  return { lines, show, showRow: showRow ? { sw: showRow.scrollWidth, cw: showRow.clientWidth, h: r1(showRow.getBoundingClientRect().height) } : null,
    more: (L.querySelector('[data-testid="bell-more"]')?.textContent || '').trim() || null, markAll: !!L.querySelector('[data-testid="bell-markall"]'),
    empty: !!L.querySelector('[data-testid="bell-empty"]'), list: { left: r1(lr.left), top: r1(lr.top), w: r1(lr.width), h: r1(lr.height), right: r1(lr.right) } }
})
/* the starting colours (the drawing script's, the contract's): what each number must PAINT, as computed rgb */
export const START = { '142': 'rgb(242, 140, 40)', '149': 'rgb(212, 175, 55)', '150': 'rgb(59, 130, 246)' }
export const ACCENT_DOT = 'rgb(59, 198, 232)' // the app's blue (#3BC6E8) — the unread dot, every line
/* a line found by words it holds */
export const lineWith = (b, re) => b && b.lines.find(l => re.test(l.words))
export const linesWith = (b, re) => b ? b.lines.filter(l => re.test(l.words)) : []
/* press one Show button by its number */
export async function showPress(s, num, name = null) {
  const ok = await s.page.evaluate(num => { const b = [...document.querySelectorAll('[data-testid="bell-show"] button')].find(b => b.textContent.trim() === String(num)); if (!b) return false; document.querySelectorAll('[data-a282show]').forEach(e => e.removeAttribute('data-a282show')); b.setAttribute('data-a282show', '1'); return true }, num)
  if (!ok) { say('  showPress: no button', num); return null }
  return press(s, '[data-testid="bell-show"] button[data-a282show="1"]', name, 400)
}
export async function showSet(s, wantOn) { // { '142': true, '149': false … } — each pressed only when it differs
  const b = await bellRead(s); if (!b) return false
  for (const [num, on] of Object.entries(wantOn)) { const btn = b.show.find(x => x.t === num); if (btn && btn.on !== on) await showPress(s, num) }
  return true
}
/* one line pressed, found by its words */
export async function lineTap(s, re, name = null) {
  const id = await s.page.evaluate(src => { const re = new RegExp(src); const l = [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].find(b => re.test(b.textContent)); return l ? l.dataset.testid : null }, re.source)
  if (!id) { say('  lineTap: no line', String(re)); return null }
  await s.page.evaluate(id => document.querySelector(`[data-testid="${id}"]`).scrollIntoView({ block: 'nearest' }), id); await sleep(250)
  return press(s, `[data-testid="${id}"]`, name, 700)
}
export const undoTitle = s => s.page.evaluate(() => { const b = [...document.querySelectorAll('#undoBtn, #sbUndo')].find(b => b.getBoundingClientRect().width > 0); return b ? { title: b.title, disabled: b.disabled } : null })
export const redoTitle = s => s.page.evaluate(() => { const b = [...document.querySelectorAll('#redoBtn, #sbRedo')].find(b => b.getBoundingClientRect().width > 0); return b ? { title: b.title, disabled: b.disabled } : null })
export async function undo(s, name) { return press(s, (await shown(s, '#sbUndo')) ? '#sbUndo' : '#undoBtn', name, 800) }
export async function redo(s, name) { return press(s, (await shown(s, '#sbRedo')) ? '#sbRedo' : '#redoBtn', name, 800) }
/* where the person stands: the page, the squadron picked, the bell's list open or not, a window open, the Users row open */
export const where = s => s.page.evaluate(() => ({
  page: window.CURPAGE ?? null,
  picked: ((document.getElementById('sqnMenuBtn')?.textContent || '').match(/\d+/) || [null])[0],
  bellOpen: (() => { const l = document.querySelector('[data-testid="bell-list"]'); return !!l && l.getBoundingClientRect().height > 1 && getComputedStyle(l).visibility !== 'hidden' })(),
  windows: [...document.querySelectorAll('.floatwin')].filter(w => w.getBoundingClientRect().width > 1).map(w => (w.querySelector('.win-x')?.getAttribute('aria-label') || w.className).slice(0, 60)),
  rowOpen: !!document.querySelector('[data-testid="acc-sq"]'),
  adminPanel: (document.querySelector('#page-admin .adm-cat.on')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) || null,
}))
/* sign in as u, open the bell (pictured right after the press and settled), read it measured, close it */
export async function bellAs(s, u, p, name) {
  await as(s, u, p)
  const lit = await bellLit(s)
  await bellOpen(s, name)
  const b = await bellRead(s)
  if (name) await shot(s, name + '-list', '[data-testid="bell-list"]')
  await bellClose(s)
  return { lit, b }
}
/* the words of a line without its man's name and its age — two lines that "agree letter for letter but for the name" */
export const shape = (l, name) => l ? l.words.replace(new RegExp('^' + name + '\\b'), '<who>').replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ \w+/, '<day>') : null
/* the failed-save band */
export const band = s => s.page.evaluate(() => { const c = [...document.querySelectorAll('[data-testid="save-status"], .savestat, #saveStatus, .save-fail, [role="status"]')].filter(e => e.getBoundingClientRect().width > 1 && /Not saved|Not sent|Retry|keep this page/i.test(e.textContent)); return c.length ? c.map(e => e.textContent.replace(/\s+/g, ' ').trim()).join(' | ') : null })

/* ---------------------------------------------------------------- walker C: the badge and the ☰ menu */
/* the ☰ menu open / closed (Escape closes it, as the drawer's own key handler does) */
export const drawerOpenNow = s => s.page.evaluate(() => !!document.querySelector('#drawer')?.classList.contains('open'))
export async function menuOpen(s, name = null) { if (await drawerOpenNow(s)) return true; if (!(await shown(s, '#burger'))) return false; await press(s, '#burger', name, 500); return drawerOpenNow(s) }
export async function menuClose(s) { if (await drawerOpenNow(s)) { await s.page.keyboard.press('Escape'); await sleep(350) } if (await drawerOpenNow(s)) { const w = await s.page.evaluate(() => innerWidth); if (s.phone) await s.page.touchscreen.tap(w - 6, 300); else await s.page.mouse.click(w - 6, 300); await sleep(350) } }
/* a squadron picked as a person on that size reaches it: the bar's picker where it is drawn, else ☰ → the menu's "149 ▾" → the row */
export async function pickAny(s, num) {
  if (await shown(s, '#sqnMenuBtn')) return pick(s, num)
  if (!(await menuOpen(s))) { say('  pickAny: no ☰'); return false }
  if (!(await shown(s, '#drawerSqnList .sqm-row'))) { if (!(await shown(s, '#drawerSqnBtn'))) { say('  pickAny: no squadron button in the menu'); await menuClose(s); return false } await press(s, '#drawerSqnBtn', null, 400) }
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('#drawerSqnList .sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; document.querySelectorAll('[data-a283cpick]').forEach(e => e.removeAttribute('data-a283cpick')); r.setAttribute('data-a283cpick', '1'); r.scrollIntoView({ block: 'center' }); return true }, num)
  if (!ok) { say('  pickAny: no row', num); await menuClose(s); return false }
  await press(s, '[data-a283cpick="1"]', null, 900)
  await menuClose(s)
  return true
}
/* the squadron in view, read from the bar's mark (both sizes: "149TALON" / "149 ▾") */
export const inView = s => s.page.evaluate(() => { const m = [...document.querySelectorAll('#sqnMenuBtn, .topbar .mark, #drawerSqnBtn')].find(e => e.getBoundingClientRect().width > 1); return m ? ((m.textContent || '').match(/\d+/) || [null])[0] : null })
/* the bar's badge as drawn: words, tag, a button or not, its look, the keys reach it (tabIndex), its title (the hover words) */
export const badgeRead = s => s.page.evaluate(() => {
  const b = [...document.querySelectorAll('#roleBadge')].find(e => e.getBoundingClientRect().width > 1)
  if (!b) return { shown: false }
  const c = getComputedStyle(b), r = b.getBoundingClientRect()
  return { shown: true, words: b.textContent.replace(/\s+/g, ' ').trim(), tag: b.tagName, cls: b.className, tabIndex: b.tabIndex, focusable: b.tagName === 'BUTTON' || b.tabIndex >= 0, cursor: c.cursor, color: c.color, bg: c.backgroundColor, border: c.borderTopColor + ' ' + c.borderTopWidth, title: b.title || null, box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }
})
/* the ☰ menu's Account block, opened then read (left open; the caller closes it) */
export const acctRead = s => s.page.evaluate(() => {
  const a = document.getElementById('drawerAcct'), sw = document.getElementById('drawerRole')
  const vis = e => !!e && e.getBoundingClientRect().width > 1
  const btns = [...document.querySelectorAll('#drawer .drawer-row button')].filter(vis).map(b => b.textContent.trim())
  const nav = [...document.querySelectorAll('#drawerNav a[data-page]')].filter(vis).map(a => a.dataset.page)
  return { line: vis(a) ? a.textContent.replace(/\s+/g, ' ').trim() : null, lineColor: a ? getComputedStyle(a).color : null, nameBold: !!a?.querySelector('b'), switchBtn: vis(sw) ? sw.textContent.trim() : null, buttons: btns, sqnLine: document.getElementById('drawerSqnLine')?.textContent.trim() ?? null, pages: nav }
})
/* the pages the top bar offers (desktop), by their nav links */
export const barPages = s => s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page))
