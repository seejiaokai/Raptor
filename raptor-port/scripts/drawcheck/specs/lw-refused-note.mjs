// The drawing check's part list for the Leave War bid windows' note about a refused bid a leave would replace — round 15
// of [LW-UNDO-LANDING-GAPS], step 5 (his D4185–D4116, D4119, D4120; the drawing approved by D4118).
// Drawn by docs/mock/2026-12-15-lw-refused-note/ — r5/current.mjs (the one-day window's pictures, `now-<case>-<look>-<size>`),
// r6/capture.mjs and r9/capture.mjs (the several-people window) — by changing the page of a build of the app as it stood
// BEFORE this step (the drawing's commit is kept at f41291f6de).
//
// THE RECORD (16 Dec 26, chat 434's helper): all 15 states recorded into ../../../docs/mock/2026-12-15-lw-refused-note/drawcheck/,
// each replay IDENTICAL to its approved picture (no pixel more than 24 colour levels off). The drawing's build: f41291f6de
// by `git archive` (walk-scripts.md §8), `vite build` — byte for byte the same folder as chat 409's D:/raptor-work/409/build
// the pictures were drawn on; Playwright 1.62.1, as the drawing's. The drawing scripts ran from scratch COPIES (the committed
// ones unchanged) at the same place under D:/raptor-work/434/drawrec/docs/mock/2026-12-15-lw-refused-note/, their four
// outside paths pointed at that build, this checkout's package.json, its own copy of the documents-everywhere clip icon
// and a copy of the same wedding-invite.png. From raptor-port/ (DRAWCHECK_APPROVED absolute: the scripts change folder):
//   DRAWCHECK_SPEC=scripts/drawcheck/specs/lw-refused-note.mjs DRAWCHECK_DIST=<build> C379_BUILD=<build> \
//     DRAWCHECK_ORIGIN=http://localhost:4409 DRAWCHECK_APPROVED=<abs>/docs/mock/2026-12-15-lw-refused-note/r5 \
//     DRAWCHECK_DRAWN_ON='claude/msq-s1-guard-340 at f41291f6de' CASES='plain file range tall' \
//     node --import ./scripts/drawcheck/record.mjs <copy>/r5/current.mjs        (then r9/capture.mjs with …/r9)
// The `draw` selectors were corrected on that record: the Placed / Refused line is the drawing's `.bp-placedline` inside
// its clone (`[data-draw409=named]`, several people `[data-draw409=refusals]`), as the build's `bid-placed-line` is the
// line; the tall window draws no Placed line (the drawing opens Mon 9 Feb, which holds no bid), so it has no `placed`.
// Check a build:  node scripts/drawcheck/check.mjs scripts/drawcheck/specs/lw-refused-note.mjs --dist dist --out <folder>
//
// THE WORLD — THE DRAWING'S OWN, THROUGH ITS OWN DOORS (squared with r5/current.mjs and r9/capture.mjs on 16 Dec 26, chat
// 434's helper; walk-scripts.md §10 "Bring the build to the drawing's own world"): the demo world, the clock held at
// 2026-01-05T01:15Z (09:15 in Singapore); every sign-in through the sign-in card then the "Leave War" link (the side menu
// on a phone), Manning folded by its own button and the grid scrolled to Fri 6 Feb as the drawing's `foldManning` and
// `gridTo` do (copied whole below — on a desktop the window's place follows the grid's scroll). Ranger (`bane`, us/us)
// bids by pressing the window's own leave button; Saber (ad/a) refuses on the Approvals page (`appr-refuse`); Piston is
// `pump`. The phone is drawn in WebKit (his iPhone's engine), so every phone state is measured in WebKit (`engine`), as
// record.mjs says a state drawn there must be. Each state's doors, as the drawing's:
//   open / morning / admin / balance — r5's `plain` case: Ranger opens Tue, taps CL and cancels (the drawing's first case of
//     each device takes its warning there), reopens, places LL; Saber refuses on Approvals, opens the day (admin); Ranger
//     opens it (open), taps AM (morning), cancels, reopens, picks a range and taps CL (the calendar pictures; a desktop
//     made 900 tall for them), cancels, reopens and taps CL once (balance) — his CL the demo's, never set.
//   document — r5's `file`: the remark "Wedding" typed in the NEW bid window before bidding, the real invitation attached
//     there (DRAWCHECK_INVITE, default the copy at D:/raptor-work/434/drawrec/wedding-invite.png — the drawing's own file,
//     203 KB). The drawing's phone attached it AFTER the refusal, to the refused bid's own Document — a door the new build
//     no longer has (a refused bid's files are read only, D4115), so the phone attaches it before bidding, as the desktop.
//   all — r5's `range`: Saber first approves Ranger's demo 12–13 Feb bid, then Ranger bids ONE Mon 9 – Wed 11 Feb range
//     through the window; Saber refuses it; Ranger opens Tue.
//   tall-phone — r5's `tall`: Ranger's LL on Tue's PM, refused; he opens Mon 9 Feb, taps AM, picks Mon – Wed, types the
//     long remark, taps Whole day, the window scrolled to its foot.
//   pair — r9's `group`: Saber gives Piston a sign-in, types his CL 0 on Balances, Ranger bids LL on Tue, Saber refuses it on
//     Approvals and opens Ranger's day; Saber drags Piston → Ranger, taps CL, cancels and drags again (CL not pressed).
// A reach that cannot get there returns a sentence (NOT CHECKED), never a stand-in.
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'

