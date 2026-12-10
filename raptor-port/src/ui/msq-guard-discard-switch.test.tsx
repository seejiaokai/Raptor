// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-2b, PART (b) — "DISCARD WHAT YOU TYPED?" AT THE ☰ MENU'S SQUADRON ROW AND SWITCH LINE, THE NAME
   BADGE, "EDIT ON 142 →" AND THE INPUT WINDOW AT THE SWITCH (chat 323, the night of 8 Dec 26; the brief
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-2-brief.md, Revision 4a over 4 — items 3, 4, 5 — and its fresh Fable
   check …-g1-2b-brief-fable-check.md, F6, F7, F9, F10).

   His D3349: a pick and the switch to or from the member view are ways a form is lost — with two or more boxes filled or
   changed, "Discard what you typed?" first. Drawn and shown to him on card 154 (docs/mock/2026-12-08-g1-placements/): the ☰
   menu's squadron row (01, the phone), its switch line (02, the phone), the name badge (03, a desktop), "Edit on 142 →" (06 —
   the card only from another form of two boxes open on the page, never from the short row it sits in). His D3413 141 A: the
   Input window asks at one change; his D2384: a pick from the ☰ menu leaves the menu open; his D3442 (card 154's
   readings): Keep editing closes the menu the question came from (2).

   The world: three squadrons (withThird). Hunter is 142's admin with Plan of 149. Tests press as a person does. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, third, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { CURPAGE, setPage } from '../state/view'
import { isAdmin } from '../state/perms'
import { pickSquadron } from '../state/pick'
import { DRAWER, INPEDIT, setDrawer, setInpEdit } from './pops'
import { discardStanding } from './discard'
import { openAdminUsers } from './adminopen'
import {
  $, tid, app, press, settle, typeIn, doing, guardTeardown, openAddForm, topPick, goTracker, chartEdit, C, answeringSaver, note,
  phoneWidth,
} from '../test-support/msq-guard-testkit'
import { newInputSeed } from './inputedit'
import { keyPress, fileFor, storedAnywhere } from '../test-support/msq-guard-drops-kit'
import { GUARD_LEADS, GUARD_ENDINGS } from './guard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const card = () => tid('discard-card')
const cards = () => document.querySelectorAll('[data-testid="discard-card"]').length
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
const bandit = () => Object.values(PEOPLE).some((p: any) => p && p.cs === 'Bandit')
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
/** the ☰ menu opened by its button (his iPhone's width), as a person opens it */
async function burger() {
  phoneWidth()
  await press($('#burger'), 'the ☰ button')
  expect(DRAWER, 'the premise: the ☰ menu open').toBe(true)
}
/** the ☰ menu's squadron list opened by its button, then the row pressed (a tap: no keys moved) */
async function drawerRow(u: string) {
  await burger()
  await press($('#drawerSqnBtn'), 'the ☰ menu\'s squadron button')
  await press($(`#drawerSqnList .sqm-row[data-unit="${u}"]`), `the ☰ menu's row of ${u}`)
}
const drawerList = () => $('#drawerSqnList')

