/* a3: the Calendar in front, on the Leave War and by its other doors */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
const IDS = ['event-sheet', 'events-sheet', 'win-days', 'win-holiday', 'hol-name', 'hol-save', 'hol-add', 'event-text', 'event-cancel', 'win-days-x', 'win-holiday-x']
/* Camp made, the meeting filed, Camp opened by the Events list's pencil, changed or not, and the meeting undone */
const viaList = async (k, change = true) => {
  await k.camp(); await k.input('Blade', 'Meeting', 16, 'Brief'); await k.war(); await k.list(); await k.press('evedit-0-2026-07-14', 900)
  if (change) { await k.type('event-text', 'camp'); await k.key('Enter') }
  await k.pic('pencil'); k.say('undo', await k.undo()); k.say('now', await k.where(), await k.up())
}
const toWar = async k => { await k.page('leavewar'); await k.pic('calendar-on-the-war'); k.say('over', await k.over(IDS)) }
const jobs = []
for (const S of ['P', 'L']) {
  const body = (change, door) => async k => { const H = h(k)
    await viaList(k, change)
    if (door === 'inputs') await k.holidays()
    else { await k.press('#page-inputs [role="tab"]:has-text("SANS")', 900)
      if (door === 'sans') { await k.press('sc-gear', 700); await k.press('sset-days', 800) } else { await k.press('sc-day-2026-07-15', 900); await k.pic('sans-day'); await k.press('sd-days', 800) }
      if (await k.has('days-tab-holidays')) await k.press('days-tab-holidays', 500) }
    await toWar(k)
    await k.press('hol-add', 700); await H.fill('off', 'Visit', '2026-07-21'); await k.pic('filled')
    const btn = change ? 'hol-save-more' : 'hol-save'
    await k.press(btn, 600, 'save'); await H.snap('save')
    if (change) {
      if (door === 'inputs') { await H.keep('kept'); await H.snap('kept'); k.say('over', await k.over(IDS)); await H.form('kept'); await H.lines('kept'); await k.press(btn, 600); await H.snap('save again') }
      await H.drop('discarded', 900); await H.snap('Discard')
    }
    await H.form('after'); await H.lines('after'); k.say('over', await k.over(IDS))
    if (door === 'inputs' && change) { await H.fill('off', 'Fair', '2026-07-22'); await k.press(btn, 800, 'save-second'); await H.snap('second save'); await H.form('second'); await H.lines('second'); await k.key('Escape', 500); await H.snap('Escape once'); k.say('over', await k.over(IDS)); await k.pic('escape') }
    if (await k.has('win-holiday')) { await k.press('win-holiday-x', 500); await H.snap('form x') }
    await k.press('win-days-x', 600, 'calendar-shut'); await H.snap('calendar shut'); k.say('grid', await k.grid()); k.say('over', await k.over(IDS))
  }
  jobs.push(['a3a', S, body(true, 'inputs')], ['a3b', S, body(false, 'inputs')], ['a3c-sans', S, body(true, 'sans')], ['a3c-day', S, body(true, 'sansday')])
  jobs.push(['a3d', S, async k => { const H = h(k)
    await viaList(k); await k.holidays(); await toWar(k); await H.arrows('before'); await k.press('#undoBtn', 600, 'undo'); await H.snap('Undo'); await H.keep('kept'); await H.snap('kept'); await k.press('#undoBtn', 600); await H.snap('Undo 2'); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); k.say('grid', await k.grid()); k.say('over', await k.over(IDS))
    await k.press('win-days-x', 600, 'calendar-shut'); await H.snap('calendar shut')
  }])
}
jobs.push(['a3e', 'L', async k => { const H = h(k)
  await viaList(k); await k.holidays(); await toWar(k)
  /* the event window's own corner that shows beside the Calendar */
  const spot = () => k.p.evaluate(() => { const r = document.querySelector('[data-testid="event-sheet"]').getBoundingClientRect(); for (let y = r.top + 6; y < r.bottom - 4; y += 12) for (let x = r.left + 6; x < r.right - 4; x += 12) { const t = document.elementFromPoint(x, y); if (t?.closest('[data-testid="event-sheet"]') && !t.closest('button,input')) return { x, y } } return null })
  const p = await spot(); k.say('event window shows at', p); if (p) { await k.raw(p.x, p.y); await k.wait(500) } await k.pic('event-in-front'); k.say('over', await k.over(IDS))
  const c = await k.p.evaluate(() => { const r = document.querySelector('[data-testid="win-days"]').getBoundingClientRect(); for (let y = r.top + 6; y < r.top + 40; y += 6) for (let x = r.left + 30; x < r.right - 60; x += 12) { const t = document.elementFromPoint(x, y); if (t?.closest('[data-testid="win-days"]') && !t.closest('button,input')) return { x, y } } return null }); k.say('the Calendar\'s head shows at', c); if (c) { await k.raw(c.x, c.y); await k.wait(500) } await k.pic('calendar-in-front'); k.say('over', await k.over(IDS))
  await k.press('hol-add', 700); await H.fill('off', 'Visit', '2026-07-21'); await k.press('hol-save', 600, 'save'); await H.snap('save'); await H.keep('kept'); await H.snap('kept'); await k.press('hol-save', 600); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); k.say('over', await k.over(IDS)); await k.press('win-days-x', 600, 'calendar-shut'); await H.snap('calendar shut')
}])
await run(jobs)
