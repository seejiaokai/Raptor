/* THE LEAVE WAR'S EVENT WINDOW: SAVE HELD AT ITS FOOT, THE GREEN WORDS JUST ABOVE IT (his D4747 — his ruling, ask him before changing;
   [EVENT-WINDOW-SAVE-FOOT], 30 Dec 26). What only a layout can say: Save, Move… and Delete whole and in sight whatever is pressed or typed, on one
   pixel; what is said directly above them, seen; no date moving as it comes or goes; the last dates a swipe away; on a phone upright, on its side and
   with its keys up, and on a computer whose scroll bar takes room. */
import { chromium, expect, test, type Locator, type Page } from '@playwright/test'
import { lwRole, openLeaveWar, raptorRole } from './app'

const isPhone = () => test.info().project.name === 'lw-phone'
const tidOf = (page: Page) => (id: string) => page.locator(`[data-testid="${id}"]`)
const press = (l: Locator) => (isPhone() ? l.tap() : l.click())
const WIN = 'event-sheet', PH = 'event-quick-0', TUE = 'event-day-2026-01-13', WED = 'event-day-2026-01-14'
const ONE = 'Tue 13 Jan is already published. Publish it again so the crew earn OIL.'
/* WIDE LETTERS ON DEMAND, as leavewar.spec.ts has them: LW_WIDE_LETTERS=1 draws every page in Verdana, as wide as GitHub's Linux machines draw this app and
   nearer his iPhone. Their width took the words to a third line, which slid the dates (30 Dec 26, GitHub's first run) */
if (process.env.LW_WIDE_LETTERS) {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const add = () => document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '*, *::before, *::after { font-family: Verdana, "DejaVu Sans", sans-serif !important }' }))
      if (document.head) add(); else document.addEventListener('DOMContentLoaded', add)
    })
  })
}
/* the window opened, and left to stand before its first press, as a person leaves it: one just opened ignores a finger's tap for about half a second (his D4790) */
const stands = (page: Page) => page.waitForTimeout(650)
const opens = async (page: Page, by: Locator) => { await press(by); await expect(page.locator(`[data-testid="${WIN}"]`)).toBeVisible(); await stands(page) }