const TUE = '2026-02-10', MON = '2026-02-09', WED = '2026-02-11', R = 'bane'
const INVITE = process.env.DRAWCHECK_INVITE || 'D:/raptor-work/434/drawrec/wedding-invite.png'
const T = id => `[data-testid="${id}"]`
const sleep = ms => new Promise(r => setTimeout(r, ms))

// ---------------------------------------------------------------- the drawing's own helpers, copied whole (r5/world.mjs)
async function gridTo(P, who, date) {
  const r = await P.evaluate(({ who, date }) => {
    const cell = document.querySelector(`[data-testid="cell-${who}-${date}"]`)
    if (!cell) return 'no cell'
    let sc = cell.parentElement
    while (sc && sc !== document.body) {
      const cs = getComputedStyle(sc)
      if (sc.scrollWidth > sc.clientWidth + 4 && /(auto|scroll)/.test(cs.overflowX)) break
      sc = sc.parentElement
    }
    if (!sc || sc === document.body) return 'no scroller'
    const row = cell.parentElement
    /* THE PHONE: its grid is drawn zoomed (0.8) with a frozen band of names laid over it, so boxes cannot be compared —
       the scroll is set from the table's own measures instead: the target day's distance from the row's first day,
       scaled by the zoom */
    const zoom = parseFloat(getComputedStyle(row.closest('table')).zoom) || 1
    if (zoom !== 1) {
      const first = [...row.children].find(c => (c.dataset.testid || '').startsWith('cell-'))
      const was0 = sc.style.scrollBehavior
      sc.style.scrollBehavior = 'auto'
      // (measured on the picture: at that scroll the frozen names cover half of the target day, so half a day less)
      sc.scrollLeft = (cell.offsetLeft - first.offsetLeft - cell.offsetWidth / 2) * zoom
      sc.style.scrollBehavior = was0
      return { zoom, scrollLeft: sc.scrollLeft }
    }
    // the names part of the row: its cells that are not day cells (the name, the balance)
    const kids = [...row.children]
    const firstDay = kids.findIndex(c => (c.dataset.testid || '').startsWith('cell-'))
    const names = kids.slice(0, firstDay).filter(c => c.getBoundingClientRect().width > 0)
    const nameRight = () => names.length ? Math.max(...names.map(c => c.getBoundingClientRect().right)) : sc.getBoundingClientRect().left
    const was = sc.style.scrollBehavior
    sc.style.scrollBehavior = 'auto'
    let ratio = 1
    for (let i = 0; i < 6; i++) {
      const d = cell.getBoundingClientRect().left - nameRight()
      if (Math.abs(d) < 1.5) break
      const before = sc.scrollLeft
      sc.scrollLeft = before + d / ratio
      const moved = sc.scrollLeft - before
      const d2 = cell.getBoundingClientRect().left - nameRight()
      if (moved && Math.abs(d - d2) > 0.5) ratio = Math.max(0.2, Math.min(5, (d - d2) / moved))
    }
    sc.style.scrollBehavior = was
    return { nameRight: nameRight(), now: cell.getBoundingClientRect().left }
  }, { who, date })
  await sleep(250)
  return r
}
/* the grid's Manning rows folded by its own button, so the dates sit right over the people */
async function foldManning(P) {
  const btn = P.locator('button', { hasText: 'Manning' }).filter({ visible: true }).first()
  if (!(await btn.count())) return   // a member's grid has no Manning rows
  const was = await btn.getAttribute('aria-expanded').catch(() => null)
  if (was !== 'false') { await btn.click(); await sleep(400) }
}

