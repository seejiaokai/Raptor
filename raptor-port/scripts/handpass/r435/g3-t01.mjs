// g3-t01 v2 — G3-01: Move onto a refused day. Both sizes (--phone). Move button then a tap on the target (the app's own move mode).
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-t01 v2')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t01-' + d, 'g3-t01 v2')
const OUT = `D:/raptor-work/435/walks/g3/t01-${d}/`
const p = await G.mkP(phone); const s = await G.win(p)
const bids = [
  { iso: '2026-02-10', remark: 'RefusedTue' },
  { iso: '2026-02-09', remark: 'WaitingMon', refuse: false },
  { iso: '2026-02-17', remark: 'RefusedTue2' },
  { iso: '2026-02-16', remark: 'ApprovedMon', refuse: false },
  { iso: '2026-02-24', remark: 'Refused24' },
  { iso: '2026-02-23', remark: 'Refused23' },
]
const pid = await G.worldList(s, bids)
await G.signIn(s, 'ad'); await G.lw(s, '2026-02-16')
await G.tapCell(s, pid, '2026-02-16', null)
await press(s, T('decide-approve'), null, 900); await G.closeSheet(s)
await G.signOut(s); await G.signIn(s, 'ad')
await G.lw(s, '2026-02-23'); await G.refuse(s, pid, '2026-02-23')
const DAYS = ['2026-02-09', '2026-02-10', '2026-02-16', '2026-02-17', '2026-02-23', '2026-02-24']
const read = async () => { await G.lw(s, DAYS[0]); const o = {}; for (const x of DAYS) o[x] = (await G.cellInfo(s, pid, x) || '').replace(/\{[^}]*\}/g, m => '{' + (/s-(\w)/.exec(m) || [])[1] + (/whole|top|bot/.exec(m) || [''])[0] + '}'); return o }
const BEFORE = await read(); say('BEFORE', BEFORE)
await G.shot(s, `${d}-00-before`)
async function move(from, to, tag) {
  await G.lw(s, from)
  await G.tapCell(s, pid, from, `${d}-${tag}-tap`)
  if (!(await G.boxOf(s, T('decide-shift')))) { say('  move: no Move button', from, (await G.sheetText(s) || '').slice(0, 200)); await G.closeSheet(s); return { ok: false } }
  await press(s, T('decide-shift'), `${d}-${tag}-moveBtn`, 800)
  const m = await G.notesMark(s)
  await G.tapCell(s, pid, to, `${d}-${tag}-target`)
  await sleep(700)
  const cb = await G.boxByText(s, 'body', 'Confirm', 'button')
  let confirmed = false
  if (cb) { confirmed = true; await press(s, cb, `${d}-${tag}-confirm`, 900) }
  await sleep(500)
  const notes = await G.notesSince(s, m)
  const sheet = await G.sheetText(s)
  const pic = await G.shot(s, `${d}-${tag}-after`)
  await G.closeSheet(s)
  return { ok: true, notes, sheetAfter: sheet, confirmed, pic: OUT + pic }
}
const cases = [['a', '2026-02-09', '2026-02-10', 'waiting Mon LL onto refused Tue'], ['b', '2026-02-16', '2026-02-17', 'approved Mon LL onto refused Tue'], ['c', '2026-02-23', '2026-02-24', 'refused Mon bid onto a day with another refused bid']]
const AFTER = {}
for (const [tag, from, to, label] of cases) {
  const r = await move(from, to, tag)
  const a = await read(); AFTER[tag] = a
  await G.shot(s, `${d}-${tag}-grid-after`)
  const pics = [r.pic].filter(Boolean)
  const tueState = a[to]
  const only = /\{(w|a)/.test(tueState || '') && !/\{r/.test(tueState || '')
  const legal = r.ok && r.notes.length === 0 && !r.sheetAfter
  if (tag === 'c') G.row(`${d}-G3-01(${tag}) ${label}`, 'RECORD', { moved: r.ok, notes: r.notes, from: a[from], to: tueState, sheetAfter: r.sheetAfter }, pics)
  else G.check(`${d}-G3-01(${tag}) ${label}: target shows only the moved leave, no note`, r.ok && only && legal, { notes: r.notes, confirmStep: r.confirmed, from: a[from], to: tueState, sheetAfter: r.sheetAfter }, pics)
  // one Undo
  await G.undo(s, `${d}-${tag}-undo`)
  const u = await read()
  const back = u[from] === BEFORE[from] && u[to] === BEFORE[to]
  G.check(`${d}-G3-01(${tag}) one Undo puts both days back`, back, { before: { [from]: BEFORE[from], [to]: BEFORE[to] }, afterUndo: { [from]: u[from], [to]: u[to] } }, [OUT + (await G.shot(s, `${d}-${tag}-undone`))])
  // redo to leave it moved for the bell read
  await G.redo(s, `${d}-${tag}-redo`)
  const r2 = await read()
  G.row(`${d}-G3-01(${tag}) Redo`, 'RECORD', { to: r2[to], from: r2[from] })
}
await G.closeSheet(s)
await G.swap(s, 'us'); await G.goTo(s, 'leavewar'); await sleep(1500)
const bl = await G.bellLines(s, `${d}-bell`)
G.row(`${d}-G3-01 Ranger's bell after the three moves`, 'RECORD', bl, [OUT + `*-${d}-bell-list.png (the newest picture of that name)`])
await G.finish()
