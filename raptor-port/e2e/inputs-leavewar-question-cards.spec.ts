/* EVERY QUESTION CARD IN THE ONE STYLE, IN A REAL BROWSER (his D4346, 22 Dec 26: "dark card with big buttons"; the drawing of
   record docs/mock/2026-12-22-shared-delete/, phone-final and desktop-final). Each card is raised by its own presses and
   measured as drawn, at 320 (the narrowest phone), 402 (his iPhone's width) and a desktop: jsdom lays nothing out. What jsdom
   can say of it: ui/qcard-one-style.test.tsx.

   HEIGHTS, "none taller than today": measured on the build before this change (28 Dec 26, 5b5c6aa71e), every button of all eight
   cards below was 36 tall on a desktop and 44 at 402 and at 320. The cards were 300 wide, their buttons at the right: "Delete" 62
   and "Keep" 55.3, "Discard and close" 128.7 and "Keep editing" 98. */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { afterItCame, fingerTap, go, login, openLeaveWar, pressMore } from './app'

const WIN = '[data-testid="win-inputedit"]', ISO = '2026-07-15', TITLE = 'Range safety brief'
const FIVE = ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally']
const TODAY = { desktop: 36, phone: 44 }                       // the figures above
const t = (id: string) => `[data-testid="${id}"]`

async function at(browser: Browser, baseURL: string | undefined, width: number, height: number) {
  const phone = width <= 620
  const context = await browser.newContext({ baseURL, viewport: { width, height }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })
  await context.clock.setFixedTime(new Date('2026-07-06T09:00:00+08:00'))
  const page = await context.newPage()
  const press = (sel: string) => (phone ? fingerTap(page.locator(sel).first()) : page.locator(sel).first().click())
  return { context, page, press, tall: phone ? TODAY.phone : TODAY.desktop }
}
type World = Awaited<ReturnType<typeof at>>

const read = (page: Page, id: string) => page.evaluate(k => {
  const c = document.querySelector<HTMLElement>(`[data-testid="${k}"]`)!, r = c.getBoundingClientRect(), s = getComputedStyle(c)
  const q = c.querySelector<HTMLElement>('.askcard-q')!, qr = q.getBoundingClientRect()
  const b = [...c.querySelectorAll('button')].map(x => { const o = x.getBoundingClientRect(); return { words: x.textContent, w: o.width, h: o.height, left: o.left, right: o.right, cut: x.scrollWidth > x.clientWidth } })
  const f = c.parentElement?.closest('.floatwin, .bidsheet')?.getBoundingClientRect() ?? null
  return {
    left: r.left, right: r.right, wide: r.width, edge: s.borderLeftWidth, look: [s.backgroundColor, s.borderTopColor, s.borderRadius, s.boxShadow, getComputedStyle(q).fontSize],
    words: { left: qr.left, right: qr.right }, b, frame: f ? { left: f.left, right: f.right, wide: f.width } : null,
    onScreen: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
  }
}, id)
/* the menus' surface and edge (18-oil-board.css .sb-moremenu: --panel, --edge-2) and their shadow */
const LOOK = ['rgb(20, 24, 29)', 'rgb(57, 66, 77)', '12px', 'rgba(0, 0, 0, 0.5) 0px 10px 28px 0px', '13px']

