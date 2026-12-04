/* r3b C14 part c (desktop): look back at AL1 via the plans menu, View-only Sched, board OIL Earn, member us/us, print media. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-c14c v5')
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
const rd = async (t, root = '#eWeek') => L.log(t, JSON.stringify({ k1: await B.read(p, `${root} .txed[data-txt="${k1}"]`).then(r => [r.aln, r.alc, r.alo, r.line, r.style, r.thick, r.color]).catch(() => 'none'), k2: await B.read(p, `${root} .txed[data-txt="${k2}"]`).then(r => [r.aln, r.alc, r.alo, r.line, r.style, r.thick, r.color]).catch(() => 'none'), k3: await B.read(p, `${root} .txed[data-txt="${k3}"]`).then(r => [r.aln, r.alc, r.alo, r.line, r.style, r.thick, r.color]).catch(() => 'none'), req: (await B.copies(p, id)).map(c => [c.aln, c.alc, c.alo, c.line, c.style]) }))
await rd('live working: k1 k2 k3 req [aln alc alo line style thick colour]')
const pickPlan = async (name) => {
  await L.weekDay(p, DAY)
  await p.locator(`#eWeek button[data-planmenu="${DAY}"]`).first().click(); await L.wait(p, 600)
  const cands = await p.evaluate(n => [...document.querySelectorAll('*')].filter(e => e.getBoundingClientRect().width > 0 && new RegExp('^' + n + '(\\s|$)').test(e.textContent.trim()) && e.textContent.trim().length < 80 && /read-only|live now/.test(e.textContent)).map(e => e.tagName + '|' + String(e.className).slice(0, 30) + '|' + [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name + '=' + a.value).join(',')), name)
  L.log('plan candidates for', name, cands.slice(0, 8))
  const it = p.locator(`button.wm`).filter({ hasText: new RegExp('^' + name) }).filter({ visible: true }).first()
  if (await it.count()) { await it.click({ timeout: 5000 }).catch(e => L.log("click failed", name, e.message.split(String.fromCharCode(10))[0])); await L.wait(p, 1200) } else L.log('no planpick item for', name)
}
await pickPlan('AL1')
await rd('looking back at AL1')
await L.weekDay(p, DAY)
L.log('plan button label', await p.locator(`#eWeek button[data-planmenu="${DAY}"]`).first().textContent())
const dayRoot = `#eWeek section.day[data-day="${DAY}"]`
const ms = async t => L.log(t, JSON.stringify((await L.marks(p, dayRoot)).filter(m => m.kind !== 'keyentry' && m.kind !== 'key').slice(0, 25).map(m => [m.kind, m.key, m.st, m.deco, m.text])))
await ms('look back at AL1: marks drawn on the day')
await L.pic(p, 'c14-lookback-al1-day')
L.log('key line', await L.keyLine(p, dayRoot))
L.log('request copies while looking back', await B.copies(p, id))
await L.weekDay(p, DAY)
await p.locator(`#eWeek button[data-planmenu="${DAY}"]`).first().click({ timeout: 8000 }).catch(e => L.log('menu click failed'))
await L.wait(p, 500)
await p.locator('button[data-plangolive]').filter({ visible: true }).first().click({ timeout: 8000 }).catch(e => L.log('golive click failed'))
await L.wait(p, 1200)
L.log('plan button label', await p.locator(`#eWeek button[data-planmenu="${DAY}"]`).first().textContent())
await rd('back to live working')
L.log('errors', p.errs)
await b.close()
