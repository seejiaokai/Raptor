import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { go, login } from './app'

/* [BANNER-OLD-FINDS] (chat 271, 4 Dec 26) — three older faults of the look banner and its neighbours, met by the D3272
   walk (docs/handpass/2026-12-04-banner-row-W1.md, -W2.md) and Astra's code read of that change. Each is geometry or the
   keyboard's place after a redraw, which only a real browser can show, so the proof lives here.

   L8 — a window the app placed is left over the board's banner when the side column narrows. The board's banner (the
        look at an issued version) sits in the side column; narrowing the column by its grip wraps the banner's words onto
        more rows, so it grows downwards. The ALL AVAIL and changes windows open 8px below it (floatwin.ts BOARD_BAR) and
        were placed again only when the banner appeared, was armed or went (the panel's markup replaced), never when it
        only changed size — so the grown banner's lower words and buttons lay under the window.
   L1 — the keyboard's place after Load and Keep editing. Enter on "Load onto working copy" armed it, but the banner was
        redrawn and the keys dropped to the page: nothing focused, the next Tab on "← Back to live copy", whose Enter closes
        the look. "Keep editing" the same. The design guide §2's keyboard table: "A dangerous question: the keyboard starts
        on the SAFE answer" — the armed pair is one (the confirm throws away the day's unpublished edits) — and "when it
        closes, the keyboard goes back to the button that opened it". So a keyboard press of Load puts the keys on Keep
        editing, and Keep editing puts them back on Load, on the surface pressed (the week's banner or the board's). A held
        Enter therefore never loads: it goes Load → Keep editing → Load (Fable's scenario design, H2). A mouse or finger
        press is left as it was (the app's precedent: the standalone jet's chip, interactions.ts).
   L5 — the plans rename window's Done on one press. The new name went in as the press began (the box lost the keys), the
        plan tabs above re-wrapped, the window changed height and Done moved from under the finger: the press landed on
        the window's foot and the window stayed open (2 of 12 on a desktop, 4 of 12 at 402 — W1). */

const DESK = { width: 1536, height: 864 }   // his PC's browser window (the display at 125%)

/* a published Monday with an unpublished edit, ALL AVAIL on its programme, the board open on it, the side column at its
   widest, and the look at the issued Original up — so Load arms on its first press */
async function boardLookWide(page: Page) {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    w.DAYS[0].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]
    const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    w.setDayApproved(0, true)
    w.txtSet('dn:0.0', 'A CHANGE NOT YET PUBLISHED'); w.afterSchedMutate()
    w.openScheduler(0)
  })
  await page.waitForSelector('#schedBoard:not([hidden]) [data-sidegrip]', { state: 'visible' })
  await page.focus('#schedBoard [data-sidegrip]')
  await page.keyboard.press('End')   // the side column at its widest: the banner at its fewest rows
  await page.evaluate(() => { const w = window as any; w.setDayPreview(0, w.dayCurVer(0)) })
  await page.waitForSelector('#schedBoard .dprev-bar', { state: 'visible' })
}

const bar = (page: Page) => page.evaluate(() => {
  const b = [...document.querySelectorAll('#schedBoard .dprev-bar')].find(x => (x as HTMLElement).offsetWidth) as HTMLElement
  const r = b.getBoundingClientRect()
  return {
    top: r.top, bottom: r.bottom, h: Math.round(r.height),
    /* each of its buttons: is it what a finger at its centre lands on? */
    hits: [...b.querySelectorAll('button')].map(x => {
      const q = x.getBoundingClientRect(); const at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)
      return `${(x as HTMLElement).innerText.trim()}: ${at && (at === x || x.contains(at)) ? 'reachable' : 'COVERED'}`
    }),
  }
})
const winTop = (page: Page, sel: string) => page.evaluate(s => {
  const w = [...document.querySelectorAll(s)].find(x => !(x as HTMLElement).hidden && (x as HTMLElement).offsetWidth) as HTMLElement
  return w.getBoundingClientRect().top
}, sel)
const sideW = (page: Page) => page.evaluate(() => Math.round(document.querySelector('#schedBoard [data-sidegrip]')!.parentElement!.getBoundingClientRect().width))

