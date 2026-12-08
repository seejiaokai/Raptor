// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-3, THE LOGOUT PART — "DISCARD WHAT YOU TYPED?" AT LOGOUT (chat 321, 8 Dec 26; the brief
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-3-brief.md, its Revision 2 — which wins — and its Fable check F1–F13).

   His D3349: an open form with two or more boxes filled or changed is never lost silently; D3413 138 A: Logout asks too —
   Keep editing keeps him signed in; the Tracker's own question about unsaved chart edits comes after it (D2592's order,
   one at a time, never one over the other). The card hangs from the control pressed, on a phone as on a desktop (D3364,
   D1626) — drawn for Logout on both bars in round two's picture 02 (docs/mock/2026-12-07-g1-round2/), the only press of
   G1-3 that was drawn, so the only one built (Revision 2 item 3).

   Logout's order while the questions his look holds wait (Revision 2 item 4): a CHANGED Input window is left exactly as
   today and left out of G1's card; an UNCHANGED one is closed with no question before the Tracker's question (F3 — ruled D3442,
   card 154's reading 12; the changed window on the card, his D3436, is G1-3b's); then
   G1's card for every other counted form; then the Tracker's question. Discard, then the Tracker's Stay: today's road —
   signed in, on the Tracker, the form gone, nothing stored (item 5 — a reading, told to him).

   Tests press as a person does (F13): the ☰ menu opened by a press, then its Logout; on a desktop the press moves the keys
   to the control first. The world: three squadrons (withThird). Hunter is 142's admin. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { createElement } from 'react'
import { withThird, signInAs } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { SESSION } from '../state/auth'
import { CURPAGE, setPage as viewSetPage } from '../state/view'
import { DRAWER } from './pops'
import { INPEDIT } from './pops'
import { askDiscardAt, setEntryChecker } from '../state/guard'
import { requestAccess } from '../state/accounts'
import { pageUnit } from '../state/perms'
import { setPage as doorSetPage } from '../state/store'
import { INSTALLED, makeEntryChecker } from '../testing/entry-checker'
import { App } from './App'
import { formsAtRisk } from './guard'
import { discardStanding } from './discard'
import { setReloadSeam } from './logout'
import { watchSaves } from '../storage/savewait'
import {
  $, tid, app, press, settle, typeIn, doing, guardTeardown, openAddForm, OPEN, goTracker, chartEdit, C,
} from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let reloads = 0
let unseam: (() => void) | null = null
beforeEach(() => { reloads = 0; const prev = setReloadSeam(() => { reloads++ }); unseam = () => setReloadSeam(prev) })
afterEach(async () => { unseam?.(); await guardTeardown() })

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
/** "Add a person" with two boxes typed — the callsign and the initials, the caret left in the initials */
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
const bandit = () => Object.values(PEOPLE).some((p: any) => p && p.cs === 'Bandit')
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
/** the top bar's Logout, pressed as on a desktop */
const barLogout = () => deskPress($('#logout'), 'the top bar\'s Logout')
/** the ☰ menu opened by its button, then its Logout pressed — as on a phone (a tap moves no keys) */
async function menuLogout() {
  await press($('#burger'), 'the ☰ button')
  expect(DRAWER, 'the premise: the ☰ menu is open').toBe(true)
  await press($('#drawerLogout'), 'the ☰ menu\'s Logout')
}
/** the Input window opened on the Inputs page, one change typed in it (D3413 141 A — it asks at one change) */
async function inputChanged() {
  await OPEN.inputedit!.open()
  await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'one change' } }) })
  await settle()
  expect(formsAtRisk().map(f => f.row.id), 'the premise: the Input window at risk').toEqual(['inputedit'])
}
/** wait for the logout road to reach the Tracker's question */
const untilTrackerAsks = () => vi.waitFor(() => expect(C.dlg, 'the Tracker\'s question').toBeTruthy(), { timeout: 5000, interval: 5 })

