/* THE GUARD RAIL'S STEP G1-5 IN A REAL BROWSER (chat 325, 9 Dec 26 — the brief
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-5-brief.md §9.4, its Revisions 1 and 2). jsdom has no layout, no
   hit-testing and no stacking, so what a person's finger meets is proved here, at his iPhone (402 × 874, touch, a tap) and
   a desktop (1536 × 864, a pointer), Chromium (the image ships no WebKit):
   - another man's row pressed over a half-typed one on Admin → Users (his D3413 139 A; round two 03) and "+ New squadron"
     half filled with 149's row pressed (139 A's own example): the card under the row pressed, about 9px from it;
   - a bell line about another man over his open, changed row (row 6, round four 03) and an input's line over "Add a
     person" typed (row 5, round four 01): the card inside the bell's list;
   - the welcome card's "Check my quals" (row 8, round four 04): the card on top over the Admin panels and the welcome
     card's own layer;
   - his D3492 (round five): Escape over a changed row — the card at the row's own top right corner, inside it (159 A:
     right −8, top +48); the row's own name pressed again — the card under the name (160 A); Keep editing at a card naming a
     row his search hides — the search let go of, the row shown, the keys in its box (161).
   At each the card stands wholly on screen and the point at the middle of Keep editing IS Keep editing, the middle of
   Discard is Discard; then the answer is pressed by finger or pointer and its result read. Saber (`ad`) is the master admin
   of 142; Hex (`rocky`) and Outlaw (`casper`) are 142's men. */
import { expect, test, type Page } from '@playwright/test'
import { login } from './app'

const CARD = '[data-testid="discard-card"]'
const HEX = '[data-person="rocky"]:not([data-archived])', OUTLAW = '[data-person="casper"]:not([data-archived])'
const PHONE = { width: 402, height: 874 }, DESK = { width: 1536, height: 864 }

async function users(page: Page) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  const cat = page.locator('#page-admin .adm-cat', { hasText: 'Users' }).first()
  if (await cat.isVisible()) await cat.click()
  await page.waitForSelector('#accList')
}
/* press as a person does at this size: a tap on his iPhone, a click on a desktop */
const hit = async (page: Page, sel: string, touch: boolean) => { const l = page.locator(sel).first(); if (touch) await l.tap(); else await l.click() }
/* Hex's row, two boxes: his sign-in's name and his role */
async function hexTwoBoxes(page: Page, touch: boolean) {
  await hit(page, `${HEX} .acc-tap`, touch)
  await page.waitForSelector('#accEdName')
  await page.locator('#accEdName').fill('hex.typed@mail')
  const other = await page.evaluate(() => { const s = document.querySelector<HTMLSelectElement>('#accEdRole')!; return [...s.options].find(o => o.value !== s.value && !o.disabled)!.value })
  await page.locator('#accEdRole').selectOption(other)
}
async function addPersonTwo(page: Page) {
  await page.locator('#accAddOpen').click()
  await page.waitForSelector('#accAddBlock')
  await page.locator('#accAddCs').fill('Bandit')
  await page.locator('#accAddIni').fill('BK')
}
const atMiddle = (page: Page, sel: string) => page.evaluate(s => {
  const el = document.querySelector<HTMLElement>(s)!
  const r = el.getBoundingClientRect()
  const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return { same: !!h && (h === el || el.contains(h)), hit: h ? `${h.tagName}.${String(h.className).split(' ')[0]}#${h.id}` : null }
}, sel)
/* the card wholly on screen, and its gap from the control (unrounded) */
const placeOf = (page: Page, control: string) => page.evaluate(([c, k]) => {
  const a = document.querySelector<HTMLElement>(c)!.getBoundingClientRect(), b = document.querySelector<HTMLElement>(k)!.getBoundingClientRect()
  return { onScreen: a.left >= 0 && a.top >= 0 && a.right <= window.innerWidth && a.bottom <= window.innerHeight, gap: a.top >= b.bottom ? a.top - b.bottom : b.top - a.bottom }
}, [CARD, control] as const)
async function keepIsKeep(page: Page) {
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="discard-go"]')
  expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
}
async function hungFrom(page: Page, control: string) {
  const p = await placeOf(page, control)
  expect(p.onScreen, 'the card wholly on screen').toBe(true)
  expect(Math.abs(p.gap - 9), `hung about 9px from ${control} (${p.gap})`).toBeLessThanOrEqual(1.5)
}
const sub = (page: Page) => page.locator(`${CARD} .askcard-sub`).textContent()
/* a line put in Saber's bell (his home's lines always show in it) */
async function pushLine(page: Page, id: string, what: object, extra: object = {}) {
  await page.evaluate(([i, w, x]) => {
    const g = window as any
    const me = Object.keys(g.PEOPLE).find(k => g.PEOPLE[k] && g.PEOPLE[k].cs === 'Saber')
    g.NOTICES.push({ id: i, to: me, by: null, at: Date.now(), iid: '', name: 'x', day: '2026-07-15', what: [w], u: 'u142', ...x })
    g.renderSchedule()
  }, [id, what, extra] as const)
}

