// @vitest-environment jsdom
/* ADMIN → USERS SAYS WHERE A SAVE LEFT A SQUADRON NOBODY BUT A MASTER ADMIN CAN PLAN (state/planlost.ts), at every press of
   the page that can: the whole row's Save, the short row's, Suspend, Archive, Delete; and the presses that make or bring back
   an admin, which can let a posting run that was waiting — Save, Enable, Give sign-in, Give access, "+ Add a person", an
   archived man's Restore — and that posting ends the last Plan.
   Every test here holds his D4720 (28 Dec 26) — his ruling — ask him before changing: one press, one note, the receipt
   first, in amber. Asked of the app's REAL note and its real batch (ui/toast.ts), as the app boots them: the tests' stand-in
   only runs the function, so a receipt said twice would pass.
   The world: Wed 15 Jul 26; Saber — master admin, home 142; Hunter — 142's admin; Kestrel — 149's admin; Osprey — 149's
   member; and 150, which has no admin of its own. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useMsqWorld, signInAs, PID, ACCT } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { toast as uiToast, toastBatch, toastShowing, clearToast } from './toast'
import { accountByName, accountsLoad, ACCESS_REQS, addPersonAndAccount, levelIn, requestAccess, saveAccess, updateAccount, accountOfPid } from '../state/accounts'
import { addUnit, setGrant, todayIso, unitsLoad } from '../state/units'
import { pickSquadron } from '../state/pick'
import { notify, subscribe } from '../state/store'
import { archivePerson, postOut } from '../leavewar/sync'
import { PEOPLE } from '../engine/people'
import { rosterOf } from '../engine/roster'
import { HOOKS } from '../engine/hooks'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

useMsqWorld()
const keepBatch = HOOKS.toastBatch
let heard: ReturnType<typeof vi.fn>
beforeEach(() => { heard = vi.fn(uiToast as any); HOOKS.toast = heard as any; HOOKS.toastBatch = toastBatch })
afterEach(() => { cleanup(); HOOKS.toastBatch = keepBatch; clearToast() })

const LISTS = ':is([data-testid="acc-groups"], [data-testid="acc-others"], [data-testid="acc-folds"])'
const ASK = 'Only a master admin can plan 150 now. Ask one to make an admin of 150.'
const MAKE = 'Only a master admin can plan 150 now. Make an admin of 150 on its Admin → Users.'
const NP = { cs: 'Rex', ini: 'RX', seat: 'FCP', cat: 'C' }
const P = (pid: string): any => (PEOPLE as any)[pid]
const ok = (r: any) => { expect(r === null || r?.ok === true || r === true, 'SET-UP ' + JSON.stringify(r)).toBe(true); unitsLoad(); accountsLoad(); return r }
/* 150 made by Saber, its only Plan given to `holder` */
const make150 = (holder: string = ACCT.hunter): string => { signInAs('saber'); return ok(addUnit('150', 'p1', holder)).id }
/* Kestrel, 149's one admin able to sign in, holds the only Plan of 150, and his posting's day has come: it waits for another
   admin of 149 */
const waiting = (outcome: 'overseas' | 'delete' = 'overseas'): string => {
  const u = make150(ACCT.kestrel)
  rawEnter('u149'); ok(postOut(PID.kestrel, '2026-07-15', outcome)); act(() => { notify() }); rawEnter('u142')
  expect([P(PID.kestrel).archived || P(PID.kestrel).deleted || false, levelIn(ACCT.kestrel, u, todayIso())], 'SET-UP it waits').toEqual([false, 'admin'])
  return u
}
const ran = () => expect(!!P(PID.kestrel).archived, 'the posting ran').toBe(true)

function Live() { useVersion(); return <UsersPanel shown /> }
async function panel(unit?: string) {
  if (unit) await act(async () => { await pickSquadron(unit) })
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const rowOf = (pid: string) => $(`${LISTS} .acc-row[data-person="${pid}"]`)
  const press = async (sel: string) => { const b = $(sel); expect(b, `no ${sel}`).not.toBeNull(); await act(async () => { fireEvent.click(b!) }) }
  const set = async (sel: string, value: string) => { await act(async () => { fireEvent.change($(sel)!, { target: { value } }) }) }
  const open = async (pid: string) => { await act(async () => { fireEvent.click(rowOf(pid)!.querySelector('.acc-tap')!) }) }
  const line = async (u: string, v: 'none' | 'view' | 'plan') => {
    const n = $(`[data-testid="acc-sq"] .acc-sq-n[data-unit="${u}"]`)!
    await act(async () => { fireEvent.click((n.nextElementSibling as HTMLElement).querySelector(`[data-line="${v}"]`)!) })
  }
  /* the note that stands after a press, and that nothing else was put on the screen by it */
  const said = async (go: () => Promise<void>) => { clearToast(); await go(); const n = toastShowing(); return n && { msg: n.msg, kind: n.kind || 'plain' } }
  return { $, rowOf, press, set, open, line, said }
}
const warn = (msg: string) => ({ msg, kind: 'warn' })
const plain = (msg: string) => ({ msg, kind: 'plain' })

