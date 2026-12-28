// @vitest-environment jsdom
/* WHO MAY CHANGE OR DELETE A SHARED INPUT, ONCE THE LOCK IS GONE ([ASTRA-LOOK-BACK-FAULTS] R7-1; the plan
   docs/superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md §2a). His rulings:
   D4239 — whoever filed a shared input and a scheduler change or delete it, also after a scheduler has added people to
           it (until then a scheduler's add took the filer's right away);
   D4760 — so does everyone named in it, for the kinds a member files for others, with the switch on (29 Dec 26);
   D4492 — whoever filed it stays its filer after taking himself out of it, even where a scheduler has added someone.
   What stays, each with its case here: the kinds and the members' switch (D655, D658), where a scheduler moved it
   (D1388, D1398), a scheduler who takes the filer out becomes its filer (D759 reading 7), the one person left in it who
   adds someone leaves who filed it (his D4665, 28 Dec 26 — until then he became its filer), a deleted man's hand-over (leavewar/trialread.test.ts, claim 9).
   Why he may not, said to him and to the others: the kind first, then the switch (the final words, D4345; D2947, D731 (8)).

   Through the real doors over both wired stores, as leavewar/onerecord-perms.test.ts does. Saber (`stiff`) is the admin;
   Ranger (`bane`), Hex (`rocky`) and Outlaw (`casper`) are members. 10 Feb 26 is a Tuesday, 14 Feb a Saturday. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { INPUTS, idsOf, inpId, peopleOf } from '../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, writeInputs } from './store'
import { accountsLoad, signIn, sessionFor } from './accounts'
import { INPUT_FILER_NOTE, mayDeleteInput, mayEditInput, mayMovePlace } from './perms'
import { installGlobalUndo } from './undo-wire'
import { globalRedo, globalUndo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { FILING_OFF, commitInput, draftOf, oilSignDay, oneManRefusal, removeInput, sharedRefusal } from '../ui/inputedit'
import { commitChipMove } from '../ui/caldrag'
import { initStore as lwInitStore, lwHistInit, setPeople } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { projectPeople } from '../leavewar/state/raptorRoster'
import { oilPendingFor, wireLeaveWarSync } from '../leavewar/sync'

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast
let said: string[] = []

const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const saber = () => signInAs('ad', 'a')
const ranger = () => signInAs('us', 'us')
const hex = () => signInAs('hex')
const outlaw = () => signInAs('outlaw')
/* the members' switch, turned while each of them is signed out (sqn142_u142@memberfile) */
const flip = (on: boolean) => { if (on) delete mem['sqn142_u142@memberfile']; else mem['sqn142_u142@memberfile'] = 'false' }

const TUE = '2026-02-10', WED = '2026-02-11', SAT = '2026-02-14'
const R = 'bane', H = 'rocky', O = 'casper', T = 'harpoon', G = 'grit'
const D = (o: Record<string, any> = {}) => ({
  type: 'Meeting', allday: false, half: '', start: TUE, end: '', sTime: '09:00', eTime: '10:00', remarks: 'brief', sans: null, docIds: [], ...o,
})
const feb = () => INPUTS.filter((r: any) => String(r.date).startsWith('Feb')) as any[]
const the = () => { const l = feb(); expect(l, 'one input').toHaveLength(1); return l[0] }
const copy = (x: any) => structuredClone(x)
const put = (people: string[], over: any = {}) => commitInput(the(), { ...draftOf(the()), ...over }, people)
const again = (over: any = {}) => put(idsOf(the()).map(String), over)
/** Ranger files it for these people; Saber then adds Outlaw */
const filedThenAdded = (people: string[], over: any = {}) => {
  ranger(); expect(commitInput(null, D(over), people), said.join(' | ')).toBe(true)
  saber(); expect(put([...people, O]), said.join(' | ')).toBe(true)
  expect(the().by, 'still Ranger’s filing').toBe(R)
  expect(peopleOf(the()).find((e: any) => e.p === O).by, 'who put Outlaw in is Saber').toBe('stiff')
}
const drag = (to: string) => commitChipMove({ kind: 'input', iid: inpId(the()) }, TUE, to)

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); PEOPLE0 = JSON.stringify(PEOPLE) })
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 0, 15, 8, 0, 0))
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { if (v === 'null') delete mem[k]; else mem[k] = v }, keys: () => Object.keys(mem) } as any
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  lwInitStore(memoryBackend())
  raptorInitStore(); accountsLoad()
  setPeople(projectPeople()); wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  said = []; HOOKS.toast = (m: any) => { said.push(String(m)) }
  saber()
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); resetSession(null) })

