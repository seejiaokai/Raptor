import { chromium, expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { go, login, monthStill } from './app'

/* [PLAN-BANNER-IN-USE] the look banner's rows — his D3272 (4 Dec 26, "should the vertical space be smaller or can they
   fit into 1 row?", then "Yes, every version"), D3224 ("q2 b": the 8 Nov drawing's compact rows, Back, the eye and the
   first words on one row, never Back alone) and D3228 ("E with wording B": version E as drawn — Back, the eye and the
   words one running sentence, the action button at the end of the last line of words where there is room, else on a
   row below at the right; the issued look "Viewing the issued AL1: read-only. It never changes.").

   WHY THIS FILE EXISTS. The unit tests can prove the banner's markup (html.test.ts `bannerSentences`) and nothing about
   how its rows fall: they run without a page. Before D3228 the eye-and-words piece was a flex item beside Back: on Edit
   Schedule's desktop week it sat beside Back with Load on a row of its own (77px), and on a phone Back took a row alone,
   the words the next. Version E (his drawing, `scripts/handpass/br-opts.mjs` CSS "E", PC 64px, iPhone 77px) makes the
   bar one flow of text — Back and the eye inline at its start, the button floated right so it ends the last line where
   it fits. Only a real browser can measure that, so the proof lives here. */

/* his PC's width. Where the words wrap depends on the machine's letters (GitHub's are wider than Windows' — the first
   push failed asking for the whole sentence on Back's row at 1366), so no check asks for more than his rulings fix */
const DESK = { width: 1536, height: 864 }
const PHONE = { width: 402, height: 874 }
const BAR = '#eWeek section.day[data-day="0"] .dprev-bar'

/* publishes Monday, and (pending) leaves an unpublished edit on it, so its Load arms on the first press */
async function lookAtOriginal(page: Page, pending = false) {
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate((pending) => {
    const w = window as any
    const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    w.setDayApproved(0, true)
    if (pending) { w.txtSet('dn:0.0', 'A CHANGE NOT YET PUBLISHED'); w.afterSchedMutate() }
    w.setDayPreview(0, w.dayCurVer(0))
  }, pending)
  await page.waitForSelector(BAR, { state: 'visible' })
}
/* the bar's height and its pieces' boxes: Back, the eye, the first and last sentences' last line, the action button(s) */
const barRows = (page: Page, which = BAR) => page.evaluate((sel) => {
  const bar = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0) as HTMLElement
  const r = (e: Element | null) => { const b = e!.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right } }
  const ss = [...bar.querySelectorAll('.dprev-s')]
  const lastRects = ss[ss.length - 1].getClientRects()
  const lastLine = lastRects[lastRects.length - 1]
  const firstLine = ss[0].getClientRects()[0]
  const act = bar.querySelector('.dprev-acts') || bar.querySelector('[data-restore]')
  const cs = getComputedStyle(bar)
  return {
    h: Math.round(bar.getBoundingClientRect().height),
    innerRight: bar.getBoundingClientRect().right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth),
    back: r(bar.querySelector('[data-golive]')), eye: r(bar.querySelector('.pveye')), act: r(act),
    s1: { top: firstLine.top, bottom: firstLine.bottom, left: firstLine.left },
    last: { top: lastLine.top, bottom: lastLine.bottom, right: lastLine.right },
  }
}, which)
type Rows = Awaited<ReturnType<typeof barRows>>
const mid = (b: { top: number, bottom: number }) => (b.top + b.bottom) / 2
/* Back, the eye and the first words share one row — never Back alone on a row (D3224) */
function backEyeWordsOneRow(m: Rows) {
  expect(Math.abs(mid(m.s1) - mid(m.back)), 'the first words share Back\'s row').toBeLessThan(6)
  expect(m.s1.left, 'to its right').toBeGreaterThan(m.back.right)
  expect(Math.abs(mid(m.eye) - mid(m.back)), 'the eye on Back\'s row too').toBeLessThan(6)
  expect(m.eye.left, 'the eye between Back and the words').toBeGreaterThan(m.back.right)
}
/* the action ends the bar's right side (D3228): at the end of the last line of words where that line leaves it room,
   else on the row below — never at the left, never above the last line, never a row of its own when it would fit */
function actionAtTheRight(m: Rows) {
  expect(Math.abs(m.act.right - m.innerRight), 'the button at the bar\'s right').toBeLessThan(2)
  const room = m.innerRight - m.last.right >= (m.act.right - m.act.left) + 12
  if (room) expect(Math.abs(mid(m.act) - mid(m.last)), 'room after the last line of words: the button ends that line').toBeLessThan(8)
  else expect(m.act.top, 'no room after the last line: the button takes the row below').toBeGreaterThan(m.last.bottom - 4)
}

