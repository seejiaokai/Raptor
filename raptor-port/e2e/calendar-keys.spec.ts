/* THE CALENDAR'S KEYBOARD CURSOR IS ALWAYS IN SIGHT ([CALENDAR-KEYS-UNSEEN]; the plan
   docs/superpowers/plans/2026-12-30-calendar-keys-plan.md). On a computer, in a form with little room, the arrow keys used to
   go on to dates behind the form's buttons, under its stuck title or past its foot, and Enter took a date nobody could see.
   Only a real browser can say it: jsdom lays nothing out. What is measured is what a person sees: the thing the keys are on,
   met by a point 3px inside its top and another 3px inside its foot. Of a month or year list, taller than the room a low form
   has, it is the row chosen, in the band across the list's middle.
   Where not even a row fits (the Holidays form dragged to the very foot, his D4748) part of one is no fault: not tried here;
   src/ui/sight.test.ts holds where the date then stands. */
import { existsSync } from 'node:fs'
import { expect, test, webkit, type Locator, type Page } from '@playwright/test'
import { go, login, openLeaveWar, pickDate } from './app'

const WIDE = 1536
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`)
type Seen = { id: string; whole: boolean }
/** the thing the keys are on, and whether all of it is in sight, in the picture a person gets: asked once the next one is drawn */
const cursor = (page: Page): Promise<Seen> => page.evaluate(async () => {
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
  const e = document.activeElement as HTMLElement, own = e.getBoundingClientRect()
  const r = (e.classList.contains('dcal-col') ? e.closest('.dcal')!.querySelector('.dcal-band')! : e).getBoundingClientRect()
  return { id: e.dataset.testid || e.id || (e.textContent || '').trim(), whole: [r.top + 3, r.bottom - 3].every(y => e.contains(document.elementFromPoint(own.left + own.width / 2, y))) }
})
/** each key in turn; the ones after which the cursor was not whole in sight */
async function hidden(page: Page, keys: readonly string[]) {
  const out: string[] = []
  for (const k of keys) { await page.keyboard.press(k); const c = await cursor(page); if (!c.whole) out.push(`${k} to ${c.id}`) }
  return out
}
const times = (k: string, n: number) => Array.from({ length: n }, () => k)
/** the dates' one tab stop given the keys without a scroll, and what scrolls the calendar put, as his wheel would, at its top; or so far down
 *  that this date is the first in sight, just under whatever is stuck above it */
const onDates = (page: Page, cal: string, put: 'top' | 'under') => page.evaluate(([cal, put]) => {
  const grid = document.querySelector(`[data-testid="${cal}-grid"]`)!, date = grid.querySelector<HTMLElement>('button[tabindex="0"]')!
  let e = grid.parentElement
  while (e && e !== document.body && !(/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight)) e = e.parentElement
  const page = !e || e === document.body, sc = page ? document.scrollingElement! : e!
  const to = (top: number) => sc.scrollTo({ top, behavior: 'instant' as ScrollBehavior })
  date.focus({ preventScroll: true }); to(0)
  if (put === 'top') return
  const at = () => date.getBoundingClientRect(), first = () => date.contains(document.elementFromPoint(at().left + at().width / 2, at().top + 1))
  to(at().top - (page ? 0 : sc.getBoundingClientRect().top + sc.clientTop))
  for (let i = 0; i < 60 && !first(); i++) to(sc.scrollTop - 2)
}, [cal, put] as const)
/** down from the top of what scrolls it, then up from the first date in sight: where the keys went to a date nobody could see */
async function downAndUp(page: Page, cal: string, n = 6) {
  await onDates(page, cal, 'top'); const down = await hidden(page, times('ArrowDown', n))
  await onDates(page, cal, 'under'); const up = await hidden(page, times('ArrowUp', n))
  return { down, up }
}
const NONE = { down: [], up: [] }
const scrolled = (l: Locator) => l.evaluate(e => Math.round(e.scrollTop))

/** the Holidays form, 4 Jan 2028 on the calendar, its window's top dragged to `top`; `waiting`: that holiday pressed and kept
 *  waiting (no leave period covers 2028, and its day is published, so all three messages stand over the buttons) */
async function holidays(page: Page, top: number, waiting: boolean) {
  await page.setViewportSize({ width: WIDE, height: 700 })
  await login(page); await go(page, 'inputs')
  await page.evaluate(() => { const w = window as any; w.loadWeek('03/01/2028'); Object.assign(w.signOf(1), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); w.setDayApproved(1, true) })
  await page.locator('#inGear').click(); await tid(page, 'iset-days').click()
  await tid(page, 'hol-add').click()
  for (let i = 0; i < 40 && !(await jan(page, 4).count()); i++) await tid(page, 'holcal-next').click()
  const w = (await tid(page, 'win-holiday').boundingBox())!, t = (await tid(page, 'win-holiday').locator('.win-ttl').boundingBox())!
  await page.mouse.move(t.x + 40, t.y + 8); await page.mouse.down()
  await page.mouse.move(t.x + 40, t.y + 8 + top - w.y, { steps: 8 }); await page.mouse.up()
  await expect.poll(async () => Math.abs((await tid(page, 'win-holiday').boundingBox())!.y - top), 'the premise: the form stands where it was dragged').toBeLessThan(3)
  if (waiting) { await jan(page, 4).click(); await tid(page, 'hol-save').click(); await expect(tid(page, 'hol-waiting')).toHaveCount(1) }
}
const jan = (page: Page, d: number) => tid(page, `holcal-day-2028-01-${String(d).padStart(2, '0')}`)
const body = (page: Page) => tid(page, 'win-holiday').locator('.win-body')

test.describe('the Holidays form dragged low, a holiday waiting', () => {
  test('the arrows all four ways, over a month\'s edge, and one held: every date the keys go to is whole in sight', async ({ page }) => {
    await holidays(page, 450, true)
    await jan(page, 4).focus()
    const round = [...times('ArrowDown', 3), 'ArrowLeft', 'ArrowRight', 'ArrowDown', ...times('ArrowUp', 4), 'ArrowRight', 'ArrowLeft', ...times('ArrowDown', 5), 'PageUp', 'PageDown', 'Home', 'End']
    expect.soft(await hidden(page, round), 'the dates the keys went to and nobody could see').toEqual([])
    /* held: it is in sight at each repeat, not only once the key is let go */
    await tid(page, 'holcal-prev').click(); await jan(page, 4).focus()
    const held: Seen[] = []
    for (let i = 0; i < 5; i++) { await page.keyboard.down('ArrowDown'); held.push(await cursor(page)) }
    await page.keyboard.up('ArrowDown')
    expect(held.filter(c => !c.whole).map(c => c.id), 'held down').toEqual([])
    expect(held.at(-1)!.id, 'the premise: the held key went over the month\'s edge').toBe('holcal-day-2028-02-08')
  })

  test('Enter and Space on the title show the month chosen, Escape the title, Enter the dates again', async ({ page }) => {
    await holidays(page, 450, true)
    await jan(page, 4).focus()
    const seen: string[] = [], look = async (what: string) => { const c = await cursor(page); if (!c.whole) seen.push(`${what}: ${c.id}`) }
    for (const open of ['Enter', ' ']) {
      for (let i = 0; i < 4; i++) { await page.keyboard.press('Shift+Tab'); await look('Shift+Tab') }
      expect((await cursor(page)).id, 'the premise: the keys are on the title').toBe('holcal-title')
      await page.keyboard.press(open); await look('the title pressed')
      expect((await cursor(page)).id, 'the premise: the keys are in the month list').toBe('holcal-months')
      await page.keyboard.press('ArrowDown'); await page.waitForTimeout(400); await look('an arrow in the list')
      await page.keyboard.press('Tab'); await look('Tab to the years')
      await page.keyboard.press('Shift+Tab'); await look('Shift+Tab to the months')
      /* the form scrolled away from the list, as the wheel does: the list's own arrow brings the month chosen back */
      await body(page).evaluate(e => { e.scrollTop = 0 }); const away = await cursor(page)
      expect(away, 'the premise: the keys are in the month list and it is out of sight').toEqual({ id: 'holcal-months', whole: false })
      await page.keyboard.press('ArrowUp'); await page.waitForTimeout(400); await look('an arrow in the list, scrolled away')
      if (open === ' ') { await page.keyboard.press('Escape'); await look('Escape'); expect((await cursor(page)).id).toBe('holcal-title'); await page.keyboard.press('Enter'); await look('Enter on the title') }
      await page.keyboard.press('Enter'); await look('Enter in the list')
      expect((await cursor(page)).id, 'the premise: back on a date').toContain('holcal-day-')
    }
    expect(seen, 'what the keys went to and nobody could see').toEqual([])
  })

  /* the keys come from outside the form's own box: from the window's cross, from a word pressed, from the buttons below */
  async function fromOutside(page: Page) {
    await holidays(page, 456, true)
    const seen: string[] = [], look = async (what: string) => { const c = await cursor(page); if (!c.whole) seen.push(`${what}: ${c.id}`); return c.id }
    const to = (y: number) => body(page).evaluate((e, y) => { e.scrollTop = y }, y)
    for (const from of [0, 60, 120, 9999]) {
      await to(from); await tid(page, 'win-holiday').locator('.win-x, [data-testid="win-holiday-x"]').first().focus()
      await page.keyboard.press('Tab'); await look(`the cross, Tab (from ${from})`)
    }
    /* the word over the calendar, pressed where it shows; the browser goes on from there */
    const word = body(page).getByText('Dates', { exact: true }).first()
    await word.evaluate(e => { const s = e.closest('.win-body')!, a = e.getBoundingClientRect(), b = s.getBoundingClientRect(); s.scrollTop += a.top - b.top - 8 })
    const w = (await word.boundingBox())!
    await page.mouse.click(w.x + 6, w.y + w.height / 2)
    let at = ''
    for (let i = 0; i < 8 && at !== 'holcal-title'; i++) { await page.keyboard.press('Tab'); at = await look('"Dates" pressed, Tab') }
    expect(at, 'the premise: Tab came to the calendar').toBe('holcal-title')
    /* upwards out of the foot: through the messages' own button, onto the date */
    await to(0); await tid(page, 'hol-cancel').focus()
    at = ''
    for (let i = 0; i < 4 && !at.startsWith('holcal-day-'); i++) { await page.keyboard.press('Shift+Tab'); at = await look('Shift+Tab from Cancel') }
    expect(at, 'the premise: the keys came to a date').toContain('holcal-day-')
    expect(seen, 'what Tab went to and nobody could see').toEqual([])
  }
  test('Tab from the window\'s cross and from a word pressed, Shift+Tab from Cancel', async ({ page }) => { await fromOutside(page) })
  test('Tab from the window\'s cross and from a word pressed, Shift+Tab from Cancel: Safari\'s engine', async ({ baseURL }) => {
    test.skip(!existsSync(webkit.executablePath()), 'this machine has no WebKit')
    const safari = await webkit.launch()
    try { await fromOutside(await safari.newPage({ baseURL })) } finally { await safari.close() }
  })

  /* WHAT MUST NOT MOVE (his D4741, and the plan's "Must hold") */
  test('nothing moves at a press, as a message comes or goes, while typing, by a wheel, or as Tab goes through buttons in sight', async ({ page }) => {
    await holidays(page, 450, false)
    const at = () => scrolled(body(page)), put = (y: number) => body(page).evaluate((e, y) => { e.scrollTop = y }, y)
    await jan(page, 4).evaluate(e => { const s = e.closest('.win-body')!; s.scrollTop += e.getBoundingClientRect().top - s.getBoundingClientRect().top - 20 })
    const was = await at()
    expect(was, 'the premise: the form is scrolled').toBeGreaterThan(20)
    await jan(page, 4).click(); expect(await at(), 'a date pressed').toBe(was)
    await tid(page, 'hol-save').click(); await expect(tid(page, 'hol-waiting')).toHaveCount(1); expect(await at(), 'the messages came').toBe(was)
    await tid(page, 'hol-cancel').focus(); await put(was)
    await page.keyboard.press('Tab'); await page.waitForTimeout(100); expect(await at(), 'Tab from Cancel to Save, both in sight').toBe(was)
    await jan(page, 5).click(); await expect(tid(page, 'hol-waiting')).toHaveCount(0); expect(await at(), 'the messages went').toBe(was)
    /* his own scroll stays until a key moves the cursor */
    const b = (await body(page).boundingBox())!
    await page.mouse.move(b.x + 30, b.y + 20); await page.mouse.wheel(0, -40)
    await expect.poll(at).toBeLessThan(was)
    await page.waitForTimeout(300); const his = await at(); await page.waitForTimeout(300)
    expect(await at(), 'his own scroll stays').toBe(his)
    /* typing: the name's box, out of its place by his own scroll, takes letters and the form is left alone */
    await put(0); await tid(page, 'hol-name').click(); await page.waitForTimeout(100)
    const typed = await at(); await page.keyboard.type('Exercise'); expect(await at(), 'typing').toBe(typed)
  })

  /* AN ARROW STILL HELD AS THE MOUSE COMES DOWN ON A DATE: the form must not move under the button, or the press misses */
  test('a date pressed with the mouse while an arrow is still held down and repeating is taken', async ({ page }) => {
    await holidays(page, 450, true)
    await jan(page, 4).evaluate(e => { const s = e.closest('.win-body')!; s.scrollTop += e.getBoundingClientRect().top - s.getBoundingClientRect().top - 6 })
    await jan(page, 3).focus()
    await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowRight')
    const before = await scrolled(body(page)), d = (await jan(page, 7).boundingBox())!, x = d.x + d.width / 2, y = d.y + d.height / 2
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest('[data-iso]')?.getAttribute('data-iso'), [x, y]), 'the premise: that date is under the mouse').toBe('2028-01-07')
    await page.mouse.move(x, y); await page.mouse.down()
    /* from the date pressed the held key would walk on, over the week's end into the row below, behind the messages */
    for (let i = 0; i < 6; i++) await page.keyboard.down('ArrowRight')
    await page.waitForTimeout(100)
    await page.mouse.up(); await page.keyboard.up('ArrowRight')
    expect(before, 'the premise: the form is scrolled').toBeGreaterThan(0)
    await expect(jan(page, 7), 'the date pressed').toHaveAttribute('aria-pressed', 'true')
    await expect(tid(page, 'hol-dates')).toHaveAttribute('data-to', '2028-01-07')
  })
})

test('the Leave War\'s event window, "A range", in a low window: down behind its foot, then up under its stuck title', async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 900 })
  await openLeaveWar(page, 'a')
  await tid(page, 'event-0-2026-01-14').click()
  if (await tid(page, 'event-quick-0').count()) await tid(page, 'event-quick-0').click()
  await tid(page, 'event-scope-range').click()
  await page.setViewportSize({ width: WIDE, height: 440 })
  expect.soft(await downAndUp(page, 'event')).toEqual(NONE)
  /* (at 440 the dates never reach the title: lower still, a row goes behind it) */
  await page.setViewportSize({ width: WIDE, height: 320 })
  await onDates(page, 'event', 'under')
  expect.soft(await hidden(page, times('ArrowUp', 6)), 'up, behind the title').toEqual([])
})

/* A sheet's title sticks to its top only once the sheet has scrolled a little: at the keys' first move it stood lower still, the room was read
   without it, and the scroll brought it up over the date (the walk's 1.5, 30 Dec 26) */
for (const [name, height, open] of [
  ['"+ New period"', 320, async (page: Page) => { await tid(page, 'war-picker').selectOption({ label: '+ New period' }); await expect(tid(page, 'war-sheet')).toBeVisible() }],
  ['"Open for bidding", exact days', 320, async (page: Page) => { await tid(page, 'open-chip').click(); await tid(page, 'od-cal-2026-01-01').focus(); await page.keyboard.press('Enter') }],
] as const) test(`the Leave War's ${name}, in a very low window: from the first press on, no date behind the title`, async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height })
  await openLeaveWar(page, 'a'); await open(page)
  /* to the dates by Tab, as a person comes to them: the sheet stands where the browser left it */
  let at = await cursor(page)
  for (let i = 0; i < 40 && !at.id.includes('-day-'); i++) { await page.keyboard.press('Tab'); at = await cursor(page) }
  expect(at.id, 'the premise: the keys are on a date').toContain('-day-')
  expect(await hidden(page, [...times('ArrowDown', 4), ...times('ArrowUp', 4), ...times('ArrowDown', 4)]), 'the dates the keys went to and nobody could see').toEqual([])
})

