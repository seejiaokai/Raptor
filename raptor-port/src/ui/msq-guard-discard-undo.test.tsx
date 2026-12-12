// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-4, PART (a) — "DISCARD WHAT YOU TYPED?" AT UNDO AND REDO, ASKED INSIDE THE UNDO'S OWN HOOK (chat
   323, the night of 8 Dec 26; the brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-4-brief.md — Revision 4 over 3 over 2
   over the body — and its two fresh Fable checks, …-g1-4-brief-fable-check.md and …-g1-4b-brief-fable-check.md).

   His D3413 137 A (card 137, Q-H): "Discard what you typed?" asks wherever an Undo or a Redo would close a form with two
   boxes changed (the Input window at one change, 141 A); Keep editing means the Undo or Redo is not made; where the form
   stays open, nothing is asked. His D3442 (card 154's readings), ruled: (9) Discard at an Undo closes only what that Undo
   would close. His D3368: an Undo that closed his work still says its own "Undid: …". "Not saved" alone still stops an Undo
   that moves the squadron (the People & accounts page — D2627, D2825), asked before the card.

   Part (a): the hook asks for the three cases that do not need a form's own verdict — row 21 (the step takes the squadron in
   view away), row 13 (its landing brings his own squadron back) and a landing on another page of the same squadron; the
   answer is held for the one re-run Discard makes, naming the step and its direction; the marks 'G1-4' are gone. The cases
   where the step closes a form in place, the Leave War's panel and the Events window are parts (b) and (c).

   Presses as a person makes them: the top bar's Undo (#undoBtn) and Redo (#redoBtn) on a desktop. Two roads no button
   reaches are belts, named so: row 13 (on a squadron he only views the View-only Sched draws no Undo — ui/Shell.tsx),
   pressed by the engine the Undo button calls (ui/topstate.ts globalUndoEngine); and a Redo whose step takes the squadron in
   view away (no command's step does), asked of the hook with a step made up for it. Written FIRST and seen failing on the
   code as it stood, but for the tests marked pins.

   The world: three squadrons (withThird). Saber the master admin makes 151 here; Hunter 142's admin with Plan of 149;
   Ranger 142's member with View of 149. Wed 15 Jul 26. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID, signInAs } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { CURPAGE } from '../state/view'
import { stepPage } from '../state/store'
import { setEntryChecker, type EntryChecker, type ClosePass, type PagePass } from '../state/guard'
import { INSTALLED } from '../testing/entry-checker'
import { updatePersonField } from '../state/quals-write'
import { _timelineEntries, undoState, globalUndo } from '../undo/timeline'
import { _squadronRefusal, undoPress, withAnswer, _heldAnswer } from '../state/undo-wire'
import { INPEDIT } from './pops'
import { discardStanding } from './discard'
import { globalUndoEngine } from './topstate'
import { closeNamedForm } from './guard'
import {
  $, tid, app, press, settle, typeIn, doing, guardTeardown, openAddForm, note, rosterMan, OPEN, answeringSaver, escape, goAdmin,
} from '../test-support/msq-guard-testkit'
import { saberOn151, hasUnit, rangerFiledThen149, windowWithWords, wordsGone, storedAnywhere, keyPress } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let unToast: (() => void) | null = null
afterEach(async () => { unToast?.(); unToast = null; await guardTeardown() })

/* ---- the card, as a person reads it ---- */
const card = () => tid('discard-card')
const cards = () => document.querySelectorAll('[data-testid="discard-card"]').length
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
/** a desktop press: the keys move to the control first, then the press */
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
const pressUndo = () => deskPress($('#undoBtn'), 'the top bar\'s Undo')
const pressRedo = () => deskPress($('#redoBtn'), 'the top bar\'s Redo')
/** "Add a person" with two boxes typed — the callsign and the initials, the caret left in the initials */
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
async function addPersonOne() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
}
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
const ADD_TYPED = { cs: 'Bandit', ini: 'BK' }
const bandit = () => Object.values(PEOPLE).some((p: any) => p && p.cs === 'Bandit')
/** the toasts said from now (HOOKS.toast is the world's mock; read through it) */
function toasts(): Array<[string, string]> {
  const said: Array<[string, string]> = []
  const was = HOOKS.toast
  HOOKS.toast = (...a: any[]) => { said.push([String(a[0]), String(a[1] ?? '')]); return (was as any)?.(...a) }
  unToast = () => { HOOKS.toast = was }
  return said
}
/** every closing's and page change's pass, as the test set-ups' checker is told them — the checker still runs */
function passes(): { closing: ClosePass[]; page: PagePass[]; done: () => void } {
  const closing: ClosePass[] = [], page: PagePass[] = []
  const base = INSTALLED.hooks
  const spy: EntryChecker = {
    ...base,
    closing: (s, p) => { closing.push(p); base.closing?.(s, p) },
    page: (f, t, p) => { page.push(p); base.page?.(f, t, p) },
  }
  setEntryChecker(spy)
  return { closing, page, done: () => setEntryChecker(base) }
}
/** the Undo list as it stands */
const undoList = () => _timelineEntries().map(e => `${e.seq}:${e.label}:${e.undone ? 'undone' : 'done'}`)
const ticked = (pid: string) => !!(PEOPLE as any)[pid]?.quals?.nvg

