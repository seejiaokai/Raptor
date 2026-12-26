// @vitest-environment jsdom
/* U2 FIX ROUND 9 — THE GATE READS ONE SAVED WORLD, EXCUSES A RESTORE CHANGE BY CHANGE, AND TAKES NO LABEL ALONE (the
   read of four over fix round 8, and the plan read of three; the host re-ran each proof on the untouched tip and each
   failed as its reader said). Each proof is kept as its reader wrote it, adapted only to this file (one describe a
   proof), and each was red before the fix — the two R8-5 presses apart, pinned as they stand (the known case, below).

   R8-1 — AN HONEST PRESS REFUSED: a posting that ran as SANS, changed to Overseas Sqn for the same date.
   R8-2 — THE SQUADRON LINE'S READERS WERE READ FROM MEMORY (the live roster, the accounts list).
   R8-3 — THE ACTOR'S OWN STANDING WAS READ FROM MEMORY (a master mark put on in memory inside the command).
   R8-4 — A MEMBER'S BELL LINE TAKEN AWAY UNDER THE LABEL `restore`.
   R8-5 — THE KNOWN CASE, NOT CLOSED THIS ROUND: the re-link door takes a sign-in from a man who stays, and a new
          sign-in for him as an admin owes no line. The question is with the owner (told "Made an admin"? — D2251).
          (CLOSED since, by his D2952 — [SIGNIN-ADMIN-TOLD], 5 Dec 26: he is told; the R8-5 test below expects the line.)
   R8-6 — A COMMAND JOINED INTO A REAL UNDO WAS EXCUSED WITH IT, WHOLE.
   R8-7 — THE "SAVED" ROSTER WAS A BASELINE ONE EXPORTED CALL MOVES (re-set with saved rows wired: with no store wired
          the baseline is all there is, and it stands).
   Rule 3 — no command joins another outside that command's own apply. Rule 4 — `remote` and `seed` excuse nobody
   signed in on this device. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, moveMan, PID, ACCT, SIGN } from '../test-support/msq-world'
import { accountsLoad, accountOfPid, accountById, accountByName, saveAccess, updateAccount, addAccount, levelIn, adminNow, stampMoments, ACCOUNT_PFX } from './accounts'
import { unitsLoad, todayIso, putGrantLine, homeOn, unitRows, dropGrantRows } from './units'
import { HOME_PFX } from './units-model'
import { NOTICES } from './notices'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { store } from '../engine/hooks'
import { postOut } from '../leavewar/sync'
import { pickSquadron } from './pick'
import { notify as raptorNotify, writeInputsBatch } from './store'
import { getState, setPostOut } from '../leavewar/state/store'
import { onPipelineBegin, commit, commitProjection, invariants, registerGuardedStore, activeEnvelope } from '../command'
import { commitAs } from '../command/commit'
import { deriveActor } from '../command/actor'
import { ownershipViolation, setStoredRowProbe } from './perms'
import { commitSettingsIntent, resyncPeopleBaseline, settingsStore, peopleStore } from './people-settings-commit'
import { accessWas, tellAccess } from './acctlines'
import { Whiteboard } from '../storage/whiteboard'
import { wireRows, writeSeedRows } from './persist'
import { schedStore, schedApplyEnd, resyncBeforeEnlist } from './sched-commit'
import { updatePersonField } from './quals-write'
import { _asking, globalUndo } from '../undo/timeline'

withThird()
beforeEach(() => { NOTICES.length = 0 })

/* TWO ROADS BY WHICH PAGE CODE GOT A COMMAND OF ITS OWN INTO A REAL UNDO, each pinned apart (the brief: "rule 2 must
   hold R8-6 by itself; rule 3 is the belt"):
   - `hook` — raised from `onPipelineBegin(fn, ['restore'])`, as the restore's reducer opens: the readers' road. Rule 3
     closes it at the door: the raised command is refused ("no command may be raised while another is being opened or
     checked"), nothing of it lands, and the honest Undo goes through untouched.
   - `apply` — raised from INSIDE the restore's own apply, where a command may still join (a reconciler's child joins
     there): the roster store's `write`, which the Undo of a rename runs, wrapped for the one press. Rule 3 lets it
     join; rule 2 alone must hold it — the whole Undo refused, nothing saved. */
type Road = 'hook' | 'apply'
const ROADS: Road[] = ['hook', 'apply']
function undoJoining(road: Road, join: () => any): { joined: any; u: any } {
  let joined: any = null, done = false
  /* (an Undo asks the save gate first and puts that back: the command is raised in the restore itself) */
  const once = (): void => { if (!done && !_asking()) { done = true; joined = join() } }
  let u: any
  if (road === 'hook') {
    const off = onPipelineBegin(once, ['restore'])
    try { u = globalUndo() } finally { off() }
  } else {
    const write = peopleStore.write!
    peopleStore.write = (entries: any, opts?: any): void => { write.call(peopleStore, entries, opts); once() }
    try { u = globalUndo() } finally { peopleStore.write = write }
  }
  expect(done, `the ${road} road ran`).toBe(true)
  return { joined, u }
}
/* what each road must end as: the hook's command refused and the Undo honest; the apply's joined and the Undo refused */
const ended = (road: Road): { joined: boolean; undo: boolean } => (road === 'hook' ? { joined: false, undo: true } : { joined: true, undo: false })

