/* [AL-LOOK] walker A — a read-only look at Monday's and Tuesday's boxes, seats and day-head controls (no writes) */
import * as L from './alw-lib.mjs'
L.log('alw-a-explore v1')
const { b, p } = await L.world('D')
await L.signIn(p)
for (const DI of [0, 1]) {
  await L.weekDay(p, DI)
  const info = await p.evaluate(di => {
    const d = document.querySelector(`#eWeek section.day[data-day="${di}"]`)
    const txt = [...d.querySelectorAll('[data-txt]')].map(e => e.getAttribute('data-txt') + '=' + (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim().slice(0, 20))
    const seats = [...d.querySelectorAll('.seat[data-slot]')].map(e => e.getAttribute('data-slot') + '=' + (e.querySelector('[data-person]') ? e.querySelector('[data-person]').getAttribute('data-person') : ''))
    const fills = [...d.querySelectorAll('[data-fill]')].map(e => e.getAttribute('data-fill'))
    const attrs = new Set()
    for (const e of d.querySelectorAll('*')) for (const a of e.attributes) if (a.name.startsWith('data-') && !['data-txt', 'data-slot', 'data-person', 'data-fill'].includes(a.name)) attrs.add(a.name)
    const btns = [...d.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim().slice(0, 24) + ' [' + [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(',') + ']')
    return { txt, seats, fills, attrs: [...attrs], btns }
  }, DI)
  L.log('DAY', DI, 'txt', info.txt.length, info.txt.join(' | '))
  L.log('DAY', DI, 'seats', info.seats.join(' '))
  L.log('DAY', DI, 'fills', info.fills.join(' '))
  L.log('DAY', DI, 'attrs', info.attrs.join(' '))
  L.log('DAY', DI, 'btns', info.btns.join(' || '))
}
L.log('roster', await p.evaluate(() => [...document.querySelectorAll('#eRoster .rpuck[data-person]')].map(e => e.getAttribute('data-person')).join(' ')))
L.log('errors', p.errs)
await b.close()
