/* THE AMENDMENT BATCH'S GEOMETRY (25 Sep 26, D112) — what only a real browser can read back.

   A CHANGED PUCK GETS A TAG, NEVER A RING (owner, D92 + D93, AM19). The AL-coloured ring round a published puck, and
   the dotted outline round a waiting one, sat on the very edge the warning rings use — measured on 24 Sep 26, the
   published ring out-ranked the thin amber, grey and red rings and hid them. The contract now: a puck's edge is
   EXACTLY what it would be with no amendment mark at all; the amendment is a tag in the seat's corner (solid once
   out, hollow and dotted while waiting). So this compares every changed puck's computed ring (box-shadow, outline)
   with the same puck's ring once the seat's amendment attributes are taken off — they must be identical — on the
   edit week and the board, a published change and a waiting one alike. jsdom paints nothing, so it lives here. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test, expect, type Page } from '@playwright/test'
import { login, go } from './app'

const RING = (el: Element) => { const s = getComputedStyle(el); return [s.boxShadow, s.outlineStyle, s.outlineWidth, s.outlineColor, s.outlineOffset].join(' | ') }

async function amendMonday(page: Page) {
  await page.evaluate(() => {
    const w = window as any
    const sign = () => { const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
    sign(); w.setDayApproved(0, true)
    const seats = [...document.querySelectorAll('#eWeek .day[data-day="0"] .seat[data-slot]')]
      .map(e => (e as HTMLElement).dataset.slot!).filter(k => /^\d+\.\d+\.\d+\.\d+\.p$/.test(k) && w.slotVal(k))
    const other = (k: string) => ['bane', 'stiff', 'pump', 'ignite', 'wolf'].find(p => p !== w.slotVal(k))
    /* two published changes (AL1), then two changes waiting (AL2) */
    w.setSlotVal(seats[0], other(seats[0])); w.setSlotVal(seats[1], other(seats[1])); w.afterSchedMutate()
    sign(); w.publishALDay(0)
    w.setSlotVal(seats[2], other(seats[2])); w.setSlotVal(seats[3], other(seats[3])); w.afterSchedMutate()
  })
  await page.waitForTimeout(500)
}

/* every changed seat in `root`: its puck's ring with the mark on, and with the mark's attributes lifted off */
async function rings(page: Page, root: string) {
  return page.evaluate(({ root, RINGsrc }) => {
    const RING = new Function('el', `return (${RINGsrc})(el)`) as (el: Element) => string
    return [...document.querySelectorAll(`${root} .seat[data-alc], ${root} .seat[data-aln]`)].map(seat => {
      const pk = seat.querySelector('.puck')!, attrs = ['data-alc', 'data-aln', 'data-alp'].map(a => [a, seat.getAttribute(a)] as const)
      const tag = getComputedStyle(seat, '::after').content
      const on = RING(pk)
      attrs.forEach(([a, v]) => { if (v != null) seat.removeAttribute(a) })
      const off = RING(pk)
      attrs.forEach(([a, v]) => { if (v != null) seat.setAttribute(a, v) })
      return { slot: (seat as HTMLElement).dataset.slot, kind: attrs[0][1] != null ? 'published' : 'waiting', tag, on, off }
    })
  }, { root, RINGsrc: RING.toString() })
}

for (const vp of [{ label: 'desktop', width: 1440, height: 900 }, { label: 'phone', width: 390, height: 844 }]) {
  test(`${vp.label}: a changed puck wears its corner mark and its edge is untouched — week and board (D92, D93, AM19)`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height })
    await login(page)
    await go(page, 'editsched')
    await amendMonday(page)
    for (const [where, root] of [['the edit week', '#eWeek'], ['the board', '#schedBoard']] as const) {
      if (root === '#schedBoard') { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
      const r = await rings(page, root)
      expect(r.filter(x => x.kind === 'published').length, `${where}: published changes are marked`).toBeGreaterThan(0)
      expect(r.filter(x => x.kind === 'waiting').length, `${where}: waiting changes are marked`).toBeGreaterThan(0)
      for (const x of r) {
        expect(x.on, `${where} ${x.slot} (${x.kind}): the mark adds nothing to the puck's edge`).toBe(x.off)
        /* [AL-LOOK] step 4 (D2619): the newest and the waiting say their number alone — "1", "2", never "AL1"; D3066: its
           spoken text is empty (the `/ ""`), the seat's hidden words saying "changed in AL1" in its place */
        expect(x.tag, `${where} ${x.slot} (${x.kind}): the number in the seat's corner, silent to a screen reader`).toMatch(/^"\d+" \/ ""$/)
      }
    }
  })

  /* [AL-LOOK] STEP 4 — AN OLDER AMENDMENT'S PUCK WEARS A SMALL DOT (his D2974, D2737): once a later amendment has gone out,
     the earlier one's pucks wear a small plain dot in its colour, inside the corner, smaller in width AND height than the
     newest's number (the quieter mark, never wider or bolder); the newest wears its number */
  test(`${vp.label}: older pucks wear the small dot, smaller than the newest's number — week, View-only, board (D2974)`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height })
    await login(page)
    await go(page, 'editsched')
    await amendMonday(page)
    /* the two waiting changes go out as AL2: AL1's pucks are now older */
    await page.evaluate(() => { const w = window as any; const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.publishALDay(0) })
    await page.waitForTimeout(500)
    for (const [where, root] of [['the edit week', '#eWeek'], ['View-only Sched', '#vWeek'], ['the board', '#schedBoard']] as const) {
      if (root === '#vWeek') await go(page, 'viewsched')
      if (root === '#schedBoard') { await go(page, 'editsched'); await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
      const got = await page.evaluate(root => [...document.querySelectorAll(`${root} .seat[data-alc]`)].filter(s => (s as HTMLElement).offsetWidth && s.querySelector('.puck')).map(s => {
        const a = getComputedStyle(s, '::after'), r = s.getBoundingClientRect()
        /* the painted box of the ::after, read by laying a copy of its look on a probe beside the seat */
        const p = document.createElement('span'); p.style.cssText = 'position:absolute;visibility:hidden'
        for (const k of ['width', 'height', 'padding', 'border', 'font', 'lineHeight', 'boxSizing'] as const) (p.style as any)[k] = (a as any)[k]
        /* the drawn text only, never the empty spoken text after it (`/ ""`, D3066) */
        p.textContent = /^"([^"]*)"/.exec(a.content)?.[1] ?? ''
        document.body.appendChild(p); const b = p.getBoundingClientRect(); p.remove()
        return { older: s.getAttribute('data-alo') === '1', content: a.content, bg: a.backgroundColor, radius: a.borderTopLeftRadius, w: b.width, h: b.height, seatW: r.width }
      }), root)
      const older = got.filter(x => x.older), newest = got.filter(x => !x.older)
      expect(older.length, `${where}: AL1's pucks are drawn, older`).toBeGreaterThan(0)
      expect(newest.length, `${where}: AL2's pucks are drawn, the newest`).toBeGreaterThan(0)
      for (const x of older) {
        expect(x.content, `${where}: an older puck says no number`).toBe('""')
        expect(x.bg, `${where}: the dot in AL1's lemon`).toBe('rgb(248, 243, 55)')
        expect(x.radius, `${where}: a dot`).toBe('50%')
      }
      for (const x of newest) expect(x.content, `${where}: the newest says its number, silent to a screen reader (D3066)`).toBe('"2" / ""')
      expect(older[0].w, `${where}: the dot is narrower than the number`).toBeLessThan(newest[0].w)
      expect(older[0].h, `${where}: and lower`).toBeLessThan(newest[0].h)
    }
  })
}

