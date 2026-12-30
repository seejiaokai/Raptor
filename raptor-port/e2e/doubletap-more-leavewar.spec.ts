/* A FINGER'S DOUBLE TAP ON SIX MORE WINDOWS' CLOSING BUTTONS REACHES NOTHING ON THE GRID BEHIND THEM
   ([LW-DOUBLETAP-MORE-WINDOWS] — the two reads of the night of 11 Nov 26: the Opus read's F1, Astra's §1). The guard of
   `doubletap-leavewar.spec.ts` saw a window go only when its open state lived in the grid's own file; these keep theirs
   elsewhere, or were no window at all to it: the Required rows' selection panel, rename form and number pad, the day
   panel, the under-manned days list, the move banners, New period and Open for bidding. Each now arms the same guard
   through one door (`src/leavewar/ui/gridguard.ts`; the unit tests: `doubletap-more.test.tsx`). What only a browser can
   see: a real touch — its press, then the click the browser makes of it — landing a moment after the window has gone, on
   the day that stood under the button.

   The gesture is the built guard's browser test's own: a tap, a short gap, a second tap at the same point. The gap is the
   gesture itself, not a wait for the page — the guard's moment is 600 ms from the close, so the second tap goes at once
   (D87 does not apply to it); the pause after it is the time a window would have needed to open.

   The phone project only (an iPhone by touch), as the built guard's; Open for bidding is also driven at a tablet's width
   by touch, the one place its window leaves the grid under its ✕. */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { afterItCame, afterTheMoment, busyAfterItGoes, busyAtThePress, busyBeforeTheClick, elevenCounters, fingerDoubleTap, fingerTap, lwRole, openLeaveWar, openManning, raptorRole, secondClickHeard, secondHeardFirst, secondTapMet, tapTrace, untickApprove, type SecondTap } from './app'

const T = (id: string) => `[data-testid="${id}"]`
const isPhone = () => test.info().project.name === 'lw-phone'
/* every window a tap on the grid can open (the built test's list), and the windows of this file */
const WINDOWS = ['bid-picker', 'select-sheet', 'daylist-sheet', 'remarks-sheet', 'closed-note', 'raptor-sheet', 'award-sheet', 'postout-sheet', 'postin-sheet',
  'person-window', 'win-lwday', 'event-sheet', 'event-peek', 'manning-sheet', 'counter-form', 'settings-sheet', 'events-sheet', 'oil-sheet',
  'req-panel', 'req-name-form', 'fly-pad', 'undermanned-list', 'war-sheet', 'open-dates', 'move-banner', 'event-move-banner', 'win-days']
const openNow = (page: Page) => page.evaluate(ids => ids.filter(t => {
  const e = document.querySelector(`[data-testid="${t}"]`)
  return !!e && e.getBoundingClientRect().height > 0
}).concat(document.querySelector('.qualpop') ? ['qualpop'] : []), WINDOWS)

/** what the GRID holds at a point, read through whatever window lies over it: a day's cell, a name, or null */
const behind = (page: Page, x: number, y: number) => page.evaluate(({ x, y }) => {
  const el = document.elementsFromPoint(x, y).find(e => e.closest('.mx') && !e.closest('.bidsheet, .evpeek, .floatwin, .flypad, .flyedit, .umlist, .mv-banner, .appr-slim'))
  return el ? (el.closest('[data-testid]')?.getAttribute('data-testid') ?? String(el.className)) : null
}, { x, y })
/* a point in the button — its middle, or `fx` of the way across (a button over the frozen names, whose category chip at
   the puck's right end opens nothing when empty) */
const centre = async (page: Page, sel: string, fx = 0.5) => {
  const b = (await page.locator(sel).first().boundingBox())!
  return { x: b.x + b.width * fx, y: b.y + b.height / 2 }
}
/* what a tap opens on the grid: a day's cell (that day's window, for an admin), a Required cell (its number pad), a date
   heading or the pinned dates row (the day panel) or a man's name (his person window) */
const OPENS = /^(cell-|req-[pw]-|head-|sticky-head|person-)/

/** The page moved under the window until a DAY stands under the button: a tap there opens something, so a second tap
 *  that gets through is seen. */
async function dayUnder(page: Page, sel: string, fx = 0.5) {
  let seen = ''
  for (let i = 0; i < 40; i++) {
    const p = await centre(page, sel, fx)
    const b = await behind(page, p.x, p.y)
    if (b && OPENS.test(b)) return b
    seen = `${b} at ${Math.round(p.x)},${Math.round(p.y)}, the page at ${await page.evaluate(() => Math.round(window.scrollY))}`
    await page.evaluate(() => window.scrollBy(0, 19))
    await page.waitForTimeout(40)
  }
  return `no day: ${seen}`
}

/** the double tap: the first tap closes the window, the second lands where the button stood — a finger's, the second press
 *  `gap` ms after the first by the browser's own stamps, nothing of the page read between them (app.ts fingerDoubleTap: on
 *  a slow runner the two reads this helper made between its taps turned the double tap into two taps a second apart —
 *  [LW-APPROVALS-PHONE-FLAKE], 28 Dec 26). `how`: what the second tap must meet once the first has closed it (app.ts SecondTap), asked of
 *  what the page heard of the two; left out where the first tap closes nothing (the day panel's ›). What stands there is read once
 *  the page has heard both taps and had the time a window needs to open. */
async function doubleTap(page: Page, sel: string, how?: SecondTap, fx = 0.5, gap = 200) {
  const p = await centre(page, sel, fx)
  await fingerDoubleTap(page, p, sel, gap)
  if (how) await secondClickHeard(page, how)
  await page.waitForTimeout(700)
  const opened = await openNow(page)
  if (how) secondTapMet(await tapTrace(page), how, sel)
  const under = await behind(page, p.x, p.y)
  /* what stands at the place now, whatever it is: the grid, or still the window (a first tap that closed nothing) */
  const onGrid = await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.mx'), p)
  return { under, onGrid, opened, at: p }
}
/** the double tap whose second tap must land on a day, and open nothing */
async function guarded(page: Page, sel: string, what: string, how: SecondTap, fx = 0.5, gap = 200) {
  expect(await dayUnder(page, sel, fx), `${what}: a day stands under the button`).toMatch(OPENS)
  const r = await doubleTap(page, sel, how, fx, gap)
  expect(r.opened, `${what}: the second tap on ${r.under}`).toEqual([])
  expect(r.under, `${what}: a day under the button`).toMatch(OPENS)
  expect(r.onGrid, `${what}: the window had gone — the grid stands where the button stood`).toBe(true)
  /* THE PROOF THE PLACE IS LIVE, and the guard's moment over: the same place tapped again opens what it holds (a day whose
     tap opens nothing would hold the line above whatever the guard did). The moment is waited out on the page's own clock,
     from the window's going — a slow runner closes it late */
  await afterTheMoment(page)
  await page.touchscreen.tap(r.at.x, r.at.y)
  await expect.poll(() => openNow(page), { message: `${what}: a tap on ${r.under} after the moment opens it` }).not.toEqual([])
}

/* a held finger's drag over the Required rows (the CDP touch path — Playwright's touchscreen taps but cannot drag): the
   leavewar spec's own pick */
async function pickBlock(page: Page, a: Locator, b: Locator) {
  const mid = async (l: Locator) => { const r = (await l.boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 } }
  const p = await mid(a), q = await mid(b)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] })
  await page.waitForTimeout(260)                             // past HOLD (180ms) → armed
  for (let i = 1; i <= 6; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x + ((q.x - p.x) * i) / 6, y: p.y + ((q.y - p.y) * i) / 6 }] })
    await page.waitForTimeout(20)
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await cdp.detach()
}

const MOUSE = '@mouse'
test.beforeEach(async ({ page }) => {
  test.skip(isPhone() === test.info().tags.includes(MOUSE), 'a finger\'s double tap: the phone project; a mouse\'s double click is held by doubletap-more.test.tsx, but for those tagged')
  await openLeaveWar(page)
  await lwRole(page, 'admin')
  await raptorRole(page, 'admin')
})

