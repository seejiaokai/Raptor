/* a2: the event window untouched: no question */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
await run([
  ['a2a', 'P', async k => { const H = h(k)
    await k.camp(); await k.away(null); await k.holidays(); await k.press('hol-add', 700); await H.fill('off', 'Fair', '2026-07-21'); await k.press('hol-save-more', 700, 'save1'); await H.snap('save and add another'); await H.form('form'); await H.lines('1')
    await H.fill('off', 'Visit', '2026-07-22'); await k.press('hol-save', 900, 'save2'); await H.snap('save'); await H.lines('2'); await H.arrows('2'); await H.shutCal(); await k.war(null); await H.snap('war'); await k.press('month-JUL', 1000); k.say('grid', await k.grid()); await k.pic('war'); await k.reload(); await k.war(); k.say('grid after reload', await k.grid())
  }],
  ['a2b', 'P', async k => { const H = h(k)
    await k.camp(); await k.away(async () => { await k.type('event-text', 'camp'); await k.type('event-text', 'Camp'); await k.key('Enter') }); await k.holidays(); await k.press('hol-add', 700); await H.fill('off', 'Fair', '2026-07-21'); await k.press('hol-save-more', 700, 'save1'); await H.snap('save and add another'); await H.form('form'); await H.lines('1')
    await H.shutCal(); await k.war(null); await H.snap('war'); await k.press('month-JUL', 1000); k.say('grid', await k.grid()); await k.pic('war')
  }],
  ['a2c', 'P', async k => { const H = h(k)
    await k.camp(); await k.away(); await k.holidays(); await k.press('hol-add', 700); await H.fill('off', 'Fair', '2026-07-21'); await k.press('hol-save-more', 600, 'save1'); await H.snap('save and add another'); await H.drop('discarded', 800); await H.snap('Discard'); await H.form('form'); await H.lines('1'); k.say('lit kind', await k.p.evaluate(() => [...document.querySelectorAll('[data-testid^="hol-kind-"]')].map(e => e.dataset.testid + ' ' + (e.getAttribute('aria-pressed') ?? e.getAttribute('aria-checked') ?? e.className))))
    await H.fill('off', 'Visit', '2026-07-22'); await k.press('hol-save-more', 800, 'save2'); await H.snap('save 2'); await H.form('form 2'); await H.lines('2')
    k.say('undo', await k.undo()); await H.snap('undo'); await H.form('after Undo'); await H.lines('undo'); await k.pic('after-undo'); k.say('redo', await k.redo()); await H.snap('redo'); await H.form('after Redo'); await H.lines('redo'); await k.pic('after-redo')
    await H.shutCal(); await k.war(null); await H.snap('war'); await k.press('month-JUL', 1000); k.say('grid', await k.grid()); await k.pic('war')
  }],
])