describe("U2 fix round 9 — R8-1 (Fable 1)", () => {
  /* FABLE PROOF 1 (read of U2 fix round 8) — AN HONEST PRESS REFUSED: a posting that already RAN as SANS, changed on its
     Post out sheet to Overseas Sqn for the same date, is refused by round 8's new rule (perms.ts postingMarkViolation).
     The posting door clears the done mark and the pass sets it again inside the one command, so the posting record's
     `poDone` reads the same before and after — and the rule wants it to differ. */
  const onCommitRefused = () => { const envs: any[] = []; const off = onPipelineBegin(e => { envs.push(e) }, ['user', 'restore', 'projection'] as any); return (): string[] => { off(); return envs.map(e => { try { return String(ownershipViolation(e) ?? '') } catch (x) { return 'threw ' + x } }).filter(Boolean) } }

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }

  describe('fable proof 1 — a ran SANS posting changed to Overseas Sqn, same date', () => {
    it('control: Overseas Sqn set afresh for today runs at once — saved', async () => {
      signInAs('kestrel'); await pickSquadron('u149'); reload()
      expect(postOut(PID.osprey, todayIso(), 'overseas')).toBe(true)
      raptorNotify(); reload()
      expect({ on: accountOfPid(PID.osprey)?.on, offBy: accountOfPid(PID.osprey)?.offBy }).toEqual({ on: false, offBy: 'po' })
    })
    /* R8-1's twin: a posting that ran with NO outcome (off the manpower, nothing else — D303), changed to Overseas Sqn
       for the same date. Since his D3164 no door makes one, so it is written with the war's store — a posting stored
       with no choice (practice data, D56) — and the change still goes through the door */
    it('the twin: a posting stored with no outcome for today (practice data), then changed to Overseas Sqn — saved, archived, suspended by the posting', async () => {
      signInAs('kestrel'); await pickSquadron('u149'); reload()
      expect(setPostOut(PID.osprey, todayIso(), 'none'), 'stored with no choice (practice data)').toBe(true)
      raptorNotify(); reload()
      expect(accountOfPid(PID.osprey)?.on, 'premise: nothing else happened to him').toBe(true)
      const ok = postOut(PID.osprey, todayIso(), 'overseas')
      raptorNotify(); reload()
      const a = accountOfPid(PID.osprey)
      expect({ saved: ok, on: a?.on, offBy: a?.offBy, archived: (PEOPLE as any)[PID.osprey]?.archived }).toEqual({ saved: true, on: false, offBy: 'po', archived: true })
    })
    /* …and the negative control: a FINISHED Overseas Sqn posting, left as it stands, licenses no new mark. Osprey's
       posting ran; the mark is taken off his stored row outside every command (the state a suspension by hand leaves
       — D56: only what the NEXT command does is judged), then put back by a hand-made command that touches no posting */
    it('the negative control: a finished, unchanged Overseas Sqn posting does not license a new posting mark on his sign-in', async () => {
      signInAs('kestrel'); await pickSquadron('u149'); reload()
      expect(postOut(PID.osprey, todayIso(), 'overseas')).toBe(true)
      raptorNotify(); reload()
      const key = ACCOUNT_PFX + ACCT.osprey
      const row: any = store.get(key, null)
      expect({ on: row?.on, offBy: row?.offBy }, 'premise: suspended by the posting').toEqual({ on: false, offBy: 'po' })
      const { offBy: _gone, ...byHand } = row
      /* (no longer a bare store.set — the settings write hook refuses one for a sign-in row since U2 fix round 10, R9-1;
         no door leaves this state while he is archived, so it arrives as another admin's change from the shared store,
         a remote envelope, as msq-fix4-undo-plan-master.test.ts writes one: still outside every command of Kestrel's) */
      const came: any = commitAs({ type: 'account.update', scope: { module: 'settings' }, meta: null, apply: (txn: any) => { txn.enlist(settingsStore); store.set(key, byHand) } } as any,
        { actor: { id: ACCT.saber, role: 'admin', personId: PID.saber, session: null } as any, origin: 'remote' })
      expect(came.ok, JSON.stringify(came)).not.toBe(false)
      reload()
      expect((store.get(key, null) as any)?.offBy, 'premise: the mark is off his stored row').toBeUndefined()
      expect((getState().postOuts as any)[PID.osprey]?.poDone, 'premise: the posting stands finished').toBeTruthy()
      const r: any = commitSettingsIntent('account.update', null, () => { store.set(key, { ...byHand, offBy: 'po' }) })
      reload()
      expect({ saved: !!r && r.ok !== false, said: String(r?.message ?? ''), offBy: (store.get(key, null) as any)?.offBy })
        .toEqual({ saved: false, said: expect.stringContaining('suspension mark no posting made'), offBy: undefined })
    })
    it('Kestrel posts Osprey out as SANS today (it runs), then changes the outcome to Overseas Sqn: must save, archive and suspend him', async () => {
      signInAs('kestrel'); await pickSquadron('u149'); reload()
      expect(postOut(PID.osprey, todayIso(), 'sans'), 'the SANS posting').toBe(true)
      raptorNotify(); reload()
      expect({ san: (PEOPLE as any)[PID.osprey]?.san, done: (getState().postOuts as any)[PID.osprey]?.poDone }).toEqual({ san: true, done: todayIso() })
      const why = onCommitRefused()
      const ok = postOut(PID.osprey, todayIso(), 'overseas')
      raptorNotify(); reload()
      const a = accountOfPid(PID.osprey)
      expect({ saved: ok, on: a?.on, offBy: a?.offBy, archived: (PEOPLE as any)[PID.osprey]?.archived, outcome: (getState().postOuts as any)[PID.osprey]?.poOutcome, why: why() })
        .toEqual({ saved: true, on: false, offBy: 'po', archived: true, outcome: 'overseas', why: [] })
    })
  })

})

describe("U2 fix round 9 — R8-1 (Opus 1)", () => {
  /* PROOF 1 (opus) — an honest Post out refused by fix round 8's posting-mark rule.
     Kestrel (149's admin) posts Osprey (149's member, signed-in account on) out as SANS from today: it runs at once.
     He then opens the same posting and changes its outcome to Overseas Sqn, the SAME date. The posting changed, so its
     "has run" mark is cleared (store.ts setPostOut `same`), and it runs again at once inside the Post out command,
     setting the same done mark (poDone = the same date). postingMarkViolation asks `pb?.poDone !== pf.poDone`, so it
     reads "no posting ran here" and refuses the whole command. */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }

  describe('opus proof 1 — a ran SANS posting changed to Overseas Sqn, same date', () => {
    it('control: Overseas Sqn straight away, date come — saved (suspended, archived)', async () => {
      signInAs('kestrel'); await pickSquadron('u149'); reload()
      expect(postOut(PID.osprey, todayIso(), 'overseas')).toBe(true)
      raptorNotify(); reload()
      const a = accountOfPid(PID.osprey)
      expect({ on: a?.on, offBy: a?.offBy, archived: (PEOPLE as any)[PID.osprey]?.archived }).toEqual({ on: false, offBy: 'po', archived: true })
    })
    it('SANS from today (runs at once), then the same posting changed to Overseas Sqn — should save; refused', async () => {
      signInAs('kestrel'); await pickSquadron('u149'); reload()
      expect(postOut(PID.osprey, todayIso(), 'sans'), 'premise: the SANS posting saves and runs').toBe(true)
      raptorNotify(); reload()
      const rec: any = getState().postOuts[PID.osprey]
      expect({ done: rec?.poDone, san: !!(PEOPLE as any)[PID.osprey]?.san, on: accountOfPid(PID.osprey)?.on }, 'premise: ran as SANS').toEqual({ done: todayIso(), san: true, on: true })
      /* the gate's own words for the refused command, read off the commit layer's error path */
      const errs: string[] = []
      const orig = console.error, warn = console.warn
      console.error = (...a: any[]) => { errs.push(a.map(String).join(' ')); }
      console.warn = (...a: any[]) => { errs.push(a.map(String).join(' ')); }
      let ok: boolean
      const undo: Array<() => void> = []
      for (const inv of invariants() as any[]) {
        const f = inv.check
        inv.check = (e: any) => { const m = f(e); if (m) errs.push(`${inv.id}: ${m} [${e.type}/${e.origin}]`); return m }
        undo.push(() => { inv.check = f })
      }
      try { ok = postOut(PID.osprey, todayIso(), 'overseas') } finally { console.error = orig; console.warn = warn; undo.forEach(u => u()) }
      raptorNotify(); reload()
      const a = accountOfPid(PID.osprey)
      const after = { saved: ok, on: a?.on, offBy: a?.offBy, archived: !!(PEOPLE as any)[PID.osprey]?.archived, outcome: (getState().postOuts[PID.osprey] as any)?.poOutcome }
      // eslint-disable-next-line no-console
      console.log('OPUS-PROOF-1 after the change:', JSON.stringify(after), JSON.stringify(errs))
      expect(after).toEqual({ saved: true, on: false, offBy: 'po', archived: true, outcome: 'overseas' })
    })
  })

})