test.describe('the look banner as version E (his D3224, D3228)', () => {
  test('desktop week: Back, the eye and the first words one row, Load at the right — two rows, as drawn', async ({ page }) => {
    await page.setViewportSize(DESK)
    await lookAtOriginal(page)
    const m = await barRows(page)
    backEyeWordsOneRow(m)
    actionAtTheRight(m)
    expect(m.h, 'two rows, as drawn (64px; 77px when the words hung under the first sentence, three rows ~80)').toBeLessThan(70)
  })
  test('the button ends the last line of words where it fits: a wider bar draws one row', async ({ page }) => {
    await page.setViewportSize(DESK)
    await lookAtOriginal(page)
    /* the day is widened by hand, standing in for a wider screen or a longer day column — the layout, not the page, is
       under test */
    await page.evaluate((sel) => { (document.querySelector(sel) as HTMLElement).style.width = '900px' }, BAR)
    const m = await barRows(page)
    backEyeWordsOneRow(m)
    actionAtTheRight(m)
    expect(Math.abs(mid(m.act) - mid(m.last)), 'Load at the end of the words\' line').toBeLessThan(8)
    expect(m.act.left, 'after the words').toBeGreaterThan(m.last.right)
  })
  test('phone: Back, the eye and the first words one row, Load at the right', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await lookAtOriginal(page)
    const m = await barRows(page)
    backEyeWordsOneRow(m)
    actionAtTheRight(m)
    expect(m.h, 'no taller than the drawing (77px; Back alone on a row before)').toBeLessThan(84)
  })
  test('phone, armed: the confirm pair one group at the right, below or at the end of the words', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await lookAtOriginal(page, true)
    await page.locator(`${BAR} [data-restore]`).click()
    await page.waitForSelector(`${BAR} .dprev-acts`, { state: 'visible' })
    const m = await barRows(page)
    backEyeWordsOneRow(m)
    actionAtTheRight(m)
    const pair = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} .dprev-acts > button`)].map(b => {
      const r = b.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }
    }), BAR)
    expect(pair.length, 'the confirm and Keep editing').toBe(2)
    expect(m.h, 'no taller than the drawing (77px armed)').toBeLessThan(84)
  })
  /* the break tests for the other two pages that draw the banner (the WALK's "one per surface", chat 255) */
  for (const [lab, size] of [['desktop', DESK], ['phone', PHONE]] as const) {
    test(`the Scheduler Board, ${lab}: Back, the eye and the first words one row, Load at the right`, async ({ page }) => {
      await page.setViewportSize(size)
      await lookAtOriginal(page)
      await page.evaluate(() => { const w = window as any; w.setDayPreview(0, null); w.openScheduler(0) })
      await page.waitForSelector('#schedBoard', { state: 'visible' })
      await page.evaluate(() => { const w = window as any; w.setDayPreview(0, w.dayCurVer(0)) })
      await page.waitForSelector('#schedBoard .dprev-bar', { state: 'visible' })
      const m = await barRows(page, '#schedBoard .dprev-bar')
      backEyeWordsOneRow(m)
      actionAtTheRight(m)
    })
  }
  test('View-only Sched, a saved plan: no buttons, the eye level with the first words, one sentence', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page, 'a')
    await go(page, 'viewsched')
    await page.evaluate(() => { const w = window as any; w.draftDup(6); w.afterSchedMutate() })
    const alt = await page.evaluate(() => { const w = window as any; return w.dayDrafts(6).find((t: any) => t.id !== w.curDraftId(6)).id })
    await page.locator('#vWeek select[data-dver="6"]').first().selectOption('d:' + alt)
    const sel = '#vWeek section.day[data-day="6"] .dprev-bar'
    await page.waitForSelector(sel, { state: 'visible' })
    const m = await page.evaluate((sel) => {
      const bar = document.querySelector(sel) as HTMLElement
      const eye = bar.querySelector('.pveye')!.getBoundingClientRect(), s1 = bar.querySelector('.dprev-s')!.getClientRects()[0]
      return { btns: bar.querySelectorAll('button').length, eyeMid: (eye.top + eye.bottom) / 2, s1Mid: (s1.top + s1.bottom) / 2, eyeRight: eye.right, s1Left: s1.left, over: bar.scrollWidth > bar.clientWidth + 1 }
    }, sel)
    expect(m.btns, 'a look only: no buttons').toBe(0)
    expect(Math.abs(m.eyeMid - m.s1Mid), 'the eye level with the first words').toBeLessThan(6)
    expect(m.s1Left, 'the words right after the eye').toBeGreaterThan(m.eyeRight)
    expect(m.over, 'nothing spills sideways').toBe(false)
  })
})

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

/* DESK (1536×864, his PC's browser window — the display at 125%) is this file's own, above */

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
  /* Enter pressed again and again on Load never loads: Load → Keep editing → Load. Six separate presses, a frame apart —
     what a held key's repeat does to the focused button; not the browser's own key repeat, which a test cannot send */
  test(`L1 ${where}: Enter pressed six times on Load never loads — the edits stay`, async ({ page }) => {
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

/* ---- [LOOK-CLOSE-KEYS]: the keyboard's place after a press that CLOSES the look -------------------------------------
   Chat 271's code read F1 and walk H4 (4 Dec 26; docs/superpowers/briefs/2026-12-04-bof271-read-opus.md, docs/handpass/
   2026-12-04-banner-old-finds-walk.md): L1 above keeps the keys on the banner while it is redrawn, but four keyboard
   presses CLOSE the look — the armed confirm, Load with nothing to discard ("already at"), "← Back to live copy" and a
   saved plan's "Switch to this plan" — and with the banner gone the button holding the keys goes too: the keys fall to
   the page and the next Tab starts at its top. The design guide §2's keyboard table: "when it closes, the keyboard goes
   back to the button that opened it" — here the day's plans selector (data-planmenu), which opened the look. On the
   surface pressed: the week stays drawn behind the open board, so the same day's selector is drawn twice. A mouse or
   finger press is left as it was (L1's precedent). Written red first by chat 374 (12 Dec 26), for Astra's build. */
const keysOnPlanMenu = (page: Page) => page.evaluate(() => {
  const a = document.activeElement as HTMLElement | null
  return { planMenu: !!a?.matches('[data-planmenu="0"]'), onBoard: !!a?.closest('#schedBoard') }
})
/* a never-published Monday with two saved plans, the look at the plan that is not the working copy up */
async function lookAtOtherPlan(page: Page, onBoard: boolean, day = 0) {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(({ onBoard, day }) => {
    const w = window as any
    w.draftDup(day); w.afterSchedMutate()
    if (onBoard) w.openScheduler(day)
    w.setDayPreview(day, 'd:' + w.dayDrafts(day)[0].id)
  }, { onBoard, day })
  await page.waitForSelector(`${onBoard ? BOARD_BAR : '#eWeek .dprev-bar'} [data-draftgo="${day}"]`, { state: 'visible' })
}
/* With nothing waiting, Load closes at once whether the Original is current or AL1 has since gone out. */
async function lookNothingToDiscard(page: Page, onBoard: boolean, older = false) {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(({ onBoard, older }) => {
    const w = window as any
    const sign = () => Object.assign(w.signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
    sign()
    w.setDayApproved(0, true)
    const original = w.dayCurVer(0)
    if (older) {
      w.txtSet('dn:0.0', 'Monday amendment')
      w.afterSchedMutate()
      sign()
      w.publishALDay(0)
    }
    if (onBoard) w.openScheduler(0)
    w.setDayPreview(0, original)
  }, { onBoard, older })
  await page.waitForSelector(onBoard ? BOARD_BAR : WEEK_BAR, { state: 'visible' })
}

test('LOOK-CLOSE-KEYS L1: the browser still reveals Keep editing and Load if the banner scrolled away', async ({ page }) => {
  await lookArmable(page, false)
  const load = page.locator(`${WEEK_BAR} [data-restore]`)
  const keep = page.locator(`${WEEK_BAR} [data-restcancel]`)
  await load.focus()
  for (const [from, to] of [[load, keep], [keep, load]]) {
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }))
    await expect(from).toBeFocused()
    await expect(from).not.toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(to).toBeFocused()
    await expect(to).toBeInViewport({ ratio: 1 })
  }
})

// The live selector can be in a different place from the preview's. Measure the ring on the replacement.
async function selectorInSight(page: Page, surface: string, day: number) {
  const selector = page.locator(`${surface} [data-planmenu="${day}"]:not(.pv)`)
  await expect(selector).toBeFocused()
  const gaps = await selector.evaluate((el, surface) => {
    const box = document.querySelector(surface)!.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const ring = 4 * el.currentCSSZoom
    return { left: r.left - ring - Math.max(0, box.left), right: Math.min(innerWidth, box.right) - r.right - ring,
      onTop: el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }
  }, surface)
  expect(gaps.left, 'the ring clears the left edge').toBeGreaterThanOrEqual(0)
  expect(gaps.right, 'the ring clears the right edge').toBeGreaterThanOrEqual(0)
  expect(gaps.onTop, 'the selector is reachable at its centre').toBe(true)
  return gaps
}

for (const hidden of [true, false]) {
  test(`LOOK-CLOSE-KEYS week sideways: Switch with Monday's selector ${hidden ? 'past the left edge' : 'already in sight'}`, async ({ page }) => {
    await lookAtOtherPlan(page, false)
    const button = page.locator(`${WEEK_BAR} [data-draftgo]`)
    await button.focus()
    // D3498 puts the selector at the right end. Focus Switch in sight before scrolling both out together.
    await expect(button).toBeInViewport({ ratio: 1 })
    const before = await button.evaluate((button, hidden) => {
      const week = document.querySelector('#eWeek')!
      const selector = week.querySelector('[data-planmenu="0"]')!
      const box = week.getBoundingClientRect()
      const r = selector.getBoundingClientRect(), sw = button.getBoundingClientRect()
      // Even in the clear case, slide the day's front edge off screen to catch an unnecessary day jump.
      const edge = hidden ? Math.max(r.right, sw.right) + 12 : Math.min(r.left, sw.left) - 20
      week.scrollBy({ left: Math.ceil(edge - box.left), behavior: 'instant' })
      const s = selector.getBoundingClientRect(), b = button.getBoundingClientRect()
      return { x: week.scrollLeft, past: s.right <= box.left, clear: s.left >= box.left + 4,
        switchPast: b.right <= box.left, switchVisible: b.left >= box.left && b.right <= box.right }
    }, hidden)
    expect(before.x).toBeGreaterThan(20)
    expect(before).toMatchObject({ past: hidden, clear: !hidden, switchPast: hidden, switchVisible: !hidden })
    await expect(button).toBeFocused()
    await page.keyboard.press('Enter')
    await selectorInSight(page, '#eWeek', 0)
    const x = await page.locator('#eWeek').evaluate(week => week.scrollLeft)
    expect(x, 'D2295: bring Monday to the usual margin only if needed').toBe(hidden ? 0 : before.x)
  })
}

const dayFront = (page: Page, day: number) =>
  page.locator(`#eWeek .day[data-day="${day}"]`).evaluate(el => el.getBoundingClientRect().left)

test('LOOK-CLOSE-KEYS week sideways: Back with Wednesday in view but its selector past the right edge', async ({ page }) => {
  await lookAtOtherPlan(page, false, 2)
  const button = page.locator('#eWeek [data-golive="2"]')
  await button.focus()
  await button.evaluate(el => {
    const week = document.querySelector('#eWeek')!
    week.scrollBy({ left: Math.ceil(el.getBoundingClientRect().right - week.getBoundingClientRect().right) + 1, behavior: 'instant' })
  })
  await expect(button).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#eWeek [data-planmenu="2"]')).not.toBeInViewport()
  await page.keyboard.press('Enter')
  await selectorInSight(page, '#eWeek', 2)
  expect(await dayFront(page, 2), 'D2295: Wednesday at the day arrow’s landing').toBe(20)
})

async function foldedThursday(page: Page) {
  await lookAtOtherPlan(page, false, 3)
  await page.locator('.ros-rail').click()
  await expect(page.locator('body')).toHaveClass(/ros-collapsed/)
  await expect(page.locator('.edit-board .eroster')).not.toBeInViewport()
  return page.locator('#eWeek [data-golive="3"]')
}

async function closeThursday(page: Page, burst = false) {
  const back = await foldedThursday(page)
  if (burst) {
    // Leave a run of arrow presses pointing to Friday. The jump to Thursday must forget that destination.
    await page.locator('#weekNext').click({ clickCount: 4 })
    await expect.poll(() => dayFront(page, 4)).toBe(20)
  }
  await back.evaluate(el => {
    const day = el.closest('.day')!
    document.querySelector('#eWeek')!.scrollBy({ left: day.getBoundingClientRect().left - (innerWidth - 120), behavior: 'instant' })
    el.focus({ preventScroll: true })
  })
  expect(await dayFront(page, 3)).toBe(DESK.width - 120)
  await expect(page.locator('#eWeek [data-planmenu="3"]')).not.toBeInViewport()
  await expect(back).toBeFocused()
  await page.keyboard.press('Enter')
  await selectorInSight(page, '#eWeek', 3)
}

test('LOOK-CLOSE-KEYS folded week: Back brings Thursday clear of CREW at the day arrow’s landing', async ({ page }) => {
  await closeThursday(page)
  const hit = await page.locator('#eWeek [data-planmenu="3"]').evaluate(el => {
    const r = el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(r.right - 3, r.top + r.height / 2))
  })
  expect.soft(hit, 'the right end belongs to the selector, clear of CREW').toBe(true)
  expect(await dayFront(page, 3), 'D2295: Thursday at the front').toBe(20)
})

test('LOOK-CLOSE-KEYS folded week: one ‹ after Back steps from Thursday to Wednesday', async ({ page }) => {
  await closeThursday(page, true)
  await page.locator('#weekPrev').click()
  await expect.poll(() => dayFront(page, 2), 'one day back from Thursday, forgetting Friday').toBe(20)
})

// Even inside the window, the ring can meet a fixed control. The same x is clear above the arrow.
for (const edge of ['CREW', 'left arrow', 'above the arrow']) {
  test(`LOOK-CLOSE-KEYS folded week: Thursday inside the window, ${edge}`, async ({ page }) => {
    const back = await foldedThursday(page)
    if (edge === 'left arrow') await page.setViewportSize({ width: DESK.width, height: 450 })
    // Measure the live copy first. Templates moves the selector sideways when the preview closes.
    await back.click()
    const live = page.locator('#eWeek [data-planmenu="3"]:not(.pv)')
    const before = await live.evaluate((el, edge) => {
      const week = document.querySelector('#eWeek')!
      const r = el.getBoundingClientRect()
      const left = edge === 'CREW' ? Math.ceil(r.right + 6 - innerWidth) : Math.floor(r.left - 16)
      week.scrollBy({ left, behavior: 'instant' })
      const s = el.getBoundingClientRect()
      const cover = document.querySelector(edge === 'CREW' ? '.ros-rail' : '#weekPrev')!.getBoundingClientRect()
      return { x: week.scrollLeft, inside: s.left >= 4 && s.right <= innerWidth - 4,
        covered: s.left - 4 < cover.right && s.right + 4 > cover.left && s.top - 4 < cover.bottom && s.bottom + 4 > cover.top }
    }, edge)
    const covered = edge !== 'above the arrow'
    expect(before).toMatchObject({ inside: true, covered })
    await page.evaluate(() => {
      const w = window as any
      w.setDayPreview(3, 'd:' + w.dayDrafts(3)[0].id)
    })
    await back.evaluate(el => el.focus({ preventScroll: true }))
    const weekX = () => page.locator('#eWeek').evaluate(el => el.scrollLeft)
    expect(await weekX()).toBe(before.x)
    await page.keyboard.press('Enter')
    await selectorInSight(page, '#eWeek', 3)
    if (covered) expect(await dayFront(page, 3)).toBe(20)
    else expect(await weekX()).toBe(before.x)
  })
}

