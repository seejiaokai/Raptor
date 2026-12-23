import { say, sleep, pressAt, press, K, state, fileInput, declareHoliday, bellOpen, bellInfo } from './wc-lib.mjs'
say('wc-explore12 v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'us')
say('ranger inputs filed', JSON.stringify(await fileInput(s, { rmk: 'wc W18 own', day: '9', type: 'Training', months: 5 })))
await K.signOut(s); await K.signIn(s, 'ad')
await declareHoliday(s, '2026-12-09', 'WC142HOL')
await K.signOut(s); await K.signIn(s, 'us')
await bellOpen(s); say('ranger bell', JSON.stringify(await bellInfo(s)))
await K.shot(s, 'x12-ranger-bell')
say('state', JSON.stringify(await state(s)))
await K.done(s); await K.closeAll()
