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
