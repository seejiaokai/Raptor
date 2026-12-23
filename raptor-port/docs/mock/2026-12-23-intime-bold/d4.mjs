/* Picture 4: a published day, one line that went out in AL1 and one changed since. */
import { I, world, setLines, pair, publish, U } from './kit.mjs'
const { finishWalk } = I
const w = await world(false)
try {
  await setLines(w, 'week', 0, 0, ['VL IN TIME 08:45', 'RU IN TIME 09:50', U]); await publish(w)
  await setLines(w, 'week', 0, 0, ['VL IN TIME 09:00', 'RU IN TIME 09:50', U]); await publish(w)
  await setLines(w, 'week', 0, 0, ['VL IN TIME 09:00', 'RU IN TIME 10:00', U])
  await pair(w, 'week', 0, 0, 4, 'desktop')
} catch (e) { console.log('STOPPED', e.message); await I.shot(w, 'stopped-4') }
I.check('errors', w.errors, []); await w.browser.close()
await finishWalk(I.tally())
