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
import { login, go } from './app'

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
   page links, the tabs and the bell, drawn since on card 154, are G1-3b's, below.
   The gap is read to a tenth of a pixel, never rounded to a whole one: the card is placed exactly (chat 344), so a control
   whose edge sits on a part of a pixel still has it 9.0 away — a whole-pixel rounding hid a card put 9.5 away as "10" on
   GitHub's Linux fonts and would have passed one 9.4 away as "9" */
const placeOf = (page: Page, card: string, control: string) => page.evaluate(([c, k]) => {
  const a = document.querySelector<HTMLElement>(c)!.getBoundingClientRect(), b = document.querySelector<HTMLElement>(k)!.getBoundingClientRect()
  const gap = a.top >= b.bottom ? a.top - b.bottom : b.top - a.bottom
  return { onScreen: a.left >= 0 && a.top >= 0 && a.right <= window.innerWidth && a.bottom <= window.innerHeight, gap: Math.round(gap * 10) / 10 }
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

/* A TAB WHOSE LOWER EDGE SITS ON HALF A PIXEL (chat 344 — GitHub's run of pull request 826: under Linux's fonts the top
   bar's tabs end on a part of a pixel, and the card, then placed on whole pixels, stood 9.5 from the tab). Here the tabs'
   line height is forced to 19.5px, so the tab ends on a half pixel on this PC too: the card still hangs exactly 9 from it */
test('G1-3b on a desktop: a top-bar tab ending on half a pixel — the card still exactly 9px from it', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await page.addStyleTag({ content: '#topnav a{line-height:19.5px !important}' })
  await users(page)
  await addPersonTwo(page)
  const tab = '#topnav a[data-page="inputs"]'
  await page.locator(tab).click()
  await page.waitForSelector(CARD)
  const raw = await page.evaluate(k => {
    const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!.getBoundingClientRect(), b = document.querySelector<HTMLElement>(k)!.getBoundingClientRect()
    return { tabBottom: b.bottom, gap: a.top - b.bottom }
  }, tab)
  expect(raw.tabBottom % 1, `the premise: the tab ends on a part of a pixel (${raw.tabBottom})`).not.toBe(0)
  expect(Math.abs(raw.gap - 9), `exactly 9px from the tab (measured ${raw.gap}, the tab's lower edge at ${raw.tabBottom})`).toBeLessThan(0.05)
  await keepIsKeep(page, tab)
})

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
   second Fable check's F9 browser list). Pressed as a person presses it: Saber, on 142, makes 151 by "+ New squadron", opens 151's
   row and types two boxes in it (a new place and its name), then presses the top bar's Undo — the Undo of "+ New squadron", which
   closes that row with its squadron. On a desktop the card hangs 9px from Undo and the middle of Keep editing is that button;
   Discard takes the step (151 gone), the Undo's own "Undid: …" said (his D3368). On his iPhone the card stays on screen, its left
   edge clear of the screen's edge (round three's 06), and Keep editing gives the caret back. Not seen failing on the old code but
   by the card's absence (the old code draws none at Undo).
   RE-POINTED IN CHAT 596, 25 Dec 26 (his D4249): both picked 151 first and typed "Add a person" there, and Discard brought 142 back.
   With 151 picked that Undo now waits on 142, where he added it, so it is pressed there. */
async function saberMakes151(page: Page) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  await page.locator('#page-admin .adm-cat', { hasText: 'Squadrons' }).first().click()
  await page.locator('#sqNew').click()
  await page.locator('#sqNewNum').fill('151')
  const admin = await page.locator('#sqNewAdmin option').evaluateAll(os => (os as HTMLOptionElement[]).map(o => o.value).find(v => v))
  await page.locator('#sqNewAdmin').selectOption(admin!)
  await page.locator('#sqNewSave').click()
  await expect(row151(page)).toHaveCount(1)
}
/* 151's row on Admin → Squadrons, and two boxes typed in it: a new place, and its name */
const row151 = (page: Page) => page.locator('#sqList .acc-row').filter({ has: page.locator('.acc-name', { hasText: /^151$/ }) })
async function row151Two(page: Page) {
  await row151(page).locator('.acc-tap').click()
  await page.locator('#sqPlace').selectOption('+new')
  await page.locator('#sqPlaceName').fill('Far base')
}
const inView = (page: Page) => page.evaluate(() => (document.querySelector('#sqnMenuBtn')?.getAttribute('aria-label') ?? '').split(' ').slice(0, 2).join(' '))

test('G1-4 on a desktop: the top bar\'s Undo of "+ New squadron" on 142, 151\'s row typed in — the card 9px under Undo, the middle of Keep editing is that button; Discard takes the step, "Undid: …" said', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await saberMakes151(page)
  await row151Two(page)
  await page.locator('#undoBtn').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('151\'s place')
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="discard-go"]')
  expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
  /* measured unrounded: Undo's lower edge sits on a part of a pixel; the card was then placed on whole pixels (AskCard
     rounded its top, 9.5 away), and since chat 344 is placed exactly — 9px, to well under a tenth of a pixel */
  const raw = await page.evaluate(() => {
    const a = document.querySelector('[data-testid="discard-card"]')!.getBoundingClientRect(), b = document.querySelector('#undoBtn')!.getBoundingClientRect()
    return { gap: a.top - b.bottom, undoBottom: b.bottom, onScreen: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight }
  })
  expect(raw.onScreen, 'the card wholly on screen').toBe(true)
  expect(Math.abs(raw.gap - 9) < 0.1, `9px under Undo (measured ${raw.gap}, Undo's lower edge at ${raw.undoBottom})`).toBe(true)
  await expect(row151(page), 'nothing taken yet').toHaveCount(1)
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(row151(page), '151 gone').toHaveCount(0)
  expect(await inView(page), 'still 142').toBe('Squadron 142')
  await expect(page.locator('#toastEl')).toContainText('Undid')
  await expect(page.locator('#sqPlaceName')).toHaveCount(0)
})

test('G1-4 on his iPhone: the same Undo — the card wholly on screen, its left edge clear of the screen\'s, the middle of Keep editing is that button; Keep editing gives the caret back, nothing taken', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await saberMakes151(page)
  /* (on a phone Admin shows one card at a time: Squadrons, left open) */
  await page.setViewportSize({ width: 402, height: 874 })
  await row151Two(page)
  await page.locator('#undoBtn').click()
  await page.waitForSelector(CARD)
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const box = await page.locator(CARD).boundingBox()
  expect(box!.x, 'its left edge clear of the screen\'s edge').toBeGreaterThanOrEqual(8)
  expect(box!.x + box!.width, 'its right edge on screen').toBeLessThanOrEqual(402)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  expect(await page.evaluate(() => document.activeElement?.id), 'the caret back in the place\'s name').toBe('sqPlaceName')
  expect(await page.locator('#sqPlaceName').inputValue(), 'the row as typed').toBe('Far base')
  await expect(row151(page), 'nothing taken').toHaveCount(1)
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
  expect(Math.abs(raw.gap - 9) < 0.1, `9px under ${control} (measured ${raw.gap})`).toBe(true)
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
  /* RE-POINTED (chat 325, after G1-5 part (d) built it): his D3442 reading 10 — after Discard at an Undo no second note;
     the Undo's own "Undid: …" stands alone, never the row's "changed while it was open" */
  await expect(page.locator('#toastEl')).toContainText('Undid:')
  await expect(page.locator('#toastEl')).not.toContainText('changed while it was open')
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

/* G1-6b — A FLOATING WINDOW'S ✕ AND ESCAPE, AND THE TRACKER'S THREE WINDOWS, IN A REAL BROWSER (chat 323, the night of 8 Dec
   26 — the G1-6 brief's Revision 3 and its second Fable check, part 5's browser cases 7 and 8; round three's pictures 13
   and 10; his D3413 140 A, D3436 152 A, D1626). jsdom lays nothing out, so here: where the card stands, that it is drawn
   whole and is not cut by the window it stands in, that the point at the middle of Keep editing IS that button, and that a
   Tracker card wears the card's own button look (F2) */
/* where a card stands against the control it hangs from: right edges, and the gap under it */
const hangOf = (page: Page, control: string) => page.evaluate(k => {
  const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!.getBoundingClientRect()
  const b = document.querySelector<HTMLElement>(k)!.getBoundingClientRect()
  return { right: a.right - b.right, gap: a.top - b.bottom, onScreen: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight }
}, control)
async function keepAndGoAreThemselves(page: Page) {
  const keep = await atMiddle(page, '[data-testid="discard-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="discard-go"]')
  expect(go.same, `the middle of Discard: ${go.hit}`).toBe(true)
}
/* the Calendar from the Inputs calendar's gear, then "Add a holiday" with its name and a short form of its own (picture 13) */
async function calendarHoliday(page: Page) {
  await page.evaluate(() => (window as any).go('inputs'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
  await page.locator('#inGear').click()
  await page.locator('[data-testid="iset-days"]').click()
  await expect(page.locator('[data-testid="win-days"]')).toBeVisible()
  const x = page.locator('[data-testid="win-inputsset-x"]')
  if (await x.count()) await x.evaluate(e => (e as HTMLElement).click())
  if (await page.locator('[data-testid="days-tabs"]').count()) await page.locator('[data-testid="days-tab-holidays"]').click()
  await page.locator('[data-testid="hol-add"]').click()
  await expect(page.locator('[data-testid="win-holiday"]')).toBeVisible()
  await page.locator('[data-testid="hol-name"]').fill('Founders Day')
  /* (the box already shows "FD" for "Founders Day": a short form of its own is the second box) */
  await page.locator('[data-testid="hol-short"]').fill('FDY')
}
/* the first point, scanning up the screen's two side edges, where the element named lies on top */
const pointOn = (page: Page, sel: string) => page.evaluate(s => {
  for (let y = innerHeight - 6; y > 0; y -= 20) for (const x of [6, innerWidth - 6]) { const hit = document.elementFromPoint(x, y); if (hit && hit.matches(s)) return { x, y } }
  return null
}, sel)

test('G1-6b on a desktop: the holiday window\'s ✕ (picture 13) — the card inside the window, right edges together, 9px under the ✕; Escape on the front window of two; the Calendar\'s ✕ asks for the holiday', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await calendarHoliday(page)
  await page.locator('[data-testid="win-holiday-x"]').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Add a holiday')
  expect(await page.locator(`[data-testid="win-holiday"] ${CARD}`).count(), 'drawn inside the window').toBe(1)
  const h = await hangOf(page, '[data-testid="win-holiday-x"]')
  expect(Math.abs(h.right), `right edges together (${h.right})`).toBeLessThanOrEqual(1)
  expect(h.gap >= 8 && h.gap <= 10, `about 9px under the ✕ (${h.gap})`).toBe(true)
  expect(h.onScreen, 'wholly on screen').toBe(true)
  await keepAndGoAreThemselves(page)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.testid), 'the caret back in his box').toBe('hol-short')
  await expect(page.locator('[data-testid="hol-name"]')).toHaveValue('Founders Day')
  /* Escape with the holiday window in front of the Calendar: the holiday's own card, from its own ✕ */
  await page.keyboard.press('Escape')
  await page.waitForSelector(CARD)
  expect(await page.locator(`[data-testid="win-holiday"] ${CARD}`).count(), 'the front window\'s card').toBe(1)
  const e = await hangOf(page, '[data-testid="win-holiday-x"]')
  expect(Math.abs(e.right) <= 1 && e.gap >= 8 && e.gap <= 10, `from the holiday's ✕ (${JSON.stringify(e)})`).toBe(true)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  /* the Calendar's ✕ closes the holiday form with it: it asks for it, the card from the Calendar's ✕ */
  await page.locator('[data-testid="win-days-x"]').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`[data-testid="win-days"] ${CARD}`).count(), 'inside the Calendar').toBe(1)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Add a holiday')
  await keepAndGoAreThemselves(page)
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator('[data-testid="win-days"]')).toHaveCount(0)
  await expect(page.locator('[data-testid="win-holiday"]')).toHaveCount(0)
})

