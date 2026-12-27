/* THE MOVE BAR AND "BACK TO APPROVALS" SHARE THE FOOT OF THE SCREEN (his D4621, 27 Dec 26 — [LW-SLIMBAR-HIDES-MOVE]; the
   drawing: docs/mock/2026-12-27-lw-move-bar/). From Approvals a tap on a request's dates opens the grid under the slim bar;
   a move begun there raised the Move bar UNDER it: on a phone Confirm could not be pressed, on a desktop Cancel was hidden.
   Now the Move bar stands 8 above the slim bar on a phone, beside it on a desktop, above it in a window under 1100 wide.
   Real presses throughout: a covered button fails its own click. Runs in both Leave War projects. */
import { expect, test, type Page } from '@playwright/test'
import { openLeaveWar } from './app'

const T = (id: string) => `[data-testid="${id}"]`
const DAY = '2026-02-20'

const box = (page: Page, sel: string) => page.locator(sel).evaluate(e => {
  const r = e.getBoundingClientRect()
  return { l: r.left, r: r.right, t: r.top, b: r.bottom }
})
/** every button of both bars, its middle: is it the thing a press there lands on? */
const covered = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.mv-banner button, .appr-slim button')]
  .filter(b => {
    const r = b.getBoundingClientRect()
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return !hit || !b.contains(hit)
  }).map(b => b.textContent))

/** from Approvals, Rocky's pending 20 Feb: its dates, its day, Move */
async function startMove(page: Page, phone: boolean) {
  const press = (sel: string) => phone ? page.locator(sel).first().tap() : page.locator(sel).first().click()
  await openLeaveWar(page, 'a')
  /* his own bid, so it waits for approval */
  const placed = await page.evaluate(d => {
    const w = window as any
    w.raptorMe('rocky'); const ok = w.lwSetCell('rocky', d, 'LL'); w.raptorMe('stiff')
    return ok
  }, DAY)
  expect(placed, 'the bid the move is about').toBeTruthy()
  await press(T('lw-tab-approvals'))
  await expect(page.locator(T('approvals-page'))).toBeVisible()
  const dates = page.locator(`${T('approvals-page')} ${T('appr-line-rocky')}`).filter({ hasText: '20 Feb' }).first().locator(T('appr-dates')).first()
  await (phone ? dates.tap() : dates.click())
  await expect(page.locator(T('appr-slim'))).toBeVisible()
  await expect(page.locator(T(`cell-rocky-${DAY}`))).toBeVisible()
  await page.waitForTimeout(650)          // the Approvals page's own going, as the slim bar's other test waits
  await press(T(`cell-rocky-${DAY}`))
  const move = page.locator('.bidsheet button', { hasText: 'Move' }).filter({ visible: true }).first()
  await (phone ? move.tap() : move.click())
  await expect(page.locator(T('move-banner'))).toBeVisible()
  await page.waitForTimeout(300)          // its short slide up
}

test('D4621 a move begun from Approvals: neither bar covers the other, and it can be finished by a press', async ({ page }, info) => {
  const phone = info.project.name === 'lw-phone'
  await page.setViewportSize(phone ? { width: 402, height: 874 } : { width: 1536, height: 738 })
  await startMove(page, phone)
  const move = await box(page, '.mv-banner'), slim = await box(page, '.appr-slim')
  if (phone) expect(Math.round(slim.t - move.b), 'the Move bar stands 8 above the slim bar').toBe(8)
  else expect(move.r, 'side by side: the Move bar ends before the slim bar begins').toBeLessThanOrEqual(slim.l)
  expect(await covered(page)).toEqual([])
  if (phone) {
    await page.locator(T('cell-rocky-2026-03-05')).tap()
    expect(await covered(page), 'with a day picked, Confirm on view').toEqual([])
    await page.locator(T('move-confirm')).tap()
    await expect(page.locator(T('move-banner'))).toHaveCount(0)
    await expect(page.locator(`${T('cell-rocky-2026-03-05')} .c`)).toBeAttached()
    await expect(page.locator(`${T(`cell-rocky-${DAY}`)} .c`)).toHaveCount(0)
  } else {
    await page.locator(T('move-cancel')).click()
    await expect(page.locator(T('move-banner'))).toHaveCount(0)
    await expect(page.locator(`${T(`cell-rocky-${DAY}`)} .c`)).toBeAttached()
  }
  await expect(page.locator(T('appr-slim')), 'the way back stays').toBeVisible()
})

test('D4621 a computer window under 1100 wide: the Move bar stands above the slim bar', async ({ page }, info) => {
  test.skip(info.project.name === 'lw-phone', 'a computer window only')
  await page.setViewportSize({ width: 1000, height: 738 })
  await startMove(page, false)
  const move = await box(page, '.mv-banner'), slim = await box(page, '.appr-slim')
  expect(move.b).toBeLessThanOrEqual(slim.t)
  expect(await covered(page)).toEqual([])
})

test('D4621 with no slim bar the Move bar keeps its place at the foot', async ({ page }, info) => {
  const phone = info.project.name === 'lw-phone'
  await page.setViewportSize(phone ? { width: 402, height: 874 } : { width: 1536, height: 738 })
  await startMove(page, phone)
  await (phone ? page.locator(T('appr-slim-x')).tap() : page.locator(T('appr-slim-x')).click())
  await expect(page.locator(T('appr-slim'))).toHaveCount(0)
  const b = await box(page, '.mv-banner')
  expect(Math.round(page.viewportSize()!.height - b.b)).toBe(14)
})

test('D4621 an event moved from there: its Move bar the same', async ({ page }, info) => {
  const phone = info.project.name === 'lw-phone'
  await page.setViewportSize(phone ? { width: 402, height: 874 } : { width: 1536, height: 738 })
  const press = (sel: string) => phone ? page.locator(sel).first().tap() : page.locator(sel).first().click()
  await startMove(page, phone)
  await page.keyboard.press('Escape')
  await expect(page.locator(T('move-banner'))).toHaveCount(0)
  await expect(page.locator(T('appr-slim'))).toBeVisible()
  await press(T(`event-0-${DAY}`))
  await page.locator(T('event-text')).fill('CO visit')
  await press(T('event-apply'))
  await expect(page.locator(T('event-sheet'))).toHaveCount(0)
  await page.waitForTimeout(650)
  await press(T(`event-0-${DAY}`))
  await press(T('event-peek-edit'))
  const move = page.locator(`${T('event-sheet')} button`, { hasText: 'Move' }).first()
  await (phone ? move.tap() : move.click())
  await expect(page.locator(T('event-move-banner'))).toBeVisible()
  await page.waitForTimeout(300)
  const bar = await box(page, '.mv-banner'), slim = await box(page, '.appr-slim')
  if (phone) expect(Math.round(slim.t - bar.b)).toBe(8)
  else expect(bar.r).toBeLessThanOrEqual(slim.l)
  expect(await covered(page)).toEqual([])
})
