/* a3 (c) on a phone, by a SANS day: the day fills the screen and hides the ☰, so its head is pressed, the day shut, and the Calendar carried to the Leave War */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
await run([['a3c-day2', 'P', async k => { const H = h(k)
  await k.camp(); await k.input('Blade', 'Meeting', 16, 'Brief'); await k.war(); await k.list(); await k.press('evedit-0-2026-07-14', 900); await k.type('event-text', 'camp'); await k.key('Enter'); k.say('undo', await k.undo())
  await k.press('#page-inputs [role="tab"]:has-text("SANS")', 900); await k.press('sc-day-2026-07-15', 900); await k.press('sd-days', 800); await k.press('days-tab-holidays', 500)
  /* what shows above the Calendar is the day's own head */
  await k.raw(150, 30); await k.wait(600); await k.pic('head-pressed'); await H.snap('the day\'s head pressed')
  const x = await k.p.evaluate(() => [...document.querySelectorAll('[data-testid$="-x"]')].filter(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width > 1 && t && (t === e || e.contains(t)) }).map(e => e.dataset.testid)); k.say('an ✕ in sight', x)
  const day = x.find(i => i !== 'win-days-x'); if (day) await k.press(day, 600); await H.snap('the day shut'); await k.pic('day-shut')
  await k.page('leavewar'); await k.pic('on-the-war'); await k.press('hol-add', 700); await H.fill('off', 'Visit', '2026-07-21'); await k.press('hol-save-more', 600, 'save'); await H.snap('save'); await H.drop('discarded', 900); await H.snap('Discard'); await H.form('after'); await H.lines('after')
}]])