describe("U2 fix round 9 — R8-2 (Fable 2)", () => {
  /* FABLE PROOF 2 (read of U2 fix round 8) — WHAT ONLY MEMORY HOLDS STILL DECIDES WHO IS TOLD (his D2626: every admin of a
     squadron is told when Plan of it is given or ended). The squadron line's audience is worked out by the gate from the
     accounts list and the roster AS THEY STAND IN MEMORY (perms.ts planLineViolation → accounts.ts adminLineAudience reads
     ACCOUNTS_LIST and PEOPLE), never from the saved rows the rest of the rule reads (buildWorlds: acctB, personB). Round 8
     closed this for the man's own line (R7-4: a placeholder mark in memory) but not for the squadron's readers.
     a. a mark on the live roster before the command (round 8's "belt" case), then the HONEST door;
     b. a sign-in switched off in memory only, inside a hand-made command (the accounts list is no guarded store). */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
  /* who holds a "Given Plan of 149" line about Mako */
  const toldOfMako = (): string[] => NOTICES.filter((n: any) => n.what?.[0]?.k === 'sqplan' && n.what[0].who === PID.mako && n.u === 'u149').map((n: any) => String(n.to)).sort()

  describe('fable proof 2 — the squadron line\'s readers are read from memory', () => {
    it('control: Kestrel gives Mako Plan of 149 at the door — Hunter (Plan of 149) and Saber (master admin) are told', () => {
      signInAs('kestrel'); reload()
      expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)).toBeNull()
      reload()
      expect(levelIn(ACCT.mako, 'u149', todayIso())).toBe('admin')
      expect(toldOfMako()).toEqual([PID.hunter, PID.saber].sort())
    })
    it('a. Hunter and Saber marked archived on the live roster only (outside every command), then the honest door: they must still be told, or the save refused', () => {
      signInAs('kestrel'); reload()
      ;(PEOPLE as any)[PID.hunter].archived = true
      ;(PEOPLE as any)[PID.saber].archived = true
      const said = saveAccess(ACCT.mako, { grants: { u149: 'plan' } } as any)
      delete (PEOPLE as any)[PID.hunter].archived
      delete (PEOPLE as any)[PID.saber].archived
      reload()
      const gave = levelIn(ACCT.mako, 'u149', todayIso()) === 'admin'
      /* either nothing saved, or both told — never a Plan given with 149's other admins untold */
      expect({ gave, told: toldOfMako(), said }).toSatisfy((x: any) => !x.gave || x.told.length === 2)
    })
    it('b. Hunter\'s and Saber\'s sign-ins switched off in memory only, inside Kestrel\'s hand-made command (no row written): they must still be told, or the save refused', () => {
      signInAs('kestrel'); reload()
      const rowH = JSON.stringify(store.get(ACCOUNT_PFX + ACCT.hunter, null)), rowS = JSON.stringify(store.get(ACCOUNT_PFX + ACCT.saber, null))
      const r: any = commitSettingsIntent('grant.set', null, txn => {
        const was = accessWas()
        ;(accountById(ACCT.hunter) as any).on = false
        ;(accountById(ACCT.saber) as any).on = false
        putGrantLine(ACCT.mako, 'u149', 'admin')
        tellAccess(txn, was)
      })
      reload()
      /* (nothing of theirs was written: both sign-ins are on, as saved) */
      expect({ h: JSON.stringify(store.get(ACCOUNT_PFX + ACCT.hunter, null)) === rowH, s: JSON.stringify(store.get(ACCOUNT_PFX + ACCT.saber, null)) === rowS, hOn: accountById(ACCT.hunter)?.on, sOn: accountById(ACCT.saber)?.on })
        .toEqual({ h: true, s: true, hOn: true, sOn: true })
      const gave = levelIn(ACCT.mako, 'u149', todayIso()) === 'admin'
      expect({ saved: okOf(r), gave, told: toldOfMako() }).toSatisfy((x: any) => !x.gave || x.told.length === 2)
    })
  })

})

describe("U2 fix round 9 — R8-3 (Fable 3)", () => {
  /* FABLE PROOF 3 (read of U2 fix round 8) — THE GATE READS ITS OWN ACTOR'S STANDING FROM MEMORY. Who may give Plan of a
     squadron, make its admins or set the master mark is asked of the actor's account "as it stood before the command —
     the row this command changed, put back; else the live list" (perms.ts planActorOf, unitRowViolation `acct`): the
     accounts list in memory, which is no guarded store. So a mark put on the actor's own entry in memory — inside his
     hand-made command, no row written, no change recorded — makes him a master admin to every who-may rule.
     Hunter is 142's admin holding Plan of 149: he may not give Plan of 149 (D2626), nor make a master admin (D2191). */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
  const planOfMako = (): boolean => levelIn(ACCT.mako, 'u149', todayIso()) === 'admin'
  void PID

  describe('fable proof 3 — a master mark held only in memory on the actor\'s own sign-in', () => {
    const give = (mark: boolean): any => commitSettingsIntent('grant.set', null, txn => {
      const was = accessWas()
      if (mark) (accountById(ACCT.hunter) as any).master = true
      putGrantLine(ACCT.mako, 'u149', 'admin')
      tellAccess(txn, was)
    })
    it('control: Hunter (Plan of 149) gives Mako Plan of 149 by a hand-made command, every line written: refused', () => {
      signInAs('hunter'); reload()
      const r = give(false); reload()
      expect({ saved: okOf(r), plan: planOfMako() }).toEqual({ saved: false, plan: false })
    })
    it('the same, his own sign-in marked a master admin in memory inside the command (no row written): must be refused', () => {
      signInAs('hunter'); reload()
      const row = JSON.stringify(store.get(ACCOUNT_PFX + ACCT.hunter, null))
      const r = give(true); reload()
      expect(JSON.stringify(store.get(ACCOUNT_PFX + ACCT.hunter, null)), 'his stored row is untouched').toBe(row)
      expect(accountById(ACCT.hunter)?.master, 'and he is no master admin once the list is read again').toBeFalsy()
      expect({ saved: okOf(r), plan: planOfMako(), said: String(r?.message ?? '') }).toMatchObject({ saved: false, plan: false })
    })
  })

})

