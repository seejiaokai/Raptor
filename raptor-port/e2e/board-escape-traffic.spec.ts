import { test, expect, type Page } from '@playwright/test'
import { login, go } from './app'

/* ESCAPE ON THE SCHEDULER BOARD, AND THE BAR OVER THE TRAFFIC WINDOW (the night of 30 Oct 26, job 4).

   [TRAFFIC-WIN-COVERS-UNDO] — the airspace Traffic window's veil lay over the whole screen, the top bar with it: a real
   press on Undo met the veil (the walk of 21 Oct 26: the click timed out at both sizes). Only a browser can see that —
   jsdom lets every click through — so this is the test that is red on `main`: at the Undo button's middle the browser
   finds the button, a real mouse press there takes the line back, the window stays open and shows it; the same on the
   Scheduler Board's own bar; the box is held below the bar on a short screen; and any other control of the bar (the
   bell) closes the window first and opens what it opens on top.

   [BOARD-ESCAPE-CLOSE] — Escape closes the board as ✓ Done does, with real keys: from nowhere; in a take-off box it puts
   the old time back first and the board stays; with a window over the board (the Traffic window), the board stays.
   The rules: ui/boardescape.ts; every order of them in jsdom: ui/boardescape.test.tsx, ui/trafficwin.test.tsx. */

const DESK = { width: 1229, height: 584 }        // his PC: 1536 × 730 at 125%, in the page's own pixels
const PHONE = { width: 402, height: 874 }        // his iPhone's screen

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26). */
test('Remarks inserted without a key close the bell list and survive Save and reload', async ({ page }) => {
  const allInputs = async () => {
    await login(page)
    await go(page, 'inputs')
    await page.locator('#inListBtn').click()
    await page.locator('#inRangeBtn').click()
    await page.locator('#inRangeAll').click()
  }
  await page.setViewportSize(DESK)
  await allInputs()
  const row = page.locator('#inBody tr').filter({ hasText: 'Desk / staff work' })
  const iid = await row.getAttribute('data-iid')
  await row.getByTestId('in-open').click()
  const remarks = page.locator('#inpEditRmk')
  await expect(remarks).toHaveValue('Desk / staff work')
  await page.locator('#notifyBell').press('Enter')
  await remarks.focus()
  await remarks.selectText()
  await expect(remarks).toBeFocused()
  const list = page.getByTestId('bell-list')
  await expect(list).toBeVisible()
  const words = 'Words from dictation'
  await page.keyboard.insertText(words)
  await expect(remarks).toHaveValue(words)
  await expect(list).toHaveCount(0)
  await page.locator('#inpEditSave').click()
  const saved = page.locator(`#inBody tr[data-iid="${iid}"]`)
  await expect(saved).toContainText(words)
  await expect(page.locator('.topbar > .savestat')).toHaveCount(0)
  await page.reload()
  await allInputs()
  await saved.getByTestId('in-open').click()
  await expect(remarks).toHaveValue(words)
})

/* D4258 — his ruling — ask him before changing (chat 481, 20 Dec 26).
   Tab passes other controls on the week before it reaches the list. */
test('the week: Enter on the bell, Tab through two notices, Enter on Mark all read', async ({ page }) => {
  await login(page)
  await page.evaluate(() => {
    const notices = (window as any).NOTICES
    for (const i of [1, 2]) notices.push({ id: 'tab-' + i, to: 'stiff', by: 'bane', at: Date.now() - i * 60000,
      iid: '', name: 'Training', day: '2026-07-1' + i, what: [{ k: 'rmk' }] })
  })
  const bell = page.locator('#notifyBell')
  await bell.press('Enter')
  const list = page.getByTestId('bell-list')
  const lines = list.locator('.bl-line')
  await expect(list.locator('.bl-line.unread')).toHaveCount(2)
  await expect(lines).toHaveCount(2)
  for (let i = 0; i < 400; i++) {
    await page.keyboard.press('Tab')
    if (await page.evaluate(() => !document.querySelector('.bell-list') || document.activeElement?.closest('.bell-list') != null)) break
  }
  await expect(lines.first()).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(lines.last()).toBeFocused()
  /* the "Show" buttons of a bell that may show more than one squadron stand next (D2198), each a stop of its own */
  const show = page.getByTestId('bell-show').getByRole('button')
  for (let i = 0; i < await show.count(); i++) {
    await page.keyboard.press('Tab')
    await expect(show.nth(i)).toBeFocused()
  }
  await page.keyboard.press('Tab')
  const mark = page.getByTestId('bell-markall')
  await expect(mark).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(mark).toHaveCount(0)
  await expect(lines).toHaveCount(2)
  await expect(list.locator('.bl-line.unread')).toHaveCount(0)
  await expect(bell).not.toHaveClass(/\bon\b/)
})

