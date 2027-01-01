/* [ROLE-BOX-CUT-IPHONE] (his D2305, 22 Nov 26 — "Ends [ROLE-BOX-CUT-IPHONE]'s cut words; its fit test still owed"; batch 1's
   second half §4 item 9): on his iPhone's width (402), a person's opened row on Admin → Users — every Role choice
   ("Member", "Admin", "Master admin") fits its box, and every squadron line ("142 Home squadron", "149 None · View ·
   Plan", "Full access", the grey line under it) fits the row: no text wider than its box, each line's buttons on one row.
   Measured in a real browser — jsdom has no layout. Eight squadrons (D2321 — a line per squadron; picture f5b-p), made
   through the real door by the bridge's raptorAddUnit, as Saber; the roles fold opened, its grid within the row too. */
import { expect, test, type Page } from '@playwright/test'
import { login, openLeaveWar, pickDate, pressMore } from './app'

async function users(page: Page) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  const cat = page.locator('#page-admin .adm-cat', { hasText: 'Users' }).first()
  if (await cat.isVisible()) await cat.click()
  await page.waitForSelector('#accList')
}
/* every text in the opened row that is wider than its own box, and every squadron line whose buttons wrap */
const misfits = (page: Page) => page.evaluate(() => {
  const ed = document.querySelector<HTMLElement>('#page-admin .acc-edit')!
  const er = ed.getBoundingClientRect()
  const bad: string[] = []
  const ctx = document.createElement('canvas').getContext('2d')!
  /* the Role box: each choice's words against the box's room for them (its width less its padding and its arrow) */
  const role = ed.querySelector<HTMLSelectElement>('#accEdRole, #accGiveRole')!
  const cs = getComputedStyle(role)
  ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
  const room = role.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
  for (const o of role.options) {
    const w = ctx.measureText(o.textContent || '').width
    if (w > room + 0.5) bad.push(`Role "${o.textContent}" ${w.toFixed(1)} > ${room.toFixed(1)}`)
  }
  if (role.getBoundingClientRect().right > er.right + 0.5) bad.push('the Role box runs past the row')
  /* the squadron lines: the number, "Home squadron" / "Full access", each button, the grey line under */
  const sq = ed.querySelector<HTMLElement>('[data-testid="acc-sq"]')!
  for (const el of sq.querySelectorAll<HTMLElement>('.acc-sq-n, .acc-sq-home, .abtn, .acc-sq-note')) {
    if (el.scrollWidth > el.clientWidth + 1) bad.push(`"${el.textContent}" ${el.scrollWidth} > ${el.clientWidth}`)
    if (el.getBoundingClientRect().right > er.right + 0.5) bad.push(`"${el.textContent}" runs past the row`)
  }
  for (const g of sq.querySelectorAll<HTMLElement>('.acc-acts')) {
    const tops = new Set([...g.children].map(b => Math.round(b.getBoundingClientRect().top)))
    if (tops.size !== 1) bad.push(`${g.getAttribute('aria-label')}: its buttons on ${tops.size} rows`)
  }
  return { bad, lines: sq.querySelectorAll('.acc-sq-n').length, editor: Math.round(er.height) }
})

test('[ROLE-BOX-CUT-IPHONE] at 402: every Role choice and every squadron line fits — two squadrons, then eight', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await login(page)
  await users(page)
  /* Saber opens Hunter (142's admin): Member · Admin · Master admin; 142 Home squadron; 149 None · View · Plan */
  await page.locator('#accList [data-person="prowler"] .acc-tap').click()
  await page.waitForSelector('#page-admin .acc-edit [data-testid="acc-sq"]')
  let m = await misfits(page)
  expect(m.lines).toBe(2)
  expect(m.bad).toEqual([])
  /* Plan picked: its line under the buttons wraps inside the row, never past it */
  await page.locator('[data-testid="acc-sq"] .acc-acts[aria-label="Access to 149"] [data-line="plan"]').click()
  expect((await misfits(page)).bad).toEqual([])
  /* Master admin picked: every other squadron reads "Full access" */
  await page.selectOption('#accEdRole', 'master')
  expect((await misfits(page)).bad).toEqual([])
  /* the roles fold opened: its grid within the row (picture k2) */
  await page.selectOption('#accEdRole', 'admin')
  await page.locator('[data-testid="acc-roles"] summary').click()
  const t = await page.evaluate(() => {
    const d = document.querySelector<HTMLElement>('[data-testid="acc-roles"]')!, tb = d.querySelector<HTMLElement>('table')!
    return { table: tb.scrollWidth, room: d.clientWidth, right: tb.getBoundingClientRect().right, edge: document.querySelector('#page-admin .acc-edit')!.getBoundingClientRect().right }
  })
  expect(t.table).toBeLessThanOrEqual(t.room + 1)
  expect(t.right).toBeLessThanOrEqual(t.edge + 0.5)
  await page.click('#accEdCancel')

  /* eight squadrons (D2321): 150 to 155 made through the real door, Hunter their first admin (Plan of each) */
  for (let n = 150; n <= 155; n++) {
    const r = await page.evaluate(x => (window as any).raptorAddUnit(String(x), 'acad2'), n)
    expect(r, `${n} made`).toMatchObject({ ok: true })
  }
  await page.locator('#accList [data-person="prowler"] .acc-tap').click()
  await page.waitForSelector('#page-admin .acc-edit [data-testid="acc-sq"]')
  m = await misfits(page)
  expect(m.lines).toBe(8)
  expect(m.bad).toEqual([])
  /* and Ranger, a member: Plan greyed with its line, "Plan is for admins only." (D2306) — within the row */
  await page.click('#accEdCancel')
  await page.locator('#accList [data-person="bane"] .acc-tap').click()
  await page.waitForSelector('#page-admin .acc-edit [data-testid="acc-sq"]')
  expect((await misfits(page)).bad).toEqual([])
})

/* THE FOLD SITS WHERE IT WAS DRAWN (the drawing check of 23 Nov 26, its line 4 — k1, k3, k4, k5, rB1–rB4: the build left
   6px more than the drawing): draw-roles.mjs gives the squadron lines `margin: 12px 0 4px`, the grey line under a squadron
   line `margin: -2px 0 2px`, and the fold `margin: 4px 0 12px` — so from the last grey line's foot to "▸ What each role
   allows" is 2 + 4 = 6px (the lines' foot and the fold's top meet in one 4px), and from the Role box's foot to the first
   line 12px, as before. Ranger, a member, opened by Saber: his 149 line ends in "Plan is for admins only." (D2306). */
