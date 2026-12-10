// The drawing check's part list for the bell's squadron numbers — the bell section's step BL5 ([MSQ-S3-BELL]; his
// D1494; the rulings drawn: D2624, D2628, D2638, D2319, D2652 N1 a, D2730 Q1; no mark glows, D887). The approved
// drawings, in docs/mock/2026-11-25-msq-pick-guard-q3/drawn/:
//   e3d-d-both-crop.png        Saber's bell, desktop, 142 · 149 · 150 switched on: every line's number first, in one
//                              column, in its squadron's colour; Hunter's home "142" after his name; the dot today's blue
//   e3d-p-both-crop.png        the same, his iPhone's size (WebKit)
//   e3d2-d-both-read-crop.png  the same, desktop, the two bottom lines (150's and 149's) read: no dot, the colours kept
//   e3h-d-bell-crop.png        Hunter's bell, desktop: his own account's line keeps the column's place, empty (D2319)
//   e3h-p-bell-crop.png        the same, his iPhone's size — the first drawing, its numbers still GREY (the colours came
//                              with e3d, the round after), so only places, sizes and words are compared on e3h
// drawn on b9a7fcc23's build (26 Nov 26) by scripts/handpass/n176/draw-r5b-both.mjs (e3d) and draw-e3.mjs (e3h), in the
// world of scripts/handpass/n176/world.mjs and draw-e3.mjs's own set-up, every line but one raised by presses.
//
// THE DRAWING IS REPLAYED, not redrawn (unlike Admin → Display's, whose world was gone): that build and its world both
// replay (chat 324 found it; chat 326 recorded). The n176 scripts write their pictures into the APPROVED folder
// (draw-lib.mjs DRAWN), so they are replayed from a COPY taken at b9a7fcc23, whose DRAWN is a scratch folder:
//   mkdir <D>/replay ; git archive b9a7fcc23 raptor-port/scripts/handpass/n162 raptor-port/scripts/handpass/n166 \
//     raptor-port/scripts/handpass/n175 raptor-port/scripts/handpass/n176 raptor-port/package.json | tar -x -C <D>/replay
//   <D>/replay/raptor-port/node_modules → a junction to THIS checkout's packages (the drawing scripts and the recorder
//   must load ONE copy of Playwright, or the recorder never sees the drawing's browser; the same version, 1.62.1)
//   a copy of b9a7fcc23's raptor-port built with `npx vite build` (its `npm run build` type check fails) and served on
//   localhost:4700 (npx vite preview --port 4700 --strictPort), then from <D>/replay:
//     node raptor-port/scripts/handpass/n176/world.mjs
//     DRAWCHECK_SPEC=<this file> DRAWCHECK_APPROVED=<this checkout>/raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn \
//       DRAWCHECK_DRAWN_ON='b9a7fcc23 (26 Nov 26), its world replayed' ONLY=e3h-d,e3h-p \
//       node --import file:///<this checkout>/raptor-port/scripts/drawcheck/record.mjs raptor-port/scripts/handpass/n176/draw-e3.mjs
//     (the same, ONLY=e3d-d,e3d-p,e3d2) … raptor-port/scripts/handpass/n176/draw-r5b-both.mjs
//   (on Windows `--import` takes a file:/// address, never a bare D:/ path.)
//   Each record says whether the replay drew the approved picture pixel for pixel. Chat 326's (8 Dec 26) did not, in
//   one strip only, each record naming it: the lines' ages at the right ("5 h" drawn, "1 min" replayed — the world made
//   minutes before the picture, not hours) and, on e3h, the date and age of Hunter's own two lines (the world made on
//   25 Nov, replayed on 8 Dec). Ages and dates are no part below; every part compared lies outside that strip, each
//   seen identical in the two pictures side by side.
//
// THE BUILD'S WORLD — every line raised by a person's press, the drawing's own way (draw-e3.mjs's set-up), made ONCE a
// run in a desktop-sized window and laid into each state's browser (lib.mjs layWorld, the house way): Saber (master
// admin, home 142) makes 150 on Admin → Squadrons (its first admin Kestrel · 149) and, on 150's page, adds Mako (Pilot)
// with "+ Add a person"; Kestrel gives Hunter Plan of 149; Hunter files a Duty for Saber on 142; Saber files a Duty for
// Hunter on 142, for Heron on 149 and for Mako on 150, each on one day, and makes that day a public holiday on each
// squadron's Inputs settings → Calendar → Holidays ("Holiday 142", "Holiday 149", "Holiday 150"), the OIL list left with
// "Later". So Saber's bell holds, as the drawing's, "149 · Hunter 142 / Given Plan of 149 · Kestrel" (which the drawing
// CLONED: the app could not raise it on 26 Nov), "142 · Duty / You were added · Hunter" and a holiday line of each of
// 142, 150 and 149 ("1 input needs an OIL answer · Saber"); Hunter's bell his own account's line, "Duty / You were added
// · Saber" and 149's holiday line. NOT the drawing's world, and so NOT COMPARED: the lines' days and ages, the holidays'
// names ("Squadron Day" drawn), and the order and count of the lines, so the list's height; each line is matched by its
// words, never by its place in the list nor by the marks it wears (skill note 1298).
//
// Check a build:  node scripts/drawcheck/check.mjs scripts/drawcheck/specs/msq-s3-bell.mjs --dist dist --out <folder>
// Seen able to fail: chat 326's runs, in [MSQ-S3-BELL]'s 8 Dec (chat 326) paragraph.
import { fileURLToPath } from 'node:url'

