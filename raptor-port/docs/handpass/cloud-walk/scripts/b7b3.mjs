/* b7 (b), the last record: the second quick press where the OIL list comes up (14 Jul made a public holiday in the Holidays form, work filed on it). F */
import { run } from './ev-lib.mjs'
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| OIL', await k.text('win-oilday'), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note(), '| card', await k.card())
await run([120, 250].map(gap => [`b7b3-oil-${gap}`, 'F', async k => {
  await k.camp(); await k.away(); await k.holidays(); await k.hol('2026-07-14'); await k.press('hol-kind-ph', 400); await k.press('hol-save', 700); await k.pic('question'); await state(k, 'the question')
  await k.twice('discard-go', gap); await k.pic('after-twice'); await state(k, 'Discard twice'); await k.wait(900); await state(k, 'a second later')
}]), 2)
