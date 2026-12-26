// rr-host v1 (chat 375, 12 Dec 26) — the host's route probe for the D672 row walk, by real taps: Saber places an LL on the
// grid's last man on 9 Feb, scrolls the page to its top, goes to Inputs, presses Undo; then Redo on the war with his row in
// view. Run from raptor-port/: node scripts/handpass/r375/rr-host.mjs --out <folder> --dist <frozen build> [--phone]
import * as L from './rr-lib.mjs'
const { sleep, say, shot, check, row } = L
console.log('rr-host v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
const DAY = '2026-02-09'
L.lot(`host-${d}`, 'rr-host v1')
const s = await L.newRun(phone ? L.PHONE : L.DESK)
await L.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1500)
const ids = await L.rowIds(s)
const pid = ids[ids.length - 1]
say('  rows drawn:', ids.length, 'last:', pid)
await L.placeLL(s, pid, DAY, `${d}-01`)
say('  cell after place:', await L.cellText(s, pid, DAY))
await L.toTop(s); await shot(s, `${d}-02-top`)
const before = await L.rowPlace(s, pid, DAY)
row(`${d}-H0 the last man's row out of view at the page's top`, before.inView ? 'FAIL' : 'PASS', before)
await L.goTo(s, 'inputs'); await sleep(900)
await L.undo(s, `${d}-03-undo`, 1800)
const after = await L.rowPlace(s, pid, DAY)
const page = await L.curPage(s)
check(`${d}-H1 Undo on Inputs: the war forward, his row in view, the LL gone`, page === 'leavewar' && after.inView && !/LL/.test(after.col?.text || ''), { page, ...after })
await sleep(400)
const y0 = (await L.rowPlace(s, pid, DAY)).scrollY
await L.redo(s, `${d}-04-redo`, 1500)
const r = await L.rowPlace(s, pid, DAY)
check(`${d}-H2 Redo with his row in view: nothing moves, the LL back`, Math.abs(r.scrollY - y0) < 2 && /LL/.test(r.col?.text || ''), { y0, ...r })
await L.finish()