test("LOOK-CLOSE-KEYS board sideways: Switch in the phone's desktop layout with the day zoomed in", async ({ page }) => {
  await lookAtOtherPlan(page, true)
  await page.setViewportSize({ width: 402, height: 874 })
  await page.locator('#sbMore').click()
  await page.locator('#sbMoreWide').click()
  await page.locator('#schedBoard.sb-wide .sb-main').evaluate(el => (el as HTMLElement).style.setProperty('--sbz', '1.5'))
  const button = page.locator(`${BOARD_BAR} [data-draftgo]`)
  await button.focus()
  await expect(button).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#schedBoard [data-planmenu="0"]')).not.toBeInViewport()
  const week = page.locator('#eWeek')
  const x = await week.evaluate(el => el.scrollLeft)
  await page.keyboard.press('Enter')
  const gaps = await selectorInSight(page, '#schedBoard', 0)
  expect(gaps.left, 'only enough movement for the zoomed ring').toBeLessThan(1)
  expect(await week.evaluate(el => el.scrollLeft)).toBe(x)
})

test("LOOK-CLOSE-KEYS D3990: the week's plans selector has the cyan ring under the keys only", async ({ page }) => {
  await lookNothingToDiscard(page, false)
  const selector = page.locator('#eWeek [data-planmenu="0"]')
  await page.locator(`${WEEK_BAR} [data-golive]`).press('Space')
  await expect(selector).toBeFocused()
  expect(await ringOf(page)).toMatchObject({ style: 'solid', width: '2px', cyan: true })
  await page.keyboard.press('Tab')
  await selector.click()
  await expect(selector).toHaveCSS('outline-style', 'none')
})

for (const onBoard of [false, true]) {
  const where = onBoard ? 'the board' : "Edit Schedule's week"
  const BAR = onBoard ? BOARD_BAR : WEEK_BAR
  const selector = `${onBoard ? '#schedBoard' : '#eWeek'} [data-planmenu="0"]`
  const closed = async (page: Page, why: string) => {
    await page.waitForSelector(BAR, { state: 'detached' })
    await expect.poll(() => keysOnPlanMenu(page), `${why}: the look closed, the keys on the day's plans selector, on the surface pressed`)
      .toEqual({ planMenu: true, onBoard })
  }
  for (const action of ['Back', 'Switch', 'Load', 'Confirm']) {
    test(`LOOK-CLOSE-KEYS ${where}: held Enter on ${action} closes once and opens no plans menu`, async ({ page }) => {
      if (action === 'Switch') await lookAtOtherPlan(page, onBoard)
      else if (action === 'Load') await lookNothingToDiscard(page, onBoard)
      else await lookArmable(page, onBoard)
      const press = action === 'Switch' ? 'draftgo' : action === 'Back' ? 'golive' : 'restore'
      if (action === 'Confirm') {
        await page.locator(`${BAR} [data-restore]`).press('Enter')
        await expect(page.locator(`${BAR} [data-restcancel]`)).toBeFocused()
        await page.keyboard.press('Shift+Tab')
      } else await page.locator(`${BAR} [data-${press}]`).focus()
      const button = page.locator(`${BAR} [data-${press}]`)
      await expect(button).toBeFocused()
      const plan = await button.getAttribute('data-draftid')
      const count = () => page.evaluate(() => (window as any).elogRows(0).length)
      const before = await count()
      await page.keyboard.down('Enter')
      await closed(page, action)  // send the repeats to the redrawn selector, even on a slow machine
      for (let i = 0; i < 3; i++) {
        await page.waitForTimeout(40) // key repeat interval
        await page.keyboard.down('Enter')
      }
      await page.keyboard.up('Enter')
      await expect(page.locator('.wavemenu')).toHaveCount(0)
      await expect(page.locator(selector)).toBeFocused()
      if (action === 'Switch') expect(await page.evaluate(() => (window as any).curDraftId(0))).toBe(plan)
      expect(await count()).toBe(before + (action === 'Switch' || action === 'Confirm' ? 1 : 0))
      await page.keyboard.press('Enter')
      await expect(page.locator('.wavemenu :focus'), 'D1646: a fresh Enter opens the menu under the keys').toBeVisible()
    })
  }
  for (const covered of [true, false]) {
    test(`LOOK-CLOSE-KEYS ${where}: Switch by keyboard with the selector ${covered ? 'under the bar' : 'already clear'}`, async ({ page }) => {
      await lookAtOtherPlan(page, onBoard)
      await page.setViewportSize({ width: 1536, height: 700 })
      const button = page.locator(`${BAR} [data-draftgo]`)
      await button.focus()
      const position = (place = false) => page.locator(selector).evaluate((el, { onBoard, covered, place }) => {
        const bar = document.querySelector(onBoard ? '#schedBoard .sb-top' : '.topbar')!
        const sc = onBoard ? document.querySelector('#schedBoard .sb-boardwrap')! : document.scrollingElement!
        const edge = bar.getBoundingClientRect().bottom
        // On the board the sign-off boxes come back ABOVE the selector. Hide it deep enough to cover it even then.
        const depth = onBoard ? 96 : 22
        if (place) sc.scrollTop += el.getBoundingClientRect().top - edge + (covered ? depth : -10)
        const r = el.getBoundingClientRect()
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        return { onTop: el.contains(hit), underBar: bar.contains(hit), gap: r.top - edge,
          y: sc.scrollTop, x: [scrollX, sc.scrollLeft, document.querySelector('#eWeek')!.scrollLeft], pageY: scrollY }
      }, { onBoard, covered, place })
      const before = await position(true)
      expect(before.underBar).toBe(covered)
      expect(before.onTop).toBe(!covered)
      await expect(button).toBeFocused()
      await page.keyboard.press('Enter')
      await closed(page, 'Switch')
      const after = await position()
      expect(after.onTop, 'the selector is reachable at its centre').toBe(true)
      expect(after.gap, 'the whole selector and its ring clear the bar').toBeGreaterThanOrEqual(4)
      expect(after.x).toEqual(before.x)
      if (onBoard) expect(after.pageY).toBe(before.pageY)
      if (covered) expect(after.gap, 'only enough room for the focus ring').toBeLessThanOrEqual(5)
      else expect(after.y).toBe(before.y)
    })
  }
  test(`LOOK-CLOSE-KEYS ${where}: the armed confirm by the keys loads, and the keys go to the day's plans selector`, async ({ page }) => {
    await lookArmable(page, onBoard)
    await page.locator(`${BAR} [data-restore]`).focus()
    await page.keyboard.press('Enter')                 // arms: the keys on Keep editing (L1)
    await expect.poll(() => focused(page)).toEqual({ text: 'Keep editing', inBar: true, onBoard })
    await page.keyboard.press('Shift+Tab')             // the confirm beside it
    await page.keyboard.press('Enter')
    await expect(page.locator('#toastEl'), 'loaded').toContainText('Monday is back to the Original.')
    await closed(page, 'the confirm')
  })
  test(`LOOK-CLOSE-KEYS ${where}: Load by the keys with nothing to discard closes the look, and the keys go to the day's plans selector`, async ({ page }) => {
    await lookNothingToDiscard(page, onBoard)
    await page.locator(`${BAR} [data-restore]`).focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#toastEl'), 'nothing to load: the note says so').toContainText('Monday is already at')
    await closed(page, 'Load with nothing to discard')
  })
  test(`LOOK-CLOSE-KEYS ${where}: Space loads an older version in one press with nothing to discard`, async ({ page }) => {
    await lookNothingToDiscard(page, onBoard, true)
    await page.locator(`${BAR} [data-restore]`).press('Space')
    await expect(page.locator('#toastEl')).toContainText('Monday is back to the Original. Viewers still see AL1.')
    await closed(page, 'Load the Original over AL1')
  })
  test(`LOOK-CLOSE-KEYS ${where}: "← Back to live copy" by the keys closes the look, and the keys go to the day's plans selector`, async ({ page }) => {
    await lookArmable(page, onBoard)
    await page.locator(`${BAR} [data-golive]`).focus()
    await page.keyboard.press('Enter')
    await closed(page, 'Back to live copy')
  })
  test(`LOOK-CLOSE-KEYS ${where}: "Switch to this plan" by the keys closes the look, and the keys go to the day's plans selector`, async ({ page }) => {
    await lookAtOtherPlan(page, onBoard)
    await page.locator(`${BAR} [data-draftgo]`).focus()
    await page.keyboard.press('Enter')
    await closed(page, 'Switch to this plan')
  })
  test(`LOOK-CLOSE-KEYS ${where}: a MOUSE press of "← Back to live copy" is left as it was — the keys not put on the selector`, async ({ page }) => {
    await lookArmable(page, onBoard)
    await page.click(`${BAR} [data-golive]`)
    await page.waitForSelector(BAR, { state: 'detached' })
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))))
    expect((await keysOnPlanMenu(page)).planMenu, 'a mouse press: the selector not given the keys').toBe(false)
  })
}