/* [AL-LOOK] — THE NEW AMENDMENT LOOK, READ BACK IN A REAL BROWSER (plan docs/superpowers/plans/2026-11-27-al-look-plan.md
   §3 steps 3–5, "Tests to write first"; his D2618, D2619, D2977, D2981, D2982). jsdom paints nothing, so what a person
   sees is measured here: a changed word takes its amendment's colour; a thin line runs under it only where the change is
   the day's newest published amendment (solid) or waiting (dotted), an older amendment's words colour only; no "ALn"
   words; no box round a cell or a board box; nothing grows. Monday is staged through the app's own engine doors (the
   amendbatch.spec.ts shape): AL1 changes a Ground Programme start time, AL2 its name, and its end time waits. */

const PHONE = { width: 402, height: 874 }, DESK = { width: 1536, height: 864 }
const LEMON = 'rgb(248, 243, 55)', ORANGE = 'rgb(255, 149, 72)', MINT = 'rgb(79, 235, 200)'
const OLDER = 'gr:0.0.str', NEWEST = 'gr:0.0.prog', WAITING = 'gr:0.0.end'
/* the try-out's own clearance measure (the approved drawing's, D1494), read into the page as it is; by __dirname, not
   import.meta: Playwright loads the specs here as CommonJS, and one import.meta stops every browser test from loading.
   Its copy beside the specs (e2e/al-measure.txt), never the one under docs/mock: GitHub's checkout leaves docs/mock out,
   and a read of it at load stopped every browser test there (ENOENT). A text file, not .js: the document check counts
   every script in this folder as a browser test owed a rulings page, and this one is only read in as text */
const MEASURE = readFileSync(join(__dirname, 'al-measure.txt'), 'utf8')

async function stageMonday(page: Page) {
  await page.evaluate(({ OLDER, NEWEST, WAITING }) => {
    const w = window as any
    const sign = () => { const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
    sign(); w.setDayApproved(0, true)
    w.txtSet(OLDER, '09:15'); w.afterSchedMutate(); sign(); w.publishALDay(0)
    w.txtSet(NEWEST, 'GYM SESSION'); w.afterSchedMutate(); sign(); w.publishALDay(0)
    w.txtSet(WAITING, '11:45'); w.afterSchedMutate()
  }, { OLDER, NEWEST, WAITING })
  await page.waitForTimeout(500)
}

/* each changed word's look, read by its key on the week (data-txt) or found by its mark on the board */
async function looks(page: Page, root: string) {
  return page.evaluate(root => [...document.querySelectorAll(`${root} [data-alc], ${root} [data-aln]`)]
    .filter(e => !e.matches('.seat,.verchip,.dip-al,.al-tag,.rmkcell,.sb-rcell,.sbi-ty,.alk') && !e.closest('.alpanel,.alkey') && (e as HTMLElement).offsetWidth)
    .map(e => {
      const s = getComputedStyle(e), a = getComputedStyle(e, '::after')
      return { key: e.getAttribute('data-txt') || e.getAttribute('data-bfld') || e.tagName, tag: e.tagName, alc: e.getAttribute('data-alc'), aln: e.getAttribute('data-aln'), alo: e.getAttribute('data-alo'),
        color: s.webkitTextFillColor && s.webkitTextFillColor !== s.color ? s.webkitTextFillColor : s.color, fill: s.webkitTextFillColor, line: s.textDecorationLine, style: s.textDecorationStyle,
        thick: s.textDecorationThickness, outline: s.outlineStyle, bg: s.backgroundImage, after: a.content }
    }), root)
}

function holdsLook(rows: Awaited<ReturnType<typeof looks>>, where: string) {
  expect(rows.length, `${where}: the changed words are drawn`).toBeGreaterThan(0)
  for (const r of rows) {
    const what = `${where} ${r.key} (${r.alc ? `AL${r.alc}${r.alo ? ' older' : ' newest'}` : `waiting AL${r.aln}`})`
    const want = { 1: LEMON, 2: ORANGE, 3: MINT }[+(r.alc || r.aln || 0) as 1 | 2 | 3]
    if (want) expect(r.fill, `${what}: the words in the amendment's colour`).toBe(want)
    expect(r.outline, `${what}: no box`).toBe('none')
    expect(r.bg, `${what}: no drawn line inside a box (the try-out's board rule, replaced by D2977)`).toBe('none')
    expect(['none', 'normal', ''].includes(r.after), `${what}: no "ALn" words (${r.after})`).toBe(true)
    if (r.alo) expect(r.line, `${what}: an older amendment is colour only`).toBe('none')
    else {
      expect(r.line, `${what}: the line`).toBe('underline')
      expect(r.style, `${what}: ${r.alc ? 'solid once out' : 'dotted while waiting'}`).toBe(r.alc ? 'solid' : 'dotted')
      expect(r.thick, `${what}: 1px`).toBe('1px')
    }
  }
}

for (const [label, vp] of [['phone', PHONE], ['desktop', DESK]] as const) {
  test.describe(`${label}: changed words — colour and the line (step 3)`, () => {
    test('Edit Schedule, the board, View-only Sched\'s working draft and issued face', async ({ page }) => {
      await page.setViewportSize(vp)
      await login(page)
      await go(page, 'editsched')
      await stageMonday(page)
      const week = await looks(page, '#eWeek .day[data-day="0"]')
      holdsLook(week, 'Edit Schedule')
      expect(week.some(r => r.alc === '1' && r.alo === '1'), 'AL1 drawn older').toBe(true)
      expect(week.some(r => r.alc === '2' && !r.alo), 'AL2 drawn newest').toBe(true)
      expect(week.some(r => r.aln === '3'), 'the waiting change').toBe(true)

      await go(page, 'viewsched')
      const issued = await looks(page, '#vWeek .day[data-day="0"]')
      holdsLook(issued, 'View-only Sched, issued')
      expect(issued.some(r => r.aln), 'the issued face shows nothing waiting').toBe(false)
      await page.locator('#vWeek select.dver[data-vwork="0"]').selectOption('working')
      await page.waitForTimeout(400)
      const draft = await looks(page, '#vWeek .day[data-day="0"]')
      holdsLook(draft, 'View-only Sched, working draft')
      expect(draft.some(r => r.aln === '3' && r.line === 'underline' && r.style === 'dotted'), 'the waiting word coloured and dotted there too (D2982)').toBe(true)

      await go(page, 'editsched')
      await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700)
      const board = await looks(page, '#schedBoard')
      holdsLook(board, 'the board')
      expect(board.some(r => /INPUT|TEXTAREA/.test(r.tag)), 'the board\'s own boxes carry the line under their words').toBe(true)
    })

    test('nothing grows: a marked row is exactly as tall as the same row unmarked, and the line is never crowded', async ({ page }) => {
      await page.setViewportSize(vp)
      await login(page)
      await go(page, 'editsched')
      await stageMonday(page)
      await page.addScriptTag({ content: MEASURE })
      for (const [where, root] of [['Edit Schedule', '#eWeek .day[data-day="0"]'], ['the board', '#schedBoard']] as const) {
        if (root === '#schedBoard') { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
        const h = await page.evaluate(root => {
          const marks = [...document.querySelectorAll(`${root} [data-alc], ${root} [data-aln]`)].filter(e => !e.matches('.seat,.verchip,.dip-al,.al-tag'))
          const rows = [...new Set(marks.map(e => (e.closest('.pl-row,.ah-row,.sb-row,.sbrow,.form,tr') || e.parentElement) as HTMLElement))]
          const on = rows.map(r => r.getBoundingClientRect().height)
          const kept = marks.map(e => ['data-alc', 'data-aln', 'data-alp', 'data-alo'].map(a => [a, e.getAttribute(a)] as const))
          marks.forEach(e => ['data-alc', 'data-aln', 'data-alp', 'data-alo'].forEach(a => e.removeAttribute(a)))
          const off = rows.map(r => r.getBoundingClientRect().height)
          marks.forEach((e, i) => kept[i].forEach(([a, v]) => { if (v != null) e.setAttribute(a, v) }))
          return { on, off }
        }, root)
        expect(h.on, `${where}: no marked row grows`).toEqual(h.off)
        const gaps = await page.evaluate(root => (window as any).ALXmeasure(root), root.split(' ')[0])
        for (const g of gaps as any[]) {
          expect(g.gap, `${where} ${g.place} (${g.state}): at least 2px clear under the line, to ${g.to}`).toBeGreaterThanOrEqual(2)
          if (g.cut != null) expect(g.cut, `${where} ${g.place}: the line is never cut`).toBeGreaterThanOrEqual(0)
        }
      }
    })
  })
}

test.describe('the board: under the words, the pill and the stores keep their own colours (D2977, D2981)', () => {
  test('a board box underlines its own words — no box, no drawn line — and the line follows the words as they are typed', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')
    await stageMonday(page)
    await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700)
    const box = page.locator('#schedBoard :is(input,textarea)[data-aln]').first()
    await expect(box).toHaveCount(1)
    const before = await box.evaluate(e => { const s = getComputedStyle(e); return { line: s.textDecorationLine, style: s.textDecorationStyle, outline: s.outlineStyle, bg: s.backgroundImage, w: e.getBoundingClientRect().width } })
    expect(before).toMatchObject({ line: 'underline', style: 'dotted', outline: 'none', bg: 'none' })
    /* the line is the words' own underline, so typing more words carries it with them, the box never resizing */
    await box.click(); await page.keyboard.press('End'); await page.keyboard.type('0')
    const after = await box.evaluate(e => { const s = getComputedStyle(e); return { line: s.textDecorationLine, w: e.getBoundingClientRect().width } })
    expect(after.line).toBe('underline'); expect(after.w).toBe(before.w)
    await page.keyboard.press('Escape')
  })

  test('a waiting request\'s pill: no dotted box, a dotted line under its words, its own colours (D2981)', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700)
    const got = await page.evaluate(() => {
      const pill = document.querySelector('#schedBoard .sbi-ty') as HTMLElement | null
      if (!pill) return null
      const read = () => { const s = getComputedStyle(pill); return { color: s.color, fill: s.webkitTextFillColor, bg: s.backgroundColor, border: s.borderTopColor, outline: s.outlineStyle, line: s.textDecorationLine, style: s.textDecorationStyle } }
      const plain = read()
      pill.setAttribute('data-alp', '1'); pill.setAttribute('data-aln', '1')
      const marked = read()
      pill.removeAttribute('data-alp'); pill.removeAttribute('data-aln')
      return { plain, marked }
    })
    expect(got, 'the board draws a request\'s type pill').toBeTruthy()
    expect(got!.marked.outline, 'no dotted box').toBe('none')
    expect(got!.marked.line).toBe('underline'); expect(got!.marked.style).toBe('dotted')
    for (const k of ['color', 'fill', 'bg', 'border'] as const) expect(got!.marked[k], `the pill keeps its own ${k}`).toBe(got!.plain[k])
  })

  test('a jet whose stores changed: the chips take the colour, the cell no box, the CX / ! / standalone tags their own', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')
    for (const root of ['#eWeek', '#schedBoard']) {
      if (root === '#schedBoard') { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
      const got = await page.evaluate(root => {
        const cell = [...document.querySelectorAll(`${root} :is(.rmkcell,.sb-rcell)`)].find(c => c.querySelector('.stchip,.stcfg')) as HTMLElement | undefined
        if (!cell) return null
        const others = [...cell.querySelectorAll('*')].filter(e => !e.matches('.stchip,.stcfg') && !e.closest('.stchip,.stcfg'))
        const read = () => ({ cell: getComputedStyle(cell).outlineStyle, chip: getComputedStyle(cell.querySelector('.stchip,.stcfg')!).borderTopColor,
          chipStyle: getComputedStyle(cell.querySelector('.stchip,.stcfg')!).borderTopStyle,
          others: others.map(e => { const s = getComputedStyle(e); return `${s.color}|${s.webkitTextFillColor}|${s.backgroundColor}` }) })
        const plain = read()
        cell.setAttribute('data-alc', '1'); const out = read(); cell.removeAttribute('data-alc')
        cell.setAttribute('data-alp', '1'); cell.setAttribute('data-aln', '2'); const waiting = read(); cell.removeAttribute('data-alp'); cell.removeAttribute('data-aln')
        return { plain, out, waiting }
      }, root)
      expect(got, `${root}: a jet with stores chips`).toBeTruthy()
      expect(got!.out.cell, `${root}: no box round the remark cell`).toBe('none')
      expect(got!.out.chip, `${root}: the chip's edge in AL1's colour`).toBe(LEMON)
      expect(got!.waiting.chip, `${root}: the chip's edge in AL2's colour`).toBe(ORANGE)
      expect(got!.waiting.chipStyle, `${root}: dotted while waiting`).toBe('dotted')
      expect(got!.out.others, `${root}: everything else in the cell keeps its colours`).toEqual(got!.plain.others)
    }
  })
})

