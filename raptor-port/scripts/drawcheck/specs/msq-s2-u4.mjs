// The drawing check's part list for S2's step U4 (D1494, D1495; U4's brief decision 5): Admin → Users across squadrons
// while a search is typed — a group with no match hides, "Nobody matches." stands alone, the page in its one order —
// measured against the four questions he answered (D3092–D3095), each drawn on the running app by chat 224, desktop and
// phone: docs/mock/2026-11-30-msq-s2-u4-questions/u4-draw.mjs (REPORT.md there: the build of claude/msq-s2-users-685735
// at 68c6fa7a6, bundle index-CuHhWgci.js, worlds staged by presses — world.json, wait.json, arch.json). Those drawings hid
// parts of the old page (display:none) and cloned the page's own "Nobody matches." where the page-level line stands, so
// the U4 build should draw exactly them; the drawing's teal outline is an outline (never measured) and its "New" tag sits
// inside the cloned line (so that line's words are not compared as text — the tag's, not the design's).
// Decision 5's earlier drawings (s2-06, s2-07, s2-10, j6-*) have no replayable script any more (their world,
// n176's r6-users-state.json, and the 4700 build they were drawn on are gone; the page there was a built mock-up, way A):
// they are checked by eye, side by side (the host's report), not here.
// The states here also carry D3094's "as today" picture (q3-today-*-b-personnel): with no search typed, a tick that
// empties People keeps People's lines and its in-list "Nobody matches." — he ruled that case stays as drawn there.
//
// Record the drawings (from raptor-port/; the drawing's build and worlds as REPORT.md says; its pictures to a scratch
// folder — P_OUT — never the approved folder; DRAWCHECK_ORIGIN the address u4-lib.mjs opens, served from the build by the
// recorder, so no server is started):
//   P_OUT=<scratch> DRAWCHECK_SPEC=scripts/drawcheck/specs/msq-s2-u4.mjs DRAWCHECK_DIST=<68c6fa7a6's dist> \
//     DRAWCHECK_ORIGIN=http://localhost:4746 DRAWCHECK_APPROVED=docs/mock/2026-11-30-msq-s2-u4-questions \
//     DRAWCHECK_DRAWN_ON='claude/msq-s2-users-685735 at 68c6fa7a6' \
//     node --import ./scripts/drawcheck/record.mjs docs/mock/2026-11-30-msq-s2-u4-questions/u4-draw.mjs d   (then … p)
//   (u4-draw.mjs reads its worlds from raptor-port/.tmp/u4-draw/{world,wait,arch}.json — copied from the drawing's own run.
//   Q4's pictures hold the Add form's "Post in" date, today's: they were recorded with a second preload, `--import
//   <file>` after record.mjs, adding DAY30 below to every new context (desktop's on 1 Dec 26 with Playwright's fixed clock
//   at 30 Nov 26 11:30, which WebKit's phone run would not take). Q1–Q3 on the real clock; all 18 replays identical.)
// Check a build:  node scripts/drawcheck/check.mjs scripts/drawcheck/specs/msq-s2-u4.mjs --dist dist --out <folder>
//
// THE BUILD'S WORLDS: made on the build under check by the same presses u4-world.mjs and u4-stage.mjs make (copied below,
// selectors unchanged), once per build (kept in .tmp/drawcheck-u4/, named by the build's bundle), then laid into each
// state's fresh page as the drawing's newContext({ storageState }) laid them. The two requests are pressed with the clock
// at 30 Nov 26 11:25 (Singapore), the minute the drawing's were made, so "30/11 11:25" reads the same.
import { fileURLToPath } from 'node:url'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium, LAUNCH, serveDist } from '../lib.mjs'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const CACHE = join(ROOT, '.tmp/drawcheck-u4')
const sleep = ms => new Promise(r => setTimeout(r, ms))
const PASS = { ad: 'a', us: 'us', ad2: 'a2', ad9: 'a9', us9: 'us9', mako: 'x' }
const PID = { ad: 'stiff', us: 'bane', ad2: 'prowler', ad9: 'kes9', us9: 'osp9' }
const QUIET = '*{scroll-behavior:auto !important}'

