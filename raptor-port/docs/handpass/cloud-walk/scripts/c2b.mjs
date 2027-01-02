process.env.C2LIB = '1'
const { run } = await import('./ev-lib.mjs')
const c = await import('./c-lib.mjs')
const { figs, lists, ll } = await import('./c2a.mjs')
/* a holiday added on the Holidays list by + Add */
export const add = async (k, name, iso, kind = 'ph') => { await k.press('hol-add', 700); await k.press('hol-kind-' + kind, 300); await k.type('hol-name', name); await k.date(iso, 'holcal'); k.say('form says', await k.text('hol-room')); await k.press('hol-save', 900); k.say('added', name, iso, '| up', await k.up(), '| lines', await k.lines()) }
const later = async k => { if (await k.has('odl-later')) await k.press('odl-later', 600) }
const b = async k => {
  await ll(k); await k.war(); await k.press('event-0-2026-07-14', 900); await k.press('event-other', 300); await k.type('event-text', 'Camp'); await k.press('event-tag-free', 300); await k.press('event-scope-range', 400); await k.date('2026-07-15'); k.say('dates', await k.text('event-selection')); await k.press('event-mode-merge', 300); await k.press('event-apply', 900); await c.state(k, 'bar made'); await c.bal(k, 'bar')
  await k.press('lw-tab-grid', 600); await k.press('month-JUL', 900); await k.away(null)
  await k.holidays(); await k.hol('2026-07-14'); await k.press('holcal-day-2026-07-14', 300); k.say('form dates', await k.text('hol-room')); await k.pic('cut-form'); await k.press('hol-save', 900, 'cut'); k.say('cut: asks', await k.has('discard-card'), '| up', await k.up(), '| lines', await k.lines())
  await add(k, 'Camp', '2026-07-15'); await later(k); await k.press('win-days-x', 600); await k.war(); await k.pic('back-on-leave-war'); await c.state(k, 'back on the Leave War'); await c.bal(k, 'before-delete'); await k.press('lw-tab-grid', 600); await k.press('month-JUL', 900)
  await k.open(14); await k.pic('14-opened'); k.say('opened', await k.text('event-selection'), await k.L('event-text').inputValue()); await k.press('event-delete', 900, 'deleted'); await c.state(k, 'the 14th’s Camp deleted'); await figs(k, 'after'); await k.reload(); await figs(k, 'reload')
}
const rows = async k => { // (c) the two Camps on two rows, one day
  await ll(k); await k.war(); await k.make(15, 'Camp', 'free', 0); await k.press('event-1-2026-07-15', 900); await k.press('event-other', 300); await k.type('event-text', 'Camp'); await k.press('event-tag-off', 300); await k.press('event-apply', 900); await c.state(k, 'two rows'); await later(k); await c.bal(k, 'two-rows')
  await k.press('lw-tab-grid', 600); await k.press('month-JUL', 900); await k.away(undefined, 15, 0); await k.holidays(); k.say('lines', await k.lines()); await k.pic('two-lines')
  await k.p.locator('[data-testid="hol-list"] [data-from="2026-07-15"]').filter({ hasText: 'OFF' }).first().scrollIntoViewIfNeeded(); await k.press('[data-testid="hol-list"] [data-from="2026-07-15"]:has-text("OFF")', 800, 'off-form'); k.say('form kind Off day lit', await k.L('hol-kind-off').evaluate(e => e.className + ' ' + e.getAttribute('aria-pressed') + e.getAttribute('aria-checked')))
  await k.press('hol-delete', 700, 'asked'); k.say('ASKED', await k.card()); await k.press('discard-go', 900, 'gone'); k.say('lines', await k.lines(), '| up', await k.up()); await k.press('win-days-x', 600); await figs(k, 'after'); await k.reload(); await figs(k, 'reload')
}
if (!process.env.C2BLIB) await run([['c2b', 'P', b], ['c2c', 'P', rows], ['c2b', 'L', b]])
