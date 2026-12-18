/* walker 1: what the fresh demo week holds — days, waves, traffic, published or not (read only) */
import './w1-env.mjs'
const L = await import('../tm-lib.mjs')
const { b, p } = await L.world('D')
await L.signIn(p); await L.go(p, 'editsched')
const w = await p.evaluate(() => window.DAYS.map((d, di) => ({ di, name: d.name || d.date || d.d, waves: (d.waves || []).map(w => ({ label: w.label, tr: (w.traffic || []).length })), orig: !!(window.SCHED.orig || {})[di] })))
L.log(JSON.stringify(w, null, 0))
const btns = await p.evaluate(() => [...document.querySelectorAll('#eWeek .airbtn')].map(b => b.dataset.air))
L.log('airbtns', JSON.stringify(btns))
L.log('errs', JSON.stringify(p.errs))
await b.close()
