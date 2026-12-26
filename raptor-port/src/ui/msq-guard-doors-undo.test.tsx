// @vitest-environment jsdom
/* THE UNDO THAT WOULD CHANGE THE SQUADRON IN VIEW — the guard rail's step K8 (the plan,
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §4.1 rows 13 and 21, §4.6's Undo ending and the leads it may
   join, §4.7's B23 and B24, §21.1's K8 row; the brief docs/superpowers/briefs/2026-11-27-msq-s1-k8-brief.md). Beside
   ui/msq-guard-doors.test.tsx (the pick's, K4), -switch (the view switch's, K5) and -bell (the bell's and the page door's,
   K6), in their shape, their world and their kit.

   His rulings: D2654 E7 (the Undo of "+ New squadron" while that squadron is in view is refused in Build 1 while a window
   that counts is open, a row holds a change or a save has failed — and only then), D2996 (the grey "Blocked:" note), D2627
   A13 (the Retry note), D2729 (the section page's group 5: under Undo on a desktop, at the foot on a phone; a lead that would
   add a step to Undo offers only its Cancel half), D2630 (three squadrons in the picker).

   SINCE CHAT 596 (25 Dec 26) NO UNDO CHANGES THE SQUADRON IN VIEW (his D2593, D4248, D4249, which narrow D2654 E7 and D2825):
   a step waits on the squadron he had picked when he made it. "+ New squadron" is undone on 142, where he added it; with the
   new squadron picked the arrow is grey and points back.

   EVERY PRESS IS THE WHOLE SEQUENCE ON THE REAL CONTROLS where a control reaches it: "+ New squadron" filled in and saved,
   the squadron picked from the top bar's list, the window opened by its own door, then the top bar's Undo (#undoBtn) or Redo
   (#redoBtn). Three roads no press reaches are belts, named so, each asked of the Undo's own hook and landing
   (state/undo-wire.ts _squadronRefusal, _snapView — test-support/msq-guard-undo-kit.ts askHook): the Undo of "+ New squadron"
   with that squadron in view (row 21); an Undo whose landing would bring his own squadron back (row 13); and a Redo whose step
   would take the squadron in view away (no command's step does: a made-up one). The note's words are read from
   the tables (guardWords, GUARD_LEADS, GUARD_ENDINGS — GUARD_UNDO_LEADS went in KR-5), never typed here. Written FIRST and seen failing on
   the code as it stood (the Undo went through, 151 gone from under him, with the window open), but for the tests marked pins.

   The world: three squadrons (test-support/msq-world.ts withThird — 150's id is third.u150). Saber the master admin makes
   151 here; Ranger 142's member with View of 149. Wed 15 Jul 26. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID, third, signInAs, moveMan, pastMidnight } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { INPUTS } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { VCONF, ruleFmt } from '../engine/rules'
import { CURPAGE, AVAILWIN, CHGWIN, setPage } from '../state/view'
import { LGEDIT } from '../state/auth'
import { homeOn, todayIso } from '../state/units'
import { _timelineEntries, undoState } from '../undo/timeline'
import { _squadronRefusal } from '../state/undo-wire'
import { setGuardSay, setGuardClose, setGuardCloseOpen, type GuardOpts } from '../state/guard'
import { guardSay, noteAtFor } from './guardnote'
import { globalUndoEngine } from './topstate'
import { clearToast } from './toast'
import { setInpEdit, setInsights, INSIGHTS, OILLIST, INPEDIT } from './pops'
import { NEW_PLACE } from './squadrons-model'
import { hasUnit, saberOn151, storedAnywhere } from '../test-support/msq-guard-drops-kit'
import { REDO_WAITS, UNDO_WAITS, addedStep, askHook, greyUndoOn151, rangerOn149, saberMakes151, undoList } from '../test-support/msq-guard-undo-kit'
import { whatIsOpen, guardWords, guardCloseShown, guardCloseOpen, GUARD_LEADS, GUARD_ENDINGS } from './guard'
import {
  $, OPEN, SHOWN, app, doing, press, guardTeardown, topPick, note, nothingHeld, saver, openQualsNew, drawnBox, row,
} from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()

/* what the seam was handed at each refusal: the door and its opts */
const said: { door: string; opts: GuardOpts }[] = []
beforeEach(() => {
  said.length = 0
  setGuardSay((r, d, t, o) => { said.push({ door: d, opts: o }); guardSay(r, d, t, o) })
})
afterEach(async () => {
  setGuardSay(guardSay)
  await guardTeardown()
  clearToast()
  document.getElementById('toastEl')?.remove()
  document.getElementById('srSay')?.remove()
})

