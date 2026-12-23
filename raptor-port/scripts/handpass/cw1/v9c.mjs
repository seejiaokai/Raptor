import * as I from './lib.mjs'
/* which box's typing costs the next press on an empty seat? */
await I.run('v9c', [process.env.KIND || 'desk'], async (w, k) => {
  const p = w.page, S = '#schedBoard', seat = '0.2.0.0.p', target = `${S} [data-slot="${seat}"]`
  const armed = () => p.evaluate(s => !!window.ARM && window.ARM.key === s, seat)
  await I.show(w, 'board', 0); await I.press(w, `${S} [data-wvadd="0"]`); await I.press(w, '.wavemenu [data-wmkind=""]', { noscroll: true })
  let n = 0
  const go = async (nm, sel, text, leave) => { if (process.env.ONLY && process.env.ONLY !== nm) return
    try {
      await I.press(w, sel); if (text != null) { await I.key(w, 'Control+A'); await p.keyboard.type(text) } if (leave) await I.key(w, leave); await I.sleep(250)
      const c = await I.active(w); await I.press(w, target); const a = await armed()
      I.rec(`${I.TAG}${k} ${nm}: caret was in ${c}; first press armed the seat`, String(a))
      if (!a) { if (n++ < 2) await I.shot(w, `v9-${k}-seat-lost-${nm.replace(/[^a-z]+/gi, '-')}`); await I.press(w, target); I.rec('   second press armed it', String(await armed())) }
      if (await armed()) await I.press(w, target)
      if (await armed()) I.rec('   still armed', 'yes')
    } catch (e) { I.rec(`${k} ${nm} broke`, String(e.message).slice(0, 160)) }
  }
  const b = f => `${S} [data-bfld="ff:0.2.0.${f}"]`
  await go('callsign typed', b('cs'), 'XA'); await go('callsign typed, Enter', b('cs'), 'XB', 'Enter'); await go('callsign only visited', b('cs'))
  await go('take-off typed with its colon', b('to'), '10:30'); await go('take-off typed bare', b('to'), '1045'); await go('take-off typed, Enter', b('to'), '1050', 'Enter'); await go('take-off only visited', b('to')); await go('landing typed', b('ld'), '1200')
  await go('mission typed', b('msn'), 'BFM')
  await go('remark typed', `${S} [data-bfld="fr:0.2.0.0"]`, 'NOTE')
})