/* ---- the Required rows' windows ---- */
test.describe('the Required rows', () => {
  test.beforeEach(async ({ page }) => { await openManning(page) })
  const cell = (page: Page, r: string, d: string) => page.locator(T(`${r}-${d}`))
  const panelUp = async (page: Page) => {
    await pickBlock(page, cell(page, 'req-p', '2026-01-05'), cell(page, 'req-w', '2026-01-06'))
    await expect(page.locator(T('req-panel'))).toBeVisible()
  }

  test('the selection panel\'s ✕, double-tapped: the second tap opens nothing behind it', async ({ page }) => {
    await panelUp(page)
    await guarded(page, T('req-panel-x'), 'the panel\'s ✕', 'grid')
  })

  test('the selection panel\'s Apply, double-tapped: nothing opens behind it', async ({ page }) => {
    await panelUp(page)
    await page.locator(T('req-panel-num')).fill('14')
    await page.locator(T('req-panel-num')).blur()
    await guarded(page, T('req-panel-apply'), 'the panel\'s Apply', 'grid')
  })

  test('the selection panel\'s Clear, double-tapped: nothing opens behind it', async ({ page }) => {
    await page.evaluate(() => { (window as any).setFlyDays([{ iso: '2026-01-05', p: 12, w: 8 }]) })
    await panelUp(page)
    /* measured: where the panel first stands, Clear's middle lies over a day of FREAK's whose tap opens nothing — the page
       moved on a little, so the day under it is one that opens */
    await page.evaluate(() => window.scrollBy(0, 60))
    await guarded(page, T('req-panel-clear'), 'the panel\'s Clear', 'grid')
  })

  for (const [btn, what] of [['reqname-close', '✕'], ['reqname-save', 'Save'], ['reqname-cancel', 'Cancel']] as const) {
    test(`the rename form's ${what}, double-tapped: nothing opens behind it`, async ({ page }) => {
      await page.locator(T('fly-name-req-p')).tap()
      await expect(page.locator(T('req-name-form'))).toBeVisible()
      if (btn === 'reqname-save') { await page.locator(T('reqname-name')).fill('Pilots'); await page.locator(T('reqname-name')).blur() }
      await guarded(page, T(btn), `the rename form's ${what}`, 'eaten', btn === 'reqname-save' ? 0.2 : 0.5)
    })
  }

  test('the number pad\'s Done, double-tapped: nothing opens behind it', async ({ page }) => {
    await cell(page, 'req-p', '2026-01-08').tap()
    await expect(page.locator(T('fly-pad'))).toBeVisible()
    await page.locator(T('fly-pad-5')).tap()
    await guarded(page, T('fly-pad-done'), 'the pad\'s Done', 'grid')
  })
})

/* ---- the day panel ---- */
test('the day panel\'s ✕, double-tapped: nothing opens behind it', async ({ page }) => {
  await page.locator(T('head-2026-01-12')).tap()
  await expect(page.locator(T('win-lwday'))).toBeVisible()
  await guarded(page, T('win-lwday-x'), 'the day panel\'s ✕', 'grid')
})

test('the day panel\'s ›, double-tapped: it steps twice and stays up, nothing opening behind it', async ({ page }) => {
  await page.locator(T('head-2026-01-12')).tap()
  await expect(page.locator(T('lwday-body'))).toHaveAttribute('data-iso', '2026-01-12')
  const r = await doubleTap(page, T('lwday-next'))
  await expect(page.locator(T('lwday-body'))).toHaveAttribute('data-iso', '2026-01-14')
  expect(r.opened).toEqual(['win-lwday'])
})

/* ---- the under-manned days list ---- */
/* the red-day world of the leavewar spec's own under-manned tests (its `seedRedDays`): the eleven counters, and every SXO
   bidding on three days, so the SXO counter is red there */
const RED_DAYS = ['2026-01-05', '2026-01-15', '2026-02-10']
async function seedRedDays(page: Page) {
  await elevenCounters(page)
  await page.evaluate((red) => {
    const sxo = ['bane', 'stiff', 'slipway', 'nact', 'pump', 'snap', 'mamba', 'shaft', 'dice', 'razer', 'freak', 'glass']
    const days = []
    for (let t = Date.UTC(2026, 0, 1); t <= Date.UTC(2026, 11, 31); t += 86_400_000) {
      days.push({ date: new Date(t).toISOString().slice(0, 10), events: ['', ''], blocked: false, blockedReason: '', ph: false })
    }
    const recs: Record<string, Record<string, unknown[]>> = {}
    for (const id of sxo) {
      recs[id] = {}
      for (const d of red) recs[id][d] = [{ id: `rd-${id}-${d}`, kind: 'request', code: 'LL', state: 'pending' }]
    }
    const war = {
      period: { id: 'y2026', name: 'JAN - DEC 26', start: '2026-01-01', end: '2026-12-31', open: [{ from: '2026-01-01', to: '2026-12-31' }], lastClosed: null, days },
      recs,
    }
    ;(window as any).lwLoadWars([war], 'y2026')
  }, RED_DAYS)
}

test('an under-manned day tapped twice: the first takes the grid to it and closes the list, the second opens nothing', async ({ page }) => {
  await seedRedDays(page)
  /* the Manning rows folded again (elevenCounters opened them): a counter's figure, under the list's row once the grid
     is taken to the day, opens nothing, so a fall-through there would not be seen — a man's day does */
  await page.locator(T('counts-toggle')).tap()
  await expect(page.locator(T('counts-toggle'))).toHaveAttribute('aria-expanded', 'false')
  await page.locator(T('undermanned')).tap()
  await expect(page.locator(T('undermanned-list'))).toBeVisible()
  /* the list hangs from its chip: what lies under its row once the grid has been taken to the day is read after the
     first tap (doubleTap's `under`) */
  const r = await doubleTap(page, T('undermanned-day-2026-01-05'), 'eaten')
  expect(r.under, 'the list had gone: the second tap landed on the grid').toMatch(OPENS)
  expect(r.opened, `the second tap on ${r.under}`).toEqual([])
})

/* ---- the move banners ---- */
test.describe('the move banners', () => {
  const LEAVE = 'cell-bruise-2026-01-08'   // the seed's approved LL — the leavewar spec's own move
  const pickUp = async (page: Page) => {
    await page.locator(T(LEAVE)).tap()
    await fingerTap(page.locator(T('decide-shift')))
    await expect(page.locator(T('move-banner'))).toBeVisible()
    /* past the move's own guard on the spot Move was pressed (D262, 400 ms) AND the closing window's (600 ms), so neither
       can stand in for the banner's own bit (Astra's read of 15 Nov 26) */
    await page.waitForTimeout(650)
  }

  test('the move banner\'s Cancel, double-tapped: nothing opens behind it', async ({ page }) => {
    await pickUp(page)
    await guarded(page, T('move-cancel'), 'the move banner\'s Cancel', 'grid')
  })

  test('the move banner\'s Confirm, double-tapped: the entry lands and nothing opens behind it', async ({ page }) => {
    await pickUp(page)
    await page.locator(T('cell-bruise-2026-01-06')).tap()
    await expect(page.locator(T('move-confirm'))).toBeVisible()
    /* landed: the banner is among the windows that must be gone */
    await guarded(page, T('move-confirm'), 'the move banner\'s Confirm', 'grid')
  })

  /* the seed's first event, picked up for a move from its peek's Edit */
  const pickEvent = async (page: Page) => {
    await page.locator(T('event-0-2026-01-01')).scrollIntoViewIfNeeded()
    await page.locator('td.ev.has').first().tap()
    await fingerTap(page.locator(T('event-peek-edit')))
    await fingerTap(page.locator(T('event-move')))
    await expect(page.locator(T('event-move-banner'))).toBeVisible()
    await page.waitForTimeout(650)          // past the event box's closing guard too (600 ms), as the record's banner
  }

  test('the event move banner\'s Cancel, double-tapped: nothing opens behind it', async ({ page }) => {
    await pickEvent(page)
    await guarded(page, T('event-move-cancel'), 'the event move banner\'s Cancel', 'grid')
  })

  test('the event move banner\'s Confirm, double-tapped: the event lands and nothing opens behind it', async ({ page }) => {
    await pickEvent(page)
    /* a free Event cell on screen, staged */
    const free = await page.evaluate(() => {
      const names = document.querySelector('.mx th.who, .mx td.who')?.getBoundingClientRect().right ?? 120
      const c = [...document.querySelectorAll<HTMLElement>('td.ev.editable:not(.has):not(.band)')].find(e => {
        const r = e.getBoundingClientRect()
        return r.width > 0 && r.left > names + 8 && r.right < window.innerWidth - 8 && r.top > 80 && r.bottom < window.innerHeight - 120
      })
      return c?.getAttribute('data-testid') ?? null
    })
    expect(free, 'a free Event cell on screen').not.toBeNull()
    await page.locator(T(free!)).tap()
    await expect(page.locator(T('event-move-confirm'))).toBeVisible()
    await guarded(page, T('event-move-confirm'), 'the event move banner\'s Confirm', 'grid')
  })
})

