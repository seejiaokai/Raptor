// @vitest-environment jsdom
/* WHAT COUNTS AS LEAVE FILED SINCE (the read of 24 Dec 26: seats B, C and D). An Undo or a Redo that leaves a refused bid standing is refused where
   leave has since been filed on the bid's hours (D4093), and nowhere else (D148). "Since" is one fact: the hours an entry holds now that the
   same entry did not hold when he pressed, what stood there then being kept with the step (state/undo-wire.ts leaveConflict; the whole table:
   undo-leave-table*.test.ts). So a leave his own Undo brought back is not newer, nor is one that stood all along
   and was only re-worded; leave filed, moved or made longer onto the hours is.
   The other way round is asked the same: leave put back beside a bid refused SINCE the step is refused, beside one that stood refused before it
   it goes back to where it was.
   state/undo-two-refusals.test.ts holds the plain case of two; leavewar/movestandard.test.ts the bid's own doors. */
import { describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { INPUTS } from '../engine/inputs'
import { changeAbsenceById, openDates, placeApproved, recordsAt, setCell } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { commitInput, draftOf } from '../ui/inputedit'
import { me } from './perms'
import { SESSION, setMe, setSession } from './auth'
import { writeInputs } from './store'
import { globalRedo, globalUndo } from '../undo'

useMsqWorld()
const RANGER = 'bane', MON = '2026-07-20'
const leaves = () => leaveInputsAt(RANGER, MON).map((r: any) => String(r.remarks)).sort()
const refused = () => recordsAt(RANGER, MON).filter((r: any) => r.kind === 'request' && r.state === 'refused').length
const idOf = (remarks: string) => String(leaveInputsAt(RANGER, MON).find(x => x.remarks === remarks)!.iid)
/** the answer of one Undo or Redo: did it go, and if not, why */
const answer = (r: any) => [r.ok, r.reason ?? '']
const GOES = [true, '']

let ranger: ReturnType<typeof deriveActor>
/** Saber (admin) signed in, and leaves of Ranger's approved on Mon 20 Jul, each with its own hours */
function approved(...list: [string, number, number][]) {
  signInAs('ranger'); ranger = deriveActor()   /* (asked first: a sign-in empties the Undo list, D148) */
  signInAs('saber'); openDates('2026-07-13', '2026-07-31')
  list.forEach(([remarks, s, e], i) => {
    expect(placeApproved([{ personId: RANGER, date: MON }], i ? 'LL*' : '*LL', { remarks }).approved, `${remarks} approved`).toBe(1)
    expect(writeInputs(() => { const r = leaveInputsAt(RANGER, MON).find(x => x.remarks === remarks) as any; delete r.half; r.s = s; r.e = e })).toBe(true)
  })
}
const refuse = (remarks: string) => expect(changeAbsenceById(RANGER, MON, idOf(remarks), 'refused')).toBeNull()
/** a change to his own inputs made by Ranger from another device, while Saber stays signed in */
const rangerDoes = (apply: () => void) => expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: () => { expect(writeInputs(apply)).toBe(true) } }, { actor: ranger, origin: 'remote' })).toMatchObject({ ok: true })
const filed = (iid: string, remarks: string, s: number, e: number, date = 'Jul 20') => { INPUTS.unshift({ iid, people: [{ p: RANGER }], type: 'OL', date, yr: 2026, s, e, remarks } as any) }
const his = (remarks: string) => INPUTS.find(x => x.remarks === remarks) as any
const THREE: [string, number, number][] = [['Dentist', 480, 540], ['Bank', 560, 600], ['School', 620, 660]]
/* (one leave of a half keeps a refused bid; the next of it is stopped: D4510) */
const TWO_HALVES: [string, number, number][] = [['Dentist', 480, 540], ['Shop', 840, 900]]

describe('leave his own Undo brought back is not leave filed since (D148)', () => {
  it('three leaves of one morning: the first is refused, the others stopped; its Undo brings it back and its Redo refuses it again', () => {
    approved(...THREE); refuse('Dentist')
    for (const n of ['Bank', 'School']) expect(changeAbsenceById(RANGER, MON, idOf(n), 'refused')).toMatch(/^Delete the refused LL \(AM\) first\. /)
    expect([leaves(), refused()]).toEqual([['Bank', 'School'], 1])
    expect(answer(globalUndo())).toEqual(GOES); expect(leaves()).toEqual(['Bank', 'Dentist', 'School'])
    expect(answer(globalRedo())).toEqual(GOES); expect([leaves(), refused()]).toEqual([['Bank', 'School'], 1])
  })
  it('a morning and an afternoon of set hours refused in turn: two Undos bring both back, and two Redos refuse them again', () => {
    approved(...TWO_HALVES); for (const [n] of TWO_HALVES) refuse(n)
    expect([leaves(), refused()]).toEqual([[], 2])
    const said: unknown[] = []
    for (let i = 0; i < 2; i++) said.push(['Undo', ...answer(globalUndo())])
    expect(leaves()).toEqual(['Dentist', 'Shop'])
    for (let i = 0; i < 2; i++) said.push(['Redo', ...answer(globalRedo())])
    expect(said).toEqual([...Array(2).fill(['Undo', ...GOES]), ...Array(2).fill(['Redo', ...GOES])])
    expect(leaves()).toEqual([])
  })
})

