/* THE GUARD RAIL'S STEP G1-2a IN A REAL BROWSER (chat 321, 8 Dec 26 — the brief
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-2-brief.md, Revision 2; its Fable check F1, F2, F6). jsdom has no layout,
   no hit-testing and no stacking, so what a person's finger meets is proved here:
   - the card "Discard what you typed?" hangs from the pressed row of the top bar's squadron menu, inside the menu's own
     wrapper and above its layer: the point at the middle of "Keep editing" IS that button, never the menu over it — at his
     iPhone's 402 × 874 and a desktop's 1536 × 864 (F1);
   - Keep editing gives the caret back to the box he typed in last, inside its own press (F2), and brings the form back into
     view when the page was scrolled away from it — clear of everything pinned at the top (his D3413 142 A; round two's
     picture 06A; F6: scrolling only).
   Saber (`ad`) is the master admin of 142, so the Schedules menu lists 142 and 149. */
import { expect, test, type Page } from '@playwright/test'
import { login } from './app'

async function users(page: Page) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  const cat = page.locator('#page-admin .adm-cat', { hasText: 'Users' }).first()
  if (await cat.isVisible()) await cat.click()
  await page.waitForSelector('#accList')
}
/* "Add a person" opened by its own button, two boxes typed through the boxes themselves */
async function addPersonTwo(page: Page) {
  await page.locator('#accAddOpen').click()
  await page.waitForSelector('#accAddBlock')
  await page.locator('#accAddCs').fill('Bandit')
  await page.locator('#accAddIni').fill('BK')
}
async function openMenuPress149(page: Page) {
  await page.locator('#sqnMenuBtn').click()
  await page.locator('#sqnMenu .sqm-row[data-unit="u149"]').click()
  await page.waitForSelector('[data-testid="discard-card"]')
}
/* what lies at the middle of a control — the element a finger or a pointer there would press */
const atMiddle = (page: Page, sel: string) => page.evaluate(s => {
  const el = document.querySelector<HTMLElement>(s)!
  const r = el.getBoundingClientRect()
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return { same: !!hit && (hit === el || el.contains(hit)), hit: hit ? `${hit.tagName}.${String(hit.className).split(' ')[0]}#${hit.id}` : null }
}, sel)

for (const size of [{ name: 'his iPhone', width: 402, height: 874 }, { name: 'a desktop', width: 1536, height: 864 }]) {
  test(`G1-2a at ${size.name}: the card hangs from the menu's row, and the middle of Keep editing is that button`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height })
    await login(page)
    await users(page)
    await addPersonTwo(page)
    await openMenuPress149(page)
    expect(await page.locator('[data-testid="discard-card"] .askcard-q').textContent()).toBe('Discard what you typed?')
    expect(await page.locator('#sqnMenu').count(), 'the menu kept open under the card').toBe(1)
    const keep = await atMiddle(page, '[data-testid="discard-stay"]')
    expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
    const go = await atMiddle(page, '[data-testid="discard-go"]')
    expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
    /* Keep editing pressed as a person presses it: the card gone, the caret in Initials, the form as typed, still 142 */
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator('[data-testid="discard-card"]')).toHaveCount(0)
    expect(await page.evaluate(() => document.activeElement?.id), 'the caret back in Initials').toBe('accAddIni')
    expect(await page.locator('#accAddCs').inputValue()).toBe('Bandit')
    expect(await page.locator('#accAddIni').inputValue()).toBe('BK')
    expect(await page.locator('#sqnMenuBtn').getAttribute('aria-label'), 'still 142').toMatch(/^Squadron 142 /)
  })
}

/* G1-3 — LOGOUT'S CARD IN A REAL BROWSER (chat 321, 8 Dec 26 — the G1-3 brief, docs/superpowers/briefs/
   2026-12-08-msq-guard-g1-3-brief.md, its Revision 2 item 3 and its Fable check F12; round two's drawing 02): on his iPhone
   the ☰ menu's Logout, the card inside the open menu; on a desktop the top bar's Logout. At each, the point at the middle of
   Keep editing IS that button, the card wholly on screen and hung 9px from the Logout pressed (ui/AskCard.tsx GAP). The
   page links, the tabs and the bell, drawn since on card 154, are G1-3b's, below */
