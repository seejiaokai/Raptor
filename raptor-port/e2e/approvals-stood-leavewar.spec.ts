/* APPROVALS: NO STRAY TAP DECIDES A LEAVE (his D4799, D4416, D4794, D4795; chat 666, 30 Dec 26: the last fix of the lines' guard, step 7 of
   docs/superpowers/plans/2026-12-30-lw-his-five-answers-plan.md). What only a browser can say: where the lines, their buttons and the windows really stand, which
   press the browser makes a click of, and where it delivers it. What was saved is read beside the screen, from the browser's own store, each time. The rule's own
   cases, on a clock of the test's: src/leavewar/ui/apprstood.test.tsx. */
import { expect, test, type Page } from '@playwright/test'
import { lwRole, noteRefusals, openLeaveWar, refusedOn, timedPresses } from './app'

const isPhone = () => test.info().project.name === 'lw-phone'
type Spot = { x: number; y: number }
const T = (id: string) => `[data-testid="${id}"]`
const press = (page: Page, p: Spot) => (isPhone() ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y))
const middle = async (page: Page, sel: string): Promise<Spot> => { const b = (await page.locator(sel).first().boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
/** every line on the screen, by the man and the dates */
const lines = (page: Page) => page.evaluate(() => [...document.querySelectorAll('.appr-line')].map(l => `${l.getAttribute('data-testid')} ${l.querySelector('.appr-dlink')!.textContent}`))
/** every bid as it is SAVED: what the browser keeps of the war's own records (a bid approved is one no more, a refused one says so), once the save has landed */
const saved = async (page: Page) => {
  const now = () => page.evaluate(() => Object.keys(localStorage).filter(k => /leavewar\/.*@rec:/.test(k)).sort().map(k => k + localStorage.getItem(k)).join('\n'))
  let was = await now()
  for (let i = 0; i < 20; i++) { await page.waitForTimeout(250); const n = await now(); if (n === was) return n; was = n }
  return was
}
/** the middle of a button of the first line holding these words, that line brought well clear of the top, the foot and the note, and left to stand */
async function button(page: Page, words: RegExp, name: 'approve' | 'refuse' = 'approve'): Promise<Spot> {
  const line = page.locator('.appr-line', { hasText: words }).first()
  await line.evaluate(l => l.scrollIntoView({ block: 'center' })); await page.waitForTimeout(800)
  const b = (await line.getByTestId(`appr-${name}`).boundingBox())!
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}
async function approvals(page: Page) {
  await page.setViewportSize(isPhone() ? { width: 402, height: 874 } : { width: 1440, height: 900 })
  await page.locator(T('lw-tab-approvals')).click(); await expect(page.locator(T('approvals-page'))).toBeVisible()
  await page.waitForTimeout(700)
}
const bid = (page: Page, date: string, code: string, who = 'bane') => page.evaluate(([w, d, c]) => (window as any).lwSetCell(w, d, c), [who, date, code])
/* his 18 March had a 19 March beside it, taken off again: the bar's Undo gives it back */
async function shortened(page: Page) { for (const [d, c] of [['18', 'LL'], ['19', 'LL'], ['19', '']] as const) await bid(page, `2026-03-${d}`, c) }

test.beforeEach(async ({ page }) => { await openLeaveWar(page, 'a'); await lwRole(page, 'admin') })

/* ------------------------------------------------------------ what a line would decide (7.1, 7.5) ------------------------------------------------------------ */
test('Approvals: an Undo gives a line a day more where it stands, and a quick Approve approves neither day; a later one both (D4799)', async ({ page }) => {
  await shortened(page); await approvals(page)
  const p = await button(page, /18 Mar/), was = await saved(page), top = await page.locator('.appr-line', { hasText: '18 Mar' }).evaluate(l => l.getBoundingClientRect().top)
  await press(page, await middle(page, '#undoBtn')); await page.waitForTimeout(200)
  const line = page.locator('.appr-line', { hasText: /18\D.*19 Mar/ })
  expect(await line.evaluate(l => l.getBoundingClientRect().top), 'the premise: both days, on the line that stood there').toBe(top)
  const both = await lines(page); await press(page, p); await page.waitForTimeout(400)
  expect(await lines(page), 'the quick one decides nothing').toEqual(both)
  const back = await saved(page); expect(back).not.toBe(was); expect(back).toMatch(/pending[^\n]*2026-03-18/); expect(back).toMatch(/pending[^\n]*2026-03-19/)
  await press(page, p); await expect(line).toHaveCount(0)
  expect(await saved(page)).not.toMatch(/2026-03-1[89]/)
})
test('Approvals: the mouse held down on Approve while the keys press Undo decides nothing as it is let go (D4799)', async ({ page }) => {
  test.skip(isPhone(), 'a PC\'s mouse and keyboard')
  await shortened(page); await approvals(page)
  const p = await button(page, /18 Mar/); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.waitForTimeout(100)
  await page.locator('#undoBtn').focus(); await page.keyboard.press('Enter'); await expect(page.locator('.appr-line', { hasText: /18\D.*19 Mar/ })).toHaveCount(1)
  const both = await lines(page), was = await saved(page)
  await page.waitForTimeout(900); await page.mouse.up(); await page.waitForTimeout(300)
  expect(await lines(page)).toEqual(both); expect(await saved(page)).toBe(was)
})
test('Approvals: Space held on "Approve all", Enter pressed there, Space let go 0.8 s later: it asks, and approves nothing; a press of its own does (D4062)', async ({ page }) => {
  test.skip(isPhone(), 'a PC\'s keyboard')
  await approvals(page); const both = await lines(page), was = await saved(page)
  const all = page.locator(T('appr-approve-all')); await all.focus()
  await page.keyboard.down(' '); await page.waitForTimeout(100); await page.keyboard.press('Enter'); await expect(all).toHaveClass(/armed/)
  await page.waitForTimeout(800); await page.keyboard.up(' '); await page.waitForTimeout(300)
  expect(await lines(page), 'Space went down before it asked').toEqual(both); expect(await saved(page)).toBe(was)
  await expect(all).toHaveClass(/armed/)
  await page.keyboard.press(' '); await expect(page.locator('.appr-line'), 'a press of its own').toHaveCount(0)
})

/* A QUESTION OF "Approve all" IS THE ONE A PRESS BEGAN ON (step 8.4): held through Escape, a press is of a question that has gone */
test('Approvals: the mouse held down on "Approve all" asking, Escape, the mouse let go there: it asks nothing afresh, and one Enter on it later only asks (D4416, D4062)', async ({ page }) => {
  test.skip(isPhone(), 'a PC\'s mouse and keyboard')
  await approvals(page); const both = await lines(page), was = await saved(page), all = page.locator(T('appr-approve-all'))
  await all.focus(); await page.keyboard.press('Enter'); await expect(all).toHaveClass(/armed/); await page.waitForTimeout(900)
  /* (its right end, where the button stands whichever words it wears) */
  const b = (await all.boundingBox())!, p = { x: b.x + b.width - 12, y: b.y + b.height / 2 }
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.waitForTimeout(100); await page.keyboard.press('Escape'); await expect(all).not.toHaveClass(/armed/)
  expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('button')?.getAttribute('data-testid'), p), 'the premise: that very button is under the mouse').toBe('appr-approve-all')
  await page.waitForTimeout(200); await page.mouse.up(); await page.waitForTimeout(300); await expect(all, 'the mouse let go').not.toHaveClass(/armed/)
  await page.waitForTimeout(800); await all.focus(); await page.keyboard.press('Enter'); await expect(all).toHaveClass(/armed/); await page.waitForTimeout(300)
  expect(await lines(page)).toEqual(both); expect(await saved(page)).toBe(was)
})
test('Approvals: Space held down on "Approve all" asking, Escape, Enter asks again, Space let go 0.8 s later: it approves nothing; a press of its own does (D4416, D4062)', async ({ page }) => {
  test.skip(isPhone(), 'a PC\'s keyboard')
  await approvals(page); const both = await lines(page), was = await saved(page), all = page.locator(T('appr-approve-all'))
  await all.focus(); await page.keyboard.press('Enter'); await expect(all).toHaveClass(/armed/); await page.waitForTimeout(900)
  await page.keyboard.down(' '); await page.waitForTimeout(100); await page.keyboard.press('Escape'); await expect(all).not.toHaveClass(/armed/)
  await page.keyboard.press('Enter'); await expect(all).toHaveClass(/armed/); await page.waitForTimeout(800); await page.keyboard.up(' '); await page.waitForTimeout(300)
  expect(await lines(page)).toEqual(both); expect(await saved(page)).toBe(was); await expect(all).toHaveClass(/armed/)
  await page.keyboard.press(' '); await expect(page.locator('.appr-line'), 'a press of its own').toHaveCount(0)
})

