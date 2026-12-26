import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { go, login } from './app'

/* [ALL-AVAIL-WINDOW] — the counter's window, in a real browser (owner D38-D41;
   the approved design of record is docs/mock/allavail-window.html).

   WHY THIS FILE EXISTS. Every other check this window had was jsdom, which has
   no layout and no paint: it can prove the window's markup is emitted and say
   nothing about whether a person can see it or press it. Fable's scenario
   design (docs/handpass/2026-09-23-allavail-window-fable-scenarios.md, S1)
   found the window was painted UNDER the scheduler board — `.availwin` sat at
   z-index 150 and `.schedboard` at 400, both root-level fixed siblings — so on
   the board, where the earn half lives, tapping the counter opened a window
   nobody could see or close. 5,727 unit tests passed over it. Only a real
   browser can prove the fix, so the proof lives here. */

const PHONE = { width: 390, height: 844 }
const DESK = { width: 1500, height: 950 }

/* A Common Programme row carrying ALL AVAIL on day 0, then the board opened on
   that day — the same seeding the count-chip geometry tests use, so the chip is
   drawn exactly where a scheduler would find it. */
async function boardWithChip(page: Page) {
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    w.DAYS[0].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]
    w.afterSchedMutate()
    w.openScheduler(0)
  })
  await page.waitForSelector('#schedBoard:not([hidden]) [data-oilsent]', { state: 'visible' })
}

/* What a finger pressing the middle of an element actually lands on. Both the
   window's grab bar and its list are asked, because either alone could pass
   while the other half of the window is still covered. */
async function hitInsideWindow(page: Page) {
  return page.evaluate(() => {
    const win = document.querySelector('.availwin:not([hidden])') as HTMLElement | null
    if (!win) return { open: false, bar: false, body: false, landedBar: '(no window)', landedBody: '(no window)' }
    const at = (el: Element | null) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    }
    const nm = (h: Element | null) => h ? ((h as HTMLElement).id ? '#' + (h as HTMLElement).id : '') + '.' + String((h as HTMLElement).className || h.tagName) : '(nothing)'
    const hb = at(win.querySelector('.win-ttl')), hy = at(win.querySelector('.win-body'))
    return {
      open: true,
      bar: !!hb && win.contains(hb),
      body: !!hy && win.contains(hy),
      landedBar: nm(hb),
      landedBody: nm(hy),
    }
  })
}

for (const [label, size] of [['desktop', DESK], ['phone', PHONE]] as const) {
  test(`${label}: the window opened from the board is painted OVER the board, and closes`, async ({ page }) => {
    await page.setViewportSize(size)
    await boardWithChip(page)
    await page.click('#schedBoard [data-oilsent]')
    await page.waitForSelector('.availwin:not([hidden])', { state: 'attached' })

    const h = await hitInsideWindow(page)
    expect(h.open, 'the chip opened the window').toBe(true)
    expect(h.bar, `a press on the window's title landed on "${h.landedBar}"`).toBe(true)
    expect(h.body, `a press on the window's list landed on "${h.landedBody}"`).toBe(true)

    /* The ✕ is the ONLY way to dismiss this window from the board (no scrim, no
       outside-click — its contract), so if it cannot be pressed the window is
       stranded. A real click: Playwright refuses one that something else would
       intercept, which is exactly the failure being pinned. */
    await page.click('.availwin .win-x', { timeout: 3000 })
    await expect(page.locator('.availwin')).toBeHidden()
    await expect(page.locator('#schedBoard')).toBeVisible()
  })
}

/* THE OTHER EDGE OF THE SAME LADDER. The window must sit above the board and
   BELOW every dialog the app raises over it (the drawer, the confirm pop-ups,
   the modals — History's list among them): those block the page on purpose,
   and a floating list painted over a question the app is asking would hide the
   question. All of them are root-level fixed siblings of the window, so their
   computed z-index IS their paint order — read from the built stylesheet, the
   same one the squadron gets. */
