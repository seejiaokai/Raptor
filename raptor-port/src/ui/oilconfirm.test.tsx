// @vitest-environment jsdom
/* The OIL ask (owner, 28 Aug 26 — "it will ask the user if the duty and
   commitment deserves an applicable OIL"): saving a duty-&-commitments input
   whose span covers a weekend/PH opens a sheet BEFORE anything is written —
   Yes/No for one day, All/Some/None with a tap-to-toggle day grid for a
   span. No default; Cancel writes nothing; the answers land on the row
   (row.oil) in the SAME undo step as the save. Driven through the REAL
   InputEditor over the real store, the upconfirm harness idiom. The demo
   week is Mon 13 – Sun 19 Jul 26, so Jul 18/19 are the weekend. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify, writeInputsBatch, HIST, loadWeek } from '../state/store'
import { INPUTS, oilAsks, inpId, holds, idsOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { DAYS } from '../engine/data'
import { inputItemKey, oilEvidence } from '../engine/oilev'
import { stashClear } from '../engine/weekstash'
import { globalUndo, installUndo, registerUndoStore, setCutoverModules, setUndoHooks } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { schedStore, schedPostRestore } from '../state/sched-commit'
import { weekstashStore } from '../state/store'
import { labelToISO } from '../leavewar/absences'
import { toggleOilPerson, oilFigureFor } from './oilmode'
import { HOOKS } from '../engine/hooks'
import { setInpEdit, INPEDIT, OILASK, setOilAsk } from './pops'
import { CURPAGE, setPage, OILWAIT, OILBAR, setOilWait, setOilBar } from '../state/view'
import { answerOilWait, leaveOilWait } from './oilwait'
import { INPUTS as LIVE_INPUTS } from '../engine/inputs'
import { commitInputEdit, draftOf, oilGate, oilAnswered, reassignInput, setInpField } from './inputedit'
import { settleWorld } from '../test-support/world'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
const $ = (sel: string) => document.querySelector(sel) as HTMLElement
const click = async (el: Element | null) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
const ISNAP = JSON.stringify(INPUTS)
let TOASTS: string[] = []

beforeAll(async () => {
  initStore()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  HOOKS.toast = (m: any) => { TOASTS.push(String(m)) }
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})
beforeEach(async () => {
  if (INPEDIT) await act(async () => { setInpEdit(null); notify() })
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  TOASTS = []
  /* the reset above changed memory outside every command: settle the saved baselines, as the app's boot does, so the
     next command saves only its own change (test-support/world.ts — the second fix read) */
  settleWorld()
})

const openAdd = async (seed: any) => {
  await act(async () => {
    setInpEdit({ _new: true, person: 'bane', allday: true, remarks: 'oiltest', yr: 2026, ...seed })
    notify()
  })
}
/* only the rows THIS suite files — the seed already carries bane activity rows */
const mine = () => INPUTS.filter((r: any) => holds(r, 'bane') && oilAsks(r.type) && /oiltest/.test(r.remarks || ''))

