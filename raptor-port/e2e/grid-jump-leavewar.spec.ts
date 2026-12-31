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
import { existsSync } from 'node:fs'
import { chromium, expect, test, type Page } from '@playwright/test'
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
const watch = (page: Page, pressed = '[data-testid="lw-tab-grid"]') => page.evaluate(pressed => {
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
  /* when `pressed` (the Grid tab, unless a test names another) is pressed, by the page's own clock */
  w.__pressedAt = null
  document.querySelector(pressed)!.addEventListener('click', () => { w.__pressedAt = performance.now() }, { capture: true, once: true })
  w.__watching = true
  const frame = () => { if (!w.__watching) return; seen.push(look()); requestAnimationFrame(frame) }
  requestAnimationFrame(frame)
  const mo = new MutationObserver(() => { if (w.__watching) seen.push(look()); else mo.disconnect() })
  mo.observe(wrap, { childList: true, subtree: true })
}, pressed)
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
  /* He reads the list, and the hidden grid — idle two seconds, then a month a beat — draws on ROUND THE DAY HE WILL COME BACK
     TO (chat 648, 29 Dec 26). Until then it drew on toward the month he had left, and this test waited for the landing month to
     be gone. A time, since there is nothing to wait on: too short, the test only holds less. */
  await page.waitForTimeout(6000)
  expect(await drawnMonths(page), 'the month he comes back to stays drawn').toContain(landing)
  await holdScrollEvents(page)
  /* his path went by OIL and its ✕: the tracker is drawn over the page that is up, and its close comes back to that page, the
     grid still away under it */
  await page.getByTestId('oil-tracker').click()
  await expect(page.getByTestId('oil-sheet')).toBeVisible()
  await page.getByTestId('oil-close').click()
  await expect(page.getByTestId('oil-sheet')).toHaveCount(0)
  await expect(page.getByTestId('approvals-page'), 'OIL’s close comes back to Approvals (D1506)').toBeVisible()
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

/* A RETURN ONTO A MONTH NOT DRAWN YET. A period picked behind Approvals no longer makes one (above: the hidden grid draws round the
   day he comes back to), but a request's dates do: he presses them, and the grid comes up on a month it has not drawn. */
