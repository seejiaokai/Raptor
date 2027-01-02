import { run } from './ev-lib.mjs'
import * as c from './c-lib.mjs'
const again = async (k, n, lab) => { // the 17th published again
  await k.page('editsched'); await k.press('#eWeek [data-sbday="4"]', 900); k.say('board before', await k.text('#schedBoard .verchip'), '| publish buttons', await k.p.evaluate(() => [...document.querySelectorAll('#schedBoard [data-alpub],#schedBoard [data-beak]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.trim() + (e.disabled ? ' (grey)' : ''))))
  await k.pic(lab + '-before')
  if (!await k.has('#schedBoard [data-alpub="4"]')) { k.say('NO PUBLISH AL BUTTON on the 17th'); await k.press('#sbDone', 700); return }
  for (const s of ['cur', 'sked', 'plan', 'appr']) { await k.L(`#schedBoard [data-sign="${s}"]`).selectOption({ index: 1 }); await k.wait(250) }
  await k.press('#schedBoard [data-alpub="4"]', 900, lab); k.say(`published again ${n}:`, await k.text('#schedBoard .verchip'), '| note', await k.note()); await k.press('#sbDone', 700); await k.war()
}
const yes = '[data-testid^="odl-row-"]:has-text("Cinder") [data-testid^="odl-yes-"]'
await run([['c1b2', 'D', async k => {
  await c.pub(k); await c.campPH(k); await k.press(yes, 400); await k.press('odl-save', 900)
  await k.press('event-0-2026-07-24', 1000, 'moved'); await c.state(k, 'moved'); await c.oil(k, 'oil-before-again')
  await again(k, 1, 'again'); await c.oil(k, 'oil-after-again'); await c.bell(k, 'bell-end')
}], ['c1c', 'P', async k => {
  await c.pub(k); await c.campPH(k); await k.press('odl-later', 700); await k.press('event-move-cancel', 800, 'move-cancelled'); await c.state(k, 'move cancelled')
  await c.bell(k, 'bell'); await k.press('[data-testid="bell-list"] button:has-text("Camp")', 1000, 'bell-opens'); await c.list(k); k.say('page', await k.where())
  await k.press('odl-yesall', 400); await c.list(k, 'both-yes'); await k.press('odl-save', 900, 'answered'); k.say('note', await k.note())
  await k.war(); await c.bell(k, 'bell-after'); await c.shutBell(k); await c.oil(k, 'oil-before-again')
  await again(k, 1, 'again1'); await c.oil(k, 'oil-after-again')
  for (let i = 0; i < 12; i++) { const a = await k.arrow(); if (/^GREY/.test(a)) break; const note = await k.undo(700); k.say('undo:', a, '| note', note, '| page', await k.where(), '| grid', await k.grid()); if (/Camp/.test(a)) { await k.pic('undone-event'); break } }
  await k.war(); await c.oil(k, 'oil-event-undone'); await again(k, 2, 'again2'); await c.oil(k, 'oil-end')
  await k.reload(); await k.war(); await c.oil(k, 'oil-reload')
}], ['c1d-x', 'P', async k => {
  await c.pub(k); await c.campPH(k); await k.press('win-oilday-x', 800, 'list-x'); await c.state(k, 'after the list’s ✕'); await c.bell(k, 'bell'); await c.shutBell(k)
  await k.press('event-0-2026-07-24', 800, 'day24'); await c.state(k, '24'); await k.press('event-move-confirm', 900, 'landed'); await c.state(k, 'landed')
}], ['c1d-esc', 'D', async k => {
  await c.pub(k); await c.campPH(k); await k.key('Escape', 700); await k.pic('escape'); await c.state(k, 'after Escape'); await c.bell(k, 'bell'); await c.shutBell(k); await c.state(k, 'bell shut')
  if (await k.has('event-move-banner')) { await k.press('event-0-2026-07-24', 900, 'landed'); await c.state(k, 'landed') }
}], ['c1d-side', 'P', async k => {
  await c.pub(k); await c.campPH(k); k.say('what lies over the cells', await k.over(['event-0-2026-07-24', 'event-1-2026-07-24', 'cell-ammo-2026-07-24', 'event-move-cancel']))
  await k.raw(330, 800); await k.wait(700); await k.pic('pressed-below'); await c.state(k, 'pressed beside it, low on the grid')
  const g = k.L('event-0-2026-07-24'), r = await g.boundingBox(); k.say('box of the 24th', r)
  const h = k.L('win-oilday'), b = await h.boundingBox(); k.say('box of the list', b)
}], ['c1d-side', 'D', async k => {
  await c.pub(k); await c.campPH(k); k.say('what lies over the cells', await k.over(['event-0-2026-07-24', 'event-move-cancel'])); k.say('list box', await k.L('win-oilday').boundingBox())
  await k.press('event-0-2026-07-24', 900, 'pressed-24'); await c.state(k, 'the 24th pressed, the list up'); await c.list(k); await c.bell(k, 'bell')
}]])
