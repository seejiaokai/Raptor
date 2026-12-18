/* Walker C — probe 2: what Fri/Sat/Sun hold; the input window's person list; what filing a Duty for ALL AVAIL on
   Saturday asks (and whether Back leaves it unsaved). */
import { open, signIn, go, pic, freshOut, sleep, openDay, press, ids, answerAsks, shownToast, recOf } from './r3w-c-lib.mjs'
console.log('r3w-c-probe2 v1')
freshOut()
const w = await open()
const { page, errors } = w
console.log('signed in', JSON.stringify(await signIn(page, 'ad')))
const days = await page.evaluate(() => {
  const P = window.PEOPLE, cs = id => (P[id] && P[id].cs) || id
  return [4, 5, 6].map(i => { const d = window.DAYS[i]; return { i, dt: d.dt,
    duties: d.dutywaves.map(b => b.label + ': ' + b.rows.map(r => `${r.role}|${r.str}-${r.end}|${cs(r.id)}`).join(' ; ')),
    ground: d.ground.map(g => `${g.prog}|${g.str}-${g.end}|${Array.isArray(g.who) ? g.who.map(cs) : cs(g.who)}`),
    allhands: d.allhands.map(a => `${a.prog}|${a.str}-${a.end}|${Array.isArray(a.who) ? a.who.map(cs) : cs(a.who)}`),
    waves: d.waves.map(v => v.label + ' ' + v.formations.length), sims: JSON.stringify(d.sims).slice(0, 200) } })
})
console.log(JSON.stringify(days, null, 1))
const wk = await page.evaluate(() => window.INPUTS.filter(r => /Jul 1[789]|Jul 2[56]/.test(r.date)).map(r => `${r.iid} ${r.type} ${r.date} ${r.person} ${JSON.stringify(r.people || '')} oil=${JSON.stringify(r.oil)} acc=${r.acc} by=${r.by}`))
console.log('weekend inputs', JSON.stringify(wk, null, 1))
await openDay(w, '2026-07-18')
await pic(page, 'sat-day-window')
await press(w, '#icPopAdd')
await page.locator('#inpEditPop #inpEditType').waitFor()
const types = await page.evaluate(() => [...document.querySelectorAll('#inpEditPop #inpEditType option')].map(o => o.value + '=' + o.text))
console.log('types', JSON.stringify(types))
await page.selectOption('#inpEditPop #inpEditType', 'Duty').catch(e => console.log('no Duty type', e.message))
await sleep(300)
const people = await page.evaluate(() => { const s = document.querySelector('#inpEditPop #inpEditPerson'); return s ? [...s.options].slice(0, 8).map(o => o.value + '=' + o.text) : 'no select' })
console.log('person select', JSON.stringify(people))
const pp = await page.evaluate(() => [...document.querySelectorAll('#inpEditPop [data-pp]')].slice(0, 6).map(b => b.dataset.pp + '=' + b.textContent.trim()))
console.log('pp buttons', JSON.stringify(pp))
const several = await page.locator('#inpEditPop [data-testid="pp-several"]').count()
console.log('several', several)
await pic(page, 'input-window-duty')
const form = await page.evaluate(() => (document.querySelector('#inpEditPop') || {}).innerText?.replace(/\s+/g, ' ').slice(0, 800))
console.log('form', form)
console.log('errors', errors.length, errors.slice(0, 5))
await w.browser.close()