/* the same title, before it sticks, stood in the way down from the sheet's top and was taken for a foot: the sheet ran 146 to 343 where a row or less
   was asked, and the rows above were gone (both readers of 30 Dec 26). The window's height is worked out so that one row stands across its foot */
for (const [name, cal, open] of [
  ['"+ New period"', 'war', async (page: Page) => { await tid(page, 'war-picker').selectOption({ label: '+ New period' }); await expect(tid(page, 'war-sheet')).toBeVisible() }],
  ['"Open for bidding", exact days', 'od-range', async (page: Page) => { await tid(page, 'open-chip').click(); await tid(page, 'od-cal-2026-01-01').focus(); await page.keyboard.press('Enter') }],
] as const) test(`the Leave War's ${name}, the sheet at its top: the arrow to the first date below its foot moves it no further than that date needs`, async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 440 })
  await openLeaveWar(page, 'a'); await open(page)
  await onDates(page, cal, 'top')
  const at = () => page.evaluate(() => { const e = document.activeElement as HTMLElement; let s = e.parentElement!; while (!(/auto|scroll/.test(getComputedStyle(s).overflowY) && s.scrollHeight > s.clientHeight)) s = s.parentElement!; const r = e.getBoundingClientRect(); return { put: Math.round(s.scrollTop), tall: Math.round(r.height), low: Math.round(s.getBoundingClientRect().bottom - r.bottom) } })
  expect((await at()).put, 'the premise: the sheet stands at its top').toBe(0)
  let now = await at()
  for (let i = 0; i < 5 && !now.put; i++) { await page.keyboard.press('ArrowDown'); expect((await cursor(page)).whole).toBe(true); now = await at() }
  expect(now.put, 'the premise: a date below the foot was come to').toBeGreaterThan(0)
  expect(now.put, 'how far the sheet moved: a row and what is kept clear at most').toBeLessThanOrEqual(now.tall + 12)
  expect(now.low, 'and the date stands just above the foot').toBeLessThanOrEqual(12)
})

