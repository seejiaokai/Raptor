// The drawing check's part list for S2's step U5 (D1494, D1495; U5's brief C6 and decision 9): Admin → Users with
// Outgoing, Incoming and "From other squadrons" (its "View only" fold), measured against the drawings of his answers —
// q57-rec1 (D3081 one place, D3083 by date), q59-rec and q59-rec2 (D3084), q60-rec1 (D3085), q61-rec1 (D3086) — each
// drawn on the running app by chat 230, desktop (Chromium 1536 × 864 at 1.25) and phone (WebKit 402 × 874 at 3):
// docs/mock/2026-12-01-msq-s2-u5-questions/u5-draw-d3081.mjs (57, 60, 61) and u5-draw.mjs (59), REPORT.md there. Their
// build: chat 230's raptor-port/dist, bundle index-yuCbIPaE.js, served at http://localhost:4746; their worlds staged by
// presses (u5-world.mjs, u5-stage.mjs → world, base2, out3, out2). The drawings cloned the app's own rows and drew only
// the group heading block by hand (REPORT §"The one drawing"); the kit's teal ring is an outline, never measured.
// Not checked here (by eye, the host's report): s2-23's groups, s2-08/09/13/14/37/06/34, j6-* (no replayable script),
// and q56t-rec-* (C5: the Transfer step's).
// Set aside by his rulings, so not parts here: q59-rec2's People list (drawn before D3081, the tagged men still in it);
// s2-23's People list (D3081).
//
// Record the drawings (from raptor-port/; the drawing's build and worlds copied to a scratch folder, the kit copied with
// them so its .tmp/u5-draw holds the drawing's own worlds; its pictures to P_OUT, never the approved folder):
//   P_OUT=<scratch> DRAWCHECK_SPEC=scripts/drawcheck/specs/msq-s2-u5.mjs DRAWCHECK_DIST=<index-yuCbIPaE's dist> \
//     DRAWCHECK_ORIGIN=http://localhost:4746 DRAWCHECK_APPROVED=docs/mock/2026-12-01-msq-s2-u5-questions \
//     DRAWCHECK_DRAWN_ON="chat 230's build, bundle index-yuCbIPaE.js (claude/msq-s2-..., 1 Dec 26 14:25)" \
//     node --import ./scripts/drawcheck/record.mjs <kit copy>/docs/mock/2026-12-01-msq-s2-u5-questions/u5-draw-d3081.mjs d,p
//   (then … u5-draw.mjs d,p q59)
// Check a build:  node scripts/drawcheck/check.mjs scripts/drawcheck/specs/msq-s2-u5.mjs --dist <dist> --out <folder>
//
// THE BUILD'S WORLDS: made on the build under check by the same presses u5-world.mjs and u5-stage.mjs make (copied below,
// selectors unchanged), once per build (kept in .tmp/drawcheck-u5/, named by the build's bundle), then laid into each
// state's fresh page as the drawing's newContext({ storageState }) laid them. The postings are pressed on today's cell of
// the Leave War, as the stage did; their dates (4, 11, 18 Jan 27; Heron's post-in 14 Dec 26) are the drawing's.
import { fileURLToPath } from 'node:url'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium, LAUNCH, serveDist } from '../lib.mjs'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const CACHE = join(ROOT, '.tmp/drawcheck-u5')
const sleep = ms => new Promise(r => setTimeout(r, ms))
const PASS = { ad: 'a', us: 'us', ad2: 'a2', ad9: 'a9', us9: 'us9', mako: 'x' }
const PID = { ad: 'stiff', us: 'bane', ad2: 'prowler', ad9: 'kes9', us9: 'osp9' }
const QUIET = '*{scroll-behavior:auto !important}'

// ---------------------------------------------------------------- u5-lib.mjs's presses (copied, the page for its `w`)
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
const rowSel = (pid, where = 'people') => where === 'people' ? `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`
  : `#page-admin [data-testid="acc-folds"] [data-unit="${where}"] .acc-row[data-person="${pid}"] .acc-tap`
const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
const foldSel = unit => `#page-admin [data-fold="${unit}"]`
const foldUnit = (w, num) => w.page.evaluate(num => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim())); return b ? b.dataset.fold : null }, String(num))
const pidByName = (w, cs) => w.page.evaluate(cs => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)?.dataset.person ?? null, cs)

