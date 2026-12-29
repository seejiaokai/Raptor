// @vitest-environment jsdom
/* ADMIN → USERS — THE FILTER, A MASTER ADMIN'S GROUPED LIST AND ADD A PERSON'S HOME SQUADRON (batch 1's second half §4
   items 1, 2, 7; his D2335, D2307 — one Filter button beside the search, tick groups, the lit count, "Showing 1 of 61 ·
   Clear"; D2306 — the Role tick "Plans 149"; D2270 — a master admin's squadrons grouped, each A to Z; D2321 — eight
   squadrons, a chip each; D322 — rows only hidden, never reordered; the drawings docs/mock/2026-11-22-msq-b1-screens/img/
   nfa–nfd, n1c0, f5c-p, b1-7).
   - One "Filter" button by the search opens a panel of tick chips: Seat (Pilots, WSOs, Personnel), CAT, Role (Member,
     Admin, "Plans <the page's squadron>", Master admin). The Squadron group a master admin had is retired (U3 — D2654
     E8), and with it D2270's grouped list and D2321's eight chips: every other squadron is a fold of its own now
     (msq-s2-u3-page.test.tsx).
   - Ticks in one group: any of them; groups: all of them. The button lit with its count, "Showing N of M · Clear" over
     the list; Clear (and the panel's "Clear all") take every tick off.
   - Add a person's "Home squadron": the squadrons he is an admin of, the page's own first; one squadron, no box — CHANGED
     by the guard rail's K2a (his D2729 Q1): no box for anyone; a new man joins the squadron in view (the last describe).
   Red first: before the change Admin → Users had no Filter button, no grouped list and no Home squadron box. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useMsqWorld, signInAs, worlds, PID, ACCT } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { saveAccess, accountOfPid, isAdminAccount } from '../state/accounts'
import { homeOn, todayIso } from '../state/units'
import { usersListOf } from './userslist-model'
import { PEOPLE, nameToId } from '../engine/people'
import { getState } from '../leavewar/state/store'
import { readForeign } from '../leavewar/state/foreign'
import { effectiveToday } from '../state/person-delete'
import { pickSquadron } from '../state/pick'
import { UNIT } from '../engine/unitview'
import { useVersion } from './useStore'

useMsqWorld()
afterEach(() => cleanup())

const P = (pid: string): any => (PEOPLE as any)[pid]
const count = (u: string) => usersListOf(u, todayIso(), '').count
/* the page redraws on the store's version, as AdminPage does around it */
function Live(p: { shown: boolean }) { useVersion(); return <UsersPanel shown={p.shown} /> }
function panel(shown = true) {
  const page = render(<Live shown={shown} />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...page.container.querySelectorAll<HTMLElement>(sel)]
  const btn = () => $('#accFilter') as HTMLButtonElement
  const openPanel = async () => { if (!$('#accFilterPanel')) await act(async () => { fireEvent.click(btn()) }) }
  const tick = async (k: string) => { await openPanel(); await act(async () => { fireEvent.click($(`#accFilterPanel [data-ftick="${k}"]`)!) }) }
  const chips = (g: string) => $$(`#accFilterPanel [data-fgroup="${g}"] .fchip`).map(c => c.textContent)
  const groups = () => $$('#accFilterPanel [data-fgroup]').map(g => g.dataset.fgroup)
  /* the roster rows shown, in order, across every group (the Archived fold is apart) */
  const rows = () => $$('[data-testid="acc-groups"] .acc-row').map(r => r.dataset.person!)
  const line = () => $('#accShowing')?.textContent ?? null
  return { $, $$, btn, openPanel, tick, chips, groups, rows, line }
}

