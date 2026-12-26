# Blind read of U2L fix round 1 — reader: fable

**Model:** Fable 5.2 (`claude-fable-5-2`), a fresh helper.

**The report file was NOT written.** The file tool refused `…\scratchpad\read223\fable\report.md` ("Subagents should return findings as text, not write report files"). I did not go round that refusal with a shell write. This message is the whole report; please save it yourself if a file is wanted. (The folder `read223\fable` exists, empty.)

Worked only in `D:\rr\s2-223f1-fable`. Read: the brief whole, BRIEF 2 (head first), `READ-U2L-FIX1.patch` whole, and the finished code it lands in (`state/acctlines.ts` whole; `state/perms.ts` postingRanIn, postingPassViolation, planLineViolation, the order of judgement; `leavewar/sync.ts` runLoadedPostings, runForeignPosting(s), takeBack, postOut, restoreBody, acctNoticesReversed; `leavewar/state/store.ts` setPostOut, markPostingDone, forgetPersonFrom; `state/undo-wire.ts` acctLineLeftOut and the hooks; `undo/timeline.ts` applyRestore / restoreCommit). Two proof files written and run, one at a time; no full suite, no build.

**Result: one finding (medium). Both fixes of round 1 do what they say. The finding is a road that ends in fault 2's own failure — an honest Undo refused for good — and one of its two ways in runs through fault 2's fix.**

---

## Finding 1 (medium) — a second Undo, after a Redo that left a reader's line out, is refused for good