test('on a phone a request’s dates pressed for a month not drawn yet: the grid comes up on that day and never loses its days (every frame watched)', async ({ page }) => {
  test.skip(!isPhone(), 'a phone draws a rolling window of months')
  await lwRole(page, 'admin')
  await page.setViewportSize({ width: 402, height: 874 })
  await expect.poll(() => firstInView(page)).not.toBe('')
  const year = (await firstInView(page)).slice(0, 4)
  await page.getByTestId('month-OCT').click()
  await expect.poll(async () => (await firstInView(page)).startsWith(`${year}-10`) && (await drawnMonths(page)).length >= 4, { message: 'October in view and its runway drawn', timeout: 15000 }).toBe(true)
  await page.getByTestId('lw-tab-approvals').click()
  await expect(page.getByTestId('approvals-page')).toBeVisible()
  await page.waitForTimeout(700)   /* (Approvals just opened: its lines decide once they have stood their split second, D4796, D4036; leavewar/ui/apprmotion.ts) */
  const there = await drawnMonths(page)
  /* the first request whose first day is in a month the hidden grid has not drawn; it is marked, so the press is timed */
  const day = await page.evaluate(({ year, there }) => {
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    for (const el of document.querySelectorAll<HTMLElement>('[data-testid="appr-dates"]')) {
      const d = /\d+/.exec(el.innerText)?.[0], m = names.findIndex(n => el.innerText.includes(n)) + 1
      const iso = `${year}-${String(m).padStart(2, '0')}-${(d ?? '').padStart(2, '0')}`
      if (d && m && !there.includes(iso.slice(0, 7))) { el.dataset.pressme = '1'; return iso }
    }
    return ''
  }, { year, there })
  expect(day, 'a request in a month not drawn').not.toBe('')
  await holdScrollEvents(page)
  await watch(page, '[data-pressme]')
  await page.locator('[data-pressme]').click()
  await expect.poll(async () => { const l = await lastLook(page); return !!l && l.shown && l.first === day && l.months >= 4 }, { message: `${day} at the names and its runway drawn`, timeout: 30000 }).toBe(true)
  const looks = await stopWatch(page)
  const seen = blanks(looks)
  expect(seen.showed, 'the days showed').toBe(true)
  expect(seen.blank, 'after its days showed, the grid stood with days missing from view').toEqual([])
  /* and on that day from the first look that shows any: never the month he had left */
  expect([...new Set(looks.filter(l => l.shown && l.days > 0).map(l => l.first))], 'the first day in view, every look').toEqual([day])
  const took = await wholeAfter(page, looks, day.slice(0, 7))
  expect(took, 'the grid stood whole on it').not.toBeNull()
  expect(took!, 'ms from his press to its days drawn, with no touch').toBeLessThanOrEqual(4000)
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

/* THE BROWSER'S OWN CLAMP IS NOT HIS SCROLL (chat 648, 29 Dec 26). JAN then DEC: December cannot reach the names on a wide
   screen, so it stands at the year's end. At rest the row of a man gone since January leaves, the days narrow, the year is
   shorter, and the browser moves the grid in to its new end. That was read as a scroll of his, and the grid slid back a week. */
test('on a desktop JAN then DEC: December stays at the right, its button lit', async ({ page }) => {
  test.skip(isPhone(), 'on a phone a month reaches the names')
  await lwRole(page, 'admin')
  await expect.poll(async () => (await drawnMonths(page)).length, { message: 'the whole year drawn', timeout: 30000 }).toBe(12)
  const stands = () => page.evaluate(() => {
    const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!, r = wrap.getBoundingClientRect()
    const heads = [...wrap.querySelectorAll<HTMLElement>('.mxhead th[data-testid^="head-"]')].filter(e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.left < r.right - 1 })
    const lit = document.querySelector<HTMLElement>('[data-testid^="month-"][aria-current="true"]')
    return `${heads[heads.length - 1]?.dataset.testid!.slice(10)} ${lit?.dataset.testid ?? 'none lit'}`
  })
  await page.getByTestId('month-JAN').click()
  await page.waitForTimeout(1500)
  await page.getByTestId('month-DEC').click()
  await expect.poll(stands).toBe('12-31 month-DEC')
  /* its rows are read at the scroll's rest (120 ms), and the redraw follows: a time, since nothing marks its end */
  await page.waitForTimeout(2500)
  expect(await stands(), 'and it stays there').toBe('12-31 month-DEC')
})

/* THE GRID STANDS STILL FROM ITS FIRST SIGHT (chat 648, 29 Dec 26). The war opened by its tab went on sliding while its year was drawn, so a
   drag made at once over two days picked four to seven. At the year's end, where the landing cannot reach the names. */
test('on a desktop the war opened by its tab, and at once a drag over two days: the window names those two', async ({ page }) => {
  test.skip(isPhone(), 'a mouse’s drag')
  /* signed in afresh, the war's today set before (app.ts login holds it at 2000), so the grid made ahead of its first visit reads it too */
  await page.goto('/')
  await page.waitForSelector('#luser')
  await page.evaluate(() => (window as any).lwSetMemberToday('2026-12-29'))
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.locator('#topnav [data-page="leavewar"]').click()
  /* the first frame in which both days are in view and his to press: no wait of its own, that is time for the grid to come to rest */
  const days = await page.waitForFunction(() => {
    const [a, b] = ['14', '15'].map(d => document.querySelector(`#page-leavewar [data-testid="cell-slipway-2026-12-${d}"]`))
    if (!a || !b || !a.getBoundingClientRect().width) return null
    const low = a.getBoundingClientRect().bottom - innerHeight + 150
    if (low > 0) scrollBy(0, low)
    const mid = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }
    const p = mid(a), q = mid(b), on = (e: Element, m: { x: number; y: number }) => e.contains(document.elementFromPoint(m.x, m.y))
    return on(a, p) && on(b, q) ? { p, q } : null
  })
  const { p, q } = (await days.jsonValue())!
  await page.mouse.move(p.x, p.y); await page.mouse.down()
  await page.mouse.move((p.x + q.x) / 2, p.y, { steps: 4 }); await page.mouse.move(q.x, q.y, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByTestId('select-sheet')).toBeVisible()
  await expect(page.getByTestId('sel-span')).toHaveText('14–15 Dec · 2 days')
})

/* A LANDING THAT STANDS IS MADE AGAIN AFTER EVERY REDRAW THAT MOVES THE DAYS (the fresh Fable's read, chat 648, 29 Dec 26). The
   first design made it again only after a change of rows or months: a group folded and opened again left the grid 19 px short
   of the year's end, the last day cut; the window made narrower left it 455 px short, December's last three weeks out of view. */
