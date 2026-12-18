# [PC-PLACES] step 4 — the planner's check of pieces A and B (a fresh Fable, chat 454, 17 Dec 26). Saved verbatim from its hand-back by script. Brief: D:/raptor-work/454/planner-check-brief.md.

Fable 5.2 (claude-fable-5-2), the planner's seat. Read-only: no file changed in the working folder, nothing committed (the folder is still clean). Scratch only under `D:/raptor-work/454/planner-check/`.

# Verdicts

- **Piece A (no excuse): GO.** Built as §4 wrote it, step for step. No fixes.
- **Piece B (an adopted port is written on the booking): GO.** Built as §4 wrote it. No fixes. One note for the record below, not a finding.
- **Piece C** (not mine to check): it does not reach into A or B. It touches only `release` in `gatelock.mjs`; the folder it moves the lock to sits beside the lock and nothing in the booking, port or walk code reads it.

# 1. The steps of §4, as built (commit `7880eb237f` against `38066a9558`)

| Piece / step | What §4 asked | Built? |
|---|---|---|
| A1 | `crashRoute` in `pc-places.mjs`: the two comment lines and the whole excuse block deleted; the own-listener line stays first; the new "no error is excused" comment | Yes, as written |
| A2 | `end` in `bookWalk` back to the one line; `group.forced` gone | Yes. I searched: nothing reads `group.forced` any more |
| A3 | `shutdown`: the places are returned first, the group stops being live after (`try { return await ticket.finish(…) } finally { groupEnded(group) }`); `passed` judged where it was | Yes, as written |
| A4 | `finishWalk` in `handpass/walk-late.mjs`: one turn of the event loop after `endWalks`, inside the `try`; the `finally` line unchanged | Yes, as written |
| B1 | `createPC` gains `adoptPort(id, port)`, checking ownership and writing `adopted` on the booking under the record's writer; it does not catch; `ownsPort` stays | Yes, word for word |
| B2 | `pc-record.mjs` `releasePort`: refuses a port any booking holds or adopted, before the forced branch | Yes, as written |
| B3 | `bookWalk`'s `else if (port)` branch keeps only the mismatch refusal, reading `group.port || group.adoption?.port`; the `ownsPort` check and `group.adoptedPort` removed | Yes. `adoptedPort` appears nowhere now |
| B4 | After the booking is ready, inside one try/catch that ends the slot: `validate`; a different port refused; one shared adoption all starters wait for; retried for 2 seconds; the two refusal messages; a failure marks the group failed | Yes. Both messages match §4 exactly ("Cannot read the port reservation for P: <reason>. Retry the walk." and "Check the port reservation for P") |
| B5 | Nothing else changes (child route, automatic port, `snapshot`) | Yes — no other line of those files changed |

# 2. The tests

Compared by script, test by test, against `planner-444-extra-p2.mjs.txt` and `planner-444-extra-p3.mjs.txt` (line endings aside): **all 15 adopted or new tests are identical, word for word.** The R5 test (`A2 child cannot explicitly select the automatic number after adoption`) is absent, as §4 says.

Failing before the change — I ran these myself: exported `38066a9558` (`raptor-port/scripts`, `.claude/hooks`) to `D:/raptor-work/454/planner-check/before/`, copied in the new `pc-fixes.test.mjs`, and ran `node --test --test-name-pattern="^Seat1 |^A2 |^FXR |^PL2 |^PL9 |^Blind 4 "` (output: `before-run.txt`).

