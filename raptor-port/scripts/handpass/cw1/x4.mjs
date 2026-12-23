import * as I from './lib.mjs'
await I.run('x4', ['desk'], async (w, k) => {
  I.rec('mon1', await I.mon1(w, 'week', ['VL IN TIME 09:00', 'RU IN TIME 10:00']))
  I.rec('evd', await w.page.evaluate(() => { const E = window.EVD; return JSON.stringify(E && E[0] && (E[0].slipway || Object.keys(E[0]).slice(0, 20))) }))
  I.rec('evd2', await w.page.evaluate(() => { const E = window.EVD; const s = JSON.stringify(E); return Object.keys(E).slice(0, 5) + ' ' + s.length + ' ' + s.slice(0, 900) }))
  I.rec('rest', await w.page.evaluate(() => JSON.stringify(window.REST).slice(0, 600)))
})