test('on a desktop DEC stays at the year\'s end through a fold, an unfold and a window made narrower and wider', async ({ page }) => {
  test.skip(isPhone(), 'on a phone a month reaches the names')
  await lwRole(page, 'admin')
  await expect.poll(async () => (await drawnMonths(page)).length, { message: 'the whole year drawn', timeout: 30000 }).toBe(12)
  /* how far short of its end the grid stands (px), the last day at least half in view, and the lit month */
  const stands = () => page.evaluate(() => {
    const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!, r = wrap.getBoundingClientRect()
    const heads = [...wrap.querySelectorAll<HTMLElement>('.mxhead th[data-testid^="head-"]')].filter(e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.left + q.width / 2 < r.right })
    const lit = document.querySelector<HTMLElement>('[data-testid^="month-"][aria-current="true"]')
    return `${Math.round(wrap.scrollWidth - wrap.clientWidth - wrap.scrollLeft)} px short, ${heads[heads.length - 1]?.dataset.testid!.slice(10)} ${lit?.dataset.testid ?? 'none lit'}`
  })
  const END = '0 px short, 12-31 month-DEC'
  await page.getByTestId('month-DEC').click()
  await expect.poll(stands).toBe(END)
  await page.waitForTimeout(1500)
  expect(await stands(), 'at rest').toBe(END)
  const fold = () => page.evaluate(() => document.querySelector<HTMLElement>('#page-leavewar .mx-wrap td.grphd')!.click())
  const rows = () => page.evaluate(() => document.querySelectorAll('#page-leavewar .mx-wrap [data-testid^="row-"]').length)
  const all = await rows()
  await fold()
  await expect.poll(rows, { message: 'the first group folded' }).toBeLessThan(all)
  await expect.poll(stands, { message: 'folded' }).toBe(END)
  await fold()
  await expect.poll(rows, { message: 'and opened again' }).toBe(all)
  await expect.poll(stands, { message: 'opened again: the year is longer by what its rows widen the days' }).toBe(END)
  const size = page.viewportSize()!
  /* (still wider than December, whose days are wider with GitHub's letters: 816 px there, 763 on his PC) */
  await page.setViewportSize({ width: size.width - 250, height: size.height })
  await expect.poll(stands, { message: 'the window 250 px narrower' }).toBe(END)
  /* …and narrower than December, the 1st stands at the names, as any month's does: the year's end is further on */
  await page.setViewportSize({ width: size.width - 620, height: size.height })
  await expect.poll(() => page.evaluate(() => {
    const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!, wide = (q: string) => wrap.querySelector(q)?.getBoundingClientRect().width ?? 0
    const one = [...wrap.querySelectorAll<HTMLElement>('.mxhead th[data-testid^="head-"]')].find(e => e.dataset.testid!.endsWith('-12-01'))!
    const clear = one.getBoundingClientRect().left - wrap.getBoundingClientRect().left - wide('.who') - wide('.bal')
    return `${clear > -0.05 && clear < 1.05 ? '1 Dec at the names' : `1 Dec ${clear.toFixed(1)} px from the names`} ${document.querySelector<HTMLElement>('[data-testid^="month-"][aria-current="true"]')?.dataset.testid ?? 'none lit'}`
  }), { message: 'the window narrower than December' }).toBe('1 Dec at the names month-DEC')
  await page.setViewportSize(size)
  await expect.poll(stands, { message: 'and as wide as it was' }).toBe(END)
  /* the page's own scroll bar comes with the page's height and takes its width from the grid, with no word from the window (this
     browser hides its scroll bars: the room it takes is made by hand) */
  const bar = (px: number) => page.evaluate(px => { document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!.parentElement!.style.marginRight = px ? px + 'px' : '' }, px)
  await bar(15)
  await expect.poll(stands, { message: 'the page’s scroll bar come up' }).toBe(END)
  await bar(0)
  await expect.poll(stands, { message: 'and gone' }).toBe(END)
  /* …and never once the grid is his: scrolled back by hand, a fold and a narrower window leave his first day where it is */
  await page.evaluate(() => { const w = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!; w.scrollLeft -= 900 })
  const first = () => page.evaluate(() => {
    const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!
    const edge = wrap.getBoundingClientRect().left + (wrap.querySelector('.who')?.getBoundingClientRect().width ?? 0) + (wrap.querySelector('.bal')?.getBoundingClientRect().width ?? 0)
    return [...wrap.querySelectorAll<HTMLElement>('.mxhead th[data-testid^="head-"]')].find(e => e.getBoundingClientRect().right > edge + 2)?.dataset.testid!.slice(5) ?? ''
  })
  await page.waitForTimeout(600)
  const his = await first()
  await fold(); await expect.poll(rows).toBeLessThan(all)
  await fold(); await expect.poll(rows).toBe(all)
  await page.setViewportSize({ width: size.width - 400, height: size.height })
  await page.waitForTimeout(600)
  expect(await first(), 'his first day, after a fold, an unfold and a narrower window').toBe(his)
})