/* HIS D2401 (24 Nov 26 — the drawing docs/mock/2026-11-24-msq-new-words/filter-look/): a filter that is on looks switched
   on, in the app's own recipe (.fchip.on, the Logic page's filter): pale blue, blue words and funnel, blue border; on
   Admin → Users as tall as the search box beside it, on or off. No glow. Red first: 30 high, solid blue when on. */
const FILTER_ON = { bg: 'rgba(59, 198, 232, 0.16)', border: 'rgba(59, 198, 232, 0.6)' }
const lookOf = (page: Page, sel: string) => page.evaluate(s => {
  const e = document.querySelector<HTMLElement>(s)!
  const c = getComputedStyle(e)
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
  const probe = document.createElement('i'); probe.style.color = accent; document.body.appendChild(probe)
  const blue = getComputedStyle(probe).color; probe.remove()
  return { h: Math.round(e.getBoundingClientRect().height), bg: c.backgroundColor, border: c.borderTopColor, color: c.color, blue, shadow: c.boxShadow,
    icon: getComputedStyle(e.querySelector('svg')!).stroke, text: (e.textContent || '').trim() }
}, sel)
for (const [w, h, tag] of [[1536, 864, 'desktop'], [402, 874, 'phone']] as const) {
  test(`D2401: Admin → Users' Filter is as tall as the search box, on or off, and lit in the chips' look (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    const search = () => page.evaluate(() => Math.round(document.querySelector<HTMLElement>('#page-admin .od-find')!.getBoundingClientRect().height))
    expect(await search()).toBe(36)
    expect((await lookOf(page, '#accFilter')).h, 'off').toBe(36)
    await page.locator('#accFilter').click()
    await page.locator('#accFilterPanel [data-ftick="seat:Pilots"]').click()
    await page.keyboard.press('Escape')
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await page.mouse.move(0, 0)
    const on = await lookOf(page, '#accFilter')
    expect(on.text).toBe('Filter · 1')
    expect(on.h, 'on').toBe(36)
    expect(on.bg).toBe(FILTER_ON.bg)
    expect(on.border).toBe(FILTER_ON.border)
    expect(on.color, 'blue words').toBe(on.blue)
    expect(on.icon, 'a blue funnel').toBe(on.blue)
    expect(on.shadow, 'nothing glows').toBe('none')
  })
}
test('D2401: the Inputs filter button on a phone is lit the same while a filter is set, its small number kept', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await login(page)
  await page.evaluate(() => (window as any).go('inputs'))
  await page.waitForSelector('#inFiltersBtn')
  if (await page.locator('#inListBtn[aria-pressed="false"]').count()) await page.locator('#inListBtn').click()
  const off = await lookOf(page, '#inFiltersBtn')
  expect(off.bg).not.toBe(FILTER_ON.bg)
  await page.locator('#inFiltersBtn').click()
  await page.locator('#inFSearch').fill('a')
  await page.locator('#inFiltersBtn').click()
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await page.mouse.move(0, 0)
  const on = await lookOf(page, '#inFiltersBtn')
  expect(on.bg).toBe(FILTER_ON.bg)
  expect(on.border).toBe(FILTER_ON.border)
  expect(on.color).toBe(on.blue)
  expect(on.icon).toBe(on.blue)
  expect(on.shadow).toBe('none')
  expect(on.h, 'its height does not change').toBe(off.h)
  expect(await page.locator('#inFiltersBtn .inputs-filter-count').textContent()).toBe('1')
})

for (const [w, h, tag] of [[1536, 864, 'desktop'], [402, 874, 'phone']] as const) {
  test(`the roles fold sits 6px under the last squadron line's grey line, as drawn (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.locator('#accList [data-person="bane"] .acc-tap').click()
    await page.waitForSelector('#page-admin .acc-edit [data-testid="acc-roles"]')
    const g = await page.evaluate(() => {
      const ed = document.querySelector<HTMLElement>('#page-admin .acc-edit')!
      const notes = [...ed.querySelectorAll<HTMLElement>('[data-testid="acc-sq"] .acc-sq-note')]
      const last = notes[notes.length - 1]
      const sum = ed.querySelector<HTMLElement>('[data-testid="acc-roles"] summary')!
      const sq = ed.querySelector<HTMLElement>('[data-testid="acc-sq"]')!
      const two = ed.querySelector<HTMLElement>('.adm-2col')!
      return {
        note: last ? last.textContent : null,
        gap: last ? Math.round(sum.getBoundingClientRect().top - last.getBoundingClientRect().bottom) : null,
        above: Math.round(sq.getBoundingClientRect().top - two.getBoundingClientRect().bottom),
      }
    })
    expect(g.note).toBe('Plan is for admins only.')
    expect(g.gap, 'the grey line\'s foot to the fold').toBe(6)
    expect(g.above, 'the Role box\'s foot to the first squadron line, unchanged').toBe(12)
  })
}

/* HIS D3004 (1 Dec 26, U4's Q1 — "the older gap"): with nothing matching the search, the page's own "Nobody matches."
   stands under the top row at the gap "Waiting for access" has there — 18px from the top row's foot to its box (the
   Waiting heading's own rule, postout.css), not the 12 U4 built from q2-recA; on a desktop that puts its words 22px under
   the top row, as the drawing s2-07 has them. Desktop and his iPhone's width alike. */
for (const [name, w, h] of [['desktop', 1440, 900], ['phone 402', 402, 874]] as const) {
  test(`D3004 at ${name}: "Nobody matches." 18px under the top row, the gap "Waiting for access" has`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.fill('#accFind', 'zzqq')
    await page.waitForSelector('#admUsers > #accNoMatch')
    /* U6 — D2652 way A (S2's step U6, Pass C1 — its brief's decision 6 a): on a phone the top row is no box of its own
       (`display: contents`, so the search and the row of jumps can stick down the whole page), and its box measures
       nothing — its foot is its children's outer edge, a part that is itself no box read through to its own children */
    const gap = await page.evaluate(() => {
      const foot = (e: Element): number => getComputedStyle(e).display === 'contents' ? Math.max(...[...e.children].map(foot)) : e.getBoundingClientRect().bottom
      const n = document.querySelector<HTMLElement>('#admUsers > #accNoMatch')!
      const top = n.previousElementSibling as HTMLElement
      return { after: top.className, gap: n.getBoundingClientRect().top - foot(top) }
    })
    expect(gap.after).toContain('od-top')
    expect(Math.abs(gap.gap - 18), `gap ${gap.gap}`).toBeLessThanOrEqual(0.5)
  })
}

