import { run } from './ev-lib.mjs'
import * as c from './c-lib.mjs'
const draft = async (k, oneBox) => { // AWAY with "camp", then a half-filled new holiday
  await k.camp(); await k.away(); await k.holidays(); await k.press('hol-add', 700); await k.type('hol-name', 'Visit'); if (!oneBox) await k.date('2026-07-21', 'holcal'); await k.pic('both-drafts')
}
const inSight = async (k, s) => { const b = await k.L(s).boundingBox(); return [await k.over([s]), b && Math.round(b.y)] }
/* Logout, by the menu on a phone */
const logout = async (k, lab) => { if (k.phone && !await k.has('#logout')) { await k.press('#burger', 600); await k.press('#drawerLogout', 800, lab) } else await k.press('#logout', 800, lab) }
const squad = async (k, n, lab) => { if (await k.has('#sqnMenuBtn')) { await k.press('#sqnMenuBtn', 600); await k.press(`#sqnMenu .sqm-row:has-text("${n}")`, 1200, lab) } else { await k.press('#burger', 600); await k.press('#drawerSqnBtn', 600); await k.press(`#drawerSqnList .sqm-row:has-text("${n}")`, 1200, lab) } }
const typed = async k => k.say('   holiday form:', await k.has('hol-name') ? await k.L('hol-name').inputValue() : 'gone', '| date', await k.has('win-holiday') ? await k.p.evaluate(() => [...document.querySelectorAll('[data-testid^="holcal-day-"]')].filter(e => e.getAttribute('aria-pressed') === 'true' || /sel|from|pick/.test(e.className)).map(e => e.dataset.testid)) : '-', '| up', await k.up(), '| keys on', await k.keys())
const out = async k => {
  await draft(k); await logout(k, 'logout-asks'); k.say('LOGOUT', await k.card(), '| cards', await k.p.locator('.askcard').count(), '| up', await k.up()); await k.press('discard-stay', 800, 'kept'); await typed(k); k.say('   in sight', await inSight(k, 'hol-name'), 'signed in', await k.has('#notifyBell'))
  await logout(k, 'logout-asks2'); k.say('LOGOUT again', await k.card()); await k.press('discard-go', 1200, 'discarded'); k.say('signed out: login box', await k.has('#luser'), '| a second card', await k.has('discard-card'))
  await k.login('ad'); await k.wait(700); await k.pic('signed-in'); k.say('signed in: page', await k.where(), '| up', await k.up()); await k.war(); await c.state(k, 'Leave War after signing in'); await k.pic('war'); await k.open(14); k.say('Camp reads', await k.L('event-text').inputValue()); await k.press('event-cancel', 600); k.say('✕ asks', await k.has('discard-card'))
  await k.page('inputs'); await k.holidays(); k.say('holidays', await k.lines()); await k.press('hol-add', 700); k.say('a new form holds', await k.L('hol-name').inputValue()); await k.pic('new-form')
}
const other = async k => {
  await draft(k); await squad(k, '149', '149-asks'); k.say('149', await k.card(), '| cards', await k.p.locator('.askcard').count()); await k.press('discard-go', 1400, 'on-149'); k.say('on 149: page', await k.where(), '| up', await k.up(), '| head', await k.p.evaluate(() => document.querySelector('header,.topbar,#top')?.innerText.slice(0, 60)))
  await k.war(); await c.state(k, '149 Leave War'); await k.pic('149-war'); await k.page('inputs'); await k.holidays(); k.say('149 holidays', await k.lines('.')); await k.pic('149-holidays'); await k.press('win-days-x', 600)
  await squad(k, '142', 'back-142'); k.say('asks', await k.has('discard-card')); await k.war(); await c.state(k, 'back on 142'); await k.pic('142-war'); await k.page('inputs'); await k.holidays(); k.say('142 holidays', await k.lines()); await k.pic('142-holidays')
}
const one = async k => {
  await draft(k, true); await logout(k, 'one-box-asks'); k.say('ONE BOX', await k.card()); await k.press('discard-stay', 800, 'kept'); await typed(k)
  await k.press('hol-cancel', 800, 'form-cancel'); k.say('the form’s Cancel: asks', await k.card(), '| up', await k.up()); if (await k.has('discard-card')) await k.press('discard-stay', 600)
  if (await k.has('win-days-x')) await k.press('win-days-x', 600); if (await k.has('discard-card')) await k.press('discard-stay', 500); await k.war(null); k.say('the event after it: up', await k.up(), 'name', await k.has('event-text') ? await k.L('event-text').inputValue() : 'closed'); await k.pic('event-after')
}
const two = async k => { // the form's Cancel with two boxes filled
  await draft(k); await k.press('hol-cancel', 800, 'form-cancel'); k.say('the form’s Cancel, two boxes: asks', await k.card(), '| up', await k.up()); await k.press('discard-go', 800, 'gone'); k.say('up', await k.up()); await k.press('win-days-x', 600); k.say('the Calendar’s ✕ asks', await k.has('discard-card')); await k.war(null); k.say('the event after it: up', await k.up(), 'name', await k.has('event-text') ? await k.L('event-text').inputValue() : 'closed'); await k.pic('event-after')
}
const S = { one: [['c4-out', 'P', out], ['c4-149', 'P', other], ['c4-one', 'P', one]], two: [['c4-out', 'L', out], ['c4-149', 'L', other], ['c4-two', 'P', two], ['c4-one', 'L', one]] }
await run(S[process.env.SET])
