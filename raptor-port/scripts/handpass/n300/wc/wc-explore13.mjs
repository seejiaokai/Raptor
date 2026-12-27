import { say, sleep, pressAt, press, K, state } from './wc-lib.mjs'
say('wc-explore13 v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.pick(s, 149); await sleep(800)
await K.go(s, 'leavewar'); await sleep(4000)
await K.shot(s, 'x13-lw')
say('state', JSON.stringify(await state(s)))
say('btns', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-leavewar button, [data-testid] button, button[data-testid]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid ? '@' + b.dataset.testid : '') + ':' + (b.getAttribute('aria-label') || b.textContent.replace(/\s+/g, ' ').trim()).slice(0, 30)).slice(0, 80))))
await K.done(s); await K.closeAll()