/* S2'S STEP U5, PASS B1 — HIS D3004 AND D3006, "one gap for the page's first line, whichever line it is" (the U5 brief's
   R7 and O6; Pass 0's item 28 — "People · n" first under the top row stood about 12px from its foot, the top row's own
   margin; the orchestrator's answer to it): with a search typed and nobody waiting, "People · n" stands first under the
   top row, and with a search that matches only a man of another squadron "From other squadrons" does — each 18px from
   the top row's foot to its box, as "Waiting for access" and "Nobody matches." stand. Desktop and his iPhone's width.
   Saber (master admin, home 142) signed in. "hunter" on 142's page is Hunter (142's admin) alone — no other callsign or
   sign-in on 142 holds it, and no request waits. On 149's page (picked in the Schedules menu at a desktop's width, then
   the width set) "saber" is Saber alone: in "From other squadrons" (a master admin of another squadron, D2652 N3 d) and
   under "▸ 142", never on 149's People (149's sign-ins are ad9 and us9). Seen failing first on the page before B1. */
/* (U6 — D2652 way A, Pass C1: the top row's foot is its children's outer edge — on a phone it is no box of its own; above) */
const firstUnderTop = (page: Page, sel: string) => page.evaluate(s => {
  const foot = (e: Element): number => getComputedStyle(e).display === 'contents' ? Math.max(...[...e.children].map(foot)) : e.getBoundingClientRect().bottom
  const top = document.querySelector<HTMLElement>('#admUsers > .od-top')!
  const el = document.querySelector<HTMLElement>(s)
  /* the first thing drawn under the top row (an empty list drawn as nothing is passed over, as the eye passes it) */
  const after = [...document.querySelectorAll<HTMLElement>('#admUsers > *')]
  const next = after.slice(after.indexOf(top) + 1).find(e => e.getBoundingClientRect().height > 0)
  return { there: !!el, first: !!el && next === el, gap: el ? el.getBoundingClientRect().top - foot(top) : null }
}, sel)
for (const [name, w, h] of [['desktop', 1440, 900], ['phone 402', 402, 874]] as const) {
  test(`D3004 at ${name}: "People · n" first under the top row stands 18px under it (U5 B1)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.fill('#accFind', 'hunter')
    await page.waitForSelector('#accList [data-person="prowler"]')
    const g = await firstUnderTop(page, '#admUsers > .od-head')
    expect(g.first, '"People · n" the first line under the top row').toBe(true)
    expect(Math.abs((g.gap ?? 0) - 18), `gap ${g.gap}`).toBeLessThanOrEqual(0.5)
  })
  test(`D3004 at ${name}: "From other squadrons" first under the top row stands 18px under it (U5 B1)`, async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 864 })
    await login(page)
    await page.locator('#sqnMenuBtn:visible').first().click()
    await page.locator('#sqnMenu .sqm-row', { hasText: '149' }).first().click()
    await page.setViewportSize({ width: w, height: h })
    await users(page)
    await page.fill('#accFind', 'saber')
    await page.waitForSelector('[data-testid="acc-others"] [data-person="stiff"]')
    const g = await firstUnderTop(page, '#admUsers > [data-testid="acc-others"]')
    expect(g.first, '"From other squadrons" the first line under the top row').toBe(true)
    expect(Math.abs((g.gap ?? 0) - 18), `gap ${g.gap}`).toBeLessThanOrEqual(0.5)
  })
  /* …and the Archived fold (the orchestrator's read of B1, 1 Dec 26: one gap whatever line stands first — it stood at the
     top row's own 12). Saber archives Hex (142's member — the seed's `rocky`, sign-in "hex"), as [ONE-DOOR] does; then
     "hex", which no other callsign, sign-in or request holds (only Hex's callsign and his own sign-in), matches him alone:
     nobody waiting, People's list empty and drawn as nothing, no block, no squadron fold — "▾ Archived · 1" stands first. */
  test(`D3004 at ${name}: the Archived fold first under the top row stands 18px under it (U5 B1)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.locator('#accList [data-person="rocky"] .acc-tap').click()
    await page.click('#accEdArchive')
    await expect(page.locator('#accList [data-person="rocky"]')).toHaveCount(0)
    await page.fill('#accFind', 'hex')
    await page.waitForSelector('#accArchList [data-person="rocky"]')
    const g = await firstUnderTop(page, '#admUsers > #accArchived')
    expect(g.first, 'the Archived fold the first line under the top row').toBe(true)
    expect(Math.abs((g.gap ?? 0) - 18), `gap ${g.gap}`).toBeLessThanOrEqual(0.5)
  })
  /* …and Outgoing and Incoming (S2's step U5, Pass C — his D3081: a man coming or going stands there alone, so a search
     for him alone puts his group first). The clock fixed at 27 Sep 26, as [ONE-DOOR] fixes it, so a date in October is
     still to come. Incoming: Saber (master admin) archives Hex (142's member, the seed's `rocky`) and restores him with a
     post-in of 19 Oct, as [ONE-DOOR] does; "hex" is his alone (above). Outgoing: Saber posts Cinch (142's pilot, the seed's
     `snap`) out from 19 Oct through the Leave War's own posting sheet, as the posting sheet's own test does (overseas, the
     sheet's first choice); "cinch" is his callsign alone — no other callsign, sign-in or request on 142 holds it. Each 18px
     from the top row's foot, as the three above. */
  const SEP27 = new Date(2026, 8, 27, 9, 0, 0)
  test(`D3004 at ${name}: "Incoming" first under the top row stands 18px under it (U5 C)`, async ({ page }) => {
    await page.clock.setFixedTime(SEP27)
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.locator('#accList [data-person="rocky"] .acc-tap').click()
    await page.click('#accEdArchive')
    await expect(page.locator('#accList [data-person="rocky"]')).toHaveCount(0)
    await page.click('#accArchToggle')
    await page.locator('#accArchList [data-person="rocky"] .acc-tap').click()
    await pickDate(page, '#accArPostIn', '2026-10-19')
    await page.click('#accArRestore')
    await page.fill('#accFind', 'hex')
    await page.waitForSelector('[data-testid="acc-incoming"] [data-person="rocky"]')
    const g = await firstUnderTop(page, '#admUsers > [data-testid="acc-incoming"]')
    expect(g.first, '"Incoming" the first line under the top row').toBe(true)
    expect(Math.abs((g.gap ?? 0) - 18), `gap ${g.gap}`).toBeLessThanOrEqual(0.5)
  })
  test(`D3004 at ${name}: "Outgoing" first under the top row stands 18px under it (U5 C)`, async ({ page }) => {
    await page.clock.setFixedTime(SEP27)
    await page.setViewportSize({ width: 1440, height: 900 })
    await openLeaveWar(page, 'a')
    await page.locator('[data-testid="month-OCT"]').click()
    const cell = page.locator('[data-testid="cell-snap-2026-10-19"]')
    await cell.scrollIntoViewIfNeeded()
    await cell.click()
    await pressMore(page, 'bid-postout')
    await page.getByTestId('po-confirm').click()
    await expect(cell).toHaveClass(/gone/)
    await page.setViewportSize({ width: w, height: h })
    await users(page)
    await page.fill('#accFind', 'cinch')
    await page.waitForSelector('[data-testid="acc-outgoing"] [data-person="snap"]')
    const g = await firstUnderTop(page, '#admUsers > [data-testid="acc-outgoing"]')
    expect(g.first, '"Outgoing" the first line under the top row').toBe(true)
    expect(Math.abs((g.gap ?? 0) - 18), `gap ${g.gap}`).toBeLessThanOrEqual(0.5)
  })
  /* …and a squadron heading (U5 fix round 1 — walkers E and P: "▾ 142 · 61 people" on 149's page for "outlaw", "▾ 149 · 10
     people" on 142's for "rav", each 12px under the top row, the fold's own margin). A search matching only another
     squadron's man who holds nothing of the page's squadron puts his squadron's heading first: nobody waiting, People's
     list empty and drawn as nothing, no Archived, Outgoing, Incoming or block, no rule. Saber (master admin, home 142) on
     142's page: "rav" is Raven (149's WSO) alone — no callsign, sign-in or request on 142 holds it, and Raven holds
     nothing of 142. The heading's button stands 18px under the top row, as every first line does. Seen failing first
     (12) on U5's code. */
  test(`D3004 at ${name}: a squadron's heading first under the top row stands 18px under it (U5 fix round 1)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.fill('#accFind', 'rav')
    await page.waitForSelector('[data-testid="acc-folds"] .acc-row[data-person="rav9"]')
    const g = await firstUnderTop(page, '#admUsers > [data-testid="acc-folds"]')
    const btn = await page.evaluate(() => {
      /* (U6 — D2652 way A, Pass C1: the top row's foot is its children's outer edge — on a phone it is no box of its own) */
      const foot = (e: Element): number => getComputedStyle(e).display === 'contents' ? Math.max(...[...e.children].map(foot)) : e.getBoundingClientRect().bottom
      const top = document.querySelector<HTMLElement>('#admUsers > .od-top')!
      const b = document.querySelector<HTMLElement>('[data-testid="acc-folds"] [data-fold]')!
      return { words: (b.textContent ?? '').trim(), gap: b.getBoundingClientRect().top - foot(top) }
    })
    expect(g.first, 'the squadron heading the first line under the top row').toBe(true)
    expect(btn.words).toMatch(/^▾ 149 · /)
    expect(Math.abs(btn.gap - 18), `gap ${btn.gap}`).toBeLessThanOrEqual(0.5)
  })
}

/* [MSQ-S2-FILTER-CLIPPED] (found by D3004's walk, F1, 1 Dec 26): with "Nobody matches." alone the Users card is short, and
   the card's frame — which hides what sticks out so its corners stay round — cut the open Filter panel off after "Seat",
   its other ticks out of reach. Every tick and "Clear all" must be the thing under its own centre, on a desktop and his
   iPhone's width alike. */
for (const [name, w, h] of [['desktop', 1440, 900], ['phone 402', 402, 874]] as const) {
  test(`[MSQ-S2-FILTER-CLIPPED] at ${name}: on a short page every Filter tick and "Clear all" can be pressed`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.fill('#accFind', 'zzqq')
    await page.waitForSelector('#admUsers > #accNoMatch')
    await page.locator('#accFilter').click()
    await page.waitForSelector('#accFilterPanel')
    const hidden = await page.evaluate(() => {
      const out: string[] = []
      for (const b of document.querySelectorAll<HTMLElement>('#accFilterPanel [data-ftick], #accFilterClear')) {
        /* no scrollIntoView: inside the card's hiding frame it would scroll the card itself, which no person can do,
           and so hide the fault (the first draft of this test passed on the cut-off panel) */
        const r = b.getBoundingClientRect()
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        if (!at || !b.contains(at)) out.push(b.getAttribute('data-ftick') || b.id)
      }
      return out
    })
    expect(hidden).toEqual([])
    /* and a press where the last tick is drawn lands on it: it lights (a mouse at its place, never Playwright's own
       click, which would scroll the card to reach it) */
    const last = page.locator('#accFilterPanel [data-ftick]').last()
    const r = (await last.boundingBox())!
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2)
    await expect(last).toHaveAttribute('aria-pressed', 'true')
  })
}

/* A QUICK SECOND PRESS ON THE OPENED ROW'S BUTTONS OPENS NOBODY ELSE'S (the walk of 28 Dec 26, lead 5; his design lesson 51; ui/UsersPanel.tsx
   `pressClose`): Save, Suspend or Cancel closes the row, the list moves up, and the second half of the same double press fell on the row now under
   the finger, which opened. Only a browser moves the list, so the row that came there is read off the screen. */
const openRows = (page: Page) => page.locator('#page-admin .acc-row.od-row-on').count()
const manAt = (page: Page, x: number, y: number) => page.evaluate(([a, b]) =>
  document.elementFromPoint(a!, b!)?.closest('#page-admin .acc-tap')?.closest<HTMLElement>('.acc-row')?.dataset.person ?? null, [x, y])
for (const [w, h, tag] of [[1536, 864, 'desktop'], [402, 874, 'phone']] as const) {
  for (const [id, word] of [['accEdSave', 'Save'], ['accEdOnOff', 'Suspend']] as const) {
    test(`"${word}" pressed twice quickly on Admin → Users closes his row and opens nobody else's (${tag})`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h })
      await login(page)
      await users(page)
      await page.locator('#accList [data-person="bane"] .acc-tap').click()
      const at = await page.locator(`#${id}`).evaluate(e => {
        e.scrollIntoView({ block: 'center' })
        const r = e.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })
      await page.mouse.click(at.x, at.y, { clickCount: 2 })
      await expect(page.locator('#accList [data-person="bane"].od-row-on')).toHaveCount(0)
      const came = await manAt(page, at.x, at.y)
      expect(came, 'another man came under the finger').not.toBeNull()
      expect(came).not.toBe('bane')
      expect(await openRows(page), 'and his row is not opened').toBe(0)
      /* half a second on, a press there is an ordinary one */
      await page.waitForTimeout(700)
      await page.mouse.click(at.x, at.y)
      await expect(page.locator(`#page-admin .acc-row.od-row-on[data-person="${came}"]`)).toHaveCount(1)
    })
  }
}