/* ------------------------------------------------------------ a button that moves inside its line (7.2) ------------------------------------------------------------ */
test('Approvals: the window widened till Approve stands where Refuse was, or Refuse where Approve was: a click 0.1 s later there decides nothing, one a second later does (D4799)', async ({ page }) => {
  /* (a phone's page grows so in a split screen, or a phone that folds) */
  const from = isPhone() ? 402 : 1200, height = isPhone() ? 874 : 900
  await approvals(page); await page.locator(T('appr-all')).click()
  const both = () => page.evaluate(() => { const l = document.querySelector('.appr-line')!, at = (s: string) => { const r = l.querySelector(s)!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width } }; return { top: l.getBoundingClientRect().top, sides: [at('.appr-ok'), at('.appr-no')].sort((a, b) => a.x - b.x) } })
  await page.setViewportSize({ width: from, height }); await page.waitForTimeout(300)
  const was = await both(); let to = 0
  for (let w = from + 10; w <= from + 300 && !to; w += 10) {
    await page.setViewportSize({ width: w, height }); await page.waitForTimeout(100)
    const now = await both(); if (Math.abs(now.sides[0]!.x - was.sides[1]!.x) < now.sides[0]!.w / 2 - 4 && Math.abs(now.sides[0]!.y - was.sides[1]!.y) < 8) to = w
  }
  expect(to, 'the premise: a width that puts one where the other was').toBeGreaterThan(0)
  await page.setViewportSize({ width: from, height }); await page.waitForTimeout(1200)
  const list = await lines(page), kept = await saved(page), p = was.sides[1]!
  await page.setViewportSize({ width: to, height }); await page.waitForTimeout(100); await press(page, p); await page.waitForTimeout(300)
  expect(await lines(page)).toEqual(list); expect(await saved(page)).toBe(kept)
  await page.waitForTimeout(800); await press(page, p); await expect(page.locator('.appr-line')).toHaveCount(list.length - 1)
  expect(await saved(page)).not.toBe(kept)
})

