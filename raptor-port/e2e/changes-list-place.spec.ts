import { expect, test as base } from '@playwright/test'
import type { Page } from '@playwright/test'
import { go } from './app'

/* THE CHANGES WINDOW'S LIST UNDER A READER ([CHANGES-LIST-JUMPS], 30 Dec 26). The list open and scrolled, a man put on a line
   already in it sends that line to the top as the newest: the browser's own scroll anchoring followed it there, and the lines
   being read were gone. Now the first line in sight that did not itself move stays where it stood on the screen
   (src/ui/ChangesWindow.tsx ListBox). Measured in Chromium at a desktop's size and in WebKit — Safari's own engine — at a
   phone's, where the window is the panel at the bottom. */

const test = base.extend<{ phone: boolean }>({
  phone: [false, { option: true }],
  /* a file cannot change its browser half way down (`browserName` belongs to the worker), so the phone's page is opened here */
  page: async ({ phone, page, playwright, baseURL }, use) => {
    if (!phone) { await page.setViewportSize({ width: 1536, height: 864 }); await use(page); return }
    const browser = await playwright.webkit.launch({ executablePath: undefined })
    const context = await browser.newContext({ baseURL, viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })
    await use(await context.newPage())
    await browser.close()
  },
})

type Row = { title: string; text: string; y: number; seen: boolean }
type Read = { scroll: number; room: number; rows: Row[] }
/* every line of the list — a heading, or a change under its item's name — with its place ON THE SCREEN; `seen`: its words are in
   sight in the list. A heading's count and time are left out of its name: they change with the item. */
const read = (page: Page): Promise<Read> => page.evaluate(() => {
  const box = document.querySelector('.chgwin:not([hidden]) .cw-body') as HTMLElement, b = box.getBoundingClientRect()
  const words = (e: Element | null | undefined) => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const rows = [...box.querySelectorAll<HTMLElement>('.cw-gh, .cw-l')].map(e => {
    const g = e.closest('.cw-g')!, r = e.getBoundingClientRect()
    const title = words(g.querySelector('.cw-ghname') || g.querySelector('.cw-what')).replace(/ · \d+( entr(y|ies))?$/, '')
    return { title, text: e.matches('.cw-gh') ? 'its heading' : words(e), y: r.top, seen: r.bottom - b.top >= 12 && b.bottom - r.top >= 12 }
  })
  return { scroll: box.scrollTop, room: box.scrollHeight - box.clientHeight, rows }
})
const scrollTo = async (page: Page, to: number) => {
  await page.locator('.chgwin .cw-body').evaluate((e, to) => { e.scrollTop = to }, to)
  await page.waitForTimeout(150)
  expect(Math.abs((await read(page)).scroll - to), `scrolled to ${to}`).toBeLessThanOrEqual(1)
}
const press = (page: Page, sel: string) => page.locator(sel).first().evaluate(e => (e as HTMLElement).click())
const undo = (page: Page) => press(page, 'button[title^="Undo"], button[aria-label^="Undo"]')
const redo = (page: Page) => press(page, 'button[title^="Redo"], button[aria-label^="Redo"]')
/* a man put on a line of Wednesday's programme, duties, ground or sims: the page's own call for the press */
const put = (page: Page, key: string, id: string) => page.evaluate(([key, id]) => {
  const w = window as any
  if (!w.fillSlot(key, id)) throw new Error(`${id} was not put on ${key}`)
  w.afterSchedMutate()
}, [key, id] as const)

/* what the list was told and what the app wrote to it, for a run on a machine nobody can sit at (GitHub's first run, 30 Dec 26: a line slid there and
   nowhere else, and nothing said why): its scroll events, and each scrollTop written, old to new */