/* ================= the ☰ menu's squadron row (card 154, picture 01 — the phone) ================= */
describe('G1-2b (b) — the ☰ menu\'s squadron row asks first, inside the open menu (drawn: card 154, picture 01; F6)', () => {
  it('"Add a person" typed, 149 pressed in the ☰ menu\'s list: the card hangs from the row inside the list\'s wrapper; the list and the menu open under it; still 142', async () => {
    await app('hunter')
    await addPersonTwo()
    await drawerRow('u149')
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at, 'hung from the row pressed').toBe($('#drawerSqnList .sqm-row[data-unit="u149"]'))
    expect(card()?.closest('.drawer-sqn'), 'drawn inside the ☰ menu\'s squadron wrapper').not.toBeNull()
    expect([DRAWER, !!drawerList()], 'the menu and its list open').toEqual([true, true])
    expect(UNIT).toBe('u142')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('Keep editing: the list and the ☰ menu closed (ruled D3442, card 154\'s reading 2), still 142, the form as typed, the caret back', async () => {
    await app('hunter')
    await addPersonTwo()
    await drawerRow('u149')
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect([DRAWER, !!drawerList()]).toEqual([false, false])
    expect(UNIT).toBe('u142')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id).toBe('accAddIni')
    expect(bandit()).toBe(false)
  })
  it('Discard: 149 entered, the ☰ menu still open (his D2384), its list closed, the form gone', async () => {
    await app('hunter')
    await addPersonTwo()
    await drawerRow('u149')
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u149')
    expect([DRAWER, !!drawerList()]).toEqual([true, false])
    expect(addForm()).toBeNull()
    expect(bandit()).toBe(false)
  })
  it('a form at risk AND unsaved chart edits: this card first, inside the open menu; Discard — the menu closed before the Tracker\'s question stands', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await drawerRow('u149')
    expect(card()?.closest('.drawer-sqn'), 'this card first, inside the menu').not.toBeNull()
    expect(DRAWER).toBe(true)
    expect(C.dlg ?? null).toBeNull()
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(C.dlg?.msg).toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    expect(DRAWER, 'the menu closed, so the question is never under it').toBe(false)
  })
  it('pin: one box typed — no card, 149 entered, the menu open, as today', async () => {
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await drawerRow('u149')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u149')
    expect(DRAWER).toBe(true)
  })
  it('a save going at the press: no card while it waits; once it lands, the card', async () => {
    await app('hunter')
    await addPersonTwo()
    const s = answeringSaver()
    s.change()
    await drawerRow('u149')
    expect(card()).toBeNull()
    await s.answer(true)
    expect(cardSub()).toBe('Add a person')
    expect(UNIT).toBe('u142')
  })
  it('pin: "Not saved" — the Retry note, never the card; the menu closed (D2627 A16)', async () => {
    await app('hunter')
    await addPersonTwo()
    const s = answeringSaver()
    s.change()
    await drawerRow('u149')
    expect(card(), 'no card while the save is waited for').toBeNull()
    await s.answer(false)
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
    expect(note()).toBe(`Blocked: ${GUARD_LEADS.retry}, then ${GUARD_ENDINGS.pick('149')}`)
    expect(DRAWER).toBe(false)
  })
  it('a second row by the keys while the card stands in the ☰ menu: the first answered Keep editing; the second asked; Discard — 150', async () => {
    await app('hunter')
    await addPersonTwo()
    await drawerRow('u149')
    expect(card()).not.toBeNull()
    await keyPress($(`#drawerSqnList .sqm-row[data-unit="${third.u150}"]`), 'the ☰ menu\'s row of 150, by the keys')
    expect(cards()).toBe(1)
    await press(tid('discard-go'), 'Discard')
    expect(UNIT).toBe(third.u150)
  })
})

