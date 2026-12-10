// @vitest-environment jsdom
/* A BELL TAP THAT WAITED FOR THE TRACKER'S QUESTION IS JUDGED AGAIN WHEN IT GOES ON (the security read of the night's
   second fix round, F3 — docs/superpowers/briefs/2026-11-24-msq-night-fixread2-security.md; his D2310, D2218, D2223).
   A bell line, or the bell's own OIL question, pressed over unsaved chart edits asks "Save them before switching to …?"
   first and goes on once he answers. What it then opened was decided when he pressed, never looked at again:
   - Hunter holds Plan of 149 and is told, as its filer, of a change to Osprey's 149 input. He presses that line over
     unsaved edits on 142's Tracker; the question comes up. While it is up his Plan of 149 ends — by D2310 the line has
     left his bell. He answers Discard: Osprey's input opened all the same, shown to a man with no right left in 149;
   - the bell's own OIL question, answered by someone else while the Tracker's question is up, still opened the input
     with "Weekend/PH work — confirm your OIL", though nothing was left to ask;
   - and nothing checked that the person answering is the one who pressed (a belt: a sign-out answers the question
     "cancelled" today, so no road reaches it — pressed here by swapping the session under the question).
   Each goes on only where it would still be offered: the line still in his bell, the question still his, the same
   person signed in. Nothing new is said or drawn — it opens nothing.
   The harness is tracker/msq-bell-input-ask.test.tsx's. Red first: each window opened. */
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { useMsqWorld, signInAs, ACCT, PID, SIGN } from '../test-support/msq-world'
import * as core from './app/core.js'
import * as st from './storage.js'
import { TrackerPage } from './TrackerPage'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { saveAccess, signIn, sessionFor, requestAccess, accountsLoad, requestByName, declineRequest } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { todayIso, removeGrant } from '../state/units'
import { pageUnit, setTrkUnitProbe } from '../state/perms'
import { notify, switchRoleView, switchRoleViewRaw } from '../state/store'
import { CURPAGE, setPage, ADMINOPEN } from '../state/view'
import { pickSquadron } from '../state/pick'
import { UNIT } from '../engine/unitview'
import { HOOKS } from '../engine/hooks'
import { InputEditor } from '../ui/InputWindow'
import { INPEDIT, setInpEdit, OILASK, setOilAsk } from '../ui/pops'
import { openNotice, bellTap } from '../ui/topstate'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { noticeLive, type Notice } from '../state/notices'
import { oilPendingFor } from '../leavewar/sync'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const C: any = core
const S: any = st
const wb = new Whiteboard()
const tick = () => new Promise(r => setTimeout(r, 0))
const until = async (f: () => any) => { for (let i = 0; i < 800; i++) { if (f()) return; await tick() } throw new Error('timed out waiting') }
const settle = async () => { for (let i = 0; i < 4; i++) { await C.whenUnitSettled?.(); await C.whenLoaded(); await tick() } }
const pick = async (u: string) => { await act(async () => { await pickSquadron(u); await settle() }) }

let host: HTMLElement | null = null, root: Root | null = null
let winHost: HTMLElement | null = null, winRoot: Root | null = null
beforeAll(() => {
  S.setStorageMaker((u: string) => trackerTarget(wb, u), () => pageUnit('own', todayIso()))
  setTrkUnitProbe(() => S.storageUnit())
})
useMsqWorld()
afterAll(() => {
  if (winRoot) act(() => winRoot!.unmount())
  if (root) act(() => root!.unmount())
  winHost?.remove(); host?.remove(); setTrkUnitProbe(null); S.setStorageMaker(null, null); S.setStorageImpl(null)
})
beforeEach(async () => {
  signInAs('saber')
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
  signInAs('hunter')
  if (!host) {
    host = document.createElement('div'); host.id = 'page-tracker'; document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => { root!.render(createElement(TrackerPage, { active: false })) })
    for (let i = 0; i < 200 && !C.ready; i++) await act(async () => { await tick() })
    await act(async () => { await settle() })
    winHost = document.createElement('div'); document.body.appendChild(winHost)
    winRoot = createRoot(winHost)
    await act(async () => { winRoot!.render(createElement(InputEditor)) })
  }
  await act(async () => { setInpEdit(null); setOilAsk(null); notify(); await settle() })
  if (C.dlg) await act(async () => { C.dlgClose(false); await settle() })
  if (C.sylDirty) await act(async () => { await C.discardForTests?.(); })
  if (C.arrangeMode) act(() => { C.toggleArrange() })
  if (S.storageUnit() !== 'u142') await pick('u142')
  act(() => { setPage('viewsched'); notify() })
})