/* ---- [LOOK-CLOSE-OTHER-KEYS]: four OLDER ways the keys fell to the page, or under a bar ------------------------------
   Met by [LOOK-CLOSE-KEYS]'s reads and walk (chat 374, 12 Dec 26; its sheet docs/handpass/2026-12-12-look-close-keys.md,
   F2, F3, S4, S14; the fresh read of its fix round 3), outside its four presses. The design guide §2's keyboard table:
   "when it closes, the keyboard goes back to the button that opened it (or the nearest sensible place if that is gone)"
   — here the day's plans selector on the surface pressed, as keysAfterBanner already does for the four closes; and focus
   is "never hidden under a bar that stays". Written red first by chat 377 (13 Dec 26), for Astra's build. */
const keysOn = (page: Page, day: number) => page.evaluate((day) => {
  const a = document.activeElement as HTMLElement | null
  return { planMenu: !!a?.matches(`[data-planmenu="${day}"]`), onBoard: !!a?.closest('#schedBoard') }
}, day)
const settled = (page: Page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))))

/* (2) "That plan is no longer available": the plan is deleted under the open look (as another tab, or a stale button,
   would leave it) and Switch is then pressed by the keys */
for (const onBoard of [false, true]) {
  const where = onBoard ? 'the board' : "Edit Schedule's week"
  const BAR = onBoard ? BOARD_BAR : '#eWeek .dprev-bar'
  const planGone = async (page: Page) => {
    await lookAtOtherPlan(page, onBoard)
    const id = await page.locator(`${BAR} [data-draftgo="0"]`).getAttribute('data-draftid')
    await page.evaluate((id) => { const w = window as any; w.draftDelete(0, id) }, id)   // gone, the banner not yet redrawn
    expect(await page.evaluate((id) => (window as any).dayDrafts(0).some((x: any) => x.id === id), id)).toBe(false)
  }
  test(`LOOK-CLOSE-OTHER-KEYS ${where}: "That plan is no longer available" by the keys — the keys on the day's plans selector`, async ({ page }) => {
    await planGone(page)
    await page.locator(`${BAR} [data-draftgo="0"]`).focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#toastEl')).toContainText('That plan is no longer available')
    await expect.poll(() => keysOn(page, 0), 'the refusal: the keys on the day\'s plans selector, on the surface pressed')
      .toEqual({ planMenu: true, onBoard })
  })
  test(`LOOK-CLOSE-OTHER-KEYS ${where}: "That plan is no longer available" by a MOUSE press — the keys left as they were`, async ({ page }) => {
    await planGone(page)
    await page.locator(`${BAR} [data-draftgo="0"]`).click()
    await expect(page.locator('#toastEl')).toContainText('That plan is no longer available')
    await settled(page)
    expect((await keysOn(page, 0)).planMenu, 'a mouse press: the selector not given the keys').toBe(false)
  })
}

/* (3) "That version is no longer available": Load on a version the day no longer has (a stale button — the look's version
   id changed under it), nothing to discard, so the one press goes straight to the load, which refuses */
for (const onBoard of [false, true]) {
  const where = onBoard ? 'the board' : "Edit Schedule's week"
  const BAR = onBoard ? BOARD_BAR : WEEK_BAR
  test(`LOOK-CLOSE-OTHER-KEYS ${where}: "That version is no longer available" by the keys — the keys on the day's plans selector`, async ({ page }) => {
    await lookNothingToDiscard(page, onBoard, true)
    const load = page.locator(`${BAR} [data-restore="0"]`)
    await load.evaluate((el: HTMLElement) => { el.dataset.rver = 'no-such-version' })
    await load.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#toastEl')).toContainText('That version is no longer available')
    await expect.poll(() => keysOn(page, 0), 'the refusal: the keys on the day\'s plans selector, on the surface pressed')
      .toEqual({ planMenu: true, onBoard })
  })
}

/* (1) THE OIL LIST A KEYBOARD LOAD OPENS (his D818, D862): a published Friday whose load puts back a Training that needs an
   OIL answer (the day made a holiday after it was published — set up as e2e/oil-uncancel-load.spec.ts "D818", through the
   app's own controls; the read's proof P2 of chat 374). The list's window takes the keys; when it closes, its opener —
   the pressed confirm — has gone with the look, so the keys go to the day's plans selector on the surface pressed. */
const OMONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
async function toMonth(p: Page, sel: { mon: string; prev: string; next: string }, y: number, m: number) {
  for (let i = 0; i < 240; i++) {
    const [name, year] = (await p.locator(sel.mon).innerText()).trim().toLowerCase().split(/\s+/)
    const d = y * 12 + (m - 1) - (+year * 12 + OMONTHS.findIndex(x => x.startsWith(name.slice(0, 3))))
    if (!d) return monthStill(p)
    await p.locator(d > 0 ? sel.next : sel.prev).click()
  }
  throw new Error('the calendar never reached the month asked for')
}
const tid = (p: Page, t: string) => p.locator(`[data-testid="${t}"]`)
async function boardOn(p: Page, di: number) {
  await go(p, 'editsched')
  await p.locator(`#eWeek [data-sbday="${di}"]`).first().evaluate((e: HTMLElement) => { e.scrollIntoView({ block: 'center', inline: 'center' }); e.click() })
  await p.locator('#schedBoard .sb-sec').first().waitFor({ state: 'attached' })
}
/* Friday 17 Jul published with a Training on its Ground Programme; the day then made a holiday (its OIL left unanswered by
   Later) and the Training taken off the working copy — so loading the published version puts it back, needing an answer */
async function oilLoadReady(p: Page, savePlan = false) {
  test.setTimeout(150_000)
  p.setDefaultTimeout(15_000)
  await p.setViewportSize({ width: 1440, height: 900 })
  await login(p)
  // Park Plan A before filing the Training on Plan B. A manual rejection survives a switch (D865).
  if (savePlan) {
    await go(p, 'editsched')
    await p.locator('#eWeek [data-planmenu="4"]').click()
    await p.locator('[data-plandup]').click()
    await expect(p.locator('#eWeek [data-planmenu="4"]')).toContainText('Plan B')
  }
  await go(p, 'inputs')
  if (await p.locator('#inCalBtn').getAttribute('aria-pressed') !== 'true') await p.locator('#inCalBtn').click()
  await toMonth(p, { mon: '#inpCal .ic-mon', prev: '#icPrev', next: '#icNext' }, 2026, 7)
  await p.locator('#inpCal [data-icday="2026-07-17"]').focus()
  await p.keyboard.press('Enter')
  await tid(p, 'win-inputsday').waitFor()
  await p.locator('#icPopAdd').click()
  await p.locator('#inpEditPop #inpEditType').selectOption('Training')
  await p.locator('#inpEditPop #inpEditPerson').selectOption('bane')
  const ad = p.locator('#inpEditPop #inpEditAllday'); if (await ad.count() && await ad.isChecked()) await ad.click()
  await p.locator('#inpEditPop #inpEditStart').fill('09:00'); await p.locator('#inpEditPop #inpEditEnd').fill('10:00')
  await p.locator('#inpEditPop #inpEditOwnTitle').fill('Range brief')
  const before = await p.evaluate(() => (window as any).INPUTS.length)
  await p.locator('#inpEditSave').click()
  await p.waitForFunction(n => (window as any).INPUTS.length === n + 1, before)
  const id = await p.evaluate(() => String((window as any).INPUTS[0].iid))
  await tid(p, 'win-inputsday-x').click()
  await boardOn(p, 4)
  const sels = p.locator('#schedBoard .sb-sign select:visible, #schedBoard [data-sign] select:visible')
  for (let i = 0, n = await sels.count(); i < n; i++) {
    const opts = await sels.nth(i).locator('option').evaluateAll(os => os.map(o => (o as HTMLOptionElement).value).filter(v => v && v !== '—'))
    await sels.nth(i).selectOption(opts[Math.min(i, opts.length - 1)])
  }
  const beak = p.locator('#schedBoard [data-beak="4"]:visible')
  await beak.first().click()
  await expect(beak).toHaveCount(0)
  await p.locator('#sbDone').click()
  await go(p, 'inputs')
  await p.locator('#inGear').click()
  await tid(p, 'iset-days').click()
  if (await tid(p, 'days-tab-holidays').count()) await tid(p, 'days-tab-holidays').click()
  await tid(p, 'hol-add').click()
  await tid(p, 'hol-kind-ph').click()
  await tid(p, 'hol-name').fill('Walk holiday')
  await toMonth(p, { mon: '[data-testid="holcal-title"] .dcal-my', prev: '[data-testid="holcal-prev"]', next: '[data-testid="holcal-next"]' }, 2026, 7)
  await tid(p, 'holcal-day-2026-07-17').click()
  await tid(p, 'hol-save').click()
  await expect(tid(p, `odl-yes-${id}`)).toBeVisible()
  await tid(p, 'odl-later').click()
  for (const x of ['win-days-x', 'win-inputsset-x']) if (await tid(p, x).count()) await tid(p, x).click()
  await boardOn(p, 4)
  await p.waitForFunction(id => (window as any).DAYS[4].ground.some((g: any) => String(g.src) === id), id)
  if (savePlan) {
    await p.locator('#schedBoard [data-planmenu="4"]').click()
    await p.locator('[data-plansel]').press('Enter')
    await expect(p.locator('#schedBoard [data-planmenu="4"]')).toContainText('Plan A')
    await p.waitForFunction(id => !(window as any).INPUTS.find((x: any) => String(x.iid) === id).acc, id)
    return id
  }
  const ri = await p.evaluate(id => (window as any).DAYS[4].ground.findIndex((g: any) => String(g.src) === id), id)
  const del = p.locator(`#schedBoard [data-grdel="4.${ri}"]`).first()
  await del.scrollIntoViewIfNeeded(); await del.click()
  await p.waitForFunction(id => (window as any).INPUTS.find((x: any) => String(x.iid) === id).acc !== 'g', id)
  return id
}
for (const onBoard of [false, true]) {
  const where = onBoard ? 'the board' : "Edit Schedule's week"
  const surface = onBoard ? '#schedBoard' : '#eWeek'
  for (const way of ['Escape', 'Later']) {
    test(`LOOK-CLOSE-OTHER-KEYS ${where}: the OIL list a keyboard load opens, closed by ${way} — the keys on the day's plans selector`, async ({ page }) => {
      await oilLoadReady(page)
      if (!onBoard) await page.locator('#sbDone').click()
      await page.locator(`${surface} [data-planmenu="4"]`).first().click()
      const pv = page.locator('[data-planpv]').first()
      const ver = await pv.getAttribute('data-planpv')
      await pv.click()
      const load = page.locator(`${surface} button[data-restore="4"][data-rver="${ver}"]`).first()
      await load.click()                                // arms (a mouse press — L1 untouched)
      await load.focus()
      await page.keyboard.press('Enter')                // the armed confirm, by the keys
      const win = tid(page, 'win-oilday')
      await expect(win).toBeVisible()
      await expect.poll(() => win.evaluate((w: HTMLElement) => w.contains(document.activeElement)), 'the list took the keys').toBe(true)
      if (way === 'Escape') await page.keyboard.press('Escape')
      else { await tid(page, 'odl-later').focus(); await page.keyboard.press('Enter') }
      await expect(win).toHaveCount(0)
      await expect.poll(() => keysOn(page, 4), 'the list closed: the keys on the day\'s plans selector, on the surface pressed')
        .toEqual({ planMenu: true, onBoard })
    })
  }
}

