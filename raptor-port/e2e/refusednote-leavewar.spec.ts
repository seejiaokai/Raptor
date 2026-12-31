/* THE BID WINDOWS' NOTE ABOUT A REFUSED BID A LEAVE WOULD REPLACE, IN A REAL BROWSER — round 15 of [LW-UNDO-LANDING-GAPS],
   step 5 (the approved drawing docs/mock/2026-12-15-lw-refused-note/, his D4118). What only a browser can see: the note
   stands on a line of its own directly above the Duration row, and when it comes, goes or changes length NOTHING below it
   moves — the Duration row and the leave button under his finger are in the same place before and after, to the pixel
   (D4185, D2031); the one combined line with a balance below zero takes the note's place, so the leave tapped twice never
   moves (D4112); a window already at its full height scrolls its contents instead of pushing the buttons down (the
   drawing's "Tall window"); the Placed line starts with its leave's box on the words' own line (D4113, D4114, D4119); the
   refused bid's remark and files stand on one quiet line, the paperclip at its right (D4115); the several-people window
   names only the man whose bid goes, his line led by his name (D4116, D4120). Runs in both Leave War projects — his
   iPhone's 402 (a touch screen) and a desktop. The words themselves are the unit tests' (src/leavewar/ui/refusednote.test.tsx). */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { fingerTap, lwRole, openLeaveWar, untickApprove } from './app'

const P = 'slipway'
/* the day the tests stand on: the first day of February on which Drifter and the man on the row under him hold nothing in
   the demo world (found as each test starts) */
let TUE = ''
let OTHER = ''
const T = (id: string) => `[data-testid="${id}"]`
const isPhone = () => test.info().project.name === 'lw-phone'
const press = (l: Locator) => (isPhone() ? fingerTap(l) : l.click())

async function openDay(page: Page, d = TUE, who = P) {
  await page.locator(T('month-FEB')).click()
  const c = page.locator(T(`cell-${who}-${d}`))
  await c.waitFor({ state: 'attached' })
  await c.scrollIntoViewIfNeeded()
  await press(c)
  await expect(page.locator(T('bid-picker'))).toBeVisible()
}
async function closeWindow(page: Page) {
  const s = page.locator(T('bid-picker'))
  if (await s.count()) await press(page.locator(T('bid-cancel')))
  await expect(s).toHaveCount(0)
}
/** a refused bid of `code` on Tuesday, made as an admin does it: placed waiting, then Refuse pressed in its window */
async function refuse(page: Page, code = 'LL', who = P, remark?: string) {
  await page.evaluate(({ p, d, code }) => { if (!(window as any).lwSetCell(p, d, code)) throw new Error('not placed') }, { p: who, d: TUE, code })
  await openDay(page, TUE, who)
  if (remark) {
    await page.locator(T('bid-remarks')).fill(remark)
    await page.locator(T('bid-remarks')).blur()
  }
  await press(page.locator(T('decide-refuse')))
  await closeWindow(page)
}
/** where the parts that must not move stand: the Duration row and one leave button */
const places = (page: Page, sheet: string, dur: string, leave: string) => page.evaluate(({ sheet, dur, leave }) => {
  const r = (el: Element) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(n => Math.round(n * 100) / 100) }
  const s = document.querySelector(`[data-testid="${sheet}"]`)!
  return { dur: r(s.querySelector(`[data-testid="${dur}"]`)!.closest('.bidsheet-row')!), leave: r(s.querySelector(`[data-testid="${leave}"]`)!) }
}, { sheet, dur, leave })
/** the note's line: its words, its colour, and that it is the row directly above the Duration row */
const noteLine = (page: Page, sheet: string, dur: string) => page.evaluate(({ sheet, dur }) => {
  const s = document.querySelector(`[data-testid="${sheet}"]`)!
  const row = s.querySelector(`[data-testid="${dur}"]`)!.closest('.bidsheet-row')!
  const above = row.previousElementSibling as HTMLElement | null
  const note = above?.querySelector('.note.warn') as HTMLElement | null
  if (!above || !note) return null
  const a = above.getBoundingClientRect(), d = row.getBoundingClientRect(), n = note.getBoundingClientRect()
  return { text: note.textContent, colour: getComputedStyle(note).color, aboveDuration: a.bottom <= d.top + 0.5, ownLine: n.width >= a.width - 1, warns: s.querySelectorAll('.note.warn').length }
}, { sheet, dur })

