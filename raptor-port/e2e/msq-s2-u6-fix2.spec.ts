import { existsSync } from 'node:fs'
import { chromium, expect, test, type Page } from '@playwright/test'
import { login } from './app'

/* S2's step U6, FIX ROUND 2 — the walkers' five on the build fix round 1 left (the evidence sheet
   `docs/handpass/2026-12-03-msq-s2-u6.md` §15 "Fix round 2"; the walk reports `docs/superpowers/briefs/
   2026-12-03-msq-s2-u6-walk-{p,e,q}-report.md`). Admin → Users:
   - F-P1 (walker P; larger at every zoom, walker Q): a phone, the pinned search box tapped mid-list — the keys come up
     and the page does not move (the keys' lift "lowered" a box that stands inside the pinned rows: −82 on his iPhone);
   - F-P2 (walker P): a jump held at the page's foot stays lit when a Filter tick shortens the page and the browser pulls
     the page up by itself;
   - F-Q1 (walker Q): a phone in its taller pinned looks (the page zoomed to 150%), a Filter tick then "Clear all": the
     page stays where it stood — the browser's scroll anchoring had held a row hidden behind the pinned rows in place and
     thrown the page thousands of pixels;
   - F-E1 (walker E): his PC in a short window (1536×460 at 125%), Tab through the column as it scrolls inside itself —
     every entry's focus ring whole at the column's own scroll edge;
   - F-E2 (walker E): the phone's first Admin screen in a window 820 wide, the window then drawn to 1024 — Users is drawn
     with one jump lit, following the list, and the root's pad and band set.
   Each is the browser's own doing — its scrolling, its anchoring, its layout — so only a real browser shows it; the
   arithmetic and the wiring are pinned in src/ui/kbscroll.test.ts and src/ui/msq-s2-u6-page.test.tsx. Chromium, the
   checks' one browser: walker P and Q walked WebKit, and their own reproducers were re-run on the fixed build there
   (the evidence sheet). The keys are the stand-in (e2e/kbscroll.spec.ts's way); the zoom is the walkers' stand-in — the
   window divided by the zoom, the density times it. The demo's own world, Saber. Every wait is on what the step needs —
   the page at rest (its scroll unchanged over ten frames), a count, an attribute — never a fixed time. */

const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

/* the page at rest: its scroll unchanged over ten frames */
const rest = (page: Page) => page.waitForFunction(() => new Promise(r => {
  let n = 0, last = -1
  const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }
  f()
}))
const y = (page: Page) => page.evaluate(() => Math.round(scrollY))
const end = (page: Page) => page.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight))
/* the page moved by the browser's own instant scroll (a finger's drag, its stand-in), then at rest */
const scrollTo = async (page: Page, to: number) => { await page.evaluate(to => window.scrollTo({ top: to, behavior: 'instant' }), to); await rest(page) }
const boxOf = (page: Page, sel: string) => page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1)
  if (!e) return null
  const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, bottom: r.bottom }
}, sel)
/* a finger at the part's own place, its middle — nothing scrolled first */
async function tap(page: Page, sel: string) {
  const b = await boxOf(page, sel)
  expect(b, `${sel} is drawn`).not.toBeNull()
  expect(b!.y, `${sel} is on the screen`).toBeGreaterThan(0)
  await page.touchscreen.tap(b!.x, b!.y)
}
/* Admin, then its Users entry (a phone's first Admin screen lists the four) */
async function toAdmin(page: Page) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
}
const usersDrawn = (page: Page) => page.waitForFunction(() => (document.getElementById('accPeopleHead')?.getBoundingClientRect().height ?? 0) > 0)
async function phoneUsers(page: Page) {
  await login(page)
  await toAdmin(page)
  await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-admin button.adm-cat')]
    .find(b => b.getBoundingClientRect().width > 1 && /^\s*Users/.test(b.textContent || ''))?.setAttribute('data-u6', 'users'))
  await tap(page, '#page-admin button.adm-cat[data-u6="users"]')
  await usersDrawn(page)
  await rest(page)
}
const litRow = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.od-jumps > button.od-jump.on')].map(b => b.dataset.jump))
const JUMP = (k: string) => `.od-jumps > button.od-jump[data-jump="${k}"]`
/* the Filter panel's last tick — "Master admin", the one that leaves a single man — marked so it can be tapped at its place */
const markLastTick = (page: Page) => page.evaluate(() => {
  document.querySelectorAll('[data-u6tick]').forEach(e => e.removeAttribute('data-u6tick'))
  const ts = [...document.querySelectorAll<HTMLElement>('#accFilterPanel [data-ftick]')].filter(t => t.getBoundingClientRect().width > 1)
  const t = ts.at(-1)!
  const p = document.getElementById('accFilterPanel')!
  p.scrollTo({ top: p.scrollHeight, behavior: 'instant' })
  t.setAttribute('data-u6tick', '')
  return t.textContent
})
/* the stand-in keys (e2e/kbscroll.spec.ts): window.visualViewport replaced before the app loads; "the keys come up" is
   the stand-in shrinking and saying so */
