/* r3b C14 part a (desktop Chromium): AL1 (request change + emptying), AL2 unrelated, one edit waiting; then read View-only Sched + probe the version chips. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-c14a v1')
const DAY = 1
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
L.log('publish', await L.publishDay(p, DAY))
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const before = (await B.inpButtons(p)).map(x => x.id)
L.log('file', await A.fileRequest(p, '2026-07-14', 'OL'))
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const id = (await B.inpButtons(p)).filter(x => !before.includes(x.id))[0].id
const sel = `#eWeek [data-inpedit="${id}"]`
await p.locator(sel).first().click(); await L.wait(p, 600)
await p.locator('#inpEditRmk').click(); await p.keyboard.type('chg'); await p.locator('#inpEditSave').click(); await L.wait(p, 900)
const remarks = p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true })
const k1 = await remarks.nth(0).getAttribute('data-txt')
await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k1}"]`).first()); await B.away(p)
await p.mouse.click(700, 5); await L.wait(p, 900)
L.check('C14a', null, 'AL1 pending: request + remark ' + k1, { req: await B.copies(p, id), rk: await B.read(p, `#eWeek .txed[data-txt="${k1}"]`) })
L.log('AL1', await L.publishAL(p, DAY))
const k2 = await p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first().getAttribute('data-txt')
await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k2}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
L.log('AL2', await L.publishAL(p, DAY))
const k3 = await p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first().getAttribute('data-txt')
await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k3}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
L.log('keys', k1, k2, k3, 'dayState', await L.dayState(p, DAY))
L.check('C14b', null, 'Edit Schedule: k1 older (AL1 under AL2), k2 newest, k3 waiting, request', { k1: await B.read(p, `#eWeek .txed[data-txt="${k1}"]`), k2: await B.read(p, `#eWeek .txed[data-txt="${k2}"]`), k3: await B.read(p, `#eWeek .txed[data-txt="${k3}"]`), req: await B.copies(p, id) })
await L.pic(p, 'c14-edit-day', `#eWeek .txed[data-txt="${k3}"]`, 120)
/* the version chips and day-head controls on Edit Schedule */
L.log('verchips', await p.evaluate(d => [...document.querySelectorAll(`#eWeek section.day[data-day="${d}"] .verchip, #eWeek section.day[data-day="${d}"] [data-ver], #eWeek section.day[data-day="${d}"] [data-view]`)].map(e => e.tagName + '|' + e.className + '|' + e.textContent.trim().slice(0, 20) + '|' + [...e.attributes].map(a => a.name + '=' + a.value).join(',').slice(0, 80)), DAY))
/* View-only Sched */
await L.go(p, 'viewsched'); await L.weekDay(p, DAY, 'viewsched')
L.log('vWeek marks day', DAY, JSON.stringify((await L.marks(p, `#vWeek section.day[data-day="${DAY}"]`)).slice(0, 30).map(m => [m.kind, m.key, m.st, m.deco, m.text])))
for (const k of [k1, k2, k3]) L.log('vWeek box', k, await B.read(p, `#vWeek [data-txt="${k}"]`).catch(e => 'none ' + e.message.slice(0, 40)))
L.log('vWeek key line', await L.keyLine(p, `#vWeek section.day[data-day="${DAY}"]`))
L.log('v verchips', await p.evaluate(d => [...document.querySelectorAll(`#vWeek section.day[data-day="${d}"] .verchip, #vWeek section.day[data-day="${d}"] [data-ver], #vWeek section.day[data-day="${d}"] button`)].filter(e => e.getBoundingClientRect().width > 0).map(e => e.tagName + '|' + e.className + '|' + e.textContent.trim().slice(0, 20) + '|' + [...e.attributes].map(a => a.name + '=' + a.value).join(',').slice(0, 80)), DAY))
await L.pic(p, 'c14-view-day')
L.log('errors', p.errs)
await b.close()