test.beforeEach(async ({ page }) => {
  await openLeaveWar(page)
  await lwRole(page, 'admin')
  /* the phone project is an iPhone 13 (390 wide): his iPhone is 402 */
  const v = page.viewportSize()
  if (v && v.width < 500) await page.setViewportSize({ width: 402, height: 874 })
  await page.locator(T('month-FEB')).click()
  await page.locator(T(`cell-${P}-2026-02-10`)).waitFor({ state: 'attached' })
  const free = await page.evaluate(p => {
    let n = document.querySelector(`[data-testid="row-${p}"]`)!.nextElementSibling
    while (n && !/^row-/.test(n.getAttribute('data-testid') ?? '')) n = n.nextElementSibling
    const other = n!.getAttribute('data-testid')!.slice(4)
    for (let d = 2; d <= 27; d++) {
      const day = `2026-02-${String(d).padStart(2, '0')}`
      const cells = [p, other].map(id => document.querySelector(`[data-testid="cell-${id}-${day}"]`))
      if (cells.every(c => c && !c.textContent!.trim())) return { day, other }
    }
    return null
  }, P)
  expect(free, 'a free day for both rows in February').toBeTruthy()
  TUE = free!.day; OTHER = free!.other
})

test('D4185, D2031 — the note stands on its own amber line directly above Duration; when it changes length, goes and comes back, the Duration row and the leave button stay where they were (0 px)', async ({ page }) => {
  await refuse(page, 'LL*')
  await openDay(page)
  /* Whole day is lit: the note is there */
  await expect(page.locator(T('portion-full'))).toHaveAttribute('aria-pressed', 'true')
  const first = await noteLine(page, 'bid-picker', 'portion-full')
  expect(first).toMatchObject({ text: "Placing leave replaces Drifter's refused LL (PM)", aboveDuration: true, ownLine: true, warns: 1, colour: 'rgb(242, 200, 121)' })
  const at = await places(page, 'bid-picker', 'portion-full', 'bid-LL')
  /* AM lit: the free half — the note goes, and nothing below it moves */
  await press(page.locator(T('portion-am')))
  await expect(page.locator(T('bid-refused-note'))).toHaveCount(0)
  expect(await places(page, 'bid-picker', 'portion-full', 'bid-LL')).toEqual(at)
  /* PM: it comes back, in other words */
  await press(page.locator(T('portion-pm')))
  await expect(page.locator(T('bid-refused-note'))).toHaveText("Placing PM leave replaces Drifter's refused LL (PM)")
  expect(await places(page, 'bid-picker', 'portion-full', 'bid-LL')).toEqual(at)
  await press(page.locator(T('portion-full')))
  await expect(page.locator(T('bid-refused-note'))).toHaveText("Placing leave replaces Drifter's refused LL (PM)")
  expect(await places(page, 'bid-picker', 'portion-full', 'bid-LL')).toEqual(at)
  /* a member's words, the same line */
  await lwRole(page, 'member')
  await expect(page.locator(T('bid-refused-note'))).toHaveText("A new bid replaces Drifter's refused LL (PM)")
  expect((await places(page, 'bid-picker', 'portion-full', 'bid-LL')).leave).toEqual(at.leave)
})

/* GitHub's narrower letters can fit both messages on two lines even at 320.
   Try the real widths first, then give just the words less room at 320.
   Measure hidden copies so the first change of Duration is the tap we check. */
async function fitNote(page: Page, longer: string) {
  const row = page.locator(T('bid-refnote-row'))
  await row.waitFor()
  for (let width = 402; width >= 320; width--) {
    await page.setViewportSize({ width, height: 874 })
    const inset = await row.evaluate((el, { longer, narrow }) => {
      const copy = el.cloneNode(true) as HTMLElement
      const box = el.getBoundingClientRect()
      Object.assign(copy.style, { position: 'fixed', visibility: 'hidden', width: box.width + 'px', top: '0' })
      const note = copy.querySelector<HTMLElement>('.note')!
      const shorter = note.textContent
      el.after(copy)
      try {
        for (let pad = 0; pad <= (narrow ? box.width / 2 : 0); pad++) {
          note.style.paddingRight = pad + 'px'
          note.textContent = shorter
          const before = copy.getBoundingClientRect().height
          note.textContent = longer
          if (copy.getBoundingClientRect().height > before + 4) return pad
        }
        return null
      } finally {
        copy.remove()
      }
    }, { longer, narrow: width === 320 })
    if (inset !== null) {
      if (inset) await page.addStyleTag({ content: '.bp-refnote .note { padding-right: ' + inset + 'px }' })
      return
    }
  }
  throw new Error('The AM note never gained a line, even with half the text space at 320 px.')
}

