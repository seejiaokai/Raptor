/* THE GRID NEVER GOES BLANK AFTER ITS OWN JUMP ([LW-APPROVALS-PHONE-FLAKE], 28 Dec 26).
   THE FAULT: a jump to a month that is not drawn yet draws a window around it and scrolls to it in that same commit
   (Matrix.tsx, the pending jump). The commit's own re-measure reads where the view stands BEFORE that scroll is made, so
   the drawing's note of "the months in view" still names the months just left. Only the scroll event that the write
   raises corrects the note, and it comes with the next painted frame. If the drawing's beat (an idle moment, or a timer
   where the browser has none — Safari) runs first, it sees a window "nowhere near the view" and replaces the months just
   drawn with the months left behind: the days go, stripes stand in their place, and they come back a beat later.
   The order of that event and that beat is not the app's to rely on, so these tests take the event away: with the
   grid's scroll events held back, the grid must still know where it stands after its own jump. (Chromium, which these run
   in, sends the event first by itself; Playwright's WebKit did not, 46 presses of 48.) The return from Approvals here takes
   the place of leavewar.spec.ts's "on a phone the grid shown again after Approvals draws the month in view by itself": the
   same road, OIL and its ✕ on the way, every frame watched, its three fixed waits now waits on what each needs. What it held is
   held here: the roster's day cells in view and not the date headings alone, no striped cell in view, the days back within
   four seconds with no touch. The wake it was written for has tests of its own, last below, a phone's and a desktop's. */
import { expect, test, type Page } from '@playwright/test'
import { lwRole, openLeaveWar } from './app'

const isPhone = () => test.info().project.name === 'lw-phone'

test.beforeEach(async ({ page }) => { await openLeaveWar(page) })

/* the grid's scroll events held back from here on (the listener is the document's, taken before the grid's own) */
const holdScrollEvents = (page: Page) => page.evaluate(() => {
  document.addEventListener('scroll', e => { if ((e.target as Element)?.classList?.contains('mx-wrap')) e.stopImmediatePropagation() }, true)
})

/* `days`: date headings in view, `first` the first of them; `cells`: day cells of the roster in view and painted, `firstCell` the first
   day among them; `stripes`: striped cells of the body ("not drawn yet") in view */
type Look = { t: number; shown: boolean; days: number; first: string; cells: number; firstCell: string; stripes: number; drawn: string; months: number }
/* WATCH EVERY FRAME, AND EVERY REDRAW: one look at each animation frame and one at each change of the grid's own cells
   (a redraw the browser never painted is seen too, so the answer does not hang on how fast the machine paints) */
const watch = (page: Page) => page.evaluate(() => {
  const w = window as any
  const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!
  const look = () => {
    const heads = [...wrap.querySelectorAll<HTMLElement>('.mxhead th[data-testid^="head-"]')]
    /* past the pinned names and counter: their widths, as the grid itself measures them (on a phone the pinned pair is a copy drawn over the grid) */
    const edge = wrap.getBoundingClientRect().left + (wrap.querySelector('.who')?.getBoundingClientRect().width ?? 0) + (wrap.querySelector('.bal')?.getBoundingClientRect().width ?? 0)
    const days = heads.filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > edge + 2 && r.left < innerWidth })
    const months = [...new Set(heads.map(h => h.dataset.testid!.slice(5, 12)))]
    /* the body, row by row on screen: its day cells and its striped ones (a cell hidden in its place is not in view) */
    let cells = 0, stripes = 0, firstCell = ''
    for (const row of wrap.querySelectorAll<HTMLElement>('table.mx tbody tr')) {
      const at = row.getBoundingClientRect()
      if (at.height === 0 || at.bottom <= 0 || at.top >= innerHeight) continue
      for (const e of row.querySelectorAll<HTMLElement>('td[data-testid^="cell-"], td.lwph')) {
        const r = e.getBoundingClientRect()
        if (r.width === 0 || r.right <= edge + 2 || r.left >= innerWidth || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
        if (e.classList.contains('lwph')) { stripes++; continue }
        const iso = e.dataset.testid!.slice(-10)
        cells++
        if (!firstCell || iso < firstCell) firstCell = iso
      }
    }
    return { t: Math.round(performance.now()), shown: wrap.getBoundingClientRect().width > 0, days: days.length, first: days[0]?.dataset.testid!.slice(5) ?? '', cells, firstCell, stripes,
      drawn: months.length ? `${months[0]}..${months[months.length - 1]}` : '', months: months.length }
  }
  const seen: unknown[] = w.__looks = []
  /* when Grid is pressed, by the page's own clock */
  w.__pressedAt = null
  document.querySelector('[data-testid="lw-tab-grid"]')!.addEventListener('click', () => { w.__pressedAt = performance.now() }, { capture: true, once: true })
  w.__watching = true
  const frame = () => { if (!w.__watching) return; seen.push(look()); requestAnimationFrame(frame) }
  requestAnimationFrame(frame)
  const mo = new MutationObserver(() => { if (w.__watching) seen.push(look()); else mo.disconnect() })
  mo.observe(wrap, { childList: true, subtree: true })
})
const lastLook = (page: Page) => page.evaluate(() => { const s = (window as any).__looks as Look[]; return s[s.length - 1] ?? null })
const stopWatch = (page: Page) => page.evaluate(() => { (window as any).__watching = false; return (window as any).__looks as Look[] })
/** what is missing from a look at the grid on screen: its date headings, the roster's day cells, or days still striped; '' for none.
 *  (While a month is being drawn its stripes may stand a moment. On the roads below none came into view at all, 29 Dec 26, save where a test says so.) */