/* "Edit details" on ST-01 (picture 10): the marking window by a press on the ball, then its ✎ Edit details; Hours and Crew */
async function toTrackerEditDetails(page: Page) {
  await page.evaluate(() => (window as any).go('tracker'))
  await page.waitForSelector('#page-tracker #flowSvg .ball', { state: 'attached', timeout: 30000 })
  await page.evaluate(() => {
    const g = [...document.querySelectorAll<SVGGElement>('#flowSvg .ball')].find(b => b.dataset.id === 'ST-01') ?? document.querySelector<SVGGElement>('#flowSvg .ball')!
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await page.locator('#popEditInfo').click()
  await page.waitForSelector('#infoModal')
  await page.locator('#ifHrs').fill('2.0 Hrs')
  await page.locator('#ifCrew').fill('UP/UW')
}
/* his D3436 (152 A): at the window's top right corner — the card's right 8px in from the window's, its top 48px down (F1) */
async function cornerOf(page: Page, win: string) {
  const m = await page.evaluate(w => {
    const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!
    const r = a.getBoundingClientRect(), f = document.querySelector<HTMLElement>(w)!.getBoundingClientRect()
    return { inRight: f.right - r.right, down: r.top - f.top, onBody: a.parentElement === document.body }
  }, win)
  expect(Math.abs(m.inRight - 8), `8px in from its right (${m.inRight})`).toBeLessThanOrEqual(1)
  expect(Math.abs(m.down - 48), `48px down from its top (${m.down})`).toBeLessThanOrEqual(1)
  expect(m.onBody, 'drawn on the body, never inside the Tracker\'s page (F2)').toBe(true)
}
/* the card's two buttons as a person sees them (F2): fill, edge, corner, padding, size */
const buttonLook = (page: Page) => page.evaluate(() => ['discard-go', 'discard-stay'].map(t => {
  const s = getComputedStyle(document.querySelector<HTMLElement>(`[data-testid="${t}"]`)!)
  return { bg: s.backgroundColor, border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`, radius: s.borderTopLeftRadius, pad: s.padding, font: s.fontSize, h: s.minHeight }
}))

test.describe('G1-6b on his iPhone (402 × 874, touch)', () => {
  test.use({ viewport: { width: 402, height: 874 }, hasTouch: true })
  test('the holiday window\'s ✕ — the card in the window, wholly on screen and drawn whole, the window not pulled taller; the middle of Keep editing is that button', async ({ page }) => {
    await login(page)
    await calendarHoliday(page)
    const win = '[data-testid="win-holiday"]'
    const before = await page.locator(win).boundingBox()
    await page.locator('[data-testid="win-holiday-x"]').tap()
    await page.waitForSelector(CARD)
    expect(await page.locator(`${win} ${CARD}`).count(), 'drawn inside the window').toBe(1)
    expect(await page.locator(win).boundingBox(), 'the window kept its place and size').toEqual(before)
    const h = await hangOf(page, '[data-testid="win-holiday-x"]')
    expect(h.onScreen, 'wholly on screen').toBe(true)
    /* not cut by the window: near each corner of the card the point is the card's own */
    const whole = await page.evaluate(() => {
      const c = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!
      const r = c.getBoundingClientRect()
      return [[r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4]]
        .every(([px, py]) => { const hit = document.elementFromPoint(px, py); return !!hit && c.contains(hit) })
    })
    expect(whole, 'the card drawn whole').toBe(true)
    await keepAndGoAreThemselves(page)
    await page.locator('[data-testid="discard-stay"]').tap()
    await expect(page.locator(CARD)).toHaveCount(0)
    expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.testid), 'the caret back in his box').toBe('hol-short')
    await expect(page.locator(win)).toBeVisible()
  })
  test('"Edit details": a tap aimed at ☰ lands on the dark surround — the card at the window\'s top right corner, ☰ not opened; Keep editing keeps it', async ({ page }) => {
    await login(page)
    await toTrackerEditDetails(page)
    const at = await page.locator('#burger').boundingBox()
    expect(at, 'the premise: ☰ on screen').not.toBeNull()
    const cx = at!.x + at!.width / 2, cy = at!.y + at!.height / 2
    expect(await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.id ?? null, [cx, cy] as const), 'the dark surround covers ☰').toBe('infoOverlay')
    await page.touchscreen.tap(cx, cy)
    await page.waitForSelector(CARD)
    await expect(page.locator('#drawer.open'), '☰ not opened').toHaveCount(0)
    await cornerOf(page, '#infoModal')
    await keepAndGoAreThemselves(page)
    await page.locator('[data-testid="discard-stay"]').tap()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(page.locator('#infoModal')).toBeVisible()
    await expect(page.locator('#ifCrew')).toHaveValue('UP/UW')
  })
})

test('G1-6b on a desktop: "Edit details" (picture 10) — Escape and a click on the surround: the card at the top right corner, 8px in and 48px down, on the body; its buttons wear the card\'s own look (F2)', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await toTrackerEditDetails(page)
  await page.locator('#ifCrew').focus()
  await page.keyboard.press('Escape')
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent(), 'ruled D3442, reading 16').toBe('ST-01 details')
  await cornerOf(page, '#infoModal')
  await keepAndGoAreThemselves(page)
  const trackerLook = await buttonLook(page)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('#infoModal')).toBeVisible()
  /* a click on the dark surround, clear of the window */
  const pt = await pointOn(page, '#infoOverlay')
  expect(pt, 'a point on the surround').not.toBeNull()
  await page.mouse.click(pt!.x, pt!.y)
  await page.waitForSelector(CARD)
  await cornerOf(page, '#infoModal')
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator('#infoModal')).toHaveCount(0)
  /* the same card raised from a floating window's ✕ on the Inputs page: the same buttons, to the pixel (F2) */
  await page.evaluate(() => (window as any).go('inputs'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
  await page.locator('#inGear').click()
  await page.locator('[data-testid="iset-memberfile"]').click()
  await page.locator('[data-testid="iset-lead"]').fill('10')
  await page.locator('[data-testid="win-inputsset-x"]').click()
  await page.waitForSelector(CARD)
  expect(await buttonLook(page), 'the Tracker\'s card wears the card\'s own buttons').toEqual(trackerLook)
  await page.locator('[data-testid="discard-go"]').click()
})

test('G1-6b on a desktop: the flex settings — its ✕ (the card right edges together, 9px under it, on the body), Escape, Escape on the card, and its scrim', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await page.evaluate(() => (window as any).go('tracker'))
  await page.waitForSelector('#page-tracker #flowSvg .ball', { state: 'attached', timeout: 30000 })
  await page.locator('#flexBtn').click()
  await expect(page.locator('[data-testid="trk-flex"]')).toBeVisible()
  await page.locator('[data-testid="trk-flex-on"]').click()
  await page.locator('[data-testid="trk-flex-from-1"]').fill('8')
  await page.locator('[data-testid="trk-flex-x"]').click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Flex settings')
  const h = await hangOf(page, '[data-testid="trk-flex-x"]')
  expect(Math.abs(h.right) <= 1 && h.gap >= 8 && h.gap <= 10 && h.onScreen, `from the ✕ (${JSON.stringify(h)})`).toBe(true)
  expect(await page.evaluate(() => document.querySelector('[data-testid="discard-card"]')!.parentElement === document.body), 'on the body (F2)').toBe(true)
  await keepAndGoAreThemselves(page)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  /* Escape asks; Escape on the card is Keep editing — the window stays (F7) */
  await page.keyboard.press('Escape')
  await page.waitForSelector(CARD)
  await page.keyboard.press('Escape')
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('[data-testid="trk-flex"]'), 'the window still open').toBeVisible()
  await expect(page.locator('[data-testid="trk-flex-from-1"]')).toHaveValue('8')
  /* its scrim, clear of the window */
  const pt = await pointOn(page, '[data-testid="trk-flex-scrim"]')
  expect(pt, 'a point on the scrim').not.toBeNull()
  await page.mouse.click(pt!.x, pt!.y)
  await page.waitForSelector(CARD)
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator('[data-testid="trk-flex"]')).toHaveCount(0)
})

test('G1-6b on a desktop: "Edit poke-ball" in Edit chart layout — a click on its surround: the card at the top right corner; Discard closes it and the surround', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await page.evaluate(() => (window as any).go('tracker'))
  await page.waitForSelector('#page-tracker #flowSvg .ball', { state: 'attached', timeout: 30000 })
  await page.locator('#sylMenuBtn').click()
  await page.locator('#arrangeBtn').click()
  await page.evaluate(() => {
    const g = [...document.querySelectorAll<SVGGElement>('#flowSvg .ball')].find(b => b.dataset.id === 'ST-01') ?? document.querySelector<SVGGElement>('#flowSvg .ball')!
    g.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
  })
  await page.waitForSelector('#editModal')
  await page.locator('#edText').fill('Renamed')
  await page.locator('#edCrew').fill('IP / UW')
  const pt = await pointOn(page, '#overlay')
  expect(pt, 'a point on the surround').not.toBeNull()
  await page.mouse.click(pt!.x, pt!.y)
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Edit poke-ball')
  await cornerOf(page, '#editModal')
  await keepAndGoAreThemselves(page)
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator('#editModal')).toHaveCount(0)
  await expect(page.locator('#overlay')).toHaveCount(0)
})

/* G1-6c — THE SCHEDULE'S OWN INPUT POP-UP, AND THE CALENDAR'S ONE SIDE FORM, IN A REAL BROWSER (chat 325, 8 Dec 26 — the G1-6
   brief's Revision 3 step 2, the second Fable check's browser case 9; round three's pictures 09a, 09b; round four's 06; his
   D3442 reading 14, D1622, D3413 141 A, D3446 card 157 A). jsdom lays nothing out, so here: where the pop-up's own card stands
   (under its ✕, its pointer under the ✕'s middle, inside the pop-up), that the point at the middle of Keep editing IS that
   button, and where the Calendar's card hangs from the heading pressed */
const OWN = '[data-testid="inped-escask"]'
/* his own LL or OL opened from its label on Edit Schedule's week (as picture 09 was drawn), its Remarks retyped: one change */
async function popUpOneChange(page: Page) {
  await page.evaluate(() => (window as any).go('editsched'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'editsched')
  await page.waitForSelector('#page-editsched.on #eWeek [data-inpedit]', { state: 'attached' })
  const lab = await page.$$eval('#eWeek [data-inpedit]', bs => {
    const seen = bs.filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 })
    const b = seen.find(e => /^(LL|OL)$/.test((e.textContent || '').trim())) ?? seen[0]
    return b ? (b as HTMLElement).dataset.inpedit ?? null : null
  })
  expect(lab, 'an input\'s label on the week').toBeTruthy()
  const label = page.locator(`#eWeek [data-inpedit="${lab}"]`).filter({ visible: true }).first()
  await label.scrollIntoViewIfNeeded()
  await label.click()
  await expect(page.locator('#inpEditPop')).toBeVisible()
  await page.locator('#inpEditRmk').fill('Overseas leave, Bali')
}
/* where the pop-up's own card stands against its ✕: the pointer's middle (14px in from the card's right, 10 wide) against the
   ✕'s, the gap under the head's line, inside the pop-up's box and on screen */
const ownPlace = (page: Page) => page.evaluate(() => {
  const c = document.querySelector<HTMLElement>('[data-testid="inped-escask"]')!.getBoundingClientRect()
  const x = document.querySelector<HTMLElement>('#inpEditClose')!.getBoundingClientRect()
  const head = document.querySelector<HTMLElement>('#inpEditPop .airpop-head')!.getBoundingClientRect()
  const box = document.querySelector<HTMLElement>('#inpEditPop .airpop-box')!.getBoundingClientRect()
  return {
    pointer: Math.round(((c.right - 19) - (x.left + x.width / 2)) * 10) / 10,
    underHead: Math.round((c.top - head.bottom) * 10) / 10,
    inBox: c.left >= box.left - 0.5 && c.right <= box.right + 0.5 && c.top >= box.top,
    onScreen: c.left >= 0 && c.top >= 0 && c.right <= innerWidth && c.bottom <= innerHeight,
  }
})
async function ownKeepIsKeep(page: Page) {
  const keep = await atMiddle(page, '[data-testid="inped-escask-stay"]')
  expect(keep, `the middle of Keep editing: ${keep.hit}`).toEqual({ same: true, hit: keep.hit })
  const go = await atMiddle(page, '[data-testid="inped-escask-go"]')
  expect(go.same, `the middle of Discard and close: ${go.hit}`).toBe(true)
}
/* a point on the grey surround itself — where the press lands on the veil, not on the box */
const surround = (page: Page, avoid: { x: number; y: number } | null = null) => page.evaluate(av => {
  const box = document.querySelector<HTMLElement>('#inpEditPop .airpop-box')!.getBoundingClientRect()
  const tries: Array<[number, number]> = [[box.left - 40, box.top + 60], [box.left / 2, box.top + box.height / 2], [innerWidth / 2, box.top / 2], [innerWidth / 2, (box.bottom + innerHeight) / 2], [6, innerHeight / 2], [6, innerHeight / 2 + 60]]
  for (const [x, y] of tries) {
    if (av && Math.hypot(x - av.x, y - av.y) < 40) continue
    const h = document.elementFromPoint(x, y); if (h && h.id === 'inpEditPop') return { x, y }
  }
  return null
}, avoid)

for (const size of [{ name: 'a desktop', width: 1536, height: 864, touch: false }, { name: 'his iPhone', width: 402, height: 874, touch: true }]) {
  test.describe(`G1-6c at ${size.name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: size.touch })
    test('the pop-up\'s ✕, its grey surround and Escape after one change: its own question under the ✕ (pictures 09a, 09b), the middle of Keep editing is that button; Keep editing keeps it as typed; Discard and close closes it', async ({ page }) => {
      await login(page)
      await popUpOneChange(page)
      const press = async (sel: string) => { if (size.touch) await page.locator(sel).tap(); else await page.locator(sel).click() }
      /* its ✕ */
      await press('#inpEditClose')
      await page.waitForSelector(OWN)
      await expect(page.locator(OWN)).toContainText('This input has unsaved changes. Close it and lose them?')
      await expect(page.locator(CARD), 'never G1\'s card').toHaveCount(0)
      const at = await ownPlace(page)
      expect(Math.abs(at.pointer), `its pointer under the ✕'s middle (${at.pointer})`).toBeLessThanOrEqual(3)
      expect(at.underHead >= 4 && at.underHead <= 8, `right under the head's line (${at.underHead})`).toBe(true)
      expect(at.inBox && at.onScreen, `inside the pop-up, on screen (${JSON.stringify(at)})`).toBe(true)
      await page.screenshot({ path: `D:/raptor-work/325/g1-6c-popup-x-${size.touch ? 'phone' : 'desktop'}.png` })
      await ownKeepIsKeep(page)
      await press('[data-testid="inped-escask-stay"]')
      await expect(page.locator(OWN)).toHaveCount(0)
      await expect(page.locator('#inpEditPop')).toBeVisible()
      await expect(page.locator('#inpEditRmk')).toHaveValue('Overseas leave, Bali')
      /* its grey surround: the same card, in the same place */
      const p = await surround(page)
      expect(p, 'a point on the grey surround').toBeTruthy()
      if (size.touch) await page.touchscreen.tap(p!.x, p!.y); else await page.mouse.click(p!.x, p!.y)
      await page.waitForSelector(OWN)
      await expect(page.locator('#inpEditPop')).toBeVisible()
      const at2 = await ownPlace(page)
      expect(at2, 'the same place as at the ✕').toEqual(at)
      await page.screenshot({ path: `D:/raptor-work/325/g1-6c-popup-surround-${size.touch ? 'phone' : 'desktop'}.png` })
      await ownKeepIsKeep(page)
      /* a second press on the surround while the card stands is Keep editing: nothing closes (pressed elsewhere on the
         surround — the same spot at once would be the first press's double-tap, which a card never takes as a press off
         it: ui/AskCard.tsx useOffCard, his D3225) */
      const p2 = await surround(page, p!)
      expect(p2, 'another point on the grey surround').toBeTruthy()
      if (size.touch) await page.touchscreen.tap(p2!.x, p2!.y); else await page.mouse.click(p2!.x, p2!.y)
      await expect(page.locator(OWN)).toHaveCount(0)
      await expect(page.locator('#inpEditPop')).toBeVisible()
      /* Escape: the same card; Escape again is Keep editing */
      await page.keyboard.press('Escape')
      await page.waitForSelector(OWN)
      expect(await ownPlace(page), 'the same place').toEqual(at)
      await page.keyboard.press('Escape')
      await expect(page.locator(OWN)).toHaveCount(0)
      await expect(page.locator('#inpEditPop')).toBeVisible()
      /* Discard and close */
      await press('#inpEditClose')
      await page.waitForSelector(OWN)
      await press('[data-testid="inped-escask-go"]')
      await expect(page.locator('#inpEditPop')).toBeHidden()
    })
    test('Cancel after one change closes the pop-up at once, no card (his D1622)', async ({ page }) => {
      await login(page)
      await popUpOneChange(page)
      if (size.touch) await page.locator('#inpEditCancel').tap(); else await page.locator('#inpEditCancel').click()
      await expect(page.locator('#inpEditPop')).toBeHidden()
      await expect(page.locator(OWN)).toHaveCount(0)
    })
  })
}

/* the Calendar's side form (his D3446, card 157 A — round four's picture 06): "Add a holiday" half typed, then Friday's heading,
   "+ Add" again or a holiday in the list; then "Every Friday" changed in two boxes and another weekday's heading. The card hangs
   from what was pressed */
const underOf = (page: Page, control: string) => page.evaluate(k => {
  const a = document.querySelector<HTMLElement>('[data-testid="discard-card"]')!.getBoundingClientRect()
  const b = document.querySelector<HTMLElement>(k)!.getBoundingClientRect()
  return { left: Math.round((a.left - b.left) * 10) / 10, right: Math.round((a.right - b.right) * 10) / 10, gap: Math.round((a.top - b.bottom) * 10) / 10, onScreen: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight }
}, control)
const onTop = (page: Page, sel: string) => page.evaluate(s => {
  const el = document.querySelector<HTMLElement>(s); if (!el) return false
  const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return !!hit && (hit === el || el.contains(hit))
}, sel)
test('G1-6c on a desktop: the Calendar — "Add a holiday" half typed, then Friday\'s heading (picture 06), "+ Add" again, a holiday in the list; then "Every Friday" changed and another weekday\'s heading: each asks first, the card hung from what was pressed', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await calendarHoliday(page)
  const found: Record<string, unknown> = {}
  /* Friday's heading (picture 06): the card under it, left edges together, its grey line "Add a holiday" */
  const fri = '[data-testid="days-wd-4"]'
  expect(await onTop(page, fri), 'Friday\'s heading in sight, not under the holiday form').toBe(true)
  await page.locator(fri).click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Add a holiday')
  const f = await underOf(page, fri)
  found.friday = f
  expect(f.gap >= 8 && f.gap <= 10 && Math.abs(f.left) <= 1 && f.onScreen, `under Friday's heading, left edges together (${JSON.stringify(f)})`).toBe(true)
  await page.screenshot({ path: 'D:/raptor-work/325/g1-6c-calendar-friday-desktop.png' })
  await keepAndGoAreThemselves(page)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  await expect(page.locator('[data-testid="hol-name"]')).toHaveValue('Founders Day')
  await expect(page.locator('[data-testid="win-every"]')).toHaveCount(0)
  /* Keep editing brings the holiday form back in front of the Calendar the press raised: the box the caret went back to is
     the thing at its middle (his D3413 142 A) */
  expect(await onTop(page, '[data-testid="hol-short"]'), 'the holiday form in front, its box reachable').toBe(true)
  expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.testid), 'the caret back in his box').toBe('hol-short')
  /* "+ Add" again */
  await page.locator('[data-testid="hol-add"]').click()
  await page.waitForSelector(CARD)
  found.add = await underOf(page, '[data-testid="hol-add"]')
  await keepAndGoAreThemselves(page)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator('[data-testid="hol-name"]')).toHaveValue('Founders Day')
  /* a holiday in the list */
  const line = '[data-testid="hol-list"] .hol-line'
  if (await page.locator(line).count()) {
    await page.locator(line).first().click()
    await page.waitForSelector(CARD)
    found.line = await underOf(page, line)
    await keepAndGoAreThemselves(page)
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator('[data-testid="hol-name"]')).toHaveValue('Founders Day')
  } else found.line = 'no holiday in the list this year'
  /* Friday's heading again, Discard: "Every Friday" opens in the holiday form's place */
  await page.locator(fri).click()
  await page.waitForSelector(CARD)
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator('[data-testid="win-holiday"]')).toHaveCount(0)
  await expect(page.locator('[data-testid="win-every"]')).toContainText('Friday')
  /* "Every Friday" changed in two boxes (a class not lit, and an end date), then another weekday's heading in sight */
  await page.locator('[data-testid^="every-cls-"][aria-pressed="false"]').first().click()
  await page.locator('[data-testid="every-until-date"]').click()
  let other = ''
  for (const i of [3, 2, 1, 0, 5, 6]) if (await onTop(page, `[data-testid="days-wd-${i}"]`)) { other = `[data-testid="days-wd-${i}"]`; break }
  expect(other, 'another weekday\'s heading in sight').toBeTruthy()
  await page.locator(other).click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Every Friday')
  found.otherHeading = { heading: other, ...(await underOf(page, other)) }
  await page.screenshot({ path: 'D:/raptor-work/325/g1-6c-calendar-every-desktop.png' })
  await keepAndGoAreThemselves(page)
  await page.locator('[data-testid="discard-go"]').click()
  await expect(page.locator('[data-testid="win-every"]')).not.toContainText('Friday')
  console.log('G1-6c the Calendar\'s presses:', JSON.stringify(found))
})

