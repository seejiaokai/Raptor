# Job A (chat A282) — the builder's report, 5 Dec 26

Branch `claude/msq-b1-rest-282`, checkout `C:/Users/User/projects/Raptor/.claude/worktrees/plan-banner-241-479b24`.
Status: READY FOR INDEPENDENT REVIEW. Nothing walked, nothing self-reviewed. No hole found by piece 4.

## The commits (each piece its own)

| hash | subject |
|---|---|
| d8f6339f2 | Chat A282: a man already on the roster given a new sign-in as an admin is told "Made an admin of 149" on his bell ([SIGNIN-ADMIN-TOLD], his D2952) |
| ca493c785 | Chat A282: the ?savefail test switch no longer holds the first sign-in - it refuses a person's saves, never the app's own start ([SAVEFAIL-SWITCH-SIGNIN], his D1666) |
| f0240b78f | Chat A282: the walk-scripts guide says a note watcher must look the note box up by its id ([MSQ-S2-U5-LEADS] point 14) |
| 2c2655881 | Chat A282: a test that whoever only views another squadron cannot edit its Traffic window ([TRAFFIC-PERM-MSQ5]) - a test only, no hole found |
| a3268b539 | Chat A282: the old proofs K2 and K3 run again and pinned ([MSQ-FIXREAD17-OPEN]) - tests only |
| aa102a792 | Chat A282: the new sign-in's line is read on his bell as he will see it, unread ([SIGNIN-ADMIN-TOLD], his D2952) - one check added to its test |
| f873e2060 | Chat A282: the K2/K3 test copies Merlin's row the app's usual way ([MSQ-FIXREAD17-OPEN]) - the code check's two findings, a test only |

Piece 3 has no commit: nothing was changed (no rule found — below).

## Piece 1 — [SIGNIN-ADMIN-TOLD] (his D2952) — BUILT