describe('the lock is gone: its filer changes and deletes it, also after a scheduler has added someone (D4239)', () => {
  for (const [name, people] of [['the filer in it', [R, H]], ['the filer not in it', [H, T]]] as const) {
    it(`${name}: he saves it, changes who is in it, drags it, and deletes it — each undone and redone exactly`, () => {
      filedThenAdded([...people])
      ranger()
      expect([mayEditInput(the()), mayDeleteInput(the())]).toEqual([true, true])
      expect(again({ sTime: '13:00', eTime: '14:00', remarks: 'moved' }), 'the window’s Save').toBe(true)
      expect(put([...people]), 'the people picker: Outlaw, whom Saber added, taken off').toBe(true)
      expect(idsOf(the())).toEqual([...people])
      expect(globalUndo().ok).toBe(true)
      expect(idsOf(the()), 'Undo puts him back').toEqual([...people, O])
      expect(peopleOf(the()).find((e: any) => e.p === O).by, '…still put in by Saber').toBe('stiff')
      expect(drag(WED), 'its bar').toBe(true)
      expect(the().date).toBe('Feb 11')
      const was = copy(the())
      expect(removeInput(the())).toBe(true)
      expect(feb()).toHaveLength(0)
      expect(globalUndo().ok).toBe(true)
      expect(copy(the()), 'back exactly').toEqual(was)
      expect(globalRedo().ok).toBe(true)
      expect(feb(), 'redone').toHaveLength(0)
    })
  }
  it('the save check lets the same through made by hand, and still refuses what is not his to write', () => {
    filedThenAdded([R, H])
    ranger()
    const was = copy(the())
    expect(writeInputs(() => { the().people.find((e: any) => e.p === O).by = R }), 'who put Outlaw in').toBe(false)
    expect(writeInputs(() => { the().by = H }), 'the filing').toBe(false)
    expect(writeInputs(() => { the().people.push({ p: T, by: 'stiff', at: 5 }) }), 'someone added in Saber’s name').toBe(false)
    expect(writeInputs(() => { the().type = 'LL' }), 'a kind he may not file for others').toBe(false)
    expect(copy(the())).toEqual(was)
    expect(writeInputs(() => { the().remarks = 'by hand' })).toBe(true)
    expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(the()), 1) })).toBe(true)
  })
  /* TURNED BY HIS D4760 (29 Dec 26) for those named in it: they change, move and delete it. Kept for a person outside it */
  it('a person outside it changes nothing — before and after the add; the people named in it do (D4760)', () => {
    ranger(); expect(commitInput(null, D(), [H, T])).toBe(true)
    for (const added of [false, true]) {
      if (added) { saber(); expect(put([H, T, G])).toBe(true) }
      const was = copy(the())
      outlaw()
      expect([mayEditInput(the()), mayDeleteInput(the())]).toEqual([false, false])
      said = []
      expect(again({ remarks: 'x' })).toBe(false); expect(drag(WED)).toBe(false); expect(removeInput(the())).toBe(false)
      expect(said).toEqual(['change this', 'move this', 'delete this input'].map(v => `Only Ranger (who filed it), the people named in it or an admin can ${v}.`))
      expect(writeInputs(() => { the().remarks = 'forged' })).toBe(false)
      expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(the()), 1) })).toBe(false)
      expect(copy(the())).toEqual(was)
      hex()
      expect([mayEditInput(the()), mayDeleteInput(the()), again({ remarks: `by Hex ${added}` }), drag(WED)]).toEqual([true, true, true, true])
      expect(the().by).toBe(R)
    }
    hex()
    expect(put([T, G]), 'Hex takes himself out').toBe(true)
    expect([idsOf(the()), the().by, mayEditInput(the())]).toEqual([[T, G], R, false])
  })
  it('a scheduler changes and deletes it whoever filed it and whoever added whom', () => {
    filedThenAdded([R, H])
    expect(again({ remarks: 'by Saber' })).toBe(true)
    expect(the().by, 'his change passes nothing on').toBe(R)
    expect(removeInput(the())).toBe(true)
  })
  it('its OIL question is the filer’s again: his bell asks, his List shows the sign, his answer stands for everyone (D762)', () => {
    filedThenAdded([R, H], { start: SAT, type: 'Duty' })
    ranger()
    expect(oilPendingFor(R).map(x => x.iid)).toEqual([the().iid])
    expect(oilSignDay(the())).toBe(SAT)
    expect(commitInput(the(), draftOf(the()), [R, H, O], { oil: { [SAT]: 0.5 } })).toBe(true)
    expect(the().oil).toEqual({ [SAT]: 0.5 })
    expect(globalUndo().ok).toBe(true)
    expect(the().oil).toBeUndefined()
  })
  it('an "Other" Saber moved: Ranger still changes and deletes it, and cannot move it back (D1388, D1398)', () => {
    ranger(); expect(commitInput(null, D({ type: 'Other', goes: 'g' }), [R, H])).toBe(true)
    saber(); expect(put([R, H, O], { goes: 'u' })).toBe(true)
    expect(the().acc).toBe('u')
    ranger()
    expect([mayEditInput(the()), mayMovePlace(the())]).toEqual([true, false])
    expect(writeInputs(() => { delete the().acc; delete the().schedPlaced }), 'by hand').toBe(false)
    expect(again({ remarks: 'his words' })).toBe(true)
    expect([the().acc, the().remarks]).toEqual(['u', 'his words'])
    expect(removeInput(the())).toBe(true)
  })
})

