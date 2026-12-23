// a-explore v1 - walker A: prove the world and the route (the form's boxes as drawn) before any scenario
import * as L from './a-lib.mjs'
const { say } = L
const W = await L.world()
const s = await L.mk({ state: W, move: { pid: 'stiff', to: '150' } })
const { page } = s
await L.signIn(s, 'ad', 'a')
say('bar', await L.barSq(s), 'badge', await L.badge(s), 'clock', await L.clockNow(s))
await L.adminCat(s, 'Users')
say('cats', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))))
await L.openAdd(s)
const fields = await page.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select, #accAddBlock button')].map(e => ({ tag: e.tagName, id: e.id, type: e.type, val: e.value, text: e.tagName === 'BUTTON' ? e.textContent.trim() : '', opts: e.tagName === 'SELECT' ? [...e.options].map(o => o.value + ':' + o.textContent.trim()) : undefined, shown: e.getBoundingClientRect().height > 0 })))
say('fields', JSON.stringify(fields))
say('form', JSON.stringify(await L.formNow(s)))
await L.shot(s, 'x-explore-form')
say('find Bandit', JSON.stringify(await L.findUsers(s, 'Bandit')))
say('menu', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#sqnMenu .sqm-row')].map(r => r.textContent.replace(/\s+/g, ' ').trim()))))
say('errs', JSON.stringify(s.errs))
await L.closeAll()