/* narrow the side column by its grip — by the keys (Home: its narrowest) or by a drag to the right */
async function narrow(page: Page, how: 'keys' | 'drag') {
  if (how === 'keys') {
    await page.focus('#schedBoard [data-sidegrip]')
    await page.keyboard.press('Home')
    return
  }
  const g = await page.locator('#schedBoard [data-sidegrip]').boundingBox()
  const x = g!.x + g!.width / 2, y = g!.y + g!.height / 2
  await page.mouse.move(x, y); await page.mouse.down()
  for (let i = 1; i <= 10; i++) await page.mouse.move(x + i * 40, y)   // a drag at a hand's pace, past the narrowest
  await page.mouse.up()
}

for (const [name, sel] of [['ALL AVAIL', '.availwin'], ['changes', '.chgwin']] as const) {
  for (const how of ['keys', 'drag'] as const) {
    for (const armed of [false, true]) {
      test(`L8 desktop: the ${name} window follows the board's banner as the side column narrows (grip by ${how}${armed ? ', Load armed' : ''})`, async ({ page }) => {
        await boardLookWide(page)
        if (armed) {
          await page.click('#schedBoard .dprev-bar [data-restore]')
          await page.waitForSelector('#schedBoard .dprev-bar [data-restcancel]', { state: 'visible' })
        }
        if (sel === '.availwin') await page.locator('#schedBoard .pv-frozen [data-oilsent]:visible').first().click()
        else await page.click('#sbHist')
        await page.waitForSelector(`${sel}:not([hidden])`, { state: 'visible' })
        const wide = await bar(page), w0 = await sideW(page)
        expect(await winTop(page, sel), 'opened below the banner').toBeGreaterThanOrEqual(Math.round(wide.bottom))
        await narrow(page, how)
        await expect.poll(() => sideW(page), 'the side column narrowed').toBeLessThan(w0)
        const thin = await bar(page)
        await page.screenshot({ path: `test-results/bof271-L8-${sel.slice(1)}-${how}${armed ? '-armed' : ''}-narrowed.png` })
        expect(thin.h, 'narrowed, the banner is taller (its words wrap onto more rows)').toBeGreaterThan(wide.h)
        /* the window follows within a frame or two — polled, never a fixed wait */
        await expect.poll(async () => (await winTop(page, sel)) >= Math.round(thin.bottom), 'the window starts below the grown banner').toBe(true)
        for (const h of (await bar(page)).hits) expect(h, 'every button of the banner is reachable').toMatch(/reachable$/)
      })
    }
  }
}

/* ---- L1: the keyboard's place after Load and Keep editing ---------------------------------------------------------- */
const WEEK_BAR = '#eWeek section.day[data-day="0"] .dprev-bar'
const BOARD_BAR = '#schedBoard .dprev-bar'
/* a published Monday with an unpublished edit and the look at its issued Original up — on the week, or on the board too */
async function lookArmable(page: Page, onBoard: boolean) {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate((onBoard) => {
    const w = window as any
    const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    w.setDayApproved(0, true)
    w.txtSet('dn:0.0', 'A CHANGE NOT YET PUBLISHED'); w.afterSchedMutate()
    if (onBoard) w.openScheduler(0)
    w.setDayPreview(0, w.dayCurVer(0))
  }, onBoard)
  await page.waitForSelector(onBoard ? BOARD_BAR : WEEK_BAR, { state: 'visible' })
}
/* what holds the keys: its words, whether it is a button of the banner, and which surface it is on */
const focused = (page: Page) => page.evaluate(() => {
  const a = document.activeElement as HTMLElement | null
  return { text: a && a !== document.body ? a.innerText.trim() : '(the page)', inBar: !!a?.closest('.dprev-bar'), onBoard: !!a?.closest('#schedBoard') }
})

