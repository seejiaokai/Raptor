// @vitest-environment jsdom
/* U6 — HIS D3101 (2 Dec 26, card 66 as recommended; the security reader's N1 of U5), A FAULT, BUILT RED FIRST: a Save on a
   person's row on Admin → Users stops, with the same note — "<callsign>'s row changed while it was open, so nothing was
   saved. Open it again." — whenever another admin changed that man while the row was open, whatever else was pressed
   meanwhile (opening a fold such as "▸ 150" included). One admin never quietly undoes another's change to the same man.
   Pass 0's proof (docs/mock/2026-12-03-msq-s2-u6-pass0/d3101-proof.test.tsx.txt), made the test. The hole was the short
   row's: it held no copy of what it showed, so where any redraw came between another admin's change and the Save (a fold
   opened, a search typed and cleared), the page carried the row to where he now stood (U5's R8) and its Save wrote the
   pick over the other admin's change. Only the control (nothing redrawn) was refused, by U5's R8a. The whole row keeps a
   copy and compares it on every draw: the same steps close it with the note on the redraw (pinned below). */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, third, signInAs, mem, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { ACCOUNT_PFX, accessFactsOf, accountById, accountByName, accountOfPid, accountsLoad, addAccount, levelIn, saveAccess, sessionFor, signIn, updateAccount } from '../state/accounts'
import { deletePerson } from '../state/person-delete'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso } from '../state/units'
import { HOOKS } from '../engine/hooks'
import { notify } from '../state/store'
import { commandStream } from '../command'
import { globalUndo, globalRedo } from '../undo/timeline'
import { changedWhileOpenWords, accessMark, accessChangedSince } from './useraccess-model'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
function Live() { useVersion(); return <UsersPanel shown /> }
type Between = 'fold150' | 'search' | 'none'
function page() {
  const p = render(<Live />)
  const $ = (s: string) => p.container.querySelector(s) as HTMLElement | null
  const press = async (el: Element | null) => { await act(async () => { fireEvent.click(el!) }) }
  const between = async (redraw: Between) => {
    if (redraw === 'fold150') await press($(`[data-testid="acc-folds"] [data-fold="${third.u150}"]`))
    if (redraw === 'search') {
      await act(async () => { fireEvent.change($('#accFind')!, { target: { value: 'Hun' } }) })
      await act(async () => { fireEvent.change($('#accFind')!, { target: { value: '' } }) })
    }
  }
  return { $, press, between }
}
/* the short row: Kestrel, 149's admin, opens Hunter (142's) under "▾ 142" and picks View; Saber ends Hunter's Plan of 149
   unseen; then something is pressed between, or nothing; then Save */
async function hunterShort(redraw: Between, other: () => string | null = () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } })) {
  signInAs('kestrel')
  const p = page()
  await p.press(p.$('[data-testid="acc-folds"] [data-fold="u142"]'))
  await p.press(p.$(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.hunter}"]`)!.querySelector('.acc-tap'))
  await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
  expect(as('saber', other), 'setup: Saber changes Hunter, unseen').toBeNull(); reload()
  await p.between(redraw)
  expect(!!p.$('.acc-edit[data-short="1"]'), 'the premise: the short row still open after what was pressed between').toBe(true)
  vi.mocked(HOOKS.toast).mockClear()
  await p.press(p.$('#accEdSave'))
  reload()
  return { held: levelIn(ACCT.hunter, 'u149', todayIso()) ?? 'none', note: notes('Hunter'), open: !!p.$('.acc-edit') }
}
describe('D3101: a Save on the short row after another admin changed the man stops with the note, whatever was pressed between', () => {
  it('Hunter under "▾ 142", View picked; Saber ends his Plan of 149 unseen; Kestrel opens "▸ 150"; Save — nothing written, the note', async () => {
    expect(await hunterShort('fold150')).toEqual({ held: 'none', note: 1, open: false })
  })
  it('the same with a search typed ("Hun") and cleared between', async () => {
    expect(await hunterShort('search')).toEqual({ held: 'none', note: 1, open: false })
  })
  it('pin: nothing pressed between — refused (U5\'s R8a)', async () => {
    expect(await hunterShort('none')).toEqual({ held: 'none', note: 1, open: false })
  })
  /* the same hole by another change than his Plan of 149: Saber, 142's master admin, makes Hunter a master admin unseen —
     the short row's pick can no longer be sent (pickCannotGo) and the row closes on the redraw; and Saber lowers his Plan
     of 149 to View, the very line Kestrel picked — the pick let go as equal (pickNowHeld), Save sends nothing — each with
     "▸ 150" opened between: never written over, always the note */
  it('Saber lowers his Plan of 149 to View, the line Kestrel picked; "▸ 150" opened; Save — nothing written, the note', async () => {
    expect(await hunterShort('fold150', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } }))).toEqual({ held: 'view', note: 1, open: false })
  })
  it('Saber gives Hunter Plan of 150 (another squadron\'s line, not shown on this short row); "▸ 150" opened; Save — nothing written, the note', async () => {
    const r = await hunterShort('fold150', () => saveAccess(ACCT.hunter, { grants: { [third.u150]: 'plan' } }))
    expect({ ...r, of150: levelIn(ACCT.hunter, third.u150, todayIso()) }).toEqual({ held: 'admin', note: 1, open: false, of150: 'admin' })
  })
})

