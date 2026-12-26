import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'leavewar'); await sleep(2500)
await pressAt(s, '[data-testid="settings-open"]', 900)
await K.shot(s, 'x2-settings')
say('settings btns', (await W.btns(s)).slice(0, 400).filter(t => !/^\[(person|month|manning|fly)/.test(t)).join(' | '))
await K.done(s); await K.closeAll()