const toasts = (): Array<[string, string]> => (HOOKS.toast as any).mock.calls.map((c: any[]) => [String(c[0]), String(c[1])])
/** the note the tables say an Undo refused now takes — read before the press */
function undoNote(): string {
  const w = whatIsOpen()
  expect(w, 'the premise: something refuses').not.toBeNull()
  const words = guardWords(w!.reason, w!.row, 'undo', '')
  expect(words, 'the premise: the Undo has words for it').toBeTruthy()
  return words!
}
/** the top bar's Undo pressed under a refusal: nothing changed, the note under the Undo button, no second note */
async function refusedUndo(id: string, lead: string) {
  const list = undoList(), label = undoState().undoLabel, unit = UNIT, page = CURPAGE, open = whatIsOpen()?.row.id
  const words = undoNote()
  expect(words, 'the note joins the lead the Undo ending takes').toBe(`Blocked: ${lead}, then ${GUARD_ENDINGS.undo}`)
  const before = toasts().length
  await press($('#undoBtn'), 'the top bar\'s Undo')
  expect(hasUnit(id), '151 still there').toBe(true)
  expect([UNIT, CURPAGE], 'the squadron in view and the page as they were').toEqual([unit, page])
  expect(undoList(), 'the Undo list as it was').toEqual(list)
  expect(undoState().undoLabel, 'the same step on top').toBe(label)
  expect(note(), 'the note').toBe(words)
  expect(said.at(-1), 'the Undo\'s door, pressed on the bar').toEqual({ door: 'undo', opts: { from: 'bar' } })
  expect(noteAtFor('undo').under()?.id, 'it stands under the top bar\'s Undo').toBe('undoBtn')
  expect(toasts().slice(before).filter(([, k]) => k === 'warn'), 'the Undo\'s engine says nothing more — one note').toEqual([])
  expect(whatIsOpen()?.row.id, 'what was open still open').toBe(open)
  nothingHeld()
}

/* ================= B24 — the Undo of "+ New squadron" (row 21, D2654 E7) ================= */
/* (re-pointed at step KR-4 — his D2825: the three open-work cases were "refused — 151 still there and in view, the Undo list
   as it was, the note under Undo"; "Not saved" stays refused, word for word)
   RE-POINTED AGAIN IN CHAT 596, 25 Dec 26 (his D2593, D4249, which narrow D2654 E7 and D2825): with 151 picked the top bar's
   Undo took "+ New squadron" back, and closed what was open on 151. Now it waits on 142, where he added it: on 151 the arrow is
   grey and points back, and nothing closes. What these tests held besides stays held: the work half done on 151 is stored
   nowhere and 151 goes with no note (told by the pick of 142 and the Undo there); what the hook closes (the belt, asked of the
   same step); "Not saved" (pressed on 142). */