/* G1-6c part 4 — the Calendar's "Add a period for …" and "Add a leave period for …" ask like every page change (his D3446,
   card 156 part 1; round four's pictures 05, 05b): "Add a person" half typed on Admin → Users under the Calendar. 2031 is a
   year nothing in the demo reaches; a first-quarter period is made for it (the set-up only, through the test bridge), so
   the year is covered in part and each run left out has its own button */
test('G1-6c on a desktop: the Calendar\'s leave-period buttons with "Add a person" half typed under it — the card at the button (picture 05), naming only "Add a person", the middle of Keep editing is that button; Discard opens the Leave War\'s new period', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await page.evaluate(() => (window as any).lwCreateWar('Q1 2031', '2031-01-01', '2031-03-31'))
  await page.evaluate(() => (window as any).go('inputs'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
  await page.locator('#inGear').click()
  await page.locator('[data-testid="iset-days"]').click()
  await expect(page.locator('[data-testid="win-days"]')).toBeVisible()
  const sx = page.locator('[data-testid="win-inputsset-x"]')
  if (await sx.count()) await sx.evaluate(e => (e as HTMLElement).click())
  /* (set-up: Admin → Users under the Calendar, which floats over every page — its section pressed by its own click event) */
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  if (!(await page.locator('#accList').count())) await page.locator('#page-admin .adm-cat', { hasText: 'Users' }).first().evaluate(e => (e as HTMLElement).click())
  await page.waitForSelector('#accList')
  /* (set-up:the button may lie under the Calendar, which floats over every page — pressed by its own click event) */
  await page.locator('#accAddOpen').evaluate(e => (e as HTMLElement).click())
  await page.waitForSelector('#accAddBlock')
  await page.locator('#accAddCs').fill('Bandit')
  await page.locator('#accAddIni').fill('BK')
  for (let i = 0; i < 10 && (await page.locator('[data-testid="hol-year"]').textContent()) !== '2031'; i++) await page.locator('[data-testid="hol-next"]').click()
  await expect(page.locator('[data-testid="hol-year"]')).toHaveText('2031')
  /* "Add a period for 1 Apr – 31 Dec…" on the year's list */
  const run = '[data-testid="hol-new-period-2031-04-01"]'
  await page.locator(run).scrollIntoViewIfNeeded()
  await page.locator(run).click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent(), 'only "Add a person"').toBe('Add a person')
  const r = await underOf(page, run)
  await page.screenshot({ path: 'D:/raptor-work/325/g1-6c-newperiod-list-desktop.png' })
  await keepAndGoAreThemselves(page)
  await page.locator('[data-testid="discard-stay"]').click()
  await expect(page.locator(CARD)).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).CURPAGE), 'still Admin').toBe('admin')
  await expect(page.locator('#accAddCs')).toHaveValue('Bandit')
  /* "Add a leave period for …" in a waiting holiday form (picture 05): a holiday on 9 Aug 2031 saved — refused, kept waiting */
  await page.locator('[data-testid="hol-add"]').click()
  await expect(page.locator('[data-testid="win-holiday"]')).toBeVisible()
  await page.locator('[data-testid="hol-name"]').fill('National Day')
  for (let i = 0; i < 14 && !(await page.locator('[data-testid="holcal-day-2031-08-09"]').count()); i++) await page.locator('[data-testid="holcal-next"]').click()
  await page.locator('[data-testid="holcal-day-2031-08-09"]').click()
  await page.locator('[data-testid="holcal-day-2031-08-09"]').click()
  await page.locator('[data-testid="hol-save"]').click()
  const wait = '[data-testid="hol-wait-period"]'
  await expect(page.locator(wait)).toBeVisible()
  await page.locator(wait).scrollIntoViewIfNeeded()
  await page.locator(wait).click()
  await page.waitForSelector(CARD)
  expect(await page.locator(`${CARD} .askcard-sub`).textContent(), 'only "Add a person" — the holiday form stays across pages, never named').toBe('Add a person')
  const w = await underOf(page, wait)
  const inHoliday = await page.evaluate(() => !!document.querySelector('[data-testid="win-holiday"] [data-testid="discard-card"]'))
  await page.screenshot({ path: 'D:/raptor-work/325/g1-6c-newperiod-wait-desktop.png' })
  await keepAndGoAreThemselves(page)
  console.log('G1-6c part 4, where the card stands:', JSON.stringify({ list: r, wait: { ...w, inHoliday } }))
  expect(w.onScreen, 'wholly on screen').toBe(true)
  expect(inHoliday, 'inside the holiday window (picture 05)').toBe(true)
  await page.locator('[data-testid="discard-go"]').click()
  await page.waitForFunction(() => (window as any).CURPAGE === 'leavewar')
  await expect(page.locator('[data-testid="war-sheet"]')).toBeVisible()
  await expect(page.locator('[data-testid="win-holiday"]'), 'the holiday form stays').toBeVisible()
  await expect(page.locator('[data-testid="hol-name"]')).toHaveValue('National Day')
})