describe('the Filter button and its panel (D2335, D2307 — pictures nfa, nfb, nfd)', () => {
  it('Hunter, 142\'s admin: one "Filter" button beside the search, unlit, no line; the panel has Seat, CAT and Role — no Squadron', async () => {
    signInAs('hunter')
    const p = panel()
    expect(p.btn().textContent).toBe('Filter')
    expect(p.btn().className).not.toContain('primary')
    expect(p.btn().getAttribute('aria-expanded')).toBe('false')
    expect(p.btn().closest('.od-findrow')?.querySelector('#accFind'), 'beside the search').not.toBeNull()
    expect(p.line()).toBeNull()
    await p.openPanel()
    expect(p.btn().getAttribute('aria-expanded')).toBe('true')
    expect(p.groups()).toEqual(['seat', 'cat', 'role'])
    expect(p.chips('seat')).toEqual(['Pilots', 'WSOs', 'Personnel'])
    expect(p.chips('role')).toEqual(['Member', 'Admin', 'Plans 142', 'Master admin'])
    expect(p.chips('cat').length, 'the CATs held on the list').toBeGreaterThan(3)
    expect(p.chips('cat').slice(0, 2)).toEqual(['IP', 'IW'])
  })
  it('Pilots and Admin ticked: "Filter · 2" lit, "Showing 1 of 61 · Clear", only Hunter; a tick reads "✓ Pilots"', async () => {
    signInAs('hunter')
    const p = panel()
    await p.tick('seat:Pilots')
    await p.tick('role:admin')
    expect(p.btn().textContent).toBe('Filter · 2')
    /* his D2401: the app's own "on" look (.fchip.on, the Logic filter's), never the primary button's */
    expect(p.btn().classList.contains('on')).toBe(true)
    expect(p.btn().className).not.toContain('primary')
    expect(p.chips('seat')).toEqual(['✓ Pilots', 'WSOs', 'Personnel'])
    expect(p.$('#accFilterPanel [data-ftick="seat:Pilots"]')!.getAttribute('aria-pressed')).toBe('true')
    expect(p.rows()).toEqual([PID.hunter])
    expect(p.line()).toBe(`Showing 1 of ${count('u142')} · Clear`)
  })
  it('several ticks in one group mean any of them; groups combine; the list stays A to Z (D322)', async () => {
    signInAs('hunter')
    const p = panel()
    const all = p.rows()
    await p.tick('seat:Pilots')
    const pilots = p.rows()
    expect(pilots.every(pid => P(pid).seat === 'FCP' && !P(pid).pers)).toBe(true)
    await p.tick('seat:WSOs')
    const both = p.rows()
    expect(both.length).toBeGreaterThan(pilots.length)
    expect(both.every(pid => !P(pid).pers && P(pid).seat !== 'GND')).toBe(true)
    expect(both, 'only hidden, in the same order').toEqual(all.filter(pid => both.includes(pid)))
    await p.tick('cat:IP')
    expect(p.rows().every(pid => P(pid).q === 'IP')).toBe(true)
    expect(p.rows().length).toBeGreaterThan(0)
    expect(p.btn().textContent).toBe('Filter · 3')
  })
  it('Member finds the members with a sign-in; Master admin finds Saber', async () => {
    signInAs('hunter')
    const p = panel()
    await p.tick('role:member')
    expect(p.rows()).toContain(PID.ranger)
    expect(p.rows().every(pid => { const a = accountOfPid(pid); return !!a && !a.master && !isAdminAccount(a) }), 'a sign-in, not an admin\'s').toBe(true)
    await p.tick('role:member'); await p.tick('role:master')
    expect(p.rows()).toEqual([PID.saber])
  })
  it('the line\'s Clear and the panel\'s "Clear all" take every tick off', async () => {
    signInAs('hunter')
    const p = panel()
    const all = p.rows()
    await p.tick('seat:Pilots'); await p.tick('role:admin')
    await act(async () => { fireEvent.click(p.$('#accFilterClear')!) })
    expect(p.btn().textContent).toBe('Filter')
    expect(p.rows()).toEqual(all)
    await p.tick('seat:Personnel')
    await act(async () => { fireEvent.keyDown(document, { key: 'Escape' }) })
    expect(p.$('#accFilterPanel')).toBeNull()
    await act(async () => { fireEvent.click(p.$('#accShowingClear')!) })
    expect(p.line()).toBeNull()
    expect(p.rows()).toEqual(all)
  })
  it('Escape closes the panel, the keys back on the button; a press outside closes it, the ticks kept', async () => {
    signInAs('hunter')
    const p = panel()
    p.btn().focus()
    await p.tick('seat:WSOs')
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect(p.$('#accFilterPanel')).toBeNull()
    expect(document.activeElement).toBe(p.btn())
    await p.openPanel()
    await act(async () => { fireEvent.pointerDown(document.body, { isPrimary: true }) })
    expect(p.$('#accFilterPanel')).toBeNull()
    expect(p.btn().textContent).toBe('Filter · 1')
  })
  /* (RE-POINTED BY NAME AT U5'S PASS B1 — the U5 brief's R3, his D2652 N3 e; Pass 0's D8: the Plan holders stand in "From
     other squadrons", People holding none, so the tick empties People and finds Hunter in the block; "Showing n of m"
     counts People alone — 149's own, no longer "+ 1" for its Plan holder: U3's lead 3, changed) */
  it('"Plans 149" on 149\'s list finds its Plan holders (R-O4): Kestrel\'s list, Hunter holding Plan of 149 — in "From other squadrons"; People "Showing 0 of <149\'s own>" (re-pointed at U5 B1)', async () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
    signInAs('kestrel')
    const p = panel()
    await p.openPanel()
    expect(p.chips('role')).toEqual(['Member', 'Admin', 'Plans 149', 'Master admin'])
    await p.tick('role:plans')
    expect([p.rows(), p.$$('#accOtherList .acc-row').map(r => r.dataset.person)]).toEqual([[], [PID.hunter]])
    expect(p.line(), 'of People\'s rows unfiltered: 149\'s own alone').toBe(`Showing 0 of ${count('u149')} · Clear`)
  })
})