describe('B24 — the Undo of "+ New squadron" waits on 142 (D2593, D4249); "Not saved" refuses it there; a step that would take the squadron in view away closes open work at the hook (D2825; D2654 E7)', () => {
  /* the work left open on 151: opened, still up, and the words that must be stored nowhere */
  const WORK: Array<[string, () => Promise<void>, () => boolean, string[]]> = [
    ['the Calendar with a holiday half typed', () => OPEN.holiday!.open(), () => !!$('[data-testid="win-holiday"]'), ['Founders']],
    ['142\'s row on Admin → Squadrons with a place typed', () => OPEN.sqnmove!.open(), () => row('sqnmove').open(), [NEW_PLACE]],
    ['the OIL list (drawn over every page)', () => OPEN.oilday!.open(), () => !!OILLIST, []],
  ]
  it.each(WORK)('151 picked, %s: the grey Undo points back to 142 and takes nothing, the work left as it is (was: through, from there — D4249); 142 picked and Undo pressed: 151 gone, the work closed and stored nowhere, no note (D2825)', async (_what, open, up, typed) => {
    const id = await saberOn151()
    await open()
    expect([up(), whatIsOpen() !== null], 'the premise: open, and it counts').toEqual([true, true])
    await greyUndoOn151(id)
    expect(up(), 'still open').toBe(true)
    await topPick('u142')
    expect([UNIT, up()], '142 picked: closed at the pick').toEqual(['u142', false])
    const before = toasts().length, s0 = said.length
    await press($('#undoBtn'), 'the top bar\'s Undo')
    expect([hasUnit(id), UNIT], '151 gone, 142 in view').toEqual([false, 'u142'])
    for (const t of typed) expect(storedAnywhere(t), `${t} stored nowhere`).toEqual([])
    expect(said.length, 'nothing said by the seam').toBe(s0)
    expect(note(), 'only the Undo\'s own words').toMatch(/^(Undid: .*)?$/)
    expect(toasts().slice(before).filter(([t]) => t.startsWith('Blocked:')), 'no "Blocked:" toast').toEqual([])
    nothingHeld()
  })
  it.each(WORK)('(a belt: no press reaches it) the hook asked of that same step with 151 picked, %s: not refused, the work closed at the hook and stored nowhere, nothing said (D2825)', async (_what, open, up, typed) => {
    const id = await saberOn151()
    await open()
    expect([up(), whatIsOpen() !== null], 'the premise: open, and it counts').toEqual([true, true])
    expect(await askHook(addedStep(id)), 'not refused').toBeNull()
    expect(up(), 'closed at the hook').toBe(false)
    for (const t of typed) expect(storedAnywhere(t), `${t} stored nowhere`).toEqual([])
    expect([said, note()], 'nothing said').toEqual([[], ''])
    nothingHeld()
  })
  it('with a failed save, pressed on 142 (was: with 151 picked — D4249): refused, "…press Retry to save your changes, then press Undo again." (a Retry re-sends the change and adds no step), 151 still there; Retry lands, Undo again: through', async () => {
    const id = await saberMakes151()
    await OPEN.unsaved!.open()
    await refusedUndo(id, GUARD_LEADS.retry)
    await OPEN.unsaved!.outs['Retry landed']!()
    await press($('#undoBtn'), 'the top bar\'s Undo again')
    expect(hasUnit(id), '151 gone').toBe(false)
    expect(UNIT, 'the bar on 142').toBe('u142')
  })
  it('with nothing open: 151 picked, the grey Undo points back and takes nothing (was: through — D4249); on 142 the Undo goes through — 151 gone, no note', async () => {
    const id = await saberOn151()
    expect(whatIsOpen(), 'the premise: nothing open').toBeNull()
    await greyUndoOn151(id)
    await topPick('u142')
    await press($('#undoBtn'), 'the top bar\'s Undo')
    expect(hasUnit(id), '151 gone').toBe(false)
    expect(UNIT, 'the bar on 142').toBe('u142')
    expect(said, 'no note').toEqual([])
  })
  it('(control) 151 made but not picked, a holiday half typed on 142: the Undo goes through — nothing in view is taken away', async () => {
    const id = await saberMakes151()
    expect(UNIT, 'the premise: 142 in view').toBe('u142')
    await OPEN.holiday!.open()
    await press($('#undoBtn'), 'the top bar\'s Undo')
    expect(hasUnit(id), '151 gone').toBe(false)
    expect(UNIT).toBe('u142')
    expect(said, 'no note').toEqual([])
  })
  /* REDO'S TWIN. Every Redo of "+ New squadron" puts the squadron back: none takes the squadron in view away, so the real
     road is a pin that the Redo goes through as today; the hook's Redo half is asked of a made-up step (a belt) */
  it('(pin, the Redo\'s real road) Undo with nothing open, then a holiday half typed on 142, then Redo: through — 151 back, 142 still in view, the form still open', async () => {
    const id = await saberMakes151()
    await press($('#undoBtn'), 'the top bar\'s Undo')
    expect([hasUnit(id), UNIT], 'the premise: 151 gone, on 142').toEqual([false, 'u142'])
    await OPEN.holiday!.open()
    await press($('#redoBtn'), 'the top bar\'s Redo')
    expect(hasUnit(id), '151 back').toBe(true)
    expect(UNIT, '142 still in view').toBe('u142')
    expect($('[data-testid="win-holiday"]'), 'the form still open').not.toBeNull()
    expect(said, 'no note').toEqual([])
  })
  /* (re-pointed at step KR-4 — his D2825: "something open: refused, nothing said" — open work now closes at the hook and the
     step is let through; "Not saved" is what refuses, still silent: its ending is not his yet) */
  it('(a belt) the hook asked of a Redo whose step would take the squadron in view away: nothing open, not refused; something open, not refused and closed at the hook; a change not saved, refused, nothing said (its ending, "…press Redo again.", is not his yet)', async () => {
    const id = await saberOn151()
    const step: any = { id: 'k8-redo', label: 'x', scope: { module: 'settings' }, actor: { role: 'admin' }, contexts: [],
      forward: [{ collection: 'settings', id: 'unit:' + id, op: 'delete', before: { id, num: '151', kind: 'sqn' }, after: null }], inverse: [] }
    expect(_squadronRefusal(step, 'redo'), 'nothing open: not refused').toBeNull()
    await OPEN.holiday!.open()
    let r: string | null = 'unset'
    await doing(() => { r = _squadronRefusal(step, 'redo') })
    expect(r, 'something open: not refused').toBeNull()
    expect($('[data-testid="win-holiday"]'), 'the holiday form closed at the hook').toBeNull()
    await OPEN.unsaved!.open()
    expect(_squadronRefusal(step, 'redo'), 'a change not saved: refused').toBeTruthy()
    expect(said.at(-1)?.door, 'the Redo\'s own door').toBe('redo')
    expect(note(), 'nothing said').toBe('')
    expect([UNIT, hasUnit(id)], 'nothing changed').toEqual([id, true])
    /* and the Undo half reads the step's inverse, never its forward */
    expect(_squadronRefusal(step, 'undo'), 'the Undo of it would put the row back: not this hook\'s').toBeNull()
  })
})

