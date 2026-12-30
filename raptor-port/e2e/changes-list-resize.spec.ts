import { expect, test as base } from '@playwright/test'
import { go } from './app'

/* THE CHANGES WINDOW'S LIST WHILE THE WINDOW IS SIZED ([CHANGES-LIST-JUMPS], 30 Dec 26). The first build held the lines at a redraw with the browser's
   own scroll anchoring switched off; dragged narrower and wider, the words wrapped anew above the line being read and it was gone from sight, which the
   app before it never did (the walk's find). Now the browser holds, always, and a redraw corrects only what is left over (src/ui/ChangesWindow.tsx
   ListBox). The place is measured from the LIST'S OWN TOP: a window sized or a phone turned moves the list itself on the screen. */
type Page = any

const test: any = base.extend({
  phone: [false, { option: true }],
  page: async ({ phone, page, playwright, baseURL }: any, use: any) => {
    if (!phone) { await page.setViewportSize({ width: 1536, height: 864 }); await use(page); return }
    const browser = await playwright.webkit.launch({ executablePath: undefined })
    const context = await browser.newContext({ baseURL, viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })
    await use(await context.newPage()); await browser.close()
  },
})
const put = (page: Page, key: string, id: string) => page.evaluate(([key, id]: string[]) => { const w = window as any; if (!w.fillSlot(key, id)) throw new Error(`${id} was not put on ${key}`); w.afterSchedMutate() }, [key, id])
const press = (page: Page, sel: string) => page.locator(sel).first().evaluate((e: HTMLElement) => e.click())
const MEN = [['a:2.0.+', 'slash'], ['d:2.0.0.+', 'dj'], ['d:2.0.1.+', 'pump'], ['d:2.0.2.+', 'ammo'], ['g:2.0.+', 'wolf'], ['g:2.1.+', 'slipway'], ['s:2.amt.1.+', 'yeti'], ['s:2.oft.0.+', 'glass']]
/* the men first and the eight remarks last, every other one long enough to wrap: the lines ABOVE the one read take more rows as the window narrows */
async function open(page: Page) {
  await page.goto('/'); await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await page.waitForTimeout(400)
  await go(page, 'editsched')
  await page.waitForTimeout(300)
  /* two men on each row, so a screenful stands under the line read */
  for (const by of [0, 1]) for (const [i, [key]] of MEN.entries()) await put(page, key!, MEN[(i + by) % 8]![1]!)
  await page.evaluate(() => {
    const w = window as any, keys = [...document.querySelectorAll<HTMLElement>('#eWeek .day[data-day="2"] [data-txt^="fr:"]')].map(e => e.dataset.txt!)
    ;[...new Set(keys)].slice(0, 8).forEach((k, i) => { w.txtSet(k, i % 2 ? 'A RATHER LONG REMARK AS A SCHEDULER MAY WELL TYPE ONE ON A BUSY DAY WITH MANY THINGS TO SAY' : 'NEW REMARK'); w.afterSchedMutate() })
  })
  await press(page, '#histBtn')
  await page.locator('.chgwin .cw-day', { hasText: 'Wed' }).click(); await page.waitForTimeout(250)
  await page.evaluate(() => {
    const own = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop')!, log: string[] = (window as any).__list = []
    Object.defineProperty(Element.prototype, 'scrollTop', { configurable: true, get() { return own.get!.call(this) }, set(v) { if ((this as Element).matches('.cw-body')) log.push(`${own.get!.call(this)} > ${v}`); own.set!.call(this, v) } })
  })
}
/* the item named, its first line 4 below the list's top; then `at()`: how far below the list's top that line stands now */
async function reading(page: Page, title: RegExp) {
  const line = page.locator('.chgwin .cw-g').filter({ hasText: title }).first()
  const at = () => line.evaluate((e: Element) => e.getBoundingClientRect().top - e.closest('.cw-body')!.getBoundingClientRect().top)
  await page.locator('.chgwin .cw-body').evaluate((e: Element) => { e.scrollTop = 0 })
  const y = await at(); await page.locator('.chgwin .cw-body').evaluate((e: Element, y: number) => { e.scrollTop = Math.round(y) - 4 }, y); await page.waitForTimeout(150)
  await page.evaluate(() => { (window as any).__list.length = 0 })
  const from = await at(); expect(Math.abs(from - 4), 'the line stands at the list\'s top').toBeLessThanOrEqual(1)
  return { at, holds: async (what: string) => { await page.waitForTimeout(250); const now = await at(); expect.soft(Math.abs(now - from), `${what}: ${from.toFixed(1)} to ${now.toFixed(1)} below the list's top`).toBeLessThanOrEqual(1) } }
}
const corner = async (page: Page, dx: number, dy: number, during?: () => Promise<unknown>) => {
  const b = (await page.locator('.chgwin').boundingBox())!, x = b.x + b.width - 4, y = b.y + b.height - 4
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 6 }); if (during) await during(); await page.mouse.move(x + dx, y + dy, { steps: 6 }); await page.mouse.up()
}
const grip = async (page: Page, x: number, y: number) => { const g = (await page.locator('.chgwin .win-grip').boundingBox())!; await page.mouse.move(g.x + 5, g.y + 8); await page.mouse.down(); await page.mouse.move(x, y, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(150) }
const LINE = /OFT/   // the newest of the men's lines, right under the wrapping remarks

test.describe('a computer', () => {
  test.beforeEach(async ({ page }: any) => { await open(page) })
  test('A the corner dragged, one way after another: the line read stays', async ({ page }: any) => {
    await grip(page, 500, 140); const l = await reading(page, LINE)
    for (const [what, dx, dy] of [['narrower', -100, 0], ['wider', 400, 0], ['narrower', -300, 0], ['taller', 0, 90], ['shorter', 0, -200]] as const) { await corner(page, dx, dy); await l.holds(what) }
  })
  test('B one long drag in and out, let go narrower', async ({ page }: any) => {
    await grip(page, 500, 140); const l = await reading(page, LINE), b = (await page.locator('.chgwin').boundingBox())!, x = b.x + b.width - 4, y = b.y + b.height - 4
    await page.mouse.move(x, y); await page.mouse.down(); for (const dx of [-100, 300, -60, 200, -90]) await page.mouse.move(x + dx, y + dx / 5, { steps: 20 }); await page.mouse.up(); await l.holds('let go')
    expect((await page.locator('.chgwin').boundingBox())!.width).toBeLessThan(b.width - 60)
  })
  test('C the browser\'s own window made small and large again', async ({ page }: any) => {
    const l = await reading(page, LINE)
    for (const [w, h] of [[1000, 500], [800, 700], [600, 700], [1536, 864]] as const) { await page.setViewportSize({ width: w, height: h }); await l.holds(`${w} by ${h}`) }
  })
  test('D a resize between two changes, and a change while the corner is held', async ({ page }: any) => {
    await grip(page, 500, 140); const l = await reading(page, LINE)
    await put(page, 'd:2.0.0.+', 'bane'); await l.holds('a change'); await corner(page, -90, 0); await l.holds('narrower'); await put(page, 'd:2.0.1.+', 'stiff'); await l.holds('another change')
    await corner(page, 200, 0, () => put(page, 'g:2.1.+', 'ammo')); await l.holds('a change in the middle of a drag'); await press(page, 'button[title^="Undo"]'); await l.holds('its Undo')
  })
})
for (const phone of [false, true]) test.describe(phone ? 'WebKit' : 'Chromium', () => {
  test.use({ phone })
  test.beforeEach(async ({ page }: any) => { await open(page) })
  test('E the lines wrap anew, a change in the same moment, and again', async ({ page }: any) => {
    const l = await reading(page, LINE)
    const at = await page.evaluate(() => {
      const w = window as any, n = document.querySelector('.chgwin') as HTMLElement, was = n.offsetWidth, now = () => ({ wide: n.offsetWidth, long: Math.max(...[...n.querySelectorAll<HTMLElement>('.cw-l')].filter(e => /RATHER LONG/.test(e.textContent!)).map(e => e.offsetHeight)), lines: n.querySelectorAll('.cw-l').length })
      const from = now()
      n.style.right = 'auto'; n.style.width = was - 90 + 'px'; const narrow = now()
      w.fillSlot('d:2.0.0.+', 'bane'); w.afterSchedMutate()
      return { from, narrow }
    })
    await l.holds('narrower, a change, its own width again')
    const end = await page.evaluate(() => ({ wide: (document.querySelector('.chgwin') as HTMLElement).offsetWidth, lines: document.querySelectorAll('.chgwin .cw-l').length }))
    expect(at.narrow.wide, 'the premise: the window was made narrower').toBe(at.from.wide - 90)
    expect(at.narrow.long, 'the premise: the long lines wrapped anew').toBeGreaterThan(at.from.long)
    /* (a window nobody has placed gets its own width back at the next redraw: ui/floatwin.ts place) */
    expect(end.wide, 'the premise: and its own width again').toBe(at.from.wide)
    expect(end.lines, 'the premise: the change came in').toBeGreaterThan(at.from.lines)
    await put(page, 'd:2.0.1.+', 'stiff'); await l.holds('a change after it')
  })
  test('F a redraw that moves nothing writes nothing to the list', async ({ page }: any) => {
    const l = await reading(page, LINE)
    await page.evaluate(async () => { for (let i = 0; i < 5; i++) { (window as any).renderSchedule(); await new Promise(r => setTimeout(r, 40)) } })
    await l.holds('five redraws'); expect(await page.evaluate(() => (window as any).__list)).toEqual([])
  })
  test('G back at the very top and at once a change: the newest shows', async ({ page }: any) => {
    await reading(page, LINE)
    const r = await page.evaluate(async () => { const w = window as any, b = document.querySelector('.chgwin .cw-body')!; b.scrollTop = 0; w.fillSlot('g:2.0.+', 'glass'); w.afterSchedMutate(); await new Promise(r => setTimeout(r, 300)); return { scroll: b.scrollTop, first: b.querySelector('.cw-g')!.textContent } })
    expect(r.scroll).toBe(0); expect(r.first).toMatch(/MAINT/)
  })
})
test.describe('the phone', () => {
  test.use({ phone: true })
  test('H turned on its side and back, twice, a change between', async ({ page }: any) => {
    await open(page); const l = await reading(page, LINE)
    for (const what of ['first', 'second']) {
      await page.setViewportSize({ width: 874, height: 402 }); await page.waitForTimeout(300); await l.holds(`on its side, the ${what} time`)
      await page.setViewportSize({ width: 402, height: 874 }); await page.waitForTimeout(300); await l.holds(`back, the ${what} time`)
      if (what === 'first') { await page.setViewportSize({ width: 874, height: 402 }); await page.waitForTimeout(300); await put(page, 'd:2.0.0.+', 'bane'); await l.holds('a change while on its side') }
    }
  })
})
