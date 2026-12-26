/* THE LONG-NAME WARNING HANGS UNDER ITS BOX AND MOVES NOTHING BESIDE IT (U4's fix round 1 — walker E's finding 1 of
   U4's walk, older than U4; his standing layout lesson 23b: a pair of fields stands on one line, its heads level).
   Kestrel's "+ Add a person" and Give access's New person: a callsign longer than 14 letters ("Walkverylongname") shows
   "A callsign or name is at most 14 letters — use a short form" under the Callsign/Name box. The two fields of a pair
   lined up at their foot (.adm-2col), so the warning, wrapping to two lines, dropped the Initials box beside it 34px
   (desktop 1536 at 125%, measured by the walker). The same style sheet already lines a pair up at its head for the Role
   box's grey note (postout.css); the field holding the warning does the same. Measured in a real browser — jsdom has no
   layout: with the warning showing, the Callsign/Name and Initials boxes' tops are equal, and so are their labels'. */
import { expect, test, type Page } from '@playwright/test'
import { login } from './app'

const LONG = 'Walkverylongname'

async function users(page: Page) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  const cat = page.locator('#page-admin .adm-cat', { hasText: 'Users' }).first()
  if (await cat.isVisible()) await cat.click()
  await page.waitForSelector('#accList')
}
/* a request waiting, so Give access has one to open (the sign-up card, as geometry.spec's "New person fields fit") */
async function askToJoin(page: Page) {
  await page.goto('/'); await page.waitForSelector('#luser')
  await page.fill('#luser', 'novafit@mail'); await page.fill('#lpass', 'x')
  await page.click('#loginForm button[type=submit]'); await page.waitForSelector('#accessRequest')
  await page.selectOption('#accSqn', { label: '142' })
  await page.fill('#accCs', 'Novafit'); await page.selectOption('#accSeat', 'RCP'); await page.selectOption('#accCat', 'C')
  await page.click('#accSend'); await page.waitForSelector('#accessWaiting')
  await page.click('#accOut'); await page.waitForSelector('#luser')
}
/* the pair's two boxes and their two labels, top edges, with the warning's own height (its lines) */
const pair = (page: Page, idp: string) => page.evaluate(p => {
  const top = (sel: string) => document.querySelector<HTMLElement>(sel)!.getBoundingClientRect().top
  const warn = document.querySelector<HTMLElement>(`#${p}CsLong`)
  return {
    cs: top(`#${p}Cs`), ini: top(`#${p}Ini`),
    csHead: top(`label[for="${p}Cs"]`), iniHead: top(`label[for="${p}Ini"]`),
    warn: warn ? Math.round(warn.getBoundingClientRect().height) : 0,
  }
}, idp)
const level = async (page: Page, idp: string, what: string) => {
  const m = await pair(page, idp)
  expect(m.warn, `${what}: the warning shows`).toBeGreaterThan(0)
  expect(Math.abs(m.cs - m.ini), `${what}: the Callsign/Name and Initials boxes' tops (${m.cs} and ${m.ini})`).toBeLessThanOrEqual(0.5)
  expect(Math.abs(m.csHead - m.iniHead), `${what}: their labels' tops (${m.csHead} and ${m.iniHead})`).toBeLessThanOrEqual(0.5)
}

for (const [w, h, dpr, tag] of [[1536, 864, 1.25, 'desktop, 1536 at 125%'], [402, 874, 1, 'phone, 402']] as const) {
  test.describe(tag, () => {
    test.use({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })
    test(`lesson 23b: with the long-name warning showing, "+ Add a person"'s and Give access's Callsign/Name and Initials stand on one line, heads level (${tag})`, async ({ page }) => {
      await askToJoin(page)
      await login(page)
      await users(page)
      /* "+ Add a person" */
      await page.click('#accAddOpen')
      await page.fill('#accAddCs', LONG)
      await page.waitForSelector('#accAddCsLong')
      await level(page, 'accAdd', '+ Add a person')
      await page.click('#accAddCancel')
      /* Give access → New person (the request's callsign nobody holds: it opens on New person) */
      await page.click('#admWaiting [data-approve]'); await page.waitForSelector('[data-approving]')
      expect(await page.getAttribute('#apvModeNew', 'aria-pressed')).toBe('true')
      await page.fill('#apvCs', LONG)
      await page.waitForSelector('#apvCsLong')
      await level(page, 'apv', 'Give access')
    })
  })
}