export const APPROVED = fileURLToPath(new URL('../../../docs/mock/2026-11-25-msq-pick-guard-q3/drawn', import.meta.url))
const QUIET = '*{scroll-behavior:auto !important} *,*::before,*::after{transition:none !important;animation:none !important}'
const LIST = '[data-testid="bell-list"]'
const wait = ms => new Promise(r => setTimeout(r, ms))
const saved = page => page.waitForFunction(() => ![...document.querySelectorAll('.savestat')].some(e => e.textContent === 'Saving…'), null, { timeout: 15000 }).catch(() => {})

async function signIn(page, u, p) {
  await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 20000 })
}
async function signOut(page) {
  await saved(page)
  await page.keyboard.press('Escape')
  if (await page.locator('#logout').isVisible()) await page.click('#logout')
  else { await page.click('#burger'); await page.locator('#drawerLogout').click() }
  await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 })
}
async function go(page, name) {
  const top = page.locator(`#topnav a[data-page="${name}"]`)
  if (await top.isVisible()) await top.click()
  else { await page.click('#burger'); await page.locator(`#drawerNav a[data-page="${name}"]`).click() }
  await page.waitForFunction(n => window.CURPAGE === n, name, { timeout: 10000 })
}
async function category(page, name) {
  await go(page, 'admin')
  const back = page.locator('#page-admin .adm-back').filter({ visible: true })
  if (await back.count()) await back.first().click()
  await page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + name) }).first().click()
}
/* the squadron in view, by the top bar's "142 ▾" — for a master admin every page follows it (D2197, D2201) */
async function pick(page, num) {
  await page.click('#sqnMenuBtn'); await wait(300)
  await page.locator('#sqnMenu .sqm-row').filter({ has: page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first().click()
  await wait(600)
}
/* the day every input and holiday stands on: the third-last day of the Inputs month, as the browser test files */
async function theDay(page) {
  await go(page, 'inputs')
  const days = await page.evaluate(() => [...document.querySelectorAll('[data-icday]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.icday))
  return days[days.length - 3]
}
/* a Duty for `who` on that day, by its "+" — as a person files one (the browser test's own presses) */
async function fileDuty(page, who, iso) {
  await go(page, 'inputs')
  await page.locator(`[data-icday="${iso}"]`).click()
  await page.click('#icPopAdd')
  const opt = await page.evaluate(w => [...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent?.trim() === w)?.value, who)
  if (!opt) return `${who} is not offered on the input form`
  await page.locator('#inpEditPerson').selectOption(opt)
  await page.locator('#inpEditType').selectOption('Duty')
  await page.click('#inpEditSave')
  await wait(600)
  for (let i = 0; i < 3; i++) {
    const nd = page.locator('button').filter({ visible: true }).filter({ hasText: /^No document$/ })
    if (await nd.count()) await nd.first().click()
    if (await page.locator('#dlgOk').filter({ visible: true }).count()) await page.click('#dlgOk')
  }
  if (await page.locator('.floatwin.inpedwin .win-x').isVisible()) await page.click('.floatwin.inpedwin .win-x')
  await saved(page)
}
/* that day made a public holiday on the squadron in view (draw-e3.mjs addHoliday): its OIL list left with "Later", so
   the squadron's admins get "1 input needs an OIL answer" */
async function addHoliday(page, name, iso) {
  await go(page, 'inputs'); await wait(400)
  await page.click('#inGear'); await wait(400)
  await page.click('[data-testid="iset-days"]'); await wait(600)
  if (await page.locator('[data-testid="days-tab-holidays"]').filter({ visible: true }).count()) await page.click('[data-testid="days-tab-holidays"]')
  await page.locator('[data-testid="hol-add"]').filter({ visible: true }).first().click(); await wait(400)
  await page.locator('[data-testid="hol-name"]').filter({ visible: true }).first().fill(name)
  const cal = '[data-testid="hol-dates"]'
  const day = () => page.locator(`${cal} [data-iso="${iso}"]`).first()
  for (let i = 0; i < 14 && !(await day().count()); i++) { const nx = page.locator(`${cal} button[aria-label^="Next"]`).first(); if (!(await nx.count())) break; await nx.click(); await wait(250) }
  if (!(await day().count())) return `no ${iso} in the holiday calendar`
  await day().click(); await wait(300)
  await page.locator('[data-testid="hol-save"]').filter({ visible: true }).first().click(); await wait(900)
  if (!(await page.locator('[data-testid="odl-later"]').filter({ visible: true }).count())) return `"${name}" raised no OIL list`
  await page.click('[data-testid="odl-later"]')
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await wait(250) }
  await saved(page)
}
/* THE WORLD (above), by presses in this page; returns a sentence when it cannot be made */
async function makeWorld(page, origin) {
  await page.goto(origin + '/')
  await signIn(page, 'ad', 'a')                                         // Saber
  await category(page, 'Squadrons')
  await page.click('#sqNew')
  await page.fill('#sqNewNum', '150')
  await page.locator('#sqNewAdmin').selectOption({ label: 'Kestrel · 149' })
  await page.click('#sqNewSave')
  await wait(700)
  if (!(await page.locator('#sqNew').isVisible())) return '"+ New squadron" did not make 150'
  await pick(page, 150)
  await category(page, 'Users')
  await page.click('#accAddOpen'); await wait(400)
  await page.fill('#accAddCs', 'Mako'); await page.fill('#accAddIni', 'MK')
  await page.selectOption('#accAddSeat', { label: 'Pilot' }); await wait(200)
  const cat = await page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value).find(v => v && !/pick/i.test(v)))
  await page.selectOption('#accAddCat', cat)
  await page.click('#accAdd'); await wait(800)
  await pick(page, 142)
  await signOut(page)
  await signIn(page, 'ad9', 'a9')                                       // Kestrel
  await category(page, 'Users')
  await page.fill('#accFind', 'Hunter')
  await page.locator('.acc-row[data-person]').filter({ hasText: /^\s*Hunter/ }).locator('.acc-tap').first().click()
  await page.locator('[data-testid="acc-sq"] [aria-label="Access to 149"] button[data-line="plan"]').click()
  await page.click('#accEdSave')
  await wait(600)
  await signOut(page)
  await signIn(page, 'ad2', 'a2')                                       // Hunter
  const iso = await theDay(page)
  let why = await fileDuty(page, 'Saber', iso); if (why) return why
  await signOut(page)
  await signIn(page, 'ad', 'a')                                         // Saber
  for (const [n, who] of [['142', 'Hunter'], ['149', 'Heron'], ['150', 'Mako']]) {
    if (n !== '142') await pick(page, n)
    why = await fileDuty(page, who, iso); if (why) return `${n}: ${why}`
    why = await addHoliday(page, `Holiday ${n}`, iso); if (why) return `${n}: ${why}`
  }
  await pick(page, 142)
  await signOut(page)
}
/* made once a run, in a desktop-sized window (the presses are a desktop's), then laid into every state's browser —
   the saved data, as Playwright reads it (lib.mjs layWorld is the house way; laid here by hand, the spec not knowing
   the run's served folder) */
let WORLD = null
async function theWorld(page, origin) {
  if (!WORLD) {
    const size = page.viewportSize()
    if (size.width < 1200) await page.setViewportSize({ width: 1536, height: 864 })
    const why = await makeWorld(page, origin)
    if (size.width < 1200) await page.setViewportSize(size)
    if (why) return why
    WORLD = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])))
    return
  }
  await page.context().addInitScript(items => {
    if (sessionStorage.getItem('laid-world')) return
    localStorage.clear(); for (const [k, v] of Object.entries(items)) localStorage.setItem(k, v)
    sessionStorage.setItem('laid-world', '1')
  }, WORLD)
}
async function openBell(page) {
  await page.locator('#notifyBell, #sbBell').filter({ visible: true }).first().click()
  await page.waitForSelector(`${LIST} .bl-line`, { state: 'visible', timeout: 10000 })
}
/* each Show button `nums` switched on — his own saved choice, as the drawings pressed them */
async function showOn(page, nums) {
  for (const n of nums) {
    const b = page.locator(`${LIST} [data-testid="bell-show"] button`).filter({ hasText: new RegExp('^' + n + '$') })
    if (!(await b.count())) return `no Show button for ${n}`
    if ((await b.first().getAttribute('aria-pressed')) !== 'true') { await b.first().click(); await wait(400) }
    if (!(await page.locator(LIST).count())) await openBell(page)
  }
}
/* each line named by its words alone, never by the marks it wears — so a build that draws no number (or draws it
   elsewhere) is still measured, its missing or misplaced numbers listed as differences (skill note 1298). `hunters`:
   Hunter's own bell, where "Given Plan of 149" is his own account's line; in Saber's it is the line about Hunter */
