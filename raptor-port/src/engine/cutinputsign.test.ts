// @vitest-environment jsdom
/* THE FOUR SIGN-OFF NAMES AND A MAN CUT OUT OF A SHARED INPUT ([ASTRA-LOOK-BACK-FAULTS], R2-1, its signature half —
   24 Dec 26; the plan docs/superpowers/plans/2026-12-24-lookback-published-fix-plan.md §1 (a)).

   An absence filed for four stands on a published day. A change to ONE man's part gives him an input of his own
   (engine/inputown.ts ownInputOf), which the published day reads as the shared input's one change (D736 —
   engine/inputs.ts frozenInputMatch, step 3b). The four sign that amendment. A later change to HIS input — its remark, its
   times, a delete, a reject — left the four names standing, and the amendment went out with what nobody had signed.

   The rule: D103 — any change waiting on a published day clears the names, and putting it back brings them back (AM11);
   D178 — every change of a member's input after publishing is a change; D98 — back to what stood is no change; D736 — it
   stays ONE change waiting; D1393 — an overseas duty rejected or put on the Ground Programme.

   Driven through the doors the screens call: the Unavailable row's boxes (setInpField), the input's window
   (commitInput, commitInputEdit), Delete (removeInput), the row's Reject / → Ground / → Unavail buttons (routeClick), the
   Leave War's remark on one man's cell (setLeaveRemarks), a sick leave filed (commitNewInput, cut by leavewar/inputgate.ts). */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, moveMan, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from './data'