// ---------------------------------------------------------------- the worlds (u5-world.mjs, u5-stage.mjs — the same presses)
// (his row wherever the page stands him: on the drawing's build Kestrel stood on 150's People as a Plan holder; on a
// build with U5's R3 a Plan holder of another squadron stands in "From other squadrons" — the same press on his row)
const anyRow = pid => `#page-admin .acc-row[data-person="${pid}"] .acc-tap`
async function setLines(w, pid, want) {
  await tap(w, anyRow(pid), 700)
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
  if (!(await p.locator(anyRow(PID.ad9)).filter({ visible: true }).count())) throw new Error('world: Kestrel is not on 150\'s page to end his Plan of 150')
  await setLines(w, PID.ad9, { 150: 'none' })
  await pick(w, 142); await users(w)
  await setLines(w, PID.ad2, { 149: 'plan', 150: 'view' })
  await setLines(w, PID.us, { 149: 'view', 150: 'view' })
  await signOut(w)
}
// u5-stage.mjs's base2: Kestrel gives Mako View of 149 (150's fold → Mako → View → Save)
async function makoView(w) {
  await users(w)
  const u = await foldUnit(w, 150); if (!u) throw new Error('world: no fold for 150 on 149\'s page')
  await tap(w, foldSel(u), 700)
  await tap(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row .acc-tap`, 700)
  await tap(w, lineBtn(149, 'view'), 400)
  await tap(w, '#accEdSave', 1000)
}
const TT = id => `[data-testid="${id}"]`
const vis = (w, s) => w.page.locator(s).filter({ visible: true })
const today = () => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` }
async function pickDate(w, boxSel, iso) {
  await tap(w, boxSel, 600)
  for (let i = 0; i < 4; i++) {
    const d = vis(w, `.dcal-card [data-iso="${iso}"]`)
    if (await d.count()) { await tap(w, d.first(), 600); return true }
    const nx = vis(w, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!(await nx.count())) break
    await tap(w, nx.first(), 400)
  }
  throw new Error('world: no day ' + iso + ' on the calendar')
}
// the Leave War's posting sheet: his cell today → more actions → Post out → the outcome chip → the date → Post out
async function postOut(w, cs, outcome, iso) {
  const P = w.page
  await go(w, 'leavewar'); await sleep(1500)
  if (await vis(w, TT('lw-tab-grid')).count()) await tap(w, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) throw new Error('world: no person ' + cs + ' on the Leave War')
  const cell = TT(`cell-${pid}-${today()}`)
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) await tap(w, TT('month-DEC'), 1200)
  if (!(await vis(w, cell).count())) throw new Error('world: no cell for ' + cs + ' today')
  await tap(w, cell, 800)
  await tap(w, TT('bid-more'), 500)
  await tap(w, TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) {
    const chip = vis(w, TT('po-' + o)).first()
    if (!(await chip.count())) continue
    const on = (await chip.getAttribute('aria-pressed')) === 'true'
    if (on !== (o === outcome)) await tap(w, chip, 400)
  }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(w, TT('po-date'), iso)
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d1 !== iso) throw new Error(`world: ${cs}'s posting date reads ${d1}, not ${iso}`)
  await tap(w, TT('po-confirm'), 900)
  if (outcome === 'delete' && await vis(w, TT('po-delete-go')).count()) await tap(w, TT('po-delete-go'), 1200)
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
}
// Heron archived by his row's Archive, restored from "▸ Archived" with a post-in date picked on its calendar
async function archiveRestore(w, cs, iso) {
  await users(w)
  const pid = await pidByName(w, cs)
  if (!pid) throw new Error('world: no ' + cs + ' on 149\'s page')
  await tap(w, `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await tap(w, '#accEdArchive', 900)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  await sleep(2500)
  if ((await w.page.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
  await tap(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await pickDate(w, '#accArPostIn', iso)
  await tap(w, '#accArRestore', 1200)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
}
const STAGES = {
  base2: ['world', w => makoView(w)],
  out3: ['base2', async w => {
    await postOut(w, 'Raven', 'overseas', '2027-01-04')
    await postOut(w, 'Shrike', 'sans', '2027-01-11')
    await postOut(w, 'Merlin', 'delete', '2027-01-18')
    await archiveRestore(w, 'Heron', '2026-12-14')
  }],
  out2: ['base2', async w => {
    await postOut(w, 'Raven', 'overseas', '2027-01-04')
    await postOut(w, 'Shrike', 'sans', '2027-01-11')
  }],
}
const bundleOf = dist => (readdirSync(join(dist, 'assets')).find(f => /^index-.*\.js$/.test(f)) || 'unknown').replace(/\.js$/, '')
const made = {}
async function worldState(name, origin, dist) {
  const file = n => join(CACHE, `${bundleOf(dist)}-${n}.json`)
  if (made[name]) return made[name]
  if (existsSync(file(name))) return (made[name] = JSON.parse(readFileSync(file(name), 'utf8')))
  mkdirSync(CACHE, { recursive: true })
  const br = await chromium.launch(LAUNCH)
  try {
    const mk = async (state, fn) => {
      const ctx = await br.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1, storageState: state })
      await serveDist(ctx, origin, dist)
      const page = await ctx.newPage()
      page.on('dialog', d => (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}))
      await page.goto(origin + '/'); await page.waitForSelector('#luser', { timeout: 20000 })
      const w = { page, phone: false, user: null }
      await fn(w)
      const s = await ctx.storageState(); await ctx.close(); return s
    }
    const get = async n => {
      if (made[n]) return made[n]
      if (existsSync(file(n))) return (made[n] = JSON.parse(readFileSync(file(n), 'utf8')))
      if (n === 'world') made.world = await mk(undefined, w => baseWorld(w, origin))
      else {
        const [from, fn] = STAGES[n]
        const base = await get(from)
        made[n] = await mk(base, async w => { await signIn(w, 'ad9', origin); await fn(w); await signOut(w) })
      }
      writeFileSync(file(n), JSON.stringify(made[n]))
      return made[n]
    }
    return await get(name)
  } finally { await br.close() }
}

// ---------------------------------------------------------------- reaching a drawing's screen (the drawing scripts' steps)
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
// the drawing scripts' frame (u5-draw*.mjs frame()): the region's top `ctx` px above it scrolled under the bar (+8), or,
// where the region is taller than the room under the bar, its foot in view (anchor 'foot') — with the build's own
// selectors for the region's ends, as the drawing's ends named the drawn nodes
async function frame(w, topSel, bottomSel, ctx = 0, anchor = 'foot') {
  const r = await w.page.evaluate(([topSel, bottomSel, ctx, anchor]) => {
    const vis = s => [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); if (r.height <= 0) return false; for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).display === 'none') return false; return true })
    const barFoot = () => { let bar = 0; for (const x of [innerWidth / 2, 20]) { let e = document.elementFromPoint(x, 2); while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { bar = Math.max(bar, e.getBoundingClientRect().bottom); break } e = e.parentElement } } return bar }
    const T = vis(topSel)[0], B = vis(bottomSel).pop()
    if (!T || !B) return { err: 'no ' + (!T ? topSel : bottomSel) }
    const bar = barFoot(), room = innerHeight - bar - 16
    const y = T.getBoundingClientRect().top - ctx + scrollY, yb = B.getBoundingClientRect().bottom + 12 + scrollY
    const cut = yb - y > room
    window.scrollTo(0, (cut && anchor !== 'top' ? yb - room : y) - (bar + 8))
    return {}
  }, [topSel, bottomSel, ctx, anchor])
  await sleep(300)
  return r.err ? `the frame: ${r.err}` : null
}
/* each state: a fresh page, the world laid in, Kestrel (149's admin) signed in, Admin → Users of 149, its own presses,
   then the drawing's frame. (Exported, with `who` and `sq` — another sign-in, a squadron picked — and `framed` null for no
   frame, for the side-by-side pictures of the earlier drawings decision 9 names, which have no record: the pictures under
   docs/img/handpass/2026-12-02-msq-s2-u5/drawcheck-eye/, their script kept beside them.) */
export function reachWith(worldName, steps, framed, { who = 'ad9', sq = null } = {}) {
  return async (page, { origin, phone }) => {
    const st = await worldState(worldName, origin, DIST)
    const items = st.origins.find(o => o.origin === origin)?.localStorage
    if (!items) return `the ${worldName} world was made for another address`
    page.on('dialog', d => (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}))
    // laid in before the app's first script, once a page (as newContext({ storageState }) does)
    await page.addInitScript(items => {
      if (sessionStorage.getItem('drawcheck-world')) return
      localStorage.clear(); for (const { name, value } of items) localStorage.setItem(name, value)
      sessionStorage.setItem('drawcheck-world', '1')
    }, items)
    await page.goto(origin + '/'); await page.waitForSelector('#luser', { timeout: 20000 })
    const w = { page, phone, user: null }
    await signIn(w, who, origin)
    if (sq) await pick(w, sq)
    await users(w)
    const bar = await page.evaluate(() => [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].map(e => e.textContent.trim()).join(' '))
    if (!new RegExp(String(sq ?? 149)).test(bar)) return `${who} did not land on ${sq ?? 149} (the bar reads ${bar})`
    await page.evaluate(() => document.activeElement?.blur?.())
    const why = await steps(w)
    if (why) return why
    if (!phone) await page.mouse.move(8, page.viewportSize().height - 8)
    return framed ? await frame(w, ...framed) : null
  }
}
export { tap, setVal, foldUnit, foldSel, rowSel, lineBtn, PID, worldState, signIn, signOut, users, pick, go }
// the drawing's prep (u5-draw*.mjs prep()): 142's and 150's folds opened by a press and folded again
export async function prep(w) {
  const units = {}
  for (const n of [142, 150]) { units[n] = await foldUnit(w, n); if (!units[n]) throw new Error('no fold for ' + n); await tap(w, foldSel(units[n]), 700) }
  for (const n of [142, 150]) await tap(w, foldSel(units[n]), 500)
  return units
}
// q59: Hunter opened inside "▾ 142", View picked and not saved (u5-draw.mjs openHunter)
async function openHunter(w) {
  const units = await prep(w)
  await tap(w, foldSel(units[142]), 800)
  await tap(w, rowSel(PID.ad2, units[142]), 800)
  await tap(w, lineBtn(149, 'view'), 500)
  return units
}

// ---------------------------------------------------------------- the parts
const P = (name, label, draw, build, check, more = {}) => ({ name, label, draw, build, check, ...more })
const LOOK = ['fill', 'edge', 'corners']
const WORDS = ['colour', 'letters']
const G = '#admUsers [data-testid="acc-groups"]', F = '#admUsers [data-testid="acc-folds"]'
const DROW = (g, pid) => `#u5g-${g} .acc-row[data-person="u5-${pid}"]`
const top = [
  // the whole section's height: a part shown that the drawing hid (or the other way) changes it, though no part names it
  P('section', 'the Users section, top to bottom', '#admUsers', '#admUsers', ['height']),
  P('top-row', 'the top row', '#accTop', '#accTop', ['place', 'size']),
  P('search-words', 'what is typed in the search', '#accFind', '#accFind', ['text'], { rel: 'top-row' }),
  P('filter', 'the Filter button', '#accFilter', '#accFilter', ['place', 'size', ...LOOK, 'text', 'colour'], { rel: 'top-row' }),
  P('add-btn', 'the "+ Add a person" button', '#accAddOpen', '#accAddOpen', ['place', 'size', 'text'], { rel: 'top-row' }),
]
// People under D3081: its heading's count leaves out a man coming or going (the drawing's clone, data-u5-people)
const people = (rows, showing = false) => [
  P('people-head', '"People · n"', '[data-u5-people]', '#admUsers .od-head h4.adm-sub', ['place', 'size', 'text', 'words-x', ...WORDS], { rel: 'top-row' }),
  ...(showing ? [P('showing', 'the "Showing n of m · Clear" line', '#accShowing + [data-u5-drawn]', '#accShowing', ['place', 'size', 'text'], { rel: 'people-head' })] : []),
  P('cols', "People's column heads", `${G} .od-cols`, `${G} .od-cols`, ['place', 'size', 'text'], { rel: 'people-head' }),
  ...rows.map(([pid, cs], i) => P(`people-${cs}`, `${cs}'s row on People` + (i === rows.length - 1 ? ' (the last)' : ''), `${G} .acc-row[data-person="${pid}"]`, `${G} .acc-row[data-person="${pid}"]`, ['place', 'size', 'text'], { rel: 'cols' })),
]
// one group with a heading that folds (the drawing's heading block: an .adm-sub clone holding a plain button, the fold
// mark 12px + 6px, the group 24px below what is above it, the heading 2px above its list)
const group = (g, box, head, list, words, rel, rows = []) => [
  P(`${g}-group`, `the ${words} group`, `#u5g-${g}`, `#${box}`, ['place', 'size'], { rel }),
  P(`${g}-head`, `the "${words}" heading`, `#u5g-${g} > h4`, `#${head}`, ['place', 'size', 'text', 'words-x', ...WORDS], { rel: `${g}-group` }),
  P(`${g}-mark`, `the fold mark of "${words}"`, `#u5g-${g} > h4 > button > span`, `#${head} .od-mk`, ['place', 'width', 'words-place', 'letters'], { rel: `${g}-head` }),
  ...(list ? [P(`${g}-list`, `the ${words} list`, `#u5g-${g} > .acc-list`, `#${list}`, ['place', 'size', ...LOOK], { rel: `${g}-head` })] : []),
  ...rows.flatMap(([pid, cs, tag]) => [
    P(`${g}-${cs}`, `${cs}'s row under ${words}`, DROW(g, pid), `#${list} .acc-row[data-person="${pid}"]`, ['place', 'size', 'text', 'fill'], { rel: `${g}-list` }),
    P(`${g}-${cs}-name`, `${cs}'s callsign under ${words}`, `${DROW(g, pid)} .acc-name`, `#${list} .acc-row[data-person="${pid}"] .acc-name`, ['place', 'size', ...WORDS], { rel: `${g}-${cs}` }),
    P(`${g}-${cs}-sub`, `${cs}'s second line under ${words}`, `${DROW(g, pid)} .acc-sub`, `#${list} .acc-row[data-person="${pid}"] .acc-sub`, ['place', 'size', ...WORDS], { rel: `${g}-${cs}` }),
    ...(tag ? [P(`${g}-${cs}-tag`, `${cs}'s amber tag under ${words}`, `${DROW(g, pid)} ${tag}`, `#${list} .acc-row[data-person="${pid}"] ${tag}`, ['place', 'size', ...LOOK, 'text', ...WORDS], { rel: `${g}-${cs}` })] : []),
  ]),
]
const chips = (g, list, rows) => rows.map(([pid, cs]) => P(`${g}-${cs}-chip`, `${cs}'s grey squadron number`, `${DROW(g, pid)} .acc-sqn`, `#${list} .acc-row[data-person="${pid}"] .acc-sqn`, ['place', 'size', 'text', ...LOOK, ...WORDS], { rel: `${g}-${cs}` }))
const viewOnly = rel => [
  P('view-only', 'the "▸ View only · 2 people" fold', '#u5g-other > .od-arch', '#accViewOnly', ['place', 'size'], { rel }),
  P('view-only-btn', 'its button', '#u5g-other > .od-arch > button', '#accViewToggle', ['place', 'size', ...LOOK, 'text', 'words-x', ...WORDS], { rel: 'view-only' }),
]
const sqFolds = rel => [
  P('rule-b', 'the rule above the squadron folds', `#admUsers > hr.adm-sep:has(+ [data-testid="acc-folds"])`, `#admUsers > hr.adm-sep:has(+ [data-testid="acc-folds"])`, ['place', 'size', 'edge'], { rel }),
  P('fold-142', 'the "▸ 142 · n people" fold', `${F} [data-fold]`, `${F} [data-fold]`, ['place', 'size', ...LOOK, 'text'], { rel: 'rule-b' }),
  P('fold-150', 'the "▸ 150 · n person" fold', { sel: `${F} [data-fold]`, nth: 1 }, { sel: `${F} [data-fold]`, nth: 1 }, ['place', 'size', 'text'], { rel: 'fold-142' }),
]
const PEOPLE6 = [['con9', 'Condor'], ['osp9', 'Osprey']]
const LAST_D = '#admUsers [data-testid="acc-folds"] > .od-arch'
/* U6 — D2652 way A (S2's step U6, Pass C1 — its brief's decision 6 a, §5 Pass C1; Pass 0's report §1 item 6): on a
   phone the top row is no box of its own (`display: contents`, so the search and the row of jumps can stick down the
   whole page) and holds the row of jumps under the search — his D2652 N13 f, g, the approved j6-p-149 — which these
   drawings, older than the jumps, do not. So, on the phone only: the top row is measured by its children's outer edge
   (lib.mjs `box: 'children'`), its place and width compared — its height gains the jumps' row and its 8 (28 + 8; U6's own
   drawing check measures that row against its drawings); every part measured from the top row that stands below it, and
   "+ Add a person" (its last part), measured from its foot (compare.mjs `relFoot`) — the gaps these drawings hold, D3006's
   18 among them — while the search and Filter keep the row's top. (U4's spec carries the same.) And the frame's top: the
   top row where it is a box, else its wrapper (the search row's top) — `#accTop` alone has no visible box on a phone. */
const IN_ROW = new Set(['search', 'search-words', 'filter'])
const phoneTop = parts => parts.map(p => (p.name === 'top-row' ? { ...p, build: { sel: '#accTop', box: 'children' }, check: ['place', 'width'] }
  : p.rel === 'top-row' && !IN_ROW.has(p.name) ? { ...p, relFoot: true } : p))
const TOP = '#accTop, #accTop > .od-topwrap'

const SHOT1 = 'docs/mock/2026-12-01-msq-s2-u5-questions/u5-draw-d3081.mjs', SHOT2 = 'docs/mock/2026-12-01-msq-s2-u5-questions/u5-draw.mjs'
const both = (id, title, script, shot, reach, parts) => ['d', 'p'].map(d => ({
  id: `${id}-${d}`, title: `${title}, ${d === 'd' ? 'desktop' : 'iPhone (WebKit)'}`,
  ...(d === 'p' ? { phone: true, engine: 'webkit' } : {}),
  drawing: { script, shot: shot.replace('{d}', d) }, reach, parts: d === 'p' ? phoneTop(parts) : parts,
}))

export default {
  name: 'S2 U5 — Admin → Users: Outgoing, Incoming, "From other squadrons" (his D3081–D3086)',
  slug: 'msq-s2-u5',
  origin: 'http://localhost:4771',
  records: fileURLToPath(new URL('../../../docs/mock/2026-12-01-msq-s2-u5-questions/drawcheck/', import.meta.url)),
  states: [
    // q57-rec1 (D3081, D3083): People · 6; Outgoing by date — Raven 4 Jan, Shrike 11 Jan, Merlin 18 Jan; Incoming Heron; the block
    ...both('q57', 'Q57 (D3081, D3083): People · 6, Outgoing by date, Incoming, the block', SHOT1, 'q57-rec1-{d}',
      reachWith('out3', async () => {}, ['#admUsers .od-head h4.adm-sub', LAST_D, 12]),
      [...top, ...people(PEOPLE6),
        ...group('out', 'accOutgoing', 'accOutHead', 'accOutList', 'Outgoing · 3', 'people-Osprey', [['rav9', 'Raven', '.od-po'], ['shr9', 'Shrike', '.od-po'], ['mer9', 'Merlin', '.od-po']]),
        ...group('in', 'accIncoming', 'accInHead', 'accInList', 'Incoming · 1', 'out-group', [['her9', 'Heron', '.od-po']]),
        ...group('other', 'accOthers', 'accOtherHead', 'accOtherList', 'From other squadrons · 4', 'in-group', [['prowler', 'Hunter'], ['stiff', 'Saber']]),
        ...chips('other', 'accOtherList', [['prowler', 'Hunter'], ['stiff', 'Saber']]),
        ...viewOnly('other-list'), ...sqFolds('view-only')]),
    // q59-rec (D3084): "Hun" typed — only "From other squadrons", Hunter's row open there, View picked, not saved
    ...both('q59', 'Q59 (D3084): "Hun" typed, Hunter\'s open row in "From other squadrons"', SHOT2, 'q59-rec-{d}',
      reachWith('out3', async w => { await openHunter(w); await setVal(w.page, '#accFind', 'Hun') }, [TOP, '#accOthers', 12]),
      [...top,
        ...group('other', 'accOthers', 'accOtherHead', 'accOtherList', 'From other squadrons · 4', 'top-row', [['prowler', 'Hunter']]),
        ...chips('other', 'accOtherList', [['prowler', 'Hunter']]),
        P('open-line', "the open row's Access to 149 line", `${DROW('other', 'prowler')} [aria-label="Access to 149"]`, `#accOtherList .acc-row[data-person="prowler"] [aria-label="Access to 149"]`, ['place', 'size', 'text'], { rel: 'other-Hunter' }),
        P('open-view', 'its View, picked', `${DROW('other', 'prowler')} [aria-label="Access to 149"] button[data-line="view"]`, `#accOtherList .acc-row[data-person="prowler"] [aria-label="Access to 149"] button[data-line="view"]`, ['place', 'size', ...LOOK, 'text', ...WORDS], { rel: 'open-line' }),
        P('open-save', 'its Save', `${DROW('other', 'prowler')} .acc-edit .acc-acts:not(.acc-mode) button.primary`, '#accEdSave', ['place', 'size', ...LOOK, 'text'], { rel: 'other-Hunter' }),
      ]),
    // q59-rec2 (D3084): the search cleared — Hunter's row open again under "▾ 142", View still picked (the app itself;
    // the People list and groups above it are the drawing's first scheme, before D3081, so not parts here)
    ...both('q59c', 'Q59 (D3084): search cleared, Hunter open again under "▾ 142"', SHOT2, 'q59-rec2-{d}',
      reachWith('out3', async w => { await openHunter(w); await setVal(w.page, '#accFind', 'Hun'); await setVal(w.page, '#accFind', '') },
        [`${F} .acc-row[data-person="prowler"]`, `${F} .acc-row[data-person="prowler"]`, 110]),
      [P('fold-142', 'the "▾ 142 · n people" fold', `${F} [data-fold]`, `${F} [data-fold]`, ['size', 'text']),
        P('hunter-open', "Hunter's open row in 142's fold", `${F} .acc-row[data-person="prowler"]`, `${F} .acc-row[data-person="prowler"]`, ['place', 'size', 'text'], { rel: 'fold-142' }),
        P('open-line', "the open row's Access to 149 line", `${F} .acc-row[data-person="prowler"] [aria-label="Access to 149"]`, `${F} .acc-row[data-person="prowler"] [aria-label="Access to 149"]`, ['place', 'size', 'text'], { rel: 'hunter-open' }),
        P('open-view', 'its View, picked', `${F} .acc-row[data-person="prowler"] [aria-label="Access to 149"] button[data-line="view"]`, `${F} .acc-row[data-person="prowler"] [aria-label="Access to 149"] button[data-line="view"]`, ['place', 'size', ...LOOK, 'text', ...WORDS], { rel: 'open-line' }),
      ]),
    // q60-rec1 (D3085): "Pilots" ticked, no search — "Filter · 1" lit; People · 8, Showing 5 of 8; "▾ Outgoing · 2" with
    // "Nobody matches." under it; the block with "▸ View only" kept
    ...both('q60', 'Q60 (D3085): Pilots ticked, Outgoing emptied', SHOT1, 'q60-rec1-{d}',
      reachWith('out2', async w => {
        await prep(w)
        await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Personnel"]', 500)
        await tap(w, '[data-ftick="seat:Personnel"]', 400); await tap(w, '[data-ftick="seat:Pilots"]', 500); await tap(w, '#accFilter', 400)
      }, [TOP, LAST_D, 12, 'top']),
      [...top, ...people(PEOPLE6, true),
        ...group('out', 'accOutgoing', 'accOutHead', null, 'Outgoing · 2', 'people-Osprey'),
        P('out-nobody', '"Nobody matches." under Outgoing', '#u5g-out > p', '#accOutgoing > .od-gnomatch', ['place', 'size', 'text', 'words-x', ...WORDS], { rel: 'out-head' }),
        ...group('other', 'accOthers', 'accOtherHead', 'accOtherList', 'From other squadrons · 4', 'out-group', [['prowler', 'Hunter'], ['stiff', 'Saber']]),
        ...viewOnly('other-list'), ...sqFolds('view-only')]),
    // q61-rec1 (D3086): Outgoing folded by hand, then "Rav" typed — Outgoing first under the top row (18px), open on Raven
    // alone; People not drawn (no match)
    ...both('q61', 'Q61 (D3086): Outgoing folded by hand, "Rav" typed', SHOT1, 'q61-rec1-{d}',
      reachWith('out3', async w => {
        await prep(w)
        await tap(w, '#accOutHead .od-fold', 600)
        if ((await w.page.getAttribute('#accOutHead .od-fold', 'aria-expanded')) !== 'false') return 'Outgoing did not fold on its press'
        await setVal(w.page, '#accFind', 'Rav')
      }, [TOP, '#accOutgoing', 12]),
      [...top,
        ...group('out', 'accOutgoing', 'accOutHead', 'accOutList', 'Outgoing · 3', 'top-row', [['rav9', 'Raven', '.od-po']])]),
  ],
  // nothing kept yet: every difference goes to him first (D1426)
  accepted: [],
}