/* AN UNDO OR REDO OF A CHANGE MADE HERE BRINGS THE MAN IT CHANGED ON SCREEN (his D672; the walk of 28 Dec 26, lead 21): the last man of the list
   given a sign-in, then Undo pressed on Edit Schedule: Users opens at his row, ringed, where it opened at its top. Pressed on Users with the list at
   its top: another man's open row stays open, and the page only scrolls, his row whole between the pinned rows and the foot; with him in view it
   does not move by a pixel. */
for (const [w, h, tag] of [[1536, 864, 'desktop'], [402, 874, 'phone']] as const) {
  test(`D672: an Undo or Redo of a sign-in brings its man on screen, from another page and on Users itself (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    const last = page.locator('#accList .acc-row').last()
    const pid = await last.getAttribute('data-person')
    await last.locator('.acc-tap').click()
    await page.fill('#accGiveName', 'last.man@mail')
    await page.click('#accGive')
    const his = page.locator(`#accList .acc-row[data-person="${pid}"]`)
    await expect(his.locator('.acc-sub')).toContainText('last.man@mail')
    /* where his row stands: whole on screen, clear of what is pinned over the list */
    const inSight = () => his.evaluate(r => {
      const b = r.getBoundingClientRect(), pin = document.querySelector('#accTop input')!.getBoundingClientRect()
      return b.bottom <= window.innerHeight + 1 && b.top >= pin.bottom - 1
    })
    const pair = (word: string) => page.locator(`.topbar button[aria-label="${word}"]`).click()

    await page.evaluate(() => (window as any).go('editsched'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'editsched')
    await pair('Undo')
    await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
    await expect(his).toHaveClass(/acc-ring/)
    await expect(his.locator('.acc-sub')).toContainText('no sign-in')
    expect(await inSight(), 'from another page').toBe(true)

    /* on Users itself: the list at its top, the second man's row open */
    const open = page.locator('#accList .acc-row').nth(1)
    await page.evaluate(() => window.scrollTo(0, 0))
    await open.locator('.acc-tap').click()
    await expect(page.locator('#page-admin .acc-row.od-row-on')).toHaveCount(1)
    await page.evaluate(() => window.scrollTo(0, 0))
    expect(await inSight(), 'premise: out of sight').toBe(false)
    await pair('Redo')
    await expect(his.locator('.acc-sub')).toContainText('last.man@mail')
    await expect.poll(inSight, { message: 'on Users itself' }).toBe(true)
    await expect(page.locator('#page-admin .acc-row.od-row-on')).toHaveCount(1)
    await expect(page.locator('#page-admin .acc-row.acc-ring')).toHaveCount(0)

    /* and with him in view: not a pixel */
    const y = await page.evaluate(() => window.scrollY)
    await pair('Undo')
    await expect(his.locator('.acc-sub')).toContainText('no sign-in')
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => window.scrollY)).toBe(y)
  })
}

