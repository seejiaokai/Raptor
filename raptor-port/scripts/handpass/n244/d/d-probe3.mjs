// n244 d-probe3 v1 - walker D: Edit Schedule as Hunter on `cards` - which days are published, who is on them (for A12)
import * as L from './d-lib.mjs'
const { say, sleep } = L
say('d-probe3 v1')
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad2')
  await L.go(s, 'editsched'); await sleep(2000)
  const days = await s.page.evaluate(() => [...document.querySelectorAll('#vWeek .day')].map(d => { const h = d.querySelector('.dh, .dayhead, header, h3, .day-h'); return (d.dataset.di ?? '') + ' ' + (h ? h.textContent : d.textContent.slice(0, 80)).replace(/\s+/g, ' ').trim().slice(0, 90) + ' | pucks ' + [...d.querySelectorAll('.puck')].slice(0, 12).map(p => p.textContent.trim()).join(',') }))
  for (const d of days) say(' ', d)
  await L.shot(s, 'probe3-editsched')
  say('errs', s.errs)
} finally { await L.done(s); await L.closeAll() }
