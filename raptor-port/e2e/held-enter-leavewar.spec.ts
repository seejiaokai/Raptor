/* ONE ENTER, ONE PRESS, ON THE LEAVE WAR, IN A REAL BROWSER ([HELD-KEY-MOVES]; the plan
   docs/superpowers/plans/2026-12-30-one-enter-one-press-build.md, Task 4; the rule: src/ui/escape.ts). D1516: the Events list's ✕ asks once and a
   second press deletes, so the second must be a press of its own. D636: a Required figure is typed in its cell, Enter going on to the next
   flying day; held, it walks the days nobody has typed in and stops after a figure he typed.
   D1193: a Required row is renamed in a small window; one fresh Enter saves it and presses nothing the keys go back to.
   What must not happen is looked for after every repeat. A desktop's keys: the phone's own number pad has none (flytype.test.tsx). */
import { expect, test, type Page } from '@playwright/test'
import { openLeaveWar } from './app'

const T = (id: string) => `[data-testid="${id}"]`
/* one long press: the first down, then `more` repeats at a keyboard's own pace; `each` looks after every one (held-enter.spec.ts) */
const hold = async (page: Page, { more = 16, each = async () => {} }: { more?: number; each?: (n: number) => Promise<void> } = {}) => {
  await page.keyboard.down('Enter'); await each(0)
  for (let n = 1; n <= more; n++) { await page.waitForTimeout(40); await page.keyboard.down('Enter'); await each(n) }
}
const letGo = async (page: Page) => { await page.keyboard.up('Enter'); await page.waitForTimeout(600) }
const lines = (page: Page) => page.evaluate(() => (window as any).ELOG.rows.length as number)

test.beforeEach(async ({ page }, info) => { test.skip(info.project.name !== 'lw-desktop', 'a desktop\'s keys'); await openLeaveWar(page, 'a') })

test('D1516: Enter held on an event\'s ✕ only asks, a fresh one deletes; held on Undo it comes back once, not asked about', async ({ page }) => {
  await page.click(T('settings-open')); await page.click(T('settings-events')); await expect(page.locator(T('events-sheet'))).toBeVisible()
  const id = (await page.locator('[data-testid^="evdel-"]').first().getAttribute('data-testid'))!, key = id.slice('evdel-'.length)
  const x = page.locator(T(id)), line = page.locator(T(`evline-${key}`)), kind = page.locator(T(`evkind-${key}`))
  const kept = await lines(page), was = await kind.textContent()
  /* read as they stand, never waited for: how many lines it has, what its kind's column says, the Undo note, the lines of history */
  const now = () => page.evaluate(k => { const at = (id: string) => document.querySelectorAll(`[data-testid="${id}"]`)
    return [at('evline-' + k).length, at('evkind-' + k)[0]?.textContent ?? null, at('events-undo-note').length, (window as any).ELOG.rows.length] }, key)
  await x.focus()
  await hold(page, { each: async n => { expect(await now(), `held, ${n}`).toEqual([1, 'Delete — sure?', 0, kept]) } })
  await letGo(page); await expect(x, 'the keys still on it').toBeFocused()
  await page.keyboard.press('Enter'); await expect(line).toHaveCount(0); await expect(page.locator(T('events-undo'))).toBeFocused()
  const gone = await lines(page)
  await page.waitForTimeout(600)
  await hold(page, { each: async n => {
    if (!n) await expect(line).toHaveCount(1)
    const [has, says, up, said] = await now() as [number, string, number, number]
    expect([has, says, up, said - gone <= 1], `Undo held, ${n}`).toEqual([1, was, 0, true])
  } })
  await letGo(page); await expect(kind).toHaveText(was ?? '')
})

/* A FRESH ENTER IS IN TWO HALVES: the box hears it go down and saves, then the browser does its own half on whatever has the keys BY THEN. The
   window had gone and the row's name had them back, so that half pressed the name: saved, and the same window open again (the walk of 30 Dec 26) */
for (const [seat, how] of [['p', 'the mouse'], ['w', 'the keys']] as const) test(`D1193: one fresh Enter in the rename window of Required ${seat.toUpperCase()}, opened by ${how}, saves and closes it, once; the next one opens it`, async ({ page }) => {
  const name = page.locator(T(`fly-name-req-${seat}`)).first(), box = page.locator(T('reqname-name')), form = T('req-name-form')
  await name.scrollIntoViewIfNeeded(); const was = (await name.textContent())!
  if (how === 'the keys') { await name.focus(); await page.keyboard.press('Enter') } else await name.click()
  await box.fill('Crew wanted')
  await page.keyboard.down('Enter')
  expect(await page.locator(form).count(), 'closed, as it stands').toBe(0)
  await page.keyboard.up('Enter'); await page.waitForTimeout(600)
  await expect(page.locator(form), 'and still').toHaveCount(0)
  await expect(name).toHaveText('Crew wanted'); await expect(name, 'the keys back on it').toBeFocused()
  await page.keyboard.press('Enter'); await expect(box, 'a press of its own').toHaveValue('Crew wanted')
  await page.keyboard.press('Escape'); await expect(page.locator(form)).toHaveCount(0)
  await page.locator('#undoBtn').click(); await expect(name, 'one Undo step').toHaveText(was)
})

test('D636: Enter held on a Required figure nobody has typed in walks the flying days; a cell pressed meanwhile keeps the box; after a typed figure it stops on the next day', async ({ page }) => {
  const strip = page.locator(T('fly-edit-strip')), says = async (row: string, day: string, why: string) => { await expect(strip, why).toContainText(`${row}${day}`) }
  const cell = (row: string, iso: string) => page.locator(T(`${row}-${iso}`)), read = async (row: string, iso: string) => (await cell(row, iso).textContent())!.trim()
  const DAYS = ['2026-01-08', '2026-01-09', '2026-01-12', '2026-01-13', '2026-01-14', '2026-01-16', '2026-01-19', '2026-01-20']
  const all = async () => Promise.all(DAYS.flatMap(d => [read('req-p', d), read('req-w', d)])), was = await all()
  await cell('req-p', '2026-01-08').scrollIntoViewIfNeeded(); await cell('req-p', '2026-01-08').click()
  await says('Required P', 'Thu 8 Jan', 'the premise')
  /* (this walk green before the rule) */
  const STOPS = ['Fri 9 Jan', 'Mon 12 Jan', 'Tue 13 Jan', 'Wed 14 Jan']
  await hold(page, { more: 3, each: async n => { await says('Required P', STOPS[n]!, `held, ${n}`) } })
  await cell('req-w', '2026-01-16').click(); await says('Required W', 'Fri 16 Jan', 'pressed with Enter still down')
  for (let n = 1; n <= 2; n++) { await page.waitForTimeout(40); await page.keyboard.down('Enter'); await page.waitForTimeout(60); await says('Required W', 'Fri 16 Jan', `still held, ${n}`) }
  expect(await all(), 'nothing written on the way').toEqual(was)
  await letGo(page); await page.keyboard.type('18')
  await hold(page, { each: async n => { if (!n) await says('Required W', 'Mon 19 Jan', 'saved, one flying day on'); expect(await strip.textContent(), `held, ${n}`).toContain('Mon 19 Jan') } })
  await letGo(page)
  const now = [...was]; now[DAYS.indexOf('2026-01-16') * 2 + 1] = '18'
  expect(await all(), '18 on that day alone').toEqual(now)
})
