// @vitest-environment jsdom
/* THE INPUTS PAGE'S "DEFAULT WINDOW" AND ADMIN → DATA'S TWO CLEAR FORMS COUNT (chat 325, G1-6d part (a) — his D3446, 8 Dec 26,
   card 156 part 2: "the Inputs page's 'Default window' counts as a form (Weeks ahead and 'run to that week's Sunday'), and
   Admin → Data's two clear forms count ('Old clutter' and 'Edit history': the Period and its dates; a date alone is one
   box), named on the grey line 'Default window', 'Clear old clutter', 'Clear edit history'"; drawn on round four, pictures
   07 and 08: docs/mock/2026-12-08-g1-round4/).

   Each is a form of two boxes (his D3349: two or more boxes changed are never lost silently; D3613 Q-B: one control one box,
   counted while it differs from how the form opened). A page change loses each (Inputs and Admin mount only while shown),
   and so does Logout: "Discard what you typed?" first, the card at the control pressed (his D1626), the form named on its
   grey line; Keep editing leaves him where he was with the form as it stood (D3413 143 A), Discard goes on. One box
   changed: the press goes on quietly. Nothing is ever cleared or saved by either answer.

   The world: three squadrons (withThird); Hunter 142's admin; Saber the master admin. Presses as a person makes them: on a
   desktop the keys move to the control first. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import { fileReport, bugAlert } from '../state/reports'
import { setPage, setInpView, setInpMode } from '../state/view'
import { inputsLookahead } from './InputsPage'
import { discardStanding } from './discard'
import { formsAtRisk, GUARD_ROWS } from './guard'
import { DISCARD_NAMES } from './discard-names'
import { pickDate, tapDay } from './datecal-testkit'
import { $, tid, app, press, settle, doing, escape, guardTeardown, topPick } from '../test-support/msq-guard-testkit'
import { UNIT } from '../engine/unitview'
import { enterSquadron, notify } from '../state/store'
import { lookaheadOf } from '../engine/lookahead'
import { PID } from '../test-support/msq-world'
import { of, inputLine, tapLine } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
const tab = (p: string) => $(`#topnav a[data-page="${p}"]`)
const pressTab = (p: string) => deskPress(tab(p), `the top bar's ${p} tab`)
const drawnPage = () => $('#topnav a.on')?.getAttribute('data-page') ?? null

/* ---- the Inputs page's "Default window" (picture 07) ---- */
const weeks = () => ($('#inLookWeeks') as HTMLInputElement | null)?.value ?? null
const sunday = () => ($('#inLookSun') as HTMLInputElement | null)?.checked ?? null
/** Inputs → List → the dates button → "Default window": Weeks ahead moved by two, and — with `both` — the Sunday tick
 *  turned over (picture 07: 2 → 4, the tick on) */
async function defaultWindow(both: boolean, who: 'hunter' | 'saber' = 'hunter') {
  if (who === 'hunter') await app('hunter')
  await doing(() => { setPage('inputs'); setInpView('table'); setInpMode('member') })
  await press($('#inRangeBtn'), 'the dates button')
  await press($('#inRangeEdit'), '"Default window"')
  const la = inputsLookahead()
  await act(async () => { ($('#inLookWeeks') as HTMLElement).focus() })
  await act(async () => { fireEvent.change($('#inLookWeeks')!, { target: { value: String(la.weeks + 2) } }) })
  if (both) await act(async () => { fireEvent.click($('#inLookSun')!) })
  await settle()
  return { la, want: { weeks: String(la.weeks + 2), sunday: both ? !la.toSunday : la.toSunday } }
}

describe('G1-6d (a) — the table: three forms of two boxes that a page change loses (his D3446, card 156 part 2)', () => {
  it('"Default window", "Clear old clutter" and "Clear edit history": each a form of two boxes, lost at a page change, named as he approved', () => {
    for (const id of ['defwin', 'clearold', 'clearlog'] as const)
      expect(GUARD_ROWS.find(r => r.id === id)?.form, id).toEqual({ at: 2, page: true })
    expect([DISCARD_NAMES.defwin(), DISCARD_NAMES.clearold(), DISCARD_NAMES.clearlog()])
      .toEqual(['Default window', 'Clear old clutter', 'Clear edit history'])
  })
})