async function oneStyle(w: World, id: string, what: string) {
  await expect(w.page.locator(t(id)), `${what}: it asks`).toBeVisible()
  /* (a sheet still coming up carries its card with it) */
  await expect.poll(async () => (await read(w.page, id)).onScreen, { message: `${what}: whole on the screen` }).toBe(true)
  const m = await read(w.page, id)
  expect(m.look, `${what}: the dark card`).toEqual(LOOK)
  const first = m.b[0]!, last = m.b.at(-1)!
  expect(Math.abs(first.left - m.words.left), `${what}: the first button starts where the words do`).toBeLessThanOrEqual(0.6)
  expect(Math.abs(last.right - (m.right - (m.words.left - m.left))), `${what}: the last ends at the same margin`).toBeLessThanOrEqual(0.6)
  for (let i = 1; i < m.b.length; i++) expect(Math.abs(m.b[i]!.left - m.b[i - 1]!.right - 8), `${what}: 8 between them, nothing left over`).toBeLessThanOrEqual(0.6)
  for (const x of m.b) {
    expect(x.h, `${what}: "${x.words}" no taller than before D4346`).toBeLessThanOrEqual(w.tall + 0.1)
    expect(x.h, `${what}: "${x.words}" a finger's size still`).toBeGreaterThanOrEqual(w.tall - 0.1)
    expect(x.cut, `${what}: "${x.words}" whole`).toBe(false)
  }
  if (m.b.length === 2) expect(Math.abs(first.w - last.w), `${what}: two answers, one width (${first.w}, ${last.w})`).toBeLessThanOrEqual(0.6)
  return m
}
/* real Tab presses: the keys stay on the card's own answers, both ways round */
async function tabStays(page: Page, id: string, what: string) {
  for (const k of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(k)
    expect(await page.evaluate(c => !!document.activeElement?.closest(`[data-testid="${c}"] button`), id), `${what}: ${k} stays on the question`).toBe(true)
  }
}
async function file(w: World) {
  const { page, press } = w
  await go(page, 'inputs')
  if (await page.locator('#inListBtn[aria-pressed="false"]').count()) await press('#inListBtn')
  await press('#inNew'); await expect(page.locator(WIN)).toBeVisible()
  await page.selectOption('#inpEditType', 'Meeting'); await press(`${WIN} ${t('pp-several')}`)
  const ids: string[] = await page.evaluate(ns => ns.map((cs: string) => Object.keys((window as any).PEOPLE).find(id => (window as any).PEOPLE[id].cs === cs)!), FIVE)
  for (const id of ids) if ((await page.locator(`${WIN} [data-pp="${id}"]`).getAttribute('aria-pressed')) !== 'true') await press(`${WIN} [data-pp="${id}"]`)
  const on: string[] = await page.evaluate(sel => [...document.querySelectorAll(`${sel} [data-pp][aria-pressed="true"]`)].map(b => b.getAttribute('data-pp')!), WIN)
  for (const id of on) if (!ids.includes(id)) await press(`${WIN} [data-pp="${id}"]`)
  await press(`#inpEdCal [data-iso="${ISO}"]`); await press(`#inpEdCal [data-iso="${ISO}"]`)
  if (await page.locator('#inpEditAllday').count() && await page.locator('#inpEditAllday').isChecked()) await press('#inpEditAllday')
  await page.fill('#inpEditStart', '14:00'); await page.fill('#inpEditEnd', '15:00'); await page.fill('#inpEditOwnTitle', TITLE)
  await press('#inpEditSave'); await expect(page.locator(WIN)).toHaveCount(0)
  await expect.poll(() => page.evaluate(x => (window as any).INPUTS.filter((r: any) => r.title === x).map((r: any) => r.people.length), TITLE)).toEqual([5])
}
async function open(w: World) {
  await go(w.page, 'inputs')
  if (await w.page.locator('#inListBtn[aria-pressed="false"]').count()) await w.press('#inListBtn')
  const line = w.page.getByText(TITLE, { exact: true }).filter({ visible: true }).first()
  if (w.tall === TODAY.phone) await line.tap(); else await line.click()
  await expect(w.page.locator(WIN)).toBeVisible()
}