for (const door of ['banner', 'plans menu', 'Manage plans', 'Manage plans on the week', 'mouse', 'keys moved', 'empty list', 'bell'] as const) {
  test(`LOOK-CLOSE-OTHER-KEYS D865: Switch (${door}) — only the keyboard switch's own list returns to plans when it still has focus`, async ({ page }) => {
    await oilLoadReady(page, true)
    const surface = door === 'plans menu' || door === 'Manage plans on the week' ? '#eWeek' : '#schedBoard'
    if (surface === '#eWeek') await page.locator('#sbDone').click()
    const menu = page.locator(`${surface} [data-planmenu="4"]`)
    if (door === 'plans menu' || door === 'Manage plans' || door === 'Manage plans on the week') {
      await menu.press('Enter')
      if (door === 'plans menu') await page.locator('[data-plansel]').press('Enter')
      else {
        await page.locator('[data-planmanage]').press('Enter')
        await page.locator('#draftsModal .tpl-tab').last().press('Enter')
        await page.locator('#draftsModal').getByRole('button', { name: 'Select', exact: true }).press('Enter')
      }
    } else {
      await page.evaluate(() => {
        const w = window as any
        w.setDayPreview(4, 'd:' + w.dayDrafts(4)[1].id)
      })
      const switchPlan = page.locator('#schedBoard [data-draftgo="4"]')
      if (door === 'mouse') await switchPlan.click()
      else await switchPlan.press('Space')
    }
    const list = tid(page, 'win-oilday')
    await expect(list).toBeFocused()
    if (door === 'banner') {
      await tid(page, 'odl-noall').press('Enter')
      await tid(page, 'odl-save').press('Enter')
    } else if (door === 'keys moved') {
      await page.locator('#sbDone').focus()
      await page.keyboard.press('Escape')
    } else if (door === 'empty list') {
      // Someone else answered while the window was up. Its foot has just Close now.
      await list.evaluate(el => {
        const w = window as any
        for (const no of el.querySelectorAll<HTMLElement>('[data-testid^="odl-no-"]')) {
          const id = no.dataset.testid!.slice('odl-no-'.length)
          const input = w.INPUTS.find((x: any) => String(x.iid) === id)
          input.oil = { ...input.oil, '2026-07-17': 0 }
        }
        w.renderScheduler()
      })
      await tid(page, 'odl-close').press('Enter')
    } else if (door === 'bell') {
      // The same dates keep the same window. The holiday notice must not inherit the switch's return.
      await page.locator('#sbBell').press('Enter')
      await page.locator('.bell-list .bl-line').filter({ hasText: 'Walk holiday' }).first().press('Enter')
      await expect(tid(page, 'bell-list')).toHaveCount(0)
      await tid(page, 'odl-later').press('Enter')
    } else await tid(page, 'win-oilday-x').press('Enter')
    await expect(list).toHaveCount(0)
    await settled(page)
    if (door === 'mouse' || door === 'bell') await expect(menu).not.toBeFocused()
    else if (door === 'keys moved') await expect(page.locator('#sbDone')).toBeFocused()
    else await selectorInSight(page, surface, 4)
  })
}

/* (4) THE BANNER'S OWN LANDINGS UNDER THE FOLDED CREW TAB (the fresh read of [LOOK-CLOSE-KEYS] fix round 3, H1's sibling):
   Thursday published with an edit waiting, the crew panel folded, the day placed so its banner's Load sits under the CREW
   tab. Load armed by the keys puts them on Keep editing ([BANNER-OLD-FINDS] L1) — the browser's own focus scroll counts a
   button inside the week's box as seen even under the tab. Then Keep editing by the keys puts them back on Load. Each must
   sit clear of the tab, its ring too (the guide: focus never hidden under a bar that stays). */
async function foldedArmableThursday(page: Page) {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    const g = w.signOf(3); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    w.setDayApproved(3, true)
    w.txtSet('dn:3.0', 'A CHANGE NOT YET PUBLISHED'); w.afterSchedMutate()
    w.setDayPreview(3, w.dayCurVer(3))
  })
  await page.locator('.ros-rail').click()
  await expect(page.locator('body')).toHaveClass(/ros-collapsed/)
  const load = page.locator('#eWeek section.day[data-day="3"] .dprev-bar [data-restore="3"]')
  await load.waitFor()
  /* the day's right end under the tab, at the tab's height */
  const covered = await load.evaluate((el: HTMLElement) => {
    const rail = document.querySelector('.ros-rail')!.getBoundingClientRect()
    const week = document.querySelector('#eWeek')!
    let r = el.getBoundingClientRect()
    week.scrollBy({ left: r.right - (rail.left + rail.width / 2), behavior: 'instant' })
    r = el.getBoundingClientRect()
    window.scrollBy({ top: r.top + r.height / 2 - (rail.top + rail.height / 2), behavior: 'instant' })
    r = el.getBoundingClientRect()
    return r.left < rail.right && r.right > rail.left && r.top < rail.bottom && r.bottom > rail.top
  })
  expect(covered, 'the setup: Load sits under the CREW tab').toBe(true)
  return load
}
const clearOfRail = (page: Page, sel: string) => page.locator(sel).first().evaluate((el: HTMLElement) => {
  const r = el.getBoundingClientRect()
  const ring = 4
  const bars = [...document.querySelectorAll('.ros-collapsed .ros-rail, .week-nav')].map(b => b.getBoundingClientRect())
  const under = bars.some(b => r.left - ring < b.right && r.right + ring > b.left && r.top - ring < b.bottom && r.bottom + ring > b.top)
  return { under, onTop: el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)), focused: document.activeElement === el }
})
test('LOOK-CLOSE-OTHER-KEYS folded week: Load armed by the keys — Keep editing lands clear of the CREW tab', async ({ page }) => {
  const load = await foldedArmableThursday(page)
  await load.evaluate((el: HTMLElement) => el.focus({ preventScroll: true }))
  await page.keyboard.press('Enter')
  const keep = '#eWeek section.day[data-day="3"] .dprev-bar [data-restcancel="3"]'
  await expect(page.locator(keep)).toBeFocused()
  await expect.poll(() => clearOfRail(page, keep), 'Keep editing, its ring too, clear of the CREW tab and the arrows')
    .toEqual({ under: false, onTop: true, focused: true })
})
test('LOOK-CLOSE-OTHER-KEYS folded week: Keep editing by the keys — Load lands clear of the CREW tab', async ({ page }) => {
  const load = await foldedArmableThursday(page)
  await load.click()                                    // arm by the mouse: nothing moves (L1)
  const keep = page.locator('#eWeek section.day[data-day="3"] .dprev-bar [data-restcancel="3"]')
  await keep.waitFor()
  /* Keep editing placed under the tab too, then pressed by the keys */
  await keep.evaluate((el: HTMLElement) => {
    const rail = document.querySelector('.ros-rail')!.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    document.querySelector('#eWeek')!.scrollBy({ left: r.right - (rail.left + rail.width / 2), behavior: 'instant' })
    el.focus({ preventScroll: true })
  })
  await page.keyboard.press('Enter')
  const back = '#eWeek section.day[data-day="3"] .dprev-bar [data-restore="3"]'
  await expect(page.locator(back)).toBeFocused()
  await expect.poll(() => clearOfRail(page, back), 'Load, its ring too, clear of the CREW tab and the arrows')
    .toEqual({ under: false, onTop: true, focused: true })
})

/* The fresh blind Opus read of Astra's build 1 (chat 377, 13 Dec 26), F1 and F2, reproduced by the host; written red
   before fix round 1. The keyboard's confirmed load on the WEEK's Friday, which opens the OIL list. */
async function keyboardLoadOnWeek(page: Page) {
  await oilLoadReady(page)
  await page.locator('#sbDone').click()
  await page.locator('#eWeek [data-planmenu="4"]').first().click()
  const pv = page.locator('[data-planpv]').first()
  const ver = await pv.getAttribute('data-planpv')
  await pv.click()
  const load = page.locator(`#eWeek button[data-restore="4"][data-rver="${ver}"]`).first()
  await load.click()                                // arms (a mouse press)
  await load.focus()
  await page.keyboard.press('Enter')                // the armed confirm, by the keys
  const win = tid(page, 'win-oilday')
  await expect(win).toBeVisible()
  await expect.poll(() => win.evaluate((w: HTMLElement) => w.contains(document.activeElement))).toBe(true)
  return { win, ver: ver! }
}
/* F1: the list a keyboard load opened, closed by a MOUSE press of Later after the week was moved to Monday (the page
   behind works while the list is up — D641). A mouse press is left as it was: the week stays, the selector takes no keys */