for (const onBoard of [false, true]) {
  const where = onBoard ? 'the board' : "Edit Schedule's week"
  const BAR = onBoard ? BOARD_BAR : WEEK_BAR
  test(`L1 ${where}: Enter on Load arms it and the keys go to Keep editing (the safe answer); Enter there puts them back on Load`, async ({ page }) => {
    await lookArmable(page, onBoard)
    await page.locator(`${BAR} [data-restore]`).focus()
    await page.keyboard.press('Enter')
    await page.waitForSelector(`${BAR} [data-restcancel]`, { state: 'visible' })
    await expect.poll(() => focused(page), 'armed by the keys: the keys on Keep editing, on the surface pressed')
      .toEqual({ text: 'Keep editing', inBar: true, onBoard })
    await page.keyboard.press('Shift+Tab')
    expect((await focused(page)).text, 'Shift+Tab reaches the confirm beside it').toBe('Discard 1 edit & load — confirm')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await page.waitForSelector(`${BAR} [data-restcancel]`, { state: 'detached' })
    await expect.poll(() => focused(page), 'Keep editing by the keys: the keys back on Load, on the surface pressed')
      .toEqual({ text: 'Load onto working copy', inBar: true, onBoard })
    /* the same by Space; then the confirm, reached by Shift+Tab, loads — nothing else was pressed on the way */
    await page.keyboard.press(' ')
    await expect.poll(() => focused(page)).toEqual({ text: 'Keep editing', inBar: true, onBoard })
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Enter')
    await page.waitForSelector(BAR, { state: 'detached' })
    await expect(page.locator('#toastEl'), 'loaded: the note says so').toContainText('Monday is back to the Original.')
    expect(await page.evaluate(() => (window as any).txtGet('dn:0.0')), 'the unpublished edit is gone').not.toBe('A CHANGE NOT YET PUBLISHED')
  })
  /* a held Enter (the key's own repeat presses the focused button again each time) never loads: Load → Keep editing → Load */
  test(`L1 ${where}: a held Enter on Load never loads — the edits stay`, async ({ page }) => {
    await lookArmable(page, onBoard)
    await page.locator(`${BAR} [data-restore]`).focus()
    for (let i = 0; i < 6; i++) { await page.keyboard.press('Enter'); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))) }
    expect(await page.evaluate(() => (window as any).txtGet('dn:0.0')), 'six presses of Enter: the unpublished edit is still there').toBe('A CHANGE NOT YET PUBLISHED')
    await expect(page.locator(BAR), 'and the look is still up').toBeVisible()
  })
  test(`L1 ${where}: a mouse press of Load is left as it was — the keys are not moved onto the banner`, async ({ page }) => {
    await lookArmable(page, onBoard)
    await page.click(`${BAR} [data-restore]`)
    await page.waitForSelector(`${BAR} [data-restcancel]`, { state: 'visible' })
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
    expect((await focused(page)).inBar, 'a mouse press: no button of the banner given the keys').toBe(false)
  })
}

/* ---- L5: the plans rename window's Done on one press -------------------------------------------------------------- */
/* two plans on Monday with short names, so their tabs share one row; the rename window opened from the plans menu's pencil */
async function renameWindow(page: Page, size: { width: number, height: number }) {
  await page.setViewportSize(size)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => { const w = window as any; w.draftDup(0); w.afterSchedMutate() })
  const ids: string[] = await page.evaluate(() => (window as any).dayDrafts(0).map((t: any) => t.id))
  expect(ids.length, 'two plans').toBe(2)
  await page.evaluate((other) => { const w = window as any; const ds = w.dayDrafts(0); w.draftRename(0, ds[0].id, 'A'); w.draftRename(0, ds[1].id, other) }, OTHER)
  const sel = page.locator('#eWeek [data-planmenu="0"]:visible').first()
  await sel.scrollIntoViewIfNeeded()
  await sel.click()
  await page.locator(`.wavemenu [data-planedit="${ids[0]}"]`).filter({ visible: true }).first().click()
  await page.waitForSelector('#draftsModal .tpl-name', { state: 'visible' })
  return ids
}
/* the longest name a plan may have (MAX_DRAFT_NAME, 24) in wide letters: beside the other plan's tab it no longer fits
   one row, so it re-wraps the tabs as it goes in */
const LONG = 'W'.repeat(24), OTHER = 'Bravo' + 'W'.repeat(13)
const boxOf = (page: Page, sel: string) => page.locator(sel).first().boundingBox()

