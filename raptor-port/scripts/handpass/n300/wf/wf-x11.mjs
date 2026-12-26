import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'leavewar'); await sleep(2300)
await pressAt(s, '[data-testid="settings-open"]', 900); await W.pressText(s, '^Calendar', 900)
let base = new Set(await W.btns(s))
const L = async (n) => say(n, (await W.btns(s)).filter(t => !base.has(t)).join(' | ').slice(0, 1400), '| vals', JSON.stringify((await W.vals(s)).filter(v => !/^searchE/.test(v))))
await W.pressText(s, '^\\+ Add', 900); await K.shot(s, 'x11-add'); await L('add holiday')
say('tids', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && /hol|cal|day|every|dc|until/i.test(e.dataset.testid) && !/^(req|fly|avail|cell|person|war-day|od-|head-)/.test(e.dataset.testid)).map(e => e.dataset.testid).slice(0, 60))))
await K.done(s); await K.closeAll()