describe('the OIL ask gates a weekend/PH duty-&-commitments save', () => {
  it('Save opens the sheet INSTEAD of writing; Cancel leaves everything unwritten', async () => {
    await openAdd({ type: 'Duty', date: 'Jul 18' })
    await click($('#inpEditSave'))
    expect($('[data-testid="oilconf"]'), 'the OIL sheet is up').toBeTruthy()
    expect(mine().length, 'nothing written yet').toBe(0)
    expect(($('[data-testid="oilconf-save"]') as HTMLButtonElement).disabled, 'no default — Save waits').toBe(true)
    /* a NEW input's form says "Add", so the question over it says Back / Add — never "Cancel", which over the form's
       own Cancel read as if it might throw the input away (the design look's L4, owner D830 — 13 Oct 26) */
    expect([$('[data-testid="oilconf-cancel"]')!.textContent, $('[data-testid="oilconf-save"]')!.textContent]).toEqual(['Back', 'Add'])
    await click($('[data-testid="oilconf"] .x'))
    expect($('[data-testid="oilconf"]')).toBeFalsy()
    expect(mine().length, 'cancel wrote nothing').toBe(0)
  })

  it('Yes writes the row AND its FO answer as ONE undo step', async () => {
    const ix0 = HIST.ix
    await openAdd({ type: 'Duty', date: 'Jul 18' })          // all-day → FO suggested
    await click($('#inpEditSave'))
    expect($('[data-testid="oilconf"]')!.textContent).toContain('Does it deserve FO, a full day of OIL?')   // the words of record (D837)
    await click($('[data-testid="oil-yes"]'))
    await click($('[data-testid="oilconf-save"]'))
    const r = mine()[0]
    expect(r, 'the input landed').toBeTruthy()
    expect(r.oil).toEqual({ '2026-07-18': 1 })
    expect(HIST.ix, 'save + answer is one undo step').toBe(ix0 + 1)
  })

  it('No OIL records the explicit decline — a 0, not an absence', async () => {
    await openAdd({ type: 'Duty', date: 'Jul 18' })
    await click($('#inpEditSave'))
    await click($('[data-testid="oil-no"]'))
    await click($('[data-testid="oilconf-save"]'))
    expect(mine()[0].oil).toEqual({ '2026-07-18': 0 })
  })

  it('a timed input under six hours offers HO, and Yes records the half', async () => {
    await openAdd({ type: 'Meeting', date: 'Jul 18', allday: false, s: 8 * 60, e: 12 * 60 })
    await click($('#inpEditSave'))
    expect($('[data-testid="oilconf"]')!.textContent).toContain('Does it deserve HO, half a day of OIL?')
    await click($('[data-testid="oil-yes"]'))
    await click($('[data-testid="oilconf-save"]'))
    expect(mine()[0].oil).toEqual({ '2026-07-18': 0.5 })
  })

  it('a weekday input never asks — it saves straight through', async () => {
    await openAdd({ type: 'Duty', date: 'Jul 15' })
    await click($('#inpEditSave'))
    expect($('[data-testid="oilconf"]')).toBeFalsy()
    expect(mine().length).toBe(1)
    expect(mine()[0].oil).toBeUndefined()
  })

  it('a span offers All / Some / None, and "some" is a tap-to-toggle day grid', async () => {
    await openAdd({ type: 'Training', date: 'Jul 17', endDate: 'Jul 19' })  // Fri–Sun → Sat+Sun applicable
    await click($('#inpEditSave'))
    expect($('[data-testid="oilconf"]')!.textContent).toContain('2 non-working days')
    await click($('[data-testid="oil-some"]'))
    expect($('[data-testid="oilcal"]'), 'the day grid is up').toBeTruthy()
    await click($('[data-testid="oilcal-day-2026-07-18"]'))     // select Saturday
    await click($('[data-testid="oilcal-day-2026-07-19"]'))     // select Sunday…
    await click($('[data-testid="oilcal-day-2026-07-19"]'))     // …tap again to DESELECT (owner's ask)
    await click($('[data-testid="oilconf-save"]'))
    expect(mine()[0].oil).toEqual({ '2026-07-18': 1, '2026-07-19': 0 })
  })

  /* [OIL-CONFIRM-DAYGRID] — owner D923, 15 Oct 26: "use the new calendar format but allow to tap separate days for this
     function". The grid IS the app's one calendar now, in its several-days mode; only the input's non-working days take a
     tap, as before — the Friday of a Fri–Sun input is faint and a tap on it credits nothing; which days earn is as before. */
  it('D923 — "some" is the app’s one calendar: only the non-working days take a tap, and the Friday credits nothing', async () => {
    await openAdd({ type: 'Training', date: 'Jul 17', endDate: 'Jul 19' })
    await click($('#inpEditSave'))
    await click($('[data-testid="oil-some"]'))
    const cal = $('[data-testid="oilcal"]')
    expect(cal.classList.contains('dcal') && cal.classList.contains('is-many'), 'the one calendar, several-days mode').toBe(true)
    expect(cal.getAttribute('data-month'), 'it opens on the month of the first day asked about').toBe('2026-07')
    expect($('[data-testid="oilcal-title"]').textContent).toContain('July 2026')
    const fri = $('[data-testid="oilcal-day-2026-07-17"]') as HTMLButtonElement
    expect(fri.disabled && fri.classList.contains('is-out'), 'the Friday is faint and takes no tap').toBe(true)
    for (const d of ['2026-07-18', '2026-07-19']) expect(($(`[data-testid="oilcal-day-${d}"]`) as HTMLButtonElement).disabled).toBe(false)
    expect(($('[data-testid="oilcal-day-2026-07-25"]') as HTMLButtonElement).disabled, 'a weekend the input does not cover takes none').toBe(true)
    await click(fri)
    expect($('[data-testid="oil-count"]').textContent).toBe('No days selected — tap a day to credit it')
    await click($('[data-testid="oilcal-day-2026-07-19"]'))
    expect($('[data-testid="oilcal-day-2026-07-19"]').getAttribute('aria-pressed')).toBe('true')
    expect($('[data-testid="oil-count"]').textContent).toBe('1 of 2 days selected — tap a day to change it')
    await click($('[data-testid="oilconf-save"]'))
    expect(mine()[0].oil).toEqual({ '2026-07-18': 0, '2026-07-19': 1 })
  })

  it('an edit whose answers still cover the plan does not re-ask', async () => {
    await openAdd({ type: 'Duty', date: 'Jul 18' })
    await click($('#inpEditSave'))
    await click($('[data-testid="oil-yes"]'))
    await click($('[data-testid="oilconf-save"]'))
    const r = mine()[0]
    await act(async () => { setInpEdit(r); notify() })
    /* a save that saves something (F1 of the 3 Nov 26 re-check: Save with nothing changed changes nothing and closes) */
    { const rmk: any = document.querySelector('#inpEditRmk')
      await act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(rmk, 'duty desk'); rmk.dispatchEvent(new Event('input', { bubbles: true })) }) }
    await click($('#inpEditSave'))
    expect($('[data-testid="oilconf"]'), 'answers current — no sheet').toBeFalsy()
    expect(TOASTS.join('|')).toContain('Input updated')
    expect(r.oil).toEqual({ '2026-07-18': 1 })
  })
})

