// @vitest-environment jsdom
/* WHOSE HISTORY AN ALL AVAIL INPUT'S LINES ARE (chat 507's find, 22 Dec 26). The input names nobody, so its lines were
   filed by the placeholder's own "home", which is always 142: 149's ALL AVAIL duty, its OIL answer, and the Undo and Redo of
   it were written in 142's change history and missing from 149's. They belong to the input's squadron (inputUnitOf). */
import { expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { ELOG, elogFlush } from '../engine/editlog'
import { enterSquadron, writeInputs } from './store'
import { commitInput, draftOf } from '../ui/inputedit'
import { saveOilDay } from '../ui/oilday'
import { globalRedo, globalUndo } from '../undo'
import { holidayAdd } from '../leavewar/state/store'

useMsqWorld()
const FRI = '2026-07-17'
const draft = (person: string, title: string, more: object = {}) =>
  draftOf({ person, type: 'Duty', title, date: 'Jul 17', yr: 2026, allday: true, remarks: '', ...more })
const find = (title: string) => INPUTS.find(r => r.title === title)!
/* the lines of one input, and the Undo / Redo lines, in the history of the squadron in view */
const lines = (iid: string) => { elogFlush(); return ELOG.rows.filter(r => r.iid === iid).map(r => r.lbl) }
const undone = () => { elogFlush(); return ELOG.rows.filter(r => r.rv).map(r => r.rv) }

it.each([['u149', 'u142'], ['u142', 'u149']] as const)('an ALL AVAIL input of %s, its OIL answer, Undo and Redo are only in its own history', (own, other) => {
  signInAs('saber')
  enterSquadron(own)
  expect(commitInput(null, draft('allavail', 'All hands'), ['allavail'])).toBe(true)
  const r = find('All hands'), iid = String(r.iid)
  expect(r.u).toBe(own)
  expect(holidayAdd({ kind: 'ph', name: 'A Friday off', from: FRI, to: FRI }).ok).toBe(true)
  expect(saveOilDay(FRI, FRI, { [iid]: 'y' }, own)).toBe(1)
  expect(globalUndo().ok).toBe(true)
  expect(globalRedo().ok).toBe(true)
  const mine = lines(iid)
  expect(mine.filter(l => / added · 17 Jul/.test(l))).toHaveLength(1)
  expect(mine.filter(l => / · OIL$/.test(l))).toHaveLength(1)
  expect(undone()).toEqual(['undo', 'redo'])
  enterSquadron(other)
  expect(lines(iid)).toEqual([])
  expect(undone()).toEqual([])
})

it('an ALL AVAIL input of 149 changed and deleted from 142\'s view is still told in 149\'s history', () => {
  signInAs('saber')
  enterSquadron('u149')
  expect(commitInput(null, draft('allavail', 'All hands'), ['allavail'])).toBe(true)
  const iid = String(find('All hands').iid)
  enterSquadron('u142')
  expect(writeInputs(() => { find('All hands').remarks = 'Bring kit' })).toBe(true)
  expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(find('All hands')), 1) })).toBe(true)
  expect(lines(iid)).toEqual([])
  enterSquadron('u149')
  expect(lines(iid).filter(l => / · remarks$/.test(l))).toHaveLength(1)
  expect(lines(iid).filter(l => / deleted · /.test(l))).toHaveLength(1)
})

it('a man\'s own input is still told in his own squadron\'s history, whichever is in view', () => {
  signInAs('saber')
  enterSquadron('u142')
  expect(commitInput(null, draft('osp9', 'His own'), ['osp9'])).toBe(true)
  const iid = String(find('His own').iid)
  expect(lines(iid)).toEqual([])
  enterSquadron('u149')
  expect(lines(iid)).toHaveLength(1)
})

it('an input led by ALL AVAIL with a man beside it goes by the man, not by an older stamp', () => {
  signInAs('saber')
  enterSquadron('u149')
  expect(commitInput(null, draft('allavail', 'Roll call'), ['allavail', 'osp9'])).toBe(true)
  const iid = String(find('Roll call').iid)
  expect(writeInputs(() => { find('Roll call').u = 'u142' })).toBe(true)
  expect(writeInputs(() => { find('Roll call').remarks = 'Bring kit' })).toBe(true)
  expect(lines(iid).filter(l => / · remarks$/.test(l))).toHaveLength(1)
  enterSquadron('u142')
  expect(lines(iid)).toEqual([])
})

/* ALL AVAIL BESIDE A NAMED MAN (round 15's seven reads, row 1). The input's squadron was asked only when the input named
   nobody, so a line about ALL AVAIL itself, or an input led by it, went back to 142's history the moment 149 named a man
   beside it. Whose history a line is in goes by who THE LINE is about. */
const change = (title: string, who: string[], more: object = {}) => {
  const r = find(title)
  expect(commitInput(r, { ...draftOf(r), ...more }, who)).toBe(true)
}
it.each([
  ['ALL AVAIL put in beside a man', ['osp9'], [['osp9', 'allavail']], ''],
  ['ALL AVAIL taken out beside a man', ['osp9', 'allavail'], [['osp9']], ''],
  ['a man put in beside ALL AVAIL, then a remark', ['allavail'], [['allavail', 'osp9'], ['allavail', 'osp9']], 'Bring kit'],
  ['filed with ALL AVAIL first and a man beside it, then a remark', ['allavail', 'osp9'], [['allavail', 'osp9']], 'Bring kit'],
] as const)('149: %s: every line, its Undo and Redo, is in 149\'s history and none in 142\'s', (_what, filed, then, remark) => {
  signInAs('saber')
  enterSquadron('u149')
  expect(commitInput(null, draft(filed[0], 'Roll call'), [...filed])).toBe(true)
  const iid = String(find('Roll call').iid)
  then.forEach((who, i) => change('Roll call', [...who], remark && i === then.length - 1 ? { remarks: remark } : {}))
  expect(globalUndo().ok).toBe(true)
  expect(globalRedo().ok).toBe(true)
  const ours = lines(iid)
  expect(ours.length).toBeGreaterThan(then.length)
  if (remark) expect(ours.filter(l => / · remarks$/.test(l)).length).toBeGreaterThan(0)
  expect(undone()).toEqual(expect.arrayContaining(['undo', 'redo']))
  enterSquadron('u142')
  expect(lines(iid)).toEqual([])
  expect(undone()).toEqual([])
})
