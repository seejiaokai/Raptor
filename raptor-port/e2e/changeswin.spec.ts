import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { go } from './app'

/* [DRAFT-PENDING] — the ONE CHANGES WINDOW, in a real browser (the owner's D167, D168, D170, D171, D172; the design of
   record docs/mock/changes-window.html, option A). What only a real browser can prove: the window floats ABOVE the edit
   week and the board (a finger pressing it lands on it — bug-check order §6), nothing is PAINTED on a changed puck of a
   day not yet published (his D4585 took "new" out: no number, no gold dot, no OG tag), the phone panel and its bar after a
   tap, which of two windows is in front (Astra DP-10), and no sideways page scroll. */

const PHONE = { width: 390, height: 844 }
const DESK = { width: 1440, height: 900 }

async function signIn(page: Page, u: string, p: string) {
  await page.waitForSelector('#luser')
  await page.fill('#luser', u)
  await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(400)
}
async function signOut(page: Page) {
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /Logout/.test(x.textContent || '')) as HTMLElement | undefined
    if (b) b.click(); else (window as any).logout?.()
  })
  await page.waitForSelector('#luser')
}
/* Hex (a seeded member account) is given the admin role in place through the localhost bridge — the role only, not
   the world (bug-check order §7.7) — and puts two men on Tuesday's first line; then Saber signs in. So the two changes
   are ANOTHER person's, and Saber has never looked at them. */
async function hexEditsThenSaber(page: Page) {
  await page.goto('/')
  await signIn(page, 'hex', 'x')
  await page.evaluate(() => { (window as any).raptorRole('admin') })
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    w.fillSlot('1.0.0.0.p', 'casper'); w.fillSlot('1.0.0.0.w', 'bane'); w.afterSchedMutate()
  })
  await page.waitForTimeout(300)
  await signOut(page)
  await signIn(page, 'ad', 'a')
  await go(page, 'editsched')
}
/* what a finger pressing the middle of the window's bar and its list lands on */
async function hitInside(page: Page, sel: string) {
  return page.evaluate(sel => {
    const win = document.querySelector(sel) as HTMLElement | null
    if (!win) return { bar: false, body: false }
    const at = (el: Element | null) => { if (!el) return null; const r = el.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) }
    const hb = at(win.querySelector('.win-ttl')), hy = at(win.querySelector('.cw-body'))
    return { bar: !!hb && win.contains(hb), body: !!hy && win.contains(hy) }
  }, sel)
}

for (const [label, size] of [['desktop', DESK], ['phone', PHONE]] as const) {
  test.describe(`the changes window — ${label}`, () => {
    test.use({ viewport: size })

    test('another person\'s changes: the day shows the History clock, no number and no tag on the changed pucks, and the window floats above the week', async ({ page }) => {
      await hexEditsThenSaber(page)
      const head = page.locator('#eWeek .day[data-day="1"] .day-head'), chip = head.locator('.dhist').first()
      /* D4585: before, "2 new" on the heading, 2 on the top clock and a dotted "OG" on each puck (D170, D172) */
      const quiet = async () => {
        await expect(chip).toBeVisible()
        await expect(chip).toHaveText('')
        await expect(head.locator('.dpend:not(.dhist)'), 'no count on the heading').toHaveCount(0)
        await expect(page.locator('#histBtn')).toHaveText('')
      }
      await quiet()
      for (const k of ['1.0.0.0.p', '1.0.0.0.w']) expect(await page.$eval(`#eWeek [data-slot="${k}"]`, e => getComputedStyle(e, '::after').content), `${k}: no tag painted`).toBe('none')

      await chip.click()
      await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
      const hit = await hitInside(page, '.chgwin')
      expect(hit.bar, 'a press on the bar lands on the window').toBe(true)
      expect(hit.body, 'a press on the list lands on the window').toBe(true)
      await expect(page.locator('.chgwin .cw-l')).toHaveCount(2)
      /* no sideways page scroll with it open */
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)

      if (label === 'phone') {
        const box = await page.locator('.chgwin').boundingBox()
        expect(Math.round(box!.x), 'the phone panel: 12px from the left').toBe(12)
        expect(Math.round(size.width - (box!.x + box!.width)), '…and from the right').toBe(12)
      }

      /* a tap takes the schedule there; the window stays (on a phone as its slim bar) */
      await page.locator('.chgwin button.cw-l').first().click()
      await page.waitForTimeout(500)
      await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
      if (label === 'phone') {
        await expect(page.locator('.chgwin.bar')).toBeVisible()
        await page.click('.chgwin.bar .cw-barbtn')
        await expect(page.locator('.chgwin:not(.bar) .cw-l').first()).toBeVisible()
      }
      /* looked at and closed, the day reads as it did */
      await page.click('.chgwin .win-x')
      await expect(page.locator('.chgwin:not([hidden])')).toHaveCount(0)
      await quiet()
    })

    test('the window floats above the scheduler board too', async ({ page }) => {
      await hexEditsThenSaber(page)
      await page.evaluate(() => (window as any).openScheduler(1))
      await page.waitForSelector('#schedBoard')
      await page.click('#sbHist')
      await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
      const hit = await hitInside(page, '.chgwin')
      expect(hit.bar && hit.body, 'over the board, a press lands on the window').toBe(true)
    })

    /* WHICH LIST EACH COUNT AND CLOCK OPENS (his D4290 as D4585 leaves it: a count what goes out, a clock everything), the
       doors pressed for real. Every row and state: src/ui/changes-doors.test.tsx */
    test('"N pending" opens "To go out", a clock "All changes", with someone else\'s changes never looked at', async ({ page }) => {
      await hexEditsThenSaber(page)
      const on = page.locator('.chgwin .win-tab.on'), shut = () => page.click('.chgwin .win-x')
      const chip = page.locator('#eWeek .day[data-day="1"] .day-head [data-pendlist]').first()
      await page.click('#histBtn'); await expect(on, 'the top clock').toHaveText(/^\s*All changes/)
      await expect(page.locator('.chgwin .cw-l'), 'Hex\'s two').toHaveCount(2)
      await expect(page.locator('.chgwin .cw-view [aria-checked="true"]')).toHaveText('Affects schedule'); await shut()
      /* Tuesday goes out with Hex's two in it, then two changes of Saber's wait */
      await page.evaluate(() => {
        const w = window as any, g = w.signOf(1); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
        w.setDayApproved(1, true); w.txtSet('ap:1.0.str', '06:10'); w.txtSet('ap:1.1.str', '06:20'); w.afterSchedMutate()
      })
      await expect(chip).toHaveText(/^2\s*pending$/)
      expect(await chip.evaluate(e => e.children.length), 'nothing drawn beside the number').toBe(0)
      await chip.click()
      await expect(on, 'the count').toHaveText(/^\s*To go out/)
      await expect(page.locator('.chgwin .pl-item')).toHaveCount(2)
      await shut()
      await expect(chip, 'looking at it changes nothing').toHaveText(/^2\s*pending$/)
      await page.click('#histBtn')
      await expect(on, 'the top clock, with a day out').toHaveText(/^\s*All changes/)
      await page.click('#histBtn')
      await expect(page.locator('.chgwin:not([hidden])'), 'a second press closes it').toHaveCount(0)
    })

    test('the Scheduler Board\'s History opens its day\'s "All changes", and its button looks the same with someone else\'s changes there as with none', async ({ page }) => {
      /* the button at rest: no pointer over it, no keys on it */
      const look = async () => {
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await page.mouse.move(2, size.height - 2); await page.waitForTimeout(400)
        return (await page.locator('#sbHist').screenshot()).toString('base64')
      }
      const board = async () => { await page.evaluate(() => (window as any).openScheduler(1)); await page.waitForSelector('#sbHist') }
      const on = page.locator('.chgwin .win-tab.on')
      await page.goto('/'); await signIn(page, 'ad', 'a'); await go(page, 'editsched'); await board()
      const untouched = await look()
      await hexEditsThenSaber(page); await board()
      await expect(page.locator('#schedBoard .dhist').first(), 'the day has history').toBeAttached()
      await expect(page.locator('#schedBoard .dpend:not(.dhist)'), 'and no count').toHaveCount(0)
      /* pixel by pixel: a press alone redraws the clock's soft edge one shade in 255 off, so up to 2 is the same picture;
         a number, a dot or another colour is far past it */
      const far = await page.evaluate(async two => {
        const [a, b] = await Promise.all(two.map(async src => {
          const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode()
          const c = document.createElement('canvas'); c.width = i.width; c.height = i.height
          const g = c.getContext('2d')!; g.drawImage(i, 0, 0)
          return [i.width, i.height, ...g.getImageData(0, 0, i.width, i.height).data]
        }))
        return a!.length !== b!.length ? 999 : a!.reduce((most, v, i) => Math.max(most, Math.abs(v - b![i]!)), 0)
      }, [untouched, await look()])
      expect(far, 'the same day with none and with two of someone else\'s: one picture of the button').toBeLessThanOrEqual(2)
      await page.click('#sbHist')
      await expect(on).toHaveText(/^\s*All changes/)
      await expect(page.locator('.chgwin .cw-l')).toHaveCount(2)
      await expect(page.locator('.chgwin .cw-view [aria-checked="true"]')).toHaveText('Affects schedule')
      await page.click('#sbHist')
      await expect(page.locator('.chgwin:not([hidden])'), 'a second press closes it').toHaveCount(0)
    })
  })
}