/* ================= B23 extended — an Undo whose landing would bring his own squadron back (row 13; a belt) ============= */
/* RE-POINTED IN CHAT 596, 25 Dec 26 (his D2593): the engine the Undo button calls, asked on 149, took Ranger's own 142 leave and
   brought 142 back. Now the leave waits on 142 (the first test). No step reaches that landing any more, by a press or by the
   engine, so what the guard does there is asked by its own test doors of the same step (askHook: the hook, then the landing). */
describe('B23 (row 13) — his own 142 step waits on 142 (D2593); an Undo or Redo whose landing would bring his own squadron back is refused BEFORE its step (a belt: no press and no engine reaches it)', () => {
  it('Ranger on 149, his own 142 leave: the engine takes nothing and says where it waits (was: undone from there — D2593); on 142 the top bar\'s Undo takes it', async () => {
    const { leave } = await rangerOn149()
    await doing(() => { globalUndoEngine().undo() })
    expect([INPUTS.includes(leave), UNIT, CURPAGE], 'nothing taken, nothing moved').toEqual([true, 'u149', 'viewsched'])
    expect(toasts().at(-1), 'where it waits').toEqual([UNDO_WAITS, 'warn'])
    await topPick('u142')
    await doing(() => setPage('inputs'))
    await press($('#undoBtn'), 'the top bar\'s Undo')
    expect([INPUTS.includes(leave), UNIT, CURPAGE], 'on 142: taken').toEqual([false, 'u142', 'inputs'])
  })
  it('a change not saved: refused before the step — the Undo list as it was, 149 still in view, the Retry note with "…press Undo again."; the page door\'s own refusal never reached', async () => {
    const { leave, step } = await rangerOn149()
    await OPEN.unsaved!.open()
    const list = undoList(), words = undoNote(), before = toasts().length
    expect(words).toBe(`Blocked: ${GUARD_LEADS.retry}, then ${GUARD_ENDINGS.undo}`)
    expect(await askHook(step, 'undo', { land: true }), 'refused, and the engine is told the words said').toBe(words)
    expect([INPUTS.includes(leave), undoList()], 'nothing half applied').toEqual([true, list])
    expect([UNIT, CURPAGE], 'nothing moved').toEqual(['u149', 'viewsched'])
    expect(note(), 'the note').toBe(words)
    expect(said.map(s => s.door), 'asked once, by the Undo\'s own door — never at the landing\'s page door (K7b\'s stepPage)').toEqual(['undo'])
    expect(toasts().slice(before).filter(([, k]) => k === 'warn'), 'one note').toEqual([])
  })
  /* (re-pointed at step KR-4 — his D2825: was "'…close the open window, then press Undo again.', nothing applied") */
  it('a window open (his own input\'s window, drawn over every page): let through — the window closed at the landing, 142 back on his Inputs, no note of the door\'s (D2825)', async () => {
    const { leave, step } = await rangerOn149()
    /* (put up by its own setter, as the bell's OIL tap opens it over the page he is on — the belt's road has no button) */
    await doing(() => { setInpEdit(leave) })
    expect(whatIsOpen()?.row.id, 'the premise: the window counts on 149').toBe('inputdlg')
    const s0 = said.length
    expect(await askHook(step, 'undo', { land: true }), 'not refused').toBeNull()
    expect([UNIT, CURPAGE, INPEDIT], 'through: 142 on his Inputs, the window closed').toEqual(['u142', 'inputs', null])
    expect(said.length, 'nothing said by the seam').toBe(s0)
    expect(note(), 'no note').toBe('')
  })
  it('(control) nothing open: let through — 142 back on his Inputs, no note', async () => {
    const { step } = await rangerOn149()
    expect(await askHook(step, 'undo', { land: true })).toBeNull()
    expect([UNIT, CURPAGE]).toEqual(['u142', 'inputs'])
    expect(said, 'no note').toEqual([])
  })
  it('Redo\'s twin: undone on 142, 149 picked again: the Redo waits on 142 (was: taken from 149 — D2593); the hook asked of it with a change not saved: refused before the step, nothing said (…press Redo again. is not his yet); nothing open: let through, 142 back on his Inputs', async () => {
    const { leave, step } = await rangerOn149()
    await topPick('u142')
    await doing(() => { globalUndoEngine().undo() })
    expect(INPUTS.includes(leave), 'the premise: undone').toBe(false)
    await topPick('u149')
    expect([UNIT, CURPAGE], 'the premise: 149 again').toEqual(['u149', 'viewsched'])
    expect([undoState().canRedo, undoState().redoWhy], 'the Redo waits on 142').toEqual([false, REDO_WAITS])
    await OPEN.unsaved!.open()
    const list = undoList(), count = INPUTS.length, before = toasts().length
    /* (the Undo's own "Undid: …" bubble put away, so the note box is read empty before the Redo) */
    clearToast()
    expect(note(), 'the premise: no note up').toBe('')
    expect(await askHook(step, 'redo', { land: true }), 'refused').toBeTruthy()
    expect([INPUTS.length, undoList(), UNIT, CURPAGE], 'nothing applied, nothing moved').toEqual([count, list, 'u149', 'viewsched'])
    expect(said.map(s => s.door), 'the Redo\'s own door, once').toEqual(['redo'])
    expect(note(), 'nothing said').toBe('')
    expect(toasts().slice(before).filter(([, k]) => k === 'warn'), 'no other note either').toEqual([])
    await OPEN.unsaved!.outs['Retry landed']!()
    expect(await askHook(step, 'redo', { land: true }), 'let through').toBeNull()
    expect([UNIT, CURPAGE]).toEqual(['u142', 'inputs'])
  })
})