describe('the answers belong to the acknowledged commitment', () => {
  /* reassignInput opens the editor on the row it asks about, and INPEDIT/OILASK
     are MODULE state that outlives this file — left set, they decided the
     result of an unrelated calendar test three files later. Cleaning up at the
     end of the test that sets them is not enough: a failed assertion never
     reaches it, and the leak comes back looking like a different bug. */
  afterEach(() => { setInpEdit(null); setOilAsk(null) })
  const plant = (r: any) => { const row: any = { allday: true, remarks: '', mod: 'now', yr: 2026, ...r }; inpId(row); writeInputsBatch(() => { INPUTS.unshift(row) }); return INPUTS[0] }

  it('a retype OUT of the ask set voids them (the delete half/sans precedent)', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const d = draftOf(r); d.type = 'LL'
    expect(commitInputEdit(r, d)).toBe(true)
    expect(r.oil, 'LL does not ask for OIL — the answer went with the type').toBeUndefined()
  })

  it('moving the input to ANOTHER person voids them — the new person must be asked', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const d = draftOf(r); d.person = 'stiff'
    expect(commitInputEdit(r, d)).toBe(true)
    expect(r.oil).toBeUndefined()
  })

  /* THE HAND PASS'S FINDING 1 (21 Sep 26), diagnosed by both red teams 22 Sep.
     The test above proves the old man's ANSWERS are voided on a person change.
     Nothing proved the other half of the same sentence — that the NEW man is
     then asked. He is not: oilGate prices the new draft against the OLD man's
     answers, finds the amount unchanged, and reports nothing to ask. The commit
     then wipes those answers, so the new holder arrives unanswered, and the mode
     draws unanswered with the wording of a refusal. Reproduced in the running
     app: Talisman refused and published, the request handed to Ace, and Ace's
     published Saturday went blank while Talisman's came back. */
  it("a PERSON change always re-opens the question — the new man is asked, and never inherits the old holder's answers", () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })

    /* the control: an untouched draft asks nothing, so a bare 'ask' below
       cannot be the gate simply asking about everything */
    expect((oilGate(draftOf(r), r, ['bane']) as any).kind, 'an unchanged draft has nothing to ask').toBe('none')

    const d = draftOf(r); d.person = 'stiff'
    const g: any = oilGate(d, r, ['stiff'])
    expect(g.kind, 'handing the request to another man must re-open the OIL question').toBe('ask')
    expect(g.who, 'and it must be asked about the NEW holder').toBe(PEOPLE['stiff'].cs)
    expect(g.who, 'never about the man who has just left it').not.toBe(PEOPLE['bane'].cs)
    expect(g.plan.length, 'the Saturday it covers is the day to ask about').toBeGreaterThan(0)
    expect(Object.keys(g.prev || {}), "the new holder must not arrive with the old man's ticks pre-loaded").toEqual([])
  })

  /* THE SECOND DOOR (Fable M2, Codex's "any direct reassign helper"). Dragging
     an Unavailable puck onto another man calls reassignInput, which goes STRAIGHT
     to commitInputEdit and never near the gate — so the fix above does not reach
     it, and the new holder still arrives unanswered and drawn as refused.
     Refusing the drag was the cheaper repair and is the wrong one: the app draws
     the gesture as available, and a gesture that is invited and then declined is
     the same defect as finding G5. So the drag REASSIGNS and then raises the
     question, through the same one-shot hand-off the bell already uses. */
  /* A NAMED RULING CHANGED THE ORDER (owner D780 — "…holds at every door"; D783, 12 Oct 26: a change that raises the OIL
     question "is NOT MADE until the question is answered"; the plan's reading R1). This case pinned "the reassign
     itself still happens … the new holder must be asked, not left unanswered" — the hand-over made, the question after
     it, and a Cancel leaving the new holder unanswered all the same. Now the question is put FIRST: not answered, the
     hand-over is not made and a bar says so; answered, it is made with the new holder's own answer — never the old
     holder's. What M2 was about — the new holder is never silently left unanswered — holds more strongly. */
  it('(ON9) the drag-reassign puts the OIL question for the new holder FIRST — handed over only on an answer, never silently unanswered (Fable M2; D783)', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const live = () => LIVE_INPUTS.find((x: any) => x.iid === r.iid) as any
    setOilAsk(null)
    expect(reassignInput(r.iid, 'stiff'), 'nothing handed over yet').toBe(false)
    expect(live().person, 'he still holds it').toBe('bane')
    expect(live().oil, 'with his own answer').toEqual({ '2026-07-18': 1 })
    expect(OILASK, 'no window of the input is opened for it').toBe(null)
    expect(OILWAIT && OILWAIT.kind, 'the question waits, in the swap\'s words').toBe('swap')
    expect(OILWAIT!.gate.who, 'asked about the NEW holder').toBe(PEOPLE['stiff'].cs)
    expect(Object.keys(OILWAIT!.gate.prev || {}), "with none of the old man's ticks pre-loaded").toEqual([])
    leaveOilWait()
    expect(live().person, 'not answered: not handed over').toBe('bane')
    expect(OILBAR && OILBAR.text).toBe('Not swapped — OIL not answered')
    setOilBar(null)
    expect(reassignInput(r.iid, 'stiff')).toBe(false)
    expect(answerOilWait({ '2026-07-18': 0 }), 'answered: handed over').toBe(true)
    expect(idsOf(live())).toEqual(['stiff'])
    expect(live().oil, "the new holder's own answer — the old holder's is gone").toEqual({ '2026-07-18': 0 })
    setOilWait(null); setOilBar(null)

    /* the control: a type that never asks for OIL must NOT raise the sheet */
    setOilAsk(null)
    const leave = plant({ person: 'bane', type: 'LL', date: 'Jul 18', s: 0, e: 1439 })
    reassignInput(leave.iid, 'stiff')
    expect(OILASK, 'leave does not earn OIL, so nothing is asked').toBe(null)

    /* reassignInput opens the editor on the row it asks about, and INPEDIT is
       module state that outlives this file — left set, it decided the result of
       an unrelated calendar test three files later. Put it back. */
    setOilAsk(null); setInpEdit(null)
  })

  /* THE HAND-BACK (Codex scenario 7, real in the code and never tested). Nothing
     clears a scheduler's refusal when the man it names leaves the request. While
     someone else holds it the key is dormant and harmless — but hand the request
     BACK and it is live again, so a refusal everyone believed was cleared takes
     the man's day a second time. Today it is masked, because he also returns
     unanswered and reads "earns nothing" either way; the moment the gate above
     starts asking him properly, the mask comes off and the stale deny decides it. */
  /* [DB-READINESS] group A, phase 6 (a): the requirement is unchanged — the old holder's refusal does not follow the
     request — but it is kept on READ, not by clearing the days: a hand-over writes no day (D450). The stored key stays,
     inert; the evidence every reader is handed never shows it. */
  it('handing a request away makes the old holder’s decision on it inert, on every day, and writes no day (Codex 7; phase 6 (a))', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const item = inputItemKey(r.iid)
    const sat = DAYS[5]
    sat.oild = { people: { [`bane|${item}`]: 'deny', [`stiff|${item}`]: 'allow' } }
    /* a decision about a DIFFERENT request must survive untouched — the control */
    sat.oild.people['bane|i:someoneelse'] = 'deny'

    const d = draftOf(r); d.person = 'stiff'
    expect(commitInputEdit(r, d)).toBe(true)

    const ppl = (oilEvidence(5).d.people || {}) as any
    expect(ppl[`bane|${item}`], "the man who has left must carry no decision on a request that is no longer his").toBeUndefined()
    expect(ppl['bane|i:someoneelse'], 'his decisions on OTHER requests are untouched').toBe('deny')
    expect(((DAYS[5].oild || {}).people || {})[`bane|${item}`], 'and the day itself is not rewritten by the hand-over').toBe('deny')
  })

  /* THE OTHER HALF OF THE HAND-BACK (Codex M1). The write-side clear above only
     reaches days that are LOADED. One request can cover a day in a stashed week,
     and a refusal left there would wait off-screen until that week is opened —
     Codex's exact warning, and the reason it wanted a whole new addressing
     concept. It is closed at READ instead, which is cheaper and provably cannot
     disturb an issued record: oilEvidence runs only on the LIVE day (an issued
     day carries its own frozen block, written once at publication), and it
     already works on a COPY of the decisions.

     Pruned only on a positive mismatch — the input exists and names somebody
     else. An ORPHANED key, whose request is gone entirely, is left alone: it is
     inert (no input, no span, nothing to decide), and dropping it would move the
     day's evidence for no reason, which is how job 3's phantom was made. */
  it('a decision naming somebody who no longer holds the request is inert at READ, without touching the day (Codex M1)', () => {
    const r = plant({ person: 'stiff', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const item = inputItemKey(r.iid)
    DAYS[5].oild = { people: {
      [`bane|${item}`]: 'deny',            // the man who USED to hold it
      [`stiff|${item}`]: 'deny',           // the man who holds it now — the control
      'bane|r:somerow': 'deny',            // a schedule row, nothing to do with this
    } }

    const ev = oilEvidence(5)
    const seen = (ev.d.people || {}) as any
    expect(seen[`bane|${item}`], 'a decision about a man who no longer holds this request must not be read').toBeUndefined()
    expect(seen[`stiff|${item}`], "the CURRENT holder's decision still stands").toBe('deny')
    expect(seen['bane|r:somerow'], 'a decision about a schedule row is never an assignment and is untouched').toBe('deny')

    /* and the day itself is not rewritten — the prune lives in the copy */
    expect((DAYS[5].oild.people || {})[`bane|${item}`], 'the stored day is left exactly as it was').toBe('deny')
  })

  it('an in-place time edit that REPRICES a positive answer voids that day (bug pass, 28 Aug 26)', () => {
    /* the board's and week's cells commit straight through commitInputEdit —
       no oilGate — so a stretched window must not silently turn an
       acknowledged HO cell into FO: the repriced day reads unanswered again
       (the bell re-asks); an explicit decline is not hours-dependent and stays */
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', endDate: 'Jul 19', allday: false, s: 8 * 60, e: 10 * 60, oil: { '2026-07-18': 0.5, '2026-07-19': 0 } })
    const d = draftOf(r); d.eTime = '1800'                   // 2h → 10h: the HO answer no longer prices it
    expect(commitInputEdit(r, d)).toBe(true)
    expect(r.oil).toEqual({ '2026-07-19': 0 })
  })

  it('a time-only edit keeps them — the gate re-asks when the plan goes stale', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', allday: false, s: 8 * 60, e: 12 * 60, oil: { '2026-07-18': 0.5 } })
    const d = draftOf(r); d.remarks = 'refined'
    expect(commitInputEdit(r, d)).toBe(true)
    expect(r.oil).toEqual({ '2026-07-18': 0.5 })
    /* and the gate REPORTS the staleness once the hours change the amount */
    const d2 = draftOf(r); d2.eTime = '1800'                 // 10h → FO now
    const g: any = oilGate(d2, r, ['bane'])
    expect(g.kind).toBe('ask')
  })
})