describe("the presses that end the last Plan themselves — Hunter, 150's only Plan holder", () => {
  it('Save, his line put to None by Saber: "Saved. …", telling a master admin how to make one', async () => {
    const u = make150(), p = await panel()
    await p.open(PID.hunter); await p.line(u, 'none')
    expect(await p.said(() => p.press('#accEdSave'))).toEqual(warn(`Saved. ${MAKE}`))
  })
  it('the short row\'s Save, on 150\'s own page', async () => {
    const u = make150(), p = await panel(u)
    await p.open(PID.hunter); await p.line(u, 'none')
    expect(await p.said(() => p.press('[data-short="1"] #accEdSave'))).toEqual(warn(`Saved. ${MAKE}`))
  })
  it('made a member by Ranger, 142\'s admin: "Saved. … Ask one …"', async () => {
    make150(); ok(updateAccount(ACCT.ranger, { role: 'admin' })); signInAs('ranger')
    const p = await panel()
    await p.open(PID.hunter); await p.set('#accEdRole', 'main')
    expect(await p.said(() => p.press('#accEdSave'))).toEqual(warn(`Saved. ${ASK}`))
  })
  it('Suspend: the receipt as today, a full stop, the same two sentences', async () => {
    make150(); const p = await panel()
    await p.open(PID.hunter)
    expect(await p.said(() => p.press('#accEdOnOff'))).toEqual(warn(`Hunter suspended. ${MAKE}`))
  })
  it('Archive', async () => {
    make150(); const p = await panel()
    await p.open(PID.hunter)
    const n = await p.said(() => p.press('#accEdArchive'))
    expect(n!.kind).toBe('warn')
    expect(n!.msg, 'its own receipt, once, then the two sentences').toMatch(/^Hunter archived[^.]*\. Only a master admin can plan 150 now\. Make an admin of 150 on its Admin → Users\.$/)
  })
  it('Delete', async () => {
    make150(); const p = await panel()
    await p.open(PID.hunter); await p.press('#accEdDel')
    expect(await p.said(() => p.press('#accEdDel'))).toEqual(warn(`Hunter deleted. ${MAKE}`))
  })
  it('a second Plan holder left: the plain receipt; his sign-in suspended: the note', async () => {
    const u = make150(); ok(setGrant(ACCT.kestrel, u, 'admin', PID.kestrel))
    const p = await panel()
    await p.open(PID.hunter); await p.line(u, 'none')
    expect(await p.said(() => p.press('#accEdSave'))).toEqual(plain('Saved'))
    cleanup()
    ok(setGrant(ACCT.hunter, u, 'admin', PID.hunter)); ok(updateAccount(ACCT.osprey, { role: 'admin' })); ok(updateAccount(ACCT.kestrel, { on: false }))
    const q = await panel()
    await q.open(PID.hunter); await q.line(u, 'none')
    expect(await q.said(() => q.press('#accEdSave'))).toEqual(warn(`Saved. ${MAKE}`))
  })
  it('made a master admin: he keeps full access of it, the plain receipt', async () => {
    make150(); const p = await panel()
    await p.open(PID.hunter); await p.set('#accEdRole', 'master')
    expect(await p.said(() => p.press('#accEdSave'))).toEqual(plain('Saved'))
  })
  it('a refused Save says only its refusal', async () => {
    make150(ACCT.kestrel); const p = await panel('u149')
    await p.open(PID.kestrel); await p.set('#accEdRole', 'main')
    expect(await p.said(() => p.press('#accEdSave'))).toEqual(warn("Kestrel is 149's last admin. Make another admin of 149 first."))
  })
})