const stubVV = (page: Page) => page.addInitScript(() => {
  class FakeVV extends EventTarget { width = innerWidth; height = innerHeight; offsetTop = 0; offsetLeft = 0; pageTop = 0; pageLeft = 0; scale = 1 }
  const f = new FakeVV()
  Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f })
  ;(window as any).__vv = f
})
const keysUp = (page: Page, kb: number) => page.evaluate(kb => {
  const v = (window as any).__vv; v.height = innerHeight - kb; v.dispatchEvent(new Event('resize'))
}, kb)
/* the keys' lift measures two frames after the keys' word: four frames on, whatever it would move has moved */
const frames = (page: Page, n: number) => page.evaluate(n => new Promise<void>(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f) }), n)

/* his iPhone, and the same at 150% (the walkers' stand-in: 402×874 ×3 → 268×582 ×4.5) */
const PHONES = [
  { name: 'his iPhone (402×874)', use: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 }, kb: 336 },
  { name: 'his iPhone at 150% (268×582)', use: { viewport: { width: 268, height: 582 }, deviceScaleFactor: 4.5 }, kb: 224 },
]

for (const P of PHONES) {
  test.describe(`U6 fix round 2 — a phone: ${P.name}`, () => {
    test.use({ ...P.use, isMobile: true, hasTouch: true })
    test.beforeEach(async ({ page }) => { await stubVV(page) })

    test('F-P1 the pinned search box tapped mid-list, the keys up: the page does not move, at the tap or after it', async ({ page }) => {
      await phoneUsers(page)
      for (const at of [1500, 600]) {
        await scrollTo(page, at)
        const box = await boxOf(page, '#accFind')
        await tap(page, '#accFind')
        await expect(page.locator('#accFind')).toBeFocused()
        await keysUp(page, P.kb)
        await frames(page, 6); await rest(page)
        expect(await y(page), `the page at ${at}, the keys up`).toBe(at)
        expect((await boxOf(page, '#accFind'))!.top, 'the box where it was pinned').toBeCloseTo(box!.top, 0)
        await page.keyboard.type(' '); await page.keyboard.press('Backspace')
        await rest(page)
        expect(await y(page), 'a space typed and taken out').toBe(at)
        await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); const v = (window as any).__vv; v.height = innerHeight; v.dispatchEvent(new Event('resize')) })
        await rest(page)
        expect(await y(page), 'the keys down').toBe(at)
      }
    })

    /* HIS D3163 (3 Dec 26 — card 81's A, the builder's call, "a phone as well as the PC"): a row tapped where its lower
       part shows under the pinned search row and jumps, his name under them — it opens, and the page comes down by just
       as much as shows his name: his name's top on the pinned foot (the root's `--topbar-h` + `--pin-band`) */
    test('D3163 a row tapped with his name under the pinned rows: it opens, and slides just enough that his name shows', async ({ page }) => {
      await phoneUsers(page)
      let hit: { pid: string; x: number; bottom: number; name: number; pin: number } | null = null
      for (let at = 900; at <= 2400 && !hit; at += 23) {
        await scrollTo(page, at)
        hit = await page.evaluate(() => {
          const root = document.documentElement.style
          const pin = (parseFloat(root.getPropertyValue('--topbar-h')) || 0) + (parseFloat(root.getPropertyValue('--pin-band')) || 0)
          const row = [...document.querySelectorAll<HTMLElement>('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => {
            const q = r.getBoundingClientRect(), n = r.querySelector('.acc-name')!.getBoundingClientRect()
            return q.height > 1 && n.top < pin - 4 && n.top > pin - 30 && q.bottom > pin + 16
          })
          if (!row) return null
          /* (tapped on the row's own button, below the pinned rows — never its dots) */
          const b = row.querySelector('.acc-main')!.getBoundingClientRect()
          return { pid: row.dataset.person!, x: b.left + 40, bottom: b.bottom, name: row.querySelector('.acc-name')!.getBoundingClientRect().top, pin }
        })
      }
      expect(hit, 'premise: a row with his name under the pinned rows, its lower part showing').not.toBeNull()
      const y0 = await y(page)
      await page.touchscreen.tap(hit!.x, hit!.bottom - 6)
      await page.waitForSelector(`#page-admin .acc-row.od-row-on[data-person="${hit!.pid}"]`)
      await rest(page)
      const name = await page.evaluate(pid => document.querySelector(`#page-admin .acc-row.od-row-on[data-person="${pid}"] .acc-name`)!.getBoundingClientRect().top, hit!.pid)
      const slid = Math.ceil(hit!.pin - hit!.name)
      expect(Math.abs((y0 - await y(page)) - slid), `the page came down by what shows his name (${slid}px), no more`).toBeLessThanOrEqual(1)
      expect(Math.abs(name - hit!.pin), 'his name\'s top on the pinned foot').toBeLessThanOrEqual(1)
    })

    test('F-Q1 mid-list, the Filter\'s last tick then "Clear all", and the tick put on and taken off: the page stays where the tick left it', async ({ page }) => {
      await phoneUsers(page)
      for (const way of ['clear', 'untick'] as const) {
        await scrollTo(page, 1200)
        await tap(page, '#accFilter')
        await expect(page.locator('#accFilterPanel')).toHaveCount(1)
        await markLastTick(page)
        await frames(page, 3)
        await tap(page, '[data-u6tick]')
        await expect(page.locator('#accFilter')).toHaveText(/Filter · 1/)
        await rest(page)
        const fell = await y(page)
        expect(fell, 'premise: the list shrank and the page fell to its new end').toBe(await end(page))
        expect(fell, 'premise: … far above where he was').toBeLessThan(1200)
        if (way === 'clear') await tap(page, '#accFilterClear')
        else { await markLastTick(page); await frames(page, 3); await tap(page, '[data-u6tick]') }
        await expect(page.locator('#accFilter')).toHaveText(/^\s*Filter\s*$/)
        await rest(page)
        expect(await end(page), 'the whole list is back').toBeGreaterThan(1200)
        expect(await y(page), `${way}: the page where it stood`).toBe(fell)
        await tap(page, '#accFilter')
        await expect(page.locator('#accFilterPanel')).toHaveCount(0)
      }
    })

    /* (F-P2 needs a held jump with the page near its foot and a tick that shortens the page past where he stands. Walker
       P's world has a man arriving — "Incoming" held at the foot; the demo's world has "People" and "From other
       squadrons" alone, so the road here is the list of one man on the zoomed phone, whose page still scrolls: "People"
       held a little above the foot, then the list emptied. At 100% that page does not scroll at all.) */
    if (P.kb === 224) test('F-P2 "People" held near the page\'s foot; a Filter tick shortens the page past where he stands and the browser pulls it up: "People" stays lit', async ({ page }) => {
      await phoneUsers(page)
      /* a list of one man (the last tick) */
      await tap(page, '#accFilter')
      await markLastTick(page)
      await frames(page, 3)
      await tap(page, '[data-u6tick]')
      await expect(page.locator('#accFilter')).toHaveText(/Filter · 1/)
      await tap(page, '#accFilter')
      await expect(page.locator('#accFilterPanel')).toHaveCount(0)
      await scrollTo(page, 99999)
      expect(await y(page), 'premise: the page scrolls, and stands at its foot').toBeGreaterThan(20)
      const byPlace = await litRow(page)
      expect(byPlace, 'premise: at the foot the place lights the last jump, not "People"').not.toEqual(['people'])
      await tap(page, JUMP('people'))
      await rest(page)
      /* the run at rest (120ms with no scroll): the white has come — waited on, never a fixed time */
      await page.waitForFunction(() => !!document.querySelector('#accPeopleHead[data-jumpwhite]'))
      expect(await litRow(page), 'premise: "People" held by the press').toEqual(['people'])
      const foot = await y(page)
      expect(foot, 'premise: the page stands scrolled, "People · 1" at the stopping line').toBeGreaterThan(20)
      /* one more tick empties the list ("Nobody matches."): the page shortens under him, past where he stands */
      await tap(page, '#accFilter')
      await page.evaluate(() => {
        const ts = [...document.querySelectorAll<HTMLElement>('#accFilterPanel [data-ftick^="seat:"]')].filter(t => t.getBoundingClientRect().width > 1)
        document.getElementById('accFilterPanel')!.scrollTo({ top: 0, behavior: 'instant' })
        ts.forEach(t => t.setAttribute('data-u6seat', ''))
      })
      /* (the one man's own seat keeps him listed: each seat tried alone, taken off again where the page did not shorten) */
      for (const i of [0, 1, 2]) {
        await page.locator('[data-u6seat]').nth(i).evaluate(e => e.setAttribute('data-u6now', ''))
        await tap(page, '[data-u6now]')
        await expect(page.locator('#accFilter')).toHaveText(/Filter · 2/)
        await rest(page); await frames(page, 4)
        if ((await y(page)) < foot) break
        await tap(page, '[data-u6now]')
        await expect(page.locator('#accFilter')).toHaveText(/Filter · 1/)
        await page.locator('[data-u6now]').evaluate(e => e.removeAttribute('data-u6now'))
      }
      expect(await y(page), 'premise: the page was pulled up by its own shortening').toBeLessThan(foot)
      expect(await y(page), 'premise: … to its new end').toBe(await end(page))
      expect(await page.evaluate(() => !document.querySelector('.od-jumps > button.od-jump[data-jump="people"]')?.classList.contains('off')), 'premise: "People" still live').toBe(true)
      expect(await litRow(page), 'the hold stands: nothing of his scrolled the page').toEqual(['people'])
    })
  })
}