describe('the revise button (owner, 29 Aug 26 — change a recorded OIL answer in place)', () => {
  const plant = (r: any) => {
    const row: any = { allday: true, remarks: 'oiltest', mod: 'now', yr: 2026, ...r }
    inpId(row)                       // the page keys its rows by iid
    writeInputsBatch(() => { INPUTS.unshift(row) })
    return INPUTS[0]
  }

  it('oilAnswered draws it exactly where a decision exists', () => {
    const yes = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const no = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 0 } })
    const unasked = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439 })
    const weekday = plant({ person: 'bane', type: 'Duty', date: 'Jul 15', s: 0, e: 1439, oil: { '2026-07-15': 1 } })
    const leave = plant({ person: 'bane', type: 'LL', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const dormant = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, acc: 'r', oil: { '2026-07-18': 1 } })
    expect(oilAnswered(yes)).toBe(true)
    expect(oilAnswered(no), 'an explicit decline IS a decision to revise').toBe(true)
    expect(oilAnswered(unasked), 'unanswered stays the bell\'s business').toBe(false)
    expect(oilAnswered(weekday), 'no applicable day, nothing to revise').toBe(false)
    expect(oilAnswered(leave), 'not an ask-set type').toBe(false)
    expect(oilAnswered(dormant), 'a dormant row asks nothing').toBe(false)
  })

  it('the editor\'s Change… re-opens the sheet, and a yes can become a no', async () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    await act(async () => { setInpEdit(r); notify() })
    expect($('[data-testid="oil-revise"]'), 'the button is drawn on an answered row').toBeTruthy()
    expect(document.body.textContent).toContain('credited on its non-working day')
    await click($('[data-testid="oil-revise"]'))
    expect($('[data-testid="oilconf"]'), 'the sheet is up over the editor').toBeTruthy()
    await click($('[data-testid="oil-no"]'))
    await click($('[data-testid="oilconf-save"]'))
    expect(r.oil, 'the yes became an explicit decline').toEqual({ '2026-07-18': 0 })
  })

  it('…and a mistaken No becomes a credit — one ordinary undo step', async () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 0 } })
    await act(async () => { setInpEdit(r); notify() })
    expect(document.body.textContent).toContain('no OIL on its non-working day')
    const ix0 = HIST.ix
    await click($('[data-testid="oil-revise"]'))
    await click($('[data-testid="oil-yes"]'))
    await click($('[data-testid="oilconf-save"]'))
    expect(r.oil).toEqual({ '2026-07-18': 1 })
    expect(HIST.ix, 'the revise is one undo step').toBe(ix0 + 1)
  })

  it('an UNANSWERED row draws no button — that question is the bell\'s to land', async () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439 })
    await act(async () => { setInpEdit(r); notify() })
    expect($('[data-testid="oil-revise"]')).toBeFalsy()
    await act(async () => { setInpEdit(null); notify() })
  })

  it('the Inputs page row wears an OIL chip that revises without touching the fields', async () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', endDate: 'Jul 19', s: 0, e: 1439, oil: { '2026-07-18': 1, '2026-07-19': 0 } })
    await act(async () => { setPage('inputs'); notify() })
    /* the table opens on a today → +2-months window; the July rows need "All
       dates" (the inputs.test.tsx showAllDates idiom) */
    if (!$('#inRangePop')) await click($('#inRangeBtn'))
    await click($('#inRangeAll'))
    const chip = document.querySelector(`tr[data-iid="${r.iid}"] .roil`)
    expect(chip, 'the row wears the OIL chip').toBeTruthy()
    await click(chip)
    expect($('[data-testid="oilconf"]'), 'the sheet opened straight off the row').toBeTruthy()
    await click($('[data-testid="oil-all"]'))
    await click($('[data-testid="oilconf-save"]'))
    expect(r.oil, 'both days credited now — the fields untouched').toEqual({ '2026-07-18': 1, '2026-07-19': 1 })
    expect(r.type).toBe('Duty')
    expect(TOASTS.join('|')).toContain('OIL decision updated')
  })
})