test('D4185 — a note that gains a line on a phone still moves nothing below it', async ({ page }) => {
  await refuse(page, 'LL', P, 'Wedding')
  await openDay(page)
  const longer = "Placing AM leave replaces Drifter's refused LL for the whole day. Its remarks won't carry over."
  if (isPhone()) await fitNote(page, longer)
  const at = await places(page, 'bid-picker', 'portion-full', 'bid-LL')
  await expect(page.locator(T('bid-refused-note'))).toHaveText("Placing leave replaces Drifter's refused LL. Its remarks won't carry over.")
  const one = (await page.locator(T('bid-refnote-row')).boundingBox())!.height
  await press(page.locator(T('portion-am')))
  await expect(page.locator(T('bid-refused-note'))).toHaveText(longer)
  if (isPhone()) expect((await page.locator(T('bid-refnote-row')).boundingBox())!.height).toBeGreaterThan(one + 4)
  expect(await places(page, 'bid-picker', 'portion-full', 'bid-LL')).toEqual(at)
})

test('D4112, D2994 — below zero: one amber line in the note\'s place; the leave tapped does not move between its two taps, and the second tap does both', async ({ page }) => {
  await refuse(page)
  await page.evaluate(p => (window as any).lwTypeBalance(p, 'CL', 0), P)
  await openDay(page)
  await untickApprove(page, 'bid')
  const at = await places(page, 'bid-picker', 'portion-full', 'bid-CL')
  await press(page.locator(T('bid-CL')))
  const line = await noteLine(page, 'bid-picker', 'portion-full')
  expect(line).toMatchObject({ text: 'That takes Drifter to −1 CL and replaces his refused LL. Tap CL again to go ahead.', aboveDuration: true, warns: 1 })
  expect(await places(page, 'bid-picker', 'portion-full', 'bid-CL')).toEqual(at)
  await press(page.locator(T('bid-CL')))
  await expect(page.locator(T('bid-picker'))).toHaveCount(0)
  await expect(page.locator(T(`cell-${P}-${TUE}`))).toContainText('CL')
  await expect(page.locator(T(`cell-${P}-${TUE}`))).not.toContainText('LL')
})

test('D4113, D4114, D4119, D4115 — the Placed line starts with its leave\'s box and half on the words\' own line; the refused bid\'s remark stands on one quiet line under it, the boxes below empty', async ({ page }) => {
  await refuse(page, 'LL*', P, 'Wedding')
  await openDay(page)
  const line = page.locator(`${T('bid-placed')} ${T('bid-placed-line')}`)
  await expect(line).toHaveText(/^LL \(PM\) · Placed \S+ · .* · Refused \S+ ·/)
  const geo = await line.evaluate(el => {
    const box = el.querySelector('.leg-box')!.getBoundingClientRect()
    const row = el.closest('[data-testid="bid-placed"]')!
    const quiet = row.querySelector('[data-testid="bid-refused-words"]')!.getBoundingClientRect()
    const text = row.querySelector('.bp-refwords-text')!.getBoundingClientRect()
    const first = document.createRange(); first.selectNodeContents(el)
    const lines = [...first.getClientRects()]
    const rowBox = row.getBoundingClientRect()
    return {
      /* the box is the line's first thing, and sits inside the first line of words (never a taller line of its own) */
      boxFirst: box.left <= Math.min(...lines.map(l => l.left)) + 0.5,
      boxOnLine: box.top + box.height / 2 > lines[0]!.top && box.top + box.height / 2 < lines[0]!.top + Math.max(lines[0]!.height, box.height),
      quietUnder: quiet.top >= el.getBoundingClientRect().bottom - 0.5,
      quietFullWidth: Math.abs(quiet.left - rowBox.left) < 1 && Math.abs(quiet.right - rowBox.right) < 1,
      textLeft: Math.abs(text.left - quiet.left) < 1,
    }
  })
  expect(geo).toEqual({ boxFirst: true, boxOnLine: true, quietUnder: true, quietFullWidth: true, textLeft: true })
  await expect(page.locator(T('bid-refused-words'))).toHaveText('Refused bid’s remarks: “Wedding”')
  await expect(page.locator(T('bid-remarks'))).toHaveValue('')
  await expect(page.locator(`${T('bid-doc-row')} .docchip`)).toHaveCount(0)
})