/* …AND THE SAME IN "WAITING FOR ACCESS" AND ON AN ARCHIVED MAN (chat 644, 29 Dec 26): Refuse pressed twice quickly refuses one person, though the
   next request's Refuse comes under the finger; "Save name" twice saves the name and leaves Delete, which takes its place, unasked. */
async function asksForAccess(page: Page, cs: string) {
  await page.goto('/'); await page.waitForSelector('#luser')
  await page.fill('#luser', `${cs.toLowerCase()}@mail`); await page.fill('#lpass', 'x')
  await page.click('#loginForm button[type=submit]'); await page.waitForSelector('#accessRequest')
  await page.selectOption('#accSqn', { label: '142' })
  await page.fill('#accCs', cs); await page.selectOption('#accSeat', 'RCP'); await page.selectOption('#accCat', 'C')
  await page.click('#accSend'); await page.waitForSelector('#accessWaiting')
  await page.click('#accOut'); await page.waitForSelector('#luser')
}
const middleOf = (page: Page, sel: string) => page.locator(sel).first().evaluate(e => {
  e.scrollIntoView({ block: 'center' })
  const r = e.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
})
const pressedAt = (page: Page, x: number, y: number, sel: string) => page.evaluate(([a, b, q]) =>
  !!document.elementFromPoint(a as number, b as number)?.closest(q as string), [x, y, sel])
