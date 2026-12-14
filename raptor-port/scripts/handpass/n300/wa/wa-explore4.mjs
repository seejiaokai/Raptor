import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, markText, pressText, state, allText } from './wa-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'editsched'); await sleep(1000)
say('duty', JSON.stringify(await allText(s, 'duty|template|plan')))
await pressText(s, 'Templates', 0)
await pressText(s, 'Manage templates', 0, 900)
await K.shot(s, 'x-manage2')
say('state', JSON.stringify(await state(s)))
say('after', JSON.stringify(await allText(s, 'template|time|start')))
await K.done(s); await K.closeAll()
