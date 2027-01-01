// @vitest-environment jsdom
/* THE PICK'S OWN BELT AFTER THE CARD'S WAIT (chat 325, G1-6d part (c) — the security reader's note on G1's code, 9 Dec 26:
   D:/raptor-work/325/reads/security-scratch/sec-pick-rights.test.tsx, turned into a project test).

   "Discard what you typed?" makes a pick wait on his answer (his D3349, D3413). While the card stands his right to the
   squadron picked may go — another admin takes his Plan of it. After Discard the pick ran again with no check of its own
   that the squadron was still his to read: it entered 149, and only the midnight re-entry check, in the same run, moved
   him home. The pick now stops at its own last check (state/pick.ts closeThenPick): a squadron no longer among those he
   may read is never entered. The test watches the entry itself — the entry checker's `entry` (state/guard.ts checkEntry,
   called by every entry by his press) — so it fails on the old code, where he still ends at home.

   The world: three squadrons (test-support/msq-world.ts withThird); Hunter 142's admin with Plan of 149. */
import { describe, it, expect, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { withThird, third, ACCT, SIGN, mem } from '../test-support/msq-world'
import { updateAccount, signIn, sessionFor } from './accounts'
import { SESSION, ME, setSession, setMe } from './auth'
import { isAdmin } from './perms'
import { UNIT } from '../engine/unitview'
import { store } from '../engine/hooks'
import { unitsLoad, todayIso } from './units'
import { readableUnits } from './perms'
import { notify } from './store'
import { setEntryChecker, type EntryChecker } from './guard'
import { INSTALLED } from '../testing/entry-checker'
import { setDaysWin } from '../ui/pops'
import { discardStanding } from '../ui/discard'
import { $, tid, app, press, settle, typeIn, guardTeardown, openAddForm, goTracker, chartEdit, C } from '../test-support/msq-guard-testkit'
import { drawerPick } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
/* his Plan of 149 taken away — written straight into the store, as another admin's save would land */
const dropHuntersPlanOf149 = () => dropHunters('u149')
function dropHunters(unit: string): void {
  for (const k of store.keys('grant:')) {
    const g: any = store.get(k, null)
    if (g && g.account === ACCT.hunter && g.unit === unit) delete mem['sqn142_' + k]
  }
  unitsLoad()
}
/* Hunter, "Add a person" two boxes typed, picks 149 from the top bar: the card stands, nothing entered yet */
async function pickAsked() {
  await app('hunter')
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await typeIn('#accAddIni', 'BK')
  await deskPress($('#sqnMenuBtn'), 'the squadron button')
  await deskPress($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
  expect(tid('discard-card'), 'the premise: the card stands').not.toBeNull()
  expect(UNIT, 'the premise: nothing entered while it stands').toBe('u142')
}
/** every entry by his press from now (state/guard.ts checkEntry), the squadron entered */
function watchEntries(): { to: string[]; done: () => void } {
  const to: string[] = []
  const base = INSTALLED.hooks
  const spy: EntryChecker = { ...base, entry: (what, u) => { to.push(u); base.entry(what, u) } }
  setEntryChecker(spy)
  return { to, done: () => setEntryChecker(base) }
}

describe('G1-6d (c) — a pick answered Discard after his right to that squadron went stops itself', () => {
  it('his Plan of 149 taken while the card stands, Discard: the pick enters nothing — 149 is never entered, 142 stays', async () => {
    await pickAsked()
    await act(async () => { dropHuntersPlanOf149(); notify() })
    await settle()
    expect(readableUnits(todayIso()).includes('u149'), 'the premise: 149 no longer his to read').toBe(false)
    expect(tid('discard-card'), 'the premise: the card still stands (the same man, the same squadron, the form open)').not.toBeNull()
    const seen = watchEntries()
    try {
      await press(tid('discard-go'), 'Discard')
      await settle()
    } finally { seen.done() }
    expect(seen.to, 'the pick itself stops: no entry of 149 by his press').not.toContain('u149')
    expect(UNIT, 'still 142').toBe('u142')
  })
  /* the same from either squadron list, its row of 149 alone gone or the whole list (one squadron left him). What it hangs in stays on the page, and so does the
     question, for only an answer closes it (D4942): but for the top bar's with one squadron left, which goes whole, its button too; the question, unseen from then
     on, goes with it as Keep editing */
  const DOORS: [string, string, () => Promise<void>][] = [
    ['the top bar', '#sqnMenu', async () => { await deskPress($('#sqnMenuBtn'), 'the squadron button'); await deskPress($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149') }],
    ['the ☰ menu', '#drawerSqnList', () => drawerPick('u149')],
  ]
  it.each(DOORS.flatMap(d => ['its row', 'the whole list'].map(w => [d[0], w, d[1], d[2]] as const)))('asked from %s, %s gone while the card stands: it stays on the page while its box does, and no answer enters 149', async (door, what, list, ask) => {
    const units = what === 'its row' ? ['u149'] : ['u149', third.u150]
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    await ask()
    expect([!!tid('discard-card'), !!$(list)], 'the premise: the card stands in the list').toEqual([true, true])
    await act(async () => { for (const u of units) dropHunters(u); notify() })
    await settle()
    expect([!!$(`${list} .sqm-row[data-unit="u149"]`), !!$(list)], 'the premise: what is gone').toEqual([false, units.length === 1])
    if (door === 'the top bar' && what === 'the whole list') {
      expect([$('.sqm-wrap'), tid('discard-card'), discardStanding(), UNIT, ($('#accAddCs') as HTMLInputElement | null)?.value]).toEqual([null, null, null, 'u142', 'Bandit'])
      return
    }
    expect(tid('discard-card'), 'the card still stands').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([tid('discard-card'), UNIT]).toEqual([null, 'u142'])
  })
  it('(control) his Plan of 149 still his: Discard enters 149, as before', async () => {
    await pickAsked()
    const seen = watchEntries()
    try {
      await press(tid('discard-go'), 'Discard')
      await settle()
    } finally { seen.done() }
    expect(seen.to, 'the pick entered 149').toContain('u149')
    expect(UNIT).toBe('u149')
  })
})

/* G1-FIX2 ITEM 11 — THE RIGHTS CHECK BEFORE THE CLOSING TOO (the second reads' Opus F6, low): the pick's check that the
   squadron is still his to read ran only inside its closing's last step, so a pick refused for rights had already closed
   every open window and one-box form — closed only "at a door that goes through" (ui/guard.ts closeOpen) — for a pick that
   never happened. It is asked before the closing as well; the check after any wait stays. */
describe('G1-fix2 item 11 — a pick his rights no longer allow closes nothing', () => {
  it('the Calendar open as well, his Plan of 149 taken while the card stands, Discard: 142 stays, the Calendar still open', async () => {
    await app('hunter')
    await act(async () => { setDaysWin('2026-07-01'); notify() })
    await settle()
    expect(tid('win-days'), 'the premise: the Calendar open').not.toBeNull()
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    await deskPress($('#sqnMenuBtn'), 'the squadron button')
    await deskPress($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
    expect(tid('discard-card'), 'the premise: the card stands').not.toBeNull()
    await act(async () => { dropHuntersPlanOf149(); notify() })
    await settle()
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect(UNIT, 'still 142').toBe('u142')
    expect(tid('win-days'), 'the Calendar not closed for a pick that never happened').not.toBeNull()
  })
  it('(control) his Plan kept: Discard enters 149 and the door closes the Calendar, as before', async () => {
    await app('hunter')
    await act(async () => { setDaysWin('2026-07-01'); notify() })
    await settle()
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    await deskPress($('#sqnMenuBtn'), 'the squadron button')
    await deskPress($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect(UNIT).toBe('u149')
    expect(tid('win-days')).toBeNull()
  })
})

/* G1-FIX3 ITEM 1 — THE RIGHTS CHECK BEFORE THE TRACKER'S QUESTION TOO (the third reads' security S1): item 11's early
   check sat in the closing step, after the Tracker's part of the door, so a pick his rights no longer allow still asked
   "Save them before switching to 149?" — naming a squadron he can no longer read — and its "Discard them" dropped his
   chart edits for a pick that never happened. The check now comes first in every step that may have waited (state/pick.ts
   mayRead). Proof: D:/raptor-work/325/reads3/security-scratch/sec-pick-trk-rights.test.tsx, taken in. */
describe('G1-fix3 item 1 — a pick his rights no longer allow asks the Tracker nothing', () => {
  afterEach(async () => {
    if (C.dlg) await act(async () => { C.dlgClose(false); await Promise.resolve() })
    if (C.sylDirty) await act(async () => { await C.discardForTests?.(); await settle() })
  })
  const tick = () => new Promise(r => setTimeout(r, 0))
  async function trackerPickAsked() {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    await deskPress($('#sqnMenuBtn'), 'the squadron button')
    await deskPress($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
    expect(tid('discard-card'), 'the premise: the card stands').not.toBeNull()
  }
  it('unsaved chart edits, his Plan of 149 taken while the card stands, Discard: no Tracker question, the edits kept, 142 stays', async () => {
    await trackerPickAsked()
    await act(async () => { dropHuntersPlanOf149(); notify() })
    await settle()
    expect(readableUnits(todayIso()).includes('u149'), 'the premise: 149 no longer his to read').toBe(false)
    expect(tid('discard-card'), 'the premise: the card still stands').not.toBeNull()
    expect(C.sylDirty, 'the premise: the chart edits unsaved').toBe(true)
    await press(tid('discard-go'), 'Discard')
    await act(async () => { await tick(); await tick() })
    await settle()
    const asked = C.dlg?.msg ?? null
    if (C.dlg) { await act(async () => { C.dlgClose('__alt__'); await tick(); await tick() }); await settle() }   /* "Discard them", were it asked */
    expect(UNIT, 'never entered').toBe('u142')
    expect(asked, 'the Tracker asks nothing about a squadron he can no longer read').toBeNull()
    expect(C.sylDirty, 'his chart edits kept').toBe(true)
  })
  it('(control) his Plan kept: Discard, then the Tracker asks about 149, as before', async () => {
    await trackerPickAsked()
    await press(tid('discard-go'), 'Discard')
    await act(async () => { await tick(); await tick() })
    await settle()
    expect(String(C.dlg?.msg ?? ''), 'the Tracker asks, naming 149').toMatch(/149/)
  })
})

/* G1-FIX4 ITEM 2 — HIS RIGHT TAKEN WHILE THE TRACKER'S OWN QUESTION STANDS (the fourth reads' security S1, Fable F4): with no
   form typed the pick of 149 goes straight to "Save them before switching to 149?". His Plan of 149 taken while it stands, his
   "Discard them" dropped the chart edits inside the Tracker before the pick could judge anything, and the pick then stopped
   (mayRead) — the edits gone for a pick that never happened. The pick now hands the Tracker its own `still` (state/pick.ts
   trackerAtDoor → tracker/role.js → core.js), judged right after his answer, before Save or Discard acts: false is a Stay.
   Proofs: D:/raptor-work/325/reads4/security-scratch/sec-trk-question-rights.test.tsx and fable-scratch/fable4-trk-rights
   .test.tsx, taken in. The bell's road, which waits on the same question: tracker/msq-bell-recheck-after-ask.test.tsx. */
describe('G1-fix4 item 2 — his right taken while the Tracker\'s own question stands', () => {
  afterEach(async () => {
    if (C.dlg) await act(async () => { C.dlgClose(false); await Promise.resolve() })
    if (C.sylDirty) await act(async () => { await C.discardForTests?.(); await settle() })
  })
  const tick = () => new Promise(r => setTimeout(r, 0))
  async function trackerAsks() {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await deskPress($('#sqnMenuBtn'), 'the squadron button')
    await deskPress($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
    await act(async () => { await tick(); await tick() })
    await settle()
    expect(tid('discard-card'), 'the premise: no "Discard what you typed?"').toBeNull()
    expect(String(C.dlg?.msg ?? ''), 'the premise: the Tracker asks about 149').toMatch(/149/)
  }
  async function planGoes() {
    await act(async () => { dropHuntersPlanOf149(); notify() })
    await settle()
    expect(readableUnits(todayIso()).includes('u149'), 'the premise: 149 no longer his to read').toBe(false)
    expect(C.dlg, 'the premise: the question still stands').toBeTruthy()
  }
  async function answer(v: unknown) {
    await act(async () => { C.dlgClose(v); await tick(); await tick() })
    await settle()
  }
  it('"Discard them": his chart edits kept, 142 stays', async () => {
    await trackerAsks()
    await planGoes()
    await answer('__alt__')
    expect(UNIT, 'never entered').toBe('u142')
    expect(C.sylDirty, 'his chart edits kept: the pick never happened').toBe(true)
  })
  it('"Save them": nothing saved for a pick that will not happen — the edits still unsaved, 142 stays', async () => {
    await trackerAsks()
    await planGoes()
    await answer(true)
    expect(UNIT, 'never entered').toBe('u142')
    expect(C.sylDirty, 'not saved: a save never runs for a pick that will not happen').toBe(true)
  })
  it('(control) his Plan kept: "Discard them" drops the edits and enters 149, as before', async () => {
    await trackerAsks()
    await answer('__alt__')
    expect(UNIT, 'entered').toBe('u149')
    expect(C.sylDirty, 'the edits dropped, as he answered').toBe(false)
  })
})

/* G1-FIX4 ITEM 3 — THE ROLL-CALL'S FIND: THE SWITCH TO THE MEMBER VIEW (ui/msq-guard-rollcall.test.ts, the roll-call of every
   caller of the door helpers). The view switch asks the Tracker's question too ("…before switching to the member view?"),
   and its right was judged only after it (state/store.ts afterSwitchAsk: `!maySwitchViewHere() || isAdmin() !== toMember`)
   — the same shape as the pick's: his admin taken while the question stood, "Discard them" dropped the chart edits, then
   the switch stopped. It now hands the question its own `still`, the same test, judged before Save or Discard acts. */
describe('G1-fix4 item 3 — the roll-call\'s find: the switch to the member view, his admin taken while the Tracker asks', () => {
  afterEach(async () => {
    if (C.dlg) await act(async () => { C.dlgClose(false); await Promise.resolve() })
    if (C.sylDirty) await act(async () => { await C.discardForTests?.(); await settle() })
  })
  const tick = () => new Promise(r => setTimeout(r, 0))
  function asSaber<T>(body: () => T): T {
    const s0 = SESSION, m0 = ME
    const s = sessionFor(signIn(SIGN.saber[0], SIGN.saber[1]))
    setSession(s); setMe(s.pid)
    try { return body() } finally { setSession(s0); setMe(m0) }
  }
  async function switchAsks() {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await deskPress($('#roleBadge'), 'the name badge')
    await act(async () => { await tick(); await tick() })
    await settle()
    expect(String(C.dlg?.msg ?? ''), 'the premise: the Tracker asks about the member view').toMatch(/switching to the member view/)
  }
  it('"Discard them" after Saber made him a member: his chart edits kept', async () => {
    await switchAsks()
    expect(asSaber(() => updateAccount(ACCT.hunter, { role: 'main' })), 'Saber makes Hunter a member').toBeNull()
    await act(async () => { notify() })
    await settle()
    expect(isAdmin(), 'the premise: no longer an admin').toBe(false)
    expect(C.dlg, 'the premise: the question still stands').toBeTruthy()
    await act(async () => { C.dlgClose('__alt__'); await tick(); await tick() })
    await settle()
    expect(C.sylDirty, 'his chart edits kept: the switch never happened').toBe(true)
  })
  /* G1-FIX5 ITEM 7 (Fable's note on fix round 4: the test went one way only) — "Save them" the same way, and the way back
     to the admin view, both answers: a question whose switch no longer stands saves nothing and drops nothing */
  async function demoted() {
    expect(asSaber(() => updateAccount(ACCT.hunter, { role: 'main' })), 'Saber makes Hunter a member').toBeNull()
    await act(async () => { notify() })
    await settle()
    expect(C.dlg, 'the premise: the question still stands').toBeTruthy()
  }
  async function answer(v: unknown) {
    await act(async () => { C.dlgClose(v); await tick(); await tick() })
    await settle()
  }
  it('G1-fix5 item 7 — "Save them" after Saber made him a member: nothing saved, the edits still unsaved', async () => {
    await switchAsks()
    await demoted()
    await answer(true)
    expect([C.sylDirty, isAdmin()], 'not saved, and no member view entered by the press').toEqual([true, false])
  })
  /* in the member view (his admin kept, the view switched first with nothing unsaved), chart edits, the name badge → "…before
     switching to the admin view?"; Saber makes him a member — the member view's switch is an admin's, so it no longer stands */
  async function backAsks() {
    await app('hunter')
    await deskPress($('#roleBadge'), 'the name badge: to the member view')
    await act(async () => { await tick(); await tick() })
    await settle()
    expect(isAdmin(), 'the premise: the member view').toBe(false)
    await goTracker()
    await chartEdit()
    await deskPress($('#roleBadge'), 'the name badge: back to the admin view')
    await act(async () => { await tick(); await tick() })
    await settle()
    expect(String(C.dlg?.msg ?? ''), 'the premise: the Tracker asks about the admin view').toMatch(/switching back to the admin view/)
  }
  it('G1-fix5 item 7 — the way back: "Discard them" after Saber made him a member: his chart edits kept, still the member view', async () => {
    await backAsks()
    await demoted()
    await answer('__alt__')
    expect([C.sylDirty, isAdmin()], 'the edits kept, the switch never happened').toEqual([true, false])
  })
  it('G1-fix5 item 7 — the way back: "Save them" after Saber made him a member: nothing saved, still the member view', async () => {
    await backAsks()
    await demoted()
    await answer(true)
    expect([C.sylDirty, isAdmin()], 'not saved, the switch never happened').toEqual([true, false])
  })
  it('G1-fix5 item 7 (control) — the way back, his admin kept: "Discard them" drops the edits and returns to the admin view', async () => {
    await backAsks()
    await answer('__alt__')
    expect([C.sylDirty, isAdmin()], 'the edits dropped, the admin view').toEqual([false, true])
  })
})
