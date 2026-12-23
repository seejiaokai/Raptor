// @vitest-environment jsdom
/* A NEW SIGN-IN AND A RIGHT GIVEN WITH IT: THE DOORS' WRITER WRITES WHAT THE GATE OWES (chat A282's fix round 1 — the
   fresh Fable reader's finding A2 of [SIGNIN-ADMIN-TOLD], with his proof test; his D2251, D2952).
   THE FAULT: the writer (state/acctlines.ts tellAccess) dropped every new sign-in the shared body (newSignInWas) handed
   back unchanged — a member's — before comparing anything, while the commit gate reads that same row over the rows
   BEFORE the command and owes every right given with it (U2 fix round 7). So one command giving a man a new MEMBER
   sign-in and View of another squadron, its lines written by the doors' own writer, was refused whole — "a change of
   his access with no line to tell him" — for a line that writer never wrote; the identical command for an ADMIN
   sign-in was saved and told both lines. No screen does it today ("Give sign-in" sends a name and a role); it would
   have bitten the next door that gives a sign-in and a right in one Save.
   THE FIX: the writer no longer skips such a sign-in — it makes the gate's own comparison, the sign-in over the rows
   as the door found them against the rows as it left them. A bare new member sign-in still gives no line (nothing
   differs), so every door that exists writes exactly what it wrote before.
   The world: three squadrons (test-support/msq-world.ts withThird). Merlin (`mer9`) is a 149 man with no sign-in. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { accountsLoad, accountOfPid, addAccount, levelIn, stampMoments, ACCOUNT_PFX } from './accounts'
import { unitsLoad, todayIso } from './units'
import { GRANT_PFX } from './units-model'
import { NOTICES, noticeWords } from './notices'
import { commitSettingsIntent } from './people-settings-commit'
import { accessWas, tellAccess } from './acctlines'
import { store } from '../engine/hooks'
import { globalUndo, globalRedo } from '../undo/timeline'

withThird()
beforeEach(() => { NOTICES.length = 0 })

const MERLIN = 'mer9'
const reload = (): void => { unitsLoad(); accountsLoad() }
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const said = (r: any): string => String(r?.message ?? '')
const isAcct = (n: any): boolean => (n.what || []).some((p: any) => p.k === 'acct')
const own = (pid: string): string[] => NOTICES.filter(n => String(n.to) === pid && isAcct(n)).map(n => { const w = noticeWords(n); return `${w.what}${w.who ? ` · ${w.who}` : ''}` })
const row = (id: string, role: string): any => stampMoments(undefined, { id, name: 'merlin@mail', role, pid: MERLIN, on: true, createdAt: Date.now() } as any)
/* Saber (master admin) gives Merlin, a 149 man with no sign-in, a new sign-in AND View of 142, in one command, the lines
   written by the doors' own writer (`tell` false: the same rows with no line written) */
const give = (id: string, role: string, tell = true): any => commitSettingsIntent('account.access', null, txn => {
  const was = accessWas()
  store.set(ACCOUNT_PFX + id, row(id, role))
  store.set(GRANT_PFX + 'gzz' + id, { id: 'gzz' + id, account: id, unit: 'u142', level: 'view', from: todayIso() })
  unitsLoad()
  if (tell) tellAccess(txn, was)
})

describe('a new sign-in and a right given with it, in one command, through the doors\' own writer', () => {
  /* (the Fable reader's proof, signin-member-with-right.test.ts, both its tests as he wrote them) */
  it('control — as an ADMIN: saved; he reads both lines', () => {
    signInAs('saber'); reload()
    const r = give('aczzadm', 'admin')
    reload()
    expect({ saved: okOf(r) && !!accountOfPid(MERLIN), said: said(r) }).toEqual({ saved: true, said: '' })
    expect(own(MERLIN).sort()).toEqual(['Given View of 142 · Saber', 'Made an admin of 149 · Saber'])
  })
  it('as a MEMBER: the writer writes what the gate owes — saved, and he reads "Given View of 142 · Saber"', () => {
    signInAs('saber'); reload()
    const r = give('aczzmem', 'main')
    reload()
    expect({ saved: okOf(r) && !!accountOfPid(MERLIN), said: said(r), lines: own(MERLIN) }).toEqual({ saved: true, said: '', lines: ['Given View of 142 · Saber'] })
  })
})

describe('the twin roads of that save', () => {
  it('the gate still owes the line: the same member sign-in and View with NO line written is refused, nothing saved', () => {
    signInAs('saber'); reload()
    const r = give('aczzmem', 'main', false)
    reload()
    expect(okOf(r)).toBe(false)
    expect(said(r)).toMatch(/no line to tell him \(mer9: view of u142\)/)
    expect(accountOfPid(MERLIN)).toBeUndefined()
  })
  /* ITS UNDO GOES; ITS REDO IS PINNED AS IT STANDS — FOUND HERE, NOT THIS FIX'S, AND REPORTED (the fix round's report).
     The Redo puts the sign-in and the line back and leaves the VIEW out: a restore puts a right back only where its
     account stands at that moment (perms.ts restoreLeavesOut, rule 2), and the account is itself being put back by
     the same Redo. So his bell says "Given View of 142" and he holds no View. It is the same for an ADMIN sign-in
     given a right in one command — the road that already saved before this fix — so both are pinned, side by side. No
     screen gives a sign-in and a right in one command; whoever builds the first door that does must settle this. */
  for (const role of ['main', 'admin'] as const) it(`a new ${role === 'main' ? 'MEMBER' : 'ADMIN'} sign-in with View of 142: its Undo takes the sign-in, the View and the unread lines away; pin (as it stands) — its Redo puts the sign-in and the lines back, the View not`, () => {
    signInAs('saber'); reload()
    const id = 'aczz' + role
    expect(okOf(give(id, role))).toBe(true)
    reload()
    expect(levelIn(id, 'u142', todayIso())).toBe('view')
    const lines = own(MERLIN)
    expect(lines).toContain('Given View of 142 · Saber')
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect([accountOfPid(MERLIN), own(MERLIN)]).toEqual([undefined, []])
    const r = globalRedo(); reload()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    expect(!!accountOfPid(MERLIN)).toBe(true)
    expect(own(MERLIN)).toEqual(lines)
    expect(levelIn(id, 'u142', todayIso()), 'as it stands: the View is not put back').toBeNull()
  })
  it('(unchanged) a BARE new member sign-in, by hand through the writer and by the door "Add a sign-in": saved, and no line at all', () => {
    signInAs('saber'); reload()
    const r: any = commitSettingsIntent('account.access', null, txn => {
      const was = accessWas()
      store.set(ACCOUNT_PFX + 'aczzbare', row('aczzbare', 'main'))
      tellAccess(txn, was)
    })
    reload()
    expect({ saved: okOf(r) && !!accountOfPid(MERLIN), said: said(r), lines: own(MERLIN) }).toEqual({ saved: true, said: '', lines: [] })
    expect(globalUndo().ok).toBe(true); reload()
    signInAs('kestrel'); reload()
    expect(addAccount('merlin@mail', MERLIN, 'main'), 'the door').toBeNull()
    reload()
    expect(!!accountOfPid(MERLIN)).toBe(true)
    expect(NOTICES.filter(isAcct), 'nobody is told anything').toEqual([])
  })
})
