I found one hole. It is new with U2L and has a failing test. No reader is shown 149's news who should not be, but an honest Undo is now refused.

## FINDING 1 (medium): the Undo of "made a master admin" or of a Plan change is refused when one of its readers has since lost his Plan

**Set-up.** The U2L file's own world: Mako, 150's admin, is given Plan of 149 by Kestrel, so he reads 149's lines.

**The presses:**
1. Saber, the master admin, makes Hunter a master admin. Kestrel and Mako each get "Plan of 149 ended: made a master admin · Saber".
2. Mako opens his bell and reads it.
3. Kestrel, 149's own admin, ends Mako's Plan of 149 on Admin → Users from his own device. Mako is no longer a reader of 149.
4. Saber presses Undo on his own last step. Nobody has changed Hunter since (D148).

**What happens.** The Undo is refused: "That couldn't be completed just now." Hunter's Plan of 149 does not come back.
- The cause is the new answer step (decision 2). It writes Mako a fresh "Given Plan of 149 · Saber", because Mako had read the line the Undo takes away.
- The commit gate rightly refuses a line to someone who is no longer one of 149's readers ("a squadron's Plan line answering no line this Undo or Redo takes back or puts back"), and that refuses the whole Undo.
- The control proves the cause: with Mako not having read, the same Undo goes through and his line simply goes.
- Before U2L a read squadron line was simply taken away, so this Undo went through.

**What should happen.** The Undo goes through and Mako, no longer 149's reader, is told nothing more about 149. His old line simply goes, as an unread one does.
- D2626 and D2808 define the readers as the squadron's admins, its Plan holders and the master admins.
- The brief's "Press hardest on" lists "every honest press now refused" as a fault, and decision 2's answer must go to the readers the restore owes.
- The same shape breaks the Undo of U2's own "Given Plan of 149" and "Plan of 149 ended" lines. Those come from Admin → Users' one Save and are undone far more often, so this is not limited to master admins.
- The Undo is also refused if the reader stopped being 149's admin by a move or a role change.

**Cause.** In `raptor-port/src/state/acctlines.ts`, `planFollowUps`, around lines 328–337, the loop `for (const n of owed)` answers every reader who read the taken line (`to = n.to`). It never asks whether that reader is still in the squadron's audience on the world as it stood before the restore. The gate, `raptor-port/src/state/perms.ts`, `planLineViolation`, around lines 4876–4883, accepts an answer only where `o = owed.get(key)` exists. `owed` is built from `adminLineAudience(l.u, today, w.rowsB, w.acctB, w.personB)` around line 4846, so a former reader has no owed entry and the gate refuses. The gate is right; the writer is wrong.

**Fix, step by step:**
1. In `planFollowUps`, just after `if (!a) continue` and before `const l = planLinesOf(...)`, add:
   `if (!adminLineAudience(u, today, rowsB, [...acctB.values()].filter((x): x is Account => !!x)).includes(to)) continue`
   - `adminLineAudience` and `Account` are already imported in that file.
   - `rowsB` and `acctB` are already the world before the restore: for an Undo, the rows after the step with every change since kept. That is the world the gate reads.
   - A reader who has left gets no answer; his old line is simply taken away.
2. Leave the gate as it is.
3. Keep the proof below as a standing test.
4. Add the same case for a U2 line (Kestrel ends Hunter's Plan of 149, Mako reads, Saber ends Mako's Plan, Kestrel undoes).
5. Add the Redo direction too. It already refuses there for the line put back, which is older and not part of this finding.

I tried this fix in my copy:
- The proof turned green (2 passed).
- The builder's `src/state/msq-s2-u2l-lines.test.ts` stayed green (33 of 33).
- I then put the original file back and confirmed the proof fails again.

**The failing test**, `D:/rr/s2-222u2l-security/raptor-port/src/state/zz-security-1.test.ts`. I ran it alone with `npx vitest run src/state/zz-security-1.test.ts`. It printed "Tests 1 failed | 1 passed (2)": the control passed, and the read case failed with
`the commit gate's refusals: expected [ Array(1) ] to deeply equal []` / `+ "a squadron's Plan line answering no line this Undo or Redo takes back or puts back (notices/…)"`.

