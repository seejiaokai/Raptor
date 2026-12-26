import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
const nav = await page.evaluate(() => [...document.querySelectorAll('#topnav a')].map(a => a.dataset.page + ':' + a.textContent.trim()))
say('nav', nav.join(' | '))
await K.go(s, 'leavewar'); await sleep(2500)
await K.shot(s, 'x1-lw')
const btns = await page.evaluate(() => [...document.querySelectorAll('button,[role=button]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid ? '[' + b.dataset.testid + '] ' : '') + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
say('btns', btns.join(' | '))
say(await page.evaluate(() => window.CURPAGE))
await K.done(s); await K.closeAll()