describe('G1-6d (a) — the Inputs page\'s "Default window" (picture 07)', () => {
  it('Weeks ahead and the Sunday tick changed, the Quals tab: the card at the tab, "Default window"; still Inputs, the window as changed', async () => {
    const { want } = await defaultWindow(true)
    expect(formsAtRisk().map(f => f.row.id), 'the premise: two boxes changed').toContain('defwin')
    await pressTab('quals')
    expect(cardSub(), 'the grey line').toBe('Default window')
    expect(discardStanding()?.at, 'hung from the tab pressed').toBe(tab('quals'))
    expect(drawnPage(), 'still Inputs').toBe('inputs')
    expect([weeks(), sunday()], 'the window as changed, still in view behind the card (picture 07)').toEqual([want.weeks, want.sunday])
  })
  it('Keep editing: still Inputs, the window as changed and in view, the caret in Weeks ahead, nothing saved', async () => {
    const { la, want } = await defaultWindow(true)
    await pressTab('quals')
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect(drawnPage()).toBe('inputs')
    expect([weeks(), sunday()]).toEqual([want.weeks, want.sunday])
    expect(document.activeElement?.id, 'the caret back in its box (D3413 142 A)').toBe('inLookWeeks')
    expect(inputsLookahead(), 'nothing saved').toEqual(la)
  })
  /* the pop-up opened again by the card joined Escape's list after the card: Escape took the pop-up and left the question, and at his iPhone the pop-up
     was drawn over the card (e2e/msq-guard-discard.spec.ts; 23 Dec 26) */
  it('Escape answers the card, which is in front: Keep editing, the window still open; then the window', async () => {
    const { want } = await defaultWindow(true)
    await pressTab('quals')
    await escape()
    expect([!!card(), weeks(), sunday(), drawnPage()]).toEqual([false, want.weeks, want.sunday, 'inputs'])
    await escape()
    expect($('#inRangePop')).toBeNull()
  })
  it('Discard: Quals shown; Inputs again — the setting as it was, the editor closed', async () => {
    const { la } = await defaultWindow(true)
    await pressTab('quals')
    await press(tid('discard-go'), 'Discard')
    expect(drawnPage()).toBe('quals')
    expect(inputsLookahead(), 'nothing saved').toEqual(la)
    await pressTab('inputs')
    await press($('#inRangeBtn'), 'the dates button')
    expect($('#inLookWeeks'), 'the editor closed').toBeNull()
  })
  it('one box changed (Weeks ahead alone): no card, the page changes quietly', async () => {
    await defaultWindow(false)
    await pressTab('quals')
    expect(card()).toBeNull()
    expect(drawnPage()).toBe('quals')
  })
  it('Logout: the card names "Default window"', async () => {
    await defaultWindow(true)
    await deskPress($('#logout'), 'Logout')
    expect(cardSub()).toBe('Default window')
  })
  it('the bell\'s bug-report tap (it opens Help): the card names "Default window", still Inputs', async () => {
    signInAs('osprey')
    expect(fileReport('Quals', 'The quals page froze'), 'the premise: a report filed').not.toBeNull()
    await app('saber')
    expect(bugAlert(), 'the premise: the bell lit for the report').toBe(true)
    await defaultWindow(true, 'saber')
    await deskPress($('#notifyBell'), 'the lit bell')
    expect(cardSub()).toBe('Default window')
    expect(drawnPage()).toBe('inputs')
  })
})

/* ---- Admin → Data's two clear forms (picture 08) ---- */
async function goData(who: 'hunter' | 'saber' = 'hunter') {
  await app(who)
  await doing(() => setPage('admin'))
  await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Data')) || null, 'Admin\'s Data')
}
const modeOf = (idp: string) => ($(`#${idp}Mode`) as HTMLSelectElement | null)?.value ?? null
const setMode = async (idp: string, m: string) => { await act(async () => { fireEvent.change($(`#${idp}Mode`)!, { target: { value: m } }) }); await settle() }
/** "A date range", 1–4 Dec picked (picture 08) */
async function rangePicked(idp: string) {
  await setMode(idp, 'range')
  /* (each tap is its own press — fireEvent commits it — so the month arrows are read as they turn) */
  tapDay('2026-12-01', `${idp}Run`)
  tapDay('2026-12-04', `${idp}Run`)
  await settle()
  expect($(`#${idp}Run`)?.getAttribute('data-from'), 'the premise: the run picked').toBe('2026-12-01')
}