const placeOf = (page: Page, card: string, control: string) => page.evaluate(([c, k]) => {
  const a = document.querySelector<HTMLElement>(c)!.getBoundingClientRect(), b = document.querySelector<HTMLElement>(k)!.getBoundingClientRect()
  const gap = a.top >= b.bottom ? a.top - b.bottom : b.top - a.bottom
  return { onScreen: a.left >= 0 && a.top >= 0 && a.right <= window.innerWidth && a.bottom <= window.innerHeight, gap: Math.round(gap) }
}, [card, control] as const)
const CARD = '[data-testid="discard-card"]'

test('G1-3 on his iPhone: the ☰ menu\'s Logout — the card inside the open menu, the middle of Keep editing is that button; Keep editing closes the menu, signed in, the form as typed', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await login(page)
  await users(page)
  await addPersonTwo(page)
  await page.locator('#burger').click()
  await page.waitForSelector('#drawer.open')
  await page.locator('#drawerLogout').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-q`).textContent()).toBe('Discard what you typed?')
  expect(await page.locator(`#drawer .drawer-panel ${CARD}`).count(), 'drawn inside the ☰ menu\'s panel').toBe(1)
  expect(await page.locator('#drawer.open').count(), 'the menu kept open under the card').toBe(1)
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="discard-go"]')
  expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
  expect(await placeOf(page, CARD, '#drawerLogout'), 'wholly on screen, 9px from the Logout pressed').toEqual({ onScreen: true, gap: 9 })
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('#drawer.open'), 'the menu closed').toHaveCount(0)
  expect(await page.locator('#loginForm').count(), 'still signed in').toBe(0)
  expect(await page.locator('#accAddCs').inputValue()).toBe('Bandit')
  expect(await page.locator('#accAddIni').inputValue()).toBe('BK')
})

test('G1-3 on a desktop: the top bar\'s Logout — the middle of Keep editing is that button, the card on screen 9px from Logout; Discard signs him out', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await users(page)
  await addPersonTwo(page)
  await page.locator('#logout').click()
  await page.waitForSelector(CARD)
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="discard-go"]')
  expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
  expect(await placeOf(page, CARD, '#logout'), 'wholly on screen, 9px from Logout').toEqual({ onScreen: true, gap: 9 })
  await page.locator('[data-testid="discard-go"]').click()
  await page.waitForSelector('#loginForm')
})

/* G1-3b — THE PAGE DOOR'S CARD IN A REAL BROWSER (chat 323, 8 Dec 26 — the G1-3 brief's Revision 3, its Fable check F12;
   round three's card 154, pictures 01, 02, 04; picture 03 for Logout with two forms): on his iPhone a ☰ menu page link
   and the lit bell; on a desktop a top-bar page tab, the lit bell, and Logout with the Input window and "Add a holiday" (on
   his iPhone the Input window covers ☰, so that case is the desktop's). At each, the point at the middle of Keep editing IS
   that button, the card wholly on screen and hung 9px from the control pressed */
async function keepIsKeep(page: Page, control: string) {
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="discard-go"]')
  expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
  expect(await placeOf(page, CARD, control), `wholly on screen, 9px from ${control}`).toEqual({ onScreen: true, gap: 9 })
}
/* a bug report filed by the member (`us`) through Help's own form, so Saber's bell lights for it; then Saber signs in */
async function saberWithReport(page: Page, size: { width: number; height: number }) {
  /* (filed at a desktop's size, where the top bar's Logout is shown; then his size) */
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page, 'user')
  await page.evaluate(() => (window as any).go('help'))
  await page.waitForSelector('#bugText')
  await page.locator('#bugText').fill('The quals page froze')
  await page.locator('#bugSend').click()
  await page.evaluate(() => (window as any).go('viewsched'))
  await page.locator('#logout').click()
  await page.waitForSelector('#loginForm')
  await page.setViewportSize(size)
  await login(page)
  await expect(page.locator('#notifyBell.on'), 'the premise: the bell lit for the report').toHaveCount(1)
}

test('G1-3b on his iPhone: a ☰ menu page link — the card inside the open menu, the middle of Keep editing is that button; Keep editing closes the menu, still Admin, the form as typed', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await login(page)
  await users(page)
  await addPersonTwo(page)
  await page.locator('#burger').click()
  await page.waitForSelector('#drawer.open')
  const link = '#drawerNav a[data-page="inputs"]'
  await page.locator(link).click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`#drawer .drawer-panel ${CARD}`).count(), 'drawn inside the ☰ menu\'s panel').toBe(1)
  expect(await page.locator('#drawer.open').count(), 'the menu kept open under the card').toBe(1)
  await keepIsKeep(page, link)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('#drawer.open'), 'the menu closed').toHaveCount(0)
  expect(await page.evaluate(() => (window as any).CURPAGE)).toBe('admin')
  expect(await page.locator('#accAddCs').inputValue()).toBe('Bandit')
  expect(await page.locator('#accAddIni').inputValue()).toBe('BK')
})

