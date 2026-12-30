/* THE WARNING BEFORE A SHARED INPUT IS DELETED, IN A REAL BROWSER (his D4347, D4239, D4492; the drawing of record
   docs/mock/2026-12-22-shared-delete/, phone-final and desktop-final). The presses a person makes, on the built app: Ranger files
   for four, Saber adds Outlaw, Ranger still deletes it, by the window and by the Delete key. The words, who may, and what is
   written: src/ui/shareddelete.test.tsx and src/state/shareddelete-perms.test.ts. Here: where the card stands, its order, its
   focus, its wrapping, Escape, a press off it, and what a reload keeps. */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { go, login } from './app'

const WIN = '[data-testid="win-inputedit"]', ISO = '2026-07-15', TITLE = 'Range safety brief'
const t = (id: string) => `[data-testid="${id}"]`
const TWELVE = ['Diesel', 'Drifter', 'Gambit', 'Hunter', 'Outlaw', 'Piston', 'Ratchet', 'Sidewinder', 'Talisman', 'Trident', 'Wildcard', 'Ranger']

async function at(browser: Browser, baseURL: string | undefined, width: number, height: number, phone = width <= 620) {
  const context = await browser.newContext({ baseURL, viewport: { width, height }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })
  await context.clock.setFixedTime(new Date('2026-07-06T09:00:00+08:00'))
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const press = (sel: string) => { const l = page.locator(sel).filter({ visible: true }).first(); return phone ? l.tap() : l.click() }
  return { context, page, press, errors, phone }
}
type World = Awaited<ReturnType<typeof at>>

/* the record as it is kept: who is in it, by callsign, and who filed it */
const kept = (page: Page) => page.evaluate(x => (window as any).INPUTS.filter((r: any) => r.title === x).map((r: any) => ({
  who: r.people.map((e: any) => (window as any).PEOPLE[e.p].cs).sort().join(' '), by: (window as any).PEOPLE[r.by].cs, note: r.remarks || '' })), TITLE)
const isKept = (page: Page, who: string | null, note = '') => expect.poll(() => kept(page)).toEqual(who == null ? [] : [{ who, by: 'Ranger', note }])

async function pick({ page, press }: World, names: string[]) {
  const ids: string[] = await page.evaluate(ns => ns.map(cs => Object.keys((window as any).PEOPLE).find(id => (window as any).PEOPLE[id].cs === cs)!), names)
  const on: string[] = await page.evaluate(sel => [...document.querySelectorAll(`${sel} [data-pp][aria-pressed="true"]`)].map(b => b.getAttribute('data-pp')!), WIN)
  for (const id of ids) if (!on.includes(id)) await press(`${WIN} [data-pp="${id}"]`)
  for (const id of on) if (!ids.includes(id)) await press(`${WIN} [data-pp="${id}"]`)
}
async function list(w: World) {
  await go(w.page, 'inputs')
  if (await w.page.locator('#inListBtn[aria-pressed="false"]').count()) await w.press('#inListBtn')
}
async function file(w: World, names: string[], groups: string[] = [], title = TITLE, from = '') {
  const { page, press } = w
  await list(w)
  await press('#inNew'); await expect(page.locator(WIN)).toBeVisible()
  await page.selectOption('#inpEditType', 'Meeting'); await press(`${WIN} ${t('pp-several')}`)
  await pick(w, names)
  for (const g of groups) await press(`${WIN} ${t('pp-all-' + g)}`)
  await press(`#inpEdCal [data-iso="${ISO}"]`); await press(`#inpEdCal [data-iso="${ISO}"]`)
  if (from) {
    if (await page.locator('#inpEditAllday').isChecked()) await press('#inpEditAllday')
    await page.fill('#inpEditStart', from + ':00'); await page.fill('#inpEditEnd', from + ':30')
  }
  await page.fill('#inpEditOwnTitle', title)
  await press('#inpEditSave'); await expect(page.locator(WIN)).toHaveCount(0)
}
async function open(w: World) {
  await list(w)
  const line = w.page.getByText(TITLE, { exact: true }).filter({ visible: true }).first()
  if (w.phone) await line.tap(); else await line.click()
  await expect(w.page.locator(WIN)).toBeVisible()
}
/* the opened day's own line, and the Delete key on it (a phone has none: its keys are a keyboard's, as an iPad's) */
async function byKey(w: World, key = 'Delete') {
  await go(w.page, 'inputs')
  if (await w.page.locator('#inCalBtn[aria-pressed="false"]').count()) await w.press('#inCalBtn')
  if (!(await w.page.locator(t('idy-list')).count())) await w.press(`#inpCal [data-icday="${ISO}"]`)
  const line = w.page.locator('[data-testid^="idy-row-"]').filter({ hasText: TITLE }).locator(t('idy-open')).first()
  await line.focus(); await w.page.keyboard.press(key)
}
/* the card as drawn: whole on the screen, its answers in one row, inside its window (but for the 320 phone's, 296 wide, narrower than
   the card's least: D4346's own rule, ui/qcard-one-style.test.tsx) */