/* THE TAP THAT STOPS THE COAST: after a flick, even one long at rest, Chromium's made-up touches take the first tap for the one that stops it and make no click of it
   (30 Dec 26: the first group after his flick was never folded, and the tests below passed on it). It is spent on the grid's pinned corner, which holds no control */
async function stopTheCoast(page: Page, touch: (type: 'touchStart' | 'touchEnd', x?: number, y?: number) => Promise<unknown>) {
  /* (the corner in its row, or in the row's pinned copy: whichever of the two is on screen) */
  const at = await page.evaluate(() => {
    for (const th of document.querySelectorAll('#page-leavewar th.who')) {
      const r = th.getBoundingClientRect(), x = Math.max(r.left, 0) + 20, y = r.top + r.height / 2
      if (th.contains(document.elementFromPoint(x, y))) return { x, y }
    }
    return null
  })
  expect(at, 'the pinned corner is on screen').not.toBeNull()
  await touch('touchStart', at!.x, at!.y); await touch('touchEnd')
  await page.waitForTimeout(400)
}

/* A TAP IS NOT A MOVE (chat 648, 29 Dec 26). Any touch of the screen ended a landing, so on a phone a group folded after a month
   was pressed moved the days that a desktop kept. Real taps, one group after another, then a real flick: the grid is his then. */
test('on a phone a month pressed stays at the names through groups folded by a tap, and after a flick the grid is left where the finger put it', async ({ page }) => {
  test.skip(!isPhone(), 'a finger is a phone’s')
  await lwRole(page, 'admin')
  await page.setViewportSize({ width: 402, height: 874 })
  await expect.poll(() => firstInView(page)).not.toBe('')
  const mar = `${(await firstInView(page)).slice(0, 4)}-03-01`
  await page.getByTestId('month-MAR').click()
  await expect.poll(async () => (await firstInView(page)) === mar && (await drawnMonths(page)).length >= 5, { message: 'March in view and its runway drawn', timeout: 15000 }).toBe(true)
  await page.waitForTimeout(600)
  /* px from the names to 1 March, and how wide the days are together */
  const off = () => page.evaluate(day => {
    const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!
    const edge = wrap.getBoundingClientRect().left + (wrap.querySelector('.who')?.getBoundingClientRect().width ?? 0) + (wrap.querySelector('.bal')?.getBoundingClientRect().width ?? 0)
    return Math.round((wrap.querySelector(`.mxhead [data-testid="head-${day}"]`)!.getBoundingClientRect().left - edge) * 10) / 10
  }, mar)
  const wide = () => page.evaluate(() => document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!.scrollWidth)
  const c = await page.context().newCDPSession(page)
  const touch = (type: string, x?: number, y?: number) => c.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: x === undefined ? [] : [{ x, y: y! }] })
  const heads = page.locator('#page-leavewar .mxband td.grphd, #page-leavewar .mxband .grphd')
  const target = (await heads.count()) ? heads : page.locator('#page-leavewar .mx-wrap td.grphd')
  const was = await wide(), widths = new Set([was]), offs: number[] = []
  const n = await target.count()
  /* (each of these taps folds its group: one that did nothing would move nothing, and pass) */
  const folded = () => page.evaluate(() => document.querySelectorAll('#page-leavewar .mx-wrap tr.grp.folded').length)
  for (let i = 0; i < n; i++) {
    const h = target.nth(i)
    await h.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' }))
    await page.waitForTimeout(150)
    const b = (await h.boundingBox())!
    await touch('touchStart', b.x + 30, b.y + b.height / 2); await touch('touchEnd')
    await page.waitForTimeout(250)
    await expect.poll(folded, { message: `tap ${i + 1} folded its group` }).toBe(i + 1)
    widths.add(await wide()); offs.push(await off())
  }
  expect(widths.size, 'the folds changed the width of the days').toBeGreaterThan(1)
  /* (an emulated phone keeps its scroll in whole pixels, so the day comes to rest within half a one; the folds moved it by 5 to 11) */
  expect(offs.filter(o => Math.abs(o) > 1.1), `px between the names and 1 March after each fold: ${offs.join(', ')}`).toEqual([])
  /* his flick, then another fold: his first day, not March.
     TURNED ROUND (D4503; his D4792, 30 Dec 26): it asked that the scroll figure is the very one his flick left, nothing written. A fold now writes, to keep
     the day exactly where he put it: the figure may differ, the day and its place may not */
  const box = (await page.locator('#page-leavewar .mx-wrap').boundingBox())!, y = Math.max(box.y, 200) + 40
  await touch('touchStart', 330, y)
  for (let x = 300; x >= 180; x -= 30) await touch('touchMove', x, y)
  await touch('touchEnd')
  await page.waitForTimeout(900)
  await stopTheCoast(page, touch)
  const at = await hisPlace(page)
  expect(Math.abs(await off()), 'the flick moved the grid').toBeGreaterThan(20)
  await target.first().evaluate(e => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.top + r.height / 2 - innerHeight / 2) })
  await page.waitForTimeout(150)
  const b = (await target.first().boundingBox())!
  await touch('touchStart', b.x + 30, b.y + b.height / 2); await touch('touchEnd')
  await expect.poll(folded, { message: 'the first group is open again' }).toBe(n - 1)
  await page.waitForTimeout(700)
  expect(Math.abs(await offOf(page, at.day) - at.off), `px ${at.day} has moved from where his flick put it`).toBeLessThanOrEqual(1.1)
  expect(Math.abs(await off()), 'and March is not brought back').toBeGreaterThan(20)
})