/* ================= row 21 — the Undo of "+ New squadron" with 151 in view (the top bar's Undo) ================= */
describe('G1-4 (a) — row 21: the Undo that takes the squadron in view away asks first (his D3413 137 A)', () => {
  async function on151WithAdd(): Promise<string> {
    const id = await saberOn151()
    await addPersonTwo()
    expect(addForm(), 'the premise: "Add a person" with two boxes on 151').toEqual(ADD_TYPED)
    return id
  }
  it('"Add a person" with two boxes on 151, Undo: the card under the Undo button naming "Add a person"; nothing moved, nothing said', async () => {
    const id = await on151WithAdd()
    const list = undoList(), label = undoState().undoLabel
    const said = toasts()
    await pressUndo()
    expect(cardSub(), 'the card names the form').toBe('Add a person')
    expect(discardStanding()?.at, 'hung from the Undo pressed (D3613, D1626)').toBe($('#undoBtn'))
    expect([hasUnit(id), UNIT], '151 still there and in view').toEqual([true, id])
    expect(addForm(), 'the form as typed').toEqual(ADD_TYPED)
    expect(undoList(), 'the Undo list as it was').toEqual(list)
    expect(undoState().undoLabel, 'the same step offered').toBe(label)
    expect(said, 'nothing said — no "Undid: …", no refusal').toEqual([])
  })
  it('Keep editing: the step not taken, nothing marked blocked, the caret back in its box, nothing said; Undo again → the card again (nothing remembered)', async () => {
    const id = await on151WithAdd()
    const list = undoList(), us = undoState()
    await pressUndo()
    const said = toasts()
    await press(tid('discard-stay'), 'Keep editing')
    expect(card(), 'the card gone').toBeNull()
    expect([hasUnit(id), UNIT], '151 still there and in view').toEqual([true, id])
    expect(addForm(), 'the form as typed').toEqual(ADD_TYPED)
    expect(document.activeElement?.id, 'the caret back in Initials').toBe('accAddIni')
    expect(undoList(), 'nothing taken').toEqual(list)
    expect([undoState().undoLabel, undoState().canUndo, undoState().canRedo], 'the same step offered, Redo as it was').toEqual([us.undoLabel, true, us.canRedo])
    expect(said, 'nothing said').toEqual([])
    expect(_heldAnswer(), 'no answer left waiting').toBeNull()
    await pressUndo()
    expect(cardSub(), 'asked again').toBe('Add a person')
  })
  it('Discard: the step taken — 151 gone, 142 in view, the form gone and stored nowhere, "Undid: …" said; one card; the closing carries his answer, no mark', async () => {
    const id = await on151WithAdd()
    await pressUndo()
    const spy = passes()
    let most = cards()
    try { await press(tid('discard-go'), 'Discard'); most = Math.max(most, cards()) } finally { spy.done() }
    expect(most, 'one card').toBe(1)
    expect(card(), 'no second card').toBeNull()
    expect([hasUnit(id), UNIT], 'through: 151 gone, 142 in view').toEqual([false, 'u142'])
    expect(addForm(), 'the form gone').toBeNull()
    expect([bandit(), storedAnywhere('Bandit')], 'nobody added, the callsign stored nowhere').toEqual([false, []])
    expect(note(), 'the Undo\'s own words (D3368)').toMatch(/^Undid: /)
    expect(spy.closing.length, 'the hook\'s closing ran').toBeGreaterThan(0)
    expect(spy.closing.every(p => !p.asks), `no mark: ${spy.closing.map(p => p.asks).join(', ')}`).toBe(true)
    expect(spy.closing[0]!.discard, 'his answer carried').toContain('addperson')
    expect(_heldAnswer(), 'the answer cleared once the call ended').toBeNull()
  })
  it('(pin) one box: no card, through as today', async () => {
    const id = await saberOn151()
    await addPersonOne()
    await pressUndo()
    expect(card()).toBeNull()
    expect([hasUnit(id), UNIT]).toEqual([false, 'u142'])
  })
  it('(pin) "Not saved" up: the Retry note under Undo, no card, nothing taken', async () => {
    const id = await on151WithAdd()
    await OPEN.unsaved!.open()
    await pressUndo()
    expect(card(), 'no card — "Not saved" is asked first').toBeNull()
    expect(note()).toMatch(/^Blocked: press Retry to save your changes/)
    expect([hasUnit(id), UNIT, addForm()]).toEqual([true, id, ADD_TYPED])
  })
  it('(a belt) a Redo whose step would take the squadron in view away: the hook raises the card and hands back the unsaid reason; nothing closed', async () => {
    const id = await on151WithAdd()
    const step: any = { seq: 999001, id: 'g14-redo', label: 'x', scope: { module: 'settings' }, actor: { role: 'admin' }, contexts: [],
      forward: [{ collection: 'settings', id: 'unit:' + id, op: 'delete', before: { id, num: '151', kind: 'sqn' }, after: null }], inverse: [] }
    let r: string | null = 'unset'
    await doing(() => { r = _squadronRefusal(step, 'redo') })
    expect(r, 'refused for now, said by nobody').toBeTruthy()
    expect(cardSub()).toBe('Add a person')
    expect(addForm(), 'nothing closed at the hook').toEqual(ADD_TYPED)
    await press(tid('discard-stay'), 'Keep editing')
    expect([UNIT, addForm()]).toEqual([id, ADD_TYPED])
  })
})