describe('the presses that let a waiting posting run — Kestrel, the only Plan holder of 150, waiting for another admin of 149', () => {
  it('Save: Osprey made an admin', async () => {
    waiting(); const p = await panel('u149')
    await p.open(PID.osprey); await p.set('#accEdRole', 'admin')
    expect(await p.said(() => p.press('#accEdSave'))).toEqual(warn(`Saved. ${MAKE}`)); ran()
  })
  it('Enable: Osprey, an admin, switched back on', async () => {
    signInAs('saber'); ok(updateAccount(ACCT.osprey, { role: 'admin' })); ok(updateAccount(ACCT.osprey, { on: false }))
    waiting(); const p = await panel('u149')
    await p.open(PID.osprey)
    expect(await p.said(() => p.press('#accEdOnOff'))).toEqual(warn(`Osprey can sign in again. ${MAKE}`)); ran()
  })
  it('Give sign-in, as an admin', async () => {
    waiting()
    const pid = rosterOf('u149', todayIso()).find(id => P(id) && !P(id).special && !P(id).archived && !P(id).deleted && !accountOfPid(id))!
    const p = await panel('u149')
    await p.open(pid); await p.set('#accGiveName', 'new@mail'); await p.set('#accGiveRole', 'admin')
    expect(await p.said(() => p.press('#accGive'))).toEqual(warn(`${P(pid).cs} can sign in now. ${MAKE}`)); ran()
  })
  it('"+ Add a person", with a sign-in as an admin', async () => {
    waiting(); const p = await panel('u149')
    await p.press('#accAddOpen')
    await p.set('#accAddCs', 'Rex'); await p.set('#accAddSeat', 'FCP'); await p.set('#accAddCat', 'C')
    await p.set('#accAddName', 'rex@mail'); await p.set('#accAddRole', 'admin')
    expect(await p.said(() => p.press('#accAdd'))).toEqual(warn(`Rex added — rex@mail can sign in now. ${MAKE}`)); ran()
  })
  it('Give access, a waiting request answered as an admin', async () => {
    waiting()
    signInAs('rex@mail'); expect(requestAccess(NP, 'u149')).toBeNull(); signInAs('saber')
    const r = ACCESS_REQS.find(x => x.name === 'rex@mail')!
    const p = await panel('u149')
    await p.press(`[data-approve="${r.id}"]`)
    await p.set('#apvRole', 'admin')
    expect(await p.said(() => p.press('#apvGo'))).toEqual(warn(`Rex added — rex@mail can sign in now. ${MAKE}`)); ran()
  })
  it("an archived man's Restore, which says its own receipt", async () => {
    signInAs('saber'); expect(addPersonAndAccount('rex', NP, 'admin', undefined, 'u149')).toBeNull(); accountsLoad()
    const pid = String(accountByName('rex')!.pid)
    expect(archivePerson(pid).bad).toBeNull()
    waiting(); const p = await panel('u149')
    await act(async () => { fireEvent.click(document.querySelector('#accArchToggle')!) })
    await act(async () => { fireEvent.click(document.querySelector(`.acc-row[data-person="${pid}"] .acc-tap`)!) })
    expect(await p.said(() => p.press('#accArRestore'))).toEqual(warn(`Rex restored — he can sign in, and he'll be asked to check his quals and CAT. ${MAKE}`)); ran()
  })
  it('a note the posting itself raises is still said, after this one: Kestrel makes Osprey an admin and is deleted by his own posting', async () => {
    waiting('delete'); signInAs('kestrel')
    const p = await panel()
    await p.open(PID.osprey); await p.set('#accEdRole', 'admin')
    expect(await p.said(() => p.press('#accEdSave'))).toEqual(warn(`Saved. ${ASK} · You have been deleted by your posting out — please sign out`))
    expect(P(PID.kestrel).deleted).toBe(true)
  })
})

describe('the page is drawn first, its notes held meanwhile', () => {
  it('a note another part raises as the page is drawn follows the receipt, as it always did', async () => {
    signInAs('saber'); const p = await panel()
    await p.open(PID.ranger); await p.set('#accEdRole', 'admin')
    const off = subscribe(() => { off(); HOOKS.toast('Raised as it was drawn', 'warn') })
    expect(await p.said(() => p.press('#accEdSave'))).toEqual(warn('Saved · Raised as it was drawn'))
  })
  it("a drawing that throws never leaves the app's notes held", async () => {
    signInAs('saber'); const p = await panel()
    await p.open(PID.ranger); await p.set('#accEdRole', 'admin')
    const off = subscribe(() => { off(); throw new Error('drawn wrong') })
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    const stop = (e: ErrorEvent) => { e.preventDefault() }
    window.addEventListener('error', stop)
    try { await p.press('#accEdSave') } catch { /* the test's own throw */ } finally { off(); window.removeEventListener('error', stop); quiet.mockRestore() }
    expect(HOOKS.toast, 'the notes put back').toBe(heard)
    HOOKS.toast('Heard'); expect(toastShowing()?.msg).toBe('Heard')
  })
})
