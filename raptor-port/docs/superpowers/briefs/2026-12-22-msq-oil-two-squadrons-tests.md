# Tests kept for the Transfer step: one input whose men stand in two squadrons (chat 515, 22 Dec 26)

The tests that fail today, or that the Transfer step extends, for `[MSQ-OIL-TWO-SQUADRONS]` in `OUTSTANDING.md`. Kept as text, never run by the
checks: no screen can make this state before the Transfer step (read by three readers, not run). Written by chat 507's readers and host against
`3d63e37340`; imports sit relative to a folder directly under `raptor-port/src/`. The conditions: the design page
`../plans/2026-12-22-msq-faults-486-fix-design-2.md`, "The size", T1 to T11, with the host's corrections at its head.

## T1: `r01.test.ts`

```ts
// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { ACCT, PID, moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { afterSchedMutate } from '../state/view'
import { resetSched, signOf, signPeople } from '../engine/publish'
import { isScheduler } from '../engine/people'
import { enterSquadron, switchRoleViewRaw } from '../state/store'
import { saveAccess } from '../state/accounts'
import { adminOfUnit } from '../state/perms'
import { updatePersonField } from '../state/quals-write'
import { holidayAdd } from '../leavewar/state/store'
import { oilMineOn, oilOpenOn, archivePerson, postOut } from '../leavewar/sync'
import { NOTICES, noticeLeft, noticeLive, noticeSpan } from '../state/notices'
import { commitInput, draftOf, saveBatchX } from '../ui/inputedit'
import { saveOilDay } from '../ui/oilday'
import { signPick, writeSign } from '../ui/oilsign'
import { OILLIST, setOilList } from '../ui/pops'
import '../state/sign-more'

useMsqWorld()
const WED = '2026-07-15', FRI = '2026-07-17'
const filed = (title: string) => INPUTS.find((r: any) => r.title === title) as any
function crossing() {
  INPUTS.length = 0
  NOTICES.length = 0
  signInAs('ranger')
  const d = draftOf({ person: PID.ranger, type: 'Training', title: 'Across', date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, [PID.ranger])).toBe(true)
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
}

it('D2262 — Kestrel makes Fri 17 a 149 holiday: the list opens on the Training of Ranger, and her answer for Friday saves', () => {
  crossing()
  pastMidnight()
  signInAs('kestrel')
  setOilList(null)
  expect(holidayAdd({ kind: 'ph', name: 'Kestrel day', from: FRI, to: FRI }).ok).toBe(true)
  expect(oilOpenOn(FRI, FRI, 'u149').map(o => o.iid)).toEqual([filed('Across').iid])
  const line = NOTICES.find(n => n.to === PID.kestrel && noticeSpan(n))!
  expect.soft(OILLIST?.from, 'the list opens by itself (D783)').toBe(FRI)
  expect.soft(noticeLeft(line), 'her bell line counts it').toBe(1)
  expect.soft(noticeLive(line), 'her bell line shows').toBe(true)
  expect.soft(oilMineOn(FRI, FRI, 'u149').map(o => o.iid), 'on her list').toEqual([filed('Across').iid])
  expect.soft(saveOilDay(FRI, FRI, { [filed('Across').iid]: 'y' }, 'u149'), 'answers saved').toBe(1)
  expect.soft(filed('Across').oil).toEqual({ [FRI]: 1 })
})
it('D2262 — a 142 holiday on Wed 15 is for Hunter to answer', () => {
  crossing()
  signInAs('hunter')
  setOilList(null)
  expect(holidayAdd({ kind: 'ph', name: 'Hunter day', from: WED, to: WED }).ok).toBe(true)
  expect(oilOpenOn(WED, WED, 'u142')).toHaveLength(1)
  expect.soft(OILLIST?.from).toBe(WED)
  expect.soft(saveOilDay(WED, WED, { [filed('Across').iid]: 'y' }, 'u142')).toBe(1)
})
it('D2294, D2262 — a 149 Friday with that question open asks at the first sign-off press', () => {
  crossing()
  pastMidnight()
  signInAs('kestrel')
  expect(holidayAdd({ kind: 'ph', name: 'Kestrel day', from: FRI, to: FRI }).ok).toBe(true)
  setOilList(null)
  resetSched()
  Object.assign(DAYS[4], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
  afterSchedMutate()
  expect(signPick(4, 'cur', PID.osprey)).toBe('held')
})

it('MATRIX — who a 149 scheduler box offers on Friday, by the state of the outside signer', () => {
  signInAs('saber')
  const has = () => { enterSquadron('u149'); return signPeople(true, undefined, 4).includes(PID.hunter) }
  if (!isScheduler(PID.hunter)) expect(updatePersonField(PID.hunter, { tick: 'sched' })).toBeNull()
  const out: any = {}
  out.none = has()
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'view' } })).toBeNull(); out.view = has()
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull(); out.plan = has()
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); out.taken = has()
  expect(saveAccess(ACCT.hunter, { master: true })).toBeNull(); out.master = has()
  expect(saveAccess(ACCT.hunter, { master: false })).toBeNull(); out.unmarked = has()
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
  enterSquadron('u142')
  expect(archivePerson(PID.hunter).bad).toBeNull()
  out.archived = has()
  expect(out).toEqual({ none: false, view: false, plan: true, taken: false, master: true, unmarked: false, archived: false })
})
it('GATE — an answer to a shared duty by one with no right in the second squadron is refused at the save, not only hidden', () => {
  signInAs('hunter')
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Both', date: 'Jul 18', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['rocky', PID.ranger])).toBe(true)
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()
  signInAs('hunter')
  expect(oilMineOn('2026-07-18', '2026-07-18', 'u142').some(o => o.iid === filed('Both').iid)).toBe(false)
  const out = saveBatchX(() => { filed('Both').oil = { '2026-07-18': 1 }; return true })
  expect(out.ok).toBe(false)
  expect(filed('Both').oil?.['2026-07-18']).toBeUndefined()
})
it('MEMBER — a member, an admin in the member view and an outsider cannot save from the list', () => {
  signInAs('osprey')
  expect(adminOfUnit('u149')).toBe(false)
  expect(saveOilDay(FRI, FRI, {}, 'u149')).toBe(-1)
  signInAs('kestrel')
  switchRoleViewRaw()
  expect(saveOilDay(FRI, FRI, {}, 'u149')).toBe(-1)
  switchRoleViewRaw()
  signInAs('hunter')
  expect(saveOilDay(FRI, FRI, {}, 'u149')).toBe(-1)
})
it('QUESTION — the D4281 test is not asked where the name is written', () => {
  signInAs('saber')
  resetSched()
  Object.assign(DAYS[4], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
  afterSchedMutate()
  expect(postOut('rocky', FRI, 'overseas')).toBe(true)
  expect(signPeople(false, undefined, 4)).not.toContain('rocky')
  writeSign(4, 'cur', 'rocky')
  expect(signOf(4).cur || '').toBe('')
})
```