/* THE WHOLE ROW, REACHED THE SAME WAY — pinned, not changed: Kestrel opens Osprey's (149's own) row and types a new sign-in
   name; Saber gives Osprey View of 142 unseen; "▸ 150" opened between. The whole row keeps its copy and the redraw closes
   it with the note: nothing he typed is written over Saber's change. */
describe('pin: the whole row, the same steps — closed by the redraw with the note, nothing written', () => {
  it('Osprey\'s row, a new sign-in name typed; Saber gives him View of 142 unseen; "▸ 150" opened — the row closed, the note, the name as it was', async () => {
    signInAs('kestrel')
    const p = page()
    const before = accountById(ACCT.osprey)!.name
    await p.press(p.$(`[data-testid="acc-groups"] .acc-row[data-person="${PID.osprey}"]`)!.querySelector('.acc-tap'))
    await act(async () => { fireEvent.change(p.$('#accEdName')!, { target: { value: 'osprey.new@mail' } }) })
    expect(as('saber', () => saveAccess(ACCT.osprey, { grants: { u142: 'view' } })), 'setup: Saber gives Osprey View of 142').toBeNull(); reload()
    vi.mocked(HOOKS.toast).mockClear()
    await p.between('fold150')
    if (p.$('#accEdSave')) await p.press(p.$('#accEdSave'))
    reload()
    expect({ name: accountById(ACCT.osprey)!.name, note: notes('Osprey'), open: !!p.$('.acc-edit') }).toEqual({ name: before, note: 1, open: false })
  })
})

/* ---- FIX ROUND 3 (the four reads of fix round 1's code — Astra 1, Astra 2 and the security reader's R-1; reproduced red
   in msq-s2-u6-repro.test.tsx on 8640e2e08 and moved here with their fix) ---- */
function usersPage() {
  const r = render(<Live />)
  const $ = (s: string) => r.container.querySelector<HTMLElement>(s)
  const press = async (s: string) => {
    const b = $(s)
    expect(b, `the control is drawn: ${s}`).not.toBeNull()
    await act(async () => { fireEvent.click(b!) })
  }
  return { $, press }
}
type Surface = 'fold' | 'block' | 'view'
async function openShort(p: ReturnType<typeof usersPage>, surface: Surface): Promise<'hunter' | 'ranger'> {
  const who = surface === 'view' ? 'ranger' : 'hunter'
  let list: string
  if (surface === 'fold') { await p.press('[data-testid="acc-folds"] [data-fold="u142"]'); list = '[data-testid="acc-folds"] .acc-list[data-unit="u142"]' }
  else if (surface === 'view') { await p.press('#accViewToggle'); list = '#accViewList' }
  else list = '#accOtherList'
  await p.press(`${list} [data-person="${PID[who]}"] .acc-tap`)
  expect(p.$('.acc-edit[data-short="1"]'), 'the premise: the short row open').not.toBeNull()
  return who
}
/* two writes by another admin (or two steps of the admin's own), landed before the page draws again */
const unseen = async (...writes: Array<() => void>) => { await act(async () => { for (const w of writes) { w(); reload() } notify() }) }

/* ASTRA 1 — THE SIGN-IN'S NAME IS PART OF HIS SIGN-IN: the short row's hold left it out, so the Save wrote the pick with
   no note, or — no pick made — closed the row without a word. His own name, callsign and seat stay out (reading 2). */
describe('Astra 1 — another admin renames the man\'s sign-in while his short row is open; Save must stop with the note (D3101)', () => {
  const cases = (['fold', 'block', 'view'] as const).flatMap(surface => [false, true].map(picked => ({ surface, picked })))
  it.each(cases)('$surface, a pick made: $picked — Saber renames his sign-in, "▸ 150" opened, Save: nothing written, the note once, the row closed', async ({ surface, picked }) => {
    signInAs('kestrel')
    const p = usersPage()
    const who = await openShort(p, surface)
    const cs = who === 'hunter' ? 'Hunter' : 'Ranger'
    const before = levelIn(ACCT[who], 'u149', todayIso())
    if (picked) await p.press(`.acc-edit[data-short="1"] [data-line="${who === 'hunter' ? 'view' : 'none'}"]`)
    const newName = `${who}.changed@mail`
    expect(as('saber', () => updateAccount(ACCT[who], { name: newName })), 'setup: Saber renames him, unseen').toBeNull()
    reload()
    await p.press(`[data-testid="acc-folds"] [data-fold="${third.u150}"]`)
    expect(p.$('.acc-edit[data-short="1"]'), 'the premise: still open after the fold').not.toBeNull()
    vi.mocked(HOOKS.toast).mockClear()
    const c0 = commandStream().length
    await p.press('#accEdSave')
    reload()
    expect({ name: accountById(ACCT[who])!.name, access: levelIn(ACCT[who], 'u149', todayIso()), notes: notes(cs), open: !!p.$('.acc-edit'), commands: commandStream().length - c0 })
      .toEqual({ name: newName, access: before, notes: 1, open: false, commands: 0 })
  })
})