describe('the bell (owner, 28 Aug 26 — the retro notification)', () => {
  it('lights for a pending OIL question, and the tap lands the editor + sheet on the exact input', async () => {
    const row: any = { person: 'bane', type: 'Duty', date: 'Jul 18', allday: true, s: 0, e: 1439, remarks: 'oiltest', mod: 'now', yr: 2026 }
    inpId(row)
    await act(async () => { writeInputsBatch(() => { INPUTS.unshift(row) }) })
    expect($('#notifyBell')!.className, 'the bell glows for the unanswered question').toContain('on')
    await click($('#notifyBell'))
    expect(CURPAGE, 'the tap lands on the Inputs page').toBe('inputs')
    expect(INPEDIT, 'the editor opened on the exact input').toBe(row)
    expect($('[data-testid="oilconf"]'), 'the OIL sheet is already up').toBeTruthy()
    /* answering puts the bell out — the predicate is derived, nothing to clear */
    await click($('[data-testid="oil-yes"]'))
    await click($('[data-testid="oilconf-save"]'))
    expect(row.oil).toEqual({ '2026-07-18': 1 })
    expect($('#notifyBell')!.className, 'answered — the bell is dark').not.toContain('on')
  })

  it('stays dark for someone ELSE\'s pending question — it is the view-as person\'s bell', async () => {
    const row: any = { person: 'stiff', type: 'Duty', date: 'Jul 18', allday: true, s: 0, e: 1439, remarks: 'oiltest', mod: 'now', yr: 2026 }
    inpId(row)
    await act(async () => { writeInputsBatch(() => { INPUTS.unshift(row) }) })
    expect($('#notifyBell')!.className).not.toContain('on')   // ME is bane
  })
})