test.describe('two windows — the one pressed last is in front (Astra DP-10)', () => {
  test.use({ viewport: DESK })
  test('the ALL AVAIL window and the changes window trade places on a press, and neither climbs over a modal', async ({ page }) => {
    await hexEditsThenSaber(page)
    await page.evaluate(() => {
      const w = window as any
      w.DAYS[0].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]
      w.afterSchedMutate()
    })
    await page.waitForTimeout(300)
    await page.click('#histBtn')
    await page.locator('#eWeek [data-oilsent]').first().click()
    await expect(page.locator('.availwin:not([hidden])')).toBeVisible()
    /* both sit in the top-right corner: the one opened or pressed last is on top */
    const z = () => page.evaluate(() => [getComputedStyle(document.querySelector('.chgwin')!).zIndex, getComputedStyle(document.querySelector('.availwin')!).zIndex])
    expect(await z(), 'the ALL AVAIL window, just opened, is in front').toEqual(['410', '411'])
    /* a press on the part of the changes window the narrower one does not cover brings it forward */
    const cb = (await page.locator('.chgwin').boundingBox())!
    await page.mouse.click(cb.x + 30, cb.y + cb.height - 30)
    expect(await z(), 'the changes window pressed — in front').toEqual(['411', '410'])
    const top = await page.evaluate(() => { const r = document.querySelector('.availwin')!.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + 20); return !!h && !!(h as HTMLElement).closest('.chgwin') })
    expect(top, 'and a finger over the overlap now lands on it').toBe(true)
    /* …and a modal still sits over both (470) */
    expect(await page.evaluate(() => +getComputedStyle(document.querySelector('.chgwin')!).zIndex < 470)).toBe(true)
  })
})

/* THE KEYS, BESIDE THE SCHEDULER BOARD (his D4204 — "Tab reaches the choice and the arrow keys switch it"; D1646 keeps Tab on
   the board). Only a real browser moves the keys on Tab. The walk of 25 Dec 26, scenario 10: every Tab inside the window
   threw them to the board's first button, and from the board sixty Tabs never reached the window. */
test.describe('the changes and ALL AVAIL windows beside the Scheduler Board, by the keys alone', () => {
  test.use({ viewport: DESK })
  const at = (page: Page) => page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null
    const where = !e || e === document.body ? 'nowhere' : e.closest('.chgwin') ? 'changes' : e.closest('.availwin') ? 'avail' : e.closest('#schedBoard') ? 'board' : 'behind the board'
    return { where, id: e?.id || '', words: (e?.textContent || '').trim(), on: !!e?.closest('.cw-view') }
  })
  const boardOpen = (page: Page) => page.locator('#schedBoard:not([hidden])').count()
  async function board(page: Page) {
    await hexEditsThenSaber(page)
    await page.evaluate(() => (window as any).openScheduler(1))
    await page.waitForSelector('#sbHist')
    await page.locator('#sbHist').focus()
  }
  test('Enter on History, then Tab: into the window, through the choice, and out onto the board\'s next button — never behind it; Escape and the board\'s own round as before', async ({ page }) => {
    await board(page)
    await page.keyboard.press('Tab'); const after = await at(page)
    expect(after.where, 'the board\'s own next stop').toBe('board'); expect(after.id).not.toBe('')
    await page.keyboard.press('Shift+Tab'); expect((await at(page)).id).toBe('sbHist')

    await page.keyboard.press('Enter')
    await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
    expect((await at(page)).id, 'opening it takes no keys').toBe('sbHist')
    await page.keyboard.press('Tab')
    expect((await at(page)).where, 'the next Tab').toBe('changes')
    await page.keyboard.press('Shift+Tab')
    expect((await at(page)).id, 'Shift+Tab from its first stop').toBe('sbHist')

    /* to "All changes" by the keys, then on to the choice, which the arrows switch */
    for (let i = 0; i < 6 && !/^All changes/.test((await at(page)).words); i++) await page.keyboard.press('Tab')
    expect((await at(page)).words).toMatch(/^All changes/)
    await page.keyboard.press('Enter')
    for (let i = 0; i < 12 && !(await at(page)).on; i++) await page.keyboard.press('Tab')
    expect(await at(page)).toMatchObject({ where: 'changes', words: 'Affects schedule', on: true })
    await page.keyboard.press('ArrowRight')
    expect(await at(page)).toMatchObject({ where: 'changes', words: 'Everything', on: true })
    await expect(page.locator('.chgwin .cw-view [aria-checked="true"]')).toHaveText('Everything')

    /* past its last stop */
    let now = await at(page), last = now
    for (let i = 0; i < 40 && now.where === 'changes'; i++) { last = now; await page.keyboard.press('Tab'); now = await at(page) }
    expect(now, `after "${last.words}"`).toMatchObject({ where: 'board', id: after.id })
    /* back in by its opener, and Escape inside closes the window alone, the keys on History */
    await page.keyboard.press('Shift+Tab'); expect((await at(page)).id).toBe('sbHist')
    await page.keyboard.press('Tab'); expect((await at(page)).where).toBe('changes')
    await page.keyboard.press('Escape')
    await expect(page.locator('.chgwin:not([hidden])')).toHaveCount(0)
    expect(await boardOpen(page), 'the board stays').toBe(1)
    expect((await at(page)).id).toBe('sbHist')

    /* the board's own round, the window open: last to first, first to last */
    await page.keyboard.press('Enter')
    await page.evaluate(() => {
      const b = document.getElementById('schedBoard')!
      const s = [...b.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"]),[contenteditable="true"],[contenteditable=""]')]
        .filter(n => n.tabIndex >= 0 && !(n as HTMLButtonElement).disabled && !n.closest('[hidden], [inert]') && n.getClientRects().length > 0)
      s[0]!.dataset.first = '1'; s[s.length - 1]!.dataset.last = '1'; s[s.length - 1]!.focus()
    })
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.first), 'from the board\'s last to its first').toBe('1')
    await page.keyboard.press('Shift+Tab')
    expect(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.last), 'and back').toBe('1')
  })

  /* a control that goes with its own press (it was "✓ Mark all as seen", out with D4585; the same rule, on what is left) */
  for (const on of ['board', 'week'] as const) test(`a day's button on the week's "To go out", pressed by Enter, gives way to that day's list: the next Tab stays in the window — on the ${on}`, async ({ page }) => {
    await hexEditsThenSaber(page)
    await page.evaluate(() => {
      const w = window as any, g = w.signOf(1); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
      w.setDayApproved(1, true); w.txtSet('ap:1.0.str', '06:10'); w.afterSchedMutate()
    })
    if (on === 'board') { await page.evaluate(() => (window as any).openScheduler(1)); await page.waitForSelector('#sbHist') }
    await page.locator(on === 'board' ? '#sbHist' : '#histBtn').focus()
    await page.keyboard.press('Enter')
    await page.locator('.chgwin .cw-day', { hasText: 'Week' }).click()
    await page.locator('.chgwin .win-tab', { hasText: 'To go out' }).click()
    await page.locator('.chgwin .cw-outday', { hasText: 'Tue' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.chgwin .cw-outday')).toHaveCount(0)
    await expect(page.locator('.chgwin .pl-item')).toHaveCount(1)
    await expect.poll(async () => (await at(page)).words).toMatch(/^To go out/)
    await page.keyboard.press('Tab')
    expect(await at(page)).toMatchObject({ where: 'changes', words: 'Week' })
  })

  test('the ALL AVAIL window, opened from its count on the board: Tab goes into it, and out onto the board', async ({ page }) => {
    await board(page)
    await page.evaluate(() => {
      const w = window as any
      w.DAYS[1].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]
      w.afterSchedMutate()
    })
    await page.locator('#schedBoard [data-oilsent]').first().click()
    await expect(page.locator('.availwin:not([hidden])')).toBeVisible()
    await page.keyboard.press('Tab')
    expect((await at(page)).where, 'the next Tab').toBe('avail')
    let now = await at(page)
    for (let i = 0; i < 60 && now.where === 'avail'; i++) { await page.keyboard.press('Tab'); now = await at(page) }
    expect(now.where, 'past its last stop').toBe('board')
    /* …and with the changes window up too, each keeps its own place */
    await page.locator('#sbHist').focus(); await page.keyboard.press('Enter')
    await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
    await page.keyboard.press('Tab')
    expect((await at(page)).where).toBe('changes')
    await page.locator('.availwin .win-x').focus()
    await page.keyboard.press('Shift+Tab')
    expect((await at(page)).where, 'back out of the ALL AVAIL window').toBe('board')
  })

  /* neither was opened from a control of the board, so both come after its last stop, one after the other */
  test('both opened on the week, then the board over them: Tab from its last stop goes through ALL AVAIL, then the changes window, to its first — and back the same way', async ({ page }) => {
    await hexEditsThenSaber(page)
    await page.evaluate(() => {
      const w = window as any
      w.DAYS[1].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]
      w.afterSchedMutate()
    })
    await page.click('#histBtn')
    await page.locator('#eWeek [data-oilsent]').first().click()
    await page.evaluate(() => (window as any).openScheduler(1))
    await page.waitForSelector('#sbHist')
    await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
    await expect(page.locator('.availwin:not([hidden])')).toBeVisible()
    /* which end of the board's own round the keys are on; `go` puts them on its last stop first */
    const end = (go = false) => page.evaluate(go => {
      const s = [...document.getElementById('schedBoard')!.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"]),[contenteditable="true"],[contenteditable=""]')]
        .filter(n => n.tabIndex >= 0 && !(n as HTMLButtonElement).disabled && !n.closest('[hidden], [inert]') && n.getClientRects().length > 0)
      if (go) s[s.length - 1]!.focus()
      return document.activeElement === s[0] ? 'first' : document.activeElement === s[s.length - 1] ? 'last' : 'between'
    }, go)
    /* where the keys go, a press at a time, each place named once */
    const round = async (press: string, until: string) => {
      const seen: string[] = []
      for (let i = 0; i < 80 && seen[seen.length - 1] !== until; i++) {
        await page.keyboard.press(press)
        const { where } = await at(page), here = where === 'board' ? `board, ${await end()}` : where
        if (seen[seen.length - 1] !== here) seen.push(here)
      }
      return seen
    }
    expect(await end(true)).toBe('last')
    expect(await round('Tab', 'board, first')).toEqual(['avail', 'changes', 'board, first'])
    await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).focus()
    expect(await round('Shift+Tab', 'board, last')).toEqual(['changes', 'avail', 'board, last'])
  })
})