/* ---- New period ---- */
test.describe('New period', () => {
  const sheet = async (page: Page) => {
    await page.locator(T('war-picker')).selectOption({ label: '+ New period' })
    await expect(page.locator(T('war-sheet'))).toBeVisible()
  }

  test('its ✕, double-tapped: nothing opens behind it', async ({ page }) => {
    await sheet(page)
    await guarded(page, T('war-cancel'), 'New period\'s ✕', 'eaten')
  })

  test('its Create, double-tapped: the new period is made and nothing of its grid opens', async ({ page }) => {
    await sheet(page)
    await page.locator(T('war-name')).fill('JUL 28')
    await page.locator(T('war-name')).blur()
    for (let i = 0; i < 72; i++) {
      const at = await page.locator(T('war')).getAttribute('data-month')
      if (at === '2028-07') break
      await fingerTap(page.locator(T(at! < '2028-07' ? 'war-next' : 'war-prev')))
    }
    await fingerTap(page.locator(T('war-day-2028-07-01')))
    await fingerTap(page.locator(T('war-day-2028-07-31')))
    await expect(page.locator(T('war-create'))).toBeEnabled()
    /* the grid under Create changes with the period it makes: the day there is read after the first tap */
    const r = await doubleTap(page, T('war-create'), 'eaten')
    await expect(page.locator(T('war-picker'))).toHaveValue(/./)
    expect(r.under, 'the sheet had gone: the second tap landed on the new grid').toMatch(OPENS)
    expect(r.opened, `the second tap on ${r.under}`).toEqual([])
  })
})

/* ---- Open for bidding ---- */
test('Open for bidding\'s ✕ on a tablet\'s width, by touch, double-tapped: nothing opens behind it', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.waitForTimeout(300)
  await page.locator(T('open-chip')).tap()
  await expect(page.locator(T('open-dates'))).toBeVisible()
  await guarded(page, T('open-dates-close'), 'Open for bidding\'s ✕', 'eaten')
})

/* ---- A PAGE TOO BUSY TO HEAR THE SECOND TAP IN TIME ([LW-APPROVALS-PHONE-FLAKE], its second part — 28 Dec 26) ----
   The guard kept its 0.6 s by a timer of the page and asked it of the moment the page HEARD the click. A slow tablet redraws
   the grid for longer than that after a window closes: the second tap of a real double tap was heard after the timer had run,
   and opened the day behind (measured: the day panel's ✕ with the processor slowed 6 times, 2 in 12; slowed 10 times, 5 in
   12; the page held busy 0.6 s after the close at full speed, 12 in 12). And a page busy for a second between a ✕'s lift and
   its click armed no guard at all (4 in 4). Here the page is HELD busy at the chosen moment, so the test says the same on a
   fast machine and a slow one; the taps are a finger's, 0.2 s apart by the browser's own stamps. The day panel draws no
   shade, so only the grid's guard stands between its ✕ and the day behind; Open for bidding's second tap is also eaten
   whole when made within half a second of the first's lift (ui/AskCard.tsx eatAnswerTwin), so its case is the slow second
   tap, 0.58 s after the first: past that half second, and lifted 0.63 s after the first landed — inside the 0.6 s that
   run from the close, which no machine makes sooner than the first lift at 0.05 s. */
test('the day panel\'s ✕ double-tapped while the page redraws for 0.7 s after it closes: nothing opens behind it', async ({ page }) => {
  await page.locator(T('head-2026-01-12')).tap()
  await expect(page.locator(T('win-lwday'))).toBeVisible()
  await page.waitForTimeout(650)          // past the moment of whatever the way here closed
  expect(await dayUnder(page, T('win-lwday-x'))).toMatch(OPENS)
  await busyAfterItGoes(page, T('win-lwday-x'), 700)
  await guarded(page, T('win-lwday-x'), 'the day panel\'s ✕, the page busy after the close', 'grid')
})

test('the day panel\'s ✕ double-tapped, the page busy 1.1 s between the first lift and its click: nothing opens behind it', async ({ page }) => {
  await page.locator(T('head-2026-01-12')).tap()
  await expect(page.locator(T('win-lwday'))).toBeVisible()
  await page.waitForTimeout(650)
  expect(await dayUnder(page, T('win-lwday-x'))).toMatch(OPENS)
  await busyBeforeTheClick(page, 1100)
  await guarded(page, T('win-lwday-x'), 'the day panel\'s ✕, the page busy before its click', 'grid')
})

test('Open for bidding\'s ✕ on a tablet\'s width, tapped again 0.58 s later while the page redraws for 0.7 s: nothing opens behind it', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.waitForTimeout(300)
  await page.locator(T('open-chip')).tap()
  await expect(page.locator(T('open-dates'))).toBeVisible()
  expect(await dayUnder(page, T('open-dates-close'))).toMatch(OPENS)
  await busyAfterItGoes(page, T('open-dates-close'), 700)
  await guarded(page, T('open-dates-close'), 'Open for bidding\'s ✕, the second tap 0.58 s after the first', 'grid', 0.5, 580)
})

/* THE SECOND TAP HEARD BEFORE THE FIRST TAP'S CLICK (29 Dec 26, chat 648; src/ui/presses.ts). The page busy as it hears the first
   finger land: the browser makes that finger's click only once the page has answered, so the second finger's down and lift are heard
   first. The guard took the newest press for the one that closed the window. On the ✕ itself Chromium's click still said its lift's
   time and was eaten; a finger a little off the ✕, on the open grid beside the panel, was "a press on the grid": nothing was
   guarded, and the date heading 31 px above the ✕'s middle opened the day panel again. Each test asks that the browser did send that
   order (app.ts secondHeardFirst). */
test('the day panel\'s ✕ double-tapped, the page busy 0.4 s as it hears the first finger land: nothing opens behind it', async ({ page }) => {
  await page.locator(T('head-2026-01-12')).tap()
  await expect(page.locator(T('win-lwday'))).toBeVisible()
  await page.waitForTimeout(650)
  expect(await dayUnder(page, T('win-lwday-x'))).toMatch(OPENS)
  await busyAtThePress(page, 400)
  await guarded(page, T('win-lwday-x'), 'the day panel\'s ✕, the second tap heard before the first click', 'grid')
  secondHeardFirst(await tapTrace(page), 'the day panel\'s ✕')
})

test('the day panel\'s ✕ tapped, then the open grid within 32 px of it, the page busy 0.4 s as it hears the first finger land: what stands beside the ✕ stays shut', async ({ page }) => {
  await page.locator(T('head-2026-01-12')).tap()
  await expect(page.locator(T('win-lwday'))).toBeVisible()
  await page.waitForTimeout(650)
  /* a point on the ✕ and a point within 32 px of it that is the open grid's, something a tap opens standing there (on a phone the date
     heading above the panel, 31 px from the ✕'s middle): the page moved until there is one */
  type Hit = { p: { x: number; y: number }; q: { x: number; y: number }; id: string }
  const find = (): Promise<Hit | null> => page.evaluate(({ sel, opens }) => {
    const b = document.querySelector(sel)!.getBoundingClientRect(), R = new RegExp(opens)
    /* (a finger on the ✕ a third of the way in from an edge, never on the edge itself: Chromium sends an edge tap's click to the panel) */
    for (const px of [b.left + b.width / 2, b.left + b.width / 3, b.right - b.width / 3]) for (const py of [b.top + b.height / 2, b.top + b.height / 3, b.bottom - b.height / 3])
      for (const [dx, dy] of [[0, -28], [28, 0], [-28, 0], [0, 28], [20, -20], [-20, -20], [20, 20], [-20, 20], [0, -31], [31, 0]] as const) {
        const on = document.elementFromPoint(px, py), q = document.elementFromPoint(px + dx, py + dy)
        if (!on?.closest(sel) || !q?.closest('.mx') || q.closest('.bidsheet, .evpeek, .floatwin, .flypad, .flyedit, .umlist, .mv-banner, .appr-slim')) continue
        const id = q.closest('[data-testid]')?.getAttribute('data-testid') ?? ''
        if (R.test(id)) return { p: { x: px, y: py }, q: { x: px + dx, y: py + dy }, id }
      }
    return null
  }, { sel: T('win-lwday-x'), opens: OPENS.source })
  let hit: Hit | null = null
  for (let i = 0; i < 40 && !hit; i++) {
    hit = await find()
    if (!hit) { await page.evaluate(() => window.scrollBy(0, 19)); await page.waitForTimeout(40); continue }
    /* (read again once the page and the panel have come to rest: a point read as they moved is not where a finger would land) */
    await page.waitForTimeout(400)
    const again = await find()
    if (!again || again.id !== hit.id || Math.abs(again.p.y - hit.p.y) > 0.5 || Math.abs(again.p.x - hit.p.x) > 0.5) hit = null
  }
  expect(hit, 'something a tap opens, on the open grid within 32 px of the ✕').not.toBeNull()
  await busyAtThePress(page, 400)
  await fingerDoubleTap(page, hit!.p, T('win-lwday-x'), 200, hit!.q)
  await secondClickHeard(page, 'grid')
  await page.waitForTimeout(700)
  const opened = await openNow(page)
  const trace = await tapTrace(page)
  secondTapMet(trace, 'grid', 'the day panel\'s ✕, then the grid beside it')
  secondHeardFirst(trace, 'the day panel\'s ✕, then the grid beside it')
  expect(['pointerdown', 'click'].map(what => trace.heard.filter(h => h.what === what)[1]!.on), 'the second finger landed beside the ✕, and its click on what it landed on').toEqual([hit!.id, hit!.id])
  expect(opened, `the second tap, on ${hit!.id} beside the ✕, opens nothing`).toEqual([])
  /* the place is live, and his once the moment has passed */
  await afterTheMoment(page)
  await page.touchscreen.tap(hit!.q.x, hit!.q.y)
  await expect.poll(() => openNow(page), { message: `a tap on ${hit!.id} after the moment opens it` }).not.toEqual([])
})

