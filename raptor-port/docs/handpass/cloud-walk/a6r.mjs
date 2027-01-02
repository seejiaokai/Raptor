/* a6 again where the first script fell short: the driver's own date finder only turns the holiday form forward, so here the form's ‹ is pressed; and (g) needs two holidays of different kinds and a day whose other row holds a Work event */
import { run, J } from './ev-lib.mjs'
import { h } from './h.mjs'
const backTo = async (k, iso) => { for (let i = 0; i < 24 && !(await k.L(`holcal-day-${iso}`).count()); i++) await k.press('holcal-prev', 300); await k.press(`holcal-day-${iso}`, 300) }
const back = async (k, H, lab = 'war') => { await H.shutCal(); await k.war(null); await H.snap(lab); await H.ev('event window'); await k.pic(lab) }
const before = async (k, H, list) => { await k.camp(); await k.page('inputs'); await k.holidays(); for (const [kind, name, iso] of list) { await H.year(+iso.slice(0, 4)); await H.newHol(kind, name, iso) } await H.year(2026); await H.shutCal() }
const tryIt = async (k, H, lab, btn = 'hol-save') => { await k.press(btn, 800, lab); await H.snap(lab); await H.form(lab) }
await run([
  ['a6b-into2', 'P', async k => { const H = h(k)
    await before(k, H, [['off', 'Fest', '2027-01-06']]); await k.away(); await k.holidays(); await H.year(2027); await k.hol('2027-01-06'); await backTo(k, '2026-07-23'); await H.form('pressed once'); if (/–/.test(await k.text('win-holiday'))) await k.press('holcal-day-2026-07-23', 300); await H.form('moved'); await tryIt(k, H, 'asked'); await H.drop('discarded', 900); await H.snap('Discard'); k.say('year', await k.text('hol-year')); await H.lines('year shown', '.'); await H.year(2026); await H.lines('2026'); await back(k, H); await k.press('month-JUL', 900); k.say('grid', await k.grid())
  }],
  ['a6d2', 'P', async k => { const H = h(k)
    await k.camp(); await k.make(21, 'Fair', 'work'); await k.make(21, 'Visit', 'work', 1); k.say('grid', await k.grid()); await k.away(); await k.holidays(); await k.press('hol-add', 700); await H.fill('off', 'Fest', '2026-07-21'); await tryIt(k, H, 'rows-full'); await H.lines('end'); await k.press('hol-cancel', 500); await back(k, H)
  }],
  ['a6d3', 'P', async k => { const H = h(k)
    await before(k, H, [['off', 'Fair', '2026-07-21'], ['ph', 'Visit', '2026-07-21']]); await k.away(); await k.holidays(); await H.lines('before'); await k.press('hol-add', 700); await H.fill('off', 'Fest', '2026-07-21'); await tryIt(k, H, 'rows-full'); await H.lines('end'); if (await k.has('win-holiday')) await k.press('hol-cancel', 500); await back(k, H)
  }],
  ['a6g2', 'P', async k => { const H = h(k)
    await k.camp(); await k.make(21, 'Fair', 'work'); k.say('grid', await k.grid()); await k.away(); await k.holidays(); await H.sheet('two', ['2026-07-21,2026-07-21,Visit,PH,VIS', '2026-07-21,2026-07-21,Fest,Off day,FES']); await k.pic('read'); await k.press('hol-pv-add', 700, 'add'); await H.snap('Add'); if (await k.has('discard-card')) { await H.drop('discarded', 900); await H.snap('Discard') }
    k.say('preview', await k.text('hol-preview'), '| counts', await k.text('hol-pv-counts'), '| err', await k.text('hol-pv-err'), '| added', await k.text('hol-added-note')); if (await k.has('win-oilday')) await H.later(); await H.lines('end'); await H.arrows('end'); await k.pic('end'); if (await k.has('hol-pv-add')) { await k.press('hol-pv-add', 800, 'add-again').catch(e => k.say(String(e).slice(0, 80))); await H.snap('Add again'); k.say('err', await k.text('hol-pv-err')); if (await k.has('discard-card')) await H.keep(); await k.press('hol-pv-cancel', 500) } await H.lines('list', '.'); await back(k, H); await k.press('month-JUL', 900).catch(() => {}); k.say('grid', await k.grid())
  }],
])
