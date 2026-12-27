/* The name badge where he can only look — the bell section's BL3 (his D2628 C7 as narrowed by D2655 D10), in a real
   browser (jsdom has no cascade to speak of): on a squadron he only views, "HUNTER · VIEW ONLY" is plain words, never a
   button — so it must not LOOK pressable either: no pointing hand and no edge drawn on hover. The walk of 5 Dec 26
   (chat A283, walker C, W30 / F-S36) found the stylesheet's general button rules (`.abtn`, `.abtn:hover`, later in the
   sheet at the same weight) winning over the badge's own: the pointer hand and a grey edge on hover. A member's own
   "RANGER · MEMBER" label, inert as ever, the same.
   Which element Shell draws on which squadron is held by `src/ui/msq-s3-badge-sign.test.tsx` (a span with
   `abtn rolechip viewonly` where he only views). The demo grants no View of another squadron on its own week, so the
   view-only case here is that same span, drawn in the top bar beside the real badge with the classes Shell gives it —
   the cascade it meets is the real one. */
import { expect, test, type Page } from '@playwright/test'

async function signIn(page: Page, u: string, p: string) {
  await page.goto('/')
  await page.fill('#luser', u)
  await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(400)
}
const read = (page: Page, sel: string) => page.evaluate(s => { const e = document.querySelector(s) as HTMLElement; const c = getComputedStyle(e); return { tag: e.tagName, cursor: c.cursor, edge: c.borderTopColor } }, sel)
async function restAndHover(page: Page, sel: string) {
  await page.mouse.move(5, 400)
  await page.waitForTimeout(150)
  const rest = await read(page, sel)
  await page.locator(sel).hover()
  await page.waitForTimeout(250)
  const hover = await read(page, sel)
  return { rest, hover }
}

test.describe('the name badge where he can only look (BL3)', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1536, height: 864 }) })

  test('"HUNTER · VIEW ONLY" never looks pressable: no pointing hand, no edge on hover', async ({ page }) => {
    await signIn(page, 'ad', 'a')
    await page.evaluate(() => {
      const real = document.getElementById('roleBadge')!
      const s = document.createElement('span')
      s.id = 'voBadge'
      s.className = 'abtn rolechip viewonly'
      s.textContent = 'Hunter · View only'
      real.parentElement!.insertBefore(s, real)
    })
    const { rest, hover } = await restAndHover(page, '#voBadge')
    expect(rest.cursor, 'no pointing hand at rest').toBe('default')
    expect(hover.cursor, 'no pointing hand under the mouse').toBe('default')
    expect(hover.edge, 'no edge drawn under the mouse').toBe(rest.edge)
  })

  test('where he may switch, the badge is still a button with its pointing hand', async ({ page }) => {
    await signIn(page, 'ad', 'a')
    const { rest } = await restAndHover(page, '#roleBadge')
    expect(rest.tag).toBe('BUTTON')
    expect(rest.cursor).toBe('pointer')
  })

  /* One badge, one set of letters (the drawing check of 5 Dec 26, chat A283 walker C, e8-d-badge-r): the badge is a
     <button> where he may switch and a <span> where he only views or is a member, and the browser gives a button the
     app's button font list ("Inter Tight", sans-serif) but a span the page's ("Inter Tight", system-ui, sans-serif) —
     so on his iPhone "HUNTER · ADMIN" drew in one typeface and "HUNTER · VIEW ONLY" in another, 8px narrower than its
     drawing on the PC. Whatever the element, the badge's letters are the button's. */
  test('the badge keeps one set of letters, button or span (Admin, View only, Member)', async ({ page }) => {
    await signIn(page, 'ad', 'a')
    await page.evaluate(() => {
      const real = document.getElementById('roleBadge')!
      const s = document.createElement('span')
      s.id = 'voBadge'
      s.className = 'abtn rolechip viewonly'
      s.textContent = 'Hunter · View only'
      real.parentElement!.insertBefore(s, real)
    })
    const font = (sel: string) => page.evaluate(s => getComputedStyle(document.querySelector(s) as HTMLElement).fontFamily, sel)
    const admin = await font('#roleBadge')
    expect(await font('#voBadge'), 'View only takes the Admin badge\'s letters').toBe(admin)
    await signIn(page, 'us', 'us')
    expect(await font('#roleBadge'), 'a member\'s label takes the Admin badge\'s letters').toBe(admin)
  })

  test('a member\'s own label, inert, does not look pressable either', async ({ page }) => {
    await signIn(page, 'us', 'us')
    const { rest, hover } = await restAndHover(page, '#roleBadge')
    expect(rest.tag).toBe('SPAN')
    expect(rest.cursor).toBe('default')
    expect(hover.cursor).toBe('default')
    expect(hover.edge).toBe(rest.edge)
  })
})
