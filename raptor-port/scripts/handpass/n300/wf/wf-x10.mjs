import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.users(s)
const before = new Set(await W.btns(s, '#page-admin'))
await W.pressText(s, '^Ace', 900, '#page-admin'); await K.shot(s, 'x10-ace-open')
say('ace open', (await W.btns(s, '#page-admin')).filter(t => !before.has(t)).join(' | ').slice(0, 1500), JSON.stringify((await W.vals(s)).filter(v => !/^searchE|accFind/.test(v))))
await K.adminCat(s, 'Squadrons'); await sleep(700)
const b2 = new Set(await W.btns(s, '#page-admin'))
await W.pressText(s, '^Home base', 900, '#page-admin'); await K.shot(s, 'x10-place-open')
say('place open', (await W.btns(s, '#page-admin')).filter(t => !b2.has(t)).join(' | ').slice(0, 1500), JSON.stringify((await W.vals(s)).filter(v => !/^searchE|accFind/.test(v))))
await K.done(s); await K.closeAll()