/* ================= row 13 — the landing brings his own squadron back (a belt: the engine the Undo button calls) ================= */
describe('G1-4 (a) — row 13 (a belt: no button reaches it): the Undo whose landing brings his own squadron back asks first', () => {
  const undo = () => doing(() => { globalUndoEngine().undo() })
  const redo = () => doing(() => { globalUndoEngine().redo() })
  it('the Input window over 149 with words typed (one change asks, his D3413 141 A): the card; nothing taken, nothing moved', async () => {
    const { leave, other } = await rangerFiledThen149(true)
    await windowWithWords(other)
    const list = undoList()
    await undo()
    expect(cardSub(), 'the card names the window').toBeTruthy()
    expect([INPUTS.includes(leave), UNIT, CURPAGE, INPEDIT?.iid], 'nothing taken, nothing moved').toEqual([true, 'u149', 'viewsched', other.iid])
    expect(undoList()).toEqual(list)
  })
  it('Keep editing: nothing taken, the window as typed; the engine again → the card again', async () => {
    const { leave, other } = await rangerFiledThen149(true)
    await windowWithWords(other)
    await undo()
    await press(tid('discard-stay'), 'Keep editing')
    expect([INPUTS.includes(leave), UNIT, INPEDIT?.iid]).toEqual([true, 'u149', other.iid])
    expect(($('#inpEditRmk') as HTMLTextAreaElement).value).toBe('KR dropped words')
    await undo()
    expect(card(), 'asked again').not.toBeNull()
  })
  it('Discard: the leave undone, 142 back on his Inputs, the window closed and its words stored nowhere; one card; the landing\'s closing and page carry his answer', async () => {
    const { leave, other } = await rangerFiledThen149(true)
    await windowWithWords(other)
    await undo()
    const named = discardStanding()!.forms.length
    expect(named, 'the premise: one form named').toBe(1)
    const spy = passes()
    try { await press(tid('discard-go'), 'Discard'); await settle() } finally { spy.done() }
    expect(card(), 'no second card').toBeNull()
    expect([INPUTS.includes(leave), UNIT, CURPAGE, INPEDIT], 'through').toEqual([false, 'u142', 'inputs', null])
    wordsGone()
    expect(spy.closing.length, 'the landing\'s closing ran').toBeGreaterThan(0)
    expect(spy.closing.every(p => !p.asks && (p.discard ?? []).includes('inputdlg')), `the closings: ${JSON.stringify(spy.closing)}`).toBe(true)
  })
  it('Redo\'s twin: undone with nothing open, 149 again, the window with words, Redo: the card; Discard: the leave back, 142 on his Inputs', async () => {
    const { leave, other } = await rangerFiledThen149(true)
    await undo()
    expect(INPUTS.includes(leave), 'the premise: undone').toBe(false)
    const { topPick } = await import('../test-support/msq-guard-testkit')
    await topPick('u149')
    await windowWithWords(other)
    await redo()
    expect(card(), 'the card from Redo').not.toBeNull()
    expect(INPUTS.some((r: any) => r.iid === leave.iid), 'nothing put back yet').toBe(false)
    await press(tid('discard-go'), 'Discard')
    expect(INPUTS.some((r: any) => r.iid === leave.iid), 'his leave back').toBe(true)
    expect([UNIT, CURPAGE, INPEDIT]).toEqual(['u142', 'inputs', null])
  })
  it('a save still going at the step (the waited road — F7): one card in all; once the save lands, 142 on his Inputs, the window closed', async () => {
    const { leave, other } = await rangerFiledThen149(true)
    await windowWithWords(other)
    const s = answeringSaver()
    s.change()
    await settle()
    await undo()
    expect(card(), 'the card first, before the step').not.toBeNull()
    let most = cards()
    await press(tid('discard-go'), 'Discard')
    most = Math.max(most, cards())
    expect(INPUTS.includes(leave), 'the step taken').toBe(false)
    await s.answer(true)
    await settle()
    most = Math.max(most, cards())
    expect(most, 'one card in all').toBe(1)
    expect(card()).toBeNull()
    expect([UNIT, CURPAGE, INPEDIT]).toEqual(['u142', 'inputs', null])
  })
})
/* ================= a landing on another page of the same squadron (the top bar's Undo on Admin) ================= */
describe('G1-4 (a) — an Undo or Redo that lands on another page of the same squadron asks first (his D3413 137 A)', () => {
  /* (a Quals tick of a man of 142 turned over — on or off, whichever it was: the step is the turning) */
  let ON = true
  async function qualsThenAdmin(): Promise<string> {
    await app('hunter')
    const pid = rosterMan()
    const was = ticked(pid)
    await doing(() => { expect(updatePersonField(pid, { tick: 'nvg' }), 'the premise: a Quals change of his').toBeNull() })
    expect(ticked(pid), 'the premise: the tick turned').toBe(!was)
    ON = !was
    return pid
  }
  it('a Quals change, then "Add a person" with two boxes on Admin, Undo: the card naming "Add a person"; still Admin, the tick still on', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    await pressUndo()
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at).toBe($('#undoBtn'))
    expect([CURPAGE, ticked(pid), addForm()]).toEqual(['admin', ON, ADD_TYPED])
  })
  it('Discard: Quals shown, the tick undone, the form gone — the page change carries his answer (the page check passes)', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    await pressUndo()
    const spy = passes()
    try { await press(tid('discard-go'), 'Discard') } finally { spy.done() }
    expect([CURPAGE, ticked(pid), addForm(), card()]).toEqual(['quals', !ON, null, null])
    expect(spy.page.some(p => (p.discard ?? []).includes('addperson') && !p.asks), `the page passes: ${JSON.stringify(spy.page)}`).toBe(true)
    expect(note()).toMatch(/^Undid: /)
  })
  it('Keep editing: still Admin, the tick on, the form as typed', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    await pressUndo()
    await press(tid('discard-stay'), 'Keep editing')
    expect([CURPAGE, ticked(pid), addForm(), card()]).toEqual(['admin', ON, ADD_TYPED, null])
  })
  it('(pin) one box: no card, Quals shown, the tick undone', async () => {
    const pid = await qualsThenAdmin()
    await addPersonOne()
    await pressUndo()
    expect([card(), CURPAGE, ticked(pid)]).toEqual([null, 'quals', !ON])
  })
  it('Redo: undone with nothing open, then Admin with two boxes, Redo: the card; Discard: Quals, the tick back', async () => {
    const pid = await qualsThenAdmin()
    await goAdmin()
    await pressUndo()
    expect(ticked(pid), 'the premise: undone').toBe(!ON)
    await addPersonTwo()
    await pressRedo()
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at).toBe($('#redoBtn'))
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, ticked(pid), addForm()]).toEqual(['quals', ON, null])
  })
  it('the page check: the Undo\'s own page change with no answer and "Add a person" at two boxes fails the test (the hold — a planted call)', async () => {
    await qualsThenAdmin()
    await addPersonTwo()
    let threw = ''
    try { stepPage('quals') } catch (e) { threw = String(e) }
    INSTALLED.failures.splice(0)
    expect(threw, 'the page check caught it').toMatch(/entry-checker\] the page changed/)
  })
})