const tagLines = (page, hunters = false) => page.evaluate(([L, hunters]) => {
  const lines = [...document.querySelectorAll(L + ' .bl-line')].filter(e => e.getBoundingClientRect().height > 0)
  const out = []
  for (const e of lines) {
    const what = e.querySelector('.bl-what')?.textContent || '', name = e.querySelector('.bl-name')?.textContent.trim() || ''
    const hol = name.match(/^Holiday (\d+)$/)
    const tag = /^Given Plan of 149/.test(what) ? (hunters ? 'own' : 'plan') : /^You were added/.test(what) ? 'l142' : hol ? 'h' + hol[1] : null
    if (tag && !document.querySelector(`${L} [data-dc-line="${tag}"]`)) e.dataset.dcLine = tag
    out.push(`${tag || '-'} | ${e.innerText.replace(/\s+/g, ' ').trim()}`)
  }
  return out
}, [LIST, hunters])
const lacks = (lines, tags, whose) => { const miss = tags.filter(t => !lines.some(l => l.startsWith(t + ' '))); return miss.length ? `${whose} bell has no line ${miss.join(', ')}: ${lines.join(' / ')}` : null }
const settle = async page => { await page.evaluate(() => document.activeElement?.blur?.()); await page.mouse.move(2, 2).catch(() => {}); await wait(250) }