/* HIS OWN PLACE THROUGH EVERY FOLD (his D4792, 29 Dec 26: "after his own sideways scroll, folding or unfolding a group leaves the days exactly where he put
   them, however many groups he folds"; a phone and the Manning rows the same). His real scroll, then three groups folded and opened over and over and the
   Manning rows put away and brought back; after EVERY press the same day at the same distance from the names,
   within one dot of the screen (an emulated phone keeps its scroll in whole pixels: within 1.1 px). The day columns' widths come from what the drawn rows
   hold, so only a browser can say how far a fold moves them. */
const hisPlace = (page: Page) => page.evaluate(() => {
  const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!, box = wrap.getBoundingClientRect()
  const edge = box.left + wrap.querySelector('.who')!.getBoundingClientRect().width + (wrap.querySelector('.bal')?.getBoundingClientRect().width ?? 0)
  const el = [...wrap.querySelectorAll<HTMLElement>('.mxhead th[data-testid^="head-"]')].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= edge - 1 && r.right <= box.right + 1 })!
  return { day: el.dataset.testid!.slice(5), off: el.getBoundingClientRect().left - edge, wide: wrap.scrollWidth }
})
const offOf = (page: Page, day: string) => page.evaluate(day => {
  const wrap = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!
  const edge = wrap.getBoundingClientRect().left + wrap.querySelector('.who')!.getBoundingClientRect().width + (wrap.querySelector('.bal')?.getBoundingClientRect().width ?? 0)
  return wrap.querySelector<HTMLElement>(`.mxhead [data-testid="head-${day}"]`)!.getBoundingClientRect().left - edge
}, day)
/* WHAT A PRESS DID, not only that no day moved (a reader's find, 30 Dec 26: a press that did nothing moves nothing, and the round passed on it): is the
   group folded, how many people's rows are drawn, are the Manning rows there */
