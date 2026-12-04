import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { go, login } from './app'

/* [PLAN-BANNER-IN-USE] the look banner's rows — his D3272 (4 Dec 26, "should the vertical space be smaller or can they
   fit into 1 row?", then "Yes, every version"), D3224 ("q2 b": the 8 Nov drawing's compact rows, Back, the eye and the
   first words on one row, never Back alone) and D3228 ("E with wording B": version E as drawn — Back, the eye and the
   words one running sentence, the action button at the end of the last line of words where there is room, else on a
   row below at the right; the issued look "Viewing the issued AL1: read-only. It never changes.").

   WHY THIS FILE EXISTS. The unit tests can prove the banner's markup (html.test.ts `bannerSentences`) and nothing about
   how its rows fall: they run without a page. Before D3228 the eye-and-words piece was a flex item beside Back: on Edit
   Schedule's desktop week it sat beside Back with Load on a row of its own (77px), and on a phone Back took a row alone,
   the words the next. Version E (his drawing, `scripts/handpass/br-opts.mjs` CSS "E", PC 64px, iPhone 77px) makes the
   bar one flow of text — Back and the eye inline at its start, the button floated right so it ends the last line where
   it fits. Only a real browser can measure that, so the proof lives here. */

/* his PC's width. Where the words wrap depends on the machine's letters (GitHub's are wider than Windows' — the first
   push failed asking for the whole sentence on Back's row at 1366), so no check asks for more than his rulings fix */
const DESK = { width: 1536, height: 864 }
const PHONE = { width: 402, height: 874 }
const BAR = '#eWeek section.day[data-day="0"] .dprev-bar'

/* publishes Monday, and (pending) leaves an unpublished edit on it, so its Load arms on the first press */
async function lookAtOriginal(page: Page, pending = false) {
  await login(page, 'a')
  await go(page, 'editsched')
  await page.evaluate((pending) => {
    const w = window as any
    const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    w.setDayApproved(0, true)
    if (pending) { w.txtSet('dn:0.0', 'A CHANGE NOT YET PUBLISHED'); w.afterSchedMutate() }
    w.setDayPreview(0, w.dayCurVer(0))
  }, pending)
  await page.waitForSelector(BAR, { state: 'visible' })
}
/* the bar's height and its pieces' boxes: Back, the eye, the first and last sentences' last line, the action button(s) */
const barRows = (page: Page, which = BAR) => page.evaluate((sel) => {
  const bar = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0) as HTMLElement
  const r = (e: Element | null) => { const b = e!.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right } }
  const ss = [...bar.querySelectorAll('.dprev-s')]
  const lastRects = ss[ss.length - 1].getClientRects()
  const lastLine = lastRects[lastRects.length - 1]
  const firstLine = ss[0].getClientRects()[0]
  const act = bar.querySelector('.dprev-acts') || bar.querySelector('[data-restore]')
  const cs = getComputedStyle(bar)
  return {
    h: Math.round(bar.getBoundingClientRect().height),
    innerRight: bar.getBoundingClientRect().right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth),
    back: r(bar.querySelector('[data-golive]')), eye: r(bar.querySelector('.pveye')), act: r(act),
    s1: { top: firstLine.top, bottom: firstLine.bottom, left: firstLine.left },
    last: { top: lastLine.top, bottom: lastLine.bottom, right: lastLine.right },
  }
}, which)
type Rows = Awaited<ReturnType<typeof barRows>>
const mid = (b: { top: number, bottom: number }) => (b.top + b.bottom) / 2
/* Back, the eye and the first words share one row — never Back alone on a row (D3224) */
function backEyeWordsOneRow(m: Rows) {
  expect(Math.abs(mid(m.s1) - mid(m.back)), 'the first words share Back\'s row').toBeLessThan(6)
  expect(m.s1.left, 'to its right').toBeGreaterThan(m.back.right)
  expect(Math.abs(mid(m.eye) - mid(m.back)), 'the eye on Back\'s row too').toBeLessThan(6)
  expect(m.eye.left, 'the eye between Back and the words').toBeGreaterThan(m.back.right)
}
/* the action ends the bar's right side (D3228): at the end of the last line of words where that line leaves it room,
   else on the row below — never at the left, never above the last line, never a row of its own when it would fit */
function actionAtTheRight(m: Rows) {
  expect(Math.abs(m.act.right - m.innerRight), 'the button at the bar\'s right').toBeLessThan(2)
  const room = m.innerRight - m.last.right >= (m.act.right - m.act.left) + 12
  if (room) expect(Math.abs(mid(m.act) - mid(m.last)), 'room after the last line of words: the button ends that line').toBeLessThan(8)
  else expect(m.act.top, 'no room after the last line: the button takes the row below').toBeGreaterThan(m.last.bottom - 4)
}