const CLEARS = [
  { idp: 'admWipe', name: 'Clear old clutter', id: 'clearold' },
  { idp: 'admLog', name: 'Clear edit history', id: 'clearlog' },
] as const
for (const c of CLEARS) {
  describe(`G1-6d (a) — Admin → Data, "${c.name}" (picture 08)`, () => {
    it('the Period changed and its dates picked, the Inputs tab: the card at the tab names it; still Admin, the form as picked', async () => {
      await goData()
      await rangePicked(c.idp)
      expect(formsAtRisk().map(f => f.row.id), 'the premise: two boxes').toContain(c.id)
      await pressTab('inputs')
      expect(cardSub()).toBe(c.name)
      expect(discardStanding()?.at).toBe(tab('inputs'))
      expect(drawnPage()).toBe('admin')
      expect([modeOf(c.idp), $(`#${c.idp}Run`)?.getAttribute('data-to')]).toEqual(['range', '2026-12-04'])
    })
    it('Keep editing: still Admin, the form as picked, nothing cleared', async () => {
      await goData()
      await rangePicked(c.idp)
      const label = $(`#${c.idp}`)?.textContent
      await pressTab('inputs')
      await press(tid('discard-stay'), 'Keep editing')
      expect(card()).toBeNull()
      expect(drawnPage()).toBe('admin')
      expect([modeOf(c.idp), $(`#${c.idp}Run`)?.getAttribute('data-from')]).toEqual(['range', '2026-12-01'])
      expect($(`#${c.idp}`)?.textContent, 'not armed, nothing cleared').toBe(label)
    })
    it('Discard: Inputs shown; Admin → Data again — the form as it opens', async () => {
      await goData()
      await rangePicked(c.idp)
      await pressTab('inputs')
      await press(tid('discard-go'), 'Discard')
      expect(drawnPage()).toBe('inputs')
      await doing(() => setPage('admin'))
      await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Data')) || null, 'Admin\'s Data')
      expect(modeOf(c.idp)).toBe('before')
    })
    it('a date alone, the Period as it opens: one box — no card, the page changes quietly', async () => {
      await goData()
      pickDate($(`#${c.idp}Date`)!, '2026-12-01')
      await settle()
      expect(formsAtRisk().map(f => f.row.id), 'one box: not at risk').not.toContain(c.id)
      await pressTab('inputs')
      expect(card()).toBeNull()
      expect(drawnPage()).toBe('inputs')
    })
    it('the Period alone changed: one box — no card', async () => {
      await goData()
      await setMode(c.idp, 'on')
      await pressTab('inputs')
      expect(card()).toBeNull()
    })
    it('Logout: the card names it', async () => {
      await goData()
      await rangePicked(c.idp)
      await deskPress($('#logout'), 'Logout')
      expect(cardSub()).toBe(c.name)
    })
  })
}

/* ================= G1-fix item 9 (chat 325's fix round): the three forms close at a squadron door, so a door asks first =================
   G1-6d's stop: the three rows were in Help's bug report's shape (a 'no' row — no squadron door closes or asks about it), so a
   pick of another squadron, the view switch and a same-page bell line never asked: with "Default window" changed on 142, a
   pick of 149 left 142's draft in the editor over 149's own setting, and its Save wrote it into 149; a clear form, rebuilt
   for each squadron, was lost with nothing said. His D3349: "at a pick, the view switch, … a bell line … one question
   first" — never lost silently. The coordinator's call (technical, chat 325): each row in "Add a person"'s shape — a row
   its page hands its close to, closed by every door's closing — so every door asks at two, and Discard closes it. */