test('the window sits above the board and below every dialog layer', async ({ page }) => {
  await page.setViewportSize(DESK)
  await boardWithChip(page)
  await page.click('#schedBoard [data-oilsent]')
  await page.waitForSelector('.availwin:not([hidden])', { state: 'attached' })
  const z = await page.evaluate(() => {
    const zi = (el: Element | null) => el ? parseInt(getComputedStyle(el).zIndex, 10) : NaN
    const win = zi(document.querySelector('.availwin'))
    const board = zi(document.querySelector('#schedBoard'))
    const dialogs = [...document.querySelectorAll('.modal, .airpop, .drawer')]
      .map(el => ({ what: ((el as HTMLElement).id || (el as HTMLElement).className), z: zi(el) }))
    return { win, board, dialogs }
  })
  expect(z.win, 'the window is above the board').toBeGreaterThan(z.board)
  expect(z.dialogs.length, 'the app mounts its dialog layers').toBeGreaterThan(0)
  for (const d of z.dialogs) expect(d.z, `"${d.what}" must cover the window`).toBeGreaterThan(z.win)
})

/* ---- WHERE THE WINDOW SITS (Fable S8, S11, S15) ------------------------------
   The window's position is the one part of it that is pure geometry: jsdom
   reports every rect as 0x0, so none of this can be pinned anywhere else. */
/* over the open board a window he has not moved opens 8px below the board's OWN bar (owner D1106, 21 Oct 26 —
   [FLOATWIN-BOARD-BAR]); D41's corner (right 16, top 96) lay over that bar's right end, its bell, Insights and ✓ Done */
const boardBarFoot = (page: Page) => page.evaluate(() =>
  Math.round(document.querySelector('#schedBoard:not([hidden]) .sb-top')!.getBoundingClientRect().bottom))
const winRect = (page: Page) => page.evaluate(() => {
  const r = (document.querySelector('.availwin:not([hidden])') as HTMLElement).getBoundingClientRect()
  return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), width: Math.round(r.width), height: Math.round(r.height) }
})
async function openFromBoard(page: Page) {
  await page.click('#schedBoard [data-oilsent]')
  await page.waitForSelector('.availwin:not([hidden])', { state: 'visible' })
}
async function dragBar(page: Page, dx: number, dy: number) {
  const b = (await page.locator('.availwin .win-ttl').boundingBox())!
  await page.mouse.move(b.x + 10, b.y + b.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + 10 + dx / 2, b.y + b.height / 2 + dy / 2)
  await page.mouse.move(b.x + 10 + dx, b.y + b.height / 2 + dy)
  await page.mouse.up()
}

/* S8 — THE PHONE IS THE DESIGN OF RECORD TOO (D41). The approved mock opens the
   window at phone width as a full-width panel anchored to the bottom, 62% of
   the screen tall. The build pinned an inline 212x540 on the element, and an
   inline size beats the stylesheet's phone rule — so on his phone it came up as
   a 212px column pinned bottom-left. */
test('phone: the window opens as the full-width bottom panel of the approved design (S8)', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await boardWithChip(page)
  await openFromBoard(page)
  const r = await winRect(page)
  expect(r.left, 'a 12px margin on the left').toBe(12)
  expect(PHONE.width - r.right, 'and on the right — full width').toBe(12)
  expect(PHONE.height - r.bottom, 'anchored 12px above the bottom').toBe(12)
  expect(Math.abs(r.height - Math.round(PHONE.height * 0.62)), '62% of the screen tall').toBeLessThanOrEqual(1)
})

test("desktop: the window opens skinny in the top-right corner, 212 wide (D40), just under the board's bar (D1106)", async ({ page }) => {
  await page.setViewportSize(DESK)
  await boardWithChip(page)
  await openFromBoard(page)
  const r = await winRect(page)
  expect(r.width, 'the skinny default').toBe(212)
  expect(DESK.width - r.right, 'the corner').toBe(16)
  expect(r.top, "8px below the board's own bar").toBe(await boardBarFoot(page) + 8)
})

/* S11 — every window starts where the stylesheet puts it. A drag used to leave
   its position on the element, which is reused between windows, so the NEXT
   window opened where the last one had been dragged. */
test('desktop: a window dragged, closed and opened again comes back to its corner (S11)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await boardWithChip(page)
  await openFromBoard(page)
  await dragBar(page, -500, 150)
  const moved = await winRect(page)
  expect(DESK.width - moved.right, 'the drag moved it').toBeGreaterThan(400)
  /* and a re-render — he goes on editing behind it — leaves it where he put it */
  await page.evaluate(() => (window as any).afterSchedMutate())
  await page.waitForTimeout(100)
  expect((await winRect(page)).left, 'a re-render does not throw it back').toBe(moved.left)
  await page.click('.availwin .win-x')
  await openFromBoard(page)
  const again = await winRect(page)
  expect(DESK.width - again.right, 'the new window opens in the corner, not where the last was dragged').toBe(16)
  expect(again.top, "just under the board's bar (D1106)").toBe(await boardBarFoot(page) + 8)
})