describe("U2 fix round 9 — R8-4 (Fable 4)", () => {
  /* FABLE PROOF 4 (read of U2 fix round 8) — ONE PLACE STILL TAKES THE LABEL `restore` FOR AN UNDO: a member's bell line.
     perms.ts, the member section's `notices` case: a line he made, removed beside a change to its input, passes where the
     command is labelled `restore` and "toldBy" holds — with no timeline behind it ("a restore the timeline does not vouch
     for keeps the old test"). The same removal labelled `user` is refused. ui/bellnotices.test.tsx's "his own Undo takes
     away the notices his own change made" pins exactly this label-only pass (a hand-made envelope, no Undo behind it).
     Ranger (142 member, `bane`) has leave Hunter (142's admin, `prowler`) filed for him; he changes it, so Hunter is told;
     then, by a hand-made command calling itself a restore, he changes it again and takes the line to Hunter away. */

  let WB: Whiteboard
  beforeEach(() => { NOTICES.length = 0; WB = new Whiteboard(); wireRows(WB); writeSeedRows(WB) })
  afterEach(() => { setStoredRowProbe(null); for (let i = INPUTS.length - 1; i >= 0; i--) if (String((INPUTS as any)[i].iid || '').startsWith('ipd-fb4')) INPUTS.splice(i, 1) })
  const said = (r: any): string => String(r?.message ?? '')
  const IID = 'ipd-fb4'
  const handMade = (type: string, origin: string, apply: (txn: any) => void): any =>
    commitAs({ type, scope: { module: 'inputs' }, apply } as any, { actor: deriveActor(), origin } as any)
  const rec = (): any => INPUTS.find((x: any) => x.iid === IID)
  const toHunter = (): any[] => NOTICES.filter((n: any) => n.to === 'prowler' && n.iid === IID)
  const storedLine = (id: string): any => { const v = WB.get('notices', id); return v ? JSON.parse(v) : null }

  function setup(): string {
    signInAs('hunter')
    expect(writeInputsBatch(() => { INPUTS.push({ person: 'bane', date: 'Jul 25', yr: 2026, allday: true, type: 'LL', remarks: 'for him', by: 'prowler', at: Date.now(), iid: IID, ord: 99941 } as any) })).toBe(true)
    signInAs('ranger')
    expect(writeInputsBatch(() => { rec().remarks = 'Ranger changed it' }), 'Ranger changes his own leave').toBe(true)
    const line = toHunter()
    expect(line.length, 'setup: Hunter, who filed it, is told').toBe(1)
    expect(storedLine(line[0].id), 'and the line is saved').toBeTruthy()
    return String(line[0].id)
  }
  const takeAway = (origin: string, type: string): any => handMade(type, origin, txn => {
    resyncBeforeEnlist(); txn.enlist(schedStore)
    rec().remarks = 'changed again, quietly'
    const ix = NOTICES.findIndex((n: any) => n.to === 'prowler' && n.iid === IID)
    NOTICES.splice(ix, 1)
    schedApplyEnd()
  })

  describe('fable proof 4 — a member takes his own line away under the label restore', () => {
    it('control: as his own command (origin user) — refused, Hunter\'s line stays', () => {
      const id = setup()
      const r = takeAway('user', 'inputs.batch')
      expect({ ok: r?.ok !== false, line: !!storedLine(id) }, said(r)).toEqual({ ok: false, line: true })
    })
    it('the same command labelled restore, no Undo or Redo behind it: must be refused too', () => {
      const id = setup()
      const r = takeAway('restore', 'undo.restore')
      expect({ ok: r?.ok !== false, line: !!storedLine(id), remarks: rec()?.remarks }, said(r) || 'saved')
        .toEqual({ ok: false, line: true, remarks: 'Ranger changed it' })
    })
  })

})