const drawnAs = (page: Page, sel: string) => page.evaluate(sel => {
  const grid = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!
  return { folded: !!document.querySelector(sel)!.closest('tr.grp')?.classList.contains('folded'), people: grid.querySelectorAll('tr[data-testid^="row-"]').length, manning: grid.querySelectorAll('tbody.counts tr').length }
}, sel)
async function pressed(page: Page, sel: string, press: (sel: string) => Promise<void>) {
  const was = await drawnAs(page, sel), group = !sel.includes('counts-toggle')
  await press(sel)
  const what = (d: typeof was) => group ? `${d.folded ? 'folded' : 'open'}, ${d.manning ? 'Manning there' : 'no Manning'}` : `Manning ${d.manning ? 'there' : 'gone'}`
  const want = what(group ? { ...was, folded: !was.folded } : { ...was, manning: was.manning ? 0 : 1 })
  await expect.poll(async () => what(await drawnAs(page, sel)), { message: `${sel}: the press did what it says` }).toBe(want)
  const now = await drawnAs(page, sel)
  if (group) expect(now.folded ? now.people < was.people : now.people > was.people, `${sel}: its people's rows ${now.folded ? 'gone' : 'back'} (${was.people}, then ${now.people})`).toBe(true)
  else expect(now.people, 'Manning takes nobody\'s row').toBe(was.people)
}
/* every press of the round, each said by name: what moved, and by how much */
async function foldRound(page: Page, press: (sel: string) => Promise<void>, say: string) {
  const heads = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-leavewar .mx-wrap td.grphd')].map(e => e.dataset.testid!))
  expect(heads.length, 'three groups at least').toBeGreaterThan(2)
  const at = await hisPlace(page), widths = new Set([at.wide]), moved: string[] = []
  const g = heads.slice(0, 3).map(t => `#page-leavewar .mx-wrap [data-testid="${t}"]`), manning = '[data-testid="counts-toggle"]'
  for (const sel of [g[0], g[1], g[2], g[1], g[0], g[2], manning, manning, g[2], g[0], manning, g[0], manning, g[2]]) {
    await pressed(page, sel!, press)
    await page.waitForTimeout(150)
    const d = await offOf(page, at.day) - at.off
    widths.add((await hisPlace(page)).wide)
    moved.push(`${sel!.match(/data-testid="([^"]+)"/)![1]} ${d.toFixed(2)}`)
  }
  expect(widths.size, `${say}: the presses changed the width of the days`).toBeGreaterThan(1)
  return moved
}
/* the group that stands nth on the page, its heading clicked, and really folded or open after it */
async function foldNth(page: Page, n: number) {
  const id = await page.evaluate(n => document.querySelectorAll<HTMLElement>('#page-leavewar .mx-wrap td.grphd')[n]!.dataset.testid!, n)
  await pressed(page, `#page-leavewar .mx-wrap [data-testid="${id}"]`, sel => page.evaluate(sel => { document.querySelector<HTMLElement>(sel)!.click() }, sel))
}
const beyond = (moved: string[], px: number) => moved.filter(m => Math.abs(Number(m.split(' ').at(-1))) > px)
/* a mouse's own: the wheel turned sideways over the days, and the headings clicked */
async function mouseRound(page: Page, dot: number) {
  await expect.poll(async () => (await drawnMonths(page)).length, { message: 'the whole year drawn', timeout: 30000 }).toBe(12)
  await page.getByTestId('month-MAY').click()
  await page.waitForTimeout(700)
  const box = (await page.locator('#page-leavewar .mx-wrap').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, Math.max(box.y, 0) + 200)
  await page.mouse.wheel(333, 0)
  await page.waitForTimeout(700)
  const click = (sel: string) => page.evaluate(sel => { document.querySelector<HTMLElement>(sel)!.click() }, sel)
  expect((await hisPlace(page)).day, 'his wheel moved the grid off the month').not.toMatch(/-05-01$/)
  const all: string[] = []
  for (const round of [1, 2, 3]) all.push(...await foldRound(page, click, `round ${round}`))
  expect(beyond(all, dot + 0.05), `px his day moved at each press: ${all.join(', ')}`).toEqual([])
}
test('on a desktop his own scroll, then groups folded and Manning put away over and over: the same day at the same place after every press (D4792)', async ({ page }) => {
  test.skip(isPhone(), 'a mouse’s wheel')
  await lwRole(page, 'admin')
  await mouseRound(page, 1)
})
test('…and on a screen scaled to 125%, as his PC is (D4792)', async ({ baseURL }) => {
  test.skip(isPhone(), 'a desktop screen’s scaling')
  /* a REAL scaling, what Windows hands the browser: its own browser, started so (as leavewar.spec.ts does) */
  const exe = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
  const browser = await chromium.launch({ headless: true, ...(existsSync(exe) ? { executablePath: exe } : {}), args: ['--force-device-scale-factor=1.25', '--window-size=1536,864'] })
  try {
    const page = await (await browser.newContext({ viewport: null, deviceScaleFactor: undefined, baseURL })).newPage()
    await openLeaveWar(page)
    expect(await page.evaluate(() => devicePixelRatio)).toBe(1.25)
    await lwRole(page, 'admin')
    await mouseRound(page, 0.8)
  } finally { await browser.close() }
})
test('on a phone his own flick, then groups folded and Manning put away by a tap, over and over: the same day at the same place after every press (D4792)', async ({ page }) => {
  test.skip(!isPhone(), 'a finger is a phone’s')
  test.setTimeout(120000)   // (some thirty taps, each let come to rest)
  await lwRole(page, 'admin')
  await page.setViewportSize({ width: 402, height: 874 })
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  await page.getByTestId('month-MAR').click()
  await page.waitForTimeout(1200)
  const box = (await page.locator('#page-leavewar .mx-wrap').boundingBox())!, y = Math.max(box.y, 200) + 40
  await touch('touchStart', 330, y)
  for (let x = 300; x >= 180; x -= 30) await touch('touchMove', x, y)
  await touch('touchEnd')
  await page.waitForTimeout(1500)
  await stopTheCoast(page, touch)
  /* a real tap at the control's own place, the page moved up or down to it first: up and down alone, for the browser's own "into view" slides the grid
     sideways to a heading that is as wide as the year, and that is a scroll of his */
  const tap = async (sel: string) => {
    const at = page.locator(sel).first()
    await at.evaluate(e => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.top + r.height / 2 - innerHeight / 2) })
    await page.waitForTimeout(100)
    /* (a heading's cell begins at the year's start, off the left of the screen once he has scrolled: tapped there, no group was ever folded. What he taps is
       the part in view, the names' own copy over it) */
    const b = (await at.boundingBox())!
    await touch('touchStart', Math.max(b.x, 0) + Math.min(30, b.width / 2), b.y + b.height / 2); await touch('touchEnd')
    await page.waitForTimeout(650)   // (what the page coasts from is over: nothing is written under a coast)
  }
  const all: string[] = []
  for (const round of [1, 2]) all.push(...await foldRound(page, tap, `round ${round}`))
  expect(beyond(all, 1.1), `px his day moved at each press: ${all.join(', ')}`).toEqual([])
  /* …and a bid that turns a row red opens the Manning rows by itself (D1274): the same */
  const at = await hisPlace(page), day = at.day
  await expect(page.locator('#page-leavewar tbody.counts')).toHaveCount(0)
  await page.evaluate(day => {
    const w = window as any
    w.lwSaveManningRule({ id: 'test-red', label: 'Test crew', count: { kind: 'people', filter: {} }, threshold: { amber: 99, red: 99 } })
    const free = [...document.querySelectorAll<HTMLElement>(`#page-leavewar .mx-wrap [data-testid^="cell-"][data-testid$="-${day}"]`)].find(c => !c.textContent && !c.className.includes('gone'))!
    free.setAttribute('data-his', '1')
  }, day)
  await page.waitForTimeout(700)
  expect(Math.abs(await offOf(page, day) - at.off), 'the premise: his place, before the bid').toBeLessThanOrEqual(1.1)
  await tap('[data-his="1"]')
  await tap('[data-testid="bid-LL"]')
  await expect(page.locator('#page-leavewar tbody.counts')).not.toHaveCount(0)
  expect(Math.abs(await offOf(page, day) - at.off), `px ${day} has moved as the bid opened the Manning rows`).toBeLessThanOrEqual(1.1)
  /* …and "Show ›": the rows put away, a bid far down the page, where they are out of view (D1358). The bid opens them as its note comes, and Show takes him
     up to them */
  await pressed(page, '[data-testid="counts-toggle"]', tap)
  await page.evaluate(day => {
    /* (the lowest of the aircrew: ground crew stand under them, and count in no Manning row) */
    const ground = document.querySelector('#page-leavewar .mx-wrap [data-testid="group-PERS"]')!
    const free = [...document.querySelectorAll<HTMLElement>(`#page-leavewar .mx-wrap [data-testid^="cell-"][data-testid$="-${day}"]`)]
      .filter(c => !c.textContent && !c.className.includes('gone') && !!(c.compareDocumentPosition(ground) & Node.DOCUMENT_POSITION_FOLLOWING)).at(-1)!
    free.setAttribute('data-his', '2')
  }, day)
  await tap('[data-his="2"]')
  await tap('[data-testid="bid-LL"]')
  await expect(page.locator('[data-testid^="manning-bubble"]').first(), 'the bid took a Manning row lower').toBeVisible()
  const show = page.getByTestId('manning-bubble-show'), rows = page.locator('#page-leavewar tbody.counts tr')
  await expect(show, 'the Manning rows are out of view').toBeVisible()
  await expect(rows).not.toHaveCount(0)
  expect(Math.abs(await offOf(page, day) - at.off), `px ${day} has moved as the second bid opened them`).toBeLessThanOrEqual(1.1)
  const b = (await show.boundingBox())!
  await touch('touchStart', b.x + b.width / 2, b.y + b.height / 2); await touch('touchEnd')
  await expect(show).toHaveCount(0)
  await expect(page.getByTestId('counts-toggle'), 'he is taken up to them').toBeInViewport()
  await expect(rows).not.toHaveCount(0)
  await page.waitForTimeout(700)
  expect(Math.abs(await offOf(page, day) - at.off), `px ${day} has moved at Show ›`).toBeLessThanOrEqual(1.1)
})
test('on a desktop both ends of the year through a fold: nothing moves at the start; at the end the year comes in and his place comes back (D4792)', async ({ page }) => {
  test.skip(isPhone(), 'a phone’s year is drawn a few months at a time')
  await lwRole(page, 'admin')
  await expect.poll(async () => (await drawnMonths(page)).length, { message: 'the whole year drawn', timeout: 30000 }).toBe(12)
  const did = (n: number) => foldNth(page, n)
  const to = async (sl: number) => { await page.evaluate(sl => { const w = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!; w.scrollLeft = sl < 0 ? w.scrollWidth + sl - w.clientWidth : sl }, sl); await page.waitForTimeout(600) }
  const sl = () => page.evaluate(() => document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!.scrollLeft)
  await page.getByTestId('month-JUN').click(); await page.waitForTimeout(700)
  await to(0)
  for (const n of [0, 1, 1, 0]) { await did(n); await page.waitForTimeout(150); expect(await sl(), 'the year’s start').toBe(0) }
  await to(-3)
  const at = await hisPlace(page)
  for (const n of [0, 1, 1, 0]) { await did(n); await page.waitForTimeout(150) }
  expect(Math.abs(await offOf(page, at.day) - at.off), `px ${at.day} stands from where he left it, every group open again`).toBeLessThanOrEqual(1.05)
})
test('a period that fits whole: folding writes nothing and moves nothing (D4792)', async ({ page }) => {
  test.skip(isPhone(), 'no period fits whole on a phone')
  await lwRole(page, 'admin')
  await page.setViewportSize({ width: 2200, height: 900 })
  await page.evaluate(() => {
    const days = []
    for (let t = Date.UTC(2029, 0, 1); t <= Date.UTC(2029, 0, 31); t += 86_400_000) days.push({ date: new Date(t).toISOString().slice(0, 10), events: ['', ''], blocked: false, blockedReason: '', ph: false })
    ;(window as any).lwLoadWars([{ period: { id: 'one', name: 'JAN 29', start: '2029-01-01', end: '2029-01-31', open: [], lastClosed: null, days }, recs: {} }], 'one')
  })
  await expect.poll(async () => (await hisPlace(page)).day).toBe('2029-01-01')
  await page.waitForTimeout(500)
  const at = await hisPlace(page)
  for (const n of [0, 1, 0, 1]) {
    await foldNth(page, n)
    await page.waitForTimeout(120)
    expect(Math.abs(await offOf(page, at.day) - at.off)).toBeLessThanOrEqual(0.05)
  }
})

