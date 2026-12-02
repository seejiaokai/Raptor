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
import { withThird, third, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountById, accountsLoad, levelIn, saveAccess, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso } from '../state/units'
import { HOOKS } from '../engine/hooks'
import { changedWhileOpenWords } from './useraccess-model'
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
