import { existsSync } from 'node:fs'
import { chromium, expect, test, type Page } from '@playwright/test'
import { login } from './app'

/* S2's step U6, FIX ROUND 1 — walker D's six on his PC (`docs/superpowers/briefs/2026-12-03-msq-s2-u6-walk-d-report.md`,
   F1–F6; the evidence sheet `docs/handpass/2026-12-03-msq-s2-u6.md` §15). Admin → Users on a desktop, its top row (the
   search, Filter, "+ Add a person") stuck under the top bar (his D3102):
   - F1 a key typed into the stuck search box never moves the page;
   - F2 Tab onto the stuck row's controls never moves the page;
   - F5 the visible half of a row the stuck band half-covers, pressed, opens that row where it stands — never ~300px off,
     its editor above the band;
   - F3 Page Up during a jump's run ends the hold at once, and the cut run whitens nothing later (R7, R5);
   - F4 a mouse press on a jump, then Space, Space: the page moves down and no group folds (R10 — a pointer press never
     sends the keys to the heading, nor leaves them on the jump);
   - F6 "+ Add a person" pressed halfway down brings the page to its top, y 0 (his D3102), the form under the row.
   F1, F2 and F5 are the browser's own scrolling — its caret and focus brought "into view" below the root's pad, and its
   scroll anchoring choosing a row below the pressed one — so only a real browser shows them; jsdom draws nothing.
   HIS PC, STARTED AT ITS SCALE (lesson 31): Chromium launched at --force-device-scale-factor=1.25 in a 1536×730 window,
   no viewport emulated (an emulated scale leaves the page's own arithmetic at 1 — puck-dot.spec.ts). The demo's own
   world, Saber on Admin → Users. Every wait is on what the step needs — the page at rest (its scroll unchanged over ten
   frames), a class, an attribute — never a fixed time, but for the one window the cut run's white is watched across. */

const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

async function hisPC(baseURL: string | undefined, run: (page: Page) => Promise<void>) {
  const browser = await chromium.launch({ headless: true, ...launchOptions, args: ['--force-device-scale-factor=1.25', '--window-size=1536,730'] })
  try {
    /* the project's own picture scaling taken off: it cannot be combined with "no viewport emulation" */
    const ctx = await browser.newContext({ viewport: null, deviceScaleFactor: undefined, baseURL, timezoneId: 'Asia/Singapore', locale: 'en-GB' })
    const page = await ctx.newPage()
    await login(page)
    await page.evaluate(() => (window as any).go('admin'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
    await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-admin button.adm-cat')]
      .find(b => b.getBoundingClientRect().width > 1 && /^\s*Users/.test(b.textContent || ''))?.setAttribute('data-u6', 'users'))
    await press(page, '#page-admin button.adm-cat[data-u6="users"]')
    await page.waitForFunction(() => (document.getElementById('accPeopleHead')?.getBoundingClientRect().height ?? 0) > 0)
    await rest(page)
    await run(page)
  } finally { await browser.close() }
}
/* the page at rest: its scroll unchanged over ten frames */
const rest = (page: Page) => page.waitForFunction(() => new Promise(r => {
  let n = 0, last = -1
  const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }
  f()
}))
const y = (page: Page) => page.evaluate(() => Math.round(scrollY))
/* a press at the part's own place, its middle (or `dy` of its height), as the mouse makes it — nothing scrolled first */
async function press(page: Page, sel: string, dy = 0.5) {
  const b = await page.evaluate(sel => {
    const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1)
    if (!e) return null
    const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top, h: r.height }
  }, sel)
  expect(b, `${sel} is drawn`).not.toBeNull()
  await page.mouse.click(b!.x, b!.y + b!.h * dy)
}
/* the page to `to` by the wheel, as a hand scrolls it, then at rest — the top row stuck under the bar */
async function wheelTo(page: Page, to: number) {
  await page.mouse.move(900, 450)
  for (let i = 0; i < 60; i++) {
    const at = await y(page)
    if (Math.abs(at - to) < 40) break
    await page.mouse.wheel(0, Math.max(-500, Math.min(500, to - at)))
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
  }
  await rest(page)
}
const lit = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-admin .adm-jumps [data-jump].on')].map(b => b.dataset.jump))
const JUMP = (k: string) => `#page-admin .adm-jumps [data-jump="${k}"]`
/* each folding heading's fold, open or shut */
const folds = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-admin button.od-fold[data-group]')].filter(b => b.getBoundingClientRect().height > 0).map(b => `${b.dataset.group}:${b.getAttribute('aria-expanded')}`).join(' '))
/* any heading wearing the white mark over the next `frames` frames (the run's rest is 120ms, its latest 1.5s, the white a second) */
const whiteSeen = (page: Page, frames: number) => page.evaluate(n => new Promise<string[]>(r => {
  const seen = new Set<string>(); let i = 0
  const f = () => { for (const e of document.querySelectorAll<HTMLElement>('[data-jumpwhite]')) seen.add(e.id); if (++i >= n) r([...seen]); else requestAnimationFrame(f) }
  f()
}), frames)