/* The list keeps 96 clear at its foot for the note with Undo, which is there only after an answer: a very low window has room for a row all the same */
test('the Leave War\'s Approvals, "Pick dates…", in a very low window: down and up', async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 864 })
  await openLeaveWar(page, 'a'); await tid(page, 'lw-tab-approvals').click()
  await page.getByRole('button', { name: 'Pick dates…' }).click(); await expect(tid(page, 'appr-range')).toBeVisible()
  await page.setViewportSize({ width: WIDE, height: 370 })
  expect(await downAndUp(page, 'appr-range', 4)).toEqual(NONE)
})

test('the Leave War\'s Approvals, the note with Undo standing over the list in a narrow window: the date the keys go to stands above it', async ({ page }) => {
  await page.setViewportSize({ width: 860, height: 420 })
  await openLeaveWar(page, 'a'); await tid(page, 'lw-tab-approvals').click()
  await page.getByRole('button', { name: 'Pick dates…' }).click(); await expect(tid(page, 'appr-range')).toBeVisible()
  /* pressed by the keys, as a person at the keyboard would: a press of the mouse outside it shuts the calendar */
  await tid(page, 'appr-approve').first().focus()
  await page.waitForTimeout(700)   // (the lines have just moved down under the calendar, and decide nothing for the first half second: his D4799)
  await page.keyboard.press('Enter'); await expect(tid(page, 'appr-note-undo')).toBeVisible()
  /* back to the dates by Shift+Tab: the list stands scrolled sideways at Approve, and it is the browser's own Tab that brings it back */
  for (let i = 0; i < 12 && !(await cursor(page)).id.startsWith('appr-range-day-'); i++) await page.keyboard.press('Shift+Tab')
  expect((await cursor(page)).id, 'the premise: the keys are on a date').toContain('appr-range-day-')
  const out = await hidden(page, times('ArrowDown', 4))
  await expect(tid(page, 'appr-note-undo'), 'the premise: the note stood all the while').toBeVisible()
  expect(out).toEqual([])
})