describe('the filer who takes himself out stays its filer (D4492)', () => {
  const stillHis = (left: string[]) => {
    expect([idsOf(the()), the().by]).toEqual([left, R])
    expect([mayEditInput(the()), mayDeleteInput(the())]).toEqual([true, true])
  }
  it('alone: "by Ranger" stays, he may still change and delete it; his Undo puts him back, Redo takes him out', () => {
    filedThenAdded([R, H])
    ranger()
    const was = copy(the())
    expect(put([H, O])).toBe(true)
    stillHis([H, O])
    expect(globalUndo().ok).toBe(true)
    expect(copy(the()).people).toEqual(was.people); expect(the().by).toBe(R)
    expect(globalRedo().ok).toBe(true)
    stillHis([H, O])
    expect(again({ remarks: 'after' })).toBe(true)
    expect(removeInput(the())).toBe(true)
  })
  it('with Hex in the same save, and with someone added in it', () => {
    filedThenAdded([R, H, G])
    ranger()
    expect(put([G, O])).toBe(true)
    stillHis([G, O])
    expect(globalUndo().ok).toBe(true)
    expect(put([H, G, O, T]), said.join(' | ')).toBe(true)
    stillHis([H, G, O, T])
  })
  it('it still asks him its OIL question while several are in it; with one left, that person', () => {
    filedThenAdded([R, H], { start: SAT, type: 'Duty' })
    ranger()
    expect(put([H, O])).toBe(true)
    expect(oilPendingFor(R).map(x => x.iid)).toEqual([the().iid])
    expect(put([O])).toBe(true)
    stillHis([O])
    expect(oilPendingFor(R)).toEqual([])
    expect(oilPendingFor(O).map(x => x.iid)).toEqual([the().iid])
    hex()
    expect(oneManRefusal(the(), 'delete this input'), 'and a third person is told both').toBe('Only Outlaw, Ranger (who filed it) or an admin can delete this input.')
    outlaw()
    expect([mayEditInput(the()), mayDeleteInput(the())], 'his own one-person input').toEqual([true, true])
  })
  it('the save check: a take-out that also passes the filing on, to Saber who added someone or to anyone, is refused', () => {
    filedThenAdded([R, H])
    ranger()
    const was = copy(the())
    for (const to of ['stiff', H, null]) expect(writeInputs(() => {
      the().people = the().people.filter((e: any) => e.p !== R)
      if (to) the().by = to; else delete the().by
    }), String(to)).toBe(false)
    expect(copy(the())).toEqual(was)
    expect(writeInputs(() => { the().people = the().people.filter((e: any) => e.p !== R) }), 'the bare take-out').toBe(true)
  })
  it('a scheduler who takes the filer out becomes its filer, as before (D759 reading 7)', () => {
    filedThenAdded([R, H])
    expect(put([H, O])).toBe(true)
    expect(the().by).toBe('stiff')
    ranger()
    expect([mayEditInput(the()), mayDeleteInput(the())]).toEqual([false, false])
  })
  it('the one person left in it who adds someone does not become its filer: it is still Ranger’s, and each of them may delete it (D4665, D4760)', () => {
    filedThenAdded([R])
    ranger(); expect(put([O])).toBe(true)
    outlaw(); expect(put([O, T]), said.join(' | ')).toBe(true)
    expect([idsOf(the()), the().by]).toEqual([[O, T], R])
    expect(mayDeleteInput(the())).toBe(true)
    ranger(); expect(mayDeleteInput(the())).toBe(true)
  })
})

