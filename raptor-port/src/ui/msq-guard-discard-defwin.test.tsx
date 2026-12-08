// @vitest-environment jsdom
/* THE INPUTS PAGE'S "DEFAULT WINDOW" AND ADMIN → DATA'S TWO CLEAR FORMS COUNT (chat 325, G1-6d part (a) — his D3446, 8 Dec 26,
   card 156 part 2: "the Inputs page's 'Default window' counts as a form (Weeks ahead and 'run to that week's Sunday'), and
   Admin → Data's two clear forms count ('Old clutter' and 'Edit history': the Period and its dates; a date alone is one
   box), named on the grey line 'Default window', 'Clear old clutter', 'Clear edit history'"; drawn on round four, pictures
   07 and 08: docs/mock/2026-12-08-g1-round4/).

   Each is a form of two boxes (his D3349: two or more boxes changed are never lost silently; D3364 Q-B: one control one box,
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
import { $, tid, app, press, settle, doing, guardTeardown } from '../test-support/msq-guard-testkit'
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