async function card(page: Page, id: string) {
  await expect(page.locator(t(id))).toBeVisible()
  const read = () => page.evaluate(k => {
    const c = document.querySelector<HTMLElement>(`[data-testid="${k}"]`)!, r = c.getBoundingClientRect(), sub = c.querySelector('.askcard-sub')
    const f = c.parentElement!.closest('.floatwin')?.getBoundingClientRect()
    const b = [...c.querySelectorAll('button')].map(x => { const o = x.getBoundingClientRect(); return { words: x.textContent, top: Math.round(o.top), in: o.left >= r.left && o.right <= r.right, cut: x.scrollWidth > x.clientWidth } })
    const lines = new Map<number, number>()
    if (sub) { const g = document.createRange(); g.selectNodeContents(sub); for (const x of g.getClientRects()) lines.set(Math.round(x.top), Math.max(lines.get(Math.round(x.top)) ?? 0, x.width)) }
    return { q: c.querySelector('.askcard-q')!.textContent, names: sub?.textContent ?? '', b, lines: [...lines.values()],
      on: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, inside: !f || f.width < 312 || (r.left >= f.left - 0.6 && r.right <= f.right + 0.6) }
  }, id)
  await expect.poll(async () => (await read()).on, { message: 'whole on the screen' }).toBe(true)
  const m = await read()
  expect(m.inside, 'over neither edge of its window').toBe(true)
  expect(new Set(m.b.map(x => x.top)).size, 'its answers in one row').toBe(1)
  for (const x of m.b) expect([x.in, x.cut], `"${x.words}" whole, inside the card`).toEqual([true, false])
  return { q: m.q, names: m.names, words: m.b.map(x => x.words), lines: m.lines }
}
const THREE = ['Delete', 'Take only me out', 'Keep'], TWO = ['Delete', 'Keep']

for (const [name, width, height] of [['his iPhone\'s width, 402', 402, 874], ['a desktop', 1536, 864]] as const) {
  test(`D4347, D4239 at ${name}: Ranger files for four, Saber adds Outlaw, Ranger deletes it by the window and by the Delete key; Undo, a reload; "Take only me out" with typing left`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const w = await at(browser, baseURL, width, height), { page, press } = w
    const FIVE = 'Drifter Hex Outlaw Ranger Tally', undo = async () => {
      /* on a phone an opened day stands over the top bar: put away first */
      if (w.phone && await page.locator(t('win-inputsday-x')).count()) await press(t('win-inputsday-x'))
      await press('#undoBtn')
    }
    await login(page, 'user'); await file(w, ['Drifter', 'Hex', 'Ranger', 'Tally']); await isKept(page, 'Drifter Hex Ranger Tally')
    await login(page); await open(w); await pick(w, ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally']); await press('#inpEditSave'); await isKept(page, FIVE)
    /* the scheduler's own card: everyone by name, no "Take only me out" for a man who is not in it */
    await open(w); await press('#inpEditDel')
    expect(await card(page, 'inped-delall')).toMatchObject({ q: 'Delete this input for all 5 people?', names: 'Drifter, Hex, Outlaw, Ranger and Tally', words: TWO })
    await press(t('inped-delall-no')); await isKept(page, FIVE)

    /* Ranger, by the window */
    await login(page, 'user'); await open(w); await press('#inpEditDel')
    const his = { q: 'Delete this input for all 5 people?', names: 'Drifter, Hex, Outlaw, Tally and you', words: THREE }
    expect(await card(page, 'inped-delall')).toMatchObject(his)
    await expect(page.locator(t('inped-delall-no')), 'the keys start on Keep').toBeFocused()
    await page.keyboard.press('Escape'); await expect(page.locator(t('inped-delall'))).toHaveCount(0)
    await expect(page.locator(WIN), 'Escape is Keep: the window stays').toBeVisible()
    await press('#inpEditDel'); await expect(page.locator(t('inped-delall'))).toBeVisible()
    const box = (await page.locator(WIN).boundingBox())!                     // a press off it, on the window's own title
    if (w.phone) await page.touchscreen.tap(box.x + 60, box.y + 22); else await page.mouse.click(box.x + 60, box.y + 22)
    await expect(page.locator(t('inped-delall')), 'a press off it is Keep').toHaveCount(0); await isKept(page, FIVE)
    await expect(page.locator(WIN)).toBeVisible()
    await page.waitForTimeout(500)                                          // the rest of that press is over (AskCard.tsx TAIL_MS)
    await press('#inpEditDel'); await press(t('inped-delall-yes')); await isKept(page, null)
    await expect(page.locator(WIN)).toHaveCount(0)
    await undo(); await isKept(page, FIVE)
    await page.reload(); await login(page, 'user'); await isKept(page, FIVE)

    /* …and by the Delete key, and Backspace, on the opened day */
    await byKey(w, 'Backspace')
    expect(await card(page, 'idy-ask')).toMatchObject(his)
    await expect(page.locator(t('idy-del-no'))).toBeFocused()
    await press(t('idy-del-yes')); await isKept(page, null)
    await undo(); await isKept(page, FIVE)
    await byKey(w); await press(t('idy-del-me')); await isKept(page, 'Drifter Hex Outlaw Tally')
    await undo(); await isKept(page, FIVE)

    /* "Take only me out" with a remark typed: the window stays, his words in it, nothing of them saved until his Save */
    await open(w); await page.fill('#inpEditRmk', 'bring ID')
    await press('#inpEditDel'); await press(t('inped-delall-me')); await isKept(page, 'Drifter Hex Outlaw Tally')
    await expect(page.locator(WIN)).toBeVisible(); await expect(page.locator('#inpEditRmk')).toHaveValue('bring ID')
    await expect(page.locator('body'), 'his own press is no change behind him').not.toContainText('Changed while this window was open')
    await press('#inpEditSave'); await isKept(page, 'Drifter Hex Outlaw Tally', 'bring ID')
    expect(w.errors, 'the app raised no error on the way').toEqual([])
    await w.context.close()
  })
}