// ---------------------------------------------------------------- the drawing's doors (r5/current.mjs, r9/capture.mjs)
function doors(p, phone) {
  const item = id => p.getByTestId(id).filter({ visible: true })
  const press = async id => { const e = typeof id === 'string' ? item(id) : id; await (phone ? e.tap() : e.click()) }
  /* a line of Approvals decides only once it has stood where it stands for its split second (D4036, D4796; leavewar/ui/apprmotion.ts), and one a script has just
     scrolled into view has not: scrolled first, then 0.7 s, then pressed */
  const decide = async e => { await e.scrollIntoViewIfNeeded(); await sleep(700); await press(e) }
  const sheet = p.locator('.bidsheet:visible')
  const d = {
    item, press, decide, sheet,
    async sign(admin = false) {
      await p.goto(p.__origin + '/')
      await p.locator('#luser').waitFor()
      await p.fill('#luser', admin ? 'ad' : 'us'); await p.fill('#lpass', admin ? 'a' : 'us')
      await press(p.locator('#loginForm button[type=submit]'))
      await p.waitForSelector('#vWeek .day', { state: 'attached' })
      const link = p.getByText('Leave War', { exact: true }).filter({ visible: true })
      if (!await link.count()) await press(p.locator('#burger'))
      await press(link.first())
      await item('cell-bane-' + TUE).waitFor()
      await sleep(500)
    },
    async grid() { await foldManning(p); await gridTo(p, R, '2026-02-06') },
    async open(date = TUE) { await press('cell-bane-' + date); await item('bid-LL').waitFor(); await sleep(500) },
    async cancel() { await press('bid-cancel'); await sheet.waitFor({ state: 'hidden' }) },
    async attachInvite() {
      if (!existsSync(INVITE)) return 'the drawing\'s invitation file is not at ' + INVITE + ' (set DRAWCHECK_INVITE)'
      const pick = p.waitForEvent('filechooser')
      await press(sheet.locator('.docbtn:visible').first())
      await (await pick).setFiles(INVITE)
      try { await sheet.locator('.docchip .docname:visible, .docbtn.has:visible').first().waitFor({ timeout: 4000 }) }
      catch { return 'the invitation did not show as attached in the new bid window' }
      await sleep(300)
    },
    /** Ranger places his bid through the window's own leave button; Saber refuses it on Approvals; the grid as the drawing's */
    async bidAndRefuse({ first = TUE, pm = false, range = false, remark = '', attach = false, warnFirst = false, dates }) {
      await d.sign(); await d.grid()
      await d.open(first)
      if (warnFirst) { await press('bid-CL'); await item('span-note').waitFor(); await d.cancel(); await d.open(first) }
      if (pm) await press('portion-pm')
      if (range) {
        await press('span-range'); await press('span-day-' + WED)
        if (await item('span-picker').isVisible()) await press('span-range')
      }
      if (remark) await item('bid-remarks').fill(remark)
      if (attach) { const why = await d.attachInvite(); if (why) return why }
      await press('bid-LL')
      await sheet.waitFor({ state: 'hidden' })
      await sleep(400)
      await d.sign(true)
      await press('lw-tab-approvals')
      await item('approvals-page').waitFor()
      const line = item('appr-line-bane').filter({ has: item('appr-dates').filter({ hasText: dates }) })
      const n = await line.count()
      if (n !== 1) return `Approvals listed ${n} lines of Ranger's for ${dates} (the drawing refused exactly one)`
      await decide(line.getByTestId('appr-refuse'))
      await sleep(400)
      await press('lw-tab-grid')
      await d.grid()
    },
    // the drawing's `prepare()`: the keys off whatever holds them before the picture (the runner moves the mouse to 1,1)
    async settle() { await p.evaluate(() => document.activeElement?.blur()); await sleep(150) },
  }
  return d
}
async function begin(page, origin, phone) {
  page.__origin = origin
  page.setDefaultTimeout(10000)
  await page.clock.setFixedTime(new Date('2026-01-05T01:15:00Z'))
  return doors(page, phone)
}

