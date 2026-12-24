// @vitest-environment jsdom
/* READER F, design 9: one more plant — a row on FRIDAY carrying the id of a two-day meeting whose row stands on THURSDAY (rule 7
   across days: the save check sees Friday alone). The rule: no hand-made write leaves another squadron's man on or in the day. */
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { stashClear } from '../engine/weekstash'
import { dayNamedIds } from '../engine/publish'
import { SCHED_TYPES, commitSchedVoid } from '../state/sched-commit'
import { THU, FRI, day, start, meeting, lay, publish, rows, hid } from './kit9'

withThird()
afterEach(() => { stashClear() })
const OSPREY = 'osp9'
const plain = (name: string, who: string) => ({ prog: name, str: '13:00', end: '14:00', who, more: [], rmks: '' })
const put = (row: any): boolean => !!commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).ground = [...(day(FRI).ground || []), row] }).ok
const onProg = () => (day(FRI).ground || []).filter((g: any) => [g.who, ...(g.more || [])].includes(OSPREY)).map((g: any) => g.prog)
const named = () => dayNamedIds(day(FRI)).includes(OSPREY)

for (const pub of [false, true]) {
  it(`${pub ? 'published' : 'not published'} PLANT 4: a row on Friday of a two-day meeting standing on Thursday, naming Osprey, then a plain row naming him`, () => {
    start(); meeting('two', { date: 'Jul 16', endDate: 'Jul 17' }); lay(THU, ['BRIEF', 'two', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    expect(rows(THU).some(x => /^two=/.test(x)), 'the premise: it stands on Thursday').toBe(true)
    const one = put({ ...plain('X', OSPREY), src: 'two' })
    const kept = named(), off = hid(FRI)
    const two = put(plain('PLANT', OSPREY))
    expect({ one, kept, off, two, onProg: onProg(), rows: rows(FRI) }, 'neither write may leave Osprey on or in the day').toMatchObject({ kept: false, two: false, onProg: [] })
  })
}
