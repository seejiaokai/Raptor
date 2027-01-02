import { run } from './ev-lib.mjs'
import * as c from './c-lib.mjs'
/* her days left in every place */
export const figs = async (k, lab) => {
  await k.war(); await c.bal(k, lab + '-balances'); await k.press('bal-name-ammo', 800, lab + '-her-window'); k.say('HER WINDOW', lab, '::', (await k.text('person-window') || '').slice(0, 260)); await k.key('Escape', 500)
  if (await k.has('person-window')) k.say('   her window still up')
  await k.press('lw-tab-grid', 700); await k.press('month-JUL', 900)
  k.say('GRID', lab, '::', await k.grid(), '| her row', await k.p.evaluate(() => { const e = document.querySelector('[data-testid="cell-ammo-2026-07-15"]'); const r = e?.closest('tr,[class*=row]'); return [e?.innerText, (r?.innerText || '').replace(/\s+/g, ' ').slice(0, 80)] })); await k.pic(lab + '-grid')
}
export const lists = async (k, lab) => {
  await k.list(); k.say('EVENTS LIST', lab, '::', await k.lines()); await k.pic(lab + '-events'); await k.press('events-close', 600)
  if (await k.has('settings-sheet')) await k.key('Escape', 500)
  await k.page('inputs'); await k.holidays(); k.say('HOLIDAYS LIST', lab, '::', await k.lines()); await k.pic(lab + '-holidays'); await k.press('win-days-x', 600)
}
export const ll = async k => { await k.war(); await c.bal(k); await k.press('lw-tab-grid', 600); await k.press('month-JUL', 900); await k.press('cell-ammo-2026-07-15', 800); await k.press('bid-LL', 900); k.say('LL note', await k.note(), '| cell', await k.text('cell-ammo-2026-07-15')); await k.key('Escape', 400); await c.bal(k, 'with-LL'); await k.press('lw-tab-grid', 600) }
const a = async (k, undoFirst) => {
  await ll(k); await k.camp(); await k.press('event-0-2026-07-15', 900); await k.press('event-other', 300); await k.type('event-text', 'Camp'); await k.press('event-tag-off', 300); await k.press('event-apply', 900); await c.state(k, 'two Camps'); await c.bal(k, 'with-PH')
  await k.press('lw-tab-grid', 600); await k.press('month-JUL', 900)
  await k.away(); await k.holidays(); k.say('HOLIDAYS before', await k.lines()); await k.hol('2026-07-15'); await k.press('hol-delete', 700, 'asked'); k.say('ASKED', await k.card(), await k.up())
  await k.press('discard-stay', 700, 'kept'); k.say('kept: form', await k.L('hol-name').inputValue(), await k.up(), await k.lines())
  await k.press('hol-delete', 700); k.say('ASKED', await k.card()); await k.press('discard-go', 900, 'gone'); k.say('gone: up', await k.up(), 'lines', await k.lines(), 'note', await k.note(), 'arrow', await k.arrow())
  await k.press('win-days-x', 600)
  if (undoFirst) { k.say('UNDO', await k.undo()); await figs(k, 'undone'); k.say('REDO', await k.redo()); await figs(k, 'redone'); return }
  await figs(k, 'after'); await lists(k, 'after'); await k.reload(); await figs(k, 'reload'); await lists(k, 'reload')
  await k.reload('us'); await k.war(); k.say('RANGER grid', await k.grid()); await k.press('event-0-2026-07-14', 800, 'ranger-tap'); k.say('RANGER: box', await k.text('event-peek'), '| edit there?', await k.has('event-peek-edit'), '| up', await k.up()); await k.key('Escape', 400)
  await k.press('my-leave', 800, 'ranger-my-leave'); k.say('RANGER my leave', (await k.text('person-window') || '').slice(0, 200)); await k.key('Escape', 400); await k.page('inputs'); await k.pic('ranger-inputs')
  k.say('RANGER inputs gear', await k.has('#inGear')); if (await k.has('#inGear')) { await k.press('#inGear', 700, 'ranger-gear'); k.say('calendar item', await k.has('iset-days')) }
}
if (!process.env.C2LIB) await run([['c2a', 'P', k => a(k)], ['c2a-undo', 'P', k => a(k, true)]])