/* U3 — D2654 E8: the Squadron ticks are retired, and with them a master admin's grouped list (D2270's grouping, D2321's
   eight chips). The describe "a master admin's Squadron group and the grouped list" is removed: every other squadron is
   now a fold of its own, tested in msq-s2-u3-page.test.tsx (V11–V15); its Seat-inside-a-group clause is V14 there. What
   stays here is that nobody — Hunter holding Plan of 149 as much as Saber — has a Squadron group. */
describe('no Squadron group in the Filter, for anyone (U3 — D2654 E8)', () => {
  it('Hunter, holding Plan of 149, is not a master admin: no Squadron group', async () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
    signInAs('hunter')
    const p = panel()
    await p.openPanel()
    expect(p.groups()).toEqual(['seat', 'cat', 'role'])
  })
  it('Saber, a master admin: no Squadron group either', async () => {
    signInAs('saber')
    const p = panel()
    await p.openPanel()
    expect(p.groups()).toEqual(['seat', 'cat', 'role'])
  })
})

/* (j), his D2396, re-pointed by U3 — D2654 E8, TURNED ROUND by his D3315 (5 Dec 26, stating D3293 whole: "it's a new
   page"): a pick used to take the Squadron ticks off; with those ticks retired the Seat, CAT and Role ticks and the search
   survived a pick (the builder's choice). Now every change of the squadron in view takes them all off, the squadron
   picked opening whole; the other ways it changes: msq-users-switch-clears.test.tsx. */
describe('a pick clears the ticks and the search (j), his D3315', () => {
  const pick = async (u: string) => { await act(async () => { await pickSquadron(u) }) }
  it('the Seat, CAT and Role ticks and the search go at a pick; the list is the squadron picked, whole', async () => {
    signInAs('saber')
    const p = panel()
    await p.openPanel()
    const firstCat = p.$('#accFilterPanel [data-fgroup="cat"] .fchip')!.dataset.ftick!
    await p.tick('seat:Pilots'); await p.tick(firstCat); await p.tick('role:member')
    await act(async () => { fireEvent.change(p.$('#accFind')!, { target: { value: 'a' } }) })
    expect(p.btn().textContent).toBe('Filter · 3')
    await pick('u149')
    expect(UNIT).toBe('u149')
    expect(p.btn().textContent, 'Seat, CAT and Role go').toBe('Filter')
    await p.openPanel()
    const on = (k: string) => p.$(`#accFilterPanel [data-ftick="${k}"]`)?.getAttribute('aria-pressed') ?? 'false'
    expect(on('seat:Pilots')).toBe('false'); expect(on('role:member')).toBe('false')
    expect(p.$$('#accFilterPanel .fchip[aria-pressed="true"]').length, 'no tick left').toBe(0)
    expect((p.$('#accFind') as HTMLInputElement).value, 'the search goes').toBe('')
    expect(p.line(), 'no Showing line').toBeNull()
    expect(p.rows().every(pid => homeOn(pid, todayIso()) === 'u149'), 'the page\'s own list is 149\'s').toBe(true)
    expect(p.rows().length, '149\'s whole list').toBe(count('u149'))
  })
})

/* (p), his D2396: Escape closes an opened row exactly as Cancel does: nothing saved, no question, the keys back on the row.
   An open Filter panel closes first. Red first: Escape did nothing on an opened row. */