test.describe('the look banner as version E (his D3224, D3228)', () => {
  test('desktop week: Back, the eye and the first words one row, Load at the right — two rows, as drawn', async ({ page }) => {
    await page.setViewportSize(DESK)
    await lookAtOriginal(page)
    const m = await barRows(page)
    backEyeWordsOneRow(m)
    actionAtTheRight(m)
    expect(m.h, 'two rows, as drawn (64px; 77px when the words hung under the first sentence, three rows ~80)').toBeLessThan(70)
  })
  test('the button ends the last line of words where it fits: a wider bar draws one row', async ({ page }) => {
    await page.setViewportSize(DESK)
    await lookAtOriginal(page)
    /* the day is widened by hand, standing in for a wider screen or a longer day column — the layout, not the page, is
       under test */
    await page.evaluate((sel) => { (document.querySelector(sel) as HTMLElement).style.width = '900px' }, BAR)
    const m = await barRows(page)
    backEyeWordsOneRow(m)
    actionAtTheRight(m)
    expect(Math.abs(mid(m.act) - mid(m.last)), 'Load at the end of the words\' line').toBeLessThan(8)
    expect(m.act.left, 'after the words').toBeGreaterThan(m.last.right)
  })
  test('phone: Back, the eye and the first words one row, Load at the right', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await lookAtOriginal(page)
    const m = await barRows(page)
    backEyeWordsOneRow(m)
    actionAtTheRight(m)
    expect(m.h, 'no taller than the drawing (77px; Back alone on a row before)').toBeLessThan(84)
  })
  test('phone, armed: the confirm pair one group at the right, below or at the end of the words', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await lookAtOriginal(page, true)
    await page.locator(`${BAR} [data-restore]`).click()
    await page.waitForSelector(`${BAR} .dprev-acts`, { state: 'visible' })
    const m = await barRows(page)
    backEyeWordsOneRow(m)
    actionAtTheRight(m)
    const pair = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} .dprev-acts > button`)].map(b => {
      const r = b.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }
    }), BAR)
    expect(pair.length, 'the confirm and Keep editing').toBe(2)
    expect(m.h, 'no taller than the drawing (77px armed)').toBeLessThan(84)
  })
  /* the break tests for the other two pages that draw the banner (the WALK's "one per surface", chat 255) */
  for (const [lab, size] of [['desktop', DESK], ['phone', PHONE]] as const) {
    test(`the Scheduler Board, ${lab}: Back, the eye and the first words one row, Load at the right`, async ({ page }) => {
      await page.setViewportSize(size)
      await lookAtOriginal(page)
      await page.evaluate(() => { const w = window as any; w.setDayPreview(0, null); w.openScheduler(0) })
      await page.waitForSelector('#schedBoard', { state: 'visible' })
      await page.evaluate(() => { const w = window as any; w.setDayPreview(0, w.dayCurVer(0)) })
      await page.waitForSelector('#schedBoard .dprev-bar', { state: 'visible' })
      const m = await barRows(page, '#schedBoard .dprev-bar')
      backEyeWordsOneRow(m)
      actionAtTheRight(m)
    })
  }
  test('View-only Sched, a saved plan: no buttons, the eye level with the first words, one sentence', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await login(page, 'a')
    await go(page, 'viewsched')
    await page.evaluate(() => { const w = window as any; w.draftDup(6); w.afterSchedMutate() })
    const alt = await page.evaluate(() => { const w = window as any; return w.dayDrafts(6).find((t: any) => t.id !== w.curDraftId(6)).id })
    await page.locator('#vWeek select[data-dver="6"]').first().selectOption('d:' + alt)
    const sel = '#vWeek section.day[data-day="6"] .dprev-bar'
    await page.waitForSelector(sel, { state: 'visible' })
    const m = await page.evaluate((sel) => {
      const bar = document.querySelector(sel) as HTMLElement
      const eye = bar.querySelector('.pveye')!.getBoundingClientRect(), s1 = bar.querySelector('.dprev-s')!.getClientRects()[0]
      return { btns: bar.querySelectorAll('button').length, eyeMid: (eye.top + eye.bottom) / 2, s1Mid: (s1.top + s1.bottom) / 2, eyeRight: eye.right, s1Left: s1.left, over: bar.scrollWidth > bar.clientWidth + 1 }
    }, sel)
    expect(m.btns, 'a look only: no buttons').toBe(0)
    expect(Math.abs(m.eyeMid - m.s1Mid), 'the eye level with the first words').toBeLessThan(6)
    expect(m.s1Left, 'the words right after the eye').toBeGreaterThan(m.eyeRight)
    expect(m.over, 'nothing spills sideways').toBe(false)
  })
})
