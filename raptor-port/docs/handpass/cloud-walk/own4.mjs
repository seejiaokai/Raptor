/* fault 3 a second time, in a fresh world: two other names on the day of "Fair" */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
await run([['o15-names', 'P', async k => { const H = h(k); await k.page('inputs'); await k.holidays(); await H.newHol('off', 'Fair', '2026-07-21'); await H.lines('before'); await H.sheet('two', ['2026-07-21,2026-07-21,Visit,Off day,VIS', '2026-07-21,2026-07-21,Fest,Off day,FES']); await k.pic('read') }]])
