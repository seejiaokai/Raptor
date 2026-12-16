// The drawing check's part list for the Leave War bid windows' note about a refused bid a leave would replace — round 15
// of [LW-UNDO-LANDING-GAPS], step 5 (his D4111–D4116, D4119, D4120; the drawing approved by D4118).
// Drawn by docs/mock/2026-12-15-lw-refused-note/ — r5/current.mjs (the one-day window's pictures, `now-<case>-<look>-<size>`),
// r6/capture.mjs and r9/capture.mjs (the several-people window) — by changing the page of a build of the app as it stood
// BEFORE this step (the drawing's commit is kept at f41291f6de).
//
// NO RECORD OF THE DRAWING WAS MADE WITH THIS LIST (16 Dec 26, the step-5 build). The drawing's scripts open a build kept in
// another chat's own folder on D (`D:/raptor-work/409/build`), load Playwright from another checkout and attach a file from
// a third chat's folder — none of them in the project — and they draw the phone in WebKit; the step's work order kept those
// folders closed to its builder. So `check.mjs` reports every state NO DRAWING RECORD (red, as it must), and the build was
// compared with the approved pictures by eye, its own pictures taken at the drawing's sizes by this list's `reach`
// (`check.mjs … --explore '.bidsheet'`). To record it later (from raptor-port/, a build of f41291f6de at <build>):
//   DRAWCHECK_SPEC=scripts/drawcheck/specs/lw-refused-note.mjs DRAWCHECK_DIST=<build> C379_BUILD=<build> \
//     DRAWCHECK_APPROVED=docs/mock/2026-12-15-lw-refused-note/r5 DRAWCHECK_DRAWN_ON='claude/… at f41291f6de' \
//     node --import ./scripts/drawcheck/record.mjs docs/mock/2026-12-15-lw-refused-note/r5/current.mjs <scratch>
// — the drawing selectors below (`draw`) name the nodes the drawing script added (`data-draw409`) as read from that
// script; they are UNPROVED until a record is made, and are to be corrected then.
// Check a build:  node scripts/drawcheck/check.mjs scripts/drawcheck/specs/lw-refused-note.mjs --dist dist --out <folder>
//
// THE WORLD (the drawing's own, r5/current.mjs): the demo world, the clock held at 2026-01-05T01:15Z (09:15 in Singapore),
// the war's today 5 Jan 26; Ranger (`bane`, signs in us/us) bids LL on Tue 10 Feb 26 and Saber (ad/a) refuses it in the
// day's own window; Piston is `pump`, Cinch `snap`. Each state is reached through the app's own doors: the bid by a tap on
// the leave button, the refusal by Refuse, the balance on the Balances page's own writer (the localhost bridge).
import { fileURLToPath } from 'node:url'

const TUE = '2026-02-10', MON = '2026-02-09', WED = '2026-02-11', R = 'bane'
const T = id => `[data-testid="${id}"]`
const tap = (page, phone, sel) => (phone ? page.locator(sel).first().tap() : page.locator(sel).first().click())

