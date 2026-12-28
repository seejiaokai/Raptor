// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-2a — "DISCARD WHAT YOU TYPED?" AT THE TOP BAR'S SQUADRON MENU (chat 321, 8 Dec 26; the brief
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-2-brief.md, its Revision 2, and its Fable check F1–F12).

   His D3349 (5 Dec 26): an open form with two or more boxes filled or changed is never lost silently — at the door, one
   question first, "Discard what you typed?", answered Discard (the form closes, its typing dropped, the press goes
   through) or Keep editing (D3413 143 A: nothing changes — he stays where he was, the form as it stood). Fewer boxes: the
   door closes it quietly, as today. D3613: the count is G1-1's; the card hangs from the control pressed, on a phone as on
   a desktop (D1626), the form's name on the card's lighter second line (Q-D B; two forms joined by "·"). D3413: forms
   counted one by one, Discard closes every open form (144 A); the Input window asks at one change (141 A); Keep editing
   brings a form out of view back into view, the caret in its box (142 A).

   G1-2a builds ONE door only — a pick from the top bar's squadron menu, the one press his drawing shows (G1-0's drawing;
   the brief's Revision 2 point 2). The other presses of the pick and the switch, the bell, the page door and the OIL
   list's card reach the closing with a named mark (the choke point, F4) and ask nothing yet.

   Tests press as a person does (F2): the menu opened by a press, then the row pressed — on a desktop a press moves the
   keys to the control first, so the box he typed in is no longer the focused one at the door.

   The world: three squadrons (test-support/msq-world.ts withThird). Hunter is 142's admin with Plan of 149. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { createElement } from 'react'
import { EventSheet } from '../leavewar/ui/EventSheet'
import { withThird, third, signInAs } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { setDrawer, setTplEdit } from './pops'
import { setPage } from '../state/view'
import { unitSetting } from '../engine/hooks'
import { closeOpen } from '../state/guard'
import { pickSquadron } from '../state/pick'
import { INSTALLED } from '../testing/entry-checker'
import { formsAtRisk } from './guard'
import { discardStanding } from './discard'
import {
  $, tid, app, press, settle, typeIn, doing, guardTeardown, openAddForm, openHolImport, OPEN, goTracker, chartEdit,
  answeringSaver, note, C, goAdmin,
} from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { GUARD_LEADS, GUARD_ENDINGS } from './guard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

/* ---- the card, as a person reads it ---- */
const card = () => tid('discard-card')
const cardWords = () => {
  const c = card()
  return c ? { q: c.querySelector('.askcard-q')?.textContent ?? '', sub: c.querySelector('.askcard-sub')?.textContent ?? '', buttons: [...c.querySelectorAll('button')].map(b => b.textContent) } : null
}
/** a desktop's press: the keys move to the control, then the press (jsdom moves no focus by itself) */
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
/** the bar's squadron menu opened, then a row pressed — as on a desktop */
async function barPick(u: string) {
  await deskPress($('#sqnMenuBtn'), 'the top bar\'s squadron button')
  await deskPress($(`#sqnMenu .sqm-row[data-unit="${u}"]`), `the row of ${u}`)
}
/** "Add a person" with two boxes typed — the callsign and the initials, the caret left in the initials */
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
const bandit = () => Object.values(PEOPLE).some((p: any) => p && p.cs === 'Bandit')
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)

