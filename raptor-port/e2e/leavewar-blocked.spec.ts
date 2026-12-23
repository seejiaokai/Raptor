// D4271–4, D4276. The host runs both Leave War projects.
import { existsSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { gridAtRest } from './app'

type Bridge = Window & {
  lwSetMemberToday(day: string): void
  lwTypeBalance(person: string, kind: string, amount: number): void
  lwRefuseNext(type: string): void
  go(page: string): void
}
const days = ['2026-02-10', '2026-02-11']
const sheet = (page: Page) => page.getByTestId('select-sheet')
const control = (page: Page, id: string) => page.getByTestId('sel-' + id)
const cell = (page: Page, id: string, d = days[0]) => page.getByTestId('cell-' + id + '-' + d)
const box = (el: Locator) => el.evaluate(e => {
  const { x, y, width, height } = e.getBoundingClientRect()
  return [x, y, width, height]
})
const sizes = { phone: { width: 402, height: 874 }, desktop: { width: 1536, height: 864 } }

async function start(page: Page, device: keyof typeof sizes) {
  await page.setViewportSize(sizes[device])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install({ time: new Date('2026-01-05T09:15:00+08:00') })
  await page.goto('/')
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.locator('#vWeek .day').first().waitFor({ state: 'attached' })
  await page.evaluate(() => {
    const w = window as unknown as Bridge
    w.lwSetMemberToday('2026-01-05')
    w.go('leavewar')
  })
  await page.getByTestId('month-FEB').click()
  await gridAtRest(page, days[0]!)
  await page.evaluate(() => document.fonts.ready.then(() => true))
}

async function pick(page: Page, id: string) {
  const first = cell(page, id)
  await first.evaluate(e => {
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
    const sc = e.closest('.mx-wrap')!
    sc.scrollLeft += e.getBoundingClientRect().left - (innerWidth / 2)
  })
  await gridAtRest(page, days[0]!)
  const points = []
  for (const d of days) {
    const at = cell(page, id, d)
    await expect.poll(() => at.evaluate(e => {
      const r = e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
    })).toBe(true)
    const r = (await at.boundingBox())!
    points.push({ x: r.x + r.width / 2, y: r.y + r.height / 2 })
  }
  await page.mouse.move(points[0]!.x, points[0]!.y)
  await page.mouse.down()
  await page.mouse.move(points[1]!.x, points[1]!.y, { steps: 6 })
  await page.locator('.mx-wrap.selecting').waitFor()
  await page.mouse.up()
  await expect(control(page, 'span')).toHaveText('10–11 Feb · 2 days')
}

async function pending(page: Page, id: string) {
  const tick = control(page, 'approve-tick')
  if (await tick.getAttribute('aria-checked') !== 'false') await tick.click()
  await control(page, 'remarks').fill('Trip')
  await control(page, 'LL').click()
  await expect(sheet(page)).toBeHidden()
  for (const d of days) await expect(cell(page, id, d).locator('.c.s-w')).toHaveText('LL')
  await pick(page, id)
  await expect(control(page, 'remarks')).toHaveValue('Trip')
}

async function clearOfSheet(page: Page, id: string) {
  await expect.poll(() => cell(page, id).evaluate(e => {
    const c = e.getBoundingClientRect()
    const w = document.querySelector('[data-testid="select-sheet"]')!.getBoundingClientRect()
    const pinned = document.querySelector('#page-leavewar .mxfixed')?.getBoundingClientRect().bottom ?? 0
    return c.top >= pinned && c.bottom <= w.top - 4
  })).toBe(true)
}

const routes = [
  ['approve', 'lw.decide', 'first'], ['FCL', 'lw.placeApproved', 'leave'],
  ['file-CSE', 'lw.file', 'course'], ['oil-give', 'lw.award', 'oil-near'],
  ['delete', 'lw.edit', 'swap'], ['cancel', 'lw.reqmeta', 'first'],
] as const

// Positions in chat 485's boxes.md and chat 489's close/work/measurements.json.
// The first tap comparison is separate: the drawing measures the already armed Delete.
const drawn = {
  approve: { phone: [25, 644.75, 83.5, 30.25], desktop: [501, 625, 129, 32] },
  FCL: { phone: [25, 785, 83.5, 28], desktop: [501, 771, 129, 30] },
  'file-CSE': { phone: [25, 819, 83.5, 28], desktop: [501, 807, 129, 30] },
  'oil-give': { phone: [25, 817, 85.438, 30], desktop: [810.031, 805, 82.797, 32] },
  delete: { phone: [293.5, 630.281, 83.5, 44.719], desktop: [906, 612.25, 129, 44.75] },
  cancel: { phone: [358.375, 590.75, 18.625, 17], desktop: [1016.375, 569, 18.625, 17] },
}

/* The approved pictures and their measured boxes are his PC's, in its fonts: the places are compared only where the
   pictures are. Every other check here, the looks below included, runs everywhere. */
const DRAWINGS = 'D:/raptor-work/'
const drawingsHere = existsSync(DRAWINGS + '485/page/img/fix3') && existsSync(DRAWINGS + '489/close/img')

const isPhone = (page: Page) => page.evaluate(() => innerWidth < 600)

async function compareDrawing(page: Page, button: Locator, note: Locator, target: number[]) {
  /* the phone's drawing was made in Arial, the desktop's in this PC's own letters: each measured in its drawing's */
  if (drawingsHere && await isPhone(page)) await page.addStyleTag({ content: '* { font-family: Arial, sans-serif !important }' })
  const actual = await box(button)
  if (drawingsHere) for (const [i, axis] of ['x', 'y', 'width', 'height'].entries()) {
    expect.soft(Math.abs(actual[i]! - target[i]!), axis + ' against drawing').toBeLessThanOrEqual(2)
  }
  await expect(note).toHaveCSS('background-color', 'rgb(26, 31, 38)')
  await expect(note).toHaveCSS('border-top-color', 'rgb(57, 66, 77)')
  await expect(note).toHaveCSS('text-align', 'left')
  await expect(note).toHaveCSS('box-shadow', 'none')
  await expect(note.locator('b')).toHaveCSS('font-weight', '700')
  await expect(note.locator('b')).toHaveCSS('color', 'rgb(241, 244, 247)')
  await expect(note.locator('.bk-rest')).toHaveCSS('font-weight', '500')
  await expect(note.locator('.bk-rest')).toHaveCSS('color', 'rgb(182, 192, 203)')
  await expect(note.locator('.bk-sign')).toHaveCSS('background-image', /ff7a84/i)
}

async function drawing(page: Page, file: string, closing: boolean) {
  if (!drawingsHere) return
  const root = closing ? '489/close/img/' : '485/page/img/fix3/'
  const info = test.info()
  await page.screenshot({ path: info.outputPath('built-' + file) })
  await info.attach('approved-' + file, { path: DRAWINGS + root + file, contentType: 'image/png' })
}

for (const short of [false, true]) for (const [id, command, picture] of routes) {
  test('pressed box stays put for ' + id + (short ? ' at full height' : ' with room'), async ({ page, isMobile }) => {
    const device = isMobile ? 'phone' : 'desktop'
    await start(page, device)
    const person = 'rocky'
    await page.evaluate(p => {
      const w = window as unknown as Bridge
      w.lwTypeBalance(p, 'LVE', 20)
      w.lwTypeBalance(p, 'FCL', 20)
    }, person)
    await pick(page, person)
    if (id === 'approve' || id === 'cancel' || id === 'delete') await pending(page, person)
    if (id === 'FCL' && await control(page, 'approve-tick').getAttribute('aria-checked') !== 'true') await control(page, 'approve-tick').click()
    await control(page, 'remarks').fill(id === 'oil-give' ? 'Night duty' : id === 'file-CSE' ? 'Course' : 'Family trip')
    await control(page, 'remarks').blur()
    if (id === 'oil-give') {
      await control(page, 'oil').click()
      await control(page, 'oil-why').fill('Night duty')
      await control(page, 'oil-why').blur()
    }
    if (short) {
      await page.setViewportSize({ width: sizes[device].width, height: 270 })
      await expect.poll(() => sheet(page).evaluate(e => e.scrollHeight > e.clientHeight)).toBe(true)
    }
    const button = control(page, id)
    await button.scrollIntoViewIfNeeded()
    await button.click({ trial: true })
    const before = await box(button)
    let pressed = before
    await page.evaluate(type => {
      const w = window as unknown as Bridge
      w.lwRefuseNext(type)
    }, command)
    await button.click()
    if (id === 'delete') {
      await expect(control(page, 'note')).toContainText('Tap Delete again.')
      if (!short) await drawing(page, 'ask-above-' + device + '.png', false)
      pressed = await box(button)
      /* D1387, D4272: the armed words take two lines, so the button grows upwards as drawn; its foot, its sides and the
         spot he tapped stay where they were */
      const [x0, y0, w0, h0] = before, [x1, y1, w1, h1] = pressed
      expect(x1).toBeCloseTo(x0!, 0)
      expect(w1).toBeCloseTo(w0!, 0)
      expect(y1! + h1!).toBeCloseTo(y0! + h0!, 0)
      expect(h1!).toBeGreaterThanOrEqual(h0!)
      await page.clock.fastForward(600)
      await button.click()
    }
    const note = control(page, 'blocked')
    await expect(note).toHaveCount(1)
    await expect(note).toContainText('Blocked: the entries for 10–11 Feb changed.')
    await expect(note).toContainText(id === 'cancel' ? 'Tap ✕ again to close without saving it.' : 'Nothing was saved.')
    await expect(note.locator('b')).toHaveText('Blocked:')
    await expect(note.locator('.bk-sign')).toBeVisible()
    await expect(note).toHaveCSS('position', 'static')
    expect(await note.evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true)
    const anchor = id === 'cancel' ? '.bidsheet-hd' : id === 'oil-give' ? '.oil-amount'
      : id === 'file-CSE' || id === 'FCL' ? '[aria-label="Which leave"]' : '.bp-acts'
    expect(await note.evaluate((e, selector) => {
      const row = e.closest('.bidsheet')!.querySelector(selector)!
      return row.firstElementChild === e || row.previousElementSibling === e.parentElement
    }, anchor)).toBe(true)
    /* a window at its full height scrolls by whole pixels, so a third of one may be left over */
    for (const [i, v] of (await box(button)).entries()) expect(Math.abs(v - pressed[i]!)).toBeLessThan(0.5)
    if (!short) {
      await clearOfSheet(page, person)
      await drawing(page, picture + '-' + device + '.png', id === 'cancel')
      await compareDrawing(page, button, note, drawn[id][device])
    }
    if (id === 'cancel') {
      await expect(control(page, 'remarks')).toHaveValue('Family trip')
      await page.clock.fastForward(600)
      await button.click()
      await expect(sheet(page)).toBeHidden()
      await pick(page, person)
      await expect(control(page, 'remarks')).toHaveValue('Trip')
    }
  })
}

test('D4276 Escape keeps refused words until a second press', async ({ page, isMobile }) => {
  await start(page, isMobile ? 'phone' : 'desktop')
  const person = 'rocky'
  await page.evaluate(p => (window as unknown as Bridge).lwTypeBalance(p, 'LVE', 20), person)
  await pick(page, person)
  await pending(page, person)
  await control(page, 'remarks').fill('Family trip')
  await page.evaluate(() => (window as unknown as Bridge).lwRefuseNext('lw.reqmeta'))
  await page.keyboard.press('Escape')
  await expect(control(page, 'blocked')).toContainText('Press Escape again to close without saving it.')
  await expect(control(page, 'remarks')).toHaveValue('Family trip')
  await page.clock.fastForward(600)
  await page.keyboard.press('Escape')
  await expect(sheet(page)).toBeHidden()
  await pick(page, person)
  await expect(control(page, 'remarks')).toHaveValue('Trip')
})

/* THE ⋯ MENU STANDS IN FRONT OF THE NOTE (walk W17's G1-57, 23 Dec 26; D2112): opened after a refusal it is the newer, and "Other" lay under the note, a
   press on it landing there. Measured in both windows: the middle of every item is that item, and pressed it does what it says */
for (const where of ['the drag window', 'the one-day window'] as const) test('the ⋯ menu stands in front of the refusal\'s note, ' + where, async ({ page, isMobile }) => {
  await start(page, isMobile ? 'phone' : 'desktop')
  const drag = where === 'the drag window', id = (s: string) => page.getByTestId((drag ? 'sel-' : 'bid-') + s)
  /* the drag window: a course refused; the one-day window: a waiting bid's Refuse */
  if (drag) await pick(page, 'rocky')
  else {
    await page.evaluate(d => { (window as any).lwSetCell('rocky', d, 'LL') }, days[0]!)
    await cell(page, 'rocky').click()
  }
  await page.evaluate(type => (window as unknown as Bridge).lwRefuseNext(type), drag ? 'lw.file' : 'lw.decide')
  await (drag ? id('file-CSE') : page.getByTestId('decide-refuse')).click()
  const note = page.getByText('Blocked:', { exact: true })
  await expect(note).toBeVisible()
  await id('more').click()
  await page.screenshot({ path: test.info().outputPath('menu-over-note.png') })
  const items = page.locator('.bp-menu .bp-menu-item')
  expect(await items.count()).toBeGreaterThan(1)
  for (const item of await items.all()) expect(await item.evaluate(e => {
    const r = e.getBoundingClientRect(), at = [0.1, 0.5, 0.9].map(x => document.elementFromPoint(r.x + r.width * x, r.y + r.height / 2))
    return at.every(n => !!n && e.contains(n)) ? 'in front' : 'covered: ' + e.textContent
  })).toBe('in front')
  const undo = page.locator('#undoBtn'), was = await undo.getAttribute('title')
  await id('file-OTH').click()
  await expect(page.locator('.bp-menu')).toBeHidden()
  await expect.poll(() => undo.getAttribute('title'), 'the press did what it says: one more thing to undo').not.toBe(was)
})

test('last picked row gains only the missing scroll room and releases it on close', async ({ page, isMobile }) => {
  await start(page, isMobile ? 'phone' : 'desktop')
  const last = page.locator('.mx-wrap [data-testid^="cell-"][data-testid$="-2026-02-10"]:visible').last()
  const id = (await last.getAttribute('data-testid'))!.slice(5, -11)
  const padding = () => last.evaluate(e => parseFloat((e.closest('.mx-outer') as HTMLElement).style.paddingBottom) || 0)
  expect(await padding()).toBe(0)
  await pick(page, id)
  await control(page, 'oil').click()
  await page.evaluate(() => {
    const w = window as unknown as Bridge
    w.lwRefuseNext('lw.award')
  })
  await control(page, 'oil-give').click()
  await expect(control(page, 'blocked')).toBeVisible()
  await clearOfSheet(page, id)
  expect(await padding()).toBeGreaterThan(0)
  await control(page, 'cancel').click()
  await expect(sheet(page)).toBeHidden()
  await expect.poll(padding).toBe(0)
})