for (const [name, width, height] of [['the narrowest phone, 320', 320, 690], ['his iPhone\'s width, 402', 402, 874], ['a desktop', 1536, 864]] as const) {
  test(`D4346 at ${name}: the Input window's four questions and the Delete key's in the opened day, each in the one style, Tab staying on its answers`, async ({ browser, baseURL }) => {
    const w = await at(browser, baseURL, width, height), { page, press } = w
    await login(page); await file(w); await open(w)

    await press('#inpEditDel')
    await oneStyle(w, 'inped-delall', '"Delete this input for all 5 people?"')
    await expect(page.locator(t('inped-delall-no'))).toBeFocused()
    await tabStays(page, 'inped-delall', '"Delete this input for all 5 people?"')
    /* (its third answer, "Take only me out", and twelve names under the question, once put into this card by the test, are the real
       card's since D4347 was built: e2e/inputs-shared-delete.spec.ts, at these same widths) */
    await press(t('inped-delall-no'))

    await page.fill('#inpEditOwnTitle', TITLE + ' 2'); await page.keyboard.press('Escape')
    const own = await oneStyle(w, 'inped-escask', '"Close it and lose them?"')
    expect(own.left >= own.frame!.left && own.right <= own.frame!.right, `inside its window (${JSON.stringify([own.left, own.right, own.frame])})`).toBe(true)
    await tabStays(page, 'inped-escask', '"Close it and lose them?"')
    await press(t('inped-escask-stay'))

    await page.locator('#inNew').focus(); await page.keyboard.press('Enter')
    await oneStyle(w, 'inped-swap', '"Open a new input and lose them?"')
    await press(t('inped-swap-stay'))
    await press(t('win-inputedit-x')); await press(t('inped-escask-go')); await expect(page.locator(WIN)).toHaveCount(0)

    /* Ranger, who is in it and did not file it */
    await login(page, 'user'); await open(w)
    await page.locator(`${WIN} button`, { hasText: 'Take me out' }).first().click()
    await oneStyle(w, 'inped-takeout-ask', '"Take yourself out of this input?"')
    await press(t('inped-takeout-no')); await press(t('win-inputedit-x')); await expect(page.locator(WIN)).toHaveCount(0)

    await press('#inCalBtn'); await press(`#inpCal [data-icday="${ISO}"]`)
    const line = page.locator('[data-testid^="idy-row-"]').filter({ hasText: TITLE }).locator(t('idy-open')).first()
    await expect(line).toBeVisible(); await line.focus(); await page.keyboard.press('Delete')
    await oneStyle(w, 'idy-ask', 'the Delete key\'s question in the opened day')
    await tabStays(page, 'idy-ask', 'the Delete key\'s question')
    await w.context.close()
  })

  test(`D4346 at ${name}: "Discard what you typed?" and the Leave War posting's "Delete Cinch?", in the one style`, async ({ browser, baseURL }) => {
    const w = await at(browser, baseURL, width, height), { page, press } = w
    await openLeaveWar(page, 'a')
    /* only the way to December: pressed from the page, since at 320 wide GitHub's own letters leave the last month button where a
       pointer cannot land. The strip's fit is leavewar.spec.ts's to hold; this test is about the cards */
    await page.locator('[data-testid="month-DEC"]').evaluate((e: HTMLElement) => e.click())
    const cell = page.locator('[data-testid="cell-snap-2026-12-14"]')
    await cell.scrollIntoViewIfNeeded(); await cell.click()
    await pressMore(page, 'bid-postout'); await page.getByTestId('po-delete').click(); await page.getByTestId('po-confirm').click()
    await oneStyle(w, 'po-delete-ask', 'the posting\'s "Delete Cinch?"')
    expect(await page.locator(t('po-delete-go')).evaluate(e => [getComputedStyle(e).borderTopStyle, getComputedStyle(e).color]), 'its Delete the red one (D4660 — was the dashed grey)').toEqual(['solid', 'rgb(251, 180, 185)'])
    await press(t('po-delete-cancel'))

    await login(page); await go(page, 'viewsched'); await page.evaluate(() => (window as any).go('admin'))
    const cat = page.locator('#page-admin .adm-cat', { hasText: 'Users' }).first()
    await expect(page.locator('#page-admin')).toBeVisible()
    if (await cat.isVisible()) await cat.click()
    await page.locator('#accAddOpen').click()
    await page.locator('#accAddCs').fill('Bandit'); await page.locator('#accAddIni').fill('BK')
    await press('#sqnMenuBtn'); await press('#sqnMenu .sqm-row[data-unit="u149"]')
    await oneStyle(w, 'discard-card', '"Discard what you typed?"')
    await w.context.close()
  })
}

/* A WINDOW NARROWER THAN THE CARD NEEDS: on a phone the Input window is the screen less 24, so 354 gives a window 330 wide, 351 one of
   327, 340 one of 316. The card is 320 where it was 300, and place() called 316 wide enough */
for (const width of [340, 351, 354, 359]) {
  test(`D4346: a phone ${width} wide: "Delete this input for all 5 people?" hangs over neither edge of its window`, async ({ browser, baseURL }) => {
    const w = await at(browser, baseURL, width, 740)
    await login(w.page); await file(w); await open(w); await w.press('#inpEditDel')
    const m = await oneStyle(w, 'inped-delall', 'the card')
    expect(m.frame!.wide, 'the premise: the window is the screen less 24').toBeCloseTo(width - 24, 0)
    expect(m.left, 'its left edge').toBeGreaterThanOrEqual(m.frame!.left)
    expect(m.right, 'its right edge').toBeLessThanOrEqual(m.frame!.right)
    await w.context.close()
  })
}

