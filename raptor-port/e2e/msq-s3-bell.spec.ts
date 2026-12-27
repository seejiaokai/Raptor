/* THE BELL'S SQUADRON NUMBERS IN A REAL BROWSER — the bell section's step BL5 ([MSQ-S3-BELL]; Build 1's plan §21.3, its V8
   part, and the e2e halves of V22 and V38/V43: docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.5, §19.13).
   His rulings held: D2624 (whenever the bell shows more than one squadron, every line of a squadron wears its number,
   his home's too; with one squadron shown, none), D2628 (the number first, in one column), D2638 (in its squadron's
   colour, as its Show button; the unread dot stays the app's blue), D2319 (his own account's lines wear none and keep
   the place), D2652 N1 a / D2654 E6 (a man of another squadron wears his home number after his name). The approved
   drawings: docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3d-d-both-crop.png, e3d-p-both-crop.png (Saber, three on),
   e3d2-d-both-read-crop.png (two lines read), e3h-d-bell-crop.png, e3h-p-bell-crop.png (Hunter's own account line).
   Why a browser test: jsdom lays nothing out and reads no stylesheet, so whether the numbers and the names really stand
   in one column, how far apart, and what colour the stylesheet paints cannot be held in Vitest (ui/msq-s3-bell.test.tsx
   and ui/msq-s3-colours.test.tsx hold the markup and the values handed in). Seen FAILING on the build before step BL1
   (the number after the name, grey) — chat 324, 8 Dec 26 — and passing on the bell as built.
   THE WORLD, every line raised by a person's press, as the drawings' were: Saber (master admin, home 142) makes 150 on
   Admin → Squadrons, its first admin Kestrel · 149, and files a Duty for Hunter on 142; Kestrel (149's admin) gives
   Hunter Plan of 149 on Admin → Users; Hunter files a Duty for Saber on 142. So Saber's bell holds a 142 line ("You
   were added · Hunter") and a 149 line ("Given Plan of 149 · Kestrel", about Hunter, 142's man), and Hunter's bell a 142
   line and his own account's line. No 150 line in THIS world, so here 150's colour is held on its Show button. (Chat
   324 wrote that no 150 line could be raised by presses; that was wrong — chat 326, 8 Dec 26: a squadron's holiday on a
   day where one of its men has an input, its OIL list left with "Later", gives its admins "1 input needs an OIL answer",
   the drawing's own way. The drawing check's part list, scripts/drawcheck/specs/msq-s3-bell.mjs, raises 142's, 149's
   and 150's that way and holds each line's number, colour and place at both sizes.) Saber also makes 1500, which no
   line reaches, to hold that a squadron switched on with no line adds nothing to the column.
   A NARROWER NUMBER IN THE WIDER COLUMN (chat 327, 9 Dec 26; chat 324's test read, its 1b): 142 and 149 are as wide as
   each other in the PC's font, so one test goes further — Saber makes a fifth squadron with a two-digit number, 15, adds
   Gull to it, files him a Duty on one day and makes that day 15's public holiday, its OIL list left with "Later" (the
   part list's way), so his bell holds a 15 line; that "15" must stand centred in a column as wide as "142", its box
   filling the column — the text itself measured, not only its box. 1500 stays a squadron with no line, so the column
   is still never as wide as "1500". That world is made at a desktop's size in both runs (the presses are a desktop's).
   Not held here, said plainly: the phone run is a phone-sized window at scale 1, not his iPhone's scale or touch (the
   house pattern of the section's other browser files); and the figures against the approved drawings — the drawing
   check's part list. */
import { expect, test, type Page } from '@playwright/test'

const SIZES = [
  { name: 'desktop', width: 1536, height: 864 },
  { name: 'phone', width: 402, height: 874 },
]
/* the starting colours (state/sqncolour.ts — the drawing's own: 142 orange #F28C28, 149 gold #D4AF37, 150 blue
   #3B82F6) and the app's blue of the unread dot (#3BC6E8) */