test('an emptied time on a published day keeps its missing-time outline, the same size, the waiting line inside it (roll-call 27)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(({ WAITING }) => {
    const w = window as any
    const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(0, true)
    w.txtSet(WAITING, ''); w.afterSchedMutate()
  }, { WAITING })
  await page.waitForTimeout(600)
  const got = await page.evaluate(k => {
    const e = document.querySelector(`#eWeek [data-txt="${k}"]`) as HTMLElement | null
    if (!e) return null
    const s = getComputedStyle(e), r = e.getBoundingClientRect()
    const on = { shadow: s.boxShadow, w: r.width, h: r.height, aln: e.getAttribute('data-aln'), miss: e.classList.contains('tg-miss') }
    const kept = ['data-alp', 'data-aln'].map(a => [a, e.getAttribute(a)] as const); kept.forEach(([a]) => e.removeAttribute(a))
    const r2 = e.getBoundingClientRect(); const off = { w: r2.width, h: r2.height }
    kept.forEach(([a, v]) => { if (v != null) e.setAttribute(a, v) })
    return { on, off }
  }, WAITING)
  expect(got, 'the emptied end time is drawn').toBeTruthy()
  expect(got!.on.miss, 'the missing-time rule outlines it').toBe(true)
  expect(got!.on.aln, 'it waits as AL1').toBe('1')
  expect(got!.on.shadow, 'the outline is the missing-time rule\'s, outermost').toMatch(/inset/)
  expect([got!.on.w, got!.on.h], 'the box keeps its size with the waiting mark').toEqual([got!.off.w, got!.off.h])
})

/* [AL-LOOK] STEP 5 — THE "CHANGED IN" LINE ON A PHONE (his D2619, D2982): under the Signed line, inside the day; on a
   402-wide phone it wraps inside the day card, an entry never broken mid-word, the page never scrolling sideways; each
   entry in its amendment's colour, the newest solid, "waiting" dotted, the earlier ones colour only */
