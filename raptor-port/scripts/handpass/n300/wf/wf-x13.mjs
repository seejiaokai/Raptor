import * as P from '../kr-p-lib.mjs'
const { say, sleep, tapAt } = P
const s = await P.open('base'); const { page } = s
await P.signIn(s, 'ad')
await P.go(s, 'leavewar'); await sleep(2500); await tapAt(s, '[data-testid="settings-open"]', null, 900)
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^Calendar/.test(b.textContent.trim())); b.setAttribute('data-wf', 'cal') }); await tapAt(s, '[data-wf="cal"]', null, 900)
say('tids', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && /days|win|hol|every/i.test(e.dataset.testid)).map(e => e.dataset.testid + ':' + e.tagName + ':' + e.textContent.trim().slice(0, 8)).slice(0, 40))))
say('btns', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim().slice(0, 14)).slice(0, 60))))
await P.done(s); await P.closeAll()
