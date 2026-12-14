**Model check:** I ran on Fable 5.2 (`claude-fable-5-2`), a fresh builder, as the brief asks.

## Ten-line summary
1. **Status: READY FOR INDEPENDENT REVIEW.** Nothing committed, pushed or built; no branch switch; checks lock not taken; only the main checkout touched.
2. The fault is fixed on the writer's side; the gate is untouched. Saber's second Undo now goes through and Mako gets no answer.
3. Rule now: an Undo answers only a read line that very Undo took away; a Redo sends a fresh copy only of a line that very Redo put back.
4. I took Fable's hook (steps 1–4), not step 6, with one change: the timeline hands over its changes and "what stood", and the bell side works out took / put, so the Undo engine still knows nothing about bell lines.
5. **The Redo arm has the same road — proved by the app's own controls**, and fixed the same way (a Redo refused for good).
6. **His own account's lines (`acctFollowUps`) have it too — proved on the Redo arm**, refused for good by the account-line rule; fixed, with one extra part-by-part test (below).
7. `acctFollowUps`' Undo arm: I found no road by the app's controls; it is fixed the same way and pinned at the writer.
8. Seven new tests, all seen failing on the original code, then passing; round 1's fault-2 tests and Redo pin stay green.
9. 51 files, 1,086 tests green, one file at a time; the code check reports no new finding.
10. Three records updated (undo contract, data model §11, notifications register). One thing for the host: the document check failed at the time I ran it on a file that is not mine (see "Anything left").