/* ================= the answer held for one re-run (F3, F7, F10) ================= */
describe('G1-4 (a) — the answer names the step and its direction and lives inside one call', () => {
  it('Safari\'s way (the box keeps the caret, the press blurs it and runs on a timer): the card; Keep editing → the caret back in Initials', async () => {
    await saberOn151()
    await addPersonTwo()
    expect(document.activeElement?.id, 'the premise: the caret in Initials').toBe('accAddIni')
    await press($('#undoBtn'), 'the top bar\'s Undo, the caret left in the box')
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
    await settle()
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-stay'), 'Keep editing')
    expect(document.activeElement?.id).toBe('accAddIni')
  })
  it('Safari\'s way, Discard: one card, the step taken', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    await press($('#undoBtn'), 'the top bar\'s Undo, the caret left in the box')
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
    await settle()
    await press(tid('discard-go'), 'Discard')
    expect([card(), hasUnit(id), UNIT]).toEqual([null, false, 'u142'])
  })
  it('Escape = Keep editing: the step not taken', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    await pressUndo()
    await escape()
    expect([card(), hasUnit(id), UNIT, addForm()]).toEqual([null, true, id, ADD_TYPED])
  })
  it('by the keys (Enter on the Undo button): the card hangs from it; a second Enter while it stands — one card, nothing taken', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    await keyPress($('#undoBtn'), 'the top bar\'s Undo by the keys')
    expect(discardStanding()?.at).toBe($('#undoBtn'))
    await keyPress($('#undoBtn'), 'the top bar\'s Undo by the keys, again')
    expect(cards(), 'one card').toBe(1)
    expect([hasUnit(id), UNIT]).toEqual([true, id])
  })
  it('signed out under the card: nothing taken', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    await pressUndo()
    await doing(() => { signInAs('hunter') })
    expect(card()).toBeNull()
    expect(hasUnit(id), 'nothing taken').toBe(true)
  })
  it('the form closed by another road under the card: the card goes, nothing taken', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    await pressUndo()
    /* (closed by its own quiet close — a press elsewhere while the card stands is Keep editing and presses nothing, D3225) */
    await doing(() => { closeNamedForm('addperson') })
    expect(addForm(), 'the premise: the form closed').toBeNull()
    expect(card(), 'the card gone').toBeNull()
    expect([hasUnit(id), UNIT]).toEqual([true, id])
  })
  it('"Not saved" is asked again on the re-run: a save failed under the card, Discard → the Retry note, nothing taken, the form whole', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    await pressUndo()
    await OPEN.unsaved!.open()
    await press(tid('discard-go'), 'Discard')
    expect(note()).toMatch(/^Blocked: press Retry to save your changes/)
    expect([hasUnit(id), UNIT, addForm()]).toEqual([true, id, ADD_TYPED])
  })
  it('a bare call (no press body handed — the probe\'s, a test\'s): the card; Discard takes the step by the engine and tells the page', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    let r: any = null
    await doing(() => { r = globalUndo() })
    expect(r?.ok, 'not taken yet').toBe(false)
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-go'), 'Discard')
    expect([hasUnit(id), UNIT, addForm()]).toEqual([false, 'u142', null])
  })
  it('(by hand) an answer held for an Undo never lets a Redo through, nor another step: the card asks afresh', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    const step: any = { seq: 999002, id: 'g14-dir', label: 'x', scope: { module: 'settings' }, actor: { role: 'admin' }, contexts: [],
      forward: [{ collection: 'settings', id: 'unit:' + id, op: 'delete', before: { id, num: '151', kind: 'sqn' }, after: null }],
      inverse: [{ collection: 'settings', id: 'unit:' + id, op: 'delete', before: { id, num: '151', kind: 'sqn' }, after: null }] }
    const other: any = { ...step, seq: 999003 }
    let r: string | null = null
    await doing(() => { r = withAnswer({ entry: step, dir: 'undo', forms: ['addperson'] }, () => _squadronRefusal(step, 'redo')) })
    expect([r != null, cardSub()], 'the other direction: asked').toEqual([true, 'Add a person'])
    await press(tid('discard-stay'), 'Keep editing')
    await doing(() => { r = withAnswer({ entry: other, dir: 'undo', forms: ['addperson'] }, () => _squadronRefusal(step, 'undo')) })
    expect([r != null, cardSub()], 'another step: asked afresh').toEqual([true, 'Add a person'])
    await press(tid('discard-stay'), 'Keep editing')
    await doing(() => { r = withAnswer({ entry: step, dir: 'undo', forms: ['addperson'] }, () => _squadronRefusal(step, 'undo')) })
    expect([r, card()], 'its own step and direction: let through, no card').toEqual([null, null])
  })
  it('the answer lives inside one call: a throw inside the body leaves none behind; undoPress hands nothing on after it returns', async () => {
    const e: any = { seq: 1 }
    expect(() => withAnswer({ entry: e, dir: 'undo', forms: [] }, () => { throw new Error('inside') })).toThrow('inside')
    expect(_heldAnswer()).toBeNull()
    expect(() => undoPress('undo', () => { throw new Error('body') })).toThrow('body')
    expect(_heldAnswer()).toBeNull()
  })
})

/* ================= the marks gone (the G1-4 brief's Revision 3 A5, the second check's S1, F6) ================= */
describe('G1-4 (a) — the Undo\'s marks are gone: no \'G1-4\' left in the app\'s code', () => {
  it('no source file under src/ carries the mark \'G1-4\' as a value, and DiscardMark is \'undrawn\' alone', async () => {
    const { readFileSync, readdirSync, statSync } = await import('node:fs')
    const { join } = await import('node:path')
    const SRC = join(__dirname, '..')
    const files: string[] = []
    const walk = (d: string) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(ts|tsx|js|jsx)$/.test(n) && !/\.test\./.test(n)) files.push(p) } }
    walk(SRC)
    const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    const carry = files.filter(f => /['"`]G1-4['"`]/.test(strip(readFileSync(f, 'utf8')))).map(f => f.slice(SRC.length + 1))
    expect(carry, 'a file still carries the mark').toEqual([])
    const g = readFileSync(join(SRC, 'state', 'guard.ts'), 'utf8')
    expect(g).toMatch(/export type DiscardMark = 'undrawn'\n/)
  })
})