for (const [label, size, touch] of [['desktop', DESK, false], ['phone', { width: 402, height: 874 }, true]] as const) {
  test.describe(`L5 ${label}`, () => {
    test.use({ hasTouch: touch, isMobile: touch })
    for (const ctl of ['Done', '✕'] as const) {
      test(`L5 ${label}: a long new name, then ONE ${touch ? 'tap' : 'click'} of ${ctl} — the window closes and the name is saved`, async ({ page }) => {
        const ids = await renameWindow(page, size)
        const box = page.locator('#draftsModal .tpl-name').first()
        await box.click(); await page.keyboard.press('Control+A'); await page.keyboard.type(LONG)
        const tabs0 = await boxOf(page, '#draftsModal .tpl-tabs')
        const sel = ctl === 'Done' ? '#draftsModal .modal-foot .abtn.primary' : '#draftsClose'
        const b = (await boxOf(page, sel))!
        /* pressed where the control stands before the name goes in — as a finger does */
        if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
        else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
        await expect(page.locator('#draftsModal .modal-box'), `one ${ctl} closes the window`).toHaveCount(0)
        expect(await page.evaluate((id) => (window as any).dayDrafts(0).find((t: any) => t.id === id).name, ids[0]), 'the new name is saved').toBe(LONG)
        expect(tabs0!.height, 'before the name went in, the tabs were one row').toBeLessThan(40)
      })
    }
    /* the premise of every L5 case: the long name, once in, puts the tabs on two rows — so the window's height, and the
       place of everything below the tabs, changes as it goes in */
    test(`L5 ${label}: the premise — the long name, once in, puts the tabs on two rows`, async ({ page }) => {
      await renameWindow(page, size)
      const h0 = (await boxOf(page, '#draftsModal .tpl-tabs'))!.height
      await page.locator('#draftsModal .tpl-name').first().click(); await page.keyboard.press('Control+A'); await page.keyboard.type(LONG)
      await page.keyboard.press('Enter')
      await expect.poll(async () => (await boxOf(page, '#draftsModal .tpl-tabs'))!.height, 'two rows of tabs').toBeGreaterThan(h0 + 20)
    })
    test(`L5 ${label}: a long new name, then ONE ${touch ? 'tap' : 'click'} of the other plan's tab — it opens, the name saved`, async ({ page }) => {
      const ids = await renameWindow(page, size)
      await page.locator('#draftsModal .tpl-name').first().click(); await page.keyboard.press('Control+A'); await page.keyboard.type(LONG)
      const b = (await page.locator('#draftsModal .tpl-tab').filter({ hasText: /^Bravo/ }).first().boundingBox())!
      if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
      else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
      await expect(page.locator('#draftsModal .tpl-name'), "the other plan's name in the box").toHaveValue(OTHER)
      expect(await page.evaluate((id) => (window as any).dayDrafts(0).find((t: any) => t.id === id).name, ids[0])).toBe(LONG)
    })
  })
}

/* ---- L8, its other door: the banner scrolled back under a window (Fable's scenario design, H3 / W9) ----------------
   The board's banner sits inside the Live Checks box, which scrolls: with the warnings scrolled down the banner is out of
   sight, so a window opened then takes the corner; scrolled back up, the banner comes down under the window without
   changing size or being replaced. The board's scroll was watched, the box's was not. */
const checksBox = (page: Page) => page.evaluate(() => {
  const b = [...document.querySelectorAll('#schedBoard .dprev-bar')].find(x => (x as HTMLElement).offsetWidth) as HTMLElement
  for (let a = b.parentElement; a; a = a.parentElement) {
    const oy = getComputedStyle(a).overflowY
    if ((oy === 'auto' || oy === 'scroll') && a.scrollHeight > a.clientHeight + 1) { a.setAttribute('data-bof271', ''); return true }
    if (a.id === 'schedBoard') break
  }
  return false
})
for (const [name, sel] of [['ALL AVAIL', '.availwin'], ['changes', '.chgwin']] as const) {
  test(`L8 desktop: the ${name} window follows the board's banner scrolled back into the Live Checks box`, async ({ page }) => {
    await boardLookWide(page)
    await page.click('#schedBoard .dprev-bar [data-restore]')   // armed: the banner at its tallest
    await page.waitForSelector('#schedBoard .dprev-bar [data-restcancel]', { state: 'visible' })
    await page.focus('#schedBoard [data-sidegrip]'); await page.keyboard.press('Home')   // narrow: the box at its fullest
    expect(await checksBox(page), 'the banner sits in a box that scrolls').toBe(true)
    await page.evaluate(() => { const a = document.querySelector('[data-bof271]')!; a.scrollTop = a.scrollHeight })
    if (sel === '.availwin') await page.locator('#schedBoard .pv-frozen [data-oilsent]:visible').first().click()
    else await page.click('#sbHist')
    await page.waitForSelector(`${sel}:not([hidden])`, { state: 'visible' })
    await page.evaluate(() => { document.querySelector('[data-bof271]')!.scrollTop = 0 })
    await expect.poll(async () => (await winTop(page, sel)) >= Math.round((await bar(page)).bottom), 'scrolled back: the window starts below the banner').toBe(true)
    for (const h of (await bar(page)).hits) expect(h, 'every button of the banner is reachable').toMatch(/reachable$/)
  })
}