for (const [name, width, height] of [['the narrowest phone, 320', 320, 690], ['his iPhone\'s width, 402', 402, 874], ['a desktop', 1536, 864]] as const) {
  test(`D4347 at ${name}: twelve names wrap inside the card, "you" never alone on the last line, by both doors`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const w = await at(browser, baseURL, width, height), { page, press } = w
    await login(page, 'user'); await file(w, TWELVE)
    await open(w); await press('#inpEditDel')
    const see = async (id: string) => {
      const m = await card(page, id)
      expect(m).toMatchObject({ q: 'Delete this input for all 12 people?', names: TWELVE.slice(0, 10).join(', ') + ', Wildcard and you', words: THREE })
      expect(m.lines.length, 'the premise: more than one line').toBeGreaterThan(1)
      expect(m.lines.at(-1)!, `the last line is a line, not a word (${m.lines.map(Math.round).join(', ')})`).toBeGreaterThan(Math.max(...m.lines) / 2)
    }
    await see('inped-delall')
    await press(t('inped-delall-no')); await press('#inpEditCancel')
    await byKey(w); await see('idy-ask')
    await w.context.close()
  })
}

/* a phone on its side, and shorter still: the card fits neither under nor over what was pressed (the blind reads of 28 Dec 26: its three
   answers stood under the screen's edge). Everybody in the squadron, so that the names are longer than the screen is tall */
for (const height of [320, 240]) {
  test(`D4347 on a screen 568 by ${height}: everybody in one input, and every answer is on the screen, by both doors; the names scroll`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const w = await at(browser, baseURL, 568, height), { page, press } = w
    await login(page, 'user'); await file(w, ['Hex', 'Ranger'], ['pilots', 'wsos', 'personnel'])
    const see = async (id: string, no: string) => {
      const c = page.locator(t(id))
      await expect(c).toBeVisible()
      expect(await c.locator('.askcard-btns button').allTextContents()).toEqual(THREE)
      for (const b of await c.locator('.askcard-btns button').all()) await expect(b).toBeInViewport({ ratio: 1 })
      await expect(c.locator('.askcard-q')).toBeInViewport({ ratio: 1 })
      const m = await c.evaluate(e => { const r = e.getBoundingClientRect(), s = e.querySelector('.askcard-sub')!
        s.scrollTop = 9999
        return { top: r.top, under: innerHeight - r.bottom, long: s.scrollHeight - s.clientHeight, at: s.scrollTop, free: e.classList.contains('ac-free'), point: getComputedStyle(e, '::before').display } })
      expect(m.top, 'never nearer the edge than 8').toBeGreaterThanOrEqual(7.9)
      expect(m.under).toBeGreaterThanOrEqual(7.9)
      if (height === 240) expect(m.long, 'the premise: more names than fit').toBeGreaterThan(0)
      if (m.long > 0) expect(m.at, 'they scroll to the last').toBeGreaterThanOrEqual(m.long - 1)
      if (height === 240) expect(m.free, 'the premise: it fits on neither side').toBe(true)
      expect(m.point === 'none', 'its pointer only where it hangs from its control').toBe(m.free)
      await press(t(no)); await expect(c).toHaveCount(0)
    }
    await open(w); await press('#inpEditDel'); await see('inped-delall', 'inped-delall-no'); await press('#inpEditCancel')
    await byKey(w); await see('idy-ask', 'idy-del-no')
    await w.context.close()
  })
}

/* THE WARNING IS ANSWERED BY A PRESS OF ITS OWN (the second blind reads of 28 Dec 26; D4347, D287 (3), D4272): on so short a screen it stands over
   the Delete that raised it, its own Delete there, and the second tap of a double tap deleted for everybody */
