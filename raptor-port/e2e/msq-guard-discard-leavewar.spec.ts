/* THE GUARD RAIL'S STEP G1-6a IN A REAL BROWSER — "DISCARD WHAT YOU TYPED?" ON THE LEAVE WAR (chat 325, 9 Dec 26 — the G1-6
   brief's Revision 3, docs/superpowers/briefs/2026-12-08-msq-guard-g1-6-brief.md; its second Fable check, part 5's browser
   cases 1–6). jsdom lays nothing out and hit-tests nothing, so what a finger meets is proved here, at his iPhone's 402 × 874
   with touch and a desktop's 1536 × 864: each case with the point at the middle of Keep editing being Keep editing.
   His D3349: two boxes typed ask; D3413 142 A: Keep editing gives the caret back; card 154 part 1: Escape's card from the ✕,
   a tap outside's from what was tapped; D3436 152 A: a form with no ✕ asks at its top right corner; D3442 reading 13: the
   credit bar's card over its right end, "OIL credits · <name>". A Leave War file (its name ends "leavewar", so the Leave War's
   rulings page loads with it): the phone cases run in the `lw-phone` project (an iPhone, set to his 402 × 874), the
   desktop cases in `lw-desktop`, each skipped in the other. Pictures are written only when G16A_WALK names a folder (the
   walk's own, never the project). */
import { expect, test, type Page } from '@playwright/test'
import { fingerTap, lwRole, lwView, openLeaveWar, raptorRole } from './app'

const CARD = '[data-testid="discard-card"]'
const WALK = process.env.G16A_WALK
async function picture(page: Page, name: string) {
  if (WALK) await page.screenshot({ path: `${WALK}/${name}.png` })
}
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`)
/* what lies at the middle of a control — the element a finger or a pointer there would press */
const atMiddle = (page: Page, sel: string) => page.evaluate(s => {
  const el = document.querySelector<HTMLElement>(s)!
  const r = el.getBoundingClientRect()
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return { same: !!hit && (hit === el || el.contains(hit)), hit: hit ? `${hit.tagName}.${String(hit.className).split(' ')[0]}#${hit.id}` : null }
}, sel)
async function keepAndGoAreThemselves(page: Page) {
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="discard-go"]')
  expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
}
/* where the card stands against the control it hangs from: right edges, the gap under it, wholly on screen */
const hangOf = (page: Page, control: string) => page.evaluate(k => {
  const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!.getBoundingClientRect()
  const b = document.querySelector<HTMLElement>(k)!.getBoundingClientRect()
  return { right: Math.round(a.right - b.right), below: Math.round(a.top - b.bottom), above: Math.round(b.top - a.bottom),
    onScreen: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight }
}, control)
const sub = (page: Page) => page.locator(`${CARD} .askcard-sub`).textContent()

/* "+ New period" — the New leave war sheet, its name typed and its dates picked: two boxes (picture 04 of round two) */
async function newWarTwo(page: Page, press: 'tap' | 'click') {
  await lwRole(page, 'admin')
  await page.selectOption('[data-testid="war-picker"]', { label: '+ New period' })
  await expect(tid(page, 'war-sheet')).toBeVisible()
  const name = tid(page, 'war-name')
  if (press === 'tap') await fingerTap(name); else await name.click()
  await name.fill('Summer 31')
  const days = page.locator('[data-testid="war-sheet"] [data-testid^="war-day-"]:not([disabled])')
  const a = days.nth(3), b = days.nth(9)
  if (press === 'tap') { await fingerTap(a); await fingerTap(b) } else { await a.click(); await b.click() }
  await expect(tid(page, 'war-selection')).not.toHaveText('Pick a start date')
}

