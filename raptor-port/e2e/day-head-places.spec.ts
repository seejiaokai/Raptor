import { test, expect, type Page } from '@playwright/test'
import { login, go } from './app'

/* THE DAY HEADING IN FIXED PLACES — his D3498 (with D3496, D3501, D3502; 11 Dec 26, [DRAFT-COUNT-HANDOVER]), measured in a
   real browser: jsdom lays nothing out, so a heading that grows a row on one day, or a part that jumps when the count
   comes and goes, passes every unit test (src/ui/draft-heading-places.test.tsx holds what is DRAWN; this holds where).
   The rule: every part keeps one spot on every day, and the heading's height never changes with the day's state — a day
   not yet published, one waiting to be signed, one waiting to be published, a busy day; only the line of amendments
   under it may take a second line. The approved drawing measured Edit Schedule's heading at 97 on his iPhone and 70 on
   his PC in every state (docs/mock/2026-12-11-draft-history-button, round 3, place A); the fonts of the machine running
   the check move that number by a pixel or two, so the test holds the rule itself — one height on every day — and the
   drawing's number within 3. And an edit, then its Undo, moves nothing in the heading: the History button stays where
   it was, and nothing beside it shifts (D3461 — the count's room is no longer kept hidden, so the places must hold it). */

const DESK = { width: 1229, height: 584 }        // his PC: 1536 × 730 at 125%, in the page's own pixels
const PHONE = { width: 402, height: 874 }        // his iPhone's screen

/* every day's heading on Edit Schedule: its height, and whether it is published (an Unpublish button) */
const heads = (page: Page) => page.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day]')].map(d => {
  const h = d.querySelector('.day-head') as HTMLElement | null
  return { day: (d as HTMLElement).dataset.day, h: h ? Math.round(h.getBoundingClientRect().height) : -1,
    published: !!h?.querySelector('.dunpub'), text: (h?.textContent || '').replace(/\s+/g, ' ').trim() }
}))

/* where each drawn part of one day's heading stands, against the heading's own corner */
const places = (page: Page, di: string) => page.evaluate(di => {
  const h = document.querySelector(`#eWeek .day[data-day="${di}"] .day-head`) as HTMLElement
  const R = h.getBoundingClientRect()
  const shown = (e: Element) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' }
  const parts = [...h.querySelectorAll('.dow, .dt, .dhist, .dpend, .verchip, .badge, .planselbtn, .dver, .dinfobtn, .dhbtn, .dunpub, .dbeak')].filter(shown)
  return { h: Math.round(R.height), parts: parts.map(e => {
    const r = e.getBoundingClientRect()
    return `${e.className.toString().split(' ')[0]}@${Math.round(r.left - R.left)},${Math.round(r.top - R.top)}`
  }) }
}, di)

