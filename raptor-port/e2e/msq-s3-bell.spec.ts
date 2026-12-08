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
   line and his own account's line. No 150 line: only 150's own admins or a master admin may give Plan of 150, 150 has
   nobody with a sign-in, and a man is never told of his own change — so 150's colour is held on its Show button. */
import { expect, test, type Page } from '@playwright/test'

const SIZES = [
  { name: 'desktop', width: 1536, height: 864 },
  { name: 'phone', width: 402, height: 874 },
]
/* the starting colours (state/sqncolour.ts — the drawing's own: 142 orange #F28C28, 149 gold #D4AF37, 150 blue
   #3B82F6) and the app's blue of the unread dot (#3BC6E8) */
const START: Record<string, string> = { '142': 'rgb(242, 140, 40)', '149': 'rgb(212, 175, 55)', '150': 'rgb(59, 130, 246)' }
const DOT_BLUE = 'rgb(59, 198, 232)'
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
/* a Duty for `who` on a day of the Inputs month, by its "+" — as a person files one */
async function fileDuty(page: Page, who: string) {
  await go(page, 'inputs')
  const days = await page.evaluate(() => [...document.querySelectorAll('[data-icday]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e as HTMLElement).dataset.icday!))
  await page.locator(`[data-icday="${days[days.length - 3]}"]`).click()
  await page.click('#icPopAdd')
  const opt = await page.evaluate(w => ([...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent?.trim() === w) as HTMLOptionElement | undefined)?.value, who)
  expect(opt, `${who} is offered on the input form`).toBeTruthy()
  await page.locator('#inpEditPerson').selectOption(opt!)
  await page.locator('#inpEditType').selectOption('Duty')
  await page.click('#inpEditSave')
  await wait(600)
  if (await page.locator('.floatwin.inpedwin .win-x').isVisible()) await page.click('.floatwin.inpedwin .win-x')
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

async function openBell(page: Page) {
  const bell = page.locator('#notifyBell, #sbBell').locator('visible=true').first()
  await bell.click()
  await expect(page.locator(LIST)).toBeVisible()
  await wait(250)
}
async function show(page: Page, want: Record<string, boolean>) {
  for (const [n, on] of Object.entries(want)) {
    const b = page.locator(`${LIST} [data-testid="bell-show"] button`, { hasText: new RegExp('^' + n + '$') })
    if (((await b.getAttribute('aria-pressed')) === 'true') !== on) { await b.click(); await wait(250) }
  }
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
    return {
      words: [...l.querySelectorAll('.bl-name, .bl-day, .bl-what')].map(e => (e.textContent || '').trim()).join(' / '),
      unread: l.classList.contains('unread'), right: l.getBoundingClientRect().right,
      dot: box(l.querySelector('.bl-dot')), col: box(col), num: box(col?.querySelector('.bl-sqn:not(.bl-sqw)') ?? null),
      name: box(name), after: box(after),
    }
  })
  const showBtns = [...list.querySelectorAll('[data-testid="bell-show"] button')].map(b => ({ t: (b.textContent || '').trim(), on: b.getAttribute('aria-pressed') === 'true', color: getComputedStyle(b).color }))
  return { lines, show: showBtns, listLeft: lr.left, listRight: lr.right }
}, LIST)

for (const size of SIZES) {
  test.describe(`the bell's squadron numbers (${size.name})`, () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(120_000)
      await page.setViewportSize({ width: size.width, height: size.height })
      await makeWorld(page)
    })

    test('D2624, D2628, D2638: Saber with 142, 149 and 150 on — every line\'s number first, in one column, in its Show button\'s colour; the names in one column 7px after it; the dot blue', async ({ page }) => {
      await signIn(page, 'ad', 'a')
      await openBell(page)
      await show(page, { '142': true, '149': true, '150': true })
      const b = await readBell(page)
      // a line of 142 and of 149, each raised by a press; every Show button in its squadron's colour, 150's too
      const nums = b.lines.map(l => l.num?.t)
      for (const n of ['142', '149']) expect(nums, `a ${n} line on Saber's bell`).toContain(n)
      for (const n of ['142', '149', '150']) expect(b.show.find(s => s.t === n)?.color, `the ${n} Show button`).toBe(START[n])
      for (const l of b.lines) {
        expect(l.num, `"${l.words}" wears its number first`).not.toBeNull()
        // first on the line: after the unread dot, before the name — nothing between the box and the name but 7px
        expect(l.num!.left).toBeGreaterThanOrEqual(l.dot!.right)
        expect(l.num!.right).toBeLessThanOrEqual(l.name!.left)
        expect(Math.abs(l.name!.left - l.col!.right - 7), `"${l.words}": the name 7px after the column`).toBeLessThanOrEqual(0.5)
        // the colour: its Show button's, and the squadron's starting colour; the dot the app's blue
        const btn = b.show.find(s => s.t === l.num!.t)!
        expect(l.num!.color).toBe(btn.color)
        expect(l.num!.color).toBe(START[l.num!.t])
        if (l.unread) expect(l.dot!.bg).toBe(DOT_BLUE)
        // nothing pushed past the list's edge
        expect(l.right).toBeLessThanOrEqual(b.listRight + 0.5)
      }
      // ONE column: every number's box and every name start at the same place, whichever number is widest
      const cols = b.lines.map(l => l.col!.left), names = b.lines.map(l => l.name!.left)
      expect(Math.max(...cols) - Math.min(...cols)).toBeLessThanOrEqual(0.5)
      expect(Math.max(...names) - Math.min(...names)).toBeLessThanOrEqual(0.5)
      // each number centred in its column (D2628 C1, "BL1 exactly")
      for (const l of b.lines) expect(Math.abs((l.num!.left + l.num!.right) / 2 - (l.col!.left + l.col!.right) / 2)).toBeLessThanOrEqual(0.5)
      // a man of another squadron than the line's wears his home number after his name, in his home's colour
      const plan149 = b.lines.find(l => l.num!.t === '149')!
      expect(plan149.words).toMatch(/^Hunter \/ .* \/ Given Plan of 149/)
      expect(plan149.after?.t).toBe('142')
      expect(plan149.after!.color).toBe(START['142'])
      expect(plan149.after!.left).toBeGreaterThan(plan149.name!.right)
    })

    test('D2624: one squadron switched on — no number, no column, no home number; the names where the line starts', async ({ page }) => {
      await signIn(page, 'ad', 'a')
      await openBell(page)
      await show(page, { '149': true, '150': false })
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
      const own = b.lines.filter(l => /Given Plan of/.test(l.words))
      const numbered = b.lines.filter(l => l.num)
      expect(own.length, 'his own account\'s lines').toBeGreaterThan(0)
      expect(numbered.length, 'a numbered line beside them').toBeGreaterThan(0)
      for (const l of own) {
        expect(l.num, `"${l.words}" wears no number`).toBeNull()
        expect(l.col, `"${l.words}" keeps the column's place`).not.toBeNull()
        expect(Math.abs(l.col!.w - numbered[0].col!.w)).toBeLessThanOrEqual(0.5)
        expect(Math.abs(l.name!.left - numbered[0].name!.left)).toBeLessThanOrEqual(0.5)
      }
      for (const l of numbered) expect(l.num!.color).toBe(START[l.num!.t])
    })
  })
}
