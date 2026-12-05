import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'editsched'); await sleep(2500)
say('days', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#vWeek .day')].map(d => { const r = d.getBoundingClientRect(); return d.id + '|' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + '|' + d.textContent.replace(/\s+/g, ' ').slice(0, 30) }))))
say('signoffs', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('select')].filter(e => /sign|ck|plan/i.test((e.id || '') + e.className + (e.dataset.testid || ''))).map(e => (e.id || '') + '.' + e.className.slice(0, 20) + '@' + Math.round(e.getBoundingClientRect().left) + ',' + Math.round(e.getBoundingClientRect().top)))))
await K.done(s); await K.closeAll()