describe('leave that stood all along and was only re-worded is not leave filed since (D148)', () => {
  const two = () => approved(['Dentist', 480, 540], ['Bank', 600, 660])
  const reword = () => rangerDoes(() => { his('Bank').remarks = 'Bank, 2nd floor' })
  it.each([['Ranger re-words Bank in between', true], ['nobody touches Bank', false]])('Dentist refused and undone, %s: the Redo goes through', (_what, words) => {
    two(); refuse('Dentist'); expect(globalUndo()).toMatchObject({ ok: true }); expect(leaves()).toEqual(['Bank', 'Dentist'])
    if (words) reword()
    expect(answer(globalRedo())).toEqual(GOES)
    expect(leaves()).toEqual([words ? 'Bank, 2nd floor' : 'Bank'])
  })
  it.each([['Ranger re-words Bank in between', true], ['nobody touches Bank', false]])('Dentist refused and its refused bid cleared, %s: the Undo of the clearing goes through', (_what, words) => {
    two(); refuse('Dentist'); setCell(RANGER, MON, '')
    expect([refused(), leaves()], 'the premise: the refused bid is cleared, Bank stands').toEqual([0, ['Bank']])
    if (words) reword()
    expect(answer(globalUndo())).toEqual(GOES)
    expect([refused(), leaves()]).toEqual([1, [words ? 'Bank, 2nd floor' : 'Bank']])
  })
})

describe('leave filed, moved or made longer onto the hours since still refuses it, by name (D4093)', () => {
  const BY_NAME = [false, expect.stringMatching(/^Ranger added leave for Mon 20 Jul after your action/)]
  it('two refused in turn, the last undone; Ranger files 11 to 12 since: the second Undo is refused', () => {
    approved(...TWO_HALVES); for (const [n] of TWO_HALVES) refuse(n)
    expect(globalUndo()).toMatchObject({ ok: true }); expect(leaves()).toEqual(['Shop'])
    rangerDoes(() => filed('later', 'Later', 660, 720))
    /* (his leave replaced the very bid this step made: the words say it was changed) */
    expect(answer(globalUndo())).toEqual([false, expect.stringMatching(/^Ranger changed this after your action/)])
    expect(leaves()).toEqual(['Later', 'Shop'])
  })
  it('a morning and an afternoon refused; leave of his that stood on the Tuesday is moved onto that morning since: the Undo is refused', () => {
    approved(...TWO_HALVES); for (const [n] of TWO_HALVES) refuse(n)
    rangerDoes(() => filed('later', 'Later', 600, 660, 'Jul 21')); rangerDoes(() => { his('Later').date = 'Jul 20' })
    expect(answer(globalUndo())).toEqual(BY_NAME)
  })
  it('one refused and undone; Ranger files 11:30 to 12 since: the Redo is refused', () => {
    approved(['Dentist', 480, 540], ['Bank', 600, 660]); refuse('Dentist'); expect(globalUndo()).toMatchObject({ ok: true })
    rangerDoes(() => filed('later', 'Later', 690, 720))
    expect(answer(globalRedo())).toEqual(BY_NAME)
  })
  it('one refused and undone; Ranger deletes another that stood and files a new one on its very hours: the same hours, another leave, so the Redo is refused', () => {
    approved(...THREE); refuse('Dentist'); expect(globalUndo()).toMatchObject({ ok: true })
    rangerDoes(() => { INPUTS.splice(INPUTS.indexOf(his('Bank')), 1); filed('other', 'Other', 560, 600) })
    expect(leaves()).toEqual(['Dentist', 'Other', 'School'])
    expect(answer(globalRedo())).toEqual([false, expect.stringMatching(/^Ranger (added leave|changed this)/)])
  })
  it('one refused and undone; Ranger makes another that stood shorter: the Redo goes; longer: it is refused', () => {
    approved(...THREE); refuse('Dentist'); expect(globalUndo()).toMatchObject({ ok: true })
    rangerDoes(() => { his('Bank').s = 570 })
    expect(answer(globalRedo()), 'shorter: nothing newer on the bid’s hours').toEqual(GOES); expect(globalUndo()).toMatchObject({ ok: true })
    rangerDoes(() => { his('Bank').s = 545 })
    expect(answer(globalRedo())).toEqual(BY_NAME)
  })
  it('leave of 11 to 14 refused; Ranger files 1 to 2 in the afternoon since: his is never joined by the old one', () => {
    approved(['Dentist', 660, 840]); refuse('Dentist')
    rangerDoes(() => filed('later', 'Later', 780, 840))
    expect(globalUndo().ok).toBe(false)
    expect(leaves()).toEqual(['Later'])
  })
})