/* G1-6d — THE INPUTS PAGE'S "DEFAULT WINDOW" AND ADMIN → DATA'S CLEAR FORMS, IN A REAL BROWSER (chat 325, 9 Dec 26 — his
   D3446, card 156 part 2; round four's pictures 07 and 08). Saber, 142's master admin. On a desktop the top bar's page tab,
   on his iPhone (402 × 874, touch) the ☰ menu's page link: the card hangs 9px from the control pressed, wholly on screen, and
   the point at the middle of Keep editing IS that button. The dates pop-up closes at the press outside and stands again
   behind the card (picture 07); Keep editing gives the caret back to Weeks ahead. Pictures to D:/raptor-work/325/walks/g1-6d/
   (his D3374 — never into the project). */
const G16D = 'D:/raptor-work/325/walks/g1-6d'
async function defaultWindowTwo(page: Page) {
  await go(page, 'inputs')
  await page.locator('#inListBtn').click()
  await page.locator('#inRangeBtn').click()
  await page.locator('#inRangeEdit').click()
  const w0 = Number(await page.locator('#inLookWeeks').inputValue())
  await page.locator('#inLookWeeks').fill(String(w0 + 2))
  await page.locator('#inLookSun').click()
  return { weeks: String(w0 + 2), sunday: await page.locator('#inLookSun').isChecked() }
}
async function dataRangePicked(page: Page, idp: string) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  await page.locator('#page-admin .adm-cat', { hasText: 'Data' }).first().click()
  await page.locator(`#${idp}Mode`).selectOption('range')
  const run = `[data-testid="${idp}Run"]`
  for (let i = 0; i < 40; i++) {
    const at = await page.locator(run).first().getAttribute('data-month')
    if (at === '2026-12') break
    await page.locator(`[data-testid="${idp}Run-${(at ?? '') < '2026-12' ? 'next' : 'prev'}"]`).click()
  }
  await page.locator(`[data-testid="${idp}Run-day-2026-12-01"]`).click()
  await page.locator(`[data-testid="${idp}Run-day-2026-12-04"]`).click()
  await expect(page.locator(`#${idp}Run`)).toHaveAttribute('data-to', '2026-12-04')
}
for (const size of [{ name: 'a desktop', width: 1536, height: 864, touch: false }, { name: 'his iPhone', width: 402, height: 874, touch: true }]) {
  test.describe(`G1-6d at ${size.name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: size.touch })
    const pageAway = async (page: Page, to: string) => {
      if (!size.touch) { const tab = `#topnav a[data-page="${to}"]`; await page.locator(tab).click(); return tab }
      await page.locator('#burger').tap()
      await page.waitForSelector('#drawer.open')
      const link = `#drawerNav a[data-page="${to}"]`
      await page.locator(link).tap()
      return link
    }
    const who = size.touch ? 'phone' : 'desktop'
    test('"Default window" changed in two boxes, a page pressed: the card names it (picture 07), the pop-up behind it; Keep editing gives Weeks ahead the caret; Discard leaves', async ({ page }) => {
      await login(page)
      const want = await defaultWindowTwo(page)
      const at = await pageAway(page, 'quals')
      await page.waitForSelector(CARD)
      expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Default window')
      await expect(page.locator('#inRangePop'), 'the dates pop-up stands behind the card (picture 07)').toBeVisible()
      await page.screenshot({ path: `${G16D}/defwin-card-${who}.png` })
      await keepIsKeep(page, at)
      if (size.touch) await page.locator('[data-testid="discard-stay"]').tap(); else await page.locator('[data-testid="discard-stay"]').click()
      await expect(page.locator(CARD)).toHaveCount(0)
      expect(await page.evaluate(() => (window as any).CURPAGE)).toBe('inputs')
      await expect(page.locator('#inLookWeeks')).toHaveValue(want.weeks)
      expect(await page.locator('#inLookSun').isChecked()).toBe(want.sunday)
      expect(await page.evaluate(() => document.activeElement?.id), 'the caret back in Weeks ahead').toBe('inLookWeeks')
      await page.screenshot({ path: `${G16D}/defwin-kept-${who}.png` })
      await pageAway(page, 'quals')
      await page.waitForSelector(CARD)
      if (size.touch) await page.locator('[data-testid="discard-go"]').tap(); else await page.locator('[data-testid="discard-go"]').click()
      await page.waitForFunction(() => (window as any).CURPAGE === 'quals')
    })
    test('"Clear old clutter": a date range picked, a page pressed — the card names it (picture 08); Keep editing keeps the form as picked, nothing cleared', async ({ page }) => {
      await login(page)
      await dataRangePicked(page, 'admWipe')
      const label = await page.locator('#admWipe').textContent()
      const at = await pageAway(page, 'inputs')
      await page.waitForSelector(CARD)
      expect(await page.locator(`${CARD} .askcard-sub`).textContent()).toBe('Clear old clutter')
      await page.screenshot({ path: `${G16D}/clearold-card-${who}.png` })
      await keepIsKeep(page, at)
      if (size.touch) await page.locator('[data-testid="discard-stay"]').tap(); else await page.locator('[data-testid="discard-stay"]').click()
      await expect(page.locator(CARD)).toHaveCount(0)
      expect(await page.evaluate(() => (window as any).CURPAGE)).toBe('admin')
      await expect(page.locator('#admWipeMode')).toHaveValue('range')
      await expect(page.locator('#admWipeRun')).toHaveAttribute('data-from', '2026-12-01')
      expect(await page.locator('#admWipe').textContent(), 'not armed: nothing cleared').toBe(label)
    })
  })
}

/* THE FIX ROUND (chat 325) — ITEMS 2 AND 3 ON HIS IPHONE (402 × 874, touch), Astra's findings 3 and 4, each read on the screen
   after everything has settled: the box holding the keys is what lies at its own middle (document.elementFromPoint), so it is
   in front of every window and in view. jsdom lays nothing out and stacks nothing, so these two are proved here.
   - item 2: Keep editing gave the keys back to the settings window's box but left the Calendar it opened in front of it — on
     a phone the Calendar fills the screen (his D3413 142 A: Keep editing brings the form back into view);
   - item 3: Keep editing scrolled "Add a person" back into view, then the ☰ menu's closing put the page's old scroll back,
     so the form went out of view again. */
