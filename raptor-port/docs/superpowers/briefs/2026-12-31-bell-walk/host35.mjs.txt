// find 35 pressed: Tally (SANS) files a Meeting for ALL AVAIL in a week nobody opened. node host35.mjs <row>-<d|p>
import * as G from './g.mjs'
const { D, S, say, shot, L } = G
const SAT = D.aug1
const base = async (s, day, mAns) => {
  await G.giveTally(s)
  await G.as(s, 'saber')
  await L.file(s, { type: 'Duty', title: 'Gate duty', day, people: ['Tally'], drop: ['Saber'], start: '15:00', until: '16:00', onOil: () => G.answer(s, 'no', 'gate-asked') })
  say('   GATE', await G.full(s, 'Gate duty'))
  await G.as(s, 'tally')
  await L.file(s, { type: 'Meeting', title: 'Crew talk', day, ph: 'allavail', people: [], drop: ['Tally'], start: '09:00', until: '10:00', onOil: () => G.answer(s, mAns, 'brief-asked') })
  say('   BRIEF', await G.full(s, 'Crew talk')); await shot(s, 'filed')
}
const rows = {
  yes: async s => { // No changed to Yes, the week never opened
    await base(s, SAT, 'no')
    await G.as(s, 'saber'); if (s.tag.includes('open')) { await G.week(s, SAT); await G.week(s, D.sat) }
    await L.openRow(s, 'Crew talk'); const b = G.vis(s, G.T('oil-revise')).first(); await b.scrollIntoViewIfNeeded(); await G.sleep(250); await G.hit(s, b, 600)
    await G.answer(s, 'yes', 'revise-asked'); if (await G.has(s, '#inpEditPop')) await G.hit(s, '#inpEditCancel', 500)
    say('   SAVED', await G.full(s, 'Crew talk')); await G.hear(s, '35', { tally: '' })
    await G.as(s, 'saber'); await G.week(s, SAT); await G.publish(s, 5); await G.tracker(s, 'aug', ['tally', 'hex'])
  },
  move: async s => { // a kept Yes both ways: Saturday he is on the programme, Sunday he is not
    await base(s, SAT, 'yes'); await G.as(s, 'saber')
    await G.mv(s, 'sunday', D.aug2, null, 'yes', 'Crew talk'); await G.mv(s, 'saturday', SAT, null, null, 'Crew talk'); await G.hear(s, '35 back', { tally: '' })
    await G.as(s, 'saber'); await G.mv(s, 'sunday2', D.aug2, null, null, 'Crew talk'); await G.hear(s, '35 off', { tally: '' })
  },
}
rows.yesopen = rows.yes
await G.start(rows, 'host35')
