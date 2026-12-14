import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'leavewar'); await sleep(2500)
await pressAt(s, '[data-testid="settings-open"]', 900)
await W.pressText(s, '^Events', 900)
await pressAt(s, '[data-testid="events-presets"]', 900); await K.shot(s, 'x9-presets')
say('presets', (await W.btns(s)).filter(t => /^\[(pre|ev)|INPUT/.test(t) || /preset|Save|Done|Add|Cancel/i.test(t)).join(' | ').slice(0, 1500))
say('tids', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && /pre|type|evt/i.test(e.dataset.testid) && !/^(req|fly|avail|cell|person|war-day|od-|head-)/.test(e.dataset.testid)).map(e => e.dataset.testid + (e.value !== undefined && e.tagName === 'INPUT' ? '=' + e.value : '')))))
await K.done(s); await K.closeAll()
