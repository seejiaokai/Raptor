import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { go, login } from './app'

/* [PLAN-BANNER-IN-USE] his D3175 (4 Dec 26, "should the vertical space be smaller or can they fit into 1 row?", then
   "Yes, every version") — the look banner's words as sentences, no more rows than they need, its buttons a row of their
   own on a narrow phone.

   WHY THIS FILE EXISTS. The unit tests can prove the banner's markup (html.test.ts `bannerSentences`) and nothing about
   how its rows fall: they run without a page. Chat 249's walk fixed the words squeezed into a thin column between two
   buttons, and in doing so made the eye-and-words piece claim the whole one-line width of its sentences, so on Edit
   Schedule's desktop week (a 552px day) Back, the words and Load each took a row of their own — 92px, taller than the
   65px before, the opposite of his ask (the fresh Opus code read's F1). The piece now flexes from 26em: on the desktop
   it sits beside Back, its second sentence hung under the first, and Load takes the row below (77px); on a phone (and
   the board's narrow column) nothing changes. Only a real browser can measure that, so the proof lives here. */

const DESK = { width: 1366, height: 768 }
const PHONE = { width: 402, height: 874 }

async function lookAtOriginal(page: Page) {
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate(() => {
    const w = window as any
    const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    w.setDayApproved(0, true)
    w.setDayPreview(0, w.dayCurVer(0))
  })
  await page.waitForSelector('#eWeek section.day[data-day="0"] .dprev-bar', { state: 'visible' })
}
/* the bar's height, its pieces' rows, and the eye against the first sentence */
const barRows = (page: Page) => page.evaluate(() => {
  const bar = document.querySelector('#eWeek section.day[data-day="0"] .dprev-bar') as HTMLElement
  const r = (e: Element | null) => e ? e.getBoundingClientRect() : null
  const back = r(bar.querySelector('[data-golive]')), load = r(bar.querySelector('[data-restore]'))
  const eye = r(bar.querySelector('.pveye')), s1 = r(bar.querySelector('.dprev-s'))
  return { h: Math.round(bar.getBoundingClientRect().height), backTop: back!.top, loadTop: load!.top, s1Top: s1!.top, eyeTop: eye!.top, s1Left: s1!.left, backRight: back!.right }
})

test.describe('the look banner keeps to the rows it needs (his D3175)', () => {
  test('desktop week: the words sit beside Back, Load below — two rows, not three', async ({ page }) => {
    await page.setViewportSize(DESK)
    await lookAtOriginal(page)
    const m = await barRows(page)
    expect(Math.abs(m.s1Top - m.backTop), 'the first sentence shares Back\'s row').toBeLessThan(12)
    expect(m.s1Left, 'beside it, to its right').toBeGreaterThan(m.backRight)
    expect(Math.abs(m.eyeTop - m.s1Top), 'the eye level with the first line').toBeLessThan(6)
    expect(m.h, 'no taller than the words need (92px when Back, words and Load each took a row)').toBeLessThan(85)
  })
  test('phone: Back takes its row, the words the next, the eye with them', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await lookAtOriginal(page)
    const m = await barRows(page)
    expect(m.s1Top, 'the words below Back').toBeGreaterThan(m.backTop + 10)
    expect(m.loadTop, 'Load below the words').toBeGreaterThan(m.s1Top + 10)
    expect(Math.abs(m.eyeTop - m.s1Top), 'the eye level with the first line').toBeLessThan(6)
  })
})