test('D4185 — a window already at its full height on a phone: the note appearing scrolls the contents up inside it, the Duration row and the leave buttons unmoved', async ({ page }) => {
  test.skip(!isPhone(), 'a phone\'s full-height window')
  await page.setViewportSize({ width: 402, height: 780 })
  /* his iPhone's browser does not hold a scrolled box's contents still by itself, as this one does ("scroll anchoring"):
     switched off here, so what is measured is the app's own keeping (ui/keepbelow.ts) */
  await page.addStyleTag({ content: '.bidsheet, .bidsheet * { overflow-anchor: none !important }' })
  await refuse(page, '*LL')
  await openDay(page)
  await press(page.locator(T('portion-pm')))
  await expect(page.locator(T('bid-refused-note'))).toHaveCount(0)
  await press(page.locator(T('span-range')))
  const sheet = page.locator(T('bid-picker'))
  /* With narrower letters even 780 can leave room to grow. At each height
     scroll to the foot as he would, before the tap that brings the note back. */
  let full
  for (let height = 780; height >= 402; height--) {
    await page.setViewportSize({ width: 402, height })
    const measured = await sheet.evaluate(s => {
      s.scrollTop = s.scrollHeight
      const head = s.querySelector('.bidsheet-hd')!.getBoundingClientRect(), dur = s.querySelector('.bp-dur')!.getBoundingClientRect()
      return { over: s.scrollHeight - s.clientHeight, top: s.scrollTop, height: s.getBoundingClientRect().height, durClear: dur.top >= head.bottom - 0.5 }
    })
    if (measured.over > 0 && measured.durClear) {
      full = measured
      break
    }
  }
  if (!full) throw new Error('No phone height from 780 to 402 px made the window scroll with Duration clear of the heading.')
  expect(full.over, 'the window is at its full height, its contents scrolling inside it').toBeGreaterThan(0)
  expect(full.durClear, 'the Duration row is in view under the window\'s heading').toBe(true)
  const at = await places(page, 'bid-picker', 'portion-full', 'bid-LL')
  await press(page.locator(T('portion-full')))
  await expect(page.locator(T('bid-refused-note'))).toHaveText("Placing leave replaces Drifter's refused LL (AM)")
  expect(await places(page, 'bid-picker', 'portion-full', 'bid-LL')).toEqual(at)
  const after = await sheet.evaluate(s => ({ top: s.scrollTop, height: s.getBoundingClientRect().height }))
  expect(after.height).toBeCloseTo(full.height, 0)
  expect(after.top, 'the contents went up by the note\'s height').toBeGreaterThan(full.top + 10)
  /* …and when it goes again they come back down: still nothing below it moves */
  await press(page.locator(T('portion-pm')))
  await expect(page.locator(T('bid-refused-note'))).toHaveCount(0)
  expect(await places(page, 'bid-picker', 'portion-full', 'bid-LL')).toEqual(at)
})

test('D4116, D4120 — the several-people window: only the man whose refused bid goes is named, his line led by his name; the note above Duration, nothing below it moved by a Duration that takes it away', async ({ page }) => {
  await refuse(page, 'LL*')
  /* the man on the next row down: picked with him, holding nothing */
  const other = OTHER
  const mid = async (l: Locator) => { const b = (await l.boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
  const a = await mid(page.locator(T(`cell-${P}-${TUE}`))), b = await mid(page.locator(T(`cell-${other}-${TUE}`)))
  if (isPhone()) {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] })
    await page.waitForTimeout(260)   // past the hold that arms a pick
    for (let i = 1; i <= 6; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + ((b.x - a.x) * i) / 6, y: a.y + ((b.y - a.y) * i) / 6 }] })
      await page.waitForTimeout(20)
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await cdp.detach()
  } else {
    await page.mouse.move(a.x, a.y)
    await page.mouse.down()
    await page.mouse.move(a.x + 2, a.y + 6)
    await page.mouse.move(b.x, b.y, { steps: 6 })
    await page.mouse.up()
  }
  const sheet = page.locator(T('select-sheet'))
  await expect(sheet).toBeVisible()
  const line = await noteLine(page, 'select-sheet', 'sel-portion-full')
  expect(line).toMatchObject({ text: "Placing leave replaces Drifter's refused LL (PM)", aboveDuration: true, ownLine: true, warns: 1 })
  const lines = sheet.locator(`${T('sel-placed')} ${T('bid-placed-line')}`)
  await expect(lines).toHaveCount(1)
  await expect(lines).toHaveText(/^Drifter · LL \(PM\) · Placed \S+ · .* · Refused \S+ ·/)
  const at = await places(page, 'select-sheet', 'sel-portion-full', 'sel-LL')
  await press(page.locator(T('sel-portion-am')))
  await expect(page.locator(T('sel-refused-note'))).toHaveCount(0)
  expect(await places(page, 'select-sheet', 'sel-portion-full', 'sel-LL')).toEqual(at)
  await press(page.locator(T('sel-portion-full')))
  await expect(page.locator(T('sel-refused-note'))).toHaveCount(1)
  expect(await places(page, 'select-sheet', 'sel-portion-full', 'sel-LL')).toEqual(at)
})