/* S15 — a shrink must never strand it. The window has no scrim and no Escape:
   the ✕ on its bar is the ONLY way to close it, so a bar pushed off-screen by a
   narrower browser (or a rotated tablet) is a window that can never be closed. */
test('desktop: a window dragged to the right edge stays reachable when the browser narrows (S15)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await boardWithChip(page)
  await openFromBoard(page)
  await dragBar(page, 0, 300)
  const before = await winRect(page)
  expect(DESK.width - before.right, 'still at the right edge').toBeLessThan(40)
  await page.setViewportSize({ width: 900, height: 700 })
  await page.waitForTimeout(200)
  const after = await winRect(page)
  expect(after.right, 'its right edge is on screen').toBeLessThanOrEqual(900)
  expect(after.left, 'and its left edge').toBeGreaterThanOrEqual(0)
  expect(after.top, 'its bar is on screen').toBeLessThanOrEqual(700 - 42)
  await page.click('.availwin .win-x', { timeout: 3000 })
  await expect(page.locator('.availwin')).toBeHidden()
})

/* ---- the final reads (Astra 3, Fable's placement notes), 23 Sep 26 --------- */
async function boardWithTwoChips(page: Page) {
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    w.DAYS[0].allhands = [
      { prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' },
      { prog: 'OPS BRIEF', str: '14:00', end: '15:00', who: 'allavail' },
    ]
    w.afterSchedMutate()
    w.openScheduler(0)
  })
  await page.waitForSelector('#schedBoard:not([hidden]) [data-oilsent]', { state: 'visible' })
}

/* ASTRA 3 — a desktop box never beats the phone layout. Dragged on a desktop,
   then the screen narrowed to a phone: the panel is the approved full-width one;
   back to the desktop, and the position he dragged it to comes back. */
test('a window dragged on a desktop becomes the phone panel on a phone, and gets its place back after', async ({ page }) => {
  await page.setViewportSize(DESK)
  await boardWithChip(page)
  await openFromBoard(page)
  await dragBar(page, -400, 120)
  const dragged = await winRect(page)
  await page.setViewportSize(PHONE)
  await page.evaluate(() => (window as any).afterSchedMutate())
  await page.waitForTimeout(250)
  const r = await winRect(page)
  expect(r.left, 'the phone panel, not the desktop box').toBe(12)
  expect(PHONE.width - r.right).toBe(12)
  expect(PHONE.height - r.bottom).toBe(12)
  await page.setViewportSize(DESK)
  await page.waitForTimeout(250)
  expect((await winRect(page)).left, 'the desktop place comes back').toBe(dragged.left)
})

test('phone: a panel dragged down follows a new phone width, bar still reachable', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await boardWithChip(page)
  await openFromBoard(page)
  await dragBar(page, 0, 200)
  const down = await winRect(page)
  expect(down.top, 'it moved down').toBeGreaterThan(400)
  await page.setViewportSize({ width: 430, height: 932 })
  await page.evaluate(() => (window as any).afterSchedMutate())
  await page.waitForTimeout(250)
  const r = await winRect(page)
  expect(r.left).toBe(12)
  expect(430 - r.right, 'full width at the NEW width').toBe(12)
  expect(r.top, 'its bar is on screen').toBeLessThanOrEqual(932 - 42)
})

/* a plain TAP on the bar is not a move: the window keeps following its corner */
test('desktop: a tap on the bar does not pin the window — widening the browser keeps it in its corner', async ({ page }) => {
  await page.setViewportSize(DESK)
  await boardWithChip(page)
  await openFromBoard(page)
  await page.click('.availwin .win-ttl')
  await page.setViewportSize({ width: 1700, height: 950 })
  await page.waitForTimeout(250)
  expect(1700 - (await winRect(page)).right, 'still hugging the right edge').toBe(16)
})