/* [OIL-XWEEK-DENY] — BOTH reviewers found this independently (Fable F1, Codex
   rank 2), which is the strongest signal the branch produced. Job 1 claimed the
   write-side clear plus the read-side prune "leave no live stale decision
   anywhere". They do not. The clear walked only the LOADED week; the prune only
   HIDES a key while somebody else holds the request. Hand the request away and
   BACK while a DIFFERENT week is on screen — ordinary, because the Inputs page
   is global — and the old refusal is live again the moment its week is opened.
   A man who worked and answered Yes is credited nothing, silently; and if that day
   was already published the live and frozen keys match, so nothing flags it. */
describe('a refusal must not survive a hand-over made while its week is off screen', () => {
  const SCHED_COLLS = ['days', 'sched.book', 'sched.mutes', 'sched.week', 'sched.issuance', 'sched.retraction', 'inputs', 'plan', 'notices', 'weekstash']
  const plant = (r: any) => { const row: any = { allday: true, remarks: 'oiltest', mod: 'now', yr: 2026, ...r }; inpId(row); writeInputsBatch(() => { INPUTS.unshift(row) }); return INPUTS[0] }
  const handTo = (r: any, person: string) => { const d = draftOf(r); d.person = person; expect(commitInputEdit(r, d)).toBe(true) }
  const keyOn = (di: number, k: string) => (((DAYS[di] as any).oild || {}).people || {})[k]
  /* what every reader is handed (phase 6 (a): a hand-over clears nothing off the day — the stale key is read as nothing) */
  const seenOn = (di: number, k: string) => ((oilEvidence(di).d.people || {}) as any)[k]
  let hooks: any

  /* the credit half needs the two facts the Leave War normally supplies —
     which days earn, and what date a day index is — so the figure below is the
     real one and not a hook returning nothing */
  beforeEach(() => {
    hooks = { day: HOOKS.oilEarningDay, iso: HOOKS.oilDayISO }
    HOOKS.oilEarningDay = (di: number) => di === 5 || di === 6
    HOOKS.oilDayISO = (di: number) => labelToISO((DAYS[di] || {}).dt, 2026) || ''
    _resetTimeline(); installUndo()
    setUndoHooks({ postRestore: schedPostRestore })
    registerUndoStore(schedStore, SCHED_COLLS)
    registerUndoStore(weekstashStore, ['weekstash'])
    setCutoverModules(['sched', 'inputs', 'plan'])
  })
  afterEach(() => {
    HOOKS.oilEarningDay = hooks.day; HOOKS.oilDayISO = hooks.iso
    _resetTimeline(); stashClear(); loadWeek('13/07/2026')
  })

  it('A → B → A across weeks: the dead refusal is gone and he is credited (Fable F1 / Codex rank 2)', () => {
    loadWeek('13/07/2026')
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const item = inputItemKey(r.iid)
    expect(oilFigureFor(5, 'bane', item), 'he earns the Saturday before anyone touches it').toBe('FO')
    /* the scheduler taps him off, through the mode's own writer */
    expect(toggleOilPerson(5, 'bane', item), 'the tap takes him off').toBe(false)
    expect(keyOn(5, `bane|${item}`), 'the mark is on the day').toBe('deny')
    expect(oilFigureFor(5, 'bane', item), 'and it takes his day').toBe(null)

    /* ...and now the scheduler is looking at a different week */
    loadWeek('20/07/2026')
    handTo(r, 'stiff')
    handTo(r, 'bane')
    writeInputsBatch(() => { r.oil = { '2026-07-18': 1 } })   // he answers Yes again

    loadWeek('13/07/2026')
    expect(seenOn(5, `bane|${item}`), 'the refusal died with the assignment it was made about').toBeUndefined()
    expect(oilFigureFor(5, 'bane', item), 'he worked the Saturday and said Yes').toBe('FO')
  })

  it('the control — a decision about a DIFFERENT request in that week is untouched', () => {
    loadWeek('13/07/2026')
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const item = inputItemKey(r.iid)
    ;(DAYS[5] as any).oild = { people: { [`bane|${item}`]: 'deny', 'bane|i:someoneelse': 'deny' } }
    loadWeek('20/07/2026')
    handTo(r, 'stiff')
    loadWeek('13/07/2026')
    expect(seenOn(5, `bane|${item}`), 'the one that was handed over goes').toBeUndefined()
    expect(seenOn(5, 'bane|i:someoneelse'), 'and nothing else is touched').toBe('deny')
  })

  /* CODEX RANK 2's own requirement: one undo must put back the assignment AND
     the off-week decision together. Half a step is worse than none — the
     request back in his name with the refusal about it still deleted means he
     is CREDITED over a scheduler's No. Driven through the Undo the app's own button
     presses, which is the only one that carries the stash. */
  it('ONE undo puts back the assignment AND the off-week refusal together (Codex rank 2)', () => {
    loadWeek('13/07/2026')
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 0, e: 1439, oil: { '2026-07-18': 1 } })
    const item = inputItemKey(r.iid)
    toggleOilPerson(5, 'bane', item)
    loadWeek('20/07/2026')
    handTo(r, 'stiff')
    expect(globalUndo().ok, 'the Undo button reverses it').toBe(true)
    loadWeek('13/07/2026')
    expect((INPUTS.find((x: any) => inpId(x) === r.iid) as any).person, 'the request is his again').toBe('bane')
    expect(keyOn(5, `bane|${item}`), 'and so is the refusal').toBe('deny')
    expect(seenOn(5, `bane|${item}`), 'read as his again').toBe('deny')
  })
})