/* an unsaved chart edit on the Tracker as it stands */
async function chartEdit(name: string) {
  await act(async () => {
    if (!C.arrangeMode) C.toggleArrange()
    const p = C.addModule('acad'); await until(() => C.dlg); C.dlgClose(name); await p
    C.toggleArrange()
    await settle()
  })
  expect(C.sylDirty, 'the premise: an unsaved chart edit').toBe(true)
}
/* Hunter on 149 with an unsaved chart edit, in the member view: the Tracker held on 149 (B1's own premise) */
async function heldDraft(name: string) {
  await pick('u149')
  await chartEdit(name)
  /* REACHED BY NO PRESS SINCE D2627 A20 (step K5): the switch now asks about unsaved chart edits first, so the held draft
     is made by the raw switch (state/store.ts switchRoleViewRaw — the switch as it was, asking nothing), named so */
  await act(async () => { switchRoleViewRaw(); await settle() })
  expect([S.storageUnit(), UNIT, CURPAGE], 'the premise: the Tracker held on 149, he on its View-only Sched').toEqual(['u149', 'u149', 'viewsched'])
}
const answer = async (v: unknown) => { await act(async () => { C.dlgClose(v); await tick(); await tick() }) }
const plant = (r: any) => { const row: any = { allday: true, s: 0, e: 1439, remarks: '', mod: 'now', yr: 2026, ...r }; INPUTS.unshift(row); return row }
/* someone else acts while the question is up — the shared store's news, with no sign-out here (a sign-out answers the
   question "cancelled"): the session is put back as it was */
function asOther<T>(who: 'saber' | 'ranger', body: () => T): T {
  const s0 = SESSION, m0 = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  setSession(s); setMe(s.pid)
  try { return body() } finally { setSession(s0); setMe(m0) }
}
/* back to an admin on 142 with nothing unsaved, whatever the test left */
async function tidy() {
  await act(async () => { setInpEdit(null); setOilAsk(null); notify(); await settle() })
  if (C.dlg) await answer(false)
  if (C.sylDirty) await act(async () => { await C.discardForTests?.(); await settle() })
}