const record = (page: Page) => page.evaluate(() => {
  const w = window as any, own = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop')!
  const log: string[] = w.__list = [], ms = () => Math.round(performance.now()), list = (e: EventTarget | null) => (e as Element | null)?.matches?.('.cw-body')
  document.addEventListener('scroll', e => { if (list(e.target)) log.push(`${ms()} event ${own.get!.call(e.target)}`) }, true)
  Object.defineProperty(Element.prototype, 'scrollTop', { configurable: true, get() { return own.get!.call(this) },
    set(v) { if (list(this)) log.push(`${ms()} write ${own.get!.call(this)} > ${v}`); own.set!.call(this, v) } })
})
/* the first line in sight, but for those of the items named in `moved`, stands where it stood */
async function keeps(page: Page, what: string, act: () => Promise<unknown>, moved: RegExp = /^$/) {
  const was = await read(page)
  const line = was.rows.find(r => r.seen && !moved.test(r.title))
  expect(line, `${what}: a line in sight to hold`).toBeTruthy()
  await page.evaluate(() => { (window as any).__list?.push(`${Math.round(performance.now())} THE CHANGE`) })
  await act()
  const soon = (await read(page)).scroll; await page.waitForTimeout(250)
  const now = await read(page), at = now.rows.find(r => r.title === line!.title && r.text === line!.text)
  const say = `${what}: "${line!.title} | ${line!.text}" from ${line!.y.toFixed(1)} to ${at ? at.y.toFixed(1) : 'gone'}, the list from ${was.scroll} of ${was.room} to ${soon}, then ${now.scroll} of ${now.room}; ${(await page.evaluate(() => ((window as any).__list ?? []).slice(-8).join(', '))) || 'nothing told or written'}`
  test.info().annotations.push({ type: 'place', description: say })   // printed in the run's report, pass or fail
  expect.soft(now.rows.map(r => r.text), `${what}: the list was redrawn with it`).not.toEqual(was.rows.map(r => r.text))
  expect.soft(at ? Math.abs(at.y - line!.y) : 1e9, say).toBeLessThanOrEqual(1)
  return { was, now }
}

/* sixteen lines on Wednesday — a man on eight different rows, and eight remarks — and the window open on them */
const MEN: ReadonlyArray<readonly [string, string]> = [['a:2.0.+', 'slash'], ['d:2.0.0.+', 'dj'], ['d:2.0.1.+', 'pump'], ['d:2.0.2.+', 'ammo'],
  ['g:2.0.+', 'wolf'], ['g:2.1.+', 'slipway'], ['s:2.amt.1.+', 'yeti'], ['s:2.oft.0.+', 'glass']]
async function open(page: Page) {
  await page.goto('/')
  await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(400)
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any, keys = [...document.querySelectorAll<HTMLElement>('#eWeek .day[data-day="2"] [data-txt^="fr:"]')].map(e => e.dataset.txt!)
    for (const k of [...new Set(keys)].slice(0, 8)) { w.txtSet(k, 'NEW REMARK'); w.afterSchedMutate() }
  })
  for (const [key, id] of MEN) await put(page, key, id)
  await press(page, '#histBtn')
  await page.locator('.chgwin .cw-day', { hasText: 'Wed' }).click()
  await expect(page.locator('.chgwin .win-ttl')).toContainText('Wed')
  await page.waitForTimeout(200)
  expect((await read(page)).room, 'room to scroll').toBeGreaterThan(220)
  await record(page)
}