test('G1-3b on a desktop: a top-bar page tab — the middle of Keep editing is that button, the card on screen 9px from the tab; Discard shows Inputs', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await users(page)
  await addPersonTwo(page)
  const tab = '#topnav a[data-page="inputs"]'
  await page.locator(tab).click()
  await page.waitForSelector(CARD)
  await keepIsKeep(page, tab)
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('#topnav a[data-page="inputs"].on'), 'Inputs drawn').toHaveCount(1)
  await expect(page.locator('#accAddBlock'), 'the form gone').toHaveCount(0)
})

for (const size of [{ name: 'his iPhone', width: 402, height: 874 }, { name: 'a desktop', width: 1536, height: 864 }]) {
  test(`G1-3b at ${size.name}: the lit bell with a bug report — the card under the bell, the middle of Keep editing is that button; Keep editing says nothing`, async ({ page }) => {
    await saberWithReport(page, { width: size.width, height: size.height })
    await users(page)
    await addPersonTwo(page)
    await page.locator('#notifyBell').click()
    await page.waitForSelector(CARD)
    await keepIsKeep(page, '#notifyBell')
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    expect(await page.evaluate(() => (window as any).CURPAGE), 'still Admin').toBe('admin')
    await expect(page.locator('#notifyBell.on'), 'the report still unseen').toHaveCount(1)
  })
}

test('G1-3b on a desktop: Logout with the Input window changed and "Add a holiday" half typed — ONE card, "Add a holiday · …" (picture 03), the middle of Keep editing is that button', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await page.evaluate(() => (window as any).go('inputs'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
  /* a new input from a day of the calendar, its Remarks typed — one change */
  await page.locator('#inpCal [data-icday]').nth(10).click({ position: { x: 8, y: 8 } })
  await page.locator('#icPopAdd').click()
  await expect(page.locator('[data-testid="win-inputedit"]')).toBeVisible()
  await page.fill('#inpEditRmk', 'one change')
  /* the Calendar from the gear, then "Add a holiday" with its name and short form */
  await page.locator('#inGear').click()
  await page.locator('[data-testid="iset-days"]').click()
  await expect(page.locator('[data-testid="win-days"]')).toBeVisible()
  const x = page.locator('[data-testid="win-inputsset-x"]')
  if (await x.count()) await x.evaluate(e => (e as HTMLElement).click())
  await page.locator('[data-testid="hol-add"]').click()
  await page.fill('[data-testid="hol-name"]', 'Founders Day')
  /* (a short form of its own — the box already shows "FD" for "Founders Day", so filling "FD" changes nothing in it) */
  await page.fill('[data-testid="hol-short"]', 'FOU')
  await page.locator('#logout').click()
  await page.waitForSelector(CARD)
  const sub = (await page.locator(`${CARD} .askcard-sub`).textContent()) ?? ''
  expect(sub.startsWith('Add a holiday · '), `picture 03's order: ${sub}`).toBe(true)
  await keepIsKeep(page, '#logout')
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('[data-testid="win-inputedit"]'), 'the window as typed').toBeVisible()
  await expect(page.locator('[data-testid="win-holiday"]'), 'the holiday form as typed').toBeVisible()
})

test('G1-2a on his iPhone: the form scrolled out of view, Keep editing brings it back below everything pinned, the caret in its box (142 A; round two\'s 06A)', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await login(page)
  await users(page)
  await addPersonTwo(page)
  /* the list scrolled down past the form, as he would with his thumb */
  await page.evaluate(() => window.scrollBy(0, 1400))
  await page.waitForTimeout(200)
  const before = await page.evaluate(() => document.querySelector('#accAddBlock')!.getBoundingClientRect().bottom)
  expect(before, 'the premise: the form above the screen').toBeLessThan(60)
  await openMenuPress149(page)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator('[data-testid="discard-card"]')).toHaveCount(0)
  /* the Initials box is what lies at its own middle — in view, under nothing pinned — and holds the caret */
  const ini = await atMiddle(page, '#accAddIni')
  expect(ini, `Initials in view: ${ini.hit}`).toEqual({ same: true, hit: ini.hit })
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('accAddIni')
})