/** r5's `plain` case, to the picture named: admin · open · morning · balance */
async function plain(page, origin, phone, upTo) {
  const d = await begin(page, origin, phone)
  const why = await d.bidAndRefuse({ warnFirst: true, dates: /10 Feb/ }); if (why) return why
  await d.open()                                         // Saber on the refused day (the drawing's `admin` picture)
  if (upTo === 'admin') return d.settle()
  await d.sign(); await d.grid(); await d.open()         // Ranger (`open`)
  if (upTo === 'open') return d.settle()
  await d.press('portion-am'); await sleep(300)          // (`morning`)
  if (upTo === 'morning') return d.settle()
  await d.cancel(); await d.open()
  if (!phone) await page.setViewportSize({ width: 1229, height: 900 })
  await d.press('span-range'); await d.item('span-picker').waitFor(); await sleep(380)
  await d.press('bid-CL'); await sleep(300)
  await d.cancel()
  if (!phone) await page.setViewportSize({ width: 1229, height: 584 })
  await d.open()
  await d.press('bid-CL'); await sleep(300)              // (`balance`)
  return d.settle()
}

/** r9's `group` case: Piston given a sign-in and CL 0, Ranger's LL refused, Piston → Ranger dragged twice */
async function pair(page, origin, phone) {
  const d = await begin(page, origin, phone)
  const p = page
  await d.sign(true)
  const top = p.locator('#topnav a[data-page=admin]:visible')
  if (await top.count()) await d.press(top)
  else { await d.press(p.locator('#burger')); await d.press(p.locator('#drawerNav a[data-page=admin]')) }
  if (!await p.locator('#accFind').isVisible()) await d.press(p.locator('button.adm-cat:visible').filter({ hasText: /Users/ }).first())
  await p.fill('#accFind', 'Piston')
  await d.press(p.locator('.acc-row[data-person=pump] .acc-tap:visible'))
  if (await p.inputValue('#accGiveRole') !== 'main') return 'Admin → Users did not offer Piston a main sign-in'
  await p.fill('#accGiveName', 'piston@example.invalid')
  await d.press(p.locator('#accGive'))
  await p.locator('[data-testid=dot-signin-pump][title="Can sign in"]').first().waitFor()
  await d.sign(true)
  await d.press('lw-tab-balances')
  const cl = d.item('bal-CL-pump'); await cl.waitFor()
  await cl.fill('0'); await cl.press('Enter')
  await d.press('lw-tab-grid'); await d.grid()
  await d.press('cell-pump-' + TUE); await d.item('bid-CL-left').waitFor()
  await d.cancel()
  // Ranger's LL, refused (r9 `refused`): bid in the window, refused on Approvals, Saber opens the day and closes it
  await d.sign(); await d.grid()
  await d.press('cell-bane-' + TUE); await d.item('bid-OL').waitFor()
  await d.press('bid-LL'); await d.sheet.waitFor({ state: 'hidden' })
  await d.sign(true); await d.press('lw-tab-approvals')
  const row = d.item('appr-line-bane').filter({ hasText: /10 Feb/ }); await row.waitFor()
  await d.decide(row.getByTestId('appr-refuse'))
  await d.press('lw-tab-grid'); await d.grid()
  await d.press('cell-bane-' + TUE); await d.item('bid-placed').waitFor(); await sleep(200)
  await d.cancel()
  // the drag (r9 `drag`: the mouse, on the phone too), CL tapped and cancelled, then the drag again
  const drag = async () => {
    const ids = ['pump', R].map(i => 'cell-' + i + '-' + TUE)
    await d.item(ids[0]).evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }))
    await sleep(300)
    const pts = await p.evaluate(ids => ids.map(id => {
      const e = document.querySelector('[data-testid="' + id + '"]'), r = e.getBoundingClientRect()
      const x = r.x + r.width / 2, y = r.y + r.height / 2
      return e.contains(document.elementFromPoint(x, y)) ? { x, y } : null
    }), ids)
    if (!pts[0] || !pts[1]) return 'the grid covered Piston\'s or Ranger\'s Tuesday'
    const [a, b] = pts
    await p.mouse.move(a.x, a.y); await p.mouse.down()
    await p.mouse.move(a.x + 6, a.y)
    await p.mouse.move(b.x, b.y, { steps: 6 })
    await p.mouse.up()
    await d.item('select-sheet').waitFor()
    await sleep(450)
  }
  let why = await drag(); if (why) return why
  await d.press('sel-CL'); await sleep(300)
  await d.press('sel-cancel'); await d.sheet.waitFor({ state: 'hidden' })
  why = await drag(); if (why) return why
  return d.settle()
}

