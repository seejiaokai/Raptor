/* A LEAVE'S WORDS ARE READ BACK TOO (round 15's redesign, stage R2; D4240, D4271). The Inputs page's own writer is stood in
   for here, so it can refuse with a reason of its own, or say yes and keep nothing: no press of the app reaches either today,
   and the keeper must not depend on that. */
import { expect, it, vi } from 'vitest'
import { HOOKS } from '../../engine/hooks'
import { useMsqWorld, signInAs } from '../../test-support/msq-world'
import { placeApproved, recordsAt, setCell } from '../state/store'
import { leaveInputsAt } from '../sync'
import { blockedWords } from './blockedwords'
import { saveWordsAlone, WORD_KINDS, type TypedWords } from './wordskeeper'

const writer = vi.hoisted(() => ({ answer: null as null | (() => boolean) }))
vi.mock('../../ui/inputedit', async load => {
  const real = await load<typeof import('../../ui/inputedit')>()
  return { ...real, setLeaveRemarks: (...a: Parameters<typeof real.setLeaveRemarks>) => (writer.answer ? writer.answer() : real.setLeaveRemarks(...a)) }
})
useMsqWorld()
const M = '2026-07-20', T = '2026-07-21'
const cells = [M, T].map(date => ({ personId: 'bane', date }))
const W: TypedWords = { t: 'Private', till: undefined, docs: [] }
const held = () => [leaveInputsAt('bane', M)[0]?.remarks, (recordsAt('bane', T)[0] as { remarks?: string }).remarks]
function world() {
  signInAs('saber')
  expect(placeApproved(cells.slice(0, 1), 'LL', { remarks: 'Trip' }).approved).toBe(1)
  expect(setCell('bane', T, 'LL', { remarks: 'Trip' })).toBe(true)
}

it('D4271 a leave that refuses with a reason of its own: that reason is in the note, and the bid beside it is as it was', () => {
  world()
  /* an earlier passing word of the same press is not the reason */
  writer.answer = () => { HOOKS.toast('Ranger’s leave needs its own reason', 'warn'); return false }
  try {
    const r = saveWordsAlone(cells, W)
    expect(r.kept).toBe('refused')
    expect(blockedWords((r as Extract<typeof r, { kept: 'refused' }>).refusal, { span: '20–21 Jul', several: false }))
      .toContain('Blocked: Ranger’s leave needs its own reason. Nothing was saved.')
    expect(held()).toEqual(['Trip', 'Trip'])
  } finally { writer.answer = null }
})
it('D4240 a leave whose writer says yes and keeps nothing is not called saved', () => {
  world()
  writer.answer = () => true
  try {
    expect(saveWordsAlone(cells, W).kept).toBe('refused')
    expect(held()).toEqual(['Trip', 'Trip'])
  } finally { writer.answer = null }
  /* the control: the real writer */
  expect(saveWordsAlone(cells, W).kept).toBe('saved')
  expect(held()).toEqual(['Private', 'Private'])
})
it('every kind of word he can type is read back, by its name in the window and its name on the entry', () => {
  const every: Record<keyof TypedWords, string> = { t: 'remarks', docs: 'docIds', till: 'till' }
  expect(WORD_KINDS).toEqual(every)
})