// ---------------------------------------------------------------- u4-lib.mjs's presses (copied, the page for its `w`)
const loc = (w, t) => (typeof t === 'string' ? w.page.locator(t).filter({ visible: true }).first() : t)
async function tap(w, t, ms = 500) { const l = loc(w, t); await l.scrollIntoViewIfNeeded().catch(() => {}); if (w.phone) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 }); await sleep(ms) }
async function signIn(w, u, origin) {
  const p = w.page
  if (!(await p.locator('#luser:visible').count())) await p.goto(origin + '/')
  await p.waitForSelector('#luser', { timeout: 20000 })
  await p.fill('#luser', u); await p.fill('#lpass', PASS[u] ?? 'x')
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day, #page-viewsched, #page-admin', { state: 'attached', timeout: 30000 }).catch(() => {})
  await sleep(1200)
  await p.addStyleTag({ content: QUIET }).catch(() => {})
  w.user = u
}
async function signOut(w) {
  const p = w.page
  if (w.phone && !(await p.locator('#drawerLogout:visible').count()) && await p.locator('#burger:visible').count()) { await p.locator('#burger').tap(); await sleep(600) }
  const b = p.locator('#logout:visible, #drawerLogout:visible').first()
  if (await b.count()) { if (w.phone) await b.tap(); else await b.click() }
  else { const r = p.getByRole('button', { name: /sign out|log ?out/i }).filter({ visible: true }).first(); if (w.phone) await r.tap(); else await r.click() }
  await p.waitForSelector('#luser:visible', { timeout: 20000 }); await sleep(800)
  w.user = null
}
async function openBurger(w) { if (w.phone && !(await w.page.locator('#drawerNav:visible').count())) await tap(w, '#burger', 700) }
async function closeBurger(w) { for (let i = 0; i < 3 && w.phone && await w.page.locator('#drawerNav:visible').count(); i++) { await w.page.touchscreen.tap(395, 700); await sleep(600) } }
async function go(w, name) {
  if (w.phone) { await openBurger(w); await tap(w, `#drawerNav a[data-page="${name}"]`, 1200) }
  else await tap(w, `#topnav a[data-page="${name}"]`, 1200)
  await w.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => {})
}
async function adminCat(w, label) {
  if (await w.page.evaluate(() => window.CURPAGE ?? null) !== 'admin') await go(w, 'admin')
  if (await w.page.locator('.adm-back:visible').count()) await tap(w, '.adm-back', 600)
  await tap(w, w.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + label) }).first(), 900)
}
const users = w => adminCat(w, 'Users')
async function pick(w, num) {
  const p = w.page
  if (await p.locator('#sqnMenuBtn:visible').count()) await tap(w, '#sqnMenuBtn', 500)
  else { await openBurger(w); if (await p.locator('#drawerSqnBtn:visible').count() && !(await p.locator('#drawerSqnList:visible').count())) await tap(w, '#drawerSqnBtn', 500) }
  const row = p.locator('.sqm-row').filter({ visible: true }).filter({ has: p.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  if (!(await row.count())) throw new Error('no squadron row for ' + num + ' in the pick')
  await tap(w, row, 1300)
  await closeBurger(w)
}
const rowSel = pid => `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`
const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
const peopleNow = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => ({ pid: r.dataset.person, name: (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() })))

// ---------------------------------------------------------------- the worlds (u4-world.mjs, u4-stage.mjs — the same presses)
async function setLines(w, pid, want) {
  await tap(w, rowSel(pid), 700)
  for (const [num, v] of Object.entries(want)) {
    const b = w.page.locator(lineBtn(num, v)).first()
    if (!(await b.count())) throw new Error(`world: no ${v} line of ${num} on ${pid}'s opened row`)
    if ((await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 300)
  }
  await tap(w, '#accEdSave', 1000)
}
async function baseWorld(w, origin) {
  const p = w.page
  await signIn(w, 'ad', origin)
  await adminCat(w, 'Squadrons')
  await tap(w, '#sqNew', 600)
  await p.fill('#sqNewNum', '150')
  await p.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await p.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await tap(w, '#sqNewSave', 1200)
  await pick(w, 150); await users(w)
  await tap(w, '#accAddOpen', 700)
  await p.fill('#accAddCs', 'Mako'); await p.fill('#accAddIni', 'MK')
  const sv = await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await p.selectOption('#accAddSeat', sv); await p.selectOption('#accAddCat', 'B')
  await p.fill('#accAddName', 'mako'); await sleep(300)
  await p.selectOption('#accAddRole', { label: 'Admin' })
  await tap(w, '#accAdd', 1200)
  if ((await peopleNow(w)).some(r => r.pid === PID.ad9)) await setLines(w, PID.ad9, { 150: 'none' })
  await pick(w, 142); await users(w)
  await setLines(w, PID.ad2, { 149: 'plan', 150: 'view' })
  await setLines(w, PID.us, { 149: 'view', 150: 'view' })
  await signOut(w)
}
async function request(w, origin, mail, pass, sqn, cs, ini, seat) {
  const p = w.page
  await p.goto(origin + '/'); await p.waitForSelector('#luser')
  await p.fill('#luser', mail); await p.fill('#lpass', pass); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#accForm', { timeout: 15000 })
  await p.selectOption('#accSqn', { label: sqn })
  await p.fill('#accCs', cs); await p.fill('#accIni', ini); await p.selectOption('#accSeat', { label: seat }); await sleep(200)
  const cats = await p.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(v => v)); if (cats.length) await p.selectOption('#accCat', cats[0])
  await p.click('#accSend'); await sleep(900)
  await p.click('#accOut'); await p.waitForSelector('#luser', { timeout: 15000 }); await sleep(400)
}
async function archMerlin(w, origin) {
  // (he lands on 149, his home; the drawing's build offered him a pick with 149 in it, this one may draw no pick at all
  // for him — then he is already there)
  await signIn(w, 'ad9', origin)
  const bar = await w.page.evaluate(() => document.querySelector('.topbar .mark, .drawer-sqn .mark')?.textContent?.trim() ?? '')
  if (!/149/.test(bar)) await pick(w, 149)
  await users(w)
  const pid = (await peopleNow(w)).find(r => r.name === 'Merlin')?.pid
  if (!pid) throw new Error('world: no Merlin on 149\'s People')
  await tap(w, rowSel(pid), 700)
  await tap(w, '#accEdArchive', 900)
  if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
  await signOut(w)
}
const bundleOf = dist => (readdirSync(join(dist, 'assets')).find(f => /^index-.*\.js$/.test(f)) || 'unknown').replace(/\.js$/, '')
const made = {}
async function worldState(name, origin, dist) {
  const file = join(CACHE, `${bundleOf(dist)}-${name}.json`)
  if (made[name]) return made[name]
  if (existsSync(file)) return (made[name] = JSON.parse(readFileSync(file, 'utf8')))
  mkdirSync(CACHE, { recursive: true })
  const br = await chromium.launch(LAUNCH)
  try {
    const mk = async (state, fn) => {
      const ctx = await br.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1, storageState: state })
      await serveDist(ctx, origin, dist)
      const page = await ctx.newPage()
      page.on('dialog', d => (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}))
      // the minute the drawing's requests were made (REPORT.md's facts: "30/11 11:25"), and its archive's day ("Archived
      // 30 Nov 26 by Kestrel" on Merlin's row)
      if (name === 'wait' || name === 'arch') await page.clock.setFixedTime(new Date('2026-11-30T11:25:00+08:00'))
      await page.goto(origin + '/'); await page.waitForSelector('#luser', { timeout: 20000 })
      const w = { page, phone: false, user: null }
      await fn(w)
      const s = await ctx.storageState(); await ctx.close(); return s
    }
    const base = made.world || (existsSync(join(CACHE, `${bundleOf(dist)}-world.json`)) ? JSON.parse(readFileSync(join(CACHE, `${bundleOf(dist)}-world.json`), 'utf8')) : await mk(undefined, w => baseWorld(w, origin)))
    made.world = base; writeFileSync(join(CACHE, `${bundleOf(dist)}-world.json`), JSON.stringify(base))
    // (a moment apart, Nova first, as the drawing's: one fixed minute for both made their order a tie)
    if (name === 'wait') made.wait = await mk(base, async w => {
      await request(w, origin, 'nova@mail', 'n1', '149', 'Nova', 'NV', 'Pilot')
      await w.page.clock.setFixedTime(new Date('2026-11-30T11:25:30+08:00'))
      await request(w, origin, 'blaze@mail', 'b1', '149', 'Blaze', 'BZ', 'WSO')
    })
    if (name === 'arch') made.arch = await mk(base, w => archMerlin(w, origin))
    writeFileSync(file, JSON.stringify(made[name]))
    return made[name]
  } finally { await br.close() }
}

