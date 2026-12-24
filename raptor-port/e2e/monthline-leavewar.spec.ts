/* THE LINE WHERE EACH MONTH STARTS ON THE LEAVE WAR GRID (his D3022, D3024 — drawing E; [LW-MONTH-EDGES], 23 Dec 26).
   Only a real browser draws it, so it is read off the PICTURE here: a cyan line 2px wide at the left edge of every month's
   first day, down the grid and through the date row, pinned or not, and on no other day; in a month drawn late, at every
   zoom and at the join with the months not drawn yet; never over a pinned column; and no day box a hair wider for it.
   Runs on the phone and the desktop (the lw-phone and lw-desktop projects). */
import { expect, test, type Page } from '@playwright/test'
import { expectPinned, gridAtRest, openLeaveWar, openManning, openMonths } from './app'

const isPhone = () => test.info().project.name === 'lw-phone'
const iso = (m: number, d = '01') => `2026-${String(m).padStart(2, '0')}-${d}`
/* the Ctrl+scroll that takes 1.4 back to 1 (pinchzoom.ts WHEEL_RATE) */
const BACK = Math.log(1.4) / 0.002
const NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/* where month starts stand on the screen now (the dates' own headings), past the pinned columns; and the band's sides */
const starts = (page: Page) => page.evaluate(() => {
  const wrap = document.querySelector('.mx-wrap')!.getBoundingClientRect()
  const from = Math.ceil(document.querySelector('[data-testid="counter-head"]')!.getBoundingClientRect().right)
  const to = Math.floor(Math.min(wrap.right, innerWidth))
  const at = [...document.querySelectorAll<HTMLElement>('.mx-wrap > table.mx .mxhead th.day[data-d]')]
    .filter(th => th.dataset.d!.endsWith('-01') && th.dataset.d !== '2026-01-01').map(th => th.getBoundingClientRect().left)
  const ph = document.querySelector('.mx-wrap > table.mx .mxhead th.lwph-r')
  if (ph) at.push(ph.getBoundingClientRect().left)
  return { from, to, at }
})

/* the cyan lines painted across one row of the picture at `y`: each one's left edge and width, in the page's own px */
async function painted(page: Page, y: number, from: number, to: number) {
  const png = await page.screenshot({ clip: { x: from, y, width: to - from, height: 1 } })
  return page.evaluate(async ({ src, from, width }) => {
    const img = new Image(); img.src = src; await img.decode()
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    const g = c.getContext('2d')!; g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, c.width, 1).data, k = c.width / width
    const out: { x: number; w: number }[] = []
    let s = -1
    for (let x = 0; x <= c.width; x++) {
      const i = x * 4, on = x < c.width && d[i + 2]! - d[i]! > 70 && d[i + 1]! - d[i]! > 45
      if (on && s < 0) s = x
      if (!on && s >= 0) { out.push({ x: from + s / k, w: (x - s) / k }); s = -1 }
    }
    return out
  }, { src: 'data:image/png;base64,' + png.toString('base64'), from, width: to - from })
}

/* the picture agrees with the dates at this height: a line on every month start in view, on its left edge, 2px wide, and
   none anywhere else. A line half under the names or half off the end may show or not. */
async function linesAt(page: Page, y: number, what: string) {
  const s = await starts(page)
  const got = await painted(page, y, s.from, s.to), at = s.at.filter(x => x > s.from + 3 && x < s.to - 6)
  const said = `painted ${JSON.stringify(got)}, month starts ${JSON.stringify(s)}`
  for (const x of at) {
    const l = got.filter(g => Math.abs(g.x - x) <= 1)
    expect(l.length, `${what}: one line on the first day's left edge — ${said}`).toBe(1)
    expect(Math.abs(l[0]!.w - 2), `${what}: 2px wide — ${said}`).toBeLessThanOrEqual(0.7)
  }
  expect(got.filter(g => !s.at.some(x => Math.abs(g.x - x) <= 3)), `${what}: no line on any other day — ${said}`).toEqual([])
  return at.length
}

