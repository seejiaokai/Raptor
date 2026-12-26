// g3-t06 v1 — G3-10 (member on a closed day, Inputs), G3-12 (clearing a refusal after bidding closes), G3-24 (Undo from the Inputs page), G3-19 (tap the old refused line). Both sizes (--phone).
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-t06 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t06-' + d, 'g3-t06 v1')
const OUT = `D:/raptor-work/435/walks/g3/t06-${d}/`
const p = await G.mkP(phone); const s = await G.win(p)
const pic = async n => OUT + await G.shot(s, `${d}-${n}`)
const sec = async (name, fn) => { try { await fn() } catch (e) { say('  SECTION FAILED', name, String(e).slice(0, 300)); G.row(`${d}-${name}`, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 200)); try { await G.closeSheet(s) } catch {} } }
const info = async iso => G.cellInfo(s, pid, iso)
const refusedN = i => (i || '').split('|').filter(x => /\.s-r\./.test(x)).length
const waitN = i => (i || '').split('|').filter(x => /\.s-w\./.test(x)).length
const short = i => (i || '').replace(/\{[^}]*\}/g, m => '{' + ((/s-(\w)/.exec(m) || [])[1] || '') + ((/whole|top|bot/.exec(m) || [''])[0]) + '}')
const days = { a: '2026-02-02', b: '2026-02-03', c: '2026-02-04' }
// R: AM (waiting) and PM on each of three days, the PM refused; 5 Feb whole refused; 20 Feb whole refused; plus 18 Feb whole refused for the tap-the-line check
await G.signIn(s, 'us'); await G.lw(s, '2026-02-02')
const pid = await G.gridPid(s, 'Ranger')
for (const k of Object.keys(days)) { await G.bid(s, pid, days[k], { portion: 'am', remark: 'am' + k }); await G.bid(s, pid, days[k], { portion: 'pm', remark: 'pm' + k }) }
for (const [iso, r] of [['2026-02-05', 'Five'], ['2026-02-18', 'Eighteen'], ['2026-02-20', 'Twenty']]) await G.bid(s, pid, iso, { remark: r })
await G.signOut(s); await G.signIn(s, 'ad'); await G.lw(s, '2026-02-02')
for (const k of Object.keys(days)) {
  await G.tapCell(s, pid, days[k], null)
  const b = await G.refuseBox(s, 1)
  if (b) await press(s, b, null, 900); else say('  no second Refuse on', days[k])
  await G.closeSheet(s)
}
for (const iso of ['2026-02-05', '2026-02-18', '2026-02-20']) await G.refuse(s, pid, iso)
await G.signOut(s)
await G.signIn(s, 'us'); await G.lw(s, '2026-02-02')
const W = {}; for (const iso of [...Object.values(days), '2026-02-05', '2026-02-18', '2026-02-20']) W[iso] = short(await info(iso))
say('WORLD', W)
await pic('00-world')
// G3-24 first (days still future): file leave on Inputs over refused 20 Feb, stay on Inputs, Undo
await sec('G3-24', async () => {
  const f = await G.fileLeave(s, { person: pid, type: 'LL', start: '2026-02-20', name: `${d}-24-file` })
  const page0 = await G.curPage(s)
  await G.undo(s, `${d}-24-undo`)
  const page1 = await G.curPage(s); const nn = await G.note(s)
  const win = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin, .bidsheet')].filter(w => w.getBoundingClientRect().width > 1).map(w => (w.textContent || '').replace(/\s+/g, ' ').slice(0, 80)))
  const pc = await pic('24-after-undo')
  await G.lw(s, '2026-02-20')
  const c = short(await info('2026-02-20'))
  G.row(`${d}-G3-24 Undo pressed on the Inputs page`, 'RECORD', { filed: f.ok, pageBefore: page0, pageAfterUndo: page1, note: nn, windowsUp: win, warCellAfter: c, refusedBack: refusedN(await info('2026-02-20')) === 1 }, [pc])
  G.check(`${d}-G3-24 the leave goes and the refusal is back on the war`, refusedN(await info('2026-02-20')) === 1 && !/OL|LL\{a|LL\{w/.test(c), { warCell: c }, [await pic('24-war')])
})
// G3-19: replace 18 Feb by the bid door, then tap the old refused line
await sec('G3-19 tap old line', async () => {
  await G.lw(s, '2026-02-18')
  await G.bid(s, pid, '2026-02-18', { code: 'OL' })
  await G.goTo(s, 'inputs'); await sleep(900)
  await G.goTo(s, 'leavewar'); await sleep(1200)
  const bl = await G.bellOpen(s, `${d}-19-tap-open`)
  const lines = (await G.bellRead(s))?.lines.map(l => l.words) || []
  await G.lineTap(s, /Wed 18 Feb/, `${d}-19-tap`)
  await sleep(1000)
  const page = await G.curPage(s)
  const c = short(await info('2026-02-18')); const pl = await G.rowPlace(s, pid, '2026-02-18')
  G.row(`${d}-G3-19 tapping the old "refused" line for 18 Feb`, 'RECORD', { bellOpened: bl, lines, pageAfter: page, cell18: c, dayColumnLeft: pl.col?.left, rowInView: pl.inView }, [await pic('19-tap-result')])
  await G.lw(s, '2026-02-02')
})
// closed days: the clock moves to 11 Feb
await p.ctx.clock.setSystemTime(new Date('2026-02-11T09:00:00+08:00'))
await G.swap(s, 'us'); await G.lw(s, '2026-02-02')
say('after clock move', await s.page.evaluate(() => new Date().toString()))
const closedState = short(await info('2026-02-02'))
await pic('10-closed-days')
const cases = [['a', 'All day', 'whole-day OL'], ['b', 'AM', 'AM-only OL'], ['c', 'PM', 'PM-only OL']]
for (const [k, portion, label] of cases) await sec('G3-10' + k, async () => {
  const iso = days[k]
  const before = short(await info(iso))
  const f = await G.fileLeave(s, { person: pid, type: 'OL', start: iso, portion, name: `${d}-10${k}-file` })
  await G.lw(s, iso)
  const after = await info(iso)
  const bl = await G.bellLines(s, `${d}-10${k}-bell`)
  await G.undo(s, `${d}-10${k}-undo`); const nu = await G.note(s)
  const un = short(await info(iso))
  await G.redo(s, `${d}-10${k}-redo`); const nr = await G.note(s)
  const re = short(await info(iso))
  const exp = { a: [0, 0], b: [0, 1], c: [1, 0] }[k]   // [waiting left, refused left]
  const ok = f.ok && waitN(after) === exp[0] && refusedN(after) === exp[1]
  G.check(`${d}-G3-10(${k}) ${label} on a closed day: waiting AM / refused PM`, ok, { before, filedOk: f.ok, notes: f.notes, after: short(after), bellLinesAll: bl.lines.length, bellReplaces: bl.lines.filter(l => /replac|added|taken/i.test(l)), undo: un, undoNote: nu, redo: re, redoNote: nr, wantWaitingLeft: exp[0], wantRefusedLeft: exp[1] }, [await pic(`10${k}-end`)])
})
// G3-12: closed day 5 Feb, refused LL; R files LL on Inputs then deletes it
await sec('G3-12', async () => {
  const iso = '2026-02-05'
  const f = await G.fileLeave(s, { person: pid, type: 'LL', start: iso, name: `${d}-12-file` })
  await G.lw(s, iso); const mid = short(await info(iso))
  // delete it on the Inputs page: open the day, the row, Delete
  await G.inputsMonth(s, iso)
  await press(s, `[data-icday="${iso}"]`, null, 700)
  const row = await s.page.evaluate(() => { const e = document.querySelector('[data-testid^="idy-row-"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
  if (row) await press(s, row, null, 800)
  const delBox = await G.boxByText(s, '.floatwin.inpedwin', 'Delete', 'button')
  if (delBox) { await press(s, delBox, `${d}-12-delete`, 800); const conf = await G.boxByText(s, 'body', /^(Delete|Yes.*|Confirm|Really delete\??)$/, 'button'); if (conf && await G.shown(s, '#inpEditSave') === false) { await press(s, conf, `${d}-12-delete2`, 800) } }
  say('  delete: window state', await G.shown(s, '#inpEditSave'), (await G.outsideLW(s)).filter(x => /Delete|sure|Confirm/i.test(x)).join(' ;; '))
  if (await G.shown(s, '.floatwin.inpedwin .win-x')) await press(s, '.floatwin.inpedwin .win-x', null, 500)
  if (await G.shown(s, T('win-inputsday-x'))) await press(s, T('win-inputsday-x'), null, 400)
  await G.lw(s, iso); const end = short(await info(iso))
  const bl = await G.bellLines(s, `${d}-12-bell`)
  G.row(`${d}-G3-12 refusal cleared after bidding closes: grid, bell`, 'RECORD', { filed: f.ok, gridAfterFile: mid, gridAfterDelete: end, bellRefusedStillThere: bl.lines.some(l => /Thu 5 Feb.*refused/.test(l)), bellLines: bl.lines }, [await pic('12-end')])
})
await G.finish()