const START: Record<string, string> = { '142': 'rgb(242, 140, 40)', '149': 'rgb(212, 175, 55)', '150': 'rgb(59, 130, 246)' }
const DOT_BLUE = 'rgb(59, 198, 232)'
/* the recipe (D2638, the drawing's): the number and its edge in the colour, the edge at .6, the fill at .16 */
const rgba = (rgb: string, a: number) => rgb.replace('rgb(', 'rgba(').replace(')', `, ${a})`)
const LIST = '[data-testid="bell-list"]'

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
async function signIn(page: Page, u: string, p: string) {
  await page.waitForSelector('#luser', { state: 'visible' })
  await page.fill('#luser', u)
  await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
}
/* Logout reloads the page: nothing still saving is lost, so wait for "Saving…" to go first */
async function signOut(page: Page) {
  await page.waitForFunction(() => ![...document.querySelectorAll('.savestat')].some(e => e.textContent === 'Saving…'))
  await page.keyboard.press('Escape')
  if (await page.locator('#logout').isVisible()) await page.click('#logout')
  else { await page.click('#burger'); await page.locator('#drawerLogout').click() }
  await page.waitForSelector('#luser', { state: 'visible' })
}
async function go(page: Page, name: string) {
  const top = page.locator(`#topnav a[data-page="${name}"]`)
  if (await top.isVisible()) await top.click()
  else { await page.click('#burger'); await page.locator(`#drawerNav a[data-page="${name}"]`).click() }
  await page.waitForFunction(n => (window as unknown as { CURPAGE?: string }).CURPAGE === n, name)
}
async function category(page: Page, name: string) {
  await go(page, 'admin')
  const back = page.locator('#page-admin .adm-back').locator('visible=true')
  if (await back.count()) await back.first().click()
  await page.locator('#page-admin button.adm-cat', { hasText: new RegExp('^\\s*' + name) }).locator('visible=true').first().click()
}
/* a Duty for `who` on a day of the Inputs month (its third-last), by its "+" — as a person files one; the day it stands
   on is returned. A question the save raises ("No document", a plain OK) is answered as the part list answers it */