for (const [w, h, tag] of [[1536, 864, 'desktop'], [402, 874, 'phone']] as const) {
  test(`"Refuse" pressed twice quickly refuses one person, not the next (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    for (const cs of ['Fitter', 'Fetter', 'Futter']) await asksForAccess(page, cs)
    await login(page)
    await users(page)
    await expect(page.locator('#admWaiting [data-req]')).toHaveCount(3)
    const at = await middleOf(page, '#admWaiting [data-decline]')
    await page.mouse.click(at.x, at.y, { clickCount: 2 })
    await expect(page.locator('#admWaiting [data-req]')).toHaveCount(2)
    expect(await pressedAt(page, at.x, at.y, '#admWaiting [data-decline]'), 'the next Refuse came under the finger').toBe(true)
    await page.waitForTimeout(700)
    await page.mouse.click(at.x, at.y)
    await expect(page.locator('#admWaiting [data-req]')).toHaveCount(1)
  })
  test(`"Save name" pressed twice quickly on an archived man does not arm Delete (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.locator('#accList [data-person="rocky"] .acc-tap').click()
    await page.click('#accEdArchive')
    await page.click('#accArchToggle')
    await page.locator('#accArchList [data-person="rocky"] .acc-tap').click()
    await page.fill('#accArCs', 'Hx')
    /* (its left end: "Restore as Hx" is "Restore" again too, so the buttons come left with it; and the page off its foot, where a shorter row
       would move it) */
    const at = await page.locator('#accArSave').evaluate(e => {
      e.scrollIntoView({ block: 'center' })
      window.scrollBy(0, -150)
      const r = e.getBoundingClientRect()
      return { x: r.left + 6, y: r.top + r.height / 2 }
    })
    await page.mouse.click(at.x, at.y, { clickCount: 2 })
    await expect(page.locator('#accArSave')).toHaveCount(0)
    expect(await pressedAt(page, at.x, at.y, '#accArDel'), 'Delete came under the finger').toBe(true)
    await expect(page.locator('#accArDel')).toHaveText('Delete')
  })
  test(`a squadron's heading folded at the page's foot, pressed twice quickly, opens nobody's row (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.click('[data-fold="u149"]')
    const at = await page.locator('[data-fold="u149"]').evaluate(e => {
      window.scrollTo(0, document.documentElement.scrollHeight)
      if (e.getBoundingClientRect().top < 160) e.scrollIntoView({ block: 'center' })
      const r = e.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    })
    await page.mouse.click(at.x, at.y, { clickCount: 2 })
    await expect(page.locator('[data-fold="u149"]')).toHaveAttribute('aria-expanded', 'false')
    expect(await pressedAt(page, at.x, at.y, '.acc-tap'), 'a name came under the finger').toBe(true)
    await expect(page.locator('.acc-edit')).toHaveCount(0)
  })
}

/* …and "What each role allows", folded near the foot of the page: the shorter page brought his own name under the finger, and the second press
   closed his row */
test('"What each role allows" pressed twice quickly does not close the row whose name comes under the finger', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await users(page)
  await page.fill('#accFind', 'ranger')
  await page.locator('#accList [data-person="bane"] .acc-tap').click()
  const fold = page.locator('.acc-edit summary')
  await fold.click()
  /* where his name stands once it is folded and the page is at its foot; then the heading brought to that very place */
  const at = await fold.evaluate(e => {
    const d = e.parentElement as HTMLDetailsElement, foot = () => window.scrollTo(0, document.documentElement.scrollHeight)
    d.open = false; foot()
    const n = document.querySelector('.acc-row.od-row-on .acc-tap')!.getBoundingClientRect(), y = n.top + n.height / 2
    d.open = true; foot()
    const r = e.getBoundingClientRect()
    window.scrollBy(0, r.top + r.height / 2 - y)
    return { x: r.left + 40, y }
  })
  expect(await pressedAt(page, at.x, at.y, '.acc-edit summary'), 'premise: the heading there').toBe(true)
  await page.mouse.click(at.x, at.y, { clickCount: 2 })
  await expect(page.locator('#page-admin .acc-row.od-row-on')).toHaveCount(1)
  expect(await page.locator('details.acc-roles').evaluate(e => (e as HTMLDetailsElement).open)).toBe(false)
  expect(await pressedAt(page, at.x, at.y, '.acc-tap'), 'his name came under the finger').toBe(true)
})

/* WHAT STOOD BESIDE THE FIRST PRESS, UNMOVED, IS PRESSED AS EVER (the code read of 29 Dec 26; ui/stoodthere.ts), in the places the browser gives */
test('a quick press on the control beside the first, which has not moved, is heard: "Cancel" by "Add person", a jump by a jump, a name by a name', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await users(page)
  /* two presses at once, one on each side of the edge the two controls face each other over */
  const twoPresses = async (first: string, second: string, side: 'right' | 'below' | 'above') => {
    const [a, b] = [(await page.locator(first).first().boundingBox())!, (await page.locator(second).first().boundingBox())!]
    const at = side === 'right' ? [[a.x + a.width - 4, a.y + a.height / 2], [b.x + 4, a.y + a.height / 2]]
      : side === 'below' ? [[a.x + 60, a.y + a.height - 3], [a.x + 60, b.y + 3]] : [[a.x + 60, a.y + 1], [a.x + 60, b.y + b.height - 1]]
    expect(Math.abs(at[1]![0]! - at[0]![0]!) + Math.abs(at[1]![1]! - at[0]![1]!), 'premise: as near as the two halves of a double press').toBeLessThan(24)
    await page.mouse.click(at[0]![0]!, at[0]![1]!); await page.mouse.click(at[1]![0]!, at[1]![1]!)
  }
  await page.click('#accAddOpen')
  await page.fill('#accAddCs', 'Nova'); await page.selectOption('#accAddSeat', 'RCP'); await page.selectOption('#accAddCat', 'C')
  await twoPresses('#accAdd', '#accAddCancel', 'right')
  await expect(page.locator('#accList .acc-name', { hasText: 'Nova' })).toHaveCount(1)
  await expect(page.locator('#accAddBlock')).toHaveCount(0)
  await page.waitForTimeout(700)

  await page.evaluate(() => { (window as any).__jumps = []; document.addEventListener('click', e => { const j = (e.target as Element).closest<HTMLElement>('[data-jump]'); if (j) (window as any).__jumps.push(j.dataset.jump) }, true) })
  await twoPresses('.adm-jump[data-jump="people"]', '.adm-jump[data-jump="others"]', 'below')
  expect(await page.evaluate(() => (window as any).__jumps)).toEqual(['people', 'others'])
  await page.waitForTimeout(1200)

  await page.evaluate(() => window.scrollTo(0, 0))
  const [upper, lower] = await page.locator('#accList .acc-row').evaluateAll(r => [2, 3].map(i => (r[i] as HTMLElement).dataset.person!))
  const tap = (pid: string) => `#accList .acc-row[data-person="${pid}"] .acc-tap`
  await page.click(tap(lower!))
  await expect(page.locator('#accList .od-row-on')).toHaveAttribute('data-person', lower!)
  await page.waitForTimeout(700)
  await twoPresses(tap(lower!), tap(upper!), 'above')
  await expect(page.locator('#accList .od-row-on')).toHaveAttribute('data-person', upper!)
})

/* A PRESS BESIDE "DISCARD WHAT YOU TYPED?" DOES NOTHING (his D4942; [FIRST-ADMIN-WALK-LEADS] (45)): such a press was Keep editing and brought his row back into
   sight, and the next fell on the "Suspend" it had moved there, a third on "Delete". Now the question stays and the page stands still (ui/AskCard.tsx `stays`; the
   rest: ui/askcard-off-press-moves.test.tsx) */