describe('G1-3 — Logout on the top bar with two boxes typed asks first (his D3413 138 A; drawn: round two 02, desktop)', () => {
  it('"Add a person" typed, Logout: the card, his words, the form named on its second line; still signed in, the form as typed', async () => {
    await app('hunter')
    await addPersonTwo()
    await barLogout()
    expect(cardWords(), 'the card at Logout').toEqual({ q: 'Discard what you typed?', sub: 'Add a person', buttons: ['Discard', 'Keep editing'] })
    expect(discardStanding()?.at?.id, 'hung from the Logout pressed (D3364, D1626)').toBe('logout')
    expect(SESSION, 'still signed in').toBeTruthy()
    expect(addForm(), 'the form as typed').toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(reloads, 'no reload yet').toBe(0)
  })
  it('Keep editing: signed in, nothing changed — the form as typed, the caret back in its box, nothing stored, no reload', async () => {
    await app('hunter')
    await addPersonTwo()
    await barLogout()
    expect(document.activeElement?.id, 'the premise: the press took the keys from the box').not.toBe('accAddIni')
    await press(tid('discard-stay'), 'Keep editing')
    expect(card(), 'the card gone').toBeNull()
    expect(SESSION, 'still signed in').toBeTruthy()
    expect(CURPAGE).toBe('admin')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id, 'the caret back in Initials').toBe('accAddIni')
    expect(bandit(), 'nothing stored').toBe(false)
    expect(reloads).toBe(0)
  })
  it('Discard: signed out — the session ended, the page reloaded (the reload seam), nothing stored', async () => {
    await app('hunter')
    await addPersonTwo()
    await barLogout()
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(SESSION, 'signed out').toBeNull(), { timeout: 5000, interval: 5 })
    expect(reloads, 'the page reloads, as at every sign-out').toBe(1)
    expect(bandit(), 'nothing stored').toBe(false)
    expect(card()).toBeNull()
  })
  it('one box typed: no card — signed out as today', async () => {
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await barLogout()
    expect(card()).toBeNull()
    await vi.waitFor(() => expect(SESSION).toBeNull(), { timeout: 5000, interval: 5 })
    expect(reloads).toBe(1)
  })
  it('"Not saved" up: Logout\'s card asks all the same, and nothing else of Logout under "Not saved" changes (F11 — a reading)', async () => {
    await app('hunter')
    watchSaves({ status: 'failed', flush: async () => { throw new Error('refused') } } as any)
    await doing(() => {})
    await addPersonTwo()
    await barLogout()
    expect(cardWords()?.q, 'the card all the same').toBe('Discard what you typed?')
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(SESSION, 'signed out').toBeNull(), { timeout: 5000, interval: 5 })
    expect(reloads, 'a save still waiting: no reload, as today (logout.ts)').toBe(0)
  })
})

describe('G1-3 — the ☰ menu\'s Logout (drawn: round two 02, phone; F1, F2)', () => {
  it('the card hangs from the ☰ menu\'s Logout inside the menu, which stays open under it', async () => {
    await app('hunter')
    await addPersonTwo()
    await menuLogout()
    expect(cardWords()?.sub).toBe('Add a person')
    expect(discardStanding()?.at?.id, 'hung from the menu\'s Logout').toBe('drawerLogout')
    expect(card()?.closest('#drawer .drawer-panel'), 'drawn inside the ☰ menu\'s panel').not.toBeNull()
    expect(DRAWER, 'the menu open under it').toBe(true)
    expect(SESSION).toBeTruthy()
  })
  it('Keep editing: the menu closes (the planner\'s reading, G1-2\'s), signed in, the form as typed', async () => {
    await app('hunter')
    await addPersonTwo()
    await menuLogout()
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect(DRAWER, 'the menu closed').toBe(false)
    expect(SESSION).toBeTruthy()
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(reloads).toBe(0)
  })
  it('Discard: the menu closes first, then signed out', async () => {
    await app('hunter')
    await addPersonTwo()
    await menuLogout()
    await press(tid('discard-go'), 'Discard')
    expect(DRAWER, 'the menu closed').toBe(false)
    await vi.waitFor(() => expect(SESSION).toBeNull(), { timeout: 5000, interval: 5 })
    expect(reloads).toBe(1)
  })
  it('Discard with unsaved chart edits: the menu is closed before the Tracker\'s question, never over it (F2)', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await menuLogout()
    await press(tid('discard-go'), 'Discard')
    await untilTrackerAsks()
    expect(DRAWER, 'the menu closed when the Tracker asks').toBe(false)
    expect($('#drawer.open'), 'no open menu drawn').toBeNull()
  })
  it('nothing typed: no card — the menu closes and he is signed out, as today', async () => {
    await app('hunter')
    await menuLogout()
    expect(card()).toBeNull()
    expect(DRAWER).toBe(false)
    await vi.waitFor(() => expect(SESSION).toBeNull(), { timeout: 5000, interval: 5 })
  })
})