/* the middle of a group heading's empty part, brought into view: no day box and no leave there, so only the line can show */
const headingY = async (page: Page) => {
  const h = page.locator('.mx-wrap tr.grp td.grpfill').nth(1)
  await h.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.6))
  return h.evaluate(el => { const r = el.getBoundingClientRect(); return Math.round(r.top + r.height / 2) })
}
/* a month's start a third of the way across what shows, so its line is in open view */
async function toMonth(page: Page, m: number) {
  await page.locator(`[data-testid="month-${NAMES[m - 1]}"]`).click()
  await gridAtRest(page, iso(m))
  await page.evaluate(d => {
    const wrap = document.querySelector<HTMLElement>('.mx-wrap')!
    wrap.scrollLeft -= (wrap.clientWidth - 110) / 3
    return d
  }, iso(m))
  await gridAtRest(page, iso(m))
  await page.mouse.move(2, 2)
}

/* WITH APRIL IN VIEW, NO MONTH IS LEFT TO COME OR GO (24 Dec 26). The grid draws and drops the months off the screen one at
   a time, each when the browser is next idle (up to half a second), and holds every date on the screen still while it does
   (Matrix.tsx, the fill engine) — so gridAtRest, which watches one date there, cannot tell. A test that reads every date
   twice then met January in one read and not in the other: on a phone it was dropped in between, on a desktop drawn. A
   phone ends with March to July, and February if it was drawn already; a desktop with the whole year. */
async function aprilMonthsDrawn(page: Page) {
  const heads = '.mx-wrap > table.mx .mxhead th', day = (d: string) => page.locator(`${heads}.day[data-d="${d}"]`)
  if (!isPhone()) return expect(page.locator(`${heads}.lwph`), 'the whole year is drawn').toHaveCount(0, { timeout: 20000 })
  await expect(day('2026-07-31'), 'three months ahead are drawn').toHaveCount(1, { timeout: 20000 })
  await expect(day('2026-03-01'), 'the month before is drawn').toHaveCount(1, { timeout: 20000 })
  await expect(day('2026-01-31'), 'January, too far back, is dropped').toHaveCount(0, { timeout: 20000 })
}

/* every line runs from the date row's top to the grid's foot, as it stands now */
async function whole(page: Page, what: string) {
  const b = await page.evaluate(() => {
    const l = document.querySelector('[data-testid="month-lines"]')!.getBoundingClientRect(), t = document.querySelector('.mx-wrap > table.mx')!
    const h = t.querySelector('.mxhead')!.getBoundingClientRect()
    return { top: l.top - h.top, foot: l.bottom - t.getBoundingClientRect().bottom }
  })
  expect(Math.abs(b.top), `${what}: from the date row's top`).toBeLessThan(1)
  expect(Math.abs(b.foot), `${what}: to the grid's foot`).toBeLessThan(1)
}
/* the lines as they are drawn: each one's left edge on the screen, those under the names left out */
const drawn = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-testid="month-lines"] > *')]
  .filter(l => getComputedStyle(l).visibility === 'visible').map(l => l.getBoundingClientRect().left))
/* the drawn months' first days and the join, on the screen */
const edges = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.mx-wrap > table.mx .mxhead th.day[data-d$="-01"], .mx-wrap > table.mx .mxhead th.lwph-r')]
  .filter(h => h.dataset.d !== '2026-01-01').map(h => h.getBoundingClientRect().left))
/* two fingers about the point (x, 480), `d` apart */
async function fingers(page: Page, x = 300) {
  const cdp = await page.context().newCDPSession(page)
  return (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', d = 0) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x: x - d / 2, y: 480, id: 1 }, { x: x + d / 2, y: 480, id: 2 }],
  })
}
/* one Ctrl+scroll over the grid, and its zoom laid out */
async function ctrlScroll(page: Page, dy: number) {
  await page.keyboard.down('Control')
  await page.mouse.wheel(0, dy)
  await page.waitForFunction(() => !!document.querySelector('#page-leavewar .lw-pinching'))
  await page.keyboard.up('Control')
  await page.waitForFunction(() => !document.querySelector('#page-leavewar .lw-pinching'))
}

test.beforeEach(async ({ page }) => { await openLeaveWar(page, 'a') })

test('every month after the first has the line at its first day, no other day has one, in a month drawn late too (D3024)', async ({ page }) => {
  let seen = 0
  for (const m of [12, 2, 9, 3, 4, 5, 6, 7, 8, 10, 11]) {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one month after another, on the one screen
    await toMonth(page, m)
    // eslint-disable-next-line react-doctor/async-await-in-loop -- as above
    seen += await linesAt(page, await headingY(page), NAMES[m - 1]!)
    // eslint-disable-next-line react-doctor/async-await-in-loop -- as above: back up to the month buttons
    await page.evaluate(() => window.scrollTo(0, 0))
  }
  expect(seen, 'each of the eleven was in view').toBeGreaterThanOrEqual(11)
  await page.locator('[data-testid="month-JAN"]').click()
  await gridAtRest(page, iso(1))
  const s = await starts(page)
  expect((await painted(page, await headingY(page), s.from, s.to)).filter(l => l.x < s.from + 20), "the period's first month has none").toEqual([])
})