/* ------------------------------------------------------------ the calendar gone (7.3) ------------------------------------------------------------ */
/* (the page, or a PC's box, scrolled just to the end of the list with the calendar up: as it goes, the browser brings it back by as much as the calendar took) */
test('Approvals: "Pick dates…" closed with the list at its end, the lines lying just where they lay: a tap 0.1 s later decides nothing, one a second later does (D4794)', async ({ page }) => {
  for (let d = 1; d <= 29; d += 2) await bid(page, `2026-06-${String(d).padStart(2, '0')}`, 'LL')
  await approvals(page)
  /* (a PC's list has a box of its own that scrolls; on a phone the page does) */
  const without = await page.evaluate(() => { const s = document.querySelector('.appr-scroll') ?? document.scrollingElement!; return s.scrollHeight - s.clientHeight })
  expect(without, 'the premise: a list longer than the screen').toBeGreaterThan(100)
  await page.getByTestId('appr-pick').click(); await expect(page.locator(T('appr-range'))).toBeVisible()
  /* (how much the calendar takes: the first line's place with it and without, at the same scroll) */
  await page.evaluate(to => { const s = document.querySelector('.appr-scroll') ?? document.scrollingElement!, h = document.querySelector('.appr-pickpop')!, c = getComputedStyle(h); s.scrollTop = to + h.getBoundingClientRect().height + parseFloat(c.marginTop) + parseFloat(c.marginBottom) }, without)
  await page.waitForTimeout(900)
  const spot = () => page.evaluate(() => { const b = [...document.querySelectorAll('.appr-ok')].filter(b => { const r = b.getBoundingClientRect(); return r.top > 160 && r.bottom < innerHeight - 120 })[1]!, r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, i: [...document.querySelectorAll('.appr-ok')].indexOf(b) } })
  const p = await spot(), list = await lines(page), kept = await saved(page)
  await page.keyboard.press('Escape'); await expect(page.locator(T('appr-range'))).toHaveCount(0)
  await press(page, p); await page.waitForTimeout(300)
  const now = await page.evaluate(i => { const r = document.querySelectorAll('.appr-ok')[i]!.getBoundingClientRect(); return r.y + r.height / 2 }, p.i)
  expect(Math.abs(now - p.y), 'the premise: it lies where it lay').toBeLessThan(1)
  expect(await lines(page)).toEqual(list); expect(await saved(page)).toBe(kept)
  await page.waitForTimeout(800); await press(page, p); await expect(page.locator('.appr-line')).toHaveCount(list.length - 1)
  expect(await saved(page)).not.toBe(kept)
})

/* ------------------------------------------------------------ "Approve all" forgets (7.4) ------------------------------------------------------------ */
test('Approvals: "Approve all" asking, "Pick dates…" opened and closed: one more tap on it approves nothing, it only asks again (D4416)', async ({ page }) => {
  await approvals(page); const all = page.locator(T('appr-approve-all')), list = await lines(page), kept = await saved(page)
  await press(page, await middle(page, T('appr-approve-all'))); await expect(all).toHaveClass(/armed/); await page.waitForTimeout(800)
  await press(page, await middle(page, T('appr-pick'))); await expect(page.locator(T('appr-range'))).toBeVisible(); await expect(all).not.toHaveClass(/armed/)
  await page.waitForTimeout(800); await press(page, await middle(page, T('appr-pick'))); await expect(page.locator(T('appr-range'))).toHaveCount(0)
  await page.waitForTimeout(1000); await press(page, await middle(page, T('appr-approve-all'))); await expect(all).toHaveClass(/armed/)
  expect(await lines(page)).toEqual(list); expect(await saved(page)).toBe(kept)
  /* his own scroll is no press: it still asks, and the second tap approves */
  await page.waitForTimeout(800)
  if (!isPhone()) { await page.mouse.move(700, 600); await page.mouse.wheel(0, 40); await page.waitForTimeout(400); await expect(all).toHaveClass(/armed/) }
  await press(page, await middle(page, T('appr-approve-all'))); await expect(page.locator('.appr-line')).toHaveCount(0)
})
for (const k of ['Enter', ' ']) test(`Approvals: "Approve all" asking, ${k === ' ' ? 'Space' : k} on the dates of a line that has just moved, which ignores it: it asks no more, and one Enter on it approves nothing (D4416)`, async ({ page }) => {
  test.skip(isPhone(), 'a PC\'s keyboard')
  for (let d = 1; d <= 29; d += 2) await bid(page, `2026-06-${String(d).padStart(2, '0')}`, 'LL')
  await approvals(page); const all = page.locator(T('appr-approve-all')), list = await lines(page), kept = await saved(page)
  await all.focus(); await page.keyboard.press('Enter'); await expect(all).toHaveClass(/armed/); await page.waitForTimeout(800)
  /* the list moved by the page and the keys put on a line's dates in one turn, so the key falls inside the line's wait however slow the machine */
  await page.evaluate(() => { document.querySelector('.appr-scroll')!.scrollTop += 60; document.querySelectorAll<HTMLElement>('.appr-line .appr-dlink')[3]!.focus({ preventScroll: true }) })
  await page.keyboard.press(k); await expect(page.locator(T('approvals-page')), 'the premise: the dates ignored it').toBeVisible(); await expect(all).not.toHaveClass(/armed/)
  await page.waitForTimeout(800); await all.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300)
  expect(await lines(page)).toEqual(list); expect(await saved(page)).toBe(kept); await expect(all, 'it only asks').toHaveClass(/armed/)
})
test('Approvals: "Approve all" asking, the top bar\'s greyed Undo pressed, which makes no click: it asks no more (D4416)', async ({ page }) => {
  await approvals(page); const all = page.locator(T('appr-approve-all')), undo = page.locator('#undoBtn'); await expect(undo).toBeVisible()
  expect(await undo.evaluate(b => (b as HTMLButtonElement).disabled || b.getAttribute('aria-disabled') === 'true'), 'the premise: nothing to undo').toBe(true)
  await press(page, await middle(page, T('appr-approve-all'))); await expect(all).toHaveClass(/armed/); await page.waitForTimeout(700)
  await press(page, await middle(page, '#undoBtn')); await expect(all).not.toHaveClass(/armed/)
})