const amiss = (l: Look) => [l.days === 0 && 'no date heading in view', l.cells === 0 && 'no day cell in view', l.stripes > 0 && `${l.stripes} striped cells in view`].filter(Boolean).join(', ')
/* the looks after the days first showed in which something was missing */
function blanks(looks: Look[]) {
  const at = looks.findIndex(l => l.shown && l.days > 0)
  return { showed: at >= 0, blank: at < 0 ? [] : looks.slice(at).filter(l => l.shown && amiss(l)).map(l => `${l.t - looks[at]!.t} ms after the days showed: ${l.drawn} drawn, ${amiss(l)}`) }
}
/** how long after Grid was pressed the grid first stood whole on `month`, its headings and its roster alike; null if it never did */
async function wholeAfter(page: Page, looks: Look[], month: string) {
  const pressed = await page.evaluate(() => (window as any).__pressedAt as number | null)
  const whole = looks.find(l => l.shown && !amiss(l) && l.first.startsWith(month) && l.firstCell.startsWith(month))
  return pressed === null || !whole ? null : whole.t - Math.round(pressed)
}
const drawnMonths = (page: Page) => page.evaluate(() =>
  [...new Set([...document.querySelectorAll('#page-leavewar .mx-wrap .mxhead th[data-testid^="head-"]')].map(e => (e as HTMLElement).dataset.testid!.slice(5, 12)))])
const firstInView = (page: Page) => page.evaluate(() => {
  const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!
  const edge = wrap.getBoundingClientRect().left + (wrap.querySelector('.who')?.getBoundingClientRect().width ?? 0) + (wrap.querySelector('.bal')?.getBoundingClientRect().width ?? 0)
  for (const e of wrap.querySelectorAll<HTMLElement>('.mxhead th[data-testid^="head-"]')) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.right > edge + 2 && r.left < innerWidth) return e.dataset.testid!.slice(5) }
  return ''
})

