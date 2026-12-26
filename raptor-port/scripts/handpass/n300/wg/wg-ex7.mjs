import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await W.makeChartEdit(s)
await W.shot(s, 'ex7-1')
// A: pick on the Tracker page itself
await W.pick(s, 149); await sleep(1200)
await W.shot(s, 'ex7-2-pick-on-tracker')
say('question', JSON.stringify(await W.qBox(s)))
await W.state(s, 'A')
await W.done(s); await W.closeAll()