describe('G1-2a — the bar\'s pick with two boxes typed asks first (his D3349, D3613)', () => {
  it('two boxes typed in "Add a person", 149 picked from the bar: the card, his words, the form named on its second line; still 142, the form as typed', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    expect(cardWords(), 'the card at the press').toEqual({ q: 'Discard what you typed?', sub: 'Add a person', buttons: ['Discard', 'Keep editing'] })
    expect(UNIT, 'nothing moved yet').toBe('u142')
    expect(addForm(), 'the form as typed').toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('the card hangs from the pressed row inside the menu\'s own wrapper, the menu kept open under it, in look A (F1, F7)', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    expect(card()?.closest('.sqm-wrap'), 'inside the squadron menu\'s wrapper').not.toBeNull()
    expect($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the pressed row still on screen').not.toBeNull()
    expect(card()?.classList.contains('ac-panel'), 'every question card\'s one style (D4346)').toBe(true)
    expect(document.activeElement?.textContent, 'the keys on Keep editing').toBe('Keep editing')
  })
  it('Keep editing: nothing moved, the form as typed, the caret back in the box he typed in last, nothing stored, the menu closed', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    expect(document.activeElement?.id, 'the premise: the press took the keys from the box').not.toBe('accAddIni')
    await press(tid('discard-stay'), 'Keep editing')
    expect(card(), 'the card gone').toBeNull()
    expect(UNIT).toBe('u142')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id, 'the caret back in Initials').toBe('accAddIni')
    expect(bandit(), 'nothing stored').toBe(false)
    expect($('#sqnMenu'), 'the bar\'s menu closed (the planner\'s reading, drawn so — 05, 06A)').toBeNull()
    expect(note(), 'nothing said').toBe('')
  })
  it('Discard: 149 in view, the form gone, nothing stored, nothing said', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u149')
    expect(addForm(), 'the form closed').toBeNull()
    expect(bandit(), 'nothing stored').toBe(false)
    expect($('#sqnMenu'), 'the bar\'s list closes, as the press does today').toBeNull()
    expect(note()).toBe('')
  })
  it('one box typed: no card — closed quietly, as today', async () => {
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await barPick('u149')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u149')
    expect(addForm()).toBeNull()
  })
  it('a holiday sheet read in: the card, whatever else is typed (Q-B2)', async () => {
    await app('hunter')
    await openHolImport()
    await barPick('u149')
    expect(card(), 'the card').not.toBeNull()
    expect(UNIT).toBe('u142')
  })
  it('the Input window at ONE change: the card (D3413 141 A)', async () => {
    await app('hunter')
    await OPEN.inputedit!.open()
    await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'one change' } }) })
    await settle()
    expect(formsAtRisk().map(f => f.row.id), 'the premise: the Input window at risk').toEqual(['inputedit'])
    await barPick('u149')
    expect(card(), 'the card').not.toBeNull()
    expect(UNIT).toBe('u142')
  })
  it('two forms at risk: ONE card naming both, joined by "·"; Discard closes both (D3413 144 A, Q-D B)', async () => {
    await app('hunter')
    await addPersonTwo()
    await openHolImport()
    await barPick('u149')
    /* (read from the one table of names, so a change of words moves no test — loaded by a path the bundler does not follow,
       so the file still runs, and fails here, on the code before the table) */
    const names = './discard-' + 'names'
    const { DISCARD_NAMES } = await import(/* @vite-ignore */ names)
    expect(cardWords()?.sub, 'both named, the one on top first').toBe(`${DISCARD_NAMES.holimport()} · ${DISCARD_NAMES.addperson()}`)
    await press(tid('discard-go'), 'Discard')
    expect(UNIT).toBe('u149')
    expect(formsAtRisk(), 'both gone').toEqual([])
  })
  it('an event half filled, its presets opened over it (the survey\'s finding 2, F8): the card — the event\'s draft still counted; Keep editing keeps it', async () => {
    await app('hunter')
    let r: ReturnType<typeof render> | null = null
    await act(async () => { r = render(createElement(EventSheet, { line: 0, date: '2026-07-15', onClose: () => {} })) })
    await act(async () => { fireEvent.change(tid('event-text')!, { target: { value: 'CO visit' } }) })
    await act(async () => { fireEvent.click(tid('event-scope-range')!) })
    await act(async () => { fireEvent.click(tid('event-edit-types')!) })
    expect(tid('event-types-sheet'), 'the premise: the presets showing').not.toBeNull()
    /* (a Leave War sheet takes a pointer's press outside it — G1-0's finding 2 — so the bar is reached by the keys) */
    await keyPress($('#sqnMenuBtn'), 'the top bar\'s squadron button')
    await keyPress($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149, by the keys')
    expect(card(), 'the card').not.toBeNull()
    await press(tid('discard-stay'), 'Keep editing')
    expect(UNIT).toBe('u142')
    expect(tid('event-types-sheet'), 'the presets, and the event under them, kept').not.toBeNull()
    act(() => { r?.unmount() })
  })
  it('two forms of one box each: no card (144 A — counted one by one, never added up)', async () => {
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await OPEN.inputsset!.open()
    await doing(() => {})
    await barPick('u149')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u149')
  })
})