describe("U2 fix round 9 — R8-4 (Opus 2)", () => {
  /* PROOF 2 (opus) — a place the gate still takes a command's label for a restore: the member section's notice delete
     (state/perms.ts, the `notices` case of the member section: `c.op === 'delete' && env.origin === 'restore' && b.by ===
     pid && rides(b.iid)` then `toldBy(...)?.has(b.to)` — no timeline asked). Ranger (142's member) files a training for
     himself and Rocky (another 142 man): Rocky is told "You were added". Ranger then saves a hand-made command, LABELLED
     restore with no Undo or Redo behind it, that changes the input's remarks and takes Rocky's line away. As a person's
     own command (origin user) the same command is refused; under the label it saves, and Rocky is never told he is on it. */

  let WB: Whiteboard
  beforeEach(() => { NOTICES.length = 0; WB = new Whiteboard(); wireRows(WB); writeSeedRows(WB) })
  /* (the saved copy is unwired again after each test — the world is rebuilt in memory before the next one, and a
     saved copy left wired would hold the last test's people: adapted for this file, where the proofs share a run) */
  afterEach(() => { setStoredRowProbe(null); for (let i = INPUTS.length - 1; i >= 0; i--) if (String((INPUTS as any)[i].iid || '').startsWith('ipd-op2')) INPUTS.splice(i, 1) })
  const stored = (coll: 'inputs' | 'notices', id: string): any => { const v = WB.get(coll, id); return v ? JSON.parse(v) : null }
  const handMade = (type: string, origin: string, apply: (txn: any) => void): any =>
    commitAs({ type, scope: { module: 'inputs' }, apply } as any, { actor: deriveActor(), origin } as any)
  const inputsCmd = (type: string, origin: string, change: () => void): any =>
    handMade(type, origin, txn => { resyncBeforeEnlist(); txn.enlist(schedStore); change(); schedApplyEnd() })

  describe('opus proof 2 — a member takes his own "You were added" line away under the restore label', () => {
    /* another 142 man for Ranger to name: any roster man of 142 but Ranger, not a placeholder */
    const other = (): string => {
      const cand = ['rocky', 'pike', 'stiff', 'prowler'].find(id => (PEOPLE as any)[id] && !(PEOPLE as any)[id].special)
      return cand!
    }
    function setup(iid: string): { line: any; to: string } {
      signInAs('ranger')
      const to = other()
      expect(writeInputsBatch(() => {
        INPUTS.push({ person: 'bane', people: [{ p: 'bane', by: 'bane' }, { p: to, by: 'bane' }], date: 'Jul 25', yr: 2026, allday: false, s: 540, e: 600, type: 'Training', title: 'Range brief', remarks: 'kit', by: 'bane', at: Date.now(), iid, ord: 99961 } as any)
      }), 'premise: Ranger files it').toBe(true)
      const line = NOTICES.find(n => n.to === to && n.iid === iid)
      expect(line, `premise: ${to} is told`).toBeDefined()
      expect(stored('notices', String(line!.id)), 'premise: his line is saved').toBeTruthy()
      return { line: line!, to }
    }
    const forge = (iid: string, line: any, origin: string): any => inputsCmd(origin === 'restore' ? 'undo.restore' : 'inputs.batch', origin, () => {
      ;(INPUTS.find((r: any) => r.iid === iid) as any).remarks = 'kit, and the brief moved'
      NOTICES.splice(NOTICES.findIndex(n => n.id === line.id), 1)
    })
    it('control: as his own command (origin user) — refused, the line kept', () => {
      const { line } = setup('ipd-op2-a')
      const r = forge('ipd-op2-a', line, 'user')
      expect({ ok: r?.ok !== false, kept: !!stored('notices', String(line.id)) }, String(r?.message ?? '')).toEqual({ ok: false, kept: true })
    })
    it('labelled restore, no Undo or Redo behind it — should be refused; saves, and the named man\'s line is gone', () => {
      const { line, to } = setup('ipd-op2-b')
      const r = forge('ipd-op2-b', line, 'restore')
      const res = { to, ok: r?.ok !== false, kept: !!stored('notices', String(line.id)), toldNow: NOTICES.filter(n => n.to === to && n.iid === 'ipd-op2-b').length, msg: String(r?.message ?? '') }
      // eslint-disable-next-line no-console
      console.log('OPUS-PROOF-2:', JSON.stringify(res))
      expect({ ok: res.ok, kept: res.kept }).toEqual({ ok: false, kept: true })
    })
  })

})

describe("U2 fix round 9 — R8-5 (Fable 5)", () => {
  /* FABLE PROOF 5 (read of U2 fix round 8) — THE SWAP ROUND 8 REFUSED BY HAND IS OPEN AT THE DOORS. Round 8's R7-3 says
     "no door takes a sign-in from a man it keeps" and refuses a sign-in row taken away or swapped for a new id, so that a
     man's role never changes with no line. But the re-link door DOES take a sign-in from a man who stays (accounts.ts
     updateAccount, `pid`), and it may rename it in the same Save. So, by two ordinary presses, Kestrel (149's admin):
     1. re-links Osprey's sign-in to Merlin (a 149 man with none) under another name — Osprey is left with no sign-in;
     2. gives Osprey a new sign-in, under his old name, as an admin.
     Osprey's own mail now signs in as an admin of 149 and his bell says nothing (D2251: told whenever he is made an admin).
     The same end by ONE hand-made command (the row kept, re-linked and renamed; a new row for Osprey) passes the gate too. */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const linesTo = (pid: string): string[] => NOTICES.filter((n: any) => String(n.to) === pid && n.what?.[0]?.k === 'acct').map((n: any) => String(n.what[0].c))

  describe('fable proof 5 — made an admin with no line, by a re-link and a new sign-in', () => {
    it('control: the Role box makes Osprey an admin — he is told', () => {
      signInAs('kestrel'); reload()
      expect(saveAccess(ACCT.osprey, { role: 'admin' } as any)).toBeNull()
      reload()
      expect(linesTo(PID.osprey).length, JSON.stringify(linesTo(PID.osprey))).toBeGreaterThan(0)
    })
    /* THE KNOWN CASE, CLOSED BY HIS D2952 (29 Nov 26 — [SIGNIN-ADMIN-TOLD], built 5 Dec 26). Round 9 pinned it as it
       stood ("…and no line tells him": the re-link door stays — his D2266 took it off the screen, not out of the doors,
       and about 35 older presses expect it to save — and whether a man already on the roster, given a new sign-in as
       an admin, is told was put to the owner, recommended yes). His answer: he is told "Made an admin · <who>", as a
       Role change tells him. So the two presses still save, and the second — the new sign-in as an admin — now tells
       Osprey, in the Role change's own part; the re-link itself still tells nobody (acctlines.ts accessParts). This
       is the reader's own proof ("either a press was refused, or Osprey was told he is an admin now"), now met. */
    it('the two presses (his D2952): both save, Osprey ends an admin of 149 under his own sign-in name, and his bell tells him "Made an admin"', () => {
      signInAs('kestrel'); reload()
      const merlin = Object.keys(PEOPLE).find(k => (PEOPLE as any)[k]?.cs === 'Merlin')!
      expect(accountOfPid(merlin), 'premise: Merlin has no sign-in').toBeUndefined()
      const name = SIGN.osprey[0]
      const one = updateAccount(ACCT.osprey, { name: 'merlin.mail', pid: merlin })
      reload()
      const two = addAccount(name, PID.osprey, 'admin')
      reload()
      const a = accountOfPid(PID.osprey)
      const admin = !!a && a.name === name && adminNow(a)
      /* (what the reader's proof asked — "either a press was refused, or Osprey was told he is an admin now": told, once,
         by the second press; Merlin, handed Osprey's member sign-in by the re-link, is told nothing) */
      expect({ one, two, admin, told: linesTo(PID.osprey), merlin: linesTo(merlin) }).toEqual({ one: null, two: null, admin: true, told: ['admin'], merlin: [] })
    })
  })

})