describe('Escape on an opened row (p)', () => {
  const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) }) }
  const openRow = async (p: ReturnType<typeof panel>, pid: string) => {
    await act(async () => { fireEvent.click(p.$(`[data-person="${pid}"] .acc-tap`)!) })
    expect(p.$(`[data-person="${pid}"] .acc-edit`), 'the premise: his row is open').not.toBeNull()
  }
  it('with the keys in the sign-in box: the row closes, nothing saved, the keys back on his row', async () => {
    signInAs('saber')
    const p = panel()
    await openRow(p, PID.hunter)
    const was = accountOfPid(PID.hunter)!.name
    const box = p.$('#accEdName') as HTMLInputElement
    box.focus()
    await act(async () => { fireEvent.change(box, { target: { value: 'typed@mail' } }) })
    await esc()
    expect(p.$('.acc-edit'), 'the row closed').toBeNull()
    expect(accountOfPid(PID.hunter)!.name, 'nothing saved').toBe(was)
    expect(document.activeElement, 'the keys back on his row').toBe(p.$(`[data-person="${PID.hunter}"] .acc-tap`))
    await openRow(p, PID.hunter)
    expect((p.$('#accEdName') as HTMLInputElement).value, 'it opens on what is saved').toBe(was)
  })
  it('the Filter panel open over it closes first; the next Escape closes the row', async () => {
    signInAs('saber')
    const p = panel()
    await openRow(p, PID.hunter)
    await p.openPanel()
    await esc()
    expect(p.$('#accFilterPanel'), 'the Filter closed first').toBeNull()
    expect(p.$('.acc-edit'), 'the row still open').not.toBeNull()
    await esc()
    expect(p.$('.acc-edit'), 'then the row').toBeNull()
  })
  it('the Filter opened first and a row opened from the keys: the Filter still answers first', async () => {
    signInAs('saber')
    const p = panel()
    await p.openPanel()
    await openRow(p, PID.hunter)
    await esc()
    expect(p.$('#accFilterPanel'), 'the Filter closed first').toBeNull()
    expect(p.$('.acc-edit'), 'the row still open').not.toBeNull()
  })
  it('an armed Delete goes with it, as Cancel takes it', async () => {
    signInAs('saber')
    const p = panel()
    await openRow(p, PID.hunter)
    await act(async () => { fireEvent.click(p.$('#accEdDel')!) })
    expect(p.$('#accEdDelNote')).not.toBeNull()
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    await openRow(p, PID.hunter)
    expect(p.$('#accEdDelNote'), 'disarmed').toBeNull()
  })
  it('Users not on his screen: an opened row takes no Escape', async () => {
    signInAs('saber')
    const p = panel(false)
    await openRow(p, PID.hunter)
    await esc()
    expect(p.$('.acc-edit'), 'still open behind the page in view').not.toBeNull()
  })
})

/* CHANGED BY THE GUARD RAIL'S K2a (his D2729 Q1, 26 Nov 26 — over §4 item 7's box, picture b1-7): Add a person has no
   Home squadron box, on any page, for anyone; a new man joins the squadron in view. Each test below keeps its case — an
   admin of one squadron, a master admin, a Plan holder, an add on 142's page — and now asserts the new rule; the form is
   opened first by "+ Add a person" (the top row, D2652 N13 i). The three squadrons' cases: ui/msq-guard-g.test.tsx G4. */
describe('Add a person: no Home squadron box — a new man joins the squadron in view (D2729 Q1)', () => {
  const openAdd = async (p: ReturnType<typeof panel>) => { await act(async () => { fireEvent.click(p.$('#accAddOpen')!) }) }
  it('Hunter, an admin of 142 alone: no Home squadron box', async () => {
    signInAs('hunter')
    const p = panel()
    await openAdd(p)
    expect(p.$('#accAddBlock'), 'the form is open').not.toBeNull()
    expect(p.$('#accAddHome')).toBeNull()
  })
  it('Saber, an admin of every squadron: no Home squadron box; the form starts on Callsign/Name', async () => {
    signInAs('saber')
    const p = panel()
    await openAdd(p)
    expect(p.$('#accAddHome')).toBeNull()
    const labels = p.$$('#accAddBlock .mfield label').map(l => l.textContent)
    expect(labels).not.toContain('Home squadron')
    expect(labels[0]).toBe('Callsign/Name')
  })
  it('Saber, on 142\'s page, adds WASP: his home is 142, the squadron in view, his post-in in 142\'s war', async () => {
    signInAs('saber')
    const p = panel()
    await openAdd(p)
    await act(async () => { fireEvent.change(p.$('#accAddCs')!, { target: { value: 'WASP' } }) })
    await act(async () => { fireEvent.change(p.$('#accAddSeat')!, { target: { value: 'FCP' } }) })
    await act(async () => { fireEvent.change(p.$('#accAddCat')!, { target: { value: 'B' } }) })
    await act(async () => { fireEvent.change(p.$('#accAddName')!, { target: { value: 'wasp@mail' } }) })
    await act(async () => { fireEvent.click(p.$('#accAdd')!) })
    const pid = nameToId('WASP')!
    expect(pid, 'WASP made').toBeTruthy()
    expect(homeOn(pid, todayIso())).toBe('u142')
    expect((getState().people.find(x => x.id === pid) as any)?.from, 'his post-in in 142\'s war, loaded').toBe(effectiveToday())
    expect(readForeign(worlds.u149!, pid).post, 'nothing in 149\'s war').toBeFalsy()
    expect(p.$('#accAddHome'), 'the form, open again for the next man, still has no box').toBeNull()
  })
  it('Hunter holding Plan of 149: still no Home squadron box', async () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
    signInAs('hunter')
    const p = panel()
    await openAdd(p)
    expect(p.$('#accAddHome')).toBeNull()
  })
})