/* the first wave of the day with a Traffic button, on the surface given */
async function trafficButton(page: Page, within: string) {
  const b = page.locator(`${within} [data-air]:visible`).first()
  await expect(b, 'a Traffic button').toBeVisible()
  return b
}
/* what the browser finds at a control's middle — the control itself, or what lies over it */
async function hitAt(page: Page, sel: string) {
  return page.evaluate(s => {
    const el = [...document.querySelectorAll(s)].find(e => (e as HTMLElement).offsetWidth) as HTMLElement | undefined
    if (!el) return { found: false, isIt: false, over: '' }
    const r = el.getBoundingClientRect()
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) as HTMLElement | null
    return { found: true, isIt: !!hit && (hit === el || el.contains(hit)), over: hit ? (hit.id || hit.className || hit.tagName) : '' }
  }, sel)
}
/* the window's box against the bar over it */
async function boxAgainstBar(page: Page, bar: string) {
  return page.evaluate(b => {
    const box = document.querySelector('#airpop:not([hidden]) .airpop-box') as HTMLElement
    const q = ([...document.querySelectorAll(b)].find(e => (e as HTMLElement).offsetHeight) as HTMLElement).getBoundingClientRect()
    const r = box.getBoundingClientRect()
    return { boxTop: r.top, boxFoot: r.bottom, barFoot: q.bottom, vh: innerHeight }
  }, bar)
}
const lines = (page: Page) => page.locator('#airBody [data-airi]').evaluateAll(bs => bs.map(b => (b as HTMLInputElement).value))

for (const [name, size] of [['his PC', DESK], ['his iPhone', PHONE]] as const) {
  test.describe(`[TRAFFIC-WIN-COVERS-UNDO] ${name} (${size.width}×${size.height})`, () => {
    test.use({ viewport: size, hasTouch: size === PHONE })

    test('Edit Schedule: the top bar\'s Undo can be pressed over the Traffic window, and the window shows what it took back', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      await (await trafficButton(page, '#eWeek')).click()
      await expect(page.locator('#airpop:not([hidden])')).toBeVisible()
      const before = await lines(page)
      await page.locator('#airAdd').click()
      await expect.poll(() => lines(page).then(l => l.length)).toBe(before.length + 1)
      const at = await hitAt(page, '#undoBtn')
      expect(at.found, 'the top bar\'s Undo is on screen').toBe(true)
      expect(at.isIt, `a press at Undo's middle meets Undo, not ${at.over}`).toBe(true)
      await page.locator('#undoBtn').click({ timeout: 3000 })
      await expect(page.locator('#airpop:not([hidden])'), 'the window stays open through Undo').toBeVisible()
      await expect.poll(() => lines(page), { message: 'the line added is gone from the window' }).toEqual(before)
      await page.locator('#redoBtn').click({ timeout: 3000 })
      await expect.poll(() => lines(page).then(l => l.length), { message: 'Redo puts it back' }).toBe(before.length + 1)
      const m = await boxAgainstBar(page, '.topbar:has(#burger)')
      expect(m.boxTop, `the box's top (${m.boxTop}) is below the bar's foot (${m.barFoot})`).toBeGreaterThanOrEqual(m.barFoot - 0.5)
      expect(m.boxFoot, 'and its foot is on the screen').toBeLessThanOrEqual(m.vh + 0.5)
      await page.locator('#undoBtn').click()
      await page.locator('#airDone').click()
    })

    test('the Scheduler Board: its own Undo can be pressed over the Traffic window', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      await page.locator('#eWeek .day[data-day="0"] .dt.sb-open').click()
      await expect(page.locator('#schedBoard:not([hidden])')).toBeVisible()
      await (await trafficButton(page, '#sbBoard')).click()
      await expect(page.locator('#airpop:not([hidden])')).toBeVisible()
      const before = await lines(page)
      await page.locator('#airAdd').click()
      await expect.poll(() => lines(page).then(l => l.length)).toBe(before.length + 1)
      const at = await hitAt(page, '#sbUndo')
      expect(at.isIt, `a press at the board's Undo meets it, not ${at.over}`).toBe(true)
      await page.locator('#sbUndo').click({ timeout: 3000 })
      await expect(page.locator('#airpop:not([hidden])')).toBeVisible()
      await expect.poll(() => lines(page)).toEqual(before)
      const m = await boxAgainstBar(page, '#schedBoard .sb-top')
      expect(m.boxTop, `the box's top (${m.boxTop}) is below the board's bar (${m.barFoot})`).toBeGreaterThanOrEqual(m.barFoot - 0.5)
      await page.locator('#airDone').click()
    })

    test('any other control of the bar closes the window first: the bell\'s list opens on top', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      await (await trafficButton(page, '#eWeek')).click()
      await expect(page.locator('#airpop:not([hidden])')).toBeVisible()
      await page.locator('#notifyBell').click({ timeout: 3000 })
      await expect(page.locator('#airpop:not([hidden])'), 'the Traffic window closed').toHaveCount(0)
      await expect(page.locator('[data-testid="bell-list"]')).toBeVisible()
      const at = await hitAt(page, '[data-testid="bell-list"]')
      expect(at.isIt, `the bell's list is on top, not ${at.over}`).toBe(true)
    })
  })
}

