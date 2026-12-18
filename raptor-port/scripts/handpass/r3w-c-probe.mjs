/* Walker C — a first look at the world (read only): the week's dates, which are published, the weekend inputs and their
   OIL answers, the Leave War's months and what Ranger's (bane) weekend cells say. */
import { open, signIn, go, pic, freshOut, sleep, lwOpen, lwCell } from './r3w-c-lib.mjs'
console.log('r3w-c-probe v1')
freshOut()
const w = await open()
const { page, errors } = w
console.log('signed in', JSON.stringify(await signIn(page, 'ad')))
const facts = await page.evaluate(() => {
  const D = window.DAYS, P = window.PEOPLE
  const cs = id => (P[id] && P[id].cs) || id
  return {
    days: D.map((d, i) => ({ i, dt: d.dt, iso: d.iso, name: d.name, pub: !!(d.pub || d.issued || d.ver), keys: Object.keys(d).slice(0, 40).join(',') })),
    ranger: P.bane ? { cs: P.bane.cs, keys: Object.keys(P.bane).join(',') } : null,
    peopleN: Object.keys(P).length,
    some: Object.values(P).slice(0, 12).map(p => p.id + ':' + p.cs + ':' + (p.role || p.crew || '')),
    inputs: window.INPUTS.length,
    inpSample: window.INPUTS.slice(0, 3).map(r => JSON.stringify(r).slice(0, 300)),
  }
})
console.log(JSON.stringify(facts, null, 1))
await go(page, 'editsched')
await pic(page, 'edit-week')
const heads = await page.evaluate(() => [...document.querySelectorAll('#eWeek .day')].map(d => ({ day: d.dataset.day, head: (d.querySelector('.day-head, .dh, header') || d).innerText.replace(/\s+/g, ' ').slice(0, 140), sb: !!d.querySelector('[data-sbday]') })))
console.log(JSON.stringify(heads, null, 1))
console.log('errors', errors.length, errors.slice(0, 5))
await w.browser.close()
