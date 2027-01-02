/* a4: a holiday kept for a year that has no leave period */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
const far = '2028-01-04'
const periods = async k => k.say('VIEW offers', await k.p.evaluate(() => [...document.querySelector('[data-testid="war-picker"]').options].map(o => (o.selected ? '*' : '') + o.textContent)))
const to28 = async (k, H) => { await k.camp(); await k.away(); await k.holidays(); await k.hol('2026-07-14'); await H.alone(far); await H.form('moved to 2028'); await k.press('hol-save', 700, 'waiting'); await H.snap('Save'); await H.form('waiting'); k.say('words', await k.text('hol-room'), '| buttons', await k.text('hol-wait-create'), await k.text('hol-wait-period')) }
const end = async (k, H, view) => { await k.pic('end'); await H.lines('list', '.'); await H.shutCal(); await k.war(null); await H.snap('war'); await periods(k); await k.press('month-JUL', 1000).catch(() => k.say('no JUL on this period')); k.say('July 2026', await k.grid()); await H.view(view || 'JAN - DEC 28'); await k.pic('war-2028'); k.say('Jan 2028', await k.grid('2028-01'), 'Apr 2028', await k.grid('2028-04')); await H.arrows('end'); await k.reload(); await k.war(null); await periods(k); await H.view(view || 'JAN - DEC 28'); k.say('after reload: Jan 2028', await k.grid('2028-01'), 'Apr 2028', await k.grid('2028-04')) }
const jobs = []
for (const S of ['P', 'L']) {
  jobs.push(['a4a', S, async k => { const H = h(k)
    await to28(k, H); await k.press('hol-wait-create', 700, 'asked'); await H.snap('Create'); await H.keep('kept'); await H.snap('kept'); await H.form('kept'); await H.arrows('kept'); await H.lines('kept', '.'); await k.wait(3000); await H.snap('3 s on'); await H.form('3 s on')
    k.say('undo', await k.undo()); await H.snap('undo'); await H.form('undo'); await k.pic('after-undo'); await H.arrows('undo'); k.say('redo', await k.redo()); await H.snap('redo'); await H.form('redo'); await H.lines('redo', '.'); await k.wait(1500); await H.form('redo, later'); await k.pic('after-redo')
    await k.press('hol-save', 700); await H.snap('Save again'); if (await k.has('discard-card')) await H.drop('discarded', 1000); await H.snap('Discard'); await H.form('Discard'); await end(k, H)
  }])
  jobs.push(['a4b', S, async k => { const H = h(k)
    await to28(k, H); await k.press('hol-wait-create', 700); await H.snap('Create'); await H.drop('discarded', 1000); await H.snap('Discard'); await H.form('Discard'); await end(k, H)
  }])
}
jobs.push(['a4c', 'P', async k => { const H = h(k)
  await k.war(null); await k.L('war-picker').selectOption({ label: '+ New period' }); await k.wait(900); await k.pic('new-period'); await k.type('war-name', 'Early 28'); await k.date('2028-01-01', 'war'); await k.date('2028-03-31', 'war'); k.say('sheet', await k.text('war-sheet')); await k.press('war-create', 1200); await periods(k); await H.view('JAN - DEC 26')
  await k.camp(); await k.away(); await k.holidays(); await k.hol('2026-07-14'); await H.alone('2028-04-03'); await k.press('hol-save', 700, 'waiting'); await H.snap('Save'); await H.form('waiting')
  await k.press('hol-wait-period', 900, 'period-sheet'); await H.snap('Add a leave period'); k.say('sheet', await k.text('war-sheet')); await k.press('war-create', 800, 'asked'); await H.snap('Create'); await H.keep('kept'); await H.snap('kept'); k.say('sheet', await k.text('war-sheet'), 'name', await k.L('war-name').inputValue().catch(() => '-')); await periods(k).catch(() => {})
  await k.press('war-create', 800); await H.snap('Create 2'); await H.drop('discarded', 1500); await H.snap('Discard'); await H.form('Discard'); k.say('note', await k.note()); await k.pic('after-discard'); await periods(k).catch(() => k.say('no picker in sight')); k.say('Apr 2028', await k.grid('2028-04'), 'Jul 2026', await k.grid()); await H.arrows('end')
  await H.shutCal(); await k.war(null); await periods(k); await k.pic('war-end'); k.say('Apr 2028', await k.grid('2028-04')); await H.view('JAN - DEC 26'); await k.press('month-JUL', 1000); k.say('Jul 2026', await k.grid()); await k.pic('war-2026')
}])
jobs.push(['a4d', 'P', async k => { const H = h(k)
  await to28(k, H); await k.type('hol-name', 'Camp X'); await H.form('name changed while waiting'); await k.pic('name-changed'); k.say('still offered?', await k.has('hol-wait-create'))
  await k.press('hol-cancel', 700, 'cancelled'); await H.snap('Cancel'); await H.lines('after Cancel', '.'); await H.year(2028); await H.lines('2028', '.'); k.say('the list of 2028 says', (await k.text('win-days')).slice(0, 300)); await k.pic('list-2028')
  if (await k.has('hol-create-year')) { await k.press('hol-create-year', 900, 'year-made'); await H.snap('year made'); await H.lines('2028', '.'); if (await k.has('discard-card')) { await H.drop(); await H.snap('Discard') } }
  await H.year(2026); await H.lines('2026', '.'); await H.arrows('end'); await H.shutCal(); await k.war(null); await H.snap('war'); await H.ev('event window'); await k.pic('war')
}])
await run(jobs)