```ts
// @vitest-environment jsdom
/* SECURITY READ OF U2L — proof 1: an Undo's answer (decision 2, acctlines.ts planFollowUps) goes to a reader who has
   since stopped being one of that squadron's readers — and the commit gate, rightly refusing that line, refuses the
   whole Undo.
   Set-up (the U2L file's own): Mako, 150's admin, given Plan of 149 by Kestrel — a reader of 149's lines.
   1. Saber (master admin) makes Hunter a master admin: Kestrel and Mako each told "Plan of 149 ended: made a master admin".
   2. Mako reads his bell (or, the control, does not).
   3. Kestrel (149's own admin), on his own device, ends Mako's Plan of 149 on Admin → Users: Mako is no longer 149's reader.
   4. Saber presses Undo (his own last step, D148 — nobody has since changed Hunter).
   Expected: the Undo goes through, Hunter's Plan of 149 comes back, and Mako — no longer 149's reader — is told nothing
   more about 149 (his old line simply goes, as an unread one does). */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, PID, ACCT, on, mem } from '../test-support/msq-world'
import { NOTICESEEN_PFX, noticeSeenLoad } from './noticeseen'
import { NOTICES, noticeWords, type Notice } from './notices'
import { saveAccess, setMaster, accountsLoad, levelIn, signIn, sessionFor } from './accounts'
import { unitsLoad, todayIso } from './units'
import { setSession, setMe, SESSION } from './auth'
import { invariants } from '../command/harness'
import { PEOPLE } from '../engine/people'
import { globalUndo } from '../undo/timeline'

withThird()
beforeEach(() => {
  on(15, 8)
  signInAs('kestrel')
  const bad = saveAccess(ACCT.mako, { grants: { u149: 'plan' } })
  if (bad) throw new Error(`set-up: Kestrel could not give Mako Plan of 149 — ${bad}`)
  signOut()
  NOTICES.length = 0
  on(15, 9)
})
const cs = (pid: string): string => String((PEOPLE as any)[pid]?.cs ?? pid)
const isSq = (n: Notice): boolean => ((n.what || [])[0] as any)?.k === 'sqplan'
const aboutHunter = (): string[] => NOTICES.filter(n => isSq(n) && (n.what[0] as any).who === PID.hunter).map(n => {
  const w = noticeWords(n)
  return `${cs(n.to)} ← ${w.name} · ${w.what}${w.who ? ` · ${w.who}` : ''}`
}).sort()
const hasReadAll = (pid: string): void => { mem[`sqn142_${NOTICESEEN_PFX}${pid}`] = JSON.stringify({ upto: Date.now(), ids: [] }); noticeSeenLoad() }

function scenario(makoReads: boolean): void {
  signInAs('saber')
  expect(setMaster(ACCT.hunter, true).ok).toBe(true)
  expect(aboutHunter(), 'the premise: both readers told').toEqual([
    'Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber',
    'Mako ← Hunter · Plan of 149 ended: made a master admin · Saber',
  ])
  on(15, 10); if (makoReads) hasReadAll(PID.mako)
  on(15, 10, 20)
  /* (Kestrel on his own device: Saber's session, and his Undo list, held on Saber's — msq-s2-u2-replay's pattern) */
  const saberS = SESSION
  setSession(sessionFor(signIn('ad9', 'a9'))); setMe(PID.kestrel)
  expect(saveAccess(ACCT.mako, { grants: { u149: 'none' } }), 'Kestrel ends Mako\'s Plan of 149').toBeNull()
  unitsLoad(); accountsLoad()
  expect(levelIn(ACCT.mako, 'u149', todayIso()), 'the premise: Mako no longer plans 149').toBeNull()
  on(15, 10, 40)
  setSession(saberS); setMe(PID.saber)
  const seen: string[] = []
  const inv: any = invariants().find(i => i.id === 'member-writes-own')
  const orig = inv.check
  inv.check = (env: any) => { const x = orig(env); if (x) seen.push(String(x)); return x }
  let r: any
  try { r = globalUndo() } finally { inv.check = orig }
  expect(seen, 'the commit gate\'s refusals').toEqual([])
  expect(r.ok, `Saber's honest Undo of his own step: ${r.reason ?? r.message ?? ''}`).toBe(true)
  unitsLoad(); accountsLoad()
  expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'his Plan of 149 back').toBe('admin')
  expect(aboutHunter().filter(l => l.startsWith('Mako')), 'Mako, no longer 149\'s reader, told nothing new about 149').toEqual([])
}

