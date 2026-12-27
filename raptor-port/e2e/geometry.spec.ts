/* The measured layout contracts from docs/ui-contracts.md §Rendering.

   These are the ones the note in that file calls "measured, suite-enforced"
   — and until now they were enforced only by hand, because jsdom has no
   layout engine: every rect in Vitest is 0x0, so a puck that had silently
   grown to 90px, or free text that had started overflowing its cell, would
   pass `npm test` all day. Here they run in a real browser on the real
   production build, so a CSS change that breaks one fails a gate. */
import { expect, test } from '@playwright/test'
import type { Browser, CDPSession, Locator, Page } from '@playwright/test'
import { clickHere, go, login, pan, puckSize, scrollTo, settle, settleBoth, settleWeek, expectPinned } from './app'

const PHONE = { width: 390, height: 844 }
const DESK = { width: 1500, height: 950 }

/* D548: a real section can collapse even when the Desktop toggle and title work.
   Use the ordinary Board door and measure every section, not the mode class. */
test('phone Desktop layout keeps every schedule section usable below sign-off', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await page.locator('#burger').click()
  await page.locator('#drawerNav [data-page="editsched"]').click()
  await page.locator('#eWeek [data-sbday="0"]:visible').click()
  await page.locator('#sbBoard .sb-sec').first().waitFor({ state: 'attached' })
  await page.locator('#sbMore').click()
  await page.locator('#sbMoreWide').click()

  const widths = await page.locator('#sbBoard .sb-sec').evaluateAll(elements =>
    elements.map(element => ({
      name: element.textContent!.trim().slice(0, 48),
      width: element.getBoundingClientRect().width,
    })))
  expect(widths, 'all ten existing section kinds are drawn').toHaveLength(10)
  for (const section of widths)
    expect(section.width, `${section.name}: a readable section, not a zero-width shell`).toBeGreaterThan(300)

  const flow = await page.evaluate(() => {
    const sign = document.querySelector('#sbSign')!.getBoundingClientRect()
    const board = document.querySelector('#sbBoard')!.getBoundingClientRect()
    const row = document.querySelector('#sbBoard .sb-nrow')!.getBoundingClientRect()
    return { signBottom: sign.bottom, boardTop: board.top, rowWidth: row.width }
  })
  expect(flow.boardTop, 'sign-off stays above the schedule').toBeGreaterThanOrEqual(flow.signBottom - 1)
  expect(flow.rowWidth, 'an actual populated note row retains usable width').toBeGreaterThan(300)
  await expect(page.locator('#sbBoard .sb-nrow').first()).toBeVisible()
})

/* W18 (the Codex stack check, 5 Oct 26): in that layout the board pans, and with the ⋯ button near the right edge of
   the screen its menu opened past the edge — "Insights", Sort all and the layout switch cut off. The menu opens on
   whichever side keeps it whole on screen, at every pan that leaves the button itself on screen. */
test('phone Desktop layout: the board’s ⋯ menu opens whole on screen wherever the board is panned', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await page.locator('#burger').click()
  await page.locator('#drawerNav [data-page="editsched"]').click()
  await page.locator('#eWeek [data-sbday="0"]:visible').click()
  await page.locator('#sbBoard .sb-sec').first().waitFor({ state: 'attached' })
  await page.locator('#sbMore').click()
  await page.locator('#sbMoreWide').click()
  await expect(page.locator('#schedBoard')).toHaveClass(/sb-wide/)
  const home = await page.locator('#sbMore').evaluate(b => { const board = document.querySelector('#schedBoard')!; return board.scrollLeft + b.getBoundingClientRect().left })
  /* the button at the left of the screen, in the middle, and hard against the right edge */
  let checked = 0
  for (const left of [8, 180, PHONE.width - 34]) {
    const want = Math.max(0, Math.round(home - left))
    await page.locator('#schedBoard').evaluate((b, x) => { b.scrollLeft = x }, want)
    const btn = await page.locator('#sbMore').boundingBox()
    if (!btn || btn.x < 0 || btn.x + btn.width > PHONE.width) continue
    await page.locator('#sbMore').click()
    const menu = await page.evaluate(() => {
      const m = document.querySelector('#sbMoreMenu')!.getBoundingClientRect()
      const items = [...document.querySelectorAll('#sbMoreMenu .sb-moreitem')].map(i => { const r = i.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.left >= 0 && r.right <= innerWidth && (hit === i || i.contains(hit)) })
      return { left: Math.round(m.left), right: Math.round(m.right), items }
    })
    expect(menu.left, `button at ${Math.round(btn.x)}px: the menu's left edge`).toBeGreaterThanOrEqual(0)
    expect(menu.right, `button at ${Math.round(btn.x)}px: the menu's right edge`).toBeLessThanOrEqual(PHONE.width)
    expect(menu.items.length, 'Insights and the layout switch at least').toBeGreaterThanOrEqual(2)
    expect(menu.items.every(Boolean), `button at ${Math.round(btn.x)}px: every item whole and tappable`).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.locator('#sbMoreMenu')).toHaveCount(0)
    checked++
  }
  expect(checked, 'at least the left and the right-edge positions were reachable').toBeGreaterThanOrEqual(2)
})

/* every free-text cell on the dense surfaces: these must WRAP (grow taller),
   never widen their column or spill over the neighbour */
const FREETEXT = '.ah-row>.nm, .pl-row>.nm, .pl-row .rmk, .ah-note, .rmkcell, .ppl .itxt, .areacell'
/* the subset that owns a whole grid/flex column and holds prose. `.itxt` is
   deliberately not here: it is an unresolved NAME sitting inline among the
   pucks, sized by its content on purpose, and it takes the overflow check
   above like everything else. */
const PROSE = '.ah-row>.nm, .pl-row>.nm, .pl-row .rmk, .ah-note, .rmkcell, .areacell'

test.describe('Rally previous-day Board header keeps its controls inside it at constrained widths', () => {
  for (const [name, viewport] of [
    ['desktop', { width: 1440, height: 900 }], ['phone', PHONE],
    ['landscape', { width: 844, height: 390 }], ['tablet', { width: 1024, height: 600 }],
  ] as const) {
    test(`every control remains reachable, nothing overflows, on ${name}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await login(page); await go(page, 'editsched')
      await page.locator('#eWeek [data-sbday="1"]:visible').click()
      for (const li of [0, 1]) {
        const field = page.locator(`#schedBoard [data-bfld="ff:1.0.${li}.to"]:visible`).first()
        await field.fill('01:00'); await field.press('Tab')
      }
      while (await page.locator('#schedBoard [data-itdel^="1|0|"]:visible').count()) {
        await page.locator('#schedBoard [data-itdel^="1|0|"]:visible').first().click()
      }
      await page.locator('#schedBoard [data-itadd="1|0"]:visible').click()
      const line = page.locator('#schedBoard [data-itline="1|0|0"]:visible').first()
      await line.fill('22:00 RALLY'); await line.press('Enter')
      /* THE HEADER CARRIES NO REPORT CLOCK SINCE ROUND 1b (owner D947, 16 Oct 26): "In-time / Rally 22:00 (prev day) · 4 ac"
         left every wave's header, so there is no date cue here to fit any more — the line itself reads 22:00 under the
         header. What this test still holds: with an evening-before rally on the wave, the header does not overflow and
         every control in it stays inside it, pressable. */
      await expect(page.locator('#schedBoard [data-itline="1|0|0"]:visible').first()).toContainText('22:00')
      const header = page.locator('#schedBoard .sb-go-h:visible').first()
      await expect(header.locator('.asd')).toHaveCount(0)
      await header.scrollIntoViewIfNeeded()
      const m = await header.evaluate(e => {
        const h = e.getBoundingClientRect()
        return {
          overflow: e.scrollWidth - e.clientWidth,
          buttons: [...e.querySelectorAll('button')].map(b => {
            const q = b.getBoundingClientRect(), hit = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)
            return { label: b.textContent, inside: q.x >= h.x && q.right <= h.right + 1 && q.y >= h.y && q.bottom <= h.bottom + 1
              && q.x >= 0 && q.right <= innerWidth && q.y >= 0 && q.bottom <= innerHeight,
              hit: hit === b || b.contains(hit), width: q.width, height: q.height }
          }) }
      })
      expect(m.overflow, 'no wave-header horizontal overflow').toBeLessThanOrEqual(1)
      expect(m.buttons.every(b => b.inside && b.hit && b.width >= 27 && b.height >= 14), JSON.stringify(m.buttons)).toBe(true)
    })
  }
})

test.describe('the puck is one fixed size everywhere', () => {
  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESK]] as const) {
    test(`74x15 on ${name}, on both week surfaces and in the palette`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await login(page)
      const want = await puckSize(page)
      expect(want, 'the two custom properties every grid derives from').toEqual({ w: 74, h: 15 })

      for (const surface of ['viewsched', 'editsched'] as const) {
        await go(page, surface)
        const odd = await page.evaluate(([sel, w, h]) => {
          const root = document.getElementById(sel === 'editsched' ? 'eWeek' : 'vWeek')!
          return [...root.querySelectorAll('.puck')]
            .map(el => { const r = el.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1) } })
            .filter(r => r.w !== w || r.h !== h)
            .slice(0, 4)
        }, [surface, want.w, want.h] as const)
        expect(odd, `${surface}: every puck is exactly --puck-w x --puck-h`).toEqual([])
      }

      /* the palette is built by the same builders and must match */
      const pal = await page.evaluate(() => [...document.querySelectorAll('#eRoster .rpuck .puck')]
        .map(el => { const r = el.getBoundingClientRect(); return +r.width.toFixed(1) }))
      expect(pal.length, 'the palette drew some pucks to measure').toBeGreaterThan(0)
      expect([...new Set(pal)], 'palette pucks are the same width as week pucks').toEqual([want.w])
    })

    test(`the ARMED palette's struck entries keep the puck 74x15 on ${name}`, async ({ page }) => {
      /* .rpuck.no.haswhy is a COLUMN flex container (reason printed under the
         name), and the shared `.rpuck .puck` rule pins flex-basis to --puck-w
         — which in a column governs HEIGHT, so every struck entry drew a
         74x74 grey slab (owner, 14 Aug 26). Only a real layout engine can see
         it: jsdom proves which class was emitted, not what it painted. */
      await page.setViewportSize(viewport)
      await login(page)
      await go(page, 'editsched')
      /* arm through a programme row's append cell — Monday's seed has every
         flying seat crewed, and this arm bars enough names to draw .haswhy */
      await page.evaluate(() => {
        (document.querySelector('#eWeek [data-fill^="a:0"]') as HTMLElement).click()
      })
      await expect(page.locator('#eRoster .ros-arm')).toBeVisible()
      const struck = page.locator('#eRoster .rpuck.no.haswhy')
      expect(await struck.count(), 'this arm drew struck entries with reasons').toBeGreaterThan(0)
      const want = await puckSize(page)
      const odd = await page.evaluate(([w, h]) => [...document.querySelectorAll('#eRoster .rpuck .puck')]
        .map(el => { const r = el.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1) } })
        .filter(r => r.w !== w || r.h !== h).slice(0, 4), [want.w, want.h] as const)
      expect(odd, 'every armed-palette puck is exactly --puck-w x --puck-h').toEqual([])
      /* and the armed list carries no day-wide fade — a name is either normal
         (plannable) or struck with its reason (owner, 14 Aug 26) */
      expect(await page.locator('#eRoster .rpuck.busy, #eRoster .rpuck.standby').count()).toBe(0)
    })
  }

  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESK]] as const) {
    test(`the SANS Availability palette section holds its geometry on ${name}`, async ({ page }) => {
      /* The .rall.rsans band (14 Aug 26) lists every SANS member with an
         F/O/A-style badge as a SIBLING of the .rpuck — never nested inside
         it, because .rpuck.no.haswhy is a flex COLUMN and a nested child
         would ride the 74x74 flex-basis trap the armed-palette test above
         pins. jsdom proves the markup shape; only a real layout engine can
         prove the badge does not distort the puck or run the row sideways. */
      await page.setViewportSize(viewport)
      await login(page)
      await go(page, 'editsched')
      const want = await puckSize(page)

      /* the section exists, the old per-column sub-bands are gone */
      await expect(page.locator('#eRoster .rall.rsans')).toHaveCount(1)
      expect(await page.locator('#eRoster .rcol .rh.sans').count()).toBe(0)
      expect(await page.locator('#eRoster .rall.rsans .rpuck .puck').count()).toBeGreaterThan(0)

      /* RECORD-LESS SANS ARE STRUCK BY DEFAULT, WITH NOTHING ARMED (owner bug
         report, 14 Aug 26) — the seed week files no SANS record for Monday,
         so every one of the eleven SANS bodies here should already read
         .rpuck.no with no slot armed at all: the title carries the reason,
         and no .rwhy is printed (that is an ARMED-only affordance — a phone
         has no hover, but there is also no slot yet to be refused from). */
      const unarmedStruck = page.locator('#eRoster .rall.rsans .rpuck.no')
      expect(await unarmedStruck.count(), 'record-less SANS strike with nothing armed').toBeGreaterThan(0)
      expect(await page.locator('#eRoster .rall.rsans .rpuck.no .rwhy').count(), 'no printed reason while unarmed').toBe(0)
      expect(await unarmedStruck.first().getAttribute('title') || '')
        .toContain('SANS — no availability filed for today')

      /* file a record through the probe bridge — NEW shape (owner rework, 14
         Aug 26): one offered window on the row's own allday/s/e fields, and
         `sans` reduced to which events are ticked. The letters+window badge
         must appear beside the puck, filing it must clear the unarmed
         strike, and none of it may touch the puck's size or overflow the row. */
      await page.evaluate(() => {
        const w = window as any
        w.INPUTS.unshift({ person: 'vinci', date: 'Jul 13', allday: false, s: 480, e: 720,
          type: 'SANS Availability', sans: { f: true, o: true },
          iid: 'e2e-sans', mod: 'now' })
        w.afterSchedMutate(); w.renderEditWeek()
      })
      const badge = page.locator('#eRoster .rsans-row:has([data-person="vinci"]) .rsans-b')
      await expect(badge).toHaveText('F/O · 08:00–12:00')
      const vinciCls = await page.locator('#eRoster .rall.rsans .rpuck[data-person="vinci"]').getAttribute('class')
      expect(vinciCls || '', 'filing a record clears the unarmed strike').not.toMatch(/\bno\b/)
      const geo = await page.evaluate(([w, h]) => {
        const row = document.querySelector('#eRoster .rsans-row [data-person="vinci"]')!.closest('.rsans-row') as HTMLElement
        const puck = row.querySelector('.puck')!.getBoundingClientRect()
        const b = row.querySelector('.rsans-b')!.getBoundingClientRect()
        return { pw: +puck.width.toFixed(1), ph: +puck.height.toFixed(1),
          besides: b.left >= puck.right, spill: row.scrollWidth - row.clientWidth }
      }, [want.w, want.h] as const)
      expect(geo.pw, 'the badge does not resize the puck').toBe(want.w)
      expect(geo.ph).toBe(want.h)
      expect(geo.besides, 'the badge sits beside the puck, not on it').toBe(true)
      expect(geo.spill, 'the row does not run sideways').toBeLessThanOrEqual(0)

      /* widen the offer to ALL DAY before arming — the ONE window covers
         every ticked event now (rework, 14 Aug 26), so the 08:00–12:00
         window the badge check above used would legitimately print
         "available … only" against an OFT box running outside it; "covering"
         means the record's window covers the slot, not the old per-event
         all-day flag */
      await page.evaluate(() => {
        const w = window as any
        const rec = w.INPUTS.find((x: any) => x.iid === 'e2e-sans')
        rec.allday = true; delete rec.s; delete rec.e
        w.afterSchedMutate(); w.renderEditWeek()
      })

      /* arm an OFT row through its append cell (the week draws no empty sim
         seat cell — a missing crewman simply is not there, so the append cell
         is the armable address, same as the armed-palette test above uses
         a:0): record-less SANS entries strike with a printed SANS reason, the
         record covering OFT does not, and every puck in the section keeps its
         size through the .haswhy column swap */
      await page.evaluate(() => {
        (document.querySelector('#eWeek [data-fill="s:0.oft.3.+"]') as HTMLElement).click()
      })
      await expect(page.locator('#eRoster .ros-arm')).toBeVisible()
      const struck = page.locator('#eRoster .rall.rsans .rpuck.no.haswhy')
      expect(await struck.count(), 'record-less SANS entries strike').toBeGreaterThan(0)
      expect((await struck.first().locator('.rwhy').textContent()) || '').toMatch(/^SANS/)
      const vinciWhy = await page.evaluate(() => {
        const rp = document.querySelector('#eRoster .rall.rsans .rpuck[data-person="vinci"]') as HTMLElement
        return (rp.querySelector('.rwhy')?.textContent) || ''
      })
      expect(vinciWhy, 'an offer covering OFT raises no SANS reason').not.toMatch(/^SANS/)
      const odd = await page.evaluate(([w, h]) => [...document.querySelectorAll('#eRoster .rall.rsans .rpuck .puck')]
        .map(el => { const r = el.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1) } })
        .filter(r => r.w !== w || r.h !== h).slice(0, 4), [want.w, want.h] as const)
      expect(odd, 'every SANS-section puck is exactly --puck-w x --puck-h while armed').toEqual([])
    })

    test(`the SANS Availability card grid holds its geometry on ${name}`, async ({ page }) => {
      /* The week's SANS group (owner rework, 14 Aug 26) draws a compact CSS
         grid of cards instead of a row per record — the point is 26 filed
         offers reading as 2-3 rows of cards, not 26 full-width rows.
         auto-fill decides the column count at any width, so read it straight
         off the computed style rather than re-deriving it from card rects. */
      await page.setViewportSize(viewport)
      await login(page)
      await go(page, 'editsched')
      await page.evaluate(() => {
        const w = window as any, dt = 'Jul 13'
        const recs = [
          { person: 'ipman', date: dt, allday: true, type: 'SANS Availability', sans: { f: true }, mod: 'now',
            remarks: 'No more inputs or changes needed after this window closes on Friday' },
          { person: 'romeo', date: dt, allday: true, type: 'SANS Availability', sans: { o: true }, mod: 'now' },
          { person: 'nick', date: dt, allday: false, half: 'am', type: 'SANS Availability', sans: { a: true }, mod: 'now' },
          { person: 'waldo', date: dt, allday: false, half: 'pm', type: 'SANS Availability', sans: { f: true, o: true }, mod: 'now' },
        ]
        recs.forEach((r: any) => w.INPUTS.unshift(r))
        w.afterSchedMutate(); w.renderEditWeek()
      })
      const grid = page.locator('#eWeek .sec-sans .sanscards').first()
      await expect(grid).toBeVisible()
      expect(await grid.locator('.sanscard').count()).toBeGreaterThanOrEqual(4)
      const cols = await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)
      expect(cols, `${name}: at least ${name === 'desktop' ? 3 : 2} SANS cards to a row`)
        .toBeGreaterThanOrEqual(name === 'desktop' ? 3 : 2)
      const pageOver = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(pageOver, 'the SANS card grid causes no horizontal document overflow').toBeLessThanOrEqual(0)
      /* the remark WRAPS instead of clipping (owner, 26 Aug 26): a long
         remark spans more than one line inside its fixed-width card — no
         sideways overflow, the card grows down instead */
      const rmk = await grid.locator('.sanscard-r').first().evaluate((el: any) => ({
        overX: el.scrollWidth - el.clientWidth,
        lines: Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)),
      }))
      expect(rmk.overX, 'the remark no longer clips sideways').toBeLessThanOrEqual(1)
      expect(rmk.lines, 'the long remark wrapped onto multiple lines').toBeGreaterThanOrEqual(2)
    })
  }

  test('the seat column of the form grid is derived from --puck-w', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    /* calc(var(--puck-w)*2 + 16px) — two pucks side by side plus the gaps.
       A hard-coded pixel value here is how the grid and the puck drift apart. */
    const { col, want } = await page.evaluate(() => {
      const f = document.querySelector('#vWeek .form')!
      const w = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--puck-w'))
      return { col: getComputedStyle(f).gridTemplateColumns.split(' ')[3], want: w * 2 + 16 }
    })
    expect(parseFloat(col)).toBeCloseTo(want, 1)
  })
})

test.describe('free text wraps instead of overflowing', () => {
  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESK]] as const) {
    test(`no free-text cell spills its box on ${name}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await login(page)
      for (const surface of ['viewsched', 'editsched'] as const) {
        await go(page, surface)
        const bad = await page.evaluate(([sel, q]) => {
          const root = document.getElementById(sel === 'editsched' ? 'eWeek' : 'vWeek')!
          return [...root.querySelectorAll(q)]
            .filter(el => el.scrollWidth - el.clientWidth > 1)
            .map(el => (el.className || '?').split(' ')[0] + ' +' + (el.scrollWidth - el.clientWidth))
            .slice(0, 5)
        }, [surface, FREETEXT] as const)
        expect(bad, `${surface}: free text stays inside its own cell`).toEqual([])
      }
    })
  }

  test('and it wraps because of the two rules that make it wrap', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    /* overflow-wrap:anywhere alone is not enough — a grid/flex child defaults
       to min-width:auto, which refuses to shrink below its longest word and
       widens the whole column instead. Both rules, or neither works. */
    const missing = await page.evaluate(q => [...document.querySelectorAll('#vWeek ' + q)]
      .map(el => ({ cls: (el.className || '?').split(' ')[0], cs: getComputedStyle(el) }))
      .filter(x => x.cs.overflowWrap !== 'anywhere' || x.cs.minWidth !== '0px')
      .map(x => `${x.cls} wrap:${x.cs.overflowWrap} min:${x.cs.minWidth}`)
      .slice(0, 5), PROSE)
    expect(missing.length, 'every prose cell carries both rules').toBe(0)
    expect(missing).toEqual([])
  })

  test('a whole week of jammed free text still gains no sideways swipe', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'viewsched')
    const JAM = 'shahdbsbsnanansjsnsnsjsjmsnsnsnsnsnsnsnnsndbdndnsnsnsnsns'
    await page.evaluate(jam => {
      const w = window as any
      const d = w.DAYS[0]
      d.allhands = [{ prog: 'SODB ' + jam, sub: jam, str: '0745', end: '0815', who: [] }]
      d.notes = ['EP: ' + jam]
      ;(d.ground || (d.ground = [])).push({ prog: jam, str: '1000', end: '1030', who: '', rmks: jam })
      w.validate(); w.renderSchedule()
    }, JAM)
    await page.waitForTimeout(400)
    const r = await page.evaluate(() => {
      const day = document.querySelector('#vWeek [data-day="0"]') as HTMLElement
      const jammed = [...day.querySelectorAll('.ah-row')].find(x => /shahdbsbsna/.test(x.textContent || ''))
      return {
        dayOver: Math.max(0, day.scrollWidth - day.clientWidth),
        pageOver: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        lines: jammed ? Math.round((jammed.querySelector(':scope>.nm') as HTMLElement).getBoundingClientRect().height) : -1,
      }
    })
    expect(r.dayOver, 'the day column does not widen into a swipe').toBe(0)
    expect(r.pageOver, 'and neither does the page').toBe(0)
    expect(r.lines, 'the row grew taller instead — the text really is there').toBeGreaterThan(26)
  })
})

test.describe('the week pans by whole day boxes', () => {
  test('one arrow click = one day box, and the proxy scrollbar maps 1:1', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'viewsched')
    /* the step is the live box+gap, exactly as pan.ts measures it — a day box
       is not scrollWidth/days once the gaps are counted */
    const step = await page.evaluate(() => {
      const ds = document.querySelectorAll('#vWeek .day')
      return ds.length > 1 ? Math.round((ds[1] as HTMLElement).offsetLeft - (ds[0] as HTMLElement).offsetLeft) : 0
    })
    expect(step, 'a day box has a width to pan by').toBeGreaterThan(0)

    /* the real arrow buttons, so this covers the wiring too */
    const zero = await scrollTo(page, '#vWeek', 0)
    const one = await pan(page, '#vWeek', 1, zero)
    expect(Math.abs(one - step), 'one click moved exactly one day box').toBeLessThanOrEqual(2)

    const two = await pan(page, '#vWeek', 1, one)
    expect(Math.abs(two - step * 2), 'and the next click moved exactly one more').toBeLessThanOrEqual(2)

    const back = await pan(page, '#vWeek', -1, two)
    expect(Math.abs(back - step), 'and back again, one box at a time').toBeLessThanOrEqual(2)

    /* the proxy scrollbar is a linear map of the week's own scroll — the echo
       guard (HS_EPS) must not cost it accuracy */
    const map = await page.evaluate(() => {
      const w = document.querySelector('#vWeek') as HTMLElement
      const trk = document.querySelector('.hs-track') as HTMLElement
      if (!trk) return null
      const over = w.scrollWidth - w.clientWidth, tmax = trk.scrollWidth - trk.clientWidth
      return { want: Math.round((w.scrollLeft / over) * tmax), got: Math.round(trk.scrollLeft) }
    })
    if (map) expect(Math.abs(map.got - map.want), 'the proxy sits where the week is').toBeLessThanOrEqual(2)
  })

  test('an edit does not throw the week back to Monday', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')
    const before = await scrollTo(page, '#eWeek', 400)
    expect(before, 'the week scrolled far enough to notice a jump').toBeGreaterThan(0)

    await page.evaluate(() => { const w = window as any; w.txtSet('dn:0.0', 'GEOMETRY PROBE'); w.afterSchedMutate() })
    await page.waitForTimeout(300)
    expect(await settle(page, '#eWeek'), 'an edit holds the scroll').toBe(before)
  })

  /* his D1529 (31 Oct 26 — "A — a day at a time"): a man carried with the mouse and held at the week's side steps the
     week one day, as one ‹ / › press does, after a short wait; a pass through the side moves nothing; Monday and Sunday
     are the ends. On his PC's size, with the crew panel open — the week's right side is where it meets the panel. */
  test('a man held at the week\'s side steps the week a day, and never past Monday (D1529)', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 730 })
    await login(page)
    await go(page, 'editsched')
    await scrollTo(page, '#eWeek', 0)
    const g = await page.evaluate(() => {
      const w = document.getElementById('eWeek')!, r = w.getBoundingClientRect()
      const ds = w.querySelectorAll('.day:not(.peek)')
      const p = [...document.querySelectorAll('#eRoster .rpuck[data-person] .puck')].map(e => e.getBoundingClientRect()).find(b => b.width && b.top > 250 && b.bottom < 650)
      return { right: Math.round(r.right), step: Math.round((ds[1] as HTMLElement).offsetLeft - (ds[0] as HTMLElement).offsetLeft),
        crew: p ? { x: Math.round(p.left + p.width / 2), y: Math.round(p.top + p.height / 2) } : null }
    })
    expect(g.crew, 'a man in the crew panel').toBeTruthy()
    const sl = () => page.evaluate(() => Math.round(document.getElementById('eWeek')!.scrollLeft))
    await page.mouse.move(g.crew!.x, g.crew!.y); await page.mouse.down()
    await page.mouse.move(g.right - 12, 420, { steps: 12 })               // through the side, then held there
    await page.waitForTimeout(250)
    expect(await sl(), 'not before the wait').toBe(0)
    await expect.poll(sl, { timeout: 4000, message: 'held: the week steps one day' }).toBeGreaterThanOrEqual(g.step - 2)
    await page.mouse.move(600, 420, { steps: 4 })                         // away from the side: it stops
    const one = await settle(page, '#eWeek')
    const days = Math.round(one / g.step)
    expect(days, 'at least one day').toBeGreaterThanOrEqual(1)
    expect(Math.abs(one - days * g.step), 'whole days only — never a part of one').toBeLessThanOrEqual(2)
    await page.waitForTimeout(800)
    expect(await sl(), 'away from the side nothing more moves').toBe(one)
    await page.keyboard.press('Escape'); await page.mouse.up()

    await scrollTo(page, '#eWeek', 0)
    const wk = await page.evaluate(() => (window as any).CURWEEK)
    await page.mouse.move(g.crew!.x, g.crew!.y); await page.mouse.down()
    await page.mouse.move(600, 420, { steps: 8 }); await page.mouse.move(8, 420, { steps: 8 })
    await page.waitForTimeout(1600)
    expect(await sl(), 'Monday at the front: held at the left, nothing moves').toBe(0)
    expect(await page.evaluate(() => (window as any).CURWEEK), 'and no other week loads').toBe(wk)
    await page.keyboard.press('Escape'); await page.mouse.up()
  })
})

test('a hole in a programme row renders no element at all', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  /* an empty name rendered as an empty <span class=itxt> is a zero-width flex
     item that still eats the row's gap, so every later puck slides left of
     where its column says it should be. The builder must emit nothing. */
  const r = await page.evaluate(() => {
    const w = window as any
    const d = w.DAYS[0]
    const row = (d.allhands || [])[0]
    if (!row) return null
    const people = Object.keys(w.PEOPLE).filter(x => !w.PEOPLE[x].special)
    row.who = [w.PEOPLE[people[0]].cs, w.PEOPLE[people[1]].cs]
    w.afterSchedMutate()
    return { cs: [w.PEOPLE[people[0]].cs, w.PEOPLE[people[1]].cs] }
  })
  test.skip(!r, 'the seed day has no squadron-wide row to plant into')
  await page.waitForTimeout(350)
  const solid = await page.evaluate(() => {
    const row = document.querySelector('#eWeek [data-day="0"] .ah-row .ppl') as HTMLElement
    return { empties: row.querySelectorAll('.itxt').length, lefts: [...row.querySelectorAll('.seat')].map(e => Math.round(e.getBoundingClientRect().left)) }
  })

  /* now punch a hole in the middle and re-render */
  await page.evaluate(cs => {
    const w = window as any
    w.DAYS[0].allhands[0].who = [cs[0], '', cs[1]]
    w.afterSchedMutate()
  }, r!.cs)
  await page.waitForTimeout(350)
  const holed = await page.evaluate(() => {
    const row = document.querySelector('#eWeek [data-day="0"] .ah-row .ppl') as HTMLElement
    return { empties: row.querySelectorAll('.itxt').length, lefts: [...row.querySelectorAll('.seat')].map(e => Math.round(e.getBoundingClientRect().left)) }
  })
  expect(holed.empties, 'the hole rendered no element').toBe(solid.empties)
  expect(holed.lefts, 'so the pucks either side did not shift').toEqual(solid.lefts)
})

/* THE BOARD'S DUTY ROWS ON A PHONE (owner sweep, 6 Aug 26). `.sb-arow.c6r` is
   two classes where the phone rule is one, and a media query adds no
   specificity, so the six-column desktop template kept winning at 390px: the
   ITEM column — the only thing saying WHICH duty a row is — collapsed to a
   14px stub while START and END stayed perfectly legible beside it. Desktop
   was always fine, which is why it went unseen. */
test('the board\'s duty rows keep a readable ITEM column on a phone', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(1))
  await page.waitForSelector('#schedBoard .sb-arow .ain')

  const m = await page.evaluate(() => {
    /* the ROLE/ITEM boxes only — NOT `.rmkin`, which rides the pucks' row and
       holds arbitrarily long text (owner, 16 Aug 26), so it must not be read
       as the ITEM column being crushed.
       TAG-AGNOSTIC since 20 Aug 26, and that matters more than it looks: these
       were `input.ain` until the wrapping pass made them textareas, at which
       point the selector matched NOTHING, `named` came back empty and the
       `test.skip` below fired — so this gate quietly stopped running instead
       of failing. Do not put a tag back into it. */
    const ins = [...document.querySelectorAll('#schedBoard .sb-arow.c6r .ain:not(.rmkin)')] as HTMLTextAreaElement[]
    const named = ins.filter(e => (e.value || '').trim().length > 2)
    if (!named.length) return null
    return {
      /* nothing may be squeezed narrower than the text it holds */
      worstOverflow: Math.max(...named.map(e => e.scrollWidth - e.clientWidth)),
      narrowest: Math.min(...named.map(e => Math.round(e.getBoundingClientRect().width))),
      columns: getComputedStyle(named[0].parentElement!).gridTemplateColumns.split(' ').length,
    }
  })
  test.skip(!m, 'no named duty row on the seed board')
  /* FIVE since 31 Aug 26 — the leading MARKER track added with the drag grip (was
     FOUR: the 20 Aug remarks-alignment spacer). The point of this assertion is that
     the DESKTOP template is not winning here, which it still makes. */
  expect(m!.columns, 'the phone template is not the desktop one').toBe(5)
  expect(m!.worstOverflow, 'the item name is not clipped by its own box').toBeLessThanOrEqual(0)
  expect(m!.narrowest, 'and the item column is actually readable').toBeGreaterThan(80)
})

/* EVERY REMARKS BOX RIDES THE PUCKS' ROW, AT ALL TIMES (owner, 16 Aug 26 —
   "beside the pucks on the right, same row, aligned with the B"). The phone
   board used to HIDE an empty remarks box on a c6r row and reveal one at a
   time behind a "+"; the owner asked for every box to show, sharing the pucks'
   row where it costs no extra line. Only a real browser can prove the box is
   drawn beside the pucks (not below), overlapping their row band and sitting
   to their right — jsdom reports every rect as 0×0. */
test('phone: the remarks box shares the pucks row, to their right, with no + reveal', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  const row = '#schedBoard .sb-panel.duty [data-move="mv:d.0.0.0"]'
  await page.waitForSelector(`${row} .rmkin`, { state: 'visible' })

  const m = await page.evaluate((sel) => {
    const r = document.querySelector(sel) as HTMLElement
    const box = r.querySelector('.rmkin') as HTMLElement
    const ppl = r.querySelector('.ppl') as HTMLElement
    const b = box.getBoundingClientRect(), p = ppl.getBoundingClientRect()
    /* two bands overlap vertically when neither sits entirely below the other */
    const sameRow = b.top < p.bottom && p.top < b.bottom
    return {
      boxShown: b.height > 0 && getComputedStyle(box).display !== 'none',
      anyReveal: !!document.querySelector('#schedBoard [data-rmkadd]'),
      sameRow,
      toTheRight: b.left >= p.left + p.width - 1,   // remarks starts at or past the pucks' right edge
    }
  }, row)
  expect(m.boxShown, 'the empty box is drawn, not hidden').toBe(true)
  expect(m.anyReveal, 'the reveal + is gone from the whole board').toBe(false)
  expect(m.sameRow, 'the remarks box rides the same row as the pucks').toBe(true)
  expect(m.toTheRight, 'and sits to the right of them').toBe(true)
})

test('desktop: every remarks box stays put, empty or not, with no reveal button anywhere', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#schedBoard .sb-arow.c6r .rmkin')

  const m = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll('#schedBoard .sb-arow.c6r .rmkin')] as HTMLElement[]
    return {
      total: boxes.length,
      hiddenBoxes: boxes.filter(b => getComputedStyle(b).display === 'none').length,
      anyReveal: document.querySelectorAll('#schedBoard [data-rmkadd]').length,
    }
  })
  expect(m.total, 'the seed day has c6r rows to check').toBeGreaterThan(0)
  expect(m.hiddenBoxes, 'desktop has the width for every remarks box, empty or not').toBe(0)
  expect(m.anyReveal, 'and never shows the retired reveal control').toBe(0)
})

/* A CALLSIGN THAT DOES NOT FIT MUST LOOK CUT (owner sweep, 6 Aug 26). The rule
   asked for an ellipsis and never got one — `text-overflow` is ignored on a
   flex container — so a long name was hard-clipped and "Wrangler" read as
   "Wrangl". Only a browser can catch this: jsdom has no layout, so scrollWidth
   and clientWidth are both 0 there and nothing ever overflows. */
test('a callsign too long for its puck fades instead of being clipped clean', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'viewsched')

  const m = await page.evaluate(() => {
    const nms = [...document.querySelectorAll('#vWeek .puck .nm')] as HTMLElement[]
    const over = (n: HTMLElement) => n.scrollWidth - n.clientWidth
    const cut = nms.filter(n => over(n) > 0)
    const fits = nms.filter(n => over(n) <= 0)
    const cs = (n: HTMLElement) => getComputedStyle(n)
    return {
      cutCount: cut.length, fitCount: fits.length,
      /* the fade has to be on the element that does the clipping */
      mask: cut[0] ? (cs(cut[0]).maskImage || (cs(cut[0]) as any).webkitMaskImage) : null,
      display: cut[0] ? cs(cut[0]).display : null,
      /* and the box itself must not have moved to make room for it */
      puck: cut[0] ? (() => { const r = cut[0].closest('.puck')!.getBoundingClientRect()
        return { w: +r.width.toFixed(1), h: +r.height.toFixed(1) } })() : null,
    }
  })
  test.skip(m.cutCount === 0, 'no callsign in the seed week is long enough to be cut')
  expect(m.fitCount, 'and some names do fit, so the rule is not just always-on').toBeGreaterThan(0)
  expect(m.display, 'a flex container would silently ignore the overflow rules').toBe('block')
  expect(m.mask, 'the overflowing name is faded, not clipped clean').toContain('gradient')
  expect(m.puck, 'and the puck is still the measured box').toEqual({ w: 74, h: 15 })
})

/* A FLYING LINE'S CALLSIGN: THE WHOLE NAME, ALWAYS ([AMEND-SMALL-SEEN] 3 + [ABSENCE-SMALL-SEEN] 3, 28 Sep 26; D367,
   29 Sep 26). VIPER and COBRA were drawn "…" on the edit week, W6LINE "…" on View-only Sched; then, with the column
   widened, his iPhone still cut W6LINE ("W6LI…") — the app loads no font, so every device draws its own and a width that
   fits on one machine is cut on another. So the name wraps and grows (D367): every name, THUNDERBOLTS included, shows
   whole on both weeks at a desktop and a phone — inside its cell, never "…" — whatever font the machine draws it in;
   on a desktop a six still takes one line (the column's measured width). The phone board's box is `sf-d3`'s walk. */
test.describe('a flying line\'s callsign shows six letters whole', () => {
  const NAMES = ['VIPER', 'W6LINE', 'RANGER', 'THUNDERBOLTS']   // the seed Monday holds four flying lines
  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESK]] as const) {
    test(`on ${name}, on both weeks`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await login(page)
      /* the first day's flying lines take the names; a day not yet published, so both weeks draw them */
      const placed = await page.evaluate((names) => {
        const w = window as any, d = w.DAYS[0]; let i = 0
        for (const wv of d.waves || []) for (const f of wv.formations || []) if (i < names.length) f.cs = names[i++]
        w.renderSchedule(); return i
      }, NAMES)
      expect(placed, 'the first day holds a flying line for every name').toBe(NAMES.length)
      for (const [page_, sel] of [['editsched', '#eWeek'], ['viewsched', '#vWeek']] as const) {
        await go(page, page_)
        const rows = await page.evaluate(({ sel, names }) => [...document.querySelectorAll(`${sel} .day`)].slice(0, 1)
          .flatMap(day => [...day.querySelectorAll('.fcell.csmsn b')] as HTMLElement[])
          .filter(b => names.includes((b.textContent || '').trim()))
          .map(b => {
            const tx = (b.querySelector('.ntx') || b) as HTMLElement
            const range = document.createRange(); range.selectNodeContents(tx)
            const br = b.getBoundingClientRect(), cell = b.closest('.fcell') as HTMLElement, cr = cell.getBoundingClientRect()
            const rects = [...range.getClientRects()]
            /* whole = every letter's box inside the name's box and inside the cell, nothing scrolled out of either,
               and no "…" drawn in place of letters */
            const inside = rects.every(q => q.left >= br.left - 0.5 && q.right <= br.right + 0.5 && q.bottom <= cr.bottom + 0.5)
            const cs = getComputedStyle(b)
            return { text: (b.textContent || '').trim(), cut: !inside || b.scrollWidth > b.clientWidth + 1 || cell.scrollHeight > cell.clientHeight + 1,
              ellipsis: cs.textOverflow === 'ellipsis', lines: new Set(rects.map(q => Math.round(q.top))).size }
          }), { sel, names: NAMES })
        for (const n of NAMES) {
          const r = rows.find(x => x.text === n)
          expect(r, `${page_}: ${n} is drawn`).toBeTruthy()
          expect(r!.cut, `${page_}: ${n} shows whole, inside its cell`).toBe(false)
          expect(r!.ellipsis, `${page_}: ${n} is never drawn with "…"`).toBe(false)
          if (name === 'desktop' && n !== 'THUNDERBOLTS') expect(r!.lines, `${page_}: on a desktop ${n} takes one line`).toBe(1)
        }
      }
    })
  }
})

/* A CHANGED TIME ADDS NO HEIGHT AND IS NOT CUT ([AL-LOOK] step 3 — his D2619 takes the "ALn" words off a changed
   thing; this test's purpose is kept from [AMEND-SMALL-SEEN] 4, 28 Sep 26). The old trailing tag was cut to "AL" in a
   flying line's narrow B/TO and LD boxes and ran over the people column beside a duty's start, so it was moved onto a
   line of its own under the time, and the row grew. Now the mark is the time's own colour and a 1px line in the
   letters' own room: in every narrow time box, on both weeks, at a phone and a desktop, marking a time (published AL1,
   then waiting) changes neither its row's height nor its own box, draws no ::after, and leaves the digits whole inside
   the box that clips them. */
test.describe('a changed time adds no height and is not cut', () => {
  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESK]] as const) {
    test(`on ${name}, in the flying line and the list rows, on both weeks`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await login(page)
      for (const [page_, sel] of [['editsched', '#eWeek'], ['viewsched', '#vWeek']] as const) {
        await go(page, page_)
        const got = await page.evaluate(sel => {
          /* one time of each kind, marked as issued in AL1 the way the renderer marks it (the attribute alone) */
          const pick = (q: string) => [...document.querySelectorAll(`${sel} ${q}`)].find(e => /^\d{1,2}:\d{2}$/.test((e.textContent || '').trim())) as HTMLElement | undefined
          const kinds: Record<string, HTMLElement | undefined> = {
            /* TO above LD in the third cell since D1026 (19 Oct 26) — the R box above B in the second */
            'take-off': pick('.form .fcell.ld > span:first-child'), landing: pick('.form .fcell.ld > span:last-child'),
            'list start': pick('.ah-row .t, .pl-row .t'),
          }
          const out: Record<string, any> = {}
          const box = (el: HTMLElement) => { const row = (el.closest('.form,.ah-row,.pl-row') || el.parentElement) as HTMLElement, r = el.getBoundingClientRect()
            let clip: DOMRect | null = null
            for (let a = el.parentElement; a && a !== row.parentElement; a = a.parentElement) if (/hidden|clip/.test(getComputedStyle(a).overflowX)) { clip = a.getBoundingClientRect(); break }
            return { row: row.getBoundingClientRect().height, w: r.width, h: r.height, after: getComputedStyle(el, '::after').content,
              whole: !clip || (r.left >= clip.left - 0.5 && r.right <= clip.right + 0.5) } }
          for (const [k, el] of Object.entries(kinds)) {
            if (!el) { out[k] = 'missing'; continue }
            const plain = box(el)
            el.setAttribute('data-alc', '1'); const issued = box(el); el.removeAttribute('data-alc')
            el.setAttribute('data-alp', '1'); el.setAttribute('data-aln', '1'); const waiting = box(el); el.removeAttribute('data-alp'); el.removeAttribute('data-aln')
            out[k] = { plain, issued, waiting }
          }
          return out
        }, sel)
        for (const [k, v] of Object.entries(got)) {
          expect(v, `${page_}: a ${k} time is drawn`).not.toBe('missing')
          for (const st of ['issued', 'waiting'] as const) {
            expect([v[st].row, v[st].w, v[st].h], `${page_}: the ${st} ${k} time keeps its row's height and its own box`).toEqual([v.plain.row, v.plain.w, v.plain.h])
            expect(['none', 'normal'].includes(v[st].after), `${page_}: no "ALn" words after the ${st} ${k} time`).toBe(true)
            expect(v[st].whole, `${page_}: the ${st} ${k} time is whole inside its box`).toBe(true)
          }
        }
      }
    })
  }
})

/* THE READ-ONLY INPUT WINDOW READS AS READ-ONLY ([ABSENCE-SMALL-SEEN] 4, 28 Sep 26 — the re-test's W1). A member
   opening another man's input gets its body inert, but its fields were drawn as live boxes (the dropdown and its arrow,
   the remarks box, a text cursor). Locked, a field reads as its value: no box, no arrow, the plain cursor; his OWN
   input — the control — keeps its live boxes. (The walk sf-g4-readonly.mjs pictures both.) */
test('the read-only input window draws its locked fields as values, not boxes', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page, 'user')                                     // us = Ranger (bane), a member
  await go(page, 'inputs')
  await page.selectOption('#inFPerson', 'all')
  await page.locator('#inCalBtn').click()
  await page.waitForSelector('#inpCal')
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  for (let i = 0; i < 24; i++) {
    const cur = ((await page.locator('#inpCal .ic-mon').textContent()) || '').trim()
    if (cur === 'July 2026') break
    const [m, y] = cur.split(' ')
    await page.locator(`${y}-${String(months.indexOf(m) + 1).padStart(2, '0')}` < '2026-07' ? '#icNext' : '#icPrev').click()
    await page.waitForTimeout(250)
  }
  const look = async (mine: boolean) => {
    const iid = await page.evaluate(mine => {
      const w = window as any
      const c = [...document.querySelectorAll('#inpCal [data-iid]')].find(e => { const r = w.INPUTS.find((x: any) => x.iid === e.getAttribute('data-iid')); return r && (mine ? r.person === 'bane' : r.person !== 'bane') && (e as HTMLElement).offsetWidth })
      return c ? c.getAttribute('data-iid') : null
    }, mine)
    expect(iid, mine ? 'his own input in July' : 'another man\'s input in July').toBeTruthy()
    await page.locator(`#inpCal [data-iid="${iid}"]:visible`).first().click()
    await page.waitForSelector('#inpEditPop:not([hidden]) .inped-body')
    const got = await page.evaluate(() => {
      const body = document.querySelector('#inpEditPop .inped-body')!
      return { inert: body.hasAttribute('inert'), fields: [...body.querySelectorAll('select, input:not([type=checkbox]):not([type=radio]):not([type=file]), textarea')]
        .filter(e => (e as HTMLElement).offsetWidth).map(e => { const s = getComputedStyle(e); return { tag: e.tagName, bg: s.backgroundColor, bw: parseFloat(s.borderTopWidth), bc: s.borderTopColor, app: s.appearance, cursor: s.cursor } }) }
    })
    await page.locator('#inpEditPop #inpEditCancel').click()
    await page.waitForSelector('#inpEditPop', { state: 'hidden' })
    return got
  }
  const clear = (c: string) => /rgba\(0, 0, 0, 0\)|transparent/.test(c)
  const other = await look(false)
  expect(other.inert, 'another man\'s input opens read only').toBe(true)
  expect(other.fields.length).toBeGreaterThan(0)
  for (const f of other.fields) {
    expect(clear(f.bg) && (f.bw === 0 || clear(f.bc)), `a locked ${f.tag} draws no box`).toBe(true)
    if (f.tag === 'SELECT') expect(f.app, 'and no dropdown arrow').toBe('none')
    expect(f.cursor, `and no text cursor over a locked ${f.tag}`).toBe('default')
  }
  const own = await look(true)
  expect(own.inert, 'his own input opens to edit').toBe(false)
  expect(own.fields.every(f => !clear(f.bg)), 'THE CONTROL: his own fields keep their live boxes').toBe(true)
})

/* THE DESKTOP SCHEDULER-BOARD CHROME IS TIGHT (owner, 26 Aug 26 — a batch of
   "give me more working space" asks). Four things at once, all jsdom-invisible
   because they are height/row/border geometry: the action buttons match the
   shell topbar's compact height (they were 44px — a flex row stretching to the
   tallest child, which stacked an icon over its label); the CAT/Type/Quals
   strip shares the action row instead of taking a line of its own; those tabs
   carry NO bottom border (the History accordion's `.hl-grp` border used to
   bleed onto them); and the sign-off scrolls away because `.sb-boardwrap` is
   the scroller now, not `#sbBoard`. The desktop-only hides on the ‹ › arrows
   and the wide button must survive the compact-button rule. */
test('desktop: the scheduler-board chrome is tight — compact buttons on one action row, clean tabs', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  const shellH = await page.evaluate(() => {
    const b = document.querySelector('.topbar .abtn') as HTMLElement
    return b ? Math.round(b.getBoundingClientRect().height) : 28
  })
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbDone')   // ✕ Close is gone (D349) — ✓ Done is the one exit
  const m = await page.evaluate(() => {
    const shown = (el: Element | null) => !!el && getComputedStyle(el).display !== 'none'
    const top = (el: Element | null) => el ? Math.round(el.getBoundingClientRect().top) : null
    const actions = [...document.querySelectorAll('.sb-actions .abtn')]
      .filter(el => getComputedStyle(el).display !== 'none') as HTMLElement[]
    return {
      maxBtnH: Math.max(...actions.map(el => Math.round(el.getBoundingClientRect().height))),
      hlY: top(document.querySelector('.sb-hl')),
      actionsY: top(document.querySelector('.sb-actions')),
      /* the strip opens the SECOND line, below the calendar and left-aligned
         with it (owner, 26 Aug 26, the arrow drawing): .sb-break forces the
         wrap, so this holds at ANY width — before it, a wide screen kept the
         strip on line 1 because it happened to fit there */
      calBottom: Math.round(document.querySelector('#sbCal')!.getBoundingClientRect().bottom),
      calX: Math.round(document.querySelector('#sbCal')!.getBoundingClientRect().left),
      hlX: Math.round(document.querySelector('.sb-hl')!.getBoundingClientRect().left),
      tabBorders: [...document.querySelectorAll('.sb-hl .hl-grp')].map(el => getComputedStyle(el).borderBottomWidth),
      arrowsShown: shown(document.querySelector('.sb-nav .sb-arrow')),
      wideShown: shown(document.querySelector('.sb-widebtn')),
      boardwrapOY: getComputedStyle(document.querySelector('.sb-boardwrap')!).overflowY,
      boardOverflow: getComputedStyle(document.querySelector('#sbBoard')!).overflow,
    }
  })
  expect(m.maxBtnH, 'board action buttons match the shell topbar height').toBeLessThanOrEqual(shellH + 4)
  expect(Math.abs((m.hlY ?? 0) - (m.actionsY ?? 9999)), 'the highlight strip sits on the action row').toBeLessThanOrEqual(6)
  expect((m.hlY ?? 0) >= m.calBottom - 2, 'the strip sits BELOW the calendar button — the forced wrap held').toBe(true)
  expect(Math.abs(m.hlX - m.calX), 'and left-aligned under it').toBeLessThanOrEqual(8)
  expect(m.tabBorders.length, 'the three CAT/Type/Quals tabs are present').toBe(3)
  expect(m.tabBorders.every(b => b === '0px'), 'the highlight tabs carry no bottom border').toBe(true)
  expect(m.arrowsShown, 'the ‹ › day arrows stay hidden on desktop').toBe(false)
  expect(m.wideShown, 'the wide-layout button stays hidden on desktop').toBe(false)
  expect(['auto', 'scroll'], 'the board column is the scroller, so the sign-off scrolls away').toContain(m.boardwrapOY)
  expect(m.boardOverflow, 'the inner board no longer scrolls on its own').toBe('visible')

  /* and a click on a ‹ › week arrow drops NO blinking text caret in the chip
     (owner, 26 Aug 26 — the chips are <span> click targets, so without
     user-select:none a tap placed a collapsed selection in the glyph). */
  await page.click('.sb-days .sbweek')
  const caretInChip = await page.evaluate(() => {
    const s = window.getSelection()
    return !!(s && s.anchorNode && (s.anchorNode.parentElement as HTMLElement | null)?.closest('.sbday'))
  })
  expect(caretInChip, 'clicking a week arrow leaves no text caret in the chip').toBe(false)
})

/* THE EDIT-SCHEDULER AIRCREW COLUMN HIDES TO THE RIGHT (owner, 26 Aug 26 — "hide
   the placeholders list on the right of edit scheduler and it just animates to the
   right side"). jsdom proves the class toggles; only a real browser proves the
   column actually leaves the viewport and the week reclaims the freed width. */
test('desktop: the edit-scheduler aircrew column hides to the right and the week reclaims the width', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await page.waitForSelector('.ros-rail')
  const before = await page.evaluate(() => {
    const w = document.querySelector('.edit-board .week') as HTMLElement
    const e = document.querySelector('.edit-board .eroster') as HTMLElement
    return {
      railShown: getComputedStyle(document.querySelector('.ros-rail')!).display !== 'none',
      weekW: Math.round(w.getBoundingClientRect().width),
      erosterRight: Math.round(e.getBoundingClientRect().right), vw: window.innerWidth,
    }
  })
  expect(before.railShown, 'the hide/show rail is drawn on desktop').toBe(true)
  expect(before.erosterRight, 'the column starts on-screen').toBeLessThanOrEqual(before.vw + 1)

  await page.click('.ros-rail')
  await page.waitForTimeout(350) // the .24s slide settles
  const after = await page.evaluate(() => {
    const w = document.querySelector('.edit-board .week') as HTMLElement
    const e = document.querySelector('.edit-board .eroster') as HTMLElement
    return {
      collapsed: document.body.classList.contains('ros-collapsed'),
      weekW: Math.round(w.getBoundingClientRect().width),
      erosterLeft: Math.round(e.getBoundingClientRect().left), vw: window.innerWidth,
    }
  })
  expect(after.collapsed, 'the class is set').toBe(true)
  expect(after.erosterLeft, 'the column has slid off past the right edge').toBeGreaterThanOrEqual(after.vw - 2)
  expect(after.weekW, 'and the week reclaimed the freed width').toBeGreaterThan(before.weekW + 100)

  await page.click('.ros-rail')
  await page.waitForTimeout(350)
  const back = await page.evaluate(() => ({
    collapsed: document.body.classList.contains('ros-collapsed'),
    weekW: Math.round((document.querySelector('.edit-board .week') as HTMLElement).getBoundingClientRect().width),
  }))
  expect(back.collapsed, 'a second click brings it back').toBe(false)
  expect(Math.abs(back.weekW - before.weekW), 'the week returns to its docked width').toBeLessThanOrEqual(2)

  /* MID-SCROLL, THE SLIDE STAYS WHERE THE EYE IS. The resting column is
     position:sticky, so once the page is scrolled its pinned top is far from its
     static position — and the collapsed absolute rule alone would land it there,
     teleporting the panel up off-screen before the sideways slide (measured:
     top 8 → -888 at scrollY 1200 before the inline-top pin in interactions.ts). */
  await page.evaluate(() => window.scrollTo(0, 1200))
  await page.waitForTimeout(80)
  const pinned = await page.evaluate(() =>
    Math.round((document.querySelector('.edit-board .eroster') as HTMLElement).getBoundingClientRect().top))
  await page.click('.ros-rail')
  await page.waitForTimeout(30) // mid-slide — position already flipped to absolute
  const midSlide = await page.evaluate(() =>
    Math.round((document.querySelector('.edit-board .eroster') as HTMLElement).getBoundingClientRect().top))
  expect(Math.abs(midSlide - pinned), 'collapsing mid-scroll keeps the column at its pinned top — no vertical teleport').toBeLessThanOrEqual(2)
  await page.waitForTimeout(320)
  await page.click('.ros-rail') // restore for any test after us
  await page.waitForTimeout(350)
})

/* THE BOARD PEOPLE CELLS RESERVE A STEADY-HEIGHT TRAILING DROP ZONE (owner,
   26 Aug 26 — "can the screen be stable when I try to add in more pucks … the
   puck will not fill up the entire width … there's always an empty space to drop
   the pucks"). The zone is PERMANENT: its height never depends on drag state, so
   starting a drag reflows nothing — the earlier +ADD strip grew every people cell
   from zero at once and jumped the whole board out from under the finger. And a
   people row always keeps a bare patch to the RIGHT of its pucks (the zone grows
   into the row's leftover width, wrapping to its own line only once the pucks
   pack it), so a drop never lands on a seated puck and swaps it. jsdom has no
   layout, so only a browser can prove the heights. */
test('desktop: the board people cells keep a steady-height trailing drop zone', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .ppl[data-fill]')
  const m = await page.evaluate(() => {
    const cells = [...document.querySelectorAll('#sbBoard .ppl[data-fill]')] as HTMLElement[]
    const heights = () => cells.map(c => Math.round(c.getBoundingClientRect().height))
    const rest = heights()
    document.body.classList.add('dnd'); const dnd = heights(); document.body.classList.remove('dnd')
    document.body.classList.add('arming'); const arming = heights(); document.body.classList.remove('arming')
    const changed = rest.filter((h, i) => h !== dnd[i] || h !== arming[i]).length
    // a filled flat (non-grid) people cell leaves a trailing gap: the pucks stop
    // short of the cell's right edge, and its .addz drop zone fills the rest
    const filled = cells.find(c => !c.classList.contains('fcprcp') && c.querySelector('.puck'))!
    const cr = filled.getBoundingClientRect()
    const pucks = [...filled.querySelectorAll('.puck')] as HTMLElement[]
    const lastRight = Math.max(...pucks.map(p => p.getBoundingClientRect().right))
    const addz = filled.querySelector(':scope > .addz') as HTMLElement
    return { cellCount: cells.length, changed, addzH: Math.round(addz.getBoundingClientRect().height),
      trailingGap: Math.round(cr.right - lastRight) }
  })
  expect(m.changed, 'no cell changes height when a drag or arm starts — the board never jumps').toBe(0)
  expect(m.addzH, 'the drop zone holds a steady, usable height at rest').toBeGreaterThan(0)
  expect(m.trailingGap, 'the pucks never fill the full width — a bare drop patch always remains').toBeGreaterThan(20)
})

/* THE THREE CREW-REST STROKES, measured (owner, 6 Aug 26). Solid is his own
   breach, dashed is his own breach that a scheduler sanctioned, dotted is the
   day he CAUSES one. Vitest can prove which class the builder emitted and
   nothing more: jsdom applies no stylesheet, so "the dash renders as a dash"
   was untestable there — and it was not true. `.puck.warn.hard` puts a solid
   1.5px ring on any hard-flagged puck, `.boxdash` only added an outline on top
   of it, and the solid ring filled in every gap from behind: a sanctioned late
   show came out a fat solid red box, which is what the owner reported. */
test.describe('the crew-rest rings are three distinguishable strokes', () => {
  test('dashed is not filled in from behind, and dotted clears the solid ring', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')

    /* Drive the seed to a state that renders all three at once. The seed's one
       crew-rest breach (casper, Tue, traced back to Mon) is too deep for a late
       show to save — rest clears 10:45, step is 07:40 — so the
       remark alone leaves it solid; shortening crew rest is what puts it in the
       sanctioned band. Both go through the ordinary funnel. */
    const ok = await page.evaluate(() => {
      const w = window as any
      const seat = [...document.querySelectorAll('#eWeek [data-day="1"] .seat[data-slot]')]
        .find(s => s.querySelector('.puck[data-person="casper"]')) as HTMLElement | undefined
      if (!seat) return false
      w.txtSet('fr:' + seat.dataset.slot!.split('.').slice(0, 4).join('.'), 'LATE SHOW')
      w.VCONF.crewRest = 480
      w.afterSchedMutate()
      return true
    })
    test.skip(!ok, 'the seed no longer seats casper on the crew-rest line')
    await page.waitForTimeout(400)

    const r = await page.evaluate(() => {
      const read = (sel: string) => {
        const el = document.querySelector(sel) as HTMLElement
        if (!el) return null
        const cs = getComputedStyle(el), b = el.getBoundingClientRect()
        return { shadow: cs.boxShadow, style: cs.outlineStyle, width: parseFloat(cs.outlineWidth),
          off: parseFloat(cs.outlineOffset), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }
      }
      return { dash: read('#eWeek .puck.boxdash'), dot: read('#eWeek .puck.boxdot:not(.boxred)'),
        red: read('#eWeek .puck.boxred:not(.boxdot)') }
    })
    expect(r.dash, 'the sanctioned late show renders').not.toBeNull()
    expect(r.dot, 'and so does the day that caused the breach').not.toBeNull()
    expect(r.red, 'and an ordinary hard flag').not.toBeNull()

    /* THE BUG: any box-shadow at all here is a solid ring behind the dashes */
    expect(r.dash!.shadow, 'nothing solid is drawn behind the dashes').toBe('none')
    expect(r.dash!.style, 'and the stroke really is dashed').toBe('dashed')

    expect(r.dot!.style, 'the trace is dotted, not dashed').toBe('dotted')
    expect(r.dot!.width, 'and lighter than the dashed stroke, or the two read alike')
      .toBeLessThan(r.dash!.width)

    /* the solid ring keeps its shadow — that is how .boxred draws — and the
       dotted trace has to sit OUTSIDE its 2px spread or it vanishes into it */
    expect(r.red!.shadow, 'the solid ring is still a shadow').toContain('px')
    expect(r.red!.style, 'and draws no outline of its own').toBe('none')
    const spread = 2
    expect(r.dot!.off, 'the dots clear the solid ring rather than hiding in it')
      .toBeGreaterThanOrEqual(spread)

    /* and none of it moves the puck: outlines do not take part in layout, which
       is the reason both rings are outlines and not shadows */
    for (const [name, m] of Object.entries(r)) {
      expect({ name, w: m!.w, h: m!.h }, `${name} keeps the measured puck box`)
        .toEqual({ name, w: 74, h: 15 })
    }
  })

  test('the cross-day row sits inside the list, same box as its neighbours', async ({ page }) => {
    /* Owner, 7 Aug 26: the "Breaks Tuesday" row used to render after the whole
       list in its own narrower dotted container. It now ranks below the
       warnings and above the advisories, in the row box everyone else gets —
       which is geometry, so it is gated here and not in jsdom. */
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'viewsched')
    await page.click('#vWeek .day[data-day="0"] [data-daywarn]')
    await page.waitForTimeout(400)
    const r = await page.evaluate(() => {
      const list = document.querySelector('#vWeek .day[data-day="0"] .dwlist')
      const tr = list && list.querySelector('.dwtrace .witem') as HTMLElement
      if (!list || !tr) return null
      const sib = [...list.querySelectorAll(':scope > .witem')] as HTMLElement[]
      const kinds = [...list.querySelectorAll('.witem')].map(el =>
        el.closest('.dwtrace') ? 'trace' : (el.classList.contains('hard') ? 'hard' : el.classList.contains('adv') ? 'adv' : 'note'))
      const t = tr.getBoundingClientRect(), s = sib[0].getBoundingClientRect()
      const ts = getComputedStyle(tr), ss = getComputedStyle(sib[0])
      return {
        kinds,
        sameWidth: Math.abs(t.width - s.width) < 0.6,
        sameLeft: Math.abs(t.left - s.left) < 0.6,
        sameBorder: ts.borderTopStyle === ss.borderTopStyle && ts.borderTopColor === ss.borderTopColor,
        samePad: ts.padding === ss.padding,
      }
    })
    expect(r, 'Monday renders its list with the cross-day row inside it').not.toBeNull()
    const ti = r!.kinds.indexOf('trace')
    expect(ti, 'the row is in the list').toBeGreaterThan(-1)
    expect(r!.kinds.slice(0, ti).every(k => k === 'hard'), 'below the warnings').toBe(true)
    expect(r!.kinds.slice(ti + 1).every(k => k !== 'hard'), 'above the advisories').toBe(true)
    expect(r!.sameWidth, 'same width as a sibling row').toBe(true)
    expect(r!.sameLeft, 'same left edge').toBe(true)
    expect(r!.sameBorder, 'same border, not the old dotted box').toBe(true)
    expect(r!.samePad, 'same padding').toBe(true)
  })

  /* THE ROW PANS TO ITS OWN DAY (owner, from the deployed site, 7 Aug 26). It
     used to throw the week over to the breach day and land on the flagged leg —
     which the row's own prose had already named — while the sortie that ran
     late, the only one a scheduler can still move, was left behind.

     A phone is the viewport that can prove it: one day box fills the screen, so
     Monday and Tuesday cannot both be in view and "did not move" is a real
     measurement. On the desktop width both would be visible and the lateral
     hold would keep the week still for the wrong reason. */
  test('the cross-day row pans to the late line on its own day', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'viewsched')
    await page.click('#vWeek .day[data-day="0"] [data-daywarn]')
    await page.waitForSelector('#vWeek .day[data-day="0"] .dwtrace .witem[data-wdi]')
    await scrollTo(page, '#vWeek', 0)

    /* clickHere, not page.click: Playwright scrolls a target into view before
       pressing it, which would pan the week for us and defeat the measurement */
    expect(await clickHere(page, '#vWeek .day[data-day="0"] .dwtrace .witem[data-wdi]')).toBe(true)
    await settleBoth(page, '#vWeek')

    const m = await page.evaluate(() => {
      const week = document.querySelector('#vWeek') as HTMLElement
      const day = document.querySelector('#vWeek .day[data-day="0"]') as HTMLElement
      const row = document.querySelector('#vWeek .day[data-day="0"] .dwtrace .witem[data-wdi]') as HTMLElement
      /* the causing day's man is ECHO-lit: the focused warning is tomorrow's,
         so his puck here wears the dashed same-person-different-day mark on top
         of its standing dotted ring */
      const puck = document.querySelector('#vWeek .day[data-day="0"] .puck.wfoc.echo') as HTMLElement
      if (!puck || !row) return null
      const w = week.getBoundingClientRect(), p = puck.getBoundingClientRect()
      const seat = row.dataset.wpk
        ? document.querySelector(`#vWeek .day[data-day="0"] [data-slot^="${row.dataset.wpk}"]`)
        : null
      const s = getComputedStyle(puck)
      return {
        focusDay: row.dataset.wdi,                                     // still tomorrow's warning
        dayOffset: Math.round(day.getBoundingClientRect().left - w.left),
        inView: p.left >= w.left - 1 && p.right <= w.right + 1,
        /* the trace class survives the focus, so the standing dotted ring comes
           back when it clears; while lit, .wfoc.echo's dashed stroke is what is
           actually PAINTED (one outline per element, and it is declared later) */
        stillTraced: puck.classList.contains('boxdot'),
        stroke: s.outlineStyle,
        strokeColor: s.outlineColor,
        inCausingRow: !!seat && !!seat.closest('.acrow,.pl-row,.ah-row')?.contains(puck),
      }
    })
    expect(m, 'the causing day lights its own puck').not.toBeNull()
    expect(m!.focusDay, 'the row still addresses tomorrow\'s breach').toBe('1')
    expect(m!.dayOffset, 'and the week never left the day it was clicked on').toBe(0)
    expect(m!.inView, 'the late line\'s puck is inside the week viewport').toBe(true)
    expect(m!.stillTraced, 'it keeps its trace mark under the focus').toBe(true)
    expect(m!.stroke, 'and paints the dashed same-man-elsewhere stroke').toBe('dashed')
    expect(m!.strokeColor, 'in the hard red, not the advisory amber').toBe('rgb(240, 85, 95)')
    expect(m!.inCausingRow, 'and it is the line the engine blamed, not his first').toBe(true)
  })
})

test('puck text stays inside the puck, descenders and all', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await go(page, 'viewsched')
  /* the reference's `ink` probe measured this by Range, not by the cell box:
     9px type on a 15px puck, and the tail of a g/j/p/q/y must not hang below
     the puck's own bottom edge by more than a hair. */
  const worst = await page.evaluate(() => {
    let over = -Infinity, sample = ''
    for (const p of [...document.querySelectorAll('#vWeek .puck')].slice(0, 60)) {
      const nm = p.querySelector('.nm'); if (!nm) continue
      const t = nm.textContent || ''; if (!/[gjpqy]/.test(t)) continue
      const rg = document.createRange(); rg.selectNodeContents(nm)
      const ink = rg.getBoundingClientRect().bottom - p.getBoundingClientRect().bottom
      if (ink > over) { over = ink; sample = t.trim().slice(0, 12) }
    }
    return { over, sample, fs: getComputedStyle(document.querySelector('#vWeek .puck .nm')!).fontSize }
  })
  test.skip(worst.over === -Infinity, 'no descender on screen to measure')
  expect(worst.fs, 'puck type is 9px').toBe('9px')
  expect(worst.over, `descender ink of "${worst.sample}" stays inside the puck`).toBeLessThanOrEqual(0)
})

/* ── Warning navigation ─────────────────────────────────────────────────────
   Clicking an issue is supposed to bring the offending puck into view. jsdom
   cannot see any of this — it has no layout and does not implement
   scrollIntoView — so warnjump.test.tsx can only pin WHICH element is aimed
   at. Whether the element actually ends up on screen is measurable here and
   nowhere else. Desktop only: .week{scroll-snap-type} is switched off below
   820px (scheduler.css), and the snap is half of what these guard. */
test.describe('clicking a warning brings the puck into view', () => {
  test('the week lands on the day, on its snap point, with the puck on screen', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'viewsched')

    /* Find a flagged day that is genuinely OFF SCREEN from the left edge, and
       measure that rather than counting day boxes: the pan is conditional now
       (owner, 6 Aug 26 — it holds the lateral view when the target is already
       visible), so a day merely "far enough along" is not the same question.
       At 1500px the third day box hangs half into view, and picking it would
       exercise the hold path while asserting the pan path's snap. */
    await scrollTo(page, '#vWeek', 0)
    const di = await page.evaluate(() => {
      const wr = (document.querySelector('#vWeek') as HTMLElement).getBoundingClientRect()
      const hit = [...document.querySelectorAll('#vWeek .day[data-day]')]
        .find(d => d.querySelector('.daywarn[data-daywarn]') && d.getBoundingClientRect().left >= wr.right)
      return hit ? +(hit as HTMLElement).dataset.day! : -1
    })
    test.skip(di < 0, 'no flagged day off screen to scroll to')

    await page.click(`#vWeek .day[data-day="${di}"] .daywarn[data-daywarn]`)
    await page.waitForSelector(`#vWeek .day[data-day="${di}"] .dwlist .witem[data-wdi]`)
    await scrollTo(page, '#vWeek', 0)          // the expand may have nudged it

    /* clickHere, not page.click: an actionable click would scroll the row into
       view first and hand the app a week already panned onto the day, which is
       the very move under test */
    expect(await clickHere(page, `#vWeek .day[data-day="${di}"] .dwlist .witem[data-wdi]`)).toBe(true)
    await settleBoth(page, '#vWeek')

    const m = await page.evaluate((d) => {
      const week = document.querySelector('#vWeek') as HTMLElement
      const day = document.querySelector(`#vWeek .day[data-day="${d}"]`) as HTMLElement
      const puck = document.querySelector('#vWeek .puck.wfoc:not(.echo)') as HTMLElement
      if (!puck) return null
      const w = week.getBoundingClientRect(), p = puck.getBoundingClientRect()
      return {
        inView: p.left >= w.left - 1 && p.right <= w.right + 1,
        /* the snap assertion: inline:'center' asks to rest between two snap
           points, so the browser re-snaps and can leave you a whole day past
           the one you clicked. On the snap point, this delta is 0.
           THE DAY'S PLACE ON A DESKTOP IS THE STRIP'S OWN MARGIN IN (his D2295, 22 Nov 26 — until then this jump
           parked the day on the week box's edge, 20px off the place a day arrow lands one, and this line measured
           from that edge; his "keep both" the same day put the warning jump in the one place). So the delta is
           taken from the margin's inside edge: 0 there, as before, and never between two days. */
        dayOffset: Math.round(day.getBoundingClientRect().left - w.left - (parseFloat(getComputedStyle(week).paddingLeft) || 0)),
      }
    }, di)
    expect(m, 'a focused puck is on the page').not.toBeNull()
    expect(m!.dayOffset, 'the week rests on the day\'s snap point, not between two').toBe(0)
    expect(m!.inView, 'the offending puck is inside the week viewport').toBe(true)
  })

  /* THE HOLD (owner, 6 Aug 26). The pan above used to run on every click, so a
     warning on a day you were already reading — the second day box, sitting
     mid-screen — snapped that day hard to the left edge and threw the rest of
     the week off the side, for no gain: the puck was already in front of you.
     The horizontal now moves only when the destination is genuinely not on
     screen. Measurable here and nowhere else: jsdom reports every rect as 0×0,
     so it cannot tell "in view" from "off screen" at all. */
  test('a warning already on screen does not move the week sideways', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'viewsched')
    await scrollTo(page, '#vWeek', 0)

    /* a flagged day that is NOT the leftmost, parked one snap point back so it
       sits in the middle of the viewport — the exact case that was reported */
    const pick = await page.evaluate(() => {
      const days = [...document.querySelectorAll('#vWeek .day[data-day]')] as HTMLElement[]
      const week = document.querySelector('#vWeek') as HTMLElement
      const wr = week.getBoundingClientRect()
      for (const d of days) {
        const di = +d.dataset.day!
        if (di < 1 || !d.querySelector('.daywarn[data-daywarn]')) continue
        const prev = days.find(x => +x.dataset.day! === di - 1)!
        return { di, at: Math.round(week.scrollLeft + prev.getBoundingClientRect().left - wr.left) }
      }
      return null
    })
    test.skip(!pick, 'no flagged day with a day before it')

    await page.click(`#vWeek .day[data-day="${pick!.di}"] .daywarn[data-daywarn]`)
    await page.waitForSelector(`#vWeek .day[data-day="${pick!.di}"] .dwlist .witem[data-wdi]`)
    await scrollTo(page, '#vWeek', pick!.at)

    const before = await page.evaluate(() => Math.round((document.querySelector('#vWeek') as HTMLElement).scrollLeft))
    /* it has to actually BE on screen, or the hold proves nothing */
    const visible = await page.evaluate((d) => {
      const week = document.querySelector('#vWeek') as HTMLElement
      const day = document.querySelector(`#vWeek .day[data-day="${d}"]`) as HTMLElement
      const w = week.getBoundingClientRect(), r = day.getBoundingClientRect()
      return r.left >= w.left - 1 && r.right <= w.right + 1
    }, pick!.di)
    test.skip(!visible, 'the day does not fit on screen beside its neighbour')

    expect(await clickHere(page, `#vWeek .day[data-day="${pick!.di}"] .dwlist .witem[data-wdi]`)).toBe(true)
    await settleWeek(page, '#vWeek')

    const after = await page.evaluate(() => {
      const week = document.querySelector('#vWeek') as HTMLElement
      const puck = document.querySelector('#vWeek .puck.wfoc:not(.echo)') as HTMLElement
      const w = week.getBoundingClientRect()
      const p = puck && puck.getBoundingClientRect()
      return {
        left: Math.round(week.scrollLeft),
        inView: !!p && p.left >= w.left - 1 && p.right <= w.right + 1,
      }
    })
    expect(after.left, 'the lateral view is exactly where it was left').toBe(before)
    expect(after.inView, 'and the puck was on screen all along').toBe(true)
  })

  test('the board scrolls its own panel to the puck', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')

    const di = await page.evaluate(() => {
      const days = [...document.querySelectorAll('#eWeek .day[data-day]')]
      const hit = days.find(d => d.querySelector('.daywarn[data-daywarn]'))
      return hit ? +(hit as HTMLElement).dataset.day! : -1
    })
    test.skip(di < 0, 'no flagged day in the seed week')

    await page.evaluate((d) => (window as any).openScheduler(d), di)
    await page.waitForSelector('#sbWarn .wln[data-wdi]')
    /* start from the bottom of the board, so landing on a puck means the panel
       really moved rather than the target happening to be above the fold.
       The scroller is `.sb-boardwrap` on desktop now (26 Aug 26 — the sign-off
       scrolls away WITH the board column, so #sbBoard itself is overflow:visible
       and the whole column scrolls); the pre-scroll and the in-view clip box both
       read that column, not #sbBoard. */
    await page.evaluate(() => { const b = document.querySelector('.sb-boardwrap') as HTMLElement; b.scrollTop = b.scrollHeight })
    await page.click('#sbWarn .wln[data-wdi]')
    await settleBoth(page, '.sb-boardwrap')

    const m = await page.evaluate(() => {
      const board = document.querySelector('.sb-boardwrap') as HTMLElement
      const puck = document.querySelector('.sb-boardwrap .puck.wfoc') as HTMLElement
      if (!puck) return null
      const b = board.getBoundingClientRect(), p = puck.getBoundingClientRect()
      return { inView: p.top >= b.top - 1 && p.bottom <= b.bottom + 1 }
    })
    expect(m, 'the board lit a puck for the focused warning').not.toBeNull()
    expect(m!.inView, 'the offending puck is inside the board panel').toBe(true)
  })

  test('the edit week: a far-day witem brings its puck fully into view, on both axes', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')

    /* day 3 (Thursday) carries ILLEGAL_CREW (bapster+badger) in the seed —
       far enough into the week that "in view" actually proves something.
       Both week pages stay mounted (one display:none), so every query below
       is scoped to #eWeek — an unscoped one could grab the hidden #vWeek's
       0x0 twin instead. */
    const di = 3
    await scrollTo(page, '#eWeek', 0)
    await page.click(`#eWeek .day[data-day="${di}"] .daywarn[data-daywarn]`)
    await page.waitForSelector(`#eWeek .day[data-day="${di}"] .witem[data-wdi]`)
    await scrollTo(page, '#eWeek', 0)          // the expand may have nudged it

    await page.click(`#eWeek .day[data-day="${di}"] .witem[data-wdi]`)
    await settleWeek(page, '#eWeek')

    const m = await page.evaluate((d) => {
      const week = document.querySelector('#eWeek') as HTMLElement
      const puck = document.querySelector(`#eWeek .day[data-day="${d}"] .puck.wfoc:not(.echo)`) as HTMLElement
      if (!puck) return null
      const w = week.getBoundingClientRect(), p = puck.getBoundingClientRect()
      return {
        insideX: p.left >= w.left - 1 && p.right <= w.right + 1,
        /* the week test above only checks X — the week scrolls X on ITSELF
           but Y on the PAGE (there is no vertical scroller on #eWeek), so the
           vertical check reads the viewport, not a #eWeek.scrollTop that
           never moves */
        insideY: p.top >= -1 && p.bottom <= window.innerHeight + 1,
      }
    }, di)
    expect(m, 'a focused puck is on the page').not.toBeNull()
    expect(m!.insideX, 'the puck is inside the week horizontally').toBe(true)
    expect(m!.insideY, 'the puck is inside the page viewport vertically').toBe(true)
  })

  test('view schedule: a day-detail warning row brings its puck fully into view, on both axes', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'viewsched')

    const di = await page.evaluate(() => {
      const days = [...document.querySelectorAll('#vWeek .day[data-day]')]
      const hit = days.find(d => d.querySelector('.daywarn[data-daywarn]'))
      return hit ? +(hit as HTMLElement).dataset.day! : -1
    })
    test.skip(di < 0, 'no flagged day in the seed week')

    /* the day-detail (ⓘ) panel is read-only, opened by [data-dayinfo] on
       either surface — the view page has no other way in */
    await page.click(`#vWeek .day[data-day="${di}"] [data-dayinfo]`)
    await page.waitForSelector('#dayPopBody [data-adv]')
    await page.click('#dayPopBody [data-adv]')
    await settleWeek(page, '#vWeek')

    const m = await page.evaluate((d) => {
      const week = document.querySelector('#vWeek') as HTMLElement
      const puck = document.querySelector(`#vWeek .day[data-day="${d}"] .puck.wfoc:not(.echo)`) as HTMLElement
      if (!puck) return null
      const w = week.getBoundingClientRect(), p = puck.getBoundingClientRect()
      return {
        insideX: p.left >= w.left - 1 && p.right <= w.right + 1,
        insideY: p.top >= -1 && p.bottom <= window.innerHeight + 1,
      }
    }, di)
    expect(m, 'a focused puck is on the page').not.toBeNull()
    expect(m!.insideX, 'the puck is inside the week horizontally').toBe(true)
    expect(m!.insideY, 'the puck is inside the page viewport vertically').toBe(true)
  })

  /* THE DISMISS HOLD (owner, 14 Aug 26 — "when I click on an empty space… my
     view snaps to some random area. hold my view steady"). Clicking a warning
     snaps the view DOWN to the guilty puck, which leaves the expanded box off
     the top of the screen. Tapping blank to dismiss it collapses the box, and
     because the day repaints by an outerHTML swap the browser's own scroll
     anchoring cannot survive the replaced node — so the height removed above
     the viewport used to fling the whole view up (measured −1103px on a phone,
     the puck clean off the top). holdViewStill undoes the shift in the same
     task as the swap. jsdom cannot see it: every rect is 0×0, so the delta is
     zero there by construction and the hold is only real in a browser. */
  test('a blank tap that dismisses a warning box holds the view where it snapped', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'viewsched')

    const di = 0                       // day 0 carries hard warnings in the seed
    await page.click(`#vWeek .day[data-day="${di}"] .daywarn[data-daywarn]`)
    await page.waitForSelector(`#vWeek .day[data-day="${di}"] .dwlist .witem[data-wdi]`)
    /* click a warning: the view snaps down to the guilty puck, putting the box
       off the top of the screen — the exact setup the jump needed */
    await page.click(`#vWeek .day[data-day="${di}"] .dwlist .witem[data-wdi]`)
    await settleWeek(page, '#vWeek')

    const before = await page.evaluate((d) => {
      const puck = document.querySelector(`#vWeek .day[data-day="${d}"] .puck.wfoc:not(.echo)`) as HTMLElement
      if (!puck) return null
      const day = document.querySelector(`#vWeek .day[data-day="${d}"]`) as HTMLElement
      const id = puck.dataset.person!
      const ix = [...day.querySelectorAll(`.puck[data-person="${id}"]`)].indexOf(puck)
      return { id, ix, top: Math.round(puck.getBoundingClientRect().top) }
    }, di)
    expect(before, 'a warning focused a puck on screen').not.toBeNull()

    /* tap blank: dispatch on the day body itself (inside the page, on nothing
       interactive) so it takes the blank-clear path. clickHere, so Playwright
       does not scroll it into view first and hand the app a position it never
       reached — the very thing under test. */
    expect(await clickHere(page, `#vWeek .day[data-day="${di}"] .day-body`)).toBe(true)
    await settleWeek(page, '#vWeek')

    const after = await page.evaluate(([d, id, ix]) => {
      const boxOpen = !!document.querySelector(`#vWeek .day[data-day="${d}"] .witem[data-wdi]`)
      const puck = [...document.querySelectorAll(`#vWeek .day[data-day="${d}"] .puck[data-person="${id}"]`)][ix as number] as HTMLElement
      return { collapsed: !boxOpen, top: puck ? Math.round(puck.getBoundingClientRect().top) : null }
    }, [di, before!.id, before!.ix] as const)

    expect(after.collapsed, 'the blank tap dismissed the warning box').toBe(true)
    expect(after.top, 'the puck the reader was looking at is still on the page').not.toBeNull()
    expect(Math.abs(after.top! - before!.top), 'the view held steady — the puck did not leap').toBeLessThanOrEqual(2)
  })

  test('a chip click selects like the puck body, and the selection styling is blue-only', async ({ page }) => {
    /* Owner, 7 Aug 26: the chip is no longer a navigation surface — it selects
       the person like the puck around it — and selection is the blue fill
       alone: no pale #BFE0FF halo, the red/amber severity ring still visible
       on a selected puck, everything else at half strength rather than 18%.
       All of that is paint, which is exactly what vitest cannot see (the class
       assertions live in warnjump.test.tsx; the pixels are gated here). */
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'viewsched')

    const has = await page.evaluate(() => !!document.querySelector('#vWeek .puck.warn[data-person]:not(.sm) .lchip'))
    test.skip(!has, 'no flagged puck with a chip in the seed week')

    /* :not(.sm) — the 74x15 contract belongs to the wave grid's pucks, not
       the small ones in the programme rows */
    await page.click('#vWeek .puck.warn[data-person]:not(.sm) .lchip')
    await settleWeek(page, '#vWeek')

    const m = await page.evaluate(() => {
      const sel = document.querySelector('#vWeek .puck.sel.warn:not(.sm)') as HTMLElement
      if (!sel) return null
      const cs = getComputedStyle(sel)
      const copies = document.querySelectorAll(`.puck[data-person="${sel.dataset.person}"]`)
      const selCopies = document.querySelectorAll(`.puck.sel[data-person="${sel.dataset.person}"]`)
      const dim = document.querySelector('#vWeek .puck.dim') as HTMLElement
      const r = sel.getBoundingClientRect()
      return {
        wfoc: !!document.querySelector('.puck.wfoc'),
        bg: cs.backgroundColor,
        shadow: cs.boxShadow,
        everyCopy: copies.length === selCopies.length,
        dimOpacity: dim ? getComputedStyle(dim).opacity : null,
        box: { w: Math.round(r.width), h: Math.round(r.height) },
        boxOpen: !!document.querySelector('#vWeek .dwbox.open.pfoc'),
      }
    })
    expect(m, 'the chip click selected a warned puck').not.toBeNull()
    expect(m!.wfoc, 'no warning-focus regime — this is the person view').toBe(false)
    expect(m!.boxOpen, 'his issue box opened, narrowed to him').toBe(true)
    expect(m!.everyCopy, 'every copy of the person is selected').toBe(true)
    expect(m!.bg, 'the selection blue').toBe('rgb(30, 134, 255)')
    /* the severity ring survives selection; the old pale halo is gone */
    expect(m!.shadow, 'no #BFE0FF halo').not.toContain('rgb(191, 224, 255)')
    expect(m!.shadow, 'the warn ring is still drawn').not.toBe('none')
    expect(m!.dimOpacity, 'the rest at half strength, not 18%').toBe('0.5')
    expect(m!.box, 'selection styling must not move the box').toEqual({ w: 74, h: 15 })
  })

  test('selecting a puck holds the screen still while his boxes open', async ({ page }) => {
    /* Owner, 7 Aug 26: "it should just turn blue. it should not pan the view
       at all." The view never scrolled — but his issue box opens ABOVE the
       schedule inside the day column, so the very puck just clicked leapt
       ~220px down the page, which reads exactly like a pan. interactions.ts
       now scrolls the page by the puck's own displacement one macrotask after
       the render, so it stays put under the pointer. jsdom reports every rect
       at 0×0 — a zero delta by construction — so only this test can see the
       hold, which is how the jump shipped unnoticed in the first place. */
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'viewsched')

    /* a person flagged on the day of his own first puck, so a box really
       opens above the puck being measured — found from the DOM, not assumed */
    const sel = '#vWeek .puck[data-person="bane"]'
    const before = await page.evaluate((s) => {
      const pk = document.querySelector(s) as HTMLElement
      return pk ? { top: pk.getBoundingClientRect().top } : null
    }, sel)
    test.skip(!before, 'no bane puck in the seed week')

    /* EVERY FRAME, not just the end state (owner, 7 Aug 26: "the page
       jitters"). The first hold corrected on a setTimeout — after the browser
       had painted the shifted layout — so the end position measured perfect
       while one painted frame showed a ~220px leap-and-snap. rAF fires before
       each paint: sample the puck's viewport top on every frame across the
       click, and no sample may deviate.
       CPU-throttled, because the race is machine-dependent: on a fast
       headless box the timeout used to win against the next frame and the
       buggy code measured clean — which is exactly how it shipped. The fixed
       path is a single synchronous task, so no throttle can break it. */
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 8 })
    await page.evaluate((s) => {
      const w = window as any
      w.__tops = []
      const tick = () => {
        const pk = document.querySelector(s) as HTMLElement
        if (pk) w.__tops.push(pk.getBoundingClientRect().top)
        if (w.__tops.length < 90) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, sel)

    /* clickHere, not page.click: an actionable click scrolls the target into
       view first, which would contaminate the very measurement under test */
    expect(await clickHere(page, sel)).toBe(true)
    await page.waitForTimeout(500)

    const after = await page.evaluate((s) => {
      const pk = document.querySelector(s) as HTMLElement
      return {
        top: pk.getBoundingClientRect().top,
        sel: pk.classList.contains('sel'),
        boxes: document.querySelectorAll('#vWeek .dwbox.open').length,
        tops: (window as any).__tops as number[],
      }
    }, sel)
    expect(after.sel, 'the click selected him').toBe(true)
    expect(after.boxes, 'his issue boxes still open').toBeGreaterThan(0)
    expect(Math.abs(after.top - before!.top),
      'and the puck never moved under the pointer').toBeLessThanOrEqual(1.5)
    const worst = Math.max(...after.tops.map(t => Math.abs(t - before!.top)))
    expect(worst, 'no single frame painted him anywhere else — no jitter')
      .toBeLessThanOrEqual(1.5)
  })

  test('a SIM_BRIEF warning pans to the sim row that briefs, and it lands on screen', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'viewsched')

    /* warnings carry the causing line's slot-key (w.key); jsdom pins WHICH
       element the scroll aims at, but only a browser can verify the anchored
       ROW — not merely some copy of the flagged name — ends up in view */
    const hit = await page.evaluate(() => {
      const W = (window as any).WARN
      for (const g of W.byDay) for (let ix = 0; ix < ((g && g.warns) || []).length; ix++) {
        const w = g.warns[ix]
        if (w.code === 'SIM_BRIEF' && w.key) return { di: g.di, ix, key: w.key }
      }
      return null
    })
    test.skip(!hit, 'no SIM_BRIEF in the seed week')

    /* Park the week where this day is genuinely off screen, whichever side
       that is — the leftmost position when the day is late in the week, the
       far right when it is early. The pan is conditional now (it holds the
       lateral view for a target already visible), and this test is about the
       PAN: it asserts the whole anchored row lands inside the week, which is a
       stronger claim than "the puck is visible" and only the pan delivers it. */
    const park = async () => page.evaluate(async (d) => {
      const week = document.querySelector('#vWeek') as HTMLElement
      const off = () => {
        const day = document.querySelector(`#vWeek .day[data-day="${d}"]`) as HTMLElement
        const w = week.getBoundingClientRect(), r = day.getBoundingClientRect()
        return r.right <= w.left || r.left >= w.right
      }
      for (const x of [0, week.scrollWidth]) {
        week.scrollTo({ left: x, behavior: 'instant' as ScrollBehavior })
        await new Promise(r => requestAnimationFrame(() => r(null)))
        if (off()) return true
      }
      return off()
    }, hit!.di)

    await scrollTo(page, '#vWeek', 0)
    await page.click(`#vWeek .day[data-day="${hit!.di}"] .daywarn[data-daywarn]`)
    await page.waitForSelector(`#vWeek .day[data-day="${hit!.di}"] .dwlist .witem[data-wix="${hit!.ix}"]`)
    const parked = await park()                // the expand may have nudged it
    await settle(page, '#vWeek')
    test.skip(!parked, 'the week is too short to park this day off screen')

    expect(await clickHere(page, `#vWeek .day[data-day="${hit!.di}"] .dwlist .witem[data-wix="${hit!.ix}"]`)).toBe(true)
    /* settleWeek, not settleBoth: the week scrolls X on itself but Y on the
       PAGE, so watching #vWeek.scrollTop returns before the vertical settles */
    await settleWeek(page, '#vWeek')

    const m = await page.evaluate(({ di, key }) => {
      const week = document.querySelector('#vWeek') as HTMLElement
      const day = document.querySelector(`#vWeek .day[data-day="${di}"]`) as HTMLElement
      /* the anchored sim row: the .pl-row holding a slot under the warning's key */
      const seat = [...day.querySelectorAll('[data-slot],[data-fill]')].find(el => {
        const k = (el as HTMLElement).dataset.slot || (el as HTMLElement).dataset.fill
        return k === key || (k != null && k.indexOf(key + '.') === 0)
      })
      const row = seat && (seat.closest('.pl-row') as HTMLElement)
      if (!row) return null
      const w = week.getBoundingClientRect(), r = row.getBoundingClientRect()
      return {
        insideX: r.left >= w.left - 1 && r.right <= w.right + 1,
        insideY: r.top >= -1 && r.bottom <= window.innerHeight + 1,
        /* the destination really is IN the sim row — the flagged person's own
           puck there carries the focus paint */
        lit: !!row.querySelector('.puck.wfoc'),
      }
    }, hit!)
    expect(m, 'the day renders the anchored sim row').not.toBeNull()
    expect(m!.lit, 'the focused puck sits inside the anchored sim row').toBe(true)
    expect(m!.insideX, 'the sim row is inside the week horizontally').toBe(true)
    expect(m!.insideY, 'the sim row is inside the page viewport vertically').toBe(true)
  })

  test('the board at a small viewport scrolls to the deepest warning\'s puck', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 600 })
    await login(page)
    await go(page, 'editsched')

    const di = await page.evaluate(() => {
      const days = [...document.querySelectorAll('#eWeek .day[data-day]')]
      const hit = days.find(d => d.querySelector('.daywarn[data-daywarn]'))
      return hit ? +(hit as HTMLElement).dataset.day! : -1
    })
    test.skip(di < 0, 'no flagged day in the seed week')

    await page.evaluate((d) => (window as any).openScheduler(d), di)
    await page.waitForSelector('#sbWarn .wln[data-wix]')

    /* "deepest" = the row whose target puck sits furthest down #sbBoard's OWN
       content, not whichever the list happens to render first — that is the
       one that actually needs the panel to scroll to reach it. A crew warning
       paints .wfoc on every copy of both names, so the rank picks by the
       FURTHEST candidate rather than assuming there is exactly one. */
    const wix = await page.evaluate(() => {
      const board = document.querySelector('#sbBoard') as HTMLElement
      const W = (window as any).WARN
      const rows = [...document.querySelectorAll('#sbWarn .wln[data-wix]')] as HTMLElement[]
      let best = -1, bestTop = -Infinity
      rows.forEach((r, i) => {
        const w = W.byDay[+r.dataset.wdi!].warns[+r.dataset.wix!]
        const ids: string[] = w.who || []
        const tops = [...board.querySelectorAll('.puck[data-person]')]
          .filter(p => ids.includes((p as HTMLElement).dataset.person!))
          .map(p => (p as HTMLElement).getBoundingClientRect().top)
        if (!tops.length) return
        const top = Math.max(...tops)
        if (top > bestTop) { bestTop = top; best = i }
      })
      return best
    })
    expect(wix, 'at least one warning on the board names a puck').toBeGreaterThan(-1)

    await page.locator('#sbWarn .wln[data-wix]').nth(wix).click()
    await settleBoth(page, '#sbBoard')

    const m = await page.evaluate(() => {
      const board = document.querySelector('#sbBoard') as HTMLElement
      const puck = document.querySelector('.sb-boardwrap .puck.wfoc') as HTMLElement
      if (!puck) return null
      const b = board.getBoundingClientRect(), p = puck.getBoundingClientRect()
      return { inView: p.top >= b.top - 1 && p.bottom <= b.bottom + 1 }
    })
    expect(m, 'the board lit a puck for the focused warning').not.toBeNull()
    expect(m!.inView, 'the deepest warning\'s puck is inside the board panel').toBe(true)
  })
})

/* STORES CONFIGURATION — the four things vitest structurally cannot see
   (Task 8). Every rect vitest reports is 0x0, so it can confirm which
   classes were emitted and nothing about where anything sits. The four
   below are the brief's, checked against the real built DOM — the brief
   was written before the feature existed and named a couple of selectors
   that never shipped (`.sb-open[data-sbday]` doesn't carry a data-sbday
   attribute; the board's chip is `.stchip[data-store]`, not `[data-store$=]`
   read off a synthetic key the way the brief assumed) — corrected below
   against `git show ef0e83b/243d75b/adf3f15` and the live markup, not
   transcribed. Three more follow: real regressions hand-fixed during this
   build, none of which had a standing guard before this file. */

test('board: the flying line keeps its grid-item count with stores present', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  /* $eval reads once, immediately — it does not auto-wait the way a
     locator does, so a bare click-then-$eval can race the board's own
     imperative paint (SchedBoard's effect sets the panel's innerHTML AFTER
     mount, not synchronously with the click). Wait for the line to actually
     be there first, same convention every other board test in this file
     already uses before reading geometry off it (see the phone duty-row
     test above and the .sb-wide combos below).
     `:first-of-type` (as the brief wrote it) never matches ANY .sb-line: a
     wave's DOM order is .sb-go-h, .sb-lcols, then the .sb-line rows, all
     four are <div>s, and :first-of-type means "the first sibling of this
     TAG", not "the first sibling matching this selector" — so .sb-go-h,
     the actual first div, wins that title every time and no .sb-line is
     ever its own type's first child. Plain first-in-document-order (what
     $eval already reads — the first match, not a collection) is what the
     test needs. */
  await page.waitForSelector('#schedBoard .sb-line')
  const n = await page.$eval('#schedBoard .sb-line', el => el.children.length)
  /* nine DOM children since the FCP/RCP seats wrap in one .sb-seatpair (owner,
     14 Aug 26 — display:contents on desktop so the grid still counts the two
     seats; a 2-col grid on a phone so they sit side by side). Before that it
     was ten (the reorder grip from 8 Aug plus nine); the pair folds two of
     those ten into one child, leaving nine, with the grid still seeing ten. */
  /* EIGHT since D1026 (19 Oct 26): the four times sit in two wrappers too, R+B and TO+LD (display:contents on a desktop,
     one stacked cell each on a phone) — the desktop grid sees eleven items, the new R track among them */
  expect(n, 'eight DOM children — the seats share .sb-seatpair, the times .sb-rb / .sb-tl, .sb-rcell still exactly one').toBe(8)
})

test('board at 390px: the remarks cell rides beside the seat pucks, and its config button stays reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  /* the remarks cell used to drop to its own full-width strip below the
     pucks; it now sits to the RIGHT of the packed seat pair on the same row
     (owner, 16 Aug 26 — "the remarks row will go up to the right of the
     pucks"), so it takes the right portion of the line, not the whole width */
  const sp = await page.locator('#schedBoard .sb-line .sb-seatpair').first().boundingBox()
  const cell = await page.locator('#schedBoard .sb-line .sb-rcell').first().boundingBox()
  expect(cell!.x, 'the remarks cell starts to the right of the seat pair').toBeGreaterThan(sp!.x + sp!.width - 4)
  expect(Math.abs(cell!.y - sp!.y), 'and shares the pucks row, not a strip below').toBeLessThan(24)
  expect(cell!.width, 'still wide enough to read a mission remark').toBeGreaterThan(120)
  const cfg = await page.locator('#schedBoard .sb-line .stcfg').first().boundingBox()
  /* NOT the same failure shape as .sb-arow.c6r's ITEM column: that input
     lived in a grid track fighting a competing template and could be
     squeezed toward zero by it. .stcfg's size is intrinsic — a single
     character at font-size:8px, padding:1px 4px, a 1px border, no grid
     track to lose — and measures the SAME ~15.8px at 390px and at 1400px,
     board and week alike (checked against the live build before setting
     this number). A floor near "comfortably tappable" (24-30px) would
     fail this assertion against the correct, unregressed build, since the
     button was never that size to begin with; a floor of 12 still rules
     out what this check exists to catch — collapsed to 0, or hidden. */
  expect(cfg!.width, 'C is reachable, not collapsed to a stub').toBeGreaterThan(12)
})

/* THE BOARD'S CREW STACKS IN PAIRS ON A PHONE (owner, 8 Aug 26). Monday's
   AMT BOX carries eight pax; the phone board's People cell used to let them
   flex-wrap four abreast, reading as two unrelated ranks of names where the
   week shows the same row as vertical pairs (FCP beside RCP, four rows).
   The cell is capped at two pucks wide in the phone stack, so any row's
   crew wraps into the week's pair geometry; .sb-wide (the desktop layout)
   keeps its wide cell. CSS-only, which is exactly why it needs a browser:
   jsdom would report every one of these rects at 0x0. */
test('board at 390px: an eight-pax sim row stacks its pucks two per row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  const tops = await page.$$eval('#schedBoard .sb-panel.simr .sb-arow .ppl', cells => {
    const big = cells.find(c => c.querySelectorAll('.puck').length === 8)!
    return [...big.querySelectorAll('.puck')].map(p => Math.round(p.getBoundingClientRect().top))
  })
  expect(tops.length, 'the seed AMT BOX row with its eight pax').toBe(8)
  const rows = new Map<number, number>()
  tops.forEach(t => rows.set(t, (rows.get(t) || 0) + 1))
  expect(Math.max(...rows.values()), 'no visual row holds more than a pair').toBeLessThanOrEqual(2)
  expect(rows.size, 'eight pax = four pair-rows').toBe(4)
})

/* THE SEATS SAT IN THE TIME TRACKS AND OVERLAPPED (owner, from the deployed
   site, 8 Aug 26). Grid auto-flow is sequential: an earlier layout let the
   two 74px seats slide into the 46px time tracks — pucks painting over each
   other and over the "+ RCP" dashed box. The seats now pack side by side in
   their own two 74px tracks on the left, with the brief on row 1 and the
   remarks cell to their right (owner 16 Aug 26); this still asserts no puck
   overlaps a neighbour or a time box. Only a browser can see any of this —
   the class list never changed. */
test('board at 390px: the seats sit clear of the time boxes and of each other', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  const geo = await page.evaluate(() => {
    const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
    const bad: string[] = []
    document.querySelectorAll('#sbBoard .sb-line').forEach((line, li) => {
      const slots = [...line.querySelectorAll('.sb-slot')].map(s => s.getBoundingClientRect())
      const inputs = [...line.querySelectorAll('input')].map(i => i.getBoundingClientRect())
      if (slots.length === 2 && hit(slots[0]!, slots[1]!)) bad.push(`line ${li}: seats overlap`)
      slots.forEach((s, si) => inputs.forEach(r => { if (hit(s, r)) bad.push(`line ${li} slot ${si}: overlaps an input`) }))
      /* FCP and RCP share ONE row now, side by side (owner, 14 Aug 26 — save
         vertical space): same top, FCP left of RCP */
      if (slots.length === 2) {
        if (Math.abs(slots[0]!.top - slots[1]!.top) > 2) bad.push(`line ${li}: seats not on the same row`)
        if (slots[0]!.left >= slots[1]!.left) bad.push(`line ${li}: FCP is not left of RCP`)
      }
    })
    return bad
  })
  expect(geo, 'the two seats share a row side by side, clear of each other and every input').toEqual([])
})

/* A DELETED PAX LEAVES ITS SLOT ON SCREEN (owner, 8 Aug 26). The engine
   always held the hole; the board rendered it as nothing, so the block
   collapsed upward and the replacement had nowhere to land. jsdom pins the
   markup (board.test.tsx); this measures the hole really occupying the
   deleted seat's place — same pair-row as its neighbour, right beside it. */
test('board at 390px: a deleted AMT pax leaves a droppable hole in its own place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  await page.evaluate(() => { (window as any).setSlotVal('s:0.amt.1.pax.1', ''); (window as any).afterSchedMutate() })
  const hole = await page.evaluate(() => {
    const el = document.querySelector('#sbBoard .sb-slot.empty.pax') as HTMLElement
    if (!el) return null
    const r = el.getBoundingClientRect()
    const first = [...document.querySelectorAll('#sbBoard .sb-panel.simr .seat[data-slot="s:0.amt.1.pax.0"] .puck')][0]!.getBoundingClientRect()
    return { key: el.dataset.slot, sameRow: Math.abs(r.top - first.top) < 3, besideIt: r.left > first.right, w: Math.round(r.width) }
  })
  expect(hole, 'the hole rendered').toBeTruthy()
  expect(hole!.key).toBe('s:0.amt.1.pax.1')
  expect(hole!.sameRow, 'the hole keeps the deleted seat\'s pair-row').toBe(true)
  expect(hole!.besideIt, 'sitting beside its neighbour, not collapsed away').toBe(true)
  expect(hole!.w, 'puck-sized, so the pair rows stay level').toBeGreaterThanOrEqual(74)
})

/* THE PARKED TAB STOLE TAPS (owner critique, 8 Aug 26). The drawer aside
   spanned top:0-bottom:0, so its parked sliver covered the header's right
   edge — elementFromPoint at the centre of ✕ Close and of the Sun 19 chip
   returned .ros-tab, and both taps opened the drawer. The invisible 14px
   ::before extension likewise sat over the last ~13px of every full-width
   input. The drawer is a centred grab-handle now, and nothing invisible
   extends past it. */
test('board at 390px: taps near the right edge land where they aim', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  /* elementFromPoint only sees the viewport — bring a flying line's remarks
     input on screen first (the header stays pinned above the scroller) */
  await page.locator('#sbBoard .sb-line .nts').first().scrollIntoViewIfNeeded()
  const hits = await page.evaluate(() => {
    const at = (sel: string) => {
      const r = document.querySelector(sel)!.getBoundingClientRect()
      const el = document.elementFromPoint(Math.min(386, r.right - 4), r.top + r.height / 2)
      return el ? ((el as HTMLElement).id || el.className || el.tagName).toString() : 'nothing'
    }
    /* the Sunday dot used to be probed here; the phone dots left the bar on
       23 Aug 26, so the right-edge control on the day row is the next-day
       arrow now — same question (does the drawer's sliver steal the tap?) */
    /* ✕ Close left the bar (owner D349, 28 Sep 26): ✓ Done is the right-edge control of the first row now */
    return { close: at('#sbDone'), next: at('#sbNextDay'), rmk: at('#sbBoard .sb-line .nts') }
  })
  expect(hits.close, 'the Done button owns its own pixels').toBe('sbDone')
  expect(hits.next, 'the next-day arrow owns its pixels').toContain('sbNextDay')
  expect(hits.rmk, 'a remarks input owns its right end').toContain('nts')
  const band = await page.locator('#schedBoard .sb-ros').boundingBox()
  expect(band!.height, 'a handle, not a full-height wall').toBeLessThan(500)
  expect(band!.y, 'clear of the header above it').toBeGreaterThan(100)
})

/* THE FOLD AND THE PARK, MEASURED (owner, 8 Aug 26). jsdom pins the class
   machine (board.test.tsx); only a browser can show the rows actually
   hidden, the list actually expanding, and the planted puck actually
   visible once the drawer parks itself. */
/* THE PAGE BEHIND THE BURGER DRAWER DOES NOT SCROLL (owner's iPhone, 6 Sep 26 —
   "instead of scrolling the side bar, it scrolls the page behind it as well").
   A wheel is Chromium's stand-in for the swipe: over the panel it scrolls the
   panel and, at the panel's end, must NOT chain to the page; over the scrim it
   must move nothing. The page is scrolled down first so a leak would show as
   scrollY changing either way. */
test('the burger drawer at 390px scrolls only itself — the page behind it holds still', async ({ page }) => {
  /* RE-MEASURED 26 Sep 26 ([ACCOUNTS]): the drawer lost its "View as" chips (D166 (3)) and
     is now shorter than a 780px screen, so it no longer scrolled there and the first check
     below lost its premise. The rule is unchanged — a drawer taller than the screen scrolls
     itself and the page behind holds still — so the screen is made shorter than the
     drawer, and the premise is asserted before the wheel.
     RE-MEASURED AGAIN 6 Oct 26 (the Codex stack's merge, PR #481): the drawer lost its Week section too (D558), and at
     460px it is 525px tall on the owner's PC — 65 over — and less than the 40 the premise asks on GitHub's Linux
     machine, where the same letters set a little smaller: red there, green here. 360px leaves it 165 over on the PC.
     The scrim's presses move up with the shorter screen. Nothing about the rule or its assertions changes. */
  await page.setViewportSize({ width: 390, height: 360 })
  await login(page); await go(page, 'viewsched')
  await page.evaluate(() => window.scrollTo(0, 300))
  await page.waitForTimeout(100)
  const y0 = await page.evaluate(() => window.scrollY)
  await page.click('#burger')
  await expect(page.locator('#drawer')).toHaveClass(/open/)
  expect(await page.evaluate(() => document.body.classList.contains('dw-lock'))).toBe(true)
  const panel = page.locator('.drawer-panel')
  const box = (await panel.boundingBox())!
  expect(await panel.evaluate(el => el.scrollHeight > el.clientHeight + 40), 'the drawer is taller than the screen').toBe(true)
  // wheel over the panel, far past its end
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 1200)
  await page.waitForTimeout(200)
  const panelScrolled = await panel.evaluate(el => el.scrollTop)
  expect(panelScrolled, 'the panel itself scrolled').toBeGreaterThan(0)
  expect(await page.evaluate(() => window.scrollY), 'the page did not').toBe(y0)
  // wheel over the scrim (the dimmed area right of the panel)
  await page.mouse.move(box.x + box.width + 20, 200)
  await page.mouse.wheel(0, 800); await page.mouse.wheel(0, -800)
  await page.waitForTimeout(150)
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)
  // close by the scrim; the lock lifts and the page is where it was
  await page.mouse.click(box.x + box.width + 20, 200)
  await expect(page.locator('#drawer')).not.toHaveClass(/open/)
  expect(await page.evaluate(() => document.body.classList.contains('dw-lock'))).toBe(false)
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)
})

test('board at 390px: Live checks folds to one line, and a fill parks the drawer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  const rowVisible = () => page.locator('#sbWarn .wln[data-wdi]').first().isVisible()
  expect(await rowVisible(), 'collapsed by default — one line, no list').toBe(false)
  await page.click('#sbWarn [data-sbwtog]')
  expect(await rowVisible(), 'the header opens the full list').toBe(true)
  await page.click('#sbWarn [data-sbwtog]')
  expect(await rowVisible(), 'and folds it away again').toBe(false)
  await page.evaluate(() => { (window as any).setSlotVal('s:0.amt.1.pax.1', ''); (window as any).afterSchedMutate() })
  const hole = page.locator('#sbBoard .sb-slot.empty.pax').first()
  await hole.scrollIntoViewIfNeeded(); await hole.click({ position: { x: 20, y: 5 } })
  await page.waitForTimeout(300)
  await page.locator('#schedBoard .sb-roster .rpuck', { hasText: 'Ledger' }).first().click()
  await page.waitForTimeout(350)
  const after = await page.evaluate(() => {
    const s = document.querySelector('#sbBoard .seat[data-slot="s:0.amt.1.pax.1"]')
    const r = s && s.getBoundingClientRect()
    return { parked: !document.body.classList.contains('ros-open'),
             seatVisible: !!r && r.left >= 0 && r.right <= 390 && r.top > 0 && r.bottom < 780 }
  })
  expect(after.parked, 'the drawer parked itself on the fill').toBe(true)
  expect(after.seatVisible, 'and the planted puck is on screen').toBe(true)
})

/* THE BOARD PALETTE COLUMNS DO NOT OVERLAP (owner, 14 Aug 26 — "scheduler
   board mode the alignment overlaps each other. But edit schedule mode is
   ok"). The board drawer's columns are `flex:1`; with a third Personnel column
   the three squeezed below the fixed 74px puck width, so every puck (and its
   struck-name reason line) spilled 15px into the next column. The 24 Aug 26
   SANS/Personnel swap resolved that structurally: the seat grid is now just
   Pilots | WSOs, and Personnel (ground crew) drops to its own full-width band
   (.rpers) below, its pucks wrapping instead of sharing the narrow grid. So
   this pins TWO seat columns that never overlap, plus a Personnel band whose
   pucks stay on screen. Only a real browser can see it: jsdom measures 0×0. */
test('board at 390px: the armed aircrew columns never overlap their neighbour', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  /* arm a programme append cell — Monday's seed crews every flying seat, and a
     programme slot bars enough names that struck reason lines are drawn */
  await page.evaluate(() => (document.querySelector('#sbBoard [data-fill^="a:"]') as HTMLElement).click())
  await page.waitForTimeout(400)
  const r = await page.evaluate(() => {
    const ros = document.querySelector('#sbRoster')!
    const cols = [...ros.querySelectorAll('.rcol')].map(c => c.getBoundingClientRect())
    // every puck AND reason line must stay within its own column's right edge
    let spills = 0
    ros.querySelectorAll('.rcol').forEach(c => {
      const cr = c.getBoundingClientRect()
      c.querySelectorAll('.puck, .rwhy').forEach(el => { if (el.getBoundingClientRect().right > cr.right + 0.5) spills++ })
    })
    // and no two adjacent columns overlap, and the last stays on screen
    let colOverlap = 0
    for (let i = 1; i < cols.length; i++) if (cols[i].left < cols[i - 1].right - 0.5) colOverlap++
    // Personnel is a full-width band now (owner, 24 Aug 26), not a seat column;
    // its wrapping pucks must still stay within the 390px screen
    const pers = ros.querySelector('.rpers')
    let persOff = 0
    if (pers) pers.querySelectorAll('.puck').forEach(el => { if (el.getBoundingClientRect().right > 390.5) persOff++ })
    return { nCols: cols.length, spills, colOverlap,
             lastRight: cols.length ? Math.round(cols[cols.length - 1].right) : 0,
             haswhy: ros.querySelectorAll('.rpuck.no.haswhy').length,
             hasPersBand: !!pers, persOff }
  })
  expect(r.haswhy, 'the arm drew struck entries with reason lines').toBeGreaterThan(0)
  expect(r.nCols, 'Pilots and WSOs are the two seat columns now').toBe(2)
  expect(r.hasPersBand, 'Personnel drops to its own full-width band').toBe(true)
  expect(r.persOff, 'the Personnel band pucks stay on screen').toBe(0)
  expect(r.spills, 'no puck or reason line spills past its column').toBe(0)
  expect(r.colOverlap, 'no column overlaps its neighbour').toBe(0)
  expect(r.lastRight, 'the last column stays on screen').toBeLessThanOrEqual(390)
})

/* THE PHONE BOARD IS ONE WINDOW (owner, 8 Aug 26 — comp approved before
   build). It used to be three stacked zones: panels, then a bottom-pinned
   Live-checks + roster sheet, split by a resize grip. Now it matches the
   edit week: the warnings strip rides at the top of the one scroller, the
   roster parks in a right-edge AIRCREW drawer that slides over the board,
   and arming a slot pulls the drawer open by itself (the week's own
   gesture). All geometry — jsdom can pin the classes (odds.test.tsx) but
   not that anything actually sits, slides or stays on screen. */
test('the phone board is one window: sign-off, then checks, then panels, aircrew in an edge drawer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  /* the strip opens FOLDED since the same-day critique (its rows hide until
     the header is tapped — pinned both ways by the fold test), so the
     order contract is asserted on the header line */
  await expect(page.locator('#schedBoard .sb-warn .wh').first()).toBeVisible()
  /* sign-off first, the Live Checks bar directly below it, then the board
     panels (owner, 14 Aug 26 — "put it right below sign off section") */
  const sign = await page.locator('#sbSign').boundingBox()
  const warn = await page.locator('#schedBoard .sb-warn').boundingBox()
  const panel = await page.locator('#sbBoard .sb-panel').first().boundingBox()
  expect(warn!.y, 'the checks bar sits below the sign-off').toBeGreaterThan(sign!.y)
  expect(warn!.y, 'and above the first board panel').toBeLessThan(panel!.y)
  expect(await page.locator('#sbGrip').count(), 'the resize grip is gone').toBe(0)
  const parked = await page.locator('#schedBoard .sb-ros').boundingBox()
  expect(parked!.x, 'drawer parked: only the 30px handle on screen').toBeGreaterThanOrEqual(358)
  const tab = await page.locator('#schedBoard .sb-ros .ros-tab').boundingBox()
  expect(tab!.x + tab!.width, 'the tab sits flush with the right edge').toBeGreaterThan(388)
  await page.click('#schedBoard .sb-ros .ros-tab')
  await page.waitForTimeout(300)                       // the .2s slide
  const slid = await page.locator('#schedBoard .sb-ros').boundingBox()
  expect(slid!.x, 'drawer open: the palette slides over the board').toBeLessThan(390 - 100)
  await expect(page.locator('#schedBoard .sb-roster .rpuck').first()).toBeVisible()
  await page.click('#schedBoard .sb-ros .ros-tab')     // park it again
  await page.waitForTimeout(300)
  /* Monday's seed has every seat crewed, so arm through a People cell's
     append target — the same boardArmClick path a slot takes */
  await page.locator('#sbBoard .ppl[data-fill]').first().click()   // arm a slot…
  await expect(page.locator('body'), '…and the drawer opens itself, like the week').toHaveClass(/ros-open/)
})

test('the pen reorders, and the popup survives a click into a rename field', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  await clickHere(page, '#eWeek .stcfg[data-stcfg]')
  await page.click('.stmenu .st-pen')
  await page.click('.stmenu .st-erow[data-k="tk2"] .st-lab')
  await expect(page.locator('.stmenu'), 'an in-box click must not dismiss it').toBeVisible()
  const first = () => page.locator('.stmenu .st-erow').first().getAttribute('data-k')
  expect(await first()).toBe('tpod')
  await page.click('.stmenu .st-erow[data-k="tk2"] .st-up')
  expect(await first(), 'the up arrow really reorders').toBe('tk2')
})

/* PINCH-ZOOM PLACEMENT (owner, from the deployed site, 8 Aug 26). On a phone
   the C button is small enough that the natural gesture is pinch in, press it
   — and the popup used to place itself in layout-viewport coordinates, which
   with the pinch on usually means the part of the page the zoom pushed off
   screen: the user had to zoom back out and go hunting for the box they just
   asked for. place() centres it in the VISUAL viewport instead when a real
   pinch is on, capped to fit (the .wavemenu min-width would otherwise hold it
   wider than the visible slice — measured before the inline zero). Only a
   real browser can gate this: jsdom reports every rect 0x0, so place() bails
   before the branch is even reached. */
test('the stores popup opens inside the visible slice when the page is pinch-zoomed', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page); await go(page, 'editsched')
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2.5 })
  /* element.click(), not page.click: Playwright's pointer maths and the CDP
     pinch emulation disagree about coordinates, and the button is what the
     user pressed either way — the placement is what's under test here */
  await page.evaluate(() => (document.querySelector('#eWeek .stcfg[data-stcfg]') as HTMLElement).click())
  const fit = await page.evaluate(() => {
    const b = document.querySelector('.stmenu')!.getBoundingClientRect(), vv = window.visualViewport!
    return { scale: vv.scale,
             l: b.left - vv.offsetLeft, t: b.top - vv.offsetTop,
             r: vv.offsetLeft + vv.width - b.right, b2: vv.offsetTop + vv.height - b.bottom }
  })
  expect(fit.scale, 'the pinch emulation really took').toBeGreaterThan(2)
  for (const edge of ['l', 't', 'r', 'b2'] as const)
    expect(fit[edge], `the box sits inside the visual viewport (${edge} edge)`).toBeGreaterThanOrEqual(0)
})

test('a renamed store keeps its chip on every jet that carries it', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  await clickHere(page, '#eWeek .stcfg[data-stcfg]')
  await page.click('.stmenu .st-pen')
  await page.fill('.stmenu .st-erow[data-k="tk2"] .st-lab', '2 TANKS')
  await page.locator('.stmenu .st-erow[data-k="tk2"] .st-lab').blur()
  await page.keyboard.press('Escape')
  const chip = page.locator('#eWeek .stchip[data-store$=".tk2"]').first()
  await expect(chip, 'the key survived the rename').toBeVisible()
  await expect(chip).toHaveText('2 TANKS')
})

/* THE POPUP MUST TRACK ITS ANCHOR (regression — ef0e83b, 7 Aug 26). The box
   is positioned against the C button, and C sits inside .stores, which is
   inline-flex;wrap — every toggle's notify() rebuilds the remarks cell and
   can shift or wrap the button before it repaints. The bug: place() ran
   once at open and never again, so the box stayed at its opening x while
   the button visibly walked away underneath it. Measured live, before the
   fix: the button moved 435 -> 467 -> 495 -> 455 across three toggles while
   the box sat fixed at 435 the whole time (see the commit message this
   pins). Three toggles, not one — a single toggle can accidentally land the
   button back near its start and hide a still-broken tracker. */
test('the stores popup tracks the live C button across a multi-toggle visit', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  await clickHere(page, '#eWeek .stcfg[data-stcfg]')
  await expect(page.locator('.stmenu')).toBeVisible()
  const toggles = page.locator('.stmenu .wm[data-cfg]')
  expect(await toggles.count(), 'the popup lists stores to toggle').toBeGreaterThanOrEqual(3)

  const btnLeft = () => page.evaluate(() =>
    Math.round(document.querySelector('[data-stcfg]')!.getBoundingClientRect().left))

  const seenButtonLefts: number[] = [await btnLeft()]
  for (let i = 0; i < 3; i++) {
    const before = seenButtonLefts[seenButtonLefts.length - 1]!
    await toggles.nth(i).click()
    /* Wait on something measurable, not a guessed sleep. Each of these
       three toggles turns a DIFFERENT store on — [0], [1], [2] in the
       popup's list — so the chip row strictly grows each time and the
       button's own x, being a function of the chips before it in the
       inline-flex row, is expected to change on every iteration. Poll for
       that actually happening rather than assuming a fixed delay covers
       it: on a slow run, a bare sleep can expire before the repaint lands,
       and both readings would then reflect the PREVIOUS toggle's already-
       correct position — passing without having exercised anything. If
       the button genuinely never moves this poll times out and the test
       fails loudly, which is the right outcome for a claim that no longer
       holds, not a silently-widened tolerance. */
    await expect.poll(btnLeft, `toggle ${i + 1}: the button actually repainted before this reading`)
      .not.toBe(before)
    const after = await btnLeft()
    const box = await page.locator('.stmenu').boundingBox()
    seenButtonLefts.push(after)
    expect(Math.abs(after - box!.x), `toggle ${i + 1}: the box is anchored to the live button, not a stale one`)
      .toBeLessThanOrEqual(3)
  }
  /* belt-and-braces: the per-toggle poll above already proves each step
     differs from the one before it, so this is now guaranteed by
     construction rather than a separate guard against a vacuous pass —
     kept as a plain sanity check on the whole run. */
  expect(new Set(seenButtonLefts).size, 'the button really did move across the three toggles').toBeGreaterThan(1)
})

/* THE POPUP MUST ANCHOR TO THE SURFACE ITS OWN BUTTON WAS PRESSED ON
   (regression — final review, 8 Aug 26). `#eWeek` and `#schedBoard` both
   render `data-stcfg="0.0.0.0"` for the same jet while the board is open
   over the week, and `<Shell/>` (the week) precedes `<SchedBoard/>` in
   App.tsx — so an unscoped `document.querySelector('[data-stcfg="..."]')`
   in openStoresMenu's place() always found the WEEK's button, even for a
   popup opened from the board. Measured on the built app before the fix:
   board button at x=731,y=275; the popup that opened from it landed at
   x=435,y=594 — the week's button position, ~300px away and ~320px below
   the control actually pressed, floating over unrelated board content.
   Wrong from the very first paint, not just on re-placement — every other
   popup test in this file opens from `#eWeek`, which is exactly why this
   one shipped unguarded. */
test('the stores popup opened from the BOARD anchors to the board\'s own C button, not the week\'s', async ({ page }) => {
  /* tall on purpose: the board panel and its C button routinely sit below
     a normal 720px fold (measured live: ~900px down the page), and
     place()'s own viewport clamp (`Math.min(window.innerHeight -
     box.offsetHeight - 8, r.bottom + 6)`) would then pull the popup up to
     fit — a real, separate, and correct behaviour that has nothing to do
     with which button it anchored to, and would otherwise swamp the
     x/y distances this test actually cares about. Tall enough that
     `r.bottom + 6` never hits that clamp, so a passing popup position
     here can only be explained by the anchor fix, not by the clamp
     coincidentally landing in the right place. */
  await page.setViewportSize({ width: 1500, height: 1400 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  await page.waitForSelector('#schedBoard .sb-line .stcfg[data-stcfg]')

  const weekBtn = page.locator('#eWeek .stcfg[data-stcfg]').first()
  const boardBtn = page.locator('#schedBoard .sb-line .stcfg[data-stcfg]').first()
  await expect(weekBtn, 'the week\'s own C button sits underneath the open board').toBeAttached()   // attached, not visible: since 25 Sep 26 the page behind an open board is not painted (the phone-keyboard fix, SchedBoard.tsx) — still in the document, where a lookup finds it first, which is the precondition here
  /* both surfaces render the SAME jet's key while the board is open — the
     exact precondition the bug needed */
  expect(await boardBtn.getAttribute('data-stcfg')).toBe(await weekBtn.getAttribute('data-stcfg'))

  const weekBox = (await weekBtn.boundingBox())!
  const boardBox = (await boardBtn.boundingBox())!
  /* sanity: the two buttons have to actually be far apart for the
     assertions below to mean anything — if they ever coincided, landing
     "near the board button" would also mean landing near the week's, and
     this test would pass whether or not the fix is in place */
  expect(Math.hypot(boardBox.x - weekBox.x, boardBox.y - weekBox.y),
    'sanity: the week and board C buttons are not coincidentally co-located').toBeGreaterThan(100)

  await clickHere(page, '#schedBoard .sb-line .stcfg[data-stcfg]')
  await expect(page.locator('.stmenu')).toBeVisible()
  const popup = (await page.locator('.stmenu').boundingBox())!

  const dBoard = Math.hypot(popup.x - boardBox.x, popup.y - boardBox.y)
  const dWeek = Math.hypot(popup.x - weekBox.x, popup.y - weekBox.y)
  expect(dBoard, 'the popup lands beside the BOARD button that was actually clicked').toBeLessThan(80)
  expect(dWeek, 'not beside the week\'s button underneath it').toBeGreaterThan(dBoard)
})

/* THE FIRST CLICK AFTER A RENAME MUST NOT BE SWALLOWED (regression —
   cbc0e87/243d75b, 7 Aug 26). A <button> takes focus on mousedown in
   Chromium, before mouseup — so typing a rename and then clicking a control
   on a DIFFERENT row fires the input's 'change' (blur, ahead of the click)
   synchronously inside that same mousedown. The original bug repainted the
   box from that handler, detaching the very button the mousedown had just
   landed on; the mouseup that followed landed on nothing, and the click was
   silently dropped — a scheduler had to click twice. Real keyboard input is
   the point: `fill` plus a real `click`, not a synthetic 'change' dispatched
   as its own already-committed step — that is exactly how the bug shipped
   past the first round of tests once already. */
test('typing a rename then clicking a different row\'s control does not eat the first click', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  await clickHere(page, '#eWeek .stcfg[data-stcfg]')
  await page.click('.stmenu .st-pen')
  await page.waitForSelector('.stmenu .st-erow')

  await page.fill('.stmenu .st-erow[data-k="tk2"] .st-lab', '2 TANKS WIDE LABEL')
  /* one real click, on a DIFFERENT row's delete — the blur/change from the
     field above fires first, synchronously, inside this same mousedown */
  await page.click('.stmenu .st-erow[data-k="nc"] .st-del')

  const keys = await page.locator('.stmenu .st-erow').evaluateAll(els => els.map(e => (e as HTMLElement).getAttribute('data-k')))
  expect(keys, 'the delete landed on the first click — nc is really gone').not.toContain('nc')
})

/* THE BOARD'S FLYING LINE IN .sb-wide AT PHONE WIDTH (regression — fc62e05,
   7 Aug 26). scheduler.css's .sb-wide reset still named .sb-line .nts, which
   stopped being a grid item once .nts moved inside .sb-rcell — so .sb-rcell
   kept the phone stylesheet's grid-column:1/-1 even inside .sb-wide's
   nine-column desktop template, and "Desktop layout" on a phone turned
   every flying line from one row into three (measured live: 36px -> 111px).
   Checked across all four combinations a scheduler can actually reach:
   1400px normal and 1400px .sb-wide are both outside the phone media query
   and were never at risk; 390px stacked is the DELIBERATE phone layout
   (scheduler.css's own comment: the seat pair, the remarks cell and the
   controls drop to their own full-width strips on purpose, because there is
   no room for all nine columns — the brief B now rides row 1 inline between
   MSN and TO, owner 16 Aug 26) — asserting it single-row would be asserting
   against a documented, reviewed design choice, not a bug. 390px .sb-wide is the one combination that
   shipped broken, and is the only one of the four the grid-child count
   alone could not have caught: it stayed 9 in every combination, bug or no
   bug — "three of four passing" is what let it through. (8 Aug 26: the
   count pinned below is now 10, not 9 — the reorder grip added a tenth
   DOM child that is present at every width, hidden only by CSS on a
   phone; the four-combo logic above is otherwise unchanged.) */
test('the board\'s flying line is single-row in .sb-wide at phone width, and stays 10 grid items throughout', async ({ page }) => {
  const combos = [
    { width: 1400, height: 950, wide: false, label: '1400px normal', singleRow: true },
    { width: 1400, height: 950, wide: true, label: '1400px .sb-wide', singleRow: true },
    { width: 390, height: 844, wide: false, label: '390px stacked', singleRow: false },
    { width: 390, height: 844, wide: true, label: '390px .sb-wide', singleRow: true },
  ] as const

  for (const c of combos) {
    await page.setViewportSize({ width: c.width, height: c.height })
    await login(page); await go(page, 'editsched')
    await page.click('.sb-open')
    await page.waitForSelector('#schedBoard .sb-line')
    if (c.wide) {
      /* the layout switch moved into the ⋯ menu ([UNDO-TOPBAR], owner D349, 28 Sep 26): open it, then choose */
      await clickHere(page, '#sbMore')
      await page.waitForSelector('#sbMoreWide', { state: 'attached' })
      await clickHere(page, '#sbMoreWide')
      await page.waitForSelector('#schedBoard.sb-wide')
    }
    const m = await page.evaluate(() => {
      const line = document.querySelector('#schedBoard .sb-line') as HTMLElement
      return { children: line.children.length, height: Math.round(line.getBoundingClientRect().height) }
    })
    /* nine, not ten, since the FCP/RCP seats now share one .sb-seatpair child
       (owner, 14 Aug 26) — display:contents on desktop keeps the grid at ten
       items, a 2-col grid on a phone sits the seats side by side */
    /* eight since D1026: the times in two wrappers, R+B and TO+LD */
    expect(m.children, `${c.label}: eight DOM children — seats share .sb-seatpair, times .sb-rb / .sb-tl, .sb-rcell still exactly one`).toBe(8)
    if (c.singleRow) {
      expect(m.height, `${c.label}: single row, not exploded into three`).toBeLessThan(90)
    } else {
      /* the deliberate phone layout is still multi-row (CS/MSN/B/TO/LD on
         row 1, then seat pair, remarks, controls) — the brief folded back
         onto row 1 (owner, 16 Aug 26) and the seat pair sits on one row, but
         the line is not collapsed to a single row */
      expect(m.height, `${c.label}: the deliberate mobile stack, not collapsed to one row`).toBeGreaterThan(90)
    }
  }
})

/* THE BRIEF RIDES ROW 1 ON THE PHONE (owner, 16 Aug 26 — "arrange the board
   like the edit schedule: brief then TO then LD… put brief after msn and
   before TO. Now u will be able to shorten 1 row"). The brief cell used to drop
   to its own full-width strip below CS/MSN/TO/LD; it now sits inline as the
   third column, so the row reads CS | MSN | B | TO | LD like the week and the
   desktop board, and the flying line is one strip shorter. Pinned by geometry
   because jsdom cannot see which grid row a cell lands on. */
test('the board flying line carries the brief inline between MSN and TO at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page); await go(page, 'editsched')
  await page.click('.sb-open')
  await page.waitForSelector('#schedBoard .sb-line')
  const m = await page.evaluate(() => {
    const head = document.querySelector('#schedBoard .sb-lcols') as HTMLElement
    /* the leading MARKER placeholder is shown now (empty text) so the titles shift
       with the grip column — drop it to read the real column labels (31 Aug 26) */
    const heads = [...head.children].filter(c => getComputedStyle(c).display !== 'none').map(c => c.textContent).filter(t => t && t.trim())
    const line = document.querySelector('#schedBoard .sb-line') as HTMLElement
    const cs = line.querySelector('.lin') as HTMLElement
    const bcell = line.querySelector('.sb-rb') as HTMLElement
    const yb = (el: HTMLElement) => Math.round(el.getBoundingClientRect().bottom)
    const cx = (el: HTMLElement) => Math.round(el.getBoundingClientRect().left)
    const msn = line.querySelector('.msn') as HTMLElement
    /* since D1026 / D1029 (19 Oct 26) the phone board stacks R over B and TO over LD: B and LD on the callsign's row,
       R and TO above them */
    const box = (k: string) => line.querySelector(`[data-bfld$=".${k}"]`) as HTMLElement
    const binp = box('br'), to = line.querySelector('.sb-tl') as HTMLElement, ld = box('ld')
    const rAboveB = box('rl').getBoundingClientRect().bottom <= binp.getBoundingClientRect().top + 1
    const toAboveLd = box('to').getBoundingClientRect().bottom <= ld.getBoundingClientRect().top + 1
    return {
      heads,
      /* Read off the brief BOX, by its BOTTOM (17 Sep 26). This used to compare
         the wrapper's TOP to the callsign's (`< 12`), written in #230 while the
         row was still centre-aligned. Two commits later (#232, owner) the five
         boxes were BOTTOM-aligned with the blue suggested brief stacked ABOVE
         the brief box — so the wrapper's top now sits a whole suggestion line
         above the callsign's top by design, and that line is as tall as
         `line-height: normal` makes an 8px run of whatever font the machine
         falls back to (the app ships none). Measured at 390px on Windows:
         wrapper top 1876.22 vs callsign top 1889.22 — Δ13 (suggestion 11px +
         1px gap + the brief input 1px taller than the callsign box) — while
         both BOTTOMS read 1913.22, Δ0. The old check passed on the Linux
         runner only because its fallback font draws that line ~2px shorter,
         and failed here by one pixel on a correct layout. #232's own contract
         is "the boxes share one baseline", so that is what is read now; the
         strip-below layout this pins against would land the box a full
         40px row lower and still fails it by a wide margin. */
      briefInlineWithCs: Math.abs(yb(binp) - yb(cs)) < 12,
      order: cx(msn) < cx(bcell) && cx(bcell) < cx(to) && cx(to) <= cx(ld),
      rAboveB, toAboveLd,
    }
  })
  expect(m.heads, 'the header reads CS MSN R/B TO/LD (D1026, D1029)').toEqual(['CS', 'MSN', 'RB', 'TOLD'])
  expect(m.briefInlineWithCs, 'the brief box shares row 1\u2019s baseline with the callsign, not a strip below it').toBe(true)
  expect(m.order, 'columns run MSN → R/B → TO/LD left to right').toBe(true)
  expect(m.rAboveB && m.toAboveLd, 'R stacked over B, TO over LD').toBe(true)
})

/* the ▲▼ row nudge was removed 31 Aug 26 (owner) — the grip now shows and drags at
   EVERY width, and no `.mbtn.nudge` renders anywhere */
test('the row grip shows at every width and the ▲▼ nudge is gone', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-line[data-move]')
  const wide = await page.evaluate(() => {
    const g = document.querySelector('#sbBoard .sb-line .sb-grip') as HTMLElement
    return { grip: getComputedStyle(g).display, nudge: !!document.querySelector('#sbBoard .mbtn.nudge'), w: g.getBoundingClientRect().width }
  })
  expect(wide.grip).not.toBe('none')
  expect(wide.nudge, 'no ▲▼ nudge renders anywhere').toBe(false)
  expect(Math.round(wide.w)).toBe(18)   // desktop keeps its 18px grip track

  await page.setViewportSize({ width: 390, height: 780 })
  const narrow = await page.evaluate(() => {
    const g = document.querySelector('#sbBoard .sb-line .sb-grip') as HTMLElement
    return { grip: getComputedStyle(g).display, nudge: !!document.querySelector('#sbBoard .mbtn.nudge') }
  })
  expect(narrow.grip, 'the grip shows on a phone now too').not.toBe('none')
  expect(narrow.nudge).toBe(false)
})

/* the nth-child re-index is the breakage-prone half of this change and jsdom
   cannot see it: the phone board must keep the SAME column layout it had */
test('the phone board keeps its column layout after the grip is added', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-arow.c6r')
  const m = await page.evaluate(() => {
    /* scoped to the DUTY panel rather than "the first c6r on the board":
       its header says Role where the sims/ground ones say Item (owner,
       10 Aug 26), so an unscoped read would silently start checking a
       different panel if the panel order ever changed. */
    const row = document.querySelector('#sbBoard .sb-panel.duty .sb-arow.c6r') as HTMLElement
    const item = row.querySelector('.ain') as HTMLElement
    const hdr = document.querySelector('#sbBoard .sb-panel.duty .sb-acols.c6r') as HTMLElement
    const flyHdr = document.querySelector('#sbBoard .sb-lcols') as HTMLElement
    /* the template's own track COUNT (checked below) is fixed CSS and does
       not move if a single nth-child index is wrong — hiding the wrong
       header cell still leaves exactly as many cells visible, just the
       WRONG ones. The only thing that actually catches an off-by-one here
       is reading which labels survived, in DOM order — this is what
       "the phone board must keep the SAME column layout" actually means. */
    const visible = (el: HTMLElement) => [...el.children]
      .filter(c => getComputedStyle(c as HTMLElement).display !== 'none')
      .map(c => c.textContent)
      .filter(t => t && t.trim())   // drop the empty leading marker placeholder (31 Aug 26)
    return {
      tracks: getComputedStyle(row).gridTemplateColumns.split(' ').length,
      item: item.getBoundingClientRect().width,
      hdrTracks: getComputedStyle(hdr).gridTemplateColumns.split(' ').length,
      c6rLabels: visible(hdr),
      flyLabels: visible(flyHdr),
    }
  })
  /* FIVE since 31 Aug 26 (a 13px leading MARKER track was added when the ▲▼ nudge
     became a drag grip); FOUR before that (a 50px spacer track inserted 20 Aug 26 so
     the remarks box starts where the flying line's does). Row 1 is unmoved by the
     marker: the name cell spans the first pair of DATA tracks after it, which the
     item-width and label assertions below still pin. */
  expect(m.tracks).toBe(5)
  expect(m.hdrTracks).toBe(5)
  /* the 6 Aug regression: the ITEM column collapsed to a 14px stub */
  expect(m.item).toBeGreaterThan(150)
  /* the labels that survive the nth-child hide, in DOM order, must be
     exactly the ones the phone body columns still show — Role/Start/End
     for the duty panel, CS/MSN/B/TO/LD for the flying line (the brief B
     rides row 1 inline now, owner 16 Aug 26) — or a header is sitting over
     the wrong body column even though the cell COUNT still happens to match
     the track count. */
  expect(m.c6rLabels).toEqual(['Role', 'Start', 'End'])
  /* R/B and TO/LD stacked headings since D1026 / D1029 (19 Oct 26) — one heading child each, so the visible labels read
     their two words run together */
  expect(m.flyLabels).toEqual(['CS', 'MSN', 'RB', 'TOLD'])
})

/* THE NOTES ROW WAS THE ONE TEMPLATE NEVER RESTATED ON A PHONE (fix round
   1, 8 Aug 26 — found live, not by a test). .sb-nrow's three trailing
   controls (▲ ▼ ✕) used to be flat siblings, not one grid item like every
   other row's .lctl — so on desktop, with the nudge buttons display:none,
   exactly four items landed in the four-track template and it looked
   fine; on a phone, with the grip gone and the nudge buttons back, FIVE
   flat items tried to fill four tracks. The note text fell into the nx
   number's 22px column, the first control (▲) inflated to fill the 1fr
   column meant for the note, and ✕ wrapped onto an implicit second row
   under the hidden grip's column. Wrapping the controls in one .lctl
   (matching every other row) plus restating the template fixed it — this
   pins both halves: a readable text field, and a single grid row. */
test('the notes row keeps a usable text field and a single row on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-nrow')
  const m = await page.evaluate(() => {
    const row = document.querySelector('#sbBoard .sb-nrow') as HTMLElement
    const nin = row.querySelector('.nin') as HTMLElement
    return {
      /* row height, not child-to-child top comparisons — .sb-nrow centres
         its items (align-items:center), so .nx (a short span) and .nin
         (a padded input) legitimately sit at different tops even on a
         single grid row; height is what actually tells single-row from
         wrapped. Measured: 24px single-row (fixed), 48.5px wrapped to two
         rows (the pre-fix bug, both here and independently confirmed at
         a live 390px .sb-wide check during this fix). */
      rowHeight: row.getBoundingClientRect().height,
      ninWidth: nin.getBoundingClientRect().width,
    }
  })
  expect(m.ninWidth, 'the note text is readable, not squeezed into the number column').toBeGreaterThan(100)
  expect(m.rowHeight, 'one grid row, not wrapped onto a second').toBeLessThan(40)
})

/* ONE LIFT, EVERY DRAG (owner, 6 Sep 26) — the landing flash, LATCHED. The
   class arrives ~60ms after the pointer goes up (React's effect flush, then the
   post-render pass) and is gone again at 600ms, so a read taken straight after
   mouse.up can be too early and a poll can be too late. An observer installed
   BEFORE the drop latches the first sighting, and nothing races. */
async function watchLanding(page: Page, sel: string) {
  await page.evaluate((s) => {
    const w = window as any
    w.__landed = false
    const look = () => { const el = document.querySelector(s); if (el && el.classList.contains('lift-land')) w.__landed = true }
    w.__landObs = new MutationObserver(look)
    w.__landObs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
    look()
  }, sel)
}
async function landedOnce(page: Page, what: string) {
  await page.waitForFunction(() => (window as any).__landed === true, null, { timeout: 3000 })
    .catch(() => { throw new Error(`${what} — no .lift-land ever reached the landed address`) })
  await page.evaluate(() => (window as any).__landObs.disconnect())
}

/* the reference day's very first wave carries two formations (VL, RU), and
   the SECOND wave reuses the same two callsigns for its own pair (measured:
   DAYS[0].waves[0] and [1] both hold a VL 2-ship and a RU 2-ship) — so a
   whole-board reading of every .lin in document order sees "VL" and "RU"
   twice each no matter what the drag does, before a single pointer event.
   Scoping both the read and the adjacency check to the ONE .sb-go the grips
   came from is what actually tests "a formation's rows stay adjacent",
   the invariant the comment below names — a board-wide read would be
   asserting against this fixture's reused callsigns, not against the drag. */
test('dragging a grip reorders the wave and keeps a pair together', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-line[data-move]')
  const go1 = page.locator('#sbBoard .sb-go').first()
  const before = await go1.locator('.sb-line .lin').evaluateAll(els => els.map(i => (i as HTMLInputElement).value))
  /* ONE LIFT, EVERY DRAG (owner, 6 Sep 26): the addresses on both ends, read
     BEFORE the drop — the panels are innerHTML strings, so every node here is
     replaced by the re-render and only the address survives. `to` is the
     destination index after removal (engine/reorder.ts), so it names the
     landed line whether this drag resequences a jet or travels a formation. */
  const carried = (await go1.locator('.sb-line[data-move]').last().getAttribute('data-move'))!
  const to = (await go1.locator('.sb-line[data-move]').first().getAttribute('data-move'))!
  const grips = go1.locator('.sb-line .sb-grip')
  const last = await grips.count() - 1
  /* the day's flying section runs taller than the 900px viewport, so the
     last row's grip starts off-screen — boundingBox() reports its real
     page position either way, but a raw mouse.move to a point outside the
     viewport hits nothing, so the row has to be scrolled into view first
     (what a real drag would require of a person, too). */
  await grips.nth(last).scrollIntoViewIfNeeded()
  const a = await grips.nth(last).boundingBox()
  await grips.nth(0).scrollIntoViewIfNeeded()
  const b = await grips.nth(0).boundingBox()
  await page.mouse.move(a!.x + a!.width / 2, a!.y + a!.height / 2)
  await page.mouse.down()
  await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2, { steps: 12 })
  /* mid-drag: exactly ONE cyan box on the board, and it is on the carried
     LINE — `rowdrag` stayed behind as the state class that recolours the grip */
  await expect(page.locator('#sbBoard .lift')).toHaveCount(1)
  await expect(page.locator(`#sbBoard [data-move="${carried}"]`)).toHaveClass(/(^|\s)rowdrag(\s|$)/)
  await watchLanding(page, `#sbBoard [data-move="${to}"]`)
  await page.mouse.up()
  await landedOnce(page, 'the line that was landed on flashes where it ended up')
  await expect(page.locator('#sbBoard .lift'), 'the picked-up box is gone on release').toHaveCount(0)
  await expect(page.locator('#sbBoard .lift-land'), 'the flash clears itself').toHaveCount(0, { timeout: 1500 })
  const after = await go1.locator('.sb-line .lin').evaluateAll(els => els.map(i => (i as HTMLInputElement).value))
  expect(after).not.toEqual(before)
  /* a formation's rows stay adjacent — a callsign must never appear twice in
     two places in one Go */
  const runs = after.filter((v, i) => i === 0 || v !== after[i - 1])
  expect(new Set(runs).size).toBe(runs.length)
})

/* the ▲▼ nudge is gone (owner, 31 Aug 26) — a row reorders by DRAGGING its grip, on
   a phone too. This pins the phone drag end to end in a real browser. */
test('a phone row DRAG reorders a row and the board still reads correctly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-panel.grnd .sb-arow .sb-grip')
  const names = () => page.evaluate(() =>
    [...document.querySelectorAll('#sbBoard .sb-panel.grnd .sb-arow [data-bfld$=".prog"]')].map(i => (i as HTMLInputElement).value))
  const before = await names()
  const grips = page.locator('#sbBoard .sb-panel.grnd .sb-arow .sb-grip')
  const rows = page.locator('#sbBoard .sb-panel.grnd .sb-arow')
  /* the two addresses, read before the drop — the panel is rebuilt from a
     string, so these rows are new nodes afterwards (see the desktop test) */
  const carried = (await rows.first().getAttribute('data-move'))!
  /* where it ENDS UP, not the address it is dropped on ([ONE-ROW-DRAG-FLASH], 18 Oct 26): the Ground Programme is drawn by
     start time, and a day's first hand move freezes that order into the model — the carried row lands third on screen,
     which after the freeze is model index 2, whatever the third row's address was before the drop */
  const to = carried.replace(/\.\d+$/, '.2')
  await grips.first().scrollIntoViewIfNeeded()
  const a = await grips.first().boundingBox()
  const b = await rows.nth(2).boundingBox()
  await page.mouse.move(a!.x + a!.width / 2, a!.y + a!.height / 2)
  await page.mouse.down()
  await page.mouse.move(b!.x + b!.width / 2, b!.y + 8, { steps: 12 })
  await expect(page.locator('#sbBoard .lift')).toHaveCount(1)
  await expect(page.locator(`#sbBoard [data-move="${carried}"]`)).toHaveClass(/(^|\s)rowdrag(\s|$)/)
  await watchLanding(page, `#sbBoard [data-move="${to}"]`)
  await page.mouse.up()
  await landedOnce(page, 'the row that was landed on flashes where it ended up')
  await expect(page.locator('#sbBoard .lift'), 'the picked-up box is gone on release').toHaveCount(0)
  await expect(page.locator('#sbBoard .lift-land'), 'the flash clears itself').toHaveCount(0, { timeout: 1500 })
  expect(await names(), 'the dragged ground row moved (gman set, re-rendered in model order)').not.toEqual(before)
  expect((await names())[2], 'and the row that flashed is the one carried').toBe(before[0])
})

/* A SECTION (and a wave) has the SAME address on the board and on the edit week
   behind it — `<di>.<key>` / `mv:w.<di>.<gi>` — and the week stays mounted under
   the board overlay, earlier in document order. So the flash has to be scoped to
   the surface the drag happened on, or the board's drop lights a node nobody can
   see (and, since that node survives, lights nothing else afterwards). Only a
   real browser has both surfaces up at once, which is why this pin lives here. */
test('a section dropped on the board flashes the board\'s own panel, not the week\'s copy', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard [data-secmove] .secgrip')
  const order = () => page.$$eval('#sbBoard [data-secmove]', els => els.map(e => e.getAttribute('data-secmove')))
  const before = await order()
  /* Overall Notes and Common Programme are the two panels at the TOP of the
     board, so both are on screen at once — a section further down needs the
     board scrolled, and a mouse.move to a point outside the viewport hits
     nothing (the same trap the wave test above documents). */
  const grip = page.locator('#sbBoard [data-secmove="0.prog"] .secgrip')
  const target = page.locator('#sbBoard [data-secmove="0.notes"]')
  await grip.scrollIntoViewIfNeeded()
  const a = (await grip.boundingBox())!
  const b = (await target.boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height - 6, { steps: 10 })
  await expect(page.locator('#sbBoard .lift'), 'one box, on the carried panel').toHaveCount(1)
  await watchLanding(page, '#sbBoard [data-secmove="0.prog"]')
  await page.mouse.up()
  await landedOnce(page, 'the section flashes where it landed on the board')
  const weekLit = await page.evaluate(() =>
    !!document.querySelector('#eWeek [data-secmove="0.prog"].lift-land'))
  expect(weekLit, 'the week\'s hidden copy of the same address is left alone').toBe(false)
  expect(await order(), 'and the section really did move').not.toEqual(before)
  await expect(page.locator('#sbBoard .lift-land'), 'the flash clears itself').toHaveCount(0, { timeout: 1500 })
})

/* ---- the 22 Aug 26 chrome batch — five geometry/paint contracts jsdom
   cannot see (0x0 rects, no stylesheet), pinned here in the real browser ---- */

test('the desktop day sign-off is ONE row of four equal pills', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page); await go(page, 'editsched')
  const m = await page.evaluate(() => {
    const so = document.querySelector('#page-editsched .signoff.day-sign')!
    const pills = [...so.querySelectorAll('.sgn')].map(p => {
      const r = p.getBoundingClientRect(); return { w: Math.round(r.width), top: Math.round(r.top) }
    })
    return { rows: new Set(pills.map(p => p.top)).size, widths: pills.map(p => p.w) }
  })
  expect(m.widths.length, 'four pills').toBe(4)
  expect(m.rows, 'all four on one row').toBe(1)
  /* equal shares of the row — flex 1 1 0, not luck: the widest and narrowest
     stay within a border's worth of each other */
  expect(Math.max(...m.widths) - Math.min(...m.widths)).toBeLessThanOrEqual(8)
})

test('the board title is a fixed slot, so the day chips do not shift between days', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(2)) // Wednesday, the widest name
  await page.waitForSelector('.schedboard .sb-days')
  const read = () => page.evaluate(() => ({
    title: Math.round(document.querySelector('.schedboard .sb-title')!.getBoundingClientRect().width),
    daysLeft: Math.round(document.querySelector('.schedboard .sb-days')!.getBoundingClientRect().left),
  }))
  const wed = await read()
  await page.evaluate(() => (window as any).openScheduler(4)) // Friday, the narrowest
  await page.waitForTimeout(150)
  const fri = await read()
  expect(wed.title, 'the slot holds its width').toBe(fri.title)
  expect(wed.daysLeft, 'the chips stay put').toBe(fri.daysLeft)
})

test('Ground and Common Programme share the sims columns on desktop', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page); await go(page, 'editsched')
  const m = await page.evaluate(() => {
    const day = document.querySelector('#page-editsched .day')!
    const ppl = (sel: string) => {
      const row = day.querySelector(sel); const p = row?.querySelector('.ppl')
      return p ? { left: Math.round(p.getBoundingClientRect().left), w: Math.round(p.getBoundingClientRect().width) } : null
    }
    return { sim: ppl('.sec-sim .pl-row'), grnd: ppl('.sec-grnd .pl-row'), common: ppl('.allhands .ah-row') }
  })
  expect(m.sim && m.grnd && m.common, 'all three rows render').toBeTruthy()
  expect(m.grnd!.left, 'ground People starts where sims does').toBe(m.sim!.left)
  expect(m.common!.left, 'common People starts where sims does').toBe(m.sim!.left)
  /* two pucks side by side: the column holds at least 2×74px + the gap */
  expect(m.grnd!.w).toBeGreaterThanOrEqual(152)
  expect(m.common!.w).toBeGreaterThanOrEqual(152)
})

test('the top bar wears the edit tint on Edit Schedule only', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)
  const bg = () => page.evaluate(() => getComputedStyle(document.querySelector('.topbar')!).backgroundImage)
  const view = await bg()
  await go(page, 'editsched')
  const edit = await bg()
  expect(edit, 'the two modes paint differently').not.toBe(view)
  await go(page, 'viewsched')
  expect(await bg(), 'and View-only keeps the neutral bar').toBe(view)
})

test('the Leave War desktop grid grows a fixed, year-wide bottom scrollbar that slides it', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page); await go(page, 'leavewar')
  await page.waitForSelector('.mx-wrap')
  /* the background fill (owner, 4 Sep 26) draws the whole year a beat after the
     fast open — wait for it so the scroll is over real columns end to end */
  await expect.poll(async () => page.evaluate(() =>
    new Set([...document.querySelectorAll('.mx-wrap .mxhead th[data-testid^="head-"]')]
      .map(e => (e as HTMLElement).dataset.testid!.slice(5, 12))).size
  ), { timeout: 9000 }).toBe(12)
  /* scroll the PAGE down so the grid's own scrollbar is below the fold */
  await page.evaluate(() => window.scrollBy(0, 400))
  await page.waitForTimeout(200)
  const m = await page.evaluate(() => {
    const el = document.querySelector('.mx-hbar')
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { bottom: Math.round(r.bottom), vh: window.innerHeight, hs: el.scrollWidth, cw: el.clientWidth }
  })
  expect(m, 'the proxy scrollbar appears').toBeTruthy()
  expect(m!.bottom, 'pinned to the foot of the screen').toBe(m!.vh)
  /* it is a YEAR-WIDE scrubber: the spacer spans the whole war, many viewports
     wide, so the thumb is a small year-proportional slice, not most of the bar */
  expect(m!.hs, 'the scrubber spans the whole year, not one viewport').toBeGreaterThan(m!.cw * 3)
  /* once the year is drawn, dragging the bar SLIDES the grid to the same
     fraction of its range (not a jump-on-release) */
  await page.evaluate(() => {
    const h = document.querySelector('.mx-hbar') as HTMLElement
    h.scrollLeft = Math.round((h.scrollWidth - h.clientWidth) * 0.5)
    h.dispatchEvent(new Event('scroll'))
  })
  const frac = await page.evaluate(() => {
    const w = document.querySelector('.mx-wrap') as HTMLElement
    const max = w.scrollWidth - w.clientWidth
    return max > 0 ? w.scrollLeft / max : 0
  })
  expect(frac, 'the grid slid to about mid-year').toBeGreaterThan(0.4)
  expect(frac, 'the grid slid to about mid-year').toBeLessThan(0.6)
  /* and it never leaks onto the Raptor pages */
  await go(page, 'viewsched')
  expect(await page.$('.mx-hbar'), 'gone off the Leave War page').toBeFalsy()
})

/* TOMBSTONE (22 Aug 26): "a long unbreakable remark stays one clipped line"
   gated the board's read-only "Inputs · day" summary band's `.sbi-rm` cell —
   nowrap + ellipsis + tooltip, and the dead `.sbi-rmk` wrap-rule story
   (9 Aug 26). The band itself was removed from the board at the owner's ask
   ("remove this inputs bar"), so the cell renders nowhere and the contract
   has no surface; `sbInputsHTML` survives only as a probe-bridge builder.
   The board's LIVE input rows wrap by design (the 20 Aug textarea work,
   gated by their own tests below). */

/* finding #1 (whole-branch review, 9 Aug 26): sbGrip() used to return '' for
   a read-only board, but every row template in scheduler.css unconditionally
   keeps its leading 18px grip track — so a read-only board lost each row's
   FIRST grid item while the template still had ten tracks: every field
   shifted one track left, out of register with its own header. jsdom cannot
   see this at all (every rect is 0x0), so it has to be a real-browser
   measurement.
   The route in has since changed: leaving Edit Schedule now closes the board
   outright (pinned by the block below), so the ONE way to a rendered
   read-only board short of a preview is a session that may not edit one — a
   squadron member, driven in through the same bare globals the member tests
   below use. The register fix (sbGrip always emitting its track, gating only
   a `.ro` class that is visibility:hidden rather than display:none) is still
   live defence for exactly that render, and this measures both sides of it:
   an admin's board and a member's must put the same fields in the same
   tracks. */
test('the board keeps its row register on a read-only render (finding #1, via a member session now)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-line[data-move]')
  /* .lin is the flying line's callsign box, a fixed 64px track; .sb-nrow
     .nin is the overall-day free-text note line, a wide 1fr track — the two
     the reviewer measured live (64px and 783px respectively). The seed's
     day 0 already carries a note, so .sb-nrow exists without adding one. */
  const measure = () => page.evaluate(() => {
    const lin = document.querySelector('#sbBoard .sb-line .lin') as HTMLElement
    const nts = document.querySelector('#sbBoard .sb-nrow .nin') as HTMLElement
    return { lin: lin.getBoundingClientRect().width, nts: nts.getBoundingClientRect().width }
  })
  const edit = await measure()
  /* the callsign box is a fixed 64px track and the notes box a flexible
     1.2fr one — sanity-check the edit-mode board actually has room before
     trusting the read-only comparison below */
  expect(edit.lin).toBeGreaterThan(50)
  expect(edit.nts).toBeGreaterThan(300)

  /* a member session, not a page nav and no longer a toggle: setPage +
     openScheduler are bare app globals with no role check of their own
     (the same door the member tests below use), because a member has no
     Edit Schedule link to click. login() re-navigates, so the read-only
     board is measured in a genuinely fresh session at the same viewport —
     which is what makes comparing the two sets of widths meaningful. */
  await login(page, 'user')
  await page.evaluate(() => (window as any).setPage('editsched'))
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-line')
  expect(await page.evaluate(() => (window as any).editMode()),
    'sanity: this really is the read-only render').toBe(false)
  const ro = await measure()
  expect(ro.lin, 'the callsign input keeps its full width, not the 18px grip track').toBeGreaterThan(50)
  expect(ro.nts, 'the notes input stays usable, not squeezed into ~22px').toBeGreaterThan(300)
  expect(Math.round(ro.lin)).toBe(Math.round(edit.lin))
  expect(Math.round(ro.nts)).toBe(Math.round(edit.nts))
})

/* Leaving Edit Schedule closes the board, pinned live in a real browser
   (jsdom's rects are all 0×0, so `hidden` is the only thing it CAN see here
   — the visibility this test actually cares about needs a layout engine).
   The board is CLOSED outright on the way out, not merely hidden — state/view.ts's
   setPage clears SBDAY the moment the page leaves 'editsched', because a
   document-level handler elsewhere (Shell.tsx's right-click clear-a-seat)
   used to trust SBDAY!=null on its own as proof the board was safely open,
   which stopped being true once the render alone stopped painting it.
   Landing back on Edit Schedule therefore does NOT resume a day any more —
   there is nothing to resume, it was cleared — a scheduler opens one
   again, same as any other visit. */
test('navigating away from Edit Schedule with the board open hides it, not just its controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-line')
  await expect(page.locator('#schedBoard')).toBeVisible()
  await go(page, 'viewsched')
  await expect(page.locator('#schedBoard')).toBeHidden()
  expect(await page.evaluate(() => (window as any).SBDAY), 'SBDAY is cleared, not just the render gate').toBeNull()
  /* landing back on Edit Schedule does NOT silently resume a day */
  await go(page, 'editsched')
  await expect(page.locator('#schedBoard')).toBeHidden()
  expect(await page.evaluate(() => (window as any).SBDAY)).toBeNull()
})

/* THE BLOCKER (coordinator review, 9 Aug 26), driven live with a REAL
   pointer right-click — proven this way by the reviewer, and the only way
   to actually exercise it: jsdom can dispatch a synthetic 'contextmenu'
   event (pinned in board.test.tsx), but the reviewer's own reproduction
   was "a real pointer confirmed this on the built bundle", and a real
   right-click is also what proves the WEEK puck is genuinely reachable by
   a pointer once the board no longer covers it — before this fix, the
   modal's own subtree intercepted pointer events on the page underneath
   (confirmed live during this fix's verification: a real Playwright click
   on the nav timed out with "subtree intercepts pointer events" while the
   board was still open), so the exploit needed the board to have ALREADY
   closed its paint while SBDAY stayed alive — exactly the state a nav
   click reaches. */
test('the blocker: right-clicking a WEEK puck on View-only Sched does not clear it, even with a board previously left open', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-line')
  await go(page, 'viewsched')
  await page.waitForSelector('#vWeek .seat[data-slot]')
  const seat = page.locator('#vWeek .seat[data-slot]').first()
  const key = await seat.getAttribute('data-slot')
  const before = await page.evaluate((k) => (window as any).slotVal(k), key)
  expect(before, 'sanity: the targeted seat is actually filled').toBeTruthy()
  await seat.click({ button: 'right' })
  const after = await page.evaluate((k) => (window as any).slotVal(k), key)
  expect(after, 'the seat was NOT cleared by a real right-click').toBe(before)
})

/* the squadron-member gate, actually exercised (review fix, 9 Aug 26): this
   used to count reorder controls on a page where the board was never
   opened at all — CURPAGE stays 'viewsched' and #schedBoard never mounts
   any row, so the count is trivially 0 whether or not the gate works, and
   it would still read 0 with sbGrip's `ro` check deleted outright. A
   squadron member cannot reach the board through the UI (no sb-open day
   head is ever rendered for them — canEditSched() is false, so ed is false
   on every day, and Edit Schedule itself is hidden from their nav), but
   `window.openScheduler` is a bare app global with no role check of its
   own, so this drives the same board render the admin path does and reads
   what canEditSched()-gated editMode() actually produces: a rendered board
   (proving the gate was really exercised, not vacuously true) with no
   data-move and no data-mvup anywhere in it.
   SchedBoard's `open` also
   requires CURPAGE==='editsched', and Edit Schedule's nav link does not
   exist for a member to click — so `window.setPage` (the same bare-global
   idiom as `openScheduler` itself) forces the page the same way, proving
   the ROLE gate on the render rather than accidentally proving the page
   gate hid it instead. */
test('a squadron member who reaches the board gets a read-only render — no grip, no nudge', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await login(page, 'user')
  await page.evaluate(() => (window as any).setPage('editsched'))
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-line')
  const n = await page.evaluate(() => ({
    rows: document.querySelectorAll('#sbBoard .sb-line, #sbBoard .sb-arow, #sbBoard .sb-nrow').length,
    move: document.querySelectorAll('[data-move],[data-mvup],[data-mvdn]').length,
  }))
  expect(n.rows, 'the board actually rendered rows — otherwise this proves nothing').toBeGreaterThan(0)
  expect(n.move).toBe(0)
})

/* ONE assertion for every button-row on the board, not one row at a time
   (owner review, 9 Aug 26 — round 1 of 5). The wave header ("Go N") shipped
   with a hand-written test for exactly this failure (it packs a select, an
   in-time readout and three .gctl buttons into one flex row, and Auto sort's
   extra button once ran it 19px past its own width on a 390px phone), and
   .sb-go has overflow:hidden, so what didn't fit wasn't scrollable — it was
   CROPPED, and one of the three buttons deletes the whole wave. Then Sort
   all (task 10) landed a FOURTH button in a completely different row,
   .sb-actions, and did the same thing again: 7px of overflow nothing caught
   until a person measured it by hand. Two rows, same shape of bug, twice —
   so this walks every row that packs buttons/inputs into one flex line
   (the top action bar, every wave header, every panel header's controls,
   and every duty/sim sub-header) and asserts none of them overflows, rather
   than pinning one row at a time and waiting for the third.
   scrollWidth vs clientWidth is a real-browser measurement jsdom cannot
   make — every one of these assertions must fail against the un-fixed CSS
   and pass once the row's .gctl gets its own line on a phone. */
test('no button/control row on the board overflows its own width on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#sbBoard .sb-go-h')
  const ROW_SELECTORS = ['.sb-top', '.sb-actions', '.sb-go-h', '.sb-ph', '.sb-psub']
  const ROWS = ROW_SELECTORS.join(', ')
  const rows = await page.evaluate((sel) =>
    [...document.querySelectorAll(sel)].map(el => ({
      sel: el.className,
      scroll: (el as HTMLElement).scrollWidth,
      client: (el as HTMLElement).clientWidth,
      text: (el.textContent || '').trim().slice(0, 40),
    })), ROWS)
  /* the seed day has at least one of EVERY kind (top bar, wave header, every
     panel header, every duty/sim sub-header) — a PER-SELECTOR presence
     check, not one aggregate count across all five (review fix, 9 Aug 26):
     an aggregate total clears its own bar even when one whole selector's
     rows silently stop matching (a class rename, a panel that stops
     rendering) so long as the other four still supply enough rows between
     them — the exact way a real gap in coverage could hide behind a
     healthy-looking total. */
  const counts = await page.evaluate((sels) =>
    sels.map(s => ({ sel: s, n: document.querySelectorAll(s).length })), ROW_SELECTORS)
  const missing = counts.filter(c => c.n === 0).map(c => c.sel)
  expect(missing, 'every row kind must have at least one match on the seed day').toEqual([])
  /* ONE assertion over every offending row rather than expect-inside-a-loop:
     a loop's expect() throws on the FIRST failure and hides the rest — an
     outer row (.sb-top) and the inner row that actually caused it
     (.sb-actions) can both be over at once, and a loop would only ever name
     the outer one. Collecting every failure into one message means the
     SPECIFIC row (class + a snippet of its own text) is always named,
     however many rows are broken at once. */
  const bad = rows.filter(m => m.scroll > m.client)
    .map(m => `"${m.sel}" ("${m.text}…") scrollWidth ${m.scroll} > clientWidth ${m.client}`)
  expect(bad, 'no row may scroll past its own width').toEqual([])
})

/* ---- the late-input mark (owner, 9 Aug 26) ------------------------------
   "This late input will be visible throughout and it sticks with that input
   even though it's on view schedule." The view-only half is the reason this
   is measured in a browser rather than left to the markup tests: jsdom can
   prove the badge was EMITTED, but not that it is on screen, readable, and
   has not knocked the row it lives in out of register. */
test('a late input\'s mark is visible on the view-only page, where the squadron reads it', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page)                       // lands on View-only Sched
  await page.waitForSelector('#vWeek .day')
  const tag = page.locator('#vWeek .latetag').first()
  await expect(tag, 'the view page carries at least one late mark').toBeVisible()
  /* it has to READ, not merely exist — a zero-sized or transparent badge is
     the failure mode a markup test cannot see */
  const box = await tag.boundingBox()
  expect(box!.width, 'the badge has real width').toBeGreaterThan(14)
  expect(box!.height, 'and real height').toBeGreaterThan(7)
  const seen = await tag.evaluate((el: any) => {
    const s = getComputedStyle(el)
    return { text: el.textContent, op: +s.opacity, vis: s.visibility, title: el.getAttribute('title') || '' }
  })
  expect(seen.text).toBe('LATE')
  expect(seen.op).toBeGreaterThan(0.9)
  expect(seen.vis).toBe('visible')
  /* and it says WHICH deadline it missed, rather than just shouting */
  expect(seen.title).toContain('deadline')
})

test('the mark never widens or overflows the row it sits in', async ({ page }) => {
  await page.setViewportSize(PHONE)       // the tight case: a 390px day box
  await login(page)
  await page.waitForSelector('#vWeek .day')
  const bad = await page.evaluate(() => {
    const out: string[] = []
    document.querySelectorAll('#vWeek .latetag').forEach((t: any) => {
      const row = t.closest('.pl-row') as HTMLElement
      if (!row) { out.push('no row'); return }
      const tr = t.getBoundingClientRect(), rr = row.getBoundingClientRect()
      if (tr.right > rr.right + 0.5) out.push('badge spills its row')
      if (row.scrollWidth > row.clientWidth + 1) out.push('row gained a sideways scroll')
    })
    return out
  })
  expect(bad).toEqual([])
})

test('a promoted late input keeps the board row in register — no eighth grid item', async ({ page }) => {
  /* the board's duty/sim/ground row is a seven-track template and its header
     reserves exactly seven. The mark rides as a row class precisely so this
     count cannot move; if someone later "improves" it into a chip, this is
     what goes red rather than the fields silently walking one track left. */
  await page.setViewportSize(DESK)
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    const inp = w.INPUTS.find((i: any) => i.person === 'salsa')
    w.acceptInput(1, inp, 'g')
    w.openScheduler(1)
  })
  await page.waitForSelector('#sbBoard .sb-arow.c6r')
  const reg = await page.evaluate(() => {
    const row = document.querySelector('#sbBoard .sb-arow.c6r.lateinp') as HTMLElement
    if (!row) return { found: false, items: 0, cols: 0, left: 0, headLeft: 0 }
    const head = row.closest('.sb-panel')!.querySelector('.sb-acols.c6r') as HTMLElement
    const cell = row.children[1] as HTMLElement          // the ITEM cell
    const hcell = head.children[1] as HTMLElement        // its own heading
    return {
      found: true,
      items: row.children.length,
      cols: head.children.length,
      left: Math.round(cell.getBoundingClientRect().left),
      headLeft: Math.round(hcell.getBoundingClientRect().left),
    }
  })
  expect(reg.found, 'the promoted row rendered and carries the late class').toBe(true)
  expect(reg.items, 'same number of grid items as the header has tracks').toBe(reg.cols)
  expect(reg.left, 'and the ITEM cell still sits under the ITEM heading').toBe(reg.headLeft)
})

/* ---- carrying the day across a page switch (owner, 9 Aug 26) -------------
   "If the admin is viewing on view only schedule that certain day, when the
   edit schedule mode is entered, it will show the same day that the admin was
   viewing vice versa."

   Measured in a browser because it is a scroll position, and jsdom reports
   every rect as 0x0 — src/state/carryday.test.ts can prove setPage took a
   reading and nothing about where the week actually landed. The two viewports
   are not padding either: the desktop week shows several days at once and the
   phone shows one, so "the same day" means different scroll maths on each. */

/* the leftmost day still on screen — the reading the app itself carries */
async function dayOnScreen(page: any, wid: string) {
  return page.evaluate((id: string) => {
    const w = document.getElementById(id) as HTMLElement
    const ds = [...w.querySelectorAll('.day[data-day]')] as HTMLElement[]
    const x = w.getBoundingClientRect().left + 8
    const hit = ds.find(d => d.getBoundingClientRect().right > x) || ds[0]
    return +hit.dataset.day!
  }, wid)
}
/* park a week on a day by scrolling it there, then let the scroll settle */
async function parkOn(page: any, wid: string, di: number) {
  await page.evaluate(([id, d]: any) => {
    const w = document.getElementById(id) as HTMLElement
    const day = w.querySelector(`.day[data-day="${d}"]`) as HTMLElement
    w.scrollLeft += day.getBoundingClientRect().left - w.getBoundingClientRect().left
  }, [wid, di])
  await settleWeek(page, '#' + wid)
}

for (const [name, vp] of [['desktop', DESK], ['phone', PHONE]] as const) {
  test(`${name}: Edit Schedule opens on the day View-only was showing`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await parkOn(page, 'vWeek', 3)
    const from = await dayOnScreen(page, 'vWeek')
    /* the week may not scroll far enough to put day 3 flush left on a wide
       screen — what matters is that wherever it settled is where edit opens,
       so the assertion is against the reading taken, not against 3 */
    await go(page, 'editsched')
    await settleWeek(page, '#eWeek')
    expect(await dayOnScreen(page, 'eWeek'), 'edit opened on the day view was showing').toBe(from)
  })

  test(`${name}: and back the other way — View-only opens on the day Edit was showing`, async ({ page }) => {
    await page.setViewportSize(vp)
    await login(page)
    await go(page, 'editsched')
    await parkOn(page, 'eWeek', 4)
    const from = await dayOnScreen(page, 'eWeek')
    await go(page, 'viewsched')
    await settleWeek(page, '#vWeek')
    expect(await dayOnScreen(page, 'vWeek'), 'view opened on the day edit was showing').toBe(from)
  })
}

test('a repaint that is not a page switch still holds the week where it is', async ({ page }) => {
  /* the carry must be consumed ONCE. If it stuck, every later repaint would
     drag the week back to the carried day — which is the B54 scroll-hold
     guarantee broken, and it would show up as the week jumping while you type. */
  await page.setViewportSize(DESK)
  await login(page)
  await go(page, 'editsched')
  await parkOn(page, 'eWeek', 2)
  const parked = await dayOnScreen(page, 'eWeek')
  /* a store tick with no page change: setPage to the page already showing
     notifies (so every week repaints) but cannot capture a carry */
  await page.evaluate(() => (window as any).setPage('editsched'))
  await page.waitForTimeout(400)
  expect(await dayOnScreen(page, 'eWeek'), 'a plain repaint moved nothing').toBe(parked)
})

/* EDITING AN INPUT FROM THE SCHEDULE (owner, 10 Aug 26). The control is the
   input's own TYPE LABEL, and that is a layout decision before it is a UX one:
   both surfaces draw these rows as grids with every track spoken for, and each
   of the three shapes that put a separate button in the row cost the row
   height at one width or the other (the reasoning is in html.ts's
   inpEditLabel and beside the rule in scheduler.css). So the contract to hold
   is that turning the label into a button moved NOTHING — and jsdom cannot
   see that at all, since it reports every rect as 0x0.
   The board half is measured under a remark long enough to fill the cell it
   clips with an ellipsis, which is where an earlier shape hid the control. */
test.describe('editing an input from the schedule', () => {
  const LONG = 'RETURNINGFROMDETACHMENTVIAPAYALEBARANDTENGAHWITHNOFIXEDTIMEOFARRIVALPLEASECONFIRM'
  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESK]] as const) {
    test(`${name}: the control costs its row no height, and stays reachable under a long remark`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await login(page)
      /* the same rows, on the page that carries the control and the page that
         does not — the Unavailable block is the one drawn on both, and the one
         with no Accept button to hide a second line behind */
      await go(page, 'viewsched')
      const bare = await page.evaluate(() => [...document.querySelectorAll('#vWeek .day[data-day="0"] .sec-unav .pl-row')]
        .map(r => Math.round(r.getBoundingClientRect().height)))
      await go(page, 'editsched')
      const live = await page.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] .sec-unav .pl-row')]
        .map(r => Math.round(r.getBoundingClientRect().height)))
      expect(live.length, 'the same rows are drawn on both pages').toBe(bare.length)
      expect(live.length).toBeGreaterThan(0)
      /* NOT equality any more (owner, 10 Aug 26 — the times and remarks became
         typeable cells). A row may cost a few pixels for a cell that has to be
         tappable; what it may not do is gain a LINE, which is what every
         rejected shape did. Measured at this commit: identical on desktop,
         +3px a row on a phone, where the two time cells stack into the single
         TIME column and the second one is empty on an all-day row. A line at
         these sizes is 11px and up, so 6 catches one and tolerates this. */
      live.forEach((h, i) => expect(h - bare[i], `${name}: row ${i} grew by a line`).toBeLessThanOrEqual(6))
      expect(live.every((h, i) => h >= bare[i]), `${name}: sanity — no row shrank`).toBe(true)
      expect(await page.locator('#eWeek .day[data-day="0"] .sec-unav [data-inpedit]').count(),
        'every row on the edit week carries the type control').toBe(live.length)
      /* and the cells themselves: two times and a remark, on every row */
      expect(await page.locator('#eWeek .day[data-day="0"] .sec-unav [data-inp]').count(),
        'and three typeable cells').toBe(live.length * 3)

      /* on the board, with a remark long enough to fill the cell it clips */
      await page.evaluate((t) => {
        const w = window as any
        w.INPUTS.filter((i: any) => w.inputCoversDate(i, w.DAYS[0].dt)).forEach((i: any) => { i.remarks = t })
        w.openScheduler(0)
      }, LONG)
      /* Personal Inputs folds to a summary by default now (Aug 26) — click the
         header to expand it before measuring its rows. */
      await page.waitForSelector('#schedBoard .pinp [data-pitog]')
      await page.click('#schedBoard .pinp [data-pitog]')
      await page.waitForSelector('#schedBoard .pinp [data-inpedit]')
      const m = await page.evaluate(() => {
        const btn = document.querySelector('#schedBoard .pinp [data-inpedit]') as HTMLElement
        btn.scrollIntoView({ block: 'center' })
        const row = btn.closest('.sb-arow') as HTMLElement
        const b = btn.getBoundingClientRect(), r = row.getBoundingClientRect()
        const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) as HTMLElement
        return {
          tag: btn.tagName,
          inside: b.right <= r.right + 1 && b.left >= r.left && b.top >= r.top - 1 && b.bottom <= r.bottom + 1,
          w: Math.round(b.width), h: Math.round(b.height),
          reached: !!(hit && hit.closest('[data-inpedit]')),
          rowScrolls: row.scrollWidth > Math.round(r.width) + 1,
        }
      })
      expect(m.tag, `${name}: a real button, so the keyboard reaches it too`).toBe('BUTTON')
      expect(m.w, `${name}: it has a real size`).toBeGreaterThan(12)
      expect(m.h, `${name}: it has a real size`).toBeGreaterThan(10)
      expect(m.inside, `${name}: it sits inside its own row, not over the next one`).toBe(true)
      expect(m.reached, `${name}: a press at its centre reaches it, not the remark over it`).toBe(true)
      expect(m.rowScrolls, `${name}: it does not push the row sideways`).toBe(false)
    })
  }

  /* "They can be editable in the same modality as ground programme" (owner,
     10 Aug 26) is a REGISTER claim as much as a behaviour one: the input rows
     and the ground rows sit one above the other in the same board, under
     headers of their own, and a row that put Start where Ground puts End
     would read as a mistake. Both use `sb-arow c6r`, so this measures that
     they actually land in the same tracks — including the leading grip track,
     which an input row keeps precisely so it does (the bare <span> that first
     stood in its place was not hidden by the phone rule and shunted every
     field one column left). */
  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESK]] as const) {
    test(`${name}: an input row lines up with the ground programme's rows`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await login(page); await go(page, 'editsched')
      await page.evaluate(() => (window as any).openScheduler(0))
      /* Personal Inputs folds by default now (Aug 26) — expand it to line its
         rows up against the ground programme's. */
      await page.waitForSelector('#schedBoard .pinp [data-pitog]')
      await page.click('#schedBoard .pinp [data-pitog]')
      await page.waitForSelector('#schedBoard .pinp .sb-arow')
      const m = await page.evaluate(() => {
        const lefts = (sel: string) => {
          const r = document.querySelector(sel) as HTMLElement
          if (!r) return null
          const base = r.getBoundingClientRect().left
          return [...r.children].map(c => Math.round((c as HTMLElement).getBoundingClientRect().left - base))
        }
        const row = document.querySelector('#schedBoard .pinp .sb-arow') as HTMLElement
        return {
          inp: lefts('#schedBoard .pinp .sb-arow'),
          grnd: lefts('#schedBoard .grnd .sb-arow'),
          scrolls: row.scrollWidth > Math.round(row.getBoundingClientRect().width) + 1,
        }
      })
      expect(m.grnd, 'sanity — there is a ground row to compare against').toBeTruthy()
      expect(m.inp!.length, 'same number of cells as a ground row').toBe(m.grnd!.length)
      /* the first four tracks are the ones both rows fill the same way: grip,
         item, start, end. Beyond those a ground row carries CX/flag/delete
         where an input carries Accept, so their widths legitimately differ. */
      expect(m.inp!.slice(0, 4), 'grip, item, start and end land in the same tracks').toEqual(m.grnd!.slice(0, 4))
      expect(m.scrolls, 'and the row gains no sideways scroll').toBe(false)
    })
  }

  test('the dialog fits a phone and never scrolls the page sideways', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.click('#eWeek .day[data-day="0"] .sec-unav [data-inpedit]')
    await page.waitForSelector('#inpEditPop:not([hidden])')
    /* the seed's Unavailable rows are all-day, which hides the two time boxes
       — put the dialog on a half-day so every field it can show is showing */
    await page.click('#inpEditSpan [data-span="am"]')
    const m = await page.evaluate(() => {
      const box = document.querySelector('#inpEditPop .airpop-box') as HTMLElement
      const r = box.getBoundingClientRect()
      const t = document.getElementById('inpEditStart')!.getBoundingClientRect()
      return { w: Math.round(r.width), left: Math.round(r.left), body: document.body.scrollWidth,
        timeW: Math.round(t.width),
        fields: [...box.querySelectorAll('select,input')].filter(e => {
          const b = e.getBoundingClientRect()
          return b.width > 0 && (b.right > r.right + 1 || b.left < r.left - 1)
        }).length }
    })
    expect(m.w, 'the dialog fits inside the phone').toBeLessThanOrEqual(PHONE.width)
    expect(m.left, 'and is not pushed off the left edge').toBeGreaterThanOrEqual(0)
    expect(m.body, 'the page gains no sideways scroll from it').toBeLessThanOrEqual(PHONE.width)
    expect(m.fields, 'no field spills out of the dialog').toBe(0)
    /* THE TIME BOXES HAVE TO HOLD "12:00 AM". Chromium renders
       `<input type=time>` in the BROWSER's locale, which on en-US is a
       12-hour field, and at 110px it drew "12:00 A" with the marker cut off —
       found on the deployed page, after every other gate was green. Nothing
       else can catch it: the truncation happens inside the field's own shadow
       DOM, so scrollWidth read 108 against a 110px box and reported no
       overflow. So the contract is the WIDTH, measured — 130 draws it in
       full, 110 does not. */
    expect(m.timeW, 'the time boxes are wide enough for a 12-hour clock').toBeGreaterThanOrEqual(128)
  })
})

/* ===================================================================
   THE PHONE BOARD'S TOP BAR (owner, 11 Aug 26 — comp approved first)
   The bar was four stacked rows and 166px of a 780px screen: the title, the
   seven Mon–Sun chips, then six buttons that flex-wrap folded onto two lines.
   The reform is the owner's list — chips out and swipe instead, `+ Line` out
   because every wave header already has one, every label hidden, undo/redo
   in, one row. Every number below is why this belongs in THIS gate and not
   in Vitest: jsdom reports each of them as 0.
   =================================================================== */
test.describe('the phone board keeps its controls to one row', () => {
  test('the buttons sit on a single line and the bar does not overflow sideways', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0))
    /* the bar's FIRST button used to be the phone-only layout switch; it moved into the ⋯ menu ([UNDO-TOPBAR], D349 (3)),
       and the first is now Templates — hidden on a phone — so wait for Undo, always drawn */
    await page.waitForSelector('#schedBoard #sbUndo')

    const m = await page.evaluate(() => {
      const acts = document.querySelector('.sb-actions') as HTMLElement
      const top = document.querySelector('.sb-top') as HTMLElement
      /* the Sync dot and the bell joined this row ([UNDO-TOPBAR], owner D349 (3), 28 Sep 26) — counted too, so the
         one-row assertion covers every control on it (a stricter count, never a looser one) */
      const btns = [...acts.querySelectorAll(':scope > .abtn, :scope > select, :scope > .fastsync, :scope > .bellbtn')] as HTMLElement[]
      const tops = new Set(btns.map(b => Math.round(b.getBoundingClientRect().top)))
      return {
        rows: tops.size,
        barH: Math.round(top.getBoundingClientRect().height),
        overflow: top.scrollWidth - top.clientWidth,
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        /* every control has to stay a finger-sized target while shrinking */
        smallest: Math.min(...btns.map(b => Math.round(b.getBoundingClientRect().width))),
        labelsHidden: [...acts.querySelectorAll('.bl')].every(l => (l as HTMLElement).offsetParent === null),
      }
    })
    expect(m.rows, 'every top-bar control shares one line').toBe(1)
    expect(m.overflow, 'and that line fits — nothing is clipped or pushed off').toBeLessThanOrEqual(0)
    expect(m.pageOverflow, 'and the board gains no sideways scrollbar').toBeLessThanOrEqual(0)
    expect(m.labelsHidden, 'the words come off the buttons on a phone').toBe(true)
    expect(m.smallest, 'the icons stay tappable').toBeGreaterThanOrEqual(28)
    /* the whole bar, dots and arrows included: 75px measured, against the 166px
       of four stacked rows it replaces. It was 58px before the dots became a
       SCRUB bar (owner, 11 Aug 26) — a 9px row of dots cannot be grabbed and
       tracked along, so the strip grew to 21px, and that 12px buys the drag.
       It went 70 → 75 on 12 Aug 26, when the swipe was replaced by two arrows
       on that same day row (owner: "just put arrows at the edges of the bar at
       the top"): a 26px control against 16px dots is the 5px, and it is the
       whole cost of the change, since the arrows took no width from the title or
       the eight buttons on line one.
       The bound is 82 rather than 76 so an ordinary type or padding tweak does
       not fail the gate, while a second row of 30px buttons (which would put it
       past 100) still cannot fit under it — which is the regression this number
       has always been here to catch. */
    expect(m.barH, 'the bar is a fraction of the screen it used to eat').toBeLessThan(82)
  })

  /* THE DATE USED TO BE ELLIPSED OFF THE BAR (owner, 12 Aug 26 — "Seems like
     the Wednesday blocked off the date"). `.sb-title` is nowrap + overflow
     hidden + ellipsis on a phone, so the day name and the date compete for one
     box and the longest names won: the bar read "Wednesday Jul…". The fix hides
     the day name's tail with the same `.bl` class the buttons use, which only
     CSS can do — jsdom paints nothing, so the DOM-shape half of this is in
     `boardnav.test.tsx` and the half that MEASURES is here. Wednesday is the
     worst case of the seven and the day in the owner's screenshot. */
  test('the day and the date both fit the phone bar, on the longest day name', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(2))    // Wednesday
    await page.waitForSelector('#sbDate')
    const m = await page.evaluate(() => {
      const t = document.querySelector('.sb-title') as HTMLElement
      const day = document.querySelector('#sbDay') as HTMLElement
      const date = document.querySelector('#sbDate') as HTMLElement
      const tail = day.querySelector('.bl') as HTMLElement
      const box = t.getBoundingClientRect(), dr = date.getBoundingClientRect()
      return {
        clipped: t.scrollWidth - t.clientWidth,
        /* innerText, NOT textContent: the tail is display:none, and
           textContent reads hidden nodes too — it says "Wednesday" whether the
           fix works or not, which is exactly the assertion this test must not
           make. innerText is what a reader sees. */
        shown: day.innerText,
        full: day.textContent,
        tailPainted: tail.offsetParent !== null,
        /* the date's own box has to sit inside the title's, not merely exist:
           an ellipsed run still reports a rect that runs off the end */
        dateInside: dr.width > 0 && Math.round(dr.right) <= Math.round(box.right),
        dateText: date.textContent,
      }
    })
    expect(m.tailPainted, 'the day name loses its tail under 820px').toBe(false)
    expect(m.shown, 'so the bar reads Wed, matching the dots and the day strip').toBe('Wed')
    expect(m.full, 'while the whole word is still in the markup for desktop').toBe('Wednesday')
    expect(m.clipped, 'and nothing in the title is cut off any more').toBeLessThanOrEqual(0)
    expect(m.dateInside, 'the date is painted inside the title, not past its edge').toBe(true)
    expect(m.dateText, 'and it is the whole date').toBe('Jul 15')
  })

  /* and the desktop bar, which has the room, keeps the whole word */
  test('the full day name comes back above 820px', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(2))
    await page.waitForSelector('#sbDate')
    const m = await page.evaluate(() => {
      const t = document.querySelector('.sb-title') as HTMLElement
      const day = document.querySelector('#sbDay') as HTMLElement
      return {
        text: (day.innerText || '').trim(),
        tailPainted: (day.querySelector('.bl') as HTMLElement).offsetParent !== null,
        clipped: t.scrollWidth - t.clientWidth,
      }
    })
    expect(m.tailPainted, 'the tail paints again once there is width for it').toBe(true)
    expect(m.text, 'a desktop still reads the day out in full').toBe('Wednesday')
    expect(m.clipped, 'and it fits').toBeLessThanOrEqual(0)
    /* IN A WIDE FONT TOO (the night fix job, 23 Nov 26): the app loads no fonts, and the squadron's grey number (b1-2)
       made this title 19px too wide for its slot in the Linux font GitHub's run uses while it fitted in Windows' own — so
       the same title is set here in Verdana, a wider font than either (or DejaVu Sans where Verdana is missing), and must
       still fit, the number shown: the slot is sized for the widest font, never for the machine that runs the test */
    await page.addStyleTag({ content: `.sb-title, .sb-title * { font-family: Verdana, 'DejaVu Sans', sans-serif !important }` })
    const wide = await page.evaluate(() => {
      const t = document.querySelector('.sb-title') as HTMLElement
      const n = t.querySelector('.sb-sqn') as HTMLElement
      return { clipped: t.scrollWidth - t.clientWidth, num: n ? n.textContent : null, numIn: !!n && Math.round(n.getBoundingClientRect().right) <= Math.round(t.getBoundingClientRect().right) }
    })
    expect(wide.num, 'the squadron\'s number is kept').toBe('142')
    expect(wide.clipped, 'in a wide font the whole title still fits its slot').toBeLessThanOrEqual(0)
    expect(wide.numIn, 'the number inside the slot, not pushed into the chips').toBe(true)
  })

  /* REWRITTEN 23 Aug 26 (owner): this test used to pin the day chips as DOTS
     and a tap-to-jump; the dots are gone from the phone bar now — the day row
     carries search + highlight between the arrows, and the arrows are the
     step control. The seven [data-sbtab] elements are still in the markup
     (dayTabsHTML is untouched — only CSS hides them), so what a browser must
     prove is that they paint NOTHING at phone width and that the arrows still
     do the whole job. */
  test('phone: the day strip is gone from the bar, and the arrows still step the day', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#sbDays [data-sbtab]', { state: 'attached' })
    const m = await page.evaluate(() => {
      const strip = document.querySelector('#sbDays') as HTMLElement
      const r = strip.getBoundingClientRect()
      return {
        w: Math.round(r.width), h: Math.round(r.height),
        display: getComputedStyle(strip).display,
        tabs: strip.querySelectorAll('[data-sbtab]').length,
      }
    })
    expect(m.tabs, 'the seven elements are still in the markup — CSS hides, nothing else').toBe(7)
    expect(m.display, 'and the strip is display:none').toBe('none')
    expect(m.w, 'so it paints nothing').toBe(0)
    expect(m.h).toBe(0)
    /* the arrows still carry the day */
    await page.click('#sbNextDay')
    await page.waitForTimeout(150)
    expect(await page.evaluate(() => (window as any).SBDAY)).toBe(1)
  })

  /* THE PAIRING THAT TOOK TWO ATTEMPTS (owner, 11 Aug 26 — a drag down the
     right-hand edge moved nothing). The parked handle is fixed, so its touch
     scroll goes to the viewport, which cannot scroll here; the drag is
     forwarded to the board by hand (`wireParkedRosScroll`). That forwarder
     only works if the browser does NOT also claim the gesture — with
     `touch-action:pan-y` it fires pointercancel after one move and the
     scroll dies at 18px of 264. Hence `none` while parked, and NOT while
     open, where the crew list owns its own scrolling. Both halves are
     asserted, because either alone silently breaks the other. */
  test('the parked aircrew handle does not claim the gesture it forwards', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#schedBoard .sb-ros .ros-tab')
    const parked = await page.evaluate(() => ({
      tab: getComputedStyle(document.querySelector('#schedBoard .sb-ros .ros-tab')!).touchAction,
      aside: getComputedStyle(document.querySelector('#schedBoard .sb-ros')!).touchAction,
      overTheRightEdge: Math.round(document.querySelector('#schedBoard .sb-ros')!.getBoundingClientRect().left) < 390,
    }))
    expect(parked.tab, 'parked, the handle leaves the whole gesture to the forwarder').toBe('none')
    expect(parked.aside).toBe('none')
    expect(parked.overTheRightEdge, 'and it really does sit under a thumb at the right edge').toBe(true)

    await page.locator('#schedBoard .sb-ros .ros-tab').click()
    await page.waitForTimeout(350)
    const open = await page.evaluate(() =>
      getComputedStyle(document.querySelector('#schedBoard .sb-ros .ros-tab')!).touchAction)
    expect(open, 'open, the drawer scrolls its own crew list again').not.toBe('none')
  })

  test('the open AIRCREW drawer starts below the bar and scrolls', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#schedBoard .sb-ros .ros-tab')
    await page.locator('#schedBoard .sb-ros .ros-tab').click()
    await page.waitForTimeout(350)                       // the .2s slide

    const m = await page.evaluate(() => {
      const ros = document.querySelector('#schedBoard .sb-ros') as HTMLElement
      const body = ros.querySelector('.ros-body') as HTMLElement
      const top = document.querySelector('.sb-top') as HTMLElement
      const r = ros.getBoundingClientRect(), t = top.getBoundingClientRect()
      return {
        drawerTop: Math.round(r.top), barBottom: Math.round(t.bottom),
        left: Math.round(r.left), right: Math.round(r.right),
        width: Math.round(r.width), vw: window.innerWidth,
        scrollable: body.scrollHeight > body.clientHeight,
        canScroll: getComputedStyle(body).overflowY,
      }
    })
    expect(m.drawerTop, 'the drawer clears the bar instead of painting over it')
      .toBeGreaterThanOrEqual(m.barBottom - 1)
    /* It sizes to the columns it holds (`width:max-content`) and is capped at
       78vw — the seed has ground crew, so three 74px columns plus the tab
       need ~76% here. A squadron with no Personnel column falls back to the
       thin two-column drawer. Both stay within the cap and on screen. */
    expect(m.width / m.vw, 'the drawer is no wider than its 78vw cap')
      .toBeLessThanOrEqual(0.78)
    expect(m.right, 'and its whole width is on screen').toBeLessThanOrEqual(m.vw + 1)
    expect(m.canScroll, 'the crew list scrolls on its own').toBe('auto')
  })
})

/* ===================================================================
   HISTORY (owner, 11 Aug 26) — the bubble that says who changed a
   detail, and when. Every number here is 0 in jsdom, which is the whole
   reason this belongs in this file: src/ui/histbubble.test.tsx can prove
   which element was emitted and what it says, and nothing about where it
   landed or whether it fits.
   =================================================================== */
test.describe('the History bubble', () => {
  /* History on, one real edit made, and the bubble raised over its own cell.
     Returns the two rectangles so each test can ask its own question. */
  async function raise(page: Page) {
    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#sbHist')
    const key = await page.evaluate(() => {
      const w = window as any
      const el = [...document.querySelectorAll('#sbBoard [data-slot]')]
        .find(e => /\.[pw]$/.test((e as HTMLElement).dataset.slot || '') && w.slotVal((e as HTMLElement).dataset.slot))
      const k = (el as HTMLElement).dataset.slot
      w.setSlotVal(k, w.slotVal(k) === 'bane' ? 'stiff' : 'bane')
      return k
    })
    await page.click('#sbHist')
    await page.waitForTimeout(250)
    const cell = page.locator(`#sbBoard [data-slot="${key}"]`).first()
    /* the gesture the surface actually uses — a phone taps, a desktop hovers */
    if (page.viewportSize()!.width <= 820) await cell.click()
    else await cell.hover()
    await page.waitForTimeout(250)
    return page.evaluate(k => {
      const b = document.querySelector('.histbub') as HTMLElement
      const c = document.querySelector(`#sbBoard [data-slot="${k}"]`) as HTMLElement
      if (!b) return null
      const r = b.getBoundingClientRect(), cr = c.getBoundingClientRect()
      return {
        l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom),
        w: Math.round(r.width), h: Math.round(r.height),
        cellTop: Math.round(cr.top), cellBottom: Math.round(cr.bottom),
        vw: window.innerWidth, vh: window.innerHeight,
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        pe: getComputedStyle(b).pointerEvents,
        text: (b.textContent || '').trim(),
      }
    }, key)
  }

  for (const c of [{ label: 'phone', vp: PHONE }, { label: 'desktop', vp: { width: 1440, height: 900 } }]) {
    test(`${c.label}: it fits on screen and never pushes the page sideways`, async ({ page }) => {
      await page.setViewportSize(c.vp)
      await login(page)
      await go(page, 'editsched')
      const m = await raise(page)
      expect(m, 'the bubble came up at all').not.toBe(null)
      expect(m!.text, 'and it says something').not.toBe('')
      expect(m!.l, 'not off the left edge').toBeGreaterThanOrEqual(0)
      expect(m!.r, 'not off the right edge').toBeLessThanOrEqual(m!.vw)
      expect(m!.t, 'not above the top').toBeGreaterThanOrEqual(0)
      expect(m!.b, 'not below the bottom').toBeLessThanOrEqual(m!.vh)
      expect(m!.pageOverflow, 'and the board gains no sideways scroll from it').toBeLessThanOrEqual(0)
      /* THE ONE THAT MATTERS ON A PHONE. The bubble is raised by the same tap
         that arms the seat and opens the keyboard on a text field; anything it
         could intercept would make History a mode that stops the board
         working. pointer-events:none is what guarantees it, and it is a CSS
         value, so only a browser can read it back. */
      expect(m!.pe, 'it cannot take a tap from the cell underneath').toBe('none')
      /* above the cell, not on top of it — the thing being explained has to
         stay visible while its explanation is up */
      expect(m!.b, 'it sits clear of the cell it describes').toBeLessThanOrEqual(m!.cellTop + 1)
    })
  }

  /* THE BUBBLE IS UNDER EVERY BOX THAT CAN OPEN OVER IT (11 Aug 26).
     It was z-index 500, above the lot, and on a phone it stays up for four
     seconds after the tap that raised it — so tapping a detail and then
     opening any dialog left the bubble sitting on top of that dialog. It was
     found once, with the changes list, and patched there with an explicit
     hide; the other seven boxes still had it. The fix is the stacking, which
     covers all of them at once and cannot drift the way a list of hide calls
     would. Only a browser can read a computed z-index back, so this is the
     one place it can be held. */
  test('desktop: it stacks under every dialog that can open over the board', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page)
    await go(page, 'editsched')
    const m = await raise(page)
    expect(m, 'the bubble came up at all').not.toBe(null)

    const z = await page.evaluate(() => {
      const num = (sel: string) => {
        const el = document.querySelector(sel) as HTMLElement
        return el ? parseInt(getComputedStyle(el).zIndex, 10) : NaN
      }
      /* the dialogs are not all on screen, so read the RULES rather than live
         elements — a stylesheet walk is what makes this independent of which
         box happens to be open */
      const want: any = {}
      for (const sheet of [...document.styleSheets]) {
        let rules: any[] = []
        try { rules = [...(sheet as CSSStyleSheet).cssRules] } catch (_) { continue }
        for (const r of rules as any[]) {
          if (!r.selectorText || !r.style || !r.style.zIndex) continue
          for (const s of ['.histbub', '.drawer', '.airpop', '.modal', '.wavemenu', '.schedboard'])
            if (r.selectorText.split(',').map((x: string) => x.trim()).includes(s))
              want[s] = parseInt(r.style.zIndex, 10)
        }
      }
      return { ...want, live: num('.histbub') }
    })

    expect(z.live, 'the live bubble carries the rule').toBe(z['.histbub'])
    expect(z['.histbub'], 'above the board it anchors to').toBeGreaterThan(z['.schedboard'])
    for (const over of ['.drawer', '.airpop', '.modal', '.wavemenu'])
      expect(z['.histbub'], `below ${over}, which can open over it`).toBeLessThan(z[over])
  })

  /* PLACE() CLAMPS BOTH ENDS OF THE SCROLL, NOT JUST ONE. The re-anchor path
     (`bail` in histbubble.ts) re-runs on every scroll the phone's single
     scroller fires, and the old formula only ever clamped the BOTTOM of the
     screen — an anchor scrolled above the top had nothing stopping `top`
     from going negative. jsdom cannot scroll at all, so this is the only
     place the fault, or the fix, is reachable. */
  test('phone: an anchor at the top edge cannot push the bubble off-screen', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#sbHist')

    const key = await page.evaluate(() => {
      const w = window as any
      const el = [...document.querySelectorAll('#sbBoard [data-slot]')]
        .find(e => /\.[pw]$/.test((e as HTMLElement).dataset.slot || '') && w.slotVal((e as HTMLElement).dataset.slot))
      const k = (el as HTMLElement).dataset.slot
      w.setSlotVal(k, w.slotVal(k) === 'bane' ? 'stiff' : 'bane')
      return k
    })
    /* the board's History button opens the ONE changes window ([DRAFT-PENDING], D168), History mode with it */
    await page.click('#sbHist')
    await page.waitForTimeout(250)

    /* PINNED, not hovered — a phone re-anchor only ever runs behind a pinned
       bubble, since there is no pointer to leave in the first place. Pinning
       through the changes window (the same `jumpToChange` path a real user
       takes) is simpler than forcing four edits and a chevron tap just to
       reach the pinned state this test actually needs. The one change here is
       the window's one line; on a phone the panel then shrinks to its bar. */
    await page.click('.chgwin .win-tab:has-text("All changes")')
    await page.click('.chgwin button.cw-l')
    await page.waitForTimeout(400)     // the jump's own smooth scroll settles
    await expect(page.locator('.histbub')).toBeVisible()

    const scrollCellTo = (top: number) => page.evaluate(({ key, top }) => {
      const main = document.querySelector('.sb-main') as HTMLElement
      const cell = document.querySelector(`#sbBoard [data-slot="${key}"]`) as HTMLElement
      main.scrollTop += cell.getBoundingClientRect().top - top
    }, { key, top })
    const geom = () => page.evaluate(k => {
      const b = document.querySelector('.histbub') as HTMLElement
      const c = document.querySelector(`#sbBoard [data-slot="${k}"]`) as HTMLElement
      const r = b.getBoundingClientRect(), cr = c.getBoundingClientRect()
      return {
        l: Math.round(r.left), t: Math.round(r.top), rr: Math.round(r.right), bb: Math.round(r.bottom),
        vw: window.innerWidth, vh: window.innerHeight,
        vis: getComputedStyle(b).visibility,
        cellTop: Math.round(cr.top), cellBottom: Math.round(cr.bottom),
      }
    }, key)

    /* the anchor straddling the top edge — a few px of it still on screen */
    await scrollCellTo(-8)
    await page.waitForTimeout(150)
    let m = await geom()
    expect(m.cellTop, 'the cell really is straddling the top').toBeLessThan(0)
    expect(m.cellBottom, 'and still partly on screen').toBeGreaterThan(0)
    expect(m.t, 'the bubble stays on screen, not pushed above it').toBeGreaterThanOrEqual(0)
    expect(m.l, 'left edge too').toBeGreaterThanOrEqual(0)
    expect(m.rr, 'and the right').toBeLessThanOrEqual(m.vw)
    expect(m.bb, 'and the bottom').toBeLessThanOrEqual(m.vh)

    /* scrolled further — the anchor is now entirely above the viewport, so
       there is nothing true left for the bubble to point at */
    await scrollCellTo(-300)
    await page.waitForTimeout(150)
    m = await geom()
    expect(m.cellBottom, 'the cell is fully off the top now').toBeLessThan(0)
    expect(m.vis, 'so the bubble hides itself — it is not torn down').toBe('hidden')

    /* scrolled back — it returns on its own, with no new gesture */
    await scrollCellTo(60)
    await page.waitForTimeout(150)
    m = await geom()
    expect(m.cellTop, 'the cell is on screen again').toBeGreaterThanOrEqual(0)
    expect(m.vis, 'and the bubble is visible again').toBe('visible')
  })

  /* COLLAPSED = LAST THREE ON A PHONE, WHOLE STORY ON DESKTOP HOVER. jsdom
     proves which element and how many `li` (histbubble.test.tsx), not that a
     hovering pointer at 1440px actually sees four of them with no chevron —
     that is a real hover event and a real DOM read, both of which need a
     browser. */
  test('desktop: shows the whole story on hover, with no chevron', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#sbHist')

    const key = await page.evaluate(() => {
      const w = window as any
      const el = [...document.querySelectorAll('#sbBoard [data-slot]')]
        .find(e => /\.[pw]$/.test((e as HTMLElement).dataset.slot || ''))
      const k = (el as HTMLElement).dataset.slot
      const names = ['bane', 'stiff', 'slipway', 'dj', 'nact']
      let i = 0
      for (let c = 0; c < 4; c++) {
        let v = names[i % names.length]
        while (v === w.slotVal(k)) { i++; v = names[i % names.length] }
        w.setSlotVal(k, v); i++
      }
      return k
    })
    await page.click('#sbHist')
    await page.waitForTimeout(250)
    await page.locator(`#sbBoard [data-slot="${key}"]`).first().hover()
    await page.waitForTimeout(250)

    const m = await page.evaluate(() => {
      const b = document.querySelector('.histbub') as HTMLElement
      return { lis: b ? b.querySelectorAll('.hb-all li').length : -1, more: !!b?.querySelector('[data-histmore]') }
    })
    expect(m.lis, 'four edits, all of them — a hovering pointer already has the whole story').toBe(4)
    expect(m.more, 'no chevron on a desktop').toBe(false)
  })
})

/* ===================================================================
   THE PAGE BEHIND THE BOARD DOES NOT MOVE (owner-reported, 11 Aug 26 —
   "I could scroll and see the edit schedule board leaking into it, and in
   the end I was controlling the edit schedule board view at the bottom").
   The board is a fixed full-viewport modal over a week that is 3600px of
   live scrolling document. Two holes let a finger reach it: .sb-main had
   no overscroll-behavior, so a swipe that hit the end of the board CHAINED
   to the page; and the bar is in no scroller at all, so a drag there went
   straight to the document. Measured before the fix, and on the build
   before History: 2400px of page scrolled away under an open board.
   jsdom cannot see any of this — it has no scrolling, no chaining and no
   computed overscroll-behavior — so this is the only place it can be held.
   =================================================================== */
test.describe('the board holds the page still underneath it', () => {
  for (const c of [{ label: 'phone', vp: PHONE }, { label: 'desktop', vp: { width: 1440, height: 900 } }]) {
    test(`${c.label}: scrolling past the end of the board does not drive the week behind it`, async ({ page }) => {
      await page.setViewportSize(c.vp)
      await login(page)
      await go(page, 'editsched')
      /* park the page somewhere real first: "it went back to the top" would
         be a worse fault than the one being fixed, so the restore is part of
         the contract, not an implementation detail */
      await page.evaluate(() => { document.scrollingElement!.scrollTop = 700 })
      await page.waitForTimeout(200)
      const parked = await page.evaluate(() => Math.round(document.scrollingElement!.scrollTop))
      expect(parked, 'the page really was scrollable to begin with').toBeGreaterThan(0)

      await page.evaluate(() => (window as any).openScheduler(0))
      await page.waitForSelector('#sbHist')
      await page.waitForTimeout(300)

      /* the exact gesture that did it: run the board's own scroller to its
         very end, then keep going */
      await page.evaluate(() => {
        const m = document.querySelector('.sb-main') as HTMLElement
        m.scrollTop = m.scrollHeight
      })
      await page.waitForTimeout(200)
      await page.mouse.move(c.vp.width / 2, c.vp.height / 2)
      for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(100) }
      await page.waitForTimeout(300)

      const during = await page.evaluate(() => ({
        y: Math.round(document.scrollingElement!.scrollTop),
        mainAtEnd: (() => { const m = document.querySelector('.sb-main') as HTMLElement
          return m.scrollTop >= m.scrollHeight - m.clientHeight - 2 })(),
        contain: getComputedStyle(document.querySelector('.sb-main') as HTMLElement).overscrollBehaviorY,
        scrolls: (() => { const m = document.querySelector('.sb-main') as HTMLElement
          return m.scrollHeight > m.clientHeight + 2 })(),
        locked: getComputedStyle(document.body).overflow,
      }))
      expect(during.mainAtEnd, 'the board scroller really did reach its end').toBe(true)
      /* containment only means anything where that scroller actually scrolls,
         which is the PHONE layout — on a desktop .sb-main is a fixed-height
         row and the panels scroll inside it, so there is no chain to break
         and the body lock below is the whole defence. Asserting `contain`
         there would pin a value that does nothing. */
      if (during.scrolls) expect(during.contain, 'the one scroller contains its own overscroll').not.toBe('auto')
      expect(during.locked, 'while the page itself is held').toBe('hidden')
      /* D1081 (19 Oct 26): while the board is open the document is held to one screen at its top, so an iPhone has nothing
         to scroll as the keys come and go (the board rose at every tap, his picture); the week's place is kept and given
         back on the close, below */
      expect(during.y, 'so the week behind cannot be driven: the document is held at its top').toBe(0)

      /* and closing hands the page back exactly where it was */
      await page.click('#sbDone')   // the one exit since D349
      await page.waitForTimeout(400)
      const after = await page.evaluate(() => ({
        y: Math.round(document.scrollingElement!.scrollTop),
        overflow: getComputedStyle(document.body).overflow,
      }))
      expect(after.overflow, 'the lock comes off with the board').not.toBe('hidden')
      expect(after.y, 'and the page is where it was left').toBe(parked)
    })
  }
})

/* ===================================================================
   THE BOARD'S WAY INTO THE CHANGES, AT BOTH WIDTHS. Until [DRAFT-PENDING] the board carried two "☰ Edit history"
   lines — one above the sign-off bar on a desktop, one in the warnings panel on a phone — chosen by a MEDIA QUERY,
   and both opened the old Edit history list. The one changes window replaced that list (the owner's D168), and the
   board's own History button is now its door (D116 — History mode is the window open), at every width. Only a browser
   can say the button is really on screen and inside the bar on a phone, and that the old lines paint nothing.
   =================================================================== */
test.describe('the way into the changes list follows the width', () => {
  for (const c of [
    { label: 'desktop', vp: { width: 1440, height: 900 } },
    { label: 'phone', vp: PHONE },
  ]) {
    test(`${c.label}: the board's History button is on screen and opens the one changes window; the old lines are gone`, async ({ page }) => {
      await page.setViewportSize(c.vp)
      await login(page)
      await go(page, 'editsched')
      await page.evaluate(() => (window as any).openScheduler(0))
      await page.waitForSelector('#sbHist')

      const m = await page.evaluate(() => {
        const b = document.querySelector('#sbHist') as HTMLElement
        const r = b.getBoundingClientRect()
        return {
          old: document.querySelectorAll('.histln-top, .histln').length,
          shown: getComputedStyle(b).display !== 'none' && r.width > 0 && r.height > 0,
          onScreen: r.left >= 0 && r.right <= window.innerWidth + 0.5 && r.top >= 0,
        }
      })
      expect(m.old, 'the old "Edit history" lines are not drawn at all').toBe(0)
      expect(m.shown, 'the History button is drawn').toBe(true)
      expect(m.onScreen, 'and it sits inside the screen').toBe(true)

      await page.click('#sbHist')                       // History on = the window open
      await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
      expect(await page.locator('#sbHist').getAttribute('aria-pressed'), 'the button reads as on').toBe('true')
      await page.click('#sbHist')                       // and off again
      await expect(page.locator('.chgwin:not([hidden])')).toHaveCount(0)
    })
  }
})

/* THE HIGHLIGHT CHIPS FOLD ON A PHONE (owner, 23 Aug 26) — the same
   CSS-picks-by-width shape as the changes list above. The strip became a
   CAT/Type/Quals ACCORDION on 24 Aug 26: under 820px the whole group of tabs
   has no size until the .hl-tog highlighter toggle unfolds it, and a chip then
   stays folded behind its own tab until that tab is expanded; on a desktop the
   tabs simply stand there with no tap. jsdom pins the state machine
   (hlfold.test.tsx); only a browser can say whether a folded control really
   paints nothing. */
test('the Highlight chips fold behind the toggle on a phone, and stand open on a desktop', async ({ page }) => {
  const size = (sel: string) => page.evaluate((s) => {
    const el = document.querySelector(s) as HTMLElement
    const r = el.getBoundingClientRect()
    return { w: Math.round(r.width), h: Math.round(r.height) }
  }, sel)
  const TAB = '#page-viewsched .filters .hl-gtab'
  const CHIP = '#page-viewsched .filters .fchip[data-hl]'
  await page.setViewportSize(PHONE)
  await login(page)
  const folded = await size(TAB)
  expect(folded.w, 'folded: the tabs paint nothing').toBe(0)
  expect(folded.h).toBe(0)
  await page.click('#page-viewsched .filters .hl-tog')
  await page.waitForTimeout(200)
  const openTab = await size(TAB)
  expect(openTab.w, 'one tap on the highlighter unfolds the tabs').toBeGreaterThan(0)
  expect(openTab.h).toBeGreaterThan(0)
  /* a chip is still folded behind its own tab until that tab is expanded */
  expect((await size(CHIP)).w, 'the chips wait behind their tab').toBe(0)
  await page.click(TAB)                    // expand the first group
  await page.waitForTimeout(200)
  expect((await size(CHIP)).w, 'expanding a tab paints its chips').toBeGreaterThan(0)
  /* desktop: no toggle needed — the tabs stand open with no tap, because the
     fold rules live inside the 820px block and desktop never gates on them */
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.waitForTimeout(200)
  expect((await size(TAB)).w, 'a desktop shows the tabs with no tap').toBeGreaterThan(0)
})

/* THE EXPANDED CHIP ROW SCROLLS SIDEWAYS, IT DOES NOT STRETCH THE PAGE
   (owner, 26 Aug 26 — "Quals is extended too much … follow how the scheduler
   board highlighter is designed where I can scroll left and right"). Quals is
   the widest group (six chips) and is one atomic inline-flex unit that cannot
   wrap; expanded on a phone it must overflow WITHIN its own row — the same
   nowrap + overflow-x:auto recipe as the board's .sb-hl.open — and never widen
   the document. Only a browser can measure real overflow, so it is pinned here. */
test('the expanded highlight chips scroll sideways, not off the page', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await page.click('#page-viewsched .filters .hl-tog')          // unfold the chips
  await page.waitForTimeout(150)
  await page.locator('#page-viewsched .filters .hl-gtab', { hasText: 'Quals' }).click()
  await page.waitForTimeout(200)
  const m = await page.evaluate(() => {
    const row = document.querySelector('#page-viewsched .filters.hl-open .hlrow') as HTMLElement
    return {
      overflowX: getComputedStyle(row).overflowX,
      rowScrollable: row.scrollWidth > row.clientWidth + 2,
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }
  })
  expect(m.overflowX, 'the chip row is its own sideways scroller').toBe('auto')
  expect(m.rowScrollable, 'the six Quals chips overflow within the row').toBe(true)
  expect(m.pageOverflow, 'the page itself never scrolls sideways').toBeLessThanOrEqual(1)
})

/* ===================================================================
   THE DAY IS STEPPED BY TWO ARROWS (owner, 12 Aug 26 — "remove the swipe for
   the mobile scheduler board too. Just put arrows at the edges of the bar at
   the top to navigate left and right between days").
   This block replaces the day-carousel suite entirely: the swipe, its preview
   pane and every measurement of its motion are gone. What a browser is still
   needed for is WHERE the arrows are (jsdom has no layout, so it cannot tell an
   arrow at the screen's edge from one in the middle of the bar), that they cost
   the bar no second row, and that a drag across the board now does nothing.
   =================================================================== */
test.describe('the day arrows', () => {
  test('phone: they sit at the two edges of the day row, and the bar stays one line', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(2))
    await page.waitForSelector('#sbPrevDay')

    const m = await page.evaluate(() => {
      const top = document.querySelector('.sb-top') as HTMLElement
      const prev = document.querySelector('#sbPrevDay') as HTMLElement
      const next = document.querySelector('#sbNextDay') as HTMLElement
      const dots = document.querySelector('#sbDays') as HTMLElement
      const hl = document.querySelector('#sbHl') as HTMLElement
      const search = document.querySelector('.sb-nav .sb-search') as HTMLElement
      const r = (e: HTMLElement) => e.getBoundingClientRect()
      const acts = [...document.querySelectorAll('.sb-actions > .abtn, .sb-actions > select, .sb-actions > .fastsync, .sb-actions > .bellbtn')] as HTMLElement[]
      return {
        barH: Math.round(r(top).height),
        prevLeft: Math.round(r(prev).left),
        nextRight: Math.round(window.innerWidth - r(next).right),
        prevW: Math.round(r(prev).width), prevH: Math.round(r(prev).height),
        /* the arrows are on their OWN line, under the title and the buttons */
        arrowsBelowActions: Math.round(r(prev).top) >= Math.round(r(acts[0]).bottom),
        sameLine: Math.round(r(prev).top) === Math.round(r(next).top),
        /* the day strip left this row on 23 Aug 26 — search + highlight
           took its place between the two arrows */
        dotsW: Math.round(r(dots).width),
        middleBetween: Math.round(r(hl).left) >= Math.round(r(prev).right)
          && Math.round(r(search).left) >= Math.round(r(hl).right)
          && Math.round(r(search).right) <= Math.round(r(next).left),
        overflow: top.scrollWidth - top.clientWidth,
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }
    })
    expect(m.prevLeft, 'the previous arrow is against the left edge').toBeLessThanOrEqual(10)
    expect(m.nextRight, 'and the next one against the right').toBeLessThanOrEqual(10)
    expect(m.sameLine, 'both on the same line').toBe(true)
    expect(m.arrowsBelowActions, 'on the day row, below the title and the buttons').toBe(true)
    expect(m.dotsW, 'the dots are gone from the row').toBe(0)
    expect(m.middleBetween, 'with the highlight toggle then the search between the arrows').toBe(true)
    expect(m.overflow, 'nothing is clipped or pushed off the bar').toBeLessThanOrEqual(0)
    expect(m.pageOverflow, 'and the board gains no sideways scrollbar').toBeLessThanOrEqual(0)
    /* a real target, not a hairline: 40x26 is a bigger area than the 30x30 the
       action buttons get, and wider than tall because horizontal room is what
       this row has and a thumb at the screen edge is more accurate sideways */
    expect(m.prevW).toBeGreaterThanOrEqual(36)
    expect(m.prevH).toBeGreaterThanOrEqual(24)
    /* THE PRICE OF THE ARROWS, measured: the bar was 70px with the dots alone
       and is 80px with a 26px control on that row. Still less than half the
       166px of four stacked rows it replaced, and the bound stays under the
       ~100px a second row of 30px buttons would cost, which is the regression
       this number exists to catch. */
    expect(m.barH, 'the arrows cost the bar 10px and no second row').toBeLessThan(86)
  })

  test('phone: tapping them steps the day and flows continuously across weeks', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#sbPrevDay')
    /* CONTINUOUS ACROSS WEEKS (owner, 22 Aug 26): no longer disabled at the ends */
    expect(await page.locator('#sbPrevDay').isDisabled(), 'Monday still steps back — into last week').toBe(false)
    for (let i = 1; i <= 6; i++) {
      await page.click('#sbNextDay')
      await page.waitForTimeout(120)
      expect(await page.evaluate(() => (window as any).SBDAY)).toBe(i)
    }
    /* one more next off Sunday loads the following week and lands on its Monday */
    const wk0 = await page.evaluate(() => (window as any).CURWEEK)
    expect(await page.locator('#sbNextDay').isDisabled(), 'Sunday still steps forward — into next week').toBe(false)
    await page.click('#sbNextDay')
    await page.waitForTimeout(150)
    expect(await page.evaluate(() => (window as any).SBDAY)).toBe(0)
    expect(await page.evaluate(() => (window as any).CURWEEK), 'the next week is loaded').not.toBe(wk0)
    /* the day really is redrawn on the new week: every board address starts with
       the day index, and it is day 0 */
    expect(await page.evaluate(() =>
      document.querySelector('#sbBoard [data-slot]')!.getAttribute('data-slot')!.replace(/^[a-z]+:/, '').split('.')[0])).toBe('0')
    /* and stepping back off Monday returns to the previous week's Sunday */
    await page.click('#sbPrevDay')
    await page.waitForTimeout(150)
    expect(await page.evaluate(() => (window as any).SBDAY)).toBe(6)
    expect(await page.evaluate(() => (window as any).CURWEEK), 'back on the week we came from').toBe(wk0)
  })

  test('desktop: the board has visible week arrows that jump a week and keep the day', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(3))   // Thursday
    await page.waitForSelector('#sbDays [data-sbweek]')
    // two week arrows, and they are actually laid out (not display:none like on a phone)
    const vis = await page.evaluate(() => {
      const a = [...document.querySelectorAll('#sbDays [data-sbweek]')] as HTMLElement[]
      return { n: a.length, widths: a.map(x => Math.round(x.getBoundingClientRect().width)) }
    })
    expect(vis.n, 'two week arrows flank the day chips').toBe(2)
    expect(vis.widths.every(w => w > 0), 'both arrows are visible on desktop').toBe(true)
    // clicking › jumps a whole week and keeps Thursday selected
    const wk0 = await page.evaluate(() => (window as any).CURWEEK)
    await page.click('#sbDays [data-sbweek="1"]')
    await page.waitForTimeout(150)
    expect(await page.evaluate(() => (window as any).CURWEEK), 'the next week loaded').not.toBe(wk0)
    expect(await page.evaluate(() => (window as any).SBDAY), 'Thursday stays open').toBe(3)
    // and ‹ returns to the week we came from, still on Thursday
    await page.click('#sbDays [data-sbweek="-1"]')
    await page.waitForTimeout(150)
    expect(await page.evaluate(() => (window as any).CURWEEK), 'back to the original week').toBe(wk0)
    expect(await page.evaluate(() => (window as any).SBDAY), 'still Thursday').toBe(3)
  })

  test('phone: the top-left calendar icon opens the week picker', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(2))
    await page.waitForSelector('#sbCal')
    /* it sits on the bar's first line, left of the day title */
    const order = await page.evaluate(() => {
      const cal = document.querySelector('#sbCal') as HTMLElement
      const title = document.querySelector('.sb-title') as HTMLElement
      return { calLeft: Math.round(cal.getBoundingClientRect().left), titleLeft: Math.round(title.getBoundingClientRect().left) }
    })
    expect(order.calLeft, 'the calendar icon is left of the day title').toBeLessThan(order.titleLeft)
    await page.click('#sbCal')
    await page.waitForSelector('#weekCal [data-testid="wcal-grid"]')
    expect(await page.locator('#weekCal').isVisible()).toBe(true)
  })

  test('desktop: the arrows are not drawn, because all seven days are on the bar', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(2))
    await page.waitForSelector('#sbDays [data-sbtab]')
    expect(await page.locator('#sbPrevDay').isVisible()).toBe(false)
    expect(await page.evaluate(() => (document.querySelector('#sbDays') as HTMLElement).getBoundingClientRect().height > 0),
      'and the chips are still there').toBe(true)
  })

  /* THE SWIPE IS GONE, on the surface it was built for (owner, 12 Aug 26). The
     scroller is an ordinary one again: no `touch-action` of its own, no preview
     pane, and a sideways drag leaves the day alone. */
  test('phone: a sideways drag across the board does nothing at all', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.evaluate(() => (window as any).openScheduler(2))
    await page.waitForSelector('#sbPrevDay')
    await page.evaluate(() => { (document.querySelector('.sb-main') as HTMLElement).scrollTop = 400 })
    await page.waitForTimeout(150)
    const y0 = await page.evaluate(() => (document.querySelector('.sb-main') as HTMLElement).scrollTop)

    const box = (await page.locator('.sb-main').boundingBox())!
    const cy = box.y + box.height / 2
    await page.mouse.move(box.x + 340, cy)
    await page.mouse.down()
    for (const x of [300, 250, 200, 150, 90]) { await page.mouse.move(box.x + x, cy); await page.waitForTimeout(25) }
    const mid = await page.evaluate(() => ({
      pane: !!document.querySelector('.sb-pane'),
      tx: getComputedStyle(document.querySelector('.sb-main') as HTMLElement).transform,
    }))
    await page.mouse.up()
    await page.waitForTimeout(500)

    expect(mid.pane, 'no preview is built mid-drag').toBe(false)
    expect(mid.tx, 'and the board never moves with the finger').toBe('none')
    expect(await page.evaluate(() => (window as any).SBDAY), 'the day is unchanged').toBe(2)
    expect(await page.evaluate(() => (document.querySelector('.sb-main') as HTMLElement).scrollTop),
      'and the vertical position it was left at held').toBe(y0)
  })
})

/* ===================================================================
   THE VIEWPORT META STAYS BARE WHERE A MOUSE COMES FIRST (12 Aug 26; narrowed
   2 Nov 26 by D1567). index.html carries an inline script that appends
   `maximum-scale=1` on Apple touch devices — iOS honours it for the focus
   auto-zoom (the thing the owner asked to stop) while ignoring it for pinch
   zoom — and, since D1567 ("only allow the grids to be zoomed. Not the page"),
   `maximum-scale=1, user-scalable=no` on every other touch screen, where an
   Android phone loses the page's pinch zoom ON PURPOSE. A screen whose pointer
   is a mouse — a desktop, or a desktop window as narrow as a phone, as here —
   keeps the bare setting and the browser's own zoom (D1286). The touch phone's
   setting is gated in e2e/nopagezoom.spec.ts.
   =================================================================== */
test.describe('the viewport meta', () => {
  test('is untouched where the pointer is a mouse, however narrow the window', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await page.goto('/')
    const content = await page.evaluate(() =>
      (document.querySelector('meta[name=viewport]') as HTMLMetaElement).getAttribute('content'))
    expect(content, 'no maximum-scale leaks onto a mouse-first screen').not.toContain('maximum-scale')
    expect(content).toContain('width=device-width')
  })
})

/* The green eligibility rings (owner approved the comp, 13 Aug 26): with a
   person selected, an empty slot he could take rings bright green (its glow
   went 15 Oct 26, D881), a filled one he could take dims with a tint, and neither is
   confusable with the armed dashed ring. jsdom already pins WHICH classes
   are hung and that they agree with slotBar (selrings.test.tsx); only a real
   browser can prove the paints differ and that a ring moves no layout. */
test.describe('the green eligibility rings', () => {
  test('empty vs filled vs armed are distinct paints, and rings move nothing', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')

    /* empty one rear seat through the funnel, then pick the selection FROM THE
       ORACLE: a real WSO slotBar clears for the emptied seat AND for some
       still-filled seat held by someone else — so an empty ring and a filled
       ring both exist by construction, whatever the seed's tasking looks like */
    const pick = await page.evaluate(() => {
      const w = window as any
      const seat = [...document.querySelectorAll('#eWeek .seat[data-slot$=".w"]')]
        .find(s => s.querySelector('.puck[data-person]')) as HTMLElement | undefined
      if (!seat) return null
      const k = seat.dataset.slot!
      w.setSlotVal(k, ''); w.afterSchedMutate()
      const seats = [...document.querySelectorAll('#eWeek .seat[data-slot]')] as HTMLElement[]
      for (const id of Object.keys(w.PEOPLE)) {
        const p = w.PEOPLE[id]
        if (p.special || p.pers || p.archived || p.seat !== 'RCP') continue
        if (w.slotBar(id, k)) continue
        const filled = seats.some(s => {
          const sk = s.dataset.slot!
          const occ = (() => { try { return w.slotVal(sk) } catch { return '' } })()
          return occ && occ !== id && !w.slotBar(id, sk)
        })
        if (filled) return { k, id }
      }
      return null
    })
    test.skip(!pick, 'no WSO clears both an empty and a filled seat in the seed')
    const key = pick!.k
    await page.waitForTimeout(300)

    /* the seat's box before any ring is up */
    const before = await page.evaluate((k) => {
      const b = (document.querySelector(`#eWeek [data-slot="${k}"]`) as HTMLElement).getBoundingClientRect()
      return { w: +b.width.toFixed(1), h: +b.height.toFixed(1) }
    }, key)

    await page.evaluate((id) => (window as any).selectPerson(id), pick!.id)
    await page.waitForTimeout(300)

    const r = await page.evaluate((k) => {
      const read = (el: HTMLElement | null) => {
        if (!el) return null
        const cs = getComputedStyle(el), b = el.getBoundingClientRect()
        return { style: cs.outlineStyle, color: cs.outlineColor, shadow: cs.boxShadow,
          bg: cs.backgroundColor, w: +b.width.toFixed(1), h: +b.height.toFixed(1) }
      }
      return {
        empty: read(document.querySelector(`#eWeek [data-slot="${k}"].oktake`) as HTMLElement),
        filled: read(document.querySelector('#eWeek .seat.oktake-f') as HTMLElement),
      }
    }, key)

    expect(r.empty, 'the emptied rear seat rings as an empty spot').not.toBeNull()
    expect(r.filled, 'some filled seat rings as takeable').not.toBeNull()
    /* both greens are SOLID — dashed stays the armed ring's identity */
    expect(r.empty!.style).toBe('solid')
    expect(r.filled!.style).toBe('solid')
    /* bright vs dimmed + tint: the empty ring is the full green with no tint, the filled one a fainter green over the
       tint — and NEITHER glows (owner D881, 15 Oct 26: the empty ring's glow went; "no mark in this app glows", D887) */
    expect(r.empty!.shadow, 'the empty ring does not glow').toBe('none')
    expect(r.filled!.shadow, 'the filled ring does not glow').toBe('none')
    expect(r.empty!.color, 'the empty ring is the full green').toBe('rgb(87, 201, 122)')
    expect(r.filled!.color, 'the filled ring is a fainter green').toContain('rgba(87, 201, 122, 0.55')
    expect(r.empty!.bg, 'the empty slot carries no tint').not.toContain('rgba(87, 201, 122')
    expect(r.filled!.bg, 'the filled slot carries the green tint').toContain('rgba(87, 201, 122')
    /* and the ringed seat still measures exactly what it did bare */
    expect({ w: r.empty!.w, h: r.empty!.h }, 'the ring moved nothing').toEqual(before)

    /* arm the same emptied seat: the armed ring must win and stay dashed */
    await clickHere(page, `#eWeek [data-slot="${key}"]`)
    await page.waitForTimeout(200)
    const armed = await page.evaluate((k) => {
      const el = document.querySelector(`#eWeek [data-slot="${k}"]`) as HTMLElement
      const cs = getComputedStyle(el)
      return { style: cs.outlineStyle, ok: el.classList.contains('oktake') }
    }, key)
    expect(armed.style, 'the armed ring stays dashed').toBe('dashed')
    expect(armed.ok, 'and the green ring stands down for it').toBe(false)
  })
})

/* The Available-crew panel is OPEN by default now (owner, Aug 26 — "all
   available crew section will open by default in edit schedule"); the header line
   is the whole control and folds it to one line. */
test.describe('the Available-crew panel folds', () => {
  test('open by default, folds on tap, opens back', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')
    const open = await page.evaluate(() => {
      const p = document.querySelector('#eWeek .day[data-day="0"] .availpuck') as HTMLElement
      return p ? { h: p.getBoundingClientRect().height, grids: p.querySelectorAll('.ap-grid').length } : null
    })
    expect(open, 'the panel renders').not.toBeNull()
    expect(open!.grids, 'open by default, the grids are up').toBeGreaterThan(0)
    await clickHere(page, '#eWeek .day[data-day="0"] .ap-h[data-avtog]')
    await page.waitForTimeout(300)
    const closed = await page.evaluate(() => {
      const p = document.querySelector('#eWeek .day[data-day="0"] .availpuck') as HTMLElement
      return { h: p.getBoundingClientRect().height, grids: p.querySelectorAll('.ap-grid').length }
    })
    expect(closed.grids, 'folded, no puck grid').toBe(0)
    expect(closed.h, 'folded it really is one line').toBeLessThan(40)
    expect(open!.h, 'and open really is taller').toBeGreaterThan(closed.h * 2)
    await clickHere(page, '#eWeek .day[data-day="0"] .ap-h[data-avtog]')
    await page.waitForTimeout(200)
    const again = await page.evaluate(() =>
      (document.querySelector('#eWeek .day[data-day="0"] .availpuck') as HTMLElement).querySelectorAll('.ap-grid').length)
    expect(again, 'open again').toBeGreaterThan(0)
  })
})

/* ===================================================================
   THE CREW-DAY PICKER (owner, 15 Aug 26). The aircrew panel follows the
   left-most day in view, but on a wide screen the last days of the week can
   never reach the left edge (Sunday is the final day and clamps the scroll), so
   their crew was unreachable by scrolling. The day NAME is a picker now, the
   panel carries ‹ › arrows, and an edge hint teaches the gesture. jsdom cannot
   see any of it — every rect is 0×0 and there is no real scroll clamp — so the
   reachability and the hint are gated here, in a real browser at a wide width.
   =================================================================== */
test.describe('the crew-day picker', () => {
  const WIDE = { width: 1900, height: 900 }

  test('desktop: the last day is unreachable by scroll but reachable by its name', async ({ page }) => {
    await page.setViewportSize(WIDE)
    await login(page)
    await go(page, 'editsched')
    await page.waitForSelector('#eRoster .er-h .er-daynav')

    // the panel header carries exactly two stepper arrows
    const navs = await page.$$('#eRoster .er-h .er-daynav')
    expect(navs.length).toBe(2)

    // scroll the week hard against its right end, let the follow settle
    const atMax = await page.evaluate(() => {
      const w = document.getElementById('eWeek')!
      w.scrollLeft = w.scrollWidth
      return { last: w.querySelectorAll('.day[data-day]').length - 1 }
    })
    await page.waitForTimeout(300)
    // the panel is NOT on the last day — that is the bug this feature fixes
    const leftOfMax = await page.evaluate(() => {
      const w = document.getElementById('eWeek')!, wr = w.getBoundingClientRect()
      const days = [...w.querySelectorAll('.day[data-day]')] as HTMLElement[]
      const hit = days.find(d => d.getBoundingClientRect().right > wr.left + 8) || days[0]
      return +hit.dataset.day!
    })
    expect(leftOfMax).toBeLessThan(atMax.last)   // the last day can't be scrolled to the edge

    // clicking the LAST day's name loads it into the panel anyway
    const lastDow = await page.evaluate((d) =>
      document.querySelector(`#eWeek .day[data-day="${d}"] .dow`)!.textContent, atMax.last)
    await clickHere(page, `#eWeek .day[data-day="${atMax.last}"] .dow[data-crewday]`)
    await page.waitForTimeout(250)
    const head = await page.evaluate(() => document.querySelector('#eRoster .er-h')!.textContent)
    expect(head).toContain(lastDow!)
  })

  test('desktop: the week ends whole — Sunday can sit at the front, and the retired edge hint never shows', async ({ page }) => {
    await page.setViewportSize(WIDE)
    await login(page)
    await go(page, 'editsched')
    await page.waitForSelector('#eWeek .day[data-day]')
    // jam fully right: with the next-week preview and the re-measured tail the
    // far end is still a WHOLE column (live or preview), never a sliver …
    await page.evaluate(() => {
      const w = document.getElementById('eWeek')!
      w.style.scrollBehavior = 'auto'; w.scrollLeft = w.scrollWidth
      w.dispatchEvent(new Event('scroll', { bubbles: true }))
    })
    await page.waitForTimeout(300)
    const end = await page.evaluate(() => {
      const w = document.getElementById('eWeek')!, wl = w.getBoundingClientRect().left
      let bd = Infinity
      for (const d of w.querySelectorAll('.day')) { const g = Math.abs(d.getBoundingClientRect().left - wl); if (g < bd) bd = g }
      return Math.round(bd)
    })
    expect(end, 'the jammed end fronts a whole column, live or preview').toBeLessThan(40)
    // … and the old edge hint is retired: the preview removed the very
    // limitation it taught around (Sunday could never sit at the front), so
    // prove the limitation is gone rather than the apology present.
    expect(await page.evaluate(() => !!document.getElementById('crewHint'))).toBe(false)
    const sunFront = await page.evaluate(() => {
      const w = document.getElementById('eWeek')!
      const sun = w.querySelector('.day[data-day="6"]') as HTMLElement
      w.style.scrollBehavior = 'auto'
      w.scrollLeft += sun.getBoundingClientRect().left - w.getBoundingClientRect().left
      return new Promise<number>(res => setTimeout(() => {
        res(Math.round(Math.abs(sun.getBoundingClientRect().left - w.getBoundingClientRect().left)))
      }, 200))
    })
    expect(sunFront, 'the last live day can now sit at the front').toBeLessThan(40)
  })

  test('desktop: the panel arrows clamp at the weeks ends', async ({ page }) => {
    await page.setViewportSize(WIDE)
    await login(page)
    await go(page, 'editsched')
    await page.waitForSelector('#eRoster .er-h .er-daynav')
    // walk to Monday: the previous arrow goes dead, the next is live
    await clickHere(page, '#eWeek .day[data-day="0"] .dow[data-crewday]')
    await page.waitForTimeout(200)
    const ends = await page.evaluate(() => {
      const prev = document.querySelector('#eRoster .er-h .er-daynav[data-crewstep="-1"]') as HTMLButtonElement
      const next = document.querySelector('#eRoster .er-h .er-daynav[data-crewstep="1"]') as HTMLButtonElement
      return { prevDisabled: prev.disabled, nextDisabled: next.disabled }
    })
    expect(ends.prevDisabled).toBe(true)
    expect(ends.nextDisabled).toBe(false)
  })

  test('desktop: the day header and column headings stay pinned as the roster scrolls', async ({ page }) => {
    await page.setViewportSize(WIDE)
    await login(page)
    await go(page, 'editsched')
    await page.waitForSelector('#eRoster .rcol .rh')

    const m = await page.evaluate(() => {
      const er = document.getElementById('eRoster')!
      const erh = er.querySelector('.er-h') as HTMLElement
      const rh = er.querySelector('.rcol .rh') as HTMLElement
      // where the column heading naturally sits before any scroll
      const rhNatural = rh.getBoundingClientRect().top - er.getBoundingClientRect().top
      // scroll the panel as far down as it goes
      er.scrollTop = er.scrollHeight
      const erR = er.getBoundingClientRect()
      const hR = erh.getBoundingClientRect()
      const rhR = rh.getBoundingClientRect()
      return {
        scrolled: er.scrollTop,
        rhNatural,
        dayHeaderGap: Math.round(hR.top - erR.top),   // ~panel padding when pinned
        dayHeaderVisible: hR.bottom > erR.top && hR.top < erR.bottom,
        colHeadGap: Math.round(rhR.top - erR.top),     // pinned just under the day line
        colHeadVisible: rhR.bottom > erR.top && rhR.top < erR.bottom,
      }
    })

    // the seed roster is tall enough that the panel really scrolls — otherwise
    // there is nothing to pin and the test would prove nothing
    expect(m.scrolled, 'the palette actually has an overflow to scroll').toBeGreaterThan(60)
    expect(m.rhNatural, 'the column heading naturally starts well down the panel').toBeGreaterThan(50)
    // after scrolling to the bottom, both headings are still at the top, visible
    expect(m.dayHeaderVisible, 'the "Aircrew · <day>" line is still on screen').toBe(true)
    expect(m.dayHeaderGap, 'the day line is pinned to the panel top').toBeLessThan(14)
    expect(m.colHeadVisible, 'the "Pilots · N free" heading is still on screen').toBe(true)
    expect(m.colHeadGap, 'the column heading is pinned just under the day line').toBeLessThan(40)
  })

  test('desktop: › steps one clean day at a time to a whole-day end, then rolls into next week', async ({ page }) => {
    await page.setViewportSize(WIDE)
    await login(page)
    await go(page, 'editsched')
    await page.waitForSelector('#eWeek .day[data-day]')

    // This test measures the STEPPING logic — which day is at the front after
    // each arrow, that the run is contiguous, that Sat AND Sun reach the front,
    // and that the roll-over lands on Monday. panDays() computes that identically
    // whether the scroll is an instant jump or a settled smooth glide: it counts
    // from the position the press COMMANDED (panTgt), which an instant scroll
    // reaches exactly. What it does NOT need to re-prove is the glide animation:
    // that an in-flight glide is never cancelled mid-day (by the proxy-scrollbar
    // echo or a mid-glide repaint) is a real product guarantee, fixed in pan.ts
    // and pinned deterministically in pan.test.tsx. Under headless automation the
    // smooth glide itself is unreliable — it can fail to start, or stall — which
    // is a harness artifact, not a product fault, and it is what made a read
    // taken during the animation flake here. So neutralise the animation for this
    // one test — strip 'smooth' off scrollTo — and read the true settled day.
    await page.evaluate(() => {
      const proto = Element.prototype as any
      const origTo = proto.scrollTo
      proto.scrollTo = function (a: any) {
        if (a && typeof a === 'object') return origTo.call(this, { ...a, behavior: 'auto' })
        return origTo.apply(this, arguments)
      }
      // start on Monday
      const w = document.getElementById('eWeek')!; w.style.scrollBehavior = 'auto'; w.scrollLeft = 0
    })
    await page.waitForTimeout(150)

    // with the glide neutralised the scroll lands synchronously, so this only has
    // to confirm the position is stable — but keep the poll (not a fixed wait) so
    // the week-jump re-render on the roll-over is given its frame to commit.
    const settle = () => page.evaluate(() => new Promise<void>(res => {
      const w = document.getElementById('eWeek')!
      let last = -1, still = 0
      const iv = setInterval(() => {
        const s = Math.round(w.scrollLeft)
        if (s === last) { if (++still >= 3) { clearInterval(iv); res() } }
        else { still = 0; last = s }
      }, 40)
      setTimeout(() => { clearInterval(iv); res() }, 3000)
    }))

    // the day snapped nearest the week's left edge — the "front" day, sliver-proof
    const frontDay = () => page.evaluate(() => {
      const w = document.getElementById('eWeek')!, wl = w.getBoundingClientRect().left
      const days = [...w.querySelectorAll('.day[data-day]')] as HTMLElement[]
      let best = days[0], bd = Infinity
      for (const d of days) { const g = Math.abs(d.getBoundingClientRect().left - wl); if (g < bd) { bd = g; best = d } }
      return { day: +best.dataset.day!, gap: Math.round(bd) }
    })

    await settle()
    const seq: number[] = []
    let f = await frontDay(); seq.push(f.day)
    for (let i = 0; i < 8; i++) {
      await page.evaluate(() => { const n = document.getElementById('weekNext') as HTMLButtonElement | null; n && n.click() })
      await settle()
      f = await frontDay(); seq.push(f.day)
    }

    // collapse any consecutive duplicate readings (a settle that landed on the
    // same day twice is not a product event — the arrow still moved one day),
    // then assert the run is contiguous with no SKIP and rolls over to Monday.
    const steps = seq.filter((d, i) => i === 0 || d !== seq[i - 1])
    const wrapAt = steps.findIndex((d, i) => i > 0 && d < steps[i - 1])
    expect(wrapAt, 'the week rolls over to an earlier day at some point').toBeGreaterThan(0)
    const beforeWrap = steps.slice(0, wrapAt)
    for (let i = 1; i < beforeWrap.length; i++) {
      expect(beforeWrap[i], `each step advances exactly one day (no skipped Sat/Sun)`).toBe(beforeWrap[i - 1] + 1)
    }
    // AND the weekend genuinely reaches the front before the roll-over — the bug
    // (owner, 23 Aug 26 — "Saturday and Sunday out of selection") was that the
    // arrow crossed with Friday still at the front. The contiguity check alone
    // never caught it (a short run 0..4 is contiguous too), so pin the reach.
    expect(beforeWrap, 'Saturday reaches the front').toContain(5)
    expect(beforeWrap, 'Sunday reaches the front before the week rolls over').toContain(6)
    // the roll-over lands on Monday of the next week
    expect(steps[wrapAt], 'stepping past the last front day rolls to Monday').toBe(0)

    // and the end of the week is a whole column flush at the left — never a
    // fractional sliver of a prior day (leading pad is ~20px; a sliver was 100s).
    // One settled reading at the jammed end, so the check can't catch a scroll
    // still in flight.
    await page.evaluate(() => { const w = document.getElementById('eWeek')!; w.scrollLeft = w.scrollWidth })
    await settle()
    // at the absolute end the fronting column may be a next-week PREVIEW day —
    // the no-sliver contract holds for any column, so measure them all.
    const end = await page.evaluate(() => {
      const w = document.getElementById('eWeek')!, wl = w.getBoundingClientRect().left
      let bd = Infinity
      for (const d of w.querySelectorAll('.day')) { const g = Math.abs(d.getBoundingClientRect().left - wl); if (g < bd) bd = g }
      return Math.round(bd)
    })
    expect(end, 'the last stop is a whole column flush at the left, not a sliver').toBeLessThan(40)
  })
})

/* NOTHING PINNED OVER THE WEEK SHOWS THE WEEK THROUGH IT (his D1518, 29 Oct 26 — the pinned-part sweep, 30 Oct 26). Three parts
   stay put while the week scrolls under them and were drawn see-through: on a desktop the bar at the foot that scrolls the
   days (93% dark and blurred), Edit Schedule's CREW rail at the right edge (a 14% blue tint); on a phone the crew drawer
   parked at the right edge of Edit Schedule and of the board (96.5%, blurred). Each is now a solid fill in the colour it
   showed over the page, so it looks as it did and nothing scrolls behind it; the rail's hover (solid blue) is unchanged.
   Read where each one stands: the fill of the part itself and of nothing above it, its opacity 1, the colour as before. */
test.describe('the parts pinned over the week are solid (D1518)', () => {
  const solid = (page: Page, sel: string) => page.evaluate(s => {
    const e = document.querySelector(s) as HTMLElement | null
    if (!e) return null
    const c = getComputedStyle(e), r = e.getBoundingClientRect()
    return { bg: c.backgroundColor, op: c.opacity, shown: r.width > 0 && r.height > 0 && c.display !== 'none' }
  }, sel)
  test('desktop: the days\' scroll bar at the foot and the CREW rail', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 730 })
    await login(page)
    await go(page, 'viewsched')
    await page.waitForSelector('#vWeek .day')
    await expect(page.locator('#hscroll.on')).toBeVisible()
    expect(await solid(page, '#hscroll'), 'View-only Sched: the scroll bar at the foot').toEqual({ bg: 'rgb(11, 13, 16)', op: '1', shown: true })
    await go(page, 'editsched')
    await page.waitForSelector('#eWeek .day')
    await expect(page.locator('.ros-rail')).toBeVisible()
    expect(await solid(page, '#hscroll'), 'Edit Schedule: the scroll bar at the foot').toEqual({ bg: 'rgb(11, 13, 16)', op: '1', shown: true })
    expect(await solid(page, '.ros-rail'), 'Edit Schedule: the CREW rail, the blue tint as it showed over the page').toEqual({ bg: 'rgb(18, 39, 46)', op: '1', shown: true })
  })
  test('phone: the crew drawer parked at the right edge, on Edit Schedule and the board', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.waitForSelector('#eWeek .day')
    expect(await solid(page, '#eRoster'), 'Edit Schedule: the crew drawer').toEqual({ bg: 'rgb(11, 13, 16)', op: '1', shown: true })
    await page.evaluate(() => (window as any).openScheduler(2))
    await page.waitForSelector('.schedboard .sb-ros')
    expect(await solid(page, '.schedboard .sb-ros'), 'the board: the crew drawer').toEqual({ bg: 'rgb(11, 13, 16)', op: '1', shown: true })
  })
})

/* ===================================================================
   The mobile Quals freeze + the collapsible legend (owner, 15 Aug 26).
   Both are geometry: jsdom has no sticky positioning and no display:none
   layout, so the frozen column and the closed-by-default legend are gated
   here on the real build. =================================================== */
test.describe('the frozen callsign column', () => {
  test('phone: the callsign stays at the left edge when the Quals table scrolls sideways', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'quals')
    await page.waitForSelector('#qtbl td.qname')
    const m = await page.evaluate(() => {
      const wrap = document.querySelector('.qwrap') as HTMLElement
      const name = document.querySelector('#qtbl td.qname') as HTMLElement
      const other = document.querySelector('#qtbl td.qcell') as HTMLElement
      const nameBefore = name.getBoundingClientRect().left
      const otherBefore = other.getBoundingClientRect().left
      wrap.scrollLeft = 400
      return {
        scrolled: wrap.scrollLeft,
        nameMoved: Math.round(name.getBoundingClientRect().left - nameBefore),
        otherMoved: Math.round(other.getBoundingClientRect().left - otherBefore),
      }
    })
    expect(m.scrolled, 'the table really scrolled sideways').toBeGreaterThan(200)
    expect(Math.abs(m.nameMoved), 'the callsign column stays put while the table scrolls').toBeLessThan(3)
    expect(m.otherMoved, 'a normal cell scrolled away with the table').toBeLessThan(-200)
  })

  /* THE FROZEN HEADER FOLLOWS A ROTATION (owner, 30 Aug 26 — the same bug he hit
     on Leave War: "this applies to quals as well … if I view in vertical then
     flip my screen horizontally the top bar is cut off … to fix it I need to
     scroll up then back down"). The header mirror pins measured column widths; a
     rotate/resize changes every width, but the pin used to KEEP the portrait ones
     until a scroll re-pinned it. It now re-measures on resize/orientation. */
  test('phone: the frozen header re-measures its width when the screen rotates', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'quals')
    await page.waitForSelector('#qtbl td.qname')
    await page.evaluate(() => window.scrollTo(0, 700))   // slide the real header under the top bar
    const mirror = page.locator('[data-testid="qsticky-head"]')
    await expect(mirror).toBeVisible()
    await page.setViewportSize({ width: PHONE.height, height: PHONE.width })  // flip to landscape
    await page.waitForTimeout(500)                        // the re-measure runs on the next frames + a beat
    await expect(mirror).toBeVisible()
    const mW = (await mirror.boundingBox())!.width
    const gW = await page.locator('.qwrap').evaluate(el => el.getBoundingClientRect().width)
    expect(Math.abs(mW - gW), 'the frozen bar spans the grid, not the old orientation').toBeLessThan(2)
  })

  /* THE FROZEN HEADER IS IN STEP THE MOMENT IT APPEARS (23 Sep 26). The owner
     filmed the Leave War's frozen date bar showing the start of its row and then
     jumping sideways each time the page scrolled down; this bar is the same
     mechanism and was placed the same one frame late — after its first paint, so
     a table scrolled sideways flashed its first columns. A check after a wait can
     never see that, so this reads the bar the moment it first SHOWS: where the
     browser shows it itself (D1870) it is already in the page, hidden, and its first
     shown frame is read in that frame's animation callbacks; the old way mounts it,
     read in the task that inserts it (a MutationObserver fires after the commit and
     before any paint). */
  test('phone: the frozen header is in step with the table the moment it appears', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'quals')
    await page.waitForSelector('#qtbl td.qname')
    const sideways = await page.evaluate(() => {
      const wrap = document.querySelector('.qwrap') as HTMLElement
      wrap.scrollLeft = 400
      return wrap.scrollLeft
    })
    expect(sideways, 'the table really scrolled sideways').toBeGreaterThan(200)
    await page.evaluate(() => {
      const w = window as any
      w.__qAt = null
      let seen = false
      const look = (fromFrame: boolean) => {
        /* what is SEEN, not how it is moved: since D993 (18 Oct 26) the row is moved by the browser where it can (a
           scroll-driven transform — its own scrollLeft stays 0), else by its scrollLeft. Either way a pinned heading
           must stand over its own column on the first frame it shows. */
        if (seen) return
        const bar = document.querySelector('[data-testid="qsticky-head"]') as HTMLElement | null
        const cs = bar && getComputedStyle(bar)
        if (!bar || !cs || Number(cs.opacity) <= 0.5 || cs.visibility === 'hidden') { if (fromFrame) requestAnimationFrame(() => look(true)); return }
        seen = true
        mo.disconnect()
        const th = bar.querySelector('.qfixed-scroll th[data-sort="sxo"]') as HTMLElement
        const real = document.querySelector('#qtbl thead th[data-sort="sxo"]') as HTMLElement
        w.__qAt = { mirror: th.getBoundingClientRect().left, grid: real.getBoundingClientRect().left }
      }
      const mo = new MutationObserver(() => look(false))
      mo.observe(document.body, { childList: true, subtree: true })
      requestAnimationFrame(() => look(true))
    })
    await page.evaluate(() => window.scrollTo(0, 700))   // slide the real header under the top bar
    await expectPinned(page, 'qsticky-head', true)
    const at = await page.evaluate(() => (window as any).__qAt)
    expect(at, 'the bar was seen as it appeared').not.toBeNull()
    expect(Math.abs(at.mirror - at.grid), 'the frozen header starts where the table is, not at its first column').toBeLessThan(2)
  })

  /* QUALS' PINNED HEADING ROW ARRIVES IN THE SAME FRAME (his D1789, 8 Nov 26 — the Leave War's dates row and this one
     share the mechanism): read inside the frame that paints the scroll, which runs its scroll events before its
     animation callbacks and paints after both — so a heading a frame late fails here. */
  for (const size of [PHONE, { width: 1536, height: 864 }]) {
    test(`the Quals pinned heading row is up in the same frame the row reaches the top bar, ${size.width} wide (D1789)`, async ({ page }) => {
      await page.setViewportSize(size)
      await login(page)
      await go(page, 'quals')
      await page.waitForSelector('#qtbl td.qname')
      await expectPinned(page, 'qsticky-head', false)
      const seen = await page.evaluate(() => new Promise<{ under: boolean; up: boolean }>(done => {
        window.scrollTo(0, 700)
        requestAnimationFrame(() => {
          const bar = document.querySelector('.topbar')!.getBoundingClientRect().bottom
          const row = (document.querySelector('#qtbl') as HTMLTableElement).tHead!.getBoundingClientRect().top
          done({ under: row < bar, up: (el => !!el && Number(getComputedStyle(el).opacity) > 0.5 && getComputedStyle(el).visibility !== 'hidden')(document.querySelector('[data-testid="qsticky-head"]'))   /* shown, not merely there (D1870) */ })
        })
      }))
      expect(seen.under, 'the scroll really sent the heading row under the top bar').toBe(true)
      expect(seen.up, 'the pinned copy is painted in that same frame, not a frame later').toBe(true)
      const back = await page.evaluate(() => new Promise<boolean>(done => {
        window.scrollTo(0, 0)
        requestAnimationFrame(() => done(!(el => !!el && Number(getComputedStyle(el).opacity) > 0.5 && getComputedStyle(el).visibility !== 'hidden')(document.querySelector('[data-testid="qsticky-head"]'))))
      }))
      expect(back, 'and let go in the frame the row comes back down').toBe(true)
    })
  }
  /* THE PINNED HEADING THE BROWSER SHOWS ITSELF — the build's loose ends (his D1870, 8 Nov 26): hidden, the always-mounted
     copy is out of the keys and of a screen reader; something above the table that grows with no scroll moves its turn-on
     point (the iPhone's Safari keeps the scroll — no scroll anchoring — so the test browser is made to). Red on the trial. */
  for (const size of [PHONE, { width: 1536, height: 864 }]) {
    test(`the Quals pinned heading: inert while hidden, and it follows a block above with no scroll, ${size.width} wide (D1870)`, async ({ page }) => {
      await page.setViewportSize(size)
      await login(page)
      await go(page, 'quals')
      await page.waitForSelector('#qtbl td.qname')
      await page.addStyleTag({ content: '* { overflow-anchor: none !important; }' })
      const st = () => page.evaluate(() => (() => {
        const el = document.querySelector<HTMLElement>('[data-testid="qsticky-head"]')
        if (!el) return null
        const cs = getComputedStyle(el)
        const row = (document.querySelector('#qtbl') as HTMLTableElement).tHead!.querySelector('th')!.getBoundingClientRect().top
        const bar = document.querySelector('.topbar')!.getBoundingClientRect().bottom
        return { inert: el.inert, shown: Number(cs.opacity) > 0.5 && cs.visibility !== 'hidden', under: row < bar - 0.5, anim: cs.animationName, shadow: cs.boxShadow }
      })())
      await expect.poll(async () => { const p = await st(); return p === null || (p.inert && !p.shown) }, { message: 'at rest the hidden copy is inert' }).toBe(true)
      const y = await page.evaluate(() => {
        const head = (document.querySelector('#qtbl') as HTMLTableElement).tHead!.getBoundingClientRect()
        return Math.round(window.scrollY + head.top - document.querySelector('.topbar')!.getBoundingClientRect().bottom + 30)
      })
      await page.evaluate(y => window.scrollTo(0, y), y)
      await expect.poll(async () => { const p = await st(); return !!p && p.shown && !p.inert }, { message: 'pinned, it can be reached' }).toBe(true)
      await page.evaluate(() => {
        const d = document.createElement('div'); d.id = '__above'; d.style.cssText = 'display:block;height:100px'
        document.querySelector('#page-quals')!.prepend(d)
      })
      await expect.poll(async () => (await st())?.under, { message: 'the block pushed the heading back below the bar' }).toBe(false)
      await expectPinned(page, 'qsticky-head', false, 'so the copy lets go, though the page did not scroll')
      await page.evaluate(() => document.getElementById('__above')!.remove())
      await expectPinned(page, 'qsticky-head', true, 'and pins again when the block goes')
    })
  }
  /* HIS RECORDING OF 8 NOV 26, 14:31 (chat 16): at the page's foot the iPhone's bounce carried the top bar off screen for a
     moment, and a re-measure in that moment put the pinned row up where the bar then stood — as the Leave War's test. */
  for (const size of [PHONE, { width: 1536, height: 864 }]) {
    test(`the Quals pinned heading keeps its place when re-measured while the top bar is carried off for a moment, ${size.width} wide (D1870)`, async ({ page }) => {
      await page.setViewportSize(size)
      await login(page)
      await go(page, 'quals')
      await page.waitForSelector('#qtbl td.qname')
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await expectPinned(page, 'qsticky-head', true, 'at the page’s foot the heading is pinned')
      await page.evaluate(() => { (document.querySelector('.topbar') as HTMLElement).style.transform = 'translateY(-90px)'; window.dispatchEvent(new Event('resize')) })
      await page.waitForTimeout(600)   // the page's own re-measure: two frames, then once more 300 ms later
      await page.evaluate(() => { (document.querySelector('.topbar') as HTMLElement).style.transform = '' })
      const gap = () => page.evaluate(() => Math.round(document.querySelector('[data-testid="qsticky-head"]')!.getBoundingClientRect().top - document.querySelector('.topbar')!.getBoundingClientRect().bottom))
      await expect.poll(gap, { message: 'the copy stands at the bar’s foot, not where the bar was carried' }).toBe(0)
      await expectPinned(page, 'qsticky-head', true, 'and it is shown')
    })
  }

  /* THE WALK OF 8 NOV 26 (walker L's scenario 22, the Leave War's test of the same name): after the screen changes width
     — a desktop window narrowed, a phone turned sideways and back — the copy must still wait for the heading to reach
     the bar, never show early because the browser worked out its point while the page was settling. */
  for (const size of [PHONE, { width: 1536, height: 864 }]) {
    test(`after the screen changes width the Quals pinned heading shows only once the heading reaches the bar, ${size.width} wide (D1870)`, async ({ page }) => {
      await page.setViewportSize(size)
      await login(page)
      await go(page, 'quals')
      await page.waitForSelector('#qtbl td.qname')
      const check = async (what: string) => {
        await page.waitForTimeout(900)   // the page's own re-measure: two frames, then once more 300 ms later
        const meet = await page.evaluate(() => { window.scrollTo(0, 0); const head = document.querySelector('#qtbl thead')!.getBoundingClientRect(); return Math.round(head.top - document.querySelector('.topbar')!.getBoundingClientRect().bottom) })
        await page.evaluate(y => window.scrollTo(0, y), meet - 30)
        await expectPinned(page, 'qsticky-head', false, `${what}: 30px before the heading meets the bar, no copy over the buttons`)
        await page.evaluate(y => window.scrollTo(0, y), meet + 5)
        await expectPinned(page, 'qsticky-head', true, `${what}: past it, the heading is pinned`)
      }
      const phone = size.width < 600
      await page.setViewportSize(phone ? { width: size.height, height: size.width } : { width: 420, height: size.height })
      await check(phone ? 'turned sideways' : 'made 420 wide')
      await page.setViewportSize(size)
      await check(phone ? 'turned back' : 'made wide again')
    })
  }

  /* REDUCE MOTION, AND A PAGE TOO SHORT TO SCROLL (his D1870 — Astra's scenarios 1 and 9), as the Leave War's: the copy
     stays on its step for a reader who asked for less motion, and with no scroll timeline (one man found) it stays hidden */
  for (const size of [PHONE, { width: 1536, height: 864 }]) {
    test(`the Quals pinned heading: with reduce motion on, hidden at rest and shown once pinned; never shown on a page too short to scroll, ${size.width} wide (D1870)`, async ({ page }) => {
      await page.setViewportSize(size)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await login(page)
      await go(page, 'quals')
      await page.waitForSelector('#qtbl td.qname')
      await expectPinned(page, 'qsticky-head', false, 'reduce motion, at rest: no copy over the buttons')
      await page.evaluate(() => window.scrollTo(0, 700))
      await expectPinned(page, 'qsticky-head', true, 'reduce motion, pinned')
      await page.evaluate(() => window.scrollTo(0, 0))
      await expectPinned(page, 'qsticky-head', false, 'reduce motion, back at the top')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.locator('#qFilter').fill('Saber')
      await expect(page.locator('#qtbl td.qname')).toHaveCount(1)
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'one man found: the page fits the screen').toBe(true)
      await expectPinned(page, 'qsticky-head', false, 'a page too short to scroll shows no copy')
    })
  }

  /* THE PINNED ROW IS MOVED BY THE BROWSER (owner D993, 18 Oct 26 — "Could u try to just fix the quals pinned header with
     the 120 frames fix"): where scroll-driven animations exist — Chromium, and his iPhone, where the Leave War's row
     already moves this way — the row's table is translated by the table's own scroll timeline and its scroller never
     scrolls, so no code of the page's runs per frame; its callsign heading is a still copy over the left. */
  test('phone: where the browser can, the Quals pinned row is moved by the browser, not by the page (D993)', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'quals')
    await page.waitForSelector('#qtbl td.qname')
    const can = await page.evaluate(() => CSS.supports('scroll-timeline: --x x') && CSS.supports('timeline-scope: --x'))
    test.skip(!can, 'this browser has no scroll-driven animations: the scroll listener carries the row, as before')
    await page.evaluate(() => window.scrollTo(0, 700))
    await expect(page.locator('[data-testid="qsticky-head"] .qfixed-anim')).toHaveCount(1)
    await page.evaluate(() => { (document.querySelector('.qwrap') as HTMLElement).scrollLeft = 300 })
    await page.waitForTimeout(200)
    const m = await page.evaluate(() => {
      const bar = document.querySelector('[data-testid="qsticky-head"]')!
      const anim = bar.querySelector('.qfixed-anim') as HTMLElement
      return {
        tx: new DOMMatrixReadOnly(getComputedStyle(anim).transform).m41,
        ownScroll: (bar.querySelector('.qfixed-scroll') as HTMLElement).scrollLeft,
        frozen: !!bar.querySelector('.qfixed-frozen th[data-sort="cs"]'),
      }
    })
    expect(Math.abs(m.tx + 300), 'the row is translated with the table').toBeLessThan(2)
    expect(m.ownScroll, 'its own scroller is not written').toBe(0)
    expect(m.frozen, 'the callsign heading is a still copy over the left').toBe(true)
  })

  /* A COLUMN WIDENED WHILE THE ROW IS PINNED (the D993 code read's F1): an undo of a remark, a change from elsewhere — the
     table's sideways range changes without a re-pin, and the browser's follow ran on the range measured at the pin, so
     every heading drifted. The table's size is watched and the row re-measured. The width is changed here straight in
     the table (the claim is the follow, not the control that widened it). */
  test('phone: a column widened while the Quals row is pinned leaves every pinned heading over its column', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'quals')
    await page.waitForSelector('#qtbl td.qname')
    await page.evaluate(() => window.scrollTo(0, 700))
    await expectPinned(page, 'qsticky-head', true)
    const grew = await page.evaluate(() => {
      const w = document.querySelector('.qwrap') as HTMLElement, before = w.scrollWidth - w.clientWidth
      /* a person's row (the first row is the group heading's) */
      const td = (document.querySelector('#qtbl td.qname') as HTMLElement).parentElement!.lastElementChild as HTMLElement
      td.textContent = 'a remark long enough to widen its column well past where it was before this test'
      /* scrolled to where the last sortable heading stands — not to the very end: the widened column (the last, with no
         heading to sort by) now fills a phone's width there, so no heading this test measures would be in view. Until
         [KEYBOARD-SCROLL] (19 Oct 26) the page's next repaint set the table's markup again and threw this widening away,
         which hid that; the table now keeps it, as it keeps a real change (QualsPage tableInner) */
      const last = [...document.querySelectorAll('#qtbl thead th[data-sort]')].pop() as HTMLElement
      w.scrollLeft = last.offsetLeft - w.clientWidth / 2
      return (w.scrollWidth - w.clientWidth) - before
    })
    expect(grew, 'the table really grew sideways').toBeGreaterThan(50)
    const measure = () => page.evaluate(() => {
      const bar = document.querySelector('[data-testid="qsticky-head"]')!, br = bar.getBoundingClientRect()
      let w = 0, n = 0
      for (const th of bar.querySelectorAll('.qfixed-scroll th[data-sort]')) {
        const k = th.getAttribute('data-sort'); if (k === 'cs') continue
        const real = document.querySelector('#qtbl thead th[data-sort="' + k + '"]'); if (!real) continue
        const a = th.getBoundingClientRect(); if (a.right < br.left + 120 || a.left > br.right) continue
        w = Math.max(w, Math.abs(a.left - real.getBoundingClientRect().left)); n++
      }
      return { w, n }
    })
    /* waited on what it needs (D87): the re-measure lands a frame after the widening */
    await expect.poll(async () => { const m = await measure(); return m.n > 0 && m.w < 2 }, { message: 'every pinned heading stands over its column again' }).toBe(true)
  })

  /* ONE COLUMN REFLOWED INSIDE A TABLE OF THE SAME WIDTH ([QUALS-PINNED-COLS-REFLOW], met by the D993 read, 18 Oct 26): on a
     desktop wider than the table's least width the table fills its box, so a column that grows takes its room from the
     others and the table's own width stays put — the watch on the table and its scroll box never fired, and each pinned
     heading kept the width measured at the pin, a few pixels off its column until the page was scrolled up and down. The
     real heading cells are watched too now. The width is changed here straight in a cell (the claim is the re-measure,
     not the control that widened it; the walk widens one through the page's own edit). */
  test('desktop: one column reflowed inside a table of the same width leaves every pinned heading over its column', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 730 })
    await login(page)
    await go(page, 'quals')
    await page.waitForSelector('#qtbl td.qname')
    await page.evaluate(() => window.scrollTo(0, 500))
    await expectPinned(page, 'qsticky-head', true)
    const before = await page.evaluate(() => {
      const t = document.querySelector('#qtbl') as HTMLElement, w = document.querySelector('.qwrap') as HTMLElement
      return { table: t.getBoundingClientRect().width, range: w.scrollWidth - w.clientWidth }
    })
    expect(before.range, 'the table fits its box: nothing to scroll sideways').toBeLessThan(1)
    /* the IMC column (a tick column) is given a long word: it grows, the columns beside it narrow, the table keeps its width */
    const moved = await page.evaluate(() => {
      const real = [...document.querySelectorAll('#qtbl thead tr:last-child > th')] as HTMLElement[]
      const was = real.map(th => th.getBoundingClientRect().width)
      const k = real.findIndex(th => th.getAttribute('data-sort') === 'imc')
      const row = (document.querySelector('#qtbl td.qname') as HTMLElement).parentElement!
      ;(row.children[k] as HTMLElement).textContent = 'a word long enough to widen this column'
      const now = real.map(th => th.getBoundingClientRect().width)
      return { k, grew: now[k] - was[k], table: (document.querySelector('#qtbl') as HTMLElement).getBoundingClientRect().width }
    })
    expect(moved.k, 'the IMC heading was found').toBeGreaterThan(0)
    expect(moved.grew, 'that column really grew').toBeGreaterThan(40)
    expect(Math.abs(moved.table - before.table), 'the table kept its width').toBeLessThan(1)
    const off = () => page.evaluate(() => {
      const real = [...document.querySelectorAll('#qtbl thead tr:last-child > th')] as HTMLElement[]
      const mir = [...document.querySelectorAll('[data-testid="qsticky-head"] .qfixed-scroll thead tr:last-child > th')] as HTMLElement[]
      if (!mir.length || mir.length !== real.length) return 999
      let w = 0
      real.forEach((th, i) => {
        const a = th.getBoundingClientRect(), b = mir[i].getBoundingClientRect()
        w = Math.max(w, Math.abs(a.left - b.left), Math.abs(a.width - b.width))
      })
      return w
    })
    /* waited on what it needs (D87): the re-measure lands a frame after the reflow; a second later it must still hold */
    await expect.poll(off, { message: 'every pinned heading stands over its reflowed column', timeout: 3000 }).toBeLessThan(1.5)
  })

  /* …AND THROUGH THE APP'S OWN DOORS, TWICE: the item's own case is an Undo (of a remark, a rename) — a change of the store,
     which draws the table again with new heading cells. The initials are typed long through Edit, Done, the row pinned,
     then Undo and Redo: each narrows or widens the INITIALS column inside a table of the same width, and each is a new
     table. The second proves the watch moved onto the cells the first redraw put in place. */
  test('desktop: an Undo and a Redo that reflow a Quals column leave every pinned heading over its column', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 730 })
    await login(page)
    await go(page, 'quals')
    await page.waitForSelector('#qtbl td.qname')
    /* a row in the middle of the screen with the page scrolled 500 down: the Undo lands on Quals with that row already in
       view, so the page does not move under the pinned row (the landing scrolls only a row out of sight) */
    await page.click('#qEdit')
    await page.evaluate(() => window.scrollTo(0, 500))
    const pid = await page.evaluate(() => {
      const mid = innerHeight / 2
      const rows = [...document.querySelectorAll('#qtbl input[data-init]')] as HTMLInputElement[]
      const r = rows.find(i => { const q = i.getBoundingClientRect(); return q.top > mid - 120 && q.bottom < mid + 120 })
      return r ? r.getAttribute('data-init') : null
    })
    expect(pid, 'a row stands in the middle of the screen').not.toBeNull()
    const box = page.locator(`#qtbl input[data-init="${pid}"]`)
    await box.fill('ABCDEFGHIJKL')
    await box.press('Enter')
    await page.click('#qSave')
    await expect(page.locator('#qtbl input[data-init]')).toHaveCount(0)
    const wide = await page.evaluate(() => (document.querySelector('#qtbl thead tr:last-child > th:nth-child(2)') as HTMLElement).getBoundingClientRect().width)
    await page.evaluate(() => window.scrollTo(0, 500))
    await expectPinned(page, 'qsticky-head', true)
    const rowTop = () => page.evaluate(id => (document.querySelector(`#qtbl td.qname[data-person="${id}"]`) as HTMLElement).getBoundingClientRect().top, pid)
    const top0 = await rowTop()
    expect(top0, 'the edited row is on screen below the pinned row').toBeGreaterThan(120)
    const off = () => page.evaluate(() => {
      const real = [...document.querySelectorAll('#qtbl thead tr:last-child > th')] as HTMLElement[]
      const mir = [...document.querySelectorAll('[data-testid="qsticky-head"] .qfixed-scroll thead tr:last-child > th')] as HTMLElement[]
      if (!mir.length || mir.length !== real.length) return 999
      let w = 0
      real.forEach((th, i) => {
        const a = th.getBoundingClientRect(), b = mir[i].getBoundingClientRect()
        w = Math.max(w, Math.abs(a.left - b.left), Math.abs(a.width - b.width))
      })
      return w
    })
    const initW = () => page.evaluate(() => (document.querySelector('#qtbl thead tr:last-child > th:nth-child(2)') as HTMLElement).getBoundingClientRect().width)
    await expect.poll(off, { message: 'pinned in step to start with' }).toBeLessThan(1.5)
    await page.click('#undoBtn')
    await expect.poll(initW, { message: 'the Undo narrowed the initials column' }).toBeLessThan(wide - 20)
    expect(Math.abs((await rowTop()) - top0), 'the Undo left the page where it was (no scroll re-pinned the row)').toBeLessThan(2)
    await expect.poll(off, { message: 'after the Undo every pinned heading stands over its column', timeout: 3000 }).toBeLessThan(1.5)
    await page.click('#redoBtn')
    await expect.poll(initW, { message: 'the Redo widened it again' }).toBeGreaterThan(wide - 2)
    expect(Math.abs((await rowTop()) - top0), 'the Redo left the page where it was').toBeLessThan(2)
    await expect.poll(off, { message: 'after the Redo every pinned heading stands over its column', timeout: 3000 }).toBeLessThan(1.5)
  })
})

/* QUALS' ONE ROW (owner D935, 16 Oct 26 — built as drawn; the design guide §3, "A page's controls are one row", D926):
   Enable editing (or Save changes and Edit quals while editing), Export and the filter stand in ONE row, every one of
   them 36 tall — the date box that did nothing is gone, and on a phone "Export to Excel" reads "Export" (its full words
   still its name for a screen reader) and the filter takes what is left of the row. The paragraph under the row is
   gone. Measured in each state an admin meets — not editing, editing, Edit quals on (its "✕ Edit quals" the widest) —
   at his phone's width, a narrow tablet's and a desktop's; nothing past the row's right edge, no sideways page scroll,
   and on a phone every button still answers a finger (44). */
/* AND (owner D937, 16 Oct 26 — "As recommended"; since D1128 the button reads "Done" on every width): on a phone "Save changes" read "Save" as Export does, so at the
   smallest phones (320) the filter keeps room to type while editing; and Quals opens at its top — the row in sight —
   however it is opened (the arrival test below). */
for (const [w, h] of [[320, 700], [390, 844], [600, 900], [1280, 800]]) test(`D935 D937 Quals at ${w}: one row at 36, in every editing state`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h })
  await login(page); await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
  await expect(page.locator('#qDate')).toHaveCount(0)
  await expect(page.locator('.qhelp')).toHaveCount(0)
  const exp = page.getByRole('button', { name: 'Export to Excel' })
  await expect(exp, 'its full words are still its name').toHaveCount(1)
  /* the words a person SEES — innerText still counts the full words kept for a screen reader, clipped to 1px */
  const seen = await exp.evaluate(b => [...b.children].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent).join(' ').trim())
  expect(seen, 'the words a person sees').toBe(w <= 480 ? 'Export' : 'Export to Excel')
  const row = () => page.evaluate(() => {
    const bar = document.querySelector('.qbar')!, br = bar.getBoundingClientRect()
    const els = [...bar.children].filter(e => (e as HTMLElement).offsetParent !== null && !e.classList.contains('grow')) as HTMLElement[]
    return {
      ids: els.map(e => e.id || e.className),
      hs: els.map(e => Math.round(e.getBoundingClientRect().height)),
      mids: els.map(e => { const r = e.getBoundingClientRect(); return Math.round(r.top + r.height / 2) }),
      past: els.filter(e => e.getBoundingClientRect().right > br.right + 0.5 || e.getBoundingClientRect().left < br.left - 0.5).map(e => e.id || e.className),
      filterW: Math.round(document.querySelector('.qbar .searchbox')!.getBoundingClientRect().width),
      sideways: document.documentElement.scrollWidth > innerWidth,
    }
  })
  const reach = (sel: string) => page.evaluate(sel => { const b = document.querySelector(sel)!, r = b.getBoundingClientRect(), x = r.left + r.width / 2; const at = (y: number) => { const h = document.elementFromPoint(x, y); return !!h && (h === b || b.contains(h)) }; let top = r.top + 1, bottom = r.bottom - 1; while (at(top - 1)) top--; while (at(bottom + 1)) bottom++; return Math.round(bottom - top) + 1 }, sel)
  const check = async (state: string, buttons: string[]) => {
    const m = await row()
    expect(m.ids, state + ': what stands in the row').toEqual([...buttons.map(b => b.slice(1)), 'searchbox'])
    for (const [i, hh] of m.hs.entries()) expect(hh, `${state}: ${m.ids[i]} at the row height`).toBe(36)
    expect(Math.max(...m.mids) - Math.min(...m.mids), state + ': one row').toBeLessThanOrEqual(1)
    expect(m.past, state + ': nothing past the row').toEqual([])
    expect(m.sideways, state + ': no sideways scroll').toBe(false)
    expect(m.filterW, state + ': the filter keeps room to type in').toBeGreaterThanOrEqual(56)
    if (w < 820) for (const b of buttons) expect(await reach(b), `${state}: ${b} answers a finger`).toBeGreaterThanOrEqual(44)
  }
  await check('not editing', ['#qEdit', '#qExport'])
  await page.locator('#qEdit').click(); await expect(page.locator('#qSave')).toBeVisible()
  await check('editing', ['#qSave', '#qEditQuals', '#qExport'])
  await page.locator('#qEditQuals').click(); await expect(page.locator('#qEditQuals')).toHaveText('✕ Edit quals')
  await check('Edit quals on', ['#qSave', '#qEditQuals', '#qExport'])
  /* D1128: "Done" on every width, Logic's word (D937's phone "Save" went with "Save changes") */
  await expect(page.locator('#qSave'), 'Done, as a person sees it').toHaveText('Done')
  await page.locator('#qEditQuals').click(); await page.locator('#qSave').click()
})

/* QUALS OPENS AT ITS TOP (owner D937, 16 Oct 26): the app keeps the window's scroll from page to page, and a phone's
   week opens scrolled to its day — so Quals used to arrive 120 px down, its row and the Viewing switch above the screen.
   It now arrives at its top, as the Inputs page does, the row's buttons in reach (on top at their middle). */
test('D937 a phone: arriving from a scrolled page shows Quals from its top, its row in reach', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page)
  await page.evaluate(() => window.scrollTo(0, 400))  /* window's: this file imports its own scrollTo helper */
  expect(await page.evaluate(() => window.scrollY), 'the week is scrolled, as a phone leaves it').toBeGreaterThan(50)
  await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  for (const sel of ['#qEdit', '#qExport', '#qFilter', '#qViewP']) {
    const onTop = await page.evaluate(sel => { const e = document.querySelector(sel)!, r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && (hit === e || e.contains(hit)) }, sel)
    expect(onTop, sel + ' is in reach').toBe(true)
  }
})

/* ONE LIFT, EVERY DRAG (owner, 6 Sep 26) — a quals COLUMN is a composite thing
   (a heading and one cell per person), so what is picked up wears the shared
   overlay frame instead of a class: ONE box, as wide as the heading and as tall
   as the table, never a hit-test target. It lives INSIDE `.qwrap`, in content
   coordinates, so it rides the sideways scroll with the column it is drawn
   round — which is why this drag is done on a SCROLLED table, where a frame
   placed in viewport pixels would sit a scroll's width off its column. On the
   drop the same frame flashes where the column ENDED UP, then clears itself.
   jsdom measures nothing (quals.test.tsx pins the choreography against stubbed
   rects), so the geometry can only be proved in a real browser. */
test('a dragged quals heading wears one frame down the table, and the column flashes where it lands', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 950 })
  await login(page)
  await go(page, 'quals')
  await page.waitForSelector('#qtbl td.qname')
  await page.click('#qEdit')                             // Enable editing
  await page.click('#qEditQuals')                        // EDIT QUALS: the headings become the columns
  await page.waitForSelector('#qtbl thead th[data-col]')
  const cols = () => page.$$eval('#qtbl thead th[data-col]', els => els.map(e => (e as HTMLElement).dataset.col!))
  const before = await cols()
  /* scrolled sideways on purpose (see the note above), then the two headings
     are chosen from what is actually reachable: one under the frozen callsign
     column, or half off the right edge, cannot be pressed by a finger either. */
  const pick = await page.evaluate(() => {
    const wrap = document.querySelector('.qwrap') as HTMLElement
    wrap.scrollLeft = 80
    const wr = wrap.getBoundingClientRect()
    const csW = (document.querySelector('#qtbl thead th[data-sort="cs"]') as HTMLElement).getBoundingClientRect().width
    const ths = [...document.querySelectorAll('#qtbl thead th[data-col]')] as HTMLElement[]
    const reachable = ths.filter(t => {
      const r = t.getBoundingClientRect()
      return r.left > wr.left + csW + 4 && r.right < wr.right - 4
    })
    return { scrolled: wrap.scrollLeft, n: reachable.length, from: reachable[0]?.dataset.col, to: reachable[reachable.length - 1]?.dataset.col }
  })
  expect(pick.scrolled, 'the table really is scrolled sideways under the frame').toBeGreaterThan(0)
  expect(pick.n, 'two headings clear of the frozen column and the right edge').toBeGreaterThan(1)
  const from = pick.from!, to = pick.to!
  const a = (await page.locator(`#qtbl thead th[data-col="${from}"]`).boundingBox())!
  const b = (await page.locator(`#qtbl thead th[data-col="${to}"]`).boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 })
  const mid = await page.evaluate((k) => {
    const frames = document.querySelectorAll('.qwrap .lift-frame.lift')
    const f = frames[0] as HTMLElement, fr = f.getBoundingClientRect()
    const th = document.querySelector(`#qtbl thead th[data-col="${k}"]`) as HTMLElement
    const tr = th.getBoundingClientRect(), tbl = document.getElementById('qtbl')!.getBoundingClientRect()
    /* the drag reads what is under the pointer; a frame that answered a
       hit-test would end every drag over its own box */
    const hit = document.elementFromPoint(tr.left + tr.width / 2, tr.top + tr.height / 2)
    return {
      n: frames.length, anywhere: document.querySelectorAll('.lift-frame.lift').length,
      dLeft: Math.abs(fr.left - tr.left), dW: Math.abs(fr.width - tr.width),
      dTop: Math.abs(fr.top - tbl.top), dH: Math.abs(fr.height - tbl.height),
      pe: getComputedStyle(f).pointerEvents, hitIsFrame: hit === f, inTable: !!f.closest('#qtbl'),
      dragging: th.classList.contains('qdragging'),
    }
  }, from)
  expect(mid.n, 'one box, in the scroller the table lives in').toBe(1)
  expect(mid.anywhere, 'and nothing else on the page wears one').toBe(1)
  expect(mid.dLeft, 'the frame stands over its column, scroll and all').toBeLessThan(1.01)
  expect(mid.dW).toBeLessThan(1.01)
  expect(mid.dTop, 'and runs the whole height of the table').toBeLessThan(1.01)
  expect(mid.dH).toBeLessThan(1.01)
  expect(mid.pe).toBe('none'); expect(mid.hitIsFrame).toBe(false)
  expect(mid.inTable, 'outside the table it wraps — it adds nothing to the grid').toBe(false)
  expect(mid.dragging, 'the heading keeps its own picked-up look').toBe(true)
  /* THE FROZEN COLUMN WINS (review, 7 Sep 26). This frame TRAVELS with the
     content, so a column scrolled far enough left slides its whole rectangle
     under the frozen callsign column — and it must go UNDER, exactly as the
     column's own cells do. Paint order in one stacking context is decided by
     z-index then DOM order, so the proof is those numbers as the BROWSER
     computes them, taken while a real overlap is on screen: the frame at the
     heading row's level (and after the table in DOM order, which is what keeps
     its ring over the picked-up heading), both frozen cells above it, and the
     wrap opening no stacking context of its own to change the arithmetic. */
  const tuck = await page.evaluate((k) => {
    const wrap = document.querySelector('.qwrap') as HTMLElement
    const th = document.querySelector(`#qtbl thead th[data-col="${k}"]`) as HTMLElement
    const cs = document.querySelector('#qtbl thead th[data-sort="cs"]') as HTMLElement
    const name = document.querySelector('#qtbl td.qname') as HTMLElement
    const f = document.querySelector('.qwrap .lift-frame.lift') as HTMLElement
    // slide the picked-up column until its leading edge is inside the frozen band
    const csw = cs.getBoundingClientRect().width
    wrap.scrollLeft = Math.min(wrap.scrollWidth - wrap.clientWidth,
      wrap.scrollLeft + (th.getBoundingClientRect().left - wrap.getBoundingClientRect().left) - csw / 2)
    const fr = f.getBoundingClientRect(), nr = name.getBoundingClientRect()
    const z = (el: Element) => getComputedStyle(el).zIndex
    const ws = getComputedStyle(wrap)
    const x = Math.max(fr.left, nr.left) + 2, y = nr.top + nr.height / 2
    const hit = document.elementFromPoint(x, y) as HTMLElement | null
    return {
      overlap: Math.round(Math.min(fr.right, nr.right) - Math.max(fr.left, nr.left)),
      frame: z(f), name: z(name), corner: z(cs), head: z(document.querySelector('#qtbl thead th[data-col]')!),
      afterTable: f.previousElementSibling?.id === 'qtbl',
      wrapZ: ws.zIndex, wrapTf: ws.transform, wrapFilter: ws.filter, wrapIsolation: ws.isolation, wrapOpacity: ws.opacity,
      hitInName: !!hit?.closest('td.qname'), hitIsFrame: hit === f,
    }
  }, from)
  expect(tuck.overlap, 'the picked-up column really is under the frozen callsign column now').toBeGreaterThan(8)
  expect(Number(tuck.frame), 'the frame is at the heading row\'s level…').toBe(Number(tuck.head))
  expect(tuck.afterTable, '…and after the table, so DOM order still paints its ring over the heading').toBe(true)
  expect(Number(tuck.frame), 'and UNDER the frozen callsign cells, which cover it as they cover the column')
    .toBeLessThan(Number(tuck.name))
  expect(Number(tuck.frame)).toBeLessThan(Number(tuck.corner))
  expect([tuck.wrapZ, tuck.wrapTf, tuck.wrapFilter, tuck.wrapIsolation, tuck.wrapOpacity],
    'the wrap opens no stacking context, so those numbers are compared to each other')
    .toEqual(['auto', 'none', 'none', 'auto', '1'])
  expect(tuck.hitInName, 'and the frozen cell is what answers a press in the overlap').toBe(true)
  expect(tuck.hitIsFrame).toBe(false)
  await page.evaluate(() => { (document.querySelector('.qwrap') as HTMLElement).scrollLeft = 80 })
  await watchLanding(page, '.qwrap .lift-frame')
  /* the landing frame's geometry, captured AT the sighting rather than read
     after it: the flash is 600ms long and a round trip through waitForFunction
     spends some of that — a read taken afterwards is a race nobody needs. */
  await page.evaluate((k) => {
    const w = window as any
    w.__qland = null
    const look = () => {
      if (w.__qland) return
      const f = document.querySelector('.qwrap .lift-frame.lift-land') as HTMLElement | null
      const th = document.querySelector(`#qtbl thead th[data-col="${k}"]`)
      if (!f || !th) return
      const fr = f.getBoundingClientRect(), tr = th.getBoundingClientRect()
      w.__qland = { dLeft: Math.abs(fr.left - tr.left), dW: Math.abs(fr.width - tr.width),
        n: document.querySelectorAll('.lift-frame.lift-land').length }
    }
    w.__qlandObs = new MutationObserver(look)
    w.__qlandObs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
  }, from)
  await page.mouse.up()
  await landedOnce(page, 'the quals column that was dropped flashes where it ended up')
  const land = await page.evaluate(() => { const w = window as any; w.__qlandObs.disconnect(); return w.__qland })
  expect(land, 'the flash was measured while it stood').toBeTruthy()
  expect(land.n, 'one flash, and it is the frame').toBe(1)
  expect(land.dLeft, 'over the column where it ENDED UP, not where it was picked up').toBeLessThan(1.01)
  expect(land.dW).toBeLessThan(1.01)
  expect(await cols(), 'and the column really moved').not.toEqual(before)
  await expect(page.locator('.qwrap .lift-frame.lift'), 'the picked-up box is gone on release').toHaveCount(0)
  await expect(page.locator('.qwrap .lift-frame.lift-land'), 'the flash clears itself').toHaveCount(0, { timeout: 1500 })
})

test.describe('the collapsible legend', () => {
  test('phone: the legend is closed by default and opens on click', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    await page.waitForSelector('#eLegendBox summary.legend-sum')
    const closed = await page.evaluate(() => (document.querySelector('#eLegend') as HTMLElement).offsetHeight)
    expect(closed, 'the key is hidden until asked for').toBe(0)
    await page.click('#eLegendBox summary.legend-sum')
    await page.waitForTimeout(150)
    const open = await page.evaluate(() => (document.querySelector('#eLegend') as HTMLElement).offsetHeight)
    expect(open, 'clicking the summary reveals the key').toBeGreaterThan(0)
  })

  /* D2081, D2082 (16 Nov 26): on his iPhone (402 wide) the parked AIRCREW tab, 30px at the screen's right edge, covered
     the last letters of "misses sim debrief". On a phone the open Legend keeps a 44px strip at its right — the tab and a
     14px gap — so no flag runs under it; the desktop's Legend and View-only Sched's are left as they were. */
  test('phone: the open Legend leaves a strip for the parked AIRCREW tab; desktop and View-only unchanged', async ({ page }) => {
    await page.setViewportSize({ width: 402, height: 874 })
    await login(page)
    await go(page, 'editsched')
    await page.click('#eLegendBox summary.legend-sum')
    await page.waitForTimeout(150)
    const m = await page.evaluate(() => {
      const lg = document.querySelector('#eLegend') as HTMLElement
      const tab = (document.querySelector('.edit-board .eroster') as HTMLElement).getBoundingClientRect()
      const rights = [...lg.querySelectorAll(':scope > span')].map(s => s.getBoundingClientRect().right)
      return { pad: getComputedStyle(lg).paddingRight, maxRight: Math.max(...rights), tabLeft: Math.max(tab.left, innerWidth - 30), w: innerWidth }
    })
    expect(m.pad, 'the strip').toBe('44px')
    expect(m.maxRight, 'no flag runs under the parked tab').toBeLessThanOrEqual(m.tabLeft - 14 + 0.5)
    await go(page, 'viewsched')
    await page.click('#vLegendBox summary.legend-sum')
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('#vLegend') as HTMLElement).paddingRight),
      'View-only Sched has no AIRCREW tab: its Legend keeps its own padding').toBe('20px')
    await page.setViewportSize({ width: 1536, height: 864 })
    await go(page, 'editsched')
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('#eLegend') as HTMLElement).paddingRight),
      'the desktop Legend keeps its own padding').toBe('20px')
  })
})

/* THE FLYING LINE'S BOXES SIT ON ONE BASELINE ON A PHONE (owner, 16 Aug 26 —
   "make the boxes aligned … every box lowers to cater for the brief blue
   timing"). The B cell stacks the blue suggested brief time above its input,
   and on a phone the seat pucks drop to their own row, so this first row's
   height is set by that taller B cell. A centred row floated CS/MSN/TO/LD half
   a line above the brief box; the fix bottom-aligns the five boxes so they
   share one line, the blue time taking the freed space directly above the
   brief box. jsdom cannot see it — the alignment only exists once the
   stylesheet lays the grid out. */
test('the flying line keeps its five boxes on one baseline on a phone', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(1))
  /* since D1028 / D1030 (19 Oct 26) the suggested brief sits faint INSIDE its empty box (its placeholder), and since
     D1026 / D1029 R stacks over B and TO over LD: CS, MSN, B and LD share the row's bottom edge, R and TO sit above */
  await page.waitForSelector('#schedBoard .sb-line input.sugbox[data-bfld$=".br"]')

  const m = await page.evaluate(() => {
    const line = [...document.querySelectorAll('#schedBoard .sb-line')]
      .find(l => l.querySelector('input.sugbox[data-bfld$=".br"]'))
    if (!line) return null
    const bottom = (el: Element | null) => el ? el.getBoundingClientRect().bottom : NaN
    const box = (k: string) => line.querySelector(`[data-bfld$=".${k}"]`)
    const cs = line.querySelector('.lin'), msn = line.querySelector('.msn')
    const bots = [cs, msn, box('br'), box('ld')].map(bottom)
    return {
      spread: Math.max(...bots) - Math.min(...bots),
      briefBottom: bottom(box('br')),
      rBottom: bottom(box('rl')), toBottom: bottom(box('to')), ldBottom: bottom(box('ld')),
      noLineAbove: !line.querySelector('.bsug'),
    }
  })
  test.skip(!m, 'no blank-brief line on the seed board')

  /* every box of the lower row shares one bottom edge (sub-pixel rounding only) */
  expect(m!.spread, 'CS, MSN, B and LD sit on one baseline').toBeLessThan(1.5)
  /* R and TO ride above B and LD; no suggestion on a line of its own */
  expect(m!.rBottom, 'R rides above B').toBeLessThan(m!.briefBottom - 4)
  expect(m!.toBottom, 'TO rides above LD').toBeLessThan(m!.ldBottom - 4)
  expect(m!.noLineAbove).toBe(true)
})

/* NOTHING ON THE BOARD HIDES UNDER THE PARKED AIRCREW TAB (owner, 16 Aug 26).
   The parked aircrew drawer is a ~30px sliver pinned over the right edge in a
   ~55vh band; an 18px gutter only kept it off the input tap-zone, so panel
   headers, the +Note/+Item buttons and the sign-off summary still slid under
   the blue tab. A 30px right gutter on the three scroller children clears it.
   jsdom cannot see it — the tab is positioned and the gutter is a phone rule. */
test('the phone board clears its parked aircrew tab', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#schedBoard .sb-line')
  await page.waitForTimeout(300)

  const m = await page.evaluate(() => {
    const tab = document.querySelector('#rosTab')!.getBoundingClientRect()
    let maxRight = 0
    // the full-width chrome the tab used to cover: panel headers, row/section
    // buttons, and everything in the sign-off and checks strips
    const sel = '#schedBoard .sb-ph, #schedBoard .mbtn, #schedBoard .sb-sign *, #schedBoard .sb-warn *'
    for (const e of document.querySelectorAll(sel)) {
      const b = e.getBoundingClientRect()
      if (b.width > 0 && b.top < tab.bottom && b.bottom > tab.top) maxRight = Math.max(maxRight, b.right)
    }
    return { tabLeft: Math.round(tab.left), contentRight: Math.round(maxRight) }
  })
  /* no board chrome reaches past the tab's left edge (sub-pixel slack only) */
  expect(m.contentRight, 'board content stops at or before the aircrew tab').toBeLessThanOrEqual(m.tabLeft + 1)
})

/* ---- the board's remarks boxes: aligned, and they grow (owner, 20 Aug 26) ----

   TWO asks in one screenshot. He ringed the dead strip between a duty row's
   puck stack and its Rmks box and asked for the box to "follow where the red
   line is drawn … aligned with where the live flights remarks extend to", for
   every panel EXCEPT Common Programme. And then: "if the text overflows, the
   text box will grow vertically. Apply this to all text box as well."

   Both are invisible to Vitest — jsdom reports every rect 0x0, so it can prove
   which element was emitted and nothing about where it sits or how tall it got.
   These are the measurements. */
test('the phone board: duty/sim/ground AND Common Programme remarks align with the flying line', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#schedBoard .sb-line')
  await page.waitForTimeout(300)

  const m = await page.evaluate(() => {
    const L = (e: Element) => Math.round(e.getBoundingClientRect().left)
    const W = (e: Element) => Math.round(e.getBoundingClientRect().width)
    const fly = document.querySelector('#sbBoard .sb-line .nts')!
    const c6r = [...document.querySelectorAll('#sbBoard .sb-arow.c6r .rmkin')]
    const prog = [...document.querySelectorAll('#sbBoard .sb-panel.prog .sb-arow.c6r .rmkin')]
    return {
      flyLeft: L(fly), flyWidth: W(fly),
      c6rCount: c6r.length,
      c6rLefts: [...new Set(c6r.map(L))],
      c6rWidths: [...new Set(c6r.map(W))],
      progCount: prog.length,
      progLefts: [...new Set(prog.map(L))],
      progWidths: [...new Set(prog.map(W))],
    }
  })

  expect(m.c6rCount, 'the day draws duty/sim/ground rows').toBeGreaterThan(0)
  /* ONE left edge across every c6r panel, and it is the flying line's */
  expect(m.c6rLefts, 'every remarks box starts at one x').toHaveLength(1)
  expect(m.c6rLefts[0], 'and that x is the flying line\'s remarks box').toBe(m.flyLeft)
  expect(m.c6rWidths[0], 'same width, so the right edges agree too').toBe(m.flyWidth)

  /* Common Programme now rides the SAME c6r grid (owner, 22 Aug 26 — reversed
     the earlier "all except common programme"), so its remarks box aligns with
     the flying line exactly like the duty/sim/ground rows do. */
  expect(m.progCount, 'the Common Programme draws its rows').toBeGreaterThan(0)
  expect(m.progLefts, 'its remarks all start at one x too').toHaveLength(1)
  expect(m.progLefts[0], 'and that x is the flying line\'s').toBe(m.flyLeft)
  expect(m.progWidths[0], 'same width as the flying line\'s box').toBe(m.flyWidth)
})

test('the phone board: a long remark grows its box instead of scrolling inside it', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page)
  await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#schedBoard .sb-line')
  await page.waitForTimeout(300)

  const box = page.locator('#sbBoard .sb-panel.duty .sb-arow.c6r .rmkin').first()
  await box.scrollIntoViewIfNeeded()
  const rest = await box.evaluate(e => Math.round(e.getBoundingClientRect().height))

  await box.fill('SDO swapped with Bane who has the PHA at 1700 and Pike covers the last hour of it')
  const grown = await box.evaluate((e: any) => ({
    h: Math.round(e.getBoundingClientRect().height),
    hidden: e.scrollHeight - e.clientHeight,
  }))
  expect(grown.h, 'the box got taller').toBeGreaterThan(rest)
  expect(grown.hidden, 'and no text is hidden behind an inner scroll').toBeLessThanOrEqual(1)

  /* ONE unbroken word longer than the box — the overflow case HANDOFF has
     carried as open since 12 Aug 26. overflow-wrap:anywhere is what stops it
     running out of the row rather than breaking. */
  await box.fill('X'.repeat(120))
  const long = await box.evaluate((e: any) => {
    const r = e.getBoundingClientRect(), row = e.closest('.sb-arow').getBoundingClientRect()
    return { spills: r.right > row.right + 1, scrolls: e.scrollWidth > e.clientWidth + 1 }
  })
  expect(long.spills, 'a long unbroken word does not push the box out of its row').toBe(false)
  expect(long.scrolls, 'and it breaks rather than scrolling sideways').toBe(false)

  /* the time cells beside it are deliberately NOT textareas — nothing in
     `0715` wraps, and the guard rails already refuse a non-time */
  const tags = await page.evaluate(() =>
    [...new Set([...document.querySelectorAll('#sbBoard .atm, #sbBoard .sb-line .tm')].map(e => e.tagName))])
  expect(tags, 'every time cell is still a one-line input').toEqual(['INPUT'])
})

/* THE INSIGHTS BARS ACTUALLY DRAW (20 Aug 26). `.ibar .fill` is a <span>
   carrying `height:100%` and an inline `width:N%` — and a span is
   `display:inline`, where neither applies. It measured 0x0: the flying-load
   bars had been drawing an empty track since they shipped, and the work-hours
   section added the same day would have shipped just as blank. jsdom cannot
   see this — it reports EVERY rect as 0x0, so a unit test cannot tell a bar
   that draws from one that does not. This is the only gate that can.

   Pinned as a proportion, not a pixel count: the longest row is a full track
   and a shorter one is strictly shorter, which is what makes it a BAR CHART
   rather than a row of identical blocks. */
test('the Insights bars draw, and their lengths mean something', async ({ page }) => {
  await login(page)
  await page.click('#insightBtn')
  await page.waitForSelector('#insightBody .ibar')

  const m = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('#insightBody .ibar')].map(r => ({
      track: r.querySelector('.track')!.getBoundingClientRect().width,
      fill: r.querySelector('.fill')!.getBoundingClientRect().width,
      fillH: r.querySelector('.fill')!.getBoundingClientRect().height,
      v: r.querySelector('.v') as HTMLElement,
    }))
    return {
      n: rows.length,
      first: { track: rows[0].track, fill: rows[0].fill, h: rows[0].fillH },
      ratios: rows.map(r => r.fill / r.track),
      /* a value that does not fit its cell is a number the reader cannot
         trust — "25h35" is what widened it from 22px */
      clipped: rows.filter(r => r.v.scrollWidth > r.v.getBoundingClientRect().width + 0.5).length,
      headings: [...document.querySelectorAll('#insightBody .isec-h')].map(h => h.textContent || ''),
    }
  })

  expect(m.n, 'the panel drew bars at all').toBeGreaterThan(5)
  expect(m.first.h, 'the fill has height — a display:inline span has none').toBeGreaterThan(6)
  expect(m.first.fill, 'the longest row fills its track').toBeGreaterThan(m.first.track * 0.9)
  expect(Math.min(...m.ratios), 'and a shorter row is genuinely shorter').toBeLessThan(0.95)
  expect(m.clipped, 'no value is clipped by its own cell').toBe(0)
  expect(m.headings.some(h => h.startsWith('Work hours')), 'the work-hours section is there').toBe(true)
})

/* The desktop checks panel is resizable against the roster (owner, Aug 26 —
   "move the border to reduce the amount of warning shown. Vice versa"). jsdom
   cannot see the drag change a height; only a real browser can. The grip is a
   no-op until dragged (default 38% content-sizing), so the rest of the board's
   geometry is unaffected — this pins that dragging it actually grows the panel. */
test('the desktop checks panel resizes by its grip', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await login(page); await go(page, 'editsched')
  await page.evaluate(() => (window as any).openScheduler(0))
  await page.waitForSelector('#schedBoard .sb-line')
  const grip = page.locator('#schedBoard .sb-wsplit')
  await expect(grip).toBeVisible()
  const before = (await page.locator('#schedBoard .sb-warn').boundingBox())!.height
  /* the DOM is up before the pointer wiring (wireWarnSplit runs in a React
     effect a beat after the board paints), so under parallel-worker load a
     single immediate drag can land on a grip nobody is listening to yet —
     the drag is retried, the ASSERTION is not softened */
  let after = before
  for (let tries = 0; tries < 3 && after <= before + 40; tries++) {
    const box = (await grip.boundingBox())!
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    await page.mouse.move(cx, cy + 90, { steps: 10 })
    await page.mouse.up()
    after = (await page.locator('#schedBoard .sb-warn').boundingBox())!.height
    if (after <= before + 40) await page.waitForTimeout(250)
  }
  expect(after, 'dragging the grip down grows the checks panel').toBeGreaterThan(before + 40)
})

/* ON A PHONE THE INPUTS LIST IS THE INPUT CARD UNDER A HEADING A DAY (owner D718, D723 — 10 Oct 26; ui/InputCard.tsx).
   RESTATED that day: this test used to pin the table-as-cards of 22 Aug 26 ("align the reason, then the date… below
   the callsign u can put the remarks") — every type chip at one x, every date at one x, the remarks under the
   callsign. The card he approved has no chip and no date of its own (the heading says the day), so what lines up down
   the list now is what a browser alone can say of THIS card: every card as wide as the list, every hours corner ending
   at the same x, the kind on the name's own line, the words under the top line from the card's left edge — and no
   table, no pencil, no cross. (The SANS chip's phone short form, pinned here too, went with the chip: SANS
   availability left the list with D620, and a card carries no chip.) */
test('the phone Inputs list is the input card under a heading a day — the hours line up, the words sit under the top line', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page); await go(page, 'inputs')
  await page.click('#inListBtn') // D580: these assertions concern the secondary List.
  /* the default today→two-weeks window is EMPTY on the demo data by design
     (owner, 12 Aug 26 — do not "fix" it): All dates is the way to rows,
     exactly as a user is told by the empty state */
  await page.click('#inRangeBtn')
  await page.click('#inRangeAll')
  await page.waitForSelector('#inList [data-testid^="inl-row-"]')
  const m = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('#inList [data-testid^="inl-row-"]')] as HTMLElement[]
    const box = (el: Element) => el.getBoundingClientRect()
    const heads = [...document.querySelectorAll('#inList [data-testid="inl-day"]')] as HTMLElement[]
    const withWords = cards.find(c => c.querySelector('.icard-words'))
    let below: any = null
    if (withWords) {
      const top = box(withWords.querySelector('.icard-top')!), words = box(withWords.querySelector('.icard-words')!), sq = box(withWords.querySelector('.icard-sq')!)
      below = { topBottom: top.bottom, wordsTop: words.top, wordsLeft: words.left, sqLeft: sq.left }
    }
    return {
      n: cards.length, table: !!document.querySelector('#intbl'),
      old: document.querySelectorAll('#inList [data-edit], #inList [data-inx], #inList .rmx, #inList .roil').length,
      left: cards.map(c => box(c).left), right: cards.map(c => box(c).right),
      hrsRight: cards.map(c => box(c.querySelector('.icard-hrs')!).right),
      kindOnNameLine: cards.filter(c => !c.querySelector('.icard-who')!.textContent!.includes(',')).every(c => Math.abs(box(c.querySelector('.icard-kind')!).bottom - box(c.querySelector('.icard-who')!).bottom) < 6),
      heads: heads.length, headFirst: heads.length ? heads[0].compareDocumentPosition(cards[0]) & Node.DOCUMENT_POSITION_FOLLOWING : 0,
      scrollX: document.documentElement.scrollWidth > window.innerWidth, below,
    }
  })
  expect(m.table, 'no table on a phone').toBe(false)
  expect(m.old, 'no pencil, no cross, no OIL chip on a card').toBe(0)
  expect(m.n, 'enough cards on screen to prove alignment').toBeGreaterThan(3)
  expect(m.heads, 'a heading a day').toBeGreaterThan(1)
  expect(m.headFirst, 'the first heading stands above the first card').toBeTruthy()
  for (const x of m.left) expect(Math.abs(x - m.left[0]), 'every card starts at the same x').toBeLessThan(1.5)
  for (const x of m.right) expect(Math.abs(x - m.right[0]), 'every card ends at the same x').toBeLessThan(1.5)
  for (const x of m.hrsRight) expect(Math.abs(x - m.hrsRight[0]), 'every hours corner ends at the same x').toBeLessThan(1.5)
  expect(m.kindOnNameLine, 'the kind stands on the name’s own line').toBe(true)
  expect(m.scrollX, 'nothing runs off sideways').toBe(false)
  expect(m.below, 'a card carrying a title or a remark exists in the demo data').toBeTruthy()
  expect(m.below.wordsTop, 'the words sit below the top line').toBeGreaterThanOrEqual(m.below.topBottom - 0.5)
  expect(Math.abs(m.below.wordsLeft - m.below.sqLeft), 'and start at the card’s left edge, under the colour square').toBeLessThan(1.5)
})

/* --------------------------------------------------------------------------
   THE INPUTS MONTH CALENDAR (owner ask, 22 Aug 26). jsdom pins the grid's
   COUNT (7 columns of cells in the markup) but not its geometry — only a
   real layout engine can prove the columns come out equal, that the overlay
   really fills the viewport, and that a chip never paints outside its own
   day cell. The phone check also pins the owner-approved compact form:
   chips are bare colour bars, not text. */
test.describe('the Inputs month calendar', () => {
  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESK]] as const) {
    test(`fills the Inputs workspace with 7 equal columns, chips inside their cells, on ${name}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await login(page)
      await go(page, 'inputs')
      await page.click('#inCalBtn')
      await page.waitForSelector('#inpCal')

      /* D580: the main calendar fills Inputs while app navigation stays reachable. RE-POINTED (step 5, 8 Oct 26): the
         month is no longer a fixed-height box (owner D664 — never a box scrolled inside the page; its height is pinned
         in e2e/inputs-calendar.spec.ts at three phone heights), and an input is a BAR across its days (D626), so "a
         chip inside its day cell" became "a bar inside its week, over its own dates". */
      const box = await page.evaluate(() => {
        const r = document.getElementById('inpCal')!.getBoundingClientRect()
        const parent=document.querySelector('.inputs-workspace')!, pr=parent.getBoundingClientRect(), cs=getComputedStyle(parent)
        return { x: r.x, y: r.y, w: r.width, inner: pr.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight) }
      })
      expect(box.x).toBeGreaterThanOrEqual(0); expect(box.y).toBeGreaterThan(0)
      expect(Math.abs(box.w - box.inner), 'the month is as wide as the page allows').toBeLessThan(2)
      await expect(page.locator('#inMemberMode')).toBeVisible()

      /* seven equal columns — the first WEEK's dates, blanks included — and no horizontal spill */
      const cols = await page.evaluate(() => {
        const cells = [...document.querySelectorAll('.ib-week:first-child .ib-cells > *')]
        const ws = cells.map(el => +el.getBoundingClientRect().width.toFixed(1))
        const right = Math.max(...[...document.querySelectorAll('.ib-cells > *')].map(el => el.getBoundingClientRect().right))
        return { n: cells.length, ws, right, iw: innerWidth, pageW: document.documentElement.scrollWidth }
      })
      expect(cols.n).toBe(7)
      for (const w of cols.ws) expect(Math.abs(w - cols.ws[0]), 'columns are equal within a px').toBeLessThan(1.5)
      expect(cols.right, 'the grid never scrolls the page sideways').toBeLessThanOrEqual(cols.iw + 0.5)
      expect(cols.pageW).toBeLessThanOrEqual(cols.iw)

      /* step to the seeded demo month (July 2026) — bounded, not hardcoded:
         the seed month follows the real clock, so walk ‹ until the title
         reads out, and fail loudly if two years of clicks never find it */
      const want = name === 'phone' ? 'Jul 2026' : 'July 2026'      // a phone prints the month's first three letters
      for (let i = 0; i < 24; i++) {
        if ((await page.locator('.ic-mon').textContent()) === want) break
        await page.click('#icPrev')
      }
      expect(await page.locator('.ic-mon').textContent()).toBe(want)
      await page.waitForSelector('.ib-bar')

      /* every bar paints inside its own week, between the week's first and last date — the one geometric promise
         the month view rests on (which dates it covers is pinned bar by bar in e2e/inputs-calendar.spec.ts) */
      const stray = await page.evaluate(() => {
        const bad: any[] = []
        for (const bar of document.querySelectorAll('.ib-bar')) {
          const w = bar.closest('.ib-week')!.getBoundingClientRect(), r = bar.getBoundingClientRect()
          if (r.left < w.left - 0.5 || r.right > w.right + 0.5 || r.top < w.top - 0.5 || r.bottom > w.bottom + 0.5)
            bad.push({ bar: bar.textContent, r: { l: r.left, r: r.right, t: r.top, b: r.bottom }, week: { l: w.left, r: w.right, t: w.top, b: w.bottom } })
        }
        return bad.slice(0, 4)
      })
      expect(stray, 'no bar paints outside its week').toEqual([])

      if (name === 'phone') {
        /* the owner-approved phone form (D653): THIN bars, so more show in a day — and each still says its callsign */
        const bars = await page.evaluate(() => [...document.querySelectorAll('.ib-bar')]
          .map(el => ({ h: +el.getBoundingClientRect().height.toFixed(1), t: (el.textContent || '').trim() })))
        expect(bars.length).toBeGreaterThan(0)
        for (const v of bars) { expect(v.h, 'phone bars are thin').toBeLessThanOrEqual(16); expect(v.t.length, 'a bar says who').toBeGreaterThan(0) }
      }
      await page.click('#inListBtn')
    })
  }
})

/* The phone day-head is TWO FIXED ROWS whatever the title says (owner,
   25 Aug 26 — "Because of the word today, the layout is not the same
   between these … keep it similar"). The head used to be one wrapping flex
   row, so the extra width of "· Today" moved the 4x4 badge and the publish
   cluster to different rows on different days. Pinned: every control sits
   at the same offset within the head on the Today day and any other day.
   The stylesheet's ordered break — and
   the reason this is an e2e pin: the fix first landed inside the WRONG
   media block (the desktop one) and no unit test can see a media query.
   The two control spans (.dhtpl/.dstat) are display:contents on phone (owner,
   26 Aug 26 — compress the cluster into two rows), so they carry no box of
   their own: the controls are measured through their pills (a Templates
   button, the publish control), not the vanished span wrappers. */
test.describe('the day-head lays out the same on every day', () => {
  test('phone: Today does not move the controls; desktop: fixed places on two rows', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page)
    await go(page, 'editsched')
    const today = await page.locator('#page-editsched .day.today[data-day]').count()
    expect(today, 'the demo week carries a Today day — the case under test').toBeGreaterThan(0)
    const head = (di: number) => page.evaluate(di => {
      const h = document.querySelector(`#page-editsched .day[data-day="${di}"] .day-head`)!
      const hb = h.getBoundingClientRect()
      const at = (sel: string) => {
        const el = h.querySelector(sel)
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { top: Math.round(r.top - hb.top), left: Math.round(r.left - hb.left) }
      }
      return { badge: at('.badge'), tpl: at('.dhtpl .dhbtn'), stat: at('.dstat .dbeak'), h: Math.round(hb.height) }
    }, di)
    const mon = await head(0), tue = await head(1)
    expect(mon, 'Monday (Today) and Tuesday heads are geometrically identical').toEqual(tue)
    expect(mon.badge!.top, 'the 4x4 badge holds row one').toBeLessThan(30)
    expect(mon.tpl!.top, 'Templates/Drafts hold row two').toBeGreaterThan(30)
    await page.setViewportSize(DESK)
    await page.waitForTimeout(400)
    // D3498 puts Templates and Publish on a fixed second row below the badge on desktop.
    const wide = await head(0)
    expect(wide, 'Today does not move the desktop controls').toEqual(await head(1))
    expect(wide.badge!.top, 'the badge holds row one').toBeLessThan(30)
    expect(wide.tpl!.top, 'Templates holds row two').toBeGreaterThan(30)
    expect(Math.abs(wide.stat!.top - wide.tpl!.top), 'Publish shares the buttons row').toBeLessThanOrEqual(4)
    expect(wide.stat!.left, 'Publish stands to the right of Templates').toBeGreaterThan(wide.tpl!.left)
  })
})

/* The motion set (owner, 25 Aug 26 — critique follow-up, approved scope
   "only do the motion"): pages fade in (pagein), the board slides up
   (boardup), and BOTH go instant under reduced motion via the blanket
   `*{animation:none!important}` rule. Pinned in a real browser because
   jsdom computes no styles: this is the only gate that can prove the
   animations exist AND that the reduced-motion switch really reaches them. */
test.describe('the motion set, and its reduced-motion off-switch', () => {
  test('pages and the board animate; reduced motion computes none', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    const anim = (sel: string) => page.evaluate(s => getComputedStyle(document.querySelector(s)!).animationName, sel)
    expect(await anim('#page-viewsched'), 'the shown page carries its fade').toBe('pagein')
    await go(page, 'editsched')
    await page.click('#page-editsched .day[data-day="0"] .dt.sb-open')
    await page.waitForSelector('#schedBoard:not([hidden])')
    expect(await anim('#schedBoard'), 'the open board carries its rise').toBe('boardup')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(await anim('#page-editsched'), 'reduced motion silences the page fade').toBe('none')
    expect(await anim('#schedBoard'), 'reduced motion silences the board rise').toBe('none')
    await page.emulateMedia({ reducedMotion: null })
  })
})

/* THE MOUSE DRAG NEVER STARTS A NATIVE DRAG (owner, 3 Sep 26 — the white box
   under a dragged puck survived two drag-image fixes on the MINDEF secured
   browser; its photo showed our page-drawn ghost and the browser's own white
   snapshot side by side, so that browser ignores setDragImage and the only
   drag that cannot draw a white box is one the browser never starts). A real
   Chromium mouse drag here must arm drag.ts's pointer machine — the puck
   ghost riding the true cursor, the grabbing cursor on — with ZERO native
   drag events fired, and the drop must still land through applyDrop. Pinned
   in a real browser because jsdom cannot start a native drag at all. */
test.describe('a mouse drag of a puck runs on the pointer machine, not the native drag', () => {
  test('ghost tracks the cursor, no dragstart/dragover fires, the drop lands', async ({ page }) => {
    await page.setViewportSize(DESK)
    await login(page)
    await go(page, 'editsched')
    await page.waitForSelector('#eRoster .rpuck[data-person]')
    /* 4th cut (3 Sep 26): nothing on the page is `draggable` — the MINDEF
       secured browser starts its own drag of any draggable="true" element
       without asking the page, so the marker is data-drag and the attribute
       must never come back on any surface */
    expect(await page.evaluate(() => document.querySelectorAll('[draggable="true"]').length), 'nothing on the page is draggable').toBe(0)
    expect(await page.locator('#eRoster .rpuck[data-drag]').count(), 'pucks carry the data-drag marker instead').toBeGreaterThan(10)
    expect(await page.locator('#eWeek .seat[data-slot][data-drag]').count(), 'seat pucks too').toBeGreaterThan(3)
    await page.evaluate(() => {
      const w = window as any; w.__native = 0
      for (const t of ['dragstart', 'dragover', 'drop']) document.addEventListener(t, () => { w.__native++ })
    })
    const src = page.locator('#eRoster .rpuck[data-person]').first()
    const who = (await src.locator('.puck').innerText()).trim()
    const cell = page.locator('#eWeek [data-fill^="a:"]').first()
    const sb = (await src.boundingBox())!, cb = (await cell.boundingBox())!
    expect(sb.y >= 0 && sb.y + sb.height <= DESK.height && cb.y >= 0 && cb.y + cb.height <= DESK.height, 'both ends inside the viewport — dragover would stop at its edge').toBe(true)
    const gx = sb.x + 5, gy = sb.y + 5
    await page.mouse.move(gx, gy)
    await page.mouse.down()
    await page.mouse.move(gx + 10, gy + 10, { steps: 3 })
    const mx = (gx + cb.x) / 2, my = (gy + cb.y) / 2
    await page.mouse.move(mx, my, { steps: 8 })
    const mid = await page.evaluate(() => {
      const g = document.querySelector('.dragimg') as HTMLElement | null
      const cs = g ? getComputedStyle(g) : null
      return {
        ghost: !!g, rect: g ? g.getBoundingClientRect().toJSON() : null,
        mdrag: document.body.classList.contains('mdrag'), native: (window as any).__native,
        /* ONE LIFT, EVERY DRAG (owner, 6 Sep 26): the ghost wears the app's one
           picked-up box — the accent drawn INSIDE its edge, the dark drop
           shadow still under it — and no outline of its own any more */
        lift: !!g && g.classList.contains('lift'),
        shadow: cs ? cs.boxShadow : '', outline: cs ? cs.outlineStyle : '',
        /* [GHOST-FLAG-SHADOW] (28 Sep 26): the depth rides the VEIL, so no ring on the puck can eat it — and the
           ghost lifts the puck's clip so the veil's outer shadow is drawn */
        veil: g ? getComputedStyle(g, '::before').boxShadow : '', overflow: cs ? cs.overflow : '',
      }
    })
    expect(mid.ghost, 'the page-drawn puck ghost is up').toBe(true)
    expect(mid.lift, 'and wears the shared lift').toBe(true)
    expect(mid.veil, 'the accent box is drawn inside the ghost\'s edge').toMatch(/inset/)
    expect(mid.veil, 'and its depth shadow is still under it').toMatch(/rgba\(0, 0, 0, 0\.6\)/)
    expect(mid.overflow, 'the ghost lets the veil\'s outer shadow show').toBe('visible')
    /* the STYLE, not the width: a newer Chromium computes `outline-width` as its
       initial `medium` (3px) even under `outline-style: none` — the width no
       longer collapses to 0 when nothing is drawn — so the CI runner's browser
       read 3px on a ghost with no outline rule anywhere, while a Chromium 141
       read 0px (deploy runs 951–956, 7 Sep 26). Whether an outline is DRAWN is
       the style. */
    expect(mid.outline, 'no outline outside the line any more').toBe('none')
    expect(mid.mdrag, 'the grabbing cursor is on').toBe(true)
    expect(mid.native, 'no native drag event fired — the browser never started one').toBe(0)
    /* the ghost sits at cursor minus the grab offset: the press landed 5px
       into the source puck, so its top-left trails the cursor by that much */
    expect(Math.abs(mid.rect!.left - (mx - 5))).toBeLessThan(2)
    expect(Math.abs(mid.rect!.top - (my - 5))).toBeLessThan(2)
    await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2, { steps: 8 })
    /* the cell is rebuilt from an HTML string by the drop, so the flash is
       deferred through lift.ts's mark and only the ADDRESS survives — latched
       before the release, since the class arrives after the re-render and is
       gone again at 600ms */
    const fill = (await cell.getAttribute('data-fill'))!
    await watchLanding(page, `#eWeek [data-fill="${fill}"]`)
    await page.mouse.up()
    await expect(cell, 'landed through applyDrop').toContainText(who)
    await landedOnce(page, 'the cell the puck was dropped on flashes where it ended up')
    await expect(page.locator('.lift-land'), 'the flash clears itself').toHaveCount(0, { timeout: 1500 })
    expect(await page.locator('.dragimg').count(), 'no ghost survives the drop').toBe(0)
    expect(await page.evaluate(() => document.body.classList.contains('mdrag') || document.body.classList.contains('dnd'))).toBe(false)
    expect(await page.evaluate(() => (window as any).__native), 'still no native drag event').toBe(0)
  })
})

/* THE SLOW-COMPUTER DIET (owner, 3 Sep 26 — "faster on a slow computer"; the
   pre-warm added 5 Sep 26). The Leave War screen is the app's largest, so
   Shell.tsx ships it as its own chunk (React.lazy) rather than in the first
   Raptor download. Since 5 Sep 26 the DESKTOP PRE-WARMS it: once the user has
   been hands-off for a moment after login, the tab is mounted hidden — which
   pulls exactly this chunk off the critical path — so the first click opens an
   already-built grid instantly. So the contract is now: NOT in the first
   download, but fetched shortly after login on its own, with no tab click; and
   the click never re-fetches. The sync engine is still NOT in that chunk (it
   boots in main.tsx) — the leavewar e2e suites prove the crew projection and
   leave cells reconcile regardless. */
test.describe('slow-computer diet', () => {
  test('desktop: the Leave War screen is a separate chunk, pre-warmed after login', async ({ page }) => {
    await login(page, 'a')
    /* the screen splits into a script AND its own stylesheet; count each */
    const lwChunks = () => page.evaluate(() => {
      const names = performance.getEntriesByType('resource').map((e: any) => e.name as string).filter(n => /LeaveWarPage/.test(n))
      return { js: names.filter(n => /\.js$/.test(n)).length, css: names.filter(n => /\.css$/.test(n)).length }
    })
    /* not in the first Raptor download — still a lazily split chunk (read within
       the pre-warm's hands-off gate, before it can have fetched). */
    expect(await lwChunks(), 'no Leave War chunk in the first download').toEqual({ js: 0, css: 0 })
    /* but pre-warmed: after a hands-off moment it fetches itself, no tab click. */
    await expect.poll(lwChunks, { timeout: 8000 }).toEqual({ js: 1, css: 1 })
    /* and opening the tab re-uses it — never a second fetch. */
    await go(page, 'leavewar')
    await page.waitForSelector('[data-testid="row-slipway"]')
    expect(await lwChunks(), 'the click re-uses the pre-warmed chunk').toEqual({ js: 1, css: 1 })
  })

  /* the edit surfaces warm in idle time after an admin login (EditWeek.tsx),
     and the edit page is PARKED laid-out rather than display:none while the
     View page is on (scheduler.css) — so the first Edit click un-parks a week
     that already stands at its real width, instead of building and laying
     out ~6k elements on the click. */
  test('desktop: the edit week is warmed and parked laid-out before Edit is ever opened', async ({ page }) => {
    await login(page, 'a')
    await page.waitForFunction(() => document.querySelectorAll('#eWeek .day[data-day]').length === 7, null, { timeout: 15000 })
    const parked = await page.evaluate(() => {
      const sec = document.getElementById('page-editsched')!, day = document.querySelector('#eWeek .day[data-day]')!
      const cs = getComputedStyle(sec)
      return { on: sec.classList.contains('on'), display: cs.display, visibility: cs.visibility, height: sec.getBoundingClientRect().height,
        dayWidth: day.getBoundingClientRect().width, pucks: document.querySelectorAll('#eRoster .rpuck[data-person]').length }
    })
    expect(parked.on, 'still on the View page').toBe(false)
    expect(parked.display, 'parked, not display:none').toBe('block')
    expect(parked.visibility, 'invisible while parked').toBe('hidden')
    expect(parked.height, 'takes no room on the page').toBe(0)
    expect(parked.dayWidth, 'the warmed week is laid out at a real width').toBeGreaterThan(100)
    expect(parked.pucks, 'the palette is warmed too').toBeGreaterThan(0)
    await expect(page.locator('#page-editsched')).toBeHidden()
    const first = await page.evaluate(() => { (window as any).__firstDay = document.querySelector('#eWeek .day[data-day]'); return true })
    expect(first).toBe(true)
    await go(page, 'editsched')
    await expect(page.locator('#page-editsched')).toBeVisible()
    expect(await page.evaluate(() => document.querySelector('#eWeek .day[data-day]') === (window as any).__firstDay), 'the click kept the warmed nodes').toBe(true)
    expect(await page.evaluate(() => document.querySelector('#eWeek .day[data-day]')!.getBoundingClientRect().width), 'same width once shown').toBe(parked.dayWidth)
  })
})

/* THE COUNT CHIP STAYS INSIDE ITS OWN COLUMN ON A PHONE — the walk's S1,
   22 Sep 26 (docs/handpass/parts/2026-09-22-oil-seats-surfaces.md).

   On the EDIT WEEK at phone width a row carrying an ALL / ALL AVAIL placeholder
   ALONE gives its people column exactly ONE puck of width — and the puck is
   exactly that wide — so the count chip beside it hung out into the RMKS column
   and was painted UNDER the remarks box. Pressing the chip typed a caret into
   the schedule instead of opening the list of who is behind the puck, and that
   chip is the only way to see who a published day paid.

   Only a real browser can prove it: the fault is entirely geometry and paint
   order, and every rect in jsdom is 0x0. Both halves are asserted, because
   either alone can pass while the chip is still unusable — it must sit inside
   its column AND be the thing a finger actually lands on. */
test('phone: the placeholder count chip sits inside its column and takes its own press', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    w.DAYS[0].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]
    w.afterSchedMutate()
  })
  await page.waitForSelector('#eWeek .day[data-day="0"] .ah-row .oilcount', { state: 'visible' })

  const m = await page.evaluate(() => {
    const chip = document.querySelector('#eWeek .day[data-day="0"] .ah-row .oilcount') as HTMLElement
    const cell = chip.closest('.ppl') as HTMLElement
    const c = chip.getBoundingClientRect(), p = cell.getBoundingClientRect()
    const hit = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)
    return {
      spill: Math.round(c.right - p.right),
      inside: c.right <= p.right + 1 && c.left >= p.left - 1,
      onTop: !!hit && (hit === chip || chip.contains(hit)),
      landed: hit ? (hit as HTMLElement).className : '(nothing)',
      width: Math.round(c.width),
    }
  })
  expect(m.width, 'the chip is drawn').toBeGreaterThan(0)
  expect(m.inside, `the chip overhangs its people column by ${m.spill}px`).toBe(true)
  expect(m.onTop, `a press at the chip's own centre landed on "${m.landed}"`).toBe(true)
})

/* THE CONTROL: the same row on a DESKTOP was always correct, and must stay so. */
test('desktop: the same chip is inside its column and on top', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    w.DAYS[0].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]
    w.afterSchedMutate()
  })
  await page.waitForSelector('#eWeek .day[data-day="0"] .ah-row .oilcount', { state: 'visible' })
  const m = await page.evaluate(() => {
    const chip = document.querySelector('#eWeek .day[data-day="0"] .ah-row .oilcount') as HTMLElement
    const cell = chip.closest('.ppl') as HTMLElement
    const c = chip.getBoundingClientRect(), p = cell.getBoundingClientRect()
    const hit = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)
    return { inside: c.right <= p.right + 1, onTop: !!hit && (hit === chip || chip.contains(hit)) }
  })
  expect(m.inside).toBe(true)
  expect(m.onTop).toBe(true)
})

/* THE WEEKEND'S OIL WARNINGS MUST BE THERE ON ARRIVAL, not after the scheduler
   happens to touch something else (owner, 22 Sep 26 — "could it be a real
   problem", after the speed check flagged two untouched days repainting).

   It was a real problem, and not a speed one. `validate()` runs at boot BEFORE
   `wireLeaveWarSync()` installs the hooks that tell the engine which days can
   earn OIL — so at first paint `oilWouldEarn` answers false for every weekend,
   and the advisory the owner asked for on 20 Sep 26 ("this day is not published
   yet, so nobody earns their OIL for it") is absent. Fill a man into a seat on
   any OTHER day and the revalidate finds the hooks, and the warning appears on
   two days nobody touched. That is what the speed check was seeing: not a
   wasteful repaint, a warning arriving late.

   It reaches the squadron as the exact failure that warning exists to prevent —
   a weekend that earns nobody anything, saying nothing about it, until an
   unrelated edit. Present on `main`, so it shipped with [OIL-AUTO-REMOVE].

   Driven in the REAL bundle because the fault IS the boot order in main.tsx,
   which no unit test executes. */
test('the weekend says it is unpublished from the first paint, not after an unrelated edit', async ({ page }) => {
  await page.setViewportSize(DESK)
  await login(page, 'a')
  await go(page, 'editsched')
  await page.waitForFunction(() => document.querySelectorAll('#eWeek .day[data-day]').length === 7, null, { timeout: 15000 })

  const codesOn = (di: number) => page.evaluate((d) => {
    const g = (window as any).WARN?.byDay?.[d]
    return ((g && g.warns) || []).map((w: any) => w.code)
  }, di)

  const satFirst = await codesOn(5)
  const sunFirst = await codesOn(6)
  expect(satFirst, 'the Saturday says so on arrival').toContain('OIL_UNPUBLISHED')
  expect(sunFirst, 'and so does the Sunday').toContain('OIL_UNPUBLISHED')

  /* and an edit on a WEEKDAY must not change what those two days say */
  await page.evaluate(() => {
    const w = window as any
    const s = document.querySelector('#eWeek [data-day="1"] .seat[data-slot$=".p"]') as HTMLElement
    const ids = Object.keys(w.PEOPLE).filter((x: string) => !w.PEOPLE[x].special)
    w.fillSlot(s.dataset.slot, ids[9]); w.afterSchedMutate()
  })
  await page.waitForTimeout(250)
  expect(await codesOn(5), 'a Tuesday edit does not change what Saturday says').toEqual(satFirst)
  expect(await codesOn(6), 'nor the Sunday').toEqual(sunFirst)
})

/* THE SIGN-IN CARDS' MAIN BUTTON LINES UP WITH THE BOXES ABOVE IT (26 Sep 26 — the owner's
   picture of the Request access card: the button sat 10px right and poked past the card). The
   schedule's `.go` (a flying-wave block) gave it 10px side margins; `.login .go` now sets its
   margin in full. Both cards share the class, so both are measured. */
test('the sign-in and Request access buttons sit square under their boxes, inside the card', async ({ page }) => {
  const square = () => page.evaluate(() => {
    const f = document.querySelector('.login-card')!, g = f.querySelector('.go')!, i = f.querySelector('input')!
    const a = f.getBoundingClientRect(), c = g.getBoundingClientRect(), n = i.getBoundingClientRect()
    return { dl: Math.round(c.left - n.left), dr: Math.round(c.right - n.right), inside: c.right <= a.right - 1 }
  })
  await page.goto('/'); await page.waitForSelector('#luser')
  expect(await square(), 'the sign-in card').toEqual({ dl: 0, dr: 0, inside: true })
  await page.fill('#luser', 'square@mail'); await page.fill('#lpass', 'x')
  await page.click('#loginForm button[type=submit]'); await page.waitForSelector('#accessRequest')
  expect(await square(), 'the Request access card').toEqual({ dl: 0, dr: 0, inside: true })
})

/* [ACCOUNTS-NEW-PERSON] (D214, D224 — Fable's plan read F5): the sign-up card's two picks (pilot / WSO / personnel,
   CAT) wear the boxes' own look, as the approved mock-up drew them — same left and right edges and the same height as
   the first box, at a desktop and a phone width; and the button still sits square under them. A browser-default
   select would be narrower, square-cornered and a different height, and the button test alone would not see it.
   REWRITTEN BY HIS RULING D2111 (17 Nov 26 — "Request access" asks which squadron, the first choice on its card; built by
   night job 3, 23 Nov 26): with two squadrons in the demo the card has THREE selects, Squadron first, and each is still
   measured against the first box — the ids and their order are asserted, so a fourth select or a lost one still fails. */
for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']] as const) {
  test(`the sign-up card's three selects are the boxes' size and edges (${tag})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await page.goto('/'); await page.waitForSelector('#luser')
    await page.fill('#luser', `selects-${tag}@mail`); await page.fill('#lpass', 'x')
    await page.click('#loginForm button[type=submit]'); await page.waitForSelector('#accessRequest')
    await page.selectOption('#accSeat', 'FCP')                              // the CAT box shows for aircrew
    const m = await page.evaluate(() => {
      const f = document.querySelector('.login-card')!, i = f.querySelector('input')!.getBoundingClientRect()
      const g = f.querySelector('.go')!.getBoundingClientRect()
      const sel = [...f.querySelectorAll('select')].map(x => {
        const r = x.getBoundingClientRect(), cs = getComputedStyle(x)
        return { id: x.id, dl: Math.round(r.left - i.left), dr: Math.round(r.right - i.right), dh: Math.round(r.height - i.height), radius: cs.borderTopLeftRadius }
      })
      return { sel, radius: getComputedStyle(f.querySelector('input')!).borderTopLeftRadius, go: { dl: Math.round(g.left - i.left), dr: Math.round(g.right - i.right) }, scrollX: document.documentElement.scrollWidth > window.innerWidth }
    })
    expect(m.sel.map(s => s.id), 'Squadron first, then pilot / WSO / personnel, then CAT').toEqual(['accSqn', 'accSeat', 'accCat'])
    for (const { id, ...s } of m.sel) expect(s, `the select ${id} shares the box's edges, height and corners`).toEqual({ dl: 0, dr: 0, dh: 0, radius: m.radius })
    expect(m.go, 'the button still square under them').toEqual({ dl: 0, dr: 0 })
    expect(m.scrollX, 'no sideways scroll').toBe(false)
  })
}

/* [ACCOUNTS-NEW-PERSON] (D217) — found by the walk (26 Sep 26), not by any unit test (jsdom commits a render at once):
   Quals' "+ Add person" opens Admin → Users on New person with the Callsign/Name box READY TO TYPE IN on a desktop —
   every press. The focus was asked for a tick before the New person fields were drawn, so it landed nowhere. */
test('Quals "+ Add person" leaves the cursor in the Callsign/Name box, every press (desktop)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  for (let i = 1; i <= 2; i++) {
    await go(page, 'quals')
    await page.click('#qAddToggle')
    await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
    /* [ONE-DOOR] (D310, D322): the add form is New person only — no mode to choose */
    await expect.poll(() => page.evaluate(() => document.activeElement && document.activeElement.id), { message: `press ${i}`, timeout: 3000 }).toBe('accAddCs')
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  }
})

/* [ACCOUNTS-NEW-PERSON] (D214, D217): on a phone the New person fields (two columns, as the approved mock-up drew them
   at 390px) fit the Users pane — nothing past its edge, no sideways scroll — on the add form and the approve form. */
test('the New person fields fit the Users pane on a phone (add and approve)', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await page.goto('/'); await page.waitForSelector('#luser')
  /* a sign-up first, so there is a request to approve */
  await page.fill('#luser', 'fits@mail'); await page.fill('#lpass', 'x')
  await page.click('#loginForm button[type=submit]'); await page.waitForSelector('#accessRequest')
  await page.selectOption('#accSqn', { label: '142' })   // it starts on "Pick…" (his D2396 (f))
  await page.fill('#accCs', 'Fitter'); await page.selectOption('#accSeat', 'RCP'); await page.selectOption('#accCat', 'C')
  await page.click('#accSend'); await page.waitForSelector('#accessWaiting')
  await page.click('#accOut'); await page.waitForSelector('#luser')
  await login(page)
  await page.evaluate(() => (window as any).go('admin')); await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  await page.locator('.adm-cat', { hasText: 'Users' }).first().click(); await page.waitForTimeout(300)
  const fits = (root: string) => page.evaluate((r) => {
    const pane = document.querySelector('#admUsers')!.getBoundingClientRect()
    const bad = [...document.querySelectorAll(`${r} input, ${r} select, ${r} button`)].map(e => {
      const b = e.getBoundingClientRect()
      return b.width > 0 && (b.left < pane.left - 1 || b.right > pane.right + 1) ? (e.id || e.tagName) : null
    }).filter(Boolean)
    return { bad, scrollX: document.documentElement.scrollWidth > window.innerWidth }
  }, root)
  /* the add form is folded behind "+ Add a person" (the guard rail's K2a — D2652 N13 i): opened first */
  await page.click('#accAddOpen')
  await page.fill('#accAddName', 'fits2@mail')
  expect(await fits('#accAddBlock'), 'the add form').toEqual({ bad: [], scrollX: false })
  /* [ONE-DOOR] (D309, D322): the People list — its search, dots and role — and an opened row fit the pane too */
  expect(await fits('#accList'), 'the people list').toEqual({ bad: [], scrollX: false })
  await page.locator('#accList [data-person="rocky"] .acc-tap').click()
  expect(await fits('[data-editing]'), 'an opened row').toEqual({ bad: [], scrollX: false })
  await page.click('#admWaiting [data-approve]'); await page.waitForSelector('[data-approving]')
  expect(await page.getAttribute('#apvModeNew', 'aria-pressed')).toBe('true')
  expect(await fits('[data-approving]'), 'the approve form').toEqual({ bad: [], scrollX: false })
})

/* THE "SAVING…" NOTE NEVER MOVES THE TOP BAR ([LW-FIGSEL-FLAKE], 28 Sep 26). The note came and went IN the bar's row, after
   the tabs, for the third of a second each save takes (the postman's coalesce, storage/postman.ts) — after EVERY change. A
   bar with less room to spare than the note needs wrapped onto a second line and back: on a 1366-wide desktop (View-only
   Sched, Inputs, Quals, the Leave War, Admin — measured 57px → 103px) the whole page dropped ~46px under the pointer and
   jumped back; on GitHub's machines (wider fonts) the Leave War did it at 1440, under the figure-drag test's mouse — the
   flaky test that found it. On a phone the bar scrolls sideways instead, so the note pushed Undo, Redo and the changes
   clock ~46px to the right as a change landed (the owner's 2 Sep 26 rule: a control tapped again and again must not move
   under the finger). What is sampled is every frame from the change until the save lands: the bar's height and every
   button's place, and the note itself — seen, and on screen where a person can read it. */
async function saveWatch(page: Page) {
  return page.evaluate(() => new Promise<{ seen: boolean; moved: string[]; noteOk: boolean }>(done => {
    const bar = document.querySelector('.topbar') as HTMLElement
    const snap = () => `h${Math.round(bar.getBoundingClientRect().height)} ` + [...bar.querySelectorAll('button, .nav a')]
      .filter(b => (b as HTMLElement).offsetParent).map(b => { const r = b.getBoundingClientRect(); return `${Math.round(r.left)},${Math.round(r.top)}` }).join(' ')
    const first = snap(), moved: string[] = []
    let seen = false, noteOk = false, frames = 0
    const tick = () => {
      const note = document.querySelector('.topbar > .savestat') as HTMLElement | null
      if (note) {
        seen = true
        /* "on top": a press there would reach it — asked with the note taking the press for the moment of the question
           ("Saving…" lets presses through, so the browser's hit test skips it otherwise) */
        const pe = note.style.pointerEvents; note.style.pointerEvents = 'auto'
        const r = note.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        note.style.pointerEvents = pe
        /* …and UNDER the bar, never over its second line (the bar is one line or two by page and width — its bottom is
           measured, ui/SaveStatus.tsx) */
        const under = r.top >= bar.getBoundingClientRect().bottom
        if (r.width > 0 && under && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && !!hit && note.contains(hit)) noteOk = true
      }
      const now = snap()
      if (now !== first && !moved.includes(now)) moved.push(now)
      if (++frames > 180 || (seen && !note)) done({ seen, moved: moved.length ? [first, ...moved] : [], noteOk })
      else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
    /* a change through the one write path — the week is saved, so the note comes up */
    const w = window as any
    w.fillSlot('1.0.0.0.p', w.DAYS[1].waves[0].formations[0].aircraft[0].p === 'casper' ? 'bane' : 'casper'); w.afterSchedMutate()
  }))
}
for (const [label, size, pages] of [
  ['1366 desktop', { width: 1366, height: 800 }, ['viewsched', 'leavewar', 'quals', 'editsched']],
  ['phone', PHONE, ['editsched', 'viewsched']],
] as const) {
  test(`${label}: the Saving… note never moves the top bar or its buttons, and it can be read`, async ({ page }) => {
    await page.setViewportSize(size)
    await login(page)
    for (const pg of pages) {
      await go(page, pg as any)
      await page.waitForFunction(() => !document.querySelector('.topbar > .savestat'))
      const r = await saveWatch(page)
      expect(r.seen, `${pg}: the note came up`).toBe(true)
      expect(r.moved, `${pg}: nothing in the bar moved while it was up`).toEqual([])
      expect(r.noteOk, `${pg}: the note sat on screen under the bar, readable, on top`).toBe(true)
    }
  })
}

/* D560-D562: actual painted geometry, native doors and scroll ownership. */
for (const width of [320,390,821,1440]) {
  test('D561 Logic search and compact controls stay below app bar at '+width, async ({page}) => {
    await page.setViewportSize({width,height:844}); await login(page); await go(page,'logic')
    await page.evaluate(()=>window.scrollTo(0,650))
    const read=()=>page.locator('.lgbar').evaluate(bar=>{
      const top=document.querySelector('.topbar')!.getBoundingClientRect(),b=bar.getBoundingClientRect()
      return {top:top.bottom,y:b.y,h:b.height, controls:[...bar.querySelectorAll('input,button')].filter(e=>e.getClientRects().length).map(e=>{
        const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        return {name:e.id || e.textContent,y:r.y,right:r.right,own:hit===e || e.contains(hit)}
      }),overflow:document.documentElement.scrollWidth>window.innerWidth}
    })
    const r=await read();expect(r.y).toBeGreaterThanOrEqual(r.top-1);expect(r.overflow).toBe(false)
    for(const c of r.controls){expect(c.y,c.name!).toBeGreaterThanOrEqual(r.top-1);expect(c.right).toBeLessThanOrEqual(width);expect(c.own,c.name!).toBe(true)}
    if(width===390)expect(r.h,'three compact normal rows instead of174px').toBeLessThanOrEqual(115)
    await page.locator('#lgSearch').fill('crew rest');await expect(page.locator('#lgBody')).toContainText('crew rest')
    await page.locator('#lgSearch').fill('');await page.locator('#lgEdit').click()
    const field=page.locator('[data-lgset="step"]');await field.first().fill('1h10');await field.first().press('Tab')
    await expect(page.locator('#lgReset')).toBeVisible();for(const c of (await read()).controls)expect(c.own,c.name!).toBe(true)
    await page.locator('#lgReset').click();await page.locator('#lgDone').click()
    await page.setViewportSize({width:390,height:568});const small=await read();expect(small.y).toBeGreaterThanOrEqual(small.top-1)
  })
}
for(const width of [390,1440]) {
  test('D562 Insights cross owns its hit target after modal scroll at '+width,async({page})=>{
    await page.setViewportSize({width,height:700});await login(page)
    if(width<=820){await page.locator('#viewSchedMore').click();await page.locator('#viewSchedMoreInsights').click()}
    else await page.locator('#insightBtn').click()
    const box=page.locator('#insightModal .modal-box');await box.evaluate(e=>e.scrollTop=500)
    const r=await page.locator('#insightClose').evaluate(e=>{const r=e.getBoundingClientRect(),b=e.closest('.modal-box')!.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {y:r.y,bottom:r.bottom,boxTop:b.top,own:hit===e || e.contains(hit)}})
    expect(r.y).toBeGreaterThanOrEqual(r.boxTop);expect(r.bottom).toBeLessThan(700);expect(r.own).toBe(true)
    await page.locator('#insightClose').click();await expect(page.locator('#insightModal')).toBeHidden()
  })
  test('D566 tapered flight wing and blue label backing at '+width,async({page})=>{
    await page.setViewportSize({width,height:844});await login(page);await go(page,'tracker');await page.waitForSelector('#flowSvg .ball')
    const readCoverage=()=>page.locator('#flowSvg .core').evaluateAll(cores=>{
      const result: {label:string,misses:number,ink:number,centre:boolean,shoulders:boolean[]}[]=[]
      for(const core of cores){const wing=core.querySelector('[stroke-linejoin="round"]') as SVGGeometryElement|null,text=core.querySelector('text') as SVGTextContentElement|null;if(!wing || !text)continue
        const canvas=document.createElement('canvas');canvas.width=116;canvas.height=116;const ctx=canvas.getContext('2d')!,style=getComputedStyle(text)
        ctx.scale(2,2);ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;ctx.textAlign='center';ctx.fillText(text.textContent!,29,32)
        const pixels=ctx.getImageData(0,0,116,116).data;let misses=0,ink=0
        for(let y=0;y<116;y++)for(let x=0;x<116;x++)if(pixels[(y*116+x)*4+3]>128){ink++;if(!wing.isPointInFill(new DOMPoint((x+.5)/2,(y+.5)/2)))misses++}
        result.push({label:text.textContent!,misses,ink,centre:wing.isPointInFill(new DOMPoint(29,29)),shoulders:[19,39].map(x=>wing.isPointInFill(new DOMPoint(x,23)))})
      }return result
    })
    for(const mode of ['flow','details','edit']) {
      if(mode==='details'){await page.locator('#detailsBtn').click();await page.locator('#detailsHint').waitFor({state:'visible'})}
      if(mode==='edit'){await page.locator('#detailsBtn').click();await page.locator('#sylMenuBtn').click();await page.locator('#arrangeBtn').click();await page.locator('#fontIn').waitFor({state:'visible'})}
      const coverage=await readCoverage();expect(coverage).toHaveLength(41);for(const r of coverage){expect(r.ink,mode+' '+r.label+' has painted text').toBeGreaterThan(0);expect(r.centre,mode+' '+r.label+' blue centre').toBe(true);expect(r.shoulders,mode+' '+r.label+' accepted tapered upper shoulders').toEqual([false,false]);expect(r.misses,mode+' '+r.label).toBe(0)}
    }
  })
}

/* D1526 (30 Oct 26 — "sliding tab but make it still slightly transparent"): the desktop week's ‹ › arrows are a slim tab,
   14 × 70, flush on the window's edge, over the front day's border and margin only; the pointer near (the full arrow's
   38 × 70 footprint plus 24px) slides it out to the full arrow, looking as the old arrow did at rest (D1527: 0.75, grey,
   never lit blue); pressed again and again it
   stays open and in place (D1122); no slide under reduced motion. The drawing that is the spec:
   scripts/handpass/week-arrows-draw-d.mjs. */
test('D1526 the week arrows are a slim edge tab that slides out when the pointer comes near', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 730 })
  await login(page)
  await go(page, 'viewsched')
  const nav = (id: string) => page.evaluate(i => {
    const b = document.getElementById(i)!, r = b.getBoundingClientRect(), cs = getComputedStyle(b)
    return { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), mid: Math.round(r.top + r.height / 2),
      opacity: +cs.opacity, near: b.classList.contains('near'), edge: document.documentElement.clientWidth }
  }, id)
  const width = (id: string) => nav(id).then(n => n.width)
  await page.mouse.move(700, 120)
  await expect.poll(() => width('weekPrev')).toBe(14)
  const p0 = await nav('weekPrev'), n0 = await nav('weekNext')
  expect(p0.left, '‹ flush on the left edge').toBe(0)
  expect(n0.right, '› flush on the right edge').toBe(n0.edge)
  expect(n0.width, '› slim at rest').toBe(14)
  expect(p0.opacity, 'see-through at rest, as today').toBeCloseTo(0.75, 2)

  /* at rest the left tab lies over no word of the front day: nothing with text of its own under its box */
  const under = await page.evaluate(() => {
    const b = document.getElementById('weekPrev')!, r = b.getBoundingClientRect(); b.style.pointerEvents = 'none'
    const words: string[] = []
    for (let y = r.top + 2; y < r.bottom - 1; y += 4) for (let x = r.left + 1; x < r.right; x += 3) {
      const e = document.elementFromPoint(x, y); if (!e || e.closest('.week-nav')) continue
      const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent!.trim()).join('')
      if (own) words.push(own)
    }
    b.style.pointerEvents = ''
    return words
  })
  expect(under, 'the slim ‹ tab covers none of the front day\'s words').toEqual([])

  await page.mouse.move(48, p0.mid)
  await expect.poll(() => width('weekPrev')).toBe(38)
  const p1 = await nav('weekPrev')
  expect(p1.left, 'it opens from the edge, not moving').toBe(0)
  expect(p1.opacity, 'open, as see-through as the old arrow at rest (D1527)').toBeCloseTo(0.75, 2)
  const look = await page.evaluate(() => { const cs = getComputedStyle(document.getElementById('weekPrev')!), root = getComputedStyle(document.documentElement)
    return { color: cs.color, edge: cs.borderTopColor, bg: cs.backgroundColor, ink2: root.getPropertyValue('--ink-2').trim() } })
  expect(look.bg, 'the old frosted glass').toBe('rgba(20, 24, 29, 0.82)')
  expect(look.color, 'a grey arrow, not lit blue').not.toMatch(/59, 198, 232/)
  expect(await width('weekNext'), 'the other stays slim').toBe(14)

  await page.mouse.move(5, p0.mid - 140)
  await expect.poll(() => width('weekPrev'), 'at the edge, well above it: slim again').toBe(14)

  /* pressed three times without moving the pointer: open and in the same place each time */
  await page.mouse.move(n0.edge - 19, n0.mid)
  await expect.poll(() => width('weekNext')).toBe(38)
  const at = await nav('weekNext')
  for (let i = 0; i < 3; i++) {
    await page.mouse.down(); await page.mouse.up()
    await page.waitForTimeout(250)
    const n = await nav('weekNext')
    expect([n.left, n.width, n.near], `press ${i + 1}`).toEqual([at.left, 38, true])
  }

  /* Edit Schedule draws the same tab */
  await page.mouse.move(700, 120)
  await go(page, 'editsched')
  await expect.poll(() => width('weekPrev')).toBe(14)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  const dur = await page.evaluate(() => getComputedStyle(document.getElementById('weekPrev')!).transitionDuration)
  expect(dur.split(',').every(d => parseFloat(d) === 0), 'no slide under reduced motion').toBe(true)
  await page.emulateMedia({ reducedMotion: null })
})

/* D1526: a finger tap on the slim tab steps the week. (The fresh read's finding — Safari keeps a tapped button in its
   hover state, so a tab that opened on :hover stayed open after a tap on an iPad on its side — needs WebKit to show: this
   suite's Chromium does not hold a tap's hover. It is pinned in the walk, scripts/handpass/week-arrows-walk.mjs step E1.) */
test('D1526 a finger tap on the slim week arrow steps the day and leaves it slim', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true })
  const page = await ctx.newPage()
  await login(page)
  await go(page, 'viewsched')
  const w = () => page.evaluate(() => Math.round(document.getElementById('weekPrev')!.getBoundingClientRect().width))
  const nx = () => page.evaluate(() => Math.round(document.getElementById('weekNext')!.getBoundingClientRect().width))
  await expect.poll(nx).toBe(14)
  const b = (await page.locator('#weekNext').boundingBox())!
  const sl = () => page.evaluate(() => Math.round(document.getElementById('vWeek')!.scrollLeft))
  const s0 = await sl()
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await expect.poll(sl, 'the tap stepped the week').not.toBe(s0)
  await page.waitForTimeout(400)
  expect(await nx(), 'after the tap the › tab is slim again, not held open by the tap').toBe(14)
  expect(await w(), 'the ‹ tab untouched').toBe(14)
  await ctx.close()
})

/* His find (30 Oct 26, with four pictures): on Edit Schedule, hiding the crew panel brought up the browser's own grey
   sideways scroll bar at the very foot of the page — View-only has none — and the week's foot bar kept its old width as
   the panel went and came back. The hidden panel slides out past the window's right edge, and the page counted it as
   width; the foot bar is measured on scroll and resize only, never on the panel's toggle. */
test('the crew panel hidden and shown again: no browser sideways scroll bar, and the foot bar fits the week each time', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 780 })
  await login(page)
  await go(page, 'editsched')
  const measure = () => page.evaluate(() => {
    const d = document.documentElement, w = document.getElementById('eWeek')!.getBoundingClientRect(), b = document.getElementById('hscroll')!.getBoundingClientRect()
    return { pageOver: d.scrollWidth - d.clientWidth, weekL: Math.round(w.left), weekW: Math.round(w.width), barL: Math.round(b.left), barW: Math.round(b.width) }
  })
  const check = async (when: string) => {
    await expect.poll(async () => { const m = await measure(); return Math.abs(m.barW - m.weekW) <= 2 && Math.abs(m.barL - m.weekL) <= 2 }, `${when}: the foot bar spans the week`).toBe(true)
    const m = await measure()
    expect(m.pageOver, `${when}: the page is no wider than the window (no grey browser scroll bar)`).toBeLessThanOrEqual(0)
    return m
  }
  const open = await check('crew panel open')
  await page.locator('.ros-rail').click()
  const hidden = await check('crew panel hidden')
  expect(hidden.weekW, 'the week took the panel\'s room').toBeGreaterThan(open.weekW + 100)
  await page.locator('.ros-rail').click()
  const back = await check('crew panel shown again')
  expect(Math.abs(back.weekW - open.weekW), 'back to its first width').toBeLessThanOrEqual(2)
})

/* THE ACCESS SCREENS ON A SHORT SCREEN, AND A LONG CALLSIGN ON THE PASS (the member / guest build's walk, 5 Nov 26 —
   walker A's S2 and S4). On a phone held sideways (874 x 402) the request form and the waiting screen's pass are taller
   than the screen: the screen centred its column, so its top - the TALON logo - was pushed above where a scroll can
   reach (at the very top the logo stood at -93 on the request form, -44 on the pass, -26 under the failed-save band).
   And a 14-letter callsign, set large on the pass (D1650), broke in the middle of the name onto a second line - a name
   breaking is an outright fault (D1426): it is set smaller until it fits its one line. */
const askAs = async (page: Page, user: string, cs: string, refuse = false) => {
  await page.goto('/'); await page.waitForSelector('#luser')
  /* the forced failure is set after the page loads: a reload starts the page afresh */
  if (refuse) await page.evaluate(() => { (window as any).__lsRefuse = true })
  await page.fill('#luser', user); await page.fill('#lpass', 'x')
  await page.click('#loginForm button[type=submit]'); await page.waitForSelector('#accessRequest')
  /* (the Squadron box starts on "Pick…" and the card sends nothing until it is chosen — his D2396 (f)) */
  await page.selectOption('#accSqn', { label: '142' })
  await page.fill('#accCs', cs); await page.fill('#accIni', 'ST')
  await page.selectOption('#accSeat', 'FCP'); await page.selectOption('#accCat', 'C')
}
const topReach = (page: Page, screen: string) => page.evaluate((sel) => {
  const s = document.querySelector(sel) as HTMLElement
  s.scrollTop = 0
  const logo = s.querySelector('.lb-mark')!.getBoundingClientRect()
  const band = document.querySelector('.saveband.is-screen')
  return { logoTop: Math.round(logo.top), bandBottom: band ? Math.round(band.getBoundingClientRect().bottom) : 0 }
}, screen)
test('a phone on its side: the request form and the pass scroll up to their logo, with and without the failed-save band', async ({ page }) => {
  await page.setViewportSize({ width: 874, height: 402 })
  await page.addInitScript(() => {
    const w = window as any
    if (w.__lsWrap) return
    w.__lsWrap = true
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (k: string, v: string) {
      if (w.__lsRefuse) throw new DOMException('The quota has been exceeded (test: forced)', 'QuotaExceededError')
      return set.call(this, k, v)
    }
  })
  await askAs(page, 'side1@mail', 'Sideways')
  const form = await topReach(page, '#accessRequest')
  expect(form.logoTop, 'the request form: its logo can be scrolled into sight').toBeGreaterThanOrEqual(0)
  await page.click('#accSend'); await page.waitForSelector('#accessWaiting')
  const pass = await topReach(page, '#accessWaiting')
  expect(pass.logoTop, 'the pass: its logo can be scrolled into sight').toBeGreaterThanOrEqual(0)
  /* a failed save: the band across the top, the screen moved down under it - the logo below the band */
  await page.click('#accOut'); await page.waitForSelector('#luser')
  await askAs(page, 'side2@mail', 'Sideways2', true)
  await page.click('#accSend'); await page.waitForSelector('#accessWaiting')
  await page.waitForSelector('.saveband.is-screen')
  const banded = await topReach(page, '#accessWaiting')
  expect(banded.logoTop, 'under the band: the logo below it').toBeGreaterThanOrEqual(banded.bandBottom)
})
test('the pass sets a 14-letter callsign on one line, at a phone\'s width and a desktop\'s', async ({ page }) => {
  for (const size of [{ width: 402, height: 874 }, { width: 1536, height: 864 }]) {
    await page.setViewportSize(size)
    await askAs(page, `long${size.width}@mail`, 'WWWWWWWWWWWWWW')
    await page.click('#accSend'); await page.waitForSelector('#accessWaiting')
    const cs = await page.locator('.pass-cs').evaluate((e: HTMLElement) => {
      const lh = parseFloat(getComputedStyle(e).lineHeight)
      return { lines: Math.round(e.getBoundingClientRect().height / lh), cut: e.scrollWidth > e.clientWidth + 1, text: e.textContent, size: parseFloat(getComputedStyle(e).fontSize) }
    })
    expect(cs, `${size.width}: one line, nothing cut`).toMatchObject({ lines: 1, cut: false, text: 'WWWWWWWWWWWWWW' })
    expect(cs.size, `${size.width}: still large`).toBeGreaterThanOrEqual(16)
    await page.click('#accOut'); await page.waitForSelector('#luser')
  }
})

/* TWO SMALL QUALS FAULTS, IN A REAL BROWSER (11 Nov 26) — a desktop's size by mouse and a phone's by finger.

   [QUALS-OUTLINE-RESCROLL] — after "Check his quals" or an Undo the page goes to the outlined row ONCE (D672: only when
   it is out of view). The outline was re-applied after every repaint of the page together with its scroll, so a later
   change with that row off the screen — a tick on another man's row, a sort — pulled the page back to it. Scrolling
   needs a real layout: jsdom answers "not on screen" for every row, so only a browser can tell the two apart.

   [QUALS-PINNED-HEAD-NO-DRAG] — in Edit quals, with the page scrolled down, a heading in the pinned row under the top
   bar starts the same column drag as the table's own heading: the same frame down the column, the same landing mark,
   the same new order, the same Undo. The press was listened for on the table alone. jsdom lays nothing out, so the
   pinned row never shows there.

   [QUALS-PINNED-X-DEAD] (23 Dec 26) — and the ✕ on a pinned heading does what the table's own does: it was drawn there
   and a press on it did nothing. */
test.describe('Quals: the outline\'s one trip, and a column dragged by a pinned heading', () => {
  /* the phone is his iPhone's width with the browser's own bars taking their share of its height: the men who hold a
     sign-in stand mid-list, and on the full 874 one of them cannot be put wholly off the screen at either end of the page */
  const SIZES = [['desktop', { width: 1000, height: 700 }, false], ['phone', { width: 402, height: 700 }, true]] as const
  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

  async function open(browser: Browser, baseURL: string | undefined, vp: { width: number; height: number }, phone: boolean, who: 'a' | 'user' = 'a') {
    const context = await browser.newContext({ baseURL, viewport: vp, isMobile: phone, hasTouch: phone })
    const page = await context.newPage()
    const errs: string[] = []
    page.on('pageerror', e => errs.push(String(e)))
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
    await login(page, who)
    /* a passing note must never be what a press lands on */
    await page.addStyleTag({ content: '#toastEl{visibility:hidden!important}' })
    const press = (l: Locator) => (phone ? l.tap() : l.click())
    const cdp = await context.newCDPSession(page)
    return { context, page, errs, press, cdp }
  }
  const touch = (cdp: CDPSession, type: string, pts: number[][]) =>
    cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) })

  /* where the outlined row stands: wholly on screen = between the top bar's foot (and the pinned heading, while it
     shows) and the window's foot */
  const outlined = (page: Page) => page.evaluate(() => {
    const tr = document.querySelector('#qtbl tr.back-hl')
    const r = tr?.getBoundingClientRect()
    const bar = document.querySelector('.topbar')!.getBoundingClientRect().bottom
    return {
      y: Math.round(window.scrollY), who: (tr?.querySelector('td.qname') as HTMLElement | null)?.dataset.person ?? null,
      onScreen: !!r && r.top >= bar - 0.5 && r.bottom <= window.innerHeight + 0.5,
      off: !!r && (r.bottom <= bar || r.top >= window.innerHeight),
    }
  })
  /* a tick box on another man's row that a press can reach: wholly on screen, clear of the bars and of the name column
     (the table is first slid sideways so the qualification columns stand in view on a phone too) */
  async function tickElsewhere(page: Page, press: (l: Locator) => Promise<void>) {
    const q = await page.evaluate(() => {
      const wrap = document.querySelector('#page-quals .qwrap') as HTMLElement
      const name = document.querySelector('#qtbl td.qname')!.getBoundingClientRect()
      const first = document.querySelector('#qtbl td.qcell[data-q]')!.getBoundingClientRect()
      wrap.scrollLeft += Math.max(0, first.left - name.right - 4)
      const pin = document.querySelector('[data-testid="qsticky-head"]')?.getBoundingClientRect().bottom ?? 0
      const top = Math.max(document.querySelector('.topbar')!.getBoundingClientRect().bottom, pin) + 8
      const nameR = document.querySelector('#qtbl td.qname')!.getBoundingClientRect().right
      for (const td of document.querySelectorAll<HTMLElement>('#qtbl tr:not(.back-hl) > td.qcell[data-q]:not(.na):not(.qro)')) {
        const r = td.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
        if (r.top < top || r.bottom > window.innerHeight - 8 || r.left < nameR + 2 || r.right > window.innerWidth - 8) continue
        if (document.elementFromPoint(x, y)?.closest('td') === td) return td.dataset.q!
      }
      return null
    })
    expect(q, 'a tick box on another man\'s row stands in reach').not.toBeNull()
    const held = () => page.evaluate(k => !!document.querySelector(`#qtbl td[data-q="${k}"] .qchk`), q!)
    const was = await held()
    await press(page.locator(`#qtbl td[data-q="${q}"]`))
    await expect.poll(held, 'the tick was taken').toBe(!was)
    /* the page is given time to move, if it is going to */
    await sleep(500)
  }

  for (const [label, vp, phone] of SIZES) {
    test(`[QUALS-OUTLINE-RESCROLL] ${label}: after "Check his quals" a tick on another man's row leaves the page where it is`, async ({ browser, baseURL }) => {
      const { context, page, errs, press } = await open(browser, baseURL, vp, phone)
      /* "he's back": his account suspended and enabled again on Admin → Users raises the prompt on Quals (D284, D307) */
      await page.evaluate(() => (window as any).go('admin'))
      await page.waitForFunction(() => (window as any).CURPAGE === 'admin'); await sleep(350)
      if (phone) { await press(page.locator('.adm-cat', { hasText: 'Users' }).first()); await sleep(250) }
      /* a pilot with a sign-in who is not the admin signed in (his own row cannot be opened) */
      const MAN = 'bane'
      for (const word of ['Suspend', 'Enable']) {
        await press(page.locator(`#accList [data-person="${MAN}"] .acc-tap`))
        await expect(page.locator('#accEdOnOff')).toHaveText(word)
        await press(page.locator('#accEdOnOff'))
        await expect(page.locator('#accEdOnOff')).toHaveCount(0)
      }
      await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
      await press(page.locator(`[data-back-check="${MAN}"]`)); await sleep(500)
      const first = await outlined(page)
      expect(first.who, 'his row is outlined').toBe(MAN)
      expect(first.onScreen, 'and the page went to it — once').toBe(true)

      /* editing on, and the page taken to whichever end leaves his row off the screen */
      await press(page.locator('#qEdit')); await sleep(300)
      await page.evaluate(() => window.scrollTo(0, 0)); await sleep(400)
      if (!(await outlined(page)).off) { await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(400) }
      const away = await outlined(page)
      expect(away.who, 'the outline is still his').toBe(MAN)
      expect(away.off, 'his row stands off the screen').toBe(true)
      expect(Math.abs(away.y - first.y), 'the page was moved away from where "Check his quals" left it').toBeGreaterThan(100)

      await tickElsewhere(page, press)
      const after = await outlined(page)
      expect(after.y, 'a tick on another man\'s row never brings the page back to the outlined row').toBe(away.y)
      expect(after.who, 'the outline keeps its life: still on his row').toBe(MAN)
      expect(errs).toEqual([])
      await context.close()
    })

    test(`[QUALS-OUTLINE-RESCROLL] ${label}: after an Undo outlines a row, a tick elsewhere and a sort leave the page where it is`, async ({ browser, baseURL }) => {
      const { context, page, errs, press } = await open(browser, baseURL, vp, phone)
      await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
      await press(page.locator('#qEdit')); await sleep(300)
      /* a tick on the first man's row, taken back: Undo outlines his row, and — in view — leaves the page alone (D672) */
      const who = await page.evaluate(() => {
        const wrap = document.querySelector('#page-quals .qwrap') as HTMLElement
        const name = document.querySelector('#qtbl td.qname')!.getBoundingClientRect()
        const cell = document.querySelector<HTMLElement>('#qtbl td.qcell[data-q]:not(.na):not(.qro)')!
        wrap.scrollLeft += Math.max(0, cell.getBoundingClientRect().left - name.right - 4)
        return cell.dataset.q!
      })
      await sleep(200)
      const id = who.split('|')[0]
      await press(page.locator(`#qtbl td[data-q="${who}"]`)); await sleep(200)
      await press(page.locator('#undoBtn')); await sleep(500)
      const first = await outlined(page)
      expect(first.who, 'Undo outlines the row it changed').toBe(id)
      expect(first.y, 'in view already, so the page stays (D672)').toBe(0)

      /* down to the page's foot: the outlined row is above the screen */
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(400)
      const away = await outlined(page)
      expect(away.off, 'the outlined row stands off the screen').toBe(true)
      expect(away.y).toBeGreaterThan(100)

      await tickElsewhere(page, press)
      const ticked = await outlined(page)
      expect(ticked.y, 'a tick on another man\'s row never brings the page back to the outlined row').toBe(away.y)

      /* and a sort, pressed on the pinned heading row */
      const sortKey = await page.evaluate(() => {
        for (const th of document.querySelectorAll<HTMLElement>('[data-testid="qsticky-head"] .qfixed-scroll th[data-sort]')) {
          const r = th.getBoundingClientRect()
          if (r.right > window.innerWidth - 8) continue
          if (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('th') === th) return th.dataset.sort!
        }
        return null
      })
      expect(sortKey, 'a pinned heading stands in reach').not.toBeNull()
      await press(page.locator(`[data-testid="qsticky-head"] .qfixed-scroll th[data-sort="${sortKey}"]`))
      await expect(page.locator(`#qtbl thead th[data-sort="${sortKey}"]`)).toHaveClass(/\bon\b/)
      await sleep(500)
      expect((await outlined(page)).y, 'nor does a sort').toBe(away.y)
      expect(errs).toEqual([])
      await context.close()
    })
  }

  const colsOf = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#qtbl thead th[data-col]')].map(t => t.dataset.col!))

  test('[QUALS-PINNED-HEAD-NO-DRAG] desktop: a heading pressed in the pinned row drags its column as the table\'s own heading does', async ({ browser, baseURL }) => {
    const { context, page, errs } = await open(browser, baseURL, { width: 1000, height: 700 }, false)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await page.click('#qEdit'); await page.click('#qEditQuals')
    await page.waitForSelector('#qtbl thead th[data-col]')
    const before = await colsOf(page)
    /* NVG slid to the middle, and another heading a mouse can reach in either row: clear of the name column and of the
       right edge */
    await page.evaluate(() => {
      (document.querySelector('#page-quals .qwrap') as HTMLElement).scrollLeft +=
        document.querySelector('#qtbl thead th[data-col="nvg"]')!.getBoundingClientRect().left - window.innerWidth / 2
    }); await sleep(300)
    const pick = await page.evaluate(() => {
      const wr = (document.querySelector('#page-quals .qwrap') as HTMLElement).getBoundingClientRect()
      const nameR = document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect().right
      const ok = [...document.querySelectorAll<HTMLElement>('#qtbl thead th[data-col]')].filter(t => {
        const r = t.getBoundingClientRect()
        return r.left > nameR + 60 && r.right < Math.min(wr.right, window.innerWidth) - 40
      })
      return { n: ok.length, from: ok.find(t => t.dataset.col === 'nvg')?.dataset.col, to: ok.find(t => t.dataset.col !== 'nvg')?.dataset.col }
    })
    expect(pick.n, 'headings in reach').toBeGreaterThan(2)
    expect(pick.from, 'NVG among them: no rule reads it, so one press on its ✕ removes it').toBe('nvg')
    const from = pick.from!, to = pick.to!
    const centre = async (sel: string) => { const b = (await page.locator(sel).boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
    const drag = async (row: string) => {
      const a = await centre(`${row} th[data-col="${from}"] .qlbl`), b = await centre(`${row} th[data-col="${to}"]`)
      await page.mouse.move(a.x, a.y); await page.mouse.down()
      await page.mouse.move(b.x, b.y, { steps: 8 })
    }

    /* the table's own heading first: what the pinned one must match */
    await drag('#qtbl thead')
    await page.mouse.up(); await sleep(300)
    const own = await colsOf(page)
    expect(own, 'the table\'s own heading moves its column').not.toEqual(before)
    await page.click('#undoBtn'); await sleep(300)
    expect(await colsOf(page), 'and Undo puts it back').toEqual(before)

    /* scrolled down: the heading row is the pinned one under the top bar */
    await page.evaluate(() => window.scrollTo(0, 320)); await sleep(400)
    await expectPinned(page, 'qsticky-head', true, 'scrolled down, the pinned heading row shows')
    const PIN = '[data-testid="qsticky-head"] .qfixed-scroll'
    const hit = await page.evaluate(([sel, k]) => {
      const th = document.querySelector(`${sel} th[data-col="${k}"]`)!, r = th.querySelector('.qlbl')!.getBoundingClientRect()
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('th') === th
    }, [PIN, from])
    expect(hit, 'the press lands on the pinned heading itself').toBe(true)
    await drag(PIN)
    const mid = await page.evaluate(([sel, k]) => {
      const frames = [...document.querySelectorAll<HTMLElement>('.lift-frame.lift')]
      const fr = frames[0]?.getBoundingClientRect()
      const real = document.querySelector(`#qtbl thead th[data-col="${k}"]`)!.getBoundingClientRect()
      const tbl = document.getElementById('qtbl')!.getBoundingClientRect()
      return {
        frames: frames.length,
        dLeft: fr ? Math.abs(fr.left - real.left) : -1, dW: fr ? Math.abs(fr.width - real.width) : -1,
        dTop: fr ? Math.abs(fr.top - tbl.top) : -1, dH: fr ? Math.abs(fr.height - tbl.height) : -1,
        landing: [...document.querySelectorAll<HTMLElement>(`${sel} th.qdrop`)].map(t => t.dataset.col),
        lit: document.querySelectorAll('#page-quals th.qdrop').length,
        held: document.querySelector(`${sel} th[data-col="${k}"]`)!.classList.contains('qdragging'),
      }
    }, [PIN, from])
    expect(mid.frames, 'the pressed column wears the one lift frame').toBe(1)
    expect(mid.dLeft, 'the frame stands over its column in the table').toBeLessThan(1.01)
    expect(mid.dW).toBeLessThan(1.01)
    expect(mid.dTop, 'and runs the whole height of the table').toBeLessThan(1.01)
    expect(mid.dH).toBeLessThan(1.01)
    expect(mid.held, 'the pressed heading wears its picked-up look').toBe(true)
    expect(mid.landing, 'the heading under the pointer is lit as the landing').toEqual([to])
    expect(mid.lit, 'one landing mark, in one place').toBe(1)
    await page.mouse.up(); await sleep(300)
    expect(await colsOf(page), 'the column lands where the table\'s own drag put it').toEqual(own)
    expect(await page.locator('.lift-frame.lift').count(), 'the frame is let go').toBe(0)
    expect(await page.locator('#page-quals th.qdrop, #page-quals th.qdragging').count(), 'no mark is left behind').toBe(0)
    await page.click('#undoBtn'); await sleep(300)
    expect(await colsOf(page), 'one Undo puts it back').toEqual(before)

    /* a press that is not a drag does what it did: a tap on the heading moves nothing and leaves no frame; the ✕ inside
       a pinned heading still starts no drag */
    const a = await centre(`${PIN} th[data-col="${from}"] .qlbl`)
    await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.up(); await sleep(200)
    expect(await colsOf(page), 'a tap moves nothing').toEqual(before)
    expect(await page.locator('.lift-frame.lift').count()).toBe(0)
    const x = await centre(`${PIN} th[data-col="${from}"] [data-del]`)
    await page.mouse.move(x.x, x.y); await page.mouse.down()
    expect(await page.locator('.lift-frame.lift').count(), 'a press on the ✕ lifts nothing').toBe(0)
    await page.mouse.up(); await sleep(300)
    /* until [QUALS-PINNED-X-DEAD] (23 Dec 26) this read "the columns stand as they stood": the ✕ here was dead */
    expect(await colsOf(page), 'and does what the table\'s own ✕ does: the column goes, no other moves').toEqual(before.filter(k => k !== from))
    await page.click('#undoBtn'); await sleep(300)
    expect(await colsOf(page), 'one Undo puts it back').toEqual(before)
    expect(errs).toEqual([])
    await context.close()
  })

  test('[QUALS-PINNED-HEAD-NO-DRAG] phone: a finger on a pinned heading, slid along the row, moves its column', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await open(browser, baseURL, { width: 402, height: 874 }, true)
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await page.locator('#qEdit').tap(); await page.locator('#qEditQuals').tap(); await sleep(300)
    /* the second heading brought clear of the name column, as the table's own finger drag is driven (pinchzoom.spec.ts) */
    await page.evaluate(() => {
      const w = document.querySelector('#page-quals .qwrap') as HTMLElement, ths = [...document.querySelectorAll('#qtbl thead th[data-col]')]
      const name = document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect()
      w.scrollLeft += ths[1].getBoundingClientRect().left - name.right - 8
      window.scrollTo(0, 320)
    }); await sleep(400)
    await expectPinned(page, 'qsticky-head', true, 'scrolled down, the pinned heading row shows')
    const before = await colsOf(page)
    const at = await page.evaluate(() => {
      const ths = [...document.querySelectorAll('[data-testid="qsticky-head"] .qfixed-scroll th[data-col]')]
      const l = ths[1].querySelector('.qlbl')!.getBoundingClientRect(), t = ths[2].getBoundingClientRect()
      const x = l.left + l.width / 2, y = l.top + l.height / 2, hit = document.elementFromPoint(x, y)
      return { x, y, tx: t.left + t.width / 2, onPinned: !!hit?.closest('[data-testid="qsticky-head"] .qlbl'), clear: t.left + t.width / 2 < innerWidth - 48 }
    })
    expect(at.onPinned, 'the finger lands on the pinned heading\'s words').toBe(true)
    expect(at.clear, 'the heading it is slid onto stands clear of the edge scroll\'s band').toBe(true)
    const y0 = await page.evaluate(() => Math.round(window.scrollY))
    await touch(cdp, 'touchStart', [[at.x, at.y]]); await sleep(60)
    for (let i = 1; i <= 12; i++) { await touch(cdp, 'touchMove', [[at.x + (at.tx - at.x) * i / 12, at.y]]); await sleep(24) }
    await sleep(90)
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-testid="qsticky-head"] .qfixed-scroll th.qdrop')].map(t => t.dataset.col)),
      'mid-drag, the pinned heading under the finger is lit as the landing').toEqual([before[2]])
    expect(await page.locator('.lift-frame.lift').count(), 'and the column wears the lift frame').toBe(1)
    await touch(cdp, 'touchEnd', []); await sleep(500)
    const after = await colsOf(page)
    expect(after.slice(0, 4), 'the column moved under the finger').toEqual([before[0], before[2], before[1], before[3]])
    expect(await page.evaluate(() => Math.round(window.scrollY)), 'the page did not move under the drag').toBe(y0)
    await page.locator('#undoBtn').tap(); await sleep(300)
    expect(await colsOf(page), 'one Undo puts it back').toEqual(before)
    expect(errs).toEqual([])
    await context.close()
  })

  /* ---- THE FIX ROUND (11 Nov 26): the cases the walk and the two code reads of these two fixes asked for ---- */

  /* The filter box hiding his row when the ask arrives (the walk's A8): the ask used to be spent on that repaint with no
     row to go to, so clearing the filter outlined him and left the page where it stood. It waits for the first repaint
     that draws his row. */
  test('[QUALS-OUTLINE-RESCROLL] desktop: with the filter hiding his row, "Check his quals" and an Undo take the page to him once the filter is cleared, and only once', async ({ browser, baseURL }) => {
    const { context, page, errs, press } = await open(browser, baseURL, { width: 1000, height: 700 }, false)
    await page.evaluate(() => (window as any).go('admin'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'admin'); await sleep(350)
    const MAN = 'bane'
    for (const word of ['Suspend', 'Enable']) {
      await press(page.locator(`#accList [data-person="${MAN}"] .acc-tap`))
      await expect(page.locator('#accEdOnOff')).toHaveText(word)
      await press(page.locator('#accEdOnOff'))
      await expect(page.locator('#accEdOnOff')).toHaveCount(0)
    }
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await press(page.locator('#qEdit')); await sleep(300)
    const hide = async () => {
      await page.fill('#qFilter', 'ace'); await sleep(300)
      expect(await page.locator(`#qtbl td.qname[data-person="${MAN}"]`).count(), 'the filter hides his row').toBe(0)
      expect(await page.locator('#qtbl td.qname').count(), 'and leaves another man\'s').toBeGreaterThan(0)
    }
    const top = async () => { await page.evaluate(() => window.scrollTo(0, 0)); await sleep(400) }

    await hide()
    await press(page.locator(`[data-back-check="${MAN}"]`)); await sleep(500)
    let now = await outlined(page)
    expect(now.who, 'his row hidden: nothing is outlined').toBeNull()
    expect(now.y, 'and the page goes nowhere').toBe(0)
    await tickElsewhere(page, press)
    expect((await outlined(page)).y, 'a tick on another man\'s row while he is hidden moves nothing').toBe(0)
    await page.fill('#qFilter', ''); await sleep(500)
    now = await outlined(page)
    expect(now.who, 'the filter cleared: his row is outlined').toBe(MAN)
    expect(now.y, 'and the page goes to him — the ask\'s one trip').toBeGreaterThan(100)
    expect(now.onScreen, 'his row stands on the screen').toBe(true)
    await top()
    expect((await outlined(page)).off, 'the page taken back to its top, his row is off the screen').toBe(true)
    await tickElsewhere(page, press)
    expect((await outlined(page)).y, 'a later tick on another man\'s row leaves the page alone').toBe(0)

    /* a change to him, then Undo and Redo of it while the filter hides him */
    const bq = await page.evaluate(id => {
      const tr = document.querySelector(`#qtbl td.qname[data-person="${id}"]`)!.closest('tr')!
      tr.scrollIntoView({ block: 'center' })
      const nameR = tr.querySelector('td.qname')!.getBoundingClientRect().right
      for (const td of tr.querySelectorAll<HTMLElement>('td.qcell[data-q]:not(.na):not(.qro)')) {
        const r = td.getBoundingClientRect()
        if (r.left > nameR + 2 && r.right < window.innerWidth - 8) return td.dataset.q!
      }
      return null
    }, MAN)
    expect(bq, 'a tick box on his own row stands in reach').not.toBeNull()
    const held = () => page.evaluate(k => !!document.querySelector(`#qtbl td[data-q="${k}"] .qchk`), bq!)
    const was = await held()
    await sleep(200)
    await press(page.locator(`#qtbl td[data-q="${bq}"]`))
    await expect.poll(held, 'the tick on his row was taken').toBe(!was)
    await hide()
    await top()
    for (const [btn, word] of [['#undoBtn', 'Undo'], ['#redoBtn', 'Redo'], ['#undoBtn', 'Undo again']]) {
      await press(page.locator(btn)); await sleep(500)
      now = await outlined(page)
      expect(now.who, `${word}, his row hidden: nothing is outlined`).toBeNull()
      expect(now.y, `${word}, his row hidden: the page goes nowhere`).toBe(0)
    }
    /* the filter cleared as a person clears it: the box pressed, its letters all picked and rubbed out in one keystroke
       (so the repaint that first draws his row is the whole table's) — a browser ends a keystroke in a text box by
       bringing its caret back into view, and the trip must not be undone by that */
    await press(page.locator('#qFilter'))
    await page.keyboard.press('Control+A')
    await page.keyboard.press('Backspace')
    await sleep(500)
    expect(await page.inputValue('#qFilter'), 'the filter box is empty').toBe('')
    expect(await held(), 'the Undo took the tick back').toBe(was)
    now = await outlined(page)
    expect(now.who, 'the filter cleared: the row the Undo changed is outlined').toBe(MAN)
    expect(now.y, 'and the page goes to it — the last ask\'s one trip').toBeGreaterThan(100)
    expect(now.onScreen).toBe(true)
    await top()
    await tickElsewhere(page, press)
    expect((await outlined(page)).y, 'and a later tick elsewhere leaves the page alone').toBe(0)
    expect(errs).toEqual([])
    await context.close()
  })

  const OWN = '#qtbl thead', PINNED = '[data-testid="qsticky-head"] .qfixed-scroll'
  /* a phone in Edit quals, the table slid so its second heading stands clear of the name column, the page scrolled to `y`
     (0: the table's own heading row is the one in reach; 320: the pinned copy under the top bar is) */
  async function phoneEditQuals(browser: Browser, baseURL: string | undefined, y: number) {
    const o = await open(browser, baseURL, { width: 402, height: 874 }, true)
    await go(o.page, 'quals'); await o.page.waitForSelector('#qtbl td.qname')
    await o.page.locator('#qEdit').tap(); await o.page.locator('#qEditQuals').tap(); await sleep(300)
    await o.page.evaluate(top => {
      const w = document.querySelector('#page-quals .qwrap') as HTMLElement, ths = [...document.querySelectorAll('#qtbl thead th[data-col]')]
      const name = document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect()
      w.scrollLeft += ths[1].getBoundingClientRect().left - name.right - 8
      window.scrollTo(0, top)
    }, y); await sleep(400)
    if (y) await expectPinned(o.page, 'qsticky-head', true, 'scrolled down, the pinned heading row shows')
    return o
  }
  /* the second and third headings of a heading row: the centre of the words, the centre of the heading, whether a
     finger on the words lands on that heading, and whether it stands clear of the edge scroll's band */
  const headsAt = (page: Page, row: string) => page.evaluate(sel => [1, 2].map(i => {
    const th = document.querySelectorAll<HTMLElement>(`${sel} th[data-col]`)[i]
    const l = th.querySelector('.qlbl')!.getBoundingClientRect(), t = th.getBoundingClientRect()
    const x = l.left + l.width / 2, y = l.top + l.height / 2
    return {
      col: th.dataset.col!, x, y, cx: t.left + t.width / 2, cy: t.top + t.height / 2, bottom: t.bottom,
      hit: document.elementFromPoint(x, y)?.closest('th') === th, clear: t.left + t.width / 2 < innerWidth - 48,
    }
  }), row)
  /* what a drag leaves on the page: lift frames up, landing marks and picked-up looks, and whether Undo has a step */
  const marks = (page: Page) => page.evaluate(() => ({
    frames: document.querySelectorAll('.lift-frame.lift').length,
    marks: document.querySelectorAll('#page-quals th.qdrop, #page-quals th.qdragging').length,
    undo: !document.querySelector('#undoBtn:disabled, #undoBtn[aria-disabled="true"]'),
  }))

  /* A SECOND FINGER DURING A DRAG (Astra's read, finding 1): the first finger holds a heading; a second goes down on
     another heading of the same row (or on the table below), moves sideways and lifts alone. Two fingers are never a
     column drag — nothing may be written, and nothing left on the page. The table's own heading row is the control: what
     it does is what the pinned row must do. */
  for (const [name, row, y, below] of [
    ['the table\'s own heading row', OWN, 0, false],
    ['the pinned heading row', PINNED, 320, false],
    ['the pinned heading row, the second finger on the table below', PINNED, 320, true],
  ] as const) {
    test(`[QUALS-PINNED-HEAD-NO-DRAG] phone, ${name}: a second finger put down, moved and lifted alone writes no column order`, async ({ browser, baseURL }) => {
      const { context, page, errs, cdp } = await phoneEditQuals(browser, baseURL, y)
      await page.evaluate(() => {
        const w = window as any
        w.__ups = []
        document.addEventListener('pointerup', e => w.__ups.push('up:' + (e.isPrimary ? 'first' : 'second')), true)
        document.addEventListener('pointercancel', e => w.__ups.push('cancel:' + (e.isPrimary ? 'first' : 'second')), true)
      })
      const h = await headsAt(page, row)
      expect(h.map(x => x.hit && x.clear), 'the headings stand in reach, clear of the edge').toEqual([true, true])
      const before = await colsOf(page), was = await marks(page)
      const A = [h[0].x, h[0].y]
      /* the second finger: on the next heading along (or on the table under it), slid a little way sideways */
      const by = below ? h[1].bottom + 160 : h[1].cy, b0 = [h[1].cx - 12, by], b1 = [h[1].cx + 12, by]
      await touch(cdp, 'touchStart', [A]); await sleep(80)
      const held = await marks(page)
      await touch(cdp, 'touchStart', [A, b0]); await sleep(60)
      for (let i = 1; i <= 10; i++) { await touch(cdp, 'touchMove', [A, [b0[0] + (b1[0] - b0[0]) * i / 10, b0[1]]]); await sleep(24) }
      await sleep(90)
      const mid = await marks(page)
      /* the second finger lifts alone: its own point (id 2, as `touch` numbers them) is the one released */
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: Math.round(b1[0]), y: Math.round(b1[1]), id: 2 }] }); await sleep(450)
      const lifted = { ...(await marks(page)), cols: await colsOf(page), ups: await page.evaluate(() => (window as any).__ups.slice()) }
      await touch(cdp, 'touchEnd', []); await sleep(450)
      const end = { ...(await marks(page)), cols: await colsOf(page), ups: await page.evaluate(() => (window as any).__ups.slice()) }
      console.log(`[F1] ${name}: ` + JSON.stringify({
        held, mid, lifted: { ...lifted, cols: lifted.cols.join() === before.join() ? 'unchanged' : lifted.cols.slice(0, 4) },
        end: { ...end, cols: end.cols.join() === before.join() ? 'unchanged' : end.cols.slice(0, 4) },
      }))
      expect(held.frames, 'the first finger picks its column up').toBe(1)
      expect(lifted.ups.filter((u: string) => u.endsWith('second')).length, 'the second finger was lifted, alone').toBe(1)
      expect(lifted.ups.filter((u: string) => u.endsWith('first')).length, 'the first finger still down').toBe(0)
      expect(lifted.cols, 'the second finger lifted: no column order is written').toEqual(before)
      expect(end.cols, 'nor when the first finger lifts').toEqual(before)
      expect(end.undo, 'Undo gains nothing').toBe(was.undo)
      expect(end.frames, 'no lift frame is left').toBe(0)
      expect(end.marks, 'no landing mark or picked-up look is left').toBe(0)
      expect(errs).toEqual([])
      await context.close()
    })
  }

  /* A FINGER THAT WOBBLES (the walk's B3): a drag along the row with about 40px of up-and-down wobble lifted nothing on a
     pinned heading, and was never tried on the table's own. The same wobbling drag is driven on both; the pinned row
     must do what the table's own does. */
  test('[QUALS-PINNED-HEAD-NO-DRAG] phone: a finger\'s drag that wobbles up and down does on a pinned heading what it does on the table\'s own', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phoneEditQuals(browser, baseURL, 0)
    const wobble = async (row: string) => {
      const h = await headsAt(page, row), before = await colsOf(page)
      expect(h[0].hit && h[1].clear, 'the headings stand in reach').toBe(true)
      await touch(cdp, 'touchStart', [[h[0].x, h[0].y]]); await sleep(60)
      const N = 16
      let lifted = 0
      for (let i = 1; i <= N; i++) {
        await touch(cdp, 'touchMove', [[h[0].x + (h[1].cx - h[0].x) * i / N, h[0].y + 40 * Math.sin(2 * Math.PI * i / N)]]); await sleep(24)
        lifted = Math.max(lifted, (await marks(page)).frames)
      }
      await sleep(90)
      const landing = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page-quals th.qdrop')].map(t => t.dataset.col))
      await touch(cdp, 'touchEnd', []); await sleep(500)
      const after = await colsOf(page)
      const moved = after.join() !== before.join()
      const left = await marks(page)
      if (moved) { await page.locator('#undoBtn').tap(); await sleep(300); expect(await colsOf(page)).toEqual(before) }
      return { lifted, landing, moved, order: after.slice(0, 4), framesLeft: left.frames, marksLeft: left.marks }
    }
    const own = await wobble(OWN)
    await page.evaluate(() => window.scrollTo(0, 320)); await sleep(400)
    await expectPinned(page, 'qsticky-head', true, 'scrolled down, the pinned heading row shows')
    const pinned = await wobble(PINNED)
    console.log('[F4] ' + JSON.stringify({ own, pinned }))
    expect(pinned, 'the pinned heading does what the table\'s own does').toEqual(own)
    expect(errs).toEqual([])
    await context.close()
  })

  /* a desktop in Edit quals, and two headings a mouse can reach in either row: clear of the name column and the right edge */
  async function deskEditQuals(browser: Browser, baseURL: string | undefined, vp = { width: 1000, height: 700 }, y = 320) {
    const o = await open(browser, baseURL, vp, false)
    const { page } = o
    await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
    await page.click('#qEdit'); await page.click('#qEditQuals')
    await page.waitForSelector('#qtbl thead th[data-col]')
    const pick = await page.evaluate(() => {
      const wr = (document.querySelector('#page-quals .qwrap') as HTMLElement).getBoundingClientRect()
      const nameR = document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect().right
      const ok = [...document.querySelectorAll<HTMLElement>('#qtbl thead th[data-col]')].filter(t => {
        const r = t.getBoundingClientRect()
        return r.left > nameR + 4 && r.right < Math.min(wr.right, window.innerWidth) - 40
      })
      return { n: ok.length, from: ok[0]?.dataset.col, to: ok[Math.min(3, ok.length - 1)]?.dataset.col }
    })
    expect(pick.n, 'headings in reach').toBeGreaterThan(2)
    if (y) {
      await page.evaluate(top => window.scrollTo(0, top), y); await sleep(400)
      await expectPinned(page, 'qsticky-head', true, 'scrolled down, the pinned heading row shows')
    }
    const centre = async (sel: string) => { const b = (await page.locator(sel).boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
    return { ...o, from: pick.from!, to: pick.to!, centre }
  }
  /* the pinned copy's column widths, as its markup carries them: they change when the window's width does, wherever the
     table is narrower than the window and its columns share out the extra */
  const pinnedWidths = (page: Page) => page.evaluate(sel => [...document.querySelectorAll<HTMLElement>(`${sel} col`)].map(c => c.style.width).join(), PINNED)
  const tableFits = (page: Page) => page.evaluate(() => { const w = document.querySelector('#page-quals .qwrap') as HTMLElement; return w.scrollWidth <= w.clientWidth + 1 })

  /* A REDRAW THAT CHANGES THE COLUMN WIDTHS (the narrow read of the fix round, finding 1): on a desktop wider than the
     table's least width the columns share out the extra, so a change of the window's width mid-drag measures them again,
     the pinned copy's markup reads differently and is set again — the pressed pinned heading lost its picked-up look and
     the landing mark went until the next move. The drag puts its look back whenever that markup is set again. */
  test('[QUALS-PINNED-HEAD-NO-DRAG] wide desktop: the window narrowed during a drag begun on a pinned heading leaves its picked-up look, one landing mark and the frame', async ({ browser, baseURL }) => {
    const { context, page, errs, from, to, centre } = await deskEditQuals(browser, baseURL, { width: 2400, height: 900 })
    test.skip(!(await tableFits(page)), 'the table is wider than the window here: its columns share out no extra width')
    const before = await colsOf(page)
    const a = await centre(`${PINNED} th[data-col="${from}"] .qlbl`), b = await centre(`${PINNED} th[data-col="${to}"]`)
    await page.mouse.move(a.x, a.y); await page.mouse.down()
    await page.mouse.move(b.x, b.y, { steps: 8 })
    const look = () => page.evaluate(([sel, k]) => ({
      held: !!document.querySelector(`${sel} th[data-col="${k}"]`)?.classList.contains('qdragging'),
      lit: document.querySelectorAll('#page-quals th.qdrop').length,
      frames: document.querySelectorAll('.lift-frame.lift').length,
    }), [PINNED, from])
    expect(await look(), 'mid-drag: picked up, one landing mark, one frame').toEqual({ held: true, lit: 1, frames: 1 })
    const w0 = await pinnedWidths(page)
    await page.setViewportSize({ width: 2100, height: 900 }); await sleep(500)
    expect(await pinnedWidths(page), 'the narrower window gave the pinned copy new column widths: its markup was set again').not.toBe(w0)
    const afterRedraw = await look()
    await page.mouse.move(b.x + 1, b.y)
    const afterMove = await look()
    console.log('[G1] ' + JSON.stringify({ afterRedraw, afterMove }))
    expect(afterRedraw, 'the markup set again: the pressed heading keeps its picked-up look and the landing mark').toEqual({ held: true, lit: 1, frames: 1 })
    expect(afterMove, 'and after the next move').toEqual({ held: true, lit: 1, frames: 1 })
    await page.mouse.up(); await sleep(300)
    expect((await colsOf(page)).indexOf(from), 'the drop still lands the column to the right of where it stood').toBeGreaterThan(before.indexOf(from))
    expect(await marks(page), 'nothing is left behind, and Undo has its step').toEqual({ frames: 0, marks: 0, undo: true })
    await page.click('#undoBtn'); await sleep(300)
    expect(await colsOf(page), 'one Undo puts it back').toEqual(before)
    expect(errs).toEqual([])
    await context.close()
  })

  /* the same redraw during a drag begun on the table's OWN heading, the page then scrolled so the pinned row shows: the
     drag's marks are on the table, which is not drawn again, and the pinned copy — which never wore the picked-up look —
     gains none */
  test('[QUALS-PINNED-HEAD-NO-DRAG] wide desktop: the window narrowed during a drag begun on the table\'s own heading, the pinned row showing, changes nothing of the drag', async ({ browser, baseURL }) => {
    const { context, page, errs, from, to, centre } = await deskEditQuals(browser, baseURL, { width: 2400, height: 900 }, 0)
    test.skip(!(await tableFits(page)), 'the table is wider than the window here: its columns share out no extra width')
    const before = await colsOf(page)
    const a = await centre(`${OWN} th[data-col="${from}"] .qlbl`), b = await centre(`${OWN} th[data-col="${to}"]`)
    await page.mouse.move(a.x, a.y); await page.mouse.down()
    await page.mouse.move(b.x, b.y, { steps: 8 })
    /* the page scrolled under the held pointer: the heading row in reach is now the pinned one */
    await page.mouse.wheel(0, 320); await sleep(500)
    await expectPinned(page, 'qsticky-head', true, 'scrolled down, the pinned heading row shows')
    const look = () => page.evaluate(([own, pin, k]) => ({
      held: !!document.querySelector(`${own} th[data-col="${k}"]`)?.classList.contains('qdragging'),
      lit: document.querySelectorAll('#page-quals th.qdrop').length,
      frames: document.querySelectorAll('.lift-frame.lift').length,
      pinnedLook: document.querySelectorAll(`${pin} th.qdragging, ${pin} th.qdrop`).length,
    }), [OWN, PINNED, from])
    const was = await look()
    expect(was, 'mid-drag, scrolled: the table\'s heading picked up, its one landing mark, the frame; nothing on the pinned copy').toEqual({ held: true, lit: 1, frames: 1, pinnedLook: 0 })
    const w0 = await pinnedWidths(page)
    await page.setViewportSize({ width: 2100, height: 900 }); await sleep(500)
    expect(await pinnedWidths(page), 'the narrower window gave the pinned copy new column widths').not.toBe(w0)
    expect(await look(), 'the pinned copy set again: the drag\'s marks stand as they stood').toEqual(was)
    await page.mouse.up(); await sleep(300)
    expect((await colsOf(page)).indexOf(from), 'the drop lands the column where the pointer chose').toBe(before.indexOf(to))
    expect(await marks(page), 'nothing is left behind, and Undo has its step').toEqual({ frames: 0, marks: 0, undo: true })
    await page.click('#undoBtn'); await sleep(300)
    expect(await colsOf(page), 'one Undo puts it back').toEqual(before)
    expect(errs).toEqual([])
    await context.close()
  })

  /* ANOTHER KIND OF POINTER DURING A FINGER'S DRAG (the narrow read's third suspicion — a touch-screen laptop): a finger
     holds a pinned heading; a mouse presses another. The press is the first of its own kind, so it was taken for the
     start of a drag and took the live one over without cancelling it. It cancels the finger's drag and starts nothing.
     (The table's own heading row: src/ui/quals.test.tsx, "a press by another kind of pointer…".) */
  test('[QUALS-PINNED-HEAD-NO-DRAG] phone: a mouse pressed on another pinned heading during a finger\'s drag cancels the drag and starts none', async ({ browser, baseURL }) => {
    const { context, page, errs, cdp } = await phoneEditQuals(browser, baseURL, 320)
    const h = await headsAt(page, PINNED)
    expect(h.map(x => x.hit && x.clear), 'the headings stand in reach, clear of the edge').toEqual([true, true])
    const before = await colsOf(page), was = await marks(page)
    await touch(cdp, 'touchStart', [[h[0].x, h[0].y]]); await sleep(80)
    expect((await marks(page)).frames, 'the finger picks its column up').toBe(1)
    await page.mouse.move(h[1].cx, h[1].cy); await page.mouse.down(); await sleep(120)
    const pressed = await marks(page)
    await page.mouse.move(h[1].cx + 6, h[1].cy); await page.mouse.up(); await sleep(300)
    const released = { ...(await marks(page)), cols: await colsOf(page) }
    await touch(cdp, 'touchEnd', []); await sleep(450)
    const end = { ...(await marks(page)), cols: await colsOf(page) }
    console.log('[G3] ' + JSON.stringify({ pressed, released: { ...released, cols: released.cols.join() === before.join() ? 'unchanged' : released.cols.slice(0, 4) }, end: { ...end, cols: end.cols.join() === before.join() ? 'unchanged' : end.cols.slice(0, 4) } }))
    expect(pressed, 'the mouse pressed: the finger\'s drag is let go — no frame, no mark').toEqual({ frames: 0, marks: 0, undo: was.undo })
    expect(released.cols, 'the mouse released: nothing written').toEqual(before)
    expect(end.cols, 'the finger lifted: nothing written').toEqual(before)
    expect({ frames: end.frames, marks: end.marks, undo: end.undo }, 'and nothing left on the page').toEqual({ frames: 0, marks: 0, undo: was.undo })
    expect(errs).toEqual([])
    await context.close()
  })

  /* A REDRAW OF THE PAGE MID-DRAG (the fresh Opus read, finding 2): the pinned copy's markup was set again on every
     render, so anything that drew the page again while a pinned heading was held — a resize, a phone's toolbar folding —
     wiped its picked-up look. The table's own heading never lost it: its markup is set only when it changes. */
  test('[QUALS-PINNED-HEAD-NO-DRAG] desktop: the page drawn again during a drag begun on a pinned heading leaves its picked-up look and one landing mark', async ({ browser, baseURL }) => {
    const { context, page, errs, from, to, centre } = await deskEditQuals(browser, baseURL)
    const before = await colsOf(page)
    const a = await centre(`${PINNED} th[data-col="${from}"] .qlbl`), b = await centre(`${PINNED} th[data-col="${to}"]`)
    await page.mouse.move(a.x, a.y); await page.mouse.down()
    await page.mouse.move(b.x, b.y, { steps: 8 })
    const look = () => page.evaluate(([sel, k]) => ({
      held: !!document.querySelector(`${sel} th[data-col="${k}"]`)?.classList.contains('qdragging'),
      lit: document.querySelectorAll('#page-quals th.qdrop').length,
      frames: document.querySelectorAll('.lift-frame.lift').length,
    }), [PINNED, from])
    expect(await look(), 'mid-drag: picked up, one landing mark, one frame').toEqual({ held: true, lit: 1, frames: 1 })
    /* the window says it was resized */
    await page.evaluate(() => window.dispatchEvent(new Event('resize'))); await sleep(400)
    await page.mouse.move(b.x + 1, b.y)
    const afterEvent = await look()
    /* and the window really changes height, as a phone's does when its toolbar folds */
    await page.setViewportSize({ width: 1000, height: 660 }); await sleep(500)
    await page.mouse.move(b.x + 2, b.y)
    const afterSize = await look()
    console.log('[F3] ' + JSON.stringify({ afterEvent, afterSize }))
    expect(afterEvent, 'after a resize is announced, the pressed heading keeps its picked-up look and the one landing mark').toEqual({ held: true, lit: 1, frames: 1 })
    expect(afterSize, 'and after the window really changes size').toEqual({ held: true, lit: 1, frames: 1 })
    await page.mouse.up(); await sleep(300)
    const after = await colsOf(page)
    expect(after.indexOf(from), 'the drop still lands the column').toBe(before.indexOf(to))
    expect(await marks(page), 'nothing is left behind, and Undo has its step').toEqual({ frames: 0, marks: 0, undo: true })
    await page.click('#undoBtn'); await sleep(300)
    expect(await colsOf(page), 'one Undo puts it back').toEqual(before)
    expect(errs).toEqual([])
    await context.close()
  })

  /* CARRIED TO THE EDGE (the fresh Opus read, Q7 b): a pinned heading held at the table's right edge runs the table's
     sideways scroll, and the pinned row keeps in step with it. */
  test('[QUALS-PINNED-HEAD-NO-DRAG] desktop: a pinned heading carried to the edge scrolls the table and the pinned row sideways together, drops, and Undo puts it back', async ({ browser, baseURL }) => {
    const { context, page, errs, from, centre } = await deskEditQuals(browser, baseURL)
    const before = await colsOf(page)
    const a = await centre(`${PINNED} th[data-col="${from}"] .qlbl`)
    const edge = await page.evaluate(() => {
      const w = document.querySelector('#page-quals .qwrap') as HTMLElement, r = w.getBoundingClientRect()
      return { x: Math.min(r.right, window.innerWidth) - 10, left: w.scrollLeft, room: w.scrollWidth - w.clientWidth - w.scrollLeft }
    })
    expect(edge.room, 'the table has room to scroll sideways').toBeGreaterThan(40)
    /* how far each pinned heading stands from its column's own heading, sideways: 0 while the two rows are in step */
    const step = () => page.evaluate(sel => {
      const w = document.querySelector('#page-quals .qwrap') as HTMLElement
      const d = [...document.querySelectorAll<HTMLElement>(`${sel} th[data-col]`)].map(p =>
        Math.abs(p.getBoundingClientRect().left - document.querySelector(`#qtbl thead th[data-col="${p.dataset.col}"]`)!.getBoundingClientRect().left))
      return { left: w.scrollLeft, apart: Math.max(...d) }
    }, PINNED)
    expect((await step()).apart, 'at rest the pinned headings stand over their columns').toBeLessThan(1.01)
    await page.mouse.move(a.x, a.y); await page.mouse.down()
    await page.mouse.move(edge.x, a.y, { steps: 10 }); await sleep(900)
    const mid = await step()
    expect(mid.left, 'held at the right edge, the table scrolls sideways').toBeGreaterThan(edge.left + 20)
    expect(mid.apart, 'and the pinned row scrolls with it').toBeLessThan(2.01)
    expect((await marks(page)).frames, 'the column still wears its lift frame').toBe(1)
    await page.mouse.up(); await sleep(400)
    const after = await colsOf(page)
    expect(after.indexOf(from), 'dropped, the column has moved right').toBeGreaterThan(before.indexOf(from))
    expect((await step()).apart, 'the two rows still in step').toBeLessThan(1.01)
    expect(await marks(page), 'nothing is left behind, and Undo has its step').toEqual({ frames: 0, marks: 0, undo: true })
    await page.click('#undoBtn'); await sleep(300)
    expect(await colsOf(page), 'one Undo puts it back').toEqual(before)
    expect(errs).toEqual([])
    await context.close()
  })

  /* THE ✕ ON A PINNED HEADING ([QUALS-PINNED-X-DEAD], 23 Dec 26), by mouse and by finger: a column no rule reads goes at
     the first press; one the rules read asks first and goes at the second, also after the page has moved between the two;
     Undo and Redo as from the table; and each time a column goes or comes back, every pinned heading stands over its
     own column again (D993, D1870) — the last column too, where the table's sideways range shrinks under the row. */
  for (const [label, vp, phone] of SIZES) {
    test(`[QUALS-PINNED-X-DEAD] ${label}: the ✕ on a pinned heading removes its column as the table's own does, and the row stays over its columns`, async ({ browser, baseURL }) => {
      const { context, page, errs, press } = await open(browser, baseURL, vp, phone)
      await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
      await press(page.locator('#qEdit')); await press(page.locator('#qEditQuals')); await sleep(300)
      await page.evaluate(() => window.scrollTo(0, 320)); await sleep(400)
      await expectPinned(page, 'qsticky-head', true, 'scrolled down, the pinned heading row shows')
      const before = await colsOf(page)
      const without = (k: string) => before.filter(c => c !== k)
      expect(before).toEqual(expect.arrayContaining(['nvg', 'scDay', 'mgmt', 'tf']))

      /* the table slid until the column stands in reach, then the middle of its pinned ✕ pressed — which must be what a
         press there lands on */
      const pressX = async (col: string) => {
        await page.evaluate(k => {
          const w = document.querySelector('#page-quals .qwrap') as HTMLElement
          const name = document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect()
          const r = document.querySelector(`#qtbl thead th[data-col="${k}"]`)!.getBoundingClientRect()
          if (r.left < name.right + 4 || r.right > window.innerWidth - 8) w.scrollLeft += r.left - name.right - 8
        }, col); await sleep(300)
        const at = await page.evaluate(([sel, k]) => {
          const x = document.querySelector(`${sel} th[data-col="${k}"] [data-del]`)!, r = x.getBoundingClientRect()
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2
          return { cx, cy, hit: document.elementFromPoint(cx, cy) === x }
        }, [PINNED, col])
        expect(at.hit, `the press lands on ${col}'s own pinned ✕`).toBe(true)
        if (phone) await page.touchscreen.tap(at.cx, at.cy)
        else {
          await page.mouse.move(at.cx, at.cy); await page.mouse.down()
          expect((await marks(page)).frames, 'a press on the ✕ lifts no column').toBe(0)
          await page.mouse.up()
        }
        await sleep(400)
        const m = await marks(page)
        expect([m.frames, m.marks], 'and leaves no drag behind').toEqual([0, 0])
      }
      /* the pinned headings are the table's, in its order, each over its own column */
      const inStep = async (when: string) => {
        const d = await page.evaluate(sel => {
          const own = [...document.querySelectorAll<HTMLElement>('#qtbl thead th[data-col]')]
          const pin = [...document.querySelectorAll<HTMLElement>(`${sel} th[data-col]`)]
          return {
            same: own.map(t => t.dataset.col).join() === pin.map(t => t.dataset.col).join(),
            apart: Math.max(...pin.map((p, i) => {
              const a = p.getBoundingClientRect(), b = own[i]?.getBoundingClientRect()
              return b ? Math.max(Math.abs(a.left - b.left), Math.abs(a.right - b.right)) : 999
            })),
          }
        }, PINNED)
        expect(d.same, `${when}: the pinned row carries the table's columns`).toBe(true)
        expect(d.apart, `${when}: each pinned heading stands over its column`).toBeLessThan(1.01)
      }
      const undo = async () => { await press(page.locator('#undoBtn')); await sleep(400) }
      const redo = async () => { await press(page.locator('#redoBtn')); await sleep(400) }
      const rows = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#qtbl td.qname')].map(t => t.dataset.person))
      await inStep('at the start')
      const men = await rows()

      /* no rule reads NVG: one press */
      await pressX('nvg')
      expect(await colsOf(page), 'one press removes a column no rule reads').toEqual(without('nvg'))
      await inStep('NVG gone')
      await undo()
      expect(await colsOf(page), 'one Undo brings it back').toEqual(before)
      await inStep('NVG back')
      await redo()
      expect(await colsOf(page), 'Redo takes it off again').toEqual(without('nvg'))
      await undo()
      expect(await colsOf(page)).toEqual(before)

      /* the SC rules read SC DAY: it asks first */
      await pressX('scDay')
      expect(await colsOf(page), 'the first press only asks').toEqual(before)
      await expect(page.locator(`${PINNED} th[data-col="scDay"] [data-del]`), 'the pinned ✕ reads remove?').toHaveText('remove?')
      await expect(page.locator('#toastEl'), 'with the table\'s own message').toContainText('Press REMOVE? to take it off the LoX')
      await inStep('SC DAY asking')
      /* the page moved between the two presses, down and sideways */
      await page.evaluate(() => { window.scrollBy(0, 60); (document.querySelector('#page-quals .qwrap') as HTMLElement).scrollLeft += 40 }); await sleep(400)
      await pressX('scDay')
      expect(await colsOf(page), 'the second press removes it').toEqual(without('scDay'))
      await inStep('SC DAY gone')
      await undo()
      expect(await colsOf(page), 'one Undo brings it back').toEqual(before)
      await inStep('SC DAY back')

      /* the last column, with the table slid to its right-hand end */
      expect(before[before.length - 1], 'TF is the last column').toBe('tf')
      await page.evaluate(() => { const w = document.querySelector('#page-quals .qwrap') as HTMLElement; w.scrollLeft = w.scrollWidth }); await sleep(400)
      await pressX('tf')
      expect(await colsOf(page), 'the last column goes').toEqual(without('tf'))
      await inStep('the last column gone')
      await undo()
      expect(await colsOf(page)).toEqual(before)
      await inStep('the last column back')

      expect(await page.locator(`${PINNED} th[data-col="mgmt"]`).count()).toBe(1)
      expect(await page.locator(`${PINNED} th[data-col="mgmt"] [data-del]`).count(), 'Management has no ✕ (D1502)').toBe(0)
      expect(await rows(), 'no press on a ✕ re-sorted the table').toEqual(men)
      expect(errs).toEqual([])
      await context.close()
    })
  }

  /* the table slid until the column stands clear of the name column, and the middle of its ✕ in the row named */
  const reachX = async (page: Page, row: string, col: string) => {
    await page.evaluate(k => {
      const w = document.querySelector('#page-quals .qwrap') as HTMLElement
      const name = document.querySelector('#qtbl thead th[data-sort="cs"]')!.getBoundingClientRect()
      w.scrollLeft += document.querySelector(`#qtbl thead th[data-col="${k}"]`)!.getBoundingClientRect().left - name.right - 8
    }, col); await sleep(300)
    const at = await page.evaluate(([sel, k]) => {
      const x = document.querySelector(`${sel} th[data-col="${k}"] [data-del]`)!, r = x.getBoundingClientRect()
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      return { x: cx, y: cy, hit: document.elementFromPoint(cx, cy) === x }
    }, [row, col])
    expect(at.hit, `the press lands on ${col}'s own ✕`).toBe(true)
    return at
  }

  /* A MOUSE'S PRESS ON A ✕ WHILE A FINGER HOLDS A HEADING: the sibling of "a mouse pressed on another pinned heading…"
     above. The competing press ends the finger's drag and writes nothing, so its click removes nothing either; the
     mouse's next press, by itself, does. */
  for (const [where, row, y] of [['pinned', PINNED, 320], ['the table\'s own', OWN, 0]] as const) {
    test(`[QUALS-PINNED-X-DEAD] phone: a mouse pressed on a ✕ (${where}) while a finger holds a heading removes nothing`, async ({ browser, baseURL }) => {
      const { context, page, errs, cdp } = await phoneEditQuals(browser, baseURL, y)
      const x = await reachX(page, row, 'nvg')
      const before = await colsOf(page), was = await marks(page)
      const held = (await page.locator(`${row} th[data-col="imc"] .qlbl`).boundingBox())!
      await touch(cdp, 'touchStart', [[held.x + held.width / 2, held.y + held.height / 2]]); await sleep(80)
      expect((await marks(page)).frames, 'the finger picks its column up').toBe(1)
      await page.mouse.move(x.x, x.y); await page.mouse.down(); await sleep(60); await page.mouse.up(); await sleep(300)
      expect(await colsOf(page), 'the mouse\'s click: nothing removed').toEqual(before)
      await touch(cdp, 'touchEnd', []); await sleep(450)
      expect(await colsOf(page), 'the finger lifted: nothing written').toEqual(before)
      expect(await marks(page), 'and nothing left on the page').toEqual({ frames: 0, marks: 0, undo: was.undo })
      await page.mouse.down(); await page.mouse.up(); await sleep(300)
      expect(await colsOf(page), 'a press by itself removes it').toEqual(before.filter(k => k !== 'nvg'))
      expect(errs).toEqual([])
      await context.close()
    })
  }

  /* A QUICK DOUBLE TAP ON A ✕ (walked, 23 Dec 26): the next heading slides under the finger, so the second tap took a
     second column off, or said yes to SC DAY's question before it could be read. In either heading row a ✕ pressed within
     half a second of the last one that did something does nothing. The two presses are sent without waiting for the page
     in between, as a finger does, and the page's own record of them says how far apart they were. */
  for (const [label, vp, phone] of SIZES) for (const [where, row, y] of [['the pinned row', PINNED, 320], ['the table\'s own heading', OWN, 0]] as const) {
    test(`[QUALS-PINNED-X-DEAD] ${label}: a quick second press on a ✕ in ${where} does nothing, a later one works`, async ({ browser, baseURL }) => {
      test.setTimeout(60_000)
      const { context, page, errs, press, cdp } = await open(browser, baseURL, vp, phone)
      await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
      await press(page.locator('#qEdit')); await press(page.locator('#qEditQuals')); await sleep(300)
      await page.evaluate(top => {
        window.scrollTo(0, top)
        window.addEventListener('click', e => (window as any).xPresses?.push({ at: e.timeStamp, on: (e.target as Element).closest<HTMLElement>('[data-del]')?.dataset.del }), true)
      }, y); await sleep(400)
      await expectPinned(page, 'qsticky-head', !!y, 'the heading row in reach is the one named')
      const before = await colsOf(page)
      const men = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#qtbl td.qname')].map(t => t.dataset.person))
      const order = await men()
      const send = (at: { x: number; y: number }, n: number): Promise<unknown>[] => phone
        ? [touch(cdp, 'touchStart', [[at.x, at.y]]), touch(cdp, 'touchEnd', [])]
        : ['mousePressed', 'mouseReleased'].map(type => cdp.send('Input.dispatchMouseEvent', { type: type as any, x: at.x, y: at.y, button: 'left', clickCount: n }))
      for (const col of ['nvg', 'scDay']) for (const gap of [80, 200, 700]) {
        const quick = gap < 500
        const at = await reachX(page, row, col)
        if (!phone) await page.mouse.move(at.x, at.y)
        await page.evaluate(() => { (window as any).xPresses = [] })
        const first = send(at, 1); await sleep(gap)
        await Promise.all([...first, ...send(at, 2)]); await sleep(300)
        const got: { at: number; on?: string }[] = await page.evaluate(() => (window as any).xPresses)
        const now = await colsOf(page), note = await page.locator('#toastEl').textContent()
        const apart = got.length === 2 ? got[1].at - got[0].at : -1
        console.log('[DOUBLE] ' + JSON.stringify({ label, where, col, gap, apart: Math.round(apart), on: got.map(g => g.on), gone: before.filter(k => !now.includes(k)) }))
        /* on the phone IMC slides under the finger from the right; the desktop's table is at its right-hand end, so NAAR
           comes from the left, and that one asks first */
        const next = phone ? 'imc' : 'naar'
        expect(got.map(g => g.on), 'both presses land on a ✕').toEqual([col, col === 'nvg' ? next : col])
        if (quick) expect(apart, 'the two came as a quick double press').toBeLessThan(500)
        else expect(apart, 'the two came well apart').toBeGreaterThanOrEqual(500)
        if (col === 'nvg') {
          expect(now, `${gap} ms on NVG`).toEqual(before.filter(k => k !== 'nvg' && (quick || !phone || k !== next)))
          expect(note, 'the message is of the last press that did something').toContain(quick ? 'NVG removed' : phone ? 'IMC removed' : 'NAAR is read by')
          expect(await page.locator(`${row} th[data-col].arm`).count(), 'a quick press asks nothing').toBe(quick || phone ? 0 : 1)
          await press(page.locator('#undoBtn')); await sleep(400)
          if (!quick && phone) { await press(page.locator('#undoBtn')); await sleep(400) }
        } else if (quick) {
          expect(now, `${gap} ms on SC DAY: it still asks`).toEqual(before)
          await expect(page.locator(`${row} th[data-col="scDay"] [data-del]`)).toHaveText('remove?')
          expect(note).toContain('Press REMOVE? to take it off the LoX')
          /* Edit quals off and on again takes the question back */
          await press(page.locator('#qEditQuals')); await press(page.locator('#qEditQuals')); await sleep(400)
          await page.evaluate(top => window.scrollTo(0, top), y); await sleep(300)
        } else {
          expect(now, `${gap} ms on SC DAY: the second press says yes`).toEqual(before.filter(k => k !== 'scDay'))
          await press(page.locator('#undoBtn')); await sleep(400)
        }
        expect(await colsOf(page), 'put back').toEqual(before)
        expect(await men(), 'no press re-sorted the table').toEqual(order)
        expect((await marks(page)).frames, 'and none lifted a column').toBe(0)
      }
      expect(errs).toEqual([])
      await context.close()
    })
  }

  /* THE DOORS THAT STAY SHUT (the fresh Opus read, Q7 c): only an admin in Edit quals moves a column. A member editing
     his own row, an admin editing outside Edit quals and an admin not editing at all press a pinned heading and move
     along the row: nothing lifts and nothing is written. */
  for (const [name, who, steps] of [
    ['a member, editing', 'user', ['#qEdit']],
    ['an admin editing, outside Edit quals', 'a', ['#qEdit']],
    ['an admin, not editing', 'a', []],
  ] as const) {
    test(`[QUALS-PINNED-HEAD-NO-DRAG] desktop, ${name}: a press on a pinned heading moved along the row lifts nothing and writes nothing`, async ({ browser, baseURL }) => {
      const { context, page, errs } = await open(browser, baseURL, { width: 1000, height: 700 }, false, who)
      await go(page, 'quals'); await page.waitForSelector('#qtbl td.qname')
      for (const s of steps) { await page.click(s); await sleep(300) }
      if (who === 'user') expect(await page.locator('#qEditQuals').count(), 'a member has no Edit quals').toBe(0)
      await page.evaluate(() => window.scrollTo(0, 320)); await sleep(400)
      await expectPinned(page, 'qsticky-head', true, 'scrolled down, the pinned heading row shows')
      const heads = () => page.evaluate(() => [...document.querySelectorAll('#qtbl thead th')].map(t => (t.textContent || '').replace(/[▲▼]/g, '').trim()))
      const before = await heads(), was = await marks(page)
      expect(await page.locator(`${PINNED} th[data-col], ${PINNED} [data-del]`).count(), 'no pinned heading is a column to drag or remove').toBe(0)
      /* the first qualification headings: after the name, initials, flight and CAT */
      const pts = await page.evaluate(sel => [4, 6].map(i => {
        const r = document.querySelectorAll(`${sel} th[data-sort]`)[i].getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      }), PINNED)
      await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down()
      await page.mouse.move(pts[1].x, pts[1].y, { steps: 8 })
      expect(await marks(page), 'mid-press: no frame, no mark').toEqual({ frames: 0, marks: 0, undo: was.undo })
      await page.mouse.up(); await sleep(300)
      expect(await heads(), 'the columns stand as they stood').toEqual(before)
      expect(await marks(page), 'and nothing was written: Undo has gained no step').toEqual({ frames: 0, marks: 0, undo: was.undo })
      expect(errs).toEqual([])
      await context.close()
    })
  }
})
