/* [BOARD-PHONE-PINCH-ZOOM] — pinch to zoom on a phone, by real fingers over CDP (owner D1107–D1110, 21 Oct 26):
   the Scheduler Board's desktop layout (the day zooms, the phone's own bar stays; out to the whole width, in to twice;
   kept across days, dropped by ✓ Done; a puck held at the screen's edge slides the day and still drops where it is let
   go) and Quals (the table zooms, the buttons stay; the pinned heading row lines up with the zoomed columns). jsdom has
   no layout and no touch, so these live here. */
import { expect, test, type Browser, type Page, type CDPSession } from '@playwright/test'
import { go, login, expectPinned } from './app'

const PHONE = { width: 402, height: 874 }
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function phone(browser: Browser, baseURL: string | undefined) {
  const context = await browser.newContext({ baseURL, viewport: PHONE, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  const errs: string[] = []
  page.on('pageerror', e => errs.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  await login(page)
  await page.addStyleTag({ content: '#toastEl{visibility:hidden!important}' })
  const cdp = await context.newCDPSession(page)
  return { context, page, errs, cdp }
}
const touch = (cdp: CDPSession, type: string, pts: number[][]) =>
  cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) })
/** two fingers about (cx, cy), from d0 to d1 apart, sideways */
async function pinch(cdp: CDPSession, cx: number, cy: number, d0: number, d1: number, steps = 10) {
  const at = (i: number) => { const d = d0 + (d1 - d0) * i / steps; return [[cx - d / 2, cy], [cx + d / 2, cy]] }
  await touch(cdp, 'touchStart', [at(0)[0]]); await sleep(30)
  await touch(cdp, 'touchStart', at(0)); await sleep(30)
  for (let i = 1; i <= steps; i++) { await touch(cdp, 'touchMove', at(i)); await sleep(16) }
  await touch(cdp, 'touchEnd', []); await sleep(350)
}
async function wideBoard(page: Page) {
  await go(page, 'editsched')
  await page.locator('#eWeek [data-sbday="0"]:visible').first().tap()
  await page.waitForSelector('#schedBoard:not([hidden])'); await sleep(400)
  await page.locator('#sbMore').tap(); await page.locator('#sbMoreWide').tap()
  await expect(page.locator('#schedBoard.sb-wide')).toBeVisible()
  await sleep(300)
}
const board = (page: Page) => page.evaluate(() => {
  const b = document.getElementById('schedBoard')!, m = b.querySelector('.sb-main') as HTMLElement, t = b.querySelector('.sb-top')!
  const r = t.getBoundingClientRect()
  return { z: parseFloat(getComputedStyle(m).zoom || '1'), sw: b.scrollWidth, cw: b.clientWidth, sl: b.scrollLeft, barW: Math.round(r.width), barL: Math.round(r.left), barH: Math.round(r.height), tf: m.style.transform }
})
const pressable = (page: Page, sel: string) => page.evaluate(s => {
  const b = document.querySelector(s); if (!b || !b.getClientRects().length) return false
  const q = b.getBoundingClientRect(), at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)
  return !!at && (at === b || b.contains(at)) && q.left >= 0 && q.right <= innerWidth
}, sel)