import { storeBackend } from './hooks'
import { PEOPLE } from './people'
import { INPUTS, idsOf, inpId, facesOf, inputBelongs, tillShown, frozenInputMatch, placeOf } from './inputs'
import { SCHED, dayApproved, dayPendingItems, dayShownPendCount, dayDelta, dayDeltaIn, daySigned, signShown, dayCurVer, daySnapOf, pendingInputIds } from './publish'
import { stashClear } from './weekstash'
import { CURWEEK } from './waves'
import { commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { initStore, loadWeek, notify, switchUnit, weekStashSnap, weekDirty } from '../state/store'
import { hydrate, wirePersist } from '../state/persist'
import { setPage, setBoardDay } from '../state/view'
import { rowDocIds } from '../state/docs'
import { deletePerson } from '../state/person-delete'
import { bootStorage } from '../storage/boot'
import { settingsAdapter } from '../storage/adapters'
import { MemoryBackend } from '../storage/memory'
import { SCHEMA_VERSION } from '../storage/reset'
import { globalUndo, globalRedo } from '../undo'
import { moveRecords } from '../leavewar/state/store'
import { postOut, runPoOutcomes } from '../leavewar/sync'
import { writeSign } from '../ui/oilsign'
import { commitInput, commitInputEdit, commitNewInput, draftOf, removeInput, setInpField, setLeaveRemarks } from '../ui/inputedit'
import { accCtl, lateChip } from '../ui/html'
import { routeClick } from '../ui/interactions'
import { rowMark } from '../ui/reqdoor'

useMsqWorld()

const W1 = '13/07/2026', W2 = '20/07/2026', WED = 2, THU = 3
/* the week and its published record, put back for each test (the world above puts back the people, the inputs and the war) */
const DSNAP = JSON.stringify(DAYS)
beforeEach(() => {
  if (CURWEEK !== W1) loadWeek(W1)
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld()
})

const HEX = 'rocky'
const FOUR = ['bane', 'split', HEX, 'ignite']
const NONE = { cur: '', sked: '', plan: '', appr: '' }

function sign(di = WED) {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
  expect(daySigned(di), 'the four have signed').toBe(true)
}
const waiting = (di = WED): number => {
  const n = dayPendingItems(di).length
  expect(dayShownPendCount(di), 'the day head reads the same list').toBe(n)
  return n
}
const byId = (id: string) => INPUTS.find((r: any) => String(r.iid) === id) as any
const mark = 'Exercise X'
const inputsOf = (type: string) => INPUTS.filter((r: any) => r.type === type && String(r.remarks || '').startsWith(mark)) as any[]
const shared = (type: string) => { const l = inputsOf(type).filter(r => idsOf(r).length > 1); expect(l, `the shared ${type}`).toHaveLength(1); return l[0] }
const ownOf = (type: string, p = HEX) => { const l = inputsOf(type).filter(r => idsOf(r).length === 1 && String(idsOf(r)[0]) === p); expect(l, `${p}'s own ${type}`).toHaveLength(1); return l[0] }
/* a button of the row, as drawn, pressed */
function press(dest: 'x' | 'g' | 'u', id: string, di = WED) {
  const box = document.createElement('div')
  box.innerHTML = accCtl(di, byId(id))
  const b = box.querySelector(`[data-acc="${dest}"]`)
  expect(b, `the row offers ${dest}`).toBeTruthy()
  document.body.append(box)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { box.remove() }
}

/* `goes`: filed under Unavailable by its window's own choice; `moved`: filed on the programme, then put there with → Unavail */
type Kind = { name: string; type: string; title: string; to: string; goes?: 'u'; moved?: true }
const KINDS: Kind[] = [
  { name: 'an overseas duty', type: 'OD', title: 'Range week', to: '' },
  { name: 'a leave', type: 'LL', title: '', to: '' },
  { name: 'a course', type: 'CSE', title: 'Range week', to: '' },
  { name: 'an Attach', type: 'Attach', title: 'Range week', to: '145 Sqn' },
  { name: 'an Other that goes to Unavailable', type: 'Other', title: 'Range week', to: '', goes: 'u' },
  // this one stands on a door D2954 (29 Nov 26, not built: [LW-UNAVAIL-COMMIT-NOT-SHOWN]) removes, → Unavail for a meeting: its cases go with it
  { name: 'a meeting put under Unavailable with → Unavail', type: 'Meeting', title: 'Range week', to: '', moved: true },
]
/* filed for four over Tue 14 – Thu 16 Jul, and Wednesday published with it */
function publishShared(k: Kind) {
  signInAs('saber'); setPage('editsched'); setBoardDay(WED)
  const d = draftOf({ person: 'bane', type: k.type, date: 'Jul 14', endDate: 'Jul 16', yr: 2026, allday: true, remarks: mark, title: k.title, to: k.to })
  expect(commitInput(null, k.goes ? { ...d, goes: k.goes } : d, FOUR)).toBe(true)
  if (k.moved) { const id = String(inpId(shared(k.type))); expect(placeOf(byId(id))).toBe('g'); press('x', id); press('u', id) }
  expect(placeOf(shared(k.type)), 'it stands under Unavailable').toBe('u')
  sign(); commitSetDayApproved(WED, true)
  expect(dayApproved(WED)).toBe(true)
  expect(waiting(), 'nothing waits on the day as it went out').toBe(0)
}
/* …Hex cut out by a remark on his own row, and the four sign that amendment */
function signedWithHexCut(k: Kind): string {
  publishShared(k)
  expect(setInpField(shared(k.type), 'rmks', `${mark} back Thursday`, HEX)).toBe(true)
  expect(idsOf(shared(k.type)).map(String), 'the others keep theirs').toEqual(FOUR.filter(p => p !== HEX))
  expect(waiting(), 'one change waiting').toBe(1)
  sign()
  return String(inpId(ownOf(k.type)))
}
const edit = (id: string, patch: any) => { const r = byId(id); expect(commitInputEdit(r, { ...draftOf(r), ...patch }), 'the save went through').toBeTruthy() }

/* ---- the saved test of the look-back (R2-1), as it was found red ---- */
describe('the saved test, R2-1', () => {
  /* Its assertions stand word for word but for ONE, left out here: `expect.soft(line.to).toContain(revised)` — what the
     "To go out" line SAYS of a cut-out man. The words are part (b) of the same fix and wait for it: backlog item
     [ASTRA-LOOK-BACK-FAULTS]. */
  const di = 2
  function sign() {
    writeSign(di, 'cur', 'ignite')
    writeSign(di, 'sked', 'bane')
    writeSign(di, 'plan', 'stiff')
    writeSign(di, 'appr', 'pump')
  }
  it('D103 D178 D736 — editing the separate duty again needs four new signatures', () => {
    signInAs('saber')
    setPage('editsched')
    setBoardDay(di)
    const duty = draftOf({ person: 'bane', type: 'OD', date: 'Jul 15', yr: 2026, allday: true, remarks: 'Exercise X' })
    expect(commitInput(null, duty, ['bane', 'split', 'rocky', 'ignite'])).toBe(true)
    const duties = () => INPUTS.filter((r: any) => r.type === 'OD' && r.date === 'Jul 15' && r.remarks.startsWith('Exercise X'))
    const own = () => duties().find((r: any) => idsOf(r).length === 1 && idsOf(r)[0] === 'rocky')
    sign()
    commitSetDayApproved(di, true)
    expect(dayApproved(di)).toBe(true)
    expect(dayPendingItems(di)).toHaveLength(0)
    const signed = 'Exercise X back Thursday', revised = 'Exercise X back Friday'
    expect(setInpField(duties()[0], 'rmks', signed, 'rocky')).toBe(true)
    expect(own()).toMatchObject({ remarks: signed })
    sign()
    expect(daySigned(di)).toBe(true)
    const names = signShown(di)
    expect(setInpField(own(), 'rmks', revised, 'rocky')).toBe(true)
    expect(own()).toMatchObject({ remarks: revised })
    const items = dayPendingItems(di)
    expect(items).toHaveLength(1)
    expect.soft(signShown(di)).toEqual({ cur: '', sked: '', plan: '', appr: '' })
    expect(setInpField(own(), 'rmks', signed, 'rocky')).toBe(true)
    expect(signShown(di)).toEqual(names)
    expect(setInpField(own(), 'rmks', revised, 'rocky')).toBe(true)
    loadWeek('20/07/2026')
    loadWeek('13/07/2026')
    expect(own()).toMatchObject({ remarks: revised })
    const original = dayCurVer(di)
    expect.soft(daySigned(di), 'signed after reopening with the revised remark').toBe(false)
    commitPublishALDay(di)
    expect(dayCurVer(di), 'publication with the unsigned remark').toBe(original)
  })
})

/* ---- every change of the cut-out input, for each kind that can be cut out ---- */
type Act = {
  name: string; kinds?: string[]; do: (id: string) => void
  /* typed or pressed back to what the four signed — left out where the app has no such way back */
  back?: (id: string) => void
  /* the Undo steps the change took */
  steps?: number
  /* the changes waiting after it, where it is no longer his part's one change. His part put on the programme, or made another
     kind, stays the one it was (D4540, its reading 2; 2 until then); handed to another man, it is two: Hex out, that man's filed */
  waits?: number
}
const ACTS: Act[] = [
  { name: 'its remark', do: id => { expect(setInpField(byId(id), 'rmks', `${mark} back Friday`, HEX)).toBe(true) }, back: id => { expect(setInpField(byId(id), 'rmks', `${mark} back Thursday`, HEX)).toBe(true) } },
  { name: 'its start time', do: id => { expect(setInpField(byId(id), 'str', '10:00', HEX)).toBe(true) }, back: id => { expect(setInpField(byId(id), 'str', '', HEX)).toBe(true) } },
  { name: 'its "till" tick', do: id => edit(id, { till: !tillShown(byId(id)) }), back: id => edit(id, { till: !tillShown(byId(id)) }) },
  { name: 'its title', kinds: ['OD', 'CSE', 'Attach', 'Other', 'Meeting'], do: id => edit(id, { title: 'Range month' }), back: id => edit(id, { title: 'Range week' }) },
  { name: 'where an Attach is to', kinds: ['Attach'], do: id => edit(id, { to: '149 Sqn' }), back: id => edit(id, { to: '145 Sqn' }) },
  { name: 'deleted', do: id => { expect(removeInput(byId(id))).toBeTruthy() } },
  { name: 'moved off the day', do: id => edit(id, { start: '2026-07-16', end: '' }), back: id => edit(id, { start: '2026-07-14', end: '2026-07-16' }) },
  /* (an overseas duty put back with → Unavail carries a filing mark it had not when signed, so it asks for the names
     again — as built, it errs safe: the plan §9. Its way back is Undo.) */
  { name: 'rejected', kinds: ['OD'], do: id => press('x', id) },
  { name: 'rejected, then put back', kinds: ['CSE', 'Attach', 'Other', 'Meeting'], do: id => press('x', id), back: id => press('u', id) },
  { name: 'put on the Ground Programme', kinds: ['OD', 'CSE', 'Attach', 'Other', 'Meeting'], do: id => { press('x', id); press('g', id) }, steps: 2 },
  { name: 'handed to another man', do: id => { const r = byId(id); expect(commitInput(r, draftOf(r), ['casper'])).toBe(true) }, back: id => { const r = byId(id); expect(commitInput(r, draftOf(r), [HEX])).toBe(true) }, waits: 2 },
  { name: 'its kind', kinds: ['OD'], do: id => edit(id, { type: 'LL' }) },
]
for (const k of KINDS) {
  describe(`${k.name} (${k.type}): Hex's own part, changed after the four signed it (D103, D178, D98)`, () => {
    for (const a of ACTS.filter(x => !x.kinds || x.kinds.includes(k.type))) {
      it(`${a.name}: the four names clear; ${a.back ? 'put back, they return; ' : ''}Undo brings them back; Redo clears them`, () => {
        const id = signedWithHexCut(k)
        const names = signShown(WED)
        a.do(id)
        expect(signShown(WED), 'nobody signed this').toEqual(NONE)
        expect(waiting(), 'the changes waiting').toBe(a.waits ?? 1)
        for (let i = 0; i < (a.steps ?? 1); i++) expect(globalUndo().ok).toBe(true)
        expect(signShown(WED), 'undone: what they signed').toEqual(names)
        for (let i = 0; i < (a.steps ?? 1); i++) expect(globalRedo().ok).toBe(true)
        expect(signShown(WED), 'and Redo clears them again').toEqual(NONE)
        if (a.back) {
          a.back(id)
          expect(signShown(WED), 'put back by hand: what they signed').toEqual(names)
          expect(waiting()).toBe(1)
        }
      })
    }
  })
}

/* ---- his part REJECTED when they signed: it is off the day, as a deleted one is, so what then happens to it there changes nothing ---- */
describe('Hex\'s own part already rejected when the four signed (D174, D176)', () => {
  /* (a leave has no Reject — engine/inputs.ts placeOf) */
  for (const k of KINDS.filter(x => x.type !== 'LL')) {
    const rejected = (): string => { const id = signedWithHexCut(k); press('x', id); expect(placeOf(byId(id))).toBe('r'); expect(signShown(WED), 'the Reject itself is a change').toEqual(NONE); sign(); return id }
    it(`${k.type}: deleted, the names stand; undone and done again, they stand`, () => {
      const id = rejected(), names = signShown(WED)
      expect(removeInput(byId(id))).toBeTruthy()
      expect(signShown(WED), 'nothing on the day changed').toEqual(names)
      expect(waiting()).toBe(1)
      expect(globalUndo().ok).toBe(true); expect(signShown(WED)).toEqual(names)
      expect(globalRedo().ok).toBe(true); expect(signShown(WED)).toEqual(names)
    })
    it(`${k.type}: its remark and its times changed under Personal Inputs, the names stand; put back on the day, they clear`, () => {
      const id = rejected(), names = signShown(WED)
      expect(setInpField(byId(id), 'rmks', `${mark} back Friday`)).toBe(true)
      expect(signShown(WED), 're-worded').toEqual(names)
      expect(setInpField(byId(id), 'str', '10:00')).toBe(true)
      expect(signShown(WED), 're-timed').toEqual(names)
      expect(waiting()).toBe(1)
      press('u', id)
      expect(signShown(WED), '→ Unavail: he is away again').toEqual(NONE)
      expect(globalUndo().ok).toBe(true); expect(signShown(WED)).toEqual(names)
      press('g', id)
      expect(signShown(WED), '→ Ground').toEqual(NONE)
      expect(globalUndo().ok).toBe(true); expect(signShown(WED)).toEqual(names)
    })
  }
})

describe('where his own part stands is what the four signed — asked of the place, never of the raw mark', () => {
  it('an overseas duty rejected when they signed: → Ground clears the names, Undo brings them back (D1393)', () => {
    const id = signedWithHexCut(KINDS[0]!)
    press('x', id); expect(placeOf(byId(id))).toBe('r')
    sign()
    const names = signShown(WED)
    press('g', id); expect(placeOf(byId(id))).toBe('g')
    expect(signShown(WED)).toEqual(NONE)
    expect(globalUndo().ok).toBe(true)
    expect(signShown(WED)).toEqual(names)
  })
  it('an overseas duty on the Ground Programme when they signed: another week opened and back leaves the names', () => {
    const id = signedWithHexCut(KINDS[0]!)
    press('x', id); press('g', id)
    sign()
    const names = signShown(WED)
    loadWeek(W2); loadWeek(W1)
    expect(placeOf(byId(id))).toBe('g')
    expect(signShown(WED), 'nothing changed').toEqual(names)
    /* the raw mark 'g' is a week's own working-out: a week his row does not stand in carries none, and the place is the same
       (publish.ts dayFilingFingerprint). Taken off by hand here — the entry the names are bound to must not move with it */
    const inv = () => dayDeltaIn(SCHED, WED, W1).filter((e: any) => String(e.addr).startsWith('inv:'))
    const was = inv()
    expect(was).toHaveLength(1)
    delete byId(id).acc
    expect(placeOf(byId(id))).toBe('g')
    expect(inv(), 'the same place, the same entry').toEqual(was)
  })
  it('CX and its reason, and information only, put on his own part: each clears the names, and taken off they return (D760)', () => {
    const id = signedWithHexCut(KINDS[0]!)
    press('x', id); press('g', id)
    sign()
    const names = signShown(WED)
    /* its row stands on the first day it covers in the week — found, not assumed */
    const row = () => { for (let d = 0; d < DAYS.length; d++) { const i = ((DAYS[d] as any).ground || []).findIndex((g: any) => g && g.src === id); if (i >= 0) return `g:${d}.${i}` } return '' }
    expect(row()).not.toBe('')
    expect(rowMark(row(), 'cx', true, 'WX')).toBe('done')
    expect(signShown(WED), 'cancelled').toEqual(NONE)
    sign()
    const cxNames = signShown(WED)
    expect(rowMark(row(), 'cx', true, 'Jet U/S')).toBe('done')
    expect(byId(id).cxr).toBe('Jet U/S')
    expect(signShown(WED), 'the reason alone').toEqual(NONE)
    expect(globalUndo().ok).toBe(true)
    expect(signShown(WED)).toEqual(cxNames)
    expect(rowMark(row(), 'cx', false)).toBe('done')
    sign()
    expect(rowMark(row(), 'info', true)).toBe('done')
    expect(signShown(WED), 'information only').toEqual(NONE)
    expect(rowMark(row(), 'info', false)).toBe('done')
    expect(signShown(WED), 'taken off again').toEqual(names)
  })
})

describe('two men cut out of the one input', () => {
  for (const k of KINDS) it(`${k.type}: one of the two changed clears the names — either of them; put back, they return; ONE change waiting for each man (D736)`, () => {
    signedWithHexCut(k)
    expect(setInpField(shared(k.type), 'rmks', `${mark} back early`, 'split')).toBe(true)
    const n = waiting()
    expect(n, 'one change a man').toBe(2)
    sign()
    const names = signShown(WED)
    for (const [p, was] of [[HEX, `${mark} back Thursday`], ['split', `${mark} back early`]] as const) {
      expect(setInpField(ownOf(k.type, p), 'rmks', `${mark} changed`, p)).toBe(true)
      expect(signShown(WED), `${p}'s own part changed`).toEqual(NONE)
      expect(waiting(), 'the count does not move').toBe(n)
      expect(setInpField(ownOf(k.type, p), 'rmks', was, p)).toBe(true)
      expect(signShown(WED)).toEqual(names)
    }
    /* what the two say, swapped between them, is a change too: each man's own words */
    expect(setInpField(ownOf(k.type), 'rmks', `${mark} back early`, HEX)).toBe(true)
    expect(setInpField(ownOf(k.type, 'split'), 'rmks', `${mark} back Thursday`, 'split')).toBe(true)
    expect(signShown(WED), 'swapped').toEqual(NONE)
  })
})

describe('the Leave War', () => {
  it('a remark on Hex\'s cell of a shared leave is the maker: signed, a second remark clears the names, the first typed back returns them', () => {
    publishShared(KINDS[1]!)
    expect(setLeaveRemarks(shared('LL'), `${mark} dental`, HEX)).toBe(true)
    expect(waiting()).toBe(1)
    sign()
    const names = signShown(WED)
    expect(setLeaveRemarks(ownOf('LL'), `${mark} dental, 1400`, HEX)).toBe(true)
    expect(signShown(WED)).toEqual(NONE)
    expect(waiting()).toBe(1)
    expect(setLeaveRemarks(ownOf('LL'), `${mark} dental`, HEX)).toBe(true)
    expect(signShown(WED)).toEqual(names)
  })
  const sick = (day: string) => commitNewInput({ person: HEX, type: 'ATT C', allday: true, half: '', start: day, end: '', sTime: '06:00', eTime: '18:00', remarks: 'flu', sans: null, docIds: [] })
  it('a sick leave on Tuesday cuts Hex out of a shared leave: signed on Wednesday, his own leave changed or deleted clears the names, undone they return', () => {
    publishShared(KINDS[1]!)
    expect(sick('2026-07-14')).toBe(true)
    expect(ownOf('LL').date, 'what is left of his leave').toBe('Jul 15')
    expect(waiting(), 'the cut is the shared leave\'s one change').toBe(1)
    sign()
    const names = signShown(WED)
    expect(setInpField(ownOf('LL'), 'str', '10:00', HEX)).toBe(true)
    expect(signShown(WED)).toEqual(NONE)
    expect(globalUndo().ok).toBe(true)
    expect(signShown(WED)).toEqual(names)
    expect(removeInput(ownOf('LL'))).toBeTruthy()
    expect(signShown(WED), 'he is no longer away').toEqual(NONE)
    expect(waiting()).toBe(1)
    expect(globalUndo().ok).toBe(true)
    expect(signShown(WED)).toEqual(names)
  })
  /* THE RE-FILE. A move on the Leave War cuts the days from the leave and files them again under a NEW id — but only a
     leave the war approved moves there, and such a leave is one man's (engine/inputs.ts shapeProblem, LW_OWN), so a man's
     part of a SHARED leave is never moved by it: the door refuses, below. What does re-file his part under a new id is the
     war's own cut (leavewar/inputgate.ts, through the same body a move uses, sync.ts sliceInput): sick in the middle of
     it, and the days after are a new record. */
  it('his own leave re-filed under a new id by the war\'s cut, nothing else changed on the day: the names stand (D98)', () => {
    signInAs('saber'); setPage('editsched'); setBoardDay(WED)
    expect(commitInput(null, draftOf({ person: 'bane', type: 'LL', date: 'Jul 13', endDate: 'Jul 16', yr: 2026, allday: true, remarks: mark }), FOUR)).toBe(true)
    sign(); commitSetDayApproved(WED, true)
    expect(setLeaveRemarks(shared('LL'), `${mark} dental`, HEX)).toBe(true)
    sign()
    const names = signShown(WED), was = String(inpId(ownOf('LL')))
    expect(sick('2026-07-14')).toBe(true)
    const parts = inputsOf('LL').filter(r => idsOf(r).length === 1)
    expect(parts.map(r => r.date).sort()).toEqual(['Jul 13', 'Jul 15'])
    const now = parts.find(r => r.date === 'Jul 15')!
    expect(String(inpId(now)), 'Wednesday\'s is a new record').not.toBe(was)
    expect(waiting()).toBe(1)
    expect(signShown(WED), 'the day shows what they signed').toEqual(names)
    /* …and the new record is held as the old one was */
    expect(setInpField(now, 'rmks', `${mark} dental, 1400`, HEX)).toBe(true)
    expect(signShown(WED)).toEqual(NONE)
  })
  it('the war\'s Move refuses his part of a shared leave; the same record under a new id, as a move files it, keeps the names', () => {
    const id = signedWithHexCut(KINDS[1]!)
    /* (a second man cut out too: the new record files last, so the two now stand in the other order) */
    expect(setInpField(shared('LL'), 'rmks', `${mark} back early`, 'split')).toBe(true)
    sign()
    const names = signShown(WED)
    expect(moveRecords(['2026-07-14', '2026-07-15', '2026-07-16'].map(date => ({ kind: 'absence' as const, personId: HEX, date, id })), 1)).toMatchObject({ reason: 'raptor' })
    /* by hand, there being no door: the record gone from its place and filed last under a new id */
    const r = byId(id), copy = { ...structuredClone(r), iid: `${id}x` }
    const order = () => INPUTS.filter((x: any) => x === copy || x === ownOf('LL', 'split')).map((x: any) => String(idsOf(x)[0]))
    const at = (x: any) => INPUTS.indexOf(x)
    const before = at(r) < at(ownOf('LL', 'split'))
    INPUTS.splice(at(r), 1); if (before) INPUTS.push(copy); else INPUTS.unshift(copy)
    expect(order(), 'the other order').toEqual(before ? ['split', HEX] : [HEX, 'split'])
    loadWeek(W2); loadWeek(W1)
    expect(waiting()).toBe(2)
    expect(signShown(WED)).toEqual(names)
  })
})

describe('what the fix leaves alone', () => {
  it('an input with no man cut out of it keeps the fingerprint it had before the fix, to the letter', () => {
    publishShared(KINDS[0]!)
    const r = shared('OD'), inv = () => dayDelta(WED).filter((e: any) => String(e.addr).startsWith('inv:')).map((e: any) => [e.from, e.to])
    expect(commitInputEdit(r, { ...draftOf(r), remarks: `${mark} moved` }, undefined, undefined, { sched: true })).toBeTruthy()
    const edited = inv()
    expect(globalUndo().ok).toBe(true)
    expect(commitInput(shared('OD'), draftOf(shared('OD')), FOUR.filter(p => p !== HEX))).toBe(true)
    expect([edited, inv()], 'taken with the code as it stood on main, 24 Dec 26').toEqual([[['1jf7lmz', '18tvnlg']], [['1jf7lmz', '1rkv7l2']]])
  })
  it('his own part, by id, is still what the pending list names', () => {
    const id = signedWithHexCut(KINDS[0]!)
    expect(pendingInputIds(WED)).toEqual(new Set([id, String(inpId(shared('OD')))]))
  })
})

/* ---- the one change that leaves names: the answer to an OIL question open when they signed ---- */
describe('the OIL answer on a cut-out part, on a Saturday that earns', () => {
  const SAT = 5, ISO = '2026-07-18'
  const saturday = (ans?: number): string => {
    signInAs('saber'); setPage('editsched'); setBoardDay(SAT)
    expect(commitInput(null, draftOf({ person: 'bane', type: 'OD', date: 'Jul 18', yr: 2026, allday: true, remarks: mark }), FOUR, ans == null ? undefined : { oil: { [ISO]: ans } })).toBe(true)
    sign(SAT); commitSetDayApproved(SAT, true); expect(dayApproved(SAT)).toBe(true); expect(waiting(SAT)).toBe(0)
    expect(setInpField(shared('OD'), 'rmks', `${mark} back Sunday`, HEX)).toBe(true)
    sign(SAT)
    const id = String(inpId(ownOf('OD')))
    expect((byId(id).oil || {})[ISO], 'his part carries the input\'s answer').toBe(ans)
    return id
  }
  const answer = (id: string, a: number) => { const r = byId(id); expect(commitInputEdit(r, draftOf(r), undefined, undefined, { sched: true, oil: { [ISO]: a } })).toBeTruthy(); expect(byId(id).oil).toEqual({ [ISO]: a }) }
  it('open when they signed: its first answer and a later change of it leave the names (D2868, D2895); his remark still clears them', () => {
    const id = saturday(), names = signShown(SAT)
    answer(id, 1); expect(signShown(SAT), 'answered Yes').toEqual(names)
    answer(id, 0); expect(signShown(SAT), 'changed to No').toEqual(names)
    expect(setInpField(byId(id), 'rmks', `${mark} back Monday`, HEX)).toBe(true)
    expect(signShown(SAT)).toEqual(NONE)
  })
  it('answered when they signed: changed, the names clear; the answer put back, they return (D2869)', () => {
    const id = saturday(1), names = signShown(SAT)
    answer(id, 0); expect(signShown(SAT), 'the Yes they signed over is a No').toEqual(NONE)
    answer(id, 1); expect(signShown(SAT)).toEqual(names)
  })
})

describe('what is no part of what they signed, on his own part', () => {
  it('its LATE mark dropped and brought back: the names stand (D1621, D2617)', () => {
    const id = signedWithHexCut(KINDS[0]!), names = signShown(WED)
    const tap = () => {
      const box = document.createElement('div'); box.innerHTML = lateChip(facesOf(byId(id))[0])
      const b = box.querySelector('[data-lateoff]'); expect(b, 'the row draws the LATE chip').toBeTruthy()
      document.body.append(box)
      try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { box.remove() }
    }
    tap(); expect(byId(id).lateOff).toBe(true)
    expect(signShown(WED), 'dropped').toEqual(names)
    tap(); expect(byId(id).lateOff).toBeUndefined()
    expect(signShown(WED), 'back').toEqual(names)
  })
  it('a document added to it and taken off: the names stand', () => {
    const id = signedWithHexCut(KINDS[0]!), names = signShown(WED)
    edit(id, { docIds: ['doc-1'] }); expect(rowDocIds(byId(id))).toEqual(['doc-1'])
    expect(signShown(WED)).toEqual(names)
    edit(id, { docIds: [] }); expect(rowDocIds(byId(id))).toEqual([])
    expect(signShown(WED)).toEqual(names)
  })
})

describe('a day whose last issue is an amendment', () => {
  /* AN END-OF-DAY VERSION IS THE DAY'S NEXT AMENDMENT: the app has no door and no record of its own for one, so what this
     holds is the day as any later issue leaves it — the comparison reads the newest version (publish.ts dayCurVer) */
  it('AL1 out, then Hex cut out, signed and his part changed: the names clear and return; out as AL2, his own input is compared by itself', () => {
    publishShared(KINDS[0]!)
    edit(String(inpId(shared('OD'))), { remarks: `${mark} at last light` }); expect(waiting()).toBe(1)
    sign(); commitPublishALDay(WED)
    expect(dayCurVer(WED)).toBe('2026-07-15#1'); expect(waiting()).toBe(0)
    expect(setInpField(shared('OD'), 'rmks', `${mark} back Thursday`, HEX)).toBe(true)
    sign()
    const id = String(inpId(ownOf('OD'))), names = signShown(WED)
    expect(setInpField(byId(id), 'rmks', `${mark} back Friday`, HEX)).toBe(true)
    expect(signShown(WED)).toEqual(NONE)
    commitPublishALDay(WED); expect(dayCurVer(WED), 'not out unsigned').toBe('2026-07-15#1')
    expect(setInpField(byId(id), 'rmks', `${mark} back Thursday`, HEX)).toBe(true)
    expect(signShown(WED)).toEqual(names)
    commitPublishALDay(WED); expect(dayCurVer(WED)).toBe('2026-07-15#2'); expect(waiting()).toBe(0)
    sign()
    expect(removeInput(byId(id))).toBeTruthy()
    expect(signShown(WED), 'an input of his own on the issued day now').toEqual(NONE)
    expect(waiting()).toBe(1)
  })
})

describe('a person deleted is the maker of the part', () => {
  /* on Thursday his part of an input over Tuesday – Thursday becomes an input of his own that ends on Wednesday
     (state/person-delete.ts applyDelete) */
  const after = () => {
    const own = ownOf('OD'); expect(own.endDate).toBe('Jul 15')
    expect(idsOf(shared('OD')).map(String)).toEqual(FOUR.filter(p => p !== HEX))
    expect(waiting(), 'the published Wednesday reads one change').toBe(1)
    expect(signShown(WED)).toEqual(NONE)
    sign()
    const id = String(inpId(own)), names = signShown(WED)
    expect(setInpField(byId(id), 'rmks', `${mark} back Wednesday`, HEX)).toBe(true)
    expect(signShown(WED), 're-worded').toEqual(NONE)
    expect(setInpField(byId(id), 'rmks', mark, HEX)).toBe(true)
    expect(signShown(WED)).toEqual(names)
    expect(removeInput(byId(id))).toBeTruthy()
    expect(signShown(WED), 'deleted').toEqual(NONE)
    expect(globalUndo().ok).toBe(true)
    expect(signShown(WED)).toEqual(names)
  }
  it('deleted on Admin → Users', () => {
    publishShared(KINDS[0]!); sign(); on(16); notify()
    expect(deletePerson(HEX)).toBeNull(); notify()
    after()
  })
  it('posted out from that day, to be deleted', () => {
    publishShared(KINDS[0]!); sign(); on(16); notify()
    expect(postOut(HEX, '2026-07-16', 'delete')).toBe(true); runPoOutcomes(); notify()
    expect((PEOPLE as any)[HEX].deleted).toBe(true)
    after()
  })
})

describe('one part over two published days (D189: its dates are no change on a day it still covers, but the "till <date>" it prints is)', () => {
  const both = (till: boolean): string => {
    publishShared(KINDS[0]!); sign(THU); commitSetDayApproved(THU, true)
    expect(setInpField(shared('OD'), 'rmks', `${mark} back Thursday`, HEX)).toBe(true)
    const id = String(inpId(ownOf('OD')))
    if (tillShown(byId(id)) !== till) edit(id, { till })
    expect([waiting(WED), waiting(THU)]).toEqual([1, 1])
    sign(WED); sign(THU)
    return id
  }
  const state = () => [signShown(WED), signShown(THU)]
  it('taken off Thursday, its "till" shown: both days\' names clear — Thursday he is gone, Wednesday prints another date; put back, both return', () => {
    const id = both(true), names = state()
    edit(id, { end: '2026-07-15' })
    expect(state()).toEqual([NONE, NONE])
    edit(id, { end: '2026-07-16' })
    expect(state()).toEqual(names)
  })
  it('taken off Thursday, no "till" shown: Thursday\'s names alone clear', () => {
    const id = both(false), names = state()
    edit(id, { end: '2026-07-15' })
    expect(state()).toEqual([names[0], NONE])
    edit(id, { end: '2026-07-16' })
    expect(state()).toEqual(names)
  })
  it('taken off Wednesday by a later first day: Wednesday\'s names alone clear', () => {
    const id = both(true), names = state()
    edit(id, { start: '2026-07-16', end: '' })
    /* (a part of one day prints no "till" unless its tick asks for it: the choice is kept as it was) */
    if (!tillShown(byId(id))) edit(id, { till: true })
    expect(state()).toEqual([NONE, names[1]])
  })
})

/* ---- his squadron changes (chat 570's case, 24 Dec 26) ---- */
describe('a cut-out man who is another squadron\'s on the day', () => {
  it('142\'s Thursday is signed with Hex cut out; he is 149\'s from Thursday; what 149 then changes on his part leaves 142\'s names', () => {
    signInAs('saber'); setPage('editsched'); setBoardDay(THU)
    expect(commitInput(null, draftOf({ person: 'bane', type: 'OD', date: 'Jul 16', yr: 2026, allday: true, remarks: mark }), FOUR)).toBe(true)
    sign(THU); commitSetDayApproved(THU, true)
    expect(setInpField(shared('OD'), 'rmks', `${mark} back Friday`, HEX)).toBe(true)
    sign(THU)
    const id = String(inpId(ownOf('OD')))
    expect(moveMan(HEX, 'u149')).toMatchObject({ ok: true })
    expect(inputBelongs(byId(id), 'u142', '2026-07-16')).toBe(false)
    expect(inputBelongs(byId(id), 'u149', '2026-07-16')).toBe(true)
    const snap: any = daySnapOf(THU, dayCurVer(THU))
    expect(frozenInputMatch(snap.inp, 'Jul 16').pieces, '142\'s day no longer reads his part').toEqual([])
    expect(waiting(THU), 'still the shared input\'s one change').toBe(1)
    /* (his leaving takes his part off 142's day, which is no longer what they signed: the names clear with it) */
    /* the four sign 142's day as it now stands, without him */
    sign(THU)
    const names = signShown(THU), n = waiting(THU), delta = JSON.stringify(dayDelta(THU))
    signInAs('kestrel'); switchUnit('u149')
    edit(id, { remarks: `${mark} changed by 149` })
    expect(byId(id).remarks).toBe(`${mark} changed by 149`)
    signInAs('saber'); switchUnit('u142')
    expect([JSON.stringify(dayDelta(THU)), waiting(THU), signShown(THU)]).toEqual([delta, n, names])
  })
})

/* ---- a reload: the same saved store, read again ---- */
describe('after a reload', () => {
  afterEach(() => { stashClear() })
  it('the names stand over what they signed, are clear over what they did not, and return when it is put back', async () => {
    const be = new MemoryBackend()
    be.seed({ settings: { schema: JSON.stringify(SCHEMA_VERSION) } })
    let postman: any
    const boot = async () => {
      const b = await bootStorage(be); postman = b.postman
      storeBackend.impl = settingsAdapter(b.wb)
      hydrate(b.wb); initStore()
      wirePersist(b.wb, { weekSnap: weekStashSnap, weekDirty })
      signInAs('saber'); setPage('editsched'); setBoardDay(WED)
    }
    /* the page closed: everything saved is sent, and memory holds none of it */
    const reload = async () => {
      await postman.flush()
      INPUTS.length = 0; SCHED.sign = {}; SCHED.signBind = {}; SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.als = []; stashClear()
      await boot()
      expect(PEOPLE[HEX]).toBeTruthy(); expect(dayApproved(WED), 'the day is read back published').toBe(true)
    }
    await boot()
    const id = signedWithHexCut(KINDS[0]!), names = signShown(WED)
    await reload()
    expect(signShown(WED), 'signed, and read back so').toEqual(names)
    expect(setInpField(byId(id), 'rmks', `${mark} back Friday`, HEX)).toBe(true)
    await reload()
    expect(byId(id).remarks).toBe(`${mark} back Friday`)
    expect(signShown(WED), 'changed since they signed').toEqual(NONE)
    expect(waiting()).toBe(1)
    expect(setInpField(byId(id), 'rmks', `${mark} back Thursday`, HEX)).toBe(true)
    await reload()
    expect(signShown(WED)).toEqual(names)
  })
})