async function sign(page, origin, phone, admin) {
  await page.clock.setFixedTime(new Date('2026-01-05T01:15:00Z'))
  await page.goto(origin + '/')
  await page.locator('#luser').waitFor()
  await page.evaluate(() => window.lwSetMemberToday('2026-01-05'))
  await page.fill('#luser', admin ? 'ad' : 'us'); await page.fill('#lpass', admin ? 'a' : 'us')
  await tap(page, phone, '#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.evaluate(() => { window.lwSetMemberToday('2026-01-05'); window.go('leavewar') })
  await page.waitForSelector(T(`row-${R}`), { timeout: 20000 })
  await page.waitForTimeout(800)
  await tap(page, phone, T('month-FEB'))
  await page.waitForSelector(T(`cell-${R}-${TUE}`), { state: 'attached' })
  await page.waitForTimeout(600)
}
async function openDay(page, phone, who = R, date = TUE) {
  const c = page.locator(T(`cell-${who}-${date}`))
  await c.scrollIntoViewIfNeeded()
  await tap(page, phone, T(`cell-${who}-${date}`))
  await page.waitForSelector(T('bid-picker'))
  await page.waitForTimeout(500)
}
async function closeDay(page, phone) {
  if (await page.locator(T('bid-picker')).count()) await tap(page, phone, T('bid-cancel'))
  await page.waitForSelector(T('bid-picker'), { state: 'detached' })
}
/** Ranger bids `code` on `days` (a remark where given), Saber refuses it; ends signed in as `admin` says */
async function world(page, origin, phone, { code = 'LL', days = [TUE], who = R, remark, admin = false, more } = {}) {
  await sign(page, origin, phone, who !== R)
  const placed = await page.evaluate(({ who, days, code }) => days.every(d => window.lwSetCell(who, d, code)), { who, days, code })
  if (!placed) return 'the bid could not be placed'
  if (remark) {
    await openDay(page, phone, who)
    await page.locator(T('bid-remarks')).fill(remark)
    await page.locator(T('bid-remarks')).blur()
    /* …and its paper, through the window's own Document button (a one-pixel picture stands in for the drawing's invitation) */
    await page.locator(`${T('bid-picker')} input[type=file]`).first().setInputFiles({ name: 'wedding-invite.png', mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') })
    await page.waitForTimeout(400)
    await closeDay(page, phone)
  }
  await sign(page, origin, phone, true)
  await openDay(page, phone, who)
  await tap(page, phone, T('decide-refuse'))
  await page.waitForTimeout(300)
  await closeDay(page, phone)
  if (more) { const why = await more(); if (typeof why === 'string') return why }
  if (!admin) await sign(page, origin, phone, false)
}
/** the several-people window over `from` … `to` on Tuesday: the rows must stand one under the other on the grid */
async function pickPeople(page, phone, from, to) {
  const mid = async id => { const b = await page.locator(T(`cell-${id}-${TUE}`)).boundingBox(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
  const a = await mid(from), b = await mid(to)
  if (!a || !b) return 'the two rows are not both on screen'
  if (phone) {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] })
    await page.waitForTimeout(260)
    for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + ((b.x - a.x) * i) / 6, y: a.y + ((b.y - a.y) * i) / 6 }] }); await page.waitForTimeout(20) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await cdp.detach()
  } else {
    await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 2, a.y + 6)
    await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.up()
  }
  await page.waitForSelector(T('select-sheet'), { timeout: 4000 })
  await page.waitForTimeout(500)
}

const P = (name, label, draw, build, check, more = {}) => ({ name, label, draw, build, check, ...more })
const SHEET = '.bidsheet'
const dayParts = (note = T('bid-refused-note')) => [
  P('window', 'the bid window', SHEET, SHEET, ['place', 'size', 'fill', 'edge']),
  P('placed', 'the Placed / Refused line, led by its leave', `${SHEET} [data-draw409=named]`, `${SHEET} ${T('bid-placed-line')}`, ['place', 'size', 'text', 'colour'], { rel: 'window' }),
  P('rmk', 'the Remarks · till · Document row', `${SHEET} [data-draw409=draft], ${SHEET} ${T('bid-rmk-row')}`, `${SHEET} ${T('bid-rmk-row')}`, ['place', 'size'], { rel: 'window' }),
  P('note', 'the note, directly above Duration', `${SHEET} .note.warn`, `${SHEET} ${note}`, ['place', 'size', 'text', 'colour'], { rel: 'window' }),
  P('dur', 'the Duration row', `${SHEET} .bp-dur`, `${SHEET} .bp-dur`, ['place', 'size'], { rel: 'window' }),
  P('ll', 'the LL button', `${SHEET} ${T('bid-LL')}`, `${SHEET} ${T('bid-LL')}`, ['place', 'size', 'fill', 'edge'], { rel: 'window' }),
]
const quietPart = P('quiet', 'the refused bid’s remark and files, read only', `${SHEET} [data-draw409=old]`, `${SHEET} ${T('bid-refused-words')}`, ['place', 'size', 'text', 'colour'], { rel: 'window' })
const groupParts = [
  P('window', 'the several-people window', SHEET, SHEET, ['place', 'size', 'fill', 'edge']),
  P('placed', 'the refused bid’s line, the name first', `${SHEET} [data-draw409=named]`, `${SHEET} ${T('bid-placed-line')}`, ['place', 'size', 'text', 'colour'], { rel: 'window' }),
  P('note', 'the note, directly above Duration', `${SHEET} .note.warn`, `${SHEET} .note.warn`, ['place', 'size', 'text', 'colour'], { rel: 'window' }),
  P('dur', 'the Duration row', `${SHEET} .bp-dur`, `${SHEET} .bp-dur`, ['place', 'size'], { rel: 'window' }),
  P('ll', 'the LL button', `${SHEET} ${T('sel-LL')}`, `${SHEET} ${T('sel-LL')}`, ['place', 'size', 'fill', 'edge'], { rel: 'window' }),
]

