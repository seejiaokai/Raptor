/* the host's re-walk of the code reads' three fixes (chat 273, 4 Dec 26), on the rebuilt bundle, through the app's controls:
   F1 two equal lines (Add row twice), the FIRST edited — one changed line, no removed place, after AL1 too
   F2 a wave taken off by AL1, the Original loaded back onto the working copy — its lines all waiting, no removed places
   F3 Done pressed with the keys still in a box (the iPhone's order: element.click(), no blur) — the button and the lines agree
   run from raptor-port: TM_URL=http://localhost:4174/ SZ=D|P node <this file> */
import * as L from './tm-lib.mjs'
const SZ = process.env.SZ || 'D'
const DI = 2, GI = 1                       // Wednesday, its second wave — untouched by the fixture's Tuesday
const PH = '1 X … / … / … / …'
const fresh = async () => { const w = await L.world(SZ); await L.signIn(w.p); await L.go(w.p, 'editsched'); await L.weekDay(w.p, DI); return w }
const read = async (p, tag) => { await L.openAir(p, '#eWeek', DI, GI); const r = await L.rowsKey(p); const btn = await L.airBtn(p, '#eWeek', DI, GI); L.log(`${tag}: ${r}  | button ${btn && btn.m}`); await L.airPic(p, tag); await L.closeAir(p); return { r, btn: btn && btn.m } }

{ /* F1 */
  const { b, p } = await fresh()
  L.log('F1 lines', await L.setLines(p, '#eWeek', DI, GI, [PH, PH]))
  L.log('F1 publish', JSON.stringify(await L.publishDay(p, DI)))
  await L.openAir(p, '#eWeek', DI, GI); await L.typeLine(p, 0, '1 X TANKER / AR NORTH / FL220 / 0930H - 1100H'); await L.closeAir(p)
  const a = await read(p, `RW2-F1-${SZ}-1-first-edited-waiting`)
  L.check(`RW2 F1 ${SZ} waiting`, !a.r.includes('—') && a.r.includes('|n1'), 'one changed line, waiting; no removed place', a.r)
  L.log('F1 AL1', JSON.stringify(await L.publishAL(p, DI)))
  const c = await read(p, `RW2-F1-${SZ}-2-after-AL1`)
  L.check(`RW2 F1 ${SZ} AL1`, !c.r.includes('—') && c.r.includes('|c1'), 'after AL1: the edited line solid, no removed place', c.r)
  L.log('errs', JSON.stringify(p.errs)); await b.close()
}
{ /* F3 — Done with the keys in the box, then the same with ✕ */
  const { b, p } = await fresh()
  L.log('F3 lines', await L.setLines(p, '#eWeek', DI, GI, ['AAA LINE ONE', 'BBB LINE TWO']))
  L.log('F3 publish', JSON.stringify(await L.publishDay(p, DI)))
  await L.openAir(p, '#eWeek', DI, GI)
  await L.typeLine(p, 0, 'AAA LINE ONE EDIT', { leave: false })
  await p.evaluate(() => document.getElementById('airDone').click())     // a tapped button that takes no keys
  await L.wait(p, 500)
  const btn = await L.airBtn(p, '#eWeek', DI, GI)
  L.log('F3 after Done: button', JSON.stringify(btn), 'traffic', JSON.stringify(await L.traffic(p, DI, GI)))
  await L.pic(p, `RW2-F3-${SZ}-1-button-after-done`, `#eWeek [data-air="${DI}|${GI}"]`, 40)
  const a = await read(p, `RW2-F3-${SZ}-2-reopen`)
  L.check(`RW2 F3 ${SZ} Done`, btn && btn.m === 'n1' && a.r.startsWith('AAA LINE ONE EDIT|n1'), 'the button waiting AL1 and the line waiting AL1 — they agree', `${btn && btn.m} / ${a.r}`)
  await L.openAir(p, '#eWeek', DI, GI)
  await L.typeLine(p, 1, 'BBB LINE TWO EDIT', { leave: false })
  await p.evaluate(() => document.getElementById('airClose').click())
  await L.wait(p, 500)
  const c = await read(p, `RW2-F3-${SZ}-3-after-close-x`)
  L.check(`RW2 F3 ${SZ} ✕`, c.r.includes('BBB LINE TWO EDIT|n1'), 'the window\'s ✕ commits the line too', c.r)
  await L.undo(p); await L.wait(p, 400)
  const u = await read(p, `RW2-F3-${SZ}-4-undo`)
  L.check(`RW2 F3 ${SZ} undo`, u.r.includes('BBB LINE TWO|') && !u.r.includes('BBB LINE TWO EDIT'), 'one Undo takes back the line closed by ✕ — it was a step of its own', u.r)
  L.log('errs', JSON.stringify(p.errs)); await b.close()
}
{ /* F2 */
  const { b, p } = await fresh()
  L.log('F2 lines', await L.setLines(p, '#eWeek', DI, GI, ['CCC WAVE LINE', 'DDD WAVE LINE']))
  L.log('F2 publish', JSON.stringify(await L.publishDay(p, DI)))
  const rid = await p.evaluate(([di, gi]) => window.DAYS[di].waves[gi].rid, [DI, GI])
  L.log('board', await L.openBoard(p, DI))
  L.log('✕ Wave', await L.press(p, `#sbBoard [data-gdel="${DI}.${GI}"]`)); await L.wait(p, 500)
  const ask = p.locator('#sbBoard [data-gdel]').filter({ visible: true }) // a second press if the button asks first
  L.log('waves now', await p.evaluate(di => window.DAYS[di].waves.map(w => w.label), DI))
  await L.closeBoard(p); await L.weekDay(p, DI)
  L.log('F2 AL1', JSON.stringify(await L.publishAL(p, DI)))
  L.log('look Original', await L.lookBack(p, DI, 0)); await L.weekDay(p, DI)
  L.log('restore', await L.press(p, `#eWeek [data-restore="${DI}"]`)); await L.wait(p, 500)
  const again = p.locator(`#eWeek [data-restore="${DI}"]`).filter({ visible: true }).first(); if (await again.count()) { L.log('confirm restore'); await again.click(); await L.wait(p, 600) }
  L.log('note', await L.note(p))
  await L.weekDay(p, DI)
  const gi = await p.evaluate(([di, rid]) => window.DAYS[di].waves.findIndex(w => w && w.rid === rid), [DI, rid])
  L.log('wave back at', gi)
  await L.openAir(p, '#eWeek', DI, gi); const r = await L.rowsKey(p); const btn = await L.airBtn(p, '#eWeek', DI, gi)
  L.log(`RW2-F2-${SZ}: ${r} | button ${btn && btn.m}`); await L.airPic(p, `RW2-F2-${SZ}-1-wave-back`); await L.closeAir(p)
  L.check(`RW2 F2 ${SZ}`, gi >= 0 && !r.includes('—') && r.includes('CCC WAVE LINE|n2') && r.includes('DDD WAVE LINE|n2') && btn && btn.m === 'n2', 'the wave back: every line waiting AL2, no removed place, the button agrees', `${r} / ${btn && btn.m}`)
  L.log('errs', JSON.stringify(p.errs)); await b.close()
}
L.saveResults(`C:/Users/User/AppData/Local/Temp/claude/s/627713571416/scratchpad/rw2-${SZ}.json`)
L.log('RESULTS', JSON.stringify(L.results.map(r => `${r.res} ${r.id}`)))
