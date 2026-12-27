// @vitest-environment jsdom
/* A NEW SIGN-IN CARRYING THE MASTER ADMIN MARK IS TOLD "MADE A MASTER ADMIN" TOO (chat A282's fix round 1 — the fresh
   Fable reader's finding A1 of [SIGNIN-ADMIN-TOLD], with his proof test; his D2251: a person is told on his own bell
   whenever his account's status changes — "… made or unmade a master admin"; D2952; D2319's words).
   THE FAULT: D2952's build reads a NEW sign-in of a man already on the roster "against the same sign-in as a member's"
   (state/acctlines.ts newSignInWas) — and reset the ROLE only. A new sign-in written with the master mark was therefore
   read as a member who ALREADY held the mark: owed "Made an admin of 149" and nothing about the mark. No screen writes
   such a row (Add a sign-in and Approve send a name and a role); by a master admin's hand-made `account.master` or
   `account.access` it was saved, Merlin became a master admin of every squadron, and his bell said only "Made an admin
   of 149 · Saber" — where the same mark put by hand on an EXISTING sign-in with no line is refused.
   THE FIX, inside the one body the doors' writer and the commit gate share: the member's reading holds no mark (a member
   never does, D2260). So the mark on a new sign-in is a mark MADE: the writer writes "Made a master admin" beside "Made
   an admin of 149", and the gate owes both — a command that leaves either out is refused.
   The world: three squadrons (test-support/msq-world.ts withThird). Merlin (`mer9`) is a 149 man with no sign-in. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, ACCT, PID } from '../test-support/msq-world'
import { accountsLoad, accountOfPid, accountByName, stampMoments, ACCOUNT_PFX } from './accounts'
import { unitsLoad, todayIso } from './units'
import { NOTICES, noticeWords, noticeAccount } from './notices'
import { commitSettingsIntent } from './people-settings-commit'
import { accessWas, tellAccess, newSignInWas } from './acctlines'
import { store, HOOKS } from '../engine/hooks'
import { globalUndo, globalRedo } from '../undo/timeline'

withThird()
beforeEach(() => { NOTICES.length = 0 })

const MERLIN = 'mer9'
const reload = (): void => { unitsLoad(); accountsLoad() }
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const said = (r: any): string => String(r?.message ?? '')
const isAcct = (n: any): boolean => (n.what || []).some((p: any) => p.k === 'acct')
const own = (pid: string): string[] => NOTICES.filter(n => String(n.to) === pid && isAcct(n)).map(n => { const w = noticeWords(n); return `${w.what}${w.who ? ` · ${w.who}` : ''}` })
const masterRow = (id: string): any => stampMoments(undefined, { id, name: 'merlin@mail', role: 'admin', pid: MERLIN, on: true, createdAt: Date.now(), master: true, masterFrom: todayIso() } as any)

describe('a new sign-in written with the master mark, for a man already on the roster', () => {
  /* (the Fable reader's proof, signin-master-forged.test.ts, its three tests as he wrote them) */
  it('control — the mark put by hand on an EXISTING sign-in (Kestrel\'s) with no line: refused, "no line to tell him"', () => {
    signInAs('saber'); reload()
    const prev: any = accountByName('ad9')
    const r: any = commitSettingsIntent('account.master', null, () => {
      store.set(ACCOUNT_PFX + ACCT.kestrel, stampMoments(prev, { ...prev, master: true, masterFrom: todayIso() } as any))
    })
    expect(okOf(r), said(r) || 'saved').toBe(false)
    expect(said(r)).toMatch(/no line to tell him/)
  })
  for (const type of ['account.master', 'account.access'] as const) it(`Saber's hand-made ${type} gives Merlin a NEW sign-in carrying the master mark, writing only what the door's writer writes: he must be told "Made a master admin" too — or the command refused`, () => {
    signInAs('saber'); reload()
    const r: any = commitSettingsIntent(type, null, txn => {
      const was = accessWas()
      store.set(ACCOUNT_PFX + 'acforgem', masterRow('acforgem'))
      tellAccess(txn, was)
    })
    reload()
    const a: any = accountOfPid(MERLIN)
    const saved = okOf(r) && !!a
    const lines = own(MERLIN)
    /* either it is refused, or — saved — his bell says he was made a master admin */
    expect({ saved, master: !!a?.master, told: lines.some(l => /Made a master admin/.test(l)), lines, said: said(r) })
      .toSatisfy((x: any) => !x.saved || x.told, 'saved, a master admin, and never told so')
  })
})

