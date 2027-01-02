/* the letters the holiday form shows, and the letters it saves; the event window beside it; the public-holiday fields of a sheet row */
import { run, J } from './ev-lib.mjs'
import { h } from './h.mjs'
await run([
  ...['P', 'L'].map(S => ['o13-letters', S, async k => { const H = h(k); await k.camp(); await k.page('inputs'); await k.holidays(); await H.newHol('off', 'Fair', J(21)); await k.hol(J(21)); await k.type('hol-name', 'Fair B'); await k.wait(1500); await H.form('name typed'); await k.key('Tab'); await k.wait(400); await H.form('the Name box left'); await k.pic('form-before-save'); await k.press('hol-save', 900); await k.hol(J(21)); await H.form('opened again'); await k.pic('form-again'); await k.press('hol-cancel'); await H.shutCal(); await k.war(); k.say('grid', await k.grid()); await k.pic('grid')
    await k.open(14); await k.type('event-text', 'Camp B'); await k.key('Tab'); await k.wait(600); await H.ev('event window, name typed'); await k.pic('event-typed'); await k.press('event-apply', 900); k.say('grid', await k.grid()) }]),
  /* a sheet whose one new line lies in 2027, read under the head "2026" */
  ['o14-year', 'P', async k => { const H = h(k); await k.page('inputs'); await k.holidays(); await H.sheet('two', ['2026-01-06,2026-01-06,Fest,Off day,FES', '2027-01-06,2027-01-06,Fest,Off day,FES']); await k.pic('read'); await k.press('hol-pv-cancel', 500) }],
])
