// @vitest-environment jsdom
/* ONE PERSON CUT OUT OF A SHARED INPUT, AND TWO SQUADRONS (25 Dec 26, main's "taken out" tap joined with one question of one day). A line that
   he went leads to his own part of it, wherever that is now (ui/changesjump.ts partsNow), and never onto a day of it that is another
   squadron's than the one whose history is read (D2243, D4432); a line kept for the other squadron's day (D4512, D4514) leads to one of its own
   days, or is no button.
   Hunter stays 142's; Ranger is 142's and, once his move is saved, 149's from Thu 16 Jul. It is Wed the 15th. Every press is one the app has. */
import { describe, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, type Who } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { elogClear, elogFlush, elogLoad, rowTouches, weekDates } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS, holds, idsOf } from '../engine/inputs'
import { acceptInput } from '../engine/slots'
import { jumpOf } from '../ui/changesjump'
import { linesFor } from '../ui/changesmodel'
import { commitInput, draftOf, setInpField } from '../ui/inputedit'
import { schedWrite, SCHED_TYPES } from './sched-commit'
import { enterSquadron, writeInputs } from './store'

withThird()
const RANGER = 'bane', HUNTER = 'prowler', WEEK = weekDates('13/07/2026')
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const shared = () => INPUTS.find(x => x.iid === 'own') as any
const his = () => INPUTS.find(x => x.remarks === 'Trip, late' && holds(x, RANGER)) as any
const file = (x: object, men = [HUNTER, RANGER]) => { signInAs('saber'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: men.map(p => ({ p })), remarks: 'Trip', ...x } as any) })).toBe(true) }
const goes = (unit = 'u149') => { signInAs('saber'); expect(moveMan(RANGER, unit)).toMatchObject({ ok: true }) }
/* the remark on his own row typed in: from now on he stands in an input of his own */
const cut = () => { wipe(); expect(setInpField(shared(), 'rmks', 'Trip, late', RANGER)).toBe(true); expect(idsOf(his()), 'the premise: one of his own').toEqual([RANGER]) }
/* where a tap on "Ranger … taken out" goes in a squadron's own history, from the week and from each day the line is on: the day of the month,
   and whether to his part or to the shared input; null, no button */
const taps = (who: Who, unit: string) => {
  elogFlush(); signInAs(who); enterSquadron(unit); elogLoad()
  const l = linesFor(WEEK).find(x => / · taken out$/.test(x.rows[0]!.lbl))
  if (!l) return 'no line'
  const to = (pick: string | null) => { const j = jumpOf(l, WEEK, pick); return j ? `${WEEK[j.di]!.slice(8)} ${j.keys[j.keys.length - 1] === `iu:${his()?.iid}` ? 'his part' : j.keys[j.keys.length - 1] === 'iu:own' ? 'the shared one' : j.keys.join()}` : null }
  return { week: to(null), ...Object.fromEntries(WEEK.filter(d => rowTouches(l.rows[0]!, d)).map(d => [+d.slice(8), to(d)])) }
}
const in142 = () => taps('hunter', 'u142'), in149 = () => taps('osprey', 'u149')
const KINDS: Array<[string, object]> = [['leave', { type: 'LL' }], ['an overseas duty', { type: 'OD' }]]

describe.each(KINDS)('%s of Hunter and Ranger, Ranger cut out of it', (_what, kind) => {
  it('over 15 to 17 Jul, his move saved before: 142’s line leads to the 15th from every day of it, 149’s to its own 16th and 17th', () => {
    file({ ...kind, date: 'Jul 15', endDate: 'Jul 17' }); goes(); cut()
    expect(in142()).toEqual({ week: '15 his part', 15: '15 his part', 16: '15 his part', 17: '15 his part' })
    expect(in149()).toEqual({ week: '16 his part', 16: '16 his part', 17: '17 his part' })
    goes('u142')
    expect(in142(), 'the move taken back').toEqual({ week: '15 his part', 15: '15 his part', 16: '16 his part', 17: '17 his part' })
    expect(in149(), '…and 149 has no day of it').toEqual({ week: null, 16: null, 17: null })
  })
  it('…and his move saved after: 142’s line leads to each of its days before, and to the 15th alone after', () => {
    file({ ...kind, date: 'Jul 15', endDate: 'Jul 17' }); cut()
    expect(in142()).toEqual({ week: '15 his part', 15: '15 his part', 16: '16 his part', 17: '17 his part' })
    goes()
    expect(in142()).toEqual({ week: '15 his part', 15: '15 his part', 16: '15 his part', 17: '15 his part' })
  })
  it('on the 17th alone, 149’s day: 142’s line is no button, whichever came first', () => {
    file({ ...kind, date: 'Jul 17' }); cut(); expect(in142()).toEqual({ week: '17 his part', 17: '17 his part' })
    goes(); expect(in142()).toEqual({ week: null, 17: null })
    wipe(); goes('u142'); expect(commitInput(his(), draftOf(his()), [RANGER, 'stiff'])).toBe(true); goes(); wipe()
    expect(commitInput(his(), draftOf(his()), ['stiff'])).toBe(true)
    expect(in142(), 'taken out altogether, in 142').toEqual({ week: null, 17: null }); expect(in149(), '…and in 149').toEqual({ week: null, 17: null })
  })
})

/* a duty of the 17th that 142 put on its Ground Programme: once he is 149's that day the row still stands in 142's week until its scheduler
   takes it off, and 142's lines about his own input open nothing there (engine/lineinput.ts); no more does the line that he went */
describe('his part on 142’s Ground Programme on the 17th, his move saved after', () => {
  const accept = () => { signInAs('saber'); enterSquadron('u142'); const r = his(); schedWrite(SCHED_TYPES.text, () => { expect(acceptInput(4, r, 'g')).toBe(true) }, { key: 'accept' }) }
  const rows = () => ((DAYS[4] as any).ground as any[]).filter(g => g.src === his().iid).length
  it('on the 17th alone: no button', () => {
    file({ type: 'OD', date: 'Jul 17' }); cut(); accept()
    expect(in142()).toEqual({ week: '17 his part', 17: '17 his part' })
    goes(); expect(in142()).toEqual({ week: null, 17: null }); expect(rows(), 'the premise: its row still stands there').toBe(1)
  })
  it('over 15 to 17 Jul: the 15th, 142’s own', () => {
    file({ type: 'OD', date: 'Jul 15', endDate: 'Jul 17' }); cut(); accept(); goes()
    expect(in142()).toEqual({ week: '15 his part', 15: '15 his part', 16: '15 his part', 17: '15 his part' }); expect(rows(), 'the premise').toBe(1)
  })
})

/* a meeting is one row for everyone in it: nobody has a part of his own, and the line goes to the meeting, on a day that is the squadron's */
describe('a meeting of Hunter and Ranger, Ranger taken out of it', () => {
  it('over 15 to 17 Jul: 142’s line leads to it on each of its days; 149, which has no day of it left, nowhere', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 15', endDate: 'Jul 17' }); goes(); wipe()
    expect(commitInput(shared(), draftOf(shared()), [HUNTER])).toBe(true)
    expect(in142()).toEqual({ week: '15 the shared one', 15: '15 the shared one', 16: '16 the shared one', 17: '17 the shared one' })
    expect(in149()).toEqual({ week: null, 16: null, 17: null })
  })
})