/* ANOTHER LIST STARTS AT ITS TOP (the walk of 25 Dec 26, scenario 12): Monday's list scrolled to its foot, then Tuesday's count
   pressed, showed Tuesday's still at its foot — its newest changes out of sight. */
for (const [label, size] of [['desktop', DESK], ['phone', PHONE]] as const) {
  test.describe(`the changes window's list and where it stands — ${label}`, () => {
    test.use({ viewport: size })
    const list = (page: Page) => page.locator('.chgwin .cw-body')
    const top = (page: Page) => list(page).evaluate(e => Math.round(e.scrollTop))
    const tab = (page: Page, words: string) => page.locator('.chgwin .win-tab', { hasText: words }).click()
    const day = (page: Page, words: string) => page.locator('.chgwin .cw-day', { hasText: words }).click()
    /* the count on the heading behind the window: its own press, wherever the week is scrolled to */
    const count = (page: Page, di: number) => page.locator(`#eWeek .day[data-day="${di}"] .day-head .dpend`).first().evaluate(e => (e as HTMLElement).click())
    const scrolled = async (page: Page, to: number) => {
      await list(page).evaluate((e, to) => { e.scrollTop = to }, to)
      await page.waitForTimeout(100)
      expect(await top(page), 'scrolled').toBeGreaterThan(50)
      return top(page)
    }
    /* `out`: Monday is published before its rows are changed, so they wait to go out */
    async function many(page: Page, out = false) {
      await page.goto('/')
      await signIn(page, 'hex', 'x')
      await page.evaluate(() => { (window as any).raptorRole('admin') })
      await go(page, 'editsched')
      await page.evaluate(out => {
        const w = window as any
        if (out) { const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(0, true) }
        /* enough lines on each day to scroll in the tallest window: every programme row's times and every jet's remarks */
        for (const d of [0, 1]) {
          const on = [...document.querySelectorAll<HTMLElement>(`#eWeek .day[data-day="${d}"] [data-txt]`)].map(e => e.dataset.txt!)
          for (const k of on.filter(k => /^ap:.*\.(str|end)$/.test(k))) w.txtSet(k, k.endsWith('str') ? '05:10' : '22:10')
          for (const k of on.filter(k => /^fr:/.test(k)).slice(0, 16)) w.txtSet(k, 'NEW REMARK')
        }
        w.afterSchedMutate()
      }, out)
      await page.waitForTimeout(300)
      await signOut(page)
      await signIn(page, 'ad', 'a')
      await go(page, 'editsched')
      await count(page, 0)
      await expect(page.locator('.chgwin .win-ttl')).toContainText('Monday')
    }
    test('another day, tab, view or grouping starts at its first line', async ({ page }) => {
      await many(page, true)
      const starts = async (what: string, press: () => Promise<unknown>) => {
        await scrolled(page, 1e6); await press()
        await expect.poll(() => top(page), { message: what }).toBe(0)
      }
      await starts('the count of another day, behind the window', () => count(page, 1))
      await expect(page.locator('.chgwin .win-ttl')).toContainText('Tuesday')
      await starts('the window\'s own day button', () => day(page, 'Mon'))
      await starts('a tab', () => tab(page, 'To go out'))
      await expect(page.locator('.chgwin .win-tab.on')).toHaveText(/^\s*To go out/)
      await starts('the other tab', () => tab(page, 'All changes'))
      await starts('the week', () => day(page, 'Week'))
      await starts('a view', () => page.locator('.chgwin .cw-view button', { hasText: 'Everything' }).click())
      await starts('Who', () => page.locator('.chgwin .cw-g-btn', { hasText: 'Who' }).click())
      await starts('Item', () => page.locator('.chgwin .cw-g-btn', { hasText: 'Item' }).click())
      await starts('closed and opened again', async () => { await page.click('.chgwin .win-x'); await page.click('#histBtn') })
    })
    test('the same list keeps his place: a change, its Undo and Redo, a fold, a tap on a line, the phone\'s bar', async ({ page }) => {
      await many(page)
      await tab(page, 'All changes')
      const near = async (what: string, was: number) => expect(Math.abs(await top(page) - was), `${what}: ${was} → ${await top(page)}`).toBeLessThanOrEqual(150)
      const foot = await list(page).evaluate(e => e.scrollHeight - e.clientHeight)
      expect(foot, 'room to scroll').toBeGreaterThan(300)
      let was = await scrolled(page, foot - 40)
      await page.evaluate(() => { const w = window as any; w.txtSet('dn:0', 'A NOTE'); w.afterSchedMutate() }); await page.waitForTimeout(200)
      await near('a change made meanwhile', was); was = await top(page)
      for (const b of ['Undo', 'Redo']) { await page.locator(`button[aria-label^="${b}"], button[title^="${b}"]`).first().evaluate(e => (e as HTMLElement).click()); await page.waitForTimeout(200); await near(b, was); was = await top(page) }
      /* a group in sight folded and opened again: its own height at most */
      was = await scrolled(page, 200)
      const head = page.locator('.chgwin .cw-gh').last()
      await head.evaluate(e => (e as HTMLElement).click()); await page.waitForTimeout(100); expect(await top(page), 'a fold').toBe(was)
      await head.evaluate(e => (e as HTMLElement).click()); await page.waitForTimeout(100); expect(await top(page), 'opened again').toBe(was)
      /* a tap on a line: on a phone the panel goes to its bar, and Show brings the same list back where it stood */
      await page.locator('.chgwin button.cw-l').nth(4).evaluate(e => (e as HTMLElement).click()); await page.waitForTimeout(500)
      if (label === 'phone') { await expect(page.locator('.chgwin.bar')).toBeVisible(); await page.click('.chgwin.bar .cw-barbtn') }
      expect(await top(page), 'a tap on a line').toBe(was)
      if (label === 'phone') {
        await page.click('.chgwin .win-hide'); await page.click('.chgwin.bar .cw-barbtn')
        expect(await top(page), 'Hide, then Show').toBe(was)
        /* …and another day asked for while the bar is up starts at its top */
        await page.click('.chgwin .win-hide'); await count(page, 1)
        if (await page.locator('.chgwin.bar').count()) await page.click('.chgwin.bar .cw-barbtn')
        await expect(page.locator('.chgwin .win-ttl')).toContainText('Tuesday')
        expect(await top(page), 'another day, from the bar').toBe(0)
      }
    })
  })
}

/* "Show everything" borrows the look of the pair "Item | Who", whose right half has no left edge; alone it is round on every side
   (his D4564, 25 Dec 26). The week's one change is a calendar note, which does not affect the schedule. */
for (const [label, size] of [['desktop', DESK], ['phone', PHONE]] as const) test(`"Show everything" is rounded and edged on every side, and "Item | Who" keep theirs — ${label}`, async ({ page }) => {
  await page.setViewportSize(size)
  await page.goto('/'); await signIn(page, 'ad', 'a'); await go(page, 'inputs')
  const cal = page.locator('#inCalBtn'); if (await cal.isVisible()) await cal.click()
  await page.locator('[data-icday]').nth(8).press('Enter'); await page.getByRole('button', { name: '+ Note' }).click()
  await page.locator('.ic-newnote input').fill('Room 2'); await page.locator('.ic-newnote input').press('Enter'); await page.waitForTimeout(300)
  const day = await page.locator('[data-icday]').nth(8).getAttribute('data-icday')
  await page.keyboard.press('Escape')
  await page.evaluate(d => { const [y, m, dd] = d!.split('-').map(Number), t = new Date(y!, m! - 1, dd!); t.setDate(t.getDate() - (t.getDay() + 6) % 7); (window as any).loadWeek(`${String(t.getDate()).padStart(2, '0')}/${String(t.getMonth() + 1).padStart(2, '0')}/${t.getFullYear()}`) }, day)
  await go(page, 'editsched'); await page.click('#histBtn')
  const corners = (sel: string) => page.locator(sel).evaluate(e => { const c = getComputedStyle(e); return [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius, c.borderLeftWidth] })
  await expect(page.locator('.chgwin .cw-none button')).toHaveText('Show everything')
  expect(await corners('.chgwin .cw-none button')).toEqual(['7px', '7px', '7px', '7px', '1px'])
  expect(await corners('.chgwin .cw-grp button:first-of-type')).toEqual(['7px', '0px', '0px', '7px', '1px'])
  expect(await corners('.chgwin .cw-grp button:last-of-type')).toEqual(['0px', '7px', '7px', '0px', '0px'])
  await page.locator('.chgwin').screenshot({ path: `test-results/show-everything-${label}.png` })
})

/* AT ITS SMALLEST (the walk of 25 Dec 26, scenario 3): the row "Affects schedule · Everything" left the list 16px of a
   window dragged to its smallest, and its foot below the window's own edge. Measured on the tallest head there is — the days
   in two rows, both tabs up — and on the list that needs the most room, a group's heading over its first
   change, that change wrapped onto two lines. */