test.describe('G1-6a on his iPhone (402 × 874, touch)', () => {
  test.use({ viewport: { width: 402, height: 874 }, hasTouch: true })
  test.beforeEach(() => { test.skip(test.info().project.name !== 'lw-phone', 'the phone cases run on the phone') })

  test('case 1 — "New leave war" typed: its ✕ — the card under the ✕, right edges together, the middle of Keep editing is that button (picture 04)', async ({ page }) => {
    await openLeaveWar(page)
    await newWarTwo(page, 'tap')
    await fingerTap(tid(page, 'war-cancel'))
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('New leave war')
    const h = await hangOf(page, '[data-testid="war-cancel"]')
    expect(Math.abs(h.right), `right edges together (${h.right})`).toBeLessThanOrEqual(1)
    expect(Math.abs(h.below - 9), `9px under the ✕ (${h.below})`).toBeLessThanOrEqual(1)
    expect(h.onScreen, 'wholly on screen').toBe(true)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c1-phone-war-x')
    await fingerTap(tid(page, 'discard-stay'))
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'war-sheet')).toBeVisible()
    await expect(tid(page, 'war-name')).toHaveValue('Summer 31')
  })

  test('case 1 — a tap on the squadron button over "New leave war": the card from the button; Keep editing — the window still open, as typed', async ({ page }) => {
    /* Saber, who has two squadrons — the button is drawn for one with a squadron to switch to */
    await openLeaveWar(page, 'a')
    await newWarTwo(page, 'tap')
    const btn = page.locator('#sqnMenuBtn')
    await expect(btn).toBeVisible()
    await btn.tap()
    await page.waitForSelector(CARD)
    expect(await page.locator('#sqnMenu').count(), 'the squadron menu not opened under the card').toBe(0)
    const h = await hangOf(page, '#sqnMenuBtn')
    expect(Math.abs(h.below - 9), `9px under the squadron button (${h.below})`).toBeLessThanOrEqual(1)
    expect(h.onScreen).toBe(true)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c1-phone-sqn-button')
    await fingerTap(tid(page, 'discard-stay'))
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'war-sheet')).toBeVisible()
    await expect(tid(page, 'war-name')).toHaveValue('Summer 31')
    expect(await page.locator('#sqnMenu').count(), 'nothing opened behind').toBe(0)
  })

  test('case 4 — the keyboard (142 A): Keep editing at the war sheet\'s ✕ gives the caret back to the box, inside the tap', async ({ page }) => {
    await openLeaveWar(page)
    await lwRole(page, 'admin')
    await page.selectOption('[data-testid="war-picker"]', { label: '+ New period' })
    await expect(tid(page, 'war-sheet')).toBeVisible()
    const days = page.locator('[data-testid="war-sheet"] [data-testid^="war-day-"]:not([disabled])')
    await fingerTap(days.nth(3)); await fingerTap(days.nth(9))
    /* the name typed last, by the keys — the box he typed in last (emptied first of the name the dates gave it) */
    await fingerTap(tid(page, 'war-name'))
    await tid(page, 'war-name').fill('')
    await page.keyboard.type('Summer 31')
    await fingerTap(tid(page, 'war-cancel'))
    await page.waitForSelector(CARD)
    await fingerTap(tid(page, 'discard-stay'))
    expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.testid), 'the caret in the name box').toBe('war-name')
    /* the keys still type into it — the keyboard is up on his phone */
    await page.keyboard.type('!')
    await expect(tid(page, 'war-name')).toHaveValue('Summer 31!')
  })

  test('case 2 — picture 14: a day\'s window typed, a tap on another man\'s day — the card from that day, named for the window; Discard: the window gone, that day NOT opened', async ({ page }) => {
    await openLeaveWar(page)
    await tid(page, 'month-JAN').tap()
    await page.waitForTimeout(300)
    await tid(page, 'cell-ammo-2026-01-13').tap()
    await expect(tid(page, 'bid-picker')).toBeVisible()
    const head = (await page.locator('[data-testid="bid-picker"] .bidsheet-hd').innerText()).replace(/\s+/g, ' ')
    await fingerTap(tid(page, 'portion-am'))
    await tid(page, 'bid-remarks').fill('Family trip')
    const other = tid(page, 'cell-slipway-2026-01-16')
    await other.scrollIntoViewIfNeeded()
    const pt = await other.evaluate(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
    await page.touchscreen.tap(pt.x, pt.y)
    await page.waitForSelector(CARD)
    const name = await sub(page)
    expect(name, `named for the window (its head reads "${head}")`).toMatch(/13 Jan/)
    const h = await page.evaluate(() => {
      const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!.getBoundingClientRect()
      const d = document.querySelector<HTMLElement>('[data-testid="cell-slipway-2026-01-16"]')!.getBoundingClientRect()
      return { gap: Math.round(Math.min(Math.abs(a.top - d.bottom), Math.abs(d.top - a.bottom))), onScreen: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight }
    })
    expect(Math.abs(h.gap - 9), `9px from the day tapped (${h.gap})`).toBeLessThanOrEqual(1)
    expect(h.onScreen).toBe(true)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c2-phone-grid-day')
    await fingerTap(tid(page, 'discard-go'))
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'bid-picker')).toHaveCount(0)
    await page.waitForTimeout(300)
    await expect(page.locator('#page-leavewar .bidsheet'), 'the other day not opened').toHaveCount(0)
  })

  test('case 6 — the raised New-period sheet over the Calendar\'s holiday form: a tap behind it — the card from the sheet\'s ✕, the middle of Keep editing is that button', async ({ page }) => {
    await openLeaveWar(page)
    await lwRole(page, 'admin')
    await raptorRole(page, 'admin')
    expect(await page.evaluate(() => (window as any).lwCreateWar('Q1 31', '2031-01-01', '2031-03-31'))).toBe('created')
    await tid(page, 'settings-open').tap(); await fingerTap(tid(page, 'settings-days'))
    await fingerTap(tid(page, 'days-tab-holidays'))
    for (let i = 0; i < 8 && (await tid(page, 'hol-year').textContent()) !== '2031'; i++) await fingerTap(tid(page, 'hol-next'))
    await fingerTap(tid(page, 'hol-add'))
    await tid(page, 'hol-name').fill('National Day')
    const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
    const [m, y] = (await page.locator('[data-testid="holcal-title"] .dcal-my').textContent())!.trim().toLowerCase().split(/\s+/)
    for (let d = 2031 * 12 + 7 - (+y * 12 + MONTHS.indexOf(m)); d > 0; d--) await fingerTap(tid(page, 'holcal-next'))
    await fingerTap(tid(page, 'holcal-day-2031-08-09'))
    await fingerTap(tid(page, 'hol-save'))
    await fingerTap(tid(page, 'hol-wait-period'))
    await expect(tid(page, 'war-sheet')).toBeVisible()
    /* two boxes: a name of his own, and other dates picked (a day pressed starts a new span) */
    await tid(page, 'war-name').fill('Rest of 31')
    await fingerTap(page.locator('[data-testid="war-sheet"] [data-testid^="war-day-"]:not([disabled])').nth(5))
    /* a tap behind the sheet, on the Calendar's form above it */
    const pt = await page.evaluate(() => {
      const s = document.querySelector<HTMLElement>('[data-testid="war-sheet"]')!.getBoundingClientRect()
      for (let yy = 8; yy < s.top - 4; yy += 12) {
        const hit = document.elementFromPoint(201, yy)
        if (hit && !hit.closest('[data-testid="war-sheet"]') && hit.closest('.floatwin')) return { x: 201, y: yy, on: `${hit.tagName}.${String(hit.className).split(' ')[0]}` }
      }
      return { x: 201, y: Math.max(8, s.top - 20), on: 'none found' }
    })
    await page.touchscreen.tap(pt.x, pt.y)
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('New leave war')
    const h = await hangOf(page, '[data-testid="war-cancel"]')
    expect(Math.abs(h.right), `right edges together with the sheet's ✕ (${h.right}; tapped ${pt.on})`).toBeLessThanOrEqual(1)
    expect(h.onScreen).toBe(true)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c6-phone-raised-sheet')
    await fingerTap(tid(page, 'discard-stay'))
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'war-sheet')).toBeVisible()
    await expect(tid(page, 'war-name')).toHaveValue('Rest of 31')
    await expect(tid(page, 'hol-name'), 'the holiday form behind it as typed').toHaveValue('National Day')
  })
})

