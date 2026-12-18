/* [AL-LOOK] walker C — H1 follow-up: which block of Monday grew, the Original against AL2 (saved states, read only),
   by the heights of the day's blocks two levels down. ALW_SIZE=PC|P ALW_SCR=... node scripts/handpass/alw-c-dense2.mjs */
import { L } from './alw-c-lib.mjs'
import path from 'node:path'
const SCR = process.env.ALW_SCR, SIZE = process.env.ALW_SIZE || 'PC'
const res = {}
for (const s of ['mon-orig', 'mon-w1', 'mon-al2']) {
  const { b, p } = await L.world(SIZE, path.join(SCR, s + '.json'))
  await L.signIn(p); await L.weekDay(p, 0)
  res[s] = await p.evaluate(() => { const D = document.querySelector('#eWeek section.day[data-day="0"]'); const out = []
    const walk = (e, depth, pre) => { [...e.children].forEach((c, i) => { const r = c.getBoundingClientRect(); if (r.height <= 0) return; const name = pre + '/' + i + ':' + (String(c.className).split(' ')[0] || c.tagName).slice(0, 14) + ':' + (c.innerText || '').trim().slice(0, 18).replace(/\s+/g, ' '); out.push([pre + '/' + i + ':' + (String(c.className).split(' ')[0] || c.tagName).slice(0, 14), Math.round(r.height), (c.innerText || '').trim().slice(0, 30).replace(/s+/g, ' ')]); if (depth < 3) walk(c, depth + 1, pre + '/' + i) }) }
    walk(D, 1, ''); return out })
  const foot = await p.evaluate(() => { const D = document.querySelector('#eWeek section.day[data-day="0"]'); const r = D.getBoundingClientRect(); window.scrollTo(0, window.scrollY + r.bottom - innerHeight + 20); const r2 = D.getBoundingClientRect(); const last = [...D.querySelectorAll('[data-txt],[data-slot],[data-fill]')].filter(e => e.getBoundingClientRect().width > 0).pop(); const lr = last.getBoundingClientRect(); return { dayBottom: Math.round(r2.bottom), lastKey: last.getAttribute('data-txt') || last.getAttribute('data-slot') || last.getAttribute('data-fill'), lastBottom: Math.round(lr.bottom), below: [...D.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.height > 0 && q.top > lr.bottom && e.children.length === 0 }).map(e => (String(e.className).split(' ')[0] || e.tagName) + ':' + Math.round(e.getBoundingClientRect().height) + ':' + (e.innerText || '').trim().slice(0, 40)).slice(0, 12) } })
  L.log(s, 'foot', JSON.stringify(foot))
  await L.wait(p, 300); await L.pic(p, `H1-${SIZE}-${s}-foot`)
  await b.close()
}
const a = Object.fromEntries(res['mon-orig'].map(x => [x[0], x[1]]))
for (const s of ['mon-w1', 'mon-al2']) {
  const diffs = res[s].map(x => [x[0], x[1], a[x[0]]]).filter(x => x[2] != null && Math.abs(x[1] - x[2]) > 1).map(x => x[0] + ' ' + x[2] + '→' + x[1])
  L.log(s, 'blocks that changed height:', JSON.stringify(diffs, null, 1))
}