describe('G1-3 — Logout\'s order: the Input window, G1\'s card, the Tracker\'s question (Revision 2 item 4; D2592; F3, F4)', () => {
  it('the card first; Discard; then the Tracker\'s question — one at a time, never one over the other', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await barLogout()
    expect(card(), 'the card first').not.toBeNull()
    expect(C.dlg, 'no Tracker question under it').toBeFalsy()
    expect(CURPAGE, 'the page unchanged while the card stands').toBe('admin')
    await press(tid('discard-go'), 'Discard')
    await untilTrackerAsks()
    expect(card(), 'the card gone before the Tracker asks').toBeNull()
    expect(C.dlg.msg).toContain('Save them before logging out?')
  })
  it('Keep editing with unsaved chart edits: no Tracker question, signed in, the form as typed', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await barLogout()
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect(C.dlg, 'the Tracker never asked').toBeFalsy()
    expect(SESSION).toBeTruthy()
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('Discard, then the Tracker\'s Stay: signed in, the Tracker the page shown, the form gone, nothing stored — today\'s road (item 5, F13)', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await barLogout()
    await press(tid('discard-go'), 'Discard')
    await untilTrackerAsks()
    expect(CURPAGE, 'the Tracker brought forward for its question').toBe('tracker')
    expect(tid('discard-card'), 'exactly one card: the Tracker brought forward carries his answer (row 14, F3)').toBeNull()
    await act(async () => { C.dlgClose(false); await Promise.resolve() })
    await settle()
    expect(SESSION, 'signed in').toBeTruthy()
    expect(CURPAGE).toBe('tracker')
    expect(addForm(), 'the form gone').toBeNull()
    expect(bandit(), 'nothing stored').toBe(false)
    expect(reloads).toBe(0)
  })
  it('a CHANGED Input window is left out of G1\'s card (Revision 2 item 4, F4): with "Add a person" typed the card names only "Add a person"', async () => {
    await app('hunter')
    await inputChanged()
    await addPersonTwo()
    expect(INPEDIT, 'the premise: the Input window still open over Admin').toBeTruthy()
    expect(formsAtRisk().map(f => f.row.id), 'the premise: the Input window (its floating shape) and "Add a person" at risk').toEqual(['inputdlg', 'addperson'])
    await barLogout()
    expect(cardWords()?.sub, 'the Input window not named').toBe('Add a person')
  })
  it('a CHANGED Input window alone: no card — signed out as today (its own question at Logout waits for his look)', async () => {
    await app('hunter')
    await inputChanged()
    await barLogout()
    expect(card()).toBeNull()
    await vi.waitFor(() => expect(SESSION).toBeNull(), { timeout: 5000, interval: 5 })
  })
  it('an UNCHANGED Input window is closed with no question before the Tracker\'s question (F3 — the builder\'s reading)', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await OPEN.inputedit!.open()
    expect(INPEDIT, 'the premise: the Input window open, unchanged').toBeTruthy()
    expect(formsAtRisk(), 'nothing at risk').toEqual([])
    await barLogout()
    await untilTrackerAsks()
    expect(card(), 'no card').toBeNull()
    expect(INPEDIT, 'the window closed before the Tracker asks').toBeNull()
    expect($('[data-testid="win-inputedit"]'), 'not drawn over the question').toBeNull()
  })
})

