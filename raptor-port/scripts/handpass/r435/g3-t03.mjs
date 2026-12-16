// g3-t03 v1 — G3-03 minute boundaries: set hours ending at / starting at 12:00, 12:01, 12:02 over a refused AM and a refused PM. Both sizes (--phone).
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-t03 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t03-' + d, 'g3-t03 v1')
const OUT = `D:/raptor-work/435/walks/g3/t03-${d}/`
const p = await G.mkP(phone); const s = await G.win(p)
const cases = [
  ['2026-02-02', ['08:00', '12:00']], ['2026-02-03', ['08:00', '12:01']], ['2026-02-04', ['08:00', '12:02']],
  ['2026-02-05', ['12:00', '16:00']], ['2026-02-06', ['12:01', '16:00']], ['2026-02-09', ['12:02', '16:00']],
]
const bids = []
for (const [iso] of cases) { bids.push({ iso, portion: 'am' }); bids.push({ iso, portion: 'pm' }) }
const pid = await G.worldList(s, bids)
await G.signIn(s, 'us')
const half = i => (i || '').split('|').filter(x => /\.s-r\./.test(x)).map(x => /top/.test(x) ? 'AM' : /bot/.test(x) ? 'PM' : 'whole')
for (const [iso, hrs] of cases) {
  await G.lw(s, iso)
  const before = half(await G.cellInfo(s, pid, iso))
  const f = await G.fileLeave(s, { person: pid, type: 'OL', start: iso, portion: 'Custom', hours: hrs, name: `${d}-${iso.slice(8)}-file` })
  await G.lw(s, iso)
  const info = await G.cellInfo(s, pid, iso)
  const pic = await G.shot(s, `${d}-${iso.slice(8)}-war`)
  G.row(`${d}-G3-03 ${hrs[0]}-${hrs[1]} over refused AM + PM`, 'RECORD', { refusedBefore: before, filedOk: f.ok, notes: f.notes, refusedHalvesLeft: half(info), cell: (info || '').replace(/\{[^}]*\}/g, m => '{' + ((/s-(\w)/.exec(m) || [])[1] || '') + ((/whole|top|bot/.exec(m) || [''])[0]) + '}'), previewVsSaved: 'the Inputs window shows no preview of which refusal goes; the saved cell is what the war then draws' }, [OUT + pic])
}
await G.finish()