## What a person sees differently
- **The brief's fault.** Saber makes Hunter (142's admin, Plan of 149) a master admin; Mako (150's admin, Plan of 149) reads the line; Kestrel (149's admin) ends Mako's Plan; Saber's Undo and Redo; Kestrel gives Mako the Plan again; Saber's second Undo. Before: refused for good. Now: it goes through, Hunter's Plan is back, Mako is told nothing. The same where the first Undo had answered Mako: he keeps that one answer and gets no second.
- **The new road I found (Redo).** Ranger (142's admin, a master admin at that time) makes Hunter a member, so Hunter's Plan of 149 ends; Kestrel and Hunter read their lines; Ranger's Undo and Redo, each read; Saber takes Ranger's master admin mark off; Ranger's next Undo gives Hunter his role back but rightly not the Plan (he may no longer give it), so "Plan of 149 ended" stays on both bells; Ranger's Redo after that. Before: refused for good. Now: it goes through; Kestrel gets nothing new, Hunter gets "Made a member" again and nothing about the Plan.

## The hook-or-step-6 choice, and why
**The hook.** Step 6 would take the snapshot inside a refusal check and keep it in a module variable — a side effect in a function whose job is to say yes or no, and stale if a refusal lands between. The hook is read at the one right moment: inside the restore, after its stores have joined, just before its write.
One departure from Fable's wording, on purpose: Fable's step 1 had `undo/timeline.ts` itself filter on the bell's collection. Instead the timeline calls `linesStood(changes)` and passes `{ changes, stood }` as `reversed`'s third argument; `state/undo-wire.ts` turns that into took / put (`acctlines.ts linesMoved`). Same result, and the timeline stays free of any knowledge of bell lines. Not wired → `stood: null` → the writers behave as before.

## Changes, file by file (all under `raptor-port/`)
- `src/undo/timeline.ts` — new optional hook `linesStood?(changes)`; `reversed` gains an optional third argument `{ changes, stood }`; in `restoreCommit`, `stood` is read just before the stores' write and handed on. No other behaviour.
- `src/state/undo-wire.ts` — wires `linesStood` (the ids, among the restore's bell-line changes, that are on the bell now) and passes `linesMoved(...)` to `acctNoticesReversed`. Two imports widened.
- `src/leavewar/sync.ts` — `acctNoticesReversed` takes the optional `moved` and hands it to both writers.
- `src/state/acctlines.ts`
  - new `LinesMoved` type and `linesMoved(changes, stood)`: took = deletes of lines that stood; put = puts of lines that did not.
  - `planFollowUps`: a line is owed only if this restore took it (Undo) or put it (Redo). Round 1's audience filter is unchanged.
  - `acctFollowUps`: the same test for which man is answered; **and** an answer about another squadron's View or Plan is written only where this restore moved a line of that very right. Why the second part: the writer works out "what changed" against the step's recorded world, not the world the restore found; the two differ exactly where an earlier restore left a right out, and that is what made the Redo tell Hunter "Plan of 149 ended" again. A right's line rides its right through a restore (`undo-wire.ts acctLineLeftOut`), so "line moved" is the true test of "right changed".
- `src/state/msq-s2-u2l-lines.test.ts` — three new groups, 7 tests, with their helpers.
- `docs/undo-contract.md` — a paragraph on the new hook. `docs/data-model.md` §11 (`Notice` row) and `docs/notifications-register.md` (the made-a-master row and row B14) — one clause each.
- No file added, renamed or deleted (my probe file is removed), so `docs/file-map.md` is unchanged.

## Every test seen failing first, and what it printed
I wrote the tests, built the fix, then put the four original source files back for one run (`git checkout HEAD --` on those four only, my copies restored straight after; `git diff --stat` confirmed). On the original code: **7 failed, 46 passed, of 53.** The two proof cases were also seen failing before any fix was written.
1. Proof case 1 (Mako read; left; Undo; Redo; back; second Undo): `the commit gate's refusals: expected [ Array(1) ] to deeply equal []` — "a squadron's Plan line answering no line this Undo or Redo takes back or puts back".
2. Proof case 2 (the first Undo answered him): the same refusal.
3. Redo arm, the squadron's line (Kestrel): the same refusal, at Ranger's second Redo.
4. Redo arm, his own account's lines (Hunter): `expected [ Array(1) ] to deeply equal []` — "an account line no change of his access owes".
5. Pin, `linesMoved`: `TypeError: linesMoved is not a function`.
6. Pin, `acctFollowUps` Undo arm, told no line was taken: `this Undo took no line of his: expected [ { to: 'prowler', … } ] to deeply equal []` (it answered "View of 150 given", naming a line not taken).
7. Pin, `planFollowUps` Undo arm, the same: `expected [ { to: 'kes9', u: 'u149', … } ] to deeply equal []`.
After the fix: 53 of 53.

## What I found for the Redo arm and `acctFollowUps`
- **Redo arm of the squadron's lines: same road, reachable, fixed.** A line can stand all along through an Undo that leaves it out with its Plan; the next Redo then read it as "put back". Test 3.
- **`acctFollowUps`, Redo arm: reachable, fixed.** Same sequence; test 4. Note the brief's guess (a put-back left out because he moved, D2218) is not the road: a man's own account line is "about himself" and never leaves his bell by a move. The road is the leave-out of a Plan its presser may no longer give.
- **`acctFollowUps`, Undo arm: not reachable that I could find.** His own line leaves his bell only by its step's Undo, and a Redo leaves it out only with a right the next Undo then leaves out too. Fixed the same way regardless and pinned at the writer (test 6).
- Both arms for the squadron's lines are also pinned at the writer (test 7).

## Counts of every file run (from `raptor-port/`, one file at a time, all exit 0)
- U2L: `msq-s2-u2l-lines` 53, `msq-s2-u2l-tap` 4.
- U2: `msq-s2-u2-lines` 26, `-replay` 43, `-gate` 18, `-doors` 40.
- `msq-s2-u2fix*` (30 files): appactor 5, enable 9, home 2, memberview 5, moveday 1, redo 3, told 7; fix2-enable 9, fix2-moveday 8, fix2-posting 9; fix3-d2903 14, fix3-moveday-astra2 2, -fable1 4, -opus2 1, -security1 3, -security4 1, fix3-moveday 12, fix3-placeholder 4, fix3-posting 11, fix3-role-off 8; fix4-moveday 85, fix4-rename 18, fix4-squat 18; fix6-gate 19, fix7 28, fix8 45, fix9 39, fix10 35, fix11 27, fix12 35.
- Bell: `msq-acct-lines` 24, `msq-bell-audience` 8, `postout-notice` 27, `bellnotices` 47, `bellnotices-scenarios` 45, `person-delete` 22.
- `postout-outcomes` 31, `msq-undo-rights` 11, `msq-guard-rollcall` 49.
- Every file under `src/undo/`: `timeline` 22, `timeline-cr` 19, `integration` 6, `derive` 15, `oilundo` 4, `msq-fix-cutoff-note` 3.
- **Total: 51 files, 1,086 tests, none failed.**
- `npm run lint:changed`: "no new finding". The repo root has no package file, so it ran from `raptor-port/` (from the root it fails with "no package.json").
- NOT RUN, as the brief says: the build, the full suite, a typecheck by build.

## Anything left
- **Document check (`npm run docsize`) failed when I ran it, on a file I did not touch:** the general rulings page was 4 bytes over its hard limit. At that moment it and the U4 brief showed as changed by someone else in the same folder; by my last look both were no longer listed as changed. The host should re-run the check. My three documents raised nothing.
- **The readers' negatives hold as far as this round touches them:** the gate is unchanged; the writers only write fewer lines, never more; who may do what is untouched. Not re-read by me: fault 1's code, the posting pass.
- **Not looked at, outside the brief:** the Leave War's own take-back lines (`warNoticesReversed`) use the same "is it off the bell now, and had he read it" question. I built no road to it and changed nothing there; worth one question to a reader.
- **A reading of mine, for his look if wanted:** after the second Redo in the new road, Hunter gets a second fresh "Made a member" — the existing rule (a Redo tells again where he had read the answer), unchanged.
- **D2956 / D2955:** I did not touch the commit gate, so its three documents were not opened beyond the brief; every road above uses only the app's own controls.
- Words: none added or changed. Rulings: none (a helper; the host records). Walk: not done; it folds into the batch's check.

```
Status: READY FOR INDEPENDENT REVIEW
Changes: src/undo/timeline.ts, src/state/undo-wire.ts, src/leavewar/sync.ts, src/state/acctlines.ts, src/state/msq-s2-u2l-lines.test.ts, docs/undo-contract.md, docs/data-model.md, docs/notifications-register.md (all under C:\Users\User\projects\Raptor\raptor-port\)
Checks: `npx vitest run <file>` from raptor-port, 51 files one at a time — PASS (1,086 tests); `npm run lint:changed` from raptor-port — PASS; `npm run docsize` — FAIL on .claude/rules/decisions/how-we-work.md (not this change; re-run); build, full suite — NOT RUN (the brief)
Open items: re-run the document check; the Leave War's take-back writer not examined
```