test.describe('G1-6a on a desktop (1536 × 864)', () => {
  test.use({ viewport: { width: 1536, height: 864 } })
  test.beforeEach(() => { test.skip(test.info().project.name !== 'lw-desktop', 'the desktop cases run on a desktop') })

  test('case 1 — "New leave war" typed, a click beside it: the card from the ✕; Discard closes it', async ({ page }) => {
    await openLeaveWar(page)
    await newWarTwo(page, 'click')
    const s = (await tid(page, 'war-sheet').boundingBox())!
    await page.mouse.click(Math.max(10, s.x - 60), s.y + s.height / 2)
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('New leave war')
    const h = await hangOf(page, '[data-testid="war-cancel"]')
    expect(Math.abs(h.right), `right edges together (${h.right})`).toBeLessThanOrEqual(1)
    expect(Math.abs(h.below - 9), `9px under the ✕ (${h.below})`).toBeLessThanOrEqual(1)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c1-desktop-beside')
    await tid(page, 'discard-go').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'war-sheet')).toHaveCount(0)
  })

  test('case 3 — F3: the Selected-days panel typed, a click on another day — the card from that day; Discard opens that day\'s window', async ({ page }) => {
    await openLeaveWar(page)
    await lwView(page, 'slipway')
    const from = tid(page, 'cell-slipway-2026-01-06'), to = tid(page, 'cell-slipway-2026-01-08')
    await from.scrollIntoViewIfNeeded()
    const sheet = tid(page, 'select-sheet')
    for (let i = 0; i < 5 && !(await sheet.isVisible()); i++) {
      const a = (await from.boundingBox())!, b = (await to.boundingBox())!
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
      await page.mouse.down()
      await page.mouse.move(a.x + a.width / 2 + 8, a.y + a.height / 2)
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 })
      await page.mouse.up()
      await sheet.waitFor({ state: 'visible', timeout: 1500 }).catch(() => {})
    }
    await expect(sheet).toBeVisible()
    await tid(page, 'sel-remarks').fill('Family trip')
    await tid(page, 'sel-portion-am').click()
    const day = '[data-testid="cell-slipway-2026-01-13"]'
    await page.locator(day).click()
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('Selected days')
    const g = await page.evaluate(d => {
      const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!.getBoundingClientRect()
      const c = document.querySelector<HTMLElement>(d)!.getBoundingClientRect()
      return Math.round(Math.min(Math.abs(a.top - c.bottom), Math.abs(c.top - a.bottom)))
    }, day)
    expect(Math.abs(g - 9), `9px from the day (${g})`).toBeLessThanOrEqual(1)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c3-desktop-selected-days')
    await tid(page, 'discard-go').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(sheet).toHaveCount(0)
    await expect(tid(page, 'bid-picker'), 'that day\'s own window open').toBeVisible()
    await expect(page.locator('[data-testid="bid-picker"] .bidsheet-hd')).toContainText('13 Jan')
  })

  /* (walks W21 and W27, 24 Dec 26; his D3413 142 A: the page stays. By a mouse, for a finger's press goes through the window's shade; and well
     away from the page's top and its end, for there the browser stops a jump by itself and hides it) */
  test('Keep editing in a day’s window, a remark typed and a PDF added, the page scrolled down: the page, the grid and the window stand where they were, the keys in Remarks', async ({ page }) => {
    await openLeaveWar(page)
    await tid(page, 'month-JAN').click()
    await page.waitForTimeout(300)
    await page.mouse.move(768, 500)
    const room = () => page.evaluate(() => ({ y: Math.round(scrollY), end: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY) }))
    for (let i = 0; i < 12 && (await room()).y < 420; i++) { await page.mouse.wheel(0, 60); await page.waitForTimeout(80) }
    const at = await room()
    expect(Math.min(at.y, at.end), `the premise: 300 or more from the page's top (${at.y}) and from its end (${at.end})`).toBeGreaterThanOrEqual(300)
    /* an empty day on screen, clear of what is pinned over the grid, pressed where it stands: nothing is scrolled to reach it */
    const day = await page.evaluate(() => {
      for (const c of document.querySelectorAll<HTMLElement>('#page-leavewar [data-testid^="cell-"]')) {
        const r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
        if (r.top < 260 || r.bottom > innerHeight - 260 || r.left < 420 || r.right > innerWidth - 60 || c.textContent!.trim()) continue
        const h = document.elementFromPoint(x, y)
        if (h && c.contains(h)) return { x, y }
      }
      return null
    })
    expect(day, 'the premise: an empty day on screen').not.toBeNull()
    await page.mouse.click(day!.x, day!.y)
    const win = tid(page, 'bid-picker')
    await expect(win).toBeVisible()
    await tid(page, 'bid-remarks').click()
    await page.keyboard.type('Dentist')
    await win.locator('.docfield input[type=file]').first().setInputFiles({ name: 'leave-form.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 %%EOF') })
    await expect(win.locator('.docfield').first()).toContainText('leave-form.pdf')
    const places = () => page.evaluate(() => {
      const g = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap')!, w = document.querySelector<HTMLElement>('[data-testid="bid-picker"]')!.getBoundingClientRect()
      return { page: Math.round(scrollY), grid: [Math.round(g.scrollLeft), Math.round(g.scrollTop)], win: [w.left, w.top, w.width, w.height].map(Math.round) }
    })
    const before = await places()
    expect(before.page, 'the premise: opening it moved nothing').toBe(at.y)
    await win.locator('[data-sheet-x]').click()
    await page.waitForSelector(CARD)
    await tid(page, 'discard-stay').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    expect(await places()).toEqual(before)
    expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.testid), 'the keys in Remarks').toBe('bid-remarks')
    await page.keyboard.type('s')
    await expect(tid(page, 'bid-remarks')).toHaveValue('Dentists')
    expect(await places(), 'and typing on moves nothing').toEqual(before)
  })

  /* the OIL tracker, from its first entry, as an admin */
  async function tracker(page: Page) {
    await openLeaveWar(page)
    await lwRole(page, 'admin')
    await tid(page, 'oil-tracker').click()
    await expect(tid(page, 'oil-sheet')).toBeVisible()
    const first = tid(page, 'oil-range-first')
    if (await first.count()) await first.click()
  }
  const oilRecord = (page: Page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => k.startsWith('leavewar:')).sort()))
  /* the demo's CNY grant (l4) open, its reason and given by changed — two boxes */
  async function editorTwo(page: Page) {
    const award = tid(page, 'oil-entry-l4')
    await award.scrollIntoViewIfNeeded()
    await award.click()
    await expect(tid(page, 'oil-edit-award')).toBeVisible()
    await tid(page, 'oil-edit-reason').fill('CNY recovery (typed)')
    await tid(page, 'oil-edit-given').fill('OC Ops')
  }
  async function cornerOfEditor(page: Page) {
    return page.evaluate(() => {
      const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!.getBoundingClientRect()
      const f = document.querySelector<HTMLElement>('.oil-e.editing')!.getBoundingClientRect()
      return { inRight: Math.round((f.right - a.right) * 10) / 10, down: Math.round((a.top - f.top) * 10) / 10 }
    })
  }

  test('case 5 — picture 12a: the award editor typed, a click on another award — the card from that award, "OIL tracker"; Keep editing; the OIL record as it was', async ({ page }) => {
    await tracker(page)
    const before = await oilRecord(page)
    await editorTwo(page)
    const other = tid(page, 'oil-entry-dol-9')
    await other.scrollIntoViewIfNeeded()
    await other.click()
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('OIL tracker')
    await keepAndGoAreThemselves(page)
    await picture(page, 'c5-12a-editor-other-award')
    await tid(page, 'discard-stay').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'oil-edit-reason')).toHaveValue('CNY recovery (typed)')
    expect(await oilRecord(page), 'the OIL record as it was').toBe(before)
  })

  test('case 5 — Discard pressed 0.3 s after the click that raised it is taken: that award opens on its own words (D3613; D4347: only the same press made again answers nothing)', async ({ page }) => {
    await tracker(page)
    await editorTwo(page)
    const other = tid(page, 'oil-entry-dol-9')
    await other.scrollIntoViewIfNeeded()
    await other.click(); await page.waitForTimeout(300)
    const go = (await tid(page, 'discard-go').boundingBox())!
    await page.mouse.click(go.x + go.width / 2, go.y + go.height / 2)
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(other).toHaveClass(/editing/)
    await expect(tid(page, 'oil-edit-reason')).not.toHaveValue('CNY recovery (typed)')
  })

  test('case 5 — picture 12b: the award editor typed, a click on bare page — the card at its top right corner, 8px in and 48px down; Discard: nothing written', async ({ page }) => {
    await tracker(page)
    const before = await oilRecord(page)
    await editorTwo(page)
    /* the editor brought to the middle of the screen, so the card has the room below it a ✕'s card has (low on the
       screen, any card goes above what it hangs from — AskCard's own rule, the same for a ✕) */
    await page.locator('.oil-e.editing').evaluate(e => e.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(150)
    /* bare page: a corner of a lane on screen, pressed where it stands (no scroll to reach it) */
    const at = await page.evaluate(() => {
      for (const td of document.querySelectorAll<HTMLElement>('[data-testid="oil-list"] .oil-row td.lane')) {
        const r = td.getBoundingClientRect()
        if (!(r.top > 80 && r.bottom < innerHeight - 20 && r.left >= 0 && r.left < innerWidth - 20)) continue
        const h = document.elementFromPoint(r.left + 4, r.top + 4)
        if (h && td.contains(h) && !h.closest('.oil-e, button, input, [data-oilpick]')) return { x: r.left + 4, y: r.top + 4 }
      }
      return null
    })
    expect(at, 'a bare lane on screen').not.toBeNull()
    await page.mouse.click(at!.x, at!.y)
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('OIL tracker')
    const c = await cornerOfEditor(page)
    expect(Math.abs(c.inRight - 8), `8px in from its right (${c.inRight})`).toBeLessThanOrEqual(1)
    expect(Math.abs(c.down - 48), `48px down from its top (${c.down})`).toBeLessThanOrEqual(1)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c5-12b-editor-bare-page')
    await tid(page, 'discard-go').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'oil-edit-award')).toHaveCount(0)
    await expect(page.locator('.discard-standin'), 'the stand-in gone').toHaveCount(0)
    expect(await oilRecord(page), 'nothing written').toBe(before)
  })

  /* the bar: a man picked, a reason typed — two boxes (D3442 reading 7) */
  async function barTwo(page: Page) {
    await tid(page, 'oil-name-slipway').click()
    await expect(tid(page, 'oil-credit-panel')).toBeVisible()
    await tid(page, 'oil-reason').fill('Det recovery')
  }

  test('case 5 — picture 11a: the credit bar typed, a click on an award — the card from the award, "OIL credits · <his name>"; Keep editing; the OIL record as it was', async ({ page }) => {
    await tracker(page)
    const before = await oilRecord(page)
    await barTwo(page)
    const award = tid(page, 'oil-entry-l4')
    await award.scrollIntoViewIfNeeded()
    await award.click()
    await page.waitForSelector(CARD)
    expect(await sub(page)).toMatch(/^OIL credits · \S/)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c5-11a-bar-award')
    await tid(page, 'discard-stay').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'oil-reason')).toHaveValue('Det recovery')
    await expect(tid(page, 'oil-edit-award'), 'the award not opened').toHaveCount(0)
    expect(await oilRecord(page)).toBe(before)
  })

  test('case 5 — picture 11b: the credit bar typed, a click on bare page — the card over the bar\'s right end, 9px above it; Discard: the bar folds, nothing written', async ({ page }) => {
    await tracker(page)
    const before = await oilRecord(page)
    await barTwo(page)
    await page.locator('[data-testid="oil-list"] .oil-row td.lane').first().click({ position: { x: 4, y: 4 } })
    await page.waitForSelector(CARD)
    expect(await sub(page)).toMatch(/^OIL credits · \S/)
    const m = await page.evaluate(() => {
      const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!.getBoundingClientRect()
      const f = document.querySelector<HTMLElement>('[data-testid="oil-credit-panel"]')!.getBoundingClientRect()
      return { above: Math.round((f.top - a.bottom) * 10) / 10, inRight: Math.round((f.right - a.right) * 10) / 10 }
    })
    expect(Math.abs(m.above - 9), `9px above the bar (${m.above})`).toBeLessThanOrEqual(1)
    expect(Math.abs(m.inRight - 8), `over its right end, 8px in (${m.inRight})`).toBeLessThanOrEqual(1)
    await keepAndGoAreThemselves(page)
    await picture(page, 'c5-11b-bar-bare-page')
    await tid(page, 'discard-go').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(tid(page, 'oil-credit-panel')).toHaveCount(0)
    expect(await oilRecord(page), 'nothing written').toBe(before)
  })
})
