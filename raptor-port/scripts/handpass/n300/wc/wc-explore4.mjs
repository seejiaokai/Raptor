import { say, sleep, pressAt, press, K, state, fileInput, bellOpen, bellLines } from './wc-lib.mjs'
say('wc-explore4 v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'us9')
say('filed', JSON.stringify(await fileInput(s, { rmk: 'wc osprey leave', day: '14' })))
await K.shot(s, 'x4-osprey-after-add')
await K.signOut(s)
await K.signIn(s, 'ad2')
await bellOpen(s)
say('hunter bell', JSON.stringify(await bellLines(s), null, 1))
await K.shot(s, 'x4-hunter-bell')
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
