/* Pictures 1 to 3: Edit Schedule on a desktop and on a phone, and the Scheduler Board. */
import { I, world, setLines, pair, A, B } from './kit.mjs'
const { finishWalk } = I
for (const phone of [false, true]) {
  if (process.env.SIZE && (process.env.SIZE === 'phone') !== phone) continue
  const w = await world(phone), size = phone ? 'phone' : 'desktop'
  try {
    await setLines(w, 'week', 0, 0, A); await pair(w, 'week', 0, 0, phone ? 2 : 1, size)
    if (!phone) { await setLines(w, 'board', 0, 0, B); await pair(w, 'board', 0, 0, 3, size) }
  } catch (e) { console.log('STOPPED', e.message); await I.shot(w, 'stopped-' + size) }
  I.check(size + ' errors', w.errors, []); await w.browser.close()
}
await finishWalk(I.tally())
