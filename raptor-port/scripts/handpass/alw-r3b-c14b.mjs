/* r3b C14 part b (desktop): look back at AL1 through the plans menu; the board's OIL Earn view; member us/us; print preview. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-c14b v1')
const DAY = 1
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, DAY); await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const before = (await B.inpButtons(p)).map(x => x.id)
await A.fileRequest(p, '2026-07-14', 'OL')
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const id = (await B.inpButtons(p)).filter(x => !before.includes(x.id))[0].id
const sel = `#eWeek [data-inpedit="${id}"]`
await p.locator(sel).first().click(); await L.wait(p, 600)
await p.locator('#inpEditRmk').click(); await p.keyboard.type('chg'); await p.locator('#inpEditSave').click(); await L.wait(p, 900)
const kk = async () => p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first().getAttribute('data-txt')
const k1 = await kk(); await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k1}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
L.log('AL1', await L.publishAL(p, DAY))
const k2 = await kk(); await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k2}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
L.log('AL2', await L.publishAL(p, DAY))
const k3 = await kk(); await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k3}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
L.log('keys', k1, k2, k3, await L.dayState(p, DAY))
const rd = async t => L.log(t, JSON.stringify({ k1: (await B.read(p, `#eWeek .txed[data-txt="${k1}"]`)), k2: (await B.read(p, `#eWeek .txed[data-txt="${k2}"]`)), req: (await B.copies(p, id)).map(c => [c.aln, c.alc, c.alo, c.line, c.style]) }))
await rd('now (live working)')
/* the plans menu */
await L.weekDay(p, DAY)
await p.locator(`#eWeek button[data-planmenu="${DAY}"]`).first().click(); await L.wait(p, 700)
L.log('menu items', await p.evaluate(() => [...document.querySelectorAll('[data-planpick], [data-plan], [data-pm], .planmenu *, #planMenu *')].filter(e => e.getBoundingClientRect().width > 0 && e.children.length === 0).map(e => e.tagName + '|' + e.textContent.trim().slice(0, 40) + '|' + [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name + '=' + a.value).join(',')).slice(0, 30)))
await L.pic(p, 'c14-plans-menu')
await b.close()