// ---------------------------------------------------------------- reaching a drawing's screen (u4-draw.mjs's steps)
const DIST = resolve(process.argv.includes('--dist') ? process.argv[process.argv.indexOf('--dist') + 1] : 'dist')
async function setVal(page, sel, v) {
  const ok = await page.evaluate(([sel, v]) => {
    const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1) || document.querySelector(sel)
    if (!e) return false
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  }, [sel, v])
  if (!ok) throw new Error('no ' + sel)
  await sleep(600)
}
// the drawing's "neutral" press: a heading of the page tapped before each picture (none on a page that shows none)
async function neutral(w) {
  const h = w.page.locator('#admUsers h4.adm-sub').filter({ visible: true }).first()
  if (!(await h.count())) return
  if (w.phone) await h.tap(); else await h.click()
  await sleep(300)
}
// the drawing's frame: the top row scrolled to 14px under the app's top bar. U6 — D2652 way A (S2's step U6, Pass C1 —
// its brief's decision 6 a): on a phone the top row is no box of its own (`display: contents`) and its box reads 0 —
// its top is its first child's, the search row's
async function frame(w) {
  await w.page.evaluate(() => {
    const t = document.querySelector('#accTop')
    const top = (getComputedStyle(t).display === 'contents' ? t.firstElementChild : t).getBoundingClientRect().top
    let bar = 0
    for (const x of [innerWidth / 2, 20]) {
      let e = document.elementFromPoint(x, 2)
      while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { bar = Math.max(bar, e.getBoundingClientRect().bottom); break } e = e.parentElement }
    }
    window.scrollBy(0, top - (bar + 14))
  })
  await sleep(400)
}
/* each state: a fresh page, the world laid in, Kestrel (149's admin) signed in, Admin → Users of 149, then its own steps */
// The Add form's "Post in" box starts on today: the Q4 drawings were drawn on 30 Nov 26 about 11:30 (REPORT.md), so the Q4
// states — drawing replay and build alike — read the page's own new Date() as that minute. Only a no-argument new Date()
// is moved (Date.now stays the real clock): Playwright's fixed clock, and a shifted Date.now, both stalled WebKit's taps at
// the phone's size (the burger never counted as visible), and the shifted Date hid one of Q1's two requests on the phone.
const DAY30 = `(() => { const D = Date, off = ${Date.parse('2026-11-30T11:30:00+08:00')} - D.now()
  class S extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off) } }
  globalThis.Date = S })()`
