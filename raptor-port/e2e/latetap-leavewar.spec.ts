/* A SECOND TAP THE PAGE HEARS LATE DECIDES NOTHING (chat 648, 29 Dec 26; D4062, D4036, D4272; a request's dates D1231, D262). What only a browser can
   say: a real finger's two taps, a mouse's two clicks and Enter's two presses, each carrying the moment it was made (the `timestamp` of the browser's
   own input command), 0.2 s apart, while the page is held busy from the moment the first one's answer is drawn. So the second is heard more than a
   second after it, past every pause, and is still the double tap it was. Then a press of his own, a moment later, which must count: without it a guard that
   shuts the button for good would pass. The rules themselves, each road and each clock: src/leavewar/latetap.test.tsx, latetap-comes.test.tsx. */
import { expect, test, type Page } from '@playwright/test'
import { lwRole, openLeaveWar } from './app'

const isPhone = () => test.info().project.name === 'lw-phone'
type Spot = { x: number; y: number }
const middle = async (page: Page, sel: string, n = 0): Promise<Spot> => {
  const b = (await page.locator(sel).nth(n).boundingBox())!
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}

/** THE PAGE HELD BUSY, once, for `ms`, in the turn of its work in which `look` first comes true: what the first press brought has just been drawn */
const busyOnce = (page: Page, look: { comes?: string; goes?: string }, ms = 1100) => page.evaluate(({ look, ms }) => {
  const n = () => document.querySelectorAll(look.goes ?? look.comes!).length
  const was = n(), w = window as any
  w.__held = 0
  const seen = new MutationObserver(() => {
    if (look.goes ? n() >= was : n() <= was) return
    seen.disconnect()
    const until = performance.now() + ms
    while (performance.now() < until) { /* busy */ }
    w.__held++
  })
  seen.observe(document.documentElement, { childList: true, subtree: true, attributes: true })
  w.__heard = []
}, { look, ms })

/** two presses 0.2 s apart at one place, neither waiting for the page: a finger's on the phone, a mouse's two single clicks on a desktop, or Enter twice */
async function twice(page: Page, at: Spot | 'Enter') {
  const cdp = await page.context().newCDPSession(page), t0 = Date.now()
  const send = async (ms: number, go: (timestamp: number) => Promise<unknown>) => { await new Promise<void>(r => setTimeout(r, Math.max(0, t0 + ms - Date.now()))); await go((t0 + ms) / 1000) }
  const press = (ms: number) => at === 'Enter'
    ? [send(ms, timestamp => cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', timestamp })),
       send(ms + 50, timestamp => cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, timestamp }))]
    : isPhone()
      ? [send(ms, timestamp => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at], timestamp })), send(ms + 50, timestamp => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp }))]
      : [send(ms, timestamp => cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...at, button: 'left', buttons: 1, clickCount: 1, timestamp })),
         send(ms + 50, timestamp => cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at, button: 'left', clickCount: 1, timestamp }))]
  await Promise.all([...press(0), ...press(200)])
  await cdp.detach()
  /* the premise, asked of the page: held busy once, both heard, the second made 0.2 s after the first and heard past the pause */
  await page.waitForFunction(() => (window as any).__held === 1 && (window as any).__heard.length >= 2)
  const [one, two] = await page.evaluate(() => (window as any).__heard as [string, number, number][])
  expect(Math.round(two![1] - one![1]), 'made 0.2 s apart').toBeLessThan(260)
  expect(two![2] - one![1], 'the second heard past every pause').toBeGreaterThan(1000)
  await page.waitForTimeout(300)
}
const once = (page: Page, at: Spot) => (isPhone() ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y))

const T = (id: string) => `[data-testid="${id}"]`
const LINES = '.appr-line'

test.beforeEach(async ({ page }) => {
  /* what the page hears of the presses, when each was made and when it was heard: taken before the app's own listeners, which stop a press they refuse */
  await page.addInitScript(() => {
    const w = window as any
    w.__heard = []
    for (const t of ['pointerdown', 'keydown']) window.addEventListener(t, e => { w.__heard.push([t, e.timeStamp, performance.now()]) }, true)
  })
  await openLeaveWar(page); await lwRole(page, 'admin')
})

async function approvals(page: Page) {
  await page.setViewportSize(isPhone() ? { width: 402, height: 874 } : { width: 1536, height: 733 })
  await page.evaluate(() => { for (let d = 1; d <= 29; d += 2) (window as any).lwSetCell('bane', '2026-06-' + String(d).padStart(2, '0'), 'LL') })
  await page.locator(T('lw-tab-approvals')).click()
  await expect(page.locator(LINES).first()).toBeVisible()
  await page.waitForTimeout(700)   /* (Approvals just opened: its lines decide once they have stood their split second, D4796, D4036; leavewar/ui/apprmotion.ts) */
  return page.locator(LINES).count()
}