/* (24 Dec 26: every refused bid standing was taken for one refused since, so his own Undo, pressed at once, was refused, and every earlier
   step was out of reach behind it. D4510 makes the pair common: "Dentist" refused beside "Bank", which stays approved) */
describe('leave put back beside a bid that stood refused before the step goes back; beside one refused since, it does not (D148)', () => {
  const PAIR: [string, number, number][] = [['Dentist', 480, 540], ['Bank', 600, 660]]
  const bids = () => recordsAt(RANGER, MON).filter((r: any) => r.kind === 'request').map((r: any) => `${r.code} ${r.state} ${r.remarks}`).sort()
  const at = () => leaveInputsAt(RANGER, MON).map((r: any) => `${r.remarks} ${r.s}`).sort()
  /** Hunter, 142's other admin, at the same PC; Saber's Undo list is kept as it was (a sign-in through the page would empty it, D148) */
  const hunterDoes = (f: () => void) => {
    const was = SESSION, here = me()
    setSession({ user: 'ad2', role: 'admin' } as any); setMe('prowler')
    try { f() } finally { setSession(was); setMe(here) }
  }
  /** Saber himself, from another device (a decision that comes from there is not stamped in a test, so its words name nobody) */
  const saberElsewhere = (f: () => void) => expect(commitAs({ type: 'lw.decide', scope: { module: 'lw' }, apply: f } as any, { actor: deriveActor(), origin: 'remote' })).toMatchObject({ ok: true })
  const REFUSED = '*LL refused Dentist'
  const drop = () => expect(changeAbsenceById(RANGER, MON, idOf('Bank'), 'removed')).toBeNull()
  const later = () => { const r = his('Bank'); expect(commitInput(r, { ...draftOf(r), sTime: '13:00', eTime: '14:00' }, [RANGER])).toBe(true) }
  it.each<[string, () => void, string[]]>([['deleted by mistake', drop, []], ['moved to 13:00 on the Inputs page', later, ['Bank 780']]])('Dentist refused, then Bank %s: Undo puts Bank back, Redo and Undo again go too', (_what, press, after) => {
    approved(...PAIR); refuse('Dentist'); press(); expect([bids(), at()]).toEqual([[REFUSED], after])
    expect(answer(globalUndo())).toEqual(GOES); expect([bids(), at()]).toEqual([[REFUSED], ['Bank 600']])
    expect(answer(globalRedo())).toEqual(GOES); expect([bids(), at()]).toEqual([[REFUSED], after])
    expect(answer(globalUndo())).toEqual(GOES); expect(answer(globalUndo()), 'and the refusal before it').toEqual(GOES); expect([bids(), at()]).toEqual([[], ['Bank 600', 'Dentist 480']])
  })
  it('an afternoon refused, then leave of 10:00 to 14:00: two Undos bring both back, two Redos refuse both again', () => {
    approved(['Trip', 600, 660], ['School', 960, 1020]); expect(writeInputs(() => { his('Trip').e = 840 })).toBe(true); refuse('School'); refuse('Trip')
    for (const left of [['Trip 600'], ['School 960', 'Trip 600']]) { expect(answer(globalUndo())).toEqual(GOES); expect(at()).toEqual(left) }
    for (let i = 0; i < 2; i++) expect(answer(globalRedo())).toEqual(GOES)
    expect([bids(), at()]).toEqual([['*LL refused Trip', 'LL* refused School'], []])
    expect(answer(globalUndo())).toEqual(GOES); expect(at()).toEqual(['Trip 600'])
  })
  it('Hunter refuses Dentist BEFORE Bank is deleted: the Undo goes', () => {
    approved(...PAIR); hunterDoes(() => refuse('Dentist')); drop()
    expect(answer(globalUndo())).toEqual(GOES); expect([bids(), at()]).toEqual([[REFUSED], ['Bank 600']])
  })
  it('Hunter refuses Dentist AFTER Bank is deleted: the Undo is refused, and names him', () => {
    approved(...PAIR); drop(); hunterDoes(() => refuse('Dentist'))
    expect(answer(globalUndo())).toEqual([false, expect.stringMatching(/^Hunter refused a bid for Mon 20 Jul after your action — it can’t be undone now\./)])
    expect([bids(), at()]).toEqual([[REFUSED], []])
  })
  it('Saber refuses Dentist from another device after Bank is deleted: refused too', () => {
    approved(...PAIR); drop(); saberElsewhere(() => refuse('Dentist'))
    expect(answer(globalUndo())).toEqual([false, expect.stringMatching(/^A bid was refused for Mon 20 Jul after your action/)])
  })
  it('Bank deleted, the Undo taken, and Hunter refuses Dentist before the Redo: nothing comes back beside it, so the Redo goes; the Undo of that is of his own step', () => {
    approved(...PAIR); drop(); expect(globalUndo().ok).toBe(true); hunterDoes(() => refuse('Dentist'))
    expect(answer(globalRedo())).toEqual(GOES); expect([bids(), at()]).toEqual([[REFUSED], []])
  })
})