test('the line runs from the date row to the last man, and stands in the date row pinned under the bar (D3024, D1257)', async ({ page }) => {
  await toMonth(page, 5)
  await expect(page.locator('[data-testid="month-lines"]')).toHaveCount(1)
  await whole(page, 'as opened')
  const dates = await page.evaluate(() => { const r = document.querySelector('.mx-wrap .mxhead')!.getBoundingClientRect(); return { top: r.top, h: r.height } })
  expect(await linesAt(page, Math.round(dates.top + 3), 'the date row')).toBeGreaterThan(0)
  /* rows come and go: the Manning rows opened, a group folded */
  await openManning(page)
  await whole(page, 'with the Manning rows open')
  /* pressed where it stands: on a phone the names' copy covers it, and a real click would first slide the grid to it */
  await page.locator('[data-testid^="groupfold-"]').first().dispatchEvent('click')
  await whole(page, 'with a group folded')
  await page.evaluate(() => window.scrollBy(0, document.querySelector('.mx-wrap .mxhead')!.getBoundingClientRect().bottom + 60))
  await expectPinned(page, 'sticky-head', true)
  /* just above the row's foot, under its words (a month's name is cyan too) */
  const foot = await page.evaluate(() => document.querySelector('[data-testid="sticky-head"] .mxhead')!.getBoundingClientRect().bottom)
  expect(await linesAt(page, Math.floor(foot - 4), 'the pinned date row')).toBeGreaterThan(0)
})

test('the line keeps its place and its 2px at another zoom (D3024, D1284)', async ({ page }) => {
  test.skip(isPhone(), 'the phone opens at 0.8, which the first test reads; Ctrl+scroll is the desktop zoom')
  await toMonth(page, 6)
  for (const dy of [120, 120, -400]) {
    const c = (await page.locator(`[data-testid="head-${iso(6)}"]`).boundingBox())!
    await page.mouse.move(c.x + 40, c.y + 160)
    await page.keyboard.down('Control')
    await page.mouse.wheel(0, dy)
    await page.keyboard.up('Control')
    await page.waitForFunction(() => !document.querySelector('#page-leavewar .lw-pinching'))
    await gridAtRest(page, iso(6))
    await page.mouse.move(2, 2)
    const y = await headingY(page)
    const zoom = await page.evaluate(() => getComputedStyle(document.querySelector('.mx-wrap > table.mx')!).zoom)
    expect(await linesAt(page, y, `at zoom ${zoom}`)).toBeGreaterThan(0)
    await page.evaluate(() => window.scrollTo(0, 0))
  }
})

test('where the months not drawn yet begin there is one line, where the next month will start (D3024)', async ({ page }) => {
  test.skip(!isPhone(), 'a desktop draws the whole year; a phone keeps a window of months')
  await toMonth(page, 3)
  await expect(page.locator('[data-testid="month-lines"]')).toHaveCount(1)
  const lines = await drawn(page)
  const at = await page.evaluate(() => {
    const names = document.querySelector('[data-testid="counter-head"]')!.getBoundingClientRect().right
    const heads = [...document.querySelectorAll<HTMLElement>('.mx-wrap .mxhead th.day[data-d$="-01"]')].filter(h => h.dataset.d !== '2026-01-01').map(h => h.getBoundingClientRect().left).filter(x => x > names)
    return { heads, join: document.querySelector('.mx-wrap .mxhead th.lwph-r')!.getBoundingClientRect().left }
  })
  expect(lines.length, 'the drawn months not under the names, and the join, each once').toBe(at.heads.length + 1)
  for (const [i, x] of [...at.heads, at.join].entries()) expect(Math.abs(lines[i]! - x)).toBeLessThanOrEqual(1)
})

