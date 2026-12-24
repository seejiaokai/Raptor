// @vitest-environment jsdom
/* THE HOST'S RUN of the builder's find: one squadron, its own meeting on its own published Friday. 142 deletes it, re-dates it or
   takes one of its two men out, then a second press on the day (or none), then Undo until all is back. */
import { afterEach, expect, it } from 'vitest'
import { signInAs, withThird } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayApproved, setSign, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { elogFlush, elogLoad } from '../engine/editlog'
import { enterSquadron, writeInputs } from '../state/store'
import { globalUndo } from '../undo'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'

withThird()
afterEach(() => { stashClear() })
const A = 'prowler', B = 'bane', FRI = 4
const fri = () => DAYS[FRI] as any
const own = () => INPUTS.find(x => x.iid === 'own') as any
const rows = () => (fri().ground || []).filter((g: any) => g.src === 'own').map((g: any) => [g.prog, g.who, ...(g.more ?? [])].join(' / '))
const setup = () => {
  elogFlush(); signInAs('saber'); enterSquadron('u142'); elogLoad()
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: A }, { p: B }] } as any) })).toBe(true)
  commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(fri(), { waves: [], dutywaves: [], sims: {}, allhands: [], ground: (fri().ground || []).filter((g: any) => g.src === 'own') }) })
  const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump'
  commitSetDayApproved(FRI, true); expect(dayApproved(FRI)).toBe(true)
}
const first: Record<string, () => void> = {
  'deletes the meeting': () => { removeInput(own()); expect(own()).toBeUndefined() },
  'moves it to the 24th': () => { expect(writeInputs(() => { own().date = 'Jul 24' })).toBe(true) },
  'takes one man of two out': () => { expect(commitInput(own(), draftOf(own()) as any, [A])).toBe(true) },
}
const second: Record<string, () => void> = {
  'nothing': () => {},
  'signs one box': () => { expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(FRI, 'cur', 'ignite') }).ok).toBe(true) },
}
for (const f of Object.keys(first)) for (const s of Object.keys(second)) it(`142 ${f}, then ${s}, then Undo: the row is back and Undo goes on`, () => {
  setup(); const was = rows(); expect(was.length).toBe(1)
  /* an older step of his on another day, which Undo must still reach */
  first[f]!(); second[s]!()
  const u = [globalUndo(), ...(s === 'nothing' ? [] : [globalUndo()])].map((x: any) => x.ok)
  const back = rows(), next: any = globalUndo()
  expect({ u, back, next: next.ok }).toEqual({ u: u.map(() => true), back: was, next: true })
})
