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

/* G1-2b — THE BELL, THE ☰ MENU'S SQUADRON ROW AND SWITCH LINE, THE NAME BADGE, "EDIT ON 142 →" AND KEEP EDITING'S ADMIN
   SECTION IN A REAL BROWSER (chat 323, the night of 8 Dec 26 — the G1-2 brief's Revision 4 and 4a, its Fable check F5, F6,
   F7, F8, F9, F10; card 154's 01, 02, 03, 04a, 06). At each, the point at the middle of Keep editing IS that button, the card
   wholly on screen and hung 9px from the control pressed: the ☰ presses at his iPhone's 402 × 874 only (no ☰ menu on a
   desktop), the badge at a desktop only (hidden on the phone), a bell line at both. The lit bell's card hangs from the bell as
   G1-3b's tests above prove at both sizes (an access request needs a stranger's sign-up — not driven here) */
const CARD_IN = (host: string) => `${host} > ${CARD}`
/* one of 142's inputs, read while 142 is in view */
async function an142Input(page: Page): Promise<string> {
  const iid: string = await page.evaluate(() => String(((window as any).INPUTS as any[]).find(r => r && r.iid && r.person)?.iid ?? ''))
  expect(iid, 'the premise: a 142 input').not.toBe('')
  return iid
}
/* a line about that input put in Saber's bell (his home's lines always show in it) */
async function pushLine(page: Page, iid: string) {
  await page.evaluate(i => {
    const w = window as any
    const me = Object.keys(w.PEOPLE).find(id => w.PEOPLE[id] && w.PEOPLE[id].cs === 'Saber')
    w.NOTICES.push({ id: 'e2eg12b', to: me, by: null, at: Date.now(), iid: i, name: 'x', day: '2026-07-15', what: [{ k: 'in' }], u: 'u142' })
    w.renderSchedule()
  }, iid)
}
async function pick149(page: Page) {
  await page.locator('#sqnMenuBtn').click()
  await page.locator('#sqnMenu .sqm-row[data-unit="u149"]').click()
  await page.waitForFunction(() => (document.querySelector('#sqnMenuBtn')?.getAttribute('aria-label') ?? '').startsWith('Squadron 149 '))
}

for (const size of [{ name: 'his iPhone', width: 402, height: 874 }, { name: 'a desktop', width: 1536, height: 864 }]) {
  test(`G1-2b at ${size.name}: a bell line about another squadron — the card under the line inside the bell's list, the middle of Keep editing is that button; Keep editing closes the list`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height })
    await login(page)
    const iid = await an142Input(page)
    await pick149(page)
    await users(page)
    await addPersonTwo(page)
    await pushLine(page, iid)
    await page.locator('#notifyBell').click()
    const line = '[data-testid="bell-line-e2eg12b"]'
    await page.locator(line).click()
    await page.waitForSelector(CARD)
    expect(await page.locator(CARD_IN('.bell-list')).count(), 'drawn inside the bell\'s list').toBe(1)
    await keepIsKeep(page, line)
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(page.locator('[data-testid="bell-list"]'), 'the list closed').toHaveCount(0)
    expect(await page.locator('#sqnMenuBtn').getAttribute('aria-label'), 'still 149').toMatch(/^Squadron 149 /)
    expect(await page.locator('#accAddIni').inputValue()).toBe('BK')
  })
}

test('G1-2b on his iPhone: the ☰ menu\'s squadron row — the card inside the open menu under the row, the middle of Keep editing is that button; Keep editing closes the menu', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await login(page)
  await users(page)
  await addPersonTwo(page)
  await page.locator('#burger').click()
  await page.waitForSelector('#drawer.open')
  await page.locator('#drawerSqnBtn').click()
  const row = '#drawerSqnList .sqm-row[data-unit="u149"]'
  await page.locator(row).click()
  await page.waitForSelector(CARD)
  expect(await page.locator(CARD_IN('#drawer .drawer-sqn')).count(), 'drawn inside the ☰ menu\'s squadron list').toBe(1)
  await keepIsKeep(page, row)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('#drawer.open'), 'the menu closed').toHaveCount(0)
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('accAddIni')
})