/* THE SAME CARD OVER THE BUTTON THAT RAISED IT, AND SCROLLED FROM UNDER (the second blind reads of 28 Dec 26; D287 (3): a man's delete is asked a second
   time; D4346). Cinch's posting, on a screen so short that "Delete Cinch?" stands over Post out */
async function posting(w: World) {
  const { page } = w
  await openLeaveWar(page, 'a')
  await page.locator('[data-testid="month-DEC"]').evaluate((e: HTMLElement) => e.click())
  const cell = page.locator('[data-testid="cell-snap-2026-12-14"]')
  await cell.scrollIntoViewIfNeeded(); await cell.click()
  await pressMore(page, 'bid-postout'); await page.getByTestId('po-delete').click()
}
test('D287 (3) on a phone 568 by 240: Post out tapped twice and three times quickly on one spot only asks "Delete Cinch?"', async ({ browser, baseURL }) => {
  test.setTimeout(60_000)
  const w = await at(browser, baseURL, 568, 700), { page } = w
  await posting(w)
  await page.setViewportSize({ width: 568, height: 240 })
  const post = page.getByTestId('po-confirm'), ask = page.locator(t('po-delete-ask'))
  for (const times of [2, 3]) {
    await post.evaluate(e => e.scrollIntoView({ block: 'end' }))
    const b = (await post.boundingBox())!, x = Math.round(b.x + 32), y = Math.round(b.y + 7)
    await afterItCame(post)
    for (let i = 0; i < times; i++) await page.touchscreen.tap(x, y)
    await expect(ask, `${times} taps`).toBeVisible(); await expect(page.locator(t('po-delete-cancel'))).toBeVisible()
    expect(await page.evaluate(([px, py]) => !!document.elementFromPoint(px!, py!)?.closest('[data-testid="po-delete-go"]'), [x, y]), 'the premise: the card\'s Delete lies under the point tapped').toBe(true)
    await page.waitForTimeout(600); await page.locator(t('po-delete-cancel')).tap(); await expect(ask).toHaveCount(0)
  }
  expect(await page.evaluate(() => !!(window as any).PEOPLE.snap.deleted), 'nobody deleted').toBe(false)
  await expect(page.locator(t('cell-snap-2026-12-14')), 'nobody posted out').not.toHaveClass(/gone/)
  await w.context.close()
})
test('D287 (3), D1628 on a desktop: the posting sheet wheeled under "Delete Cinch?": the question stays whole inside the sheet', async ({ browser, baseURL }) => {
  test.setTimeout(60_000)
  const w = await at(browser, baseURL, 1536, 864), { page } = w
  await posting(w); await page.setViewportSize({ width: 1536, height: 240 })
  await page.getByTestId('po-confirm').click()
  const ask = page.locator(t('po-delete-ask')); await expect(ask).toBeVisible()
  const see = () => page.evaluate(() => {
    const c = document.querySelector('[data-testid="po-delete-ask"]')!, s = c.closest('.bidsheet')!, r = c.getBoundingClientRect(), f = s.getBoundingClientRect()
    return { over: r.top - f.top, under: f.bottom - r.bottom, at: s.scrollTop, room: s.scrollHeight - s.clientHeight }
  })
  const f = (await page.locator('.bidsheet').first().boundingBox())!
  await page.mouse.move(f.x + f.width - 8, f.y + 40)
  const seen: number[] = []
  for (const dy of [-120, -120, -120, -120, -120, 120, 120, 120, 120, 120]) {
    await page.mouse.wheel(0, dy); await page.waitForTimeout(60)
    const m = await see(); seen.push(m.at)
    expect(m.room, 'the premise: the sheet scrolls').toBeGreaterThan(60)
    expect(m.over, `at ${m.at} of ${m.room}`).toBeGreaterThanOrEqual(0); expect(m.under, `at ${m.at} of ${m.room}`).toBeGreaterThanOrEqual(0)
    for (const b of await ask.locator('button').all()) await expect(b).toBeInViewport({ ratio: 1 })
  }
  expect(Math.max(...seen) - Math.min(...seen), 'the premise: it did scroll').toBeGreaterThan(60)
  await w.context.close()
})

