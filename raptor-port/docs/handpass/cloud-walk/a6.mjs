/* a6: what is not of this leave period, and what is refused */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
const back = async (k, H, lab = 'war') => { await H.shutCal(); await k.war(null); await H.snap(lab); await H.ev('event window'); await k.pic(lab) }
/* holidays made before the event window is left open */
const before = async (k, H, list) => { await k.camp(); await k.page('inputs'); await k.holidays(); for (const [kind, name, iso] of list) { await H.year(+iso.slice(0, 4)); await H.newHol(kind, name, iso) } await H.year(2026); await H.shutCal() }
const tryIt = async (k, H, lab, btn = 'hol-save') => { await k.press(btn, 800, lab); const c = await H.snap(lab); await H.form(lab); return c }
await run([
  ['a6a', 'P', async k => { const H = h(k)
    await k.camp(); await k.away(); await k.holidays(); await H.year(2027); await k.press('hol-add', 700); await H.fill('off', 'Fest', '2027-01-06'); await tryIt(k, H, 'added'); await H.lines('2027', '.')
    await k.hol('2027-01-06'); await k.type('hol-name', 'Fest B'); await tryIt(k, H, 'renamed'); await H.lines('2027', '.'); await k.hol('2027-01-06'); await tryIt(k, H, 'deleted', 'hol-delete'); await H.lines('2027', '.'); await back(k, H)
  }],
  ['a6b-into', 'P', async k => { const H = h(k)
    await before(k, H, [['off', 'Fest', '2027-01-06']]); await k.away(); await k.holidays(); await H.year(2027); await k.hol('2027-01-06'); await H.alone('2026-07-23'); await H.form('moved'); await tryIt(k, H, 'asked'); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('year shown', '.'); k.say('year', await k.text('hol-year')); await H.year(2026); await H.lines('2026'); await back(k, H); await k.press('month-JUL', 900); k.say('grid', await k.grid())
  }],
  ['a6b-out', 'P', async k => { const H = h(k)
    await before(k, H, [['off', 'Fair', '2026-07-21']]); await k.away(); await k.holidays(); await k.hol('2026-07-21'); await H.alone('2027-01-06'); await H.form('moved'); await tryIt(k, H, 'asked'); await H.drop('discarded', 900); await H.snap('Discard'); k.say('year', await k.text('hol-year')); await H.year(2026); await H.lines('2026'); await H.year(2027); await H.lines('2027', '.'); await back(k, H); await k.press('month-JUL', 900); k.say('grid', await k.grid())
  }],
  ['a6c', 'P', async k => { const H = h(k)
    await before(k, H, [['off', 'Fair', '2026-07-21']]); await k.war(null); await H.view('JAN - DEC 27'); await k.press('month-JAN', 1000)
    await k.press('event-0-2027-01-12', 900); await k.press('event-other', 300); await k.type('event-text', 'Camp'); await k.press('event-tag-free', 300); await k.press('event-apply', 900); k.say('Jan 27', await k.grid('2027-01'))
    await k.input('Blade', 'Meeting', 16, 'Brief'); await k.war(null); k.say('VIEW', await k.L('war-picker').evaluate(e => e.selectedOptions[0].textContent)); await k.press('month-JAN', 1000); await k.press('event-0-2027-01-12', 800); await k.press('event-peek-edit', 900); await k.type('event-text', 'camp'); await k.key('Enter'); await k.undo(); await H.snap('AWAY of 2027'); await k.holidays()
    await k.hol('2026-07-21'); await k.type('hol-name', 'Fair B'); await tryIt(k, H, 'renamed 2026'); await H.lines('2026'); await k.hol('2026-07-21'); await H.alone('2027-01-20'); await tryIt(k, H, 'moved to 2027'); await H.drop('discarded', 900); await H.snap('Discard'); await H.year(2027); await H.lines('2027', '.'); await back(k, H); k.say('Jan 27', await k.grid('2027-01'))
  }],
  ['a6d', 'P', async k => { const H = h(k)
    await before(k, H, [['off', 'Fair', '2026-07-21'], ['off', 'Visit', '2026-07-21']]); await k.away(); await k.holidays()
    await k.press('hol-add', 700); await k.press('hol-kind-off', 250); await k.type('hol-name', 'Fest'); await tryIt(k, H, 'no-day'); await k.date('2026-07-23', 'holcal'); await k.type('hol-short', '#'); await tryIt(k, H, 'hash'); await k.type('hol-short', 'FES')
    await H.alone('2026-12-30').catch(e => k.say(String(e).slice(0, 100))); await k.date('2027-01-02', 'holcal'); await H.form('run over the year'); await tryIt(k, H, 'over-the-year')
    if (await k.has('win-holiday')) { await H.alone('2026-07-21'); await H.form('21 Jul'); await tryIt(k, H, 'rows-full'); await k.press('hol-cancel', 500) } await H.lines('end', '.'); await back(k, H)
  }],
  ['a6e', 'P', async k => { const H = h(k)
    await k.camp(); await k.page('inputs'); await k.holidays(); await H.newHol('off', 'Fair', '2026-07-20'); await k.press('hol-add', 700); await H.fill('off', 'Visit', '2026-07-21'); await k.date('2026-07-23', 'holcal'); await k.press('hol-save', 900); await H.lines('made'); await H.shutCal(); await k.away(); await k.holidays(); await H.arrows('before')
    await k.hol('2026-07-20'); await tryIt(k, H, 'unchanged'); await H.arrows('after'); await k.hol('2026-07-21'); await tryIt(k, H, 'bar-unchanged'); await H.arrows('after bar'); await H.lines('end'); await back(k, H)
  }],
  ['a6f', 'P', async k => { const H = h(k)
    await k.camp(); await k.press('event-0-2026-07-20', 900); await k.press('event-quick-0', 300); await k.press('event-scope-range', 400); await k.date('2026-07-20'); await k.date('2026-07-22'); await H.ev('range'); await k.press('event-mode-repeat', 300); await k.pic('repeat'); await k.press('event-apply', 900); if (await k.has('win-oilday')) await H.later(); k.say('grid', await k.grid()); await k.away(); await k.holidays(); await H.lines('before'); await k.hol('2026-07-20'); await H.form('opened'); await tryIt(k, H, 'saved-unchanged'); if (await k.has('discard-card')) { await H.drop('discarded', 900); await H.snap('Discard') } if (await k.has('win-oilday')) await H.later(); await H.lines('after'); await H.arrows('after'); await back(k, H); await k.press('month-JUL', 900); k.say('grid', await k.grid()); await k.pic('grid')
  }],
  ['a6g', 'P', async k => { const H = h(k)
    await before(k, H, [['off', 'Fair', '2026-07-21']]); await k.away(); await k.holidays(); await H.sheet('two', ['2026-07-21,2026-07-21,Visit,Off day,VIS', '2026-07-21,2026-07-21,Fest,Off day,FES']); await k.pic('read'); k.say('preview', await k.text('hol-preview')); await k.press('hol-pv-add', 700, 'add'); await H.snap('Add'); if (await k.has('discard-card')) { await H.drop('discarded', 900); await H.snap('Discard') } k.say('preview', await k.text('hol-preview'), '| counts', await k.text('hol-pv-counts'), '| err', await k.text('hol-pv-err'), '| added', await k.text('hol-added-note')); await H.lines('end'); await H.arrows('end'); await k.pic('end'); await back(k, H)
  }],
])