const both = (id, title, script, shot, reach, parts) => [true, false].map(phone => ({
  id: `${id}-${phone ? 'phone' : 'desk'}`, title: `${title}, ${phone ? 'his iPhone' : 'desktop'}`, phone,
  drawing: { script, shot: `${shot}-${phone ? 'phone' : 'desktop'}` },
  reach: (page, { origin }) => reach(page, origin, phone), parts,
}))
const R5 = 'docs/mock/2026-12-15-lw-refused-note/r5/current.mjs'
const R9 = 'docs/mock/2026-12-15-lw-refused-note/r9/capture.mjs'

export default {
  name: 'Leave War — the note about a refused bid',
  slug: 'lw-refused-note',
  records: fileURLToPath(new URL('../../../docs/mock/2026-12-15-lw-refused-note/drawcheck/', import.meta.url)),
  states: [
    ...both('open', 'A member on his refused LL, Whole day', R5, 'now-open-standard', async (page, origin, phone) => {
      const why = await world(page, origin, phone); if (why) return why
      await openDay(page, phone)
    }, dayParts()),
    ...both('morning', 'A member, AM lit over a refused whole day', R5, 'now-morning-standard', async (page, origin, phone) => {
      const why = await world(page, origin, phone); if (why) return why
      await openDay(page, phone); await tap(page, phone, T('portion-am')); await page.waitForTimeout(300)
    }, dayParts()),
    ...both('admin', 'An admin on Ranger’s refused LL', R5, 'now-admin-standard', async (page, origin, phone) => {
      const why = await world(page, origin, phone, { admin: true }); if (why) return why
      await openDay(page, phone)
    }, dayParts()),
    ...both('document', 'A refused LL with a remark: the quiet line, the boxes empty', R5, 'now-document-one', async (page, origin, phone) => {
      const why = await world(page, origin, phone, { remark: 'Wedding' }); if (why) return why
      await openDay(page, phone)
    }, [...dayParts(), quietPart]),
    ...both('all', 'A refused leave of three days, All 3 days', R5, 'now-all-standard', async (page, origin, phone) => {
      const why = await world(page, origin, phone, { days: [MON, TUE, WED] }); if (why) return why
      await openDay(page, phone)
    }, dayParts()),
    ...both('balance', 'Below zero and a refused bid: the one combined line', R5, 'now-balance-A', async (page, origin, phone) => {
      const why = await world(page, origin, phone, { more: () => page.evaluate(p => (window.lwTypeBalance(p, 'CL', 0) ? null : 'the CL balance could not be typed'), R) }); if (why) return why
      await openDay(page, phone); await tap(page, phone, T('bid-CL')); await page.waitForTimeout(300)
    }, dayParts(T('span-note'))),
    {
      id: 'tall-phone', title: 'A window at its full height: the note scrolls the contents up, his iPhone', phone: true,
      drawing: { script: R5, shot: 'now-tall-full-phone' },
      async reach(page, { origin }) {
        const why = await world(page, origin, true); if (why) return why
        await openDay(page, true); await tap(page, true, T('span-range')); await page.waitForTimeout(400)
        await page.locator(T('bid-LL')).scrollIntoViewIfNeeded()
      },
      parts: dayParts(),
    },
    ...both('pair', 'Two people picked, one refused bid', R9, 'now-pair', async (page, origin, phone) => {
      const why = await world(page, origin, phone, { admin: true }); if (why) return why
      return pickPeople(page, phone, 'pump', R)
    }, groupParts),
  ],
}