describe('the gate, both ways (the reader\'s step 3)', () => {
  const hand = (lines: (txn: any) => void): any => commitSettingsIntent('account.master', null, txn => {
    store.set(ACCOUNT_PFX + 'acforgem', masterRow('acforgem'))
    lines(txn)
  })
  /* one line of his own account, written by hand as the doors' writer would: to Merlin, signed by Saber, dated today */
  const line = (txn: any, part: any): void => { HOOKS.bellEnlist(txn); noticeAccount(MERLIN, PID.saber, part, todayIso(), Date.now()); HOOKS.bellEnd() }
  it('(a) no line at all: refused — "no line to tell him"; nothing saved', () => {
    signInAs('saber'); reload()
    const r = hand(() => {})
    reload()
    expect(okOf(r)).toBe(false)
    expect(said(r)).toMatch(/no line to tell him/)
    expect(accountOfPid(MERLIN)).toBeUndefined()
  })
  it('(b) the "Made an admin of 149" line alone, the mark untold: refused; nothing saved', () => {
    signInAs('saber'); reload()
    const r = hand(txn => line(txn, { k: 'acct', c: 'admin', u: 'u149', num: '149' }))
    reload()
    expect(okOf(r)).toBe(false)
    expect(said(r)).toMatch(/no line to tell him \(mer9: master\)/)
    expect(accountOfPid(MERLIN)).toBeUndefined()
    expect(own(MERLIN)).toEqual([])
  })
  /* (the mark's line in its ruled words, D2319 — the writer's own, notices.ts acctWords; nothing new is worded here) */
  it('(c) written through the doors\' own writer: saved — he reads "Made a master admin: full access to every squadron · Saber" and "Made an admin of 149 · Saber", each once, and nobody else is told', () => {
    signInAs('saber'); reload()
    const r: any = commitSettingsIntent('account.master', null, txn => {
      const was = accessWas()
      store.set(ACCOUNT_PFX + 'acforgem', masterRow('acforgem'))
      tellAccess(txn, was)
    })
    reload()
    expect({ saved: okOf(r), said: said(r), master: !!(accountOfPid(MERLIN) as any)?.master }).toEqual({ saved: true, said: '', master: true })
    expect(own(MERLIN).sort()).toEqual(['Made a master admin: full access to every squadron · Saber', 'Made an admin of 149 · Saber'])
    expect(NOTICES.filter(n => isAcct(n) && String(n.to) !== MERLIN), 'no other man\'s account line').toEqual([])
  })
  it('…and that step\'s Undo takes the sign-in and both unread lines away; its Redo puts all three back', () => {
    signInAs('saber'); reload()
    const r: any = commitSettingsIntent('account.master', null, txn => {
      const was = accessWas()
      store.set(ACCOUNT_PFX + 'acforgem', masterRow('acforgem'))
      tellAccess(txn, was)
    })
    reload()
    expect(okOf(r), said(r)).toBe(true)
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect([accountOfPid(MERLIN), own(MERLIN)]).toEqual([undefined, []])
    const re = globalRedo(); reload()
    expect(re.ok, JSON.stringify(re)).toBe(true)
    expect(!!(accountOfPid(MERLIN) as any)?.master).toBe(true)
    expect(own(MERLIN).sort()).toEqual(['Made a master admin: full access to every squadron · Saber', 'Made an admin of 149 · Saber'])
  })
})

describe('the one body (acctlines.ts newSignInWas) — what a new sign-in is read against', () => {
  const man = { cs: 'Merlin' }
  const acct = (x: Record<string, unknown>): any => ({ id: 'a1', name: 'm', pid: MERLIN, on: true, ...x })
  it('an admin\'s, the mark on it: a member\'s, with no mark and nothing that rides with it', () => {
    expect(newSignInWas(acct({ role: 'admin', master: true, masterFrom: '2026-07-15', masterAt: 5, kept: { u142: 1 } }), man))
      .toEqual({ id: 'a1', name: 'm', pid: MERLIN, on: true, role: 'main' })
  })
  it('(unchanged) an admin\'s with no mark: a member\'s; a member\'s with no mark: itself — the very row, so nothing is owed', () => {
    expect(newSignInWas(acct({ role: 'admin' }), man)).toEqual({ id: 'a1', name: 'm', pid: MERLIN, on: true, role: 'main' })
    const m = acct({ role: 'main' })
    expect(newSignInWas(m, man)).toBe(m)
  })
  it('(unchanged) nobody at all, a deleted man, a placeholder: read as itself, mark or no mark', () => {
    const a = acct({ role: 'admin', master: true })
    for (const who of [undefined, null, { deleted: true }, { special: true }]) expect(newSignInWas(a, who), JSON.stringify(who)).toBe(a)
  })
  it('D3328 — a brand-new man, made by the same command: a member\'s, as a man already on the roster; one made a placeholder or deleted: itself', () => {
    const a = acct({ role: 'admin' })
    for (const before of [undefined, null]) expect(newSignInWas(a, before, man)).toEqual({ id: 'a1', name: 'm', pid: MERLIN, on: true, role: 'main' })
    for (const now of [{ deleted: true }, { special: true }]) expect(newSignInWas(a, null, now), JSON.stringify(now)).toBe(a)
  })
})
