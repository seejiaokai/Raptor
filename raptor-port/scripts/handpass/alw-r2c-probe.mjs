/* round 2c probe: what Saturday and Sunday offer for adding a Common Programme row (reads only) */
import * as L from './alw-lib.mjs'
const { b, p } = await L.world('D')
await L.signIn(p); await L.go(p, 'editsched')
for (const di of [5, 6]) {
  await L.weekDay(p, di)
  const r = await p.evaluate(d => {
    const D = document.querySelector(d)
    return {
      fills: [...D.querySelectorAll('[data-fill]')].map(e => e.dataset.fill),
      btns: [...D.querySelectorAll('button, [role=button]')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.innerText || '').trim().slice(0, 24) + '|' + [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(',')),
      heads: [...D.querySelectorAll('h3, h4, .sec-h, [class*="head"]')].map(e => (e.innerText || '').trim().slice(0, 30)).filter(Boolean).slice(0, 30),
    }
  }, L.daySel(di))
  L.log('DAY', di, JSON.stringify(r, null, 1))
}
await L.pic(p, 'probe-sat', L.daySel(5), 0)
await b.close()
