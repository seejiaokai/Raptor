// p-probe v1 - re-walker P: proves the route (world, Saber on the phone, Users, the add form's boxes, Quals' opener)
// before any scenario relies on it. Pictures to the scratch folder, never the evidence folder.
import { resolve } from 'node:path'
process.env.RP_OUT = resolve(process.cwd(), '.tmp/n219-p/probe')
const L = await import('./p-lib.mjs')
const { say, J } = L
say('p-probe v1')
const W = await L.world()
const s = await L.mk({ state: W }); s.id = 'probe'
await L.signIn(s, 'ad', 'a')
say('bar', await L.barSq(s), 'badge', await L.badge(s), 'tabs', J(await L.navTabs(s)))
await L.adminCat(s, 'Users')
say('waiting rows', J(await s.page.evaluate(() => [...document.querySelectorAll('.acc-row.req')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 80)))))
const f = await L.openAdd(s)
say('form', J(f))
say('fields', J(await s.page.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select, #accAddBlock button, #accAddBlock [id]')].map(e => ({ tag: e.tagName, id: e.id, type: e.type, txt: (e.innerText || '').slice(0, 30), opts: e.options ? [...e.options].map(o => o.value + ':' + o.textContent.trim()).slice(0, 8) : undefined, vis: e.getBoundingClientRect().height > 0 })))))
await L.shot(s, 'form')
await L.go(s, 'quals')
say('quals', J(await s.page.evaluate(() => ({ toggle: !!document.querySelector('#qAddToggle'), rows: [...document.querySelectorAll('#page-quals [data-pid], #page-quals tr')].length, sample: (document.querySelector('#page-quals')?.innerText || '').replace(/\s+/g, ' ').slice(0, 300) }))))
await L.shot(s, 'quals')
await s.ctx.close(); await L.closeAll()