test('a line standing past the end of the grid adds nothing to how far it scrolls (D3024, D672)', async ({ page }) => {
  /* as one does for a moment each time the grid is drawn narrower: the lines are placed after the months (Matrix.tsx placeMonthLines) */
  await toMonth(page, 12)
  const w = await page.evaluate(() => {
    const wrap = document.querySelector<HTMLElement>('.mx-wrap')!, line = document.querySelector<HTMLElement>('[data-testid="month-lines"] > :last-child')!
    const before = wrap.scrollWidth
    line.style.transform = `translateX(${before + 500}px)`
    return { before, after: wrap.scrollWidth }
  })
  expect(w.after).toBe(w.before)
})

test('the line adds nothing to a day box and never shows on a pinned column (D3024, D1518)', async ({ page }) => {
  await toMonth(page, 4)
  await expect(page.locator('[data-testid="month-lines"]')).toHaveCount(1)
  const sizes = () => page.evaluate(() => {
    const row = document.querySelector('[data-testid="row-slipway"]')!
    return [...document.querySelectorAll('.mx-wrap .mxhead th'), ...row.children].map(c => { const r = c.getBoundingClientRect(); return `${r.left.toFixed(2)} ${r.width.toFixed(2)} ${r.height.toFixed(2)}` })
  })
  await headingY(page)
  /* 1 April a little under the names: its line would lie across them */
  await page.evaluate(d => {
    const wrap = document.querySelector<HTMLElement>('.mx-wrap')!, th = document.querySelector(`[data-testid="head-${d}"]`)!
    wrap.scrollLeft += th.getBoundingClientRect().left - wrap.getBoundingClientRect().left - 60
  }, iso(4))
  await aprilMonthsDrawn(page)
  await gridAtRest(page, iso(4))
  const names = await page.evaluate(() => {
    const w = document.querySelector('.mx-wrap')!.getBoundingClientRect(), bar = document.querySelector('[data-testid="sticky-head"]')!.getBoundingClientRect()
    const b = document.querySelector('.mxfixed-frozen')?.getBoundingClientRect() ?? document.querySelector('[data-testid="counter-head"]')!.getBoundingClientRect()
    return { x: w.left, y: bar.top, width: b.right - w.left - 1, height: innerHeight - bar.top - 40 }
  })
  const withLine = { sizes: await sizes(), names: (await page.screenshot({ clip: names })).toString('base64') }
  await page.addStyleTag({ content: '.lw-monthlines { display: none !important } .mxhead th::before { display: none !important }' })
  expect(await sizes(), 'every date and every day of a row, the same place and size').toEqual(withLine.sizes)
  expect((await page.screenshot({ clip: names })).toString('base64') === withLine.names, 'the pinned names and figures, the same picture').toBe(true)
})