/* ------------------------------------------------------------ the outline of a line an Undo brought back (7.6, 8.5) ------------------------------------------------------------ */
test('Approvals: an Undo by the keys with "Pick dates…" up, the calendar closed 5 s later: the line\'s outline begins its six seconds again (D4013)', async ({ page }) => {
  await approvals(page); await press(page, await button(page, /./)); await expect(page.locator(T('appr-note'))).toBeVisible()
  await page.waitForTimeout(800); await press(page, await middle(page, T('appr-pick'))); await expect(page.locator(T('appr-range'))).toBeVisible()
  await page.locator('#undoBtn').focus(); await page.keyboard.press('Enter'); const line = page.locator('.appr-line.lw-ring'); await expect(line).toHaveCount(1)
  const clock = () => line.evaluate(l => Number(l.getAnimations().find(a => (a as CSSAnimation).animationName === 'lwring')?.currentTime ?? -1))
  await expect.poll(clock, { timeout: 8000, message: 'the browser\'s own clock of it' }).toBeGreaterThan(4800)
  const row = await line.elementHandle(); await page.keyboard.press('Escape'); await expect(page.locator(T('appr-range'))).toHaveCount(0)
  const t = await clock(); expect(t, 'begun again').toBeGreaterThanOrEqual(0); expect(t).toBeLessThan(3000)
  expect(await line.evaluate((l, r) => l === r, row), 'the very line').toBe(true)
  await page.waitForTimeout(2000); expect(await line.evaluate(l => getComputedStyle(l).boxShadow), 'and it is seen').toContain('rgb(59, 198, 232)')
})

test('Approvals: two Undos 2 s apart, each giving the same line a day back: its outline begins its six seconds again at the second (D4013)', async ({ page }) => {
  for (const [d, c] of [['18', 'LL'], ['19', 'LL'], ['20', 'LL'], ['20', ''], ['19', '']] as const) await bid(page, `2026-03-${d}`, c)
  await approvals(page); await press(page, await middle(page, '#undoBtn')); const line = page.locator('.appr-line.lw-ring'); await expect(line).toHaveCount(1)
  const clock = () => line.evaluate(l => Number(l.getAnimations().find(a => (a as CSSAnimation).animationName === 'lwring')?.currentTime ?? -1)), row = await line.elementHandle()
  await expect.poll(clock, { timeout: 8000 }).toBeGreaterThan(2000)
  await press(page, await middle(page, '#undoBtn')); await expect(page.locator('.appr-line.lw-ring', { hasText: /18\D.*20 Mar/ })).toHaveCount(1)
  const t = await clock(); expect(await line.evaluate((l, r) => l === r, row), 'the premise: the very row').toBe(true); expect(t, 'begun again').toBeGreaterThanOrEqual(0); expect(t).toBeLessThan(1500)
})

