import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, allText } from './we-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
const btns = (scope) => page.evaluate(scope => [...document.querySelectorAll(scope + ' button, ' + scope + ' [role=button]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + (b.dataset.testid ? '@' + b.dataset.testid : '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 22)).slice(0, 45), scope)
await K.go(s, 'quals'); await sleep(800)
say('QUALS', JSON.stringify(await btns('#page-quals')))
await K.shot(s, 'we-ex-quals')
await K.go(s, 'logic'); await sleep(800)
say('LOGIC', JSON.stringify(await btns('#page-logic')).slice(0, 700))
await K.go(s, 'tracker'); await sleep(4000)
say('TRACKER', JSON.stringify(await btns('#page-tracker')))
await K.shot(s, 'we-ex-tracker')
await K.go(s, 'leavewar'); await sleep(4000)
say('LW', JSON.stringify(await btns('#page-leavewar')).slice(0, 1200))
await K.shot(s, 'we-ex-lw')
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