describe('a bell line pressed over unsaved chart edits, the right behind it ended while the question was up (F3)', () => {
  /* he was told as the filer of Osprey's 149 input — a line that stays only while a right in 149 holds (D2223, D2310) */
  /* (its kind 'rmk' — "its remark changed", a kind an input's line is written with: until step K6 this line carried 'chg',
     which no notice is written with, and the tap took any kind it did not know for an input's; it now only reads such a
     line — the guard rail's plan §4.5, Opus F-g — so the line is given a real kind, every assertion as it was) */
  const filerLine = (row: any): Notice => ({ id: 'f3-' + row.iid, to: PID.hunter, by: PID.osprey, at: Date.now(), iid: row.iid, name: '', day: '2026-07-15',
    what: [{ k: 'rmk' }], fu: ['u149'], u: 'u149' } as unknown as Notice)

  it('Plan of 149 taken while "Save them before switching to 149?" is up: Discard opens nothing of 149\'s', async () => {
    await chartEdit('F3-ENDED')
    const row = plant({ iid: 'f3-osprey', person: PID.osprey, type: 'ATT C', date: 'Jul 15', by: PID.hunter })
    const line = filerLine(row)
    expect(noticeLive(line), 'the premise: the line is in his bell').toBe(true)
    await act(async () => { openNotice(line); await tick() })
    expect(C.dlg?.msg, 'the premise: the question is asked').toContain('Save them before switching to 149?')
    expect(asOther('saber', () => removeGrant(ACCT.hunter, 'u149')), 'Saber takes his Plan of 149').toMatchObject({ ok: true })
    expect(noticeLive(line), 'the premise: the line has left his bell (D2310)').toBe(false)
    await answer('__alt__')   /* Discard them */
    await act(async () => { await settle() })
    expect(INPEDIT, 'no window: Osprey\'s input is not shown to him').toBeNull()
    expect(UNIT, 'and he is not moved').toBe('u142')
    expect(CURPAGE, 'nor his page').toBe('viewsched')
    await tidy()
  })

  /* G1-FIX4 ITEM 2 — THE BELL'S TWIN OF THE PICK'S (the fourth reads' security S1, its "not proved, the same shape"): the
     tap above opened nothing, but his "Discard them" had already dropped the chart edits inside the Tracker, for an entry
     that then never happened. The bell's door now hands the Tracker its own `still` — his pages may still be the line's
     squadron (state/belltap.ts, through state/pick.ts trackerAtDoor) — judged right after his answer, before Discard acts */
  it('G1-fix4 item 2 — the same, "Discard them": his chart edits kept, nothing entered', async () => {
    await chartEdit('FIX4-BELL')
    const row = plant({ iid: 'fix4-osprey', person: PID.osprey, type: 'ATT C', date: 'Jul 15', by: PID.hunter })
    await act(async () => { openNotice(filerLine(row)); await tick() })
    expect(C.dlg?.msg, 'the premise: the question is asked').toContain('Save them before switching to 149?')
    expect(asOther('saber', () => removeGrant(ACCT.hunter, 'u149')), 'Saber takes his Plan of 149').toMatchObject({ ok: true })
    await answer('__alt__')   /* Discard them */
    await act(async () => { await settle() })
    expect([UNIT, INPEDIT], 'nothing entered, nothing opened').toEqual(['u142', null])
    expect(C.sylDirty, 'his chart edits kept: the entry never happened').toBe(true)
    await tidy()
  })

  /* G1-FIX5 ITEM 9 — THE LINE'S TARGET GONE WHILE THE TRACKER ASKS (Astra's read of fix round 4, finding 3, RC5-BELL-GONE):
     the bell's `still` judged only his right to the squadron, so with the input deleted while "Save them before switching to
     149?" stood, "Discard them" dropped (or "Save them" saved) the chart for a tap that then found the input gone. The bell's
     door now judges the whole pending tap (state/belltap.ts enterForLine's `valid` — the line still his and its input still
     there, read without writing): false — the chart untouched (a Stay), and the tap run again, which handles the line as his
     D3368 says: no squadron entered, his open work kept, the line read, "That input is gone" */
  for (const [how, v] of [['Discard them', '__alt__'], ['Save them', true]] as const) {
    it(`G1-fix5 item 9 — RC5-BELL-GONE: the input deleted while the question stands, "${how}": still 142, the chart untouched, the line read, "That input is gone"`, async () => {
      await chartEdit('RC5-BELL-GONE-' + String(v))
      const row = plant({ iid: 'rc5-gone-' + String(v), person: PID.osprey, type: 'ATT C', date: 'Jul 15', by: PID.hunter })
      const line = filerLine(row)
      await act(async () => { openNotice(line); await tick() })
      expect(C.dlg?.msg, 'the premise: the question is asked').toContain('Save them before switching to 149?')
      expect(C.sylDirty, 'the premise: the chart dirty').toBe(true)
      /* an incoming deletion of that input — the viewer, his squadron and his Plan of 149 unchanged */
      await act(async () => { INPUTS.splice(INPUTS.indexOf(row), 1); notify(); await tick() })
      expect(C.dlg, 'the premise: the question still stands').toBeTruthy()
      const t0 = (HOOKS.toast as any).mock.calls.length
      await answer(v)
      await act(async () => { await settle() })
      expect([UNIT, CURPAGE, INPEDIT], 'still on 142, no input window').toEqual(['u142', 'viewsched', null])
      expect(C.sylDirty, 'the chart change still unsaved and intact').toBe(true)
      /* (said by the tap's own first check for a line that opens nothing — the one that also marks it read; this line is
         made here, not stored, so its read mark cannot be watched) */
      expect((HOOKS.toast as any).mock.calls.slice(t0).map((c: any[]) => String(c[0])), 'his D3368: said once').toEqual(['That input is gone'])
      await tidy()
    })
  }

  /* G1-FIX6 ITEM 2 — A SQUADRON'S PLAN LINE, ITS MAN OFF THAT SQUADRON'S LIST WHILE THE TRACKER ASKS (the sixth reads' Opus
     F1, Fable F2, security S1): item 9's whole-tap check read `lineOpensNothing`, which did not know the Plan line's own
     rule (no row on that squadron's Admin → Users today — a separate first check of the tap), so "Discard them" dropped
     (or "Save them" saved) the chart for a tap that then opened nothing. The Plan line's rule is now in that one predicate */
  const planLineOf = (tag: string): Notice => ({ id: 'fix6-plan-' + tag, to: PID.hunter, by: PID.saber, at: Date.now(), iid: '', name: '', day: '2026-07-15',
    what: [{ k: 'sqplan', who: PID.osprey, c: 'given', num: '149' }], fu: ['u149'], u: 'u149' } as unknown as Notice)
  for (const [how, v] of [['Discard them', '__alt__'], ['Save them', true]] as const) {
    it(`G1-fix6 item 2 — a Plan line, its man archived on 149 while the question stands, "${how}": still 142, the chart untouched`, async () => {
      await chartEdit('FIX6-PLAN-' + String(v))
      const line = planLineOf(String(v))
      expect(noticeLive(line), 'the premise: the line is in his bell').toBe(true)
      await act(async () => { openNotice(line); await tick() })
      expect(C.dlg?.msg, 'the premise: the question is asked (the man listed at the press)').toContain('Save them before switching to 149?')
      // any: the engine's person record is untyped (a verbatim port, src/engine/people.ts)
      const p: any = (PEOPLE as any)[PID.osprey]
      const was = p.archived
      try {
        /* another admin's archive of Osprey arrives — Hunter, his squadron and his Plan of 149 unchanged */
        p.archived = true
        await act(async () => { notify(); await tick() })
        expect(C.dlg, 'the premise: the question still stands').toBeTruthy()
        await answer(v)
        await act(async () => { await settle() })
        expect([UNIT, CURPAGE], 'nothing entered, nothing opened').toEqual(['u142', 'viewsched'])
        expect(C.sylDirty, 'the chart change still unsaved and intact').toBe(true)
      } finally { p.archived = was; await tidy() }
    })
  }
  it('(control, G1-fix6 item 2) the Plan line\'s man still listed: Discard enters 149 and opens Admin → Users at his row', async () => {
    await chartEdit('FIX6-PLAN-CTL')
    await act(async () => { openNotice(planLineOf('ctl')); await tick() })
    expect(C.dlg?.msg, 'the premise: the question is asked').toContain('Save them before switching to 149?')
    await answer('__alt__')
    await act(async () => { await settle() })
    const r = [UNIT, CURPAGE, ADMINOPEN?.person ?? null, C.sylDirty]
    await tidy()
    await pick('u142')
    expect(r, '149\'s Admin → Users at Osprey\'s row, the chart edits dropped').toEqual(['u149', 'admin', PID.osprey, false])
  })

  it('(control) the Plan still his: Discard enters 149 and opens the line\'s input', async () => {
    await chartEdit('F3-KEPT')
    const row = plant({ iid: 'f3-osprey-2', person: PID.osprey, type: 'ATT C', date: 'Jul 15', by: PID.hunter })
    await act(async () => { openNotice(filerLine(row)); await tick() })
    expect(C.dlg?.msg).toContain('Save them before switching to 149?')
    await answer('__alt__')
    await act(async () => { await settle() })
    expect([UNIT, CURPAGE]).toEqual(['u149', 'inputs'])
    expect(INPEDIT?.iid).toBe(row.iid)
    await tidy()
    await pick('u142')
  })
})

