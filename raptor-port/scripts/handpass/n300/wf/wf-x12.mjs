import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'inputs'); await sleep(1500)
let base = new Set(await W.btns(s))
await pressAt(s, '[data-testid="in-gear"]', 900); await K.shot(s, 'x12-gear')
say('gear', (await W.btns(s)).filter(t => !base.has(t)).join(' | ').slice(0, 1500), JSON.stringify((await W.vals(s)).filter(v => !/^searchE|inFSearch/.test(v))))
await K.done(s); await K.closeAll()