/* a second chip tapped while the window is open keeps the place he gave it */
test('desktop: tapping a second chip while the window is open keeps it where he dragged it', async ({ page }) => {
  await page.setViewportSize(DESK)
  await boardWithTwoChips(page)
  await page.locator('#schedBoard [data-oilsent]:visible').first().click()
  await page.waitForSelector('.availwin:not([hidden])', { state: 'visible' })
  await dragBar(page, -500, 100)
  const placed = await winRect(page)
  /* sent straight to the chip: the dragged window may be over it, and what is
     under test is where the window stays, not whether that chip can be reached */
  await page.evaluate(() => {
    const c = [...document.querySelectorAll('#schedBoard [data-oilsent]')].filter(e => (e as HTMLElement).offsetParent)[1] as HTMLElement
    c.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await page.waitForTimeout(300)
  const r = await winRect(page)
  expect(await page.locator('.availwin .win-ttl').innerText(), 'the second event is showing').toContain('OPS BRIEF')
  expect(r.left, 'in the place he put it').toBe(placed.left)
})

/* ---- [AVAILWIN-PREVIEW-BAR] (28 Sep 26) — NEVER OVER THE BOARD'S PREVIEW BAR ------------------------------------
   On a preview the board's side column opens with the bar that is the way home — "← Back to live copy", "Load onto
   working copy" (and, armed, "Discard N edits & load — confirm" / "Keep editing"). Both floating windows (ALL AVAIL,
   the changes window) sat in the stylesheet's corner right over it (the amendment re-test, W2-F7). A window he has NOT
   placed now opens just below the bar, and follows it when the bar appears, grows or goes; a window he dragged or
   resized is never moved. Pure geometry — only a real browser can say what a finger at a button's centre lands on. */
const PREVIEW_DESK = { width: 1440, height: 900 }
async function publishedBoard(page: Page) {
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    w.DAYS[0].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]
    w.afterSchedMutate()
    const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    w.setDayApproved(0, true)
    w.openScheduler(0)
  })
  await page.waitForSelector('#schedBoard:not([hidden]) [data-oilsent]', { state: 'visible' })
}
const previewOriginal = (page: Page) => page.evaluate(() => { const w = window as any; w.setDayPreview(0, w.dayCurVer(0)) })
/* each preview-bar button: is it what a finger at its centre lands on? and the bar's rect */
const barHits = (page: Page) => page.evaluate(() => {
  const bar = [...document.querySelectorAll('#schedBoard .dprev-bar')].find(x => (x as HTMLElement).offsetWidth) as HTMLElement | undefined
  if (!bar) return { bar: null as null | number[], hits: [] as string[] }
  const r = bar.getBoundingClientRect()
  return { bar: [r.left, r.top, r.right, r.bottom], hits: [...bar.querySelectorAll('button')].map(b => {
    const q = b.getBoundingClientRect(); const at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)
    return `${(b as HTMLElement).innerText.trim()}: ${at && (at === b || b.contains(at)) ? 'reachable' : 'COVERED'}` }) }
})
const rectOf = (page: Page, sel: string) => page.evaluate(s => {
  const w = [...document.querySelectorAll(s)].find(x => !(x as HTMLElement).hidden && (x as HTMLElement).offsetWidth) as HTMLElement
  const r = w.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }
}, sel)

/* 1024×600: the board's own bar runs to more rows there and the look banner stands lower, so the room left under it is less
   than the changes window's smallest height — its foot hung below the screen (the read of 25 Dec 26) */
