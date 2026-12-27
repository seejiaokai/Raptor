## Report: opus reader, blind read of U2L (D2808's four bell lines)

I read the whole brief at READ-BRIEF.md, BRIEF 2 head first with decisions 1–7, and the patch. I judged the finished code in my copy: acctlines.ts, perms.ts (planLineViolation, postingRanIn, postingPassViolation), sync.ts (runLoadedPostings, takeBack/postOut, archivePerson, acctNoticesReversed), person-delete.ts and notices.ts.

**One finding survives.** I wrote it as a failing test and proved its cause with the gate's own reason. I then checked the fix by applying it in my copy and putting the code back afterwards, so the code in the copy is unchanged.

---

### Finding 1 (medium): an Undo's answer goes to a reader who is no longer one, so the honest Undo is refused

**Who and set-up.** The test world with three squadrons (withThird). As in the builder's file, Kestrel has given Mako Plan of 149, so Kestrel and Mako both read 149's lines.

**The presses:**
1. Saber, the master admin, makes Hunter a master admin. Kestrel and Mako each get "Hunter · Plan of 149 ended: made a master admin · Saber".
2. Mako reads his bell.
3. On his own device, Kestrel takes Mako's Plan of 149 away. This is Kestrel's change, not Saber's, so Saber's Undo list still holds the master mark.
4. Saber presses Undo. That is his own last step, which D148 allows.

**What happens.** The whole Undo is refused: "That couldn't be completed just now." The gate's reason is "a squadron's Plan line answering no line this Undo or Redo takes back or puts back". Hunter stays a master admin and his Plan of 149 does not come back. A retry is refused the same way, because nothing about Mako's read record or his rights changes. Taking the mark off by its own door brings nothing back either ("Taken off, nothing comes back"), so the only way to restore Hunter's Plan of 149 is to give it again by hand.

**What should happen.** The Undo goes through: the mark comes off, Hunter's Plan of 149 comes back, and Kestrel's line is answered if he had read it. Mako is no longer one of 149's readers, so he is sent no answer. The rulings behind this:
- Decision 2 and D2437: a read line is answered for that squadron's readers.
- D2654 E6: who is told is everyone who gets that squadron's admin lines.
- The brief's "every honest press now refused is a fault too".

The control case shows the read is the only cause: when Mako had not read, the same Undo goes through.

The same refusal follows whenever the reader who had read leaves 149's readers between the step and its Undo by someone else's change: his Plan taken, his sign-in suspended, made a member, or moved.

**Cause.**
- `raptor-port/src/state/acctlines.ts`, `planFollowUps`, lines 328–337 of the copy. It answers every read line the Undo takes away, addressed to that line's original reader (`to = n.to`). It never asks whether that reader is still one of the squadron's readers in the restore's world. The only filter is `noticePlanLine`'s `here(t)`, which checks the roster only, not rights or a suspended sign-in.
- `raptor-port/src/state/perms.ts`, `planLineViolation`, in the answer branch (patch lines 1170–1182). It requires `o = owed.get(to|who|u)`, and `owed` is built only from `adminLineAudience(l.u, today, w.rowsB, w.acctB, w.personB)`, the readers before the restore. Mako is not in that list, so `!o` is true and the command is refused.

So the writer and the gate disagree about who is owed an answer.

**Fix, step by step:**
1. In `planFollowUps` (acctlines.ts), after `if (!l) continue;` and before `done.add(k)`, add:
   `if (!adminLineAudience(u, today, rowsB, [...acctB.values()].filter((x): x is Account => !!x)).includes(to)) continue`
2. Why these inputs work: `rowsB` and `acctB` in that function are already the restore's own before-world:
   - for an Undo, the step's after images laid over the live rows;
   - for a Redo, the step's before images.

   These match the gate's `w.rowsB` and `w.acctB`. People are read live, and the restore does not touch archive or delete marks (D350). `adminLineAudience` and `Account` are already imported in that file.
3. Keep the gate as it is. It is right to refuse an answer to someone who is not a reader.
4. Add zz-opus-1 below as a test, and add the same case for a reader suspended in between.

**Checked:** with step 1 applied in my copy, zz-opus-1 passed 2 of 2, msq-s2-u2l-lines passed 33 of 33 and msq-s2-u2-lines passed 26 of 26. I then copied the original acctlines.ts back; it has no probe line left, and zz-opus-1 fails again as it did before.