test('LOOK-CLOSE-OTHER-KEYS: a MOUSE Later on the list a keyboard load opened moves neither the week nor the keys', async ({ page }) => {
  const { win } = await keyboardLoadOnWeek(page)
  /* narrower than oilLoadReady's 1440, so Monday at the front leaves Friday off screen on any machine's letters (at 1440
     GitHub's narrower font kept Friday in sight, and the set-up below failed — pull request 966's run, 13 Dec 26) */
  await page.setViewportSize({ width: 1000, height: 900 })
  await settled(page)
  /* Monday to the front, again until it stays: on a slower machine the load's own glide to Friday can still be running
     and pull the week back after one scroll (GitHub's run, 13 Dec 26) */
  const fridayHidden = () => page.locator('#eWeek [data-planmenu="4"]').evaluate((el: HTMLElement) =>
    el.getBoundingClientRect().left >= document.querySelector('#eWeek')!.getBoundingClientRect().right)
  await expect.poll(async () => {
    await page.evaluate(() => {
      const w = document.querySelector('#eWeek') as HTMLElement
      w.scrollLeft = 0
      w.dispatchEvent(new Event('scroll'))
    })
    await settled(page)
    /* at the far left, not on the way there: a smooth scroll still sliding was read at 163 on GitHub's run, then came to
       rest at 0 after the press and read as the week moved */
    return (await fridayHidden()) && await page.evaluate(() => (document.querySelector('#eWeek') as HTMLElement).scrollLeft === 0)
  }, 'the setup: Friday out of sight, the week at rest on Monday').toBe(true)
  const left = await page.evaluate(() => (document.querySelector('#eWeek') as HTMLElement).scrollLeft)
  await tid(page, 'odl-later').click()
  await expect(win).toHaveCount(0)
  await settled(page); await settled(page)
  expect(await page.evaluate(() => (document.querySelector('#eWeek') as HTMLElement).scrollLeft), 'the week not moved by a mouse press').toBe(left)
  await expect(page.locator('#eWeek [data-planmenu="4"]')).not.toBeFocused()
})
/* F2: a look opened on Friday while the list is up (the keys: out of the list, Friday's plans menu, a version, back into
   the list), then Later by the keys: Friday's selector is drawn as the look's (class pv) — it takes the keys */
test("LOOK-CLOSE-OTHER-KEYS: a look opened on the day while the list is up — Later by the keys still lands on the day's selector", async ({ page }) => {
  const { win, ver } = await keyboardLoadOnWeek(page)
  await page.evaluate((ver) => { const w = window as any; w.setDayPreview(4, ver) }, ver)
  await expect(page.locator('#eWeek [data-planmenu="4"].pv')).toHaveCount(1)
  await tid(page, 'odl-later').focus()
  await page.keyboard.press('Enter')
  await expect(win).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.matches('#eWeek [data-planmenu="4"]')),
    "the keys on Friday's plans selector, the one drawn").toBe(true)
})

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

/* ---- L5's own fault (Astra's code read, 4 Dec 26): a refused name, then ONE press of Select or Delete plan ----------
   Each button now puts the typed name in as its press ends, then does its own work — and that work says its own note
   ("Switched to …", "… plan deleted"). The note is one line whose words are replaced, so the refusal ("A plan needs a
   name", "Another plan on this day already has that name") was overwritten in the same click: the name stayed as it
   was and nothing said why. The old blur showed the refusal a moment first. Both are said now, the refusal first. */
const REFUSED = { empty: 'A plan needs a name', duplicate: 'Another plan on this day already has that name' } as const
/* the window on the plan that is NOT the live day (Select and Delete plan are greyed on the live one); returns its id */
async function onSpare(page: Page) {
  await renameWindow(page, DESK)
  const spare: string = await page.evaluate(() => { const w = window as any; return w.dayDrafts(0).find((t: any) => t.id !== w.curDraftId(0)).id })
  const name: string = await page.evaluate((id) => (window as any).dayDrafts(0).find((t: any) => t.id === id).name, spare)
  const tab = page.locator('#draftsModal .tpl-tab').filter({ hasText: new RegExp(`^${name}$`) })
  await tab.click()
  await expect(page.locator('#draftsModal .tpl-name'), 'the spare plan open in the window').toHaveValue(name)
  return { spare, name }
}
for (const ctl of ['Select', 'Delete plan'] as const) {
  for (const why of ['empty', 'duplicate'] as const) {
    test(`L5: a refused name (${why}), then ONE click of ${ctl} — the refusal is still said, and the name kept`, async ({ page }) => {
      const { spare, name } = await onSpare(page)
      const liveName: string = await page.evaluate(() => { const w = window as any; return w.dayDrafts(0).find((t: any) => t.id === w.curDraftId(0)).name })
      await page.locator('#draftsModal .tpl-name').click(); await page.keyboard.press('Control+A')
      if (why === 'empty') await page.keyboard.press('Backspace'); else await page.keyboard.type(liveName)
      await page.locator('#draftsModal .modal-foot .abtn').filter({ hasText: new RegExp(`^${ctl}$`) }).click()
      await expect(page.locator('#toastEl'), 'the note still says why the name was not taken').toContainText(REFUSED[why])
      if (ctl === 'Select') {
        await expect(page.locator('#toastEl'), "and the switch's own note is said too").toContainText(`is now "${name}"`)
        expect(await page.evaluate(() => (window as any).curDraftId(0)), 'the plan is the live day').toBe(spare)
        expect(await page.evaluate((id) => (window as any).dayDrafts(0).find((t: any) => t.id === id).name, spare), 'its name as it was').toBe(name)
      } else {
        await expect(page.locator('#toastEl'), "and the delete's own note is said too").toContainText(`"${name}" plan deleted`)
      }
    })
  }
}
test('L5: a good new name, then ONE click of Select — saved once, switched once; Undo takes back the switch, then the name; Redo both', async ({ page }) => {
  const { spare } = await onSpare(page)
  const live0: string = await page.evaluate(() => (window as any).curDraftId(0))
  await page.locator('#draftsModal .tpl-name').click(); await page.keyboard.press('Control+A'); await page.keyboard.type('Charlie')
  await page.locator('#draftsModal .modal-foot .abtn').filter({ hasText: /^Select$/ }).click()
  const state = () => page.evaluate((id) => { const w = window as any; return { live: w.curDraftId(0), name: w.dayDrafts(0).find((t: any) => t.id === id).name } }, spare)
  await expect.poll(state, 'renamed and switched').toEqual({ live: spare, name: 'Charlie' })
  await expect(page.locator('#toastEl'), 'switched').toContainText('is now "Charlie"')
  await expect(page.locator('#toastEl'), 'no refusal said').not.toContainText(REFUSED.duplicate)
  await page.locator('#draftsModal .modal-foot .abtn.primary').click()
  await expect(page.locator('#draftsModal .modal-box')).toHaveCount(0)
  await page.locator('#undoBtn').click()
  await expect.poll(state, 'one Undo: the switch taken back, the name kept').toEqual({ live: live0, name: 'Charlie' })
  await page.locator('#undoBtn').click()
  /* the setup's own renames were made outside the undo list, so the name the second Undo brings back is the one the list
     last held — not `name`; what matters is that Charlie is taken back by the second press, not the first */
  await expect.poll(async () => (await state()).name, 'a second Undo: the name taken back').not.toBe('Charlie')
  expect((await state()).live, 'still the plan the first Undo put back').toBe(live0)
  await page.locator('#redoBtn').click()
  await page.locator('#redoBtn').click()
  await expect.poll(state, 'Redo twice: both again').toEqual({ live: spare, name: 'Charlie' })
})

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
    expect(await checksBox(page), 'the banner sits in a box that scrolls — his D3294 ("B1 B"): it stays inside the Live Checks box').toBe(true)
    await page.evaluate(() => { const a = document.querySelector('[data-bof271]')!; a.scrollTop = a.scrollHeight })
    if (sel === '.availwin') await page.locator('#schedBoard .pv-frozen [data-oilsent]:visible').first().click()
    else await page.click('#sbHist')
    await page.waitForSelector(`${sel}:not([hidden])`, { state: 'visible' })
    await page.evaluate(() => { document.querySelector('[data-bof271]')!.scrollTop = 0 })
    await expect.poll(async () => (await winTop(page, sel)) >= Math.round((await bar(page)).bottom), 'scrolled back: the window starts below the banner').toBe(true)
    for (const h of (await bar(page)).hits) expect(h, 'every button of the banner is reachable').toMatch(/reachable$/)
  })
}

/* ---- L8, a window only resized by its corner (the walk's Fable W6 / Astra 20, 4 Dec 26) ----------------------------
   His D1523: a window resized but never moved keeps his size and left edge, its top the app's. The walk made the window
   taller by its corner over the board's look, then narrowed the side column: the window jumped to its no-banner place,
   over Back, the confirm and Keep editing. */
async function resizeByCorner(page: Page, sel: string, dw: number, dh: number) {
  const r = (await page.locator(`${sel}:not([hidden])`).first().boundingBox())!
  const x = r.x + r.width - 4, y = r.y + r.height - 4
  await page.mouse.move(x, y); await page.mouse.down()
  for (let i = 1; i <= 8; i++) await page.mouse.move(x + dw * i / 8, y + dh * i / 8)
  await page.mouse.up()
}
for (const [name, sel] of [['ALL AVAIL', '.availwin'], ['changes', '.chgwin']] as const) {
  test(`L8 desktop: the ${name} window resized by its corner still follows the board's banner as the side column narrows`, async ({ page }) => {
    await boardLookWide(page)
    if (sel === '.availwin') await page.locator('#schedBoard .pv-frozen [data-oilsent]:visible').first().click()
    else await page.click('#sbHist')
    await page.waitForSelector(`${sel}:not([hidden])`, { state: 'visible' })
    const before = (await page.locator(`${sel}:not([hidden])`).first().boundingBox())!
    await resizeByCorner(page, sel, 0, 120)
    await expect.poll(async () => (await page.locator(`${sel}:not([hidden])`).first().boundingBox())!.height, 'resized taller').toBeGreaterThan(before.height + 60)
    const left = (await page.locator(`${sel}:not([hidden])`).first().boundingBox())!.x
    await page.focus('#schedBoard [data-sidegrip]'); await page.keyboard.press('Home')
    const thin = await bar(page)
    await expect.poll(async () => (await winTop(page, sel)) >= Math.round(thin.bottom), 'the window starts below the grown banner').toBe(true)
    for (const h of (await bar(page)).hits) expect(h, 'every button of the banner is reachable').toMatch(/reachable$/)
    expect(Math.round((await page.locator(`${sel}:not([hidden])`).first().boundingBox())!.x), 'its left edge his').toBe(Math.round(left))
  })
}

