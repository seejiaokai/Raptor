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

   Presses as a person makes them: the top bar's Undo (#undoBtn) and Redo (#redoBtn) on a desktop. SINCE CHAT 596 (25 Dec 26; his
   D2593, D4249) a step waits on the squadron he had picked when he made it, so no press changes the squadron in view, and rows 21
   and 13 are belts, named so, asked of the hook and the landing of the real step (test-support/msq-guard-undo-kit.ts askHook); a
   Redo whose step takes the squadron in view away (no command's step does), of a step made up for it. Written FIRST and seen failing on the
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
import { undoState, globalUndo } from '../undo/timeline'
import { _squadronRefusal, undoPress, withAnswer, _heldAnswer } from '../state/undo-wire'
import { INPEDIT } from './pops'
import { discardStanding } from './discard'
import { globalUndoEngine } from './topstate'
import { closeNamedForm } from './guard'
import {
  $, tid, app, press, settle, typeIn, doing, guardTeardown, openAddForm, note, rosterMan, OPEN, answeringSaver, escape, goAdmin, topPick,
} from '../test-support/msq-guard-testkit'
import { saberOn151, hasUnit, windowWithWords, wordsGone, storedAnywhere, keyPress } from '../test-support/msq-guard-drops-kit'
import { PLACE_TYPED, ROW_TYPED, addedStep, askHook, greyUndoOn151, rangerOn149, row151, row151With, saberMakes151, undoList } from '../test-support/msq-guard-undo-kit'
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
const ticked = (pid: string) => !!(PEOPLE as any)[pid]?.quals?.nvg

/* ================= row 21 — the Undo of "+ New squadron" (the top bar's Undo) ================= */
/* RE-POINTED IN CHAT 596, 25 Dec 26 (his D2593, D4249): these pressed Undo with 151 picked and "Add a person" typed there; the
   card stood, and Discard took 151 away. That step now waits on 142 (the first test below). So the same step is pressed where
   it is his to press, on 142, with the one form it closes there: 151's own row, a new place and its name typed. What the hook
   does with 151 in view is a belt, asked of the hook. */
describe('G1-4 (a) — row 21: the Undo of "+ New squadron" that would close a form asks first (his D3413 137 A), on 142 where he added it (D4249)', () => {
  async function made151WithRow(boxes: 1 | 2 = 2): Promise<string> {
    const id = await saberMakes151()
    await row151With(id, boxes)
    return id
  }
  it('151 picked, "Add a person" with two boxes there: the grey Undo points back to 142 — no card, nothing taken, the form as typed (was: the card, and Discard took 151 — D4249)', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    const said = toasts()
    await greyUndoOn151(id)
    expect([card(), addForm(), said], 'nothing asked, nothing lost, nothing said').toEqual([null, ADD_TYPED, []])
  })
  it('on 142, 151\'s row with two boxes, Undo: the card under the Undo button naming the row; nothing moved, nothing said', async () => {
    const id = await made151WithRow()
    const list = undoList(), label = undoState().undoLabel
    const said = toasts()
    await pressUndo()
    expect(cardSub(), 'the card names the form').toBe('151\'s place')
    expect(discardStanding()?.at, 'hung from the Undo pressed (D3613, D1626)').toBe($('#undoBtn'))
    expect([hasUnit(id), UNIT], '151 still there, 142 in view').toEqual([true, 'u142'])
    expect(row151(id), 'the row as typed').toEqual(ROW_TYPED)
    expect(undoList(), 'the Undo list as it was').toEqual(list)
    expect(undoState().undoLabel, 'the same step offered').toBe(label)
    expect(said, 'nothing said — no "Undid: …", no refusal').toEqual([])
  })
  it('Keep editing: the step not taken, nothing marked blocked, the caret back in its box, nothing said; Undo again → the card again (nothing remembered)', async () => {
    const id = await made151WithRow()
    const list = undoList(), us = undoState()
    await pressUndo()
    const said = toasts()
    await press(tid('discard-stay'), 'Keep editing')
    expect(card(), 'the card gone').toBeNull()
    expect([hasUnit(id), UNIT], '151 still there, 142 in view').toEqual([true, 'u142'])
    expect(row151(id), 'the row as typed').toEqual(ROW_TYPED)
    expect(document.activeElement?.id, 'the caret back in the place\'s name').toBe('sqPlaceName')
    expect(undoList(), 'nothing taken').toEqual(list)
    expect([undoState().undoLabel, undoState().canUndo, undoState().canRedo], 'the same step offered, Redo as it was').toEqual([us.undoLabel, true, us.canRedo])
    expect(said, 'nothing said').toEqual([])
    expect(_heldAnswer(), 'no answer left waiting').toBeNull()
    await pressUndo()
    expect(cardSub(), 'asked again').toBe('151\'s place')
  })
  it('Discard: the step taken — 151 gone, 142 in view, the row gone and what was typed stored nowhere, "Undid: …" said; one card', async () => {
    const id = await made151WithRow()
    await pressUndo()
    let most = cards()
    await press(tid('discard-go'), 'Discard'); most = Math.max(most, cards())
    expect(most, 'one card').toBe(1)
    expect(card(), 'no second card').toBeNull()
    expect([hasUnit(id), UNIT], 'through: 151 gone, 142 in view').toEqual([false, 'u142'])
    expect(row151(id), 'the row gone').toBeNull()
    expect(storedAnywhere(PLACE_TYPED), 'the place\'s name stored nowhere').toEqual([])
    expect(note(), 'the Undo\'s own words (D3368)').toMatch(/^Undid: /)
    expect(_heldAnswer(), 'the answer cleared once the call ended').toBeNull()
  })
  it('(pin) one box: no card, through as today', async () => {
    const id = await made151WithRow(1)
    await pressUndo()
    expect(card()).toBeNull()
    expect([hasUnit(id), UNIT, row151(id)]).toEqual([false, 'u142', null])
  })
  it('(pin) "Not saved" up: the Retry note under Undo, no card, nothing taken (D4249, D2825)', async () => {
    const id = await made151WithRow()
    await OPEN.unsaved!.open()
    await pressUndo()
    expect(card(), 'no card — "Not saved" is asked first').toBeNull()
    expect(note()).toMatch(/^Blocked: press Retry to save your changes/)
    expect([hasUnit(id), UNIT, row151(id)]).toEqual([true, 'u142', ROW_TYPED])
  })
  it('(a belt: no press reaches it) the hook asked of that step with 151 in view, "Add a person" with two boxes: the card, nothing closed; with his answer: let through, one closing, carrying it, no mark — the form gone and stored nowhere', async () => {
    const id = await saberOn151()
    await addPersonTwo()
    expect(await askHook(addedStep(id)), 'refused for now, said by nobody').toBeTruthy()
    expect([cardSub(), addForm(), note()], 'the card; nothing closed at the hook').toEqual(['Add a person', ADD_TYPED, ''])
    await press(tid('discard-stay'), 'Keep editing')
    const spy = passes()
    let r: string | null = 'never asked'
    try { r = await askHook(addedStep(id), 'undo', { answer: ['addperson'] }) } finally { spy.done() }
    expect([r, card()], 'let through, no second card').toEqual([null, null])
    expect(addForm(), 'the form gone').toBeNull()
    expect([bandit(), storedAnywhere('Bandit')], 'nobody added, the callsign stored nowhere').toEqual([false, []])
    expect(spy.closing.length, 'the hook\'s closing ran').toBeGreaterThan(0)
    expect(spy.closing.every(p => !p.asks), `no mark: ${spy.closing.map(p => p.asks).join(', ')}`).toBe(true)
    expect(spy.closing[0]!.discard, 'his answer carried').toContain('addperson')
    expect(_heldAnswer(), 'the answer cleared once the call ended').toBeNull()
  })
  it('(a belt) a Redo whose step would take the squadron in view away: the hook raises the card and hands back the unsaid reason; nothing closed', async () => {
    const id = await saberOn151()
    await addPersonTwo()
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

/* ================= row 13 — the landing brings his own squadron back (a belt) ================= */
/* RE-POINTED IN CHAT 596, 25 Dec 26 (his D2593): the engine the Undo button calls, asked on 149, raised the card and, on Discard,
   took Ranger's own 142 leave and brought 142 back. That leave now waits on 142 (ui/msq-guard-doors-undo.test.tsx B23, its first
   test), and no press and no engine reaches this landing: the hook and the landing are asked of the same step (askHook). The
   card over the Input window at one change, Keep editing, Discard and the Redo's twin are pressed in
   ui/msq-guard-discard-undo-inplace.test.tsx. */
describe('G1-4 (a) — row 13 (a belt: no press reaches it): a step whose landing brings his own squadron back asks first', () => {
  const ANSWER = { answer: ['inputdlg'], land: true }
  it('the Input window over 149 with words typed (one change asks, his D3413 141 A): the card; nothing taken, nothing moved', async () => {
    const { leave, other, step } = await rangerOn149(true)
    await windowWithWords(other)
    const list = undoList()
    expect(await askHook(step, 'undo', { land: true }), 'refused for now').toBeTruthy()
    expect(cardSub(), 'the card names the window').toBeTruthy()
    expect(discardStanding()!.forms.length, 'one form named').toBe(1)
    expect([INPUTS.includes(leave), UNIT, CURPAGE, INPEDIT?.iid], 'nothing taken, nothing moved').toEqual([true, 'u149', 'viewsched', other.iid])
    expect(undoList()).toEqual(list)
  })
  it('Keep editing: nothing taken, the window as typed; asked again → the card again', async () => {
    const { leave, other, step } = await rangerOn149(true)
    await windowWithWords(other)
    await askHook(step, 'undo', { land: true })
    await press(tid('discard-stay'), 'Keep editing')
    expect([INPUTS.includes(leave), UNIT, INPEDIT?.iid]).toEqual([true, 'u149', other.iid])
    expect(($('#inpEditRmk') as HTMLTextAreaElement).value).toBe('KR dropped words')
    await askHook(step, 'undo', { land: true })
    expect(card(), 'asked again').not.toBeNull()
  })
  it('his answer Discard: let through, 142 back on his Inputs, the window closed and its words stored nowhere; no second card; the landing\'s closing and page carry his answer', async () => {
    const { other, step } = await rangerOn149(true)
    await windowWithWords(other)
    const spy = passes()
    let r: string | null = 'never asked'
    try { r = await askHook(step, 'undo', ANSWER); await settle() } finally { spy.done() }
    expect([r, card()], 'let through, no second card').toEqual([null, null])
    expect([UNIT, CURPAGE, INPEDIT], 'through').toEqual(['u142', 'inputs', null])
    wordsGone()
    expect(spy.closing.length, 'the landing\'s closing ran').toBeGreaterThan(0)
    expect(spy.closing.every(p => !p.asks && (p.discard ?? []).includes('inputdlg')), `the closings: ${JSON.stringify(spy.closing)}`).toBe(true)
  })
  it('Redo\'s twin: undone on 142, 149 again, the window with words, the Redo\'s hook: the card, nothing put back; his answer: let through, 142 on his Inputs', async () => {
    const { leave, other, step } = await rangerOn149(true)
    await topPick('u142')
    await doing(() => { globalUndoEngine().undo() })
    expect(INPUTS.includes(leave), 'the premise: undone').toBe(false)
    await topPick('u149')
    await windowWithWords(other)
    expect(await askHook(step, 'redo', { land: true }), 'refused for now').toBeTruthy()
    expect(card(), 'the card from Redo').not.toBeNull()
    expect(INPUTS.some((r: any) => r.iid === leave.iid), 'nothing put back').toBe(false)
    await press(tid('discard-stay'), 'Keep editing')
    expect(await askHook(step, 'redo', ANSWER), 'let through').toBeNull()
    expect([UNIT, CURPAGE, INPEDIT]).toEqual(['u142', 'inputs', null])
  })
  it('a save still going at the step (the waited road — F7): one card in all; his answer: nothing moves until the save lands, then 142 on his Inputs, the window closed', async () => {
    const { other, step } = await rangerOn149(true)
    await windowWithWords(other)
    const s = answeringSaver()
    s.change()
    await settle()
    await askHook(step, 'undo', { land: true })
    expect(cards(), 'the card first, before the step').toBe(1)
    await press(tid('discard-stay'), 'Keep editing')
    expect(await askHook(step, 'undo', ANSWER), 'let through').toBeNull()
    expect([cards(), UNIT, CURPAGE, INPEDIT?.iid], 'waiting: no second card, the page he was on, his window up').toEqual([0, 'u149', 'viewsched', other.iid])
    await s.answer(true)
    await settle()
    expect(card(), 'no card after it').toBeNull()
    expect([UNIT, CURPAGE, INPEDIT]).toEqual(['u142', 'inputs', null])
  })
})
/* (a Quals tick of a man of 142 turned over by Hunter — on or off, whichever it was: the step is the turning — then Admin) */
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
/* ================= a landing on another page of the same squadron (the top bar's Undo on Admin) ================= */
describe('G1-4 (a) — an Undo or Redo that lands on another page of the same squadron asks first (his D3413 137 A)', () => {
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
/* (re-pointed in chat 596 — his D2593, D4249: these pressed the Undo of "+ New squadron" with 151 picked, which now waits on 142. The
   same form with the same two boxes, over a step he can still press: a Quals change, whose Undo leaves Admin for Quals) */
describe('G1-4 (a) — the answer names the step and its direction and lives inside one call', () => {
  /** nothing taken: the tick as he turned it, still on Admin, the form as typed */
  const untaken = (pid: string) => expect([CURPAGE, ticked(pid), addForm()], 'nothing taken').toEqual(['admin', ON, ADD_TYPED])
  /** taken: Quals shown, the tick turned back, the form gone */
  const taken = (pid: string) => expect([CURPAGE, ticked(pid), addForm(), card()], 'the step taken').toEqual(['quals', !ON, null, null])
  it('Safari\'s way (the box keeps the caret, the press blurs it and runs on a timer): the card; Keep editing → the caret back in Initials', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    expect(document.activeElement?.id, 'the premise: the caret in Initials').toBe('accAddIni')
    await press($('#undoBtn'), 'the top bar\'s Undo, the caret left in the box')
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
    await settle()
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-stay'), 'Keep editing')
    expect(document.activeElement?.id).toBe('accAddIni')
    untaken(pid)
  })
  it('Safari\'s way, Discard: one card, the step taken', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    await press($('#undoBtn'), 'the top bar\'s Undo, the caret left in the box')
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
    await settle()
    await press(tid('discard-go'), 'Discard')
    taken(pid)
  })
  it('Escape = Keep editing: the step not taken', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    await pressUndo()
    expect(cardSub(), 'the premise: the card stands').toBe('Add a person')
    await escape()
    expect(card()).toBeNull()
    untaken(pid)
  })
  it('by the keys (Enter on the Undo button): the card hangs from it; a second Enter while it stands — one card, nothing taken', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    await keyPress($('#undoBtn'), 'the top bar\'s Undo by the keys')
    expect(discardStanding()?.at).toBe($('#undoBtn'))
    await keyPress($('#undoBtn'), 'the top bar\'s Undo by the keys, again')
    expect(cards(), 'one card').toBe(1)
    untaken(pid)
  })
  it('signed out under the card: nothing taken', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    await pressUndo()
    expect(cardSub(), 'the premise: the card stands').toBe('Add a person')
    await doing(() => { signInAs('saber') })
    expect(card()).toBeNull()
    expect(ticked(pid), 'nothing taken').toBe(ON)
  })
  it('the form closed by another road under the card: the card goes, nothing taken', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    await pressUndo()
    expect(cardSub(), 'the premise: the card stands').toBe('Add a person')
    /* (closed by its own quiet close — a press elsewhere while the card stands is Keep editing and presses nothing, D3225) */
    await doing(() => { closeNamedForm('addperson') })
    expect(addForm(), 'the premise: the form closed').toBeNull()
    expect(card(), 'the card gone').toBeNull()
    expect([CURPAGE, ticked(pid)]).toEqual(['admin', ON])
  })
  /* ("Not saved" stops only the Undo that removes a squadron — D4249, D2825 — so this one is that step, pressed on 142) */
  it('"Not saved" is asked again on the re-run: a save failed under the card, Discard → the Retry note, nothing taken, the form whole', async () => {
    const id = await saberMakes151()
    await row151With(id, 2)
    await pressUndo()
    expect(cardSub(), 'the premise: the card stands').toBe('151\'s place')
    await OPEN.unsaved!.open()
    await press(tid('discard-go'), 'Discard')
    expect(note()).toMatch(/^Blocked: press Retry to save your changes/)
    expect([hasUnit(id), UNIT, row151(id)]).toEqual([true, 'u142', ROW_TYPED])
  })
  it('a bare call (no press body handed — the probe\'s, a test\'s): the card; Discard takes the step by the engine and tells the page', async () => {
    const pid = await qualsThenAdmin()
    await addPersonTwo()
    let r: any = null
    await doing(() => { r = globalUndo() })
    expect(r?.ok, 'not taken yet').toBe(false)
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-go'), 'Discard')
    taken(pid)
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