describe('G1-2a — a box still holding the keys at the press (Safari: a pressed button takes no focus — F9)', () => {
  it('a box that saves as it is left: saved into 142 once, at the card, before any answer; not again at Discard; then 149', async () => {
    await app('hunter')
    await doing(() => { setPage('editsched'); setTplEdit(true) })
    await openHolImport()
    const box = $('#tplModal .trow input.tm') as HTMLInputElement
    await act(async () => { box.focus(); fireEvent.focus(box); fireEvent.change(box, { target: { value: '0730' } }) })
    await settle()
    const { storeBackend } = await import('../engine/hooks')
    const impl: any = storeBackend.impl
    const set = impl.setItem
    let writes = 0
    impl.setItem = (k: string, v: string) => { set(k, v); if (k.includes('dutytpl')) writes++ }
    try {
      expect(document.activeElement, 'the premise: the box still holds the keys').toBe(box)
      /* pressed as Safari presses: the menu's button and its row, the keys left where they were */
      await press($('#sqnMenuBtn'), 'the top bar\'s squadron button')
      await press($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
      expect(card(), 'the card').not.toBeNull()
      expect((unitSetting('u142', 'dutytpl', null) as any)?.[0]?.rows?.[0]?.str, 'saved into 142 as the card took the keys').toBe('07:30')
      expect(writes, 'once').toBe(1)
      await press(tid('discard-go'), 'Discard')
      expect(UNIT).toBe('u149')
      expect(writes, 'not again at Discard').toBe(1)
      expect((unitSetting('u142', 'dutytpl', null) as any)?.[0]?.rows?.[0]?.str, '142 keeps it').toBe('07:30')
    } finally { impl.setItem = set }
  })
})

describe('G1-2a — the keys on the card (the design guide; D3225)', () => {
  it('Escape = Keep editing: the card gone, nothing moved, the caret back in its box', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    await act(async () => { fireEvent.keyDown(document.activeElement || document.body, { key: 'Escape' }) })
    await settle()
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id).toBe('accAddIni')
  })
  it('Enter never Discards by default: the keys on Keep editing, Enter keeps', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    await keyPress(document.activeElement, 'the button holding the keys')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('Tab stays inside the card', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Tab' }) })
    expect(document.activeElement?.textContent, 'Tab from Keep editing: Discard').toBe('Discard')
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Tab' }) })
    expect(document.activeElement?.textContent, 'Tab again: back to Keep editing').toBe('Keep editing')
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey: true }) })
    expect(document.activeElement?.textContent, 'Shift+Tab: Discard').toBe('Discard')
  })
})