/* ------------------------------------------------------------ a second tap where the first pressed something else (7.7) ------------------------------------------------------------ */
/** two taps (or a mouse's double click) at one spot, `gap` apart, neither waiting for the page */
async function twice(page: Page, p: Spot, gap = 200) {
  if (!isPhone()) return page.mouse.dblclick(p.x, p.y, { delay: 20 })
  const cdp = await page.context().newCDPSession(page), t0 = Date.now()
  const send = async (type: 'touchStart' | 'touchEnd', ms: number) => { await new Promise<void>(r => setTimeout(r, Math.max(0, t0 + ms - Date.now()))); await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' ? [p] : [], timestamp: (t0 + ms) / 1000 }) }
  await Promise.all([send('touchStart', 0), send('touchEnd', 50), send('touchStart', gap), send('touchEnd', gap + 50)]); await cdp.detach()
}
/** Approvals with the side menu open, and a place on the dark strip beside it with a line's Refuse beneath */
async function menuOverRefuse(page: Page): Promise<Spot> {
  await approvals(page)
  /* (a PC's window made narrow enough for ☰, wide enough for the PC's own lines) */
  if (!isPhone()) { await page.setViewportSize({ width: 780, height: 900 }); await page.waitForTimeout(800) }
  await expect(page.locator('#burger')).toBeVisible()
  await page.locator('.appr-no').first().evaluate(b => { for (let n = b.parentElement; n; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== 'visible') n.scrollLeft = 9999 }); await page.waitForTimeout(800)
  const b = (await page.locator('.appr-no').first().boundingBox())!, width = page.viewportSize()!.width, p = { x: Math.min(b.x + b.width, width) - 8, y: b.y + b.height / 2 }
  await press(page, await middle(page, '#burger')); await expect(page.locator('#drawer')).toBeVisible(); await page.waitForTimeout(700)
  expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.drawer-panel, .appr-line'), p), 'the premise: the dark strip').toBe(false)
  return p
}
const nowRefuse = async (page: Page, p: Spot) => expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('button')?.getAttribute('data-testid'), p), 'the premise: the menu has gone, and Refuse is there').toBe('appr-refuse')
test('Approvals: the side menu closed by two quick taps on the dark strip beside it, a line\'s Refuse beneath: that leave is not refused; a later tap there refuses it (D4795)', async ({ page }) => {
  const p = await menuOverRefuse(page), list = await lines(page), kept = await saved(page)
  await twice(page, p); await page.waitForTimeout(500); await nowRefuse(page, p)
  expect(await lines(page)).toEqual(list); expect(await saved(page)).toBe(kept)
  await page.waitForTimeout(500); await press(page, p); await expect(page.locator('.appr-line')).toHaveCount(list.length - 1)
  expect(await saved(page)).not.toBe(kept)
})
/* WHICH KEY MAKES THE SECOND TAP HIS OWN, AND WHEN (step 8.2; D4890, its reading 5): Enter, Space or Escape alone, once the first finger was lifted and before the second is down */
for (const [name, key, when, his] of [['Shift between them', 'Shift', 'between', false], ['Shift while the second finger is down', 'Shift', 'second down', false],
  ['Escape while the second finger is down', 'Escape', 'second down', false], ['Escape between them', 'Escape', 'between', true]] as const) {
  test(`Approvals: the side menu closed by a tap on the dark strip, and a second tap there with ${name}: Refuse beneath ${his ? 'refuses, for that tap is his own' : 'decides nothing'} (D4795, D4890)`, async ({ page }) => {
    test.skip(!isPhone(), 'fingers, with a keyboard beside the screen')
    const p = await menuOverRefuse(page), list = await lines(page), kept = await saved(page)
    const cdp = await page.context().newCDPSession(page), t0 = Date.now()
    const send = async (type: 'touchStart' | 'touchEnd', ms: number) => { await page.waitForTimeout(Math.max(0, t0 + ms - Date.now())); await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' ? [p] : [], timestamp: (t0 + ms) / 1000 }) }
    /* (each in its order. The browser gives a touch the time at which it hears it, whatever stamp is sent) */
    await send('touchStart', 0); await send('touchEnd', 50); if (when === 'between') await page.keyboard.press(key)
    await send('touchStart', 250); if (when !== 'between') await page.keyboard.press(key); await send('touchEnd', 350)
    await page.waitForTimeout(500)
    if (his) { await expect(page.locator('.appr-line')).toHaveCount(list.length - 1); expect(await saved(page)).not.toBe(kept); return }
    await nowRefuse(page, p); expect(await lines(page)).toEqual(list); expect(await saved(page)).toBe(kept)
  })
}

/* ------------------------------------------------------- one by one, quickly (step 9; D4891) ------------------------------------------------------- */
/** presses at one spot, a thumb's, the clicks of a PC's mouse counted as a quick run; or each at a spot of its own */
const run = (page: Page, where: Spot | Spot[], times: number[], held = 90) =>
  timedPresses(page, isPhone(), times.map((at, i) => ({ p: Array.isArray(where) ? where[i]! : where, at, held, n: Array.isArray(where) ? 1 : i + 1 })))
/** from now on, when each press was lifted, and how many lines stood before the first */
const noteLifts = (page: Page) => page.evaluate(() => { const w = window as unknown as { __ups: number[]; __n0: number }; w.__ups = []; w.__n0 = document.querySelectorAll('.appr-line').length; window.addEventListener('pointerup', e => w.__ups.push(e.timeStamp), true) })
/** ONE BY ONE: press `i` goes down `gap` ms after press `from`, and never before press `from` has taken its line off the list and the lines have come to rest: a slow machine draws the list
 *  later, and a press made while a line still slides is rightly ignored (D4891; what it waits for, never a longer time: D87). A press lost is not made up for: after 6 s the next goes down all the same,
 *  and the count at the end is one short. The times between them stand in the report */
async function oneByOne(page: Page, where: Spot | Spot[], n: number, gap = 500, held = 90) {
  await noteLifts(page)
  await timedPresses(page, isPhone(), Array.from({ length: n }, (_, i) => ({ p: Array.isArray(where) ? where[i]! : where, at: i * gap, held, n: Array.isArray(where) ? 1 : i + 1, after: i ? atRest(page, i, i, gap - held) : undefined })))
  const ups = await page.evaluate(() => (window as unknown as { __ups: number[] }).__ups)
  test.info().annotations.push({ type: 'from press to press', description: ups.slice(1).map((t, i) => Math.round(t - ups[i]!)).join(', ') + ' ms' })
}
/** `lifts` presses lifted, the last of them `ms` ago, `gone` lines decided, and none still sliding; with less motion set nothing slides, and the line keeps the slide's 0.2 s from its drawing all the same (Step 9.1) */
const atRest = (page: Page, lifts: number, gone: number, ms: number) => page.evaluate(([lifts, gone, ms]) => new Promise<void>(ok => {
  const w = window as unknown as { __ups: number[]; __n0: number }, t0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches ? 220 : 0; let drawn = Infinity
  const look = () => {
    const l = [...document.querySelectorAll('.appr-line')], now = performance.now(), last = w.__ups[lifts! - 1]
    if (l.length === w.__n0 - gone!) drawn = Math.min(drawn, now)
    if ((last !== undefined && now - last >= ms! && now - drawn >= still && l.every(e => !e.getAnimations().length)) || now - t0 > 6000 * lifts!) ok(); else requestAnimationFrame(look)
  }
  look()
}), [lifts, gone, ms])
/** which lines stood as each press was lifted, just before its click: which press decided, and whom, not only how many did (a lift, for the page stops a press it refuses before this could hear it) */
async function linesAtEach(page: Page): Promise<() => Promise<string[][]>> {
  await page.evaluate(() => { const w = window as unknown as { __at: string[][] }; w.__at = []; window.addEventListener('pointerup', () => w.__at.push([...document.querySelectorAll('.appr-line')].map(l => `${l.getAttribute('data-testid')} ${l.querySelector('.appr-dlink')!.textContent}`)), true) })
  return () => page.evaluate(() => (window as unknown as { __at: string[][] }).__at)
}
/** WHICH WAY EACH OF THESE LINES IS SAVED, read from what the browser keeps: its request, waiting or refused; or, the request gone, the approved leave itself, filed for that man on that day; both at once is said */
async function ways(page: Page, of: string[]): Promise<string[]> {
  await saved(page)
  return page.evaluate(of => {
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], rows = (re: RegExp) => Object.keys(localStorage).filter(k => re.test(k)).map(k => JSON.parse(localStorage.getItem(k)!))
    const bids = rows(/@rec:/), leave = rows(/inputs\//)
    return of.map(l => {
      const [, who, rest] = /^appr-line-(\S+) (.*)$/.exec(l)!, [, day, mon] = /(\d+)(?: ([A-Z][a-z]{2}))?/.exec(rest!)!, m = mon ?? /\d ([A-Z][a-z]{2})/.exec(rest!)![1]!
      const bid = bids.find(b => b.kind === 'request' && b.pid === who && b.date === `2026-${String(MON.indexOf(m) + 1).padStart(2, '0')}-${day!.padStart(2, '0')}`)
      const filed = leave.some(i => i.lw && i.yr === 2026 && i.date === `${m} ${Number(day)}` && i.people?.some((p: { p: string }) => p.p === who))
      return bid ? bid.state + (filed ? ' AND APPROVED' : '') : filed ? 'approved' : 'NEITHER'
    })
  }, of)
}
/** these lines, `n` of them from `i` on decided so, the rest as they were */
const decided = (was: string[], how: string[], i = 0) => was.map((_, k) => how[k - i] ?? 'pending')
/** every request saved, whose it is, its day, its kind and half, and how it stands: nothing else among them may change */
const requests = async (page: Page): Promise<string[]> => { await saved(page); return page.evaluate(() => Object.keys(localStorage).filter(k => /@rec:/.test(k)).map(k => JSON.parse(localStorage.getItem(k)!)).filter(b => b.kind === 'request').map(b => `${b.pid} ${b.date} ${b.code}: ${b.state}`).sort()) }
/** SAVED, AND WHICH WAY: `n` of these lines from `i` on decided so, the rest as they were; and of all the requests saved (`had`, before), theirs alone changed, a day each */
async function savedSo(page: Page, had: string[], was: string[], how: string[], i = 0) {
  expect(await ways(page, was), 'saved, and which way').toEqual(decided(was, how, i))
  const now = await requests(page), less = (a: string[], b: string[]) => { const left = [...b]; return a.filter(x => { const k = left.indexOf(x); if (k < 0) return true; left.splice(k, 1); return false }) }
  const gone = less(had, now), whose = was.slice(i, i + how.length).map(l => /^appr-line-(\S+)/.exec(l)![1]!)
  expect(gone.map(x => x.split(' ')[0]).sort(), 'these requests alone are no longer waiting').toEqual([...whose].sort())
  expect(gone.every(x => x.endsWith(': pending')), 'each had waited').toBe(true)
  const no = less(now, had); expect(no.map(x => x.split(' ')[0]).sort(), 'and those refused alone are kept, as refused').toEqual(whose.filter((_, k) => how[k] === 'refused').sort())
  expect(no.every(x => gone.includes(x.replace(/refused$/, 'pending'))), 'each the very one').toBe(true)
}
/** a list longer than the screen, at its top (fifteen bids: most of a test's 30 s on a slow machine, so it is given three times that) */
async function longList(page: Page) { test.slow(); for (let d = 1; d <= 29; d += 2) await bid(page, `2026-06-${String(d).padStart(2, '0')}`, 'LL'); await approvals(page) }
for (const [name, way] of [['approve', 'approved'], ['refuse', 'refused']] as const) {
  test(`Approvals: four quick presses on the first line's ${name}, begun 0.5 s apart, a thumb that stays where it is: four leaves decided, the next left as they were (D4891)`, async ({ page }) => {
    await longList(page)
    const p = await middle(page, `.appr-line ${T('appr-' + name)}`), was = await lines(page), had = await requests(page)
    await oneByOne(page, p, 4)
    await expect(page.locator('.appr-line')).toHaveCount(was.length - 4); expect(await lines(page)).toEqual(was.slice(4))
    await savedSo(page, had, was, Array(4).fill(way))
  })
  /* The next line's button lay under the note "Approved … Undo": the note went and came again as two drawings, and that line, slid up under his thumb, waited as one the note had uncovered */
  test(`Approvals: the same on the line just above the note, by ${name}: four decided there too (D4891)`, async ({ page }) => {
    test.skip(!isPhone(), 'a phone\'s note lies over the list')
    await longList(page); await run(page, await middle(page, `.appr-line ${T('appr-approve')}`), [0]); await expect(page.locator(T('appr-note'))).toBeVisible(); await page.waitForTimeout(400)   // (the slide over)
    const i = await page.evaluate(sel => {
      const mid = (e: Element) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 }, note = document.querySelector('.appr-note')!, all = [...document.querySelectorAll(sel)]
      const next = all.findIndex(b => mid(b) > mid(note)); window.scrollBy(0, mid(all[next]!) - mid(note)); return next - 1
    }, T('appr-' + name))
    await page.waitForTimeout(800)
    const at = async (n: number) => (await page.locator(T('appr-' + name)).nth(n).boundingBox())!, b = await at(i), under = await at(i + 1), note = (await page.locator('.appr-note').boundingBox())!
    expect([b.y + b.height <= note.y, under.y < note.y + note.height && under.y + under.height > note.y], `the premise: this one clear of the note, the next under it (${JSON.stringify({ i, b, under, note })})`).toEqual([true, true])
    const was = await lines(page), had = await requests(page)
    await expect(page.locator(T('appr-note')), 'the premise: the note still there').toBeVisible()
    await oneByOne(page, { x: b.x + b.width / 2, y: b.y + b.height / 2 }, 4)
    await expect(page.locator('.appr-line')).toHaveCount(was.length - 4); expect(await lines(page)).toEqual([...was.slice(0, i), ...was.slice(i + 4)])
    await savedSo(page, had, was, Array(4).fill(way), i)
  })
  test(`Approvals: a quick double tap on the first line's ${name}, 0.2 s apart: that one leave alone (D4036, D4891)`, async ({ page }) => {
    await longList(page); const p = await middle(page, `.appr-line ${T('appr-' + name)}`), was = await lines(page), had = await requests(page)
    await run(page, p, [0, 200], 60); await page.waitForTimeout(500)
    expect(await lines(page)).toEqual(was.slice(1)); await savedSo(page, had, was, [way])
  })
  /* (as the lines slide up, the second of the three falls on the bare list or on a line still moving: it decides nothing, and took the third with it: before D4892 this failed 4 of 4) */
  for (const less of [false, true]) test(`Approvals: a double tap on the first line's ${name}, then a tap he means 0.7 s after the first${less ? ', with less motion set' : ''}: two leaves, and the stray tap costs nothing (D4892, D4891)`, async ({ page }) => {
    if (less) await page.emulateMedia({ reducedMotion: 'reduce' })
    await longList(page); const p = await middle(page, `.appr-line ${T('appr-' + name)}`), was = await lines(page), had = await requests(page)
    const met = await linesAtEach(page); await noteLifts(page); await timedPresses(page, isPhone(), [0, 150, 700].map((at, i) => ({ p, at, held: 60, n: i + 1, after: i === 2 ? atRest(page, 2, 1, 490) : undefined }))); await expect(page.locator('.appr-line')).toHaveCount(was.length - 2); expect(await met(), 'the first decided one, the stray one none').toEqual([was, was.slice(1), was.slice(1)]); expect(await lines(page)).toEqual(was.slice(2)); await savedSo(page, had, was, [way, way])
  })
}
for (const less of [false, true]) test(`Approvals: Approve, a stray tap where Refuse stood, then Refuse there 0.7 s after the first${less ? ', with less motion set' : ''}: two leaves, each its own way (D4892, D4891)`, async ({ page }) => {
  if (less) await page.emulateMedia({ reducedMotion: 'reduce' })
  await longList(page); const a = await middle(page, `.appr-line ${T('appr-approve')}`), b = await middle(page, `.appr-line ${T('appr-refuse')}`), was = await lines(page), had = await requests(page)
  const met = await linesAtEach(page); await noteLifts(page); await timedPresses(page, isPhone(), [{ p: a, at: 0, held: 60, n: 1 }, { p: b, at: 150, held: 60, n: 1 }, { p: b, at: 700, held: 60, n: 2, after: atRest(page, 2, 1, 490) }])
  await expect(page.locator('.appr-line')).toHaveCount(was.length - 2); expect(await met(), 'the first decided one, the stray one none').toEqual([was, was.slice(1), was.slice(1)]); expect(await lines(page)).toEqual(was.slice(2)); await savedSo(page, had, was, ['approved', 'refused'])
})
/* what D4892 costs, as he was told: the bell's list goes as a finger lands beside it, and a second tap there decides that leave, as on the live app; Undo brings it back */
for (const [name, way] of [['approve', 'approved'], ['refuse', 'refused']] as const) test(`Approvals: the bell's list closed by a tap beside it, a second 0.2 s later on ${name} there decides that leave alone, and the note's Undo brings it back (D4892)`, async ({ page }) => {
  test.skip(!isPhone(), 'a finger: a mouse\'s single click elsewhere is his')
  await longList(page); await page.waitForTimeout(700); await page.locator('.bellbtn').first().tap(); await expect(page.locator(T('bell-list'))).toBeVisible()
  const spot = await page.evaluate(sel => {
    const over = document.querySelector('[data-testid="bell-list"]')!.getBoundingClientRect(), near = [...document.querySelectorAll('button, a')].map(o => o.getBoundingClientRect())
    for (const b of document.querySelectorAll(`.appr-line ${sel}`)) {
      const q = b.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; if (q.bottom > innerHeight - 90) continue
      for (let dy = -30; dy <= 30; dy += 3) for (let dx = -30; dx <= 30; dx += 3) {
        const X = x + dx, Y = y + dy; if (Math.hypot(dx, dy) > 30 || (Y <= over.bottom + 2 && X >= over.left && X <= over.right) || near.some(k => X > k.left - 9 && X < k.right + 9 && Y > k.top - 9 && Y < k.bottom + 9)) continue
        const e = document.elementFromPoint(X, Y); if (e?.matches('.appr-list, .appr-scroll, .appr-flow, .appr-card, .appr-line') && e.closest('.appr-line') !== b.closest('.appr-line')) return { bare: { x: X, y: Y }, button: { x, y }, line: [...document.querySelectorAll('.appr-line')].indexOf(b.closest('.appr-line')!) }
      }
    }
    return null
  }, T('appr-' + name))
  expect(spot, 'the premise: a bare place within 32 px of a button').not.toBeNull(); const was = await lines(page), had = await requests(page), left = was.filter((_, i) => i !== spot!.line)
  const met = await linesAtEach(page); await run(page, [spot!.bare, spot!.button], [0, 200], 60); await expect(page.locator(T('bell-list'))).toHaveCount(0); await expect(page.locator('.appr-line')).toHaveCount(was.length - 1); expect(await met(), 'the first tap decided nobody').toEqual([was, was]); expect(await lines(page)).toEqual(left); await savedSo(page, had, was, [way], spot!.line)
  await page.waitForTimeout(700); await press(page, await middle(page, T('appr-note-undo'))); await expect(page.locator('.appr-line')).toHaveCount(was.length); expect(await lines(page)).toEqual(was); expect(await requests(page)).toEqual(had); expect(await ways(page, was), 'and no approved leave left behind').toEqual(was.map(() => 'pending'))
})
test('Approvals: Approve, Refuse, Refuse, Approve on the first line, 0.5 s apart: each its own way, and the note\'s Undo takes back the last alone (D4891, D4062)', async ({ page }) => {
  await longList(page); const [yes, no] = [await middle(page, `.appr-line ${T('appr-approve')}`), await middle(page, `.appr-line ${T('appr-refuse')}`)], was = await lines(page), had = await requests(page)
  await oneByOne(page, [yes, no, no, yes], 4)
  await expect(page.locator('.appr-line')).toHaveCount(was.length - 4); const how = ['approved', 'refused', 'refused', 'approved']; await savedSo(page, had, was, how)
  await expect(page.locator(T('appr-note'))).toContainText('Approved'); await page.waitForTimeout(400); await press(page, await middle(page, T('appr-note-undo')))
  await expect(page.locator('.appr-line')).toHaveCount(was.length - 3); expect(await lines(page)).toEqual(was.slice(3)); await savedSo(page, had, was, how.slice(0, 3))   // (the fourth alone back)
})
/* A PC'S SCROLL BAR GOES WITH THE LINE THAT NEEDED IT, and Approve stands where Refuse was. The lines are 1128 wide at least and 1240 at most: in a window between, they grow and their
   buttons move inside them (read 7); in a narrower one the list scrolls sideways too, and from its right end the browser carries the whole lines (read 8). The test browser draws no scroll
   bar: its 17 px stand at the box's right, past the 18 there, while the first line is there, and go with it */