for (const [w, h, tag] of [[1536, 864, 'desktop'], [402, 874, 'phone']] as const) {
  test(`presses beside "Discard what you typed?" do nothing: it stays, the page stands still, nobody is suspended, archived or deleted (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    const row = '#accList .acc-row[data-person="bane"]', card = page.getByTestId('discard-card'), stay = page.getByTestId('discard-stay')
    await page.locator(`${row} .acc-tap`).click()
    await page.selectOption('#accEdRole', 'admin'); await page.locator('[aria-label="Access to 149"] [data-line="view"]').click()
    const raise = async () => {
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300)
      const at = await page.locator('#accList .acc-tap').evaluateAll(els => { const b = els.map(x => x.getBoundingClientRect()).find(r => r.top > innerHeight / 2)!; return [b.left + 40, b.top + b.height / 2] })
      await page.mouse.click(at[0]!, at[1]!); await expect(card).toBeVisible(); await page.waitForTimeout(600)
    }
    const asHeWas = async () => {
      await expect(page.locator(`${row} #accEdSave`), 'his row open').toHaveCount(1)
      await expect(page.locator('#accEdOnOff')).toHaveText('Suspend'); await expect(page.locator('#accEdDel')).not.toContainText('again')
      await expect(page.locator('#accEdRole')).toHaveValue('admin')
    }
    /* where his own buttons come once "Keep editing" is pressed */
    await raise(); await stay.click(); await expect(card).toHaveCount(0); await page.waitForTimeout(600)
    const spots: [string, number, number][] = []
    for (const sel of ['#accEdOnOff', '#accEdArchive', '#accEdDel']) { const b = (await page.locator(sel).boundingBox())!; expect(b.y + b.height / 2, `premise: ${sel} in sight once his row is back`).toBeLessThan(h); spots.push([sel, b.x + b.width / 2, b.y + b.height / 2]) }
    await raise()
    const y0 = await page.evaluate(() => scrollY)
    for (const [sel, x, y] of spots) {
      expect(await page.evaluate(([px, py]) => !!document.elementFromPoint(px!, py!)?.closest('[data-testid="discard-card"]'), [x, y]), `premise: ${sel}'s place is beside the card`).toBe(false)
      for (const [step, gap] of [[0, 80], [16, 80], [30, 80], [0, 700]] as const) for (let k = 0; k < 3; k++) { await page.mouse.click(x + (k - 1) * step, y); await page.waitForTimeout(gap) }
      await expect(card).toBeVisible(); await expect(stay, 'the keys stay on its safe answer').toBeFocused()
      expect(await page.evaluate(() => scrollY), 'the page stands still').toBe(y0)
    }
    await asHeWas()
    await stay.click(); await expect(card).toHaveCount(0); await expect(page.locator('#accEdSave')).toBeInViewport(); await asHeWas()
    await page.waitForTimeout(700)
    /* the question asked with "Suspend" in plain view: pressed itself, three times quickly */
    await page.locator(row).evaluate(r => window.scrollBy(0, r.getBoundingClientRect().top - 260)); await page.waitForTimeout(300)
    const near = await page.locator('#accList .acc-row:not(.od-row-on) .acc-tap').evaluateAll(els => { const on = document.querySelector('#accEdOnOff')!.getBoundingClientRect(); const b = els.map(x => x.getBoundingClientRect()).filter(r => r.top > 150 && r.bottom < innerHeight - 20 && Math.abs(r.top - on.top) > 30).sort((p, q) => +(q.top > on.top) - +(p.top > on.top)).at(0); return b ? [b.left + 40, b.top + b.height / 2] : null })
    expect(near, 'premise: another name in sight, clear of his row').not.toBeNull()
    await page.mouse.click(near![0]!, near![1]!); await expect(card).toBeVisible(); await page.waitForTimeout(600)
    const b = (await page.locator('#accEdOnOff').boundingBox())!, free = await page.evaluate(([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('#accEdOnOff'), [b.x + b.width / 2, b.y + b.height / 2])
    expect(free, 'premise: "Suspend" is in plain view, beside the question').toBe(true)
    for (let k = 0; k < 3; k++) { await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(80) }
    await expect(card).toBeVisible(); await asHeWas()
    await page.keyboard.press('Escape'); await expect(card).toHaveCount(0); await asHeWas()
  })
}

