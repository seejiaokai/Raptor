import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
const s = await K.open('base', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
say('page', await K.curPage(s))
say('nav', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#topnav a')].map(a => a.dataset.page + ':' + a.textContent.trim()))))
await K.go(s, 'editsched'); await sleep(800)
say('btns', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button,summary,a')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).filter(t => /templ|duty|plan/i.test(t)))))
await K.shot(s, 'probe-es')
await K.done(s); await K.closeAll()