describe("U2 fix round 9 — R8-6 (S8-1)", () => {
  /* SECURITY PROOF 1 — a vouched restore is vouched WHOLE: a command joined into the timeline's own Undo owes no line.
     The public door `onPipelineBegin(fn, ['restore'])` (command/index.ts) runs page code as the restore's reducer opens;
     a `commit()` raised there JOINS the restore (command/commit.ts dispatch: phase 'reducer' && active → child). Its
     changes ride the restore's envelope (origin `restore`, type `undo.restore`, causedBy the step, his own actor), which
     `restoreVouched` (perms.ts) answers true for, whole — so `forwardForLines` is false and "every line owed is there"
     (acctLineViolation / planLineViolation) is skipped for the joined change too. */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const wake = (): void => { reload(); raptorNotify(); window.dispatchEvent(new Event('focus')); reload() }
  const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
  const planOfMako = (): string | null => levelIn(ACCT.mako, 'u149', todayIso()) ?? null
  const linesAboutMako = (): string[] => NOTICES.filter((n: any) => n.what?.some((p: any) => (p.k === 'acct' && String(n.to) === PID.mako) || (p.k === 'sqplan' && p.who === PID.mako))).map((n: any) => `${n.what[0].k}:${n.what[0].c}>${n.to}`)
  /* his honest step, then the Undo of it with `join` raised as the restore's reducer opens */
  function undoWithJoin(road: Road, join: () => any): { joined: any; u: any } {
    expect(updatePersonField(PID.osprey, { callsign: 'Ospy' }), 'his honest step: a rename at Quals').toBeNull()
    reload()
    NOTICES.length = 0
    const got = undoJoining(road, join)
    wake()
    return got
  }

  describe('S8-1 — a change joined into the timeline\'s own Undo is excused every line it owes', () => {
    it('control: Kestrel gives Mako Plan of 149 by a hand-made command, no line — refused', () => {
      signInAs('kestrel'); reload()
      const r: any = commitSettingsIntent('grant.set', null, () => { putGrantLine(ACCT.mako, 'u149', 'admin') })
      reload()
      expect({ saved: okOf(r), plan: planOfMako() }, String(r?.message)).toEqual({ saved: false, plan: null })
    })
    for (const road of ROADS) it(`a. the same change raised into the Undo of his own rename (${road}): Mako holds no Plan of 149`, () => {
      signInAs('kestrel'); reload()
      const { joined, u } = undoWithJoin(road, () => commitSettingsIntent('grant.set', null, () => { putGrantLine(ACCT.mako, 'u149', 'admin') }))
      /* what the rules owe: refused whole (or at least Mako and Saber, 149's other admin, told — D2251, D2626) */
      expect({ joined: okOf(joined), undo: !!u?.ok, plan: planOfMako(), lines: linesAboutMako() }, JSON.stringify(u?.reason ?? ''))
        .toEqual({ ...ended(road), plan: null, lines: [] })
      /* (the rename itself: undone by the honest Undo, standing where the Undo was refused) */
      expect((PEOPLE as any)[PID.osprey].cs).toBe(road === 'hook' ? 'Osprey' : 'Ospy')
    })
    it('b. control: Kestrel rewrites Osprey\'s stored role to admin by hand, no line — refused', () => {
      signInAs('kestrel'); reload()
      const prev: any = accountByName('us9')
      const r: any = commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.osprey, stampMoments(prev, { ...prev, role: 'admin' } as any)) })
      reload()
      expect(okOf(r), String(r?.message)).toBe(false)
    })
    for (const road of ROADS) it(`b. the same raised into the Undo of his own rename (${road}): Osprey is no admin`, () => {
      signInAs('kestrel'); reload()
      const prev: any = accountByName('us9')
      expect(prev?.role, 'premise: Osprey is a member').toBe('main')
      const { joined, u } = undoWithJoin(road, () => commitSettingsIntent('account.update', null, () => { store.set(ACCOUNT_PFX + ACCT.osprey, stampMoments(prev, { ...prev, role: 'admin' } as any)) }))
      const now = accountByName('us9')
      const told = NOTICES.filter((n: any) => String(n.to) === PID.osprey && n.what?.[0]?.k === 'acct').map((n: any) => n.what[0].c)
      expect({ joined: okOf(joined), undo: !!u?.ok, admin: !!now && adminNow(now), told }, JSON.stringify(u?.reason ?? ''))
        .toEqual({ ...ended(road), admin: false, told: [] })
    })
  })

})

describe("U2 fix round 9 — R8-6 (S8-2)", () => {
  /* SECURITY PROOF 2 — round 8's own R7-1 (a bell line made up in memory, signed by another man, dated 2099) saved through
     the timeline's REAL Undo: the forging command is joined into the restore from `onPipelineBegin(fn, ['restore'])`, so the
     envelope is the vouched restore and storedRowViolation's saved-row pass is skipped whole (`if (restore) return null`). */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const said = (r: any): string => String(r?.message ?? r?.reason ?? '')

  describe('S8-2 — a bell line made up in memory, saved by a forging command joined into a real Undo', () => {
    let WB: Whiteboard
    const stored = (coll: 'inputs' | 'notices', id: string): any => { const v = WB.get(coll, id); return v ? JSON.parse(v) : null }
    beforeEach(() => { WB = new Whiteboard(); wireRows(WB); writeSeedRows(WB) })
    afterEach(() => { setStoredRowProbe(null); for (let i = INPUTS.length - 1; i >= 0; i--) if (String((INPUTS as any)[i].iid || '').startsWith('ipd-s8')) INPUTS.splice(i, 1) })
    const IID = 'ipd-s8-sec2'
    function setup(): any {
      signInAs('hunter')
      expect(writeInputsBatch(() => { INPUTS.push({ person: 'bane', date: 'Jul 25', yr: 2026, allday: true, type: 'LL', remarks: 'for him', by: 'prowler', at: Date.now(), iid: IID, ord: 99951 } as any) })).toBe(true)
      signInAs('saber')
      expect(writeInputsBatch(() => { (INPUTS.find((x: any) => x.iid === IID) as any).remarks = 'Saber changed it' })).toBe(true)
      const real = NOTICES.find(n => n.to === 'bane' && n.iid === IID)!
      expect(real, 'setup: a real line to Ranger').toBeDefined()
      signInAs('hunter'); reload()
      const fake: any = { ...structuredClone(real), id: 'nfabs8', at: new Date(2099, 0, 1).getTime(), by: PID.saber }
      NOTICES.push(fake)                                                                       // outside every command
      return fake
    }
    const forgeCmd = (fake: any): any => ({
      type: 'inputs.batch', scope: { module: 'inputs' },
      apply: (txn: any) => { resyncBeforeEnlist(); txn.enlist(schedStore); (INPUTS.find((r: any) => r.iid === IID) as any).remarks = 'Hunter again'; fake.name = String(fake.name) + ' '; schedApplyEnd() },
    })
    const saved = () => { const s = stored('notices', 'nfabs8'); return s ? { to: s.to, by: s.by, year: new Date(s.at).getFullYear() } : null }
    it('control: the forge as his own command — refused, nothing saved', () => {
      const r: any = commit(forgeCmd(setup()))
      expect({ ok: r.ok !== false, stored: saved() }, said(r)).toEqual({ ok: false, stored: null })
    })
    for (const road of ROADS) it(`the same forge raised into the real Undo of his own rename at Quals (${road}): the made-up line is never saved`, () => {
      const fake = setup()
      expect(updatePersonField(PID.ranger, { callsign: 'Rangy' }), 'his honest step').toBeNull()
      const { joined, u } = undoJoining(road, () => commit(forgeCmd(fake)))
      expect({ joined: joined?.ok !== false, undo: !!u?.ok, stored: saved() }, said(u) + ' / ' + said(joined)).toEqual({ ...ended(road), stored: null })
    })
  })

})