**The failing test.** `raptor-port/src/state/zz-opus-1.test.ts`, run alone. It printed "Tests 1 failed | 1 passed (2)". The control passed. The main case failed with `ok: false` and the gate saying "a squadron's Plan line answering no line this Undo or Redo takes back or puts back (notices/nmrlh2neoz7wn)".

```ts
// @vitest-environment jsdom
/* opus reader, proof 1 — decision 2's answer goes to a reader who is no longer one: the honest Undo is refused.
   Set-up as msq-s2-u2l-lines (Mako given Plan of 149 by Kestrel). Saber makes Hunter a master admin: Kestrel and Mako
   each get "Plan of 149 ended: made a master admin · Saber". Mako reads his bell. Kestrel (149's admin), on his own
   device, then takes Mako's Plan of 149 away — nothing of Saber's. Saber presses Undo (his own last step: the mark).
   Expected: the Undo goes through (the mark off, Hunter's Plan of 149 back); Mako, no longer a reader of 149's lines,
   is sent no answer. The control: the same with Mako NOT having read — the Undo goes through. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, PID, ACCT, on, mem } from '../test-support/msq-world'
import { NOTICESEEN_PFX, noticeSeenLoad } from './noticeseen'
import { NOTICES, noticeWords, type Notice } from './notices'
import { saveAccess, setMaster, accountsLoad, levelIn, ACCOUNTS_LIST, signIn, sessionFor } from './accounts'
import { setSession, setMe, SESSION } from './auth'
import { unitsLoad, todayIso } from './units'
import { PEOPLE } from '../engine/people'
import { globalUndo } from '../undo/timeline'
import { invariants } from '../command/harness'

withThird()
beforeEach(() => {
  on(15, 8)
  signInAs('kestrel')
  const bad = saveAccess(ACCT.mako, { grants: { u149: 'plan' } })
  if (bad) throw new Error(`set-up: ${bad}`)
  signOut()
  NOTICES.length = 0
  on(15, 9)
})
const cs = (pid: string): string => String((PEOPLE as any)[pid]?.cs ?? pid)
const isSq = (n: Notice): boolean => ((n.what || [])[0] as any)?.k === 'sqplan'
const sq = (): string[] => NOTICES.filter(isSq).map(n => { const w = noticeWords(n); return `${cs(n.to)} ← ${w.name} · ${w.what}${w.who ? ` · ${w.who}` : ''}` }).sort()
const hasReadAll = (pid: string): void => { mem[`sqn142_${NOTICESEEN_PFX}${pid}`] = JSON.stringify({ upto: Date.now(), ids: [] }); noticeSeenLoad() }
function gateSays(fn: () => void): string[] {
  const inv: any = invariants().find(i => i.id === 'member-writes-own')
  const orig = inv.check
  const seen: string[] = []
  inv.check = (env: any) => { const r = orig(env); if (r) seen.push(String(r)); return r }
  try { fn() } finally { inv.check = orig }
  return seen
}
function scenario(makoReads: boolean): { ok: boolean; said: string[] } {
  signInAs('saber')
  expect(setMaster(ACCT.hunter, true).ok).toBe(true)
  expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber', 'Mako ← Hunter · Plan of 149 ended: made a master admin · Saber'])
  on(15, 10); if (makoReads) hasReadAll(PID.mako)
  on(15, 10, 20)
  /* (Kestrel, on another device — the msq-s2-u2fix-redo pattern: Saber's Undo list kept) */
  const sab = SESSION
  setSession(sessionFor(signIn('ad9', 'a9'))); setMe(PID.kestrel)
  expect(saveAccess(ACCT.mako, { grants: { u149: 'none' } }), 'Kestrel takes Mako\'s Plan of 149').toBeNull()
  setSession(sab); setMe(PID.saber); unitsLoad(); accountsLoad()
  expect(levelIn(ACCT.mako, 'u149', todayIso()), 'the premise: Mako no longer a 149 reader').toBeNull()
  on(15, 10, 40)
  let ok = false
  const said = gateSays(() => { ok = globalUndo().ok })
  unitsLoad(); accountsLoad()
  return { ok, said }
}

describe('opus 1 — an Undo of made-master after a reader who had read lost his Plan of 149', () => {
  it('control: Mako had NOT read — the Undo goes through', () => {
    const r = scenario(false)
    expect(r).toEqual({ ok: true, said: [] })
    expect(ACCOUNTS_LIST.find(a => a.id === ACCT.hunter)?.master).toBeFalsy()
  })
  it('Mako HAD read: the Undo is not refused, and no answer goes to a man who is no longer 149\'s reader', () => {
    const r = scenario(true)
    expect(r, 'Saber\'s honest Undo').toEqual({ ok: true, said: [] })
    expect(ACCOUNTS_LIST.find(a => a.id === ACCT.hunter)?.master, 'the mark off').toBeFalsy()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'his Plan of 149 back').toBe('admin')
    expect(sq().filter(l => l.startsWith('Mako ← Hunter · Given')), 'no answer to a non-reader').toEqual([])
  })
})
```