test.describe('U6 fix round 1 — the stuck top row on his PC (1536×730 at 125%)', () => {
  test('F1 a key typed into the stuck search box never moves the page', async ({ baseURL }) => {
    await hisPC(baseURL, async page => {
      await wheelTo(page, 1500)
      await expect(page.locator('#accTop[data-stuck]'), 'premise: the top row stuck under the bar').toHaveCount(1)
      const y0 = await y(page)
      await press(page, '#accFind')
      await rest(page)
      expect(await y(page), 'the search box pressed').toBe(y0)
      for (let i = 1; i <= 3; i++) {
        await page.keyboard.type(' ')
        await rest(page)
        expect(await y(page), `space ${i} typed`).toBe(y0)
      }
    })
  })

  test('F2 Tab onto the stuck row — the search, Filter, "+ Add a person" — never moves the page', async ({ baseURL }) => {
    await hisPC(baseURL, async page => {
      /* the keys on the column's last entry, then Tab, Tab, Tab */
      await wheelTo(page, 1500)
      await expect(page.locator('#accTop[data-stuck]'), 'premise: the top row stuck under the bar').toHaveCount(1)
      const y1 = await y(page)
      /* (the column's LAST entry, whatever it is: "Data" until the bell section's Admin → Display came after it — the
         join of 11 Dec 26, chat 344's night helper; Display is his where his bell carries more than one squadron) */
      await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-admin button.adm-cat')].at(-1)!.focus({ preventScroll: true }))
      for (const id of ['accFind', 'accFilter', 'accAddOpen']) {
        await page.keyboard.press('Tab')
        await rest(page)
        expect(await page.evaluate(() => document.activeElement?.id), 'the keys on the stuck row').toBe(id)
        expect(await y(page), `Tab onto ${id}`).toBe(y1)
      }
    })
  })

  /* F5, AND SINCE HIS D3222 (3 Dec 26 — card 81's A, the builder's call): the row opens where it stands (never ~300px off —
     F5), and then the page comes down by just as much as shows his name — his name's top on the pinned foot (the bar and
     the band, the root's own `--topbar-h` + `--pin-band`), the row's top that much lower. Before D3222 this test held
     the page where it stood, his name left under the band (c81-asbuilt-d). */
  test('F5 the visible half of a row the stuck band half-covers, pressed: the row opens where it stands, then slides just enough that his name shows (D3222)', async ({ baseURL }) => {
    await hisPC(baseURL, async page => {
      /* a row whose name is under the band and whose lower part shows below it, at least 16px of it */
      let hit: { pid: string; top: number; bottom: number; name: number; foot: number; pin: number } | null = null
      for (let to = 1300; to <= 2600 && !hit; to += 37) {
        await wheelTo(page, to)
        hit = await page.evaluate(() => {
          const t = document.getElementById('accTop')!.getBoundingClientRect(), foot = t.bottom + 12
          const root = document.documentElement.style
          const pin = (parseFloat(root.getPropertyValue('--topbar-h')) || 0) + (parseFloat(root.getPropertyValue('--pin-band')) || 0)
          const row = [...document.querySelectorAll<HTMLElement>('#page-admin .acc-row[data-person]')].find(r => {
            const q = r.getBoundingClientRect(), n = r.querySelector('.acc-name')!.getBoundingClientRect()
            return q.height > 1 && n.top < pin - 4 && q.bottom > foot + 16
          })
          if (!row) return null
          const q = row.getBoundingClientRect()
          return { pid: row.dataset.person!, top: q.top, bottom: q.bottom, name: row.querySelector('.acc-name')!.getBoundingClientRect().top, foot, pin }
        })
      }
      expect(hit, 'premise: a row with his name under the band').not.toBeNull()
      const y0 = await y(page)
      await page.mouse.click(900, hit!.foot + 8)
      await page.waitForSelector(`#page-admin .acc-row.od-row-on[data-person="${hit!.pid}"]`)
      await rest(page)
      const after = await page.evaluate(pid => {
        const row = [...document.querySelectorAll<HTMLElement>(`#page-admin .acc-row[data-person="${pid}"]`)].find(r => r.getBoundingClientRect().height > 1)!
        const q = row.getBoundingClientRect(); return { top: q.top, bottom: q.bottom, name: row.querySelector('.acc-name')!.getBoundingClientRect().top }
      }, hit!.pid)
      const slid = Math.ceil(hit!.pin - hit!.name)
      expect(Math.abs((y0 - await y(page)) - slid), `the page came down by what shows his name (${slid}px), no more`).toBeLessThanOrEqual(1)
      expect(Math.abs(after.name - hit!.pin), 'his name\'s top on the pinned foot').toBeLessThanOrEqual(1)
      expect(Math.abs(after.top - (hit!.top + (y0 - await y(page)))), 'the row opened where it stood, then moved with the page').toBeLessThanOrEqual(1)
      expect(after.bottom, 'its editor in sight under the band').toBeGreaterThan(hit!.foot + 100)
    })
  })

  for (const keysOnJump of [false, true]) {
    test(`F3 Page Up during a jump's run ends the hold at once, and the cut run whitens nothing — ${keysOnJump ? 'the keys left on the jump by Tab before the press' : 'a plain mouse press'}`, async ({ baseURL }) => {
      await hisPC(baseURL, async page => {
        if (keysOnJump) await page.evaluate(s => document.querySelector<HTMLElement>(s)!.focus(), JUMP('others'))
        await press(page, JUMP('others'))
        await page.waitForFunction(() => scrollY > 300)
        await page.keyboard.press('PageUp')
        await rest(page)
        expect(await lit(page), 'the hold ended').not.toContain('others')
        expect(await whiteSeen(page, 150), 'no white from the cut run').toEqual([])
      })
    })
  }

  test('F4 a mouse press on "People" mid-list, then Space, Space: the page moves down each time and no group folds', async ({ baseURL }) => {
    await hisPC(baseURL, async page => {
      /* "People" from mid-list: the run back up to it, at rest, its white gone — then Space twice, the page moving down each time */
      await wheelTo(page, 1500)
      await press(page, JUMP('people'))
      await rest(page)
      await page.waitForFunction(() => !document.querySelector('[data-jumpwhite]'))
      const was = await folds(page)
      let at = await y(page)
      for (let i = 1; i <= 2; i++) {
        await page.keyboard.press(' ')
        await rest(page)
        const now = await y(page)
        expect(now, `Space ${i}: the page moved down`).toBeGreaterThan(at)
        at = now
      }
      expect(await folds(page), 'no group folded').toBe(was)
    })
  })

  test('F4 a mouse press on "From other squadrons" from the top, then Space, Space: its group stays open, the keys never on its heading', async ({ baseURL }) => {
    await hisPC(baseURL, async page => {
      await press(page, JUMP('others'))
      await rest(page)
      await page.waitForFunction(() => !document.querySelector('[data-jumpwhite]'))
      const before = await folds(page)
      await page.keyboard.press(' '); await rest(page)
      await page.keyboard.press(' '); await rest(page)
      expect(await folds(page), 'no group folded').toBe(before)
      expect(await page.evaluate(() => !!document.activeElement?.closest('.od-ghead')), 'the keys never sent to a heading').toBe(false)
    })
  })

  /* U6 FIX ROUND 4, R4-3 (the narrow read's Astra 2, Fable 2, Opus 2) — whether a heading has anywhere to go is measured
     from the page's own places (UsersJumps.tsx hasWay), which only a browser has: the jump pressed a second time, its
     heading standing where the first run left it, moves nothing — so the run is at rest at once (its white the sign),
     and the page then moved with no wheel, key or finger before it — as a drag of the scrollbar moves it — is his own
     scroll and ends the hold. Before, that press was "the run's" for 1.5s and the pressed jump stayed lit at the page's
     top.
     THE WHITE AFTER THE SECOND PRESS IS WAITED FOR WITH A BOUND (U6 fix round 5 — the fresh Fable's finding 2 of the
     narrow read): a run with nowhere to go whitens at 120ms; one wrongly judged to have somewhere to go whitens too,
     at its 1.5s clock, which also rests it — so a wait with no bound passed either way and the test could not fail on
     a wrong measure. Bounded at 700ms it fails there (seen: `hasWay` forced to "somewhere to go" — the wait timed
     out). The bound is the thing under test, not a pause: nothing here sleeps. */
  test('R4-3 a jump pressed again with nowhere to go, then the page moved with no wheel or key (the scrollbar): the hold ends — "People" lit at the page\'s top', async ({ baseURL }) => {
    await hisPC(baseURL, async page => {
      await press(page, JUMP('others'))
      await page.waitForFunction(() => scrollY > 300)
      await page.waitForFunction(() => !!document.querySelector('#accOtherHead[data-jumpwhite]'))
      await page.waitForFunction(() => !document.querySelector('[data-jumpwhite]'))
      await rest(page)
      const stood = await y(page)
      await press(page, JUMP('others'))
      await page.waitForFunction(() => !!document.querySelector('#accOtherHead[data-jumpwhite]'), null, { timeout: 700 })
      expect(await y(page), 'the second press moved nothing').toBe(stood)
      expect(await lit(page), 'held by the press').toEqual(['others'])
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.waitForFunction(() => scrollY === 0)
      await rest(page)
      expect(await lit(page), 'his own scroll ended the hold: the place decides').toEqual(['people'])
    })
  })

  test('F6 "+ Add a person" pressed halfway down: the page to its top (y 0), the form 10 under the row, the keys in Callsign', async ({ baseURL }) => {
    await hisPC(baseURL, async page => {
      await wheelTo(page, 1500)
      await press(page, '#accAddOpen')
      await page.waitForSelector('#accAddBlock')
      await rest(page)
      expect(await y(page), 'the page at its top').toBe(0)
      const m = await page.evaluate(() => ({
        row: document.getElementById('accTop')!.getBoundingClientRect().bottom,
        form: document.getElementById('accAddBlock')!.getBoundingClientRect().top,
        keys: (document.activeElement as HTMLInputElement | null)?.closest('#accAddBlock') ? 'form' : document.activeElement?.id,
      }))
      expect(Math.round(m.form - m.row), 'the form 10 under the row').toBe(10)
      expect(m.keys, 'the keys in the form (Callsign)').toBe('form')
    })
  })
})