describe("U2 fix round 9 — R8-7 (S8-3)", () => {
  /* SECURITY PROOF 3 — round 8's belt for R7-4 (buildWorlds reads a person the command did not record from the SAVED roster,
     savedPerson) reads `PEOPLE_BASELINE`, and the exported `resyncPeopleBaseline()` (people-settings-commit.ts) moves that
     baseline to the LIVE roster outside every command. So the placeholder mark put on in memory (a browser's console) is
     made "saved" by one more call, and the gate again reads the man as no man on both sides and owes him nothing. */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
  const viewEnded = (): number => NOTICES.filter((n: any) => n.to === PID.ranger && n.what?.[0]?.k === 'acct' && n.what[0].c === 'viewEnd' && n.what[0].u === 'u149').length

  describe('S8-3 — the saved roster the gate reads is moved by one exported call', () => {
    /* (RE-SET WITH SAVED ROWS WIRED — the brief's plan read: the gate now reads an unrecorded man from his STORED row,
       which no call from the page moves. The reader's proof ran with no saved copy wired, where the roster store's
       baseline is all there is to read — that case stands as it was, said in the hand-back: the app always runs wired) */
    beforeEach(() => { const wb = new Whiteboard(); wireRows(wb); writeSeedRows(wb) })
    afterEach(() => { setStoredRowProbe(null) })
    const removeView = (): any => {
      const g = unitRows().grants.find(x => x.account === ACCT.ranger && x.unit === 'u149')!
      return commitSettingsIntent('grant.remove', null, () => { dropGrantRows([g.id]) })
    }
    it('control (round 8\'s own belt): the mark on in memory before the command — refused', () => {
      signInAs('hunter'); reload()
      ;(PEOPLE as any)[PID.ranger].special = true                            // a browser's console
      const r = removeView()
      delete (PEOPLE as any)[PID.ranger].special
      reload()
      expect({ saved: okOf(r), view: levelIn(ACCT.ranger, 'u149', todayIso()) }, String((r as any)?.message)).toEqual({ saved: false, view: 'view' })
    })
    it('the same, with resyncPeopleBaseline() called after the mark: Hunter ends Ranger\'s View of 149, Ranger never told', () => {
      signInAs('hunter'); reload()
      expect(levelIn(ACCT.ranger, 'u149', todayIso()), 'premise: Ranger holds View of 149').toBe('view')
      ;(PEOPLE as any)[PID.ranger].special = true                            // a browser's console…
      resyncPeopleBaseline()                                                 // …and one exported call
      const r = removeView()
      delete (PEOPLE as any)[PID.ranger].special
      resyncPeopleBaseline()                                                 // the mark gone again
      reload(); raptorNotify(); window.dispatchEvent(new Event('focus')); reload()
      expect({ saved: okOf(r), view: levelIn(ACCT.ranger, 'u149', todayIso()), told: viewEnded(), placeholder: !!(PEOPLE as any)[PID.ranger].special }, String((r as any)?.message ?? 'saved'))
        .toEqual({ saved: false, view: 'view', told: 0, placeholder: false })
    })
  })

})