/* (a) THE FAILING TEST FIRST. His road: a far month, Approvals, another period picked and the first one back, Grid. */
test('on a phone the grid back from Approvals after another period was picked never loses its days once they show (every frame watched)', async ({ page }) => {
  test.skip(!isPhone(), 'a phone draws a rolling window of months')
  await lwRole(page, 'admin')
  await page.setViewportSize({ width: 402, height: 874 })
  const ids = await page.$$eval('[data-testid="war-picker"] option:not([data-testid="war-new"])', os => os.map(o => (o as HTMLOptionElement).value))
  await page.selectOption('[data-testid="war-picker"]', ids[1]!)
  await expect.poll(() => firstInView(page), { message: 'the second period landed' }).not.toBe('')
  const landing = (await firstInView(page)).slice(0, 7)
  const far = +landing.slice(5, 7) <= 6 ? 'OCT' : 'FEB'
  await page.getByTestId('month-' + far).click()
  /* at rest on the far month, its runway drawn — never left for Approvals before the grid has heard where its own jump put it
     (a scroll event that arrives once the grid is hidden reads its place as the year's start) */
  await expect.poll(async () => (await firstInView(page)).slice(5, 7) === (far === 'OCT' ? '10' : '02') && (await drawnMonths(page)).length >= 4, { message: `${far} in view and its runway drawn`, timeout: 15000 }).toBe(true)
  await page.getByTestId('lw-tab-approvals').click()
  await expect(page.getByTestId('approvals-page')).toBeVisible()
  await page.selectOption('[data-testid="war-picker"]', ids[0]!)
  await expect.poll(async () => (await drawnMonths(page))[0]?.slice(0, 4), { message: 'the first period is the one drawn' }).not.toBe(landing.slice(0, 4))
  await page.selectOption('[data-testid="war-picker"]', ids[1]!)
  await expect.poll(async () => (await drawnMonths(page))[0]?.slice(0, 4), { message: 'the second period is drawn again' }).toBe(landing.slice(0, 4))
  /* WAIT ON WHAT IT NEEDS, never a time: he reads the list, and the hidden grid — idle two seconds, then a month a beat —
     draws on toward the month he left, until the month the period lands on is no longer drawn. Only then does the
     return have a month to draw first, which is the road to the fault. */
  await expect.poll(async () => (await drawnMonths(page)).includes(landing), { message: `the hidden grid has drawn on, away from ${landing}`, timeout: 30000 }).toBe(false)
  await holdScrollEvents(page)
  /* his path went by OIL and its ✕: the tracker is drawn over the page that is up, and its close comes back to that page, the
     grid still away under it */
  await page.getByTestId('oil-tracker').click()
  await expect(page.getByTestId('oil-sheet')).toBeVisible()
  await page.getByTestId('oil-close').click()
  await expect(page.getByTestId('oil-sheet')).toHaveCount(0)
  await expect(page.getByTestId('approvals-page'), 'OIL’s close comes back to Approvals (D1506)').toBeVisible()
  expect((await drawnMonths(page)).includes(landing), `${landing} still not drawn when Grid is pressed`).toBe(false)
  await watch(page)
  await page.getByTestId('lw-tab-grid').click()
  /* until the drawing has caught up: the landing month in view, and the phone's three months ahead of it drawn */
  await expect.poll(async () => { const l = await lastLook(page); return !!l && l.shown && l.days > 0 && l.first.startsWith(landing) && l.months >= 4 }, { message: 'the landing month and its three months ahead drawn', timeout: 30000 }).toBe(true)
  const looks = await stopWatch(page)
  const seen = blanks(looks)
  expect(seen.showed, 'the days showed').toBe(true)
  expect(seen.blank, 'after its days showed, the grid stood with days missing from view').toEqual([])
  const took = await wholeAfter(page, looks, landing)
  expect(took, 'the grid stood whole on the month it lands on').not.toBeNull()
  expect(took!, 'ms from Grid pressed to its days drawn, with no touch').toBeLessThanOrEqual(4000)
})

/* The same cause by its shortest road: a month button, the month not drawn yet. */
test('on a phone a month pressed that is not drawn yet never loses its days once they show (every frame watched)', async ({ page }) => {
  test.skip(!isPhone(), 'a phone draws a rolling window of months')
  await lwRole(page, 'admin')
  await page.setViewportSize({ width: 402, height: 874 })
  await expect.poll(() => firstInView(page)).not.toBe('')
  const year = (await firstInView(page)).slice(0, 4)
  /* FROM MAY, NOT FROM JANUARY: the demo roster has a man whose row leaves after April, and a jump that changes the rows
     redraws them, which happens to read the view again and hides the fault. May and October hold the same rows. */
  await page.getByTestId('month-MAY').click()
  await expect.poll(async () => (await firstInView(page)).startsWith(`${year}-05`) && (await drawnMonths(page)).length >= 5, { message: 'May in view and its runway drawn', timeout: 15000 }).toBe(true)
  const far = 'OCT', want = `${year}-10`
  expect(await drawnMonths(page), `${far} is not drawn yet`).not.toContain(want)
  await holdScrollEvents(page)
  await watch(page)
  await page.getByTestId('month-' + far).click()
  await expect.poll(async () => { const l = await lastLook(page); return !!l && l.days > 0 && l.first.startsWith(want) && l.months >= 4 }, { message: `${far} in view and its runway drawn`, timeout: 30000 }).toBe(true)
  const looks = await stopWatch(page)
  /* from the first look that shows the pressed month */
  const at = looks.findIndex(l => l.first.startsWith(want))
  const gone = looks.slice(at).filter(l => !l.first.startsWith(want) || !l.firstCell.startsWith(want) || amiss(l))
    .map(l => `${l.t - looks[at]!.t} ms after ${far} showed: ${l.drawn} drawn, first day in view ${l.first || 'none'}, in the roster ${l.firstCell || 'none'}${l.stripes ? `, ${amiss(l)}` : ''}`)
  expect(gone, `after ${far} showed, it went`).toEqual([])
})

