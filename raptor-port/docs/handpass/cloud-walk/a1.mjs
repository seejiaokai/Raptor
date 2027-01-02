/* a1: a holiday changed from Inputs, one change waiting in the event window */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
const jobs = []
const war0 = async (k, lab) => { /* to the Leave War, the first picture within 0.1 s */
  if (await k.has('#topnav [data-page="leavewar"]')) await k.press('#topnav [data-page="leavewar"]', 900, lab)
  else { await k.press('#burger', 600); await k.press('#drawer [data-page="leavewar"]', 900, lab) }
}
for (const S of ['P', 'L']) {
  jobs.push(['a1a', S, async k => { const H = h(k)
    await k.camp(); await k.away(); await k.holidays(); await H.lines('before')
    await k.hol('2026-07-14'); await H.alone('2026-07-15'); await H.form('before Save'); await k.press('hol-save', 600, 'asked'); await H.snap('Save')
    await H.keep('kept'); await H.snap('kept'); await H.form('kept'); await H.lines('kept'); await H.arrows('kept')
    await k.press('hol-save', 600); await H.snap('Save 2'); await k.key('Escape', 500); await H.snap('Escape'); await H.form('Escape'); await H.lines('Escape'); await k.pic('after-escape')
    await k.press('hol-save', 600); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); await H.arrows('Discard'); await k.wait(3000)
    await H.shutCal(); await H.snap('calendar shut'); await k.pic('inputs-month')
    await war0(k, 'war'); await H.snap('war'); k.say('grid', await k.grid())
    await k.open(15); await H.ev('event opened'); await k.pic('event-opened'); await k.press('event-cancel', 600); await H.snap('closed')
    k.say('undo', await k.undo()); k.say('grid', await k.grid()); await H.arrows('after undo'); await k.pic('undone')
    await k.reload(); await k.war(); k.say('grid after reload', await k.grid()); await k.pic('reloaded')
  }])
  for (const kind of ['off', 'ph']) jobs.push(['a1b-' + kind, S, async k => { const H = h(k)
    await k.camp(); await k.away(); await k.holidays(); await H.newHol(kind, 'Fair', '2026-07-21', false)
    await k.press('hol-save', 600, 'asked'); await H.snap('Save'); await H.keep('kept'); await H.snap('kept'); await H.form('kept'); await H.lines('kept')
    await k.press('hol-save', 600); await H.snap('Save 2'); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); await H.arrows('Discard')
    if (await k.has('win-oilday')) await H.later()
    await H.shutCal(); await war0(k, 'war'); await H.snap('war'); k.say('grid', await k.grid()); k.say('undo', await k.undo(), await k.grid()); await k.reload(); await k.war(); k.say('grid after reload', await k.grid())
  }])
  const one = { name: async k => { await k.type('hol-name', 'Fair B') }, letters: async k => { await k.type('hol-short', 'FX') }, kind: async k => { await k.press('hol-kind-ph', 300) }, dates: async k => { await h(k).alone('2026-07-22') } }
  for (const c of Object.keys(one)) jobs.push(['a1c-' + c, S, async k => { const H = h(k)
    await k.camp(); await k.page('inputs'); await k.holidays(); await H.newHol('off', 'Fair', '2026-07-21'); await H.shutCal()
    await k.away(); await k.holidays(); await k.hol('2026-07-21'); await one[c](k); await H.form('changed'); await k.press('hol-save', 600, 'asked'); await H.snap('Save'); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); await H.arrows('Discard')
    if (await k.has('win-oilday')) await H.later()
    await H.shutCal(); await war0(k, 'war'); k.say('grid', await k.grid()); await H.snap('war'); await k.undo(); k.say('undone', await k.grid())
  }])
  jobs.push(['a1d', S, async k => { const H = h(k)
    await k.camp(); await k.page('inputs'); await k.holidays(); await H.newHol('off', 'Fair', '2026-07-21'); await H.newHol('ph', 'Fair', '2026-07-21'); await H.year(2027); await H.newHol('off', 'Fair', '2027-07-20'); await H.lines('2027'); await H.year(2026); await H.lines('2026'); await k.pic('list-before'); await H.shutCal()
    await k.away(); await k.holidays()
    const off = k.p.locator('[data-testid="hol-list"] [data-from="2026-07-21"]').filter({ hasText: 'OFF' })
    await k.press(off, 800); await H.form('the Off day'); await k.pic('form'); await k.press('hol-delete', 600, 'asked'); await H.snap('Delete'); await H.keep(); await H.snap('kept'); await H.lines('kept')
    await k.press('hol-delete', 600); await H.snap('Delete 2'); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); await H.arrows('Discard'); await H.year(2027); await H.lines('2027 after'); await k.pic('list-2027'); await H.year(2026)
    k.say('undo', await k.undo()); await H.lines('undone'); await k.pic('undone'); await H.shutCal(); await k.war(); k.say('grid', await k.grid())
  }])
  jobs.push(['a1e', S, async k => { const H = h(k)
    await k.input('Blade', 'Meeting', 16, 'Brief'); await k.war(); await k.press('event-0-2026-07-14', 900); await k.press('event-other', 300); await k.type('event-text', 'Trip'); await k.key('Enter'); await k.undo(); await H.snap('undo of the meeting'); await k.pic('away')
    await k.holidays(); await H.newHol('off', 'Fair', '2026-07-21', false); await k.press('hol-save', 600, 'asked'); await H.snap('Save'); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); await H.arrows('Discard')
    k.say('undo', await k.undo()); await H.lines('undone'); await H.arrows('undone'); k.say('redo', await k.redo()); await H.lines('redone'); await H.arrows('redone'); await H.shutCal(); await war0(k, 'war'); await H.snap('war'); k.say('grid', await k.grid())
    await k.reload(); await k.war(); k.say('grid after reload', await k.grid())
  }])
}
await run(jobs)