test.describe('the changes window dragged to its smallest shows one whole change on every tab, and its foot clear of the corner', () => {
  test.use({ viewport: { width: 1229, height: 800 } })
  const FRI = 3
  async function drawn(page: Page, who: 'ad' | 'us') {
    await page.goto('/')
    await signIn(page, 'hex', 'x')
    await page.evaluate(() => { (window as any).raptorRole('admin') })
    await go(page, 'editsched')
    /* a published day: two changes on one formation (a group) and one on the programme */
    await page.evaluate(di => {
      const w = window as any, g = w.signOf(di)
      g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
      w.setDayApproved(di, true)
      w.txtSet(`ap:${di}.0.str`, '06:10')
      w.fillSlot(`${di}.0.0.0.p`, 'casper'); w.fillSlot(`${di}.0.0.0.w`, 'bane'); w.afterSchedMutate()
    }, FRI)
    await page.waitForTimeout(300)
    await signOut(page)
    await signIn(page, who, who === 'ad' ? 'a' : 'us')
    if (who === 'ad') await go(page, 'editsched')
    await page.locator(`${who === 'ad' ? '#eWeek' : '#vWeek'} .day[data-day="${FRI}"] .day-head .dpend`).first().click()
    await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
    /* by the corner, as a mouse does it: far past the smallest it allows */
    const b = (await page.locator('.chgwin').boundingBox())!
    await page.mouse.move(b.x + b.width - 4, b.y + b.height - 4); await page.mouse.down()
    await page.mouse.move(b.x + 10, b.y + 10, { steps: 8 }); await page.mouse.up()
    await page.waitForTimeout(200)
  }
  const look = (page: Page) => page.evaluate(() => {
    const w = document.querySelector('.chgwin') as HTMLElement, r = (e: Element) => e.getBoundingClientRect()
    const win = r(w), list = w.querySelector('.cw-body') as HTMLElement, box = r(list), foot = w.querySelector('.win-foot')
    const lines = [...list.querySelectorAll('.cw-l, .pl-item, .cw-outday')]
    /* the words of the foot, not its box: the corner's grip is 16px square */
    const words = foot ? document.createRange() : null
    if (words) words.selectNodeContents(foot!.querySelector('button, .hint')!)
    return {
      width: Math.round(win.width), height: Math.round(win.height), rows: new Set([...w.querySelectorAll('.cw-day')].map(d => Math.round(r(d).top))).size,
      whole: lines.filter(l => r(l).top >= box.top - .5 && r(l).bottom <= Math.min(box.bottom, win.bottom) + .5).length,
      two: lines.length ? Math.round(r(lines[0]!).height) : 0,
      foot: !foot || r(foot).bottom <= win.bottom + .5, words: foot ? (foot as HTMLElement).innerText.trim() : '',
      corner: !words || ![...words.getClientRects()].some(q => q.right > win.right - 16 && q.bottom > win.bottom - 16),
    }
  })
  for (const who of ['ad', 'us'] as const) test(who === 'ad' ? 'an admin on Edit Schedule' : 'a member on View-only Sched', async ({ page }) => {
    await drawn(page, who)
    const tabs: [string, string][] = [['All changes', 'Affects schedule'], ['All changes', 'Everything'], ['To go out', '']]
    const found: any[] = []
    for (const day of ['Thu', 'Week']) {
      await page.locator('.chgwin .cw-day', { hasText: day }).click()
      for (const [tab, view] of tabs) {
        await page.locator('.chgwin .win-tab', { hasText: tab }).click()
        if (view) await page.locator('.chgwin .cw-view button', { hasText: view }).click()
        await page.locator('.chgwin .cw-body').evaluate(e => { e.scrollTop = 0 })
        found.push({ day, tab, view, ...await look(page) })
      }
    }
    for (const f of found) expect.soft(f, JSON.stringify(f)).toMatchObject({ width: 280, rows: 2, foot: true, corner: true })
    for (const f of found) expect.soft(f.whole, `a whole change: ${JSON.stringify(f)}`).toBeGreaterThan(0)
    expect(found.some(f => f.tab === 'All changes' && f.two > 40), 'one was a change on two lines').toBe(true)
    /* a member's window has no line of words at its own foot, on any tab — "To go out"'s list keeps its last line ("Read only — every change…" went: his D4561) */
    if (who === 'us') for (const f of found) expect.soft(f.words, `D4561: ${f.day} ${f.tab} ${f.view}`).toBe('')
  })
  test('on a screen too short for it the smallest is what it was, never pushed further off the screen', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 })
    await hexEditsThenSaber(page)
    await page.click('#histBtn')
    const b = (await page.locator('.chgwin').boundingBox())!
    expect(Math.round(b.y + b.height), 'opened: on the screen').toBeLessThanOrEqual(390)
    await page.mouse.move(b.x + b.width - 4, b.y + b.height - 4); await page.mouse.down()
    await page.mouse.move(b.x + 10, b.y + 10, { steps: 8 }); await page.mouse.up()
    expect(Math.round((await page.locator('.chgwin').boundingBox())!.height)).toBe(240)
  })
})

/* [HIST-PHONE-HIDE] + [CHG-BY-ITEM] (28 Sep 26 — D339, D340, D344, D345): what only a real browser can prove — the gold dot
   as PAINTED (anti-pattern 21), where the design puts it and clear of the tags; a published day's AL tag and a dot on one
   detail; the phone's Hide, bar and Show; the bar reachable over the ALL AVAIL window in both orders. */