const SHORT = { width: 1024, height: 600 }
for (const [label, size] of [['1440×900', PREVIEW_DESK], ['1440×700', { width: 1440, height: 700 }], ['1024×600', SHORT]] as const) {
  for (const [name, sel] of [['ALL AVAIL', '.availwin'], ['changes', '.chgwin']] as const) {
    test(`desktop ${label}: the ${name} window opens clear of the board's preview bar, and follows it`, async ({ page }) => {
      await page.setViewportSize(size)
      await publishedBoard(page)
      await previewOriginal(page)
      await page.waitForSelector('#schedBoard .dprev-bar', { state: 'visible' })
      if (sel === '.availwin') await page.locator('#schedBoard .pv-frozen [data-oilsent]:visible').first().click()
      else await page.click('#sbHist')
      await page.waitForSelector(`${sel}:not([hidden])`, { state: 'visible' })
      let b = await barHits(page), w = await rectOf(page, sel)
      expect(b.hits.length, 'the bar has its buttons').toBeGreaterThan(0)
      for (const h of b.hits) expect(h, 'every button of the bar is reachable').toMatch(/reachable$/)
      expect(w.top, 'the window starts below the bar').toBeGreaterThanOrEqual(Math.round(b.bar![3]))
      expect(w.bottom, 'and ends on the screen').toBeLessThanOrEqual(size.height)
      /* back to live: no preview bar, so the window goes back to its corner — just under the board's own bar (D1106) */
      await page.click('#schedBoard .dprev-bar [data-golive]')
      await page.waitForTimeout(250)
      expect((await rectOf(page, sel)).top, "with no preview bar it is back under the board's bar").toBe(await boardBarFoot(page) + 8)
      /* a preview started UNDER the open window: it moves clear on its own, the same moment */
      await previewOriginal(page)
      await page.waitForTimeout(250)
      b = await barHits(page); w = await rectOf(page, sel)
      for (const h of b.hits) expect(h, 'a preview started under the window: the bar stays reachable').toMatch(/reachable$/)
      expect(w.top).toBeGreaterThanOrEqual(Math.round(b.bar![3]))
      /* the BOARD closed with the bar still showing (Fable's final read F2 — measured not to happen: the window re-places on
         every redraw): the ALL AVAIL window stays open over the week and goes back to its corner, its height cap gone */
      if (sel === '.availwin') {
        await page.click('#sbDone')   // the board's one exit since D349 (its Close went, 28 Sep 26)
        await page.waitForTimeout(250)
        /* "its corner" is under the top bar where the bar is two lines ([FLOATWIN-TWO-LINE-BAR], 21 Oct 26) — and at
           1440 it is two lines on GitHub's Linux machines, one on his PC: so the corner is read off the bar */
        const top = (await rectOf(page, sel)).top
        const barFoot = await page.evaluate(() => Math.round(document.getElementById('burger')!.closest('.topbar')!.getBoundingClientRect().bottom))
        expect(top, 'the board closed: back in its corner, or just under a two-line bar').toBe(Math.max(96, barFoot + 8))
        expect(await page.evaluate(s => (document.querySelector(s) as HTMLElement).style.maxHeight, sel), 'and no height cap left but the bar\'s own')
          .toBe(top === 96 ? '' : `${size.height - top - 12}px`)
      }
    })
  }
}

/* THE SMALLEST HEIGHT GIVES WAY TO THE ROOM UNDER A BAR, AND COMES BACK — wherever the cap comes and goes. Read off the
   changes window at 1024×600, where the room under the look banner (346) is less than its smallest height (371) */
test('desktop 1024×600: the changes window\'s smallest height gives way under the look banner, resized too, and is its own again after', async ({ page }) => {
  await page.setViewportSize(SHORT)
  await publishedBoard(page)
  await previewOriginal(page)
  await page.click('#sbHist')
  const win = page.locator('.chgwin:not([hidden])')
  const least = () => win.evaluate(e => parseFloat(getComputedStyle(e).minHeight))
  const redraw = async () => { await page.evaluate(() => (window as any).afterSchedMutate()); await page.waitForTimeout(150) }
  const under = async () => {
    const top = (await rectOf(page, '.chgwin')).top, bar = (await barHits(page)).bar!
    expect(top, 'below the banner').toBeGreaterThanOrEqual(Math.round(bar[3]))
    expect((await rectOf(page, '.chgwin')).bottom, 'and its foot on the screen').toBeLessThanOrEqual(SHORT.height)
    expect(await least(), 'the room left there').toBe(SHORT.height - top - 12)
  }
  await under()
  /* the banner gone, and back; a taller screen, and back */
  await page.click('#schedBoard .dprev-bar [data-golive]'); await page.waitForTimeout(250)
  expect(await least(), 'no banner').toBe(371)
  await previewOriginal(page); await page.waitForTimeout(250); await under()
  await page.setViewportSize({ width: 1024, height: 800 }); await page.waitForTimeout(250)
  expect(await least(), 'room enough').toBe(371)
  await page.setViewportSize(SHORT); await page.waitForTimeout(250); await under()
  /* made narrower by its corner, never moved: the size is his, the place and the room the app's */
  const b = (await win.boundingBox())!
  await page.mouse.move(b.x + b.width - 4, b.y + b.height - 4); await page.mouse.down()
  await page.mouse.move(b.x + b.width - 64, b.y + b.height - 4, { steps: 5 }); await page.mouse.up()
  await redraw()
  expect(Math.round((await win.boundingBox())!.width), 'narrower').toBeLessThan(330)
  await under()
  /* opened again: its own size, the room said afresh */
  await page.click('.chgwin .win-x'); await page.click('#sbHist'); await under()
  /* the phone's panel, and back */
  await page.setViewportSize(PHONE); await page.waitForTimeout(250)
  expect(await win.evaluate(e => (e as HTMLElement).style.getPropertyValue('--win-room')), 'the phone\'s panel is the stylesheet\'s').toBe('')
  await page.setViewportSize(SHORT); await page.waitForTimeout(250); await under()
  /* dragged: where he puts it is his */
  const t = (await page.locator('.chgwin .win-ttl').boundingBox())!
  await page.mouse.move(t.x + 20, t.y + 8); await page.mouse.down()
  await page.mouse.move(t.x - 200, t.y - 200, { steps: 5 }); await page.mouse.up()
  await redraw()
  expect(await least(), 'dragged').toBe(371)
})

