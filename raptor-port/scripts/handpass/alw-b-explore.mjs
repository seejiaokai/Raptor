/* [AL-LOOK] FULL walk, walker B — exploration of Wednesday (day 2): what boxes, seats and controls the day has, on the
   week and on the board. Reads only; one publish of the Original through the four sign-offs and Publish day.
   ALW_URL=http://127.0.0.1:4840/ ALW_OUT=... ALW_TAG=bx node scripts/handpass/alw-b-explore.mjs */
import * as L from './alw-lib.mjs'
const DI = 2
const { b, p } = await L.world('D')
await L.signIn(p)
await L.weekDay(p, DI)
const dump = await p.evaluate(di => {
  const d = document.querySelector(`#eWeek section.day[data-day="${di}"]`)
  const txt = [...d.querySelectorAll('[data-txt]')].map(e => e.getAttribute('data-txt') + '=' + JSON.stringify((e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.innerText).trim().slice(0, 30)) + '<' + e.tagName.toLowerCase() + '.' + String(e.className).split(' ').join('.') + '>')
  const seats = [...d.querySelectorAll('.seat[data-slot]')].map(e => e.getAttribute('data-slot') + '=' + (e.querySelector('[data-person]') ? e.querySelector('[data-person]').getAttribute('data-person') : '') + '<' + String(e.className) + '>')
  const fills = [...d.querySelectorAll('[data-fill]')].map(e => e.getAttribute('data-fill') + '<' + e.tagName.toLowerCase() + '.' + String(e.className) + '> "' + e.innerText.trim().slice(0, 12) + '"')
  const attrs = new Set(); for (const e of d.querySelectorAll('*')) for (const a of e.attributes) if (a.name.startsWith('data-')) attrs.add(a.name)
  return { txt, seats, fills, attrs: [...attrs] }
}, DI)
L.log('TXT', dump.txt.length); for (const t of dump.txt) L.log('  ', t)
L.log('SEATS', dump.seats.length); for (const t of dump.seats) L.log('  ', t)
L.log('FILLS', dump.fills.length); for (const t of dump.fills) L.log('  ', t)
L.log('ATTRS', dump.attrs.join(' '))
await L.pic(p, 'explore-D-wed-week', L.daySel(DI))
const pub = await L.publishDay(p, DI)
L.log('publish', pub)
await L.openBoard(p, DI)
const bd = await p.evaluate(() => {
  const R = document.querySelector('#schedBoard')
  const f = [...R.querySelectorAll('[data-bfld]')].map(e => e.getAttribute('data-bfld') + '=' + JSON.stringify((e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.innerText).trim().slice(0, 30)) + '<' + e.tagName.toLowerCase() + '.' + String(e.className).split(' ').join('.') + ' ph=' + (e.getAttribute('placeholder') || '') + '>')
  const s = [...R.querySelectorAll('.seat[data-slot]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-slot') + '=' + (e.querySelector('[data-person]') ? e.querySelector('[data-person]').getAttribute('data-person') : ''))
  const attrs = new Set(); for (const e of R.querySelectorAll('*')) for (const a of e.attributes) if (a.name.startsWith('data-')) attrs.add(a.name)
  const btns = [...R.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.id || '') + ':' + e.innerText.trim().slice(0, 20) + ':' + [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(','))
  return { f, s, attrs: [...attrs], btns }
})
L.log('BOARD FIELDS', bd.f.length); for (const t of bd.f) L.log('  ', t)
L.log('BOARD SEATS', bd.s.join(' '))
L.log('BOARD ATTRS', bd.attrs.join(' '))
L.log('BOARD BUTTONS', bd.btns.join(' | '))
await L.pic(p, 'explore-D-wed-board')
L.log('errors', p.errs)
await b.close()
