import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'tracker'); await sleep(3000)
await K.shot(s, 'ex1-tracker')
const b = await page.evaluate(() => [...document.querySelectorAll('button,a,[role=tab],select')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).slice(0, 80))
say('btns', JSON.stringify(b))
say('page', await K.curPage(s))
await K.done(s); await K.closeAll()
