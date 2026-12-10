import { say, sleep, pressAt, press, K, state } from './wc-lib.mjs'
say('wc-explore7b v1')
const s = await K.open('base'); const { page } = s
await sleep(2500)
await page.fill('#luser', 'newguy'); await page.fill('#lpass', 'zz')
await pressAt(s, '#loginForm button[type=submit]', 1200)
await K.shot(s, 'x7-unknown')
const dump = () => page.evaluate(() => [...document.querySelectorAll('button,a,input,select,textarea')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName[0] + (b.id ? '#' + b.id : '') + '[' + (b.type || '') + ']:' + (b.value || b.textContent.replace(/\s+/g, ' ').trim()).slice(0, 30)))
say('after', JSON.stringify(await dump()), (await page.evaluate(() => document.body.innerText)).slice(0, 400))
await K.done(s); await K.closeAll()
