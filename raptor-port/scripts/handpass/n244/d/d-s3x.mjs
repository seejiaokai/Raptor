// n244 d-s3x v1 - walker D: a posting made by the one-day door's presses (copied from d-s3's makePost, which runs its steps)
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
const { say, TT } = L
export async function makePost(s, cs, outcome, iso, fromDay = '2026-12-04') {
  const pid = await L.pidOf(s, cs)
  await W.oneDay(s, pid, fromDay)
  if (outcome !== 'overseas') await W.chip(s, 'po', outcome, 1, 400)
  await W.pickDate(s, 'po-date', iso)
  await L.pressAt(s, TT('po-confirm'), 800)
  if (outcome === 'delete' && await L.shown(s, 'po-delete-go')) await L.pressAt(s, TT('po-delete-go'), 900)
  const ok = !(await L.shown(s, 'bid-picker'))
  say('  made', cs, outcome, iso, ok ? 'ok' : 'NOT CLOSED ' + W.sstr(await W.sheet(s, 'po')))
  return pid
}