for (const [name, size, touch] of [['his iPhone', PHONE, true], ['a desktop', DESK, false]] as const) {
  test.describe(`G1-5 at ${name}`, () => {
    test.use({ viewport: size, hasTouch: touch })

    test(`another man's row over Hex's half-typed one: the card under Outlaw's row, "Hex"; Keep editing — Hex's box holds the keys; Discard — Outlaw's row`, async ({ page }) => {
      await login(page)
      await users(page)
      await hexTwoBoxes(page, touch)
      await hit(page, `${OUTLAW} .acc-tap`, touch)
      await page.waitForSelector(CARD)
      expect(await sub(page)).toBe('Hex')
      await hungFrom(page, `${OUTLAW} .acc-tap`)
      await keepIsKeep(page)
      await hit(page, '[data-testid="discard-stay"]', touch)
      await expect(page.locator(CARD)).toHaveCount(0)
      expect(await page.locator('#accEdName').inputValue()).toBe('hex.typed@mail')
      expect(await page.evaluate(() => !!document.activeElement?.closest('[data-editing]')), 'the keys in Hex\'s row').toBe(true)
      await hit(page, `${OUTLAW} .acc-tap`, touch)
      await page.waitForSelector(CARD)
      await hit(page, '[data-testid="discard-go"]', touch)
      await expect(page.locator(`${OUTLAW}.od-row-on`)).toHaveCount(1)
    })

    test('row 6: the Plan line about Outlaw over Hex\'s open, changed row — the card inside the bell\'s list; Keep editing closes the list', async ({ page }) => {
      await login(page)
      await users(page)
      await hexTwoBoxes(page, touch)
      await pushLine(page, 'e2eg15p', { k: 'sqplan', who: 'casper', c: 'given', num: '142' })
      await hit(page, '#notifyBell', touch)
      const line = '[data-testid="bell-line-e2eg15p"]'
      await hit(page, line, touch)
      await page.waitForSelector(CARD)
      expect(await page.locator(`.bell-list ${CARD}`).count(), 'inside the bell\'s list').toBe(1)
      expect(await sub(page)).toBe('Hex')
      await keepIsKeep(page)
      await hit(page, '[data-testid="discard-stay"]', touch)
      await expect(page.locator(CARD)).toHaveCount(0)
      await expect(page.locator('[data-testid="bell-list"]'), 'the list closed').toHaveCount(0)
      expect(await page.locator('#accEdName').inputValue()).toBe('hex.typed@mail')
    })

    test('row 5: an input\'s line over "Add a person" typed — the card inside the bell\'s list; Discard — Inputs', async ({ page }) => {
      await login(page)
      await users(page)
      await addPersonTwo(page)
      const iid: string = await page.evaluate(() => String(((window as any).INPUTS as any[]).find(r => r && r.iid && r.person)?.iid ?? ''))
      await pushLine(page, 'e2eg15i', { k: 'in' }, { iid })
      await hit(page, '#notifyBell', touch)
      await hit(page, '[data-testid="bell-line-e2eg15i"]', touch)
      await page.waitForSelector(CARD)
      expect(await page.locator(`.bell-list ${CARD}`).count()).toBe(1)
      expect(await sub(page)).toBe('Add a person')
      await keepIsKeep(page)
      await hit(page, '[data-testid="discard-go"]', touch)
      await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
    })

    test('card 159 A: Escape over Hex\'s changed row — the card at the row\'s own top right corner, inside it; Discard closes the row', async ({ page }) => {
      await login(page)
      await users(page)
      await hexTwoBoxes(page, touch)
      await page.locator('#accEdName').focus()
      await page.keyboard.press('Escape')
      await page.waitForSelector(CARD)
      expect(await sub(page)).toBe('Hex')
      const at = await page.evaluate(([c, r]) => {
        const a = document.querySelector<HTMLElement>(c)!.getBoundingClientRect(), b = document.querySelector<HTMLElement>(r)!.getBoundingClientRect()
        return { right: a.right - b.right, top: a.top - b.top, onScreen: a.left >= 0 && a.top >= 0 && a.right <= window.innerWidth && a.bottom <= window.innerHeight }
      }, [CARD, `${HEX}.od-row-on`] as const)
      expect(at.onScreen).toBe(true)
      expect(Math.abs(at.right + 8), `8px in from the row's right edge (${at.right})`).toBeLessThanOrEqual(1.5)
      expect(Math.abs(at.top - 48), `48px down from the row's top (${at.top})`).toBeLessThanOrEqual(1.5)
      await keepIsKeep(page)
      await hit(page, '[data-testid="discard-go"]', touch)
      await expect(page.locator(`${HEX}.od-row-on`)).toHaveCount(0)
    })

    test('card 160 A: Hex\'s own name pressed again over his changed row — the card under the name; Keep editing keeps the row', async ({ page }) => {
      await login(page)
      await users(page)
      await hexTwoBoxes(page, touch)
      await hit(page, `${HEX} .acc-tap`, touch)
      await page.waitForSelector(CARD)
      expect(await sub(page)).toBe('Hex')
      await hungFrom(page, `${HEX} .acc-tap`)
      await keepIsKeep(page)
      await hit(page, '[data-testid="discard-stay"]', touch)
      await expect(page.locator(`${HEX}.od-row-on`)).toHaveCount(1)
      expect(await page.locator('#accEdName').inputValue()).toBe('hex.typed@mail')
    })
  })
}