test.describe('the board\'s desktop layout on a phone pinches (D1109)', () => {
  test('the day zooms out to the whole width and in to twice; the phone bar stays; kept across days; ✓ Done resets it', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await wideBoard(page)
    let s = await board(page)
    expect(s.barW, 'the bar is the screen\'s width').toBe(PHONE.width)
    expect(s.z, 'opens at today\'s size').toBe(1)
    expect(await pressable(page, '#sbDone'), '✓ Done is in reach at once').toBe(true)
    await pinch(cdp, 200, 450, 220, 40)
    s = await board(page)
    expect(s.sw, 'zoomed right out, the whole day fits').toBeLessThanOrEqual(s.cw + 1)
    expect(s.tf, 'laid out sharp at the lift').toBe('')
    expect([s.barW, s.barL], 'the bar did not zoom or slide').toEqual([PHONE.width, 0])
    expect(await pressable(page, '#sbDone')).toBe(true)
    await pinch(cdp, 200, 450, 60, 300); await pinch(cdp, 200, 450, 60, 300)
    expect((await board(page)).z, 'in to twice, no further').toBeCloseTo(2, 3)
    await pinch(cdp, 200, 450, 200, 120)
    const kept = (await board(page)).z
    await page.locator('#sbNextDay').tap(); await sleep(500)
    expect((await board(page)).z, 'the next day keeps it').toBeCloseTo(kept, 3)
    await page.locator('#sbDone').tap(); await sleep(400)
    await page.locator('#eWeek [data-sbday="0"]:visible').first().tap(); await sleep(500)
    expect((await board(page)).z, 'after ✓ Done it opens at today\'s size').toBe(1)
    expect(errs).toEqual([])
    await context.close()
  })

  test('the sign-off box scrolls away with the day, as on a desktop - never frozen (D1111)', async ({ browser, baseURL }) => {
    const { context, page, cdp } = await phone(browser, baseURL)
    await wideBoard(page)
    const top0 = await page.evaluate(() => Math.round(document.getElementById('sbSign')!.getBoundingClientRect().top))
    await touch(cdp, 'touchStart', [[200, 700]])
    for (let i = 1; i <= 12; i++) { await touch(cdp, 'touchMove', [[200, 700 - 40 * i]]); await sleep(16) }
    await touch(cdp, 'touchEnd', []); await sleep(600)
    const m = await page.evaluate(() => ({ sign: Math.round(document.getElementById('sbSign')!.getBoundingClientRect().bottom), bar: Math.round(document.querySelector('#schedBoard .sb-top')!.getBoundingClientRect().bottom) }))
    expect(m.sign, `the sign-off (its top was ${top0}) has gone up under the bar`).toBeLessThanOrEqual(m.bar)
    await context.close()
  })

  test('one finger still slides the day sideways', async ({ browser, baseURL }) => {
    const { context, page, cdp } = await phone(browser, baseURL)
    await wideBoard(page)
    const before = (await board(page)).sl
    await touch(cdp, 'touchStart', [[300, 600]])
    for (let i = 1; i <= 12; i++) { await touch(cdp, 'touchMove', [[300 - 18 * i, 600]]); await sleep(16) }
    await touch(cdp, 'touchEnd', []); await sleep(500)
    expect((await board(page)).sl, 'a swipe on the day itself, not only on the bar').toBeGreaterThan(before + 50)
    await context.close()
  })

  test('a puck held at the left edge slides the day back, then lands where it is let go', async ({ browser, baseURL }) => {
    const { context, page, cdp } = await phone(browser, baseURL)
    await wideBoard(page)
    await pinch(cdp, 200, 450, 100, 60)   // about 0.6
    await page.evaluate(() => { const b = document.getElementById('schedBoard')!; b.scrollLeft = b.scrollWidth })
    await sleep(300)
    const puck = await page.evaluate(() => {
      const p = [...document.querySelectorAll('#schedBoard .sb-roster [data-drag]')].find(e => { const r = e.getBoundingClientRect(); return !/^ALL/.test((e.textContent || '').trim()) && r.width && r.left > 0 && r.right < innerWidth && r.top > 200 && r.bottom < innerHeight - 20 })
      if (!p) return null
      const r = p.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, cs: (p.textContent || '').trim().split(/\s+/)[0] }
    })
    expect(puck, 'a crew puck in view at the day\'s right end').not.toBeNull()
    const start = (await board(page)).sl
    await touch(cdp, 'touchStart', [[puck!.x, puck!.y]]); await sleep(320)
    for (let i = 1; i <= 10; i++) { await touch(cdp, 'touchMove', [[puck!.x - (puck!.x - 14) * i / 10, 420]]); await sleep(20) }
    await sleep(1600)
    expect((await board(page)).sl, 'held still at the edge, the day slid back').toBeLessThan(start - 150)
    const row = await page.evaluate(() => {
      const c = [...document.querySelectorAll('#schedBoard .sb-arow [data-fill]')].find(e => { const r = e.getBoundingClientRect(); return r.width && r.left > 60 && r.right < innerWidth - 60 && r.top > 120 && r.bottom < innerHeight - 60 && !e.querySelector('.puck') })
      if (!c) return null
      const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    })
    expect(row, 'an empty Common Programme row in view').not.toBeNull()
    for (let i = 1; i <= 8; i++) { await touch(cdp, 'touchMove', [[14 + (row!.x - 14) * i / 8, 420 + (row!.y - 420) * i / 8]]); await sleep(25) }
    await sleep(200)
    await touch(cdp, 'touchEnd', []); await sleep(600)
    const landed = await page.evaluate(([x, y, cs]) => { const e = document.elementFromPoint(x, y); const t = e && e.closest('[data-fill]'); return !!t && (t.textContent || '').includes(cs) }, [row!.x, row!.y, puck!.cs] as [number, number, string])
    expect(landed, `${puck!.cs} landed on that row`).toBe(true)
    await context.close()
  })

  test('a second finger during a puck\'s hold makes a pinch, never a pick-up', async ({ browser, baseURL }) => {
    const { context, page, cdp } = await phone(browser, baseURL)
    await wideBoard(page)
    await pinch(cdp, 200, 450, 100, 60)   // about 0.6, so pucks stand in view
    const z0 = (await board(page)).z
    const p = await page.evaluate(() => { const e = [...document.querySelectorAll('#schedBoard [data-drag]')].find(e => { const r = e.getBoundingClientRect(); return r.width && r.left > 40 && r.right < innerWidth - 120 && r.top > 200 && r.bottom < innerHeight - 40 }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
    expect(p).not.toBeNull()
    await touch(cdp, 'touchStart', [[p!.x, p!.y]]); await sleep(60)
    await touch(cdp, 'touchStart', [[p!.x, p!.y], [p!.x + 80, p!.y]]); await sleep(30)
    for (let i = 1; i <= 10; i++) { await touch(cdp, 'touchMove', [[p!.x - 4 * i, p!.y], [p!.x + 80 + 8 * i, p!.y]]); await sleep(20) }
    expect(await page.evaluate(() => !!document.querySelector('.tdghost')), 'no puck lifted').toBe(false)
    await touch(cdp, 'touchEnd', []); await sleep(400)
    expect((await board(page)).z, 'it zoomed in').toBeGreaterThan(z0)
    await context.close()
  })
  test('a phone turned on its side past 820 shows the day at full size; turned back, the zoom is still there (the code read, finding 1)', async ({ browser, baseURL }) => {
    const { context, page, cdp } = await phone(browser, baseURL)
    await wideBoard(page)
    await pinch(cdp, 200, 450, 220, 40)
    const z = (await board(page)).z
    expect(z).toBeLessThan(0.5)
    await page.setViewportSize({ width: 874, height: 402 }); await sleep(400)
    expect((await board(page)).z, 'sideways, wider than a phone: full size').toBe(1)
    await page.setViewportSize(PHONE); await sleep(400)
    expect((await board(page)).z, 'upright again: the zoom he pinched').toBeCloseTo(z, 3)
    await context.close()
  })

  test('a pinch whose first finger lands on a wave grip moves no wave (the code read, finding 3)', async ({ browser, baseURL }) => {
    const { context, page, cdp } = await phone(browser, baseURL)
    await wideBoard(page)
    await pinch(cdp, 200, 450, 100, 60)
    const order = () => page.evaluate(() => [...document.querySelectorAll('#schedBoard .sb-board [data-move^="mv:w"], #schedBoard .sb-board .wvgrip')].map(e => (e.closest('[data-move]') as HTMLElement | null)?.dataset.move + ':' + ((e.closest('.sb-wave, .wv, section, div') as HTMLElement | null)?.textContent || '').slice(0, 30)).join('|'))
    const g = await page.evaluate(() => { const e = [...document.querySelectorAll('#schedBoard .sb-board .wvgrip, #schedBoard .sb-board .sb-grip')].find(e => { const r = e.getBoundingClientRect(); return r.width && r.left > 2 && r.right < innerWidth - 150 && r.top > 150 && r.bottom < innerHeight - 60 }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
    expect(g, 'a grip in view').not.toBeNull()
    const before = await order(), z0 = (await board(page)).z
    await touch(cdp, 'touchStart', [[g!.x, g!.y]]); await sleep(40)
    await touch(cdp, 'touchStart', [[g!.x, g!.y], [g!.x + 90, g!.y]]); await sleep(30)
    for (let i = 1; i <= 10; i++) { await touch(cdp, 'touchMove', [[g!.x - 2 * i, g!.y + 14 * i], [g!.x + 90 + 10 * i, g!.y + 14 * i]]); await sleep(20) }
    expect(await page.evaluate(() => !!document.querySelector('#schedBoard .rowdrag, #schedBoard .secdrag')), 'mid-pinch, no row or wave is held').toBe(false)
    await touch(cdp, 'touchEnd', []); await sleep(500)
    expect(await order(), 'the waves and rows in the order they were').toBe(before)
    expect((await board(page)).z, 'it zoomed').toBeGreaterThan(z0)
    await context.close()
  })
})

test.describe('Quals on a phone pinches (D1110)', () => {
  /* THE PINNED HEADING THE BROWSER SHOWS ITSELF, WHILE THE FINGERS PINCH (his D1870's loose ends, 8 Nov 26): part-way
     down, the copy is off the scroll's animation (the pinch scrolls the page but its turn-on point waits for the lift),
     shown exactly while the heading is under the bar, and without its shadow (`.qfixed.q-pinching`). Red on the trial. */
  test('part-way down, a pinch shows the pinned heading by its own rule, without a shadow (D1870)', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    const y = await page.evaluate(() => {
      const head = (document.querySelector('#qtbl') as HTMLTableElement).tHead!.getBoundingClientRect()
      return Math.round(window.scrollY + head.top - document.querySelector('.topbar')!.getBoundingClientRect().bottom + 40)
    })
    await page.evaluate(y => window.scrollTo(0, y), y); await sleep(300)
    await expectPinned(page, 'qsticky-head', true)
    const at = (d: number) => [[200 - d / 2, 500], [200 + d / 2, 500]]
    const seen: string[] = []
    await touch(cdp, 'touchStart', [at(200)[0]]); await sleep(30)
    await touch(cdp, 'touchStart', at(200)); await sleep(30)
    for (let i = 1; i <= 10; i++) {
      await touch(cdp, 'touchMove', at(200 - 10 * i)); await sleep(16)
      const q = await page.evaluate(() => (() => {
        const el = document.querySelector<HTMLElement>('[data-testid="qsticky-head"]')
        if (!el) return null
        const cs = getComputedStyle(el)
        const row = (document.querySelector('#qtbl') as HTMLTableElement).tHead!.querySelector('th')!.getBoundingClientRect().top
        const bar = document.querySelector('.topbar')!.getBoundingClientRect().bottom
        return { inert: el.inert, shown: Number(cs.opacity) > 0.5 && cs.visibility !== 'hidden', under: row < bar - 0.5, anim: cs.animationName, shadow: cs.boxShadow }
      })())
      // it started pinned, so the copy must stay in the page the whole pinch (Astra's code read of 8 Nov 26, finding 1)
      if (!q) seen.push(`step ${i}: no pinned copy in the page`)
      if (q && q.anim !== 'none') seen.push(`step ${i}: still on the scroll's animation (${q.anim})`)
      if (q && q.shadow !== 'none') seen.push(`step ${i}: a shadow (${q.shadow})`)
      if (q && q.shown !== q.under) seen.push(`step ${i}: shown ${q.shown}, the heading ${q.under ? 'under' : 'below'} the bar`)
    }
    await touch(cdp, 'touchEnd', []); await sleep(500)
    expect(seen, 'mid-pinch').toEqual([])
    // and after the lift, settled from rest: the copy in the page, shown exactly while the heading is under the bar (the
    // Leave War's twin checks the same; the pinch zoomed the table out, so the heading may have come back below the bar)
    await expect.poll(() => page.evaluate(() => { const el = document.querySelector<HTMLElement>('[data-testid="qsticky-head"]'); if (!el) return 'no pinned copy in the page'; const cs = getComputedStyle(el); const shown = Number(cs.opacity) > 0.5 && cs.visibility !== 'hidden'; const under = (document.querySelector('#qtbl') as HTMLTableElement).tHead!.querySelector('th')!.getBoundingClientRect().top < document.querySelector('.topbar')!.getBoundingClientRect().bottom - 0.5; return shown === under ? 'ok' : 'shown ' + shown + ', the heading ' + (under ? 'under' : 'below') + ' the bar' }), { message: 'after the lift' }).toBe('ok')
    expect(errs).toEqual([])
    await context.close()
  })
  /* THE FRESH OPUS CODE READ OF 8 NOV 26 (chat 16), finding 1's Quals half: the pinch takes the copy off its showing step
     (`.q-pinching`) and the lift makes it afresh — a step made in a frame is not applied in it. Read in every frame. */
  test('at the lift of a pinch part-way down, the pinned heading shows in every frame (D1870)', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    const y = await page.evaluate(() => {
      const head = (document.querySelector('#qtbl') as HTMLTableElement).tHead!.getBoundingClientRect()
      return Math.round(window.scrollY + head.top - document.querySelector('.topbar')!.getBoundingClientRect().bottom + 300)
    })
    await page.evaluate(y => window.scrollTo(0, y), y); await sleep(300)
    await expectPinned(page, 'qsticky-head', true)
    await page.evaluate(() => {
      const w = window as unknown as { __f: { pinching: boolean; shown: boolean; under: boolean }[] }
      w.__f = []
      const tick = () => {
        const el = document.querySelector<HTMLElement>('[data-testid="qsticky-head"]')
        const th = (document.querySelector('#qtbl') as HTMLTableElement).tHead!.querySelector('th')!
        const cs = el ? getComputedStyle(el) : null
        w.__f.push({ pinching: !!el?.classList.contains('q-pinching'), shown: !!cs && Number(cs.opacity) > 0.5 && cs.visibility !== 'hidden', under: th.getBoundingClientRect().top < document.querySelector('.topbar')!.getBoundingClientRect().bottom - 0.5 })
        if (w.__f.length < 200) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await pinch(cdp, 200, 500, 200, 240)
    await page.waitForFunction(() => (window as unknown as { __f: unknown[] }).__f.length >= 200, undefined, { timeout: 15000 })
    const f = await page.evaluate(() => (window as unknown as { __f: { pinching: boolean; shown: boolean; under: boolean }[] }).__f)
    const lift = f.findIndex((x, i) => i > 0 && f[i - 1]!.pinching && !x.pinching)
    expect(lift, 'the pinch was seen in the frames').toBeGreaterThan(0)
    expect(f.slice(lift).map((x, i) => (x.under && !x.shown ? `frame ${i} after the lift` : '')).filter(Boolean), 'no frame after the lift with the heading under the bar and no copy shown').toEqual([])
    expect(errs).toEqual([])
    await context.close()
  })
  /* a pinch whose first finger lands on a heading in Edit quals lets the heading go (the code read, finding 3 —
     QualsPage cancelColDrag): the board's twin is pinned above; the finger's drag itself is pinned just below */

  /* [QUALS-HEAD-FINGER-CAPTURE] (found 21 Oct 26, fixed the night of 6 Nov 26): a finger pressed on a heading's WORDS and
     slid onto the next heading but one moved no column — the press is held by the words, and the drag let go only of the
     heading's hold, so every move named the first heading. Driven clear of the edge scroll, whose own re-read hid it. */
  test('in Edit quals a heading pressed on its words by a finger and slid along the row moves its column', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await page.locator('#qEdit').tap(); await page.locator('#qEditQuals').tap(); await sleep(300)
    await page.evaluate(() => {
      const w = document.querySelector('#page-quals .qwrap') as HTMLElement, ths = [...document.querySelectorAll('#qtbl thead th[data-col]')]
      const name = document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect()
      w.scrollLeft += ths[1].getBoundingClientRect().left - name.right - 8
    }); await sleep(300)
    const cols = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#qtbl thead th[data-col]')].map(t => t.dataset.col))
    const before = await cols()
    const at = await page.evaluate(() => {
      const ths = [...document.querySelectorAll('#qtbl thead th[data-col]')]
      const l = ths[1].querySelector('.qlbl')!.getBoundingClientRect(), t = ths[2].getBoundingClientRect()
      const x = l.left + l.width / 2, y = l.top + l.height / 2, hit = document.elementFromPoint(x, y)
      return { x, y, tx: t.left + t.width / 2, onWords: !!hit?.closest('.qlbl'), clear: t.left + t.width / 2 < innerWidth - 48 }
    })
    expect(at.onWords, 'the finger lands on the heading\'s words').toBe(true)
    expect(at.clear, 'the heading it is slid onto stands clear of the edge scroll\'s band').toBe(true)
    await touch(cdp, 'touchStart', [[at.x, at.y]]); await sleep(60)
    for (let i = 1; i <= 12; i++) { await touch(cdp, 'touchMove', [[at.x + (at.tx - at.x) * i / 12, at.y]]); await sleep(24) }
    await sleep(90)
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#qtbl thead th.qdrop')].map(t => t.dataset.col)),
      'mid-drag, the heading under the finger is lit as the landing').toEqual([before[2]])
    await touch(cdp, 'touchEnd', []); await sleep(500)
    const after = await cols()
    expect(after.slice(0, 4), 'the column moved under the finger').toEqual([before[0], before[2], before[1], before[3]])
    expect(errs).toEqual([])
    await context.close()
  })
  test('the table zooms, the buttons stay; the pinned heading row lines up; a second finger off the table still pinches', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await go(page, 'quals'); await sleep(400)
    const q = () => page.evaluate(() => {
      const w = document.querySelector('#page-quals .qwrap') as HTMLElement, t = document.getElementById('qtbl') as HTMLElement
      return { z: parseFloat(getComputedStyle(t).zoom || '1'), ww: w.clientWidth, sw: w.scrollWidth, bar: Math.round(document.querySelector('.qbar')!.getBoundingClientRect().height), seg: Math.round(document.querySelector('.segview')!.getBoundingClientRect().width) }
    })
    const q0 = await q()
    /* the right finger lands past the table's right edge, on the page's margin */
    await pinch(cdp, 282, 400, 220, 40)
    let s = await q()
    expect(s.sw, 'zoomed right out, the whole table fits').toBeLessThanOrEqual(s.ww + 1)
    expect([s.bar, s.seg], 'the buttons and the switch did not zoom').toEqual([q0.bar, q0.seg])
    await pinch(cdp, 200, 400, 60, 300); await pinch(cdp, 200, 400, 60, 300)
    expect((await q()).z).toBeCloseTo(2, 3)
    await pinch(cdp, 200, 400, 200, 120)
    await page.evaluate(() => window.scrollTo(0, 900)); await sleep(400)
    await page.evaluate(() => { (document.querySelector('#page-quals .qwrap') as HTMLElement).scrollLeft = 150 }); await sleep(400)
    const line = await page.evaluate(() => {
      const m = document.querySelector('[data-testid="qsticky-head"]'); if (!m) return null
      const at = (sel: string) => [...document.querySelectorAll(sel)].slice(1, 8).map(t => { const r = t.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)] })
      return { real: at('#qtbl thead tr:last-child > th'), mir: at('[data-testid="qsticky-head"] .qfixed-scroll thead tr:last-child > th') }
    })
    expect(line, 'the heading row is pinned').not.toBeNull()
    line!.real.forEach(([l, w], i) => {
      expect(Math.abs(l - line!.mir[i][0]), `heading ${i + 1} left`).toBeLessThanOrEqual(2)
      expect(Math.abs(w - line!.mir[i][1]), `heading ${i + 1} width`).toBeLessThanOrEqual(2)
    })
    /* MID-PINCH, scrolled sideways and pinned: the headings stay over their columns while the fingers move (the fix
       round's read, finding 1 - the browser's follow is held during the pinch) */
    await touch(cdp, 'touchStart', [[150, 500]]); await sleep(30)
    await touch(cdp, 'touchStart', [[150, 500], [250, 500]]); await sleep(30)
    for (let i = 1; i <= 6; i++) { await touch(cdp, 'touchMove', [[150 - 6 * i, 500], [250 + 6 * i, 500]]); await sleep(20) }
    const midLine = await page.evaluate(() => {
      const at = (sel: string) => [...document.querySelectorAll(sel)].slice(2, 7).map(t => Math.round(t.getBoundingClientRect().left))
      return { real: at('#qtbl thead tr:last-child > th'), mir: at('[data-testid="qsticky-head"] .qfixed-scroll thead tr:last-child > th') }
    })
    await touch(cdp, 'touchEnd', []); await sleep(400)
    midLine.real.forEach((l, i) => expect(Math.abs(l - midLine.mir[i]), `mid-pinch heading ${i + 3}`).toBeLessThanOrEqual(3))
    await go(page, 'editsched'); await go(page, 'quals'); await sleep(300)
    expect((await q()).z, 'back on Quals: today\'s size').toBe(1)
    expect(errs).toEqual([])
    await context.close()
  })

  /* [QUALS-PINCH-MID] (the pinch walk, 30 Oct 26 — its pictures quals-pinch-out-mid-band.png, quals-pinch-in-mid-names.png):
     with the page part-way down, a pinch OUT shrank the table about the fingers while the pinned heading row stayed where
     it was, so an empty band opened between them; a pinch IN carried the name column off the left edge with the stretched
     picture. Both only while the fingers were down — the lift put them right — so each is read with the fingers DOWN.
     D1110: the heading row and the name column stay pinned and lined up (the Leave War's D1287, D1288). */
  const midPinch = async <T>(cdp: CDPSession, cx: number, cy: number, d0: number, d1: number, read: () => Promise<T>): Promise<T> => {
    const at = (i: number) => { const d = d0 + (d1 - d0) * i / 10; return [[cx - d / 2, cy], [cx + d / 2, cy]] }
    await touch(cdp, 'touchStart', [at(0)[0]]); await sleep(30)
    await touch(cdp, 'touchStart', at(0)); await sleep(30)
    for (let i = 1; i <= 10; i++) { await touch(cdp, 'touchMove', at(i)); await sleep(16) }
    await sleep(120)
    const m = await read()
    await touch(cdp, 'touchEnd', []); await sleep(500)
    return m
  }
  /** points down one column, from the pinned heading row's foot (the copy under the top bar while it is up, else the
   *  table's own heading row, as drawn) to `yTo`, where no cell of the table or of the pinned row is drawn: a band */
  const bandUnderHeading = (page: Page, x: number, yTo: number) => page.evaluate(([x, yTo]) => {
    /* (a frozen row kept but hidden while the fingers are down — fix round 3 — counts as absent) */
    const m0 = document.querySelector('[data-testid="qsticky-head"]')
    const mirror = m0 && getComputedStyle(m0).visibility !== 'hidden' && Number(getComputedStyle(m0).opacity) > 0.5 ? m0 : null   /* hidden by its opacity at rest too (D1870) */
    const heads = [...(mirror ?? document.getElementById('qtbl')!.tHead!).querySelectorAll('th')].map(t => t.getBoundingClientRect()).filter(r => r.width > 0)
    const foot = Math.max(...heads.map(r => r.bottom))
    const bare: string[] = []
    for (let y = Math.ceil(foot) + 1; y < yTo; y += 4) {
      const hit = document.elementFromPoint(x!, y)
      if (!hit?.closest('#qtbl td, #qtbl th, [data-testid="qsticky-head"] th')) bare.push(`${y} ${hit ? hit.tagName.toLowerCase() + (hit.className && typeof hit.className === 'string' ? '.' + hit.className.split(' ')[0] : '') : 'nothing'}`)
    }
    return { foot: Math.round(foot), bare, mirror: !!mirror, transformed: !!(document.getElementById('qtbl') as HTMLElement).style.transform }
  }, [x, yTo] as const)
  /** the name column's left edge against the table's (the wrap's), for every name cell in sight, and the pinned row's
   *  name heading's left and right against the names' */
  const namesAtLeft = (page: Page) => page.evaluate(() => {
    const wrapL = document.querySelector('#page-quals .qwrap')!.getBoundingClientRect().left
    const names = [...document.querySelectorAll<HTMLElement>('#qtbl td.qname')].map(td => td.getBoundingClientRect()).filter(r => r.bottom > 60 && r.top < innerHeight)
    const off = names.filter(r => Math.abs(r.left - wrapL) > 1.5).map(r => Math.round(r.left))
    const m0 = document.querySelector('[data-testid="qsticky-head"]')
    const mirror = m0 && getComputedStyle(m0).visibility !== 'hidden' && Number(getComputedStyle(m0).opacity) > 0.5 ? m0 : null   /* hidden by its opacity at rest too (D1870) */
    const head = (mirror?.querySelector('.qfixed-frozen th[data-sort="cs"]') ?? document.querySelector('#qtbl thead th[data-sort="cs"]'))!.getBoundingClientRect()
    return { wrapL, n: names.length, off, headL: head.left, headR: head.right, nameR: names[0]?.right ?? null, transformed: !!(document.getElementById('qtbl') as HTMLElement).style.transform }
  })

  test('part-way down, a pinch out opens no band under the pinned heading row ([QUALS-PINCH-MID], D1110)', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await page.evaluate(() => window.scrollTo(0, 420)); await sleep(500)
    await expectPinned(page, 'qsticky-head', true, 'part-way down, the heading row is pinned under the top bar')
    const rest = await bandUnderHeading(page, 200, 440)
    expect(rest.bare, 'at rest, nothing bare under the heading row (the reading is sound)').toEqual([])
    const out = await midPinch(cdp, 200, 450, 230, 80, async () => ({ band: await bandUnderHeading(page, 200, 440), names: await namesAtLeft(page) }))
    expect(out.band.transformed, 'read mid-pinch').toBe(true)
    expect(out.band.bare, `mid-pinch out, no band between the heading row and the rows (${JSON.stringify(out.band)})`).toEqual([])
    expect(out.names.off, `mid-pinch out, the names at the left edge (${JSON.stringify(out.names)})`).toEqual([])
    expect(errs).toEqual([])
    await context.close()
  })

  test('part-way down, a pinch in keeps the name column at the left edge, under its heading ([QUALS-PINCH-MID], D1110)', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await page.evaluate(() => window.scrollTo(0, 420)); await sleep(500)
    await expectPinned(page, 'qsticky-head', true)
    const rest = await namesAtLeft(page)
    expect(rest.n, 'names in sight').toBeGreaterThan(3)
    const inn = await midPinch(cdp, 200, 450, 90, 250, () => namesAtLeft(page))
    expect(inn.transformed, 'read mid-pinch').toBe(true)
    expect(inn.n, 'names in sight mid-pinch').toBeGreaterThan(0)
    expect(inn.off, `mid-pinch in, every name at the table's left edge (${JSON.stringify(inn)})`).toEqual([])
    expect(Math.abs(inn.headL - inn.wrapL), 'the pinned row\'s name heading at the left edge too').toBeLessThan(1.5)
    expect(Math.abs(inn.headR - (inn.nameR ?? 0)), 'and as wide as the names under it — lined up').toBeLessThan(2)
    /* at the top of the page the table's own heading row is in sight: a pinch in holds it there, over the rows, with its
       name heading at the left (the walk's picture: the heading row and the names both gone until the lift) */
    await go(page, 'editsched'); await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')   // back at today's size
    await page.evaluate(() => window.scrollTo(0, 0)); await sleep(500)
    await expectPinned(page, 'qsticky-head', false)
    const h0 = await page.evaluate(() => document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect().top)
    const top = await midPinch(cdp, 200, 450, 90, 250, async () => ({ ...(await namesAtLeft(page)), headT: await page.evaluate(() => document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect().top) }))
    expect(top.off, `at the top, mid-pinch in, the names at the left edge (${JSON.stringify(top)})`).toEqual([])
    expect(Math.abs(top.headT - h0), 'the heading row held where it stood').toBeLessThan(1.5)
    expect(Math.abs(top.headL - top.wrapL), 'its name heading at the left').toBeLessThan(1.5)
    expect(errs).toEqual([])
    await context.close()
  })
  /* [QUALS-PINCH-NOSDA-HEAD] (filed 31 Oct 26, fixed the night of 6 Nov 26): in a browser with no scroll-driven animations
     (an iPhone before iOS 26 — Playwright's WebKit and Chromium both have them, so they are reported missing here, the
     Leave War test's way) the pinned row had no still copy of its name heading, and mid-pinch in its own was stretched
     with the row and carried left of the table's edge (measured -159 for an edge at 20). Every name heading a person
     can see in the pinned row stands at the edge, mid-pinch and after the lift. */
  test('without scroll-driven animations, part-way down, a pinch in keeps the pinned row\'s name heading at the left edge ([QUALS-PINCH-NOSDA-HEAD], D1287)', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: PHONE, isMobile: true, hasTouch: true })
    await context.addInitScript(() => {
      const real = CSS.supports.bind(CSS)
      CSS.supports = ((...a: any[]) => (/scroll-timeline|timeline-scope|animation-timeline/.test(a.join(' ')) ? false : (real as any)(...a))) as any
    })
    const page = await context.newPage()
    const errs: string[] = []
    page.on('pageerror', e => errs.push(String(e)))
    await login(page)
    await page.addStyleTag({ content: '#toastEl{visibility:hidden!important}' })
    const cdp = await context.newCDPSession(page)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    expect(await page.locator('#page-quals .qwrap.q-sda').count(), 'the page took the path without the browser\'s follow').toBe(0)
    await page.evaluate(() => window.scrollTo(0, 420)); await sleep(500)
    await expectPinned(page, 'qsticky-head', true)
    const seen = () => page.evaluate(() => {
      const wrapL = document.querySelector('#page-quals .qwrap')!.getBoundingClientRect().left
      const m = document.querySelector('[data-testid="qsticky-head"]')!
      const shown = (e: Element | null) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden' }
      const heads = [m.querySelector('.qfixed-frozen th[data-sort="cs"]'), m.querySelector('.qfixed-scroll th[data-sort="cs"]')]
        .filter(shown).map(e => Math.round(e!.getBoundingClientRect().left * 10) / 10)
      return { wrapL, heads, transformed: !!(document.getElementById('qtbl') as HTMLElement).style.transform }
    })
    const rest = await seen()
    expect(rest.heads.length, 'at rest a name heading is drawn in the pinned row').toBeGreaterThan(0)
    const mid = await midPinch(cdp, 200, 450, 90, 250, seen)
    expect(mid.transformed, 'read mid-pinch').toBe(true)
    expect(mid.heads.length, `mid-pinch in, a name heading is drawn in the pinned row (${JSON.stringify(mid)})`).toBeGreaterThan(0)
    expect(mid.heads.filter(l => Math.abs(l - mid.wrapL) > 1.5), `mid-pinch in, every name heading seen stands at the table's left edge (${JSON.stringify(mid)})`).toEqual([])
    const after = await seen()
    expect(after.heads.filter(l => Math.abs(l - after.wrapL) > 1.5), `after the lift too (${JSON.stringify(after)})`).toEqual([])
    expect(errs).toEqual([])
    await context.close()
  })

  /* [QUALS-ZOOM-EDGE-SLIVER] (found 30 Oct 26, the pinch walk; fixed the night of 6 Nov 26): after a pinch, at a zoom
     between whole steps, the table scrolled sideways, a one-screen-pixel sliver of the cells scrolled under the name
     column (a CAT chip's colour, a white letter) showed at the column's left edge — in Chromium and in WebKit alike. The
     layout puts the name cell exactly at the edge, but its left border is the table's to draw and the sticky cell leaves
     that slot see-through. Read in the screen's own pixels (a reading of the boxes says it is covered), a strip two pixels
     wide from the edge, down every row in sight. Unscrolled, the table's own left line shows through the slot as it always
     has: the cover is drawn only once the table is scrolled sideways. */
  test('after a pinch to a zoom between whole steps, nothing scrolled under the name column shows at its left edge ([QUALS-ZOOM-EDGE-SLIVER], D1518)', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await pinch(cdp, 200, 500, 200, 180)
    const z = await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('qtbl')!).zoom || '1'))
    expect(z, 'a zoom between whole steps').toBeGreaterThan(0.8)
    expect(z).toBeLessThan(0.97)
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('#qtbl td.qname')!, '::before').content),
      "unscrolled, nothing covers the table's own left line").toBe('none')
    const bright: string[] = []
    for (let sl = 1; sl <= 400; sl += 13) {
      const g = await page.evaluate(sl => {
        const w = document.querySelector('#page-quals .qwrap') as HTMLElement; w.scrollLeft = sl
        const r = w.getBoundingClientRect(), names = [...document.querySelectorAll('#qtbl td.qname')].map(td => td.getBoundingClientRect()).filter(q => q.top > 140 && q.bottom < innerHeight - 10)
        return { x: r.left, top: names[0].top, h: names[names.length - 1].bottom - names[0].top, sl: w.scrollLeft }
      }, sl)
      await sleep(30)
      const png = await page.screenshot({ clip: { x: g.x, y: g.top, width: 2, height: g.h } })
      const k = await page.evaluate(async b64 => {
        const img = await new Promise<HTMLImageElement>(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + b64 })
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0)
        const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0
        for (let i = 0; i < d.length; i += 4) if (Math.max(d[i], d[i + 1], d[i + 2]) > 100) n++
        return n
      }, png.toString('base64'))
      if (k) bright.push(`scrolled ${Math.round(g.sl)}: ${k} bright pixels`)
    }
    expect(bright, `at zoom ${z.toFixed(3)}, the name column's left edge shows only its own fill`).toEqual([])
    expect(errs).toEqual([])
    await context.close()
  })

  /* A PINCH THAT TURNS (the code read of 31 Oct 26, finding 1): part-way down a pinch out scrolls the page up with the pinch
     (D1288's `scrollPage`), which unpins the heading row frozen under the top bar; the fingers turning back to a pinch in
     scroll the page down again, and the row was pinned anew mid-gesture — drawn at rest over the stretched table (not one of
     the parts the pinch stretches, read once at its start), its widths measured off stretched cells; ended at the zoom it
     began at, nothing measured them again. Mid-gesture a frozen row, if there is one, stands over its columns; after the
     lift it is as wide as they are, column by column. */
  test('part-way down, a pinch out that turns back to a pinch in leaves the frozen heading row over its columns, mid-gesture and after the lift (the code read, finding 1)', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await page.evaluate(() => window.scrollTo(0, 420)); await sleep(500)
    await expectPinned(page, 'qsticky-head', true)
    const lineUp = () => page.evaluate(() => {
      const m = document.querySelector('[data-testid="qsticky-head"]')
      const real = [...document.querySelectorAll('#qtbl thead tr:last-child > th')].map(t => t.getBoundingClientRect())
      const mir = m ? [...m.querySelectorAll('.qfixed-scroll thead tr:last-child > th')].map(t => t.getBoundingClientRect()) : []
      const off: string[] = []
      mir.forEach((r, i) => { const q = real[i]; if (!q || r.right < 0 || r.left > innerWidth) return; if (Math.abs(r.left - q.left) > 3 || Math.abs(r.width - q.width) > 2) off.push(`${i}: ${Math.round(r.left)}/${Math.round(r.width)} over ${Math.round(q.left)}/${Math.round(q.width)}`) })
      /* …and a heading row IS drawn under the top bar (fix round 3 — round 2's turned pinch left none until the lift): the
         frozen row, shown, or the table's own heading row in sight below the bar — never both (a second heading row) */
      const bar = document.querySelector('.topbar')!.getBoundingClientRect().bottom
      const shown = !!m && getComputedStyle(m).visibility !== 'hidden'
      const ownTop = document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect().top
      return { frozen: !!m, shown, ownTop: Math.round(ownTop), bar: Math.round(bar), headingRow: shown || ownTop >= bar - 1, twoRows: shown && ownTop > bar + 2 && ownTop < innerHeight, off, transformed: !!(document.getElementById('qtbl') as HTMLElement).style.transform }
    })
    const z0 = await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('qtbl')!).zoom || '1'))
    /* out from 230 to 80 apart, then back to 230 — the zoom it began at — the fingers level */
    const at = (d: number) => [[200 - d / 2, 450], [200 + d / 2, 450]]
    await touch(cdp, 'touchStart', [at(230)[0]]); await sleep(30)
    await touch(cdp, 'touchStart', at(230)); await sleep(30)
    for (let i = 1; i <= 8; i++) { await touch(cdp, 'touchMove', at(230 - 150 * i / 8)); await sleep(30) }
    /* AT THE TURN, fingers 80 apart (the narrow read of rounds 2–3, its test gap): the page has scrolled up with the pinch and the
       grid's own row is in sight — the frozen row must be hidden there (never two rows) and a row still drawn; read only at
       the end of the turn, a frozen row never hidden passed every check */
    await sleep(150)
    const turn = await lineUp()
    for (let i = 1; i <= 8; i++) { await touch(cdp, 'touchMove', at(80 + 150 * i / 8)); await sleep(30) }
    await sleep(150)
    const mid = await lineUp()
    await touch(cdp, 'touchEnd', []); await sleep(700)
    const after = await lineUp()
    expect.soft(turn.twoRows, `at the turn, never two heading rows (${JSON.stringify(turn)})`).toBe(false)
    expect.soft(turn.headingRow, `at the turn, a heading row is drawn under the top bar (${JSON.stringify(turn)})`).toBe(true)
    expect.soft(mid.headingRow, `mid-gesture, a heading row is drawn under the top bar (${JSON.stringify(mid)})`).toBe(true)
    expect.soft(mid.twoRows, `mid-gesture, never two heading rows (${JSON.stringify(mid)})`).toBe(false)
    expect.soft(mid.off, `mid-gesture, a frozen heading row stands over its columns (${JSON.stringify(mid)})`).toEqual([])
    expect(await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('qtbl')!).zoom || '1')), 'the pinch ended at the zoom it began at').toBeCloseTo(z0, 3)
    expect(after.frozen, 'after the lift the heading row is frozen again').toBe(true)
    expect.soft(after.off, `after the lift, the frozen heading row lined up with its columns (${JSON.stringify(after)})`).toEqual([])
    expect(errs).toEqual([])
    await context.close()
  })
})