for (const [how, touch] of [['a finger', true], ['a mouse', false]] as const) {
  test(`D4347 on a screen 568 by 240: Delete pressed two and three times quickly on one spot, by ${how}, only asks; one press half a second on deletes`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const w = await at(browser, baseURL, 568, 240, touch), { page } = w
    await login(page, 'user'); await file(w, ['Hex', 'Ranger'], ['pilots', 'wsos', 'personnel'])
    const before = await kept(page)
    const ask = page.locator(t('inped-delall'))
    for (const times of [2, 3]) for (const across of [0.35, 0.65]) {
      await open(w)
      const b = (await page.locator('#inpEditDel').boundingBox())!, x = Math.round(b.x + b.width * across), y = Math.round(b.y + b.height - 12)
      if (touch) for (let i = 0; i < times; i++) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y, { clickCount: times, delay: 20 })
      await expect(ask, `${times} times, ${across} across it`).toBeVisible()
      expect(await kept(page)).toEqual(before)
      expect(await page.evaluate(([px, py]) => !!document.elementFromPoint(px!, py!)?.closest('[data-testid="inped-delall"]'), [x, y]), 'the premise: the card lies under the point pressed').toBe(true)
      if (times === 3 && across === 0.65) break
      await page.keyboard.press('Escape'); await expect(ask).toHaveCount(0); await w.press('#inpEditCancel')
    }
    await page.waitForTimeout(600)
    await w.press(t('inped-delall-yes')); await isKept(page, null)
    expect(w.errors).toEqual([])
    await w.context.close()
  })
}

test('D4347, D1628 on a desktop: the opened day\'s list wheeled away under the warning, either way: it stands whole on the screen, at the day\'s window', async ({ browser, baseURL }) => {
  test.setTimeout(120_000)
  const w = await at(browser, baseURL, 1536, 864), { page } = w
  await login(page, 'user')
  /* a busy day, the shared one in the middle of it */
  for (const h of ['06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18']) await file(w, ['Hex', 'Ranger'], [], h === '12' ? TITLE : 'Item ' + h, h)
  await page.setViewportSize({ width: 1536, height: 400 }); await byKey(w)
  const ask = page.locator(t('idy-ask'))
  await expect(ask).toBeVisible()
  const whole = async (what: string) => {
    for (const b of await ask.locator('.askcard-btns button').all()) await expect(b, what).toBeInViewport({ ratio: 1 })
    const m = await page.evaluate(() => {
      const c = document.querySelector('[data-testid="idy-ask"]')!.getBoundingClientRect(), f = document.querySelector('[data-testid="idy-ask"]')!.closest('.floatwin')!.getBoundingClientRect()
      return { top: c.top, under: innerHeight - c.bottom, at: c.bottom > f.top - 10 && c.top < f.bottom + 10 }
    })
    expect(m.top, what).toBeGreaterThanOrEqual(7.9); expect(m.under, what).toBeGreaterThanOrEqual(7.9)
    expect(m.at, `${what}: at the day's window`).toBe(true)
  }
  await whole('as raised')
  const box = (await page.locator('.floatwin').filter({ has: page.locator(t('idy-list')) }).boundingBox())!
  const out = () => page.evaluate(x => {
    const r = [...document.querySelectorAll('[data-testid^="idy-row-"]')].find(e => e.textContent!.includes(x))!, l = document.querySelector('[data-testid="idy-list"]')!.closest('.floatwin')!.getBoundingClientRect(), b = r.getBoundingClientRect()
    return b.bottom <= l.top ? 'over' : b.top >= l.bottom ? 'under' : 'in'
  }, TITLE)
  /* (over the strip at the window's right, clear of the card) */
  const wheel = async (dy: number) => { await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2); for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, dy); await page.waitForTimeout(30) } }
  await wheel(200); expect(await out(), 'the premise').toBe('over'); await whole('wheeled to the end')
  await wheel(-200); expect(await out(), 'the premise').toBe('under'); await whole('wheeled to the head')
  await w.context.close()
})

test('D4347 on a desktop: a click on the names in the opened day\'s warning opens nothing under it', async ({ browser, baseURL }) => {
  const w = await at(browser, baseURL, 1536, 864), { page } = w
  await login(page, 'user'); await file(w, ['Hex', 'Ranger']); await byKey(w)
  const ask = page.locator(t('idy-ask')); await expect(ask).toBeVisible()
  await ask.locator('.askcard-sub').click(); await ask.locator('.askcard-q').click()
  await expect(ask).toBeVisible(); await expect(page.locator(WIN)).toHaveCount(0)
  await w.context.close()
})