test('while two fingers stretch the grid the line stays on its day, and is never drawn over the names (D3024, D1287, D1518)', async ({ page }) => {
  test.skip(!isPhone(), 'two fingers')
  await openManning(page)
  await toMonth(page, 6)
  const touch = await fingers(page)
  const names = () => page.evaluate(() => {
    const w = document.querySelector('.mx-wrap')!.getBoundingClientRect(), b = document.querySelector('[data-testid="counter-head"]')!.getBoundingClientRect()
    return { clip: { x: w.left, y: b.top + 3, width: Math.floor(b.right - w.left) - 1, height: innerHeight - b.top - 30 }, edge: b.right, x: document.querySelector('[data-testid="head-2026-06-01"]')!.getBoundingClientRect().left }
  })
  await touch('touchStart', 60)
  await touch('touchMove', 66)
  await touch('touchMove', 70)
  await expect(page.locator('#page-leavewar .lw-pinching').first()).toBeAttached()
  /* first in open view: the line is there, on 1 June, as wide as the stretch makes it, and no other day has one */
  const open = await names()
  expect(open.x, '1 June is still clear of the names').toBeGreaterThan(open.edge + 6)
  const y = await page.evaluate(() => { const r = [...document.querySelectorAll('.mx-wrap tr.grp td.grpfill')].map(h => h.getBoundingClientRect()).find(q => q.top > innerHeight / 2 && q.bottom < innerHeight - 30)!; return Math.round(r.top + r.height / 2) })
  const got = await painted(page, y, Math.ceil(open.edge), page.viewportSize()!.width)
  expect(got.length, `one line while the fingers are down — ${JSON.stringify(got)}, 1 June at ${open.x}`).toBe(1)
  expect(Math.abs(got[0]!.x - open.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(got[0]!.w - 2 * 70 / 60)).toBeLessThanOrEqual(0.7)
  for (const d of [80, 100, 120, 140]) {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one finger step after another
    await touch('touchMove', d)
  }
  const at = await names()
  expect(at.x, 'the stretch carried 1 June under the names').toBeLessThan(at.edge - 4)
  const withLines = (await page.screenshot({ clip: at.clip })).toString('base64')
  await page.addStyleTag({ content: '.lw-monthlines { display: none !important }' })
  expect((await page.screenshot({ clip: at.clip })).toString('base64') === withLines, 'the names, the same picture with no lines at all').toBe(true)
  await touch('touchEnd')
})

/* THE COST (the code read of 23 Dec 26): the lines were one element's shadows, so it painted nearly the whole grid, all of it
   again each time a line passed the names; and a pinch measured two boxes a frame, which it must never do (D991). */
test('each line is a 2px box of its own: only the one passing the names is written, and a pinch measures nothing (D3024, D991)', async ({ page }) => {
  test.skip(!isPhone(), 'two fingers, and a slide under the names')
  await toMonth(page, 6)
  const each = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-testid="month-lines"]')!
    return { shadow: getComputedStyle(el).boxShadow, wide: [...el.children].map(l => l.getBoundingClientRect().width) }
  })
  expect(each.shadow, 'no shadow standing for lines').toBe('none')
  expect(each.wide.length).toBe((await edges(page)).length)
  for (const w of each.wide) expect(w).toBeCloseTo(2, 1)
  /* 1 June slid under the names: one line written, the rest and the overlay left alone */
  const written = await page.evaluate(async () => {
    const el = document.querySelector<HTMLElement>('[data-testid="month-lines"]')!, wrap = document.querySelector<HTMLElement>('.mx-wrap')!
    const hit = new Set<Node>()
    const mo = new MutationObserver(l => { for (const m of l) hit.add(m.target) })
    mo.observe(el, { attributes: true, childList: true, subtree: true })
    for (let i = 0; i < 12; i++) { wrap.scrollLeft += 10; await new Promise(r => requestAnimationFrame(() => r(null))) }
    mo.disconnect()
    return { lines: [...el.children].filter(c => hit.has(c)).length, overlay: hit.has(el) }
  })
  expect(written, 'one line, once').toEqual({ lines: 1, overlay: false })
  await gridAtRest(page, iso(6))
  /* and in a pinch neither the overlay nor the names are measured while the fingers move */
  const touch = await fingers(page)
  await touch('touchStart', 60)
  await touch('touchMove', 64)
  await page.evaluate(() => {
    const w = window as any, real = Element.prototype.getBoundingClientRect
    w.__measured = 0
    Element.prototype.getBoundingClientRect = function (this: Element) { if (this.matches('.lw-monthlines, .lw-monthlines *, th.bal')) w.__measured++; return real.call(this) }
  })
  for (const d of [70, 76, 82, 88, 94, 100]) {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one finger step, then the frame it is drawn in
    await touch('touchMove', d)
    // eslint-disable-next-line react-doctor/async-await-in-loop -- as above
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => r(null))))
  }
  expect(await page.evaluate(() => (window as any).__measured), 'boxes measured while the fingers moved').toBe(0)
  await touch('touchEnd')
})

/* A PLACING IN THE MIDDLE OF A PINCH measured stretched dates, and a pinch that ended at the zoom it began at measured nothing
   again, so every line, and the open-dates outline, stood off its day until the next change. */