/* Saber's bell, 142 · 149 · 150 switched on; `read`: 150's and 149's holiday lines opened by a press each (read as a
   person reads them — the drawing's two read lines are 150's and 149's), the bell opened again */
const saberBell = ({ read = false } = {}) => async (page, { origin }) => {
  const why = await theWorld(page, origin); if (why) return why
  await page.goto(origin + '/')
  await signIn(page, 'ad', 'a')
  await page.addStyleTag({ content: QUIET }).catch(() => {})
  await openBell(page)
  let w = await showOn(page, ['142', '149', '150']); if (w) return w
  if (read) for (const t of ['h150', 'h149']) {
    await tagLines(page)
    const line = page.locator(`${LIST} [data-dc-line="${t}"]`)
    if (!(await line.count())) return `no line ${t} to read`
    await line.click(); await wait(800)
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await wait(250) }
    if (!(await page.locator(LIST).count())) await openBell(page)
  }
  w = lacks(await tagLines(page), ['plan', 'l142', 'h142', 'h149', 'h150'], 'Saber\'s'); if (w) return w
  await settle(page)
}
const hunterBell = async (page, { origin }) => {
  const why = await theWorld(page, origin); if (why) return why
  await page.goto(origin + '/')
  await signIn(page, 'ad2', 'a2')
  await page.addStyleTag({ content: QUIET }).catch(() => {})
  await openBell(page)
  let w = await showOn(page, ['142', '149']); if (w) return w
  w = lacks(await tagLines(page, true), ['own', 'l142', 'h149'], 'Hunter\'s'); if (w) return w
  await settle(page)
}