/* the admin's Leave War, Tue 13 to Thu 15 Jan 26 published */
async function ready(page: Page) {
  await openLeaveWar(page)
  await lwRole(page, 'admin'); await raptorRole(page, 'admin')
  await page.evaluate(() => {
    const w = window as any
    w.loadWeek('12/01/2026')
    for (const di of [1, 2, 3]) { Object.assign(w.signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); w.setDayApproved(di, true) }
  })
}
/* is it, near its top and its foot, the thing a finger there would meet? */
const seen = (page: Page, ids: string[]) => page.evaluate(ids => ids.map(id => {
  const e = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)
  if (!e) return `${id}: not there`
  const b = e.getBoundingClientRect(), hit = (y: number) => { const t = document.elementFromPoint(b.left + 14, y); return !!t && (t === e || e.contains(t)) }
  return `${id}: ${hit(b.top + 4) && hit(b.bottom - 4) ? 'seen' : 'hidden'}`
}), ids)
const all = (ids: string[]) => ids.map(id => `${id}: seen`)
const tops = (page: Page, ids: string[]) => page.evaluate(ids => ids.map(id => document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().top), ids)
/* under a pixel is the browser rounding a foot that sticks, not a move */
const moved = (a: number[], b: number[]) => a.map((v, k) => (Math.abs(v - b[k]!) < 1 ? 0 : Math.round(b[k]! - v)))
const still = (n: number) => Array<number>(n).fill(0)
/* how far the words stand from the buttons' row under them */
const gapUnder = (page: Page, id: string) => page.evaluate(id => Math.round(document.querySelector('.evactions')!.getBoundingClientRect().top - document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().bottom) || 0, id)
const swipeTo = (page: Page, y: number) => page.evaluate(([id, y]) => { document.querySelector(`[data-testid="${id}"]`)!.scrollTop = y as number }, [WIN, y] as const)
/* brought up by the window's own scroll, as a swipe brings it: can its middle be pressed somewhere on the way? */
const reached = (page: Page, id: string) => page.evaluate(([win, id]) => {
  const w = document.querySelector<HTMLElement>(`[data-testid="${win}"]`)!, e = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!, from = w.scrollTop
  for (let y = 0; y <= w.scrollHeight; y += 2) {
    w.scrollTop = y
    const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)
    if (t && (t === e || e.contains(t))) { w.scrollTop = from; return `${id}: reached` }
  }
  w.scrollTop = from
  return `${id}: never`
}, [WIN, id] as const)
/* a phone's keys: the visible screen handed to the app `see` px tall (the drawings' own stand-in, 639/mock/scripts/draw.mjs) */
const keysReady = () => {
  class V extends EventTarget { width = innerWidth; height = innerHeight; offsetTop = 0; offsetLeft = 0; pageTop = 0; pageLeft = 0; scale = 1 }
  const v = new V()
  Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => v })
  ;(window as any).__vv = v
}
const keysTo = (page: Page, see: number) => page.evaluate(see => { const v = (window as any).__vv; v.height = see; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, see)

test('Save is whole, in sight and on one pixel whatever is pressed or typed, the calendar up or not', async ({ page }) => {
  if (isPhone()) await page.setViewportSize({ width: 402, height: 700 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-14'))
  const at = await tops(page, ['event-apply'])
  const steps: [string, () => Promise<unknown>][] = [
    ['Other…', () => press(tid('event-other'))],
    ['Kind: Public holiday', () => press(tid('event-tag-off'))],
    ['a name typed', () => tid('event-text').pressSequentially('Polling Day')],
    ['A range', () => press(tid('event-scope-range'))],
    ['Repeat each day', () => press(tid('event-mode-repeat'))],
    ['PH', () => press(tid(PH))],
    ['Edit presets, and Done', async () => { await press(tid('event-edit-types')); await stands(page); await press(tid('types-done')); await stands(page) }],
    ['a short form it refuses, and Save', async () => { await tid('event-short').fill('#'); await press(tid('event-apply')); await expect(tid('event-problem')).toBeVisible() }],
    ['This day', () => press(tid('event-scope-day'))],
  ]
  for (const [name, go] of steps) {
    await go()
    expect([await seen(page, ['event-apply']), moved(at, await tops(page, ['event-apply']))], name).toEqual([all(['event-apply']), [0]])
  }
})

test('an event already there: Move…, Save and Delete all in sight at its foot, "Other…" lit and the calendar up', async ({ page }) => {
  if (isPhone()) await page.setViewportSize({ width: 402, height: 700 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-20')); await tid('event-text').fill('Polling Day'); await press(tid('event-tag-work'))
  await press(tid('event-scope-range')); await swipeTo(page, 9999); await press(tid('event-day-2026-01-22')); await press(tid('event-apply'))
  await expect(tid(WIN)).toHaveCount(0)
  await press(tid('event-band-0-2026-01-20')); await stands(page); await opens(page, tid('event-peek-edit'))
  await expect(tid(WIN)).toBeVisible()
  const three = ['event-move', 'event-apply', 'event-delete']
  expect(await seen(page, three)).toEqual(all(three))
  const x = await page.evaluate(ids => ids.map(id => document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().left), three)
  expect([...x].sort((a, b) => a - b), 'in today\'s order').toEqual(x)
})

test('the words stand just above the buttons, seen, and no date moves as they come and go; swiped to its end the calendar is clear of them', async ({ page }) => {
  if (isPhone()) await page.setViewportSize({ width: 402, height: 700 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-20')); await press(tid(PH)); await press(tid('event-scope-range'))
  await expect(tid('event-outofdate')).toHaveCount(0)
  const watch = [WED, 'event-day-2026-01-07', 'event-apply', WIN]
  const at = await tops(page, watch)
  await press(tid(TUE))
  await expect(tid('event-outofdate')).toHaveText(ONE)
  expect([await seen(page, ['event-outofdate', 'event-apply']), moved(at, await tops(page, watch))], 'one day named').toEqual([all(['event-outofdate', 'event-apply']), still(4)])
  expect(await gapUnder(page, 'event-outofdate'), 'directly above the buttons').toBe(0)
  await press(tid('event-day-2026-01-15'))
  await expect(tid('event-outofdate')).toContainText('Tue 13 Jan, Wed 14 Jan and Thu 15 Jan are already published.')
  expect([await seen(page, ['event-outofdate']), moved(at, await tops(page, watch))], 'three days named, a line more').toEqual([all(['event-outofdate']), still(4)])
  await press(tid('event-day-2026-01-07'))
  await expect(tid('event-outofdate')).toHaveCount(0)
  expect(moved(at, await tops(page, watch)), 'the words gone').toEqual(still(4))
  /* a refusal under the green words, both seen, nothing moved */
  await press(tid(TUE)); await tid('event-short').fill('#')
  await swipeTo(page, 0); const top = await tops(page, watch)
  await press(tid('event-apply'))
  await expect(tid('event-problem')).toBeVisible()
  expect([await seen(page, ['event-outofdate', 'event-problem', 'event-apply']), moved(top, await tops(page, watch))], 'a refusal').toEqual([all(['event-outofdate', 'event-problem', 'event-apply']), still(4)])
  expect((await tops(page, ['event-problem']))[0]!, 'the refusal under the green words').toBeGreaterThan((await tops(page, ['event-outofdate']))[0]!)
  await swipeTo(page, 9999)
  const clear = await page.evaluate(() => document.querySelector('[data-testid="event-picker"]')!.getBoundingClientRect().bottom - document.querySelector('.evsaid')!.getBoundingClientRect().top)
  expect(clear, 'the whole calendar above the words').toBeLessThanOrEqual(0.5)
  /* swiped there, a date that takes the words away stays under the finger */
  const end = await tops(page, watch)
  await press(tid('event-day-2026-01-21'))
  await press(tid('event-day-2026-01-22'))
  await expect(tid('event-outofdate')).toHaveCount(0)
  expect(moved(end, await tops(page, watch)), 'gone with the window swiped to its end').toEqual(still(4))
})

test('a phone on its side: "A range" leaves the words and Save in sight, and every box and date within reach', async ({ page }) => {
  test.skip(!isPhone(), 'a phone held sideways')
  await page.setViewportSize({ width: 874, height: 340 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-13')); await press(tid(PH))
  await press(tid('event-scope-range'))
  await expect(tid('event-outofdate')).toHaveText(ONE)
  expect(await seen(page, ['event-outofdate', 'event-apply'])).toEqual(all(['event-outofdate', 'event-apply']))
  for (const id of [PH, 'event-text', 'event-scope-day', 'event-prev', 'event-day-2026-01-01', 'event-day-2026-01-31']) expect(await reached(page, id)).toBe(`${id}: reached`)
})

/* D4747 gives the order with no exception: the green words, the refusal, the buttons. Where they do not all fit the words' own box shows its foot, the refusal */
test('a phone on its side with little room: a refusal stays under the green words and in sight just above the buttons', async ({ page }) => {
  test.skip(!isPhone(), 'a phone held sideways')
  await page.setViewportSize({ width: 874, height: 300 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-13')); await press(tid(PH)); await tid('event-short').fill('#')
  await press(tid('event-scope-range')); await press(tid('event-day-2026-01-15'))
  await expect(tid('event-outofdate')).toContainText('Thu 15 Jan are already published.')
  const told = async (when: string) => {
    const [green, why] = await tops(page, ['event-outofdate', 'event-problem'])
    expect([await seen(page, ['event-problem', 'event-apply']), why! > green!, await gapUnder(page, 'event-problem')], when).toEqual([all(['event-problem', 'event-apply']), true, 0])
  }
  await press(tid('event-apply')); await told('refused')
  await page.evaluate(() => { document.querySelector('.evsaid')!.scrollTop = 0 })
  await press(tid('event-apply')); await told('the words swiped back, and refused again')
  await page.setViewportSize({ width: 874, height: 280 }); await told('the window made shorter under it')
  /* the event's own view drawn anew: its words' box starts at its first line unless told again (31 Dec 26, seen to fail first) */
  await press(tid('event-edit-types')); await stands(page); await press(tid('types-done')); await told('its presets opened and closed')
})

/* the blind reads' (31 Dec 26), each seen to fail first: narrower, the green words took one more line under a words' box already at its tallest, whose size told
   nothing, and the refusal went below it */
test('a phone on its side with little room, the window made narrower: the words take more lines and the refusal is still in sight', async ({ page }) => {
  test.skip(!isPhone(), 'a phone held sideways')
  await page.setViewportSize({ width: 600, height: 270 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-13')); await press(tid(PH)); await tid('event-short').fill('#')
  await press(tid('event-scope-range')); await press(tid('event-day-2026-01-15')); await press(tid('event-apply'))
  await expect(tid('event-problem')).toBeVisible()
  const size = () => page.evaluate(() => { const s = document.querySelector('.evsaid')!; return [s.clientHeight, s.scrollHeight] as const })
  let grew = 0, was = await size()
  for (let width = 590; width >= 320; width -= 10) {
    await page.setViewportSize({ width, height: 270 })
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))   // measured anew as the next frame is drawn
    const now = await size()
    if (now[0] === was[0] && now[1] > was[1] && now[1] > now[0]) grew++
    was = now
    expect([await seen(page, ['event-problem', 'event-apply']), await gapUnder(page, 'event-problem')], `${width} wide`).toEqual([all(['event-problem', 'event-apply']), 0])
  }
  expect(grew, 'a line more in a box no taller').toBeGreaterThan(0)
})
/* "Done" stands where Save, Move… and Delete come: on a phone 320 wide pressed twice quickly it deleted the event, on his it saved and closed the window */
test('"Done" of the presets pressed twice quickly deletes and saves nothing; "Edit presets" twice leaves the presets up', async ({ page }) => {
  test.skip(!isPhone(), 'a finger')
  await page.setViewportSize({ width: 320, height: 700 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-20')); await tid('event-text').fill('Polling Day'); await press(tid('event-tag-work'))
  await press(tid('event-scope-range')); await swipeTo(page, 9999); await press(tid('event-day-2026-01-22')); await press(tid('event-apply'))
  await expect(tid(WIN)).toHaveCount(0)
  const bar = tid('event-band-0-2026-01-20'), box = async (id: string) => (await tid(id).boundingBox())!
  const twice = async (x: number, y: number) => { await page.waitForTimeout(650); await page.touchscreen.tap(x, y); await page.waitForTimeout(120); await page.touchscreen.tap(x, y); await page.waitForTimeout(400) }
  for (const on of ['event-delete', 'event-apply']) {
    await press(bar); await stands(page); await opens(page, tid('event-peek-edit'))
    const under = await box(on), open = await box('event-edit-types')
    await twice(open.x + open.width / 2, open.y + open.height / 2)
    await expect(tid('event-types-sheet'), 'Edit presets twice').toBeVisible()
    const done = await box('types-done'), l = Math.max(done.x, under.x), r = Math.min(done.x + done.width, under.x + under.width)
    /* (on wide letters the two hardly meet: the tap goes to the middle of where they do, and that is on the button to come) */
    const y = done.y + done.height / 2
    expect([r - l > 1, y > under.y && y < under.y + under.height], `Done over ${on}`).toEqual([true, true])
    await twice((l + r) / 2, y)
    await expect(tid(WIN), `Done twice over ${on}`).toBeVisible()
    await expect(bar).toHaveCount(1)
    await page.waitForTimeout(650); await press(tid('event-cancel')); await expect(tid(WIN)).toHaveCount(0)
  }
  await press(bar); await stands(page); await opens(page, tid('event-peek-edit')); await press(tid('event-edit-types')); await page.waitForTimeout(650); await press(tid('types-done'))
  await page.waitForTimeout(650); await press(tid('event-delete'))
  await expect(bar, 'Delete pressed for itself').toHaveCount(0)
})
/* the re-walk's (1 Jan 27), seen to fail first: a finger leaves the box it typed in only once it is lifted, before its click. The refusal under the names came or went there, the
   window grew or shrank a line, "Done" moved 23 px and the tap fell beside it */
test('"Edit presets" by a finger: the name put right, one tap on Done, or on "‹", goes back, and nothing moves under it', async ({ page }) => {
  test.skip(!isPhone(), 'a finger')
  test.setTimeout(90_000)
  await ready(page)
  const tid = tidOf(page), name = tid('evtype-name-1'), box = (id: string) => page.evaluate(id => document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().top, id)
  /* where the button stands as the finger lands and as its click arrives */
  await page.evaluate(() => {
    const w = window as any
    w.__tap = []
    for (const k of ['pointerdown', 'click']) addEventListener(k, e => { const b = (e.target as HTMLElement).closest?.('button'); if (b) w.__tap.push([k, b.dataset.testid, Math.round(b.getBoundingClientRect().top)]) }, true)
  })
  const tap = async (id: string) => { await page.evaluate(() => { (window as any).__tap = [] }); await tid(id).tap(); await page.waitForTimeout(150); return page.evaluate(() => (window as any).__tap as [string, string, number][]) }
  const fromEvent = async () => { await opens(page, tid('event-0-2026-01-20')); await press(tid('event-edit-types')); await stands(page) }
  const fromList = async () => { await press(tid('settings-open')); await stands(page); await press(tid('settings-events')); await stands(page); await press(tid('events-presets')); await stands(page) }
  for (const [where, go, back] of [['an event', fromEvent, WIN], ['the Events list', fromList, 'events-add']] as const) for (const id of ['types-done', 'types-back']) {
    await go()
    const low = await box('types-done')
    await name.fill('PH'); const held = await tap(id)
    expect(held.map(t => t[1]), `${where}, ${id}: the refused name's tap reaches it`).toEqual([id, id])
    expect(held[0]![2], 'not moved under the finger').toBe(held[1]![2])
    await expect(tid('event-problem'), 'held once, and why').toHaveText('PH is already an event type')
    expect(await box('types-done'), 'the words take a line').not.toBe(low)
    await stands(page); await name.fill('Day off')
    const gone = await tap(id)
    expect(gone.map(t => t[1]), `${where}, ${id}: the name put right, the tap reaches it`).toEqual([id, id])
    expect(gone[0]![2], 'not moved under the finger').toBe(gone[1]![2])
    await expect(tid('event-types-sheet'), 'one tap goes back').toHaveCount(0)
    await expect(tid(back)).toBeVisible()
    /* put back for the next round */
    await stands(page); await press(tid(back === WIN ? 'event-edit-types' : 'events-presets')); await stands(page)
    await name.fill('Off day'); await tid('types-done').tap(); await expect(tid('event-types-sheet')).toHaveCount(0); await stands(page)
    await press(tid(back === WIN ? 'event-cancel' : 'events-close')); await expect(tid(back)).toHaveCount(0); await stands(page)
  }
  /* any other press in there is a finger's too: another preset's kind */
  await fromEvent(); await name.fill('PH'); await name.press('Enter'); await expect(tid('event-problem')).toBeVisible()
  await name.fill('Day off')
  const kind = await tap('evtype-kind-3-nolv')
  expect([kind.map(t => t[1]), kind[0]![2] === kind[1]![2]]).toEqual([['evtype-kind-3-nolv', 'evtype-kind-3-nolv'], true])
  await expect(tid('evtype-kind-3-nolv')).toHaveAttribute('aria-pressed', 'true')
  await expect(tid('event-problem')).toHaveCount(0)
})
/* a mouse leaves the box as it is pressed, and may be held: the words came, or an old one's went, a second and a half on, and Done moved from under it (2 Jan 27) */
test('"Edit presets" by a mouse held on Done for two seconds: nothing moves under it, and its click arrives', async ({ page }) => {
  test.skip(isPhone(), 'a mouse')
  await ready(page)
  const tid = tidOf(page), name = tid('evtype-name-1'), done = tid('types-done')
  await opens(page, tid('event-0-2026-01-20')); await press(tid('event-edit-types')); await stands(page)
  await page.evaluate(() => { (window as any).__clicks = 0; document.querySelector('[data-testid="types-done"]')!.addEventListener('click', () => { (window as any).__clicks++ }, true) })
  const top = async () => Math.round((await done.boundingBox())!.y), clicks = () => page.evaluate(() => (window as any).__clicks as number)
  const held = async () => {
    const b = (await done.boundingBox())!, from = Math.round(b.y)
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(2000)
    expect(await top(), 'held, and not moved').toBe(from)
    await page.mouse.up()
  }
  await name.fill('PH'); await held()
  await expect(tid('event-problem'), 'refused: said once it is let go').toHaveText('PH is already an event type'); expect(await clicks()).toBe(1)
  await name.fill('Day off'); await held()
  await expect(tid('event-types-sheet'), 'put right: that one press goes back').toHaveCount(0); await expect(tid(WIN)).toBeVisible()
})
/* its room was kept for November; May is some 2 px wider in every letter shape tried */
test('with the calendar up the title keeps the room of its widest dates, whatever the month', async ({ page }) => {
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-20')); await press(tid('event-scope-range'))
  const wide = await page.evaluate(() => {
    const box = document.querySelector<HTMLElement>('.bidsheet-hd .evdt')!, words = box.firstElementChild!, own = words.textContent, w = () => +box.getBoundingClientRect().width.toFixed(1)
    const least = w()
    const out = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(m => { words.textContent = `28 ${m} 26 – 28 ${m} 26`; return `${m} ${w() > least ? 'wider' : 'fits'}` })
    words.textContent = own
    return out.filter(x => x.endsWith('wider'))
  })
  expect(wide).toEqual([])
})

test('a phone\'s keys up: Save and the words just above them, the box typed in in sight; on its side, where both do not fit, the box', async ({ page }) => {
  test.skip(!isPhone(), 'a phone\'s keys')
  await page.addInitScript(keysReady)
  await page.setViewportSize({ width: 402, height: 700 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-13')); await press(tid(PH)); await tid('event-text').focus()
  await keysTo(page, 380)
  const up = ['event-text', 'event-outofdate', 'event-apply']
  expect(await seen(page, up)).toEqual(all(up))
  const foot = await page.evaluate(() => document.querySelector('[data-testid="event-apply"]')!.getBoundingClientRect().bottom)
  expect(foot, 'just above the keys').toBeGreaterThan(380 - 40)
  expect(foot).toBeLessThanOrEqual(380)
  await tid('event-text').pressSequentially('Polling')
  expect(await seen(page, up), 'typed in').toEqual(all(up))
  await keysTo(page, 700)
  await page.setViewportSize({ width: 874, height: 402 })
  await keysTo(page, 402); await tid('event-text').focus(); await keysTo(page, 190)
  await tid('event-text').evaluate(e => e.scrollIntoView({ block: 'nearest' }))   // as the phone itself does for the box its keys are for
  expect(await seen(page, ['event-text']), 'on its side').toEqual(all(['event-text']))
  expect(await reached(page, 'event-apply')).toBe('event-apply: reached')
})

/* the walk's (31 Dec 26), each seen to fail first: the words came over Name as "PH" was typed in it, and a box tapped half under the title strip stayed there */
test('a phone\'s keys up with little room above them: the box typed in is in sight at every letter, and one tapped half under the title strip comes out', async ({ page }) => {
  test.skip(!isPhone(), 'a phone\'s keys')
  await page.addInitScript(keysReady)
  await page.setViewportSize({ width: 402, height: 700 })
  await ready(page)
  const tid = tidOf(page), name = tid('event-text')
  await opens(page, tid('event-0-2026-01-13')); await press(tid('event-other')); await name.focus(); await keysTo(page, 300)
  for (const c of ['P', 'H', 'x']) {
    await page.keyboard.type(c)
    await expect.poll(() => seen(page, ['event-text', 'event-apply']), `typed ${c}`).toEqual(all(['event-text', 'event-apply']))
  }
  await keysTo(page, 700); await press(tid('event-scope-range')); await name.blur()
  const half = await page.evaluate(id => {
    const w = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!, b = w.querySelector('[data-testid="event-text"]')!.getBoundingClientRect(), h = w.querySelector('.bidsheet-hd')!.getBoundingClientRect()
    w.scrollTop += b.top + b.height / 2 - h.bottom
    return w.querySelector('[data-testid="event-text"]')!.getBoundingClientRect().top < h.bottom - 10
  }, WIN)
  expect(half, 'half under the strip').toBe(true)
  await name.evaluate(e => (e as HTMLElement).focus({ preventScroll: true })); await keysTo(page, 380)
  await expect.poll(() => seen(page, ['event-text', 'event-apply']), 'the keys up').toEqual(all(['event-text', 'event-apply']))
})

/* the read's (31 Dec 26): what held these had gone with the words' old places. Each was seen to fail with its own part of the style or the hook taken out */
const gap = (page: Page) => page.evaluate(() => Math.round(document.querySelector('.evgap')!.getBoundingClientRect().height))
test('D4742: the calendar down, no space above Save before the words; once they have shown, theirs stays until the window closes, and no preset drops', async ({ page }) => {
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-13'))
  expect(await gap(page), 'nothing said yet').toBe(0)
  await press(tid(PH)); await expect(tid('event-outofdate')).toHaveText(ONE)
  const room = await gap(page), was = await tops(page, [PH, 'event-quick-1'])
  expect(room, 'as tall as the words').toBe(await page.evaluate(() => Math.round(document.querySelector('.evsaid')!.getBoundingClientRect().height)))
  expect(room).toBeGreaterThan(20)
  await press(tid('event-quick-1')); await expect(tid('event-outofdate')).toHaveCount(0)
  expect([await gap(page), moved(was, await tops(page, [PH, 'event-quick-1']))], 'the words gone').toEqual([room, still(2)])
  /* (the ✕ asks "Discard what you typed?" at one change since his D4992) */
  await press(tid('event-cancel')); await press(tid('discard-go')); await expect(tid(WIN)).toHaveCount(0)
  await opens(page, tid('event-0-2026-01-13'))
  expect(await gap(page), 'opened afresh').toBe(0)
})
test('D4747: the calendar up and room for it, a small space stands above Save before any words, and they cover no date', async ({ page }) => {
  if (isPhone()) await page.setViewportSize({ width: 402, height: 874 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-20')); await press(tid(PH)); await press(tid('event-scope-range'))
  await expect(tid('event-outofdate')).toHaveCount(0)
  expect(await gap(page)).toBe(isPhone() ? 42 : 26)
  await press(tid(TUE)); await expect(tid('event-outofdate')).toHaveText(ONE)
  const last = ['event-day-2026-01-26', 'event-day-2026-01-31']
  expect(await seen(page, last)).toEqual(all(last))
})
/* an iPhone's button does not take the keys: Name stays the box typed in while he picks dates, so each is pressed here without taking them */
test('D2030: the keys up and Name still the box typed in: no press on a date, a preset or a button brings the window back to it', async ({ page }) => {
  test.skip(!isPhone(), 'a phone\'s keys')
  await page.addInitScript(keysReady)
  await page.setViewportSize({ width: 402, height: 700 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-20')); await press(tid('event-other')); await tid('event-text').focus(); await keysTo(page, 380)
  await page.keyboard.type('Polling'); await tid('event-scope-range').evaluate(e => (e as HTMLElement).click())
  await swipeTo(page, 9999)
  const at = () => page.evaluate(id => Math.round(document.querySelector(`[data-testid="${id}"]`)!.scrollTop), WIN), his = await at()
  expect(his).toBeGreaterThan(60)
  for (const id of ['event-day-2026-01-27', 'event-day-2026-01-29', TUE, WED, 'event-mode-repeat', 'event-mode-merge']) {
    await tid(id).evaluate(e => (e as HTMLElement).click()); await page.waitForTimeout(80)
    expect([await at(), await page.evaluate(() => (document.activeElement as HTMLElement).dataset.testid)], id).toEqual([his, 'event-text'])
  }
  /* the presets, which bring the green words and take the Kinds away: from a place the shorter form still reaches */
  await swipeTo(page, 150); expect([await at(), await seen(page, ['event-text'])]).toEqual([150, ['event-text: hidden']])
  for (const id of [PH, 'event-quick-1', PH]) {
    await tid(id).evaluate(e => (e as HTMLElement).click()); await page.waitForTimeout(80)
    expect([await at(), await page.evaluate(() => (document.activeElement as HTMLElement).dataset.testid), await tid('event-outofdate').count()], id).toEqual([150, 'event-text', id === PH ? 1 : 0])
    await expect(tid(id)).toHaveAttribute('aria-pressed', 'true')
  }
  await expect(tid('event-outofdate')).toBeVisible()
})

/* the walk's (31 Dec 26), seen to fail first: with no date written yet the title strip stood 12 px taller, and the first date picked slid every date up */
test('a new event from the Events list: the first date picked moves no date', async ({ page }) => {
  await ready(page)
  const tid = tidOf(page)
  await press(tid('settings-open')); await stands(page); await press(tid('settings-events')); await stands(page); await opens(page, tid('events-add')); await press(tid(PH))
  const days = page.locator(`[data-testid="${WIN}"] [data-testid^="event-day-"]:enabled`), at = () => days.evaluateAll(l => l.map(e => Math.round(e.getBoundingClientRect().top)))
  const was = await at()
  await press(days.nth(1))
  await expect(page.locator(`[data-testid="${WIN}"] .bidsheet-hd .dt`)).toHaveText(/\d/)
  expect(await at()).toEqual(was)
})

/* the designers' two finds in the code (30 Dec 26), each seen to fail first */
test('"Not saved" up, which holds the window shorter: the calendar put away again, Save is still at its foot', async ({ page }) => {
  await page.setViewportSize(isPhone() ? { width: 402, height: 700 } : { width: 1536, height: 600 })
  await ready(page)
  const tid = tidOf(page)
  /* storage refuses, as save-note.spec.ts makes it, and a change is made */
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('test: forced', 'QuotaExceededError') } })
  await opens(page, tid('event-0-2026-01-27')); await press(tid(PH)); await press(tid('event-apply'))
  await expect(page.locator('.savestat.failed')).toContainText('Not saved')
  await opens(page, tid('event-0-2026-01-20')); await press(tid(PH))
  /* from Save's foot to the window's: the buttons' own margin and the window's edge */
  const under = () => page.evaluate(id => Math.round(document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().bottom - document.querySelector('[data-testid="event-apply"]')!.getBoundingClientRect().bottom), WIN)
  const was = await under(), at = await tops(page, ['event-apply'])
  for (const id of ['event-scope-range', 'event-scope-day', 'event-scope-range', 'event-scope-day']) {
    await press(tid(id))
    await expect.poll(under, { message: id }).toBe(was)
    expect(moved(at, await tops(page, ['event-apply'])), id).toEqual([0])
  }
})

test('a swipe, or a wheel, begun on the green words slides the form under them, and picks and saves nothing', async ({ page }) => {
  await page.setViewportSize(isPhone() ? { width: 402, height: 700 } : { width: 1536, height: 600 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-20')); await press(tid(PH)); await press(tid('event-scope-range')); await press(tid(TUE))
  await expect(tid('event-outofdate')).toHaveText(ONE)
  await swipeTo(page, 0)
  const b = (await tid('event-outofdate').boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2
  if (isPhone()) {
    const cdp = await page.context().newCDPSession(page), touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at })
    await touch('touchStart', [{ x, y }])
    for (let k = 1; k <= 12; k++) await touch('touchMove', [{ x, y: y - 10 * k }])
    await touch('touchEnd', [])
  } else { await page.mouse.move(x, y); await page.mouse.wheel(0, 120) }
  await expect.poll(() => page.evaluate(id => document.querySelector(`[data-testid="${id}"]`)!.scrollTop, WIN)).toBeGreaterThan(60)
  await expect(tid('event-outofdate'), 'the same day picked, the window still open').toHaveText(ONE)
})

test('the keyboard: Tab on to Save slides nothing; back up, each box it reaches is clear of the foot and the title strip', async ({ page }) => {
  test.skip(isPhone(), 'a computer\'s keyboard')
  await page.setViewportSize({ width: 1440, height: 560 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-13')); await press(tid(PH)); await press(tid('event-scope-range')); await swipeTo(page, 0)
  const at = await tops(page, ['event-text'])
  await tid('event-apply').focus()
  expect(moved(at, await tops(page, ['event-text'])), 'the keys on Save').toEqual([0])
  for (const id of ['event-day-2026-01-13', 'event-scope-day', PH]) {
    await tid(id).focus()
    expect(await seen(page, [id])).toEqual(all([id]))
  }
})

/* the two buttons are two elements, so the keys no longer stay by themselves (a blind read, 31 Dec 26; seen to fail first) */
test('"Edit presets" by the keys: they stand on "‹", and back on "Edit presets" after it or after Done', async ({ page }) => {
  test.skip(isPhone(), 'a computer\'s keys')
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-20'))
  for (const back of ['types-back', 'types-done']) {
    await tid('event-edit-types').focus(); await page.keyboard.press('Enter')
    await expect(tid('types-back')).toBeFocused()
    await tid(back).focus(); await page.keyboard.press('Enter')
    await expect(tid('event-edit-types'), back).toBeFocused()
  }
  /* "‹" by the mouse, its question answered by the keys: the answer is the press that counts */
  await tid('event-edit-types').click(); await tid('evtype-add-name').fill('Stand-down'); await tid('evtype-add-short').fill('SD')
  await tid('types-back').click()
  const discard = page.locator('.askcard').getByRole('button', { name: /^Discard/ })
  await discard.focus(); await page.keyboard.press('Enter')
  await expect(tid('event-edit-types'), 'Discard by the keys').toBeFocused()
  await page.keyboard.press('Enter'); await tid('evtype-add-name').fill('Stand-down'); await tid('evtype-add-short').fill('SD')
  await tid('types-back').focus(); await page.keyboard.press('Enter'); await discard.click()
  await expect(tid('event-edit-types')).toBeVisible()
  await expect(tid('event-edit-types'), 'Discard by the mouse').not.toBeFocused()
})
/* main's calendar keys (ui/sight.ts) meet this window's foot: both blind reads found the arrows going on behind it */
test('the arrow keys in the calendar of a low window: every date they reach is clear of the words, the foot and the title, and Enter takes the one seen', async ({ page }) => {
  test.skip(isPhone(), 'a computer\'s keys')
  await page.setViewportSize({ width: 1440, height: 440 })
  await ready(page)
  const tid = tidOf(page)
  await opens(page, tid('event-0-2026-01-13')); await press(tid(PH)); await press(tid('event-scope-range'))
  await expect(tid('event-outofdate')).toHaveText(ONE)
  await tid(TUE).focus()
  for (const [key, day] of [['ArrowDown', 20], ['ArrowDown', 27], ['ArrowUp', 20], ['ArrowUp', 13], ['ArrowUp', 6], ['ArrowDown', 13], ['ArrowDown', 20]] as const) {
    await page.keyboard.press(key)
    const id = `event-day-2026-01-${String(day).padStart(2, '0')}`
    expect([await page.evaluate(() => (document.activeElement as HTMLElement).dataset.testid), await seen(page, [id])], `${key} to ${day}`).toEqual([id, all([id])])
  }
  await page.keyboard.press('Enter')
  await expect(page.locator(`[data-testid="${WIN}"] .bidsheet-hd .dt`)).toContainText('20 Jan 26')
})

/* THE BAR'S ROOM (29 Dec 26, chat 652): it came with the calendar or with the words and slid Save and the Name box's edge 15 px to the left; test browsers hide it */
test('a computer whose scroll bar takes room: no box, date or button moves sideways as the calendar or the words bring the bar', async ({ baseURL }) => {
  test.skip(isPhone(), 'a phone\'s bars float')
  const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] })
  try {
    for (const [width, height] of [[1536, 700], [1536, 600], [500, 700]] as const) {
      const ctx = await browser.newContext({ baseURL, viewport: { width, height } }), page = await ctx.newPage()
      await ready(page)
      const tid = tidOf(page)
      await opens(page, tid('event-0-2026-01-14')); await tid(PH).click()
      const sides = (ids: string[]) => page.evaluate(ids => ids.flatMap(id => { const b = document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect(); return [b.left, b.right] }), ids)
      const win = () => page.evaluate(id => { const w = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!; return { scrolls: w.scrollHeight > w.clientHeight, sideways: w.scrollWidth - w.clientWidth } }, WIN)
      const ids = ['event-text', 'event-short', 'event-apply'], at = await sides(ids)
      expect(await win(), `${width} x ${height}: no bar yet`).toEqual({ scrolls: false, sideways: 0 })
      await tid('event-scope-range').click()
      expect(moved(at, await sides(ids)), `${width} x ${height}: the calendar`).toEqual(still(6))
      const cal = await sides([...ids, TUE]); await tid(TUE).click(); await expect(tid('event-outofdate')).toBeVisible()
      expect(moved(cal, await sides([...ids, TUE])), `${width} x ${height}: the words`).toEqual(still(8))
      expect(await win(), `${width} x ${height}, the premise: it scrolls now, and never sideways`).toEqual({ scrolls: true, sideways: 0 })
      await ctx.close()
    }
  } finally { await browser.close() }
})
/* THE CARD AT "Move…" HOLDS ANY NAME (his D4994; the walk of 2 Jan 27): a name of 40 letters with no space ran out of the card, over the On grid box on a
   computer and cut off at a phone's edge. Every letter and the closing quote inside the card, on his phone's width and the narrowest */
test('D4994: a name of 40 wide letters with no space breaks inside the card at "Move…", none of it past the card\'s edge', async ({ page }) => {
  const tid = tidOf(page), LONG = 'W'.repeat(40)
  await ready(page)
  await opens(page, tid('event-0-2026-01-20')); await press(tid('event-other')); await tid('event-text').fill(LONG); await press(tid('event-tag-work')); await press(tid('event-apply'))
  await expect(tid(WIN)).toHaveCount(0)
  await press(tid('event-0-2026-01-20')); await stands(page); await opens(page, tid('event-peek-edit'))
  await tid('event-text').fill('Camp'); await press(tid('event-move'))
  await expect(tid('event-move-ask')).toBeVisible()
  const past = () => page.evaluate(() => {
    const card = document.querySelector<HTMLElement>('[data-testid="event-move-ask"]')!, q = card.querySelector<HTMLElement>('.askcard-q')!, c = card.getBoundingClientRect()
    const words = document.createRange(); words.selectNodeContents(q)
    const lines = [...words.getClientRects()]
    return { said: q.textContent, out: lines.filter(r => r.left < c.left || r.right > c.right).length, lines: lines.length }
  })
  for (const width of isPhone() ? [402, 320] : [page.viewportSize()!.width]) {
    await page.setViewportSize({ width, height: page.viewportSize()!.height })
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
    const now = await past()
    expect(now.said).toContain(`“${LONG}”`)
    expect(now.out, `${width} wide: lines of the question past the card`).toBe(0)
  }
})