/* ---- his "B2-B7 as recommended" (4 Dec 26): D3295, D3296, D3297 — look only, [BANNER-OLD-FINDS] --------------------- */
const ringOf = (page: Page) => page.evaluate(() => {
  const a = document.activeElement as HTMLElement, cs = getComputedStyle(a)
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
  const probe = document.createElement('i'); probe.style.color = acc; document.body.appendChild(probe)
  const accRgb = getComputedStyle(probe).color; probe.remove()
  return { text: (a.innerText || a.tagName).trim().slice(0, 30), style: cs.outlineStyle, width: cs.outlineWidth, cyan: cs.outlineColor === accRgb }
})
test("D3295: under the keys the look banner's buttons wear the app's cyan ring", async ({ page }) => {
  await lookArmable(page, false)
  await page.locator(`${WEEK_BAR} [data-golive]`).focus()
  await page.keyboard.press('Tab')
  expect(await ringOf(page), 'Load, reached by Tab').toEqual({ text: 'Load onto working copy', style: 'solid', width: '2px', cyan: true })
  await page.keyboard.press('Shift+Tab')
  expect((await ringOf(page)).cyan, 'Back too').toBe(true)
})
test("D3297: View-only Sched's day drop-down keeps the keys after a keyboard pick, with the cyan ring", async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => { const w = window as any; const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(0, true); w.txtSet('dn:0.0', 'A CHANGE NOT YET PUBLISHED'); w.afterSchedMutate() })
  await go(page, 'viewsched')
  const sel = '#vWeek select[data-vwork="0"]'
  await page.waitForSelector(sel, { state: 'visible' })
  await page.locator(sel).focus()
  const v0 = await page.locator(sel).inputValue()
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => page.locator(sel).inputValue(), 'the pick took').not.toBe(v0)
  await expect.poll(() => page.evaluate((s) => document.activeElement === document.querySelector(s), sel), 'the keys stay on the redrawn drop-down').toBe(true)
  expect((await ringOf(page)).cyan, "its ring the app's cyan").toBe(true)
  await page.keyboard.press('ArrowUp')
  await expect.poll(() => page.locator(sel).inputValue(), 'a second arrow moves it back').toBe(v0)
})
/* the fix read of 4 Dec 26 (F1, F2): View-only's day carries one drop-down — on a published day the issued / working one
   (`data-vwork`), on a day not yet published that has plans the plans one (`data-dver`) — and D3297 is "the day's
   version drop-down": both keep the keys after a pick BY THE KEYS; a pick by the mouse is left as it was (the keys not
   put back) */
async function viewWithPlans(page: Page) {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => { const w = window as any; w.draftDup(0); w.afterSchedMutate() })
  await go(page, 'viewsched')
  const sel = '#vWeek select[data-dver="0"]'
  await page.waitForSelector(sel, { state: 'visible' })
  return sel
}
const holds = (page: Page, sel: string) => page.evaluate((s) => document.activeElement === document.querySelector(s), sel)
test("D3297: View-only Sched's plans drop-down (a day not yet published) keeps the keys after a keyboard pick too", async ({ page }) => {
  const sel = await viewWithPlans(page)
  await page.locator(sel).focus()
  const v0 = await page.locator(sel).inputValue()
  /* the live plan is the list's last choice, so the first arrow goes up */
  await page.keyboard.press('ArrowUp')
  await expect.poll(() => page.locator(sel).inputValue(), 'the pick took').not.toBe(v0)
  await expect.poll(() => holds(page, sel), 'the keys stay on the redrawn drop-down').toBe(true)
  expect((await ringOf(page)).cyan, "its ring the app's cyan").toBe(true)
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => page.locator(sel).inputValue(), 'a second arrow moves it back').toBe(v0)
})
for (const kind of ['vwork', 'dver'] as const) {
  test(`D3297: a MOUSE pick on View-only's ${kind === 'vwork' ? 'issued / working' : 'plans'} drop-down is left as it was — the keys not put back`, async ({ page }) => {
    let sel: string
    if (kind === 'dver') sel = await viewWithPlans(page)
    else {
      await page.setViewportSize(DESK)
      await login(page, 'a')
      await go(page, 'editsched')
      await page.evaluate(() => { const w = window as any; const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(0, true); w.txtSet('dn:0.0', 'A CHANGE NOT YET PUBLISHED'); w.afterSchedMutate() })
      await go(page, 'viewsched')
      sel = '#vWeek select[data-vwork="0"]'
      await page.waitForSelector(sel, { state: 'visible' })
    }
    /* a key pressed first (the second fix read's F1): the mouse press after it must still decide */
    await page.locator(sel).focus(); await page.keyboard.press('Shift')
    const b = (await page.locator(sel).boundingBox())!
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    const opts = await page.locator(`${sel} option`).evaluateAll(os => os.map(o => (o as HTMLOptionElement).value))
    const v0 = await page.locator(sel).inputValue()
    await page.locator(sel).selectOption(opts.find(v => v !== v0)!)
    await expect.poll(() => page.locator(sel).inputValue(), 'the pick took').not.toBe(v0)
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
    expect(await holds(page, sel), 'a mouse pick: the redrawn drop-down not given the keys').toBe(false)
  })
}
/* the fix read's F3: D3296's room after Sunday is exact where the page's scroll bar floats (a phone, a tablet); in a
   narrow desktop window with a scroll bar that takes room, the week is narrower than the screen, so the room ran past
   Sunday's resting place — crossing back a week landed there and Sunday hopped onto its place as the glide's copies came
   off. The cross back lands on Sunday's own resting place, as Monday's always did ([WEEK-SWIPE-CROSS]). */
test.describe('D3296 narrow desktop', () => {
  test("D3296: in a narrow desktop window crossing back a week lands Sunday where it then rests — no hop", async ({ baseURL }) => {
    /* a test browser hides its scroll bars by default; a Windows PC's take room, so this one shows them */
    const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] })
    const context = await browser.newContext({ baseURL, viewport: { width: 800, height: 700 }, hasTouch: true, isMobile: false })
    const page = await context.newPage()
    try {
    await login(page, 'a')
    await go(page, 'editsched')
    await page.waitForSelector('#eWeek section.day[data-day="6"]', { state: 'attached' })
    const bar = await page.evaluate(() => innerWidth - document.documentElement.clientWidth)
    expect(bar, 'the premise: a scroll bar that takes room').toBeGreaterThan(0)
    const cdp = await context.newCDPSession(page)
    await page.evaluate(() => { const w = document.getElementById('eWeek')!; w.style.scrollBehavior = 'auto'; w.scrollLeft = 0; w.style.scrollBehavior = '' })
    await page.waitForTimeout(300)
    const from = await page.evaluate(() => (window as any).CURWEEK)
    await page.evaluate(() => {
      const w = window as any; w.__s = []
      const tick = () => {
        const s = document.querySelector('#eWeek .day[data-day="6"]')
        const copies = [...document.body.children].some(c => (c as HTMLElement).style.position === 'fixed' && c.classList.contains('week'))
        w.__s.push(copies || !s ? null : Math.round(s.getBoundingClientRect().left))
        if (w.__s.length < 300) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 80, y: 430, id: 1 }] })
    for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 80 + 22 * i, y: 430, id: 1 }] }); await page.waitForTimeout(16) }
    await page.waitForTimeout(60)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.waitForFunction(w => (window as any).CURWEEK !== w, from, { timeout: 3000 })
    await page.waitForFunction(() => ![...document.body.children].some(c => (c as HTMLElement).style.position === 'fixed' && c.classList.contains('week')), undefined, { timeout: 3000 })
    await page.waitForTimeout(600)
    const s: (number | null)[] = await page.evaluate(() => (window as any).__s)
    const live = s.filter((x): x is number => x != null)
    const rest = live[live.length - 1]
    /* from the first frame the real Sunday shows again after the copies are off, it never moves */
    const firstAfter = s.lastIndexOf(null) + 1
    const after = [...new Set(s.slice(firstAfter).filter(x => x != null))]
    expect(after, `Sunday never moves once the copies are off (rests at ${rest}px)`).toHaveLength(1)
    } finally { await browser.close() }
  })
})
test.describe('D3296 phone', () => {
  test.use({ hasTouch: true, isMobile: true })
  test("D3296: on a phone the week's Sunday stops clear of the parked AIRCREW tab, no day narrower", async ({ page }) => {
    await page.setViewportSize({ width: 402, height: 874 })
    await login(page, 'a')
    await go(page, 'editsched')
    await page.waitForSelector('#eWeek section.day[data-day="6"]', { state: 'attached' })
    /* to Sunday as a person goes there: the top bar's calendar, then 19 Jul (the demo week's Sunday) */
    await page.locator('button.filt-cal').filter({ visible: true }).first().tap()
    await page.locator('#weekCal [data-iso="2026-07-19"]').filter({ visible: true }).first().tap()
    await expect.poll(() => page.evaluate(() => { const w = document.getElementById('eWeek')!; const r = document.querySelector('#eWeek section.day[data-day="6"]')!.getBoundingClientRect(); return r.left >= 0 && r.left < w.clientWidth / 2 }), 'Sunday in view').toBe(true)
    /* where it rests: the week's scroll still for two frames running (its snap settling), never a fixed wait (D87) */
    await expect.poll(() => page.evaluate(() => new Promise<boolean>(res => { const w = document.getElementById('eWeek')!; const a = w.scrollLeft; requestAnimationFrame(() => requestAnimationFrame(() => res(w.scrollLeft === a))) })), 'the week at rest').toBe(true)
    const m = await page.evaluate(() => {
      const tab = [...document.querySelectorAll<HTMLElement>('body *')].filter(e => e.childElementCount === 0 && e.textContent!.trim() === 'AIRCREW' && e.getBoundingClientRect().width > 0)
        .map(e => e.getBoundingClientRect().left).sort((a, b) => b - a)[0]
      const box = (di: number) => document.querySelector(`#eWeek section.day[data-day="${di}"]`)!.getBoundingClientRect()
      const sun = document.querySelector('#eWeek section.day[data-day="6"]')!
      const ctl = [...sun.querySelectorAll<HTMLElement>('input, textarea, select, button, .txed, .seat')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.bottom > 0 && r.top < innerHeight)
      return { tab, ctlRight: Math.max(...ctl.map(r => r.right)), sunW: Math.round(box(6).width), monW: Math.round(box(0).width) }
    })
    expect(m.tab, 'the AIRCREW tab is parked on the right').toBeGreaterThan(300)
    expect(m.ctlRight, 'no word box or button of Sunday under the tab').toBeLessThanOrEqual(m.tab)
    expect(m.sunW, 'Sunday no narrower than Monday').toBe(m.monW)
  })
})

