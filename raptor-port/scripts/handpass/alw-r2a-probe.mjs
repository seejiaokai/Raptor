/* [AL-LOOK] answers' walk, walker A (1 Dec 26) — a read-only probe of Wednesday's places before staging.
   ALW_URL=http://localhost:4839/ ALW_OUT=... ALW_TAG=r2a node scripts/handpass/alw-r2a-probe.mjs */
import * as L from './alw-lib.mjs'
const DI = 2
const { b, p } = await L.world('D')
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
const r = await p.evaluate(di => {
  const R = document.querySelector(`#eWeek section.day[data-day="${di}"]`)
  const seats = [...R.querySelectorAll('.seat[data-slot]')].map(s => s.dataset.slot + '=' + (s.querySelector('[data-person]') ? s.querySelector('[data-person]').dataset.person : '·') + (s.closest('.acrow') ? '(fly)' : ''))
  const fills = [...R.querySelectorAll('[data-fill]')].map(e => e.dataset.fill)
  const secs = [...R.querySelectorAll('[data-sec], .sec, h3, .sechd')].slice(0, 30).map(e => (e.dataset.sec || e.className.split(' ')[0]) + ':' + e.textContent.trim().slice(0, 20))
  return { seats, fills, secs }
}, DI)
console.log(JSON.stringify(r, null, 1))
const roster = await p.evaluate(() => [...document.querySelectorAll('#eRoster .rpuck[data-person]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.dataset.person + (e.classList.contains('no') ? '(no)' : '')))
console.log('roster', roster.join(' '))
await b.close()