/* THE SECOND ROAD, nothing held back: Approvals pressed while a jump's scroll event is still on its way. The event was read
   once the grid was hidden, where its place reads as the year's start; the hidden grid drew on toward January, and he came
   back to a blank month until the wake drew it again. */
test('on a phone Approvals pressed in the moment a month lands: back on the grid that month stands drawn from the first frame', async ({ page }) => {
  test.skip(!isPhone(), 'a phone draws a rolling window of months')
  await lwRole(page, 'admin')
  await page.setViewportSize({ width: 402, height: 874 })
  await expect.poll(() => firstInView(page)).not.toBe('')
  const nov = (await firstInView(page)).slice(0, 4) + '-11'
  expect(await drawnMonths(page), 'November is not drawn yet').not.toContain(nov)
  /* the month pressed, and Approvals in the same breath as its redraw: the scroll's event comes with the next frame */
  const landed = await page.evaluate(async nov => {
    const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!, from = wrap.scrollLeft
    document.querySelector<HTMLElement>('[data-testid="month-NOV"]')!.click()
    for (let i = 0; i < 50 && wrap.scrollLeft === from; i++) await Promise.resolve()
    const there = wrap.scrollLeft !== from && !!wrap.querySelector(`.mxhead [data-testid^="head-${nov}"]`)
    document.querySelector<HTMLElement>('[data-testid="lw-tab-approvals"]')!.click()
    return there
  }, nov)
  expect(landed, 'the jump had landed when Approvals was pressed').toBe(true)
  await expect(page.getByTestId('approvals-page')).toBeVisible()
  /* he reads the list: a hidden grid draws only once the app has been idle for two seconds. With nothing to draw there is
     nothing to wait on, so this one is a time; too short, the test only holds less, it never fails by it */
  await page.waitForTimeout(4500)
  await watch(page)
  await page.getByTestId('lw-tab-grid').click()
  await expect.poll(async () => { const l = await lastLook(page); return !!l && l.shown && l.days > 0 && l.first.startsWith(nov) }, { message: 'November in view, drawn', timeout: 30000 }).toBe(true)
  const looks = await stopWatch(page)
  expect(looks.filter(l => l.shown && amiss(l)).map(l => `${l.drawn} drawn, ${amiss(l)}`), 'shown with days missing from view').toEqual([])
})

/* THE WAKE ON BEING SHOWN AGAIN, two tests of its own (Matrix.tsx, "SHOWN AGAIN": `kickFillRef.current()`).
   A PHONE'S. A landing on a month not drawn draws it, and that draw wakes the drawing by itself (the return above). Where the month is drawn
   already the landing only scrolls, and nothing but the wake draws on from there. So: a period that opens for bidding on 25 June,
   left on February. The hidden grid comes to rest with June its last month; shown again it lands on 25 June, the first days of July
   in view beside it, striped. That is his picture of 28 Oct 26: without the wake they stay striped until a finger scrolls. */