const GOLD = 'rgb(229, 194, 74)'
async function seatDot(page: Page, sel: string) {
  return page.$eval(sel, e => {
    const b = getComputedStyle(e, '::before')
    return { on: e.hasAttribute('data-histdot'), content: b.content, bg: b.backgroundColor, pos: b.position, w: b.width, right: b.right, bottom: b.bottom }
  })
}
for (const [label, size] of [['desktop', DESK], ['phone', PHONE]] as const) {
  test.describe(`History on — the gold dots — ${label}`, () => {
    test.use({ viewport: size })
    test('every changed detail wears a gold dot while History is on — a seat outside its corner, a typed detail inside it — and none once it is off', async ({ page }) => {
      await hexEditsThenSaber(page)
      await page.evaluate(() => { const w = window as any; w.txtSet('ap:1.0.str', '06:10'); w.afterSchedMutate() })
      await page.waitForTimeout(300)
      expect(await page.locator('#eWeek [data-histdot]').count(), 'History off: no dots').toBe(0)
      await page.click('#histBtn')
      await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
      const d = await seatDot(page, '#eWeek [data-slot="1.0.0.0.p"]')
      expect(d.on, 'the changed seat is marked').toBe(true)
      expect([d.content, d.bg, d.pos, d.w, d.right, d.bottom], 'a gold 8px dot just outside its bottom-right corner').toEqual(['""', GOLD, 'absolute', '8px', '-4px', '-4px'])
      /* and nothing else on it: a day not yet published draws no corner tag (D4585; "OG" before, D172) */
      expect(await page.$eval('#eWeek [data-slot="1.0.0.0.p"]', e => getComputedStyle(e, '::after').content)).toBe('none')
      /* a text detail with text: the dot just OUTSIDE its bottom-right corner too — inside it sat on the last character */
      const t = page.locator('#eWeek [data-txt="ap:1.0.str"]')
      await expect(t).toHaveAttribute('data-histdot', '')
      expect(await t.evaluate(e => { const b = getComputedStyle(e, '::before'); return [b.backgroundColor, b.position, getComputedStyle(e).backgroundImage] }))
        .toEqual([GOLD, 'absolute', 'none'])
      /* an untouched seat wears none */
      expect(await page.locator('#eWeek [data-slot="1.0.1.0.p"][data-histdot]').count()).toBe(0)
      await page.click('.chgwin .win-x')
      expect(await page.locator('[data-histdot]').count(), 'History off: every dot goes').toBe(0)
    })

    test("an amended detail on a published day wears its amendment mark AND the dot — neither hides the other", async ({ page }) => {
      await hexEditsThenSaber(page)
      /* Monday published (signed, the Original out), a jet's remarks changed and issued as AL1 — the detail now wears its
         "AL1" tag (its ::after, the tag the dot must never take — Fable F1, Astra 04) */
      await page.evaluate(() => {
        const w = window as any
        const sign = () => { const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
        sign(); w.setDayApproved(0, true)
        w.txtSet('fr:0.0.0.0', 'HIST CHECK'); w.afterSchedMutate()
        sign(); w.publishALDay(0)
      })
      await page.waitForTimeout(400)
      await page.click('#histBtn')
      await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
      const cell = page.locator('#eWeek .day[data-day="0"] [data-txt="fr:0.0.0.0"]').first()
      await expect(cell).toHaveAttribute('data-histdot', '')
      /* [AL-LOOK] (D2619): a changed detail's mark is its colour and its line now, no "AL1" words — the purpose kept: the
         history dot never takes the amendment mark's place, nor the mark the dot's */
      const both = await cell.evaluate(e => { const s = getComputedStyle(e); return { fill: s.webkitTextFillColor, line: s.textDecorationLine, style: s.textDecorationStyle,
        dot: getComputedStyle(e, '::before').backgroundColor, alc: e.getAttribute('data-alc') } })
      expect(both.alc, 'the change went out as AL1').toBe('1')
      expect(both.fill, 'its words still wear AL1\'s colour').toBe('rgb(248, 243, 55)')
      expect([both.line, both.style], 'and its solid line').toEqual(['underline', 'solid'])
      expect(both.dot, 'and the dot paints beside it').toBe(GOLD)
    })
  })
}

test.describe('History on a phone — Hide, the bar, Show (D339, D344, D345)', () => {
  test.use({ viewport: PHONE })
  /* IN WIDER LETTERS TOO ([E2E-HIDE-BAR-SEAT], 30 Oct 26): his iPhone's letters are wider than a test machine's, which
     moves where the seat sits on the page — the same stand-in as e2e/oilwait.spec.ts's, letters about a seventh wider */
  for (const wider of [false, true]) test(`Hide sends the panel to the bar at the bottom; the dotted detail is in view and a tap raises its bubble; Show brings it back; ✕ turns History off${wider ? ' — in wider letters' : ''}`, async ({ page }) => {
    await hexEditsThenSaber(page)
    if (wider) await page.evaluate(() => { document.body.style.letterSpacing = '.075em'; window.dispatchEvent(new Event('resize')) })
    await page.click('#histBtn')
    await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
    await expect(page.locator('.chgwin .cw-hint')).toHaveText('History on: Tap a gold dot on the schedule')
    await page.click('.chgwin .win-hide')
    const bar = page.locator('.chgwin.bar')
    await expect(bar).toBeVisible()
    await expect(bar.locator('.cw-barbtn')).toHaveText(/^History on · \d+ entr(y|ies)\s*Show ▴$/)
    const bb = (await bar.boundingBox())!
    expect(Math.round(PHONE.height - (bb.y + bb.height)), 'the bar sits at the bottom').toBe(12)
    /* the changed seat, brought into view, is not under the bar and wears its dot; a tap raises its bubble.
       BROUGHT INTO VIEW THE WAY THE APP BRINGS IT ([E2E-HIDE-BAR-SEAT], 30 Oct 26): Show ▴, then a press on the seat's
       own line in the list — the app takes the schedule to the change and drops the panel to the bar again (D167 (2)).
       The browser's own "scroll if needed" left it where it was whenever it was already on screen, and on Windows'
       letters that was at 780–795 of 844, under the bar that starts at 780 — a fault of the test, never of the app. */
    await page.click('.chgwin.bar .cw-barbtn')
    const line = await page.evaluate(() => {
      const el = ([...document.querySelectorAll('.chgwin button.cw-l')] as HTMLElement[]).find(e => e.offsetParent && (window as any).posKey(e.dataset.cwkey || '') === '1.0.0.0.p')
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    })
    expect(line, 'the seat’s line is in the list').toBeTruthy()
    await page.mouse.click(line!.x, line!.y)
    await expect(bar, 'the press drops the panel to the bar').toBeVisible()
    await expect(page.locator('.chgflash'), 'the press took the schedule to the change (its brief mark)').toHaveCount(1)
    /* the page glides there: measured once it is at rest */
    const seat = page.locator('#eWeek .day[data-day="1"] [data-slot="1.0.0.0.p"]')
    let last = ''
    for (let i = 0; i < 12; i++) {
      const at = String(Math.round((await seat.boundingBox())!.y))
      if (at === last) break
      last = at; await page.waitForTimeout(110)
    }
    await expect(seat).toHaveAttribute('data-histdot', '')
    const hit = await seat.evaluate(e => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (e === h || e.contains(h)) })
    expect(hit, 'nothing covers the dotted seat').toBe(true)
    const sb = (await seat.boundingBox())!, bb2 = (await bar.boundingBox())!
    expect(Math.round(sb.y + sb.height), 'the whole seat sits above the bar, not only its middle').toBeLessThanOrEqual(Math.round(bb2.y))
    await seat.tap().catch(() => seat.click())
    await expect(page.locator('.histbub')).toBeVisible()
    /* Show brings the panel back; ✕ closes it, History with it */
    await page.click('.chgwin.bar .cw-barbtn')
    await expect(page.locator('.chgwin:not(.bar) .win-tabs')).toBeVisible()
    await page.click('.chgwin .win-hide')
    await page.click('.chgwin.bar .win-x')
    await expect(page.locator('.chgwin:not([hidden])')).toHaveCount(0)
    expect(await page.locator('[data-histdot]').count()).toBe(0)
  })

  /* HIS D1442 (28 Oct 26, question 19): the bar takes the slim Approvals bar's plain look (D1440) — "Show ▴" plain cyan
     words, a plain ✕ — each keeping its press area; its words stay as they are */
  test('the bar’s Show ▴ and ✕ are plain, as the slim Approvals bar’s (D1442)', async ({ page }) => {
    await hexEditsThenSaber(page)
    await page.click('#histBtn')
    await expect(page.locator('.chgwin:not([hidden])')).toBeVisible()
    await page.click('.chgwin .win-hide')
    await expect(page.locator('.chgwin.bar')).toBeVisible()
    const g = await page.evaluate(() => {
      const show = getComputedStyle(document.querySelector('.chgwin.bar .cw-show')!)
      const x = getComputedStyle(document.querySelector('.chgwin.bar .win-x')!)
      const xb = document.querySelector('.chgwin.bar .win-x')!.getBoundingClientRect()
      const plain = (s: CSSStyleDeclaration) => (parseFloat(s.borderTopWidth) === 0 || s.borderTopStyle === 'none') && /rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)
      /* "History on · N changes": a gap before the "·" (a flex item drops its words' leading space — it read "History on·") */
      const l = document.querySelector('.chgwin.bar .cw-barl')!.getBoundingClientRect(), r = document.createRange()
      r.selectNodeContents(document.querySelector('.chgwin.bar .cw-barn')!)
      return { showPlain: plain(show), showInk: show.color, xPlain: plain(x), xSize: [Math.round(xb.width), Math.round(xb.height)], gap: Math.round(r.getBoundingClientRect().left - l.right) }
    })
    expect(g.gap, 'a space between "History on" and "·"').toBeGreaterThanOrEqual(3)
    expect(g.showPlain, 'Show ▴ is plain words, no pill').toBe(true)
    expect(g.showInk, 'Show ▴ in the app’s cyan').toBe('rgb(59, 198, 232)')
    expect(g.xPlain, '✕ is plain, no box').toBe(true)
    expect(g.xSize, '✕ keeps its press area').toEqual([28, 28])
    await expect(page.locator('.chgwin.bar .cw-barbtn')).toHaveText(/^History on · \d+ entr(y|ies)\s*Show ▴$/)
  })

  for (const order of ['ALL AVAIL first', 'History first'] as const) {
    test(`the hidden bar stays reachable over the ALL AVAIL window — ${order} (Astra 07)`, async ({ page }) => {
      await hexEditsThenSaber(page)
      await page.evaluate(() => { const w = window as any; w.DAYS[0].allhands = [{ prog: 'SAFETY BRIEF', str: '08:00', end: '10:00', who: 'allavail' }]; w.afterSchedMutate() })
      await page.waitForTimeout(300)
      const openAvail = async () => { const p = page.locator('#eWeek [data-oilsent]').first(); await p.scrollIntoViewIfNeeded(); await p.click(); await expect(page.locator('.availwin:not([hidden])')).toBeVisible() }
      const hideHist = async () => { await page.click('#histBtn'); await expect(page.locator('.chgwin:not([hidden])')).toBeVisible(); await page.click('.chgwin .win-hide'); await expect(page.locator('.chgwin.bar')).toBeVisible() }
      if (order === 'ALL AVAIL first') { await openAvail(); await hideHist() } else { await hideHist(); await openAvail() }
      const reach = await page.evaluate(() => {
        const at = (el: Element | null) => { if (!el) return false; const r = el.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (el === h || el.contains(h)) }
        return { show: at(document.querySelector('.chgwin.bar .cw-show')), x: at(document.querySelector('.chgwin.bar .win-x')) }
      })
      expect(reach, 'Show and ✕ are on top').toEqual({ show: true, x: true })
      await page.click('.chgwin.bar .cw-barbtn')
      await expect(page.locator('.chgwin:not(.bar) .win-tabs')).toBeVisible()
    })
  }
})

test.describe('Group by Item — the window as the mock-up draws it (D340, D345)', () => {
  test.use({ viewport: DESK })
  test('Item first and on; one change is one line; two changes to one formation are a header and two lines, the seat named', async ({ page }) => {
    await hexEditsThenSaber(page)
    await page.click('#histBtn')
    await page.click('.chgwin .win-tab:has-text("All changes")')
    await expect(page.locator('.chgwin .cw-g-btn')).toHaveText(['Item', 'Who'])
    await expect(page.locator('.chgwin .cw-g-btn.on')).toHaveText('Item')
    const g = page.locator('.chgwin .cw-g').first()
    await expect(g.locator('.cw-gh')).toContainText('· 2')
    await expect(g.locator('.cw-l')).toHaveCount(2)
    await expect(g.locator('.cw-det').first()).toHaveText(/#1 (FCP|RCP)|FCP|RCP/)
  })
})

/* [HIST-JUMP-EMPTY-SEAT] — THE OWNER'S FIND (10 Oct 26, his iPhone): a tap on a change whose seat is empty now was
   answered "shown on the scheduler board" on Edit Schedule and "shown on the week" on the board — each page sent him to
   the other. A row that lists its people draws a seat only while someone is in it; the tap now lands on the ROW's
   people box. What only a real browser can prove: the box is brought ON SCREEN on a phone, clear of the bar the window
   drops to, with nothing drawn over it — under a real finger at a point, not a scripted press that scrolls first.
   Every kind of row, on both pages, is the loop in src/ui/histjump.test.tsx; the walk is docs/handpass/. */
test.describe('a change whose seat is empty now lands on its row — a phone, by touch', () => {
  test.use({ viewport: PHONE, hasTouch: true })
  const fingerOnLine = async (page: Page, pos: string) => {
    const show = page.locator('.cw-show:visible')
    if (await show.count()) { const b = (await show.boundingBox())!; await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(350) }
    const pt = await page.evaluate(p => {
      const el = ([...document.querySelectorAll('.chgwin button.cw-l')] as HTMLElement[]).find(e => e.offsetParent && (window as any).posKey(e.dataset.cwkey || '') === p)
      if (!el) return null
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y)
      return { x, y, hit: !!hit && (hit === el || el.contains(hit)), inView: r.top >= 0 && r.bottom <= innerHeight }
    }, pos)
    expect(pt, `a line for ${pos} is in the window`).toBeTruthy()
    expect(pt!.inView && pt!.hit, 'the line is on screen with nothing over it').toBe(true)
    await page.touchscreen.tap(pt!.x, pt!.y)
    /* the page glides to the place: measured once it is at rest, while the mark still shows (about 1.4 s) */
    await expect(page.locator('.chgflash')).toHaveCount(1)
    let last = ''
    for (let i = 0; i < 8; i++) {
      const at = await page.evaluate(() => { const e = document.querySelector('.chgflash'); return e ? Math.round(e.getBoundingClientRect().top) + '' : 'none' })
      if (at === last) break
      last = at; await page.waitForTimeout(110)
    }
    return page.evaluate(() => {
      const el = document.querySelector('.chgflash') as HTMLElement | null, t = document.getElementById('toastEl')
      if (!el) return { said: t ? t.textContent || '' : '', fill: '', inView: false, clear: false, onTop: false }
      const r = el.getBoundingClientRect(), bar = document.querySelector('.cw-show') as HTMLElement | null
      const br = bar && bar.offsetParent ? (bar.closest('button') || bar).getBoundingClientRect() : null
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return {
        said: t ? t.textContent || '' : '', fill: el.dataset.fill || '',
        inView: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth,
        clear: !br || r.bottom <= br.top || r.top >= br.bottom,
        onTop: !!hit && (hit === el || el.contains(hit)),
      }
    })
  }
  test('Edit Schedule, then the Scheduler Board: each lands on SODB\'s people box, on screen, and names no other page', async ({ page }) => {
    await page.goto('/')
    await signIn(page, 'ad', 'a')
    await go(page, 'editsched')
    /* Ranger moves from FLIGHT SAFETY STAND-DOWN into SODB, then on — both seats stand empty (the engine's own writers;
       the walk does it with a mouse) */
    await page.evaluate(() => {
      const w = window as any, man = w.slotVal('a:0.2.0')
      w.setSlotVal('a:0.2.0', ''); w.fillSlot('a:0.0.+', man); w.afterSchedMutate()
      w.setSlotVal('a:0.0.0', ''); w.fillSlot('a:0.3.+', man); w.afterSchedMutate()
    })
    await page.click('#histBtn')
    await page.click('.chgwin .win-tab:has-text("All changes")')
    const week = await fingerOnLine(page, 'a:0.0.0')
    expect(week.said).toBe('That seat is empty now')
    expect(week.fill, 'the mark is on the people box of SODB').toBe('a:0.0.+')
    expect(week.inView, 'on screen').toBe(true)
    expect(week.clear, 'clear of the bar the window dropped to').toBe(true)
    expect(week.onTop, 'nothing is drawn over it').toBe(true)

    await page.evaluate(() => (window as any).openScheduler(0))
    await page.waitForSelector('#sbHist')
    await page.waitForTimeout(1500)     // the first mark has faded
    const board = await fingerOnLine(page, 'a:0.0.0')
    expect(board.said).toBe('That seat is empty now')
    expect(board.fill).toBe('a:0.0.+')
    expect(board.inView, 'on screen').toBe(true)
    expect(board.clear, 'clear of the bar').toBe(true)
    expect(board.onTop, 'nothing is drawn over it').toBe(true)
  })
})