---

### Explicit negatives: where I pressed and found nothing

- **A move on the same day.** `src/state/zz-opus-2.test.ts`, run alone: 2 of 2 passed.
  - Saber saves Hunter's move 142 → 150 and archives him the same day: "archived · Saber" once to each of Kestrel and Mako, and no "he moved to 150" line after midnight.
  - The same with an Overseas posting run at once: "posted out overseas · Saber" once each, nothing after midnight.
- **Decision 7, other doors.** `src/state/zz-opus-3.test.ts`, run alone: 3 of 3 passed. Hunter's Overseas posting falls due on the 16th, and before any wake Saber presses one of three doors that write the loaded war: a Restore of Ranger, the hand delete of Ranger, or Ranger's SANS Post out from today. Each time:
  - Saber's own press goes through;
  - Hunter's posting runs once, as the app's own;
  - the line is unsigned, once each to Kestrel, Mako and Saber.
- **When a pass waits and when it runs inside.**
  - Inside a command, `deferEffect` always succeeds, so a pass joined into any command but the Post out that saved that very posting always waits. I found no road where it runs inside and signs with another presser's name.
  - `POSTOUT_SAVING` is set and put back around the Post out's whole body, which also covers a Post out queued behind another command. Only `postOut` sets it; "Undo post out" passes nothing.
  - A pass raised under a projection waits as before, and the foreign pass waits whenever it is raised inside a command.
- **A Post out pressed today is always signed.** Post out is pressed on the war in view, so the posting runs in the loaded pass, inside its own Post out. I found no road from the app's controls for open point 4's "war not loaded" case.
- **Refusal of the command a pass was waiting behind.** The waiting work is thrown away with the refused command. A later pass sets it aside again (its key compares the command) or runs it on its own. It is delayed, never lost, and the in-flight set stops it running twice.
- **Writer and gate agree on the four endings.**
  - The ending is worked out from the man's own marks before and after: `planEndHow` on the snapshot taken before the command, against the gate's people before and after.
  - A delete's own mark (`archivedBy 'del'`) is checked before an archive's.
  - A hand delete of a man already archived owes nothing.
  - Changing an Overseas posting that already ran to a Delete owes nothing, because his Plan ended at the archive.
- **Each ending is tied to its command.** The only roads that archive are Archive (archivedBy 'admin') and the posting pass (archivedBy 'po'). The only roads that set the master mark are the mark's own door and Admin → Users' Save.
- **The answer path in the gate is narrow.**
  - A line carrying `ref` is refused outside a verified restore. It needs a replayed target of the same reader, man and squadron, words the restore owes, and one answer per reader, man and squadron.
  - The pass's own lines with `ref` are refused.
  - The new skip in `postingPassViolation` covers only squadron Plan lines. Those are judged whole in `planLineViolation`, whose pass branch refuses anything with a before-image, a signature, a `ref`, a wrong shape, a reader not owed, or a second line to one reader.
- **Who reads the lines.**
  - Never the man himself (gate and writer).
  - Never the presser (the gate's `self`, the writer's exclusion of `by`).
  - In the app's own pass, the signed-in admin who woke it is a reader, as §3.4 says.
- **Restore and "Undo post out" after an overseas run** write no new squadron line, and the overseas line stays, as decision 1 says.
- **Not findings (observations only).** Both follow `acctFollowUps`' existing shape, which decision 2 adopts.
  - After a Redo the reader holds both the original line put back and a fresh unread copy.
  - A fresh copy written during a Redo is not taken away by a second Undo.

---

### Summary
- **Finding 1 (medium):** when a reader who had read a squadron Plan line stops being one of that squadron's readers before the presser's Undo, the Undo writes him an answer the gate refuses. The presser's honest Undo of "made a master admin", or of any of U2's lines, is then refused every time and the man's Plan does not come back. Fix: in `planFollowUps`, answer only readers in the restore's before-world audience (`adminLineAudience` over its `rowsB`/`acctB`).

No other hole found.