for (const phone of [false, true]) test.describe(`the changes window's list while it is read — ${phone ? 'a phone, Safari' : 'a desktop, Chrome'}`, () => {
  test.use({ phone })
  test.beforeEach(async ({ page }) => { await open(page) })

  for (const at of [60, 150]) {
    test(`a man put on a line already listed, its Undo and its Redo — scrolled ${at}`, async ({ page }) => {
      await scrollTo(page, at)
      await keeps(page, 'put on a line listed lower down', () => put(page, 'd:2.0.0.+', 'bane'), /SDO/)
      await scrollTo(page, at)
      await keeps(page, 'Undo', () => undo(page))
      await scrollTo(page, at)
      await keeps(page, 'Redo', () => redo(page), /^The day/)
    })
    test(`a man put on a line not listed yet, and one listed above what is in sight — scrolled ${at}`, async ({ page }) => {
      await scrollTo(page, at)
      await keeps(page, 'a line not listed yet', () => put(page, 's:2.amt.0.+', 'bane'))
      await scrollTo(page, at)
      const above = (await read(page)).rows[0]!.title
      await keeps(page, `the newest line (${above}) changed again`, () => put(page, 's:2.amt.0.+', 'stiff'), new RegExp('^' + above.replace(/[^\w ]/g, '.')))
    })
  }

  /* the browser tells the page of a scroll with its next picture: a change drawn before that must not read the list as standing at its top */
  test('a change in the very moment after a scroll from the top: the lines hold', async ({ page }) => {
    const put2 = (id: string) => page.evaluate(async id => {
      const w = window as any, box = document.querySelector('.chgwin .cw-body') as HTMLElement
      box.scrollTop = 60
      const b = box.getBoundingClientRect(), line = [...box.querySelectorAll('.cw-g')].find(g => g.getBoundingClientRect().bottom - b.top >= 12)!, was = line.getBoundingClientRect().top
      if (!w.fillSlot('s:2.amt.0.+', id)) throw new Error('not put on')
      w.afterSchedMutate(); await new Promise(r => setTimeout(r, 250))
      return { was, now: line.getBoundingClientRect().top, scroll: box.scrollTop }
    }, id)
    for (const id of ['bane', 'stiff']) {
      await scrollTo(page, 0)
      const r = await put2(id)
      expect.soft(Math.abs(r.now - r.was), JSON.stringify(r)).toBeLessThanOrEqual(1)
      expect.soft(r.scroll, 'more came in above').toBeGreaterThan(60)
    }
  })

  test('nudged a few pixels from the top, no line scrolled away: the newest shows', async ({ page }) => {
    await scrollTo(page, 5)
    await put(page, 'd:2.0.0.+', 'bane'); await page.waitForTimeout(250)
    const now = await read(page)
    expect(now.scroll).toBeLessThanOrEqual(5)
    expect(now.rows[0]!.title).toMatch(/SDO/)
    expect(now.rows[0]!.seen).toBe(true)
  })

  test('the line changed is the very one being read: the next one holds', async ({ page }) => {
    const doors = [[/OFT/, 's:2.oft.0.+', 'bane'], [/AMT/, 's:2.amt.1.+', 'stiff'], [/NAV-SYS/, 'g:2.1.+', 'ammo'], [/MAINT/, 'g:2.0.+', 'glass']] as const
    for (const at of [60, 150]) {
      await scrollTo(page, at)
      const first = (await read(page)).rows.find(r => r.seen)!.title, [, key, id] = doors.find(d => d[0].test(first))!
      await keeps(page, `"${first}" itself changed`, () => put(page, key, id), new RegExp('^' + first.replace(/[^\w ]/g, '.')))
      expect.soft((await read(page)).rows[0]!.title, 'it went to the top as the newest').toBe(first)
    }
  })

  test('a line of two changes, being read, is changed once more: it goes to the top and the next one holds', async ({ page }) => {
    await put(page, 'd:2.0.0.+', 'bane'); await put(page, 's:2.amt.0.+', 'bane'); await put(page, 's:2.amt.2.+', 'bane'); await page.waitForTimeout(250)
    const at = await page.locator('.chgwin .cw-gh', { hasText: 'SDO' }).evaluate(e => Math.round(e.getBoundingClientRect().top - e.closest('.cw-body')!.getBoundingClientRect().top))
    await scrollTo(page, at - 4)
    expect((await read(page)).rows.find(r => r.seen)!.title, 'its heading is the first line in sight').toMatch(/SDO/)
    await keeps(page, 'the line of two', () => put(page, 'd:2.0.0.+', 'stiff'), /SDO/)
    expect((await read(page)).rows[0]!.title, 'it went to the top as the newest').toMatch(/SDO/)
  })

  test('the newest line changed again, its heading scrolled away but for its edge: its earlier lines hold', async ({ page }) => {
    await put(page, 'd:2.0.0.+', 'bane'); await page.waitForTimeout(250)
    /* 6 of the heading's height left in sight: none of its words */
    const edge = await page.locator('.chgwin .cw-gh').first().evaluate(e => Math.round(e.getBoundingClientRect().bottom - e.closest('.cw-body')!.getBoundingClientRect().top) - 6)
    await scrollTo(page, edge)
    const { was } = await keeps(page, 'the same line again', () => put(page, 'd:2.0.0.+', 'stiff'))
    expect(was.rows.find(r => r.seen)!.title, 'a line of the one changed').toMatch(/SDO/)
  })

  test('"To go out", written anew at every change: the lines being read stay', async ({ page }) => {
    await page.evaluate(() => {
      const w = window as any, g = w.signOf(2); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(2, true)
      const keys = [...document.querySelectorAll<HTMLElement>('#eWeek .day[data-day="2"] [data-txt^="fr:"]')].map(e => e.dataset.txt!)
      for (const k of new Set(keys)) w.txtSet(k, 'ANOTHER REMARK')
      w.afterSchedMutate()
    })
    /* and another man on each of the eight rows, so there is more than the window holds */
    for (const [i, [key]] of MEN.entries()) await put(page, key, MEN[(i + 1) % MEN.length]![1])
    await page.locator('.chgwin .win-tab', { hasText: 'To go out' }).click(); await page.waitForTimeout(150)
    /* its lines, one with the same words as another known by its place among them from the foot: a new one comes on top */
    const lines = () => page.evaluate(() => {
      const b = document.querySelector('.chgwin:not([hidden]) .cw-body')!.getBoundingClientRect(), n: Record<string, number> = {}
      return [...document.querySelectorAll('.chgwin .pl-item')].reverse().map(e => {
        const r = e.getBoundingClientRect(), words = e.textContent!, nth = n[words] = (n[words] ?? 0) + 1
        return { id: `${words} #${nth}`, y: r.top, seen: r.bottom - b.top >= 12 && b.bottom - r.top >= 12 }
      }).reverse()
    })
    const stays = async (what: string, act: () => Promise<unknown>) => {
      await scrollTo(page, 60)
      const was = await lines(); await act(); await page.waitForTimeout(250)
      const now = await lines(), line = was.find(l => l.seen && now.some(x => x.id === l.id))!, y = now.find(x => x.id === line.id)!.y
      expect.soft(now.map(l => l.id), `${what}: the list was written anew`).not.toEqual(was.map(l => l.id))
      expect.soft(Math.abs(y - line.y), `${what}: "${line.id}" from ${line.y} to ${y}`).toBeLessThanOrEqual(1)
    }
    await stays('one more waits', () => put(page, 'd:2.0.0.+', 'bane'))
    await stays('another on a row waiting already', () => put(page, 'd:2.0.0.+', 'stiff'))
    await stays('Undo', () => undo(page))
    await stays('Redo', () => redo(page))
    /* at the very top the newest shows */
    await page.locator('.chgwin .cw-body').evaluate(e => { e.scrollTop = 0 }); await page.waitForTimeout(150)
    await put(page, 's:2.amt.2.+', 'bane'); await page.waitForTimeout(250)
    expect((await read(page)).scroll, 'at the top it stays at the top').toBe(0)
  })

  test('at the very top the newest shows, a new line and an old one', async ({ page }) => {
    for (const [key, title] of [['s:2.amt.0.+', /AMT/], ['d:2.0.0.+', /SDO/]] as const) {
      const was = await read(page)
      await put(page, key, 'bane'); await page.waitForTimeout(250)
      const now = await read(page)
      expect(now.scroll).toBe(0)
      expect(now.rows[0]!.title).toMatch(title)
      expect(Math.abs(now.rows[0]!.y - was.rows[0]!.y), 'the newest stands where the first line stood').toBeLessThanOrEqual(1)
      expect(now.rows[0]!.seen).toBe(true)
    }
  })

  test('grouped by Who, a new change: the lines being read stay', async ({ page }) => {
    await press(page, '.chgwin .cw-grp .cw-g-btn:last-child')
    await page.waitForTimeout(150)
    for (const at of [60, 150]) {
      await scrollTo(page, at)
      await keeps(page, `Who, scrolled ${at}`, () => put(page, at === 60 ? 's:2.amt.0.+' : 'd:2.0.0.+', 'bane'))
    }
  })

  test('a group folded and opened by its heading: the heading stays under the pointer', async ({ page }) => {
    /* two groups of two, the last changed on top: the first one's heading half scrolled away, then only its edge in sight, then the other */
    await put(page, 'd:2.0.0.+', 'bane'); await put(page, 's:2.amt.1.+', 'stiff')
    await page.waitForTimeout(200)
    for (const [at, title] of [[24, 'AMT'], [35, 'AMT'], [24, 'SDO']] as const) {
      await scrollTo(page, at)
      const head = page.locator('.chgwin .cw-gh', { hasText: title }), y = () => head.evaluate(e => e.getBoundingClientRect().top), was = await y()
      const box = (await page.locator('.chgwin .cw-body').boundingBox())!, h = (await head.boundingBox())!
      /* a press on the heading's own part that is in sight, near its foot */
      const point = [h.x + 60, Math.max(h.y + h.height - 3, box.y + 1)] as const
      for (const what of ['folded', 'opened']) {
        if (phone) await page.touchscreen.tap(...point); else await page.mouse.click(...point)
        await page.waitForTimeout(200)
        await expect(head).toHaveAttribute('aria-expanded', String(what === 'opened'))
        expect.soft(Math.abs(await y() - was), `${title} ${what} at ${at}: ${was} → ${await y()}`).toBeLessThanOrEqual(1)
      }
    }
  })

  test('another day and back: each at its top', async ({ page }) => {
    await page.evaluate(() => {
      const w = window as any, keys = [...document.querySelectorAll<HTMLElement>('#eWeek .day[data-day="1"] [data-txt]')].map(e => e.dataset.txt!)
      for (const k of new Set(keys.filter(k => /^fr:|^ap:.*\.str$/.test(k)))) w.txtSet(k, k.startsWith('fr:') ? 'NEW REMARK' : '05:10')
      w.afterSchedMutate()
    })
    for (const day of ['Tue', 'Wed', 'Tue']) {
      await scrollTo(page, 150)
      await page.locator('.chgwin .cw-day', { hasText: day }).click(); await page.waitForTimeout(150)
      expect((await read(page)).scroll, day).toBe(0)
    }
  })
})

