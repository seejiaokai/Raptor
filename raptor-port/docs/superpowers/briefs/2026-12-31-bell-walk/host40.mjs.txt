// find 40 pressed: Tally's other duty stands on MONDAY 3 Aug, its row put there; Saturday's week never opened; the answer changed with 2027 on screen. node host40.mjs year-<d|p>
import * as G from './g.mjs'
const { S, say, shot, L } = G
const SAT = '2026-08-01', MON = '2026-08-03', JAN = '2027-01-04'
const week = async (s, iso) => { // either way through the months
  await L.go(s, 'editsched')
  await G.hit(s, G.vis(s, '#page-editsched .wk-cal, #page-editsched .filt-cal').first(), 600)
  for (let i = 0; i < 9 && !(await G.has(s, G.T('wcal-day-' + iso))); i++) {
    const back = await s.page.evaluate(x => [...document.querySelectorAll('[data-testid^="wcal-day-"]')].map(e => e.dataset.testid.slice(9)).sort()[0] > x, iso)
    await G.hit(s, G.vis(s, `[aria-label="${back ? 'Previous' : 'Next'} month"]`).last(), 400)
  }
  await G.hit(s, G.T('wcal-day-' + iso), 1200); await shot(s, 'week-' + iso); say('   week now', await s.page.evaluate(() => window.CURWEEK))
}
const rows = {
  year: async s => {
    await G.giveTally(s); await G.as(s, 'saber')
    await L.file(s, { type: 'Duty', title: 'Gate duty', day: SAT, end: MON, people: ['Tally'], drop: ['Saber'], start: '14:00', until: '15:00', onOil: () => G.answer(s, 'none', 'gate-asked') })
    say('   GATE', await G.full(s, 'Gate duty'))
    await week(s, MON); await G.acc(s, 'g', 0, 'Gate duty')
    await week(s, '2026-07-18')
    await G.as(s, 'tally')
    await L.file(s, { type: 'Meeting', title: 'Crew talk', day: SAT, ph: 'allavail', people: [], drop: ['Tally'], start: '09:00', until: '10:00', onOil: () => G.answer(s, 'no', 'brief-asked') })
    say('   BRIEF', await G.full(s, 'Crew talk'))
    await G.as(s, 'saber'); await week(s, JAN)
    await L.openRow(s, 'Crew talk'); const b = G.vis(s, G.T('oil-revise')).first(); await b.scrollIntoViewIfNeeded(); await G.sleep(250); await G.hit(s, b, 600)
    await G.answer(s, 'yes', 'revise-asked'); if (await G.has(s, '#inpEditPop')) await G.hit(s, '#inpEditCancel', 500)
    say('   SAVED', await G.full(s, 'Crew talk')); await G.hear(s, '40', { tally: '' })
    await G.as(s, 'saber'); await week(s, SAT); await G.crowd(s, 5, { t: 'Crew talk', name: 'truth' })
  },
}
await G.start(rows, 'host40')