test('phone: the "Changed in" line wraps inside the day, its entries whole, no sideways scroll (step 5)', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    const sign = () => { const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
    sign(); w.setDayApproved(0, true)
    /* seven amendments out and an eighth waiting: the longest the line gets in a busy week */
    for (let i = 0; i < 7; i++) { w.txtSet('gr:0.0.str', `0${(i % 9) + 1}00`); w.afterSchedMutate(); sign(); w.publishALDay(0) }
    w.txtSet('gr:0.0.str', '1130'); w.afterSchedMutate()
  })
  await page.waitForTimeout(600)
  const got = await page.evaluate(() => {
    const day = document.querySelector('#eWeek .day[data-day="0"]') as HTMLElement, k = day.querySelector('.alkey') as HTMLElement | null
    if (!k) return null
    const d = day.getBoundingClientRect()
    const es = [...k.querySelectorAll('.alk')].map(e => { const r = (e as HTMLElement).getClientRects(), s = getComputedStyle(e)
      return { t: (e.textContent || '').trim(), lines: r.length, l: e.getBoundingClientRect().left, r: e.getBoundingClientRect().right, fill: s.color, line: s.textDecorationLine, style: s.textDecorationStyle } })
    return { inside: es.every(e => e.l >= d.left - 0.5 && e.r <= d.right + 0.5), whole: es.every(e => e.lines === 1), es,
      after: k.previousElementSibling?.classList.contains('signedln'), sideways: document.scrollingElement!.scrollWidth > document.scrollingElement!.clientWidth }
  })
  expect(got, 'the line is drawn').toBeTruthy()
  expect(got!.after, 'right under the Signed line').toBe(true)
  // D3139 puts ORIG before the amendments.
  expect(got!.es.map(e => e.t)).toEqual(['ORIG', 'AL1', 'AL2', 'AL3', 'AL4', 'AL5', 'AL6', 'AL7', 'AL8 waiting'])
  expect(got!.inside, 'every entry inside the day card').toBe(true)
  expect(got!.whole, 'no entry broken across two lines').toBe(true)
  expect(got!.sideways, 'the page does not scroll sideways').toBe(false)
  const by = (t: string) => got!.es.find(e => e.t === t)!
  expect([by('AL7').line, by('AL7').style], 'the newest: solid').toEqual(['underline', 'solid'])
  expect([by('AL8 waiting').line, by('AL8 waiting').style], 'waiting: dotted').toEqual(['underline', 'dotted'])
  expect(by('AL1').line, 'an earlier one: colour only').toBe('none')
  expect(by('AL1').fill, 'AL1 lemon').toBe(LEMON)
})

/* THE FULL CHECK'S WALK, 1 DEC 26 — ITS FAULTS 1 TO 3 (docs/handpass/2026-12-01-al-look.md), each read back where only a
   real browser shows it. The signing used by every staging below. */
async function publishMonday(page: Page) {
  await page.evaluate(() => { const w = window as any; const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(0, true) })
}
async function publishAL(page: Page) {
  await page.evaluate(() => { const w = window as any; const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.publishALDay(0) })
  await page.waitForTimeout(500)
}

for (const [label, vp] of [['phone', PHONE], ['desktop', DESK]] as const) {
  /* FAULT 1 (his D2975, D3010): read-only, a man taken off a cockpit seat left a seat drawn 0px wide, so its corner mark
     sat on the corner of the man beside him, who had not changed. The emptied seat is a place of its own now, the cockpit
     seat's width: the mark is on it, and the man left keeps his column, clear of it */
  test(`${label}: View-only Sched — an emptied cockpit seat is a place of its own, its mark never on the man beside it (walk fault 1)`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await go(page, 'editsched')
    await publishMonday(page)
    const key = await page.evaluate(() => {
      const w = window as any
      const k = [...document.querySelectorAll('#eWeek .day[data-day="0"] .seat[data-slot$=".p"]')].map(e => (e as HTMLElement).dataset.slot!)
        .find(k => w.slotVal(k) && w.slotVal(k.replace(/\.p$/, '.w')))!
      w.setSlotVal(k, ''); w.afterSchedMutate(); return k
    })
    expect(key, 'a jet with both seats filled').toBeTruthy()
    await publishAL(page)
    await go(page, 'viewsched')
    const got = await page.evaluate(() => [...document.querySelectorAll('#vWeek .day[data-day="0"] .acrow .seat:not(:has(.puck))[data-alc]')].map(s => {
      const r = s.getBoundingClientRect(), a = getComputedStyle(s, '::after')
      const man = s.parentElement!.querySelector('.seat .puck')!.getBoundingClientRect()
      return { w: r.width, h: r.height, right: r.right, manLeft: man.left, mark: a.content }
    }))
    expect(got.length, 'the issued face draws the emptied seat, marked').toBe(1)
    expect(got[0].w, 'a place of its own, never 0px').toBeGreaterThan(20)
    expect(got[0].h, 'as tall as a puck').toBeGreaterThan(10)
    expect(got[0].mark, 'it wears the number, silent to a screen reader (D3066)').toBe('"1" / ""')
    expect(got[0].manLeft, 'the man beside it starts after it, so the mark is not on him').toBeGreaterThanOrEqual(got[0].right)
  })

  /* FAULT 2 (his D3015, D3018, D2975): a place an amendment emptied — stores all taken off, a cleared area — drew a SOLID
     short line while the change still waited; it is dotted while waiting, solid once that amendment is the newest */
  test(`${label}: an emptied store place and a cleared area are dotted while waiting, solid once out (walk fault 2)`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await go(page, 'editsched')
    await publishMonday(page)
    /* every store on one jet taken off by its own chip, as a scheduler does; one formation's area cleared */
    const jet = await page.evaluate(() => {
      const c = document.querySelector('#eWeek .day[data-day="0"] .stchip.on[data-store]') as HTMLElement | null
      return c ? c.dataset.store!.split('.').slice(0, 4).join('.') : null
    })
    expect(jet, 'a jet with stores').toBeTruthy()
    for (let i = 0; i < 6; i++) {
      const chip = page.locator(`#eWeek .stchip.on[data-store^="${jet}."]`).first()
      if (!(await chip.count())) break
      await chip.click(); await page.waitForTimeout(250)
    }
    /* the area typed out, as a scheduler clears it (no text door takes an area) */
    const area = await page.evaluate(() => ([...document.querySelectorAll('#eWeek .day[data-day="0"] .areacell[data-area]')].find(x => (x.textContent || '').trim()) as HTMLElement).dataset.area)
    await page.locator(`#eWeek .areacell[data-area="${area}"]`).click()
    await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Delete')
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await page.waitForTimeout(600)
    const line = (sel: string) => page.evaluate(sel => [...document.querySelectorAll(sel)].map(e => ({
      aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), style: getComputedStyle(e, '::after').borderBottomStyle })), sel)
    const week = await line(`#eWeek .day[data-day="0"] .stgone`)
    expect(week.map(x => [x.aln, x.style]), 'Edit Schedule: the stores\' place, waiting').toEqual([['1', 'dotted']])
    await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700)
    /* the working board's cleared area: its grey dash underlined, dotted while waiting (one mark: the fix list's item 8) */
    const board = await page.evaluate(() => [...document.querySelectorAll('#schedBoard span.alemp:empty[data-aln]')].map(e => getComputedStyle(e).textDecorationStyle))
    expect(board.length, 'the board draws the cleared area').toBeGreaterThan(0)
    expect(board.every(x => x === 'dotted'), 'the board\'s cleared area, waiting: dotted').toBe(true)
    await page.evaluate(() => (window as any).closeScheduler?.()); await go(page, 'viewsched')
    await page.locator('#vWeek select.dver[data-vwork="0"]').selectOption('working'); await page.waitForTimeout(400)
    const draft = await line(`#vWeek .day[data-day="0"] :is(.stgone,.areacell:empty)[data-aln]`)
    expect(draft.length, 'View-only Sched\'s working draft: the stores\' place and the area').toBe(2)
    expect(draft.every(x => x.style === 'dotted'), 'dotted there too').toBe(true)
    await go(page, 'editsched'); await publishAL(page)
    expect((await line(`#eWeek .day[data-day="0"] .stgone`)).map(x => [x.alc, x.style]), 'once out, the newest: solid').toEqual([['1', 'solid']])
    expect(area).toBeTruthy()
  })

  /* FAULT 3 (his D2977, D2618, D2619): one in-time line typed over on a published day marked the whole block — the line
     left as it was, the ✕ buttons and the warning under them underlined, the changed words keeping their cream. Only the
     changed line's words take the colour and the line now, its bold time too */
  test(`${label}: one changed in-time line — only its words take the colour and the line (walk fault 3)`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await go(page, 'editsched')
    await publishMonday(page)
    await page.waitForTimeout(300)
    const first = page.locator('#eWeek .day[data-day="0"] .itline').first()
    await first.click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.type('0945H: FIRST WAVE VL IN TIME + WX/NOTAMS')
    await page.keyboard.press('Tab')
    /* the caret leaves the block (as every cell, the block the caret is in is not redrawn under it) */
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await page.waitForTimeout(600)
    const read = (root: string) => page.evaluate(root => {
      const b = document.querySelector(`${root} .day[data-day="0"] .intimes, ${root} .intimes`) as HTMLElement
      const lines = [...b.querySelectorAll(':scope > span:not(.reporting-feedback), .itline')] as HTMLElement[]
      const look = (e: Element) => { const s = getComputedStyle(e); return { line: s.textDecorationLine, style: s.textDecorationStyle, fill: s.webkitTextFillColor } }
      return { block: look(b).line, lines: lines.map(l => ({ ...look(l), bold: l.querySelector('b') ? getComputedStyle(l.querySelector('b')!).webkitTextFillColor : null })),
        others: [...b.querySelectorAll('.itx,.reporting-feedback,.sb-grip')].map(e => look(e).line) }
    }, root)
    for (const [where, root] of [['Edit Schedule', '#eWeek'], ['the board', '#schedBoard'], ['View-only Sched, working draft', '#vWeek']] as const) {
      if (root === '#schedBoard') { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
      if (root === '#vWeek') { await page.evaluate(() => (window as any).closeScheduler?.()); await go(page, 'viewsched')
        await page.locator('#vWeek select.dver[data-vwork="0"]').selectOption('working'); await page.waitForTimeout(400) }
      const r = await read(root)
      expect(r.block, `${where}: the block is not underlined`).toBe('none')
      expect(r.lines.length, `${where}: two lines`).toBe(2)
      expect([r.lines[0].line, r.lines[0].style], `${where}: the changed line, dotted while waiting`).toEqual(['underline', 'dotted'])
      expect(r.lines[0].fill, `${where}: its words in AL1's lemon`).toBe(LEMON)
      expect(r.lines[0].bold, `${where}: its bold time too, never its own cream`).toBe(LEMON)
      expect(r.lines[1].line, `${where}: the line left as it was, no line`).toBe('none')
      expect(r.lines[1].fill, `${where}: and not coloured`).not.toBe(LEMON)
      expect(r.others.every(x => x === 'none'), `${where}: the ✕, the grip and the warning carry no line`).toBe(true)
    }
  })
}