/* HOURS TYPED ON THE SCHEDULE KEEP THE ANSWER AND MOVE THE AMOUNT — NO QUESTION (owner D739 reading 4, D740 reading 4,
   10 Oct 26: "no OIL question is asked on the schedule when the hours change — the answer the input carries stays and
   the amount is worked out from the new hours"; the plan docs/superpowers/plans/2026-10-10-group-input-one-row-plan.md
   §4.7). Both in-place time cells — the board's field handler and the week's contenteditable — go through
   `setInpField`. Until this job that door dropped a Yes the new hours no longer priced (the owner's rule of 28 Aug 26)
   and then opened the question for the scheduler (Codex rank 6, 22 Sep 26 — this describe pinned it). The 28 Aug rule
   stands whole for a change made in the input's OWN WINDOW (the control below); from a row on the schedule a Yes stays
   a Yes at what the new hours give, a No stays a No, and nothing opens. A new holder is still asked (reassignInput,
   above — a man who has not answered). */
describe('hours typed on the schedule keep the OIL answer and move its amount — no question (D739, D740)', () => {
  const plant = (r: any) => { const row: any = { allday: false, remarks: 'oiltest', mod: 'now', yr: 2026, ...r }; inpId(row); writeInputsBatch(() => { INPUTS.unshift(row) }); return INPUTS[0] }
  afterEach(() => { setOilAsk(null) })

  it('stretching an answered half-day to a full one: Yes for a full day, and no sheet', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 8 * 60, e: 10 * 60, oil: { '2026-07-18': 0.5 } })
    setOilAsk(null)
    expect(setInpField(r, 'end', '1800')).toBe(true)
    expect(r.oil, 'the Yes stays, at what the new hours give').toEqual({ '2026-07-18': 1 })
    expect(OILASK, 'no question on the schedule').toBe(null)
  })

  it('…and back down: a full day cut to two hours is a Yes for a half day', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 8 * 60, e: 18 * 60, oil: { '2026-07-18': 1 } })
    expect(setInpField(r, 'end', '1000')).toBe(true)
    expect(r.oil).toEqual({ '2026-07-18': 0.5 })
    expect(OILASK).toBe(null)
  })

  it('a No stays a No, and an unanswered day stays unanswered — with no sheet for either', () => {
    const no = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 8 * 60, e: 10 * 60, oil: { '2026-07-18': 0 } })
    expect(setInpField(no, 'end', '1800')).toBe(true)
    expect(no.oil).toEqual({ '2026-07-18': 0 })
    const open = plant({ person: 'ace', type: 'Duty', date: 'Jul 18', s: 8 * 60, e: 10 * 60 })
    setOilAsk(null)
    expect(setInpField(open, 'end', '1800')).toBe(true)
    expect(open.oil).toBeUndefined()
    expect(OILASK, 'the question stays where it is — with the man, or whoever filed it').toBe(null)
  })

  it('a time cleared makes it all day: the Yes is a full day', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 8 * 60, e: 10 * 60, oil: { '2026-07-18': 0.5 } })
    expect(setInpField(r, 'str', '')).toBe(true)
    expect(r.allday).toBe(true)
    expect(r.oil).toEqual({ '2026-07-18': 1 })
  })

  it('THE WINDOW IS AS IT WAS — the same change saved in the input’s own window drops the Yes (28 Aug 26)', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 8 * 60, e: 10 * 60, oil: { '2026-07-18': 0.5 } })
    expect(commitInputEdit(r, { ...draftOf(r), eTime: '18:00' })).toBe(true)
    expect(r.oil, 'the answer no longer prices the hours, so it is void — the window asks again').toBeUndefined()
  })

  it('THE CONTROL — a remarks-only edit asks nothing', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 18', s: 8 * 60, e: 10 * 60, oil: { '2026-07-18': 0.5 } })
    setOilAsk(null)
    expect(setInpField(r, 'rmks', 'oiltest refined')).toBe(true)
    expect(r.oil, 'nothing about the hours moved').toEqual({ '2026-07-18': 0.5 })
    expect(OILASK).toBe(null)
  })

  it('THE OTHER CONTROL — a time edit on a weekday asks nothing', () => {
    const r = plant({ person: 'bane', type: 'Duty', date: 'Jul 15', s: 8 * 60, e: 10 * 60 })
    setOilAsk(null)
    expect(setInpField(r, 'end', '1800')).toBe(true)
    expect(OILASK).toBe(null)
  })
})
