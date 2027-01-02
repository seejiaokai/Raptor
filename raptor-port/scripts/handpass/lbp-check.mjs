// The host's own drive of the starting routes of lbp-lib.mjs (docs/walk-scripts.md §2: every route a scenario starts from is pressed by the host first), chat 650, 29 Dec 26.
import * as L from './lbp-lib.mjs'

const w = await L.open('desk')
try {
  await L.as(w, 'S')
  L.log('clock', await w.page.evaluate(() => new Date().toString() + ' · ' + window.CURWEEK))
  await L.lay(w, 0)
  const nomad = await w.page.evaluate(() => Object.keys(window.PEOPLE).find(k => window.PEOPLE[k].cs === 'Nomad'))
  const review = await L.fileInput(w, 'file', L.iso(0), { type: 'Meeting', people: [nomad], span: 'custom', from: '09:00', to: '10:00', title: 'Review' })
  const errand = await L.fileInput(w, 'file', L.iso(0), { type: 'Other', people: [nomad], span: 'custom', from: '16:00', to: '16:30', title: 'Errand' })
  await L.week(w); L.log('rows', JSON.stringify(await L.rows(w, 0)))
  L.log('plan', await L.copyPlan(w, 0)); await L.pick(w, 0, 'Plan A'); await L.publish(w, 0)
  L.log('waits', JSON.stringify(await L.waiting(w, 0)))
  await L.dayAt(w, 0); await L.shot(w, '01-out')
  await L.acc(w, 0, review, 'x'); await L.acc(w, 0, errand, 'x'); await L.acc(w, 0, errand, 'u')
  L.log('waits', JSON.stringify(await L.waiting(w, 0))); await L.shot(w, '02-taken-off'); await L.closeList(w)
  await L.as(w, 'H'); await L.pick(w, 0, 'Plan B'); L.log('rows', JSON.stringify(await L.rows(w, 0))); L.log('waits', JSON.stringify(await L.waiting(w, 0))); await L.shot(w, '03-plan-b'); await L.closeList(w)
  await L.acc(w, 0, review, 'g'); await L.acc(w, 0, errand, 'x'); await L.acc(w, 0, errand, 'g'); L.log('back', JSON.stringify([await L.waiting(w, 0), await L.rows(w, 0)]))
  await L.pick(w, 0, 'Plan A'); L.log('on A', JSON.stringify([await L.waiting(w, 0), await L.rows(w, 0)]))
  await L.acc(w, 0, review, 'x'); L.log('AL1', await L.amend(w, 0)); await L.pick(w, 0, 'Plan B'); L.log('B after AL1', JSON.stringify([await L.waiting(w, 0), await L.rows(w, 0)]))
  const n = await L.again(w, 'S'); L.log('again', JSON.stringify(await L.waiting(n, 0))); await L.shot(n, '04-again'); L.log('errs', JSON.stringify(n.page.errs))
} catch (e) { L.log('THREW', String(e && e.stack || e).slice(0, 900)); await L.shot(w, '99-threw').catch(() => {}) }
await L.finish()