### The concrete failure
- **Who:** Saber (master admin), Hunter (142's admin, holds Plan of 149), Kestrel (149's admin), Mako (150's admin, holds Plan of 149).
- **The presses, all by the app's own controls:**
  1. Saber makes Hunter a master admin. Kestrel and Mako each get "Plan of 149 ended: made a master admin · Saber".
  2. Mako reads his bell.
  3. Kestrel ends Mako's Plan of 149 (his own device).
  4. Saber presses Undo. It works (fix round 1): Mako is no reader now, his line simply goes, no answer.
  5. Saber presses Redo. It works: Kestrel's line is put back; Mako's is left out, as he is not among 149's readers (`undo-wire.ts acctLineLeftOut`).
  6. Kestrel gives Mako Plan of 149 again.
  7. Saber presses Undo again.
- **What happens:** the Undo is refused. The gate's reason: "a squadron's Plan line answering no line this Undo or Redo takes back or puts back". Hunter stays a master admin; Saber cannot take his own step back. Nothing in the cause changes between presses, so it stays refused for as long as Mako remains a reader of 149.
- **A second way in, with no help from the fix's new filter** (proved too, with the retry): at step 4 Mako is still a reader and is answered ("Given Plan of 149 · Saber"); Kestrel ends Mako's Plan after that Undo; then 5, 6, 7 as above — refused, and refused again on a retry.
- **What should happen:** the Undo goes through (D148: his own step, nobody else changed the same thing), and Mako gets no answer — this Undo took no line of his (decision 2: "never an answer to a line the restore did not take"; D2437, D1693: a read line *taken back* is answered).
- **Why medium, not high:** it needs Undo, Redo, Undo of one step with another admin's two changes of the reader in between. But the end state is fault 2's own: an honest Undo refused for good, in generic words.

### The cause
`raptor-port/src/state/acctlines.ts planFollowUps`, the `owed` filter (lines 313–316):

```
return dir === 'undo' ? !live.has(n.id) && read(to, n) : live.has(n.id) && NOTICES.some(...)
```

For an Undo it asks only "is the step's line off the bell now, and had he read it". It never asks whether the line stood on the bell **before this restore** — whether this restore is what took it. Mako's line had been gone since the first Undo (the Redo left it out), so the second Undo takes nothing of his; yet the writer mints an answer naming that line (`ref`). The fix's new test (`inAudience`, line 350) passes him — he is a reader again. The gate (`state/perms.ts planLineViolation`, lines 4883–4888) rightly wants the answered line among the restore's own verified changes, finds none, and refuses the whole command.

The refused command's own bell changes, as the proof printed them — four lines taken away, none of them Mako's, and one answer to Mako:

```
delete  Hunter: View of 150 ended: master admin covers every squadron
delete  Hunter: Plan of 149 ended: master admin covers every squadron
delete  Hunter: Made a master admin: full access to every squadron
delete  Kestrel: Plan of 149 ended: made a master admin
put     Mako: Given Plan of 149 (answers nmrldi1s0ej7t)      ← names a line this command does not touch
```

The same blind spot sits in the Redo arm (`live.has(n.id)` is true for a line that already stood before the Redo) and in `acctFollowUps` (lines 271–279) for his own account's lines, whose put-back can be left out by `noticeLeftBell` (D2218). **I did not prove either of those two**; the fix below closes all three the same way.

### The fix, step by step
The writer must answer only a line this very restore took away (Undo) or put back (Redo).

1. **`undo/timeline.ts`** — `UndoHooks`: add an optional hook `linesStood?(changes: Change[]): ReadonlySet<string>`, and give `reversed` a third argument: `reversed?(entry, dir, lines?: { took: ReadonlySet<string>; put: ReadonlySet<string> })`.
   In `restoreCommit`'s `apply`, **just before** the `for (const [store, list] of byStore) store.write!(…)` line: `const stood = hooks.linesStood ? hooks.linesStood(changes) : null`.
   After the write, build
   - `took` = ids of `changes` with `collection === 'notices'`, `op === 'delete'` (or `after == null`) **and** in `stood`;
   - `put` = ids of `changes` with `collection === 'notices'`, `op === 'put'`, `after != null` **and not** in `stood`;
   and call `hooks.reversed(entry, dir, stood ? { took, put } : undefined)`. (`changes` there is already the kept list, so a line the leave-out left out is in neither set.)
2. **`state/undo-wire.ts`** — in `setUndoHooks` add
   `linesStood: (changes) => { const live = new Set(NOTICES.map(n => String(n.id))); return new Set(changes.filter(c => c.collection === 'notices' && live.has(String(c.id))).map(c => String(c.id))) }`
   and pass the third argument on: `reversed: (entry, dir, lines) => { … acctNoticesReversed(entry.forward as any, dir, lines) }`.
3. **`leavewar/sync.ts acctNoticesReversed`** — take `lines?` and hand it to both `acctFollowUps` and `planFollowUps`.
4. **`state/acctlines.ts planFollowUps`** — add the parameter and tighten `owed`:
   - Undo: `(!lines || lines.took.has(String(n.id))) && !live.has(n.id) && read(to, n)`;
   - Redo: `(!lines || lines.put.has(String(n.id))) && live.has(n.id) && NOTICES.some(…)`.
   **`acctFollowUps`** — the same two tests inside its `men` loop (line 278).
5. Tests first: `zz-fable-1` below (both cases) as the failing proof; keep fix round 1's five fault-2 tests green.
6. If `undo/timeline.ts` must stay untouched: the same snapshot can be taken in `undo-wire.ts` inside the `restoreRefusal` hook, which the timeline already calls inside the restore just before it writes ("THE RULES AGAIN, INSIDE"), kept in a module variable and read by `reversed`. It works but is a side effect in a refusal check; the hook in step 1 is the cleaner home.

### The failing test — `raptor-port/src/state/zz-fable-1.test.ts` (run; 2 failed of 2)

```ts
// @vitest-environment jsdom
/* zz-fable-1 (the blind read of U2L fix round 1): an Undo's answer to a line THIS Undo did not take.
   Saber makes Hunter a master admin (Kestrel and Mako told); Mako reads his line; Kestrel ends Mako's Plan of 149;
   Saber's Undo (Mako's line simply goes — fix round 1); Saber's Redo (Mako's line is not put back: he is no reader);
   Kestrel gives Mako Plan of 149 again; Saber's Undo a second time. Mako's line was not on his bell before this Undo,
   so this Undo takes nothing of his away, and owes him no answer; and the Undo itself is honest and must go through. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, PID, ACCT, SIGN, on, mem, type Who } from '../test-support/msq-world'
import { NOTICESEEN_PFX, noticeSeenLoad } from './noticeseen'
import { NOTICES, noticeWords, type Notice } from './notices'
import { saveAccess, setMaster, accountsLoad, levelIn, accountById, signIn, sessionFor } from './accounts'
import { setSession, setMe, SESSION } from './auth'
import { unitsLoad, todayIso } from './units'
import { invariants } from '../command/harness'
import { PEOPLE } from '../engine/people'
import { globalUndo, globalRedo } from '../undo/timeline'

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
const reload = () => { unitsLoad(); accountsLoad() }
const isSq = (n: Notice): boolean => ((n.what || [])[0] as any)?.k === 'sqplan'
const sq = (): string[] => NOTICES.filter(isSq).map(n => {
  const w = noticeWords(n)
  return `${cs(n.to)} ← ${w.name} · ${w.what}${w.who ? ` · ${w.who}` : ''}`
}).sort()
const hasReadAll = (pid: string): void => { mem[`sqn142_${NOTICESEEN_PFX}${pid}`] = JSON.stringify({ upto: Date.now(), ids: [] }); noticeSeenLoad() }
function gateSays(fn: () => void): string[] {
  const inv: any = invariants().find(i => i.id === 'member-writes-own')
  const orig = inv.check
  const seen: string[] = []
  inv.check = (env: any) => {
    const r = orig(env)
    if (r) {
      seen.push(String(r))
      /* (the cause, shown: the refused restore's own bell changes — which line each takes away, puts back or adds) */
      console.log('   the refused command:', env.type, env.origin, JSON.stringify(env.changes.filter((c: any) => c.collection === 'notices').map((c: any) => ({
        id: c.id, op: c.op, before: c.before ? `${cs(c.before.to)}: ${noticeWords(c.before).what}` : null,
        after: c.after ? `${cs(c.after.to)}: ${noticeWords(c.after).what}${c.after.ref ? ` (answers ${c.after.ref})` : ''}` : null }))))
    }
    return r
  }
  try { fn() } finally { inv.check = orig }
  return seen
}
function elsewhere(who: Who, fn: () => void): void {
  const mine = SESSION
  const [name, pw] = SIGN[who]
  setSession(sessionFor(signIn(name, pw))); setMe((PID as any)[who])
  try { fn() } finally { setSession(mine); setMe(PID.saber); reload() }
}
const aboutHunter = (to: string): string[] => sq().filter(l => l.startsWith(`${cs(to)} ← Hunter`))

describe('zz-fable-1 — a second Undo, after a Redo that left a reader\'s line out', () => {
  it('Mako read; left 149\'s readers; Undo; Redo (his line left out); back among 149\'s readers; Undo again: not refused, and no answer to a line it did not take', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(aboutHunter(PID.mako)).toEqual(['Mako ← Hunter · Plan of 149 ended: made a master admin · Saber'])
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 10)
    elsewhere('kestrel', () => { expect(saveAccess(ACCT.mako, { grants: { u149: 'none' } })).toBeNull() })
    on(15, 10, 20)
    expect(globalUndo().ok, 'the first Undo').toBe(true)
    reload()
    expect(aboutHunter(PID.mako), 'the first Undo: Mako\'s line simply went').toEqual([])
    on(15, 10, 30)
    expect(globalRedo().ok, 'the Redo').toBe(true)
    reload()
    expect(accountById(ACCT.hunter)!.master).toBe(true)
    expect(aboutHunter(PID.mako), 'the premise: the Redo put no line back on Mako\'s bell').toEqual([])
    on(15, 10, 40)
    elsewhere('kestrel', () => { expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull() })
    expect(levelIn(ACCT.mako, 'u149', todayIso()), 'the premise: Mako plans 149 again').toBe('admin')
    on(15, 10, 50)
    let ok = false
    const said = gateSays(() => { ok = globalUndo().ok })
    reload()
    console.log('SECOND UNDO ok =', ok, '| gate:', JSON.stringify(said), '| Mako about Hunter:', JSON.stringify(aboutHunter(PID.mako)), '| Hunter master:', accountById(ACCT.hunter)!.master)
    expect(said, 'the commit gate\'s refusals').toEqual([])
    expect(ok, 'the second Undo is not refused').toBe(true)
    expect(aboutHunter(PID.mako), 'no answer: this Undo took no line of Mako\'s').toEqual([])
  })
  it('…the same where the first Undo answered him (he was still a reader then), and a retry is refused again', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 20)
    expect(globalUndo().ok, 'the first Undo').toBe(true)
    expect(aboutHunter(PID.mako), 'the first Undo answered Mako').toEqual(['Mako ← Hunter · Given Plan of 149 · Saber'])
    on(15, 10, 25)
    elsewhere('kestrel', () => { expect(saveAccess(ACCT.mako, { grants: { u149: 'none' } })).toBeNull() })
    on(15, 10, 30)
    expect(globalRedo().ok, 'the Redo').toBe(true)
    reload()
    on(15, 10, 40)
    elsewhere('kestrel', () => { expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull() })
    on(15, 10, 50)
    let ok = false
    const said = gateSays(() => { ok = globalUndo().ok })
    on(15, 11)
    let ok2 = false
    const said2 = gateSays(() => { ok2 = globalUndo().ok })
    reload()
    console.log('B: SECOND UNDO ok =', ok, '| gate:', JSON.stringify(said), '| RETRY ok =', ok2, '| gate:', JSON.stringify(said2), '| Hunter master:', accountById(ACCT.hunter)!.master, '| Mako:', JSON.stringify(aboutHunter(PID.mako)))
    expect(said).toEqual([])
    expect(ok, 'the second Undo is not refused').toBe(true)
  })
})
```

**What it printed** (`npx vitest run src/state/zz-fable-1.test.ts --silent=false`):

```
the refused command: undo.restore restore [… four deletes: Hunter's three own lines and Kestrel's "Plan of 149 ended: made a master admin" …,
  {"op":"put","before":null,"after":"Mako: Given Plan of 149 (answers nmrldi1s0ej7t)"}]
SECOND UNDO ok = false | gate: ["a squadron's Plan line answering no line this Undo or Redo takes back or puts back (notices/nmrlhfidcl7n8)"] | Mako about Hunter: [] | Hunter master: true
B: SECOND UNDO ok = false | gate: ["a squadron's Plan line answering no line this Undo or Redo takes back or puts back (notices/nmrlhfidc17hja)"] | RETRY ok = false | gate: ["a squadron's Plan line answering no line this Undo or Redo takes back or puts back (notices/nmrlhsdc018cm4)"] | Hunter master: true | Mako: ["Mako ← Hunter · Given Plan of 149 · Saber"]
AssertionError: the commit gate's refusals: expected [ Array(1) ] to deeply equal []
Tests  2 failed (2)
```

---

## Explicit negatives — pressed, nothing found

**Fault 1's fix (`perms.ts postingRanIn`, the widened "ran" test).**
- Proved by `raptor-port/src/state/zz-fable-2.test.ts` (run: 7 passed of 7; each press logged with what the gate said — it said nothing in any). Every press saved, with the right lines:
  - SANS today → Overseas Sqn → SANS → (Kestrel gives Plan of 149 again) → Overseas Sqn, all on one date: saved each time; one signed "posted out overseas · Saber" pair per real ending, none for the change to SANS.
  - The same change pressed by 142's other admin (Ranger, no master mark): signed "· Ranger", Saber a reader too.
  - Overseas Sqn today → Delete, same date: saved, no second line (his Plan ended at the archive).
  - SANS run by the app at midnight, changed that day to Delete, same date: "… deleted · Saber".
  - SANS today, "Undo post out", Overseas Sqn today: saved, one pair.
  - Overseas Sqn → no outcome → (Plan given again) → Overseas Sqn, same date: a second honest pair.
  - SANS today → Overseas Sqn with the date moved to yesterday: saved, one pair.
- The posting pass's own rule does refuse a changed outcome or date, and a record with no before-image, before it asks the shared helper (`postingPassViolation`, lines 1442 and 1447), so the widening cannot be reached by the app's own unsigned pass.
- The widening opens no line without a real ending: a line still needs him newly archived by his posting, or newly deleted, with a Plan really ended in that command (`owedLines` → `planEndHow` → `planLinesOf`), and "posted out overseas" / "deleted" still only in a Post out (or the hand delete).
- Looked for a Post out that keeps a done mark while changing date or outcome *without* the posting running inside it: none. `setPostOut` clears the mark on any change; the other writers that set or keep it (archive's closed stint, restore, the delete's cut) run under other command types.
- The "man who never arrived" Delete arm: a due Delete posting cannot meet it (a posting's date is always after his post-in date, and the cutoff is today), so its outcome-changed version is not reachable either. By reading, not by test.
- Decision 7 is untouched by the round: only the Post out that saved that very posting runs it inside; in every case above the changed posting ran inside the presser's own command and was signed by him. I did not re-walk decision 7's other wakers (Archive, Restore, Delete, the midnight wake, the move lines) — the round changes none of that code.

**Fault 2's fix (`acctlines.ts planFollowUps`, the audience filter).**
- The writer's world and the gate's agree: rows and accounts as the restore finds them, each person as saved — the same three inputs `planLineViolation` hands `adminLineAudience`. A step of this kind changes only the man's own account and rights, never a reader's, so the overlay cannot move a reader in or out.
- The filter only narrows: it can never add a reader, and the gate does not ask that every reader be answered on a restore, so a skipped answer refuses nothing.
- Redo direction: a reader who left has his line left out of the Redo, so no fresh copy is owed (the patch's own pin). Reader switched off, archived or deleted in between: out of the audience, no answer, no refusal.
- The gate's narrow answer path is unchanged and still open to nothing else — which is what caught finding 1.

**Lines that disagree about an admin the posting run archives (the brief's ask).** None found, by reading. Both lines are written after every outcome of the pass has run, and both skip a man archived at that moment (the posting's line by its audience read after the outcomes; the squadron's line by the writer's "can he still be told" test, `notices.ts here`). A Post out, an Archive and a hand delete each archive or delete only the one man, who is never a reader of his own line.

**Security.** Nothing to report. Fix 1 widens a test only inside checks that still demand a real ending and the command's own who-may rules; fix 2 only narrows a writer. Neither touches who may do what.

**The words people read (D2441).** Fix round 1 adds no sentence and rewords none; every line it can show is one of his ruled four or U2's existing words. Two things for his look, neither a fault in the words:
- A reader who read "Plan of 149 ended: made a master admin · Saber", then left 149's readers, is told nothing when Saber's Undo gives Hunter's Plan back. If he later becomes a reader of 149 again, his bell holds nothing about Hunter and the last thing he read stays untrue. That is the fix's chosen trade ("told nothing more"); the alternative would be to tell him on his return, which no ruling asks for.
- After SANS for the 16th is changed on the 17th to Overseas Sqn, the squadron's line reads "posted out overseas · Saber" dated the 17th, while the posting's own line is unsigned and dated the 16th. Both are as ruled (D2808's "one run at once by Post out carries that person's name"; decision 6's day); named only because the two sit side by side on a master admin's bell.

**Not proved, so not cleared:** the Redo arm of finding 1's blind spot, and the same blind spot in his own account's answers (`acctFollowUps`). I reasoned to them from the code and built a road to neither.

---

## Summary
1. **Medium** — after Undo, Redo (which leaves a departed reader's line out) and that reader's return, the second Undo of a step that told a squadron's admins is refused for good: the writer answers a line this Undo never took, and the gate rightly refuses the answer. Proof `zz-fable-1.test.ts`, 2 failing of 2. Fix: the writer answers only lines this restore itself took away or put back.

Proof files left in the copy:
- `D:\rr\s2-223f1-fable\raptor-port\src\state\zz-fable-1.test.ts` (fails — the finding)
- `D:\rr\s2-223f1-fable\raptor-port\src\state\zz-fable-2.test.ts` (passes — fault 1's neighbours)