/* a phone's fills the screen: its ✕ stands over the app's top bar, never the grid — held so it stays so */
test('Open for bidding\'s ✕ on a phone, double-tapped: nothing of the grid\'s opens', async ({ page }) => {
  await page.locator(T('open-chip')).tap()
  await expect(page.locator(T('open-dates'))).toBeVisible()
  const r = await doubleTap(page, T('open-dates-close'), 'eaten, no grid behind')
  expect(r.under, 'no part of the grid stands under this ✕').toBeNull()
  expect(r.opened).toEqual([])
})

/* WHAT STILL GOES THROUGH: a quick tap on another day, away from the button, is a press he meant; and the same place opens
   once the moment has passed */
test('after the day panel\'s ✕ a quick tap on another day opens it, and the place of the ✕ opens after the moment', async ({ page }) => {
  await page.locator(T('head-2026-01-12')).tap()
  await expect(page.locator(T('win-lwday'))).toBeVisible()
  expect(await dayUnder(page, T('win-lwday-x'))).toMatch(OPENS)
  const x = await centre(page, T('win-lwday-x'))
  const far = { x: x.x - 150, y: x.y }
  expect(await behind(page, far.x, far.y), 'a day stands there too').toMatch(OPENS)
  await afterItCame(page.locator(T('win-lwday-x')))
  await page.touchscreen.tap(x.x, x.y)
  await page.waitForTimeout(80)
  await page.touchscreen.tap(far.x, far.y)
  await expect.poll(() => openNow(page), { message: 'a quick tap elsewhere is his' }).not.toEqual([])
  /* …and the place of the ✕ itself, once the moment has passed */
  await page.keyboard.press('Escape')
  await expect.poll(() => openNow(page)).toEqual([])
  await page.waitForTimeout(700)
  expect(await behind(page, x.x, x.y)).toMatch(OPENS)
  await page.touchscreen.tap(x.x, x.y)
  await expect.poll(() => openNow(page), { message: 'the same place, after the moment' }).not.toEqual([])
})

/* ---- THE TWO BLIND READS OF 15 NOV 26 ---- */
/* Astra's F1: on a touch tablet with a keyboard, a digit of the pad pressed by a finger, then Escape — the pad's own Escape
   stopped the key before the grid could forget the finger's press, so the pad's going armed the guard at the digit and a
   deliberate tap on the day that stood under it was eaten */
test('at a tablet\'s size, Escape from the number pad after a finger pressed a digit: the day under the digit opens at once', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await openManning(page)
  await page.locator(T('req-p-2026-01-08')).tap()
  await expect(page.locator(T('fly-pad'))).toBeVisible()
  let key = ''
  for (const k of ['5', '2', '8', '6', '4', '1', '3', '9', '7']) {
    const b = await dayUnder(page, T(`fly-pad-${k}`))
    if (OPENS.test(b) && !b.startsWith('req-')) { key = k; break }
  }
  expect(key, 'a digit with a day under it').not.toBe('')
  const p = await centre(page, T(`fly-pad-${key}`))
  const under = await behind(page, p.x, p.y)
  await page.touchscreen.tap(p.x, p.y)
  await page.keyboard.press('Escape')
  await expect(page.locator(T('fly-pad'))).toHaveCount(0)
  await page.touchscreen.tap(p.x, p.y)
  await expect.poll(() => openNow(page), { message: `the tap on ${under} after the pad was closed by Escape opens it` }).not.toEqual([])
})

/* the Opus read's F1 (older, the same kind): the slim "Back to Approvals" bar at the screen's foot, over the grid */
test('the slim "Back to Approvals" bar\'s ✕, double-tapped: nothing opens behind it', async ({ page }) => {
  await page.locator(T('lw-tab-approvals')).tap()
  await expect(page.locator(T('approvals-page'))).toBeVisible()
  await page.waitForTimeout(700)   /* (Approvals just opened: its lines decide once they have stood their split second, D4796, D4036; leavewar/ui/apprmotion.ts) */
  await page.locator(`${T('approvals-page')} ${T('appr-dates')}`).first().tap()
  await expect(page.locator(T('appr-slim'))).toBeVisible()
  await page.waitForTimeout(650)          // past the Approvals page's own going, so only the bar's bit is tested
  await guarded(page, T('appr-slim-x'), 'the slim bar\'s ✕', 'grid')
})

/* the fix brief's item 3, measured: with the page scrolled, the Calendar window's ✕ (⚙ → Calendar…) stands over the pinned
   dates, and the second tap opened that day's panel */
test('the Calendar window\'s ✕ (⚙ → Calendar…), double-tapped with the page scrolled: nothing opens behind it', async ({ page }) => {
  await page.locator(T('settings-open')).first().tap()
  await expect(page.locator(T('settings-sheet'))).toBeVisible()
  await fingerTap(page.locator(T('settings-days')))
  await expect(page.locator(T('win-days'))).toBeVisible()
  await page.waitForTimeout(650)          // past the Settings window's own going
  await guarded(page, T('win-days-x'), 'the Calendar window\'s ✕', 'grid')
})

/* …and with the page at its top it is ⚙ itself that stands under that ✕ (his D4791: the second tap does nothing and never opens Settings; the unit tests:
   src/leavewar/justopened.test.tsx). Tapped there once the moment is over, ⚙ is his */
test('the Calendar window\'s ✕ double-tapped with ⚙ under it: Settings does not open; ⚙ tapped there after the moment does open it (D4791)', async ({ page }) => {
  await page.locator(T('settings-open')).first().tap()
  await expect(page.locator(T('settings-sheet'))).toBeVisible()
  await fingerTap(page.locator(T('settings-days')))
  await expect(page.locator(T('win-days'))).toBeVisible()
  await page.waitForTimeout(650)          // past the Settings window's own going
  const x = await centre(page, T('win-days-x'))
  expect(await page.evaluate(p => document.elementsFromPoint(p.x, p.y).some(e => e.closest('.lw-gear')), x), 'the premise: ⚙ stands under the ✕').toBe(true)
  const r = await doubleTap(page, T('win-days-x'))
  const heard = (await tapTrace(page)).heard
  expect([heard.filter(h => h.what === 'pointerdown').length, heard.filter(h => h.what === 'click').length], 'both taps heard, each with its click').toEqual([2, 2])
  expect(r.opened, 'the Calendar gone, and nothing opened').toEqual([])
  await afterTheMoment(page)
  await page.touchscreen.tap(r.at.x, r.at.y)
  await expect(page.locator(T('settings-sheet')), 'a tap of his own on ⚙').toBeVisible()
})

/* THE SECOND PRESS TAKES NOTHING EITHER, not only its click (a reader's find, 30 Dec 26; his D4791: "the second tap does nothing"). A browser's own mouse press,
   just before that click, gives a box the keys: the Calendar opened from ⚙ over Balances, its ✕ over a figure's box, tapped twice, and the caret stood in the box, on a
   phone with the keyboard up and the page moved. jsdom moves no focus by itself, so only a browser can see it */