// (exported, with `who` and `atTop`, for the side-by-side pictures of decision 5's earlier drawings, which have no record)
export function reachWith(worldName, steps, { day30 = false, who = 'ad9', atTop = false } = {}) {
  return async (page, { origin, phone }) => {
    const st = await worldState(worldName, origin, DIST)
    if (day30) await page.addInitScript(DAY30)
    const items = st.origins.find(o => o.origin === origin)?.localStorage
    if (!items) return `the ${worldName} world was made for another address`
    page.on('dialog', d => (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}))
    // laid in before the app's first script, once a page (as newContext({ storageState }) does): laid in after a first
    // load and reloaded, the app's own leaving wrote its seed back over some of it (Merlin came back unarchived, 1 Dec 26)
    await page.addInitScript(items => {
      if (sessionStorage.getItem('drawcheck-world')) return
      localStorage.clear(); for (const { name, value } of items) localStorage.setItem(name, value)
      sessionStorage.setItem('drawcheck-world', '1')
    }, items)
    await page.goto(origin + '/'); await page.waitForSelector('#luser', { timeout: 20000 })
    const w = { page, phone, user: null }
    await signIn(w, who, origin); await users(w)
    const bar = await page.evaluate(() => document.querySelector('.topbar .mark, .drawer-sqn .mark')?.textContent?.trim() ?? null)
    if (who === 'ad9' && !phone && !/149/.test(bar || '')) return `Kestrel did not land on 149 (the bar reads ${bar})`
    await page.evaluate(() => document.activeElement?.blur?.())
    const why = await steps(w)
    if (why) return why
    await neutral(w)
    if (atTop) { await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300) } else await frame(w)
  }
}
const find = s => async w => { await setVal(w.page, '#accFind', s) }
const addOpen = s => async w => {
  await tap(w, '#accAddOpen', 700); await setVal(w.page, '#accAddCs', 'Viper'); await setVal(w.page, '#accFind', s)
  if ((await w.page.inputValue('#accAddCs')) !== 'Viper') return 'the Add form did not keep "Viper" through the search'
}
const tick = (on, off) => async w => {
  await tap(w, '#accFilter', 500)
  if (off) await tap(w, `[data-ftick="${off}"]`, 400)
  await tap(w, `[data-ftick="${on}"]`, 500); await tap(w, '#accFilter', 400); await neutral(w)
}