/* "TO GO OUT" UNDER THE MOUSE WHEEL (the fit check of 25 Dec 26, finding 10; his answer 2 of that day): its lines sat in a
   scroll box of their own inside the window's, with nothing to scroll in it, and it kept the wheel — nothing moved while the
   pointer stood over a line. Pressed over a line, on both surfaces and both sizes, the page behind still. */
for (const [label, size] of [['desktop', DESK], ['phone', PHONE]] as const) for (const on of ['the week', 'the Scheduler Board'] as const) {
  test(`the mouse wheel over a line of "To go out" scrolls to its last line and back to its heading — ${on}, ${label}`, async ({ page }) => {
    await page.setViewportSize(size)
    await page.goto('/')
    await signIn(page, 'ad', 'a')
    await go(page, 'editsched')
    /* Monday published, then enough of its rows changed to fill the list past the window's foot */
    await page.evaluate(() => {
      const w = window as any, g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
      w.setDayApproved(0, true)
      const keys = [...document.querySelectorAll<HTMLElement>('#eWeek .day[data-day="0"] [data-txt]')].map(e => e.dataset.txt!)
      for (const k of keys.filter(k => /^ap:.*\.(str|end)$/.test(k))) w.txtSet(k, k.endsWith('str') ? '05:10' : '22:10')
      for (const k of keys.filter(k => /^fr:/.test(k)).slice(0, 16)) w.txtSet(k, 'NEW REMARK')
      w.afterSchedMutate()
    })
    if (on === 'the Scheduler Board') { await page.evaluate(() => (window as any).openScheduler(0)); await page.waitForSelector('#sbSignBar') }
    await page.locator(on === 'the week' ? '#eWeek .day[data-day="0"] .day-head [data-pendlist]' : '#sbSignBar [data-pendlist]').first().click()
    await expect(page.locator('.chgwin .win-tab.on')).toHaveText(/^\s*To go out/)
    await page.waitForTimeout(200)
    const list = page.locator('.chgwin .cw-body'), at = () => list.evaluate(e => Math.round(e.scrollTop))
    /* everything scrolled outside the window, so a page moving behind it shows */
    const behind = () => page.evaluate(() => JSON.stringify([scrollX, scrollY, ...[...document.querySelectorAll('*')].filter(e => !e.closest('.chgwin') && (e.scrollTop || e.scrollLeft)).map(e => [e.id || e.className, Math.round(e.scrollTop), Math.round(e.scrollLeft)])]))
    const inView = (sel: string, last = false) => page.evaluate(([sel, last]) => {
      const b = document.querySelector('.chgwin .cw-body')!.getBoundingClientRect(), all = document.querySelectorAll('.chgwin ' + sel), r = all[last ? all.length - 1 : 0]!.getBoundingClientRect()
      return r.top >= b.top - 1 && r.bottom <= b.bottom + 1
    }, [sel, last] as const)
    const room = await list.evaluate(e => e.scrollHeight - e.clientHeight)
    expect(room, 'more lines than the window holds').toBeGreaterThan(150)
    expect(await inView('.pl-item', true), 'the last line starts out of sight').toBe(false)
    /* the pointer over a line in the middle of the list */
    const box = (await list.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2
    await page.mouse.move(x, y)
    expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('.chgwin .pl-item'), [x, y]), 'the pointer is over a line').toBe(true)
    const still = await behind()
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(40) }
    await expect.poll(at, { message: 'the wheel over a line scrolls the list to its end' }).toBeGreaterThanOrEqual(room - 1)
    expect(await inView('.pl-item', true), 'the last line is reached').toBe(true)
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, -300); await page.waitForTimeout(40) }
    await expect.poll(at, { message: 'and back to its top' }).toBe(0)
    expect(await inView('.pl-head'), 'the heading is in sight again').toBe(true)
    expect(await behind(), 'the page behind never moved, past either end').toBe(still)
  })
}

/* [VIEWONLY-CHANGE-JUMP] — A PRESS ON A CHANGE LANDS ON VIEW-ONLY SCHED (his D99, D107, D4572). Every kind of box is the
   loop in src/ui/viewjump.test.tsx; what only a real browser can prove: the place has a size (an emptied remark is a speck
   on a desktop and not drawn at all on a phone), it is brought on screen, clear of the phone's bar, and nothing on the
   read-only page took an address or an edit look for it. */
for (const [label, size] of [['desktop', DESK], ['phone', PHONE]] as const) {
  test.describe(`a member presses a change on View-only Sched — ${label}`, () => {
    test.use({ viewport: size, hasTouch: size === PHONE })
    test('a cancelled jet, a remark, a mission, an In-time line and a day note each land in sight', async ({ page }) => {
      const FRI = 3
      await page.goto('/')
      await signIn(page, 'ad', 'a')
      await go(page, 'editsched')
      const at = await page.evaluate(di => {
        const w = window as any, g = w.signOf(di), d = w.DAYS[di]
        g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
        w.setDayApproved(di, true)
        const gr = d.ground.findIndex((x: any) => !x.src)
        w.txtSet(`fr:${di}.0.0.0`, ''); w.txtSet(`gr:${di}.${gr}.rmks`, 'HALL B'); w.txtSet(`ff:${di}.0.0.msn`, 'BFM 9'); w.txtSet(`dn:${di}.0`, 'NOTE NINE')
        const was = d.waves[0].intimes.slice(); d.waves[0].intimes = ['IN TIME 0555H', ...was.slice(1)]; w.markEdit(`it:${di}.0`, was.join(' / '), d.waves[0].intimes.join(' / '))
        w.afterSchedMutate()
        return { gr, note: d.notes.length > 0 }
      }, FRI)
      /* the cancel by its own button and dialog, as a scheduler does it */
      await page.evaluate(di => (window as any).openScheduler(di), FRI)
      await page.evaluate(k => (document.querySelector(`#sbBoard [data-lcx="${k}"]`) as HTMLElement).click(), `${FRI}.0.0.0`)
      await page.fill('#cxReason', 'WX'); await page.click('#cxSave')
      await page.click('#sbDone')
      await signOut(page)
      await signIn(page, 'us', 'us')
      const day = page.locator(`#vWeek .day[data-day="${FRI}"]`)
      const marks = '[data-bfld],[data-txt],[contenteditable],[data-area],[data-atime],[data-intimes]'
      await day.locator('.day-head .dpend:visible, .day-head .dhist:visible').first().click()
      await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).click()
      await page.locator('.chgwin .cw-view button', { hasText: 'Everything' }).click()
      const lands: [string, string][] = [[`fr:${FRI}.0.0.0`, 'CX DUE WX'], [`gr:${FRI}.${at.gr}.rmks`, 'HALL B'], [`ff:${FRI}.0.0.msn`, 'BFM 9'], [`it:${FRI}.0`, '05:55']]
      if (at.note) lands.push([`dn:${FRI}.0`, 'NOTE NINE'])
      for (const [key, words] of lands) {
        await expect(page.locator('.chgflash')).toHaveCount(0)
        const show = page.locator('.cw-show:visible')
        if (await show.count()) await show.click()
        const line = await page.evaluateHandle(k => [...document.querySelectorAll('.chgwin button.cw-l')].find(e => (window as any).posKey((e as HTMLElement).dataset.cwkey || '') === k) as HTMLElement, key)
        await line.asElement()!.click()
        const lit = page.locator('.chgflash')
        await expect(lit, key).toHaveCount(1)
        await expect(lit, key).toContainText(words)
        const seen = await lit.evaluate(async el => {
          let top = NaN
          for (let i = 0; i < 8; i++) { const t = Math.round(el.getBoundingClientRect().top); if (t === top) break; top = t; await new Promise(r => setTimeout(r, 110)) }
          const r = el.getBoundingClientRect(), b = document.querySelector('.chgwin.bar')?.getBoundingClientRect()
          return { onDay: !!el.closest('#vWeek .day[data-day="3"]'), size: r.width >= 20 && r.height >= 8, inView: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth, clear: !b || r.bottom <= b.top, said: document.getElementById('toastEl')?.textContent || '' }
        })
        expect(seen, key).toMatchObject({ onDay: true, size: true, inView: true, clear: true })
        expect(seen.said, key).not.toMatch(/not shown|no longer/)
      }
      expect(await day.locator(marks).count(), 'the read-only day took no address and no edit look').toBe(0)
    })
  })
}

