/* b7 (c), the Holidays form with the keys up, a second time and with the places measured: where stand Save, the question and its two buttons, with the keys' top edge at 440 */
import { run } from './ev-lib.mjs'
const at = (k, ids) => k.p.evaluate(ids => ids.map(i => { const e = [...document.querySelectorAll(`[data-testid="${i}"]`)].find(e => e.getBoundingClientRect().width > 1), b = e?.getBoundingClientRect(); return b ? `${i} ${Math.round(b.top)}-${Math.round(b.bottom)}${b.bottom <= 440 ? '' : ' UNDER THE KEYS'}` : i + ' none' }), ids)
const IDS = ['win-holiday', 'hol-name', 'hol-save', 'hol-delete', 'hol-room', 'discard-card', 'discard-go', 'discard-stay']
await run(['a', 'b'].map(n => ['own5-' + n, 'P', async k => {
  await k.camp(); await k.away(); await k.holidays(); await k.hol('2026-07-14'); k.say('no keys', await at(k, IDS)); await k.press('hol-name', 300); await k.p.keyboard.type('s'); await k.keysUp(440); await k.wait(600); await k.pic('keys-up'); k.say('keys up', await at(k, IDS))
  if (n === 'a') { const s = await k.at('hol-save'); k.say('Save pressed at', s); await k.raw(s.x, s.y) } else await k.key('Enter', 50)
  await k.wait(900); await k.pic('question'); k.say('the question', await k.card(), await at(k, IDS)); await k.keysUp(440); await k.wait(500); k.say('after the keys’ next report', await at(k, IDS)); await k.pic('question-settled')
  await k.keysUp(874); await k.wait(600); await k.pic('keys-down'); k.say('the keys down', await at(k, IDS))
}, { keys: true }]), 2)