/* THE WAKE ON BEING SHOWN AGAIN, two tests of its own (Matrix.tsx, "SHOWN AGAIN": `kickFillRef.current()`).
   A PHONE'S. A landing on a month not drawn draws it, and that draw wakes the drawing by itself (the return above). Where the month is drawn
   already the landing only scrolls, and nothing but the wake draws on from there. So: a period that opens for bidding on 25 June,
   left on February. The hidden grid comes to rest round June, September its last month (chat 648, 29 Dec 26: it drew on toward February,
   and July stood striped beside June until the wake, his picture of 28 Oct 26). Shown again it lands on 25 June with July in view
   too, and only the wake draws October, the third month ahead of July. */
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
  await expect.poll(() => drawnMonths(page), { message: 'the hidden grid has drawn round June, the month he comes back to', timeout: 30000 })
    .toEqual(['2026-05', '2026-06', '2026-07', '2026-08', '2026-09'])
  /* …and rests: its last look finds nothing more to draw. A time, as above: too short, the test only holds less */
  await page.waitForTimeout(1500)
  await holdScrollEvents(page)
  await watch(page)
  await page.getByTestId('lw-tab-grid').click()
  await expect.poll(async () => { const l = await lastLook(page); return l && `${l.first}, ${amiss(l) || 'whole'}, ${l.drawn.slice(-7)}` }, { message: 'the days in view drawn, and the three months ahead of July, the last in view', timeout: 15000 })
    .toBe('2026-06-25, whole, 2026-10')
  const looks = await stopWatch(page)
  /* (the roster's own days never go) */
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