// ---------------------------------------------------------------- the parts
const P = (name, label, draw, build, check, more = {}) => ({ name, label, draw, build, check, ...more })
const LOOK = ['fill', 'edge', 'corners']
const WORDS = ['colour', 'letters']
const G = '#admUsers [data-testid="acc-groups"]', F = '#admUsers [data-testid="acc-folds"]'
const top = [
  // the whole section's height: a part shown that the drawing hid (or the other way) changes it, though no part names it
  P('section', 'the Users section, top to bottom', '#admUsers', '#admUsers', ['height']),
  P('top-row', 'the top row', '#accTop', '#accTop', ['place', 'size']),
  P('search', 'the search box', '#accTop .od-find', '#accTop .od-find', ['place', 'size', ...LOOK], { rel: 'top-row' }),
  P('search-words', 'what is typed in the search', '#accFind', '#accFind', ['text'], { rel: 'top-row' }),
  P('filter', 'the Filter button', '#accFilter', '#accFilter', ['place', 'size', ...LOOK, 'text', 'colour'], { rel: 'top-row' }),
]
const addBtn = [P('add-btn', 'the "+ Add a person" button', '#accAddOpen', '#accAddOpen', ['place', 'size', ...LOOK, 'text'], { rel: 'top-row' })]
const addForm = [
  P('add-form', 'the Add a person form', '#accAddBlock', '#accAddBlock', ['place', 'size'], { rel: 'top-row' }),
  P('add-callsign', "the form's callsign, as typed", '#accAddCs', '#accAddCs', ['place', 'size', 'text'], { rel: 'add-form' }),
  P('add-rule', "the form's own rule under it", '#accAddBlock + hr.adm-sep', '#accAddBlock + hr.adm-sep', ['place', 'size', 'edge'], { rel: 'add-form' }),
]
const waiting = [
  P('wait-head', '"Waiting for access"', '#admUsers > h4.adm-sub', '#accWaitHead', ['place', 'size', 'text', ...WORDS], { rel: 'top-row' }),
  P('wait-list', 'the requests waiting', '#admWaiting', '#admWaiting', ['place', 'size'], { rel: 'wait-head' }),
  P('req-1', 'the first request (nova@mail)', '#admWaiting .acc-row', '#admWaiting .acc-row', ['place', 'size', 'text'], { rel: 'wait-list' }),
  P('req-2', 'the second request (blaze@mail)', { sel: '#admWaiting .acc-row', nth: 1 }, { sel: '#admWaiting .acc-row', nth: 1 }, ['place', 'size', 'text'], { rel: 'wait-list' }),
  P('rule-a', 'the rule under Waiting', '#admWaiting + hr.adm-sep', '#admWaiting + hr.adm-sep', ['place', 'size', 'edge'], { rel: 'wait-list' }),
]
// the page-level line: in the drawing the page's own in-list line cloned (data-u4-drawn) with its "New" tag inside, so
// its words are judged by where they start, its letters and colour — never as text (the tag's words would count)
const nobody = rel => [P('nobody', 'the page\'s own "Nobody matches."', '[data-u4-drawn]', '#admUsers > #accNoMatch', ['place', 'size', 'words-x', ...WORDS], { rel })]
const people = [
  P('people-head', '"People · n"', '#admUsers .od-head h4.adm-sub', '#admUsers .od-head h4.adm-sub', ['place', 'size', 'text', ...WORDS], { rel: 'top-row' }),
  P('cols', "People's column heads", `${G} .od-cols`, `${G} .od-cols`, ['place', 'size', 'text'], { rel: 'people-head' }),
]
const showing = [P('showing', 'the "Showing n of m · Clear" line', '#accShowing', '#accShowing', ['place', 'size', 'text'], { rel: 'people-head' })]
const osprey = [P('osprey-row', "Osprey's row on People", `${G} .acc-row[data-person="osp9"]`, `${G} .acc-row[data-person="osp9"]`, ['place', 'size', 'text', 'fill'], { rel: 'cols' })]
const listNobody = [P('list-nobody', 'People\'s own "Nobody matches." under its column heads', `${G} #accNoMatch`, `${G} #accNoMatch`, ['place', 'size', 'text', 'words-x', ...WORDS], { rel: 'cols' })]
const noWait = [
  P('no-wait', '"Nobody is waiting for access."', '#admNoWaiting', '#admNoWaiting', ['place', 'size', 'text', ...WORDS], { rel: 'top-row' }),
  P('rule-a', 'the rule under Waiting', '#admNoWaiting + hr.adm-sep', '#admNoWaiting + hr.adm-sep', ['place', 'size', 'edge'], { rel: 'no-wait' }),
]
const arch = [
  P('arch-fold', 'the "▾ Archived · 1" fold', '#accArchToggle', '#accArchToggle', ['place', 'size', ...LOOK, 'text'], { rel: 'top-row' }),
  P('arch-row', "Merlin's archived row", '#accArchList .acc-row[data-person]', '#accArchList .acc-row[data-person]', ['place', 'size', 'text'], { rel: 'arch-fold' }),
]
// the rule above the folds (rule B): measured from the fold under it — the drawings q3-rec-* hid every rule of the page.
// Named only where the build draws one (`ruleB`): a part neither side draws reads as a difference to this check, so where
// both lack it (q3-rec-*-a: only the top row above the fold) its absence is held by the section's height and the fold's place
const folds = (n, rows, ruleB = true) => [
  ...(ruleB ? [P('rule-b', 'the rule above the squadron folds', `#admUsers > hr.adm-sep:has(+ [data-testid="acc-folds"])`, `#admUsers > hr.adm-sep:has(+ [data-testid="acc-folds"])`, ['place', 'size', 'edge'], { rel: 'fold-1' })] : []),
  P('fold-1', 'the first squadron fold\'s heading', `${F} [data-fold]`, `${F} [data-fold]`, ['place', 'size', ...LOOK, 'text'], { rel: 'top-row' }),
  ...(rows ? [P('fold-1-row', "the first squadron fold's first row", `${F} .acc-row[data-person]`, `${F} .acc-row[data-person]`, ['place', 'size', 'text'], { rel: 'fold-1' })] : []),
  ...(n > 1 ? [P('fold-2', 'the second squadron fold\'s heading', { sel: `${F} [data-fold]`, nth: 1 }, { sel: `${F} [data-fold]`, nth: 1 }, ['place', 'size', 'text'], { rel: 'fold-1' })] : []),
]