/* THE LEAVE WAR LEFT IN THE MIDDLE OF A ZOOM ([PINCH-PAGE-LEFT], 26 Dec 26): a Ctrl+scroll is laid out a moment after its last
   notch and a pinch at its lift, and by then another page may be up. The grid is kept in the background, so it was still zoomed,
   and what was left of its scroll went to the page he had gone to: View-only Sched opened at its foot. He comes back to the
   grid as it was before that zoom — its zoom, its days, and the page's own place, which the zoom had moved as it ran. */
test.describe('the Leave War left in the middle of a zoom', () => {
  const grid = (page: Page) => page.evaluate(() => {
    const t = document.querySelector<HTMLElement>('.mx-wrap > table.mx')!
    const d = [...t.querySelectorAll<HTMLElement>('.mxhead th.day[data-d]')].find(h => h.getBoundingClientRect().right > innerWidth / 2)
    return { zoom: +getComputedStyle(t).zoom, y: Math.round(window.scrollY), day: d?.dataset.d, at: d ? Math.round(d.getBoundingClientRect().left) : 0 }
  })
  const same = (now: Awaited<ReturnType<typeof grid>>, was: Awaited<ReturnType<typeof grid>>, what: string) => {
    expect(now.zoom, `${what}: its zoom`).toBeCloseTo(was.zoom, 3)
    expect(Math.abs(now.y - was.y), `${what}: the page's place, ${now.y} for ${was.y}`).toBeLessThanOrEqual(1)
    expect(now.day, `${what}: the day in the middle`).toBe(was.day)
    expect(Math.abs(now.at - was.at), `${what}: and where it stands`).toBeLessThanOrEqual(2)
  }
  const mid = (page: Page) => page.evaluate(() => !!document.querySelector('#page-leavewar .lw-pinching'))
  const toGrid = async (page: Page, y: number) => {
    await go(page, 'leavewar'); await page.waitForSelector('[data-testid="lw-tab-grid"]')
    await expect(page.locator('.mx-wrap > table.mx .mxhead th.day[data-d]').first()).toBeAttached(); await sleep(1500)
    await page.evaluate(y => window.scrollTo(0, y), y); await sleep(400)
  }
  /* late in the year with every month drawn (a desktop): at January nothing stands left of the view, so a month left at the
     wrong width would move nothing and the test would pass over it */
  const toNovember = async (page: Page) => {
    await expect(page.locator('.mx-wrap > table.mx .mxhead th.lwph')).toHaveCount(0, { timeout: 20000 })
    await page.evaluate(() => {
      const w = document.querySelector<HTMLElement>('.mx-wrap')!, d = w.querySelector<HTMLElement>('.mxhead th.day[data-d="2026-11-10"]')!
      w.scrollLeft += d.getBoundingClientRect().left - innerWidth / 2
    })
    await sleep(500)
    expect((await grid(page)).day, 'late in the year').toMatch(/^2026-11/)
  }
  /* the notch and the tab in one go, so nothing can settle between them */
  const notchThenTab = (page: Page, deltaY: number, tab: string) => page.evaluate(({ deltaY, tab }) => {
    const x = innerWidth / 2 + 60, y = innerHeight * 0.65
    document.elementFromPoint(x, y)!.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY, clientX: x, clientY: y, bubbles: true, cancelable: true }))
    const zooming = !!document.querySelector('#page-leavewar .lw-pinching')
    document.querySelector<HTMLElement>(tab)!.click()
    return zooming
  }, { deltaY, tab })
  test('Ctrl+scroll, then another tab at once: that page opens where it should, and the grid is as he left it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page)
    await toGrid(page, 420)
    await toNovember(page)
    const was = await grid(page)
    expect(was.y, 'part-way down').toBe(420)
    for (const [dy, to] of [[-120, 'viewsched'], [120, 'quals'], [-120, 'inputs']] as const) {
      expect(await notchThenTab(page, dy, `#topnav a[data-page="${to}"]`), 'left with the zoom under way').toBe(true)
      await page.waitForFunction(p => (window as any).CURPAGE === p, to)
      await expect.poll(() => mid(page), { message: 'the zoom is over' }).toBe(false)
      await sleep(300)
      expect(await page.evaluate(() => window.scrollY), `${to}, after a Ctrl+scroll of ${dy}, at its top`).toBe(0)
      await page.locator('#topnav a[data-page="leavewar"]').click()
      await expect(page.locator('.mx-wrap > table.mx .mxhead th.lwph'), 'the whole year drawn again').toHaveCount(0, { timeout: 20000 })
      await sleep(600)
      same(await grid(page), was, `back from ${to} after ${dy}`)
    }
  })
  test('the same with the Approvals page, which takes the grid\'s place', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page)
    await toGrid(page, 60)
    await toNovember(page)
    const was = await grid(page)
    expect(await notchThenTab(page, -120, '[data-testid="lw-tab-approvals"]'), 'left with the zoom under way').toBe(true)
    await expect(page.locator('.lw-gridhost')).toBeHidden()
    await expect.poll(() => mid(page), { message: 'the zoom is over' }).toBe(false)
    await sleep(300)
    /* (its own click: a little way down the page the tab stands under the top bar) */
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-testid="lw-tab-grid"]')!.click())
    await expect(page.locator('.lw-gridhost')).toBeVisible()
    await expect(page.locator('.mx-wrap > table.mx .mxhead th.lwph'), 'the whole year drawn again').toHaveCount(0, { timeout: 20000 }); await sleep(600)
    same(await grid(page), was, 'back from Approvals')
  })
  /* THE MONTHS ARE NEVER MEASURED STRETCHED (the first fix's fault, 26 Dec 26): the stretch stayed on the hidden grid until the
     notches' 0.18 s ran out, and the leave's own `resize` measured every month through it — 1.27 times too wide. The months
     the leave then stops drawing stood in at those widths, so the view slid from November to August there and then. Read on
     the other page: what stands in for January to September is as wide as those months were, and nothing was measured
     through a stretch. */
  test('left by a tab: the months that are no longer drawn stand in at their own widths', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page)
    await toGrid(page, 420)
    await toNovember(page)
    const widths = () => page.evaluate(() => {
      const t = document.querySelector<HTMLElement>('.mx-wrap > table.mx')!
      const first = (m: string) => t.querySelector<HTMLElement>(`.mxhead th.day[data-d="2026-${m}-01"]`)
      const ph = t.querySelector<HTMLElement>('.mxhead tr:last-child > th.lwph-l')
      return { janToSep: first('01') && first('10') ? first('10')!.getBoundingClientRect().left - first('01')!.getBoundingClientRect().left : null, standIn: ph ? parseFloat(ph.style.width) : null }
    })
    const was = (await widths()).janToSep!
    expect(was, 'January to September, all drawn').toBeGreaterThan(3000)
    await page.evaluate(() => {
      (window as any).__stretchedAtResize = 0
      const real = window.dispatchEvent.bind(window)
      window.dispatchEvent = (ev: Event) => { if (ev.type === 'resize' && document.querySelector<HTMLElement>('.mx-wrap > table.mx')!.style.transform) (window as any).__stretchedAtResize++; return real(ev) }
    })
    expect(await notchThenTab(page, -120, '#topnav a[data-page="viewsched"]'), 'left with the zoom under way').toBe(true)
    await page.waitForFunction(() => (window as any).CURPAGE === 'viewsched'); await sleep(500)
    expect(await page.evaluate(() => (window as any).__stretchedAtResize), 'no measure of the grid while it was stretched').toBe(0)
    const now = await widths()
    expect(now.janToSep, 'the leave stopped drawing January (the desktop draws a few months while hidden)').toBeNull()
    expect(Math.abs(now.standIn! - was), `what stands in for January to September: ${now.standIn} for ${was}`).toBeLessThanOrEqual(1)
  })
  test('back on the Leave War before the 0.2 seconds are up: the zoom is dropped all the same, and nothing is laid out late', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page)
    await toGrid(page, 420)
    await toNovember(page)
    const was = await grid(page)
    /* the Leave War pressed again in the very next task: it runs before the notches' wait, which was set first but for later.
       (Both presses in ONE task cancel, and the page is never left.) */
    const seen = await page.evaluate(() => new Promise<{ zooming: boolean; left: string; stretched: boolean }>(done => {
      const x = innerWidth / 2 + 60, y = innerHeight * 0.65
      document.elementFromPoint(x, y)!.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY: -120, clientX: x, clientY: y, bubbles: true, cancelable: true }))
      const zooming = !!document.querySelector('#page-leavewar .lw-pinching')
      setTimeout(() => {
        const left = (window as any).CURPAGE, stretched = !!document.querySelector<HTMLElement>('.mx-wrap > table.mx')!.style.transform
        document.querySelector<HTMLElement>('#topnav a[data-page="leavewar"]')!.click()
        done({ zooming, left, stretched })
      }, 0)
      document.querySelector<HTMLElement>('#topnav a[data-page="viewsched"]')!.click()
    }))
    expect(seen, 'left with the zoom under way, and at rest by the next task').toEqual({ zooming: true, left: 'viewsched', stretched: false })
    await page.waitForFunction(() => (window as any).CURPAGE === 'leavewar')
    await expect(page.locator('.mx-wrap > table.mx .mxhead th.lwph'), 'the whole year drawn again').toHaveCount(0, { timeout: 20000 })
    await sleep(600)
    same(await grid(page), was, 'back at once')
  })
  test('the same with the Balances page, a pinch out', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page)
    await toGrid(page, 420)
    await toNovember(page)
    const was = await grid(page)
    expect(await notchThenTab(page, 120, '[data-testid="lw-tab-balances"]'), 'left with the zoom under way').toBe(true)
    await expect(page.locator('.lw-gridhost')).toBeHidden()
    expect(await mid(page), 'the zoom is over as the grid is hidden').toBe(false)
    await sleep(400)
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-testid="lw-tab-grid"]')!.click())
    await expect(page.locator('.lw-gridhost')).toBeVisible()
    await expect(page.locator('.mx-wrap > table.mx .mxhead th.lwph'), 'the whole year drawn again').toHaveCount(0, { timeout: 20000 }); await sleep(600)
    same(await grid(page), was, 'back from Balances')
  })
  test('on a phone, two fingers down and a tab pressed: the same at the lift', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phone(browser, baseURL)
    await toGrid(page, 420)
    const was = await grid(page)
    const at = (d: number) => [[200 - d / 2, 500], [200 + d / 2, 500]]
    await touch(cdp, 'touchStart', [at(230)[0]]); await sleep(30)
    await touch(cdp, 'touchStart', at(230)); await sleep(30)
    for (let i = 1; i <= 10; i++) { await touch(cdp, 'touchMove', at(230 - 11 * i)); await sleep(16) }
    expect(await mid(page), 'the pinch is under way').toBe(true)
    /* (the page's own click: Chromium makes none for a third finger while two are down) */
    await page.evaluate(() => document.querySelector<HTMLElement>('#topnav a[data-page="quals"]')!.click())
    await page.waitForFunction(() => (window as any).CURPAGE === 'quals'); await sleep(200)
    /* the zoom is over the moment its page is left, the fingers still down — not at their lift: a grid left stretched in the
       background was measured stretched, and fingers that moved on kept scrolling the page he had gone to (D1288's scroll) */
    expect(await mid(page), 'over as the page is left, the fingers still down').toBe(false)
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-leavewar *')].filter(e => e.style.transform.includes('scale(') || e.style.willChange === 'transform').length), 'nothing of the grid is left stretched').toBe(0)
    for (let i = 1; i <= 8; i++) { await touch(cdp, 'touchMove', at(120 - 5 * i).map(([x, y]) => [x, y + 8 * i])); await sleep(16) }
    await sleep(150)
    expect(await page.evaluate(() => window.scrollY), 'Quals still at its top as the fingers move on').toBe(0)
    expect(await mid(page), 'and no zoom starts again on a page that is not showing').toBe(false)
    await touch(cdp, 'touchEnd', []); await sleep(400)
    expect(await page.evaluate(() => window.scrollY), 'Quals at its top').toBe(0)
    await page.evaluate(() => document.querySelector<HTMLElement>('#topnav a[data-page="leavewar"]')!.click())
    await page.waitForFunction(() => (window as any).CURPAGE === 'leavewar'); await sleep(1200)
    same(await grid(page), was, 'back from Quals')
    expect(errs).toEqual([])
    await context.close()
  })
})