for (const [name, vp, drawn] of [['desktop', DESK, 70], ['phone', PHONE, 97]] as const) {
  test(`${name}: every day's heading on Edit Schedule is one height, the drawing's ${drawn} (D3498)`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await go(page, 'editsched')
    /* the states the drawing measured, staged on the demo week (its days are all working drafts on a fresh start):
       Monday published, then a remark changed — an amendment waiting, "To sign"; Tuesday published, nothing waiting;
       Wednesday signed by all four, not yet issued — "To publish"; the rest working drafts */
    await page.evaluate(() => {
      const w = window as any
      const sign = (di: number) => { const g = w.signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
      sign(0); w.setDayApproved(0, true)
      sign(1); w.setDayApproved(1, true)
      sign(2); w.afterSchedMutate()
    })
    await page.waitForTimeout(400)
    await page.evaluate(() => {
      const w = window as any
      const k = ([...document.querySelectorAll('#eWeek .day[data-day="0"] [data-txt^="fr:0."]')].find(x => (x.textContent || '').trim()) as HTMLElement).dataset.txt!
      w.txtSet(k, 'HEADING CHECK'); w.afterSchedMutate()
    })
    await page.waitForTimeout(400)
    const all = await heads(page)
    expect(all.find(d => d.day === '0')!.text, 'Monday: an amendment waiting, to sign').toMatch(/pending/)
    expect(all.length, 'the week is drawn').toBeGreaterThan(4)
    expect(all.some(d => d.published) && all.some(d => !d.published), 'the demo week holds both a published day and one not yet published').toBe(true)
    const tallest = Math.max(...all.map(d => d.h)), lowest = Math.min(...all.map(d => d.h))
    expect(tallest - lowest, `one height on every day — ${JSON.stringify(all.map(d => [d.day, d.h]))}`).toBe(0)
    expect(Math.abs(lowest - drawn), `the drawing's ${drawn}, within 3 for the machine's fonts — measured ${lowest}`).toBeLessThanOrEqual(3)
  })

  test(`${name}: an edit and its Undo move nothing in a day's heading (D3498, D3461)`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await go(page, 'editsched')
    /* a day not yet published, with a flight remark to change */
    const di = await page.evaluate(() => {
      const d = [...document.querySelectorAll('#eWeek .day')].find(d => !d.querySelector('.day-head .dunpub') && d.querySelector('[data-txt^="fr:"]'))
      return d ? (d as HTMLElement).dataset.day! : null
    })
    expect(di, 'a day not yet published, with a remark').not.toBeNull()
    await page.evaluate(di => document.querySelector(`#eWeek .day[data-day="${di}"]`)!.scrollIntoView({ block: 'start' }), di!)
    await page.waitForTimeout(300)
    const before = await places(page, di!)
    const key = await page.evaluate(di => (document.querySelector(`#eWeek .day[data-day="${di}"] [data-txt^="fr:"]`) as HTMLElement).dataset.txt!, di!)
    await page.evaluate(k => { const w = window as any; w.txtSet(k, 'HEADING CHECK'); w.afterSchedMutate() }, key)
    await expect.poll(() => page.evaluate(k => (window as any).txtGet(k), key)).toBe('HEADING CHECK')
    const changed = await places(page, di!)
    await page.locator('#undoBtn:visible').click()
    await expect.poll(() => page.evaluate(k => (window as any).txtGet(k), key)).not.toBe('HEADING CHECK')
    const undone = await places(page, di!)
    expect(changed.h, 'the change: the heading keeps its height').toBe(before.h)
    expect(undone.h, 'the Undo: the heading keeps its height').toBe(before.h)
    /* the History button may appear with the day's first history line; every other part keeps its spot */
    const still = (p: string[]) => p.filter(s => !s.startsWith('dpend@'))
    expect(still(changed.parts), 'the change moves nothing').toEqual(still(before.parts))
    expect(undone.parts, 'the Undo moves nothing, the History button included').toEqual(changed.parts)
  })
}

/* VIEW-ONLY SCHED AND THE SCHEDULER BOARD KEEP ONE HEIGHT TOO (D3498 with D3494 and D3962; the fit check of 25 Dec 26,
   finding 11, and his answer 7 of that day). The version selector is the tallest part of a View-only heading and a draft
   day with no saved plan draws none; Publish is the tallest of the Board's controls and a published day with nothing
   waiting, or a look back at a version, draws none. */