/* ---- [LOOK-CLOSE-377-LEADS] (a): the banner's landings under the week's foot scroll bar -------------------------------
   The fresh Opus read of [LOOK-CLOSE-OTHER-KEYS] build 1 (F3), reproduced by chat 382 on 13 Dec 26: on a short window
   the week's foot scroll bar (fixed at the window's foot at desktop widths) covered "Keep editing" after Load was armed
   by the keys, and Load after Keep editing — the landing took the window's foot as the visible foot. At 1000×450 the
   button's foot sat 5px under the bar, its ring 9px; at 874×402 (a phone on its side) 10px of the button. The design
   guide: focus never hidden under a bar that stays. */
const clearOfFootBar = (page: Page, sel: string) => page.locator(sel).first().evaluate((el: HTMLElement) => {
  const r = el.getBoundingClientRect()
  const bar = document.querySelector('.hscroll.on')
  const top = bar ? bar.getBoundingClientRect().top : innerHeight
  const ring = 4
  return { under: r.bottom + ring > top, onTop: el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)), focused: document.activeElement === el }
})
/* the button's foot 10px into the bar, as far as the page can scroll; true when it is partly under the bar */
const pushUnderFootBar = (page: Page, sel: string) => page.locator(sel).first().evaluate((el: HTMLElement) => {
  const bar = document.querySelector('.hscroll.on')
  if (!bar) return false
  window.scrollBy({ top: el.getBoundingClientRect().bottom - (bar.getBoundingClientRect().top + 10), behavior: 'instant' })
  return el.getBoundingClientRect().bottom > bar.getBoundingClientRect().top
})
for (const size of [{ width: 1000, height: 450 }, { width: 874, height: 402 }]) {
  test(`LOOK-CLOSE-377-LEADS (a) ${size.width}×${size.height}: Keep editing and Load, pressed by the keys, land clear of the week's foot scroll bar`, async ({ page }) => {
    await lookArmable(page, false)
    await page.setViewportSize(size)
    await settled(page)
    const load = `${WEEK_BAR} [data-restore="0"]`
    /* where Load falls depends on the machine's letters (GitHub's run of pull request 970: at 1000×450 its page could not
       scroll Load down to the bar). So the window is made just short enough that Load, at the page's top, already
       reaches 10px into the bar — the same squeeze on every machine */
    const fit = await page.locator(load).evaluate((el: HTMLElement) => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      const bar = document.querySelector('.hscroll.on')
      return bar ? Math.floor(el.getBoundingClientRect().bottom + bar.getBoundingClientRect().height - 10) : 0
    })
    if (fit && fit < size.height) { await page.setViewportSize({ width: size.width, height: fit }); await settled(page) }
    expect(await pushUnderFootBar(page, load), 'the setup: Load sits partly under the foot scroll bar').toBe(true)
    await page.locator(load).evaluate((el: HTMLElement) => el.focus({ preventScroll: true }))
    await page.keyboard.press('Enter')
    const keep = `${WEEK_BAR} [data-restcancel="0"]`
    await expect(page.locator(keep)).toBeFocused()
    await expect.poll(() => clearOfFootBar(page, keep), 'Keep editing, its ring too, clear of the foot scroll bar')
      .toEqual({ under: false, onTop: true, focused: true })
    /* Keep editing put back under the bar, then pressed by the keys: Load must land clear too */
    expect(await pushUnderFootBar(page, keep), 'the setup: Keep editing sits partly under the foot scroll bar').toBe(true)
    await page.keyboard.press('Enter')
    await expect(page.locator(load)).toBeFocused()
    await expect.poll(() => clearOfFootBar(page, load), 'Load, its ring too, clear of the foot scroll bar')
      .toEqual({ under: false, onTop: true, focused: true })
  })
}

/* ---- his D4004 (13 Dec 26, "Q1 yes" — it restates D3999, question C1 "B", whole, a keyboard switch added): ✓ Done with
   the OIL list still up, then the list closed by the keys ---------------------------------------------------------------
   A keyboard load or a keyboard switch of plans on the board opens the OIL list; the board is closed by ✓ Done with the
   list still up; the list is then closed by the keys. The board's selector is gone with the board: the keys go to that
   day's plans selector on Edit Schedule's week, with the cyan ring (before D3999 they fell to the page — chat 377's walk,
   C8; after a switch they still did until D4004 — chat 382's read, Q1). Every keyboard close of the list is read the
   same, and every keyboard switch on the board — the plans list's row, the banner's "Switch to this plan", Manage plans'
   Select (the agent's readings); a mouse close still moves nothing. */
for (const way of ['Later', 'Escape', 'mouse Later'] as const) {
  test(`D4004 (load): ✓ Done with the OIL list up, then ${way} — ${way === 'mouse Later' ? 'the keys not moved' : "the keys on the day's plans selector on the week"}`, async ({ page }) => {
    await oilLoadReady(page)
    await page.locator('#schedBoard [data-planmenu="4"]').first().click()
    const pv = page.locator('[data-planpv]').first()
    const ver = await pv.getAttribute('data-planpv')
    await pv.click()
    const load = page.locator(`#schedBoard button[data-restore="4"][data-rver="${ver}"]`).first()
    await load.click()                                // arms (a mouse press — L1 untouched)
    await load.focus()
    await page.keyboard.press('Enter')                // the armed confirm, by the keys
    const win = tid(page, 'win-oilday')
    await expect(win).toBeVisible()
    await page.locator('#sbDone').click()             // the board closed with the list still up
    await expect(page.locator('#schedBoard')).toBeHidden()
    await expect(win).toBeVisible()
    if (way === 'mouse Later') await tid(page, 'odl-later').click()
    else if (way === 'Later') { await tid(page, 'odl-later').focus(); await page.keyboard.press('Enter') }
    else { await win.focus(); await page.keyboard.press('Escape') }
    await expect(win).toHaveCount(0)
    await settled(page); await settled(page)
    if (way === 'mouse Later') await expect(page.locator('#eWeek [data-planmenu="4"]')).not.toBeFocused()
    else {
      await expect.poll(() => keysOn(page, 4), "the keys on Friday's plans selector, on the week").toEqual({ planMenu: true, onBoard: false })
      await expect(page.locator('#eWeek [data-planmenu="4"]')).toBeFocused()
      expect(await page.locator('#eWeek [data-planmenu="4"]').evaluate(e => e.matches(':focus-visible')), 'with the cyan ring (the keys\' ring)').toBe(true)
    }
  })
}
for (const door of ['plans menu', 'banner', 'Manage plans'] as const) {
  test(`D4004 (switch): a keyboard switch (${door}) on the board opens the OIL list, ✓ Done, then Later by the keys — the keys on the day's plans selector on the week`, async ({ page }) => {
    await oilLoadReady(page, true)                    // the board on Friday, Plan A in use; switching to Plan B puts the Training back
    if (door === 'banner') {
      await page.evaluate(() => { const w = window as any; w.setDayPreview(4, 'd:' + w.dayDrafts(4)[1].id) })
      await page.locator('#schedBoard [data-draftgo="4"]').press('Space')
    } else {
      await page.locator('#schedBoard [data-planmenu="4"]').press('Enter')
      if (door === 'plans menu') await page.locator('[data-plansel]').press('Enter')
      else {
        await page.locator('[data-planmanage]').press('Enter')
        await page.locator('#draftsModal .tpl-tab').last().press('Enter')
        await page.locator('#draftsModal').getByRole('button', { name: 'Select', exact: true }).press('Enter')
      }
    }
    const win = tid(page, 'win-oilday')
    await expect(win).toBeFocused()
    await page.locator('#sbDone').click()             // the board closed with the list still up
    await expect(page.locator('#schedBoard')).toBeHidden()
    await expect(win).toBeVisible()
    await tid(page, 'odl-later').press('Enter')
    await expect(win).toHaveCount(0)
    await settled(page); await settled(page)
    await expect.poll(() => keysOn(page, 4), "the keys on Friday's plans selector, on the week").toEqual({ planMenu: true, onBoard: false })
    await expect(page.locator('#eWeek [data-planmenu="4"]')).toBeFocused()
    expect(await page.locator('#eWeek [data-planmenu="4"]').evaluate(e => e.matches(':focus-visible')), 'with the cyan ring (the keys\' ring)').toBe(true)
  })
}