/* FIX ITEM 1 — the merged fix list after the walk and the code reads (docs/superpowers/briefs/2026-12-01-al-look-fix-list.md):
   on the board an emptied time the missing-time outline marks lost its amendment mark (the rules stood aside for
   .tg-miss). The outline stays outermost, grey or red, the waiting line inside it, as the week draws it (roll-call 27) */
test('the board: an emptied time keeps its missing-time outline and the waiting line inside it (fix 1)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await publishMonday(page)
  await page.evaluate(k => { const w = window as any; w.txtSet(k, ''); w.afterSchedMutate() }, WAITING)
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(800)
  const got = await page.evaluate(k => {
    const e = document.querySelector(`#schedBoard input[data-bfld="${k}"]`) as HTMLElement | null
    if (!e) return null
    const s = getComputedStyle(e), r = e.getBoundingClientRect()
    const on = { aln: e.getAttribute('data-aln'), miss: e.classList.contains('tg-miss'), shadow: s.boxShadow, bg: s.backgroundImage, w: r.width, h: r.height }
    const kept = ['data-alp', 'data-aln'].map(a => [a, e.getAttribute(a)] as const); kept.forEach(([a]) => e.removeAttribute(a))
    const r2 = e.getBoundingClientRect(), off = { shadow: getComputedStyle(e).boxShadow, w: r2.width, h: r2.height }
    kept.forEach(([a, v]) => { if (v != null) e.setAttribute(a, v) })
    return { on, off }
  }, WAITING)
  expect(got, 'the board draws the emptied end time').toBeTruthy()
  expect(got!.on.miss, 'the missing-time rule outlines it').toBe(true)
  expect(got!.on.aln, 'it waits as AL1').toBe('1')
  expect(got!.on.bg, 'the waiting line inside it').toMatch(/repeating-linear-gradient/)
  expect(got!.on.shadow, 'the outline is the missing-time rule\'s, unchanged').toBe(got!.off.shadow)
  expect([got!.on.w, got!.on.h], 'the box keeps its size').toEqual([got!.off.w, got!.off.h])
})

/* FIX ITEM 3: on the board a box with a hint that an amendment emptied (a sim's label "EP SIM") showed its line while
   waiting and newest, then nothing once older; it wears the older dot, the hint keeping its own colour (D3018, D3020) */
test('the board: an emptied box with a hint wears the older dot once a later amendment is out (fix 3)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(800)
  const key = await page.evaluate(() => ([...document.querySelectorAll('#schedBoard textarea.ain[placeholder][data-bfld]')].find(e => (e as HTMLTextAreaElement).value.trim()) as HTMLElement).dataset.bfld!)
  await page.evaluate(() => (window as any).closeScheduler?.())
  await publishMonday(page)
  await page.evaluate(k => { const w = window as any; w.txtSet(k, ''); w.afterSchedMutate() }, key); await publishAL(page)
  await page.evaluate(k => { const w = window as any; w.txtSet(k, '09:15'); w.afterSchedMutate() }, OLDER); await publishAL(page)
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(800)
  const got = await page.evaluate(k => {
    const e = document.querySelector(`#schedBoard [data-bfld="${k}"]`) as HTMLTextAreaElement
    const s = getComputedStyle(e), p = getComputedStyle(e, '::placeholder')
    return { alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), shown: e.matches(':placeholder-shown'), bg: s.backgroundImage, hint: p.webkitTextFillColor || p.color }
  }, key)
  expect([got.alc, got.alo, got.shown], 'AL1 older, the hint showing').toEqual(['1', '1', true])
  expect(got.bg, 'the older dot').toMatch(/radial-gradient/)
  expect(got.hint, 'the hint keeps its own colour').not.toBe(LEMON)
})

/* THE FIX READS' FABLE FINDING 3 (D3020, 1 Dec 26): a blank marked box's grey hint ("EP SIM") was underlined itself — the
   word rules outweighed the hint's own `text-decoration:none` — in Chromium and WebKit alike (the re-walk's case A/B
   pictures). The hint stays plain, waiting and once out; only the short mark shows, as its background line. */