## T3: `r09a.test.ts`

```ts
// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest'
import { ACCT, PID, moveMan, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { resetSched, signShown } from '../engine/publish'
import { enterSquadron, notify } from '../state/store'
import { afterSchedMutate } from '../state/view'
import { saveAccess } from '../state/accounts'
import { updatePersonField } from '../state/quals-write'
import { isScheduler } from '../engine/people'
import { oilMineOn, oilOpenOn, oilPendingFor } from '../leavewar/sync'
import { commitInput, draftOf } from '../ui/inputedit'
import { signPick } from '../ui/oilsign'
import { setOilList } from '../ui/pops'
import { NOTICES } from '../state/notices'

useMsqWorld()
beforeEach(() => { NOTICES.splice(0); INPUTS.length = 0; setOilList(null) })
const SAT = '2026-07-18'
it('D2294, D2800 - a day with an unanswered OIL question asks it at a sign-off press, or somebody is told', () => {
  signInAs('hunter')
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Sat duty', date: 'Jul 18', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['rocky', PID.ranger])).toBe(true)
  signInAs('saber')
  if (!isScheduler(PID.hunter)) expect(updatePersonField(PID.hunter, { tick: 'sched' })).toBeNull()
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  on(15, 12)
  resetSched()
  Object.assign(DAYS[5], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
  afterSchedMutate(); notify()
  const bells = (['saber', 'hunter', 'kestrel', 'ranger', 'osprey'] as const).filter(w => { signInAs(w); return oilPendingFor(PID[w]).length > 0 })
  signInAs('hunter'); enterSquadron('u142')
  const open = oilOpenOn(SAT, SAT, 'u142').length, hunters = oilMineOn(SAT, SAT, 'u142').length
  const press = signPick(5, 'sked', PID.hunter)
  signInAs('kestrel')
  const kestrels = oilMineOn(SAT, SAT, 'u149').length
  signInAs('saber')
  const sabers = oilMineOn(SAT, SAT, 'u142').length
  expect({ bells, open, hunters, kestrels, sabers }, 'only a master admin may answer; no bell rings for anybody')
    .toEqual({ bells: [], open: 1, hunters: 0, kestrels: 0, sabers: 1 })
  expect({ press, signed: signShown(5).sked }).toEqual({ press: 'held', signed: '' })
})
it('an ALL AVAIL duty of 149 stops ringing for its filer once his Plan is gone', () => {
  signInAs('kestrel')
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
  signInAs('hunter'); enterSquadron('u149')
  const d = draftOf({ person: 'allavail', type: 'Duty', title: 'All 149', date: 'Jul 18', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['allavail'])).toBe(true)
  expect(oilPendingFor(PID.hunter)).toHaveLength(1)
  on(15, 11)
  signInAs('kestrel')
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
  signInAs('hunter')
  expect(oilPendingFor(PID.hunter)).toEqual([])
  signInAs('kestrel')
  expect(oilMineOn(SAT, SAT, 'u149')).toHaveLength(1)
})
```

