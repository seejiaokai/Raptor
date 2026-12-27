import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
say('wc-explore1 v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
const info = await page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE,
  btns: [...document.querySelectorAll('button,a')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().top < 80).map(b => (b.id ? '#' + b.id : b.tagName) + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)) }))
say(JSON.stringify(info))
const bell = await page.evaluate(() => [...document.querySelectorAll('[id*=ell],[class*=ell]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '.' + b.className).slice(0, 15))
say(JSON.stringify(bell))
await K.done(s); await K.closeAll()