test('D4347 by the keyboard on a screen 568 by 240: End, Home and the Page keys move the names, nothing behind the warning; Enter held on Delete never answers it', async ({ browser, baseURL }) => {
  test.setTimeout(90_000)
  const w = await at(browser, baseURL, 568, 240), { page } = w
  await login(page, 'user'); await file(w, ['Hex', 'Ranger'], ['pilots', 'wsos', 'personnel'])
  const before = await kept(page)
  await byKey(w)
  const names = page.locator(t('idy-ask') + ' .askcard-sub')
  await expect(page.locator(t('idy-del-no'))).toBeFocused()
  expect(await names.evaluate(e => e.scrollHeight > e.clientHeight), 'the premise: more names than fit').toBe(true)
  const behind = () => page.evaluate(() => [scrollY, document.querySelector('[data-testid="idy-list"]')!.scrollTop])
  const stood = await behind()
  const left = () => names.evaluate(e => Math.round(e.scrollHeight - e.clientHeight - e.scrollTop))
  await page.keyboard.press('End'); await expect.poll(left).toBeLessThanOrEqual(1)
  await page.keyboard.press('Home'); await expect.poll(() => names.evaluate(e => e.scrollTop)).toBe(0)
  await page.keyboard.press('PageDown'); await expect.poll(() => names.evaluate(e => e.scrollTop)).toBeGreaterThan(0)
  expect(await behind(), 'nothing behind it moved').toEqual(stood)
  await page.keyboard.press('Escape')
  if (await page.locator(t('win-inputsday-x')).count()) await w.press(t('win-inputsday-x'))

  await open(w); await page.locator('#inpEditDel').focus()
  const ask = page.locator(t('inped-delall'))
  for (let i = 0; i < 6; i++) { await page.keyboard.down('Enter'); await expect(ask, `held, ${i + 1}`).toBeVisible() }
  await page.keyboard.up('Enter')
  await expect(page.locator(t('inped-delall-no'))).toBeFocused(); expect(await kept(page)).toEqual(before)
  await page.keyboard.press('Enter'); await expect(ask, 'pressed afresh it is Keep').toHaveCount(0); expect(await kept(page)).toEqual(before)
  await w.context.close()
})

test('D4347 with a mouse on a screen 568 by 240: the warning\'s words pressed, End still moves the names and nothing behind', async ({ browser, baseURL }) => {
  test.setTimeout(60_000)
  const w = await at(browser, baseURL, 568, 240, false), { page } = w
  await login(page, 'user'); await file(w, ['Hex', 'Ranger'], ['pilots', 'wsos', 'personnel']); await byKey(w)
  const ask = page.locator(t('idy-ask')), names = ask.locator('.askcard-sub')
  expect(await names.evaluate(e => e.scrollHeight > e.clientHeight), 'the premise: more names than fit').toBe(true)
  for (const part of ['.askcard-q', '.askcard-sub']) {
    await names.evaluate(e => { e.scrollTop = 0 })
    await ask.locator(part).click()
    await expect(page.locator(t('idy-del-no')), `${part} pressed: the keys stay on Keep`).toBeFocused()
    await page.keyboard.press('End')
    await expect.poll(() => names.evaluate(e => Math.round(e.scrollHeight - e.clientHeight - e.scrollTop))).toBeLessThanOrEqual(1)
  }
  await page.locator(t('idy-del-no')).click(); await expect(ask, 'an answer pressed is an answer').toHaveCount(0)
  await w.context.close()
})

test('D1622, D4347: Enter held down on the Input window\'s own cross only asks: the question stays, the draft is not saved; pressed afresh it is "Keep editing"', async ({ browser, baseURL }) => {
  const w = await at(browser, baseURL, 1536, 864), { page } = w
  await login(page, 'user'); await file(w, ['Hex', 'Ranger']); await open(w)
  const before = await kept(page)
  await page.fill('#inpEditRmk', 'draft'); await page.locator(t('win-inputedit-x')).focus()
  for (let i = 0; i < 5; i++) await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  expect(await kept(page)).toEqual(before)
  await expect(page.locator(t('inped-escask-stay'))).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator(t('inped-escask'))).toHaveCount(0); await expect(page.locator('#inpEditRmk')).toBeFocused()
  expect(await kept(page)).toEqual(before)
  await w.context.close()
})
/* ENTER HELD ON A SAFE ANSWER GOES ON TO SAVE NOTHING ([HELD-KEY-MOVES], src/ui/escape.ts; the first press lets the answer go and the keys go back
   to a box or to "Save", where each repeat used to land). Looked for after every repeat; longer than D4416's half second */
