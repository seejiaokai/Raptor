/* THE LINE WHERE EACH MONTH STARTS ON THE LEAVE WAR GRID (his D3022, D3024 — drawing E; [LW-MONTH-EDGES], 23 Dec 26).
   Only a real browser draws it, so it is read off the PICTURE here: a cyan line 2px wide at the left edge of every month's
   first day, down the grid and through the date row, pinned or not, and on no other day; in a month drawn late, at every
   zoom and at the join with the months not drawn yet; never over a pinned column; and no day box a hair wider for it.
   Runs on the phone and the desktop (the lw-phone and lw-desktop projects). */
import { expect, test, type Page } from '@playwright/test'
import { expectPinned, gridAtRest, openLeaveWar, openManning } from './app'

const isPhone = () => test.info().project.name === 'lw-phone'
const iso = (m: number, d = '01') => `2026-${String(m).padStart(2, '0')}-${d}`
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
  const box = () => page.evaluate(() => {
    const l = document.querySelector('[data-testid="month-lines"]')!.getBoundingClientRect(), t = document.querySelector('.mx-wrap > table.mx')!
    const h = t.querySelector('.mxhead')!.getBoundingClientRect()
    return { top: l.top - h.top, foot: l.bottom - t.getBoundingClientRect().bottom, strip: h.top }
  })
  const whole = async (what: string) => { const b = await box(); expect(Math.abs(b.top), `${what}: from the date row's top`).toBeLessThan(1); expect(Math.abs(b.foot), `${what}: to the grid's foot`).toBeLessThan(1) }
  await whole('as opened')
  const dates = await page.evaluate(() => { const r = document.querySelector('.mx-wrap .mxhead')!.getBoundingClientRect(); return { top: r.top, h: r.height } })
  expect(await linesAt(page, Math.round(dates.top + 3), 'the date row')).toBeGreaterThan(0)
  /* rows come and go: the Manning rows opened, a group folded */
  await openManning(page)
  await whole('with the Manning rows open')
  /* pressed where it stands: on a phone the names' copy covers it, and a real click would first slide the grid to it */
  await page.locator('[data-testid^="groupfold-"]').first().dispatchEvent('click')
  await whole('with a group folded')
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
  const at = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-testid="month-lines"]')!
    const x0 = el.getBoundingClientRect().left
    const lines = [...el.style.boxShadow.matchAll(/([\d.]+)px 0px/g)].map(m => x0 + +m[1]!)
    const names = document.querySelector('[data-testid="counter-head"]')!.getBoundingClientRect().right
    const heads = [...document.querySelectorAll<HTMLElement>('.mx-wrap .mxhead th.day[data-d$="-01"]')].filter(h => h.dataset.d !== '2026-01-01').map(h => h.getBoundingClientRect().left).filter(x => x > names)
    return { lines, heads, join: document.querySelector('.mx-wrap .mxhead th.lwph-r')!.getBoundingClientRect().left }
  })
  expect(at.lines.length, 'the drawn months not under the names, and the join, each once').toBe(at.heads.length + 1)
  for (const [i, x] of [...at.heads, at.join].entries()) expect(Math.abs(at.lines[i]! - x)).toBeLessThanOrEqual(1)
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

test('while two fingers stretch the grid the line is never drawn over the names (D3024, D1287, D1518)', async ({ page, context }) => {
  test.skip(!isPhone(), 'two fingers')
  await openManning(page)
  await toMonth(page, 6)
  const cdp = await context.newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', d: number) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x: 300 - d / 2, y: 480, id: 1 }, { x: 300 + d / 2, y: 480, id: 2 }],
  })
  const names = () => page.evaluate(() => {
    const w = document.querySelector('.mx-wrap')!.getBoundingClientRect(), b = document.querySelector('[data-testid="counter-head"]')!.getBoundingClientRect()
    return { clip: { x: w.left, y: b.top + 3, width: Math.floor(b.right - w.left) - 1, height: innerHeight - b.top - 30 }, edge: b.right, x: document.querySelector('[data-testid="head-2026-06-01"]')!.getBoundingClientRect().left }
  })
  await touch('touchStart', 60)
  for (const d of [80, 100, 120, 140]) {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one finger step after another
    await touch('touchMove', d)
  }
  await expect(page.locator('#page-leavewar .lw-pinching').first()).toBeAttached()
  const at = await names()
  expect(at.x, 'the stretch carried 1 June under the names').toBeLessThan(at.edge - 4)
  const drawn = (await page.screenshot({ clip: at.clip })).toString('base64')
  await page.addStyleTag({ content: '.lw-monthlines { display: none !important }' })
  expect((await page.screenshot({ clip: at.clip })).toString('base64') === drawn, 'the names, the same picture with no lines at all').toBe(true)
  await touch('touchEnd', 0)
})