describe('why the filer may not, said truly to him and to the others (the final words, D4345)', () => {
  const doors = () => { said = []; expect(again({ remarks: 'x' })).toBe(false); expect(drag(WED)).toBe(false); expect(removeInput(the())).toBe(false); return said }
  const LL = ['change', 'move', 'delete'].map(v => `This is LL, so only an admin can ${v} it for everyone.`)
  it('a scheduler made it LL: the filer and Hex read so at every door, the verb the door’s own — before the switch’s sentence too', () => {
    filedThenAdded([R, H])
    expect(again({ type: 'LL', allday: true }), said.join(' | ')).toBe(true)
    for (const off of [false, true]) {
      saber(); flip(!off)
      for (const who of [ranger, hex]) { who(); expect([mayEditInput(the()), mayDeleteInput(the())]).toEqual([false, false]); expect(doors(), String(off)).toEqual(LL) }
    }
    ranger()
    expect(put([H, O]), 'he still takes himself out').toBe(true)
    expect(the().by).toBe(R)
  })
  /* (an admin's own filing named him here until his D4760, 29 Dec 26: the switch stops everyone named in it as well) */
  it('the switch off: Hex reads what Ranger reads, not that Ranger can; the same of an admin’s own filing (D731 (8), D4761)', () => {
    ranger(); expect(commitInput(null, D(), [R, H])).toBe(true)
    flip(false)
    for (const who of [ranger, hex]) { who(); expect(doors()).toEqual([FILING_OFF, FILING_OFF, FILING_OFF]) }
    saber(); expect(removeInput(the())).toBe(true)
    expect(commitInput(null, D(), [R, H])).toBe(true)
    for (const who of [ranger, hex, outlaw]) { who(); expect(doors()).toEqual([FILING_OFF, FILING_OFF, FILING_OFF]) }
  })
  it('nobody is told "A scheduler has changed who is in this" any more (D4239)', () => {
    filedThenAdded([R, H])
    hex()
    expect(sharedRefusal(the(), 'change')).toBe('Only the people named in it or an admin can change this.')
  })
  it('the note the server’s rules are translated from says it (D200; docs/data-model.md §11 word for word: perms.test.ts)', () => {
    expect(INPUT_FILER_NOTE).toContain('also after a scheduler has added people to it (D4239) and after I have taken myself out of it (D4492), but not once a scheduler has taken me out, who then becomes its filer (D759): I may create, change and delete it')
    expect(INPUT_FILER_NOTE).toContain('an input I neither filed nor am named in is changed and deleted only by whoever filed it, those named in it and an admin (D4239, D4760); from an input I am in I may always take myself out, and I put neither myself nor anybody else into an input I may not change (D755, D4760)')
    expect(INPUT_FILER_NOTE).not.toContain('put in by me')
  })
})