describe('the bell\'s own OIL question, pressed in the member view over a held draft (F3, the OIL door) — reached by no press since D2627 A20, by the raw switch', () => {
  const SAT = '2026-07-18'
  async function asked() {
    await heldDraft('F3-OIL')
    const row = plant({ iid: 'f3-oil', person: PID.hunter, type: 'Duty', date: 'Jul 18' })
    expect(oilPendingFor(PID.hunter).map(h => h.iid), 'the premise: his own weekend duty waits for an OIL answer').toContain(row.iid)
    await act(async () => { bellTap(); await tick() })
    expect(C.dlg?.msg, 'the premise: the question is asked').toContain('Save them before switching to 142?')
    expect(INPEDIT, 'nothing opens under the question').toBeNull()
    return row
  }
  const saidOil = () => (HOOKS.toast as any).mock.calls.some((c: any[]) => /confirm your OIL/.test(String(c[0])))

  it('answered by someone else while the question is up: Discard opens no window and says nothing about OIL', async () => {
    const row = await asked()
    row.oil = { [SAT]: 0 }   /* an admin's No, arrived meanwhile — an explicit 0 is an answer */
    expect(oilPendingFor(PID.hunter).map(h => h.iid), 'the premise: nothing left to ask').not.toContain(row.iid)
    await answer('__alt__')
    await act(async () => { await settle() })
    expect(INPEDIT, 'no window for a question that is gone').toBeNull()
    expect(OILASK, 'and no OIL question left armed for the next window').toBeNull()
    expect(saidOil(), '"confirm your OIL" is not said').toBe(false)
    /* G1-fix5 item 9 (Astra's finding 3): and the chart is not dropped for a tap that will open nothing */
    expect(C.sylDirty, 'G1-fix5 item 9 — the chart change still unsaved').toBe(true)
    await tidy()
    await act(async () => { if (CURPAGE !== 'viewsched') setPage('viewsched'); notify(); await settle() })
  })

  it('a different person signed in when the answer comes: nothing opens for him', async () => {
    const row = await asked()
    const s0 = SESSION, m0 = ME
    const s = sessionFor(signIn(SIGN.ranger[0], SIGN.ranger[1]))
    setSession(s); setMe(s.pid)
    try {
      await answer('__alt__')
      await act(async () => { await settle() })
      expect(INPEDIT, 'Hunter\'s input is not opened under Ranger').toBeNull()
      expect(OILASK).toBeNull()
    } finally { setSession(s0); setMe(m0) }
    expect(row.oil, 'nothing was answered').toBeUndefined()
    await tidy()
  })

  it('(control) still his to answer: Discard lands on his own Inputs with the input open and its OIL question armed', async () => {
    const row = await asked()
    await answer('__alt__')
    await act(async () => { await settle() })
    expect([CURPAGE, UNIT]).toEqual(['inputs', 'u142'])
    expect(INPEDIT?.iid).toBe(row.iid)
    expect(saidOil()).toBe(true)
    await tidy()
    await act(async () => { switchRoleView(); await settle() })
  })
})
/* G1-FIX5 ITEM 9 — THE ACCESS REQUEST'S ROAD (Astra's finding 3, "cover the access-request route"): the lit bell over unsaved
   chart edits opens 149's newest waiting request; answered by another admin while the Tracker's question stands, the chart is
   neither dropped nor saved for a tap that will open nothing */