/* U6 — D2652 way A (S2's step U6, Pass C1 — its brief's decision 6 a, §5 Pass C1; Pass 0's report §1 item 6): on a
   phone the top row is no box of its own (`display: contents`, so the search and the row of jumps can stick down the
   whole page) and holds the row of jumps under the search — his D2652 N13 f, g, the approved j6-p-149 — which these
   drawings, older than the jumps, do not. So, on the phone only: the top row is measured by its children's outer edge
   (lib.mjs `box: 'children'`), its place and width compared — its height gains the jumps' row and its 8 (28 + 8; U6's own
   drawing check measures that row against its drawings); every part measured from the top row that stands below it, and
   "+ Add a person" (its last part), measured from its foot (compare.mjs `relFoot`) — the gaps these drawings hold, D3006's
   18 among them — while the search and Filter keep the row's top. (U5's spec carries the same.) */
const IN_ROW = new Set(['search', 'search-words', 'filter'])
const phoneTop = parts => parts.map(p => (p.name === 'top-row' ? { ...p, build: { sel: '#accTop', box: 'children' }, check: ['place', 'width'] }
  : p.rel === 'top-row' && !IN_ROW.has(p.name) ? { ...p, relFoot: true } : p))
const SHOT = 'docs/mock/2026-11-30-msq-s2-u4-questions/u4-draw.mjs'
const both = (id, title, shot, reach, parts) => ['d', 'p'].map(d => ({
  id: `${id}-${d}`, title: `${title}, ${d === 'd' ? 'desktop' : 'iPhone (WebKit)'}`,
  ...(d === 'p' ? { phone: true, engine: 'webkit' } : {}),
  drawing: { script: SHOT, shot: shot.replace('{d}', d) }, reach, parts: d === 'p' ? phoneTop(parts) : parts,
}))