test('an input\'s window on the Inputs page, in a low window: down behind its buttons, and up', async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 480 })
  await login(page); await go(page, 'inputs')
  if (await page.locator('#inListBtn[aria-pressed="false"]').count()) await page.locator('#inListBtn').click()
  await page.locator('#inNew').click(); await expect(tid(page, 'win-inputedit')).toBeVisible()
  expect(await downAndUp(page, 'inpEdCal')).toEqual(NONE)
})

test('an input\'s window on the schedule, in a low window: down and up', async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(2)); await page.locator('#schedBoard [data-inpadd="2.u"]').click()
  await page.waitForSelector('#inpEditPop:not([hidden]) .airpop-box')
  await page.setViewportSize({ width: WIDE, height: 480 })
  expect(await downAndUp(page, 'inpEdCal')).toEqual(NONE)
})

test('"Jump to a date" in a low window: down and up', async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(2)); await page.locator('#sbCal').click()
  await expect(tid(page, 'wcal-grid')).toBeVisible()
  await page.setViewportSize({ width: WIDE, height: 440 })
  expect(await downAndUp(page, 'wcal')).toEqual(NONE)
})

test('the OIL question\'s "Only some days…" in a low window: the arrows, and Tab from its cross', async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 900 })
  await login(page); await go(page, 'inputs')
  if (await page.locator('#inListBtn[aria-pressed="false"]').count()) await page.locator('#inListBtn').click()
  /* a Duty over five weekends, so the dates that may be tapped run down the whole month */
  await page.locator('#inNew').click(); await page.selectOption('#inpEditType', 'Duty'); await page.fill('#inpEditOwnTitle', 'Long duty')
  for (let i = 0; i < 40 && !(await tid(page, 'inpEdCal-day-2027-08-01').count()); i++) await tid(page, 'inpEdCal-next').click()
  await tid(page, 'inpEdCal-day-2027-08-01').click(); await tid(page, 'inpEdCal-day-2027-08-31').click()
  await page.locator('#inpEditSave').click()
  await tid(page, 'oil-some').click(); await expect(tid(page, 'oilcal')).toBeVisible()
  await page.setViewportSize({ width: WIDE, height: 480 })
  expect.soft(await downAndUp(page, 'oilcal', 4)).toEqual(NONE)
  /* round from the cross, wherever the card was scrolled to */
  const card = tid(page, 'oilconf').locator('.airpop-box')
  for (const y of [0, 9999]) {
    await card.evaluate((e, y) => { e.scrollTop = y }, y)
    await card.locator('.airpop-head .x').focus()
    expect.soft(await hidden(page, ['Tab']), `Tab from the cross, scrolled to ${y}`).toEqual([])
  }
})

