import { say, sleep, pressAt, press, K, state, fileInput, openInputsList, bellOpen, bellInfo } from './wc-lib.mjs'
say('wc-explore11 v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
const r = await fileInput(s, { rmk: 'wc W18 oil', day: '12', type: 'Training', months: 5 })
say('filed', JSON.stringify(r))
await K.shot(s, 'x11-after-add')
say('visible buttons', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.top > 100 && r.top < 900 && r.left > 300 }).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).filter(Boolean).slice(0, 40))))
await bellOpen(s); say('bell', JSON.stringify(await bellInfo(s)))
await K.shot(s, 'x11-bell')
await K.done(s); await K.closeAll()
