import * as I from './lib.mjs'
/* after a callsign is typed (caret still in), does the next press on another control work first time? */
await I.run('v9e', [process.env.KIND || 'desk'], async (w, k) => {
  const p = w.page, S = '#schedBoard'
  await I.show(w, 'board', 0); await I.press(w, `${S} [data-wvadd="0"]`); await I.press(w, '.wavemenu [data-wmkind=""]', { noscroll: true })
  const st = () => p.evaluate(() => ({ lines: window.DAYS[0].waves[2].formations.length, wv: window.DAYS[0].waves.length, it: (window.DAYS[0].waves[2].intimes || []).length, menu: document.querySelectorAll('.stmenu,.wavemenu').length, cx: !!document.querySelector('#cxPop:not([hidden])'), arm: window.ARM && window.ARM.key }))
  let i = 0
  for (const [n, sel, shut] of [['+ Line', '[data-gline="0.2"]'], ['+ In-time', '[data-itadd="0|2"]'], ['C (stores list)', '[data-stcfg="0.2.0.0"]', 1], ['CX', '[data-lcx="0.2.0.0"]', 1], ['+ Wave', '[data-wvadd="0"]', 1], ['empty front seat', '[data-slot="0.2.0.0.p"]'], ['empty duty seat', '[data-slot^="a:0."].empty, [data-slot^="d:0."].empty']]) try {
    await I.press(w, `${S} [data-bfld="ff:0.2.0.cs"]`); await I.key(w, 'Control+A'); await p.keyboard.type('X' + 'ABCDEFGH'[i++]); const a = await st()
    await I.press(w, `${S} ${sel.split(', ').join(`, ${S} `)}`); const b = await st(), d = Object.keys(a).filter(x => a[x] !== b[x]); I.rec(`${I.TAG}${k} caret in a changed callsign, then ${n}`, d.length ? 'worked: ' + d.join() : 'NOTHING HAPPENED')
    if (shut && d.length) { await I.key(w, 'Escape'); await I.sleep(300) }
  } catch (e) { I.rec(`${k} ${n} broke`, String(e.message).slice(0, 140)) }
})