const holdEnter = async (page: Page, each: (n: number) => Promise<void>) => {
  await page.keyboard.down('Enter'); await each(0)
  for (let n = 1; n <= 16; n++) { await page.waitForTimeout(40); await page.keyboard.down('Enter'); await each(n) }
  await page.keyboard.up('Enter'); await page.waitForTimeout(600)
}
/* every input as it is kept, but for when it was changed */
const all = (page: Page) => page.evaluate(() => (window as any).INPUTS.map((r: any) => JSON.stringify([r.iid, r.type, r.title, r.to, r.remarks, (r.people ?? [r.person]).map((e: any) => e?.p ?? e)])).sort() as string[])
for (const [name, box] of [['Remarks', '#inpEditRmk'], ['Title', '#inpEditOwnTitle'], ['an Attach\'s To', '#inpEditTo']] as const)
  test(`D3413: Enter held down on "Keep editing", with ${name} typed in: the window stays and nothing is saved; pressed afresh it saves, once`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const w = await at(browser, baseURL, 1536, 864), { page } = w
    await login(page, 'user')
    if (box === '#inpEditTo') {
      await list(w); await w.press('#inNew'); await page.selectOption('#inpEditType', 'Attach')
      await w.press(`#inpEdCal [data-iso="${ISO}"]`); await w.press(`#inpEdCal [data-iso="${ISO}"]`)
      await page.fill('#inpEditTo', '145 Sqn'); await w.press('#inpEditSave'); await expect(page.locator(WIN)).toHaveCount(0)
      await page.getByText('Attach · 145 Sqn', { exact: true }).filter({ visible: true }).first().click(); await expect(page.locator(WIN)).toBeVisible()
    } else { await file(w, ['Hex', 'Ranger']); await open(w) }
    const before = await all(page), ask = page.locator(t('inped-escask'))
    await page.fill(box, 'draft'); await page.locator(t('win-inputedit-x')).focus(); await page.keyboard.press('Enter')
    await expect(page.locator(t('inped-escask-stay'))).toBeFocused(); await page.waitForTimeout(600)
    await holdEnter(page, async n => {
      if (!n) await expect(ask).toHaveCount(0)
      expect([await page.locator(WIN).count(), await ask.count(), await page.evaluate(() => '#' + document.activeElement?.id), await all(page)], `held, ${n}`).toEqual([1, 0, box, before])
    })
    await page.keyboard.press('Enter'); await expect(page.locator(WIN)).toHaveCount(0)
    const after = await all(page)
    expect([after.length, after.filter(r => !before.includes(r)).length], 'one input changed').toEqual([before.length, 1])
    expect(after.find(r => !before.includes(r))).toContain('"draft"')
    await page.reload(); await login(page, 'user'); await expect.poll(() => all(page)).toEqual(after)
    await w.context.close()
  })
test('D4761: Enter held down on "Keep them": the two are picked again, the window stays and nothing is saved', async ({ browser, baseURL }) => {
  test.setTimeout(60_000)
  const w = await at(browser, baseURL, 1536, 864), { page } = w
  await login(page, 'user'); await file(w, ['Drifter', 'Hex', 'Ranger', 'Tally']); await open(w)
  const before = await all(page), ask = page.locator(t('inped-takeoff'))
  await pick(w, ['Hex', 'Ranger']); await page.fill('#inpEditRmk', 'draft'); await page.locator('#inpEditSave').focus(); await page.keyboard.press('Enter')
  await expect(page.locator(t('inped-takeoff-no'))).toBeFocused(); await page.waitForTimeout(600)
  await holdEnter(page, async n => {
    if (!n) await expect(ask).toHaveCount(0)
    expect([await page.locator(WIN).count(), await ask.count(), await page.evaluate(() => document.activeElement?.id), await all(page)], `held, ${n}`).toEqual([1, 0, 'inpEditSave', before])
  })
  await expect(page.locator('#toastEl')).toHaveText('Drifter and Tally are picked again. Nothing is saved yet.')
  await page.keyboard.press('Enter'); await isKept(page, 'Drifter Hex Ranger Tally', 'draft')
  await w.context.close()
})
test('D1622, D4346 on a desktop: the words of the Input window\'s own question clicked: the keys stay on "Keep editing"', async ({ browser, baseURL }) => {
  test.setTimeout(60_000)
  const w = await at(browser, baseURL, 1536, 864), { page } = w
  await login(page, 'user'); await file(w, ['Hex', 'Ranger']); await open(w)
  const before = await kept(page)
  await page.fill('#inpEditRmk', 'draft'); await w.press(t('win-inputedit-x'))
  const ask = page.locator(t('inped-escask')), stay = page.locator(t('inped-escask-stay'))
  await expect(stay).toBeFocused()
  await ask.locator('.askcard-q').click()
  await expect(ask).toBeVisible(); await expect(stay, 'the keys are still on it').toBeFocused()
  await page.keyboard.press('Enter')
  await expect(ask).toHaveCount(0); await expect(page.locator('#inpEditRmk')).toBeFocused(); await expect(page.locator('#inpEditRmk')).toHaveValue('draft')
  expect(await kept(page), 'nothing saved').toEqual(before)
  await w.context.close()
})
/* 24 px of the names, a line and a half: a step of all that shows went past the second line, seen only in halves (the last blind read, 28 Dec 26) */
for (const key of ['ArrowDown', 'PageDown']) {
  test(`D4347 by the keyboard where a line and a half of the names show: ${key} brings every line whole into sight`, async ({ browser, baseURL }) => {
    test.setTimeout(60_000)
    const w = await at(browser, baseURL, 568, 240, false), { page } = w
    await login(page, 'user'); await file(w, ['Hex', 'Ranger'], ['pilots', 'wsos', 'personnel']); await byKey(w)
    const names = page.locator(t('idy-ask') + ' .askcard-sub'), tall = await names.evaluate(e => e.clientHeight)
    await page.setViewportSize({ width: 568, height: 240 - tall + 24 })
    await expect.poll(() => names.evaluate(e => Math.abs(e.clientHeight - 24)), 'the premise: a line and a half').toBeLessThanOrEqual(1)
    /* the lines of the words themselves: the names stand in a box of their own since D4761 (.ac-line), and that box, as tall as all of them, was counted as a line */
    const whole = () => names.evaluate(e => {
      const r = document.createRange(); r.selectNodeContents(e.querySelector('.ac-line')!)
      const box = e.getBoundingClientRect(), tops = new Map<number, DOMRect>()
      for (const q of r.getClientRects()) tops.set(Math.round(q.top - box.top + e.scrollTop), q)
      return { lines: tops.size, seen: [...tops].sort((a, b) => a[0] - b[0]).flatMap(([, q], i) => (q.top >= box.top - 0.6 && q.bottom <= box.bottom + 0.6 ? [i] : [])) }
    })
    const seen = new Set<number>(), { lines } = await whole()
    expect(lines, 'the premise: more lines than show').toBeGreaterThan(3)
    for (let i = 0; i <= lines; i++) { for (const n of (await whole()).seen) seen.add(n); await page.keyboard.press(key) }
    expect([...seen].sort((a, b) => a - b), 'each line whole at some step').toEqual(Array.from({ length: lines }, (_, i) => i))
    await w.context.close()
  })
}

