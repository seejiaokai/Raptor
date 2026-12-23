// The drawing check's part list for the bold time in a wave's In-time lines (D4423; the drawings he said yes to on 23 Dec 26:
// docs/mock/2026-12-23-intime-bold/, drawn by kit.mjs on the build of 8088690588): Edit Schedule on a desktop and on his
// iPhone (WebKit), the Scheduler Board with two times in a line and two that are no time, and a published day.
// A line drawn plain has no bold to measure, so the words' place and width stand for it here; that nothing else is bold is
// seen by the pictures, compared dot for dot (record.mjs, and the drawing scripts run again on the build).
// SINCE D4460 (23 Dec 26) the formations are bold with their time, which the drawings of record do not show: on the build a time's bold
// is found by what it says (`markTimes`), never by its place among the bolds. The words after a bold name stand a little further right.
// Record (from raptor-port/, PORT from `node scripts/gatelock.mjs port`, the scripts' own pictures to a scratch folder):
//   HP_URL=http://localhost:PORT WALK_PORT=PORT HP_SHOTS=<scratch> DRAWCHECK_ORIGIN=http://localhost:PORT DRAWCHECK_DIST=<the drawn build> \
//     DRAWCHECK_SPEC=scripts/drawcheck/specs/sched-intime-bold.mjs DRAWCHECK_APPROVED=docs/mock/2026-12-23-intime-bold DRAWCHECK_DRAWN_ON='8088690588' \
//     node --import ./scripts/drawcheck/record.mjs docs/mock/2026-12-23-intime-bold/d123.mjs   … and d4.mjs
// Check a build:  node scripts/drawcheck/check.mjs scripts/drawcheck/specs/sched-intime-bold.mjs --dist <build> --out <folder>
import { fileURLToPath } from 'node:url'
import * as I from '../../handpass/ith-lib.mjs'
import { setLines, place, A, B, U, publish } from '../../../docs/mock/2026-12-23-intime-bold/kit.mjs'

const AT = '../../../docs/mock/2026-12-23-intime-bold/', SCRIPT = n => 'docs/mock/2026-12-23-intime-bold/' + n
async function open(page, { origin, phone }) {
  await page.goto(origin + '/'); await I.calm(page); await I.LIB.login(page, 'a')
  return { page, phone }
}
/* the bolds that hold a time, marked in the page once it stands as it will be measured */
const markTimes = page => page.evaluate(() => { for (const b of document.querySelectorAll('.itline b')) if (/\d:\d\d/.test(b.textContent)) b.setAttribute('data-bold-time', '') })
const plain = (surf, lines) => async (page, o) => { const w = await open(page, o); await setLines(w, surf, 0, 0, lines); await place(w, surf, 0, 0); await markTimes(page) }
const published = async (page, o) => {
  const w = await open(page, o)
  await setLines(w, 'week', 0, 0, ['VL IN TIME 08:45', 'RU IN TIME 09:50', U]); await publish(w)
  await setLines(w, 'week', 0, 0, ['VL IN TIME 09:00', 'RU IN TIME 09:50', U]); await publish(w)
  await setLines(w, 'week', 0, 0, ['VL IN TIME 09:00', 'RU IN TIME 10:00', U]); await place(w, 'week', 0, 0); await markTimes(page)
}
const WORDS = ['words-place', 'colour', 'letters', 'text']
const parts = (root, bolds) => {
  const blk = `${root} .intimes[data-intimes="0|0"]`, same = (name, label, sel, nth, check, rel, build = sel) => ({ name, label, draw: { sel, nth }, build: { sel: build, nth }, check, rel })
  return [same('lines', 'the In-time lines', blk, 0, ['size', 'fill']),
    ...[0, 1, 2].map(i => same('line' + (i + 1), `line ${i + 1}`, blk + ' .itline', i, ['place', 'size', ...WORDS], 'lines')),
    ...bolds.map((n, i) => same('bold' + n, `line ${n}'s bold time`, blk + ' .itline b', i, ['place', 'size', ...WORDS], 'line' + n, blk + ' .itline b[data-bold-time]'))]
}
export default {
  name: 'The time the app uses is bold (D4423)',
  slug: 'sched-intime-bold',
  origin: 'http://localhost:4528',
  records: fileURLToPath(new URL(AT + 'drawcheck/', import.meta.url)),
  states: [
    { id: 'week-desk', title: 'Edit Schedule, desktop', drawing: { script: SCRIPT('d123.mjs'), shot: '1-proposed-desktop' }, reach: plain('week', A), parts: parts('#eWeek', [1, 2, 3]) },
    { id: 'week-phone', title: 'Edit Schedule, iPhone (WebKit)', phone: true, engine: 'webkit', drawing: { script: SCRIPT('d123.mjs'), shot: '2-proposed-phone' }, reach: plain('week', A), parts: parts('#eWeek', [1, 2, 3]) },
    { id: 'board-desk', title: 'The Scheduler Board: two times in a line, and two that are none', drawing: { script: SCRIPT('d123.mjs'), shot: '3-proposed-desktop' }, reach: plain('board', B), parts: parts('#schedBoard', [1]) },
    { id: 'published-desk', title: 'A published day: AL1\'s yellow, the waiting change\'s orange', drawing: { script: SCRIPT('d4.mjs'), shot: '4-proposed-desktop' }, reach: published, parts: parts('#eWeek', [1, 2, 3]) },
  ],
  accepted: [],
}
