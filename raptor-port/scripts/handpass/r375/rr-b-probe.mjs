// rr-b-probe v1 (walker B) - list the war's test ids on the phone, to find the tabs, date heading, panels
import * as L from './rr-b-lib.mjs'
const { sleep, say } = L
console.log('rr-b-probe v1')
L.lot('probe', 'rr-b-probe v1')
const s = await L.newRun(L.PHONE)
await L.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1500)
const ids = await s.page.evaluate(() => [...new Set([...document.querySelectorAll('[data-testid]')].map(e => e.dataset.testid.replace(/\d{4}-\d\d-\d\d/, 'ISO').replace(/-[a-z0-9]{6,}$/, '-ID')))].filter(t => !/^(cell|row|person)-/.test(t)))
say(JSON.stringify(ids))
say(JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button, #page-leavewar [role=tab]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.testid || e.id || '') + '|' + e.textContent.trim().slice(0, 20) + '|' + Math.round(e.getBoundingClientRect().top)).slice(0, 60))))
// date heading
say(JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar [data-testid*="date"], #page-leavewar [data-testid*="head"], #page-leavewar [data-testid*="day"]')].slice(0, 10).map(e => e.dataset.testid))))
await L.finish()
