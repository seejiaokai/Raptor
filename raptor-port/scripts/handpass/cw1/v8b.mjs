import * as I from './lib.mjs'
process.env.LIBONLY = '1'; const { signOnly } = await import('./v7.mjs')
/* four names signed on a published day, a change made and put back by hand: do the names stand? In-time line, remark, store */
await I.run('v8b', ['desk'], async (w, k) => {
  const s = 'week', off = () => I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 }), short = p => [p.btn[0], 'names ' + p.signed, p.marks]
  await I.mon1(w, s, 'VL IN TIME 09:00'); await I.publish(w, s); await signOnly(w, s); await I.sleep(300); I.rec(I.TAG + 'signed', short(await I.pend(w, s)))
  await I.typeLine(w, s, 0, 0, 0, 'VL IN TIME 09:30', 'blank'); I.rec(I.TAG + 'in-time changed', short(await I.pend(w, s))); await I.typeLine(w, s, 0, 0, 0, 'VL IN TIME 09:00', 'blank'); I.rec(I.TAG + 'in-time put back', short(await I.pend(w, s))); await I.shot(w, 'v8-desk-names-after-put-back')
  await signOnly(w, s); await I.sleep(200); I.rec(I.TAG + 'signed', short(await I.pend(w, s)))
  await I.typeLine(w, s, 0, 0, 0, 'VL IN TIME 0900', 'blank'); I.rec(I.TAG + 'typed over with the same time', short(await I.pend(w, s)))
  await signOnly(w, s); const rm = '#eWeek [data-txt="fr:0.0.0.0"]', r0 = await I.L(w, rm).textContent()
  for (const t of [r0 + 'X', r0]) { await I.press(w, rm); await I.key(w, 'Control+A'); await w.page.keyboard.type(t); await off(); I.rec(I.TAG + 'remark ' + t, short(await I.pend(w, s))) }
  await signOnly(w, s); await I.press(w, '#eWeek [data-store="0.0.0.0.tpod"]'); I.rec(I.TAG + 'TPOD off', short(await I.pend(w, s)))
  await I.press(w, '#eWeek [data-stcfg="0.0.0.0"]'); await I.press(w, '.stmenu [data-cfg="tpod"]', { noscroll: true }); await off(); I.rec(I.TAG + 'TPOD on again', short(await I.pend(w, s)))
  await signOnly(w, s); await I.typeLine(w, s, 0, 0, 0, 'VL IN TIME 09:30', 'blank'); await I.undoB(w, s); I.rec(I.TAG + 'in-time changed, then Undo', short(await I.pend(w, s)))
})