**What it does now.** Kestrel (149's admin) gives Merlin (a 149 man with no sign-in) a new sign-in as an admin — "Give
sign-in" on his row, or approving a request and linking it to him — and Merlin's bell says, unread, "Made an admin of
149 · Kestrel": the Role change's own line, part for part. No new wording. A hand-made command that adds the admin
sign-in without the line is refused by the commit gate in the same words as a Role change without its line ("a change of
his access with no line to tell him").

**How.** One body for the writer and the gate, `src/state/acctlines.ts newSignInWas(f, manWas)`: a sign-in the command
itself makes, for a man whose person stood on the roster before the command, is read against the same sign-in as a
member's, so the existing `accessParts` owes the existing `{k:'acct', c:'admin', u, num}` part.
- writer: `acctlines.ts tellAccess` (called by `accounts.ts commitIntent`, so by `addAccount` and `approveRequest`) —
  the loop no longer skips an account with no "before";
- gate: `src/state/perms.ts madeHere` returns `newSignInWas(f, w.personB(pid))`, so `acctLineViolation`'s "every line
  owed is there" (and the line-by-line check) owe it; the comment near "THE KNOWN CASE" corrected to say D2952 closed it.

**Files changed:** `src/state/acctlines.ts`, `src/state/perms.ts`, `src/state/msq-signin-admin-told.test.ts` (new),
`src/state/msq-s2-u2fix9-gate.test.ts`, `docs/notifications-register.md` (row B14), `docs/data-model.md` (§11, the
Notice row), `docs/file-map.md`.

**Tests — `src/state/msq-signin-admin-told.test.ts`, 23 now.** Seen failing first on the code before the fix: 12 failed
of the 22 then written, 10 passed (the pins and controls). The 12, with the failure seen:
- Add a sign-in … Merlin's bell says "Made an admin of 149 · Kestrel" — `expected [] to deeply equal [ 'Made an admin of 149 · Kestrel' ]`
- …the line is the Role change's own, part for part — `expected undefined to deeply equal [ { k: 'acct', c: 'admin', … } ]`
- Approve a request, linked to Merlin, as an admin — `expected [] to deeply equal [ 'Made an admin of 149 · Kestrel' ]`
- Saber, the master admin, on 149's page — `expected [] to deeply equal [ 'Made an admin of 149 · Saber' ]`
- a man who moved squadron before (142 → 149, first sign-in as an admin) — `expected [] to deeply equal […]`
- Undo/Redo, unread — `premise: the door told him: expected undefined to be truthy`
- read, then Undo … Redo puts it back — `expected [] to deeply equal […]`
- Approve a request as an admin: Undo … Redo — `expected [] to deeply equal […]`
- a hand-made account.add …, no line: refused — `expected { saved: true, admin: true } to deeply equal { saved: false, admin: false }`
- a hand-made access.approve …, no line: refused — the same
- …the same sign-in written SUSPENDED, no line — `expected { saved: true, has: true } to deeply equal { saved: false, has: false }`
- …and with the line the door writes, in the same command: saved — `expected [] to deeply equal […]`
Added after the fix (seen passing only): "control — the Role change's line, read, then Undo: Osprey is answered 'Made a
member · Kestrel'" (proves the read mark works in this world), the premise "he has read it" in the read-then-Undo case,
and the bell-as-he-sees-it check (commit aa102a792).

**Existing test changed, with its ruling (D2952):** `src/state/msq-s2-u2fix9-gate.test.ts`, describe "U2 fix round 9 —
R8-5 (Fable 5)": the test "the two presses, as they stand today: both save, Osprey ends an admin of 149 under his own
sign-in name, and no line tells him" is now "the two presses (his D2952): both save, Osprey ends an admin of 149 under
his own sign-in name, and his bell tells him "Made an admin"" — expected `told: []` → `told: ['admin']` (and now also
asserts both presses return null and Merlin is told nothing). Seen failing on the code before the fix
(`1 failed | 1 passed | 37 skipped`), 39 of 39 in that file now.
**The old proof `a217/u2fix8read/fable/zz-fable-proof-5`:** no such file is in the repo. Its proof lives only as that
R8-5 test ("kept as its reader wrote it"), which is the one re-pointed. The three `zz-fable-proof-5` hits under
`docs/superpowers/briefs/` are another round's proof 5 ("the master words", round 3) — left alone.

### The doors, each decided from the ruling's words

| door | decided | test, or reason |
|---|---|---|
| Add a sign-in / "Give sign-in" on a row with none (`accounts.ts addAccount`, called by `ui/UsersPanel.tsx`) as an admin | TOLD — the ruling names it | "Add a sign-in: Kestrel gives Merlin…" |
| the same as a member | nothing — "as an admin" | "Add a sign-in as a MEMBER tells nothing" |
| Approve a request, linked to a man on the roster (`approveRequest`), as an admin | TOLD — the ruling names it | "Approve a request, linked to Merlin, as an admin…" |
| the same as a member | nothing | "Approve a request, linked to Merlin, as a MEMBER…" |
| "Give access to a man with no sign-in" | the same door as Add a sign-in (`UsersPanel` → `addAccount`) | covered by the first row |
| "+ Add a person" with a sign-in (`addPersonAndAccount`) — a brand-new man | NOT ORDERED ("already on the roster") — pinned as it stands, no line; QUESTION 1 | "'+ Add a person' with an admin sign-in — a brand-new man…" |
| Approve with New person (`approveRequestNew`) — a brand-new man | the same; pinned | "Approve with New person, as an admin…" |
| the re-link door (`updateAccount` with another `pid`; on no screen, D2266): an admin's sign-in moved to another man | NOT ORDERED ("a new sign-in" — reading held); pinned as it stands, no line to either man | "the re-link door: Saber moves Kestrel's admin sign-in to Merlin…" |
| the re-link, then a new sign-in for the man left with none | TOLD by the second press (the certain door) | `msq-s2-u2fix9-gate.test.ts` R8-5 |
| "+ New squadron"'s first admin (`units.ts addUnit`) | excluded by the ruling; no sign-in is made; its own line kept | "'+ New squadron': Saber makes 151 with Kestrel its first admin…" |
| Restore, Enable, a posting's take-back (`enableForRestore`, `enableAfterPosting`, `updateAccount {on:true}`) | not a new sign-in: the same row switched back on — "Enabled", as before (D2903) | reason; unchanged code, existing tests (`msq-s2-u2fix3-d2903`, `-enable`) ran green |
| a posting or delete path re-making a sign-in | none exists: a delete drops the sign-in and is no step of Undo (D350) | reason |
| the first boot's first admin (`boot.ts` → `firstAdminRow`) | not asked: nobody's command, and his person is made with it | reason; `src/boot.test.ts` 27 green |
| another device's change, a seed | not asked (judged where made) | reason — the gate's existing rule |

### The twin paths

| twin | what happens | test, or reason |
|---|---|---|
| Undo of Add a sign-in, line unread | the sign-in and the line go; Redo puts both back, the very line (same id) | "unread: Undo takes the sign-in and its line away…" |
| Undo, line READ | the line goes with the sign-in and NO line answers it; Redo puts it back. A Role change's read line is answered "Made a member" — here that would be untrue (he has no sign-in at all), and no ruled words say "your sign-in was removed". Pinned as it stands; QUESTION 2 | "read, then Undo: the line goes…", beside its control |
| Undo / Redo of Approve a request as an admin | sign-in and line go, the request waits again; Redo puts both back | "Approve a request as an admin: Undo…" |
| the Undo note's words ("Undid: …") | not changed by this build: `undo/describe.ts` words it from the sign-in rows, never from the bell lines | reason (read, not tested) |
| a suspended sign-in made an admin | no door makes a new sign-in suspended (`on: true` always); by hand, the gate owes the line as it does for a Role change of a suspended man | "…the same sign-in written SUSPENDED, no line: refused too" |
| an admin sign-in added to another squadron's man by a Plan holder | refused (D2806), nothing told | "Hunter, a Plan holder of 149, is refused…" |
| …by a master admin (Saber on 149's page) | told "Made an admin of 149 · Saber": the man's OWN squadron's number, the presser's name | "Saber, the master admin, on 149's page…" |
| a man who moved squadron before (142 → 149), first sign-in as an admin | told "Made an admin of 149 · Kestrel" (the squadron he is in that day) | "a man who moved squadron before…" |
| a brand-new man with an admin sign-in in one step | no line today; pinned; QUESTION 1 | the two "brand-new man" tests |
| a master-admin sign-in | no door makes one new (the Role box's "Master admin" is greyed with no sign-in; the mark is given on an existing account, which keeps its own lines) | reason |
| the gate: the line beside a MEMBER's new sign-in | refused, "an account line no change of his access owes" | "a 'Made an admin' line written beside a MEMBER's…" |
| the gate: the line signed by someone else, or unsigned | refused | "the line signed by someone else, or by no one…" |
| the gate: the honest line in the same hand-made command | saved | "…and with the line the door writes…" |
| an archived man given an admin sign-in | no door (`pidProblem` refuses); by hand the line would be owed (the writer writes an archived man his lines, as for a Role change) | reason, not tested |

### Where the app writes or draws this (for the walkers' roll-call)
- WRITES: `acctlines.ts tellAccess`, inside the commands `account.add` (Admin → Users: "Give sign-in" on a row with no
  sign-in, Role = Admin) and `access.approve` (Admin → Users: "Waiting for access", approved and linked to a man of the
  roster, Role = Admin). Stored as a bell line to his person.
- DRAWS: his bell — the list, its unread dot and count, on a desktop and a phone; with several squadrons shown, his own
  account's lines wear no squadron mark (D2319); a tap opens nothing (D2251). The line's words: `notices.ts acctWords`
  ("Made an admin of 149") + " · Kestrel".
- NOT a new line anywhere else: the squadrons' admins get none (only Plan lines go to them); the change history and
  the Undo note are worded from the sign-in rows as before.
- Screens to look at beside it: the Role box of "Give sign-in" (Member / Admin; "Admin" greyed with its line for a Plan
  holder), "+ Add a person" with a sign-in as Admin (no line — pinned), the top bar's Undo / Redo after the press.

## Piece 2 — [SAVEFAIL-SWITCH-SIGNIN] — BUILT (the cause is not quite the item's; told here first)

**What I found, measured.** The item says the sign-in waits for the last person's save. The first hold is something
else: on a browser that has NEVER opened the app, the app's start writes its whole first world, and the saver sends a
write 300 ms after it is made. `main.tsx` switched the refusal on the moment the start returned, so the app's OWN first
write was refused, the saver read "failed" before anyone had signed in, and the sign-in (held while a change has not
saved — D2205 M2) waited for good at "Signing in…". Measured: fresh browser + switch → 3 rows stored, status "failed",
sign-in held. A browser that had opened the app before writes nothing at its start (status "saved" → "saved") and was
not caught — so on his own iPhone, where he uses the app, the first sign-in probably worked; in a private tab or a new
browser it did not.

**The fix (no `state/store.ts`).** `src/storage/boot.ts armSaveFail(saver?)`: with the switch on and the saver handed
over, whatever the start queued is sent first and the refusal begins after it. `src/main.tsx` hands it the saver.
Without the switch nothing is sent early and nothing changes (the new flag is read only when the switch was chosen).

**Files changed:** `src/storage/boot.ts`, `src/main.tsx`, `src/savefail-signin.test.tsx` (new),
`src/storage/savefail-arm.test.ts` (new), `scripts/handpass/mgb-savefail.mjs`, `docs/ui-contracts.md`, `docs/file-map.md`.

**Tests.**
- `src/savefail-signin.test.tsx` (the app's real boot on a browser store opened with `?savefail`, then the sign-in
  card), 4 now. Before the fix 2 failed:
  - "the boot's own writes land … no save is left waiting or refused before anyone signs in" — `expected 3 to be greater than 50`
  - "the sign-in completes: Saber is in, never held at 'Signing in…'" — `no held line: expected <p class="lnote" id="lheld"…> to be null`
  - passing before and after: "a change made after that is refused…", "as it stands: he signs out with that refused
    change waiting — the next sign-in on this page is held…" (a pin — QUESTION 3).
- `src/storage/savefail-arm.test.ts`, 4 now. Before the fix 1 failed: "with the switch: what the boot queued is sent
  first and lands…" — `expected "vi.fn()" to be called 1 times, but got 0 times`. Pins, passing before and after:
  "a pin — without the switch: the saver is not asked to send anything early…", "a pin — the switch with no saver
  handed in … refused at once, as before", "…a boot write that truly fails still leaves the switch on".
- THE D2205 M2 PIN (a real pending save still holds a sign-in, switch off): the existing `src/ui/signin-hold.test.tsx`
  — 7 passed on the code before the fix and 7 after. `src/storage/boot.test.ts` 15 passed after.

**The walk script** `scripts/handpass/mgb-savefail.mjs` — corrected to v2, NOT RUN. v1 signed the admin in on the same
page right after the stranger's refused request; since D2205 M2 was built that sign-in is held. v2 checks the held
sign-in as it stands (a picture `held-<name>.png`), then opens the link afresh in its own tab for the admin's part.

**Where the app draws this (roll-call):** the sign-in card (`ui/Login.tsx` — "Signing in…", the two held lines); the
"Not saved" band under every page's top bar, on the board's and the OIL tracker's own bars, and on the sign-in and
access screens (`ui/SaveStatus.tsx`); the waiting pass's "Not sent yet" (`ui/AccessScreen.tsx`); Retry. To look at with
the switch: a browser that never opened the app (a private tab) — no band before sign-in, the sign-in goes through, a
change brings the band; and without the switch — nothing.

## Piece 3 — the straight apostrophes in `accounts.ts` — NOT CHANGED (no rule)

`raptor-port/docs/design-practices.md` has no rule that on-screen words take a curly apostrophe. Its one mention
(§1b, about an outside tool's rules not applied to the app) reads "against curly quotation marks (the app prints them
on purpose)" — about quotation marks, and permission, not an order. The approved words were recorded with straight
apostrophes: the full rows of D2806, D2816, D2998, D2807 and the drawings' words files
(`scripts/handpass/n176/words.mjs` `planGreyed`, `n199/words-s2q.mjs`, `n205/words-q22.mjs`) all write
`Only ${n}'s own admins…`. The one curly sentence, line 584, follows its own brief ("curly apostrophe (B4)", the
Undo note's family) and Fable's word review. So nothing was changed, and no test.
The sweep of the file's on-screen sentences (listed, none changed):
- straight `'`: 563 planWords, 569 makeAdminWords, 577 signInWords (two), 658 and 660–661 lockWords ("149's own
  admins…", "is 149's last admin"), 674 and 718 ("He is 149's."), 694 ("Only 149's own admins or a master admin can
  link it…"), 839 / 935 / 987 / 1379 ("You can't change your own account…"), 1141–1142 ("You can't delete…"), 1272
  ("…so he can't be deleted");
- curly `’`: 584 makeAdminUndoWords ("149’s … can’t be undone"), 1361–1367 the Undo refusals ("it can’t be undone
  now", "That account’s person…").
The app's practice is mixed sentence by sentence; a rule would be the owner's (or the words pass's) to make.

## Piece 4 — [TRAFFIC-PERM-MSQ5] — a test only, BUILT; NO HOLE

`src/ui/msq-traffic-viewonly.test.tsx`, 10 passed on the code as it stands; `ui/Modals.tsx` not touched; no `it.fails`.
The whole app and the real doors, three squadrons. Mako (150's admin, given View of 149 by Kestrel on Admin → Users'
Save) and Ranger (142's member holding View of 149), each with 149 picked in the top bar:
- "on 149's View-only Sched the Traffic window is the plain read list: no typing box, no ✕, no Add row"
- "Edit Schedule is not offered for 149, and the page's check says he may not edit it" (the tab is drawn hidden)
- "past the door — the page put on Edit Schedule by hand, the window opened on 149's wave: still the read list…" —
  the app undoes the forced page before the window is drawn (the admin back on 149's View-only Sched, the member back
  on his own squadron), and 149's traffic is as it was
- "the write itself, raised as the window raises it, is refused: 149's traffic stays as it was" (`commitSchedVoid`)
Controls: "Kestrel, 149's own admin, on Edit Schedule: … Add row adds a line"; "Hunter, 142's admin with Plan of
149 … the same".
A limit, said plainly: the forced-page case cannot hold the window's own check (`airEditable` → `canEditSched`) apart
from the app's page guard, because the app corrects the page first. That the window asks the squadron in view is held
by the existing `src/state/edit-rights-readers.test.ts` (`'ui/Modals.tsx': { n: { canEditSched: 1 } … }`, 4 passed).
I did not flip `Modals.tsx` to see my test fail (not mine to touch tonight); my first run had 3 failures that were my
own wrong premises (the tab is hidden, not removed; the app sends a forced page back), corrected in the test.

## Piece 5 — the old proofs K2 and K3 — RUN; neither is plainly "closed and pinned"; two pins added

Scratch copies under `src/state/zz-*.test.ts`, run, deleted (none left: `git status` clean of them).
- **K2** (`r-k2-gate-fails-open-missing-account`): as it stands 2 of 2 PASS — but for nothing. It puts 149 in view by
  the low switch, and today the app moves a man straight off a squadron he holds nothing in; with the premise
  asserted the proof fails at `premise: 149 in view at the write: expected 'u142' to be 'u149'`. So its write lands on
  his own squadron's Logic. Asked again properly (the write naming 149's record itself, his sign-in spliced out of the
  list in memory) the fault IS closed: the gate reads the actor's sign-in as stored before the command
  (`perms.ts actorRowBefore`, U2 fix round 9, rule 1).
- **K3** (`r-k3-other-sqn-man-remade-as-new`): as it stands it does not run (its own call `homeOn('mer9')` is out of
  date — a day is now required). With that one call corrected, in its own harness — which wires no saved copy — the
  fault STILL REPRODUCES: `expected { ok: true, cs: 'HIJACKED', home: 'u142' } to deeply equal { ok: false, cs: 'Merlin', home: 'u149' }`.
  With the saved rows wired, as the app always runs, it is refused ("invalid") and Merlin's squadron is untouched
  (`perms.ts storedPerson`) — the position round 9 left its neighbour in: "with no store wired the baseline is all
  there is, and it stands".
- **Existing tests that pin them:** none holds either exact shape. The neighbours are
  `src/state/msq-s2-u2fix9-gate.test.ts` R8-3 ("the actor's own standing was read from memory" — a master mark put
  on) and R8-7/S8-3 with `msq-s2-u2fix10-gate.test.ts` (a mark put on a man in memory and the baseline re-read).
- **So one test file was added:** `src/state/msq-k2-k3-memory.test.ts`, three squadrons, the saved rows wired, the
  forger Mako (150's admin, nothing in 149) — 6 passed. K2: control Kestrel saves 149's look-ahead by its id; Mako
  refused; refused with his sign-in spliced out; refused with 149 held in view inside the command. K3: control
  refused; "Merlin deleted from memory and the baseline re-read, then 'added': refused — his stored row and his
  squadron untouched". Green when written (the faults were closed already, so not seen failing on this code); the K3
  pin WAS seen failing — `saved: true` — in a scratch copy with the wiring taken out, and the four K2 cases passed
  there too (K2 is closed with or without the saved copy).

## Piece 6 — the walk-scripts note — BUILT

`raptor-port/docs/walk-scripts.md` §7, after "The note recorder skips a sentence said twice": "A note watcher polls
the note box by its id … the app makes the passing note's box, `#toastEl`, only at its first note … Look the box up by
id at every read, as the library's recorder does." (3 lines.)

## Checks

Working directory `raptor-port/`. No build, no full suite, no browser run, no preview (the lock was another chat's).
- `npx tsc -b` — PASS (exit 0), after all pieces and again after the last edit.
- `npm run lint:changed` — PASS on the second run ("Code check: no new finding"). The first run named two lines of my
  own new test `src/state/msq-k2-k3-memory.test.ts` (a copy made through JSON); both now use `structuredClone`, as
  the neighbouring tests do (commit f873e2060; the file run alone again, 6 passed; one comment's alignment moved by a
  column in that edit, nothing else).
- Pushed: `git push origin HEAD:refs/heads/claude/msq-b1-rest-282` — f7bc18d96..f873e2060, seven commits. Nowhere
  else; nothing merged.
- `npm run docsize` — PASS ("docsize OK — every record accounted for"; the two OVER lines are HANDOFF.md and
  OUTSTANDING.md, not mine, deferred by its own rule).
- The two source-scan tests, after the last source edit: `src/engine/inputs-readers.test.ts` 7 passed,
  `src/state/perms-scan.test.ts` 2 passed; also `src/state/perms.test.ts` 104 passed (data-model §11),
  `src/test-support/no-app-import.test.ts` 1 passed.
- Every touched or new test file run alone, green: `msq-signin-admin-told` 23, `msq-s2-u2fix9-gate` 39,
  `savefail-signin` 4, `storage/savefail-arm` 4, `ui/msq-traffic-viewonly` 10, `msq-k2-k3-memory` 6.
- Because piece 1 changes a gate rule, 62 neighbouring test files (every one that makes an admin sign-in or writes a
  sign-in row by hand) were each run alone, one after another: 62 of 62 green, 2,056 tests
  (list and results: `…/scratchpad/jobA/run1/summary.txt`). NOT RUN: everything else — the full suite is GitHub's.

## Questions for the owner (plain words; none built past the certain part)

1. **A brand-new man added as an admin.** Kestrel adds Blaze, who was never on 149's roster, with "+ Add a person" and
   gives him a sign-in as an admin in the same step (or approves a stranger's request "as a new person", as an admin).
   Today Blaze's bell says nothing. Your ruling said "a man already on the roster", so I left this as it is.
   Recommended: tell him too — "Made an admin of 149 · Kestrel" — so everyone who starts as an admin sees who made him
   one. Its cost: a small build; nothing new on screen but that one line.
2. **Undo after he has read it.** Kestrel gives Merlin a sign-in as an admin; Merlin signs in and reads "Made an admin
   of 149 · Kestrel"; Kestrel presses Undo. Today Merlin's sign-in is gone and the line with it; nothing is said. (For
   a Role change, a read line is answered "Made a member".) Recommended: leave it — he has no sign-in left to read a
   bell on, and no approved words say "your sign-in was removed".
3. **The test switch, after a refused save.** With `?savefail` on, he makes a change (the "Not saved" band shows),
   signs out, and tries to sign in again on the same page. Today the sign-in waits — "The last change has not saved
   yet — check the connection. Sign in waits until it saves." — and under the switch it never saves, so it waits for
   good. Opening the link again starts clean. Recommended: leave it (it is the app's true behaviour for a failed save,
   and the only way to see that line on his iPhone); the other choice is to let the switch's own refusals not hold a
   sign-in.
4. **The line's words.** Your ruling quotes "Made an admin · <who>"; the Role change's line the app already writes is
   "Made an admin of 149 · Kestrel". I used the app's existing line unchanged ("as a Role change tells him"). Say if
   you meant the shorter words.

## Readings held (each named, none settled by building)
- D2952 "a new sign-in": taken as a sign-in newly made. A sign-in RE-LINKED to another man (no screen control, D2266)
  tells nobody, as before — pinned; to ask when a control for it is ever drawn.
- D2952 "already on the roster": a brand-new man is not ordered — pinned; question 1.
- D2952's quoted words against the app's line — question 4.
- D1666 "every save is refused": read as every save a person makes, never the app's own first write.
- D2205 M2 under the switch: left standing — question 3.
- By hand only (no door): an archived or a suspended man given a new admin sign-in is owed the line, as a Role change
  of his sign-in is.

## Found, not fixed (outside my pieces)
- The People & accounts page (`.claude/rules/decisions/people-accounts.md`, the D2251 line) still says "…told 'Made an
  admin · <who>' too, not yet built" — it is built now; that page and the backlog items ([SIGNIN-ADMIN-TOLD],
  [SAVEFAIL-SWITCH-SIGNIN], [TRAFFIC-PERM-MSQ5], [MSQ-FIXREAD17-OPEN]'s K2/K3 note, [MSQ-S2-U5-LEADS] point 14) are
  the host's to update — I was told not to touch them.
- The old proofs folder `docs/superpowers/briefs/2026-11-20-multi-sqn-b1-repro/` is stale: r-k3 calls `homeOn` the old
  way, and r-k2 passes for nothing. ANY of those proofs that puts another squadron in view by `switchUnit` may now
  pass for nothing too — a census that counted them "green" should assert each one's premise first.
- [SAVEFAIL-SWITCH-SIGNIN]'s stated cause ("a sign-in waits for the last person's pending save") is true only of the
  SECOND sign-in on a page; the first was held by the app's own first write. The item's text should say so.
- `docs/notifications-register.md` row B14 listed no "Made an admin" example at all before today (added).
- `accounts.ts addPersonAndAccount` and `approveRequestNew` do not go through `commitIntent` (so never call
  `tellAccess`) and write the new sign-in without `adminRecFor` — right for a brand-new man, but it is why question 1
  needs its own small build if he says yes.
- `src/state/accounts.ts` mixes straight and curly apostrophes sentence by sentence (piece 3's list).
- A forced page is answered differently by role: the member is sent to his own squadron, the admin is left on 149's
  View-only Sched (seen in piece 4's test; harmless, noted).
- The note the compaction hook asks for in the handoff block is the host's to write (I was told not to touch that
  file): this builder's chat was compacted once, at about 01:50 by the clock, and carried on from its saved summary
  and the files re-read.

## The footer

```
Status: READY FOR INDEPENDENT REVIEW
Changes: src/state/acctlines.ts, src/state/perms.ts (piece 1); src/storage/boot.ts, src/main.tsx (piece 2);
         new tests src/state/msq-signin-admin-told.test.ts, src/savefail-signin.test.tsx,
         src/storage/savefail-arm.test.ts, src/ui/msq-traffic-viewonly.test.tsx, src/state/msq-k2-k3-memory.test.ts;
         changed test src/state/msq-s2-u2fix9-gate.test.ts (R8-5, his D2952); scripts/handpass/mgb-savefail.mjs;
         docs: notifications-register.md, data-model.md, ui-contracts.md, walk-scripts.md, file-map.md
Checks:  (raptor-port/) npx tsc -b PASS · npm run lint:changed PASS · npm run docsize PASS ·
         each touched test file alone PASS · perms-scan, inputs-readers PASS · 62 neighbouring files alone PASS ·
         npm run build, npm test, e2e, Tracker smoke, the walk script, any walk: NOT RUN (the lock; not my job)
Open items: questions 1-4 for the owner; the host's records (the People & accounts page line, five backlog items);
         the stale old-proofs folder; piece 3 unchanged for want of a rule
Readings: D2952 "a new sign-in" (not a re-link), "already on the roster" (not a brand-new man), its quoted words
         against the app's line; D1666 "every save" (a person's, not the app's own start); D2205 M2 under the switch
```