test('G1-2b on his iPhone: the ☰ menu\'s switch line — the card inside the open menu, the middle of Keep editing is that button', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await login(page)
  await users(page)
  await addPersonTwo(page)
  await page.locator('#burger').click()
  await page.waitForSelector('#drawer.open')
  await page.locator('#drawerRole').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(CARD_IN('#drawer .drawer-panel')).count()).toBe(1)
  await keepIsKeep(page, '#drawerRole')
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator('#drawer.open'), 'the menu closed').toHaveCount(0)
  await expect(page.locator('#accAddBlock'), 'the form gone with the switch').toHaveCount(0)
})

test('G1-2b on a desktop: the name badge — the middle of Keep editing is that button, the card 9px from the badge', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await users(page)
  await addPersonTwo(page)
  await page.locator('#roleBadge').click()
  await page.waitForSelector(CARD)
  await keepIsKeep(page, '#roleBadge')
  await page.locator('[data-testid="discard-stay"]').click()
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('accAddIni')
})

test('G1-2b on a desktop: the badge with the Input window changed on Inputs — the card over the window, the middle of Keep editing is that button (F9 2)', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await page.evaluate(() => (window as any).go('inputs'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
  await page.locator('#inpCal [data-icday]').nth(10).click({ position: { x: 8, y: 8 } })
  await page.locator('#icPopAdd').click()
  await expect(page.locator('[data-testid="win-inputedit"]')).toBeVisible()
  await page.fill('#inpEditRmk', 'one change')
  await page.locator('#roleBadge').click()
  await page.waitForSelector(CARD)
  expect((await page.locator(`${CARD} .askcard-sub`).textContent()) ?? '').toMatch(/^New input/)
  await keepIsKeep(page, '#roleBadge')
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator('[data-testid="win-inputedit"]'), 'the window gone').toHaveCount(0)
})

test('G1-2b on a desktop: "Edit on 142 →" with "Add a person" typed beside a 142 man\'s short row — the card from the link, the middle of Keep editing is that button', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await pick149(page)
  await users(page)
  await addPersonTwo(page)
  const fold = page.locator('#page-admin [data-testid="acc-folds"] [data-fold="u142"]')
  if ((await fold.getAttribute('aria-expanded')) !== 'true') await fold.click()
  await page.locator('#page-admin [data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row .acc-tap').first().click()
  await page.waitForSelector('#accEdEditOn')
  expect(await page.locator('#accAddIni').inputValue(), 'the premise: the form kept beside the row').toBe('BK')
  await page.locator('#accEdEditOn').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Add a person')
  await keepIsKeep(page, '#accEdEditOn')
})

for (const size of [{ name: 'his iPhone', width: 402, height: 874 }, { name: 'a desktop', width: 1536, height: 864 }]) {
  test(`G1-2b at ${size.name}: "Add a person" typed, Squadrons then shown, a pick — Keep editing shows Users again, Initials focused and in view under everything pinned (ruled D3442, reading 1; F8)`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height })
    await login(page)
    await users(page)
    await addPersonTwo(page)
    const back = page.locator('#page-admin .adm-back')
    if (await back.isVisible()) await back.click()
    await page.locator('#page-admin .adm-cat', { hasText: 'Squadrons' }).first().click()
    await expect(page.locator('#admSquadrons.on')).toHaveCount(1)
    await openMenuPress149(page)
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(page.locator('#admUsers.on'), 'Users shown again').toHaveCount(1)
    expect(await page.evaluate(() => document.activeElement?.id), 'the caret in Initials').toBe('accAddIni')
    const ini = await atMiddle(page, '#accAddIni')
    expect(ini, `Initials in view: ${ini.hit}`).toEqual({ same: true, hit: ini.hit })
  })
}