test('the board: the hint of a blank marked sim label is never underlined, waiting or once out (fix-read finding 3)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(800)
  const key = await page.evaluate(() => ([...document.querySelectorAll('#schedBoard textarea.ain[placeholder][data-bfld]')].find(e => (e as HTMLTextAreaElement).value.trim()) as HTMLElement).dataset.bfld!)
  await page.evaluate(() => (window as any).closeScheduler?.())
  await publishMonday(page)
  await page.evaluate(k => { const w = window as any; w.txtSet(k, ''); w.afterSchedMutate() }, key)
  const read = (k: string) => page.evaluate(k => {
    const e = document.querySelector(`#schedBoard [data-bfld="${k}"]`) as HTMLTextAreaElement
    return { alc: e.getAttribute('data-alc'), aln: e.getAttribute('data-aln'), alo: e.getAttribute('data-alo'), shown: e.matches(':placeholder-shown'), line: getComputedStyle(e).textDecorationLine, bg: getComputedStyle(e).backgroundImage }
  }, k)
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(800)
  const waiting = await read(key)
  expect([waiting.aln, waiting.shown], 'waiting as AL1, the hint showing').toEqual(['1', true])
  expect(waiting.line, 'no line under the hint while waiting').toBe('none')
  expect(waiting.bg, 'the short dotted mark stays').toMatch(/repeating-linear-gradient/)
  await page.evaluate(() => (window as any).closeScheduler?.())
  await publishAL(page)
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(800)
  const out = await read(key)
  expect([out.alc, out.alo, out.shown], 'AL1 out and newest, the hint showing').toEqual(['1', null, true])
  expect(out.line, 'no line under the hint once out').toBe('none')
  expect(out.bg, 'the short solid mark stays').toMatch(/linear-gradient/)
})

/* A FRESH FABLE'S READ OF CASE B (1 Dec 26): on Edit Schedule's week a sim row whose label was always blank, its typed
   crew name changed, still showed the label box's grey "—" underlined in the amendment's colour — the box wears `alnemp`
   (never emptied), but the typed page's dash is the box's own ::before, decorated by the word rules, which never asked.
   A label that had words and was emptied keeps its underlined dash: that is its emptied mark on a page typed in. */
test('Edit Schedule: a blank sim label whose crew name changed shows its dash plain; an emptied label keeps the underline (case B, the week)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  const keys = await page.evaluate(() => {
    const w = window as any, sims = w.DAYS[0].sims
    const ri = sims.oft.findIndex((r: any) => typeof r.who === 'string' && r.who && !r.p && !r.w)
    sims.oft[ri].label = ''
    let other = ''
    for (const kind of Object.keys(sims)) sims[kind].forEach((r: any, i: number) => {
      if (!other && !(kind === 'oft' && i === ri) && typeof r.label === 'string' && r.label.trim()) other = `sr:0.${kind}.${i}.label`
    })
    w.afterSchedMutate()
    return { blank: `sr:0.oft.${ri}.label`, who: `sr:0.oft.${ri}.who`, other }
  })
  expect(keys.other, 'another sim label with words').toBeTruthy()
  await publishMonday(page)
  await page.evaluate(k => { const w = window as any; w.txtSet(k.who, 'OTHER SQN'); w.txtSet(k.other, ''); w.afterSchedMutate() }, keys)
  await page.waitForTimeout(500)
  const read = () => page.evaluate(k => Object.fromEntries(([['blank', k.blank], ['emptied', k.other]] as const).map(([n, key]) => {
    const e = document.querySelector(`#eWeek .day[data-day="0"] [data-txt="${key}"]`) as HTMLElement
    return [n, e && { mark: e.getAttribute('data-aln') || e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), never: e.classList.contains('alnemp'),
      empty: e.matches(':empty'), dash: getComputedStyle(e, '::before').content, line: getComputedStyle(e).textDecorationLine }]
  })), keys)
  for (const [when, act] of [['waiting', null], ['AL1 out, newest', () => publishAL(page)]] as const) {
    if (act) await act()
    const r = await read()
    expect(r.blank, `${when}: the blank label is drawn`).toBeTruthy()
    expect([r.blank.mark, r.blank.alo, r.blank.never, r.blank.empty], `${when}: the blank label, marked, never emptied`).toEqual(['1', null, true, true])
    expect(r.blank.line, `${when}: its grey dash is not underlined`).toBe('none')
    expect([r.emptied.mark, r.emptied.never, r.emptied.empty], `${when}: the emptied label`).toEqual(['1', false, true])
    expect(r.emptied.line, `${when}: the emptied label keeps its underlined dash`).toBe('underline')
  }
})

/* FIX ITEM 6 (D2618): a jet's stores chips took the amendment's colour AND its edge however old the change; an older
   change is colour only, the chip keeping its own edge */
test('a jet whose stores changed in an older amendment: the chips in its colour, their own edge (fix 6)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  for (const root of ['#eWeek', '#schedBoard']) {
    if (root === '#schedBoard') { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
    const got = await page.evaluate(root => {
      const cell = [...document.querySelectorAll(`${root} :is(.rmkcell,.sb-rcell)`)].find(c => c.querySelector('.stchip')) as HTMLElement
      const chip = cell.querySelector('.stchip')!, read = () => { const s = getComputedStyle(chip); return { color: s.color, edge: s.borderTopColor, style: s.borderTopStyle } }
      const plain = read()
      cell.setAttribute('data-alc', '1'); cell.setAttribute('data-alo', '1'); const older = read(); cell.removeAttribute('data-alc'); cell.removeAttribute('data-alo')
      return { plain, older }
    }, root)
    expect(got.older.color, `${root}: the chip's words in AL1's colour`).toBe(LEMON)
    expect([got.older.edge, got.older.style], `${root}: its own edge, unchanged`).toEqual([got.plain.edge, got.plain.style])
  }
})

/* FIX ITEM 8: the working board's cleared area drew two marks — its grey "—" underlined, and a 34px line beside it; it
   keeps the week's one: the underlined dash (dotted while waiting) */
test('the working board: a cleared area wears one mark, the underlined dash (fix 8)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await publishMonday(page)
  const area = await page.evaluate(() => ([...document.querySelectorAll('#eWeek .day[data-day="0"] .areacell[data-area]')].find(x => (x.textContent || '').trim()) as HTMLElement).dataset.area)
  await page.locator(`#eWeek .areacell[data-area="${area}"]`).click()
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Delete')
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await page.waitForTimeout(600)
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(800)
  const got = await page.evaluate(a => {
    const e = document.querySelector(`#schedBoard .areacell[data-area="${a}"]`) as HTMLElement
    const s = getComputedStyle(e)
    return { aln: e.getAttribute('data-aln'), dash: getComputedStyle(e, '::before').content, line: s.textDecorationLine, style: s.textDecorationStyle, after: getComputedStyle(e, '::after').content }
  }, area)
  expect(got.aln, 'waiting as AL1').toBe('1')
  expect(got.dash, 'the grey dash').toBe('"—"')
  expect([got.line, got.style], 'underlined, dotted while waiting').toEqual(['underline', 'dotted'])
  expect(['none', 'normal'].includes(got.after), `no second mark beside it (${got.after})`).toBe(true)
})

/* HIS D3068 (2 Dec 26, question 14): the mouse over a changed request's name leaves its amendment line exactly as it is.
   The name is a button, and since 10 Aug 26 the mouse underlines it as a click hint (14-input-editors.css .inpedit) —
   on Edit Schedule that hint drew a solid line under an OLDER amendment's request, which reads as the newest; on the
   board the pill's own hover rule turned every line off, a waiting request's dotted one with it. Now: newest solid,
   waiting dotted, older none, with the mouse on it or not; a request no amendment marks keeps its click hint. */