const FIX = 'D:/raptor-work/325/walks/g1-fix'
test.describe('G1-fix on his iPhone (402 × 874, touch)', () => {
  test.use({ viewport: { width: 402, height: 874 }, hasTouch: true })
  for (const c of [
    { name: 'Inputs calendar settings', tab: null, gear: '#inGear', win: 'inputsset', days: 'iset-days', one: async (p: Page) => { await p.locator('[data-testid="iset-memberfile"]').tap() }, box: '[data-testid="iset-lead"]' },
    { name: 'SANS calendar settings', tab: '#inSansMode', gear: '[data-testid="sc-gear"]', win: 'sansset', days: 'sset-days', one: async (p: Page) => { await p.locator('[data-testid="sset-yellow"]').fill('2') }, box: '[data-testid="sset-amber"]' },
  ]) {
    test(`item 2: ${c.name} at two boxes, its "Calendar…" over it, 149 picked from the top bar, Keep editing — the settings window in front, its box at its own middle holding the keys`, async ({ page }) => {
      await login(page)
      await go(page, 'inputs')
      if (c.tab) await page.locator(c.tab).tap()
      await page.locator(c.gear).tap()
      await expect(page.locator(`[data-testid="win-${c.win}"]`)).toBeVisible()
      await c.one(page)
      await page.locator(c.box).fill(c.win === 'sansset' ? '5' : '10')
      await page.locator(`[data-testid="${c.days}"]`).tap()
      await expect(page.locator('[data-testid="win-days"]')).toBeVisible()
      expect(await page.evaluate(() => document.querySelector('.floatwin.front')?.getAttribute('data-winid')), 'the premise: the Calendar in front').toBe('days')
      await page.locator('#sqnMenuBtn').tap()
      await page.locator('#sqnMenu .sqm-row[data-unit="u149"]').tap()
      await page.waitForSelector(CARD)
      await page.locator('[data-testid="discard-stay"]').tap()
      await expect(page.locator(CARD)).toHaveCount(0)
      await page.waitForTimeout(300)
      await page.screenshot({ path: `${FIX}/item2-kept-phone-${c.win}.png` })
      expect(await page.evaluate(() => document.querySelector('.floatwin.front')?.getAttribute('data-winid')), 'the settings window in front').toBe(c.win)
      const at = await atMiddle(page, c.box)
      expect(at, `the box at its own middle: ${at.hit}`).toEqual({ same: true, hit: at.hit })
      expect(await page.evaluate(s => document.activeElement === document.querySelector(s), c.box), 'the keys in it').toBe(true)
      await expect(page.locator('[data-testid="win-days"]'), 'the Calendar still open').toHaveCount(1)
      expect(await page.locator(c.box).inputValue(), 'as typed').toBe(c.win === 'sansset' ? '5' : '10')
    })
  }
  test('item 3: "Add a person" scrolled out of view, a ☰ menu page link, Keep editing — after the menu has closed and settled, Initials at its own middle, holding the keys', async ({ page }) => {
    await login(page)
    await users(page)
    await addPersonTwo(page)
    await page.evaluate(() => window.scrollBy(0, 1400))
    await page.waitForTimeout(200)
    const before = await page.evaluate(() => document.querySelector('#accAddBlock')!.getBoundingClientRect().bottom)
    expect(before, 'the premise: the form above the screen').toBeLessThan(60)
    await page.locator('#burger').tap()
    await page.waitForSelector('#drawer.open')
    await page.locator('#drawerNav a[data-page="inputs"]').tap()
    await page.waitForSelector(CARD)
    await page.locator('[data-testid="discard-stay"]').tap()
    await expect(page.locator(CARD)).toHaveCount(0)
    await expect(page.locator('#drawer.open'), 'the menu closed').toHaveCount(0)
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${FIX}/item3-kept-phone.png` })
    const ini = await atMiddle(page, '#accAddIni')
    expect(ini, `Initials in view after the menu's cleanup: ${ini.hit}`).toEqual({ same: true, hit: ini.hit })
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('accAddIni')
    expect(await page.evaluate(() => (window as any).CURPAGE)).toBe('admin')
  })
  test('item 3 (pin): the ☰ menu opened and closed by Escape with nothing asked — the page\'s scroll as it was', async ({ page }) => {
    await login(page)
    await users(page)
    await page.evaluate(() => window.scrollBy(0, 600))
    await page.waitForTimeout(200)
    const y = await page.evaluate(() => (document.scrollingElement || document.documentElement).scrollTop)
    expect(y, 'the premise: scrolled').toBeGreaterThan(100)
    await page.locator('#burger').tap()
    await page.waitForSelector('#drawer.open')
    await page.keyboard.press('Escape')
    await expect(page.locator('#drawer.open')).toHaveCount(0)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => (document.scrollingElement || document.documentElement).scrollTop)).toBe(y)
  })
})

/* ================= G1-fix2 (chat 325's second fix round) — the full check's two finds, items 13 and 14 ================= */
const FIX2 = 'D:/raptor-work/325/walks/g1-fix2'

/* ITEM 13 — A FAST DOUBLE TAP ON DISCARD (the full check's C-G08, reproduced by the host 2 of 2 on his iPhone's WebKit): the
   first tap discards and enters 149, the ☰ menu staying open (D2384) with its "Quals" link now under the finger; the second
   tap, ~150 ms later, pressed "Quals". His design lesson 51: the second tap of a double tap presses nothing on what arrives.
   One tap is the control. */
test.describe('G1-fix2 item 13 on his iPhone (402 × 874, touch): a double tap on Discard is one press', () => {
  test.use({ viewport: { width: 402, height: 874 }, hasTouch: true })
  async function toCard(page: Page) {
    await login(page)
    await users(page)
    await addPersonTwo(page)
    await page.locator('#burger').tap()
    await page.waitForSelector('#drawer.open')
    await page.locator('#drawerSqnBtn').tap()
    await page.waitForSelector('#drawerSqnList')
    await page.locator('#drawerSqnList .sqm-row', { hasText: '149' }).first().tap()
    await page.waitForSelector(CARD)
    const b = (await page.locator('[data-testid="discard-go"]').boundingBox())!
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  }
  const where = (page: Page) => page.evaluate(() => ({ page: (window as any).CURPAGE as string, sqn: document.querySelector('#sqnMenuBtn')?.getAttribute('aria-label')?.match(/^Squadron (\d+)/)?.[1] ?? null }))
  const under = (page: Page, x: number, y: number) => page.evaluate(([a, b]) => { const e = document.elementFromPoint(a!, b!); return e ? `${e.tagName} ${e.getAttribute('data-page') ?? ''}` : null }, [x, y])
  test('Discard tapped twice, 150 ms apart: 149 entered, still Admin — the second tap pressed nothing that arrived under it', async ({ page }) => {
    const { x, y } = await toCard(page)
    await page.touchscreen.tap(x, y)
    await page.waitForTimeout(150)
    const was = await under(page, x, y)
    await page.touchscreen.tap(x, y)
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `${FIX2}/item13-double-tap-phone.png` })
    expect(await where(page), `what lay under the finger for the second tap: ${was}`).toEqual({ page: 'admin', sqn: '149' })
  })
  test('(control) Discard tapped once: 149 entered, still Admin', async ({ page }) => {
    const { x, y } = await toCard(page)
    await page.touchscreen.tap(x, y)
    await page.waitForTimeout(1200)
    expect(await where(page)).toEqual({ page: 'admin', sqn: '149' })
  })
  test('(pin) a deliberate tap a moment later still presses: Discard, then what lies there 900 ms after', async ({ page }) => {
    const { x, y } = await toCard(page)
    await page.touchscreen.tap(x, y)
    await page.waitForTimeout(900)
    const was = await under(page, x, y)
    await page.touchscreen.tap(x, y)
    await page.waitForTimeout(800)
    const w = await where(page)
    expect(w.sqn).toBe('149')
    expect(w.page, `an ordinary tap after the double-tap time presses what is under it: ${was}`).not.toBe('admin')
  })
})

/* ITEM 14 — THE BROWSER'S OWN TEXT UNDO BEHIND A STANDING CARD (the full check's C-G07(i), on a desktop and a phone; W-E saw
   the same on the Tracker's Crew box): with a door's card standing over "Add a person", Ctrl+Z emptied Initials behind it,
   the card still up. His D3349: nothing moves before his answer. While the card stands the keys that edit text in a box
   behind it do nothing — Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z (Cmd on a Mac). */
test.describe('G1-fix2 item 14 on a desktop (1536 × 864): the text undo keys do nothing behind a standing card', () => {
  test.use({ viewport: { width: 1536, height: 864 } })
  /* (`redo` — something left for the browser's redo to put back: Initials typed over with "QQ", then that undone, so a redo
     key behind the card would bring "QQ" back) */
  async function typedThenCard(page: Page, redo = false) {
    await login(page)
    await users(page)
    await page.locator('#accAddOpen').click()
    await page.waitForSelector('#accAddBlock')
    await page.locator('#accAddCs').click()
    await page.keyboard.type('Bandit')
    await page.locator('#accAddIni').click()
    await page.keyboard.type('BK')
    if (redo) {
      await page.keyboard.press('Control+a')
      await page.keyboard.type('QQ')
      await page.keyboard.press('Control+z')
      expect(await page.locator('#accAddIni').inputValue(), 'the premise: "QQ" undone, left for a redo').toBe('BK')
    }
    await openMenuPress149(page)
  }
  const boxes = (page: Page) => page.evaluate(() => [(document.querySelector('#accAddCs') as HTMLInputElement).value, (document.querySelector('#accAddIni') as HTMLInputElement).value])
  for (const k of ['Control+z', 'Control+y', 'Control+Shift+z', 'Meta+z']) {
    test(`${k} with the card standing: the boxes as typed, the card still up`, async ({ page }) => {
      await typedThenCard(page, k === 'Control+y' || k === 'Control+Shift+z')
      await page.keyboard.press(k)
      await page.keyboard.press(k)
      await page.waitForTimeout(200)
      await page.screenshot({ path: `${FIX2}/item14-${k.replace(/[^a-z]/gi, '')}-desktop.png` })
      expect(await boxes(page), 'nothing moved behind the card').toEqual(['Bandit', 'BK'])
      await expect(page.locator(CARD)).toHaveCount(1)
    })
  }
  test('Ctrl+Z with the keys in Initials while the card stands: the boxes as typed', async ({ page }) => {
    await typedThenCard(page)
    await page.evaluate(() => (document.querySelector('#accAddIni') as HTMLInputElement).focus())
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(200)
    expect(await boxes(page)).toEqual(['Bandit', 'BK'])
    await expect(page.locator(CARD)).toHaveCount(1)
  })
  test('(pin) Keep editing, then Ctrl+Z in Initials: the browser\'s undo works again', async ({ page }) => {
    await typedThenCard(page)
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('accAddIni')
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(200)
    expect((await boxes(page))[1], 'the undo took the typing back').not.toBe('BK')
  })
})

/* G1-FIX3 ITEM 6 — THE INPUT WINDOW'S OWN QUESTION AND THE TEXT UNDO KEYS (the third reads' Opus L1, a lead: item 14 blocked
   the keys only while "Discard what you typed?" stands; the Input window's own "This input has unsaved changes. Close it and
   lose them?" — at its ✕, its grey surround and Escape, his D1622 — is another question card, and nothing there blocked
   them). Real keys, a real browser: the Remarks retyped by the keys (so the browser's own undo has something to take back),
   the window's ✕, then Ctrl+Z and Ctrl+Y with its card standing. His D3349: nothing moves behind a card before his answer. */