const P = (name, label, draw, build, check, more = {}) => ({ name, label, draw, build, check, ...more })
const SHEET = '.bidsheet'
const dayParts = (note = T('bid-refused-note')) => [
  P('window', 'the bid window', SHEET, SHEET, ['place', 'size', 'fill', 'edge']),
  P('placed', 'the Placed / Refused line, led by its leave', `${SHEET} [data-draw409=named] .bp-placedline`, `${SHEET} ${T('bid-placed-line')}`, ['place', 'size', 'text', 'colour'], { rel: 'window' }),
  P('rmk', 'the Remarks · till · Document row', `${SHEET} [data-draw409=draft], ${SHEET} ${T('bid-rmk-row')}`, `${SHEET} ${T('bid-rmk-row')}`, ['place', 'size'], { rel: 'window' }),
  P('note', 'the note, directly above Duration', `${SHEET} .note.warn`, `${SHEET} ${note}`, ['place', 'size', 'text', 'colour'], { rel: 'window' }),
  P('dur', 'the Duration row', `${SHEET} .bp-dur`, `${SHEET} .bp-dur`, ['place', 'size'], { rel: 'window' }),
  P('ll', 'the LL button', `${SHEET} ${T('bid-LL')}`, `${SHEET} ${T('bid-LL')}`, ['place', 'size', 'fill', 'edge'], { rel: 'window' }),
]
const quietPart = P('quiet', 'the refused bid’s remark and files, read only', `${SHEET} [data-draw409=old]`, `${SHEET} ${T('bid-refused-words')}`, ['place', 'size', 'text', 'colour'], { rel: 'window' })
const groupParts = [
  P('window', 'the several-people window', SHEET, SHEET, ['place', 'size', 'fill', 'edge']),
  P('placed', 'the refused bid’s line, the name first', `${SHEET} [data-draw409=refusals] .bp-placedline`, `${SHEET} ${T('bid-placed-line')}`, ['place', 'size', 'text', 'colour'], { rel: 'window' }),
  P('note', 'the note, directly above Duration', `${SHEET} .note.warn`, `${SHEET} .note.warn`, ['place', 'size', 'text', 'colour'], { rel: 'window' }),
  P('dur', 'the Duration row', `${SHEET} .bp-dur`, `${SHEET} .bp-dur`, ['place', 'size'], { rel: 'window' }),
  P('ll', 'the LL button', `${SHEET} ${T('sel-LL')}`, `${SHEET} ${T('sel-LL')}`, ['place', 'size', 'fill', 'edge'], { rel: 'window' }),
]

// the phone drawn in WebKit (r5 and r9: `phone ? webkit.launch() : chromium.launch()`), so measured in WebKit
const both = (id, title, script, shot, reach, parts) => [true, false].map(phone => ({
  id: `${id}-${phone ? 'phone' : 'desk'}`, title: `${title}, ${phone ? 'his iPhone' : 'desktop'}`, phone,
  ...(phone ? { engine: 'webkit' } : {}),
  drawing: { script, shot: `${shot}-${phone ? 'phone' : 'desktop'}` },
  reach: (page, { origin }) => reach(page, origin, phone), parts,
}))
const R5 = 'docs/mock/2026-12-15-lw-refused-note/r5/current.mjs'
const R9 = 'docs/mock/2026-12-15-lw-refused-note/r9/capture.mjs'

