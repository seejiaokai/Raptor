/* THE POSTING'S QUESTION CARDS WEAR THE RED DELETE (his D4660, 28 Dec 26, changing D2732's Q4 and D2744; the drawing of record
   docs/mock/2026-12-28-lookback-accounts/img/*-post-red.png). "Delete Cinch?" from Post out on the one-day sheet and in the drag
   window, "Delete Cinch?" from the chip and "Delete Cinch now?" from the date of a posting already set: four questions on three
   pieces of code, so each is raised by its own presses and its painted colours read, on a desktop and a phone (the two Leave War
   projects). Cancel stays blue. Every other Delete on the Leave War keeps its dashed grey (D332), read here on the day's sheet. */
import { expect, test, type Page } from '@playwright/test'
import { openLeaveWar, pickDate, pressMore } from './app'

const t = (id: string) => `[data-testid="${id}"]`
const cell = (iso: string) => t(`cell-snap-${iso}`)
/* the app's reddish Delete, as an input's own question draws it (.abtn.danger): red words and a thin red edge */
const RED = { words: 'rgb(251, 180, 185)', edge: 'rgba(240, 85, 95, 0.5)', line: 'solid', wide: '1px' }
const paint = (page: Page, id: string) => page.locator(t(id)).evaluate(e => {
  const s = getComputedStyle(e)
  return { words: s.color, edge: s.borderTopColor, line: s.borderTopStyle, wide: s.borderTopWidth }
})
/* the app's blue, as the page itself paints it */
const accent = (page: Page) => page.evaluate(() => {
  const d = document.createElement('div'); d.style.color = 'var(--accent)'; document.body.append(d)
  const c = getComputedStyle(d).color; d.remove(); return c
})

async function red(page: Page, go: string, cancel: string, question: string) {
  await expect(page.locator('.askcard-q')).toHaveText(question)
  await page.mouse.move(1, 1)                              // off the card, so no hover colours it
  await expect.poll(() => paint(page, go), { message: `${question} its Delete` }).toEqual(RED)
  expect(await page.locator(t(cancel)).evaluate(e => getComputedStyle(e).backgroundColor), `${question} Cancel the app's blue`).toBe(await accent(page))
  const a = (await page.locator(t(go)).boundingBox())!, b = (await page.locator(t(cancel)).boundingBox())!
  expect(Math.abs(a.height - b.height), 'the two as tall as each other').toBeLessThanOrEqual(1)
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-07-06T09:00:00+08:00'))
  await openLeaveWar(page, 'a')
  await page.locator(t('month-DEC')).click()
  await page.locator(cell('2026-12-14')).scrollIntoViewIfNeeded()
})

test('D4660: "Delete Cinch?" and "Delete Cinch now?" wear the red Delete, Cancel blue; the day sheet\'s own Delete stays dashed grey', async ({ page }, info) => {
  const shot = async (what: string) => { await info.attach(what, { body: await page.screenshot(), contentType: 'image/png' }) }
  /* every other Delete: the dashed grey (D332) */
  await page.locator(cell('2026-12-14')).click(); await page.locator(t('bid-LL')).click()
  await expect(page.locator(t('bid-picker'))).toHaveCount(0)
  await page.locator(cell('2026-12-14')).click()
  await expect.poll(async () => (await paint(page, 'bid-clear')).line, { message: 'the day sheet\'s own Delete' }).toBe('dashed')
  expect((await paint(page, 'bid-clear')).words).not.toBe(RED.words)
  await page.locator(t('bid-clear')).click()
  await expect(page.locator(t('bid-picker'))).toHaveCount(0)

  /* 1. Post out on the one-day sheet */
  await page.locator(cell('2026-12-14')).click()
  await pressMore(page, 'bid-postout'); await page.locator(t('po-delete')).click(); await page.locator(t('po-confirm')).click()
  await red(page, 'po-delete-go', 'po-delete-cancel', 'Delete Cinch?'); await shot('one-day')
  await page.locator(t('po-delete-cancel')).click()
  await page.locator(t('po-overseas')).click(); await page.locator(t('po-confirm')).click()
  await expect(page.locator(cell('2026-12-14'))).toHaveClass(/gone/)

  /* 2 and 3. The posting already set: its Delete chip, then its date moved to today */
  await page.locator(cell('2026-12-15')).click()
  await page.locator(t('postout-delete')).click()
  await red(page, 'postout-delete-go', 'postout-delete-cancel', 'Delete Cinch?'); await shot('chip')
  await page.locator(t('postout-delete-go')).click()
  await pickDate(page, t('postout-date'), '2026-07-06', info.project.name === 'lw-phone')
  await red(page, 'postout-delete-go', 'postout-delete-cancel', 'Delete Cinch now?'); await shot('date')
  await page.locator(t('postout-delete-cancel')).click()
})

test('D4660: "Delete Cinch?" in the drag window wears the same red Delete', async ({ page }) => {
  const a = (await page.locator(cell('2026-12-14')).boundingBox())!, b = (await page.locator(cell('2026-12-16')).boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 }); await page.mouse.up()
  await expect(page.locator(t('select-sheet'))).toBeVisible()
  await pressMore(page, 'sel-postout', 'sel')
  await page.locator(t('sel-po-delete')).click(); await page.locator(t('sel-po-confirm')).click()
  await red(page, 'sel-po-delete-go', 'sel-po-delete-cancel', 'Delete Cinch?')
})
