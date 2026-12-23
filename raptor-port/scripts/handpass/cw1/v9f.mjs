import * as I from './lib.mjs'
/* the lost first press: from an In-time line, on an empty seat and on a name, on both pages */
await I.run('v9f', [process.env.KIND || 'desk'], async (w, k) => {
  const p = w.page
  for (const s of ['board', 'week']) {
    await I.show(w, s, 0); const R = s === 'board' ? '#schedBoard' : '#eWeek'
    const slot = await p.evaluate(R => [...document.querySelectorAll(R + ' [data-slot^="0."]')].filter(e => e.getClientRects().length && !e.querySelector('.puck')).map(e => e.dataset.slot)[0], R)
    const st = () => p.evaluate(() => [window.ARM && window.ARM.key, document.querySelectorAll('.puck.sel,.rpuck.sel').length])
    const cases = [['a name', `${R} [data-slot="0.0.0.0.p"] .puck`]]; if (slot) cases.unshift(['an empty flying seat', `${R} [data-slot="${slot}"]`])
    for (const [n, sel] of cases) for (const [from, box, t] of [['(only visited) In-time line', I.lineSel(s, 0, 0, 0), null], ['In-time line', I.lineSel(s, 0, 0, 0), 'VL IN TIME 0' + (s === 'board' ? 8 : 7) + '1' + (n === 'a name' ? 0 : 5)], ['remark', s === 'board' ? `${R} [data-bfld="fr:0.0.0.0"]` : `${R} [data-txt="fr:0.0.0.0"]`, 'R' + s + n.length]]) try {
      await I.press(w, box); if (t) { await I.key(w, 'Control+A'); await p.keyboard.type(t) } const a = await st(); await I.press(w, sel); const b = await st()
      I.rec(`${I.TAG}${k} ${s}: caret in a ${t ? 'changed ' : ''}${from}, then ${n}`, JSON.stringify(a) === JSON.stringify(b) ? 'NOTHING HAPPENED' : 'worked ' + JSON.stringify(b)); await I.press(w, sel); if (JSON.stringify(a) === JSON.stringify(b)) await I.press(w, sel)
    } catch (e) { I.rec(`${k} ${s} ${from} ${n} broke`, String(e.message).split('\n')[0].slice(0, 140)) }
  }
})