const tenth = (n: number) => Math.round(n * 10) / 10
const sign = (page: Page, days: number[]) => page.evaluate(days => {
  const w = window as any
  for (const di of days) { const g = w.signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(di, true) }
  w.afterSchedMutate()
}, days)
for (const [name, vp] of [['desktop', DESK], ['phone', PHONE]] as const) {
  test(`${name}: every day's heading on View-only Sched is one height, a draft with no saved plan too (D3498)`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await go(page, 'editsched')
    await sign(page, [0, 1])
    await go(page, 'viewsched')
    await page.waitForTimeout(300)
    const all = (await page.evaluate(() => [...document.querySelectorAll('#vWeek .day[data-day] .day-head')].map(h => {
      const R = h.getBoundingClientRect(), s = getComputedStyle(h)
      const box = (q: string) => { const e = h.querySelector(q); if (!e || getComputedStyle(e).visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return { x: r.left - R.left, right: R.right - r.right, y: r.top - R.top, w: r.width, h: r.height } }
      return { h: R.height, around: parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + parseFloat(s.borderBottomWidth), selector: box('.dver'), info: box('.dinfobtn')!, dow: box('.dow')!, badge: box('.badge')! }
    })))
    expect(all.length, 'the week is drawn').toBe(7)
    expect(all.map(d => !!d.selector), 'two published days with their selector, five drafts with none to see').toEqual([true, true, false, false, false, false, false])
    expect(new Set(all.map(d => tenth(d.h))).size, `one height on every day — ${all.map(d => tenth(d.h))}`).toBe(1)
    /* …and every part on the line it has on a published day; ⓘ at the same place exactly */
    for (const [i, d] of all.entries()) {
      for (const part of ['info', 'dow', 'badge'] as const) expect(Math.abs(d[part].y - all[0]![part].y), `day ${i}: ${part} on its own line`).toBeLessThan(1)
      expect(Math.abs(d.info.right - all[0]!.info.right), `day ${i}: ⓘ at the right`).toBeLessThan(1)
      /* nothing keeps a place open beside ⓘ where the selector is not drawn (a PC: the wave count stands next to it) */
      if (name === 'desktop' && !d.selector) expect(d.info.x - d.badge.x - d.badge.w, `day ${i}: the wave count next to ⓘ`).toBeLessThan(10)
    }
    /* the published days did not grow: on a PC their one line is the selector's own height */
    if (name === 'desktop') expect(Math.abs(all[0]!.h - all[0]!.around - all[0]!.selector!.h), 'a published day is as tall as its selector, no taller').toBeLessThan(1)
  })

  test(`${name}: the Scheduler Board's row of controls keeps one height with and without a Publish button (D3498)`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#sbSignBar')
    const row = async (what: string) => {
      await page.waitForTimeout(300)
      return { what, ...await page.evaluate(() => {
        const s = document.querySelector('#sbSignBar .sb-pub')!, R = s.getBoundingClientRect()
        const box = (q: string) => { const e = s.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left - R.left, mid: r.top + r.height / 2 - R.top } }
        return { h: R.height, publish: !!s.querySelector('.dbeak:not(.dunpub)'), selector: box('.planselbtn')!, info: box('.dinfobtn'), unpublish: box('.dunpub'), under: s.nextElementSibling!.getBoundingClientRect().top - R.top }
      }) }
    }
    const draft = await row('a draft')
    await sign(page, [0])
    const out = await row('published, nothing waiting')
    await page.evaluate(() => { const w = window as any; w.txtSet('ap:0.0.str', '06:10'); w.afterSchedMutate() })
    const waiting = await row('published, one change waiting')
    await page.locator('#schedBoard [data-planmenu="0"]').click()
    await page.locator('[data-planpv]').first().click()
    const look = await row('a look back at the Original')
    const all = [draft, out, waiting, look]
    expect(all.map(r => r.publish), 'a Publish button on the draft and with a change waiting alone').toEqual([true, false, true, false])
    expect(new Set(all.map(r => tenth(r.h))).size, `one height — ${all.map(r => [r.what, tenth(r.h)])}`).toBe(1)
    expect(new Set(all.map(r => tenth(r.under))).size, 'what stands under it keeps its place').toBe(1)
    for (const r of all) expect(Math.abs(r.selector.mid - draft.selector.mid), `${r.what}: the selector on its own line`).toBeLessThan(1)
    for (const r of [out, waiting]) expect(Math.abs(r.info!.mid - draft.info!.mid), `${r.what}: ⓘ on its own line`).toBeLessThan(1)
    for (const part of ['selector', 'info', 'unpublish'] as const) {
      expect(Math.abs(out[part]!.x - waiting[part]!.x) + Math.abs(out[part]!.mid - waiting[part]!.mid), `${part} does not move as the Publish button comes`).toBeLessThan(1)
    }
  })
}