test.describe('G1-5 at a desktop only', () => {
  test.use({ viewport: DESK })

  test('"+ New squadron" half filled, 149\'s row pressed: the card "New squadron" under it; Discard — 149\'s row open', async ({ page }) => {
    await login(page)
    await page.evaluate(() => (window as any).go('admin'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
    await page.locator('#page-admin .adm-cat', { hasText: 'Squadrons' }).first().click()
    await page.locator('#sqNew').click()
    await page.locator('#sqNewNum').fill('249')
    const admin = await page.evaluate(() => [...document.querySelectorAll<HTMLOptionElement>('#sqNewAdmin option')].find(o => o.value)!.value)
    await page.locator('#sqNewAdmin').selectOption(admin)
    const row = '.acc-row[data-unit="u149"] .acc-tap'
    await page.locator(row).click()
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('New squadron')
    await hungFrom(page, row)
    await keepIsKeep(page)
    await page.locator('[data-testid="discard-go"]').click()
    await expect(page.locator('[data-moving="u149"]')).toHaveCount(1)
  })

  test('row 8: "Check my quals" with "Add a person" typed — the card stands on top over the Admin panels and the welcome card; Discard — Quals', async ({ page }) => {
    await login(page)
    await page.evaluate(() => { const g = window as any; const me = Object.keys(g.PEOPLE).find(k => g.PEOPLE[k]?.cs === 'Saber')!; g.PEOPLE[me].back = { at: 1 }; g.renderSchedule() })
    await users(page)
    await addPersonTwo(page)
    await page.waitForSelector('#welcomeCheck')
    await page.locator('#welcomeCheck').click()
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('Add a person')
    await hungFrom(page, '#welcomeCheck')
    await keepIsKeep(page)
    await page.locator('[data-testid="discard-go"]').click()
    await page.waitForFunction(() => (window as any).CURPAGE === 'quals')
  })

  test('card 161: Hex\'s changed row hidden by "outl" in the search, Outlaw\'s row pressed — Keep editing lets go of the search, Hex\'s row shown, the keys in it', async ({ page }) => {
    await login(page)
    await users(page)
    await hexTwoBoxes(page, false)
    await page.locator('#accFind').fill('outl')
    await expect(page.locator(`${HEX}.od-row-on`), 'the premise: hidden').toHaveCount(0)
    await page.locator(`${OUTLAW} .acc-tap`).click()
    await page.waitForSelector(CARD)
    expect(await sub(page)).toBe('Hex')
    await keepIsKeep(page)
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator(`${HEX}.od-row-on`)).toHaveCount(1)
    expect(await page.locator('#accFind').inputValue()).toBe('')
    expect(await page.locator('#accEdName').inputValue()).toBe('hex.typed@mail')
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[data-editing]')), { message: 'the keys in Hex\'s row' }).toBe(true)
  })
})