describe('G1-fix5 item 9 — the bell\'s access request answered by another admin while the Tracker asks', () => {
  /* (each test its own asker and its own chart edit's name: a name already on the chart asks something else) */
  async function requestAsked(tag: string) {
    signInAs(`newb-${tag}@mail`)
    expect(requestAccess({ cs: `NB${tag}`.slice(0, 14), ini: 'NB', seat: 'FCP', cat: 'C' }, 'u149'), 'the premise: a request to join 149').toBeNull()
    accountsLoad()
    const id = requestByName(`newb-${tag}@mail`)!.id
    signInAs('hunter')
    await act(async () => { setPage('viewsched'); notify(); await settle() })
    await chartEdit(`RC5-ACCESS-${tag}`)
    await act(async () => { bellTap(); await tick() })
    expect(C.dlg?.msg, 'the premise: the question is asked').toContain('Save them before switching to 149?')
    return id
  }
  for (const [how, v] of [['Discard them', '__alt__'], ['Save them', true]] as const) {
    it(`declined by Saber while the question stands, "${how}": still 142, the chart untouched`, async () => {
      const id = await requestAsked(v === true ? 's' : 'd')
      expect(asOther('saber', () => declineRequest(id)), 'Saber declines it').toBeNull()
      await act(async () => { notify(); await tick() })
      expect(C.dlg, 'the premise: the question still stands').toBeTruthy()
      await answer(v)
      await act(async () => { await settle() })
      expect([UNIT, CURPAGE], 'still on 142, nothing opened').toEqual(['u142', 'viewsched'])
      expect(C.sylDirty, 'the chart change still unsaved and intact').toBe(true)
      await tidy()
    })
  }
  it('(control) still waiting: "Discard them" enters 149 on its Waiting list, the edits dropped', async () => {
    const id = await requestAsked('c')
    await answer('__alt__')
    await act(async () => { await settle() })
    expect([UNIT, CURPAGE, C.sylDirty]).toEqual(['u149', 'admin', false])
    asOther('saber', () => declineRequest(id))
    await tidy()
    await pick('u142')
  })
})
/* G1-FIX5 ITEM 9 — THE BELL'S OIL QUESTION BY A PRESS (Astra's finding 3, "the pending-OIL route"): Hunter on 149 by his own
   pick, unsaved chart edits on its Tracker, the bell's own OIL question for his 142 duty — the entry's question "Save them
   before switching to 142?"; answered by someone else meanwhile, the chart is neither dropped nor saved */