for (const how of ['touchEnd', 'touchCancel'] as const) {
  test(`a change or a resize while the fingers are down leaves every line, and the outline, on its day at the ${how === 'touchEnd' ? 'lift' : 'cancel'} (D3024, D1177)`, async ({ page }) => {
    test.skip(!isPhone(), 'two fingers')
    await openMonths(page, ['2026-06'])
    await toMonth(page, 6)
    const outline = () => page.evaluate(() => {
      const b = document.querySelector('[data-testid="bid-box"]')!.getBoundingClientRect()
      return { left: b.left - document.querySelector('[data-testid="head-2026-06-01"]')!.getBoundingClientRect().left, right: b.right - document.querySelector('[data-testid="head-2026-06-30"]')!.getBoundingClientRect().right }
    })
    const was = await outline()
    const touch = await fingers(page)
    await touch('touchStart', 60)
    for (const d of [70, 84]) {
      // eslint-disable-next-line react-doctor/async-await-in-loop -- one finger step after another
      await touch('touchMove', d)
    }
    const before = (await drawn(page)).length
    await page.evaluate(() => { window.dispatchEvent(new Event('resize')); (window as any).lwSetCell('slipway', '2026-06-10', 'LL') })
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))))
    expect.soft((await drawn(page)).length, 'the lines stay drawn').toBe(before)
    for (const d of [70, 60]) {
      // eslint-disable-next-line react-doctor/async-await-in-loop -- as above, back to the zoom it began at
      await touch('touchMove', d)
    }
    await touch(how)
    await page.waitForFunction(() => !document.querySelector('#page-leavewar .lw-pinching'))
    const names = await page.evaluate(() => document.querySelector('[data-testid="counter-head"]')!.getBoundingClientRect().right)
    const want = (await edges(page)).filter(x => x > names), got = await drawn(page)
    expect.soft(got.length, `a line for each — ${JSON.stringify({ got, want })}`).toBe(want.length)
    for (const [n, x] of want.entries()) expect.soft(Math.abs(got[n]! - x), `line ${n} — ${JSON.stringify({ got, want })}`).toBeLessThanOrEqual(1)
    const now = await outline()
    expect.soft(Math.abs(now.left - was.left), 'the outline, its left').toBeLessThanOrEqual(1)
    expect.soft(Math.abs(now.right - was.right), 'the outline, its right').toBeLessThanOrEqual(1)
    await whole(page, 'after the pinch')
  })
}

/* THE MONTH BUTTONS' ROW TAKES ITS HEIGHT A MOMENT AFTER A ZOOM (the walk of 23 Dec 26): the lines and the outline were placed
   before that and never again, so at a new zoom they stood up to 52px off the date row and the grid's foot, on a phone and a
   desktop. Read straight after each zoom settles, nothing scrolled. */
test('at every new zoom the line and the outline run from the date row to the last man, as soon as it settles (D3024, D1177, D1284)', async ({ page }) => {
  await openMonths(page, ['2026-06'])
  await toMonth(page, 6)
  if (!isPhone()) await expect(page.locator('.mx-wrap > table.mx .mxhead th.lwph')).toHaveCount(0, { timeout: 20000 })
  const sits = async (what: string) => {
    const at = await page.evaluate(() => {
      const t = document.querySelector('.mx-wrap > table.mx')!, h = t.querySelector('.mxhead')!.getBoundingClientRect().top, foot = t.getBoundingClientRect().bottom
      const off = (q: string) => { const r = document.querySelector(q)!.getBoundingClientRect(); return [r.top - h, r.bottom - foot] }
      return { zoom: +getComputedStyle(t).zoom, off: { line: off('[data-testid="month-lines"]'), outline: off('[data-testid="bid-box"]') } }
    })
    for (const [who, [top, foot]] of Object.entries(at.off) as [string, [number, number]][]) {
      expect.soft(Math.abs(top), `${what}, zoom ${at.zoom}: the ${who} from the date row's top, off by ${top}`).toBeLessThanOrEqual(1)
      expect.soft(Math.abs(foot), `${what}, zoom ${at.zoom}: the ${who} to the grid's foot, off by ${foot}`).toBeLessThanOrEqual(1)
    }
    return at.zoom
  }
  const seen = [await sits('as opened')]
  if (isPhone()) {
    const touch = await fingers(page, 195)
    /* out by steps to the furthest, in by steps to the nearest, and out and in all the way at once */
    for (const [from, to] of [[300, 240], [300, 230], [300, 200], [100, 160], [100, 170], [100, 200], [330, 60], [60, 330]] as const) {
      // eslint-disable-next-line react-doctor/async-await-in-loop -- one pinch after another
      await touch('touchStart', from)
      for (let n = 1; n <= 4; n++) {
        // eslint-disable-next-line react-doctor/async-await-in-loop -- one finger step after another
        await touch('touchMove', from + (to - from) * n / 4)
      }
      await touch('touchEnd')
      await page.waitForFunction(() => !document.querySelector('#page-leavewar .lw-pinching'))
      seen.push(await sits(`fingers ${from} to ${to}`))
    }
  } else {
    const c = (await page.locator(`[data-testid="head-${iso(6)}"]`).boundingBox())!
    await page.mouse.move(c.x + 40, c.y + 160)
    for (const dy of [60, 60, 120, 800, -60, -120, -1600, BACK, -1600, 1600]) {
      // eslint-disable-next-line react-doctor/async-await-in-loop -- one zoom after another
      await ctrlScroll(page, dy)
      // eslint-disable-next-line react-doctor/async-await-in-loop -- as above
      seen.push(await sits(`Ctrl+scroll ${Math.round(dy)}`))
    }
  }
  expect(Math.max(...seen), 'all the way in').toBeCloseTo(1.4, 2)
  expect(Math.min(...seen), 'and all the way out').toBeLessThan(0.6)
})