/* THE FOOT, THE QUESTION BEFORE PEOPLE COME OFF, AND THE NOTE AFTER "KEEP THEM" (his D4761, the drawings
   docs/mock/2026-12-28-shared-input-keeps/, 9, 10, 10a and 10b). When it is asked and every wording: src/ui/sharedinput-keeps-off.test.tsx and
   takeoff-model.test.ts. Here: what only a real screen shows. */
for (const [name, width, height] of [['a phone 375 wide', 375, 812], ['his iPhone\'s width, 402', 402, 874], ['a desktop', 1536, 864]] as const) {
  test(`D4761 at ${name}: "Delete", "Take me out", "Cancel", "Save" on one line; "Save" asks before three come off; "Keep them" picks them again and says so where it can be read; the switch asks for one`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const w = await at(browser, baseURL, width, height), { page, press } = w
    const ALL5 = ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally'], five = ALL5.join(' ')
    await login(page, 'user'); await file(w, ALL5); await open(w)
    const feet = await page.locator(`${WIN} .airpop-foot button`).evaluateAll(bs => bs.map(b => { const r = b.getBoundingClientRect(), f = b.closest('.airpop-foot')!.getBoundingClientRect()
      return { words: b.textContent, mid: Math.round((r.top + r.bottom) / 2), whole: r.left >= f.left && r.right <= f.right && b.scrollWidth <= b.clientWidth + 1 } }))
    expect(feet.map(b => b.words)).toEqual(['Delete', 'Take me out', 'Cancel', 'Save'])
    expect(new Set(feet.map(b => b.mid)).size, 'on one line').toBe(1)
    expect(feet.every(b => b.whole), 'each whole').toBe(true)

    await pick(w, ['Hex', 'Ranger']); await page.fill('#inpEditRmk', 'Room 4'); await press('#inpEditSave')
    const THEM = ['Take them off', 'Keep them']
    expect(await card(page, 'inped-takeoff')).toMatchObject({ q: 'Take 3 people off this input?', names: 'Drifter, Outlaw and Tally', words: THEM })
    await expect(page.locator(t('inped-takeoff-no')), 'the keys start on Keep them').toBeFocused()
    const save = (await page.locator('#inpEditSave').boundingBox())!, ask = (await page.locator(t('inped-takeoff')).boundingBox())!
    expect(ask.y + ask.height, 'over "Save", never on it').toBeLessThanOrEqual(save.y + 0.6)
    await isKept(page, five)
    await press(t('inped-takeoff-no')); await expect(page.locator(t('inped-takeoff'))).toHaveCount(0)
    const note = page.locator('#toastEl')
    await expect(note).toHaveText('Drifter, Outlaw and Tally are picked again. Nothing is saved yet.')
    await page.waitForTimeout(400)
    const n = (await note.boundingBox())!, bar = (await page.locator(`${WIN} .win-bar`).boundingBox())!, foot = (await page.locator(`${WIN} .airpop-foot`).boundingBox())!
    expect([n.x >= 7.5, n.x + n.width <= width - 7.5], 'whole on the screen').toEqual([true, true])
    if (w.phone) {
      expect(Math.abs(n.y - (bar.y + bar.height + 8)), 'just under the window\'s title').toBeLessThanOrEqual(1.5)
      expect(n.y + n.height, 'clear of its buttons').toBeLessThan(foot.y)
    }
    await isKept(page, five)
    await press('#inpEditSave'); await isKept(page, five, 'Room 4'); await expect(page.locator(WIN)).toHaveCount(0)

    await open(w); await pick(w, ['Ranger', 'Tally']); await press('#inpEditSave'); await press(t('inped-takeoff-yes')); await isKept(page, 'Ranger Tally', 'Room 4')
    await open(w); await press(`${WIN} ${t('pp-several')}`); await press('#inpEditSave')
    const one = await card(page, 'inped-takeoff')
    expect(one.names).toBe('')
    expect([one.q, ...one.words]).toEqual(one.q!.includes('Tally') ? ['Take Tally off this input?', 'Take Tally off', 'Keep Tally'] : ['Take yourself off this input?', 'Take me off', 'Keep me'])
    await page.keyboard.press('Escape'); await isKept(page, 'Ranger Tally', 'Room 4')
    expect(w.errors, 'the app raised no error on the way').toEqual([])
    await w.context.close()
  })
}
/* 1229 wide, his PC's window as the walk of 29 Dec 26 had it: the note's place at the foot lay over that window's own "Delete". And it outlived the save */
for (const [name, width, height] of [['a desktop 1229 wide', 1229, 900], ['his iPhone\'s width, 402', 402, 874]] as const) {
  test(`D4761 at ${name}: the note after "Keep them" stands clear of the input's window or under its title, and goes the moment "Save" closes it`, async ({ browser, baseURL }) => {
    test.setTimeout(60_000)
    const w = await at(browser, baseURL, width, height), { page, press } = w, ALL5 = ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally']
    await login(page, 'user'); await file(w, ALL5); await open(w)
    await pick(w, ['Hex', 'Ranger']); await page.fill('#inpEditRmk', 'Room 4'); await press('#inpEditSave'); await press(t('inped-takeoff-no'))
    const note = page.locator('#toastEl')
    await expect(note).toHaveText('Drifter, Outlaw and Tally are picked again. Nothing is saved yet.')
    await page.waitForTimeout(400)
    const n = (await note.boundingBox())!, win = (await page.locator(WIN).boundingBox())!, bar = (await page.locator(`${WIN} .win-bar`).boundingBox())!
    if (w.phone) expect(Math.abs(n.y - (bar.y + bar.height + 8)), 'just under the window\'s title').toBeLessThanOrEqual(1.5)
    else {
      expect((width + n.width) / 2, 'the premise: in the middle it would stand over the window').toBeGreaterThan(win.x)
      expect(Math.abs(win.x - 12 - (n.x + n.width)), '12 clear of the window\'s left edge').toBeLessThanOrEqual(1)
      expect(Math.abs(n.y + n.height - (height - 26)), 'at the foot of the screen').toBeLessThanOrEqual(1)
      expect(n.x, 'whole on the screen').toBeGreaterThanOrEqual(8)
    }
    await press('#inpEditSave'); await expect(page.locator(WIN)).toHaveCount(0)
    await expect(note, 'gone with the window, its seconds not over').toHaveCSS('opacity', '0', { timeout: 1000 })
    await isKept(page, ALL5.join(' '), 'Room 4')
    expect(w.errors, 'the app raised no error on the way').toEqual([])
    await w.context.close()
  })
}
/* IT GOES AT HIS NEXT PRESS (D4761, the redesign of 29 Dec 26): on a phone the ✕ asked its question right under the note, which covered the question's own
   words. And two short names' note, at 1229, ended 1 px short of the window in the middle place, so it was not moved and looked stuck to it. */