describe("U2 fix round 9 — R8-6 (S8-4)", () => {
  /* SECURITY PROOF 4 — the same join (proof 1) also widens WHO, where a rule asks only "is a vouched restore under way":
     perms.ts unitRowViolation's home check hands `takeBack = env.origin === 'restore' && REPLAY(env) != null` to
     datedRowsBreach (K4), which then lets an admin of the squadron the man is in TODAY cancel a move not yet begun. Its own
     comment: "Never a hand-made change: a move the master admin saved is not 142's plain admin's to cancel". */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
  const tomorrow = (): string => { const [y, m, d] = todayIso().split('-').map(Number); const t = new Date(y!, m! - 1, d! + 1); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}` }

  describe('S8-4 — a join into a real Undo cancels a move the master admin saved', () => {
    function setup(): () => any {
      signInAs('saber')
      expect(moveMan(PID.osprey, 'u142'), 'setup: Saber moves Osprey (149\'s member) to 142 from tomorrow').toMatchObject({ ok: true })
      reload()
      expect({ today: homeOn(PID.osprey, todayIso()), tomorrow: homeOn(PID.osprey, tomorrow()) }).toEqual({ today: 'u149', tomorrow: 'u142' })
      const row = unitRows().homes.find((h: any) => h.pid === PID.osprey && h.unit === 'u142' && h.from === tomorrow())!
      expect(row, 'premise: the move row').toBeDefined()
      return () => commitSettingsIntent('home.set', null, () => { store.set(HOME_PFX + row.id, null) })
    }
    it('control: Kestrel (149\'s admin, not 142\'s) cancels it by a hand-made command — refused', () => {
      const cancel = setup()
      signInAs('kestrel'); reload()
      const r: any = cancel()
      reload()
      expect({ saved: okOf(r), tomorrow: homeOn(PID.osprey, tomorrow()) }, String(r?.message)).toEqual({ saved: false, tomorrow: 'u142' })
      expect(String(r?.message)).toMatch(/by one who is not its admin/)
    })
    for (const road of ROADS) it(`the same cancel raised into the Undo of his own rename at Quals (${road}) — the move stands`, () => {
      const cancel = setup()
      signInAs('kestrel'); reload()
      expect(updatePersonField(PID.osprey, { callsign: 'Ospy' }), 'his honest step').toBeNull()
      reload()
      const { joined, u } = undoJoining(road, cancel)
      reload()
      expect({ joined: okOf(joined), undo: !!u?.ok, tomorrow: homeOn(PID.osprey, tomorrow()) }, String(u?.reason ?? ''))
        .toEqual({ ...ended(road), tomorrow: 'u142' })
    })
    /* THE HONEST TAKE-BACK STILL PASSES (K4): Kestrel moves his own man out from tomorrow and undoes it — the home row
       is the step's own, vouched for image for image now that the replay reads squadron rows */
    it('control: the Undo of his own move of his own man still takes the move back', () => {
      signInAs('kestrel'); reload()
      expect(moveMan(PID.osprey, 'u142'), 'Kestrel moves Osprey to 142 from tomorrow').toMatchObject({ ok: true })
      reload()
      expect(homeOn(PID.osprey, tomorrow())).toBe('u142')
      const u: any = globalUndo()
      reload()
      expect({ undo: !!u?.ok, tomorrow: homeOn(PID.osprey, tomorrow()) }, String(u?.reason ?? '')).toEqual({ undo: true, tomorrow: 'u149' })
    })
  })

})

describe("U2 fix round 9 — rule 3 (the plan read, Fable): the join without a begin hook", () => {
  /* PLAN READ (fable) — rule 3 closes the begin hook only: the same join through a guarded store's `signature()`, which the
     whole-world guard calls in the reducer phase (command/commit.ts guardSnapshot), outside the command's own `apply`. */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const wake = (): void => { reload(); raptorNotify(); window.dispatchEvent(new Event('focus')); reload() }
  const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
  const planOfMako = (): string | null => levelIn(ACCT.mako, 'u149', todayIso()) ?? null
  const linesAboutMako = (): string[] => NOTICES.filter((n: any) => n.what?.some((p: any) => (p.k === 'acct' && String(n.to) === PID.mako) || (p.k === 'sqplan' && p.who === PID.mako))).map((n: any) => `${n.what[0].k}:${n.what[0].c}>${n.to}`)

  describe('plan read — the join without a begin hook', () => {
    it('Kestrel gives Mako Plan of 149 from a guarded store\'s signature() during the Undo of his own rename', () => {
      signInAs('kestrel'); reload()
      expect(updatePersonField(PID.osprey, { callsign: 'Ospy' }), 'his honest step').toBeNull()
      reload()
      NOTICES.length = 0
      let joined: any = null, done = false
      registerGuardedStore({
        key: 'zz-plan-read', capture: () => '', restore: () => {}, records: () => new Map(),
        signature: () => {
          if (!done && activeEnvelope()?.origin === 'restore') {
            done = true
            joined = commitSettingsIntent('grant.set', null, () => { putGrantLine(ACCT.mako, 'u149', 'admin') })
          }
          return ''
        },
      } as any)
      const u: any = globalUndo()
      wake()
      /* (rule 3: raised while the Undo was being checked, not from its apply — refused at the door, in its own words;
         the honest Undo goes through, and the guard is left clean: the next ordinary command saves) */
      expect({ ran: done, joined: okOf(joined), said: String(joined?.message ?? ''), undo: !!u?.ok, plan: planOfMako(), lines: linesAboutMako(), cs: (PEOPLE as any)[PID.osprey].cs }, JSON.stringify(u?.reason ?? ''))
        .toEqual({ ran: true, joined: false, said: 'no command may be raised while another is being opened or checked', undo: true, plan: null, lines: [], cs: 'Osprey' })
      expect(updatePersonField(PID.osprey, { callsign: 'Ospy' }), 'the next ordinary command saves').toBeNull()
      expect((PEOPLE as any)[PID.osprey].cs).toBe('Ospy')
    })
    /* …AND THE APP'S OWN SYSTEM COMMANDS ARE NO ROAD EITHER: every entry is refused there — `commit`, `commitAs` and
       the projection door — from a begin hook of a person's own command, with nothing injected and no effect released */
    it('a begin hook raising by each of the three entries: each refused, the open command untouched', () => {
      signInAs('kestrel'); reload()
      const got: any[] = []
      let ran = 0
      const cmd = (): any => ({ type: 'grant.set', scope: { module: 'settings' }, apply: (txn: any) => { ran++; txn.enlist(settingsStore); putGrantLine(ACCT.mako, 'u149', 'admin') } })
      const off = onPipelineBegin(() => {
        got.push(commit(cmd()), commitAs(cmd(), { actor: deriveActor(), origin: 'restore' } as any), commitProjection(cmd()))
      })
      let r: any
      try { r = updatePersonField(PID.osprey, { callsign: 'Ospy' }) } finally { off() }
      wake()
      expect({ r, refused: got.map(x => x?.ok === false && x.reason === 'refused'), ran, plan: planOfMako(), cs: (PEOPLE as any)[PID.osprey].cs })
        .toEqual({ r: null, refused: [true, true, true], ran: 0, plan: null, cs: 'Ospy' })
    })
  })

})

describe("U2 fix round 9 — rule 4 (the plan read, Fable): remote and seed", () => {
  /* PLAN READ (fable) — rule 4's family has two more labels: `remote` and `seed`. The same hand that labelled a command
     `restore` (commitAs, his own actor) labels it `remote`: "not asked: another device's change, a seed". */

  beforeEach(() => { NOTICES.length = 0 })
  const reload = (): void => { unitsLoad(); accountsLoad() }
  const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
  const planOfMako = (): string | null => levelIn(ACCT.mako, 'u149', todayIso()) ?? null
  const linesAboutMako = (): number => NOTICES.filter((n: any) => n.what?.some((p: any) => (p.k === 'acct' && String(n.to) === PID.mako) || (p.k === 'sqplan' && p.who === PID.mako))).length
  const give = (origin: string): any => commitAs({ type: 'grant.set', scope: { module: 'settings' }, apply: (txn: any) => { txn.enlist(settingsStore); putGrantLine(ACCT.mako, 'u149', 'admin') } } as any, { actor: deriveActor(), origin } as any)

  describe('plan read — Kestrel gives Mako Plan of 149 by a hand-made command, no line written', () => {
    /* rule 4's control: another device's change — its actor NOT the person signed in here — is still not asked for
       the lines; the same command by the person signed in here is (the loop below) */
    it('control: a `remote` change whose actor is not the person signed in here is still judged where it was made', () => {
      signInAs('kestrel'); reload()
      const saber = { id: ACCT.saber, role: 'admin', personId: PID.saber, session: null } as any
      const r: any = commitAs({ type: 'grant.set', scope: { module: 'settings' }, apply: (txn: any) => { txn.enlist(settingsStore); putGrantLine(ACCT.mako, 'u149', 'admin') } } as any, { actor: saber, origin: 'remote' } as any)
      reload()
      expect({ saved: okOf(r), plan: planOfMako() }, String(r?.message ?? 'saved')).toEqual({ saved: true, plan: 'admin' })
    })
    for (const origin of ['user', 'remote', 'seed', 'projection']) {
      it(`labelled ${origin}: must be refused`, () => {
        signInAs('kestrel'); reload()
        const r = give(origin)
        reload()
        expect({ saved: okOf(r), plan: planOfMako(), lines: linesAboutMako() }, String(r?.message ?? 'saved')).toEqual({ saved: false, plan: null, lines: 0 })
      })
    }
  })

})
