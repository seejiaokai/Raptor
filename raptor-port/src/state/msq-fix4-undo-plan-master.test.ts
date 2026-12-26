// @vitest-environment jsdom
/* A1 OF THE FIX READ (docs/superpowers/briefs/2026-11-23-msq-b1-fixread-astra.md finding 1 — high): an Undo put a Plan row
   back onto an account that had since been made a master admin. Saber gives Hunter Plan of 149 and takes it away; another
   master admin (Kestrel, made one by Saber) makes Hunter a master admin; Saber undoes his taking-away. The gate let a
   restore put a right back on a master admin's account, and its "made a master admin" check ran only for a command that
   set the mark — so the Plan came back hidden under "Full access", and stood again once the mark came off.
   §15 D14: no right stands on a master admin's account after ANY command, an Undo and a Redo included. The Undo is now
   refused before anything moves, in the words the app has for "someone has since changed it" (D148), and the gate
   refuses the same restore whatever door sends it. Red first: the Undo went through and the Plan held. */
import { describe, it, expect } from 'vitest'
import { useMsqWorld, signInAs, PID, ACCT } from '../test-support/msq-world'
import { setGrant, removeGrant, unitsLoad, grantOfOn, todayIso } from './units'
import { accountById, accountsLoad, setMaster } from './accounts'
import { settingsStore } from './people-settings-commit'
import { store } from '../engine/hooks'
import { commitAs } from '../command/commit'
import { globalUndo, globalRedo } from '../undo/timeline'

useMsqWorld()

const holder = (acct: string) => { const a = accountById(acct)!; return { id: acct, pid: String(a.pid), pidFrom: a.pidFrom } }
const holds = (acct: string, unit: string) => { unitsLoad(); return grantOfOn(holder(acct), unit) }
const KESTREL = { id: ACCT.kestrel, role: 'admin', personId: PID.kestrel, session: null } as any
/* another master admin's change, arriving from the shared store (a remote envelope — never a step of Saber's) */
const remote = (actor: any, type: string, fn: () => void) => {
  const r = commitAs({ type, scope: { module: 'settings' }, meta: null, apply: (txn: any) => { txn.enlist(settingsStore); fn() } } as any, { actor, origin: 'remote' })
  expect((r as any).ok, JSON.stringify(r)).not.toBe(false)
  unitsLoad(); accountsLoad()
}
/* D148's words naming who (undo/timeline.ts outOfBandWords — the fix read's A4; anonymous only where nothing names him) */
const OUT_OF_BAND = /^Kestrel changed this after your action — it can’t be undone now\./
function hunterMadeMasterElsewhere(): void {
  remote(KESTREL, 'account.master', () => {
    const key = 'account:' + ACCT.hunter
    store.set(key, { ...store.get(key, null), master: true, masterFrom: todayIso(), masterAt: Date.now() })
  })
  expect(accountById(ACCT.hunter)!.master).toBe(true)
}