/* the box held inside the shortened veil: at his PC's size the veil's own 22px padding absorbs a long list's overflow, so
   the short screen of the order's §7.2 — a phone on its side — is where a box let run past the veil would cross the bar */
for (const [name, size] of [['his PC', DESK], ['a phone on its side', { width: 874, height: 402 }]] as const) {
  test.describe(`[TRAFFIC-WIN-COVERS-UNDO] a long list, ${name} (${size.width}×${size.height})`, () => {
    test.use({ viewport: size, hasTouch: size.height < 500 })
    test('the box stays below the bar and on the screen, scrolling inside', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      await (await trafficButton(page, '#eWeek')).click()
      await expect(page.locator('#airpop:not([hidden])')).toBeVisible()
      const before = (await lines(page)).length
      for (let i = 0; i < 14; i++) await page.locator('#airAdd').click()
      await expect.poll(() => lines(page).then(l => l.length)).toBe(before + 14)
      const m = await boxAgainstBar(page, '.topbar:has(#burger)')
      expect(m.boxTop, `the box's top (${m.boxTop}) is below the bar's foot (${m.barFoot})`).toBeGreaterThanOrEqual(m.barFoot - 0.5)
      expect(m.boxFoot, `its foot (${m.boxFoot}) is on the screen (${m.vh})`).toBeLessThanOrEqual(m.vh + 0.5)
    })
  })
}