async function fileDuty(page: Page, who: string) {
  await go(page, 'inputs')
  const days = await page.evaluate(() => [...document.querySelectorAll('[data-icday]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e as HTMLElement).dataset.icday!))
  const iso = days[days.length - 3]
  await page.locator(`[data-icday="${iso}"]`).click()
  await page.click('#icPopAdd')
  const opt = await page.evaluate(w => ([...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent?.trim() === w) as HTMLOptionElement | undefined)?.value, who)
  expect(opt, `${who} is offered on the input form`).toBeTruthy()
  await page.locator('#inpEditPerson').selectOption(opt!)
  await page.locator('#inpEditType').selectOption('Duty')
  await page.click('#inpEditSave')
  await wait(600)
  for (let i = 0; i < 3; i++) {
    const nd = page.locator('button', { hasText: /^No document$/ }).locator('visible=true')
    if (await nd.count()) await nd.first().click()
    if (await page.locator('#dlgOk').isVisible()) await page.click('#dlgOk')
  }
  if (await page.locator('.floatwin.inpedwin .win-x').isVisible()) await page.click('.floatwin.inpedwin .win-x')
  await page.waitForFunction(() => ![...document.querySelectorAll('.savestat')].some(e => e.textContent === 'Saving…'))
  return iso
}

async function makeWorld(page: Page) {
  await page.goto('/')
  await signIn(page, 'ad', 'a')                                      // Saber
  await category(page, 'Squadrons')
  await page.click('#sqNew')
  await page.fill('#sqNewNum', '150')
  await page.locator('#sqNewAdmin').selectOption({ label: 'Kestrel · 149' })
  await page.click('#sqNewSave')
  await expect(page.locator('#sqNew')).toBeVisible()
  /* a fourth squadron with a wider number (four digits) and no line: switched on, it must add nothing to the column —
     the column is as wide as the widest number the LINES wear (ui/topbits.tsx bellMarks), so "1500" stays out of it */
  await page.click('#sqNew')
  await page.fill('#sqNewNum', '1500')
  await page.locator('#sqNewAdmin').selectOption({ label: 'Kestrel · 149' })
  await page.click('#sqNewSave')
  await expect(page.locator('#sqNew')).toBeVisible()
  await fileDuty(page, 'Hunter')
  await signOut(page)
  await signIn(page, 'ad9', 'a9')                                    // Kestrel
  await category(page, 'Users')
  await page.fill('#accFind', 'Hunter')
  await page.locator('.acc-row[data-person]').filter({ hasText: /^\s*Hunter/ }).locator('.acc-tap').first().click()
  await page.locator('[data-testid="acc-sq"] [aria-label="Access to 149"] button[data-line="plan"]').click()
  await page.click('#accEdSave')
  await signOut(page)
  await signIn(page, 'ad2', 'a2')                                    // Hunter
  await fileDuty(page, 'Saber')
  await signOut(page)
}

/* the squadron in view, by the top bar's "142 ▾" — for a master admin every page follows it (D2197, D2201) */
async function pick(page: Page, num: string) {
  await page.click('#sqnMenuBtn')
  await page.locator('#sqnMenu .sqm-row').filter({ has: page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first().click()
  await expect(page.locator('#sqnMenuBtn')).toContainText(num)
}
/* that day of the Inputs month made a public holiday on the squadron in view, as the drawing check's part list does
   (scripts/drawcheck/specs/msq-s3-bell.mjs addHoliday): its OIL list left with "Later", so the squadron's admins get
   "1 input needs an OIL answer" */
async function addHoliday(page: Page, name: string, iso: string) {
  await go(page, 'inputs')
  await page.click('#inGear')
  await page.click('[data-testid="iset-days"]')
  const tab = page.locator('[data-testid="days-tab-holidays"]').locator('visible=true')
  if (await tab.count()) await tab.click()
  await page.locator('[data-testid="hol-add"]').locator('visible=true').first().click()
  await page.locator('[data-testid="hol-name"]').locator('visible=true').first().fill(name)
  const day = page.locator(`[data-testid="hol-dates"] [data-iso="${iso}"]`).first()
  for (let i = 0; i < 14 && !(await day.count()); i++) {
    await page.locator('[data-testid="hol-dates"] button[aria-label^="Next"]').first().click()
    await wait(250)
  }
  await day.click()
  await page.locator('[data-testid="hol-save"]').locator('visible=true').first().click()
  await page.locator('[data-testid="odl-later"]').locator('visible=true').click()
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await wait(250) }
  await page.waitForFunction(() => ![...document.querySelectorAll('.savestat')].some(e => e.textContent === 'Saving…'))
}
/* the fifth squadron, 15 (its first admin Kestrel · 149, as 150's and 1500's), Gull its pilot, a Duty for him on the
   day Saber filed Hunter's and that day 15's holiday — every step a press, at a desktop's size */
async function makeFifteen(page: Page) {
  const size = page.viewportSize()!
  await page.setViewportSize({ width: 1536, height: 864 })
  await signIn(page, 'ad', 'a')                                      // Saber
  await category(page, 'Squadrons')
  await page.click('#sqNew')
  await page.fill('#sqNewNum', '15')
  await page.locator('#sqNewAdmin').selectOption({ label: 'Kestrel · 149' })
  await page.click('#sqNewSave')
  await expect(page.locator('#sqNew')).toBeVisible()
  await pick(page, '15')
  await category(page, 'Users')
  await page.click('#accAddOpen')
  await page.fill('#accAddCs', 'Gull')
  await page.fill('#accAddIni', 'GL')
  await page.selectOption('#accAddSeat', { label: 'Pilot' })
  const cat = await page.evaluate(() => [...(document.querySelector('#accAddCat') as HTMLSelectElement).options].map(o => o.value).find(v => v && !/pick/i.test(v)))
  await page.selectOption('#accAddCat', cat!)
  await page.click('#accAdd')
  await expect(page.locator('.acc-row[data-person]').filter({ hasText: /^\s*Gull/ }).first()).toBeVisible()
  const iso = await fileDuty(page, 'Gull')
  await addHoliday(page, 'Holiday 15', iso)
  await pick(page, '142')
  await page.setViewportSize(size)
}

async function openBell(page: Page) {
  const bell = page.locator('#notifyBell, #sbBell').locator('visible=true').first()
  await bell.click()
  await expect(page.locator(LIST)).toBeVisible()
  await expect(page.locator(`${LIST} .bl-line`).first()).toBeVisible()
}
async function show(page: Page, want: Record<string, boolean>) {
  for (const [n, on] of Object.entries(want)) {
    const b = page.locator(`${LIST} [data-testid="bell-show"] button`, { hasText: new RegExp('^' + n + '$') })
    if (((await b.getAttribute('aria-pressed')) === 'true') !== on) await b.click()
    await expect(b).toHaveAttribute('aria-pressed', String(on))
  }
  await page.mouse.move(1, 1)                                         // nothing read while hovered
}
/* the column's checks, the same on every line that has one: the unseen stack holds every number the list's lines wear,
   once ("the numbers that column shows in this list" — ui/topbits.tsx bellMarks; a squadron switched on with no line
   adds nothing), hidden, in the column's one cell, the column exactly as wide as the widest of them and one box tall, on
   the name's row */
function columnHolds(l: Awaited<ReturnType<typeof readBell>>['lines'][number], worn: string[], boxH: number) {
  expect(l.sqw.map(s => s.t).sort(), `"${l.words}": the column stacks every number the lines wear`).toEqual([...worn].sort())
  for (const s of l.sqw) {
    expect(s.vis, `"${l.words}": the stacked ${s.t} is unseen`).toBe('hidden')
    expect(Math.abs(s.left - l.col!.left)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(s.top - l.col!.top)).toBeLessThanOrEqual(0.5)
  }
  // as wide as the widest NEEDS — never the box widths alone, which stretch to the column whatever it is (chat 327)
  expect(Math.abs(l.col!.w - Math.max(...l.sqw.map(s => s.own))), `"${l.words}": as wide as the widest`).toBeLessThanOrEqual(0.5)
  expect(Math.abs(l.col!.h - boxH), `"${l.words}": the column one box tall`).toBeLessThanOrEqual(0.5)
  const nameMid = (l.name!.top + l.name!.bottom) / 2, colMid = (l.col!.top + l.col!.bottom) / 2
  // within 4px: the small box sits on the bold name's baseline (2.2px off centre as built and as drawn); a stack that
  // lost its one cell drops the shown number a whole box (13px) or more
  expect(Math.abs(colMid - nameMid), `"${l.words}": the column on the name's row`).toBeLessThanOrEqual(4)
}
/* every drawn line, measured as the person sees it: the dot, the number in the first column (or none), the name, the
   number after the name (or none), each with its PAINTED colour; the Show buttons' colours */
const readBell = (page: Page) => page.evaluate(L => {
  const list = document.querySelector(L)!, lr = list.getBoundingClientRect()
  const box = (e: Element | null) => {
    if (!e) return null
    const r = e.getBoundingClientRect(); if (r.width < 1) return null
    const s = getComputedStyle(e)
    return { t: (e.textContent || '').trim(), left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height, color: s.color, bg: s.backgroundColor, edge: s.borderTopColor }
  }
  const lines = [...list.querySelectorAll('.bl-line')].filter(l => l.getBoundingClientRect().height > 0).map(l => {
    const col = l.querySelector('.bl-col'), name = l.querySelector('.bl-name')
    const after = name?.nextElementSibling?.classList.contains('bl-sqn') ? name.nextElementSibling : null
    const title = name?.parentElement as HTMLElement | null
    /* the shown number's own letters, as painted — not its box, which fills the column whatever the text does */
    const shown = col?.querySelector('.bl-sqn:not(.bl-sqw)')
    let ink: { left: number; right: number } | null = null
    if (shown) { const rg = document.createRange(); rg.selectNodeContents(shown); const r = rg.getBoundingClientRect(); if (r.width > 0) ink = { left: r.left, right: r.right } }
    return {
      ink,
      words: [...l.querySelectorAll('.bl-name, .bl-day, .bl-what')].map(e => (e.textContent || '').trim()).join(' / '),
      unread: l.classList.contains('unread'),
      /* the title row (number, name, day) spills past its own box? */
      spills: title ? title.scrollWidth > title.clientWidth + 1 : false,
      opacity: [l, ...l.querySelectorAll('.bl-sqn')].map(e => getComputedStyle(e).opacity),
      dot: box(l.querySelector('.bl-dot')), col: box(col), num: box(col?.querySelector('.bl-sqn:not(.bl-sqw)') ?? null),
      /* the column's unseen stack: every shown number once, sizing the column alike on every line */
      /* each box stretches to the column (one grid cell), so its own width is the column's: `own` is the width the
         number needs — its letters as laid out plus its padding and edges (chat 327) */
      sqw: [...(col?.querySelectorAll('.bl-sqw') ?? [])].map(e => {
        const r = e.getBoundingClientRect(), s = getComputedStyle(e), rg = document.createRange(); rg.selectNodeContents(e)
        const own = rg.getBoundingClientRect().width + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) + parseFloat(s.borderLeftWidth) + parseFloat(s.borderRightWidth)
        return { t: (e.textContent || '').trim(), left: r.left, top: r.top, w: r.width, own, vis: s.visibility }
      }),
      name: box(name), after: box(after),
    }
  })
  const showBtns = [...list.querySelectorAll('[data-testid="bell-show"] button')].map(b => { const s = getComputedStyle(b); return { t: (b.textContent || '').trim(), on: b.getAttribute('aria-pressed') === 'true', color: s.color, bg: s.backgroundColor, edge: s.borderTopColor } })
  return { lines, show: showBtns, listLeft: lr.left, listRight: lr.right }
}, LIST)

for (const size of SIZES) {
  test.describe(`the bell's squadron numbers (${size.name})`, () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(120_000)
      await page.setViewportSize({ width: size.width, height: size.height })
      await makeWorld(page)
    })

    test('D2624, D2628, D2638: Saber with 142, 149, 150 and 1500 on — every line\'s number first, in one column as wide as the widest, in its Show button\'s colour and recipe, read or unread; the names in one column 7px after it; the dot blue', async ({ page }) => {
      await signIn(page, 'ad', 'a')
      await openBell(page)
      const ON = ['142', '149', '150', '1500']
      await show(page, Object.fromEntries(ON.map(n => [n, true])))
      const b = await readBell(page)
      // the two lines raised by presses: Hunter's Duty for Saber (142), Kestrel's Plan of 149 for Hunter (149)
      expect(b.lines.some(l => l.num?.t === '142' && /^Duty \/ .* \/ You were added · Hunter$/.test(l.words)), 'the 142 line Hunter raised').toBe(true)
      expect(b.lines.some(l => l.num?.t === '149'), 'a 149 line').toBe(true)
      const worn = [...new Set(b.lines.map(l => l.num?.t).filter((t): t is string => !!t))]
      expect(worn.sort()).toEqual(['142', '149'])
      expect(b.lines.some(l => l.unread), 'an unread line, for the dot').toBe(true)
      // every Show button of the three drawn squadrons in its colour, by the recipe (150's held here: it has no line)
      for (const n of ['142', '149', '150']) {
        const s = b.show.find(x => x.t === n)!
        expect(s.color, `the ${n} Show button`).toBe(START[n])
        expect(s.edge).toBe(rgba(START[n], 0.6))
        expect(s.bg).toBe(rgba(START[n], 0.16))
      }
      const check = (r: Awaited<ReturnType<typeof readBell>>) => {
        for (const l of r.lines) {
          expect(l.num, `"${l.words}" wears its number first`).not.toBeNull()
          // first on the line: after the unread dot's place, before the name, the name 7px after the column
          if (l.dot) expect(l.num!.left).toBeGreaterThanOrEqual(l.dot.right)
          expect(l.num!.right).toBeLessThanOrEqual(l.name!.left)
          expect(Math.abs(l.name!.left - l.col!.right - 7), `"${l.words}": the name 7px after the column`).toBeLessThanOrEqual(0.5)
          // the colour: its Show button's, the squadron's start; the edge at .6, the fill at .16
          const btn = r.show.find(s => s.t === l.num!.t)!
          expect(l.num!.color).toBe(btn.color)
          expect(l.num!.color).toBe(START[l.num!.t])
          expect(l.num!.edge).toBe(rgba(START[l.num!.t], 0.6))
          expect(l.num!.bg).toBe(rgba(START[l.num!.t], 0.16))
          // the column: the unseen stack of the numbers worn (never 1500's, which has no line), one box tall, on the
          // name's row; the number centred in it
          columnHolds(l, worn, l.num!.h)
          expect(Math.abs((l.num!.left + l.num!.right) / 2 - (l.col!.left + l.col!.right) / 2)).toBeLessThanOrEqual(0.5)
          // the title row never spills past its box, nothing faded
          expect(l.spills, `"${l.words}" spills`).toBe(false)
          expect(l.opacity.every(o => o === '1'), `"${l.words}" faded`).toBe(true)
        }
        // ONE column on every line. (The numbers worn here, 142 and 149, are as wide as each other in the PC's font, so
        // "as wide as the widest" rests on the stack's checks above, not on a narrower number seen standing wider —
        // this world raises no line of a squadron with a number of another length; one can be, by a holiday: see the
        // header.)
        const cols = r.lines.map(l => l.col!.left), names = r.lines.map(l => l.name!.left)
        expect(Math.max(...cols) - Math.min(...cols)).toBeLessThanOrEqual(0.5)
        expect(Math.max(...names) - Math.min(...names)).toBeLessThanOrEqual(0.5)
        // a man of another squadron than the line's wears his home number after his name, by the same recipe, on his row
        const plan149 = r.lines.find(l => l.num!.t === '149')!
        expect(plan149.words).toMatch(/^Hunter \/ .* \/ Given Plan of 149/)
        expect(plan149.after?.t).toBe('142')
        expect(plan149.after!.color).toBe(START['142'])
        expect(plan149.after!.edge).toBe(rgba(START['142'], 0.6))
        expect(plan149.after!.bg).toBe(rgba(START['142'], 0.16))
        expect(plan149.after!.left).toBeGreaterThan(plan149.name!.right)
        expect(Math.abs((plan149.after!.top + plan149.after!.bottom) / 2 - (plan149.name!.top + plan149.name!.bottom) / 2)).toBeLessThanOrEqual(4)
        // no other line wears a number after its name
        for (const l of r.lines) if (l !== plan149) expect(l.after, `"${l.words}" wears no home number`).toBeNull()
      }
      check(b)
      for (const l of b.lines) if (l.unread) expect(l.dot!.bg).toBe(DOT_BLUE)
      // read (e3d2): "Mark all read" — every number keeps its colour and recipe, nothing faded, no blue dot
      await page.click(`${LIST} [data-testid="bell-markall"]`)
      await expect(page.locator(`${LIST} .bl-line.unread`)).toHaveCount(0)
      const r = await readBell(page)
      expect(r.lines.length).toBe(b.lines.length)
      check(r)
      for (const l of r.lines) expect(l.dot === null || l.dot.bg !== DOT_BLUE, `"${l.words}": no unread dot once read`).toBe(true)
    })

    test('D2628: a narrower number (15) stands centred in a column as wide as 142, its box filling the column; 1500, with no line, still adds nothing', async ({ page }) => {
      test.setTimeout(240_000)
      await makeFifteen(page)
      await openBell(page)
      await show(page, { '142': true, '149': true, '15': true, '1500': true, '150': false })
      const b = await readBell(page)
      const worn = [...new Set(b.lines.map(l => l.num?.t).filter((t): t is string => !!t))].sort()
      expect(worn, 'lines of 142, 149 and 15 — and none of 1500').toEqual(['142', '149', '15'])
      const fifteen = b.lines.find(l => l.num?.t === '15')!
      expect(fifteen.words).toMatch(/^Holiday 15 \//)
      // the test proves something only if "15" really needs less room than "142": the width its unseen twin in the
      // stack needs, at least 2px less
      const own15 = fifteen.sqw.find(s => s.t === '15')!.own, own142 = fifteen.sqw.find(s => s.t === '142')!.own
      expect(own142 - own15, '"15" is narrower than "142" in this font').toBeGreaterThanOrEqual(2)
      for (const l of b.lines) {
        // the stack holds 142, 149 and 15 and never 1500, the column as wide as the widest of them
        columnHolds(l, worn, l.num!.h)
        // the shown box fills the column, and its letters stand centred in it
        expect(Math.abs(l.num!.w - l.col!.w), `"${l.words}": the number's box fills the column`).toBeLessThanOrEqual(0.5)
        expect(l.ink, `"${l.words}": its number painted`).not.toBeNull()
        const inkMid = (l.ink!.left + l.ink!.right) / 2, colMid = (l.col!.left + l.col!.right) / 2
        expect(Math.abs(inkMid - colMid), `"${l.words}": "${l.num!.t}" centred in the column`).toBeLessThanOrEqual(0.5)
        // the colour its Show button's
        expect(l.num!.color).toBe(b.show.find(s => s.t === l.num!.t)!.color)
        expect(l.spills, `"${l.words}" spills`).toBe(false)
      }
      // one column, one names' column, the 15 line with the others
      const cols = b.lines.map(l => l.col!.left), names = b.lines.map(l => l.name!.left)
      expect(Math.max(...cols) - Math.min(...cols)).toBeLessThanOrEqual(0.5)
      expect(Math.max(...names) - Math.min(...names)).toBeLessThanOrEqual(0.5)
      // the "15" letters narrower than the column, with room either side
      expect(fifteen.ink!.left - fifteen.col!.left).toBeGreaterThan(1)
      expect(fifteen.col!.right - fifteen.ink!.right).toBeGreaterThan(1)
    })

    test('D2624: one squadron switched on — no number, no column, no home number; the names where the line starts', async ({ page }) => {
      await signIn(page, 'ad', 'a')
      await openBell(page)
      await show(page, { '149': true, '150': false, '1500': false })
      await show(page, { '142': false })
      const b = await readBell(page)
      expect(b.show.filter(s => s.on).map(s => s.t)).toEqual(['149'])
      expect(b.lines.length).toBeGreaterThan(0)
      for (const l of b.lines) {
        expect(l.col, `"${l.words}" draws no column`).toBeNull()
        expect(l.num).toBeNull()
        expect(l.after, `"${l.words}" wears no home number`).toBeNull()
        // no empty column either: the name stands close after the dot (a column would put it a number box and 7px on)
        expect(l.name!.left - l.dot!.right).toBeLessThan(20)
      }
      // the one button switched on keeps the app's own look: no squadron colour on it
      const on = b.show.find(s => s.on)!
      expect(on.color).not.toBe(START['149'])
    })

    test('D2319: Hunter (142 and 149 on) — his own account\'s line keeps the column\'s place empty, its name with the others\'', async ({ page }) => {
      await signIn(page, 'ad2', 'a2')
      await openBell(page)
      await show(page, { '142': true, '149': true })
      const b = await readBell(page)
      // his Show row: his home and his Plan squadron only — 150 and 1500 never reach him
      expect(b.show.map(s => s.t)).toEqual(['142', '149'])
      const own = b.lines.filter(l => /Given Plan of/.test(l.words))
      const numbered = b.lines.filter(l => l.num)
      expect(own.length, 'his own account\'s lines').toBeGreaterThan(0)
      expect(numbered.map(l => l.num!.t), 'the 142 line Saber raised').toContain('142')
      // his lines wear 142 only (his 149 line is his own account's): the stack holds that, his own line's too
      const worn = [...new Set(numbered.map(l => l.num!.t))]
      expect(worn).toEqual(['142'])
      for (const l of [...own, ...numbered]) columnHolds(l, worn, numbered[0].num!.h)
      for (const l of own) {
        expect(l.num, `"${l.words}" wears no number`).toBeNull()
        expect(l.after, `"${l.words}" wears no home number`).toBeNull()
        expect(Math.abs(l.col!.w - numbered[0].col!.w)).toBeLessThanOrEqual(0.5)
        expect(Math.abs(l.name!.left - numbered[0].name!.left)).toBeLessThanOrEqual(0.5)
      }
      for (const l of numbered) {
        expect(l.num!.color).toBe(START[l.num!.t])
        expect(l.num!.bg).toBe(rgba(START[l.num!.t], 0.16))
      }
    })
  })
}