/* A PRESSED CHANGE LANDS CLEAR OF THE WINDOW, ITS RING WHOLE (his D99, D107; 25 Dec 26 — the walk's find: a remark on the
   second day came to rest wholly behind the window). The rule is src/ui/changeland.ts, its arithmetic in
   changeland.test.ts; what only a real browser can prove is where the box stands on the real page, and what is painted. */
/* Tuesday's kinds, then a name on Wednesday — the end of that day which lies under the window at 1536 — and Sunday, the last */
const LANDS = ['gr:1.0.rmks', 'dn:1.0', 'ap:1.1.rmks', 'it:1.0', 'ff:1.0.0.msn', 'fr:1.0.0.0', '1.0.0.0.p', 'dr:1.0.0.rmks', 'd:1.0.0', 'sr:1.oft.0.rmks', 'gr:2.0.prog', 'dr:6.0.0.rmks', 'dn:6.0']
async function changeEachKind(page: Page) {
  await page.goto('/')
  await signIn(page, 'ad', 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    for (const k of ['dn:1.0', 'ap:1.1.rmks', 'fr:1.0.0.0', 'dr:1.0.0.rmks', 'sr:1.oft.0.rmks', 'gr:1.0.rmks', 'gr:2.0.prog', 'dr:6.0.0.rmks', 'dn:6.0']) w.txtSet(k, 'BRING FORM')
    w.txtSet('ff:1.0.0.msn', 'BFM9')
    const v = w.DAYS[1].waves[0], was = v.intimes.slice(); v.intimes = ['IN TIME 0555H', ...was.slice(1)]; w.markEdit('it:1.0', was.join(' / '), v.intimes.join(' / '))
    w.setSlotVal('1.0.0.0.p', 'casper'); w.setSlotVal('d:1.0.0', 'bane')
    w.afterSchedMutate()
  })
}
async function openAllChanges(page: Page, on: 'viewsched' | 'editsched' | 'board') {
  if (on === 'board') { await page.evaluate(() => (window as any).openScheduler(1)); await page.locator('#sbHist').click() }
  else if (on === 'viewsched') { await go(page, 'viewsched'); await page.locator('#vWeek .day[data-day="1"] .day-head .dpend:visible, #vWeek .day[data-day="1"] .day-head .dhist:visible').first().click() }
  else await page.click('#histBtn')
  await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).click()
  await page.locator('.chgwin .cw-day', { hasText: 'Week' }).click()
  await page.locator('.chgwin .cw-view button', { hasText: 'Everything' }).click()
}
/* press a change's line from the week's start and the page's top, and read where its box came to rest */
async function pressAndRest(page: Page, key: string, fromStart = true) {
  return page.evaluate(async ([key, fromStart]) => {
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms)), w = window as any
    document.querySelectorAll('.chgflash').forEach(e => e.classList.remove('chgflash'))
    const show = document.querySelector('.cw-show'); if (show) { (show.closest('button') as HTMLElement).click(); await wait(60) }
    const week = document.querySelector(w.CURPAGE === 'viewsched' ? '#vWeek' : '#eWeek')!
    if (fromStart) { scrollTo({ top: 0, behavior: 'instant' }); week.scrollTo({ left: 0, behavior: 'instant' }); await wait(60) }
    const line = [...document.querySelectorAll<HTMLElement>('.chgwin button.cw-l')].find(e => w.posKey(e.dataset.cwkey || '') === key)
    if (!line) return null
    const win = () => { const r = document.querySelector('.chgwin')!.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join() }
    const stood = win(), from = [Math.round(week.scrollLeft), Math.round(scrollY)]
    line.click()
    let el: HTMLElement | null = null
    for (let i = 0; i < 40 && !el; i++) { await wait(20); el = document.querySelector('.chgflash') }
    if (!el) return null
    let last = '', same = 0
    for (let i = 0; i < 60 && same < 4; i++) { const q = el.getBoundingClientRect(), s = q.left + ',' + q.top; same = s === last ? same + 1 : 0; last = s; await wait(50) }
    const r = el.getBoundingClientRect(), over: string[] = []
    /* the ring stands 3px outside the box: nothing may stand over any of it */
    for (const c of document.querySelectorAll('.chgwin, #shell > .topbar, .hscroll.on, .ros-rail, #schedBoard:not([hidden]) .sb-top')) {
      if (c.closest('#shell') && !c.closest('#schedBoard') && document.querySelector('#schedBoard:not([hidden])')) continue
      const q = c.getBoundingClientRect()
      if (q.height && r.left - 3 < q.right && r.right + 3 > q.left && r.top - 3 < q.bottom && r.bottom + 3 > q.top) over.push(c.className || c.id)
    }
    if (r.top - 3 < 0 || r.bottom + 3 > innerHeight || r.left < 0 || r.right > innerWidth) over.push('the edge of the screen')
    return { over, windowStill: win() === stood, from, to: [Math.round(week.scrollLeft), Math.round(scrollY)] }
  }, [key, fromStart] as const)
}
for (const [w, h] of [[1229, 800], [1536, 730]] as const) for (const on of ['viewsched', 'editsched', 'board'] as const) {
  test(`every kind of change lands clear of the window, the window still — ${on}, ${w} wide`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await changeEachKind(page)
    await openAllChanges(page, on)
    for (const key of LANDS) {
      /* the board cannot pan, and an In-time box is as wide as the board: its right end stays under a window as tall as the
         screen. Its start is what is brought in sight — the case after this one */
      if (on === 'board' && key.startsWith('it:')) continue
      const at = await pressAndRest(page, key)
      expect(at, `${key} landed`).toBeTruthy()
      expect(at!.over, `${key}: nothing stands over it`).toEqual([])
      expect(at!.windowStill, `${key}: the window stays where it was`).toBe(true)
      /* pressed again while it is in sight and clear, nothing moves */
      const again = await pressAndRest(page, key, false)
      expect(again!.to, `${key} pressed again: nothing moves`).toEqual(at!.to)
    }
  })
}
/* THE LANDING LOOKS (26 Dec 26, the last redesign). A walk and a read had found presses that came to rest out of sight, and
   each time because the move was worked out once from a picture of the page that was wrong. So these ask only what he would:
   once the page has stood still a second, is the box — or its first 240 pixels, where it is wider than its room — on the
   screen with its ring, and does a press at any point of it land on the schedule and not on something over it? */
