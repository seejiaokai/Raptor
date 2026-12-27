// r15-host v1 (chat 435, 16 Dec 26) — the host's route probe for round 15's FULL walk, by real presses on the frozen build:
// world F — Ranger (us/us, member) bids LL on Tue 10 Feb 2026 with the remark "Wedding"; Saber (ad/a) refuses it in its
// window; Ranger opens the day again and the note shows. Over the c299 library, never edited (walk-scripts.md §1, §2).
// Run from raptor-port/: node scripts/handpass/r435/r15-host.mjs --out <folder> --dist <frozen build> [--phone]
import * as L from '../r375/rr-lib.mjs'
const { sleep, say, shot, check, row, press } = L
console.log('r15-host v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
const DAY = '2026-02-10'
const T = id => `[data-testid="${id}"]`
L.lot(`host-${d}`, 'r15-host v1')
const p = await L.profile({ size: phone ? L.PHONE : L.DESK, clock: new Date('2026-01-05T09:00:00+08:00') })
const s = await L.win(p)
await L.signIn(s, 'us')
await L.goTo(s, 'leavewar'); await sleep(1800)
const chip = await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar *')].map(e => e.childElementCount === 0 ? e.textContent.trim() : '').find(t => /^Bidding|open/i.test(t)) || null)
say('  bidding chip:', chip)
const pid = await L.gridPid(s, 'Ranger')
say('  Ranger grid id:', pid)
await press(s, T('month-FEB'), null, 900)
await L.tapCell(s, pid, DAY, `${d}-01-tap`)
const picker = await L.shown(s, T('bid-picker'))
check(`${d}-H1 Ranger's tap on 10 Feb opens the bid window`, picker, { picker })
if (picker) {
  await s.page.locator(T('bid-remarks')).fill('Wedding'); await s.page.locator(T('bid-remarks')).blur(); await sleep(300)
  const doc = await L.shown(s, T('bid-doc-row'))
  say('  document row shown:', doc)
  await press(s, T('bid-LL'), `${d}-02-bid`, 1200)
  if (await L.shown(s, T('bid-LL'))) { say('  picker still up, pressing again'); await press(s, T('bid-LL'), null, 1200) }
}
const c1 = await L.cellText(s, pid, DAY)
check(`${d}-H2 the cell holds Ranger's LL bid`, /LL/.test(c1 || ''), { c1 })
await L.signOut(s)
await L.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1800)
await press(s, T('month-FEB'), null, 900)
await L.tapCell(s, pid, DAY, `${d}-03-admin-tap`)
const ref = await L.shown(s, T('decide-refuse'))
check(`${d}-H3 Saber's window on the bid shows Refuse`, ref, { ref })
if (ref) await press(s, T('decide-refuse'), `${d}-04-refused`, 1000)
if (await L.shown(s, T('bid-cancel'))) await press(s, T('bid-cancel'), null, 700)
const c2 = await L.cellText(s, pid, DAY)
row(`${d}-H4 the cell after the refusal`, 'RECORD', { c2 })
await L.signOut(s)
await L.signIn(s, 'us')
await L.goTo(s, 'leavewar'); await sleep(1800)
await press(s, T('month-FEB'), null, 900)
await L.tapCell(s, pid, DAY, `${d}-05-ranger-again`)
const note = await s.page.evaluate(() => document.querySelector('[data-testid="bid-refused-note"]')?.textContent ?? null)
const words = await s.page.evaluate(() => document.querySelector('[data-testid="bid-refused-words"]')?.textContent ?? null)
check(`${d}-H5 Ranger's window on his refused day shows the note`, !!note, { note, words })
await shot(s, `${d}-06-note`, T('bid-picker'))
await L.finish()