test('the mouse over a changed request leaves its amendment line as it is — Edit Schedule and the board (D3068)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  const MARKS = [['unmarked', {}], ['newest', { 'data-alc': '1' }], ['waiting', { 'data-aln': '1' }], ['older', { 'data-alc': '1', 'data-alo': '1' }]] as const
  for (const [root, sel] of [['#eWeek', 'button.ntx.inpedit'], ['#schedBoard', 'button.sbi-ty.inpedit']] as const) {
    if (root === '#schedBoard') { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
    const found = await page.evaluate(({ root, sel }) => {
      const e = document.querySelector(`${root} ${sel}`) as HTMLElement | null
      if (!e) return false
      ;['data-alc', 'data-aln', 'data-alo', 'data-alp'].forEach(a => e.removeAttribute(a))
      e.setAttribute('data-hovt', '1'); e.scrollIntoView({ block: 'center' }); return true
    }, { root, sel })
    expect(found, `${root}: a request's name`).toBe(true)
    const el = page.locator('[data-hovt="1"]')
    for (const [name, attrs] of MARKS) {
      await page.mouse.move(2, 2)
      await el.evaluate((e, attrs) => { ['data-alc', 'data-aln', 'data-alo'].forEach(a => e.removeAttribute(a)); for (const [a, v] of Object.entries(attrs)) e.setAttribute(a, v as string) }, attrs)
      const look = () => el.evaluate(e => { const s = getComputedStyle(e); return `${s.textDecorationLine} ${s.textDecorationLine === 'none' ? '' : s.textDecorationStyle}`.trim() })
      const away = await look()
      await el.hover()
      const over = await look()
      if (name === 'unmarked') {
        expect(over, `${root}: an unmarked request keeps its click hint under the mouse`).toBe(root === '#eWeek' ? 'underline solid' : 'none')
        continue
      }
      expect(away, `${root} ${name}: its line`).toBe({ newest: 'underline solid', waiting: 'underline dotted', older: 'none' }[name])
      expect(over, `${root} ${name}: the same line under the mouse`).toBe(away)
    }
    await el.evaluate(e => { e.removeAttribute('data-hovt'); ['data-alc', 'data-aln', 'data-alo'].forEach(a => e.removeAttribute(a)) })
  }
})

/* HIS D3073 (2 Dec 26, question 18): on the board the mouse over a request's box lightens only the box's ground. The
   box's hover was a brightness filter, which lightened its words and its amendment line with it — AL2's orange read as
   a pale yellow near AL1's lemon. Nothing paints the line's colour after a filter, so the test reads what decides it:
   no filter on the box, its words' and line's colours unchanged, its ground a touch lighter. */
test('the board: the mouse over a request\'s box lightens only its ground, never its words or line (D3073)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700)
  const found = await page.evaluate(() => {
    const e = document.querySelector('#schedBoard button.sbi-ty.inpedit') as HTMLElement | null
    if (!e) return false
    e.setAttribute('data-alc', '2'); e.style.setProperty('--alc', '#FF9548'); e.setAttribute('data-hovt', '1')
    e.scrollIntoView({ block: 'center' }); return true
  })
  expect(found, 'a request box on the board').toBe(true)
  const el = page.locator('[data-hovt="1"]')
  const look = () => el.evaluate(e => { const s = getComputedStyle(e); return { filter: s.filter, color: s.color, line: s.textDecorationColor, ground: s.boxShadow, dot: s.backgroundImage } })
  await page.mouse.move(2, 2)
  const away = await look()
  await el.hover()
  const over = await look()
  expect(over.filter, 'no filter over the whole box').toBe('none')
  expect([over.color, over.line], 'its words and its line keep their colours').toEqual([away.color, away.line])
  expect(over.line, 'the line still AL2\'s orange').toBe('rgb(255, 149, 72)')
  expect(over.ground, 'its ground a touch lighter').not.toBe(away.ground)
  expect(over.dot, 'the box\'s own background picture untouched').toBe(away.dot)
})

/* HIS D3069 (2 Dec 26, question 17): on Edit Schedule the line under every emptied box is 1.5px, as an emptied time's
   (D3065) and as the board and View-only Sched draw it; an erased remark's was the word rule's 1px. */
test('Edit Schedule: an erased remark\'s line is 1.5px, waiting and once out (D3069)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  const key = await page.evaluate(() => {
    const e = [...document.querySelectorAll('#eWeek .day[data-day="0"] [data-txt^="fr:0."]')].find(x => (x.textContent || '').trim()) as HTMLElement | undefined
    return e ? e.dataset.txt! : ''
  })
  expect(key, 'a remark with words on Monday').toBeTruthy()
  await publishMonday(page)
  await page.evaluate(k => { const w = window as any; w.txtSet(k, ''); w.afterSchedMutate() }, key)
  await page.waitForTimeout(500)
  /* …and a formation's area cleared by its own keys, as a scheduler does: the area box is drawn by its own builder, not
     the common typing box (the fresh Opus scenario designer's S1, 2 Dec 26 — the first rule missed it) */
  const area = await page.evaluate(() => ([...document.querySelectorAll('#eWeek .day[data-day="0"] .areacell[data-area]')].find(x => (x.textContent || '').trim()) as HTMLElement).dataset.area)
  await page.locator(`#eWeek .areacell[data-area="${area}"]`).click()
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Delete')
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await page.waitForTimeout(600)
  const read = () => page.evaluate(({ k, area }) => Object.fromEntries(([['remark', `[data-txt="${k}"]`], ['area', `.areacell[data-area="${area}"]`]] as const).map(([n, sel]) => {
    const e = document.querySelector(`#eWeek .day[data-day="0"] ${sel}`) as HTMLElement
    const s = getComputedStyle(e)
    return [n, { empty: e.matches(':empty'), line: s.textDecorationLine, style: s.textDecorationStyle, thick: s.textDecorationThickness }]
  })), { k: key, area })
  const waiting = await read()
  for (const n of ['remark', 'area'] as const) {
    expect([waiting[n].empty, waiting[n].line, waiting[n].style], `${n} waiting: empty, a dotted line`).toEqual([true, 'underline', 'dotted'])
    expect(waiting[n].thick, `${n} waiting: 1.5px`).toBe('1.5px')
  }
  await publishAL(page)
  const out = await read()
  for (const n of ['remark', 'area'] as const) {
    expect([out[n].line, out[n].style], `${n} once out, the newest: a solid line`).toEqual(['underline', 'solid'])
    expect(out[n].thick, `${n} once out: 1.5px`).toBe('1.5px')
  }
  /* …and the working board draws the same cleared area 1.5px too (the round's code read, a fresh Opus: its area box is
     a typing box with the word line, and stayed 1px) */
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700)
  const board = await page.evaluate(a => { const e = document.querySelector(`#schedBoard [data-area="${a}"]`) as HTMLElement; const s = getComputedStyle(e); return [e.matches(':empty'), s.textDecorationLine, s.textDecorationThickness] }, area)
  expect(board, 'the board: the cleared area, its line 1.5px').toEqual([true, 'underline', '1.5px'])
})

/* A CANCELLED ITEM KEEPS ITS RED STRIKE WHILE ITS AMENDMENT IS MARKED (round 3's walk, walker A's C9, 2 Dec 26): the
   amendment's line is a text-decoration, and so is the cancel's red strike, so while the CX waited to go out (and while
   it was the newest) the line took the strike's place and the cancelled item's name read only as "changed" — the strike
   came back only once the amendment was older. Both must show: the line in the amendment's colour, the strike in red. */