/* A PRACTISED HAND IS NEVER HELD BACK (D4347, D4272): the press that raised a question, made again, answers nothing (above), but an answer that hangs clear
   of its control is taken as fast as he presses it. The two points nearest each other, the control's and the answer's, 0.3 s apart */
async function nearest(page: Page, control: string, answer: string) {
  return page.evaluate(([a, b]) => {
    const r = document.querySelector(a!)!.getBoundingClientRect(), q = document.querySelector(b!)!.getBoundingClientRect(), into = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo + 1), hi - 1)
    const x = into((q.left + q.right) / 2, r.left + 9, r.right - 9), y = into((q.top + q.bottom) / 2, r.top, r.bottom), to = { x: into(x, q.left + 9, q.right - 9), y: into(y, q.top, q.bottom) }   // (off its rounded corners)
    return { from: { x, y }, to, apart: Math.hypot(to.x - x, to.y - y), on: !!document.elementFromPoint(to.x, to.y)?.closest(b!) }
  }, [control, answer])
}
for (const [name, width, height] of [['his iPhone\'s width, 402', 402, 874], ['a desktop', 1536, 864]] as const) {
  test(`D4347, D4346 at ${name}: a question answered 0.3 s after it is raised, at the answer's nearest point: the Input window's cross, and the posting's "Delete Cinch?"`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const w = await at(browser, baseURL, width, height), { page } = w, phone = w.tall === TODAY.phone
    const at2 = (p: { x: number; y: number }) => (phone ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y))
    /* raised once to see where the answer hangs, put back by Escape; then the two presses */
    const fast = async (control: string, answer: string, ask: string) => {
      await w.press(control); await expect(page.locator(t(ask))).toBeVisible(); await page.waitForTimeout(350)
      const p = await nearest(page, control, t(answer))
      expect(p.apart, 'the premise: it hangs clear of its control').toBeGreaterThanOrEqual(24); expect(p.on, 'the premise: the point is the answer').toBe(true)
      await page.keyboard.press('Escape'); await expect(page.locator(t(ask))).toHaveCount(0); await page.waitForTimeout(600)
      await at2(p.from); await page.waitForTimeout(300); expect(await page.locator(t(ask)).count(), 'raised').toBe(1); await at2(p.to)
      await expect(page.locator(t(ask)), `${answer}: answered`).toHaveCount(0)
    }
    await login(page); await file(w); await open(w)
    await page.fill('#inpEditOwnTitle', TITLE + ' 2')
    await fast(t('win-inputedit-x'), 'inped-escask-stay', 'inped-escask')
    await expect(page.locator('#inpEditOwnTitle'), 'Keep editing kept it').toHaveValue(TITLE + ' 2')
    await page.waitForTimeout(600)
    await fast(t('win-inputedit-x'), 'inped-escask-go', 'inped-escask'); await expect(page.locator(WIN)).toHaveCount(0)
    await w.context.close()

    const v = await at(browser, baseURL, width, height)
    await posting(v)
    const pg = v.page, tap = (p: { x: number; y: number }) => (phone ? pg.touchscreen.tap(p.x, p.y) : pg.mouse.click(p.x, p.y))
    await v.press(t('po-confirm')); await expect(pg.locator(t('po-delete-ask'))).toBeVisible(); await pg.waitForTimeout(350)
    const p = await nearest(pg, t('po-confirm'), t('po-delete-go'))
    expect(p.apart, 'the premise: it hangs clear of its control').toBeGreaterThanOrEqual(24); expect(p.on, 'the premise: the point is the answer').toBe(true)
    await v.press(t('po-delete-cancel')); await pg.waitForTimeout(600)
    await tap(p.from); await pg.waitForTimeout(300); expect(await pg.locator(t('po-delete-ask')).count(), 'raised').toBe(1); await tap(p.to)
    await expect(pg.locator(t('po-delete-ask'))).toHaveCount(0)
    await expect(pg.locator(t('cell-snap-2026-12-14')), 'Delete was pressed: posted out from that day').toHaveClass(/gone/)
    await v.context.close()
  })
}