export default {
  name: "S2 U4 — Admin → Users while a search is typed (his D3092–D3095)",
  slug: 'msq-s2-u4',
  origin: 'http://localhost:4311',
  records: fileURLToPath(new URL('../../../docs/mock/2026-11-30-msq-s2-u4-questions/drawcheck/', import.meta.url)),
  states: [
    // Q1 (D3092): Waiting never filtered — two requests whole, its rule, then "Nobody matches." alone
    ...both('q1-nobody', 'Q1: "Viper" matches nobody, two requests waiting', 'q1-rec-{d}-nobody', reachWith('wait', find('Viper')),
      [...top, ...addBtn, ...waiting, ...nobody('rule-a')]),
    ...both('q1-osprey', 'Q1: "Osprey" matches one 149 man, two requests waiting', 'q1-rec-{d}-osprey', reachWith('wait', find('Osprey')),
      [...top, ...addBtn, ...waiting, ...people, ...osprey]),
    // Q2 (D3093): the Archived fold only when an archived man matches, open on him
    ...both('q2-osprey', 'Q2: "Osprey", Merlin archived', 'q2-recA-{d}-osprey', reachWith('arch', find('Osprey')),
      [...top, ...addBtn, ...people, ...osprey]),
    ...both('q2-merlin', 'Q2: "Merlin" (archived) matches', 'q2-recA-{d}-merlin', reachWith('arch', find('Merlin')),
      [...top, ...addBtn, ...arch]),
    ...both('q2-nobody', 'Q2: "Viper" matches nobody, Merlin archived', 'q2-recA-{d}-nobody', reachWith('arch', find('Viper')),
      [...top, ...addBtn, ...nobody('top-row')]),
    // Q3 (D3094): a tick on and a search that leaves People empty — People's lines go; "Filter · 1" stays lit
    ...both('q3-tick', 'Q3: Filter "Pilots" ticked, "Ranger" typed', 'q3-rec-{d}-a',
      reachWith('world', async w => { await tick('seat:Pilots')(w); await setVal(w.page, '#accFind', 'Ranger') }),
      [...top, ...addBtn, ...folds(1, true, false)]),
    // …and with no search typed, a tick that empties People keeps its lines, as today (D3094; drawn as today)
    ...both('q3-keep', 'Q3: Filter "Personnel" ticked, no search, 142 opened by his tap', 'q3-today-{d}-b-personnel',
      reachWith('world', async w => {
        await tick('seat:Personnel')(w)
        const u = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*142\b/.test(b.textContent.trim()))?.dataset.fold)
        if (!u) return 'no fold for 142 on 149\'s page'
        await tap(w, `#page-admin [data-fold="${u}"]`, 700)
      }),
      [...top, ...addBtn, ...noWait, ...people, ...showing, ...listNobody, ...folds(2, true)]),
    // Q4 (D3095): the open Add form kept as typed; the page under it hides its empty groups
    ...both('q4-nobody', 'Q4: Add a person open ("Viper" typed in it), "Viper" searched', 'q4-rec-{d}-nobody', reachWith('world', addOpen('Viper'), { day30: true }),
      [...top, ...addForm, ...nobody('add-rule')]),
    ...both('q4-osprey', 'Q4: Add a person open ("Viper" typed in it), "Osprey" searched', 'q4-rec-{d}-osprey', reachWith('world', addOpen('Osprey'), { day30: true }),
      [...top, ...addForm, ...people, ...osprey]),
  ],
  // nothing kept yet: every difference goes to him first (D1426)
  accepted: [
    /* his D3004 and D3006 (1 Dec 26, U4's Q1 and chat 227's question A): the page's own "Nobody matches." under the top row
       takes the gap "Waiting for access" has (18 from the top row's foot, postout.css) — 6px lower than q2-recA draws it,
       22px to its words on a desktop as s2-07, about 23 on a phone (not s2-07's 29, drawn with the unbuilt jumps row) */
    { state: 'q2-nobody-d', part: 'nobody', check: 'place', build: 54, why: 'D3004 - the gap "Waiting for access" has, as s2-07 on a desktop' },
    { state: 'q2-nobody-d', part: 'section', check: 'height', build: 70.5, why: 'D3004 - the section 6px taller with "Nobody matches." 6px lower' },
    { state: 'q2-nobody-p', part: 'nobody', check: 'place', build: 98, why: 'D3006 - on a phone the gap "Waiting for access" has, not s2-07\'s 29' },
    { state: 'q2-nobody-p', part: 'section', check: 'height', build: 114.5, why: 'D3006 - the section 6px taller with "Nobody matches." 6px lower' },
  ],
}