describe('G1-3 — the other Logout and the seam (rows 19, F5)', () => {
  it('pin: "Sign out" on the access screen asks nothing — no counted form is drawn there (row 19)', async () => {
    signInAs('newface@mail'); expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, pageUnit('own'))).toBeNull()
    render(createElement(App))
    await settle()
    expect($('#accOut'), 'the premise: the access screen').not.toBeNull()
    expect(formsAtRisk(), 'nothing counted').toEqual([])
    await press($('#accOut'), 'Sign out')
    expect(card()).toBeNull()
    await vi.waitFor(() => expect(SESSION).toBeNull(), { timeout: 5000, interval: 5 })
  })
  it('the seam asks for the forms the press loses (F5): every form, those a page change loses, or the rows named', async () => {
    await app('hunter')
    await inputChanged()
    await addPersonTwo()
    /* (off the Inputs page the Input window is its floating shape, the `inputdlg` row — the premise read, not assumed) */
    const inp = formsAtRisk().find(f => f.row.id === 'inputedit' || f.row.id === 'inputdlg')?.row.id
    expect(inp, 'the premise: the Input window still at risk over Admin').toBeTruthy()
    /* (each ask raised inside act, so its card is drawn and answered as a person answers it) */
    const ask = async (which?: Parameters<typeof askDiscardAt>[1]) => {
      let got: ReturnType<typeof askDiscardAt> = null
      await act(async () => { got = askDiscardAt({}, which) })
      await settle()
      return got as ReturnType<typeof askDiscardAt>
    }
    const all = await ask()
    expect(all?.named, 'every counted form — G1-2\'s calls keep their meaning').toEqual([inp, 'addperson'])
    await press(tid('discard-stay'), 'Keep editing')
    const page = await ask('page')
    expect(page?.named, 'a page change: only the forms it loses (G1-1\'s form.page)').toEqual(['addperson'])
    await press(tid('discard-stay'), 'Keep editing')
    const rows = await ask(['inputedit', 'inputdlg'])
    expect(rows?.named, 'the rows named').toEqual([inp])
    await press(tid('discard-stay'), 'Keep editing')
    expect(askDiscardAt({}, ['giveaccess']), 'a row named that holds nothing: no card').toBeNull()
  })
})

describe('G1-3 — the test set-ups\' check of a page change (F10, told from state/view.ts setPage)', () => {
  it('a raw page change over a counted page form, carrying neither his answer nor a mark, fails the test; with either it passes', async () => {
    await app('hunter')
    await addPersonTwo()
    let threw = ''
    try { viewSetPage('inputs') } catch (e) { threw = String((e as Error).message) }
    INSTALLED.reset()
    expect(threw, 'no answer, no mark: caught').toMatch(/Discard/)
    expect(() => viewSetPage('inputs', { discard: ['addperson'] })).not.toThrow()
  })
  it('the store\'s page door within one squadron carries the one "undrawn" mark until his yes (Revision 2 item 3)', async () => {
    await app('hunter')
    await addPersonTwo()
    expect(() => { doorSetPage('inputs') }).not.toThrow()
    expect(CURPAGE).toBe('inputs')
  })
  it('(the check\'s own test, true on any code) a planted checker: a page change with a page form at risk fails; a mark, an answer or the app\'s own move passes; a form a page change does not lose is not counted', () => {
    const c = makeEntryChecker({ openRows: () => [], open: () => null, pageAtRisk: () => ['addperson'] })
    expect(() => c.hooks.page?.('admin', 'inputs', {})).toThrow(/addperson/)
    expect(() => c.hooks.page?.('admin', 'inputs', { asks: 'undrawn' })).not.toThrow()
    expect(() => c.hooks.page?.('admin', 'inputs', { discard: ['addperson'] })).not.toThrow()
    expect(() => c.hooks.page?.('admin', 'inputs', { app: 'the session changed' })).not.toThrow()
    const none = makeEntryChecker({ openRows: () => [], open: () => null, pageAtRisk: () => [] })
    expect(() => none.hooks.page?.('admin', 'inputs', {})).not.toThrow()
    setEntryChecker(INSTALLED.hooks)
  })
})