/** the editor opened on the squadron in view and Weeks ahead moved by two — the page already drawn */
async function weeksMoved() {
  await doing(() => { setPage('inputs'); setInpView('table'); setInpMode('member') })
  if (!$('#inLookWeeks')) {
    if (!$('#inRangeEdit')) await press($('#inRangeBtn'), 'the dates button')
    await press($('#inRangeEdit'), '"Default window"')
  }
  const la = inputsLookahead()
  await act(async () => { fireEvent.change($('#inLookWeeks')!, { target: { value: String(la.weeks + 2) } }) })
  await settle()
  return la
}
describe('G1-fix item 9 — "Default window" at a squadron door (his D3349, D3446)', () => {
  it('both changed, 149 picked from the top bar: the card names "Default window"; still 142, the draft as typed', async () => {
    const { want } = await defaultWindow(true)
    await topPick('u149')
    expect(cardSub(), 'the grey line').toBe('Default window')
    expect(UNIT, 'still 142').toBe('u142')
    expect([weeks(), sunday()]).toEqual([want.weeks, want.sunday])
  })
  it('Keep editing: still 142, the draft as typed, nothing saved', async () => {
    const { la, want } = await defaultWindow(true)
    await topPick('u149')
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    expect([weeks(), sunday()]).toEqual([want.weeks, want.sunday])
    expect(inputsLookahead(), 'nothing saved').toEqual(la)
  })
  it('Discard: 149 entered, the editor closed — no Save of 142\'s draft is left to press on 149', async () => {
    await defaultWindow(true)
    await topPick('u149')
    await press(tid('discard-go'), 'Discard')
    expect(UNIT, '149 entered').toBe('u149')
    if (!$('#inRangeEdit')) await press($('#inRangeBtn'), 'the dates button, opened again on 149')
    expect($('#inLookSave'), 'the editor closed: no Save').toBeNull()
    expect($('#inLookWeeks'), 'no draft drawn over 149\'s setting').toBeNull()
  })
  it('no Save after a pick writes one squadron\'s draft into another — one box changed (quiet), the editor still closes at the pick', async () => {
    await app('hunter')
    await topPick('u149')
    await doing(() => { setPage('inputs'); setInpView('table'); setInpMode('member') })
    const l149 = inputsLookahead()
    await topPick('u142')
    const la = await weeksMoved()
    expect(formsAtRisk().map(f => f.row.id), 'the premise: one box, not at risk').not.toContain('defwin')
    expect([weeks(), !!$('#inLookSave')], 'the premise: the editor open, Weeks ahead moved').toEqual([String(la.weeks + 2), true])
    await topPick('u149')
    expect(card(), 'one box: quiet').toBeNull()
    expect(UNIT).toBe('u149')
    /* (the pick's press outside closes the dates pop-up; opened again on 149, the editor must not stand there with 142's
       draft — on the old code it did, and its Save wrote 4 weeks into 149) */
    if (!$('#inRangeEdit') && !$('#inLookSave')) await press($('#inRangeBtn'), 'the dates button, opened again on 149')
    const save = $('#inLookSave')
    if (save) await press(save, 'Save, still drawn after the pick')
    expect(!!save, 'the editor closed at the pick').toBe(false)
    expect(inputsLookahead(), '149\'s own setting untouched').toEqual(l149)
    await topPick('u142')
    expect(inputsLookahead(), '142\'s own setting untouched').toEqual(la)
  })
  it('a bell line of 149 that opens on this same page (an input of 149): the card names "Default window", under the line; Keep editing — still 142, the draft kept', async () => {
    const { want } = await defaultWindow(true)
    const n = inputLine(PID.hunter, 'u149', of('u149'))
    await tapLine(n)
    expect(cardSub()).toBe('Default window')
    expect(discardStanding()?.at).toBe(tid(`bell-line-${n.id}`))
    await press(tid('discard-stay'), 'Keep editing')
    expect(UNIT).toBe('u142')
    expect([weeks(), sunday()], 'the draft kept').toEqual([want.weeks, want.sunday])
  })
  it('(pin) a bell line of 142 itself, the same page: no squadron door — no card, the draft kept', async () => {
    const { want } = await defaultWindow(true)
    await tapLine(inputLine(PID.hunter, 'u142', of('u142')))
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    if (!$('#inLookWeeks')) await press($('#inRangeBtn'), 'the dates button')
    expect([weeks(), sunday()], 'the draft kept').toEqual([want.weeks, want.sunday])
  })
  it('the switch to the member view: the card names "Default window"; Discard — the editor gone', async () => {
    await defaultWindow(true)
    await press($('#roleBadge'), 'the name badge')
    expect(cardSub()).toBe('Default window')
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    await press($('#roleBadge'), 'the name badge, back to the admin view')
    expect(card()).toBeNull()
    if (!$('#inRangeEdit') && !$('#inLookWeeks')) await press($('#inRangeBtn'), 'the dates button')
    expect($('#inLookWeeks'), 'the editor closed by Discard').toBeNull()
  })
})
for (const c of CLEARS) {
  describe(`G1-fix item 9 — Admin → Data, "${c.name}", at a squadron door (his D3349, D3446)`, () => {
    it('149 picked: the card names it; still 142, the form as picked', async () => {
      await goData()
      await rangePicked(c.idp)
      await topPick('u149')
      expect(cardSub()).toBe(c.name)
      expect(UNIT).toBe('u142')
      expect([modeOf(c.idp), $(`#${c.idp}Run`)?.getAttribute('data-to')]).toEqual(['range', '2026-12-04'])
    })
    it('Keep editing: still 142, the form as picked, not armed', async () => {
      await goData()
      await rangePicked(c.idp)
      const label = $(`#${c.idp}`)?.textContent
      await topPick('u149')
      await press(tid('discard-stay'), 'Keep editing')
      expect(UNIT).toBe('u142')
      expect([modeOf(c.idp), $(`#${c.idp}Run`)?.getAttribute('data-from')]).toEqual(['range', '2026-12-01'])
      expect($(`#${c.idp}`)?.textContent).toBe(label)
    })
    it('Discard: 149 entered, the form as it opens', async () => {
      await goData()
      await rangePicked(c.idp)
      await topPick('u149')
      await press(tid('discard-go'), 'Discard')
      expect(UNIT).toBe('u149')
      expect(modeOf(c.idp)).toBe('before')
    })
  })
}