const FIX3 = 'D:/raptor-work/325/walks/g1-fix3'
test.describe('G1-fix3 item 6 on a desktop (1536 × 864): the text undo keys behind the Input window\'s own question', () => {
  test.use({ viewport: { width: 1536, height: 864 } })
  async function ownCardOverTyping(page: Page) {
    await login(page)
    await popUpOneChange(page)
    const rmk = page.locator('#inpEditRmk')
    await rmk.click()
    await page.keyboard.press('Control+a')
    await page.keyboard.type('Overseas leave')
    await expect(rmk).toHaveValue('Overseas leave')
    await page.locator('#inpEditClose').click()
    await page.waitForSelector(OWN)
    await expect(page.locator(OWN)).toContainText('Close it and lose them?')
  }
  for (const k of ['Control+z', 'Control+y', 'Control+Shift+z']) {
    test(`${k} with the window's own question standing: the Remarks as typed, the question still up`, async ({ page }) => {
      await ownCardOverTyping(page)
      if (k !== 'Control+z') { await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z') }   /* (something for a redo — refused or not) */
      const before = await page.locator('#inpEditRmk').inputValue()
      await page.keyboard.press(k)
      await page.keyboard.press(k)
      await page.waitForTimeout(200)
      await page.screenshot({ path: `${FIX3}/item6-${k.replace(/[^a-z]/gi, '')}-desktop.png` })
      expect(await page.locator('#inpEditRmk').inputValue(), 'nothing moved behind the question').toBe(k === 'Control+z' ? 'Overseas leave' : before)
      await expect(page.locator(OWN)).toHaveCount(1)
    })
  }
  test('(pin) Keep editing, then Ctrl+Z in the Remarks: the browser\'s undo works again', async ({ page }) => {
    await ownCardOverTyping(page)
    await page.locator('[data-testid="inped-escask-stay"]').click()
    await expect(page.locator(OWN)).toHaveCount(0)
    await page.locator('#inpEditRmk').click()
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(200)
    expect(await page.locator('#inpEditRmk').inputValue(), 'the undo took the typing back').not.toBe('Overseas leave')
  })
})

/* G1-FIX4 ITEM 7 — THE TEXT UNDO KEYS BEHIND A QUESTION DRAWN AS ITS OWN SHEET OVER THE INPUT WINDOW (the fourth reads' Fable
   note, to check in a real browser — jsdom has no undo of its own): fix round 3's item 6 held Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z
   while a question card stands; the questions drawn as their own sheets in front of the Input window's form — the OIL
   question at Save among them (the others: the medical clash, the document ask, the upchit summary) — are not question
   cards. Fable's steps: the Input window, the Remarks typed, the OIL question raised at Save, Ctrl+Z, the Remarks looked
   at. A new Training input on a Saturday asks the OIL question at Save (e2e/oilwait.spec.ts's own road). */
const FIX4 = 'D:/raptor-work/325/walks/g1-fix4'
const FIX4_MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
test.describe('G1-fix4 item 7 on a desktop (1536 × 864): the text undo keys behind the OIL question at Save', () => {
  test.use({ viewport: { width: 1536, height: 864 } })
  async function oilQuestionOverTyping(page: Page) {
    const SAT = '2026-07-18'
    await login(page)
    await go(page, 'inputs')
    if (await page.locator('#inCalBtn').getAttribute('aria-pressed') !== 'true') await page.locator('#inCalBtn').click()
    await expect(page.locator('#inpCal')).toBeVisible()
    for (let i = 0; i < 36 && !(await page.locator(`[data-icday="${SAT}"]`).count()); i++) {
      const [m, y] = (await page.locator('#inpCal .ic-mon').innerText()).trim().toLowerCase().split(/\s+/)
      const at = +y! * 12 + FIX4_MONTHS.findIndex(x => x.startsWith(m!)), want = 2026 * 12 + 6
      await page.locator(at < want ? '#icNext' : '#icPrev').click()
    }
    await page.locator(`[data-icday="${SAT}"]`).focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-testid="win-inputsday"]')).toBeVisible()
    await page.locator('#icPopAdd').click()
    await expect(page.locator('#inpEditPop #inpEditType')).toBeVisible()
    await page.selectOption('#inpEditPop #inpEditType', 'Training')
    await page.selectOption('#inpEditPop #inpEditPerson', 'bane')
    const ad = page.locator('#inpEditPop #inpEditAllday')
    if (await ad.count() && await ad.isChecked()) await ad.click()
    await page.fill('#inpEditPop #inpEditStart', '09:00'); await page.fill('#inpEditPop #inpEditEnd', '12:00')
    await page.fill('#inpEditPop #inpEditOwnTitle', 'Range brief')
    const rmk = page.locator('#inpEditPop #inpEditRmk')
    await rmk.click()
    await page.keyboard.type('Overseas leave')
    await expect(rmk).toHaveValue('Overseas leave')
    await page.locator('#inpEditSave').click()
    await expect(page.locator('[data-testid="oilconf"]'), 'the premise: the OIL question at Save').toBeVisible()
  }
  for (const k of ['Control+z', 'Control+y', 'Control+Shift+z']) {
    test(`${k} with the OIL question standing: the Remarks as typed, the question still up`, async ({ page }) => {
      await oilQuestionOverTyping(page)
      if (k !== 'Control+z') { await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z') }   /* (something for a redo — refused or not) */
      const before = await page.locator('#inpEditPop #inpEditRmk').inputValue()
      await page.keyboard.press(k)
      await page.keyboard.press(k)
      await page.waitForTimeout(200)
      await page.screenshot({ path: `${FIX4}/item7-${k.replace(/[^a-z]/gi, '')}-desktop.png` })
      expect(await page.locator('#inpEditPop #inpEditRmk').inputValue(), 'nothing moved behind the question').toBe(k === 'Control+z' ? 'Overseas leave' : before)
      await expect(page.locator('[data-testid="oilconf"]')).toBeVisible()
    })
  }
})

/* G1-FIX5 ITEM 8 — THE SAME FOUR SHEETS DRAWN OUTSIDE THE INPUT WINDOW (Fable's note on fix round 4, not proved: a row's OIL
   chip on the Inputs list, ui/InputsPage.tsx; the OIL wait, ui/OilWaitSheet.tsx; the medical move's question,
   ui/MedMoveConfirm.tsx — none held the keys). Checked first in a real browser, as the brief asked: the Input window open
   on the Inputs list with Remarks typed, a row's "OIL" chip pressed behind it — its question drawn over the page — then
   Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z. */
const FIX5 = 'D:/raptor-work/325/walks/g1-fix5'
test.describe('G1-fix5 item 8 on a desktop (1536 × 864): the text undo keys behind a row\'s OIL question, the Input window open', () => {
  test.use({ viewport: { width: 1536, height: 864 } })
  /* `redo` — something for a redo prepared BEFORE the question stands (Astra's note on fix round 4's own test: a redo prepared
     under the question proves nothing when the question already holds Undo) */
  async function rowOilOverTyping(page: Page, redo = false) {
    await login(page)
    /* a weekend duty of Ranger's with its OIL answered: the row's "OIL" chip to change it — on the NEXT Saturday from today,
       never a fixed date: the list leaves out a past day, so a fixed 12 Dec 2026 lost its chip once that day had passed
       (chat 378, 13 Dec 26 — red on GitHub with no code change) */
    const sat = new Date(); sat.setDate(sat.getDate() + (((6 - sat.getDay() + 7) % 7) || 7))
    const satIso = `${sat.getFullYear()}-${String(sat.getMonth() + 1).padStart(2, '0')}-${String(sat.getDate()).padStart(2, '0')}`
    const satDay = `${sat.toLocaleString('en-GB', { month: 'short' })} ${sat.getDate()}`
    const filed = await page.evaluate(([d, y, iso]) => (window as any).fileInput({ iid: 'g1f5-oil', person: 'bane', type: 'Duty', date: d, yr: y, allday: true, oil: { [iso]: 1 } }), [satDay, sat.getFullYear(), satIso] as const)
    expect(filed, 'the premise: the duty filed').toBeTruthy()
    await go(page, 'inputs')
    await page.locator('#inListBtn').click()
    await expect(page.locator('#inListBtn')).toHaveAttribute('aria-pressed', 'true')
    await page.screenshot({ path: `${FIX5}/item8-list-desktop.png` })
    const chip = page.locator('button.roil[data-oilrev]').first()
    await expect(chip, 'the premise: a row\'s OIL chip on the list').toBeAttached()
    /* the Input window, a new input, Remarks typed */
    await page.locator('#inNew').click()
    const rmk = page.locator('#inpEditPop #inpEditRmk')
    await expect(rmk).toBeVisible()
    await rmk.click()
    await page.keyboard.type('Overseas leave')
    await expect(rmk).toHaveValue('Overseas leave')
    if (redo) {
      await page.keyboard.press('Control+z')
      await expect(rmk, 'the premise: the browser\'s own undo works before the question').not.toHaveValue('Overseas leave')
    }
    await chip.scrollIntoViewIfNeeded()
    await chip.click()
    await expect(page.locator('[data-testid="oilconf"]'), 'the premise: the row\'s OIL question over the page').toBeVisible()
    await expect(page.locator('#inpEditPop'), 'the premise: the Input window still open behind it').toBeVisible()
  }
  for (const k of ['Control+z', 'Control+y', 'Control+Shift+z']) {
    test(`${k} with the row's OIL question standing: the Remarks as typed`, async ({ page }) => {
      await rowOilOverTyping(page, k !== 'Control+z')
      const before = await page.locator('#inpEditPop #inpEditRmk').inputValue()
      await page.keyboard.press(k)
      await page.keyboard.press(k)
      await page.waitForTimeout(200)
      await page.screenshot({ path: `${FIX5}/item8-${k.replace(/[^a-z]/gi, '')}-desktop.png` })
      expect(await page.locator('#inpEditPop #inpEditRmk').inputValue(), 'nothing moved behind the question').toBe(before)
      await expect(page.locator('[data-testid="oilconf"]')).toBeVisible()
    })
  }
})

/* KEEP EDITING, THE BOX BEHIND THE BUTTONS AT THE WINDOW'S FOOT (chat 570, 24 Dec 26; his D3413 142 A). The Input window on the Inputs page
   and the holiday window keep their buttons stuck to the foot of the body that scrolls, and the box he typed in was brought up to stand
   behind them, the keys in a box he could not see. jsdom lays nothing out (ui/keep-editing-who-scrolls.test.tsx measures by hand), so what
   a pointer meets at the box is asked here. Every premise is read from the page: a test of a box that was in sight all along proves nothing. */
test.describe('Keep editing on a desktop: the box stands clear of the buttons stuck to the window\'s foot (D3413, 142 A)', () => {
  type Parts = { win: string; box: string; row: string }
  const INPUT: Parts = { win: '[data-testid="win-inputedit"]', box: '#inpEditRmk', row: '#inpEditPop > .airpop-foot' }
  const HOLIDAY: Parts = { win: '[data-testid="win-holiday"]', box: '[data-testid="hol-short"]', row: '[data-testid="win-holiday"] .hol-foot' } // what it says and its buttons, one stuck foot (his D4741)
  const read = (page: Page, parts: Parts) => page.evaluate(p => {
    const win = document.querySelector<HTMLElement>(p.win)!, body = win.querySelector<HTMLElement>('.win-body')!
    const row = document.querySelector<HTMLElement>(p.row)!, box = document.querySelector<HTMLElement>(p.box)!
    const b = body.getBoundingClientRect(), r = row.getBoundingClientRect(), x = box.getBoundingClientRect(), w = win.getBoundingClientRect()
    const meets = (y: number) => document.elementFromPoint(x.left + x.width / 2, y) === box
    return {
      scrolls: body.scrollHeight - body.clientHeight, stuck: getComputedStyle(row).position, flush: Math.abs(r.bottom - b.bottom), at: Math.round(body.scrollTop),
      top: x.top, foot: x.bottom, rowTop: r.top, bodyTop: b.top, bodyFoot: b.bottom, meets: [meets(x.top + x.height / 2), meets(x.bottom - 2)],
      page: Math.round(scrollY), room: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY),
      win: [w.left, w.top, w.width, w.height].map(Math.round), keys: document.activeElement === box,
    }
  }, parts)
  /* the screen made as short as it takes for the box to stand, with the window scrolled to its top, `gap` above the body's foot (below it: minus) */
  async function shorten(page: Page, parts: Parts, gap: (boxHigh: number) => number) {
    for (let i = 0; i < 12; i++) {
      await page.evaluate(p => { document.querySelector<HTMLElement>(`${p.win} .win-body`)!.scrollTop = 0 }, parts)
      const now = await read(page, parts), off = Math.round(gap(now.foot - now.top) - (now.bodyFoot - now.foot))
      if (Math.abs(off) <= 1) return
      if (i === 11) throw new Error(`the premise: the screen could not be made the height this case needs: after 12 tries the box is still ${off}px from where it must stand (a screen ${page.viewportSize()!.height} high)`)
      await page.setViewportSize({ width: 1536, height: page.viewportSize()!.height + off })
      await page.waitForTimeout(150)
    }
  }
  /* the wheel's scrolling is over: the page has stood where it is for 15 frames running. (A press of the wheel does not wait for it, and
     on a slow machine it went on after any fixed wait, so the page "moved" by itself after the press being tested) */
  const pageStill = (page: Page) => page.evaluate(() => new Promise<void>(done => {
    let at = scrollY, still = 0
    const look = () => { if (scrollY === at) still++; else { at = scrollY; still = 0 } if (still >= 15) done(); else requestAnimationFrame(look) }
    look()
  }))
  /* what must be so before the press: the body scrolls, and the row is stuck to its foot */
  function stuckRow(was: Awaited<ReturnType<typeof read>>) {
    expect(was.scrolls, 'the premise: the window\'s body scrolls').toBeGreaterThan(100)
    expect([was.stuck, was.flush <= 1], `the premise: the buttons are stuck to the body's foot (${was.flush} from it)`).toEqual(['sticky', true])
  }
  async function keptClear(page: Page, parts: Parts, was: Awaited<ReturnType<typeof read>>) {
    await page.locator('[data-testid="discard-stay"]').click()
    await expect(page.locator(CARD)).toHaveCount(0)
    const now = await read(page, parts)
    expect(now.keys, 'the keys are back in his box').toBe(true)
    expect(now.meets, 'what a pointer meets at the box\'s middle, and just above its foot, is the box').toEqual([true, true])
    expect(now.top >= now.bodyTop && now.foot <= now.rowTop, `the box, ${now.top} to ${now.foot}, stands under the body's head (${now.bodyTop}) and clear of the buttons (${now.rowTop})`).toBe(true)
    expect([now.page, now.win], 'the page behind and the window have not moved').toEqual([was.page, was.win])
    return now
  }

  for (const sight of ['below the body\'s foot', 'under the buttons', 'in sight above the buttons'] as const) {
    test(`the Input window on the Inputs page, Remarks ${sight}`, async ({ page }) => {
      await page.setViewportSize({ width: 1536, height: 864 })
      await login(page)
      await page.evaluate(() => (window as any).go('inputs'))
      await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
      await page.locator('#inpCal [data-icday]').nth(10).click({ position: { x: 8, y: 8 } })
      await page.locator('#icPopAdd').click()
      await expect(page.locator(INPUT.win)).toBeVisible()
      /* (a meeting of several people: their pucks stand above Remarks, so that it is out of sight on a screen of an ordinary height) */
      await page.selectOption('#inpEditType', 'Meeting')
      await page.locator('#inpEditPop [data-testid="pp-several"]').click()
      await page.fill(INPUT.box, 'one change')
      await shorten(page, INPUT, high => -(high + 20))
      /* the page behind made long by hand, as a full month makes it, and scrolled by the wheel: with room both ways a jump of it would show */
      await page.evaluate(() => { document.body.style.paddingBottom = '900px' })
      await page.mouse.move(300, 300)
      for (let i = 0; i < 12 && (await page.evaluate(() => scrollY)) < 200; i++) { await page.mouse.wheel(0, 60); await page.waitForTimeout(80) }
      await pageStill(page)
      await page.evaluate(([p, s]) => {
        const body = document.querySelector<HTMLElement>(`${p.win} .win-body`)!
        body.scrollTop = 0
        const b = body.getBoundingClientRect(), r = document.querySelector(p.row)!.getBoundingClientRect(), x = document.querySelector(p.box)!.getBoundingClientRect()
        if (s === 'under the buttons') body.scrollTop = x.bottom - b.bottom + 4
        if (s === 'in sight above the buttons') body.scrollTop = x.bottom - r.top + 30
      }, [INPUT, sight] as const)
      const was = await read(page, INPUT)
      stuckRow(was)
      expect(Math.min(was.page, was.room), `the premise: the page behind is scrolled, with room both ways (${was.page}, ${was.room})`).toBeGreaterThanOrEqual(150)
      if (sight === 'below the body\'s foot') expect(was.top, 'the premise: Remarks is below the body\'s foot').toBeGreaterThanOrEqual(was.bodyFoot)
      if (sight === 'under the buttons') expect(was.foot > was.rowTop && was.foot <= was.bodyFoot, `the premise: Remarks (its foot ${was.foot}) lies under the buttons (${was.rowTop} to ${was.bodyFoot})`).toBe(true)
      expect(was.meets[1], 'the premise: what a pointer meets just above Remarks\' foot').toBe(sight === 'in sight above the buttons')

      await page.locator('#roleBadge').click()
      await page.waitForSelector(CARD)
      const now = await keptClear(page, INPUT, was)
      if (sight === 'in sight above the buttons') expect(now.at, 'it was in sight: the window\'s body is not scrolled').toBe(was.at)
      await page.keyboard.type('s')
      await expect(page.locator(INPUT.box)).toHaveValue('one changes')
    })
  }

  /* its stylesheet says nothing of the room its buttons take, so they are found by measure (kbscroll.ts keptClear). Its boxes stand near the
     window's top, so only a very short screen puts one under the buttons */
  test('the holiday window on a very short screen, its short name under the buttons', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 864 })
    await login(page)
    await calendarHoliday(page)
    await shorten(page, HOLIDAY, () => 4)
    const was = await read(page, HOLIDAY)
    stuckRow(was)
    expect(was.foot > was.rowTop && was.foot <= was.bodyFoot, `the premise: the box (its foot ${was.foot}) lies under the buttons (${was.rowTop} to ${was.bodyFoot})`).toBe(true)
    expect(was.meets[1], 'the premise: it is not what a pointer meets there').toBe(false)
    await page.locator('[data-testid="win-holiday-x"]').click()
    await page.waitForSelector(CARD)
    await keptClear(page, HOLIDAY, was)
  })
})