test('on a phone the grid shown again at the last month it holds draws the next ones by itself, with no touch (the wake)', async ({ page }) => {
  test.skip(!isPhone(), 'a phone draws a rolling window of months')
  await lwRole(page, 'admin')
  await page.setViewportSize({ width: 402, height: 874 })
  await page.evaluate(() => {
    const year = (y: number, from: string, to: string) => {
      const days = []
      for (let t = Date.UTC(y, 0, 1); t <= Date.UTC(y, 11, 31); t += 86_400_000) days.push({ date: new Date(t).toISOString().slice(0, 10), events: ['', ''], blocked: false, blockedReason: '', ph: false })
      return { period: { id: `y${y}`, name: `JAN - DEC ${y - 2000}`, start: `${y}-01-01`, end: `${y}-12-31`, open: [{ from, to }], lastClosed: null, days }, recs: {} }
    }
    ;(window as any).lwLoadWars([year(2026, '2026-06-25', '2026-06-30'), year(2027, '2027-01-01', '2027-03-31')], 'y2026')
  })
  /* there and back once on the grid itself, so the period stands where it lands */
  await page.selectOption('[data-testid="war-picker"]', 'y2027')
  await expect.poll(() => firstInView(page), { message: 'the other period landed' }).toMatch(/^2027-01/)
  await page.selectOption('[data-testid="war-picker"]', 'y2026')
  await expect.poll(() => firstInView(page), { message: 'a pick lands on its first open day' }).toBe('2026-06-25')
  await page.getByTestId('month-FEB').click()
  await expect.poll(async () => (await firstInView(page)).startsWith('2026-02') && (await drawnMonths(page)).length >= 4, { message: 'February in view and its runway drawn', timeout: 15000 }).toBe(true)
  await page.getByTestId('lw-tab-approvals').click()
  await expect(page.getByTestId('approvals-page')).toBeVisible()
  await page.selectOption('[data-testid="war-picker"]', 'y2027')
  await expect.poll(async () => (await drawnMonths(page))[0]?.slice(0, 4), { message: 'the other period is the one drawn' }).toBe('2027')
  await page.selectOption('[data-testid="war-picker"]', 'y2026')
  await expect.poll(() => drawnMonths(page), { message: 'the hidden grid has drawn on toward February and let July go', timeout: 30000 })
    .toEqual(['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'])
  /* …and rests: its last look finds nothing more to draw. A time, as above: too short, the test only holds less */
  await page.waitForTimeout(1500)
  await holdScrollEvents(page)
  await watch(page)
  await page.getByTestId('lw-tab-grid').click()
  await expect.poll(async () => { const l = await lastLook(page); return l && `${l.first}, ${amiss(l) || 'whole'}, ${l.drawn.slice(-7)}` }, { message: 'the days in view drawn, and the three months ahead of July, the last in view', timeout: 15000 })
    .toBe('2026-06-25, whole, 2026-10')
  const looks = await stopWatch(page)
  /* (July's stripes stand in view here until it is drawn, by design; the roster's own days never go) */
  expect(looks.filter(l => l.shown && (l.days === 0 || l.cells === 0)).map(l => `${l.drawn} drawn, ${amiss(l)}`), 'shown with no drawn day in view').toEqual([])
  const took = await wholeAfter(page, looks, '2026-06')
  expect(took, 'the grid stood whole on 25 June').not.toBeNull()
  expect(took!, 'ms from Grid pressed to its days drawn, with no touch').toBeLessThanOrEqual(4000)
})

/* A DESKTOP'S. On a desktop the grid
   left is cut to three months and its drawing comes to rest there; shown again no scroll event comes, so only the wake has it
   draw the rest of the year. */
test('on a desktop the grid shown again draws its whole year by itself, with no touch (the wake)', async ({ page }) => {
  test.skip(isPhone(), 'a desktop draws the whole year; a phone a rolling window')
  await lwRole(page, 'admin')
  await expect.poll(async () => (await drawnMonths(page)).length, { message: 'the whole year drawn', timeout: 30000 }).toBe(12)
  await page.getByTestId('lw-tab-approvals').click()
  await expect(page.getByTestId('approvals-page')).toBeVisible()
  await expect.poll(async () => (await drawnMonths(page)).length, { message: 'the hidden grid is cut to three months' }).toBe(3)
  /* the hidden drawing looks again until the app has been idle for two seconds, and only then rests: rested, it needs the
     wake. A time, as above: too short, the test only holds less */
  await page.waitForTimeout(3500)
  await holdScrollEvents(page)
  await page.getByTestId('lw-tab-grid').click()
  await expect.poll(async () => (await drawnMonths(page)).length, { message: 'shown again, the year is drawn with no touch', timeout: 15000 }).toBe(12)
})