## T3: `r09b.test.ts`

```ts
// @vitest-environment jsdom
/* seat f — FINDING 1 (scratch). D780: "When a day is made a holiday after inputs already stand on it, the schedulers are
   told that those inputs now need an OIL answer — it is never silent." D781: "the admin declaring it is told at once".
   A duty of two 142 men; one of them is moved to 149; 149 then makes the duty's day a holiday. The squadron's fact holds
   the duty (it will earn nobody OIL unanswered), and after this build nobody at all is told: no list opens for the admin
   who made the holiday, no scheduler's bell carries a line, the filer's bell is dark. */
import { beforeEach, expect, it } from 'vitest'
import { PID, moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { holidayAdd, worldUnit } from '../leavewar/state/store'
import { oilMineOn, oilOpenOn, oilPendingFor } from '../leavewar/sync'
import { commitInput, draftOf } from '../ui/inputedit'
import { OILLIST, setOilList } from '../ui/pops'
import { NOTICES, noticesFor, noticeSpan } from '../state/notices'
import { bellOn } from '../ui/topstate'

useMsqWorld()
beforeEach(() => { NOTICES.splice(0); INPUTS.length = 0; setOilList(null) })
const FRI = '2026-07-17'

it('D780, D781 — a holiday made over a duty that names a man of each squadron tells somebody', () => {
  signInAs('hunter')
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Shared duty', date: 'Jul 17', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['rocky', PID.ranger])).toBe(true)
  const iid = String(INPUTS.find(r => r.title === 'Shared duty')!.iid)
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()                                       // Thu 16 Jul: Ranger is 149's from today
  signInAs('kestrel')
  expect(worldUnit()).toBe('u149')
  expect(holidayAdd({ kind: 'ph', name: 'Founders', from: FRI, to: FRI }).ok).toBe(true)
  /* the squadron's fact: 149's Friday holds an input with no OIL answer — the publish note will say nobody on it earns */
  expect(oilOpenOn(FRI, FRI, 'u149').map(o => o.iid)).toEqual([iid])
  const declarerList = !!OILLIST                       // D781: "the admin declaring it is told at once"
  const told: Record<string, unknown> = {}
  for (const who of ['kestrel', 'saber', 'hunter'] as const) {
    signInAs(who)
    told[who] = {
      line: noticesFor(PID[who]).some(n => noticeSpan(n)?.a === FRI),   // a live holiday line on his bell
      question: oilPendingFor(PID[who]).some(h => h.iid === iid),        // the input's own question on his bell
      bell: bellOn(),
    }
  }
  signInAs('saber')
  expect(oilMineOn(FRI, FRI, 'u149').map(o => o.iid), 'a master admin could answer it, were he told').toEqual([iid])
  const anyone = declarerList || Object.values(told).some((t: any) => t.line || t.question)
  expect(anyone, `nobody is told: the declaring admin's list opened = ${declarerList}; ${JSON.stringify(told)}`).toBe(true)
})
```

## T3: `r24.test.tsx`

```ts
// @vitest-environment jsdom
/* seat f — QUESTION 2 (scratch): with every row HE may answer picked, the list says nothing of the input left for
   somebody else — before this build that row was on the list and the foot said "What is left goes to the schedulers'
   bells". Written as the expectation a reader of D783 ("What is left goes to the schedulers' bells") would hold. */