/* THE QUESTION STAYS, AND IS IN REACH, WHEREVER IT IS ASKED (his D4942, 1 Jan 27; [FIRST-ADMIN-WALK-LEADS] (45), its plan's test 8). A press beside it does
   nothing, so its two answers must always be there to press: a phone has no Escape. Only a real browser can say what is on top. The rest of the rule is
   ui/askcard-off-press-moves.test.tsx; on Admin → Users, e2e/users-fit.spec.ts */
/** the card stands whole on the screen and each answer is what a press at its middle meets */
async function inReach(page: Page) {
  await keepAndGoAreThemselves(page)
  const r = (await page.locator(CARD).boundingBox())!, v = page.viewportSize()!
  expect([r.x >= 0, r.y >= 0, r.x + r.width <= v.width, r.y + r.height <= v.height], `whole on the screen (${JSON.stringify(r)})`).toEqual([true, true, true, true])
  return r
}
/** pressed all over the screen beside the card, whatever stands there: it stays where it was, the keys on its safe answer, and so does all that `up` names */
async function pressesBeside(page: Page, up: string[]) {
  const now = () => page.evaluate(sels => ({
    page: (window as any).CURPAGE, y: scrollY, keys: (document.activeElement as HTMLElement | null)?.dataset.testid, unit: document.querySelector('#sqnMenuBtn')?.getAttribute('aria-label'),
    up: sels.map(s => document.querySelectorAll(s).length), at: (({ left, top }) => [Math.round(left), Math.round(top)])(document.querySelector('[data-testid="discard-card"]')!.getBoundingClientRect()),
  }), up)
  const was = await now(), c = (await page.locator(CARD).boundingBox())!, v = page.viewportSize()!
  expect(was.keys, 'the premise: the keys on Keep editing').toBe('discard-stay')
  expect(was.up.every(n => n > 0), `the premise: all of it up (${was.up})`).toBe(true)
  let pressed = 0
  for (const fy of [0.03, 0.2, 0.4, 0.6, 0.8, 0.97]) for (const fx of [0.05, 0.35, 0.65, 0.95]) {
    const x = v.width * fx, y = v.height * fy
    if (x > c.x - 3 && x < c.x + c.width + 3 && y > c.y - 3 && y < c.y + c.height + 3) continue
    await page.mouse.click(x, y); pressed++
    expect(await page.locator(CARD).count(), `the card after a press at ${Math.round(x)}, ${Math.round(y)}`).toBe(1)
  }
  expect(pressed).toBeGreaterThan(12)
  await page.waitForTimeout(300)
  expect(await now(), 'nothing moved, closed or was pressed').toEqual(was)
}
const keepEditing = async (page: Page) => { await page.locator('[data-testid="discard-stay"]').click(); await expect(page.locator(CARD)).toHaveCount(0) }

test.describe('the question asked from a window dragged low on his iPhone, the slim Changes bar at the screen\'s foot (402 × 874, touch)', () => {
  test.use({ viewport: { width: 402, height: 874 }, hasTouch: true })
  test('it stands clear of the bar, both answers in reach; presses beside it, on the bar too, do nothing', async ({ page }) => {
    await login(page)
    await page.evaluate(() => (window as any).go('inputs'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
    await page.locator('#inGear').click()
    await page.locator('[data-testid="iset-days"]').click()
    await expect(page.locator('[data-testid="win-days"]')).toBeVisible()
    await page.locator('[data-testid="days-wd-0"]').click()
    const win = page.locator('[data-testid="win-every"]')
    await expect(win).toBeVisible()
    await page.locator('[data-testid^="every-cls-"][aria-pressed="false"]').first().click()
    await page.locator('[data-testid="every-until-date"]').click()
    /* Edit Schedule, its changes window hidden to the slim bar (the page's own calls for those presses: the Calendar lies over the top bar here) */
    await page.evaluate(() => (window as any).go('editsched'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'editsched')
    await expect(win, 'the premise: the form goes with him').toBeVisible()
    await page.locator('#histBtn').evaluate(e => (e as HTMLElement).click())
    await page.locator('.chgwin .win-hide').evaluate(e => (e as HTMLElement).click())
    const bar = page.locator('.chgwin.bar')
    await expect(bar).toBeVisible()
    /* dragged down by its title as far as it goes */
    const t = (await win.locator('.win-ttl').boundingBox())!
    await page.mouse.move(t.x + 30, t.y + 8); await page.mouse.down()
    await page.mouse.move(t.x + 30, 860, { steps: 10 }); await page.mouse.up()
    const b = (await bar.boundingBox())!
    await expect.poll(async () => b.y - (await win.boundingBox())!.y, 'the premise: only its title stands above the bar').toBeLessThan(80)
    await page.locator('[data-testid="win-every-x"]').click()
    await page.waitForSelector(CARD)
    expect(await page.locator(`[data-testid="win-every"] ${CARD}`).count(), 'the premise: it hangs in the window').toBe(1)
    const r = await inReach(page)
    expect(r.y + r.height, `its foot 8 clear of the bar (${b.y})`).toBeLessThanOrEqual(b.y - 7.5)
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    await pressesBeside(page, ['[data-testid="win-every"]', '[data-testid="win-days"]', '.chgwin.bar'])
    await keepEditing(page)
    await expect(win, 'Keep editing: the form as it was').toBeVisible()
    await expect(page.locator('[data-testid="every-until-date"]')).toHaveAttribute('aria-pressed', 'true')
  })
})

/* ONE FINGER RESTING ON THE QUESTION, A SECOND TAPPING THE WINDOW BEHIND (a walk, 1 Jan 27): that press is the page's (D3288) and brought the Calendar in front of
   the question; every tap was then one beside it, and only a reload got him out. Chrome's own touch input: two fingers at once */
test.describe('two fingers on his iPhone (402 × 874, touch), the question asked from one of two windows', () => {
  test.use({ viewport: { width: 402, height: 874 }, hasTouch: true })
  test('a second finger on the window behind leaves the question in front, both answers in reach', async ({ page }) => {
    await login(page)
    await page.evaluate(() => (window as any).go('inputs'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
    await page.locator('#inGear').click()
    await page.locator('[data-testid="iset-days"]').click()
    await page.locator('[data-testid="days-wd-0"]').click()
    const win = page.locator('[data-testid="win-every"]')
    await expect(win).toBeVisible()
    await page.locator('[data-testid^="every-cls-"][aria-pressed="false"]').first().click()
    await page.locator('[data-testid="every-until-date"]').click()
    await page.locator('[data-testid="win-every-x"]').click()
    await page.waitForSelector(CARD); await inReach(page)
    const behind = await page.evaluate(() => {
      for (let y = 60; y < innerHeight; y += 6) for (let x = 12; x < innerWidth; x += 12) {
        const t = document.elementFromPoint(x, y)
        if (t?.closest('[data-testid="win-days"]') && !t.closest('button, input, select')) return { x, y }
      }
      return null
    })
    expect(behind, 'the premise: some of the Calendar shows behind').not.toBeNull()
    const c = (await page.locator(CARD).boundingBox())!, one = { x: c.x + 30, y: c.y + 14, id: 1 }, two = { ...behind!, id: 2 }
    const touch = await page.context().newCDPSession(page)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [one] }); await page.waitForTimeout(120)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [one, two] }); await page.waitForTimeout(80)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [one] }); await page.waitForTimeout(80)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(400)
    await inReach(page)
    await keepEditing(page)
    await expect(page.locator('[data-testid="every-until-date"]')).toHaveAttribute('aria-pressed', 'true')
  })
})