/* ================= the ☰ menu's switch line (card 154, picture 02 — the phone) ================= */
describe('G1-2b (b) — the ☰ menu\'s switch line asks first, the menu open under the card (drawn: card 154, picture 02; F7)', () => {
  it('"Add a person" typed, "Switch to the member view" pressed: the card hangs from it inside the menu; still the admin view', async () => {
    await app('hunter')
    await addPersonTwo()
    await burger()
    await press($('#drawerRole'), 'the ☰ menu\'s switch')
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at).toBe($('#drawerRole'))
    expect(card()?.closest('#drawer .drawer-panel')).not.toBeNull()
    expect(DRAWER, 'the menu open under it').toBe(true)
    expect(isAdmin()).toBe(true)
  })
  it('Keep editing: the menu closed, still the admin view, the form as typed', async () => {
    await app('hunter')
    await addPersonTwo()
    await burger()
    await press($('#drawerRole'), 'the ☰ menu\'s switch')
    await press(tid('discard-stay'), 'Keep editing')
    expect(DRAWER).toBe(false)
    expect(isAdmin()).toBe(true)
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('Discard: the member view, the menu closed, the form gone, nothing stored', async () => {
    await app('hunter')
    await addPersonTwo()
    await burger()
    await press($('#drawerRole'), 'the ☰ menu\'s switch')
    await press(tid('discard-go'), 'Discard')
    expect(isAdmin()).toBe(false)
    expect(DRAWER).toBe(false)
    expect(card()).toBeNull()
    expect(bandit()).toBe(false)
  })
  it('pin: nothing typed — the menu closes and the switch goes at once, as today', async () => {
    await app('hunter')
    await burger()
    await press($('#drawerRole'), 'the ☰ menu\'s switch')
    expect(card()).toBeNull()
    expect([isAdmin(), DRAWER]).toEqual([false, false])
  })
})

/* ================= the name badge (card 154, picture 03 — a desktop) ================= */
describe('G1-2b (b) — the name badge asks first (drawn: card 154, picture 03)', () => {
  it('"Add a person" typed, the badge pressed: the card hangs from the badge; Keep editing — the admin view, the form as typed', async () => {
    await app('hunter')
    await addPersonTwo()
    await deskPress($('#roleBadge'), 'the name badge')
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at).toBe($('#roleBadge'))
    await press(tid('discard-stay'), 'Keep editing')
    expect(isAdmin()).toBe(true)
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id).toBe('accAddIni')
  })
  it('Discard: the member view, the form gone, nothing stored, one card', async () => {
    await app('hunter')
    await addPersonTwo()
    await deskPress($('#roleBadge'), 'the name badge')
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(isAdmin()).toBe(false)
    expect(bandit()).toBe(false)
  })
  it('a save going at the press: no card while it waits; once it lands, the card', async () => {
    await app('hunter')
    await addPersonTwo()
    const s = answeringSaver()
    s.change()
    await deskPress($('#roleBadge'), 'the name badge')
    expect(card()).toBeNull()
    await s.answer(true)
    expect(cardSub()).toBe('Add a person')
    expect(isAdmin()).toBe(true)
  })
  it('pin: "Not saved" — the Retry note, never the card (D2594)', async () => {
    await app('hunter')
    await addPersonTwo()
    const s = answeringSaver()
    s.change()
    await deskPress($('#roleBadge'), 'the name badge')
    expect(card(), 'no card while the save is waited for').toBeNull()
    await s.answer(false)
    expect(card()).toBeNull()
    expect(isAdmin()).toBe(true)
    expect(note()).toBe(`Blocked: ${GUARD_LEADS.retry}, then ${GUARD_ENDINGS.toMember}`)
  })
  it('this question first, then the Tracker\'s: Discard, then Stay — still the admin view, the form whole', async () => {
    await app('hunter')
    await goTracker()
    await chartEdit()
    await addPersonTwo()
    await deskPress($('#roleBadge'), 'the name badge')
    expect(card()).not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    await vi.waitFor(() => expect(C.dlg?.msg).toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    await press($('#dlgCancel'), 'Stay')
    expect(isAdmin()).toBe(true)
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
})

/* ================= the Input window at the switch — one change (his D3413 141 A; Revision 4 item 4; F9) ================= */
describe('G1-2b (b) — the Input window at the switch asks at ONE change, both ways (item 4; F9)', () => {
  /** a new input's window, Remarks typed — one change */
  async function newInputTyped() {
    await doing(() => setPage('inputs'))
    await doing(() => { setInpEdit(newInputSeed('2026-07-15', '2026-07-15')) })
    expect(INPEDIT, 'the premise: the Input window open').toBeTruthy()
    await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'one change' } }) })
    await settle()
  }
  it('the badge with Remarks typed in a new input: the card names the window; Keep editing — the admin view, the window as typed', async () => {
    await app('hunter')
    await newInputTyped()
    await deskPress($('#roleBadge'), 'the name badge')
    expect(cardSub(), 'the window named').toMatch(/^New input/)
    await press(tid('discard-stay'), 'Keep editing')
    expect(isAdmin()).toBe(true)
    expect(($('#inpEditRmk') as HTMLTextAreaElement | null)?.value).toBe('one change')
  })
  it('…Discard: the member view, the window gone, nothing stored', async () => {
    await app('hunter')
    await newInputTyped()
    await deskPress($('#roleBadge'), 'the name badge')
    await press(tid('discard-go'), 'Discard')
    expect(isAdmin()).toBe(false)
    expect(INPEDIT).toBeFalsy()
    expect(INPUTS.some((r: any) => r.remarks === 'one change'), 'nothing stored').toBe(false)
    expect(storedAnywhere('one change')).toEqual([])
  })
  it('the other way: in the member view, his own input\'s window at one change, the badge back to the admin view: the card; Discard — the admin view, the window gone', async () => {
    await app('hunter')
    const mine = await fileFor(PID.hunter, 'LL', '2026-07-28')
    await deskPress($('#roleBadge'), 'the name badge')
    expect(isAdmin(), 'the premise: the member view').toBe(false)
    await doing(() => { setInpEdit(mine) })
    await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'one change' } }) })
    await settle()
    await deskPress($('#roleBadge'), 'the name badge')
    expect(card(), 'the card').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(isAdmin()).toBe(true)
    expect(INPEDIT).toBeFalsy()
  })
  it('the window\'s own "Close it and lose them?" standing, the badge pressed by the keys: one card, ours; Discard — the member view, no question left (F9 3)', async () => {
    await app('hunter')
    await newInputTyped()
    await press(tid('win-inputedit-x'), 'the window\'s ✕')
    expect(tid('inped-escask'), 'the premise: its own question standing').not.toBeNull()
    await keyPress($('#roleBadge'), 'the name badge, by the keys')
    expect(cards(), 'one card').toBe(1)
    await press(tid('discard-go'), 'Discard')
    expect(isAdmin()).toBe(false)
    expect(card()).toBeNull()
    expect(tid('inped-escask'), 'no question left').toBeNull()
  })
  it('pin (item 5): no press reaches the chip "Back to the admin view" — the switch closes the window first, so it is never held', async () => {
    await app('hunter')
    await newInputTyped()
    await deskPress($('#roleBadge'), 'the name badge')
    await press(tid('discard-go'), 'Discard')
    expect(isAdmin(), 'the member view').toBe(false)
    expect(INPEDIT, 'no window up — so it is never held by the member view').toBeFalsy()
    expect(tid('inped-rolechip'), 'no chip lifted').toBeNull()
  })
})

