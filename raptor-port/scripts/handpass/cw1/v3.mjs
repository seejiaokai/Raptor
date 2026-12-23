import * as I from './lib.mjs'
const T = [['WAVE 1:0900', 'WAVE 1: 09:00', '09:00', '09:00'], ['W1:0900', 'W1: 09:00', '09:00', '09:00'], ['W1: 0900', 'W1: 09:00', '09:00', '09:00'], ['W1:09:00', 'W1: 09:00', '09:00', '09:00'],
  ['WAVE 1:09:00', 'WAVE 1: 09:00', '09:00', '09:00'], ['wave 12:0900H', 'wave 12: 09:00H', '09:00H', '09:00'], ['09:00:00', '09:00:00', '09:00', '09:00'], ['VL 09:00:00', 'VL 09:00:00', '09:00', '09:00'], ['WAVE 09:00:00', 'WAVE 09:00:00', '09:00', '09:00'],
  ['WAVE 1:900', 'WAVE 1:900', '', null], ['W1:900', 'W1:900', '', null], ['WAVE 1:900 BRIEF 10:20', 'WAVE 1:900 BRIEF 10:20', '10:20', '10:20']]
const LEAVES = ['Enter', 'Tab', 'blank', 'button'], surfs = (process.env.SURF || 'week,board').split(',')
await I.run('v3', ['desk', 'wk', 'cr'], async (w, k) => {
  for (const s of surfs) {
    const all = k === 'desk'
    for (const [li, leave] of LEAVES.entries()) {
      if (!all && li) continue; if (process.env.LV && !process.env.LV.split(',').includes(leave)) continue
      await I.mon1(w, s, 'START 08:00'); let prev = 'START 08:00'
      for (const [i, [typed, saved, bold, at]] of T.entries()) {
        if (process.env.N && !process.env.N.split(',').includes(String(i))) continue
        const lv = all ? leave : LEAVES[(i + (s === 'board' ? 1 : 0) + (k === 'wk' ? 2 : 0)) % 4], id = `V3 ${k} ${s} ${lv} "${typed}"`
        const look = async () => { const r = await I.read(w, s); return [r.stored, r.drawn, r.bold, (await I.inAt(w))[0], !!r.note] }
        await I.typeLine(w, s, 0, 0, 0, typed, lv)
        if (lv === 'button') { const m = await w.page.locator('.stmenu').count(); if (!m) I.rec(id, 'the C menu did not open'); await I.pressAt(w, 5, 300); await I.sleep(250) }
        const want = [[saved], [saved], [bold], at, at == null], got = await look()
        I.check(id, got, want)
        if (at == null && li === 0) { I.rec(id + ' note', (await I.read(w, s)).note); await I.shotAround(w, `v3-${k}-${s}-${i}`, I.lineSel(s, 0, 0, 0), 60, 90) }
        if (i === 0 || i === 5 || i === 11) if (li === 0) await I.shotAround(w, `v3-${k}-${s}-${i}`, I.lineSel(s, 0, 0, 0), 60, 90)
        await I.typeLine(w, s, 0, 0, 0, null, lv === 'button' ? 'blank' : lv); I.check(id + ' visited again', await look(), want)
        if (prev !== saved) await I.undoB(w, s); if (prev !== saved) I.check(id + ' one Undo', (await I.read(w, s)).stored, [prev]); if (prev !== saved) await I.redoB(w, s); prev = saved
      }
      await I.reload(w); await I.show(w, s, 0); const r = await I.read(w, s); I.check(`V3 ${k} ${s} ${leave} last, after a reload`, [r.stored, r.bold], [[prev], [T.find(t => t[1] === prev)?.[2] ?? '']])
    }
    // on a published day: the first typed over its saved form
    await I.mon1(w, s, 'WAVE 1:0900'); I.rec(`V3 ${k} ${s} published`, await I.publish(w, s)); await I.sleep(300)
    const before = await I.pend(w, s); I.rec('before', before)
    await I.typeLine(w, s, 0, 0, 0, 'WAVE 1:0900', 'Tab'); I.rec('straight after Tab', [await I.active(w), await I.pend(w, s)]); await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 })
    I.check(`V3 ${k} ${s} published, typed over its saved form`, [(await I.read(w, s)).stored, await I.pend(w, s)], [['WAVE 1: 09:00'], before]); await I.shot(w, `v3-${k}-${s}-published`)
    // control: another time does count
    await I.typeLine(w, s, 0, 0, 0, 'WAVE 1:0930', 'Tab'); I.rec('control, another time, straight after Tab', [await I.active(w), await I.pend(w, s)]); await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 }); I.rec('control, another time, box left', await I.pend(w, s))
    await I.press(w, `${I.root(s)} [data-unpub="0"]`); await I.sleep(300)
    if (await w.page.locator(`${I.root(s)} [data-unpub="0"]`).count()) await I.press(w, `${I.root(s)} [data-unpub="0"]`)
  }
})