describe('G1-2a — the carried answer and the order (the KR plan §16.2; R2-1, Q-I)', () => {
  it('a save going, then "Not saved": no card while it waits, then the Retry note, never the card (D2594 — steps 2 and 3 before 3a)', async () => {
    await app('hunter')
    await addPersonTwo()
    const s = answeringSaver()
    s.change()
    await barPick('u149')
    expect(card(), 'no card while the save is waited for').toBeNull()
    await s.answer(false)
    expect(card(), 'no card').toBeNull()
    expect(UNIT).toBe('u142')
    expect(note()).toBe(`Blocked: ${GUARD_LEADS.retry}, then ${GUARD_ENDINGS.pick('149')}`)
    expect(addForm(), 'the form kept').toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('a save going at the press, then landing: the list closed at the press as before; the card then hangs from the list\'s own button, never alone at the window\'s top (F1 — found by the builder\'s own browser probe)', async () => {
    await app('hunter')
    await addPersonTwo()
    const s = answeringSaver()
    s.change()
    await barPick('u149')
    expect(card(), 'no card while the save is waited for').toBeNull()
    expect($('#sqnMenu'), 'the list closed at the press, as before').toBeNull()
    await s.answer(true)
    expect(cardWords()?.q, 'the card once the save has landed').toBe('Discard what you typed?')
    expect(discardStanding()?.at?.id, 'hung from the button that opened the list — the row it was pressed in is gone').toBe('sqnMenuBtn')
    expect(card()?.closest('.sqm-wrap'), 'drawn in the menu\'s wrapper, under its button').not.toBeNull()
    expect(UNIT).toBe('u142')
    await press(tid('discard-stay'), 'Keep editing')
    expect(UNIT).toBe('u142')
    expect(addForm(), 'the form as typed').toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id, 'the caret back in the box he typed in last').toBe('accAddIni')
  })
  it('Discard, then a save the door waits for, then step 5: no second card, 149', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    const s = answeringSaver()
    s.change()
    await press(tid('discard-go'), 'Discard')
    expect(UNIT, 'waiting for the save').toBe('u142')
    await s.answer(true)
    expect(card(), 'no second card for the form he answered').toBeNull()
    expect(UNIT).toBe('u149')
  })
  it('this question first, then the Tracker\'s (Q-I, a reading): Discard, then the Tracker\'s Stay → still 142, the form whole', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await barPick('u149')
    expect(card(), 'the card first').not.toBeNull()
    expect(C.dlg ?? null, 'no Tracker question yet').toBeNull()
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(C.dlg?.msg, 'then the Tracker\'s').toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    await press($('#dlgCancel'), 'Stay')
    expect(UNIT).toBe('u142')
    expect(addForm(), 'the form whole — it closes only at step 6').toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('a second door by the keys while the card stands replaces it: the first answered Keep editing, the second asked; Discard → 150', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    expect(card()).not.toBeNull()
    await keyPress($(`#sqnMenu .sqm-row[data-unit="${third.u150}"]`), 'the row of 150, by the keys')
    expect(document.querySelectorAll('[data-testid="discard-card"]').length, 'one card').toBe(1)
    expect(UNIT).toBe('u142')
    await press(tid('discard-go'), 'Discard')
    expect(UNIT, 'the second press went, never the first').toBe(third.u150)
  })
  it('a sign-out while the card stands answers it Keep editing and drops it: nothing entered', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    await doing(() => { signInAs('saber') })
    expect(card(), 'the card gone').toBeNull()
    expect(UNIT, 'never 149 by the old press').not.toBe('u149')
  })
})

describe('G1-2a — the choke point and the roads with no card yet (F4, F19, R2-4)', () => {
  it('the closing with a form at risk and no answer carried fails in the test set-ups; with a named mark it passes', async () => {
    await app('hunter')
    await addPersonTwo()
    let threw = ''
    try { closeOpen([]) } catch (e) { threw = String((e as Error).message) }
    INSTALLED.reset()
    expect(threw, 'no answer, no mark: caught').toMatch(/Discard/)
  })
  /* (re-pointed at G1-4 — his D3413 137 A: the Undo's mark is gone, its hook asks first; the sample mark is the one left) */
  it('a named mark lets the closing through (the road named, never a missing argument)', async () => {
    await app('hunter')
    await addPersonTwo()
    expect(() => closeOpen([], { asks: 'undrawn' })).not.toThrow()
  })
  /* (re-pointed at G1-2b — his D3349, drawn and shown to him on card 154, 01 and 06: the ☰ menu's row and "Edit on 142 →" now
     ask; their whole set is ui/msq-guard-discard-switch.test.tsx's) */
  it('the ☰ menu\'s row asks now (card 154, 01): the card, still 142; Discard — 149', async () => {
    await app('hunter')
    await addPersonTwo()
    await doing(() => setDrawer(true))
    await press($('#drawerSqnBtn'), 'the ☰ menu\'s squadron button')
    await press($('#drawerSqnList .sqm-row[data-unit="u149"]'), 'the ☰ menu\'s row of 149')
    expect(card()).not.toBeNull()
    expect(UNIT).toBe('u142')
    await press(tid('discard-go'), 'Discard')
    expect(UNIT).toBe('u149')
  })
  it('a door called with no press named asks too ("Edit on 142 →" is one — card 154, 06): no road of the pick carries a mark', async () => {
    await app('hunter')
    await addPersonTwo()
    await act(async () => { void pickSquadron('u149') })
    await settle()
    expect(card()).not.toBeNull()
    expect(UNIT).toBe('u142')
  })
})