/* ================= "Edit on 142 →" (card 154, picture 06) ================= */
describe('G1-2b (b) — "Edit on 142 →" asks only for another form of two boxes on the page (drawn: card 154, picture 06)', () => {
  /** Hunter on 149's Admin → Users, Ranger's (142's member) short row open under "▸ 142" */
  async function ranger149() {
    await app('hunter')
    await topPick('u149')
    await doing(() => { openAdminUsers({}) })
    expect([UNIT, CURPAGE]).toEqual(['u149', 'admin'])
  }
  async function openRanger() {
    const head = $('#page-admin [data-testid="acc-folds"] [data-fold="u142"]')
    expect(head, 'the premise: "▸ 142" drawn').not.toBeNull()
    if (head!.getAttribute('aria-expanded') !== 'true') await press(head, '"▸ 142"')
    await press($(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.ranger}"] .acc-tap`), 'his row')
    expect($('#page-admin #accEdEditOn'), 'the premise: "Edit on 142 →"').not.toBeNull()
  }
  it('"Add a person" typed beside Ranger\'s short row, "Edit on 142 →" pressed: the card from the link naming "Add a person" (never his row); Keep editing — 149', async () => {
    await ranger149()
    await addPersonTwo()
    await openRanger()
    expect(addForm(), 'the premise: "Add a person" kept beside his row').toEqual({ cs: 'Bandit', ini: 'BK' })
    await deskPress($('#page-admin #accEdEditOn'), '"Edit on 142 →"')
    expect(cardSub()).toBe('Add a person')
    expect(discardStanding()?.at).toBe($('#page-admin #accEdEditOn'))
    await press(tid('discard-stay'), 'Keep editing')
    expect(UNIT).toBe('u149')
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('…Discard: 142, Ranger\'s whole row open, the form gone', async () => {
    await ranger149()
    await addPersonTwo()
    await openRanger()
    await deskPress($('#page-admin #accEdEditOn'), '"Edit on 142 →"')
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, CURPAGE]).toEqual(['u142', 'admin'])
    expect($(`#page-admin .acc-row[data-person="${PID.ranger}"]`)?.classList.contains('od-row-on'), 'his row open').toBe(true)
    expect(bandit()).toBe(false)
  })
  it('the short row\'s one choice changed and nothing else: no card — 142, his row open (the short row holds one box at most)', async () => {
    await ranger149()
    await openRanger()
    await press($('.acc-edit[data-short="1"] [data-line="view"]'), 'View')
    await deskPress($('#page-admin #accEdEditOn'), '"Edit on 142 →"')
    expect(card()).toBeNull()
    expect(UNIT).toBe('u142')
  })
  it('a pick called with no press named asks too (no press is unmarked by default any more — fail-safe)', async () => {
    await app('hunter')
    await addPersonTwo()
    await act(async () => { void pickSquadron('u149') })
    await settle()
    expect(cardSub()).toBe('Add a person')
    expect(UNIT).toBe('u142')
  })
})