import { beforeEach, expect, it, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { PID, moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { holidayAdd } from '../leavewar/state/store'
import { oilMineOn, oilOpenOn } from '../leavewar/sync'
import { commitInput, draftOf } from '../ui/inputedit'
import { OilDayList } from '../ui/OilDayList'
import { OILLIST, setOilList } from '../ui/pops'
import { NOTICES, noticeLeft, noticeSpan } from '../state/notices'

useMsqWorld()
beforeEach(() => { NOTICES.splice(0); INPUTS.length = 0; setOilList(null) })
const FRI = '2026-07-17'
const file = (title: string, people: string[]) => {
  const d = draftOf({ person: people[0], type: 'Duty', title, date: 'Jul 17', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, people), title).toBe(true)
  return String(INPUTS.find(r => r.title === title)!.iid)
}

it('D783 — every row of his picked, one input left for a master admin: the foot still says where what is left goes', async () => {
  signInAs('hunter')
  const shared = file('Shared duty', ['rocky', PID.ranger])
  const ours = file('Our duty', ['ammo'])
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()
  signInAs('hunter')
  expect(holidayAdd({ kind: 'ph', name: 'Founders', from: FRI, to: FRI }).ok).toBe(true)
  expect(OILLIST).toMatchObject({ from: FRI, to: FRI, unit: 'u142' })
  expect(oilOpenOn(FRI, FRI, 'u142').map(o => o.iid).sort()).toEqual([shared, ours].sort())
  expect(oilMineOn(FRI, FRI, 'u142').map(o => o.iid)).toEqual([ours])
  /* a scheduler's bell does carry what is left: the master admin's own 142 line counts the shared duty */
  const sabers = NOTICES.find(n => n.to === PID.saber && noticeSpan(n)?.a === FRI)!
  const opened = { ...OILLIST! }
  signInAs('saber'); expect(noticeLeft(sabers)).toBe(2); signInAs('hunter')
  setOilList(opened)                                   // the list as the holiday's save opened it, back up after the sign-ins
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    await act(async () => { root.render(createElement(OilDayList)) })
    const txt = (id: string) => document.querySelector(`[data-testid="${id}"]`)?.textContent ?? null
    expect(txt('odl-count')).toBe('1 to answer')
    await act(async () => { (document.querySelector(`[data-testid="odl-yes-${ours}"]`) as HTMLButtonElement).click() })
    expect(txt('odl-count')).toBe('1 of 1 answered')
    expect(txt('odl-left'), 'the foot, with the shared duty still unanswered').toBe('What is left goes to the schedulers’ bells')
  } finally {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
```

## T3: `f1-holiday-silent.test.ts`

```ts
// @vitest-environment jsdom
/* seat f — FINDING 1 (scratch). D780: "When a day is made a holiday after inputs already stand on it, the schedulers are
   told that those inputs now need an OIL answer — it is never silent." D781: "the admin declaring it is told at once".
   A duty of two 142 men; one of them is moved to 149; 149 then makes the duty's day a holiday. The squadron's fact holds
   the duty (it will earn nobody OIL unanswered), and after this build nobody at all is told: no list opens for the admin
   who made the holiday, no scheduler's bell carries a line, the filer's bell is dark. */
import { beforeEach, expect, it } from 'vitest'
import { PID, moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { holidayAdd, worldUnit } from '../leavewar/state/store'
import { oilMineOn, oilOpenOn, oilPendingFor } from '../leavewar/sync'
import { commitInput, draftOf } from '../ui/inputedit'
import { OILLIST, setOilList } from '../ui/pops'
import { NOTICES, noticesFor, noticeSpan } from '../state/notices'
import { bellOn } from '../ui/topstate'

useMsqWorld()
beforeEach(() => { NOTICES.splice(0); INPUTS.length = 0; setOilList(null) })
const FRI = '2026-07-17'

it('D780, D781 — a holiday made over a duty that names a man of each squadron tells somebody', () => {
  signInAs('hunter')
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Shared duty', date: 'Jul 17', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['rocky', PID.ranger])).toBe(true)
  const iid = String(INPUTS.find(r => r.title === 'Shared duty')!.iid)
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  pastMidnight()                                       // Thu 16 Jul: Ranger is 149's from today
  signInAs('kestrel')
  expect(worldUnit()).toBe('u149')
  expect(holidayAdd({ kind: 'ph', name: 'Founders', from: FRI, to: FRI }).ok).toBe(true)
  /* the squadron's fact: 149's Friday holds an input with no OIL answer — the publish note will say nobody on it earns */
  expect(oilOpenOn(FRI, FRI, 'u149').map(o => o.iid)).toEqual([iid])
  const declarerList = !!OILLIST                       // D781: "the admin declaring it is told at once"
  const told: Record<string, unknown> = {}
  for (const who of ['kestrel', 'saber', 'hunter'] as const) {
    signInAs(who)
    told[who] = {
      line: noticesFor(PID[who]).some(n => noticeSpan(n)?.a === FRI),   // a live holiday line on his bell
      question: oilPendingFor(PID[who]).some(h => h.iid === iid),        // the input's own question on his bell
      bell: bellOn(),
    }
  }
  signInAs('saber')
  expect(oilMineOn(FRI, FRI, 'u149').map(o => o.iid), 'a master admin could answer it, were he told').toEqual([iid])
  const anyone = declarerList || Object.values(told).some((t: any) => t.line || t.question)
  expect(anyone, `nobody is told: the declaring admin's list opened = ${declarerList}; ${JSON.stringify(told)}`).toBe(true)
})
```

## T7: `r18pay.test.ts`

```ts
// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { PID, moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { store, unitSettingKey } from '../engine/hooks'
import { idsOf, inpId, INPUTS } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { enterSquadron } from '../state/store'
import { setPage, OILWAIT, OILBAR } from '../state/view'
import { NOTICES, noticeLive, noticeSpan, noticeLeft } from '../state/notices'
import { holidayAdd } from '../leavewar/state/store'
import { oilAskPlan, oilMineOn } from '../leavewar/sync'
import { commitInput, draftOf, oilGate, reassignInput } from '../ui/inputedit'
import { rowTake } from '../ui/reqdoor'
import { saveOilDay } from '../ui/oilday'
import { setOilList } from '../ui/pops'
useMsqWorld()
const rec = (t: string) => INPUTS.find((r: any) => r.title === t)! as any
const SAT = 5, sat = '2026-07-18'
const key = (di: number, t: string, p: string) => { const g = (DAYS[di] as any).ground as any[], i = g.findIndex(x => x && x.src === String(inpId(rec(t)))), r = g[i]; return r.who === p ? `g:${di}.${i}` : `g:${di}.${i}.x${(r.more || []).indexOf(p)}` }
it('A3: the first man taken off the row, the threshold now another squadron’s: is the answer re-priced or asked?', () => {
  signInAs('saber'); enterSquadron('u142'); INPUTS.length = 0
  store.set(unitSettingKey('u149', 'rules'), { v: { oilFullMin: 240 }, s: {} })
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true); pastMidnight()
  signInAs('saber'); enterSquadron('u142'); setPage('editsched')
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Five', date: 'Jul 18', yr: 2026, allday: false, s: 540, e: 840, remarks: '' })
  expect(commitInput(null, d, ['rocky', PID.ranger], { oil: { [sat]: 0.5 } })).toBe(true)
  expect(rowTake(key(SAT, 'Five', 'rocky'))).toBe('done')
  const r = rec('Five')
  expect({ who: idsOf(r), saved: r.oil?.[sat], priced: oilAskPlan(r).map(p => p.amt), window: oilGate(draftOf(r), r).kind })
    .toEqual({ who: [PID.ranger], saved: 1, priced: [1], window: 'none' })
})
it('A5: a holiday lengthened — no question held by a hidden line alone', () => {
  signInAs('saber'); enterSquadron('u142'); INPUTS.length = 0
  for (const [t, a, b] of [['Fri', 'Jul 17', ''], ['Thu Fri', 'Jul 16', 'Jul 17']] as const)
    expect(commitInput(null, draftOf({ person: 'rocky', type: 'Duty', title: t, date: a, ...(b ? { endDate: b } : {}), yr: 2026, allday: true, remarks: '' }), ['rocky', 'ammo'])).toBe(true)
  expect(holidayAdd({ kind: 'ph', name: 'Day', from: '2026-07-17', to: '2026-07-17' }).ok).toBe(true)
  expect(holidayAdd({ kind: 'ph', name: 'Day', from: '2026-07-16', to: '2026-07-16' }).ok).toBe(true)
  setOilList(null)
  const lines = NOTICES.filter(n => n.to === PID.saber && noticeSpan(n) && noticeLive(n)).map(n => ({ s: noticeSpan(n)!, left: noticeLeft(n) }))
  const held = new Set(lines.flatMap(l => oilMineOn(l.s.a, l.s.b, l.s.u).flatMap(o => o.days.map(x => o.iid + x))))
  const open = oilMineOn('2026-07-16', '2026-07-17', 'u142').flatMap(o => o.days.map(x => o.iid + x))
  expect(open.filter(x => !held.has(x))).toEqual([])
  expect(open).toHaveLength(3)
})
it('A7: a waiting question goes with the squadron; the list’s picks land only on its own', () => {
  signInAs('saber'); enterSquadron('u142'); INPUTS.length = 0; setPage('editsched')
  expect(commitInput(null, draftOf({ person: 'rocky', type: 'Duty', title: 'One', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), ['rocky', 'ammo'])).toBe(true)
  expect(commitInput(null, draftOf({ person: PID.osprey, type: 'Duty', title: 'Other', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [PID.osprey])).toBe(true)
  reassignInput(rec('One').iid + '~ammo', PID.hunter)
  expect(!!OILWAIT).toBe(true)
  enterSquadron('u149')
  expect([OILWAIT, OILBAR]).toEqual([null, null])
  expect(saveOilDay(sat, sat, { [rec('One').iid]: 'y', [rec('Other').iid]: 'y' }, 'u142')).toBe(1)
  expect([rec('One').oil, rec('Other').oil]).toEqual([{ [sat]: 1 }, undefined])
})
```