/* DRAGGED SIDEWAYS, STILL WHOLE ON THE SCREEN: the app must not then grow it past the edge (the read of 25 Dec 26) — its smallest
   height came back over the size he let go of, and the next redraw stood it at 613 of 600 */
test('desktop 1024×600: the changes window dragged from under the look banner keeps the size he let go of, its foot on the screen', async ({ page }) => {
  await page.setViewportSize(SHORT)
  await publishedBoard(page)
  await previewOriginal(page)
  await page.click('#sbHist')
  const was = await rectOf(page, '.chgwin')
  const t = (await page.locator('.chgwin .win-ttl').boundingBox())!
  await page.mouse.move(t.x + 20, t.y + 8); await page.mouse.down()
  await page.mouse.move(t.x - 280, t.y + 8, { steps: 6 }); await page.mouse.up()
  for (const what of ['let go', 'a redraw', 'and another']) {
    await page.waitForTimeout(150)
    const w = await rectOf(page, '.chgwin')
    expect(w.left, `${what}: moved`).toBeLessThan(was.left - 200)
    expect([Math.round(w.bottom), Math.round(w.bottom - w.top)], what).toEqual([Math.round(was.bottom), Math.round(was.bottom - was.top)])
    await page.evaluate(() => (window as any).afterSchedMutate())
  }
})

test('desktop: a window he dragged is NOT moved when a preview starts under it', async ({ page }) => {
  await page.setViewportSize(PREVIEW_DESK)
  await publishedBoard(page)
  await page.locator('#schedBoard [data-oilsent]:visible').first().click()
  await page.waitForSelector('.availwin:not([hidden])', { state: 'visible' })
  await dragBar(page, -400, 200)
  const placed = await rectOf(page, '.availwin')
  await previewOriginal(page)
  await page.waitForTimeout(250)
  expect(await rectOf(page, '.availwin'), 'where he put it').toEqual(placed)
})

test('phone: the window stays the bottom panel over a preview (the bar is at the top of the board)', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await publishedBoard(page)
  await previewOriginal(page)
  await page.locator('#schedBoard .pv-frozen [data-oilsent]:visible').first().click()
  await page.waitForSelector('.availwin:not([hidden])', { state: 'visible' })
  const r = await winRect(page)
  expect(r.left).toBe(12)
  expect(PHONE.height - r.bottom).toBe(12)
})

/* A FINGER ON THE COUNT, ON THE PHONE'S WEEK ([COUNT-CHIP-PHONE-TAP] — the [DB-READINESS] phase 7 walk, walker C's F1;
   Astra's final read 1). The count's paint order was already pinned (geometry.spec.ts: the element at its centre is the
   count) — and a real finger still missed it: a browser snaps a touch to the nearest element it believes RESPONDS to a
   tap, the count (20 × 14 px, its click handled far away on the document) was not one, and the puck 2 px above it was.
   So the tap armed the row on Edit Schedule and selected the puck on View-only Sched, and the window never opened. The
   count now answers a press itself (`.oilcount:active`), which is what makes it a target. This drives a REAL touch — a
   mouse click at the same point always worked, which is how every earlier check passed (bug-check order §7.8). */
test.describe('phone, by finger', () => {
  test.use({ viewport: PHONE, hasTouch: true })
  test('a finger tap on the count opens the window on the edit week — and arms nothing', async ({ page }) => {
    await login(page, 'a')
    await go(page, 'editsched')
    await page.evaluate(() => {
      const w = window as any
      w.DAYS[0].ground = [{ prog: 'OPS BRIEF', str: '09:00', end: '10:00', who: 'allavail' }]
      w.afterSchedMutate()
    })
    const chip = page.locator('#eWeek .day[data-day="0"] .oilcount').first()
    await chip.waitFor({ state: 'visible' })
    await chip.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
    const b = (await chip.boundingBox())!
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
    await expect(page.locator('.availwin:not([hidden])'), 'the window of who is behind the puck').toBeVisible()
    expect(await page.evaluate(() => ((window as any).ARM && (window as any).ARM.key) || null), 'the row was not armed instead').toBeNull()
  })
})