/* ---- G1-fix2 item 1: the app's own move, no door (the second reads — Opus F5, the security read's note, Fable S1) ----
   The app moves him itself — his own midnight posting, a right lowered: state/store.ts maybeReenter → enterSquadron(to,
   held) with no door and no closing. By his rule for a change he did not press nothing is asked (D3413, told and not
   contradicted); the forms that would act on the wrong squadron close (the Inputs and SANS settings windows' shape: they
   close once the page is another squadron's, state/cutoff.ts winStale — D2263's note not yet built, so none here either).
   "Default window" did neither: it stood over 149 with 142's draft, and its Save wrote it as 149's. */
describe('G1-fix2 item 1 — "Default window" at the app\'s own squadron move (no door)', () => {
  async function moved(both: boolean) {
    await app('saber')
    const from = UNIT
    const to = from === 'u149' ? 'u142' : 'u149'
    await doing(() => { setPage('inputs'); setInpView('table'); setInpMode('member') })
    await press($('#inRangeBtn'), 'the dates button')
    await press($('#inRangeEdit'), '"Default window"')
    const la = inputsLookahead()
    await act(async () => { ($('#inLookWeeks') as HTMLElement).focus() })
    await act(async () => { fireEvent.change($('#inLookWeeks')!, { target: { value: String(la.weeks + 3) } }) })
    if (both) await act(async () => { fireEvent.click($('#inLookSun')!) })
    await settle()
    expect(weeks(), 'the premise: the draft typed').toBe(String(la.weeks + 3))
    const before = JSON.stringify(lookaheadOf(to))
    /* the app's own move, as maybeReenter makes it — enterSquadron with byPick false: no door, no closing */
    await doing(() => { enterSquadron(to, false); notify() })
    await settle()
    expect(UNIT, 'the premise: the squadron in view moved').toBe(to)
    return { from, to, before, la }
  }
  it('two boxes changed, the app moves him to the other squadron: no card, the editor closed, nothing written there', async () => {
    const { to, before } = await moved(true)
    expect(card(), 'a change he did not press asks nothing').toBeNull()
    if (!$('#inRangeEdit') && !$('#inLookWeeks')) await press($('#inRangeBtn'), 'the dates button')
    const save = $('#inLookSave')
    if (save) { await press(save, 'Save, still drawn after the move'); await settle() }
    expect(JSON.stringify(lookaheadOf(to)), 'the new squadron\'s setting untouched by the old one\'s draft').toBe(before)
    expect(!!save, 'the editor closed at the move').toBe(false)
  })
  it('one box changed: the same — closed, nothing written', async () => {
    const { to, before } = await moved(false)
    if (!$('#inRangeEdit') && !$('#inLookWeeks')) await press($('#inRangeBtn'), 'the dates button')
    expect($('#inLookWeeks'), 'the editor closed at the move').toBeNull()
    expect(JSON.stringify(lookaheadOf(to))).toBe(before)
  })
  it('opened again on the new squadron: its own figures', async () => {
    const { to } = await moved(true)
    if (!$('#inRangeEdit')) await press($('#inRangeBtn'), 'the dates button')
    await press($('#inRangeEdit'), '"Default window", opened again')
    expect(weeks(), 'the new squadron\'s own figure').toBe(String(lookaheadOf(to).weeks))
  })
})
