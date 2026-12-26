import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
const s = await K.open('base', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
await K.adminCat(s, 'Squadron config'); await sleep(600)
say('dt', await vis(s, '#admDutyTpl').count())
await pressAt(s, '#admDutyTpl', 900)
await K.shot(s, 'probe-dtpl')
say('inputs', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#tplModal input, #tplModal button, #tplModal select')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : b.tagName + '.' + b.className) + ' [' + (b.value || b.textContent).replace(/\s+/g, ' ').trim().slice(0, 20) + '] ph=' + (b.placeholder || '') + ' ' + JSON.stringify(b.getBoundingClientRect().toJSON ? [Math.round(b.getBoundingClientRect().x), Math.round(b.getBoundingClientRect().y)] : '')))))
say('band', await page.evaluate(() => document.body.innerText.includes('Not saved')))
await K.done(s); await K.closeAll()