for (const [width, how] of [[1280, 'its buttons move inside it'], [1000, 'the list, at its right end, carries the whole line']] as const) {
  test(`Approvals: Refuse on a list that then needs no scroll bar, and the same spot 0.52 s later, where Approve has come (${how}): that leave is not approved; later it is (D4891, D4799)`, async ({ page }) => {
    test.skip(isPhone(), 'a PC\'s scroll bar')
    await approvals(page); await page.locator('.appr-line').first().evaluate(l => l.setAttribute('data-bar', '')); await page.addStyleTag({ content: '.appr-scroll:has([data-bar]){padding-right:35px!important}' })
    await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(800)
    const left = () => page.locator('.appr-line').first().evaluate(l => l.getBoundingClientRect().left)
    if (width === 1000) { const m = await page.locator('.appr-scroll').boundingBox(); await page.mouse.move(m!.x + 200, m!.y + 300); await page.mouse.wheel(900, 0); await page.waitForTimeout(1000) }
    const b = (await page.locator(T('appr-refuse')).first().boundingBox())!, p = { x: b.x + 3, y: b.y + b.height / 2 }, was = await lines(page), had = await requests(page), stood = await left()
    const next = await page.locator('.appr-line').nth(1).evaluate(l => `${l.getAttribute('data-testid')}${l.textContent}`)
    /* (0.52 s, or on a page that draws later as the slide ends: well inside the 0.6 s from its drawing) */
    await noteRefusals(page); await noteLifts(page); await timedPresses(page, isPhone(), [{ p, at: 0, held: 90 }, { p, at: 520, held: 90, after: atRest(page, 1, 1, 430) }]); await page.waitForTimeout(400)
    expect(Math.round(await left() - stood), 'the premise: the whole line carried, or not').toBe(width === 1000 ? 17 : 0)
    expect(await refusedOn(page), 'refused as it went down, on the next line\'s Approve').toEqual(['appr-approve ' + next])
    expect(await lines(page)).toEqual(was.slice(1)); await savedSo(page, had, was, ['refused'])
    await press(page, p); await expect(page.locator('.appr-line')).toHaveCount(was.length - 2); await savedSo(page, had, was, ['refused', 'approved'])
  })
}