describe('G1-fix5 item 9 — the bell\'s OIL question answered by someone else while the Tracker asks (on 149 by a pick)', () => {
  const SAT = '2026-07-18'
  async function oilAsked(tag: string) {
    await pick('u149')
    await chartEdit(`RC5-OIL-${tag}`)
    const row = plant({ iid: `rc5-oil-${tag}`, person: PID.hunter, type: 'Duty', date: 'Jul 18' })
    expect(oilPendingFor(PID.hunter).map(h => h.iid), 'the premise: his weekend duty waits for an OIL answer').toContain(row.iid)
    await act(async () => { bellTap(); await tick() })
    expect(C.dlg?.msg, 'the premise: the question is asked').toContain('Save them before switching to 142?')
    return row
  }
  for (const [how, v] of [['Discard them', '__alt__'], ['Save them', true]] as const) {
    it(`answered meanwhile, "${how}": still 149, no window, the chart untouched`, async () => {
      const row = await oilAsked(v === true ? 's' : 'd')
      row.oil = { [SAT]: 0 }   /* an admin's No, arrived meanwhile */
      expect(oilPendingFor(PID.hunter).map(h => h.iid), 'the premise: nothing left to ask').not.toContain(row.iid)
      await answer(v)
      await act(async () => { await settle() })
      expect([UNIT, INPEDIT], 'not moved, nothing opened').toEqual(['u149', null])
      expect(C.sylDirty, 'the chart change still unsaved and intact').toBe(true)
      await tidy()
      /* (home again by the pick, its own question answered "Discard them" if the chart still asks) */
      await act(async () => {
        const p = pickSquadron('u142')
        for (let i = 0; i < 20 && !C.dlg; i++) await tick()
        if (C.dlg) C.dlgClose('__alt__')
        await p; await settle()
      })
    })
  }
})
/* (PEOPLE is read only so the planted inputs name real people) */
void PEOPLE