test('the window made taller between two changes: the lines stay where the taller window put them', async ({ page }) => {
  await open(page)
  const foot = (await read(page)).room
  await scrollTo(page, Math.floor(foot) - 4)
  await keeps(page, 'near the foot', () => put(page, 'd:2.0.0.+', 'bane'), /SDO/)
  /* by its own corner; taller, the list runs out of room and is moved by the browser */
  const w = (await page.locator('.chgwin').boundingBox())!, was = (await read(page)).scroll
  await page.mouse.move(w.x + w.width - 4, w.y + w.height - 4); await page.mouse.down()
  await page.mouse.move(w.x + w.width - 4, w.y + w.height + 90, { steps: 8 }); await page.mouse.up()
  await page.waitForTimeout(200)
  expect((await page.locator('.chgwin').boundingBox())!.height, 'taller').toBeGreaterThan(w.height + 60)
  expect((await read(page)).scroll, 'moved by the browser').toBeLessThan(was - 20)
  await keeps(page, 'after it was made taller', () => put(page, 'd:2.0.1.+', 'stiff'), /^Duty/)
})

test.describe('the phone\'s slim bar', () => {
  test.use({ phone: true })
  test('hidden in the very moment after a scroll, a change behind it, shown again: the list where it was scrolled to; closed and opened: at its top', async ({ page }) => {
    await open(page)
    await page.evaluate(() => { document.querySelector('.chgwin .cw-body')!.scrollTop = 150; (document.querySelector('.chgwin .win-hide') as HTMLElement).click() })
    await expect(page.locator('.chgwin.bar')).toBeVisible()
    await press(page, '.chgwin .cw-barbtn'); await page.waitForTimeout(200)
    expect((await read(page)).scroll, 'shown again').toBe(150)
    await press(page, '.chgwin .win-hide'); await put(page, 's:2.amt.0.+', 'bane'); await page.waitForTimeout(150)
    await press(page, '.chgwin .cw-barbtn'); await page.waitForTimeout(200)
    expect((await read(page)).scroll, 'a change behind the bar').toBe(150)
    await press(page, '.chgwin .win-x'); await expect(page.locator('.chgwin .cw-body')).toHaveCount(0)
    await press(page, '#histBtn'); await page.waitForTimeout(200)
    expect((await read(page)).scroll, 'closed and opened again').toBe(0)
  })
})
