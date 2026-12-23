import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'quals'); await sleep(900)
await pressAt(s, '#qEdit', 900); await pressAt(s, '#qEditQuals', 1200)
say('quals edit controls', J(await page.evaluate(() => [...document.querySelectorAll('#page-quals button, #page-quals input, #page-quals select')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().height > 1).map(b => (b.id ? '#' + b.id : b.tagName) + ':' + (b.placeholder || b.textContent.replace(/\s+/g, ' ').trim().slice(0, 18)) + '@' + Math.round(b.getBoundingClientRect().x) + ',' + Math.round(b.getBoundingClientRect().y)).slice(0, 60))))
await K.shot(s, 'we-ex6-quals-editquals')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
