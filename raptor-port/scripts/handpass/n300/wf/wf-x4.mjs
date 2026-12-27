import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'leavewar'); await sleep(2500)
const base = new Set(await W.btns(s))
const L = async (n) => say(n, (await W.btns(s)).filter(t => !base.has(t)).join(' | ').slice(0, 1200))
await pressAt(s, '[data-testid="open-chip"]', 900); await K.shot(s, 'x4-openchip'); await L('open-chip'); say('vals', JSON.stringify(await W.vals(s)))
await page.keyboard.press('Escape'); await sleep(500)
await pressAt(s, '[data-testid="settings-open"]', 900)
await W.pressText(s, '^Events', 900); await K.shot(s, 'x4-events'); await L('events')
await K.done(s); await K.closeAll()