/* A LEAVE WAR WINDOW CUTS OFF WHAT REACHES PAST IT, and may be dragged until a strip of it is left: both answers lay under the screen's edge and every tap was one
   beside the question, which does nothing (D4942; a code read, 1 Jan 27) */
test.describe('on his iPhone (402 × 874, touch), the question asked from a Leave War window dragged to the foot', () => {
  test.use({ viewport: { width: 402, height: 874 }, hasTouch: true })
  for (const answer of ['discard-stay', 'discard-go']) test(`both answers are in reach, and ${answer} is heard`, async ({ page }) => {
    await login(page)
    await page.evaluate(() => (window as any).go('leavewar'))
    await page.locator('[data-testid="settings-open"]').tap(); await page.waitForTimeout(700)   // (a window takes no finger's tap in its first half second)
    await page.locator('[data-testid="counter-add"]').tap(); await page.waitForTimeout(700)
    await page.locator('[data-testid="cform-name"]').fill('abc')
    await page.locator('[data-testid="cform-mode-team"]').tap()
    const win = page.locator('[data-testid="counter-form"]'), head = (await win.locator('.bidsheet-hd').boundingBox())!
    const touch = await page.context().newCDPSession(page), x = head.x + 25, y = head.y + 10
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let i = 1; i <= 10; i++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (870 - y) * i / 10 }] })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(async () => (await win.locator('.bidsheet-hd').boundingBox())!.y, 'premise: at the foot').toBeGreaterThan(780)
    await page.waitForTimeout(700)
    await page.locator('[data-testid="cform-close"]').tap()
    await page.waitForSelector(CARD); await page.waitForTimeout(700); await inReach(page)
    await page.locator(`[data-testid="${answer}"]`).tap(); await expect(page.locator(CARD)).toHaveCount(0)
    if (answer === 'discard-go') await expect(win).toHaveCount(0)
    else await expect(page.locator('[data-testid="cform-name"]')).toHaveValue('abc')
  })
})

for (const size of [{ name: 'his iPhone', width: 402, height: 874 }, { name: 'a desktop', width: 1536, height: 864 }]) {
  test(`presses beside the question in the bell's list do nothing, on the list itself too: both stay, then it answers (${size.name})`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height })
    await login(page)
    const iid = await an142Input(page)
    await pick149(page); await users(page); await addPersonTwo(page); await pushLine(page, iid)
    await page.locator('#notifyBell').click()
    await page.locator('[data-testid="bell-line-e2eg12b"]').click()
    await page.waitForSelector(CARD)
    await inReach(page)
    await pressesBeside(page, ['[data-testid="bell-list"]', '#accAddBlock'])
    await keepEditing(page)
    await expect(page.locator('#accAddIni')).toHaveValue('BK')
    expect(await page.locator('#sqnMenuBtn').getAttribute('aria-label'), 'still 149').toMatch(/^Squadron 149 /)
  })

  test(`presses beside the question in the top bar's squadron list do nothing: both stay, then Escape answers (${size.name})`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height })
    await login(page); await users(page); await addPersonTwo(page); await openMenuPress149(page)
    await inReach(page)
    await pressesBeside(page, ['#sqnMenu', '#accAddBlock'])
    await page.keyboard.press('Escape'); await expect(page.locator(CARD)).toHaveCount(0)
    await expect(page.locator('#accAddIni')).toHaveValue('BK')
  })
}

/* RAISED BY THE KEYS OVER AN OPEN WINDOW ([G1-CARD-UNDER-POPUP-KEYS]: it stood behind the window then; what opens last is drawn in front since 22 Dec 26) */
test.describe('the question raised by the keys over an open window', () => {
  const byKeys = async (page: Page, door: string) => {
    await page.locator(door).focus(); await page.keyboard.press('Enter'); await page.waitForSelector(CARD)
  }
  async function inputOne(page: Page) {
    await page.evaluate(() => (window as any).go('inputs'))
    await page.waitForFunction(() => (window as any).CURPAGE === 'inputs')
    await page.locator('#inpCal [data-icday]').nth(10).click({ position: { x: 8, y: 8 } })
    await page.locator('#icPopAdd').click()
    await expect(page.locator('[data-testid="win-inputedit"]')).toBeVisible()
    await page.fill('#inpEditRmk', 'one change')
  }
  test('over the Input window on a desktop: in front, both answers in reach, presses beside it do nothing', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 864 })
    await login(page); await inputOne(page)
    await byKeys(page, '#roleBadge')
    await inReach(page)
    await pressesBeside(page, ['[data-testid="win-inputedit"]'])
    await keepEditing(page)
    await expect(page.locator('#inpEditRmk')).toHaveValue('one change')
  })
  test('over the Input window on his iPhone: in front, both answers in reach, presses beside it do nothing', async ({ page }) => {
    await page.setViewportSize({ width: 402, height: 874 })
    await login(page); await inputOne(page)
    await page.locator('#sqnMenuBtn').focus(); await page.keyboard.press('Enter')
    await byKeys(page, '#sqnMenu .sqm-row[data-unit="u149"]')
    await inReach(page)
    await pressesBeside(page, ['[data-testid="win-inputedit"]', '#sqnMenu'])
    await keepEditing(page)
    await expect(page.locator('#inpEditRmk')).toHaveValue('one change')
  })
  test('over the Calendar and its holiday form on a desktop: in front, both answers in reach, presses beside it do nothing', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 864 })
    await login(page); await calendarHoliday(page)
    await byKeys(page, '#logout')
    await inReach(page)
    await pressesBeside(page, ['[data-testid="win-holiday"]', '[data-testid="win-days"]'])
    await page.keyboard.press('Escape'); await expect(page.locator(CARD)).toHaveCount(0)
    await expect(page.locator('[data-testid="hol-name"]')).toHaveValue('Founders Day')
  })
})

/* THE WINDOW MADE NARROW AND WIDE AGAIN UNDER THE QUESTION (a walk, 1 Jan 27): Admin shows its list of pages alone while it is narrow, and his form came back as
   the newest thing Escape closes, so Escape answered nothing. The Calendar's window stands beside it, which is drawn anew by width too */
test.describe('the window made narrow and wide again under the question: both answers in reach, and Escape is still Keep editing', () => {
  const narrowAndWide = async (page: Page) => {
    await page.waitForSelector(CARD)
    for (const width of [768, 1536]) { await page.setViewportSize({ width, height: 864 }); await page.waitForTimeout(400); await inReach(page) }
    await page.keyboard.press('Escape'); await expect(page.locator(CARD)).toHaveCount(0)
  }
  test('over "Add a person" on Admin → Users, come to with no page of Admin\'s list pressed', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 864 })
    await login(page); await page.evaluate(() => (window as any).go('admin')); await page.waitForSelector('#accList')
    await addPersonTwo(page)
    await page.locator('#topnav [data-page="quals"]').click()
    await page.waitForSelector(CARD); await page.setViewportSize({ width: 768, height: 864 })
    await expect(page.locator('#accAddBlock'), 'the premise: Users goes while it is narrow').toBeHidden()
    await narrowAndWide(page)
    await expect(page.locator('#accAddIni')).toHaveValue('BK')
  })
  test('over the Calendar\'s holiday form', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 864 })
    await login(page); await calendarHoliday(page)
    await page.locator('[data-testid="win-holiday-x"]').click()
    await narrowAndWide(page)
    await expect(page.locator('[data-testid="hol-name"]')).toHaveValue('Founders Day')
  })
})

/* A LEAVE WAR WINDOW'S TITLE HELD BY THE MOUSE (his D4980, 1 Jan 27: ask him before changing): no key brings the question up until he lets go; then it comes up whole, the window left at
   the screen's foot */
test('a Leave War window held by its title: Escape brings no question up; let go at the foot, it does, both answers on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 })
  await login(page)
  await page.evaluate(() => (window as any).go('leavewar'))
  await page.locator('[data-testid="settings-open"]').click()
  await page.locator('[data-testid="counter-add"]').click()
  await page.locator('[data-testid="cform-name"]').fill('abc')
  await page.locator('[data-testid="cform-mode-team"]').click()
  const head = (await page.locator('[data-testid="counter-form"] .bidsheet-hd').boundingBox())!
  const x = head.x + 25, y = head.y + 12
  await page.mouse.move(x, y); await page.mouse.down()
  await page.keyboard.press('Escape')
  const card = page.locator('[data-testid="discard-card"]')
  await page.waitForTimeout(300); await expect(card).toHaveCount(0)
  await page.mouse.move(x, 500, { steps: 5 }); await page.keyboard.press('Escape'); await page.mouse.move(x, 860, { steps: 10 }); await page.mouse.up()
  await page.waitForTimeout(500); await expect(card).toHaveCount(0)
  await page.keyboard.press('Escape'); await expect(card).toBeVisible()
  await expect.poll(async () => (await page.locator('[data-testid="counter-form"] .bidsheet-hd').boundingBox())!.y, 'premise: the window is at the foot').toBeGreaterThan(740)
  for (const answer of ['discard-stay', 'discard-go']) {
    const met = await page.evaluate(s => {
      const el = document.querySelector(`[data-testid="${s}"]`)!, r = el.getBoundingClientRect()
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return { top: Math.round(r.top), foot: innerHeight, itself: !!hit && el.contains(hit) }
    }, answer)
    expect(met.itself, `${answer}: ${JSON.stringify(met)}`).toBe(true)
  }
})