| Test | On the old code | Reason seen |
|---|---|---|
| `Seat1 assertion describing a closed target still fails` | fails | as R1 |
| `Seat1 an overdue group beside a clean ending is still forced` | fails | as R4 |
| `A2 assertion quoting closed text is not a Playwright close` | fails | as R1 |
| `A2 an unrelated clean group cannot excuse a forced close` | fails | as R4 |
| `A2 rejection at the final disconnect still fails finishWalk` | fails | as R2 |
| `A2 a lost booking cannot be excused by a second clean group` | fails | as R4 |
| `FXR 3 a closed error landing while the return is retried fails the walk and the places still return` | fails | 11 places free, not 12 — the place was not returned in that gap |
| `PL2 without the preload a rejection at the final disconnect still exits 1 with no pass` | fails | exit 0 and one pass |
| `PL2 a clean finishWalk zero with nothing pending still exits 0 with one pass under the preload` | passes | expected — it is a guard of the design, as the order says |
| `Seat1 adopted preview stays reserved until its group ends` | fails | released mid-walk, the other chat's address accepted (R3) |
| `A2 adopted port cannot be released under a running walk` | fails | release allowed |
| `A2 after release and reassignment a walk must not use a different chat's preview` | fails | no refusal |
| `FXR 1 a sharing blip on the port read at adoption must not fail the walk` | fails | "Check the port reservation for 4601" (R8) |
| `FXR 2 …` and `PL9 …` (piece C) | fail | — |
| The two retitled `Blind 4 … fails the walk like any other error` | fail | old code excuses them |
| `Blind 4 crash…`, `Blind 4 unhandled rejection…`, `Blind 4 a closed error after a forced ending…` | pass | unchanged, as required |

On the built code I reran the same set plus all seven `Blind 7`, in the working folder: **27 of 27 pass** (`after-run.txt`).

# 3. Changed tests and the "must stay green, unchanged" set

- Every removed line in the test file's diff belongs to three tests only: the two `Blind 4 … leaves the pass alone` tests and `Launcher keeps the command result when final lock removal throws`.
- The two `Blind 4` tests changed only as §4 says: retitled "…fails the walk like any other error", now expecting exit 1, 0 passes, 12 free, the error printed, no "(ignored" words. Their walk scripts are untouched.
- `FXR 3` is the planner's adapted text, identical.
- The `Launcher…` test became `PL9` (piece C), identical to the planner's text.
- No other existing test was touched: my script compared all 194 existing test blocks old against new — none changed, none removed beyond the three named. No helper or fixture was edited; everything else added is one block of new tests at the end of the file.
- **Counts (the host's runs, outside the sandbox):** `pc-fixes.test.mjs` 309 of 309 pass (295 before + 14 new; the `Launcher` test replaced one for one by `PL9`). The guard, `push-guard.test.mjs`, 78 of 78. The three Vitest files: `gatelock-expect` 41 of 41, `gatelock-beat` 9 of 9, `pc-record` 29 of 29. I did not rerun the whole 309 (about 3 minutes of the PC); I reran the 27 above.

# 4. Anything not asked for, or outside the order's list

- Nothing built beyond §4 in pieces A and B.
- Script files changed: exactly the five the order allows (`pc-places.mjs`, `handpass/walk-late.mjs`, `pc-record.mjs`, `gatelock.mjs`, `pc-fixes.test.mjs`). The guard is untouched.
- The commit also changes three documents (`gates-and-deploy.md`, `shipping-steps.md`, the ownership plan's part E). These are the host's, exactly the "Docs for the host" lines of §4, and say what was built. Not Astra's work and not a departure.

# 5. Findings

**None.** I looked for a real fault in the pieces' own lines and found no concrete failure. What I traced:
- Piece A: with the group kept live until its places are returned, an error in that gap goes through the crash route, the exit is 1, and no pass is written (the pass is only recorded at a clean exit). The group always stops being live afterwards, whatever the return does.
- Piece B: two starters naming different ports — the second is refused and the group marked failed; several starters naming the same port share one check and all wait for it; a walk running uncounted (no booking number) falls back to the plain ownership check as §4 says; the `adopted` mark survives every later rewrite of the booking record (renewals change the booking in place); it disappears with the booking when the walk ends, so the release works afterwards (tested).

**One note for the record, not a finding (no failure to show):** `adoptPort` uses the record's ordinary wait for the writer (up to a tenth of a second per try, during which the walk's process does nothing else), where the code's other writes made mid-walk try once and come back. It is what §4 wrote, it happens once per adoption and only while another process is writing the record, and no test or timing check moved. I would leave it.

Nothing here should be passed to D4224's fresh Astra — its read of piece B stays blind.

Scratch files, if wanted: `D:/raptor-work/454/planner-check/cmp.mjs` (the test comparison), `D:/raptor-work/454/planner-check/before-run.txt`, `D:/raptor-work/454/planner-check/after-run.txt`, and the exported old copy in `D:/raptor-work/454/planner-check/before/`.

Changes: none in the working folder. Rulings: none this session.