/* G1-4 — "DISCARD WHAT YOU TYPED?" AT THE TOP BAR'S UNDO (chat 323, the night of 8 Dec 26 — the G1-4 brief, Revision 4, and its
   second Fable check's F9 browser list). Row 21, pressed as a person presses it: Saber makes 151 by "+ New squadron", picks it,
   types two boxes of "Add a person" on 151's Users, then presses the top bar's Undo — the Undo of "+ New squadron", which takes
   the squadron in view away. On a desktop the card hangs 9px from Undo and the middle of Keep editing is that button; Discard
   takes the step (151 gone, 142 in view), the Undo's own "Undid: …" said (his D3368). On his iPhone the card stays on screen,
   its left edge clear of the screen's edge (round three's 06), and Keep editing gives the caret back. Not seen failing on the
   old code but by the card's absence (the old code draws none at Undo). */
async function saberMakes151AndPicksIt(page: Page) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  await page.locator('#page-admin .adm-cat', { hasText: 'Squadrons' }).first().click()
  await page.locator('#sqNew').click()
  await page.locator('#sqNewNum').fill('151')
  const admin = await page.locator('#sqNewAdmin option').evaluateAll(os => (os as HTMLOptionElement[]).map(o => o.value).find(v => v))
  await page.locator('#sqNewAdmin').selectOption(admin!)
  await page.locator('#sqNewSave').click()
  await page.locator('#sqnMenuBtn').click()
  await page.locator('#sqnMenu .sqm-row').filter({ hasText: '151' }).first().click()
  await page.waitForFunction(() => (document.querySelector('#sqnMenuBtn')?.getAttribute('aria-label') ?? '').startsWith('Squadron 151 '))
}
const inView = (page: Page) => page.evaluate(() => (document.querySelector('#sqnMenuBtn')?.getAttribute('aria-label') ?? '').split(' ').slice(0, 2).join(' '))

test('G1-4 on a desktop: the top bar\'s Undo of "+ New squadron" with 151 in view and "Add a person" typed — the card 9px under Undo, the middle of Keep editing is that button; Discard takes the step, "Undid: …" said', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await saberMakes151AndPicksIt(page)
  await users(page)
  await addPersonTwo(page)
  await page.locator('#undoBtn').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Add a person')
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="discard-go"]')
  expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
  /* measured unrounded: Undo's lower edge sits on a part of a pixel, and the card is placed on whole pixels (AskCard rounds
     its top), so the gap is 9px and under one more — placeOf's rounding would call 9.5 "10" */
  const raw = await page.evaluate(() => {
    const a = document.querySelector('[data-testid="discard-card"]')!.getBoundingClientRect(), b = document.querySelector('#undoBtn')!.getBoundingClientRect()
    return { gap: a.top - b.bottom, undoBottom: b.bottom, onScreen: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight }
  })
  expect(raw.onScreen, 'the card wholly on screen').toBe(true)
  expect(raw.gap >= 9 && raw.gap < 10, `9px under Undo (measured ${raw.gap}, Undo's lower edge at ${raw.undoBottom})`).toBe(true)
  expect(await inView(page), 'nothing taken yet').toBe('Squadron 151')
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await page.waitForFunction(() => (document.querySelector('#sqnMenuBtn')?.getAttribute('aria-label') ?? '').startsWith('Squadron 142 '))
  await expect(page.locator('#toastEl')).toContainText('Undid')
  await expect(page.locator('#accAddBlock')).toHaveCount(0)
})

test('G1-4 on his iPhone: the same Undo — the card wholly on screen, its left edge clear of the screen\'s, the middle of Keep editing is that button; Keep editing gives the caret back, nothing taken', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await saberMakes151AndPicksIt(page)
  await page.setViewportSize({ width: 402, height: 874 })
  /* on a phone Admin shows one card at a time: back to its list first (Squadrons was left open) */
  const back = page.locator('#page-admin [aria-label="Back to categories"]')
  if (await back.isVisible()) await back.click()
  await users(page)
  await addPersonTwo(page)
  await page.locator('#undoBtn').click()
  await page.waitForSelector(CARD)
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const box = await page.locator(CARD).boundingBox()
  expect(box!.x, 'its left edge clear of the screen\'s edge').toBeGreaterThanOrEqual(8)
  expect(box!.x + box!.width, 'its right edge on screen').toBeLessThanOrEqual(402)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  expect(await page.evaluate(() => document.activeElement?.id), 'the caret back in Initials').toBe('accAddIni')
  expect(await inView(page), 'nothing taken').toBe('Squadron 151')
})

