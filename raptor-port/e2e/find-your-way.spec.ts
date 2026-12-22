import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
// @ts-expect-error plain data, shared with the script that writes the page
import { PAGES, ROUTES } from '../scripts/find-your-way/routes.mjs'

/* EVERY ROUTE OF "FIND YOUR WAY" IS PRESSED (his D4372, 23 Dec 26; [FIND-YOUR-WAY]). docs/find-your-way.md tells a new
   agent or a walker where to click; a route that no longer works is worse than none, so each one is pressed here on the
   built app, on a desktop and on a phone, from the sign-in card, through the controls a person has — never window.go.

   A RED ONE: find out why. The change was meant → correct the route in scripts/find-your-way/routes.mjs and write the
   page again (`node scripts/find-your-way/page.mjs`). It was not → the app is what broke; fix the app. */

type Step = { say: string; only?: 'desk' | 'phone'; tap?: string; type?: string; text?: string; pick?: string; option?: string | number }
type Proof = { say: string; see?: string; gone?: string; text?: string }
type Route = { id: string; area: string; task: string; who: 'admin' | 'member'; start: string; steps: Step[]; shows: Proof & { phone?: Proof } }

const SIZES = [
  { size: 'desk', name: 'desktop 1440', use: { viewport: { width: 1440, height: 900 } } },
  { size: 'phone', name: 'phone 402', use: { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true } },
] as const

/* a control drawn twice (a desktop copy and a phone copy) is the copy on screen */
const seen = (page: Page, sel: string) => page.locator(sel).filter({ visible: true }).first()

test('docs/find-your-way.md says what its routes say', () => {
  /* red with the script's own words: a fault in the routes, or a page that is not what they say */
  execFileSync(process.execPath, [join(__dirname, '../scripts/find-your-way/page.mjs'), '--check'], { stdio: 'pipe' })
})

for (const { size, name, use } of SIZES) {
  test.describe(`Find your way — ${name}`, () => {
    test.use(use)
    const press = (page: Page, sel: string) => (size === 'phone' ? seen(page, sel).tap() : seen(page, sel).click())

    for (const r of ROUTES as Route[]) {
      test(`${r.id}: ${r.task}`, async ({ page }) => {
        /* a wrong route fails in seconds, naming its step, rather than at the test's own limit */
        page.setDefaultTimeout(8000)
        await page.goto('/')
        await page.waitForSelector('#luser')
        /* the Leave War's "today" held in the demo's own period, or its days are over and nobody may bid (e2e/app.ts, LW_TODAY) */
        await page.evaluate(() => (window as any).lwSetMemberToday('2026-01-05'))
        if (r.start !== 'signin') {
          await test.step('sign in', async () => {
            await page.fill('#luser', r.who === 'admin' ? 'ad' : 'us')
            await page.fill('#lpass', r.who === 'admin' ? 'a' : 'us')
            await press(page, '#loginForm button[type=submit]')
            await expect(seen(page, '#vWeek .day')).toBeVisible()
          })
          if (r.start !== 'viewsched') await test.step(`open ${PAGES[r.start]}`, async () => {
            if (size === 'phone') await press(page, '#burger')
            await press(page, `${size === 'phone' ? '#drawer' : '#topnav'} [data-page="${r.start}"]`)
            await expect(page.locator(`#page-${r.start}.on`)).toBeVisible()
          })
        }
        const proof: Proof = (size === 'phone' && r.shows.phone) || r.shows
        const shown = page.locator((proof.see ?? proof.gone)!).filter({ visible: true, hasText: proof.text })
        const steps = r.steps.filter(s => !s.only || s.only === size)
        for (const s of steps) {
          /* a proof already true before the last press proves nothing — a route could then pass with its last step broken */
          if (s === steps.at(-1)) await test.step('not so yet', () => (proof.gone ? expect(shown.first()).toBeVisible() : expect(shown).toHaveCount(0)))
          await test.step(s.say, async () => {
            if (s.tap) await press(page, s.tap)
            else if (s.type) await seen(page, s.type).fill(s.text!)
            else if (s.pick) {
              const box = seen(page, s.pick)
              await box.selectOption(typeof s.option === 'number' ? { index: s.option } : { label: s.option! })
            } else throw new Error(`the step "${s.say}" presses nothing`)
          })
        }
        await test.step(`shows: ${proof.say}`, () => (proof.gone ? expect(shown).toHaveCount(0) : expect(shown.first()).toBeVisible()))
      })
    }
  })
}
