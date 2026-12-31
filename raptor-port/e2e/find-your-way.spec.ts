import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { fingerTap, gridAtRest, slowMachine } from './app'
// @ts-expect-error plain data, shared with the script that writes the page
import { PAGES, ROUTES } from '../scripts/find-your-way/routes.mjs'

/* EVERY ROUTE OF "FIND YOUR WAY" IS PRESSED (his D4372, 23 Dec 26; [FIND-YOUR-WAY]). docs/find-your-way.md tells a new
   agent or a walker where to click; a route that no longer works is worse than none, so each one is pressed here on the
   built app, on a desktop and on a phone, from the sign-in card, through the controls a person has — never window.go.

   A RED ONE: find out why. The change was meant → correct the route in scripts/find-your-way/routes.mjs and write the
   page again (`node scripts/find-your-way/page.mjs`). It was not → the app is what broke; fix the app. */

type Step = { say: string; only?: 'desk' | 'phone'; tap?: string; type?: string; text?: string; pick?: string; option?: string | number; rest?: string; stood?: boolean }
type One = { see?: string; gone?: string; text?: string; chosen?: string }
type Proof = One & { say: string; also?: One[] }
type Route = { id: string; area: string; task: string; who: 'admin' | 'member'; start: string; after?: string; steps: Step[]; shows: Proof & { phone?: Proof } }

/* THE DATE IS HELD, or a route passes in one month and fails in the next: the Inputs pages open on today, the Leave War on
   today's period. A day in the demo's own year, away from its July records and from a month's or a year's end. The page
   says so to its reader (page.mjs, "The date"). The clock runs on from there. */
const NOW = new Date('2026-12-09T09:00:00')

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
    const press = (page: Page, sel: string) => (size === 'phone' ? fingerTap(seen(page, sel)) : seen(page, sel).click())

    async function doStep(page: Page, s: Step) {
      if (s.tap) await press(page, s.tap)
      else if (s.type) await seen(page, s.type).fill(s.text!)
      else if (s.pick) await seen(page, s.pick).selectOption(typeof s.option === 'number' ? { index: s.option } : { label: s.option! })
      else throw new Error(`the step "${s.say}" presses nothing`)
      /* a month jump on the Leave War is still correcting itself after the press; a day pressed then can be the wrong one */
      if (s.rest) await gridAtRest(page, s.rest)
      /* Approvals just opened: its lines decide once they have stood their split second (D4796, D4036; leavewar/ui/apprmotion.ts) */
      if (s.stood) await page.waitForTimeout(700)
    }

    /* what the screen says for one proof, waited for; `not` asks the opposite, for the moment before the last step */
    async function holds(page: Page, p: One, not = false, timeout = 10000) {
      if (p.chosen) {
        const read = expect.poll(() => page.locator(p.see!).filter({ visible: true }).evaluateAll(els => els.map(e => { const b = e as HTMLSelectElement; return b.options[b.selectedIndex]?.text ?? '' })), { timeout })
        return not ? read.not.toContain(p.chosen) : read.toContain(p.chosen)
      }
      const shown = page.locator((p.see ?? p.gone)!).filter({ visible: true, hasText: p.text })
      return !!p.gone === not ? expect(shown.first()).toBeVisible({ timeout }) : expect(shown).toHaveCount(0, { timeout })
    }

    for (const r of ROUTES as Route[]) {
      test(`${r.id}: ${r.task}`, async ({ page }) => {
        /* the waits below may add up past Playwright's own 30 seconds on a slow machine, with nothing wrong */
        test.setTimeout(90_000)
        const errors: string[] = []
        page.on('pageerror', e => errors.push(e.message))
        await page.clock.install({ time: NOW })
        await page.goto('/')
        await slowMachine(page)
        await page.waitForSelector('#luser')
        /* a wrong route fails in seconds, naming its step, rather than at the test's own limit; the first load, the
           sign-in and a page's first opening are given longer */
        page.setDefaultTimeout(10000)
        if (r.start !== 'signin') {
          await test.step('sign in', async () => {
            await page.fill('#luser', r.who === 'admin' ? 'ad' : 'us')
            await page.fill('#lpass', r.who === 'admin' ? 'a' : 'us')
            await press(page, '#loginForm button[type=submit]')
            await expect(seen(page, '#vWeek .day')).toBeVisible({ timeout: 20000 })
          })
          if (r.start !== 'viewsched') await test.step(`open ${PAGES[r.start]}`, async () => {
            if (size === 'phone') await press(page, '#burger')
            await press(page, `${size === 'phone' ? '#drawer' : '#topnav'} [data-page="${r.start}"]`)
            await expect(page.locator(`#page-${r.start}.on`)).toBeVisible({ timeout: 20000 })
            if (r.start === 'tracker') await page.waitForSelector('#flowSvg .ball', { timeout: 20000 })
          })
        }
        const mine = (steps: Step[]) => steps.filter(s => !s.only || s.only === size)
        if (r.after) await test.step(`first: ${r.after}`, async () => {
          for (const s of mine((ROUTES as Route[]).find(x => x.id === r.after)!.steps)) await doStep(page, s)
        })
        const proof: Proof = (size === 'phone' && r.shows.phone) || r.shows
        const steps = mine(r.steps)
        for (const s of steps) {
          /* a proof already true before the last press proves nothing — a route could then pass with its last step broken */
          if (s === steps.at(-1)) await test.step('not so yet', () => holds(page, proof, true))
          await test.step(s.say, () => doStep(page, s))
        }
        await test.step(`shows: ${proof.say}`, async () => {
          await holds(page, proof, false, r.start === 'signin' ? 20000 : 10000)   // the first page takes longer, as in 'sign in' above
          for (const p of proof.also ?? []) await holds(page, p)
        })
        expect(errors, 'the app raised no error on the way').toEqual([])
      })
    }
  })
}