/* HIS PC, STARTED AT ITS SCALE (lesson 31; e2e/msq-s2-u6-band.spec.ts's way): Chromium launched at 125% in a real window
   of the given size, no viewport emulated */
async function hisPC(baseURL: string | undefined, w: number, h: number, run: (page: Page) => Promise<void>) {
  const browser = await chromium.launch({ headless: true, ...launchOptions, args: ['--force-device-scale-factor=1.25', `--window-size=${w},${h}`] })
  try {
    const ctx = await browser.newContext({ viewport: null, deviceScaleFactor: undefined, baseURL, timezoneId: 'Asia/Singapore', locale: 'en-GB' })
    const page = await ctx.newPage()
    await login(page)
    await toAdmin(page)
    await run(page)
  } finally { await browser.close() }
}

test.describe('U6 fix round 2 — his PC in a short window (1536×460 at 125%)', () => {
  test('F-E1 Tab down the column and Shift+Tab back up as it scrolls inside itself: every entry\'s focus ring whole, never cut at the column\'s own scroll edge', async ({ baseURL }) => {
    await hisPC(baseURL, 1536, 460, async page => {
      await usersDrawn(page)
      const col = await page.evaluate(() => { const r = document.querySelector('#page-admin .adm-rail')!; return { scrolls: r.scrollHeight > r.clientHeight + 1 } })
      expect(col.scrolls, 'premise: the column is taller than its room and scrolls inside itself').toBe(true)
      /* the focused entry's ring against the column's clip: how far its outer edge stands inside the clip, top and foot
         (negative: cut) */
      const ring = () => page.evaluate(() => {
        const a = document.activeElement as HTMLElement | null, rail = a?.closest('.adm-rail')
        if (!a || !rail) return null
        const cs = getComputedStyle(a), out = (parseFloat(cs.outlineWidth) || 0) + Math.max(0, parseFloat(cs.outlineOffset) || 0)
        const r = a.getBoundingClientRect(), c = rail.getBoundingClientRect()
        return { name: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24), style: cs.outlineStyle, out, top: Math.round((r.top - out - c.top) * 10) / 10, foot: Math.round((c.bottom - (r.bottom + out)) * 10) / 10 }
      })
      /* the keys into the column: its first entry focused by the keys' own road (focus-visible), then Tab on */
      await page.locator('#page-admin .adm-rail button.adm-cat').first().focus()
      await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab')
      const seen: string[] = []
      for (let i = 0; i < 12; i++) {
        const g = await ring()
        if (!g) break
        seen.push(g.name)
        expect(g.style, `${g.name}: the app's ring is drawn`).not.toBe('none')
        expect(g.out, `${g.name}: the ring reaches past the entry`).toBeGreaterThan(1)
        expect(g.foot, `${g.name}: the ring's foot inside the column's clip (Tab down)`).toBeGreaterThanOrEqual(0)
        expect(g.top, `${g.name}: the ring's head inside the column's clip (Tab down)`).toBeGreaterThanOrEqual(0)
        await page.keyboard.press('Tab')
      }
      expect(seen.length, 'the column\'s entries and jumps, each reached').toBeGreaterThanOrEqual(5)
      expect(seen.some(n => /^Squadrons/.test(n)), '"Squadrons" among them').toBe(true)
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press('Shift+Tab')
        const g = await ring()
        if (!g) continue
        expect(g.top, `${g.name}: the ring's head inside the column's clip (Shift+Tab up)`).toBeGreaterThanOrEqual(0)
        expect(g.foot, `${g.name}: the ring's foot inside the column's clip (Shift+Tab up)`).toBeGreaterThanOrEqual(0)
      }
    })
  })
})

