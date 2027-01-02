import { run } from './ev-lib.mjs'
import * as c from './c-lib.mjs'
const camp = async k => { await k.type('event-text', 'camp'); await k.key('Enter') }
const shut = async k => { for (const s of ['types-done', 'events-close']) if (await k.has(s)) await k.press(s, 500); if (await k.has('settings-sheet')) { await k.key('Escape', 400); if (await k.has('settings-sheet')) await k.press('settings-close', 400) } }
/* a press on Undo or Redo with the event window open: what asks, what is left */
const step = async (k, w, lab, answer) => {
  const a = await k.arrow(w); await k.press(`#${w}Btn`, 800, lab); const asked = await k.has('discard-card')
  k.say(`${lab}: arrow`, a, '| asked', asked, asked ? await k.text('discard-card') : '', '| note', await k.note(), '| up', await k.up(), '| page', await k.where())
  for (const x of asked ? answer : []) { await k.press(x === 'keep' ? 'discard-stay' : 'discard-go', 800, `${lab}-${x}`); k.say(`   ${x}: note`, await k.note(), '| up', await k.up(), '| name', await k.has('event-text') ? await k.L('event-text').inputValue() : 'window closed', '| arrow now', await k.arrow(w), '| grid', await k.grid()) }
  if (!asked) k.say('   window', await k.has('event-text') ? 'open with ' + await k.L('event-text').inputValue() : 'closed', '| grid', await k.grid(), '| arrow now', await k.arrow(w))
  return asked
}
const STEPS = {
  event: k => k.make(21, 'Visit', 'free'),
  bar: async k => { await k.press('event-0-2026-07-21', 900); await k.press('event-other', 300); await k.type('event-text', 'Fair'); await k.press('event-scope-range', 400); await k.date('2026-07-23'); await k.press('event-mode-merge', 300); await k.press('event-apply', 900) },
  preset: async k => { await k.list(); await k.press('events-presets', 800); await k.type('evtype-name-2', 'No Lve'); await k.key('Enter'); await k.pic('preset'); await shut(k) },
  row: async k => { await k.press('settings-open', 700); await k.press('event-add', 800); await shut(k) },
  bid: async k => { await k.press('cell-ammo-2026-07-22', 800); await k.press('bid-LL', 900); await k.key('Escape', 400) },
  meeting: async k => { await k.input('Blade', 'Meeting', 16, 'Brief'); await k.war() },
}
const job = (name, dirty) => [`c3${dirty ? 'c' : 'd'}-${name}`, 'P', async k => {
  await k.camp(); await STEPS[name](k); await c.state(k, 'the step made'); await k.press('month-JUL', 900)
  await k.open(14); if (dirty) await camp(k); await step(k, 'undo', 'undo', ['discard'])
  if (await k.where() !== 'page-leavewar') { await k.war(); await k.pic('back'); k.say('back on the Leave War: up', await k.up(), 'name', await k.has('event-text') ? await k.L('event-text').inputValue() : 'window closed') }
  if (await k.has('event-sheet')) { await k.press('event-cancel', 700, 'x'); k.say('✕: asks', await k.has('discard-card')); if (await k.has('discard-card')) await k.press('discard-go', 700) }
  await k.press('month-JUL', 900); await k.open(14); if (dirty) await camp(k); await step(k, 'redo', 'redo', ['discard']); await k.pic('end')
}]
const P = Object.keys(STEPS)
const a = async k => {
  await k.camp(); await k.away(); await k.holidays(); await k.hol('2026-07-14'); await k.press('holcal-day-2026-07-15', 300); await k.press('hol-save', 800, 'asked'); k.say('ASKED', await k.card()); await k.press('discard-go', 900, 'saved'); k.say('saved', await k.lines(), await k.up()); await k.press('win-days-x', 600)
  await k.war(); await k.pic('war'); await k.open(14); await camp(k); await step(k, 'undo', 'undo1', ['keep']); await step(k, 'undo', 'undo1b', ['discard'])
  if (await k.where() !== 'page-leavewar') await k.war(); await k.open(14); await camp(k); await step(k, 'redo', 'redo1', ['discard'])
  if (await k.where() !== 'page-leavewar') await k.war(); await k.open(14); await camp(k); await step(k, 'undo', 'undo2', ['discard']); await k.reload(); await k.war(); k.say('reloaded', await k.grid())
}
const behind = async k => { // the Undo pressed on Inputs, the window open behind it
  await k.camp(); await k.page('inputs'); await k.holidays(); await k.hol('2026-07-14'); await k.press('holcal-day-2026-07-15', 300); await k.press('hol-save', 900); await k.press('win-days-x', 600)
  await k.away(); await step(k, 'undo', 'undo-on-inputs', ['keep', ]); await step(k, 'undo', 'undo-on-inputs2', ['discard']); await k.war(); await c.state(k, 'back'); await k.pic('back')
}
const desk = async k => { // D: ✕ first; and is there any way to Undo with the window open?
  await k.camp(); await k.make(21, 'Visit', 'free'); await k.open(14); await camp(k); k.say('over', await k.over(['#undoBtn', '#redoBtn', 'event-cancel'])); const ar = await k.arrow()
  await k.key('Control+Z', 600); k.say('Control+Z in the box: name', await k.L('event-text').inputValue(), '| arrow', await k.arrow(), '| up', await k.up()); await camp(k)
  await k.L('event-tag-free').focus().catch(() => {}); await k.key('Control+Z', 700); k.say('Control+Z with the keys on a button: name', await k.has('event-text') ? await k.L('event-text').inputValue() : 'closed', '| arrow before', ar, 'after', await k.arrow(), '| up', await k.up(), await k.card()); await k.pic('ctrl-z')
  if (await k.has('discard-card')) await k.press('discard-stay', 500)
  await k.poke('#undoBtn', 800); await k.pic('undo-poked'); k.say('a press where Undo is: up', await k.up(), await k.card(), 'arrow', await k.arrow()); if (await k.has('discard-card')) await k.press('discard-stay', 500)
  await k.press('event-cancel', 700, 'x'); k.say('✕ asks', await k.card()); await k.press('discard-go', 700); k.say(await k.undo()); await c.state(k, 'undone'); await k.open(14); await camp(k); await k.press('event-cancel', 600); await k.press('discard-go', 600); k.say(await k.redo()); await c.state(k, 'redone')
}
const fresh = async k => { // (e) a NEW event's window, untouched then changed
  await k.camp(); await k.make(21, 'Visit', 'free'); await k.press('month-JUL', 900); await k.press('event-0-2026-07-22', 900); await step(k, 'undo', 'new-untouched', []); await k.press('event-0-2026-07-22', 900); await k.press('event-other', 300); await k.type('event-text', 'F'); await k.key('Enter'); await step(k, 'redo', 'new-changed', ['keep', ]); await step(k, 'redo', 'new-changed2', ['discard'])
}
const presets = async k => { // (e) Edit presets up over a changed event
  await k.camp(); await k.make(21, 'Visit', 'free'); await k.press('month-JUL', 900); await k.open(14); await camp(k); await k.press('event-edit-types', 800, 'presets-up'); k.say('over', await k.over(['#undoBtn'])); await step(k, 'undo', 'undo-over-presets', ['keep']); await step(k, 'undo', 'undo-over-presets2', ['discard']); await c.state(k, 'end')
}
const S = { one: [['c3a', 'P', a], ['c3a-behind', 'P', behind], ['c3b', 'D', desk], ['c3e-new', 'P', fresh], ['c3e-presets', 'P', presets]], two: P.map(n => job(n, true)), three: P.map(n => job(n, false)) }
await run(S[process.env.SET])