test('a cancelled item keeps its red strike beside its amendment line, waiting and once out (walk C9)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await publishMonday(page)
  /* cancel Monday's first Common Programme item through the board's CX button, as a scheduler does */
  await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700)
  await page.locator('#schedBoard [data-pcx="0.0"]').first().click()
  await page.locator('#cxSave').click(); await page.waitForTimeout(400)
  await page.getByRole('button', { name: /Done/ }).filter({ visible: true }).first().click(); await page.waitForTimeout(700)
  const read = () => page.evaluate(() => {
    const e = document.querySelector('#eWeek .day[data-day="0"] [data-txt="ap:0.0.prog"]') as HTMLElement
    const s = getComputedStyle(e)
    return { cx: !!e.closest('.cx'), aln: e.hasAttribute('data-aln'), alc: e.hasAttribute('data-alc'), alo: e.hasAttribute('data-alo'), line: s.textDecorationLine, style: s.textDecorationStyle, color: s.textDecorationColor, bg: s.backgroundImage }
  })
  const waiting = await read()
  expect([waiting.cx, waiting.aln], 'the item is cancelled and its change waits').toEqual([true, true])
  expect([waiting.line, waiting.style], 'waiting: the line under AND the strike through, dotted').toEqual(['underline line-through', 'dotted'])
  expect(waiting.bg, 'nothing laid over the box').toBe('none')
  await publishAL(page)
  const out = await read()
  expect([out.alc, out.line, out.style], 'once out, the newest: under and through, solid').toEqual([true, 'underline line-through', 'solid'])
  /* his D3074's last clause (the fixes' narrow read, 2 Dec 26: nothing held it): once that amendment is older — an
     unrelated change goes out as AL2 — the strike is red again, with no amendment line */
  const rk = await page.evaluate(() => ([...document.querySelectorAll('#eWeek .day[data-day="0"] [data-txt^="fr:0."]')].find(x => (x.textContent || '').trim()) as HTMLElement).dataset.txt!)
  await page.evaluate(k => { const w = window as any; w.txtSet(k, 'CHANGED FOR AL2'); w.afterSchedMutate() }, rk)
  await page.waitForTimeout(400)
  await publishAL(page)
  const older = await read()
  expect([older.alc, older.alo, older.line, older.color], 'once older: the red strike alone').toEqual([true, true, 'line-through', 'rgba(240, 85, 95, 0.85)'])
})

/* HIS D3075 (2 Dec 26, question 20): on the Scheduler Board a cancelled item's typed words and times are struck as on
   Edit Schedule. The board had never struck them (main too — its word boxes are text areas and time inputs, outside the
   week's strike list), so under the amendment look a cancelled item there read only as "changed" (round 4's re-walk,
   F1). Cancelled through the board's own CX; read on the board while waiting, as the newest, and once older. */
test('the board: a cancelled item\'s words and times are struck, waiting, newest and older (D3075)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await publishMonday(page)
  const RED = 'rgba(240, 85, 95, 0.85)'
  const board = async () => { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
  const done = async () => { await page.getByRole('button', { name: /Done/ }).filter({ visible: true }).first().click(); await page.waitForTimeout(700) }
  await board()
  await page.locator('#schedBoard [data-pcx="0.0"]').first().click()
  await page.locator('#cxSave').click(); await page.waitForTimeout(500)
  const read = () => page.evaluate(() => {
    const row = document.querySelector('#schedBoard [data-pcx="0.0"]')!.closest('.sb-arow') as HTMLElement
    const d = (e: Element) => { const s = getComputedStyle(e); return [s.textDecorationLine, s.textDecorationStyle, s.textDecorationColor] }
    const nm = row.querySelector('textarea.ain')!, tm = row.querySelector('input.atm')!
    return { cx: row.classList.contains('cx'), name: d(nm), time: d(tm), timeMarked: tm.hasAttribute('data-alc') || tm.hasAttribute('data-aln') }
  })
  const waiting = await read()
  expect(waiting.cx, 'the row is cancelled').toBe(true)
  expect(waiting.name, 'waiting: the name under AND through, dotted, in AL1\'s lemon').toEqual(['underline line-through', 'dotted', 'rgb(248, 243, 55)'])
  expect(waiting.timeMarked, 'the cancel left the time unchanged').toBe(false)
  expect(waiting.time, 'the time struck red').toEqual(['line-through', 'solid', RED])
  await done(); await publishAL(page); await board()
  const newest = await read()
  expect(newest.name, 'once out, the newest: under and through, solid').toEqual(['underline line-through', 'solid', 'rgb(248, 243, 55)'])
  expect(newest.time, 'the time still struck red').toEqual(['line-through', 'solid', RED])
  await done()
  const rk = await page.evaluate(() => ([...document.querySelectorAll('#eWeek .day[data-day="0"] [data-txt^="fr:0."]')].find(x => (x.textContent || '').trim()) as HTMLElement).dataset.txt!)
  await page.evaluate(k => { const w = window as any; w.txtSet(k, 'CHANGED FOR AL2'); w.afterSchedMutate() }, rk)
  await page.waitForTimeout(400)
  await publishAL(page); await board()
  const older = await read()
  expect(older.name, 'once older: the red strike alone').toEqual(['line-through', 'solid', RED])
})

/* HIS D3074 on a cancelled request's own name (`.inp-cx` — its row is not `.cx`): the earlier reads' first finding, and
   the fixes' narrow read found no test held it. A real name on each page, its marks set in place (as the D3068 test
   does): waiting, both lines dotted; newest, both solid; older, the red strike alone; unmarked, the red strike — and
   under the mouse each stays, Edit Schedule's unmarked name adding its click underline beside the strike. */
test('a cancelled request\'s own name keeps its strike in every state, under the mouse too (D3074, D3068)', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  const RED = 'rgba(240, 85, 95, 0.85)'
  const MARKS = [['unmarked', {}], ['waiting', { 'data-aln': '1' }], ['newest', { 'data-alc': '1' }], ['older', { 'data-alc': '1', 'data-alo': '1' }]] as const
  for (const [root, sel] of [['#eWeek', 'button.ntx.inpedit'], ['#schedBoard', 'button.sbi-ty.inpedit']] as const) {
    if (root === '#schedBoard') { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForTimeout(700) }
    const found = await page.evaluate(({ root, sel }) => {
      const e = document.querySelector(`${root} ${sel}`) as HTMLElement | null
      if (!e) return false
      ;['data-alc', 'data-aln', 'data-alo', 'data-alp'].forEach(a => e.removeAttribute(a))
      e.classList.add('inp-cx'); e.style.setProperty('--alc', '#F8F337'); e.setAttribute('data-hovt', '1')
      e.scrollIntoView({ block: 'center' }); return true
    }, { root, sel })
    expect(found, `${root}: a request's name`).toBe(true)
    const el = page.locator('[data-hovt="1"]')
    const look = () => el.evaluate(e => { const s = getComputedStyle(e); return { line: s.textDecorationLine, style: s.textDecorationStyle, color: s.textDecorationColor } })
    for (const [name, attrs] of MARKS) {
      await page.mouse.move(2, 2)
      await el.evaluate((e, attrs) => { ['data-alc', 'data-aln', 'data-alo'].forEach(a => e.removeAttribute(a)); for (const [a, v] of Object.entries(attrs)) e.setAttribute(a, v as string) }, attrs)
      const away = await look()
      await el.hover()
      const over = await look()
      if (name === 'unmarked') {
        expect([away.line, away.color], `${root}: unmarked, the red strike`).toEqual(['line-through', RED])
        expect(over.line, `${root}: unmarked under the mouse, the strike kept`).toBe(root === '#eWeek' ? 'underline line-through' : 'line-through')
        continue
      }
      const want = { waiting: ['underline line-through', 'dotted', 'rgb(248, 243, 55)'], newest: ['underline line-through', 'solid', 'rgb(248, 243, 55)'], older: ['line-through', 'solid', RED] }[name]
      expect([away.line, away.style, away.color], `${root} ${name}`).toEqual(want)
      expect(over, `${root} ${name}: the same under the mouse`).toEqual(away)
    }
    await el.evaluate(e => { e.removeAttribute('data-hovt'); e.classList.remove('inp-cx'); ['data-alc', 'data-aln', 'data-alo'].forEach(a => e.removeAttribute(a)) })
  }
})