test.describe('U6 fix round 2 — the window drawn across the page\'s breakpoint', () => {
  test.use({ viewport: { width: 820, height: 730 } })
  test('F-E2 the phone\'s first Admin screen at 820 wide, the window drawn to 1024: Users with one jump lit, following the list; the root\'s pad and band set; a row reached by Shift+Tab never under the band', async ({ page }) => {
    await login(page)
    await toAdmin(page)
    await expect(page.locator('#page-admin .adm-jumps button.adm-jump:visible'), 'premise: the first Admin screen — no jumps').toHaveCount(0)
    await page.setViewportSize({ width: 1024, height: 730 })
    await usersDrawn(page)
    await rest(page)
    const lit = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-admin .adm-jumps [data-jump].on')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump))
    const line = () => page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement)
      return { pad: parseFloat(cs.scrollPaddingTop) || 0, band: parseFloat(cs.getPropertyValue('--pin-band')) || 0 }
    })
    /* (read at once, the page at rest — never polled: any later draw of the page would set it right, and the fault is
       that the resize itself did not) */
    expect(await lit(), 'one jump lit at rest, as soon as the window is drawn wide').toEqual(['people'])
    const l = await line()
    expect(l.pad, 'the root\'s pad: the top bar').toBeGreaterThan(40)
    expect(l.band, 'the band under it').toBeGreaterThan(40)
    /* the lit jump follows the list: at the page's foot, the last jump */
    await page.mouse.move(700, 450)
    for (let i = 0; i < 80 && (await y(page)) < (await end(page)) - 1; i++) {
      await page.mouse.wheel(0, 600)
      await frames(page, 2)
    }
    await rest(page)
    const jumps = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-admin .adm-jumps [data-jump]')].filter(b => !b.classList.contains('off')).map(b => b.dataset.jump))
    await expect.poll(lit, 'at the foot the last live jump is lit').toEqual([jumps.at(-1)])
    /* mid-list: Tab down from the stuck search, then Shift+Tab back up — no focused row left under the band */
    await scrollTo(page, Math.round((await end(page)) / 2))
    await page.locator('#accFind').focus()
    for (let i = 0; i < 24; i++) await page.keyboard.press('Tab')
    const foot = l.pad + l.band
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press('Shift+Tab')
      await rest(page)
      const at = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement | null
        if (!a || a.closest('#accTop') || !a.closest('#admUsers')) return null
        return { top: Math.round(a.getBoundingClientRect().top), name: (a.closest('[data-person]')?.textContent || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 20) }
      })
      if (at) expect(at.top, `the keys on "${at.name}": not under the band (its foot ${Math.round(foot)})`).toBeGreaterThanOrEqual(Math.floor(foot) - 1)
    }
  })
})
