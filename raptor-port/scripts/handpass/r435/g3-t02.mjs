// g3-t02 v2 — G3-02: set hours on the Inputs page over refused halves (both sizes: --phone)
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-t02 v2')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t02-' + d, 'g3-t02 v2')
const p = await G.mkP(phone); const s = await G.win(p)
const bids = [
  { iso: '2026-02-03' },
  { iso: '2026-02-04', portion: 'am' },
  { iso: '2026-02-05', portion: 'am' }, { iso: '2026-02-05', portion: 'pm' },
  { iso: '2026-02-06', portion: 'am' },
  { iso: '2026-02-09', portion: 'am' }, { iso: '2026-02-09', portion: 'pm' },
]
const pid = await G.worldList(s, bids)
const days = ['2026-02-03', '2026-02-04', '2026-02-05', '2026-02-06', '2026-02-09']
await G.signIn(s, 'us'); await G.lw(s, days[0])
const before = {}
for (const x of days) before[x] = await G.cellInfo(s, pid, x)
say('BEFORE', before)
const refusedN = i => (i || '').split('|').filter(x => /\.s-r\./.test(x)).length
G.row(`${d}-G3-02 setup: refused entries before`, 'RECORD', { n: Object.fromEntries(days.map(x => [x, refusedN(before[x])])) })
await G.shot(s, `${d}-00-before`)
const doors = [
  ['2026-02-03', { portion: 'All day' }, 'whole day over the refused whole day', 0],
  ['2026-02-04', { portion: 'AM' }, 'AM over the refused AM', 0],
  ['2026-02-05', { portion: 'Custom', hours: ['10:00', '14:00'] }, '10:00-14:00 over refused AM and PM', 0],
  ['2026-02-06', { portion: 'Custom', hours: ['13:00', '15:00'] }, '13:00-15:00 over the refused AM (AM must stay)', 1],
  ['2026-02-09', { portion: 'Custom', hours: ['08:00', '12:00'] }, 'ending 12:00 over refused AM and PM', null],
]
let n = 0
for (const [iso, o, label, wantRefused] of doors) {
  n++
  const r = await G.fileLeave(s, { person: pid, type: 'OL', start: iso, name: `${d}-0${n}-file`, ...o })
  await G.lw(s, iso)
  const info = await G.cellInfo(s, pid, iso)
  const pic = await G.shot(s, `${d}-0${n}-war-${iso}`)
  const left = refusedN(info), bang = /!/.test(info || '')
  const saw = { filedOk: r.ok, docPrompt: r.docAsk, notes: r.notes, cellAfter: info, refusedLeft: left, bang }
  const full = `D:/raptor-work/435/walks/g3/t02-${d}/${pic}`
  if (wantRefused === null) G.row(`${d}-G3-02 ${label}`, 'RECORD', saw, [full])
  else G.check(`${d}-G3-02 ${label}`, r.ok && left === wantRefused && !bang && !(r.notes || []).length, saw, [full])
}
await G.finish()