describe('no Undo or Redo puts a right back on a master admin\'s account (A1, §15 D14)', () => {
  it('Saber\'s Undo of taking Hunter\'s Plan away, after another master admin made Hunter one: refused, nothing back', () => {
    signInAs('saber')
    expect(setMaster(ACCT.kestrel, true).ok).toBe(true)
    expect(setGrant(ACCT.hunter, 'u149', 'admin', PID.hunter).ok).toBe(true)
    expect(removeGrant(ACCT.hunter, 'u149').ok).toBe(true)
    hunterMadeMasterElsewhere()
    const u = globalUndo()
    accountsLoad(); unitsLoad()
    expect(u.ok).toBe(false)
    expect(u.reason).toMatch(OUT_OF_BAND)
    expect(accountById(ACCT.hunter)!.master).toBe(true)
    expect(holds(ACCT.hunter, 'u149'), 'no Plan under "Full access"').toBeUndefined()
  })
  it('…and a View the same way', () => {
    signInAs('saber')
    expect(setMaster(ACCT.kestrel, true).ok).toBe(true)
    expect(setGrant(ACCT.hunter, 'u149', 'view', PID.hunter).ok).toBe(true)
    expect(removeGrant(ACCT.hunter, 'u149').ok).toBe(true)
    hunterMadeMasterElsewhere()
    expect(globalUndo().ok).toBe(false)
    expect(holds(ACCT.hunter, 'u149')).toBeUndefined()
  })
  it('a Redo of giving Hunter Plan, after another master admin made him one: refused, nothing given', () => {
    signInAs('saber')
    expect(setMaster(ACCT.kestrel, true).ok).toBe(true)
    expect(setGrant(ACCT.hunter, 'u149', 'admin', PID.hunter).ok).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(holds(ACCT.hunter, 'u149')).toBeUndefined()
    hunterMadeMasterElsewhere()
    const r = globalRedo()
    expect(r.ok).toBe(false)
    expect(r.reason).toMatch(OUT_OF_BAND)
    expect(holds(ACCT.hunter, 'u149')).toBeUndefined()
  })
  it('the Undo still goes through where nobody made him a master admin since', () => {
    signInAs('saber')
    expect(setGrant(ACCT.hunter, 'u149', 'admin', PID.hunter).ok).toBe(true)
    expect(removeGrant(ACCT.hunter, 'u149').ok).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(holds(ACCT.hunter, 'u149')?.level).toBe('admin')
  })
  /* A4 (docs/superpowers/briefs/2026-11-23-msq-b1-fixread2-astra.md): D148 — the refusal says who changed it, through the
     one body that names him (undo/timeline.ts outOfBandWords) */
  it('D148 names who made Hunter a master admin', () => {
    signInAs('saber')
    expect(setMaster(ACCT.kestrel, true).ok).toBe(true)
    expect(setGrant(ACCT.hunter, 'u149', 'admin', PID.hunter).ok).toBe(true)
    expect(removeGrant(ACCT.hunter, 'u149').ok).toBe(true)
    hunterMadeMasterElsewhere()

    const result = globalUndo()
    expect(result.ok).toBe(false)
    expect(holds(ACCT.hunter, 'u149')).toBeUndefined()
    expect(result.reason).toContain('Kestrel')
  })
  /* THE THIRD ROUND OF READS (the Opus reader's 1 and 2, Astra's 1 — 23 Nov 26): the refusal names whoever wrote what
     BLOCKS the step — the right given since, where the step puts the mark back; the mark set since, where it puts a right
     back — never merely the last writer of the account's row */
  it('D148 names Kestrel when the Undo puts the mark back over a View he gave (Opus 1)', () => {
    signInAs('saber')
    expect(setMaster(ACCT.kestrel, true).ok).toBe(true)
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(setMaster(ACCT.hunter, false).ok).toBe(true)
    remote(KESTREL, 'grant.set', () => {
      store.set('grant:gk1', { id: 'gk1', account: ACCT.hunter, unit: 'u149', level: 'view', from: todayIso() })
    })
    const u = globalUndo()
    accountsLoad(); unitsLoad()
    expect(u.ok).toBe(false)
    expect(accountById(ACCT.hunter)!.master).not.toBe(true)
    expect(u.reason).toContain('Kestrel')
  })
  it('a right taken away, under a mark Saber set himself, does not blame Kestrel for a name change (Opus 2)', () => {
    signInAs('saber')
    expect(setMaster(ACCT.kestrel, true).ok).toBe(true)
    expect(setGrant(ACCT.hunter, 'u149', 'view', PID.hunter).ok).toBe(true)
    expect(removeGrant(ACCT.hunter, 'u149').ok).toBe(true)
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    remote(KESTREL, 'account.update', () => {
      const key = 'account:' + ACCT.hunter
      store.set(key, { ...store.get(key, null), name: 'hunter2' })
    })
    expect(globalUndo().ok).toBe(false)
    const u = globalUndo()
    expect(u.ok).toBe(false)
    expect(holds(ACCT.hunter, 'u149')).toBeUndefined()
    expect(u.reason).not.toContain('Kestrel')
  })
  it('names the later grant writer when Undo restores master admin (Astra 1)', () => {
    signInAs('saber')
    expect(setMaster(ACCT.kestrel, true).ok).toBe(true)
    /* Saber marks Hunter a master admin by the real door (U2 fix round 9: a "remote" change raised as the person signed
       in here is judged as his own command, so a hand-made one with no line is refused — the door writes Hunter's
       line, as a change from Saber's other device would carry it). The point is unchanged: the later GRANT writer,
       Kestrel, is the one the Undo names. */
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(setMaster(ACCT.hunter, false).ok).toBe(true)
    remote(KESTREL, 'grant.set', () => {
      store.set('grant:ga4', { id: 'ga4', account: ACCT.hunter, unit: 'u149', level: 'view', from: todayIso() })
    })
    const result = globalUndo()
    expect(result.ok).toBe(false)
    expect(accountById(ACCT.hunter)!.master).not.toBe(true)
    expect(holds(ACCT.hunter, 'u149')?.level).toBe('view')
    expect(result.reason).toBe('Kestrel changed this after your action — it can’t be undone now.')
  })
})