async function inSight(page: Page, key: string, then: { key: string; after: number } | null = null) {
  return page.evaluate(async ([key, then]) => {
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms)), w = window as any
    const press = async (key: string) => {
      const show = document.querySelector('.cw-show'); if (show) { (show.closest('button') as HTMLElement).click(); await wait(60) }
      const line = [...document.querySelectorAll<HTMLElement>('.chgwin button.cw-l')].find(e => w.posKey(e.dataset.cwkey || '') === key)
      if (!line) throw new Error('no line for ' + key)
      document.querySelectorAll('.chgflash').forEach(e => e.classList.remove('chgflash'))
      line.click()
      for (let i = 0; i < 60; i++) { await wait(10); const el = document.querySelector<HTMLElement>('.chgflash'); if (el) return el }
      throw new Error('nothing marked for ' + key)
    }
    let el = await press(key)
    if (then) { await wait(then.after); el = await press(then.key) }
    let last = '', same = 0
    for (let i = 0; i < 120 && same < 20; i++) { const q = el.getBoundingClientRect(), s = q.left + ',' + q.top; same = s === last ? same + 1 : 0; last = s; await wait(50) }
    const q = el.getBoundingClientRect(), l = q.left - 2.5, t = q.top - 2.5, r = Math.min(q.right, q.left + 240) + 2.5, b = q.bottom + 2.5, over = new Set<string>()
    for (let i = 0; i <= 30; i++) for (let j = 0; j <= 4; j++) {
      const hit = document.elementFromPoint(l + (r - l) * i / 30, t + (b - t) * j / 4), sheet = el.closest('.sb-board, .week')!
      if (!hit) over.add('the edge of the screen'); else if (!sheet.contains(hit)) over.add(String(hit.closest('[id]')?.id || hit.className))
    }
    return [...over]
  }, [key, then] as const)
}
for (const [w, h] of [[1229, 800], [1536, 730]] as const) test(`the board's In-time line, wider than its room: its start is in sight, from the board's top and from its foot, and the wave lets its ring out — ${w} wide`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h })
  await changeEachKind(page)
  await openAllChanges(page, 'board')
  for (const foot of [false, true]) {
    await page.evaluate(foot => { const b = document.querySelector('.sb-boardwrap')!; b.scrollTo({ top: foot ? b.scrollHeight : 0, behavior: 'instant' }) }, foot)
    expect(await inSight(page, 'it:1.0'), foot ? 'from the foot' : 'from the top').toEqual([])
  }
  /* the wave's frame cut the ring's left side off (the walk of 26 Dec 26); let out while the ring shows, it moves no box */
  await pressAndRest(page, 'it:1.0', false)
  const r = await page.evaluate(() => {
    const el = document.querySelector('.chgflash')!, wave = document.querySelector('.chgroom')!, boxes = [...document.querySelectorAll('.sb-board *')]
    const read = () => boxes.map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].join() })
    const out = getComputedStyle(wave).overflowX, let_ = read(); wave.classList.remove('chgroom'); const cut = read(); wave.classList.add('chgroom')
    return { holds: wave.contains(el), out, moved: let_.filter((v, i) => v !== cut[i]).length }
  })
  expect(r).toEqual({ holds: true, out: 'visible', moved: 0 })
})
for (const size of ['at its own size', 'pinched to 1.3'] as const) test(`a phone, the board in its Desktop layout ${size}: a change comes in sight wherever the board stands — its left, its middle, the crew list at its far right`, async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 402, height: 874 }, hasTouch: true, deviceScaleFactor: 2 })
  const page = await context.newPage()
  await changeEachKind(page)
  await page.evaluate(() => (window as any).openScheduler(1))
  await page.locator('#sbMore').tap(); await page.locator('button:visible', { hasText: 'Desktop layout' }).first().tap()
  await expect(page.locator('#schedBoard')).toHaveClass(/sb-wide/)
  await page.locator('#sbHist').tap()
  await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).tap()
  await page.locator('.chgwin .cw-view button', { hasText: 'Everything' }).tap()
  if (size !== 'at its own size') expect(await page.evaluate(async () => {
    const m = document.querySelector('.sb-main')!
    const fire = (type: string, d: number | null) => { const ts = d == null ? [] : [-1, 1].map((k, i) => new Touch({ identifier: i, target: m, clientX: 201 + k * d / 2, clientY: 300 })); m.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: ts, targetTouches: ts, changedTouches: ts })) }
    fire('touchstart', 100); for (const d of [110, 120, 130]) { fire('touchmove', d); await new Promise(r => requestAnimationFrame(r)) } fire('touchend', null)
    await new Promise(r => setTimeout(r, 300)); return +(+(getComputedStyle(m) as any).zoom).toFixed(2)
  }), 'the day is pinched larger').toBe(1.3)
  for (const at of [0, .5, 1]) for (const key of ['fr:1.0.0.0', 'gr:1.0.rmks', 'it:1.0', 'dn:1.0']) {
    await page.evaluate(at => { const b = document.getElementById('schedBoard')!; b.scrollTo({ left: at * (b.scrollWidth - b.clientWidth), behavior: 'instant' }) }, at)
    expect(await inSight(page, key), `${key}, the board ${at * 100}% across`).toEqual([])
  }
  await context.close()
})
test('a line pressed while the page still glides from the last one: the second change is in sight at the end, on the board and on Edit Schedule', async ({ page }) => {
  await page.setViewportSize({ width: 1229, height: 800 })
  await changeEachKind(page)
  for (const on of ['board', 'editsched'] as const) {
    await openAllChanges(page, on)
    for (const after of [40, 110, 200]) {
      await page.evaluate(() => { document.querySelector('.sb-boardwrap')?.scrollTo({ top: 0, behavior: 'instant' }); scrollTo({ top: 0, behavior: 'instant' }) })
      /* the ground programme stands far down the day; the common programme is in sight at its top */
      expect(await inSight(page, 'gr:1.0.rmks', { key: 'ap:1.1.rmks', after }), `${on}, ${after} ms after`).toEqual([])
    }
    if (on === 'board') { await page.locator('.chgwin .win-x').click(); await page.locator('#sbDone').click() }
  }
})
test('the window dragged to the left, and made large: a change still lands clear of it, a day resting where an arrow lands one', async ({ page }) => {
  await page.setViewportSize({ width: 1229, height: 800 })
  await changeEachKind(page)
  await openAllChanges(page, 'viewsched')
  const drag = async (x0: number, y0: number, x1: number, y1: number) => { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move((x0 + x1) / 2, (y0 + y1) / 2); await page.mouse.move(x1, y1); await page.mouse.up(); await page.waitForTimeout(150) }
  const box = async () => (await page.locator('.chgwin').boundingBox())!
  let b = await box()
  await drag(b.x + 60, b.y + 15, 70, b.y + 15)
  expect((await box()).x, 'the window is on the left').toBeLessThan(30)
  for (const key of ['gr:1.0.rmks', 'ff:1.0.0.msn', 'dr:6.0.0.rmks']) {
    const at = await pressAndRest(page, key)
    expect(at!.over, key).toEqual([])
    /* whole days only: a strip of the week's own days, each 564 on from the last */
    expect(at!.to[0]! % 564, `${key}: a day rests where an arrow lands it`).toBeLessThanOrEqual(1)
  }
  /* made large, from the middle to the right edge and the foot */
  b = await box()
  await drag(b.x + 60, b.y + 15, 563, b.y + 15); b = await box()
  await drag(b.x + b.width - 4, b.y + b.height - 4, 1210, 788)
  expect((await box()).width, 'the window is large').toBeGreaterThan(600)
  for (const key of ['gr:1.0.rmks', 'dr:1.0.0.rmks']) expect((await pressAndRest(page, key))!.over, key).toEqual([])
  /* Sunday, where the week cannot pan further: it goes as far as it can, and the box's start is in sight */
  const sun = await pressAndRest(page, 'dr:6.0.0.rmks')
  expect(sun!.to[0], 'the week stands at its end').toBe(564 * 6)
  expect(await page.evaluate(() => { const r = document.querySelector('#vWeek .day[data-day="6"] .chgflash, #vWeek .day[data-day="6"] .pl-row .rmk')!.getBoundingClientRect(); return document.elementFromPoint(r.left + 4, r.top + r.height / 2)?.closest('.chgwin') ?? null })).toBeNull()
})

/* the ring as PAINTED: its middle, 1.5px outside the box, on each side — cut by a cell, or under the next row's ground, it is not there */
for (const on of ['viewsched', 'editsched'] as const) for (const calm of [false, true]) {
  test(`the ring round a landed change is whole on its four sides, and nothing moves for it — a phone, ${on}${calm ? ', less motion' : ''}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 402, height: 874 }, hasTouch: true, deviceScaleFactor: 2, reducedMotion: calm ? 'reduce' : 'no-preference' })
    const page = await context.newPage()
    await changeEachKind(page)
    await openAllChanges(page, on)
    /* the ring is held as it is in its first second, so it can be photographed */
    await page.evaluate(() => { const t = window.setTimeout; (window as any).setTimeout = (f: any, ms?: number, ...a: any[]) => ms === 1600 ? 0 : t(f, ms, ...a) })
    for (const key of ['gr:1.0.rmks', 'it:1.0', 'ap:1.1.rmks', 'dr:1.0.0.rmks', 'sr:1.oft.0.rmks', 'ff:1.0.0.msn', 'fr:1.0.0.0', '1.0.0.0.p']) {
      expect((await pressAndRest(page, key))!.over, `${key} is clear of the bar`).toEqual([])
      const r = await page.evaluate(() => {
        const el = document.querySelector('.chgflash') as HTMLElement
        for (const a of el.getAnimations()) { a.pause(); a.currentTime = 100 }
        const all = [...el.closest('.day')!.querySelectorAll('*')], read = () => all.map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(v => Math.round(v * 10)).join() })
        const cells = [...document.querySelectorAll('.chgroom')], ringed = read()
        el.classList.remove('chgflash'); cells.forEach(c => c.classList.remove('chgroom'))
        const plain = read()
        el.classList.add('chgflash'); cells.forEach(c => c.classList.add('chgroom'))
        for (const a of el.getAnimations()) { a.pause(); a.currentTime = 100 }
        const q = el.getBoundingClientRect(), hex = getComputedStyle(el).getPropertyValue('--chgc').trim()
        return { box: { x: q.left, y: q.top, w: q.width, h: q.height }, hex, moved: ringed.filter((v, i) => v !== plain[i]).length }
      })
      expect(r.moved, `${key}: no box moves or changes size for the ring`).toBe(0)
      const x = Math.floor(r.box.x) - 6, y = Math.floor(r.box.y) - 6
      const shot = (await page.screenshot({ clip: { x, y, width: Math.ceil(r.box.w) + 14, height: Math.ceil(r.box.h) + 14 } })).toString('base64')
      const sides = await page.evaluate(async ([shot, r, x, y]) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + shot; await img.decode()
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
        const g = c.getContext('2d')!; g.drawImage(img, 0, 0)
        const n = parseInt(r.hex.slice(1), 16), want = [n >> 16, (n >> 8) & 255, n & 255]
        /* the ring's colour, or it a little darker: the parked AIRCREW tab's shadow falls over the day's right end */
        const on = (px: number, py: number) => { const d = g.getImageData(Math.round((px - x) * 2), Math.round((py - y) * 2), 1, 1).data; const k = want.reduce((t, v, i) => t + v * d[i]!, 0) / want.reduce((t, v) => t + v * v, 0); return k > .6 && want.every((v, i) => Math.abs(k * v - d[i]!) < 25) }
        const b = r.box, along = [.3, .5, .7]
        return {
          top: along.every(t => on(b.x + b.w * t, b.y - 1.5)), foot: along.every(t => on(b.x + b.w * t, b.y + b.h + 1.5)),
          left: on(b.x - 1.5, b.y + b.h / 2), right: [1.5, 2, 2.5, 3, 4].some(d => on(b.x + b.w + 1, b.y + d)),   // the part above the History dot, which may stand over the ring
        }
      }, [shot, r, x, y] as const)
      expect(sides, `${key}: painted on every side`).toEqual({ top: true, foot: true, left: true, right: true })
    }
    await context.close()
  })
}