for (const [name, width, height] of [['his iPhone\'s width, 402', 402, 874], ['a desktop 1229 wide', 1229, 900]] as const) {
  test(`D4761 at ${name}: "Keep them", then the ✕: its question whole and in sight, the note gone; two short names' note stands 12 clear of the window`, async ({ browser, baseURL }) => {
    test.setTimeout(60_000)
    const w = await at(browser, baseURL, width, height), { page, press } = w
    await login(page, 'user'); await file(w, ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally']); await open(w)
    await pick(w, ['Drifter', 'Hex', 'Ranger']); await page.fill('#inpEditRmk', 'Room 4'); await press('#inpEditSave'); await press(t('inped-takeoff-no'))
    const note = page.locator('#toastEl'), ask = page.locator(t('inped-escask'))
    await expect(note).toHaveText('Outlaw and Tally are picked again. Nothing is saved yet.')
    await expect(note).toHaveCSS('opacity', '1')
    if (!w.phone) {
      /* (no premise of the 1 px: another machine's letters are a little wider or narrower) */
      await page.waitForTimeout(400)
      const n = (await note.boundingBox())!, win = (await page.locator(WIN).boundingBox())!
      expect.soft(win.x - (n.x + n.width), '12 clear of the window\'s left edge').toBeGreaterThanOrEqual(11.5)
      expect(n.x, 'whole on the screen').toBeGreaterThanOrEqual(8)
    }
    await press(t('win-inputedit-x')); await expect(ask).toBeVisible()
    await expect(note, 'gone with that press, its seconds not over').toHaveCSS('opacity', '0', { timeout: 1000 })
    const q = (await ask.boundingBox())!
    expect([q.x >= 0, q.y >= 0, q.x + q.width <= width, q.y + q.height <= height], 'the question whole on the screen').toEqual([true, true, true, true])
    await press(t('inped-escask-stay')); await expect(ask).toHaveCount(0)
    await expect(page.locator('#inpEditRmk'), 'the form as he left it').toHaveValue('Room 4')
    expect(w.errors, 'the app raised no error on the way').toEqual([])
    await w.context.close()
  })
}