const P = (name, label, draw, build, check, more = {}) => ({ name, label, draw, build, check, ...more })
const WORDS = ['colour', 'letters', 'text']
/* a box's look, and no glow round it (D887: an own-colour shadow is a glow) */
const LOOK = ['fill', 'edge', 'corners', 'colour', 'letters', 'shadow']
const SHOW = `${LIST} [data-testid="bell-show"]`
/* each line the drawing draws, named by its place in the drawing's list — as its record's listing gave them (chat 326):
   e3d — 0 the new line (cloned, data-n176="cloned"), 1 "142 · Duty / You were added · Hunter", 2 142's holiday line,
   3 150's, 4 149's; e3h — 0 149's holiday line, 1 150's (cloned), 2 "142 · Duty / You were added · Saber", 3 "Given
   View of 150", 4 "Given Plan of 149" (his own account's two, the column's place kept empty). A part of the drawing's
   line n is the n-th of its kind in the list: every line there has one dot, one title row, one name, one day and one
   second line, and every number in the column before line 3 of e3h is seen. The build's lines are named by their words
   (tagLines, above). */
const DL = n => ({ sel: `${LIST} .bl-line`, nth: n })
const in_ = (line, sel) => typeof line === 'string' ? `${line} ${sel}` : { sel: `${LIST} .bl-line ${sel}`, nth: line.nth }
/* a line: its box, its dot, its number first in the column, its name, its second line — each measured from its own
   line, so the lines are matched by what they are, never by where they stand in the list. `day`: where its date stands
   after the name (only where the name's words are the same in both worlds) */
const lineParts = (key, what, D, B, { look = true, home = false, day = false } = {}) => [
  P(`${key}-line`, `the line ${what}`, D, B, ['width', 'fill'], { rel: 'list' }),
  P(`${key}-dot`, 'its dot (the app\'s blue while unread, none once read)', in_(D, '.bl-dot'), in_(B, '.bl-dot'), ['place', 'size', 'fill', 'corners', 'shadow'], { rel: `${key}-line` }),
  P(`${key}-num`, 'its squadron\'s number, first, in the column', in_(D, '[data-n176col]'), in_(B, '.bl-col > .bl-sqn'), ['place', 'size', ...(look ? LOOK : []), 'text', 'words-place'], { rel: `${key}-line` }),
  P(`${key}-name`, 'its name (where it starts: the names in one column)', in_(D, '.bl-name'), in_(B, '.bl-name'), ['place', ...(look ? ['colour', 'letters'] : [])], { rel: `${key}-line` }),
  ...(home ? [P(`${key}-home`, 'Hunter\'s home "142" after his name', in_(D, '.bl-name + .bl-sqn'), in_(B, '.bl-name + .bl-sqn'), ['place', 'size', ...LOOK, 'text', 'words-place'], { rel: `${key}-name` })] : []),
  ...(day ? [P(`${key}-day`, 'its date, after the name (its place: its words are the world\'s)', in_(D, '.bl-day'), in_(B, '.bl-day'), ['place'], { rel: `${key}-line` })] : []),
  P(`${key}-what`, 'its second line (its place only: its words are the world\'s)', in_(D, '.bl-what'), in_(B, '.bl-what'), ['place'], { rel: `${key}-line` }),
]
/* the Show row: measured from the list's foot (the list's height is the world's count of lines); its words are the
   buttons' numbers, so a button too many or too few is a difference */
const showParts = (nums, look = true) => [
  P('show', 'the "Show" row', SHOW, SHOW, ['place', 'size', 'text'], { rel: 'list', relFoot: true }),
  P('show-label', 'its word "Show"', `${SHOW} .bl-more`, `${SHOW} .bl-more`, ['place', 'words-place', ...WORDS], { rel: 'show' }),
  ...nums.map((n, i) => P(`show-${n}`, `the Show button ${n}, switched on`, { sel: `${SHOW} button[aria-pressed="true"]`, nth: i }, { sel: `${SHOW} button[aria-pressed="true"]`, nth: i }, ['place', 'size', ...(look ? LOOK : []), 'text', 'words-place'], { rel: 'show' })),
]
const B = t => `${LIST} [data-dc-line="${t}"]`
/* Saber's bell (e3d, e3d2): the new line whole, the 142 Duty line, a holiday line of each squadron, the Show row — in
   e3d2 150's and 149's holiday lines are the read ones on both sides */