test('a date box in a very low window, the 30th held: opened by Enter the date is whole in sight; opened by the mouse nothing is scrolled', async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 900 })
  await login(page); await adminData(page)
  /* August 2027 begins on a Sunday: its 30th is in the month's sixth and last row */
  await pickDate(page, '#admWipeDate', '2027-08-30')
  /* (its rows are lower in a low window, and at 320 all six still show: 280 is where the last goes out of sight) */
  await page.setViewportSize({ width: WIDE, height: 280 })
  await page.locator('#admWipeDate').focus(); await page.keyboard.press('Enter')
  await expect(tid(page, 'dcal-card')).toBeVisible()
  expect.soft(await cursor(page), 'opened by Enter').toEqual({ id: 'dcal-day-2027-08-30', whole: true })
  /* its Tab goes round inside the card, and is followed there */
  expect.soft(await hidden(page, [...times('Tab', 6), ...times('Shift+Tab', 6)]), 'Tab round the card').toEqual([])
  await page.keyboard.press('Escape'); await expect(tid(page, 'dcal-card')).toHaveCount(0)
  await page.locator('#admWipeDate').click(); await expect(tid(page, 'dcal-card')).toBeVisible()
  expect((await cursor(page)).id, 'the premise: the keys are on the date held').toBe('dcal-day-2027-08-30')
  expect(await tid(page, 'dcal-card').evaluate(e => [e.scrollHeight > e.clientHeight, e.scrollTop]), 'the premise: the card is cut; opened by the mouse it stands at its top').toEqual([true, 0])
})

async function adminData(page: Page) {
  await page.evaluate(() => (window as any).go('admin'))
  await expect(page.locator('#page-admin.on')).toBeVisible()
  await page.evaluate(() => { [...document.querySelectorAll<HTMLElement>('#page-admin button')].find(b => b.getBoundingClientRect().width > 0 && /^Data/.test((b.textContent || '').trim()))?.click() })
  await expect(page.locator('#admWipeDate')).toBeVisible()
}

test('Admin → Data, "A date range", a calendar on the page itself: up, under the top bar, and down', async ({ page }) => {
  await page.setViewportSize({ width: WIDE, height: 480 })
  await login(page); await adminData(page)
  await page.selectOption('#admWipeMode', 'range')
  expect(await downAndUp(page, 'admWipeRun')).toEqual(NONE)
})