/* THE PAGE LEFT IN THE MIDDLE OF A ZOOM (the design of 23 Dec 26, its part 2): a Ctrl+scroll is laid out a moment after its last
   notch, and by then Quals is up and the grid cannot be measured. Coming back puts the lines and the outline on their dates. */
test('the page left for Quals before a zoom has settled: back on it every line, and the outline, stand on their dates (D3024, D1177)', async ({ page }) => {
  test.skip(isPhone(), 'Ctrl+scroll is the desktop zoom')
  const yearDrawn = () => expect(page.locator('.mx-wrap > table.mx .mxhead th.lwph')).toHaveCount(0, { timeout: 20000 })
  await openMonths(page, ['2026-06'])
  await toMonth(page, 6)
  await yearDrawn()
  const sits = async (what: string) => {
    const at = await page.evaluate(() => {
      const day = (d: string) => document.querySelector(`[data-testid="head-2026-06-${d}"]`)!.getBoundingClientRect(), b = document.querySelector('[data-testid="bid-box"][data-from^="2026-06-01"]')!.getBoundingClientRect()   // June's own: the world opens January to March too
      return { zoom: +getComputedStyle(document.querySelector('.mx-wrap > table.mx')!).zoom, names: document.querySelector('[data-testid="counter-head"]')!.getBoundingClientRect().right, left: b.left - day('01').left, right: b.right - day('30').right }
    })
    const want = (await edges(page)).filter(x => x > at.names), got = await drawn(page)
    expect(want.length, `${what}: months in the grid`).toBeGreaterThan(3)
    expect.soft(got.length, `${what}, zoom ${at.zoom}: a line for each — ${JSON.stringify({ got, want })}`).toBe(want.length)
    for (const [n, x] of want.entries()) expect.soft(Math.abs(got[n]! - x), `${what}, zoom ${at.zoom}: line ${n} — ${JSON.stringify({ got, want })}`).toBeLessThanOrEqual(1)
    expect.soft(Math.abs(at.left), `${what}, zoom ${at.zoom}: the outline, its left`).toBeLessThanOrEqual(1)
    expect.soft(Math.abs(at.right), `${what}, zoom ${at.zoom}: the outline, its right`).toBeLessThanOrEqual(1)
    await whole(page, what)
  }
  await sits('as opened')
  for (const dy of [120, -300]) {
    /* the notch and the tab in one go, so nothing can settle between them */
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one visit after another
    const left = await page.evaluate(deltaY => {
      const h = document.querySelector('[data-testid="head-2026-06-01"]')!.getBoundingClientRect(), x = h.left + 40, y = h.top + 160
      document.elementFromPoint(x, y)!.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY, clientX: x, clientY: y, bubbles: true, cancelable: true }))
      const mid = () => !!document.querySelector('#page-leavewar .lw-pinching')
      const zooming = mid()
      document.querySelector<HTMLElement>('#topnav a[data-page="quals"]')!.click()
      return { zooming, still: mid() }
    }, dy)
    expect(left, 'left with the zoom not yet settled').toEqual({ zooming: true, still: true })
    // eslint-disable-next-line react-doctor/async-await-in-loop -- as above
    await page.waitForFunction(() => (window as any).CURPAGE === 'quals' && !document.querySelector('#page-leavewar .lw-pinching'))
    // eslint-disable-next-line react-doctor/async-await-in-loop -- as above
    await page.locator('#topnav a[data-page="leavewar"]').click()
    // eslint-disable-next-line react-doctor/async-await-in-loop -- as above
    await gridAtRest(page, iso(6))
    // eslint-disable-next-line react-doctor/async-await-in-loop -- as above
    await yearDrawn()
    // eslint-disable-next-line react-doctor/async-await-in-loop -- as above
    await sits(`back after Ctrl+scroll ${dy}`)
  }
})