/* G1-4 PART (e) — A MAN'S ROW AT THE TOP BAR'S UNDO AND REDO (the second Fable check's F9 browser cases 1 and 2; F8). Saber
   renames Hex's sign-in on his row and saves; opens the row again and types two boxes (the sign-in and the role); presses
   the top bar's Undo — the Undo of that rename, which closes the row (its copy no longer the store's). On a desktop the card
   hangs 9px under the button pressed and the middle of Keep editing is that button; Keep editing — the row as typed, the
   name not taken back; Discard — the step taken, the row closed, "Undid: …" said. Redo the same way. (After Discard the row
   still closes with its own grey note: his D3442 reading 10 is not built tonight.) Not seen failing on the old code but by
   the card's absence (the old code asks nothing here). */
const HEXROW = '#page-admin .acc-row[data-person="rocky"]:not([data-archived])'
async function hexOpen(page: Page) {
  if (!(await page.locator('#accEdName').isVisible())) await page.locator(`${HEXROW} .acc-tap`).first().click()
  await page.waitForSelector('#accEdName')
}
async function hexTwoBoxes(page: Page) {
  await hexOpen(page)
  await page.locator('#accEdName').fill('hex.typed')
  const other = await page.locator('#accEdRole option').evaluateAll(os => {
    const s = (os[0] as HTMLOptionElement).parentElement as HTMLSelectElement
    return (os as HTMLOptionElement[]).find(o => o.value !== s.value && !o.disabled)?.value ?? null
  })
  await page.locator('#accEdRole').selectOption(other!)
}
async function saberRenamesHex(page: Page) {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await users(page)
  await hexOpen(page)
  await page.locator('#accEdName').fill('hex.renamed')
  await page.locator('#accEdSave').click()
  await expect(page.locator(HEXROW).first()).toContainText('hex.renamed')
}
async function nineUnder(page: Page, control: string) {
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const raw = await page.evaluate(c => {
    const a = document.querySelector('[data-testid="discard-card"]')!.getBoundingClientRect(), b = document.querySelector(c)!.getBoundingClientRect()
    return { gap: a.top - b.bottom, onScreen: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight }
  }, control)
  expect(raw.onScreen, 'the card wholly on screen').toBe(true)
  expect(raw.gap >= 9 && raw.gap < 10, `9px under ${control} (measured ${raw.gap})`).toBe(true)
}

test('G1-4 (e) on a desktop: Hex\'s row with two boxes, the top bar\'s Undo of his sign-in\'s rename — the card 9px under Undo; Keep editing keeps it; Discard takes the step, the row closed', async ({ page }) => {
  await saberRenamesHex(page)
  await hexTwoBoxes(page)
  await page.locator('#undoBtn').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Hex')
  await nineUnder(page, '#undoBtn')
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  expect(await page.locator('#accEdName').inputValue(), 'the row as typed').toBe('hex.typed')
  await expect(page.locator(HEXROW).first()).toContainText('hex.renamed')
  await page.locator('#undoBtn').click()
  await page.waitForSelector(CARD)
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('#accEdName')).toHaveCount(0)
  await expect(page.locator(HEXROW).first()).not.toContainText('hex.renamed')
  /* today's fact, until his D3442 reading 10 is built (its picture first): the row's own grey note follows the step and
     takes the place of its "Undid: …" bubble — the one line to change then */
  await expect(page.locator('#toastEl')).toContainText('changed while it was open')
})

test('G1-4 (e) on a desktop: the same at Redo — the rename undone with the row shut, then two boxes, Redo: the card 9px under Redo; Discard takes the step, the row closed', async ({ page }) => {
  await saberRenamesHex(page)
  if (await page.locator('#accEdCancel').isVisible()) await page.locator('#accEdCancel').click()
  await page.locator('#undoBtn').click()
  await expect(page.locator(HEXROW).first()).not.toContainText('hex.renamed')
  await hexTwoBoxes(page)
  await page.locator('#redoBtn').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Hex')
  await nineUnder(page, '#redoBtn')
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('#accEdName')).toHaveCount(0)
  await expect(page.locator(HEXROW).first()).toContainText('hex.renamed')
})