for (const by of ['a press', 'Enter'] as const) {
  test(`"Approve all" twice by ${by}, the second heard late: nothing is approved, and one more of his own approves`, async ({ page }) => {
    test.skip(by === 'Enter' && isPhone(), 'a desktop\'s keyboard')
    const n = await approvals(page), all = page.locator(T('appr-approve-all'))
    await busyOnce(page, { comes: '.appr-all.armed' })
    if (by === 'Enter') { await all.focus(); await twice(page, 'Enter') } else await twice(page, await middle(page, T('appr-approve-all')))
    await expect(page.locator(LINES)).toHaveCount(n)
    await expect(page.locator(T('appr-note'))).toHaveCount(0)
    await expect(all).toHaveText(`Approve ${n} — tap again`)
    if (by === 'Enter') await page.keyboard.press('Enter'); else await once(page, await middle(page, T('appr-approve-all')))
    await expect(page.locator(LINES)).toHaveCount(0)
  })
}

test('Approve on a line twice, the second heard late: the line that moved up is not decided', async ({ page }) => {
  /* (no slide, so the line stands under the finger at once: a slide begins only once the page is free) */
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const n = await approvals(page), p = await middle(page, T('appr-approve'))
  await busyOnce(page, { goes: LINES })
  await twice(page, p)
  await expect(page.locator(LINES)).toHaveCount(n - 1)
  await expect(page.locator(T('appr-note')), 'the note of the one decision stands').toBeVisible()
  /* (at the first one's own spot, so 0.6 s from when that one's work was done, the busy second with it: D4795. It pressed here 0.4 s after, until 31 Dec 26. A mouse's single click is
     his at once, so on a PC it still does) */
  if (isPhone()) await page.waitForTimeout(500)
  await once(page, await middle(page, T('appr-approve')))
  await expect(page.locator(LINES)).toHaveCount(n - 2)
})

test('a request\'s dates twice: the second opens nothing of the grid come under it, quick page or busy; a later one is his own', async ({ page }) => {
  await approvals(page)
  for (const busy of [false, true]) {
    /* a line at the middle of the screen: the grid's days stand there once it is up */
    const i = await page.evaluate(() => {
      const mid = innerHeight * 0.6
      return [...document.querySelectorAll('[data-testid="appr-dates"]')].findIndex(e => { const r = e.getBoundingClientRect(); return r.top < mid && r.bottom > mid - 90 })
    })
    expect(i, 'a line at the middle').toBeGreaterThanOrEqual(0)
    const p = await middle(page, T('appr-dates'), i)
    if (busy) { await busyOnce(page, { comes: T('appr-slim') }); await twice(page, p) } else { await once(page, p); await once(page, p) }
    await expect(page.locator(T('appr-slim'))).toBeVisible()
    await page.waitForTimeout(700)
    const open = () => page.evaluate(() => [...document.querySelectorAll('.bidsheet, .floatwin, .evpeek, .flypad')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.getAttribute('data-testid')))
    expect(await open(), 'nothing opened').toEqual([])
    await expect(page.locator('#page-leavewar .lw-ring'), 'the day asked for is ringed').toBeVisible()
    if (busy) {
      /* the premise: what stood under the finger opens something */
      await once(page, p)
      await expect.poll(async () => (await open()).length, { message: 'a tap of his own there opens it' }).toBeGreaterThan(0)
    } else {
      await page.locator(T('appr-back')).click()
      await expect(page.locator(LINES).first()).toBeVisible()
      await page.waitForTimeout(700)
    }
  }
})

for (const by of ['a press', 'Enter'] as const) {
  test(`the drag window's Delete twice by ${by}, the second heard late: the days stand; one more of his own clears them`, async ({ page }) => {
    test.skip(by === 'Enter' && isPhone(), 'a desktop\'s keyboard')
    await page.setViewportSize(isPhone() ? { width: 402, height: 874 } : { width: 1536, height: 864 })
    const days = ['2026-02-10', '2026-02-11'], cell = (d: string) => T(`cell-ammo-${d}`)
    await page.evaluate(ds => { for (const d of ds) (window as any).lwSetCell('ammo', d, 'LL') }, days)
    await page.locator(T('month-FEB')).click()
    await expect(page.locator(cell(days[0]!))).toBeAttached()
    await page.waitForTimeout(800)
    await page.locator(cell(days[0]!)).evaluate(e => {
      e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
      e.closest('.mx-wrap')!.scrollLeft += e.getBoundingClientRect().left - innerWidth / 2
    })
    await page.waitForTimeout(800)
    const a = await middle(page, cell(days[0]!)), b = await middle(page, cell(days[1]!))
    await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 6 })
    await page.locator('.mx-wrap.selecting').waitFor(); await page.mouse.up()
    const del = page.locator(T('sel-delete')), held = (n: number) => Promise.all(days.map(d => expect(page.locator(`${cell(d)} .c`)).toHaveCount(n)))
    await expect(del).toBeVisible()
    await page.waitForTimeout(700)
    await busyOnce(page, { comes: '.dchip.del.armed' })
    if (by === 'Enter') { await del.focus(); await twice(page, 'Enter') } else await twice(page, await middle(page, T('sel-delete')))
    await expect(del).toHaveClass(/armed/)
    await held(1)
    if (by === 'Enter') await page.keyboard.press('Enter'); else await once(page, await middle(page, T('sel-delete')))
    await held(0)
  })
}