/* "KEEP EDITING" WITH THE LIST AT ITS TOP (the walk of 25 Dec 26, R2-4; his D3413 142 A, D3442): the row is far down the list, he scrolls
   back up to its top, and asks to log out. At the top the search row is not pinned yet: it stands at rest under the page's heading and
   pins only as the page moves. Sent to just under the top bar, the row's name line stood behind the search row that the same move pinned
   (on a phone the top of his box too). Seen in a real browser only: jsdom lays nothing out. And on a short window, 1229 by 420, Admin's
   column of sections, pinned at the page's side, was taken to lie over the row: a box in plain sight was moved (142 A: only when it is
   out of view). */
const SHORT = { width: 1229, height: 420 }
/* what a point of the screen meets, as he sees it: `sel` is on top at its own left middle, and stands whole on the screen */
const seen = (page: Page, sel: string) => page.evaluate(s => {
  const el = document.querySelector<HTMLElement>(s)!, r = el.getBoundingClientRect()
  const h = document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2)
  return { onTop: !!h && (h === el || el.contains(h)), whole: r.top >= 0 && r.bottom <= window.innerHeight }
}, sel)
const logoutAsked = async (page: Page, touch: boolean) => {
  if (await page.locator('#logout').isVisible()) await hit(page, '#logout', touch)
  else { await hit(page, '#burger', touch); await page.waitForSelector('#drawer.open'); await hit(page, '#drawerLogout', touch) }
  await page.waitForSelector(CARD)
}
for (const [name, size, touch] of [['his iPhone', PHONE, true], ['a desktop', DESK, false], ['a short window', SHORT, false]] as const) {
  test.describe(`Keep editing from the top of the list, at ${name}`, () => {
    test.use({ viewport: size, hasTouch: touch })
    test('Hex\'s row under the fold, the list at its top, Logout: Keep editing — his name in sight above his box, neither behind the pinned search row', async ({ page }) => {
      await login(page)
      await users(page)
      await hexTwoBoxes(page, touch)
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }))
      expect(await page.evaluate(s => document.querySelector(s)!.getBoundingClientRect().top > window.innerHeight, `${HEX} .acc-tap`), 'the premise: his row is under the fold').toBe(true)
      await logoutAsked(page, touch)
      await hit(page, '[data-testid="discard-stay"]', touch)
      await expect(page.locator(CARD)).toHaveCount(0)
      const keys = await page.evaluate(() => (document.activeElement?.closest('[data-editing]') ? document.activeElement.id : null))
      expect(['accEdName', 'accEdRole'], 'the keys in a box of his row').toContain(keys)
      expect(await seen(page, `${HEX} .acc-name`), 'his name: on top where it stands, whole on the screen').toEqual({ onTop: true, whole: true })
      expect(await seen(page, `#${keys}`), 'the box with the keys: the same').toEqual({ onTop: true, whole: true })
      /* (one move: where it stands now is where it stays) */
      const at = await page.evaluate(() => window.scrollY)
      await page.waitForTimeout(400)
      expect(await page.evaluate(() => window.scrollY), 'no move after it').toBe(at)
    })
  })
}
test.describe('Keep editing on a short window, the box in plain sight', () => {
  test.use({ viewport: SHORT })
  test('Hex\'s box in sight beside Admin\'s column of sections, Logout: Keep editing moves nothing (142 A)', async ({ page }) => {
    await login(page)
    await users(page)
    await hexTwoBoxes(page, false)
    /* his row's top 200 down the window: under the pinned search row, his box in sight, the column of sections standing beside it */
    await page.evaluate(s => window.scrollBy({ top: document.querySelector(s)!.getBoundingClientRect().top - 200, behavior: 'instant' as ScrollBehavior }), `${HEX} .acc-tap`)
    expect(await seen(page, '#accEdRole'), 'the premise: his box is in sight').toEqual({ onTop: true, whole: true })
    const at = await page.evaluate(() => window.scrollY)
    await logoutAsked(page, false)
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    expect(await page.evaluate(() => window.scrollY), 'the page where he left it').toBe(at)
  })
})