test.describe('[BOARD-ESCAPE-CLOSE] Escape on the Scheduler Board, real keys', () => {
  test.use({ viewport: DESK })

  test('from nowhere it closes the board; in a take-off box it puts the old time back first; over a window it waits', async ({ page }) => {
    await login(page); await go(page, 'editsched')
    const open = page.locator('#schedBoard:not([hidden])')
    await page.locator('#eWeek .day[data-day="0"] .dt.sb-open').click()
    await expect(open).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(open, 'Escape closed the board').toHaveCount(0)

    await page.locator('#eWeek .day[data-day="1"] .dt.sb-open').click()
    await expect(open).toBeVisible()
    const box = page.locator('#sbBoard input.tm[data-bfld$=".to"]').first()
    const was = await box.inputValue()
    await box.click()
    await page.keyboard.type('2359')
    await page.keyboard.press('Escape')
    await expect(box, 'the old time is back').toHaveValue(was)
    await expect(open, 'the board stays').toBeVisible()
    await page.keyboard.press('Escape')
    await expect(open, 'the next Escape closes it').toHaveCount(0)

    await page.locator('#eWeek .day[data-day="2"] .dt.sb-open').click()
    await (await trafficButton(page, '#sbBoard')).click()
    await expect(page.locator('#airpop:not([hidden])')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#airpop:not([hidden])'), 'Escape closed the Traffic window (since 3 Nov 26)').toHaveCount(0)
    await expect(open, 'with the Traffic window over it, the board stays').toBeVisible()
    await page.keyboard.press('Escape')
    await expect(open).toHaveCount(0)
  })
})

/* [BOARD-OPEN-BY-KEYS] and [VEILED-WINDOWS-BAR]'s Escape part (the night of 3 Nov 26), with real keys on the built app at
   his PC's screen (1536 × 864 here, as the night's brief asks): the week's date is reached by Tab and opens the board on
   Enter and on Space, with the keyboard's ring on it and none after a mouse click; the board's small menus, the Traffic
   window and the day-details window each close on Escape and only they, the keys back on the button that opened them;
   Escape then closes the board, the keys back on the date. The rules in every order: ui/boardkeys.test.tsx. */
test.describe('[BOARD-OPEN-BY-KEYS] the board opened and its menus closed by the keys', () => {
  test.use({ viewport: { width: 1536, height: 864 } })

  /* where the keyboard is, in the app's own marks */
  const at = (page: Page) => page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null
    return a ? { tag: a.tagName, id: a.id, sbday: a.dataset.sbday ?? null, air: a.dataset.air ?? null, inBoard: !!a.closest('#schedBoard'), ring: a.matches(':focus-visible') } : null
  })

  test('Tab to the date, Enter opens the board; each menu closes on Escape; Escape closes the board onto the date; Space opens it again', async ({ page }) => {
    await login(page); await go(page, 'editsched')
    const open = page.locator('#schedBoard:not([hidden])')
    const date = page.locator('#eWeek .day[data-day="0"] .dt.sb-open')
    // D3496, D3498 put ⓘ and the version selector on the way back from Templates to the date.
    await page.locator('#eWeek .day[data-day="0"] [data-daytplopen]').focus()
    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('#eWeek .day[data-day="0"] .dinfobtn')).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('#eWeek .day[data-day="0"] [data-planmenu]')).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    expect(await at(page), 'Shift+Tab from Templates reaches the date').toMatchObject({ tag: 'SPAN', sbday: '0', ring: true })
    await page.keyboard.press('Enter')
    await expect(open, 'Enter opened the board').toBeVisible()
    expect((await at(page))!.inBoard, 'the keys are on the board').toBe(true)

    for (const sel of ['#sbBoard [data-dwadd]', '#sbTpl', '#schedBoard [data-planmenu]', '#sbBoard [data-stcfg]', '#sbBoard [data-wvadd]']) {
      const b = page.locator(sel).first()
      await b.focus()
      await page.keyboard.press('Enter')
      await expect(page.locator('.wavemenu'), `${sel}'s menu opened`).toHaveCount(1)
      await page.keyboard.press('Escape')
      await expect(page.locator('.wavemenu'), `${sel}'s menu closed on Escape`).toHaveCount(0)
      await expect(open, 'the board stays under it').toBeVisible()
      expect(await b.evaluate(el => el === document.activeElement), `the keys are back on ${sel}`).toBe(true)
    }

    await page.locator('#sbBoard [data-air]').first().focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#airpop:not([hidden])')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#airpop:not([hidden])'), 'the Traffic window closed on Escape').toHaveCount(0)
    await expect(open).toBeVisible()
    expect((await at(page))!.air, 'the keys are on its Traffic button').not.toBeNull()

    await page.locator('#schedBoard .dinfobtn').first().focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#dayPop:not([hidden])')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#dayPop:not([hidden])'), 'the day-details window closed on Escape').toHaveCount(0)
    await expect(open).toBeVisible()

    await page.locator('#sbCal').focus()
    await page.keyboard.press('Escape')
    await expect(open, 'Escape closed the board').toHaveCount(0)
    expect(await at(page), 'the keys are back on the date, its ring showing').toMatchObject({ sbday: '0', ring: true })
    await page.keyboard.press(' ')
    await expect(open, 'Space opened it again').toBeVisible()
    await page.locator('#sbDone').focus()
    await page.keyboard.press('Enter')
    await expect(open, '✓ Done by the keys').toHaveCount(0)
    expect(await at(page), 'the keys are back on the date').toMatchObject({ sbday: '0' })

    /* a mouse press on the date: the board opens, and the date wears no ring when it closes again by a press on ✓ Done */
    await date.click()
    await expect(open).toBeVisible()
    await page.locator('#sbDone').click()
    await expect(open).toHaveCount(0)
    const after = await at(page)
    expect(after && after.sbday === '0' ? after.ring : false, 'no ring after the mouse').toBe(false)
  })

  test("the week's Traffic and day-details windows close on Escape, the keys back on their buttons", async ({ page }) => {
    await login(page); await go(page, 'editsched')
    const air = page.locator('#eWeek [data-air]:visible').first()
    await air.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#airpop:not([hidden])')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#airpop:not([hidden])')).toHaveCount(0)
    expect(await air.evaluate(el => el === document.activeElement), 'the keys are back on Traffic').toBe(true)
    const info = page.locator('#eWeek .day[data-day="0"] .dinfobtn')
    await info.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#dayPop:not([hidden])')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#dayPop:not([hidden])')).toHaveCount(0)
    expect(await info.evaluate(el => el === document.activeElement), 'the keys are back on the ⓘ').toBe(true)
  })
})