const saberParts = read => [
  P('list', 'the bell list (its place and width: its height is the world\'s count of lines)', LIST, LIST, ['place', 'width', 'fill', 'edge', 'corners']),
  ...lineParts('plan', '"149 · Hunter 142 / Given Plan of 149 · Kestrel"', `${LIST} .bl-line[data-n176="cloned"]`, B('plan'), { home: true, day: true }),
  ...lineParts('l142', '"142 · Duty / You were added · Hunter"', DL(1), B('l142'), { day: true }),
  ...lineParts('h142', '142\'s holiday "1 input needs an OIL answer · Saber"', DL(2), B('h142')),
  ...lineParts('h150', `150's holiday${read ? ', read' : ''}`, DL(3), B('h150')),
  ...lineParts('h149', `149's holiday${read ? ', read' : ''}`, DL(4), B('h149')),
  ...showParts(['142', '149', '150']),
]
/* Hunter's bell (e3h — its numbers still GREY in this drawing, so places, sizes and words only): his own account's line
   keeps the column's place, empty — its title row, dot and name start where the other lines' do */
const hunterParts = [
  P('list', 'the bell list (its place and width)', LIST, LIST, ['place', 'width']),
  ...lineParts('l142', '"142 · Duty / You were added · Saber"', DL(2), B('l142'), { look: false, day: true }),
  ...lineParts('h149', '149\'s holiday', DL(0), B('h149'), { look: false }),
  P('own-line', 'his own account\'s line "Given Plan of 149"', DL(4), B('own'), ['width', 'fill'], { rel: 'list' }),
  P('own-dot', 'its dot', in_(DL(4), '.bl-dot'), in_(B('own'), '.bl-dot'), ['place', 'size', 'fill'], { rel: 'own-line' }),
  P('own-t', 'its title row (the column\'s place inside it, empty)', in_(DL(4), '.bl-t'), in_(B('own'), '.bl-t'), ['place'], { rel: 'own-line' }),
  P('own-name', 'its name: the column\'s place kept, empty', in_(DL(4), '.bl-name'), in_(B('own'), '.bl-name'), ['place'], { rel: 'own-line' }),
  P('own-day', 'its date, after the name (its place)', in_(DL(4), '.bl-day'), in_(B('own'), '.bl-day'), ['place'], { rel: 'own-line' }),
  P('own-what', 'its second line', in_(DL(4), '.bl-what'), in_(B('own'), '.bl-what'), ['place'], { rel: 'own-line' }),
  ...showParts(['142', '149'], false),
]

const DRAW_BOTH = 'scripts/handpass/n176/draw-r5b-both.mjs', DRAW_E3 = 'scripts/handpass/n176/draw-e3.mjs'
export default {
  name: 'BL5 — the bell\'s squadron numbers, first, in one column, in their colours (his D2624, D2628, D2638, D2319, D2652 N1 a)',
  slug: 'msq-s3-bell',
  origin: 'http://localhost:4326',
  records: fileURLToPath(new URL('../../../docs/mock/2026-11-25-msq-pick-guard-q3/drawcheck/', import.meta.url)),
  states: [
    { id: 'e3d-d', title: 'Saber\'s bell, 142 · 149 · 150 on — desktop', drawing: { script: DRAW_BOTH, shot: 'e3d-d-both-crop' }, reach: saberBell(), parts: saberParts(false) },
    { id: 'e3d-p', title: 'Saber\'s bell, 142 · 149 · 150 on — iPhone (WebKit)', phone: true, engine: 'webkit', drawing: { script: DRAW_BOTH, shot: 'e3d-p-both-crop' }, reach: saberBell(), parts: saberParts(false) },
    { id: 'e3d2-d', title: 'Saber\'s bell, 150\'s and 149\'s lines read — desktop', drawing: { script: DRAW_BOTH, shot: 'e3d2-d-both-read-crop' }, reach: saberBell({ read: true }), parts: saberParts(true) },
    { id: 'e3h-d', title: 'Hunter\'s bell, his own account\'s line — desktop', drawing: { script: DRAW_E3, shot: 'e3h-d-bell-crop' }, reach: hunterBell, parts: hunterParts },
    { id: 'e3h-p', title: 'Hunter\'s bell, his own account\'s line — iPhone (WebKit)', phone: true, engine: 'webkit', drawing: { script: DRAW_E3, shot: 'e3h-p-bell-crop' }, reach: hunterBell, parts: hunterParts },
  ],
  accepted: [],
}