/* D672'S READING 6 — "in view" is WHOLLY on screen — on Users itself; a refused request put back; an archived man's name (chat 644, 29 Dec 26) */
const topBar = (page: Page, word: string) => page.locator(`.topbar button[aria-label="${word}"]`).click()
const wholeOn = (page: Page, sel: string) => page.locator(sel).first().evaluate(r => {
  const b = r.getBoundingClientRect(), pin = document.querySelector('#accTop input')!.getBoundingClientRect()
  return b.bottom <= window.innerHeight + 1 && b.top >= Math.max(pin.bottom, document.querySelector('.topbar')!.getBoundingClientRect().bottom) - 1
})
for (const [w, h, tag] of [[1536, 864, 'desktop'], [402, 874, 'phone']] as const) {
  test(`D672: the changed man half hidden at the foot is brought wholly on screen, by the least movement (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    const last = page.locator('#accList .acc-row').last(), pid = await last.getAttribute('data-person')
    await last.locator('.acc-tap').click()
    await page.fill('#accGiveName', 'last.man@mail')
    await page.click('#accGive')
    const his = `#accList .acc-row[data-person="${pid}"]`
    await expect(page.locator(his + ' .acc-sub')).toContainText('last.man@mail')
    /* half his row under the foot */
    await page.evaluate(q => { const b = document.querySelector(q)!.getBoundingClientRect(); window.scrollBy(0, b.top + b.height / 2 - window.innerHeight) }, his)
    expect(await wholeOn(page, his), 'premise: half hidden').toBe(false)
    const y = await page.evaluate(() => window.scrollY), tall = await page.locator(his).evaluate(e => e.getBoundingClientRect().height)
    await topBar(page, 'Undo')
    await expect(page.locator(his + ' .acc-sub')).toContainText('no sign-in')
    await expect.poll(() => wholeOn(page, his)).toBe(true)
    const moved = await page.evaluate(() => window.scrollY) - y
    expect(moved).toBeGreaterThan(0)
    expect(moved, 'no further than it takes').toBeLessThanOrEqual(tall)
  })
  test(`D672: a refused request put back out of sight is brought on screen; its Redo moves nothing (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await asksForAccess(page, 'Fitter')
    await login(page)
    await users(page)
    await page.click('#admWaiting [data-decline]')
    await expect(page.locator('#admWaiting')).toHaveCount(0)
    await page.evaluate(() => window.scrollTo(0, 1500))
    await topBar(page, 'Undo')
    const his = '#admWaiting [data-req]'
    await expect(page.locator(his)).toHaveCount(1)
    await expect.poll(() => wholeOn(page, his)).toBe(true)
    await expect(page.locator('#page-admin .acc-ring')).toHaveCount(0)
    /* wholly on screen: the Redo, and the Undo after it, leave the page where it is */
    const y = await page.evaluate(() => window.scrollY)
    await topBar(page, 'Redo')
    await expect(page.locator(his)).toHaveCount(0)
    await topBar(page, 'Undo')
    await expect(page.locator(his)).toHaveCount(1)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.scrollY)).toBe(y)
  })
  test(`D672: an archived man's name taken back lands at his row in the Archived list, not on Quals (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    await page.locator('#accList [data-person="rocky"] .acc-tap').click()
    await page.click('#accEdArchive')
    await page.click('#accArchToggle')
    await page.locator('#accArchList [data-person="rocky"] .acc-tap').click()
    await page.fill('#accArCs', 'Hx')
    await page.click('#accArSave')
    const his = '#accArchList .acc-row[data-person="rocky"]'
    await expect(page.locator(his + ' .acc-name')).toHaveText('Hx')
    /* pressed on Users itself, the list at its top */
    await page.evaluate(() => window.scrollTo(0, 0))
    await topBar(page, 'Undo')
    await page.waitForFunction(() => !document.querySelector('#accArchList .acc-row[data-person="rocky"] .acc-name')?.textContent?.includes('Hx'))
    expect(await page.evaluate(() => (window as any).CURPAGE)).toBe('admin')
    await expect.poll(() => wholeOn(page, his)).toBe(true)
    await expect(page.locator('#page-admin .acc-ring')).toHaveCount(0)
    /* …and from another page */
    await page.evaluate(() => (window as any).go('editsched'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'editsched')
    await topBar(page, 'Redo')
    await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
    await expect(page.locator(his)).toHaveClass(/acc-ring/)
    await expect(page.locator(his + ' .acc-name')).toHaveText('Hx')
    expect(await wholeOn(page, his)).toBe(true)
  })
}
/* THE FILTER'S OPEN PANEL SHUT BY A PRESS THAT SENDS NO CLICK (29 Dec 26, D4597): his own greyed name just under the panel's foot pressed, then quickly the
   name above it that the panel covered: not opened; the same press made slowly opens it. jsdom has no layout: here the names stand where they stand
   (ui/stoodthere.ts; the rest: ui/users-filter-closing.test.tsx) */
for (const [w, h, tag] of [[1536, 864, 'desktop'], [402, 874, 'phone']] as const) {
  test(`Admin → Users: a greyed name beside the Filter's open panel, then quickly the name it covered: not opened (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await login(page)
    await users(page)
    /* the panel's foot brought to 1 px above his greyed name; a press on that name, and one 3 px inside the foot of the name above */
    const spots = async () => {
      await page.evaluate(() => [...document.querySelectorAll<HTMLButtonElement>('#accList .acc-tap')].find(b => b.disabled)!.scrollIntoView({ block: 'center' }))
      await page.click('#accFilter')
      await page.waitForSelector('#accFilterPanel')
      const read = () => page.evaluate(() => {
        const all = [...document.querySelectorAll<HTMLButtonElement>('#accList .acc-tap')], i = all.findIndex(b => b.disabled)
        const p = document.querySelector('#accFilterPanel')!.getBoundingClientRect(), a = all[i]!.getBoundingClientRect(), b = all[i - 1]!.getBoundingClientRect()
        const s = { off: a.top - p.bottom, x: Math.max(p.left, b.left) + 30, y1: a.top + 2, y2: b.bottom - 3 }
        return { ...s, covered: !!document.elementFromPoint(s.x, s.y2)?.closest('#accFilterPanel') }
      })
      await expect.poll(async () => { const s = await read(); if (Math.abs(s.off - 1) > 1) await page.evaluate(d => window.scrollBy(0, d), s.off - 1); return Math.abs((await read()).off - 1) <= 1 }).toBe(true)
      const s = await read()
      expect(s.covered, 'premise: behind the panel').toBe(true)
      expect(s.y1 - s.y2, 'premise: near enough to be one double press').toBeLessThan(24)
      return s
    }
    const open = page.locator('#page-admin .acc-row.od-row-on')
    let s = await spots()
    await page.mouse.click(s.x, s.y1); await page.mouse.click(s.x, s.y2)
    await expect(page.locator('#accFilterPanel')).toHaveCount(0)
    await page.waitForTimeout(700)
    await expect(open).toHaveCount(0)
    s = await spots()
    await page.mouse.click(s.x, s.y1); await page.waitForTimeout(700); await page.mouse.click(s.x, s.y2)
    await expect(open).toHaveCount(1)
    /* HIS D4812 (30 Dec 26): the panel open, a press beside it only closes it, the top bar too (once alone: `nothing` came of it); the same spot
       pressed again at once presses nothing, and half a second on it is his own */
    const beside = async (sel: string, nothing: () => Promise<void>) => {
      const b = (await page.locator(sel).boundingBox())!, at = [b.x + 12, b.y + b.height / 2] as const
      for (const times of [1, 2]) {
        await page.click('#accFilter'); await page.waitForSelector('#accFilterPanel')
        for (let i = 0; i < times; i++) await page.mouse.click(...at)
        await expect(page.locator('#accFilterPanel')).toHaveCount(0)
        await page.waitForTimeout(700); await nothing()
      }
      return at
    }
    await page.evaluate(() => { document.querySelector<HTMLElement>('#accEdCancel')?.click(); window.scrollTo(0, 0) }); await page.waitForTimeout(700)
    const keys = () => page.evaluate(() => document.activeElement?.id)
    const find = await beside('#accFind', async () => { expect(await keys(), 'the search box takes no keys').not.toBe('accFind') })
    await page.mouse.click(...find); expect(await keys(), 'pressed itself, it does').toBe('accFind')
    await page.waitForTimeout(700)
    const list = page.locator('[data-testid="bell-list"]')
    const bell = await beside('#notifyBell', () => expect(list, 'the bell, in the top bar').toHaveCount(0))
    await page.mouse.click(...bell); await expect(list).toHaveCount(1)
  })
}