describe('security 1 — an Undo answers a man who is no longer the squadron\'s reader', () => {
  it('(control) Mako had NOT read: the Undo goes through, his line simply goes', () => { scenario(false) })
  it('Mako HAD read: Saber\'s Undo of "made a master admin" still goes through and tells Mako nothing', () => { scenario(true) })
})
```

## Where I pressed and found nothing (explicit negatives)

**The app's own posting pass, run as its own command** (`perms.ts planLineViolation`, around lines 4807–4823):
- A line saves only as "posted out overseas" or "deleted".
- It saves only for a man whose posting ran in that very pass with that outcome. That is read by the shared `postingRanIn` check, which the pass's own rule has already held against the saved posting.
- Each line must be unsigned, new, with no `ref`, dated today, to the 149 readers as they stood before the pass, never the man himself, one per reader.
- A forged pass through the projection door is the filed [GATE-APP-ACTOR-DOORS] and needs the browser's developer tools (D2955), so it is not a finding.

**The posting pass's new exception for Plan lines** (`perms.ts` around line 1558):
- It lets through only notices carrying a squadron Plan line, and each is judged whole by the Plan-line rule.
- That rule's shape check needs exactly one part, so a mixed line such as a posting part plus a Plan part is refused.
- A rewrite or removal is refused because a pass line must be new.
- No other kind of notice gets in.

**`person.delete`'s new notice row in the command table:**
- This table only says which roles may run a command, and admins may already create notices, so the row widens nothing.
- Every other notice in a delete is still judged by the change-level rules, `adminOwnerViolation` among them.
- `docs/data-model.md` §11 matches: both the Person row and the Notice row name the delete's lines (D200).

**Each ending is tied to its commands:**
- "archived" only by Archive, and only for a man newly archived in that command. Archive sets him as archived by an admin, so it can never owe "overseas".
- "overseas" only by a Post out whose posting ran in that same command.
- "deleted" only by the hand delete, or by a Post out that ran a Delete posting.
- "master" only where the master mark is newly set in that command: by setting the mark, by Admin → Users' one Save, or by a verified Undo or Redo. The Undo of an "unmake master" writes nothing.
- U2's own four line kinds are unchanged.

**Never to the man, never to the presser, one per reader:**
- The writer leaves out the presser and the man.
- The gate leaves out the actor and the man, and refuses a second line to the same reader.
- The writer writes each line once per command, so a Post out run at once tells once (checked against the builder's test 2).
- The app's pass has no presser, so a signed-in admin who woke it is rightly a reader (§3.4).

**The signer (decision 7):**
- A pass raised inside any command other than the Post out that saved that very posting is set aside and runs afterwards as the app's own command, unsigned.
- I checked that setting it aside cannot fail while a command is being worked out.
- The foreign pass always waits until no command is running and always writes unsigned.
- The Post out that saved the posting runs it inside, signed. The marker for which man it saved is held only while that command runs and put back afterwards, so nesting cannot leak it.
- A joined command that is refused drops the set-aside run, and the next wake runs the posting again. Nothing is doubled, because a posting is marked done once it runs.

**Order against a move:** U2's rule that a mover's posting waits behind his move's telling is untouched.

**Archive, Delete or Restore on the day a posting falls due:**
- The posting waits behind the press.
- An Overseas posting then finds the man already archived, so no second line is written.
- A deleted man's posting does not run.

**The hand delete:**
- What he held is read before the delete, and his gone account is walked.
- Only Plans of squadrons other than his home count, so a master admin, who holds no grants, sends none.
- A man already archived sends none, because the archive ended his grants (the builder's pin).

**Decision 2's gate route:**
- An answer is accepted only inside a verified Undo or Redo.
- It must name a line that this same restore takes away or puts back: the same reader, man and squadron, in the words the restore owes, once each.
- A line carrying `ref` anywhere else is refused.
- The writer's "had he read it" uses the device's copy of the reader's read record, not the saved one. The gate never relies on it, so this is not a permission question.

**Not findings:**
- Two copies of "made a master admin" to Kestrel on a Redo, after he read the answer, is the designed fresh copy, mirrored from his own account's lines.
- A Redo that puts a line back to a former reader was already refused before U2L.

## Summary
- Finding 1 (medium): an Undo of "made a master admin", or of a U2 Plan given or ended, is refused when one of its readers had read the line and has since lost his Plan of that squadron. The answer step writes to readers who have left, and the gate rightly refuses that line. Fix in `planFollowUps`: answer only readers still in the squadron's audience before the restore (trial fix green, 2/2 and 33/33).

Apart from that, no hole found.