/* ASTRA 2 / THE SECURITY READER'S R-1 — A CHANGE PUT BACK IS STILL A CHANGE: the Save compared what he held with what he
   held at the opening, so Plan → none → Plan left no trace and the View pick was written over the restored Plan. The
   Plan given back is a NEW line (ended and made again), so only a count of the changes shows it. */
describe('Astra 2 / security R-1 — his access changed and changed back while the short row is open; Save must stop (D3101 read word for word)', () => {
  it.each(['another admin', 'Undo then Redo (the builder\'s own-Undo reading)'] as const)('%s: Plan → none → Plan, Kestrel\'s View pick then Save — nothing written, the note', async route => {
    signInAs('kestrel')
    const undoRoute = route !== 'another admin'
    if (undoRoute) {
      expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); reload()
      expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull(); reload()
    }
    const p = usersPage()
    await openShort(p, 'fold')
    await p.press('.acc-edit[data-short="1"] [data-line="view"]')
    await act(async () => {
      if (!undoRoute) expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull()
      else expect(globalUndo().ok).toBe(true)
      reload(); notify()
    })
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'the premise: his Plan gone').toBeNull()
    expect(p.$('.acc-edit[data-short="1"]'), 'the premise: still open').not.toBeNull()
    await act(async () => {
      if (!undoRoute) expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'plan' } }))).toBeNull()
      else expect(globalRedo().ok).toBe(true)
      reload(); notify()
    })
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'the premise: his Plan back').toBe('admin')
    expect(p.$('.acc-edit [data-line="view"]')?.getAttribute('aria-pressed'), 'the premise: View still picked').toBe('true')
    vi.mocked(HOOKS.toast).mockClear()
    const c0 = commandStream().length
    await p.press('#accEdSave')
    reload()
    expect({ access: levelIn(ACCT.hunter, 'u149', todayIso()), notes: notes('Hunter'), open: !!p.$('.acc-edit'), commands: commandStream().length - c0 })
      .toEqual({ access: 'admin', notes: 1, open: false, commands: 0 })
  })
  it('his sign-in renamed and named back as it was, a pick made — nothing written, the note', async () => {
    signInAs('kestrel')
    const p = usersPage()
    await openShort(p, 'fold')
    await p.press('.acc-edit[data-short="1"] [data-line="view"]')
    const name = accountById(ACCT.hunter)!.name
    await unseen(
      () => expect(as('saber', () => updateAccount(ACCT.hunter, { name: 'hunter.other@mail' }))).toBeNull(),
      () => expect(as('saber', () => updateAccount(ACCT.hunter, { name }))).toBeNull())
    expect({ name: accountById(ACCT.hunter)!.name, open: !!p.$('.acc-edit[data-short="1"]') }, 'the premise: named as before, the row open').toEqual({ name, open: true })
    vi.mocked(HOOKS.toast).mockClear()
    await p.press('#accEdSave')
    reload()
    expect({ access: levelIn(ACCT.hunter, 'u149', todayIso()), notes: notes('Hunter'), open: !!p.$('.acc-edit') }).toEqual({ access: 'admin', notes: 1, open: false })
  })
  /* the baseline is taken afresh only at a fresh opening: after the refusal he opens the row again and his Save goes */
  it('opened again after the refusal: the same pick, Save — written', async () => {
    signInAs('kestrel')
    const p = usersPage()
    await openShort(p, 'fold')
    await p.press('.acc-edit[data-short="1"] [data-line="view"]')
    await unseen(
      () => expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull(),
      () => expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'plan' } }))).toBeNull())
    await p.press('#accEdSave')
    expect(p.$('.acc-edit'), 'refused and closed').toBeNull()
    await p.press(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] [data-person="${PID.hunter}"] .acc-tap`)
    await p.press('.acc-edit[data-short="1"] [data-line="view"]')
    vi.mocked(HOOKS.toast).mockClear()
    await p.press('#accEdSave')
    reload()
    expect({ access: levelIn(ACCT.hunter, 'u149', todayIso()), notes: notes('Hunter'), open: !!p.$('.acc-edit') }).toEqual({ access: 'view', notes: 0, open: false })
  })
  /* pin, the other way: the count is of THIS man's access only — another man's changed and put back stops nothing */
  it('pin: Ranger\'s View of 149 taken and given back meanwhile — Hunter\'s Save goes through, no note', async () => {
    signInAs('kestrel')
    const p = usersPage()
    await openShort(p, 'fold')
    await p.press('.acc-edit[data-short="1"] [data-line="view"]')
    const ranger = levelIn(ACCT.ranger, 'u149', todayIso())
    expect(ranger, 'the premise: Ranger holds View of 149').toBe('view')
    await unseen(
      () => expect(saveAccess(ACCT.ranger, { grants: { u149: 'none' } })).toBeNull(),
      () => expect(saveAccess(ACCT.ranger, { grants: { u149: 'view' } })).toBeNull())
    expect(p.$('.acc-edit[data-short="1"]'), 'the premise: still open').not.toBeNull()
    vi.mocked(HOOKS.toast).mockClear()
    await p.press('#accEdSave')
    reload()
    expect({ access: levelIn(ACCT.hunter, 'u149', todayIso()), notes: notes('Hunter'), open: !!p.$('.acc-edit') }).toEqual({ access: 'view', notes: 0, open: false })
  })
})

/* ONE RULE FOR BOTH ROWS — THE WHOLE ROW HAD THE SAME HOLE, NARROWER: its copy is compared on every draw, so a change
   put back is caught only where a draw came between the two. Both landed before the next draw, the copy read equal and
   its Save wrote. Now the whole and the archived row ask the same count wherever they are judged. */
describe('the whole row: his access changed and put back before the page drew again — closed with the note, nothing written', () => {
  it('Osprey\'s row, a new sign-in name typed; Saber gives him View of 142 and takes it back, one draw; Save — the name as it was, the note', async () => {
    signInAs('kestrel')
    const p = usersPage()
    const before = accountById(ACCT.osprey)!.name
    await p.press(`[data-testid="acc-groups"] [data-person="${PID.osprey}"] .acc-tap`)
    await act(async () => { fireEvent.change(p.$('#accEdName')!, { target: { value: 'osprey.new@mail' } }) })
    vi.mocked(HOOKS.toast).mockClear()
    await unseen(
      () => expect(as('saber', () => saveAccess(ACCT.osprey, { grants: { u142: 'view' } }))).toBeNull(),
      () => expect(as('saber', () => saveAccess(ACCT.osprey, { grants: { u142: 'none' } }))).toBeNull())
    expect(levelIn(ACCT.osprey, 'u142', todayIso()), 'the premise: he holds nothing of 142, as when the row opened').toBeNull()
    if (p.$('#accEdSave')) await p.press('#accEdSave')
    reload()
    expect({ name: accountById(ACCT.osprey)!.name, notes: notes('Osprey'), open: !!p.$('.acc-edit') }).toEqual({ name: before, notes: 1, open: false })
  })
})

/* THE FIRST SAVE OF SIGN-INS ON A STORE THAT NEVER SAVED THEM IS NOT A CHANGE OF EVERY MAN'S ACCESS (U6 fix round 4 —
   the fresh Fable read's finding 1). Such a store — the demo as it first opens — holds no sign-in's row; its first
   write of any sign-in stores EVERY sign-in's row, each with nothing before it (state/accounts.ts writeAccounts), and
   round 3's count read "nothing → his row" as a change of each man: an open whole row closed with the note and lost
   what was typed, a short row's Save was refused, though nobody had changed that man. Round 3's own pin ("another man's
   changed and put back stops nothing") ran only in this file's world, whose set-up has already saved the sign-ins.
   `neverSaved()` puts the sign-ins back as on a store that never saved them: their rows taken out of the store, the
   seeded list loaded (so Mako, added by the set-up, has no sign-in here; nothing below reads him). */
function neverSaved() {
  for (const k of Object.keys(mem)) if (/(^|[^a-z])account:/.test(k)) delete mem[k]
  reload()
  expect(accountById(ACCT.mako), 'the premise: the seeded sign-ins alone — none stored').toBeUndefined()
  expect(accountById(ACCT.hunter), 'the premise: Hunter\'s seeded sign-in').toBeTruthy()
}
/* the premise of every case below: the write just made stored Hunter's row with nothing before it */
const hunterRowFirstSaved = (from: number): boolean =>
  commandStream().slice(from).flatMap(e => e.changes).some(c => c.id === ACCOUNT_PFX + ACCT.hunter && c.before == null && c.after != null)
describe('fix round 4, Fable 1 — the first save of sign-ins on a store that never saved them changes no other man\'s access', () => {
  it('the count: Hunter\'s mark taken; ANOTHER man\'s sign-in renamed, the store\'s first save — Hunter not changed', () => {
    neverSaved(); signInAs('saber')
    const mark = accessMark(PID.hunter), c0 = commandStream().length
    const hunter = JSON.stringify(accountById(ACCT.hunter))
    expect(updateAccount(ACCT.ranger, { name: 'ranger.new@mail' })).toBeNull(); reload()
    expect(hunterRowFirstSaved(c0), 'the premise: the first save wrote Hunter\'s row too, nothing before it').toBe(true)
    expect(JSON.stringify(accountById(ACCT.hunter)), 'the premise: nothing of Hunter\'s changed').toBe(hunter)
    expect(accessChangedSince(PID.hunter, mark)).toBe(false)
  })
  it('pin: the same once the sign-ins have been saved before — not changed', () => {
    signInAs('saber')
    const mark = accessMark(PID.hunter), c0 = commandStream().length
    expect(updateAccount(ACCT.ranger, { name: 'ranger.new@mail' })).toBeNull(); reload()
    expect(hunterRowFirstSaved(c0), 'the premise: Hunter\'s row not written at all').toBe(false)
    expect(accessChangedSince(PID.hunter, mark)).toBe(false)
  })
  it('pin: the first save IS his own change — Hunter\'s sign-in renamed on a never-saved store: changed', () => {
    neverSaved(); signInAs('saber')
    const mark = accessMark(PID.hunter), c0 = commandStream().length
    expect(updateAccount(ACCT.hunter, { name: 'hunter.other@mail' })).toBeNull(); reload()
    expect(hunterRowFirstSaved(c0), 'the premise: his row written with nothing before it').toBe(true)
    expect(accessChangedSince(PID.hunter, mark)).toBe(true)
  })
  it('pin: his sign-in turned off by the first save, and on again by the next — changed (a change put back still counts)', () => {
    neverSaved(); signInAs('saber')
    const mark = accessMark(PID.hunter)
    expect(updateAccount(ACCT.hunter, { on: false })).toBeNull(); reload()
    expect(updateAccount(ACCT.hunter, { on: true })).toBeNull(); reload()
    expect(accessChangedSince(PID.hunter, mark)).toBe(true)
  })
  it('pin: a sign-in newly made for a man who had none, the store\'s first save — changed', () => {
    neverSaved(); signInAs('saber')
    expect(accountOfPid(PID.mako), 'the premise: Mako has no sign-in on this store').toBeUndefined()
    const mark = accessMark(PID.mako)
    expect(mark.acct).toBeNull()
    expect(addAccount('mako.again@mail', PID.mako, 'main')).toBeNull(); reload()
    expect(accountOfPid(PID.mako), 'the premise: his sign-in made').toBeTruthy()
    expect(accessChangedSince(PID.mako, mark)).toBe(true)
  })
  it('the whole row: Saber has Hunter\'s row open, a new sign-in name typed; Kestrel renames OSPREY\'s sign-in (the first save); Save — Hunter\'s name saved, no note', async () => {
    neverSaved(); signInAs('saber')
    const p = usersPage()
    await p.press(`[data-testid="acc-groups"] [data-person="${PID.hunter}"] .acc-tap`)
    await act(async () => { fireEvent.change(p.$('#accEdName')!, { target: { value: 'hunter.new@mail' } }) })
    vi.mocked(HOOKS.toast).mockClear()
    const c0 = commandStream().length
    await unseen(() => expect(as('kestrel', () => updateAccount(ACCT.osprey, { name: 'osprey.new@mail' })), 'setup: Kestrel renames Osprey').toBeNull())
    expect(hunterRowFirstSaved(c0), 'the premise: the first save wrote Hunter\'s row too').toBe(true)
    const open = !!p.$('#accEdName')
    if (p.$('#accEdSave')) await p.press('#accEdSave')
    reload()
    expect({ open, name: accountById(ACCT.hunter)!.name, notes: notes('Hunter') }).toEqual({ open: true, name: 'hunter.new@mail', notes: 0 })
  })
  it('the short row: Kestrel has Hunter\'s short row open, View picked; Saber renames RANGER\'s sign-in (the first save); Save — written, no note', async () => {
    neverSaved(); signInAs('kestrel')
    const p = usersPage()
    await openShort(p, 'fold')
    await p.press('.acc-edit[data-short="1"] [data-line="view"]')
    const c0 = commandStream().length
    await unseen(() => expect(as('saber', () => updateAccount(ACCT.ranger, { name: 'ranger.new@mail' }))).toBeNull())
    expect(hunterRowFirstSaved(c0), 'the premise: the first save wrote Hunter\'s row too').toBe(true)
    expect(p.$('.acc-edit[data-short="1"]'), 'the premise: still open').not.toBeNull()
    vi.mocked(HOOKS.toast).mockClear()
    await p.press('#accEdSave')
    reload()
    expect({ access: levelIn(ACCT.hunter, 'u149', todayIso()), notes: notes('Hunter'), open: !!p.$('.acc-edit') }).toEqual({ access: 'view', notes: 0, open: false })
  })
  /* one admin alone, by the page's own controls: a row open, then "+ Add a person" with a sign-in (the row and the form
     stand together) */
  it.each([false, true])('one admin alone, sign-ins saved before: %s — Hunter\'s row open, a name typed; Bandit added with a sign-in; the row still open, its Save goes, no note', async saved => {
    if (!saved) neverSaved()
    signInAs('saber')
    const p = usersPage()
    const type = async (s: string, v: string) => { expect(p.$(s), s).not.toBeNull(); await act(async () => { fireEvent.change(p.$(s)!, { target: { value: v } }) }) }
    await p.press(`[data-testid="acc-groups"] [data-person="${PID.hunter}"] .acc-tap`)
    await type('#accEdName', 'hunter.new@mail')
    await p.press('#accAddOpen')
    expect(p.$('#accEdName'), 'the premise: the row still open beside the form').not.toBeNull()
    await type('#accAddCs', 'Bandit'); await type('#accAddSeat', 'FCP'); await type('#accAddCat', 'B')
    await type('#accAddName', 'bandit@mail')
    vi.mocked(HOOKS.toast).mockClear()
    const c0 = commandStream().length
    await p.press('#accAdd')
    reload()
    expect(accountByName('bandit@mail'), 'the premise: Bandit added with his sign-in').toBeTruthy()
    expect(hunterRowFirstSaved(c0), 'the premise: Hunter\'s row first saved by the add only on a never-saved store').toBe(!saved)
    const open = !!p.$('#accEdName'), said = notes('Hunter')
    if (p.$('#accEdSave')) await p.press('#accEdSave')
    reload()
    expect({ open, said, name: accountById(ACCT.hunter)!.name }).toEqual({ open: true, said: 0, name: 'hunter.new@mail' })
  })
})

/* THE UNDO OF THE STORE'S FIRST SAVE OF SIGN-INS IS NOT A CHANGE OF EVERY MAN EITHER — AND THE COUNT NO LONGER KEEPS A
   RULE OF ITS OWN (U6 fix round 5 — the narrow read of round 4: the fresh Fable's finding 1, the fresh Opus's finding 1,
   Astra's one finding; a fault come back). Round 4 taught the count the first save ("nothing → his row") and missed its
   mirror: the Undo of that save takes every sign-in's row out again ("his row → nothing"), the store reads as the seeded
   list once more, nothing of any man differs — and the count read every man as changed. The count had re-derived, row
   by row, a rule the store owns (no stored sign-in row means the seeded list). It now reads the sign-ins the store's own
   way (state/accounts.ts accountsReadFrom) before and after each command since the mark. The readers' proofs, made
   tests; each failed on round 4 for its stated reason, the Redo pin passed. Since 26 Dec 26 (redesign 2 of the refused Undo,
   undo-wire.ts asRead) that Undo puts back his own change alone (D148): the one man's row, the rest left stored as the app read them, so the premises
   say so; what each case claims is as it was. */
const storedSignIns = () => Object.keys(mem).filter(k => /(^|[^a-z])account:/.test(k) && mem[k] != null && mem[k] !== 'null').length
describe('fix round 5 — the Undo of the first save of sign-ins changes no other man\'s access', () => {
  it('Fable 1, the count: Hunter\'s mark; Kestrel renames OSPREY (the first save), then takes it back with Undo — Hunter not changed', () => {
    neverSaved(); signInAs('saber')
    const hunter = JSON.stringify(accountById(ACCT.hunter))
    const mark = accessMark(PID.hunter), c0 = commandStream().length
    as('kestrel', () => {
      expect(updateAccount(ACCT.osprey, { name: 'osprey.new@mail' })).toBeNull(); reload()
      expect(accessChangedSince(PID.hunter, mark), 'premise: round 4 — the first save itself is no change of Hunter').toBe(false)
      expect(globalUndo().ok, 'premise: Kestrel\'s Undo goes').toBe(true); reload()
    })
    const mine = commandStream().slice(c0).flatMap(e => e.changes).filter(c => c.id === ACCOUNT_PFX + ACCT.hunter)
    expect(mine.map(c => [c.before == null, c.after == null]), 'premise: his row written from nothing, and left alone by the Undo (undo-wire.ts asRead)').toEqual([[true, false]])
    expect(storedSignIns(), 'premise: the Undo put back Osprey alone — the sign-ins stay stored').toBeGreaterThan(0)
    expect(JSON.stringify(accountById(ACCT.hunter)), 'premise: nothing of Hunter\'s is different').toBe(hunter)
    expect(accessChangedSince(PID.hunter, mark)).toBe(false)
  })
  it('Fable 3 / Opus 1, the count: the first save (Osprey renamed) already made; Hunter\'s mark; that save undone — Hunter not changed', () => {
    neverSaved(); signInAs('saber')
    as('kestrel', () => { expect(updateAccount(ACCT.osprey, { name: 'osprey.new@mail' })).toBeNull(); reload() })
    const hunter = JSON.stringify(accountById(ACCT.hunter))
    const mark = accessMark(PID.hunter), c0 = commandStream().length
    as('kestrel', () => { expect(globalUndo().ok, 'premise: the Undo goes').toBe(true); reload() })
    expect(commandStream().length, 'premise: the Undo is recorded').toBeGreaterThan(c0)
    expect(JSON.stringify(accountById(ACCT.hunter)), 'premise: Hunter as he was').toBe(hunter)
    expect(accessChangedSince(PID.hunter, mark)).toBe(false)
  })
  /* Astra's proof (written in its report, not run there): Kestrel's row of Hunter, Saber's change of Osprey and Saber's
     Undo — the row opened before the first save, or after it */
  it.each(['before first save', 'after first save'] as const)('Astra, the count: Saber changes OSPREY (the first save) and undoes it; Hunter\'s row opened %s — Hunter not changed', opened => {
    neverSaved(); signInAs('kestrel')
    expect(storedSignIns(), 'premise: no sign-in stored').toBe(0)
    const hunter = JSON.stringify(accountById(ACCT.hunter))
    let mark = accessMark(PID.hunter)
    const start = commandStream().length
    expect(as('saber', () => updateAccount(ACCT.osprey, { name: 'osprey.other@mail' }))).toBeNull(); reload()
    expect(hunterRowFirstSaved(start), 'premise: the first save also wrote Hunter\'s unchanged sign-in').toBe(true)
    expect(JSON.stringify(accountById(ACCT.hunter))).toBe(hunter)
    if (opened === 'after first save') mark = accessMark(PID.hunter)
    expect(accessChangedSince(PID.hunter, mark)).toBe(false)
    const undoStart = commandStream().length
    const undone = as('saber', () => globalUndo())
    expect(undone.ok, JSON.stringify(undone)).toBe(true); reload()
    expect(storedSignIns(), 'premise: the sign-ins stay stored').toBeGreaterThan(0)
    expect(commandStream().slice(undoStart).flatMap(e => e.changes).some(c => c.id === ACCOUNT_PFX + ACCT.hunter && c.before != null && c.after == null), 'premise: the Undo leaves Hunter\'s stored copy alone').toBe(false)
    expect(JSON.stringify(accountById(ACCT.hunter)), 'premise: Hunter\'s sign-in never changed').toBe(hunter)
    expect(accessChangedSince(PID.hunter, mark), 'Kestrel\'s Save must not be refused for Osprey\'s change').toBe(false)
  })
  it('pin (passed on round 4): the first save, undone, the mark taken, redone — Hunter not changed', () => {
    neverSaved(); signInAs('saber')
    expect(updateAccount(ACCT.ranger, { name: 'ranger.new@mail' })).toBeNull(); reload()
    expect(globalUndo().ok).toBe(true); reload()
    const mark = accessMark(PID.hunter)
    expect(globalRedo().ok).toBe(true); reload()
    expect(accountById(ACCT.ranger)!.name).toBe('ranger.new@mail')
    expect(accessChangedSince(PID.hunter, mark)).toBe(false)
  })
  it('pin: on a never-saved store his OWN change undone still counts — Hunter renamed (the first save), then Undo: changed', () => {
    neverSaved(); signInAs('saber')
    const hunter = JSON.stringify(accountById(ACCT.hunter))
    const mark = accessMark(PID.hunter)
    expect(updateAccount(ACCT.hunter, { name: 'hunter.other@mail' })).toBeNull(); reload()
    expect(globalUndo().ok, 'premise: the Undo goes').toBe(true); reload()
    expect(storedSignIns(), 'premise: the sign-ins stay stored').toBeGreaterThan(0)
    expect(JSON.stringify(accountById(ACCT.hunter)), 'premise: Hunter exactly as he was').toBe(hunter)
    expect(accessChangedSince(PID.hunter, mark)).toBe(true)
  })
  it('pin: a real removal while other sign-ins stay stored still counts — Osprey deleted on a saved store: changed; Hunter: not', () => {
    signInAs('saber')
    const mark = accessMark(PID.osprey), other = accessMark(PID.hunter)
    expect(mark.acct).toBe(ACCT.osprey)
    expect(deletePerson(PID.osprey)).toBeNull(); reload()
    expect(accountOfPid(PID.osprey), 'premise: his sign-in gone').toBeUndefined()
    expect(storedSignIns(), 'premise: the others still stored').toBeGreaterThan(0)
    expect({ osprey: accessChangedSince(PID.osprey, mark), hunter: accessChangedSince(PID.hunter, other) }).toEqual({ osprey: true, hunter: false })
  })
  it('pin: a sign-in dropped by the store\'s FIRST save (no row of his ever written) counts too — Osprey: changed; Hunter: not', () => {
    neverSaved(); signInAs('saber')
    const mark = accessMark(PID.osprey), other = accessMark(PID.hunter)
    expect(deletePerson(PID.osprey)).toBeNull(); reload()
    expect(accountOfPid(PID.osprey), 'premise: his sign-in gone').toBeUndefined()
    expect(storedSignIns(), 'premise: the others stored by that save').toBeGreaterThan(0)
    expect({ osprey: accessChangedSince(PID.osprey, mark), hunter: accessChangedSince(PID.hunter, other) }).toEqual({ osprey: true, hunter: false })
  })
  it('Fable 1, the whole row: Saber has Hunter\'s row open, a name typed; Kestrel renames Osprey and undoes it — the row still open, its Save goes, no note', async () => {
    neverSaved(); signInAs('saber')
    const p = usersPage()
    await p.press(`[data-testid="acc-groups"] [data-person="${PID.hunter}"] .acc-tap`)
    await act(async () => { fireEvent.change(p.$('#accEdName')!, { target: { value: 'hunter.new@mail' } }) })
    vi.mocked(HOOKS.toast).mockClear()
    await unseen(
      () => expect(as('kestrel', () => updateAccount(ACCT.osprey, { name: 'osprey.new@mail' }))).toBeNull(),
      () => expect(as('kestrel', () => globalUndo()).ok, 'premise: Kestrel\'s Undo goes').toBe(true),
    )
    const open = !!p.$('#accEdName'), said = notes('Hunter')
    if (p.$('#accEdSave')) await p.press('#accEdSave')
    reload()
    expect({ open, said, name: accountById(ACCT.hunter)!.name }).toEqual({ open: true, said: 0, name: 'hunter.new@mail' })
  })
  it('Opus 1, the whole row: the first save (Kestrel renames Osprey) made BEFORE Saber opens Hunter\'s row and types; Kestrel undoes it; Save — Hunter\'s name saved, no note', async () => {
    neverSaved(); signInAs('saber')
    expect(as('kestrel', () => updateAccount(ACCT.osprey, { name: 'osprey.new@mail' })), 'setup: the first save').toBeNull(); reload()
    const p = usersPage()
    await p.press(`[data-testid="acc-groups"] [data-person="${PID.hunter}"] .acc-tap`)
    await act(async () => { fireEvent.change(p.$('#accEdName')!, { target: { value: 'hunter.new@mail' } }) })
    vi.mocked(HOOKS.toast).mockClear()
    await unseen(() => expect(as('kestrel', () => globalUndo()).ok, 'premise: Kestrel\'s Undo goes').toBe(true))
    expect(accountById(ACCT.osprey)!.name, 'premise: Osprey named as before').not.toBe('osprey.new@mail')
    const open = !!p.$('#accEdName')
    if (p.$('#accEdSave')) await p.press('#accEdSave')
    reload()
    expect({ open, name: accountById(ACCT.hunter)!.name, notes: notes('Hunter') }).toEqual({ open: true, name: 'hunter.new@mail', notes: 0 })
  })
  it('Opus 1b, the short row: Kestrel has Hunter\'s short row open, View picked; Saber undoes his own rename of Ranger (the store\'s first save); Save — written, no note', async () => {
    neverSaved(); signInAs('kestrel')
    expect(as('saber', () => updateAccount(ACCT.ranger, { name: 'ranger.new@mail' })), 'setup: the first save').toBeNull(); reload()
    const p = usersPage()
    await openShort(p, 'fold')
    await p.press('.acc-edit[data-short="1"] [data-line="view"]')
    await unseen(() => expect(as('saber', () => globalUndo()).ok, 'premise: Saber\'s Undo goes').toBe(true))
    expect(p.$('.acc-edit[data-short="1"]'), 'premise: still open').not.toBeNull()
    vi.mocked(HOOKS.toast).mockClear()
    await p.press('#accEdSave')
    reload()
    expect({ access: levelIn(ACCT.hunter, 'u149', todayIso()), notes: notes('Hunter') }).toEqual({ access: 'view', notes: 0 })
  })
})

/* WHAT DECIDES WHETHER HIS ADMIN ROLE HOLDS IS PART OF HIS ACCESS (fix round 5 — the security reader's lead). The day
   an admin role was recorded as given (`adminFrom`, read by units-model.ts adminRoleHolds) was left out of the facts
   the count compared, so a change of it put back would have gone unseen. The count now compares what the access readers
   read (state/accounts.ts accessFactsOf — the level reader's own account), never a hand-picked list. Asked of that
   reader itself, since no door changes that day alone. */
describe('fix round 5 — the count compares what the access readers read', () => {
  it('the day an admin role was given is in it; the moments and what he has read of his bell are not', () => {
    const base = { id: 'acx', name: 'x@mail', role: 'admin' as const, pid: PID.hunter, on: true, adminOf: 'u142', adminFrom: '2026-01-01' }
    const f = accessFactsOf({ ...base })
    expect(accessFactsOf({ ...base, adminFrom: '2026-06-01' }), 'the day the role was given').not.toBe(f)
    expect(accessFactsOf({ ...base, adminOf: 'u149' }), 'the squadron it was given in').not.toBe(f)
    expect(accessFactsOf({ ...base, pidFrom: '2026-06-01' }), 'the day of the link').not.toBe(f)
    expect(accessFactsOf({ ...base, name: 'y@mail' })).not.toBe(f)
    expect(accessFactsOf({ ...base, on: false })).not.toBe(f)
    expect(accessFactsOf({ ...base, master: true })).not.toBe(f)
    expect(accessFactsOf({ ...base, pid: PID.osprey })).not.toBe(f)
    expect(accessFactsOf({ ...base, adminAt: 5, createdAt: 9, seenFrom: { at: 1, lineId: 'l1' } }), 'the moments, his bell').toBe(f)
  })
})