test.describe('the Calendar window\'s ✕, the second press begun where it stood (D4791)', () => {
  const calendarOver = async (page: Page, tab: 'balances' | 'grid') => {
    if (tab === 'balances') { await page.locator(T('lw-tab-balances')).tap(); await expect(page.locator(T('bal-scroll'))).toBeVisible() }
    await page.locator(T('settings-open')).first().tap()
    await expect(page.locator(T('settings-sheet'))).toBeVisible()
    await fingerTap(page.locator(T('settings-days')))
    await expect(page.locator(T('win-days'))).toBeVisible()
    await page.waitForTimeout(650)          // past the Settings window's own going
    return page.context().newCDPSession(page)
  }
  type Cdp = Awaited<ReturnType<typeof calendarOver>>
  const touch = (cdp: Cdp, type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  /* the window moved down by its title, as a finger moves it: where its ✕ then stands */
  const movedDown = async (page: Page, cdp: Cdp) => {
    const x = await centre(page, T('win-days-x'))
    await touch(cdp, 'touchStart', x.x - 150, x.y)
    for (let i = 1; i <= 10; i++) { await touch(cdp, 'touchMove', x.x - 150, x.y + i * 25); await page.waitForTimeout(16) }
    await touch(cdp, 'touchEnd')
    await page.waitForTimeout(200)
    return centre(page, T('win-days-x'))
  }
  /* …and the list under it brought to where a figure's box stands under that ✕ */
  const boxUnder = async (page: Page, cdp: Cdp) => {
    const p = await movedDown(page, cdp)
    await page.evaluate(p => {
      const list = document.querySelector<HTMLElement>('[data-testid="bal-scroll"]')!
      for (let i = 0; i < 2; i++) {
        const b = [...list.querySelectorAll<HTMLElement>('input[data-testid^="bal-CCL-"]')].map(e => e.getBoundingClientRect()).find(r => r.top + r.height / 2 >= p.y)!
        list.scrollLeft += b.left + b.width / 2 - p.x; list.scrollTop += b.top + b.height / 2 - p.y
      }
    }, p)
    await page.waitForTimeout(400)
    const box = await page.evaluate(p => document.elementsFromPoint(p.x, p.y).find(e => e instanceof HTMLInputElement)?.getAttribute('data-testid') ?? 'none', p)
    expect(box, 'the premise: a figure\'s box under the ✕').toMatch(/^bal-CCL-/)
    /* every box that takes the keys from here on, by name */
    await page.evaluate(() => { const w = window as any; w.__keys = []; document.addEventListener('focusin', e => { if (e.target instanceof HTMLInputElement) w.__keys.push(e.target.dataset.testid ?? e.target.id) }) })
    return { p, box }
  }
  const keys = (page: Page) => page.evaluate(() => ({ took: (window as any).__keys as string[], now: document.activeElement?.getAttribute('data-testid') ?? document.activeElement?.tagName }))

  test('over a figure\'s box on Balances, double-tapped: the box takes no keys; tapped there after the moment it does', async ({ page }) => {
    const cdp = await calendarOver(page, 'balances'), { p, box } = await boxUnder(page, cdp)
    await fingerDoubleTap(page, p, T('win-days-x'))
    await page.waitForTimeout(500)
    const heard = (await tapTrace(page)).heard
    expect(heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(page.locator(T('win-days'))).toHaveCount(0)
    const got = await keys(page)
    expect([got.took, got.now === box], 'boxes that took the keys').toEqual([[], false])
    await afterTheMoment(page)
    await page.touchscreen.tap(p.x, p.y)
    await expect.poll(async () => (await keys(page)).now, { message: 'a tap of his own there' }).toBe(box)
  })

  test('…the same where the page is busy and hears the second finger land before the first tap\'s click', async ({ page }) => {
    const cdp = await calendarOver(page, 'balances'), { p, box } = await boxUnder(page, cdp)
    await afterItCame(page.locator(T('win-days-x')))
    await busyAtThePress(page, 380)
    await fingerDoubleTap(page, p, T('win-days-x'))
    await page.waitForTimeout(700)
    secondHeardFirst(await tapTrace(page), 'the Calendar\'s ✕')
    await expect(page.locator(T('win-days'))).toHaveCount(0)
    const got = await keys(page)
    expect([got.took, got.now === box], 'boxes that took the keys').toEqual([[], false])
  })

  test('a swipe begun there at once still scrolls the list, and presses nothing', async ({ page }) => {
    const cdp = await calendarOver(page, 'balances'), { p } = await boxUnder(page, cdp)
    const top = () => page.evaluate(() => document.querySelector('[data-testid="bal-scroll"]')!.scrollTop)
    const was = await top()
    await afterItCame(page.locator(T('win-days-x')))
    await touch(cdp, 'touchStart', p.x, p.y); await touch(cdp, 'touchEnd')
    await expect(page.locator(T('win-days'))).toHaveCount(0)
    await touch(cdp, 'touchStart', p.x, p.y)
    for (let i = 1; i <= 8; i++) { await touch(cdp, 'touchMove', p.x, p.y - i * 15); await page.waitForTimeout(16) }
    await touch(cdp, 'touchEnd')
    await expect.poll(top, { message: 'the list went with the finger' }).toBeGreaterThan(was + 40)
    expect((await keys(page)).took).toEqual([])
  })

  /* held there past the grid's own 0.18 s and drawn along: a pick of days would begin (select.ts) */
  test('over a day of the grid, the second press held and drawn along picks no days; the same press after the moment does', async ({ page }) => {
    const cdp = await calendarOver(page, 'grid')
    const p = await movedDown(page, cdp)
    /* (days a finger's width above and below it too: the page may settle by a little as the window goes) */
    const days = async () => (await Promise.all([-60, -30, 0, 30, 60].map(dy => behind(page, p.x, p.y + dy)))).every(b => /^cell-/.test(b ?? ''))
    for (let i = 0; i < 60 && !await days(); i++) { await page.evaluate(() => window.scrollBy(0, 19)); await page.waitForTimeout(40) }
    expect(await days(), 'the premise: days under the ✕').toBe(true)
    await page.evaluate(() => window.addEventListener('pointerdown', e => { (window as any).__pressed = (e.target as Element).closest('[data-testid]')?.getAttribute('data-testid') ?? '' }, true))
    await afterItCame(page.locator(T('win-days-x')))
    const drag = async () => {
      await touch(cdp, 'touchStart', p.x, p.y); await page.waitForTimeout(260)
      for (let i = 1; i <= 6; i++) { await touch(cdp, 'touchMove', p.x - i * 15, p.y); await page.waitForTimeout(20) }
      const picking = await page.evaluate(() => document.querySelectorAll('#page-leavewar .selecting, #page-leavewar .selcell').length > 0)
      await touch(cdp, 'touchEnd'); await page.waitForTimeout(500)
      expect(await page.evaluate(() => (window as any).__pressed), 'the premise: it went down on a day').toMatch(/^cell-/)
      return [picking ? 'days being picked' : 'no pick', ...await openNow(page)]
    }
    await touch(cdp, 'touchStart', p.x, p.y); await touch(cdp, 'touchEnd')
    await expect(page.locator(T('win-days'))).toHaveCount(0)
    expect(await drag(), 'the second press').toEqual(['no pick'])
    await page.waitForTimeout(700)
    expect(await drag(), 'the same press, the moment over').toEqual(['days being picked', 'select-sheet'])
  })
})

/* APPROVALS AND THE CALENDAR, WHAT A SECOND TAP DECIDED OR SAVED (chat 666's walk, 30 Dec 26, every time on this build and the live one; the unit tests:
   src/leavewar/justopened.test.tsx and latetap-comes.test.tsx). Each reached by pressing, and what is kept read again after the app is opened afresh. */
test.describe('what is kept after a second quick tap', () => {
  const NO = '[data-testid="approvals-page"] .appr-no'
  /* (Approvals just opened: its lines decide once they have stood their split second, D4796, D4036; leavewar/ui/apprmotion.ts) */
  const approvals = async (page: Page) => { await page.locator(T('lw-tab-approvals')).first().tap(); await expect(page.locator(T('approvals-page'))).toBeVisible(); await page.waitForTimeout(700) }
  const lines = (page: Page) => page.locator(`${T('approvals-page')} .appr-line`).evaluateAll(all => all.map(l => l.getAttribute('data-testid') + ' ' + (l.querySelector('[data-testid="appr-dates"]')?.textContent ?? '')))
  /* the app opened afresh, what was kept read from the store it was saved to */
  const again = async (page: Page) => {
    await page.waitForTimeout(700); await page.reload(); await openLeaveWar(page); await lwRole(page, 'admin'); await raptorRole(page, 'admin')
  }
  const at = (page: Page, p: { x: number; y: number }, sel: string) => page.evaluate(({ p, sel }) => !!document.elementFromPoint(p.x, p.y)?.closest(sel), { p, sel })

  for (const gap of [150, 300]) test(`MY LEAVE closed over Approvals, its ✕ tapped twice ${gap} ms apart with a line's Refuse under it: no leave is refused (D4036)`, async ({ page }) => {
    await page.evaluate(() => (window as any).lwSetViewer('bane'))
    await approvals(page)
    const was = await lines(page); expect(was.length).toBeGreaterThan(3)
    await page.locator(T('my-leave')).tap()
    await expect(page.locator(T('person-window'))).toBeVisible()
    /* the page scrolled behind the window until a Refuse stands under its ✕ */
    const x = await centre(page, T('pw-close'))
    const under = () => page.evaluate(({ x, y }) => document.elementsFromPoint(x, y).some(e => e.closest('.appr-no')), x)
    for (let i = 0; i < 80 && !await under(); i++) { await page.evaluate(() => window.scrollBy(0, 13)); await page.waitForTimeout(30) }
    /* (brought there by the test's own scroll, which is the page's and not his: the lines first stand, or their own rule stops the second tap before what is asked here; apprmotion.ts) */
    await page.waitForTimeout(700)
    expect(await under(), 'the premise: a Refuse under the ✕').toBe(true)
    await fingerDoubleTap(page, x, T('person-window'), gap)
    await page.waitForTimeout(500)
    expect((await tapTrace(page)).heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(page.locator(T('person-window'))).toHaveCount(0)
    expect(await at(page, x, NO), 'the Refuse stands under the finger now').toBe(true)
    expect(await lines(page), 'nothing decided').toEqual(was)
    await afterTheMoment(page)
    await page.touchscreen.tap(x.x, x.y)
    await expect.poll(async () => (await lines(page)).length, { message: 'a later tap there is his own' }).toBe(was.length - 1)
    const left = await lines(page)
    await again(page); await approvals(page)
    expect(await lines(page), 'kept: that one alone').toEqual(left)
  })

  for (const gap of [150, 300]) test(`"+n in the other period ›", then ${gap} ms later a tap where an Approve now stands: no leave of that period is approved (D4036)`, async ({ page }) => {
    await approvals(page)
    const link = page.locator(T('appr-elsewhere')).first(), period = page.locator(T('war-picker'))
    const here = await period.inputValue()
    /* where the other period's second Approve stands is learnt by going there and back, slowly */
    await link.tap(); await expect(period).not.toHaveValue(here); await page.waitForTimeout(900)
    const there = await period.inputValue(), was = await lines(page)
    const p = await centre(page, `${T('approvals-page')} .appr-ok`)
    await link.tap(); await expect(period).toHaveValue(here); await page.waitForTimeout(900)
    const l = await centre(page, T('appr-elsewhere')), cdp = await page.context().newCDPSession(page)
    expect(Math.hypot(l.x - p.x, l.y - p.y), 'elsewhere on the screen').toBeGreaterThan(60)
    const touch = async (q: { x: number; y: number }) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [q] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
    await touch(l); await page.waitForTimeout(gap); await touch(p)
    await page.waitForTimeout(500)
    await expect(period).toHaveValue(there)
    expect(await at(page, p, '.appr-ok'), 'an Approve stands under the finger').toBe(true)
    expect(await lines(page), 'nothing decided').toEqual(was)
    await page.waitForTimeout(400); await touch(p)
    await expect.poll(async () => (await lines(page)).length, { message: 'a later tap there is his own' }).toBe(was.length - 1)
    const left = await lines(page)
    await again(page); await approvals(page); await page.locator(T('appr-elsewhere')).first().tap(); await expect(period).toHaveValue(there)
    expect(await lines(page), 'kept: that one alone').toEqual(left)
  })

  /* THE LIST OF ANOTHER CHOICE OF DATES (his D4798): he taps Feb, then quickly where Static's Approve was, and a leave of February was approved. (By a mouse, by the keys, New, and what stays
     his at once: leavewar/latetap-comes.test.tsx) */
  for (const [chip, from] of [['appr-m-2026-02', 'appr-all'], ['appr-all', 'appr-m-2026-02']] as const) for (const gap of [150, 300]) test(`"${chip === 'appr-all' ? 'All' : 'Feb'}" picked on Approvals, then ${gap} ms later a tap where an Approve of that list now stands: no leave is approved (D4798)`, async ({ page }) => {
    await approvals(page)
    const on = (id: string) => expect(page.locator(T(id))).toHaveAttribute('aria-pressed', 'true')
    /* where that list's lines stand is learnt by picking it slowly */
    await page.locator(T(chip)).tap(); await on(chip); await page.waitForTimeout(900)
    const was = await lines(page), p = await centre(page, `${T('approvals-page')} .appr-ok`), c = await centre(page, T(chip)); expect(was.length).toBeGreaterThan(0)
    await page.locator(T(from)).tap(); await on(from); await page.waitForTimeout(900)
    expect(Math.hypot(c.x - p.x, c.y - p.y), 'elsewhere on the screen').toBeGreaterThan(60)
    const cdp = await page.context().newCDPSession(page)
    const touch = async (q: { x: number; y: number }) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [q] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
    await touch(c); await page.waitForTimeout(gap); await touch(p)
    await page.waitForTimeout(500)
    await on(chip); expect(await at(page, p, '.appr-ok'), 'an Approve stands under the finger').toBe(true)
    expect(await lines(page), 'nothing decided').toEqual(was)
    await page.waitForTimeout(400); await touch(p)
    await expect.poll(async () => (await lines(page)).length, { message: 'a later tap there is his own' }).toBe(was.length - 1)
    const left = await lines(page)
    await again(page); await approvals(page); await page.locator(T(chip)).tap(); await on(chip)
    expect(await lines(page), 'kept: that one alone').toEqual(left)
  })

  /* THE WHOLE OF THAT SPOT (his D4795: "a tap at that same spot is ignored", over Approvals, "for every window he closes there") */
  for (const gap of [150, 300]) test(`MY LEAVE dragged up over Approvals, its ✕ tapped twice ${gap} ms apart with ⚙ under it: Settings does not open (D4795)`, async ({ page }) => {
    await page.evaluate(() => (window as any).lwSetViewer('bane'))
    await approvals(page); await page.evaluate(() => window.scrollTo(0, 0))
    await page.locator(T('my-leave')).tap()
    const win = page.locator(T('person-window')), gear = await centre(page, T('settings-open'))
    await expect(win).toBeVisible()
    /* by its title, as he moves it, till its ✕ lies on ⚙ */
    const x0 = await centre(page, T('pw-close')), hd = (await win.locator('.bidsheet-hd').boundingBox())!, h = { x: hd.x + 30, y: x0.y }
    await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + gear.x - x0.x, h.y + gear.y - x0.y, { steps: 6 }); await page.mouse.up()
    const x = await centre(page, T('pw-close'))
    expect(await page.evaluate(({ x, y }) => document.elementsFromPoint(x, y).some(e => e.closest('[data-testid="settings-open"]')), x), 'the premise: ⚙ under the ✕').toBe(true)
    await fingerDoubleTap(page, x, T('person-window'), gap)
    await page.waitForTimeout(600)
    expect((await tapTrace(page)).heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(win).toHaveCount(0)
    expect(await at(page, x, T('settings-open')), '⚙ stands under the finger now').toBe(true)
    expect(await openNow(page), 'nothing opened').toEqual([])
    await afterTheMoment(page)
    await page.touchscreen.tap(x.x, x.y)
    await expect(page.locator(T('settings-sheet')), 'a later tap there is his own').toBeVisible()
  })
  for (const gap of [150, 300]) test(`Settings closed over Approvals by a tap beside it, on a line's Approve, tapped again ${gap} ms on: no leave is approved (D4795)`, async ({ page }) => {
    await approvals(page)
    const was = await lines(page); expect(was.length).toBeGreaterThan(3)
    await page.locator(T('settings-open')).first().tap()
    await expect(page.locator(T('settings-sheet'))).toBeVisible()
    const beside = () => page.evaluate(() => {
      for (const b of document.querySelectorAll('.appr-line .appr-ok')) {
        const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
        if (document.elementFromPoint(x, y)?.closest('.appr-ok') === b) return { x, y }
      }
      return null
    })
    let p = await beside()
    for (let i = 0; i < 40 && !p; i++) { await page.evaluate(() => window.scrollBy(0, 21)); await page.waitForTimeout(30); p = await beside() }
    /* (brought there by the test's own scroll, which is the page's and not his: the lines first stand, or their own rule stops the second tap before what is asked here; apprmotion.ts) */
    await page.waitForTimeout(700)
    expect(p, 'the premise: an Approve in sight beside the window').not.toBeNull()
    await fingerDoubleTap(page, p!, T('settings-sheet'), gap)
    await page.waitForTimeout(500)
    expect((await tapTrace(page)).heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(page.locator(T('settings-sheet')), 'the first tap closes it').toHaveCount(0)
    expect(await at(page, p!, '.appr-ok'), 'the Approve stands under the finger').toBe(true)
    expect(await lines(page), 'nothing decided').toEqual(was)
    await afterTheMoment(page)
    await page.touchscreen.tap(p!.x, p!.y)
    await expect.poll(async () => (await lines(page)).length, { message: 'a later tap there is his own' }).toBe(was.length - 1)
    const left = await lines(page)
    await again(page); await approvals(page)
    expect(await lines(page), 'kept: that one alone').toEqual(left)
  })

  /* THE NOTE "Approved … Undo" GONE BY ITS CLOCK (30 Dec 26, on a phone every time: he reaches for Undo as the six seconds end, and his finger lands a moment after the
     note has gone, on a line's Refuse it had covered). And a finger already held on Undo as it goes ends on nothing (leavewar/ui/apprnote.ts) */
  for (const held of [false, true]) test(`the note after a decision goes by its clock, ${held ? 'a finger held on its Undo, then lifted' : 'and a finger lands where its Undo was 0.1 s later'}: the line under it is not decided (D4036)`, async ({ page }) => {
    await approvals(page)
    const note = page.locator(T('appr-note')), cdp = await page.context().newCDPSession(page)
    const down = (q: { x: number; y: number }) => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [q] }), up = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.locator(`${T('approvals-page')} .appr-ok`).first().tap(); await expect(note).toBeVisible(); await page.waitForTimeout(400)
    /* the page scrolled until a line's button stands under the note's Undo */
    const u = await centre(page, T('appr-note-undo'))
    const under = () => page.evaluate(({ x, y }) => document.elementsFromPoint(x, y).some(e => e.closest('.appr-ok, .appr-no')), u)
    for (let i = 0; i < 60 && !await under(); i++) { await page.evaluate(() => window.scrollBy(0, 9)); await page.waitForTimeout(20) }
    expect(await under(), 'the premise: a line\'s button under Undo').toBe(true)
    const was = await lines(page)
    if (held) { await down(u); await expect(note).toHaveCount(0, { timeout: 9000 }) }
    else {
      /* (asked of the page at each frame: `toHaveCount` may hear of it half a second late, and by 0.6 s the tap is his own) */
      const gone = await page.waitForFunction(() => !document.querySelector('[data-testid="appr-note"]') && performance.now(), null, { polling: 'raf', timeout: 9000 }).then(h => h.jsonValue())
      await page.evaluate(() => window.addEventListener('touchstart', () => { (window as any).__landed ??= performance.now() }, { capture: true, passive: true }))
      await page.waitForTimeout(80); await down(u)
      expect(await page.evaluate(() => (window as any).__landed) - Number(gone), 'the premise: the finger landed well inside the split second').toBeLessThan(500)
    }
    await page.waitForTimeout(50); await up(); await page.waitForTimeout(500)
    expect(await lines(page), 'nothing decided').toEqual(was)
    expect(await at(page, u, '.appr-ok, .appr-no'), 'the button stands under the finger now').toBe(true)
    await page.waitForTimeout(700); await page.touchscreen.tap(u.x, u.y)
    await expect.poll(async () => (await lines(page)).length, { message: 'a later tap there is his own' }).toBe(was.length - 1)
  })

  /* THE DOCUMENT VIEWER, CLOSED BY A TAP ON ITS DARK SURROUND (two readers, 30 Dec 26; D4795: "every window closed over Approvals"). On a wide touch screen it is narrower
     than the list. The file is one really attached to a bid, and a line's own paperclip opens it */
  for (const gap of [150, 300]) test(`a request's document, opened from its line's paperclip on a wide touch screen, closed by a tap beside it on a line's Approve, tapped again ${gap} ms on: no leave is approved (D4795)`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.locator(T('month-FEB')).click()
    const cell = page.locator(T('cell-bane-2026-02-11'))
    await cell.waitFor({ state: 'attached' }); await cell.scrollIntoViewIfNeeded(); await cell.click()
    await expect(page.locator(T('bid-picker'))).toBeVisible()
    await page.locator(`${T('bid-doc-row')} input[type=file]`).first().setInputFiles({ name: 'approval.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF\n') })
    await expect(page.locator(`${T('bid-doc-row')} .docchip`)).toHaveCount(1)
    await untickApprove(page, 'bid'); await fingerTap(page.locator(T('bid-LL')))
    await expect(page.locator(T('bid-picker'))).toHaveCount(0); await page.waitForTimeout(700)
    await approvals(page)
    const was = await lines(page), view = '#docViewPop:not([hidden])'
    await page.locator(T('appr-clip')).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(700)
    await page.locator(T('appr-clip')).first().tap()
    await expect(page.locator(`${view} .docviewbox`)).toBeVisible(); await page.waitForTimeout(700)
    /* a line's Approve in sight beside the viewer's box, the dark surround over it */
    const p = await page.evaluate(() => {
      const box = document.querySelector('#docViewPop .docviewbox')!.getBoundingClientRect()
      for (const b of document.querySelectorAll('.appr-line .appr-ok')) {
        const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
        if (x > box.right + 40 && document.elementFromPoint(x, y)?.id === 'docViewPop' && document.elementsFromPoint(x, y).includes(b)) return { x, y }
      }
      return null
    })
    expect(p, 'the premise: an Approve under the dark surround').not.toBeNull()
    await fingerDoubleTap(page, p!, view, gap)
    await page.waitForTimeout(500)
    expect((await tapTrace(page)).heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(page.locator(view), 'the first tap closes it').toHaveCount(0)
    expect(await at(page, p!, '.appr-ok'), 'the Approve stands under the finger').toBe(true)
    expect(await lines(page), 'nothing decided').toEqual(was)
    await afterTheMoment(page)
    await page.touchscreen.tap(p!.x, p!.y)
    await expect.poll(async () => (await lines(page)).length, { message: 'a later tap there is his own' }).toBe(was.length - 1)
  })

  /* MY LEAVE OVER THE CALENDAR OVER APPROVALS (a reader, the same day; D4795). The Calendar is no part of the Leave War's page, so its dates were asked nothing */
  for (const gap of [150, 300]) test(`MY LEAVE closed over the Calendar that stands over Approvals, its ✕ tapped twice ${gap} ms apart with a date's button under it: the date is not changed (D4795)`, async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1180 })
    await page.evaluate(() => (window as any).lwSetViewer('bane'))
    await approvals(page)
    await page.locator(T('settings-open')).first().tap(); await fingerTap(page.locator(T('settings-days')))
    await expect(page.locator(T('win-days'))).toBeVisible(); await page.waitForTimeout(700)
    await page.locator(T('my-leave')).tap()
    const win = page.locator(T('person-window')); await expect(win).toBeVisible(); await page.waitForTimeout(700)
    const days = () => page.locator('[data-testid^="days-step-"]').evaluateAll(all => all.map(b => `${b.getAttribute('data-testid')} ${b.getAttribute('data-cls')}`))
    const was = await days(); expect(was.length).toBeGreaterThan(20)
    /* the window moved by its title, as he moves it, till its ✕ lies on a date's button */
    const step = await page.evaluate(() => {
      const box = document.querySelector('[data-testid="win-days"]')!.getBoundingClientRect()
      const r = [...document.querySelectorAll('[data-testid^="days-step-"]')].map(b => b.getBoundingClientRect()).find(r => r.top > box.top + box.height * 0.45 && r.bottom < box.bottom - 60)!
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    })
    const x0 = await centre(page, T('pw-close')), hd = (await win.locator('.bidsheet-hd').boundingBox())!, h = { x: hd.x + 30, y: x0.y }
    await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + step.x - x0.x, h.y + step.y - x0.y, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(700)
    const x = await centre(page, T('pw-close'))
    expect(await page.evaluate(({ x, y }) => document.elementsFromPoint(x, y).some(e => e.closest('[data-testid^="days-step-"]')), x), 'the premise: a date under the ✕').toBe(true)
    await fingerDoubleTap(page, x, T('person-window'), gap)
    await page.waitForTimeout(500)
    expect((await tapTrace(page)).heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(win).toHaveCount(0)
    expect(await at(page, x, '[data-testid^="days-step-"]'), 'the date stands under the finger now').toBe(true)
    expect(await days(), 'no date changed').toEqual(was)
    await afterTheMoment(page)
    await page.touchscreen.tap(x.x, x.y)
    await expect.poll(async () => (await days()).filter((d, i) => d !== was[i]).length, { message: 'a later tap there is his own' }).toBe(1)
  })

  /* the date that lies under the form's button, whichever it is */
  for (const gap of [150, 300, 450]) test(`the Calendar's "Every Monday", its Cancel tapped twice ${gap} ms apart: the date beneath it is not changed (D4791)`, async ({ page }) => {
    await page.locator(T('settings-open')).first().tap()
    await fingerTap(page.locator(T('settings-days')))
    await expect(page.locator(T('win-days'))).toBeVisible()
    const days = () => page.locator('[data-testid^="days-step-"]').evaluateAll(all => all.map(b => `${b.getAttribute('data-testid')} ${b.getAttribute('data-cls')}`))
    const was = await days(); expect(was.length).toBeGreaterThan(20)
    await fingerTap(page.locator(T('days-wd-0')))
    await expect(page.locator(T('win-every'))).toBeVisible()
    /* a point of the button with a date's own button beneath it */
    const p = await page.locator(T('every-cancel')).evaluate(el => {
      const r = el.getBoundingClientRect()
      for (let x = r.left + 4; x < r.right - 4; x += 4) for (let y = r.top + 4; y < r.bottom - 4; y += 4) if (document.elementsFromPoint(x, y).some(e => e.closest('[data-testid^="days-step-"]'))) return { x, y }
      return null
    })
    expect(p, 'the premise: a date under Cancel').not.toBeNull()
    await fingerDoubleTap(page, p!, T('win-every'), gap)
    await page.waitForTimeout(500)
    expect((await tapTrace(page)).heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(page.locator(T('win-every'))).toHaveCount(0)
    expect(await at(page, p!, '[data-testid^="days-step-"]'), 'the date stands under the finger now').toBe(true)
    expect(await days(), 'no date changed').toEqual(was)
    await afterTheMoment(page)
    await page.touchscreen.tap(p!.x, p!.y)
    await expect.poll(async () => (await days()).filter((d, i) => d !== was[i]).length, { message: 'a later tap there is his own' }).toBe(1)
    const left = await days(), month = await page.locator(T('days-month')).textContent()
    await again(page)
    await page.locator(T('settings-open')).first().tap(); await fingerTap(page.locator(T('settings-days'))); await expect(page.locator(T('days-month'))).toHaveText(month!)
    expect(await days(), 'kept: that one alone').toEqual(left)
  })

  /* REMOVE ON SUCH A FORM, WHICH STAYS OPEN (his D4890): the rule goes, the list closes up, and the date behind it stood under the second tap. On a wide touch screen the
     form lies over the Calendar's first columns */
  const everyMonday = async (page: Page, height: number) => {
    await page.setViewportSize({ width: 1180, height }); await page.waitForTimeout(600)
    await page.locator(T('settings-open')).first().tap(); await fingerTap(page.locator(T('settings-days'))); await expect(page.locator(T('win-days'))).toBeVisible()
    await fingerTap(page.locator(T('days-wd-0'))); await fingerTap(page.locator(T('every-save'))); await expect(page.locator(T('win-every'))).toHaveCount(0); await page.waitForTimeout(800)
    await fingerTap(page.locator(T('days-wd-0'))); await expect(page.locator('[data-testid^="every-remove-"]')).toHaveCount(1)
  }
  /** each day of the month as the Calendar says it: which of its three buttons is lit */
  const lit = (page: Page) => page.locator('[data-testid^="days-cell-"]').evaluateAll(all => all.map(c => c.getAttribute('data-testid') + ' ' + [...c.querySelectorAll('button')].map(b => b.getAttribute('aria-pressed') === 'true' ? '1' : '0').join('')))
  for (const gap of [150, 300, 450]) test(`the Calendar's "Every Monday", its Remove tapped twice ${gap} ms apart: the rule goes, the form stays, and the date beneath is not changed (D4890)`, async ({ page }) => {
    await everyMonday(page, 820)
    const DATE = '[data-testid^="days-d-"], [data-testid^="days-n-"], [data-testid^="days-nf-"]'
    /* a point of the button with a date's own button beneath it, one that is not lit */
    const p = await page.locator('[data-testid^="every-remove-"]').evaluate((el, DATE) => {
      const r = el.getBoundingClientRect()
      for (let x = r.left + 4; x < r.right - 4; x += 3) for (let y = r.top + 4; y < r.bottom - 4; y += 3) if (document.elementsFromPoint(x, y).some(e => e.closest(DATE)?.getAttribute('aria-pressed') === 'false')) return { x, y }
      return null
    }, DATE)
    expect(p, 'the premise: a date under Remove').not.toBeNull()
    /* (the rule gone, its own Mondays go back: what the Calendar says then is what the second tap must leave) */
    await fingerDoubleTap(page, p!, '[data-testid^="every-remove-"]', gap); await page.waitForTimeout(500)
    expect((await tapTrace(page)).heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(page.locator('[data-testid^="every-remove-"]')).toHaveCount(0); await expect(page.locator(T('win-every')), 'the form stays').toBeVisible()
    expect(await at(page, p!, DATE), 'the date stands under the finger now').toBe(true)
    const was = await lit(page); expect(was.length).toBeGreaterThan(20)
    await page.locator('#undoBtn').tap(); await expect(page.locator('[data-testid^="every-remove-"]'), 'one Undo brings the rule back: nothing was changed after it').toHaveCount(1)
    await fingerTap(page.locator('[data-testid^="every-remove-"]')); await expect(page.locator('[data-testid^="every-remove-"]')).toHaveCount(0); expect(await lit(page)).toEqual(was)
    await page.waitForTimeout(800)
    await page.touchscreen.tap(p!.x, p!.y)
    await expect.poll(async () => (await lit(page)).filter((d, i) => d !== was[i]).length, { message: 'a later tap there is his own' }).toBe(1)
    const left = await lit(page), month = await page.locator(T('days-month')).textContent()
    await again(page)
    await page.locator(T('settings-open')).first().tap(); await fingerTap(page.locator(T('settings-days'))); await expect(page.locator(T('days-month'))).toHaveText(month!)
    expect(await lit(page), 'as saved: that one date alone').toEqual(left)
  })
  test('…by a mouse\'s double click: no date changes and the form stays in front, whole; a single click there a moment after a removal is his, the Calendar coming forward with it (D4890)', { tag: MOUSE }, async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 820 }); await page.waitForTimeout(600)
    const click = async (id: string) => { await page.locator(T(id)).first().click(); await page.waitForTimeout(800) }
    await click('settings-open'); await click('settings-days'); await click('days-wd-0'); await click('every-save'); await click('days-wd-0')
    const remove = page.locator('[data-testid^="every-remove-"]'), DATE = '[data-testid^="days-d-"], [data-testid^="days-n-"], [data-testid^="days-nf-"]', form = page.locator(T('win-every'))
    const p = await remove.evaluate((el, DATE) => {
      const r = el.getBoundingClientRect()
      for (let x = r.left + 4; x < r.right - 4; x += 3) for (let y = r.top + 4; y < r.bottom - 4; y += 3) if (document.elementsFromPoint(x, y).some(e => e.closest(DATE)?.getAttribute('aria-pressed') === 'false')) return { x, y }
      return null
    }, DATE)
    expect(p, 'the premise: a date under Remove').not.toBeNull()
    await page.mouse.dblclick(p!.x, p!.y, { delay: 20 }); await page.waitForTimeout(400)
    await expect(remove).toHaveCount(0); await expect(form).toHaveClass(/front/); expect(await at(page, p!, DATE), 'the date stands under the mouse now').toBe(true)
    const was = await lit(page)
    await page.locator('#undoBtn').click(); await expect(remove, 'one Undo brings the rule back').toHaveCount(1); await page.waitForTimeout(800)
    await remove.click(); await expect(remove, 'and it can be pressed again: nothing lies over it').toHaveCount(0); expect(await lit(page)).toEqual(was)
    /* (a click of its own, not the browser's double: so far from that press in time) */
    await page.waitForTimeout(550); await page.mouse.click(p!.x, p!.y); await expect(page.locator(T('win-days'))).toHaveClass(/front/); expect((await lit(page)).filter((d, i) => d !== was[i])).toHaveLength(1)
  })
  test('…scrolled to its foot, so that its own Save comes where Remove stood: tapped twice, no rule is made and the form stays open; Save a moment later is his (D4890)', async ({ page }) => {
    await everyMonday(page, 420)
    /* (the form scrolls inside itself; the room it has over must be more than the list of rules is high) */
    const p = await page.locator('[data-testid^="every-remove-"]').evaluate(el => {
      let s = el.parentElement!; while (s && !(s.scrollHeight > s.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement!
      s.scrollTop = s.scrollHeight; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, over: s.scrollHeight - s.clientHeight }
    })
    expect(p.over, 'the premise: a form scrolled further than its list is high').toBeGreaterThan(100); await page.waitForTimeout(300)
    await fingerDoubleTap(page, p, '[data-testid^="every-remove-"]', 200); await page.waitForTimeout(500)
    expect((await tapTrace(page)).heard.filter(h => h.what === 'pointerdown').length, 'both taps heard').toBe(2)
    await expect(page.locator(T('win-every')), 'the form stays').toBeVisible(); await expect(page.locator('[data-testid^="every-remove-"]')).toHaveCount(0)
    expect(await at(page, p, T('every-save')), 'the premise: Save stands under the finger now').toBe(true)
    await afterTheMoment(page); await page.touchscreen.tap(p.x, p.y); await expect(page.locator(T('win-every')), 'a later tap there is his own').toHaveCount(0)
  })
})
