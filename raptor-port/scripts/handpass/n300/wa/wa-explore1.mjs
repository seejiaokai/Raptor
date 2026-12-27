import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'editsched'); await sleep(1000)
const btns = await page.evaluate(() => [...document.querySelectorAll('button,a,[role=button]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).slice(0, 150))
say('btns', JSON.stringify(btns))
say('page', await K.curPage(s))
await K.shot(s, 'x-edit')
await K.done(s); await K.closeAll()