export default {
  name: 'Leave War — the note about a refused bid',
  slug: 'lw-refused-note',
  records: fileURLToPath(new URL('../../../docs/mock/2026-12-15-lw-refused-note/drawcheck/', import.meta.url)),
  states: [
    ...both('open', 'A member on his refused LL, Whole day', R5, 'now-open-standard', (page, origin, phone) => plain(page, origin, phone, 'open'), dayParts()),
    ...both('morning', 'A member, AM lit over a refused whole day', R5, 'now-morning-standard', (page, origin, phone) => plain(page, origin, phone, 'morning'), dayParts()),
    ...both('admin', 'An admin on Ranger’s refused LL', R5, 'now-admin-standard', (page, origin, phone) => plain(page, origin, phone, 'admin'), dayParts()),
    ...both('document', 'A refused LL with a remark: the quiet line, the boxes empty', R5, 'now-document-one', async (page, origin, phone) => {
      const d = await begin(page, origin, phone)
      const why = await d.bidAndRefuse({ remark: 'Wedding', attach: true, dates: /10 Feb/ }); if (why) return why
      await d.sign(); await d.grid(); await d.open()
      // the drawing waited for the save notes to fade before its picture
      await page.waitForFunction(() => { const t = document.getElementById('toastEl'); return !t || Number(getComputedStyle(t).opacity) === 0 }).catch(() => {})
      return d.settle()
    }, [...dayParts(), quietPart]),
    ...both('all', 'A refused leave of three days, All 3 days', R5, 'now-all-standard', async (page, origin, phone) => {
      const d = await begin(page, origin, phone)
      await d.sign(true)
      await d.press('lw-tab-approvals'); await d.item('approvals-page').waitFor()
      const adjacent = d.item('appr-line-bane').filter({ hasText: /12.*13 Feb/ })
      if (await adjacent.count() !== 1) return 'Approvals did not list Ranger\'s demo 12–13 Feb bid, which the drawing approved first'
      await d.decide(adjacent.getByTestId('appr-approve')); await sleep(500)
      await d.press('lw-tab-grid')
      const why = await d.bidAndRefuse({ first: MON, range: true, dates: /9.*11 Feb/ }); if (why) return why
      await d.sign(); await d.grid(); await d.open()
      return d.settle()
    }, dayParts()),
    ...both('balance', 'Below zero and a refused bid: the one combined line', R5, 'now-balance-A', (page, origin, phone) => plain(page, origin, phone, 'balance'), dayParts(T('span-note'))),
    {
      id: 'tall-phone', title: 'A window at its full height: the note scrolls the contents up, his iPhone', phone: true, engine: 'webkit',
      drawing: { script: R5, shot: 'now-tall-full-phone' },
      async reach(page, { origin }) {
        const d = await begin(page, origin, true)
        const why = await d.bidAndRefuse({ pm: true, dates: /10 Feb/ }); if (why) return why
        await d.sign(); await d.grid(); await d.open()
        // r5 `tallSetup`, then `tall`
        await d.cancel(); await d.open(MON)
        await d.press('portion-am')
        await d.press('span-range'); await d.press('span-day-' + WED)
        if (!await d.item('span-picker').isVisible()) await d.press('span-range')
        await sleep(450)
        await d.item('bid-remarks').fill('Family wedding in town. I need to collect my parents, take them to the ceremony and help them get home afterwards. I can swap my Friday duty and cover next weekend.')
        await d.item('bid-remarks').blur(); await sleep(350)
        await d.press('portion-full')
        await d.settle()
        await d.sheet.evaluate(e => { e.scrollTop = e.scrollHeight })
        await sleep(350)
      },
      // the drawing's tall window is Mon 9 Feb, which holds no bid: it draws no Placed / Refused line (the record, 16 Dec 26)
      parts: dayParts().filter(p => p.name !== 'placed'),
    },
    ...both('pair', 'Two people picked, one refused bid', R9, 'now-pair', pair, groupParts),
  ],
}
