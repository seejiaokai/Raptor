// @vitest-environment jsdom
/* READER F, design 9: the plants of r1 and r2 asked only of what a person can meet — does the second write go through, is Osprey
   (149's) on 142's Friday PROGRAMME. (A row kept off the day, hidden, is not asked about here.) */
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { SCHED_TYPES, commitSchedVoid } from '../state/sched-commit'
import { writeInputs } from '../state/store'
import { THU, FRI, day, start, meeting, lay, publish, rows } from './kit9'

withThird()
afterEach(() => { stashClear() })
const OSPREY = 'osp9'
const plain = (name: string, who: string) => ({ prog: name, str: '13:00', end: '14:00', who, more: [], rmks: '' })
const put = (row: any): boolean => !!commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).ground = [...(day(FRI).ground || []), row] }).ok
const onProg = () => (day(FRI).ground || []).filter((g: any) => [g.who, ...(g.more || [])].includes(OSPREY)).map((g: any) => g.prog)
const SETS: Record<string, [() => void, string]> = {
  'a meeting dated Thursday': [() => { meeting('far', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'TAIL']) }, 'far'],
  'a meeting standing on Friday (a second row)': [() => { meeting('here'); lay(FRI, ['BRIEF', 'here', 'TAIL']) }, 'here'],
  'a two-day meeting standing on Thursday': [() => { meeting('two', { date: 'Jul 16', endDate: 'Jul 17' }); lay(THU, ['BRIEF', 'two', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL']) }, 'two'],
  'no request at all': [() => { lay(FRI, ['BRIEF', 'TAIL']) }, 'ghost'],
}
for (const pub of [false, true]) for (const k of Object.keys(SETS)) for (const del of [false, true]) {
  if (del && k === 'no request at all') continue
  it(`${pub ? 'published' : 'not published'}: a row with the id of ${k}, naming Osprey${del ? ', the meeting then deleted' : ''}, then a plain row naming him: he is never on the programme`, () => {
    start(); SETS[k]![0](); if (pub) publish(FRI)
    const one = put({ ...plain('X', OSPREY), src: SETS[k]![1] })
    const mid = onProg()
    if (del) writeInputs(() => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === SETS[k]![1]), 1) })
    const two = put(plain('PLANT', OSPREY))
    expect({ mid, two, onProg: onProg() }, `write one ${one}; ${rows(FRI).join(' / ')}`).toEqual({ mid: [], two: false, onProg: [] })
  })
}