/* ================= K8c — a step that changes the squadron in view closes what the guard closes ================= */
/* THE FAULT K8 LEFT (question 27's words check, P1; the brief docs/superpowers/briefs/2026-11-27-msq-s1-k8c-brief.md): the
   Undo of "+ New squadron" with 151 in view was let through while only a window that shows things was open, or Logic's or
   Quals' edit mode was on (those close or end — D2596, D2597, D2627 A4) — and 142 then came into view by the store's own
   re-entry (state/store.ts maybeReenter), which closes nothing: Insights stood over 142, Logic's mode stayed on, and a value
   typed on Logic for 151, still waiting its beat, landed on 142's rules. So the Undo's own hook, once the guard has let the
   step through, runs the guard's closing step BEFORE the step's writes (state/undo-wire.ts squadronRefusal) — row 21's road only.
   RE-POINTED IN CHAT 596, 25 Dec 26 (his D2593, D4249): each of these pressed the top bar's Undo with 151 picked and saw 151
   go. That step now waits on 142, so the closing is asked of the hook, of the same step (a belt), and the going is pressed on
   142 after it. */
describe('K8c — a step let through that would take the squadron in view away closes the windows that only show things and ends the two edit modes, before its writes (a belt, asked of the hook); "+ New squadron" itself is undone on 142 (D4249)', () => {
  /** the hook asked with 151 picked: let through, `shut` true before any write; then 142 picked and Undo pressed: 151 gone */
  async function undoThrough(id: string, shut: () => void) {
    expect(await askHook(addedStep(id)), 'let through').toBeNull()
    expect([hasUnit(id), UNIT], 'before the step: 151 still there and in view').toEqual([true, id])
    shut()
    await topPick('u142')
    await press($('#undoBtn'), 'the top bar\'s Undo')
    expect(hasUnit(id), '151 gone').toBe(false)
    expect(UNIT, '142 in view').toBe('u142')
    expect(said, 'not refused: no note').toEqual([])
  }
  it('ALL AVAIL open on 151\'s Edit Schedule: let through, the window shut', async () => {
    const id = await saberOn151()
    await SHOWN.avail!.open()
    expect([!!AVAILWIN, whatIsOpen()], 'the premise: ALL AVAIL up, nothing that refuses').toEqual([true, null])
    await undoThrough(id, () => {
      expect(AVAILWIN, 'ALL AVAIL shut').toBeNull()
      expect(drawnBox('.availwin'), 'not drawn').toBe(false)
    })
  })
  it('Changes open: let through, the window shut', async () => {
    const id = await saberOn151()
    await SHOWN.chg!.open()
    expect([!!CHGWIN, whatIsOpen()], 'the premise: Changes up, nothing that refuses').toEqual([true, null])
    await undoThrough(id, () => {
      expect(CHGWIN, 'Changes shut').toBeNull()
      expect(drawnBox('.chgwin'), 'not drawn').toBe(false)
    })
  })
  it('Insights open: let through, the window shut', async () => {
    const id = await saberOn151()
    await SHOWN.insights!.open()
    expect([INSIGHTS, whatIsOpen()], 'the premise: Insights up, nothing that refuses').toEqual([true, null])
    await undoThrough(id, () => { expect(INSIGHTS, 'Insights shut').toBe(false) })
  })
  it('a SANS day open on 151\'s SANS calendar: let through, the day shut', async () => {
    const id = await saberOn151()
    await SHOWN.sansday!.open()
    expect([!!$('[data-testid="win-sansday"]'), whatIsOpen()], 'the premise: the SANS day up, nothing that refuses').toEqual([true, null])
    await undoThrough(id, () => { expect($('[data-testid="win-sansday"]'), 'the SANS day shut').toBeNull() })
  })
  it('Logic\'s edit mode on, nothing typed: let through, the mode off', async () => {
    const id = await saberOn151()
    await doing(() => setPage('logic'))
    await press($('#lgEdit'), 'Logic\'s ✎ Edit')
    expect([!!LGEDIT, whatIsOpen()], 'the premise: the mode on, nothing that refuses').toEqual([true, null])
    await undoThrough(id, () => { expect(!!LGEDIT, 'the mode off').toBe(false) })
    /* (the step lands on Admin → Squadrons; Logic opened again on 142) */
    await doing(() => setPage('logic'))
    expect([$('#lgEdit')?.hidden, $('#lgDone')?.hidden], '142\'s Logic opens with ✎ Edit, not Done').toEqual([false, true])
  })
  /* THE HARD CASE, AS CHOSEN (the K8c report): the mode's end writes the value still waiting its beat as its own step, for
     151, while 151 is still in view. (Re-pointed in chat 596 — his D4249: the Undo then took "+ New squadron" back with that
     value on 151; now 151 is not empty, so on 142 the Undo is refused, "Undo your changes on 151 first.", until the value is
     undone there. The value on 151 alone and never on 142 is held as before) */
  it('Logic\'s edit mode on with "13h" just typed in Crew rest (still waiting its beat): the value written for 151 as its own step, 142\'s rules untouched — a beat later too; on 142 the Undo of "+ New squadron" waits for it (was: 151 taken back under it — D4249); undone there, 151 goes; both redone, 151 reads 13h', async () => {
    const id = await saberOn151()
    await doing(() => setPage('logic'))
    await press($('#lgEdit'), 'Logic\'s ✎ Edit')
    const box = $('input[data-lgset="crewRest"]') as HTMLInputElement
    expect(box, 'Crew rest\'s box').not.toBeNull()
    expect(VCONF.crewRest, 'the premise: 12h on 151').toBe(720)
    const made = addedStep(id)
    /* typed and the hook asked in one moment, before the value's beat */
    let r: string | null = 'never asked'
    act(() => {
      box.focus(); box.value = ruleFmt('crewRest', 780); fireEvent.change(box)
      expect(VCONF.crewRest, 'the premise: still waiting its beat').toBe(720)
      r = _squadronRefusal(made, 'undo')
    })
    await doing(() => {})
    expect([r, said], 'not refused: no note').toEqual([null, []])
    const rulesStep = _timelineEntries().find(e => e.seq > made.seq && e.forward.some(c => String(c.id) === `${id}@rules`))
    expect(rulesStep, 'the value written for 151, as its own step').toBeTruthy()
    expect((rulesStep!.forward.find(c => String(c.id) === `${id}@rules`)!.after as any)?.v?.crewRest, '13h, for 151').toBe(780)
    expect(rulesStep!.undone, 'the value\'s step not undone').toBe(false)
    expect([!!LGEDIT, VCONF.crewRest, UNIT], 'the mode off, 151 reads 13h').toEqual([false, 780, id])
    await topPick('u142')
    expect(VCONF.crewRest, '142 reads 12h').toBe(720)
    await act(async () => { await new Promise(res => setTimeout(res, 5)) })
    expect(VCONF.crewRest, '142 reads 12h a beat later — nothing waiting landed on 142').toBe(720)
    await press($('#undoBtn'), 'the top bar\'s Undo on 142')
    expect([hasUnit(id), made.undone, toasts().at(-1)], 'refused, and where to go').toEqual([true, false, ['Undo your changes on 151 first.', 'warn']])
    await topPick(id)
    expect(VCONF.crewRest, '151 reads 13h').toBe(780)
    await press($('#undoBtn'), 'the top bar\'s Undo on 151')
    expect(VCONF.crewRest, 'the value taken back').toBe(720)
    await topPick('u142')
    await press($('#undoBtn'), 'the top bar\'s Undo on 142, again')
    expect([hasUnit(id), UNIT], '151 gone').toEqual([false, 'u142'])
    await press($('#redoBtn'), 'the top bar\'s Redo')
    expect(hasUnit(id), '151 back').toBe(true)
    await topPick(id)
    await press($('#redoBtn'), 'the top bar\'s Redo on 151')
    expect(VCONF.crewRest, '151 reads 13h').toBe(780)
  })
  it('Quals\' edit mode on, words typed in "Add qualification" and then hidden by "✕ Edit quals" (so they do not refuse): let through, the mode off and the words gone — back on Quals', async () => {
    const id = await saberOn151()
    await openQualsNew('LOW LEVEL')
    await press($('#qEditQuals'), '✕ Edit quals')
    expect(whatIsOpen(), 'the premise: the hidden words do not refuse').toBeNull()
    await undoThrough(id, () => { expect($('#qSave')?.hidden, 'no Done: the mode off').toBe(true) })
    await doing(() => setPage('quals'))
    expect($('#qEdit')?.hidden, '✎ Edit back: the mode off').toBe(false)
    expect($('#qSave')?.hidden, 'no Done').toBe(true)
    await press($('#qEdit'), '✎ Edit')
    await press($('#qEditQuals'), 'Edit quals')
    expect(($('#qNewQual') as HTMLInputElement).value, 'the words gone').toBe('')
  })
  /* ---- the pins: the roads that change nothing today, and must not ---- */
  /* (Insights, not ALL AVAIL: this Undo lands on Admin → Squadrons, and that page change shuts ALL AVAIL by its own rule, as
     it always has — state/view.ts setPage. Insights is drawn over every page, so it shows the closing step is not run) */
  it('(pin) an ordinary Undo, the squadron in view unchanged (151 made but not picked), Insights open on 142: through, Insights still open, the closing step not run', async () => {
    const shut = vi.fn(guardCloseShown)
    setGuardClose(shut)
    /* (and the closing step every door runs since step KR-4 — closeShown() above has no caller left; put back by guardTeardown) */
    const shutAll = vi.fn(guardCloseOpen)
    setGuardCloseOpen(shutAll)
    const id = await saberMakes151()
    await SHOWN.insights!.open()
    expect(INSIGHTS, 'the premise').toBe(true)
    await press($('#undoBtn'), 'the top bar\'s Undo')
    expect([hasUnit(id), UNIT], '151 gone, 142 in view as before').toEqual([false, 'u142'])
    expect(INSIGHTS, 'Insights still open').toBe(true)
    expect(shut, 'the closing step not run').not.toHaveBeenCalled()
    expect(shutAll, 'nor the closing step every door runs').not.toHaveBeenCalled()
  })
  it('(pin, A14) his own move at midnight with ALL AVAIL and Insights open: the guard\'s closing step never run — Insights stays; ALL AVAIL goes by itself, as P18 pinned', async () => {
    const shut = vi.fn(guardCloseShown)
    setGuardClose(shut)
    /* (and the closing step every door runs since step KR-4 — closeShown() above has no caller left; put back by guardTeardown) */
    const shutAll = vi.fn(guardCloseOpen)
    setGuardCloseOpen(shutAll)
    signInAs('saber'); expect(moveMan(PID.hunter, third.u150).ok).toBe(true)
    await app('hunter')
    await SHOWN.avail!.open()
    await SHOWN.insights!.open()
    expect([!!AVAILWIN, INSIGHTS], 'the premise').toEqual([true, true])
    await act(async () => { pastMidnight() }); await doing(() => {})
    expect(homeOn(PID.hunter, todayIso()), 'the premise: moved').toBe(third.u150)
    expect({ avail: !!AVAILWIN, insights: INSIGHTS }, 'as today (P18)').toEqual({ avail: false, insights: true })
    expect(shut, 'closeShown never run on a change he did not make').not.toHaveBeenCalled()
    expect(shutAll, 'nor closeOpen').not.toHaveBeenCalled()
  })
  /* ROW 13 (a belt: no press and, since his D2593, no engine reaches it), asked as B23 asks it. Its landing enters his own
     squadron by the page door's landing, which closes the windows itself (state/store.ts landOwn, after the Tracker's question,
     so a Stay closes nothing) — so K8c adds nothing to this road; a pin that it stays so */
  it('(belt, row 13 — pin) Ranger\'s own leave filed on 142, 149 picked, Insights open: let through — the hook closes nothing, 142 back on his Inputs, Insights shut by the landing', async () => {
    const { step } = await rangerOn149()
    await doing(() => { setInsights(true) })
    expect([INSIGHTS, whatIsOpen()], 'the premise: Insights up, nothing that refuses').toEqual([true, null])
    expect([await askHook(step), INSIGHTS], 'the hook alone: let through, nothing closed').toEqual([null, true])
    expect(await askHook(step, 'undo', { land: true })).toBeNull()
    expect([UNIT, CURPAGE]).toEqual(['u142', 'inputs'])
    expect(INSIGHTS, 'Insights shut').toBe(false)
  })
})

/* ================= the OIL list's card (B25's refused case) ================= */
describe('the OIL list\'s card — its note (B25\'s refused case)', () => {
  /* "…then try again." (§4.6, words3 W4) stands neither on the section page nor in the sections' words review: in their
     "Not read" list. Not built — for a fresh Fable and his look (the K8 report). Its press refuses silently, as K6 left it
     (ui/msq-guard-doors-bell.test.tsx B25). */
  it.todo('refused behind a squadron he only views: "…then try again." at the foot — once the ending is shown to him')
})

/* a saver left 'failed' by a test is put back by the shared teardown (watchSaves(null)); its status too */
afterEach(() => { saver.status = 'idle' })
