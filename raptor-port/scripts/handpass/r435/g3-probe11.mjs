// g3-probe11 v1 — "Several people" in the Inputs window (setup only)
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-probe11 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('probe11-' + d, 'g3-probe11 v1')
const p = await G.mkP(phone); const s = await G.win(p)
await G.signIn(s, 'ad')
await G.inputsMonth(s, '2026-02-09')
await press(s, '[data-icday="2026-02-09"]', null, 700)
await press(s, '#icPopAdd', null, 900)
await press(s, T('pp-several'), `${d}-p11-several`, 800)
say('ctrl', (await G.within(s, '.floatwin.inpedwin')).filter(x => !/inpEdCal-day/.test(x)).join(' ;; '))
await G.finish()
