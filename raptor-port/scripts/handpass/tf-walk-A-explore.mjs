/* walker A — a look at the demo week before any fixture: days, published state, waves, traffic, the controls drawn */
import { world, signIn, go, log, pic, airBtns, wait } from './tf-walk-A-lib.mjs'
log('tf-walk-A-explore v1')
const size = process.argv[2] || 'D'
const { b, p } = await world(size)
await signIn(p, 'ad', 'a')
await go(p, 'editsched')
const info = await p.evaluate(() => window.DAYS.map((d, i) => ({ i, dow: d.dow, dt: d.dt, wk: d.wk,
  waves: d.waves.map(w => ({ l: w.label, k: w.kind, sa: w.sa, tr: w.traffic, f: (w.formations || []).length })),
  pub: !!(window.SCHED.orig || {})[i], als: (window.SCHED.als || []).filter(a => +a.di === i).length })))
for (const d of info) log(JSON.stringify(d))
log('pend', await p.evaluate(() => typeof window.pendCount === 'function' ? window.pendCount() : 'nofn'))
for (let di = 0; di < info.length; di++) log('e-btns', di, JSON.stringify(await airBtns(p, di, 'e')))
const ctrls = await p.evaluate(() => {
  const d = document.querySelector('#eWeek .day[data-day="0"]')
  return [...d.querySelectorAll('button, select, [data-addwave], [data-wadd]')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.tagName + ' ' + [...e.attributes].map(a => a.name + '=' + a.value.slice(0, 30)).join(' ') + ' :: ' + (e.textContent || '').trim().slice(0, 30))).slice(0, 80)
})
for (const c of ctrls) log('ctrl', c)
await pic(p, `explore-${size}-edit`)
await go(p, 'viewsched')
for (let di = 0; di < info.length; di++) log('v-btns', di, JSON.stringify(await airBtns(p, di, 'v')))
await pic(p, `explore-${size}-view`)
log('errs', p.errs)
await b.close()
