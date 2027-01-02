import { run } from './ev-lib.mjs'
import * as c from './c-lib.mjs'
const again = async (k, n, lab) => { // the 17th published again
  await k.page('editsched'); await k.press('#eWeek [data-sbday="4"]', 900); await k.pic(lab + '-before')
  k.say('board before', await k.text('#schedBoard .verchip'), '| AL button', await k.text('#schedBoard [data-alpub="4"]'))
  if (await k.has('#schedBoard [data-alpub="4"]')) {
    for (const s of ['cur', 'sked', 'plan', 'appr']) { await k.L(`#schedBoard [data-sign="${s}"]`).selectOption({ index: 1 }); await k.wait(250) }
    if (await k.has("odl-later")) await k.press("odl-later", 600); await k.press('#schedBoard [data-alpub="4"]', 900, lab); k.say(`published again ${n}:`, await k.text('#schedBoard .verchip'), '| note', await k.note())
  }
  await k.press('#sbDone', 700); await k.war()
}
const yes = '[data-testid^="odl-row-"]:has-text("Cinder") [data-testid^="odl-yes-"]'
await run([['c1f-esc', 'D', async k => { // Escape with the list over a waiting move, then the day tapped
  await c.pub(k); await c.campPH(k); await k.key('Escape', 700); await c.state(k, 'after one Escape'); await k.press('event-0-2026-07-24', 900, 'tap-24'); await c.state(k, '24 tapped after Escape')
  await k.pic('end')
}], ['c1f-answer', 'D', async k => { // an answer pressed and not saved, then the event moved away under it
  await c.pub(k); await c.campPH(k); await k.press(yes, 400, 'yes'); await k.press('event-0-2026-07-24', 1000, 'tap-24'); await c.state(k, '24 tapped with an answer not saved'); await c.bell(k, 'bell'); await c.shutBell(k)
  k.say(await k.undo()); await c.state(k, 'the move undone'); await c.bell(k, 'bell-undone'); await k.press('[data-testid="bell-list"] button:has-text("Camp")', 1000, 'bell-opens'); await c.list(k)
}], ['c1f-money', 'D', async k => { // earned by AL1, then the holiday moved away, AL2: does the OIL go? and Undo of it all
  await c.pub(k); await c.campPH(k); await k.press('odl-yesall', 400); await k.press('odl-save', 900); await k.press('event-move-cancel', 700)
  await again(k, 1, 'al1'); await c.oil(k, 'oil-al1')
  await k.open(17); await k.press('event-move', 700, 'move'); await k.press('event-0-2026-07-24', 1000, 'moved'); await c.state(k, 'moved'); await c.oil(k, 'oil-moved')
  await again(k, 2, 'al2'); await c.oil(k, 'oil-al2')
}], ['c1f-undo', 'P', async k => { // the count in the bell as the answer is taken back and given again
  await c.pub(k); await c.campPH(k); await k.press(yes, 400); await k.press('odl-save', 900); k.say(await k.undo()); await k.war(); await c.bell(k, 'bell-undone')
  await k.press('[data-testid="bell-list"] button:has-text("Camp")', 1000, 'list'); await c.list(k); await k.press('odl-later', 600); k.say(await k.redo()); await k.war(); await c.bell(k, 'bell-redone')
}]])
