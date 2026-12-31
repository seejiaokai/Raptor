// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-3, THE LOGOUT PART — "DISCARD WHAT YOU TYPED?" AT LOGOUT (chat 321, 8 Dec 26; the brief
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-3-brief.md, its Revision 2 — which wins — and its Fable check F1–F13).

   His D3349: an open form with two or more boxes filled or changed is never lost silently; D3413 138 A: Logout asks too —
   Keep editing keeps him signed in; the Tracker's own question about unsaved chart edits comes after it (D2592's order,
   one at a time, never one over the other). The card hangs from the control pressed, on a phone as on a desktop (D3613,
   D1626) — drawn for Logout on both bars in round two's picture 02 (docs/mock/2026-12-07-g1-round2/), the only press of
   G1-3 that was drawn, so the only one built (Revision 2 item 3).

   Logout's order since G1-3b (his D3436, card 148 A — round three's picture 03): ONE card for every counted form, the
   Input window named with anything else half typed, never its own question first; Discard closes every form named (his
   D3413 144 A), then an UNCHANGED Input window with no question (ruled D3442, card 154's reading 12); then the Tracker's
   question. Discard, then the Tracker's Stay: signed in, on the Tracker, what he discarded gone, nothing stored (ruled
   D3442, card 154's reading 11).

   Tests press as a person does (F13): the ☰ menu opened by a press, then its Logout; on a desktop the press moves the keys
   to the control first. The world: three squadrons (withThird). Hunter is 142's admin. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { createElement } from 'react'
import { PID, withThird, signInAs } from '../test-support/msq-world'
import { activeEnvelope, onCommit, setConflictChecker } from '../command'
import { recordsAt, setCell } from '../leavewar/state/store'
import { rowDocIds } from '../state/docs'
import { _timelineEntries } from '../undo/timeline'
import { storedAnywhere, toastCount, toastsSince } from '../test-support/msq-guard-drops-kit'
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
import { setReloadSeam, reloadHeldForNote, signInWaitsForReload, freshPageSeam } from './logout'
import { toast, clearToast, toastShowing } from './toast'
import { watchSaves } from '../storage/savewait'
import { MemoryBackend } from '../storage/memory'
import { Postman } from '../storage/postman'
import { Whiteboard } from '../storage/whiteboard'
import { tapClock } from '../leavewar/ui/secondtap'
import * as tracker from '../tracker/role.js'
import {
  $, tid, app, press, settle, typeIn, doing, guardTeardown, openAddForm, OPEN, goLeaveWar, goTracker, chartEdit, C,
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

describe('D4240 Selected days at Logout', () => {
  it.each([
    ['T-B10 Logout keeps the words while their author is signed in', false, false, 'bar'],
    ['Discard drops two other boxes but keeps the words', true, false, 'bar'],
    ['D4276 Logout when the final save refuses', false, true, 'bar'],
    ['D4276 Logout after Discard stops before asking the Tracker', true, true, 'bar'],
    ['D4331 Logout on another page: the words are tried before the chart edits are asked about', false, true, 'away'],
    ['D4276 Logout in the phone menu', false, true, 'menu'],
  ] as const)('%s', async (_, other, refuse, route) => {
    await app('hunter')
    await goLeaveWar()
    const pid = PID.ranger
    const day = '2026-07-20'
    await doing(() => { expect(setCell(pid, day, 'LL', { remarks: 'Old' })).toBe(true) })
    const from = tid(`cell-${pid}-${day}`)!
    const to = tid(`cell-${pid}-2026-07-21`)!
    const previous = document.elementFromPoint
    document.elementFromPoint = () => to
    try {
      await act(async () => {
        fireEvent.pointerDown(from, { pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 })
        fireEvent.pointerMove(window, { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 5 })
        fireEvent.pointerUp(window, { pointerId: 1, pointerType: 'mouse', button: 0 })
      })
      await settle()
    } finally { document.elementFromPoint = previous }
    if (other) {
      await deskPress(tid('select-sheet')!.querySelector('.bp-grant'), 'Grant OIL')
      await typeIn('[data-testid="sel-oil-why"]', 'Extra shift')
      await typeIn('[data-testid="sel-oil-given-by"]', 'Duty lead')
    }
    await typeIn('[data-testid="sel-remarks"]', 'Family trip')
    await press(tid('sel-till'))
    expect(tid('sel-till')).toHaveProperty('checked', false)
    const bid = () => recordsAt(pid, day).find(r => r.kind === 'request')!
    if (route === 'away') { await goTracker(); await chartEdit() }
    const logout = route === 'menu' ? menuLogout : barLogout
    const clock = vi.spyOn(tapClock, 'now').mockReturnValue(0)
    const trackerAsk = vi.spyOn(tracker, 'trackerMayLogOut')
    const notes = toastCount()
    const wb = new Whiteboard(), db = new MemoryBackend()
    const sent = vi.spyOn(db, 'putMany')
    const queue = new Postman(db, { coalesceMs: 60000 })
    if (refuse) {
      queue.attach(wb)
      watchSaves(queue)
      wb.set('inputs', 'held', 'still queued')
    }
    const signedIn = SESSION
    const n = _timelineEntries().length
    const saves: unknown[] = []
    const stop = onCommit(env => {
      if (env.type === 'lw.reqmeta') saves.push([SESSION === signedIn, env.actor.personId, _timelineEntries().slice(n).map(e => e.type)])
    })
    let refused = 0
    if (refuse) setConflictChecker(() => {
      if (activeEnvelope()?.type !== 'lw.reqmeta') return null
      refused++
      return 'Words changed elsewhere'
    })
    try {
      await logout()
      if (route === 'away') { // D4331. He stays signed in, so nothing asked about his chart edits: they are still there.
        expect(C.dlg).toBeFalsy()
        expect(C.sylDirty).toBe(true)
      }
      if (other) {
        expect(cardWords()?.sub).toBe('Selected days')
        expect(SESSION).toBe(signedIn)
        expect(bid().remarks).toBe('Old')
        expect(_timelineEntries()).toHaveLength(n)
        await press(tid('discard-go'))
        expect(storedAnywhere('Extra shift')).toEqual([])
        expect(storedAnywhere('Duty lead')).toEqual([])
      }
      expect(card()).toBeNull()
      if (refuse) {
        expect(SESSION === signedIn).toBe(true)
        expect([reloads, DRAWER, refused]).toEqual([0, false, 1])
        expect(tid('sel-remarks')).toHaveProperty('value', 'Family trip')
        expect(tid('sel-till')).toHaveProperty('checked', false)
        const note = tid('sel-blocked')!.textContent!
        expect(note).toContain('Press Logout again to leave without saving them.')
        expect(toastsSince(notes)).toEqual(route === 'away' ? [note] : [])
        expect([bid().remarks, bid().till, rowDocIds(bid())]).toEqual(['Old', undefined, []])
        expect(_timelineEntries()).toHaveLength(n)
        expect(trackerAsk).not.toHaveBeenCalled()
        expect(queue.status).toBe('unsaved')
        expect(sent).not.toHaveBeenCalled()
        clock.mockReturnValue(5000)
        await logout()
        if (other) await press(tid('discard-go'))
        if (route === 'away') {
          await untilTrackerAsks()
          expect(C.dlg.msg).toContain('Save them before logging out?')
          await doing(() => C.dlgClose('__alt__'))
        }
        expect(trackerAsk).toHaveBeenCalledTimes(1)
        expect(sent).toHaveBeenCalledTimes(1)
        expect(sent.mock.calls[0]![0]).toContainEqual(expect.objectContaining({ id: 'held', value: 'still queued' }))
      }
      await vi.waitFor(() => expect(SESSION).toBeNull())
      expect([tid('select-sheet'), reloads]).toEqual([null, 1])
      expect([bid().remarks, bid().till, rowDocIds(bid())]).toEqual(refuse ? ['Old', undefined, []] : ['Family trip', false, []])
      expect(refused).toBe(Number(refuse))
      expect(saves).toEqual(refuse ? [] : [[true, PID.hunter, ['lw.reqmeta']]])
      expect(_timelineEntries()).toHaveLength(0)
      if (refuse) expect([tid('sel-note'), toastShowing()]).toEqual([null, null])
    } finally {
      stop()
      setConflictChecker(null)
      clock.mockRestore()
      trackerAsk.mockRestore()
      queue.detach()
      await queue.flush()
      watchSaves(null)
    }
  })
  it('D4331 a refused remark: Discard leaves the half-typed Help report as it was; the second Logout goes', async () => {
    await app('hunter')
    await goLeaveWar()
    const pid = PID.ranger, day = '2026-07-20'
    await doing(() => { expect(setCell(pid, day, 'LL', { remarks: 'Old' })).toBe(true) })
    const from = tid(`cell-${pid}-${day}`)!, to = tid(`cell-${pid}-2026-07-21`)!
    const previous = document.elementFromPoint
    document.elementFromPoint = () => to
    try {
      await act(async () => {
        fireEvent.pointerDown(from, { pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 })
        fireEvent.pointerMove(window, { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 5 })
        fireEvent.pointerUp(window, { pointerId: 1, pointerType: 'mouse', button: 0 })
      })
      await settle()
    } finally { document.elementFromPoint = previous }
    await typeIn('[data-testid="sel-remarks"]', 'Private')
    await doing(() => viewSetPage('help'))
    /* two boxes: what it is about, and the words */
    const cat = $('#bugText')!.closest('form, section, .panel, .card, #page-help')!.querySelector('select') as HTMLSelectElement
    await act(async () => { fireEvent.change(cat, { target: { value: [...cat.options].map(o => o.value).find(v => v !== cat.value)! } }) })
    await typeIn('#bugText', 'The week will not open')
    const picked = cat.value
    const report = () => [($('#bugText') as HTMLTextAreaElement | null)?.value, cat.value]
    const clock = vi.spyOn(tapClock, 'now').mockReturnValue(0)
    setConflictChecker(() => (activeEnvelope()?.type === 'lw.reqmeta' ? 'Words changed elsewhere' : null))
    const remark = () => recordsAt(pid, day).find(r => r.kind === 'request')!.remarks
    try {
      await barLogout()
      expect(cardWords()?.sub, 'the premise: the question names the report alone').not.toContain('Selected days')
      await press(tid('discard-go'))
      expect(SESSION, 'still signed in').not.toBeNull()
      expect([report(), remark(), reloads]).toEqual([['The week will not open', picked], 'Old', 0])
      expect(tid('sel-remarks')).toHaveProperty('value', 'Private')
      clock.mockReturnValue(5000)
      await barLogout()
      await press(tid('discard-go'))
      await vi.waitFor(() => expect(SESSION).toBeNull())
      expect([remark(), reloads]).toEqual(['Old', 1])
      expect(storedAnywhere('The week will not open')).toEqual([])
    } finally { setConflictChecker(null); clock.mockRestore() }
  })
})

describe('G1-3 — Logout on the top bar with two boxes typed asks first (his D3413 138 A; drawn: round two 02, desktop)', () => {
  it('"Add a person" typed, Logout: the card, his words, the form named on its second line; still signed in, the form as typed', async () => {
    await app('hunter')
    await addPersonTwo()
    await barLogout()
    expect(cardWords(), 'the card at Logout').toEqual({ q: 'Discard what you typed?', sub: 'Add a person', buttons: ['Discard', 'Keep editing'] })
    expect(discardStanding()?.at?.id, 'hung from the Logout pressed (D3613, D1626)').toBe('logout')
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
  /* (re-pointed by his D3436, 8 Dec 26 — card 148 A: Logout asks the ONE "Discard what you typed?", the Input window named on
     its grey line with anything else half typed, never the window's own question first; until then G1-3 left it out) */
  it('a CHANGED Input window and "Add a person": ONE card naming both (his D3436); the window\'s own question never shown', async () => {
    await app('hunter')
    await inputChanged()
    await addPersonTwo()
    expect(INPEDIT, 'the premise: the Input window still open over Admin').toBeTruthy()
    expect(formsAtRisk().map(f => f.row.id), 'the premise: the Input window (its floating shape) and "Add a person" at risk').toEqual(['inputdlg', 'addperson'])
    await barLogout()
    const sub = cardWords()?.sub ?? ''
    expect(sub.split(' · ').length, `both named: ${sub}`).toBe(2)
    expect(sub.endsWith(' · Add a person'), `the window in front first: ${sub}`).toBe(true)
    expect(document.body.textContent, 'the window\'s own question never asked').not.toContain('This input has unsaved changes')
  })
  it('a CHANGED Input window alone: the card names it (his D3436); Discard closes it, then signed out', async () => {
    await app('hunter')
    await inputChanged()
    await barLogout()
    expect(cardWords()?.sub, 'the window named').toBeTruthy()
    expect(document.body.textContent, 'its own question never asked').not.toContain('This input has unsaved changes')
    await press(tid('discard-go'), 'Discard')
    expect(INPEDIT, 'the window closed').toBeNull()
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

/* ---- G1-3b: picture 03 — the Input window changed and "Add a holiday" half typed (his D3436; F5, F8) ---- */
/** on the Inputs page: the Input window with one change, then "Add a holiday" with two boxes (opened after it, so in front) */
async function pictureThree() {
  await OPEN.inputedit!.open()
  await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'one change' } }) })
  await settle()
  await OPEN.holiday!.open()
  await typeIn('[data-testid="hol-short"]', 'FD')
  expect(formsAtRisk().map(f => f.row.id), 'the premise: the window and the holiday form at risk').toEqual(['inputedit', 'holiday'])
}
const holidayOpen = () => !!tid('win-holiday')

describe('G1-3b — Logout with the Input window changed and "Add a holiday" half typed: ONE card (his D3436, picture 03)', () => {
  it('the card names both, the window in front first ("Add a holiday · …", F5); Keep editing: signed in, both as typed', async () => {
    await app('hunter')
    await pictureThree()
    await barLogout()
    const sub = cardWords()?.sub ?? ''
    expect(sub.startsWith('Add a holiday · '), `picture 03's order: ${sub}`).toBe(true)
    expect(document.body.textContent, 'the window\'s own question never asked').not.toContain('This input has unsaved changes')
    await press(tid('discard-stay'), 'Keep editing')
    expect(SESSION).toBeTruthy()
    expect(INPEDIT, 'the window as typed').toBeTruthy()
    expect(($('#inpEditRmk') as HTMLTextAreaElement).value).toBe('one change')
    expect(holidayOpen(), 'the holiday form as typed').toBe(true)
  })
  it('Discard with unsaved chart edits: the window AND the holiday form closed BEFORE the Tracker\'s question (F8 — his D3413 144 A, D3436), never under it', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await pictureThree()
    await barLogout()
    await press(tid('discard-go'), 'Discard')
    await untilTrackerAsks()
    expect(INPEDIT, 'the window closed before the question').toBeNull()
    expect($('[data-testid="win-inputedit"]'), 'not drawn over it').toBeNull()
    expect(holidayOpen(), 'the holiday form closed too').toBe(false)
  })
  it('Discard, then the Tracker\'s Stay: signed in on the Tracker, everything he discarded gone, nothing stored (ruled D3442, card 154\'s reading 11)', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await pictureThree()
    await barLogout()
    await press(tid('discard-go'), 'Discard')
    await untilTrackerAsks()
    await act(async () => { C.dlgClose(false); await Promise.resolve() })
    await settle()
    expect(SESSION, 'signed in').toBeTruthy()
    expect(CURPAGE).toBe('tracker')
    expect([INPEDIT, holidayOpen()], 'both gone').toEqual([null, false])
    expect(formsAtRisk()).toEqual([])
  })
  it('the ☰ Logout the same: the menu closed before the Tracker\'s question, the window and the holiday form gone', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await pictureThree()
    await menuLogout()
    expect((cardWords()?.sub ?? '').startsWith('Add a holiday · ')).toBe(true)
    await press(tid('discard-go'), 'Discard')
    await untilTrackerAsks()
    expect(DRAWER, 'the menu closed').toBe(false)
    expect([INPEDIT, holidayOpen()]).toEqual([null, false])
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
  /* (re-pointed by G1-3b — card 154 drew rows 1, 2 and 7, so the door now ASKS by default, Revision 3; a press not drawn yet
     carries 'undrawn' at its own call) */
  it('the store\'s page door within one squadron asks: "asked", the page unchanged, nothing thrown; a press marked \'undrawn\' goes on quietly', async () => {
    await app('hunter')
    await addPersonTwo()
    let r = ''
    await act(async () => { r = doorSetPage('inputs') })
    expect(r).toBe('asked')
    expect(CURPAGE).toBe('admin')
    await press(tid('discard-stay'), 'Keep editing')
    expect(() => { doorSetPage('inputs', { asks: 'undrawn' }) }).not.toThrow()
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

/* G1-FIX2 ITEM 10 — LOGOUT'S DISCARD CLOSES EVERY OPEN FORM, BELOW THE ASKING COUNT TOO (the second reads' Astra 4): his D3442
   reading 11 — at Logout, Discard then the Tracker's Stay leaves him signed in on the Tracker with what he discarded gone —
   and his D3413 144 A, "Discard closes every open form". Logout closed only the forms its card named, so a one-box form
   (here "Add a holiday" with only its name) stayed open after Stay. Only at Logout: an Undo still closes only what its step
   closes. */
describe('G1-fix2 item 10 — Logout\'s Discard closes every open form, a one-box one too (Astra 4)', () => {
  it('"Add a person" at two boxes and "Add a holiday" at one, unsaved chart edits; Logout, Discard: the one-box form closed before the Tracker\'s question, and still after Stay', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await OPEN.holiday!.open()
    expect(holidayOpen(), 'the premise: the holiday form open').toBe(true)
    expect(formsAtRisk().map(f => f.row.id), 'the premise: only "Add a person" asks').toEqual(['addperson'])
    await barLogout()
    expect(cardWords()?.sub, 'the card names the one that asks').toBe('Add a person')
    await press(tid('discard-go'), 'Discard')
    await untilTrackerAsks()
    expect(holidayOpen(), 'closed before the Tracker\'s question').toBe(false)
    await act(async () => { C.dlgClose(false); await Promise.resolve() })
    await settle()
    expect(SESSION, 'signed in').toBeTruthy()
    expect([holidayOpen(), addForm(), bandit()], 'every form gone, nothing added').toEqual([false, null, false])
  })
  it('PIN — Keep editing at Logout: both forms as they were', async () => {
    await app('hunter')
    await addPersonTwo()
    await OPEN.holiday!.open()
    await barLogout()
    await press(tid('discard-stay'), 'Keep editing')
    expect([holidayOpen(), addForm()]).toEqual([true, { cs: 'Bandit', ini: 'BK' }])
  })
})

/* THE TWO SIDES JOINED AT THE BRING-IN OF MAIN (11 Dec 26): the guard rail's "Discard what you typed?" (his D3413 138 A)
   and the hosting trial's document warning kept through sign-out (his D3459, D3469). The card comes FIRST: Keep editing
   is no sign-out at all — still signed in, the warning an ordinary note of his own, no reload held or owed for it. Only
   once Discard lets the sign-out go on does the warning's own flow run: it stays up on the sign-in screen for the person
   who signed out, the reload waiting for it; another person's press of Sign in takes it away at once and reloads. */
describe('JOIN — Logout with a half-filled form AND a document warning up: the Discard card first, then the warning’s wait (D3413, D3459, D3469)', () => {
  const WARN = 'Couldn’t save that document: scan.pdf and photo.pdf may be gone after a reload. Keep your own copies.'.replace('’', "'")
  const noteUp = () => { const el = document.getElementById('toastEl'); return el && el.style.opacity === '1' ? el.textContent || '' : '' }
  /* (a page of its own: the seam's reload replaces no page, so an earlier test's sign-out would still hold the gate) */
  beforeEach(() => { freshPageSeam() })
  afterEach(() => { clearToast(); freshPageSeam() })
  it('the card first; Keep editing: signed in, no reload, nothing of the warning’s wait; Discard: signed out, the warning kept and waited for; another person’s Sign in: gone at once, the reload', async () => {
    await app('hunter')
    await addPersonTwo()
    await act(async () => { toast(WARN, 'blocked') })
    expect(noteUp(), 'the premise: the document warning is up').toBe(WARN)
    await barLogout()
    expect(cardWords(), 'the card first').toEqual({ q: 'Discard what you typed?', sub: 'Add a person', buttons: ['Discard', 'Keep editing'] })
    expect(SESSION, 'nothing signed out while the card is up').toBeTruthy()
    expect([reloads, reloadHeldForNote()], 'no reload, none held for the note').toEqual([0, false])
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect(SESSION, 'Keep editing: still signed in').toBeTruthy()
    expect(addForm(), 'the form as typed').toEqual({ cs: 'Bandit', ini: 'BK' })
    expect([reloads, reloadHeldForNote()], 'no sign-out, so nothing of the warning’s wait').toEqual([0, false])
    expect(signInWaitsForReload('someone-else'), 'the sign-in gate holds nothing: nobody signed out on this page').toBe(false)
    expect(noteUp(), 'his own note, untouched').toBe(WARN)
    /* Logout again, Discard: the sign-out goes on, and only now the document warning's flow runs */
    await barLogout()
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(SESSION, 'signed out').toBeNull(), { timeout: 5000, interval: 5 })
    await vi.waitFor(() => expect(reloadHeldForNote(), 'the reload held for the warning to be read (D3459)').toBe(true), { timeout: 5000, interval: 5 })
    expect(noteUp(), 'the warning kept through sign-out, file names included (D3469)').toBe(WARN)
    expect(reloads, 'no reload while it is read').toBe(0)
    expect(bandit(), 'what he discarded: nothing stored').toBe(false)
    /* anyone else pressing Sign in: the warning goes at once and the page reloads (D3469) */
    await act(async () => { expect(signInWaitsForReload('someone-else'), 'nobody let in on this page').toBe(true) })
    expect(noteUp(), 'gone at his press').toBe('')
    expect(reloads, 'and the page reloads').toBe(1)
  })
})
