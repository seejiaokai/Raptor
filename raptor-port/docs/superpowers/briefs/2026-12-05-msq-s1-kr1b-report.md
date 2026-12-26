# Section 1 (the guard rail), step KR-1b — the builder's report (chat A291, 5 Dec 26)

A fresh Opus builder, from `2026-12-05-msq-s1-kr1b-brief.md` and `2026-11-29-msq-s1-kr1b-brief.md` beside this file, the
orchestrator's changes (working copy `a291-guard`, branch `claude/msq-s1-guard-6ae5e1` at 42394b9b2). Nothing committed,
nothing pushed. **Nothing a person sees changes in this step:** no door calls a closer yet (`NO_BLOCK_DOORS` is empty), and
what each row counts — what a door that still refuses refuses for — is unchanged.

## What was built

Admin → Users' four guard rows now each carry a close, the page's own silent close handed over while the row or form is
open, changed or not (the KR plan §3's table, §10; 205's answer, 27 Nov):

| Row | Its close, called with no argument | Open (close held) | Counts (unchanged) |
|---|---|---|---|
| `userrow` | `closeRow()` (from `pressPaths`) | a man's row open, whole or short | `rowWork === 'user'` |
| `archrow` | `closeRow()` | an archived man's row open | `rowWork === 'arch'` |
| `giveaccess` | `closeGive()` (from `pressPaths`, the one `Waiting` gets as `onClose`) | `!!work.give` | `giveDiffers` |
| `addperson` | `shutAdd` | `adding` | `addFormDiffers` |

- `ui/UsersPanel.tsx` — guard lines only: the import; `useRowReports` takes the close and calls `useGuardOpen` for
  `userrow` / `archrow`; Give access's report → `useGuardOpen`; the add form's report → `useGuardOpen`, **moved down a few
  lines to just after `shutAdd`'s definition** (it hands `shutAdd`, a `const` declared later — moved, not rewritten).
  `useGuardSection('users', …)` stays (KR-5's, as `'squadrons'` in KR-1a). Nothing in the judge, `pressPaths`, the closers'
  bodies or any wording changed.
- `ui/guard.ts` — the four rows of `GUARD_ROWS` gain `close: handedClose('<id>'), handed: true`, and the (h) comment says
  so. (Outside UsersPanel, but the plan's R10 cannot pass without it — the same table lines KR-1a changed for the Squadrons
  rows; not on the off-limits list.)
- The names the old brief gives were all found as named: `useRowReports`, `pressPaths`, `closeRow`, `closeGive`,
  `shutAdd`, `giveDiffers`, `addFormDiffers`; `useGuardWork` is no longer imported by UsersPanel. Every silent no-argument
  close still exists.

**What `closeOpen()` now does with them (KR-2's step, no door calling it yet):** an open Users row, Give access or add form
— changed or not — is closed by its silent close, since `closeOpen` closes a handed row whenever its close is held.

## "Changed" vs "open" — no reader re-pointed

The brief said the report's `counts` should follow `open`, and to re-point any reader of the old "changed" meaning. I did
**not** change what the rows count, following KR-1a's reading 1 for the Squadrons rows (`2026-11-28-msq-s1-kr1a-report.md`):
counting an opened, unchanged row today would make it refuse a pick at every door not yet converted — a change he would
see, in a step meant to change nothing, against the brief's own "no refusal is added". So `workOn('userrow' …)` keeps its
meaning, no test or 205 code that reads it moves, and §10's open point (does 205's judge read "changed") does not arise
here. What "open counts" means now is that **the close is held while open** — tested below for each of the four, unchanged.
KR-3/KR-4 (or KR-5) drop `counts`, as the comment on `useGuardOpen` already says.

## Tests — red first

New, in `src/ui/msq-guard-closers.test.tsx`, one describe "Admin → Users' four rows …" (8 tests): a man's row typed and
untyped; an archived man's row typed and untyped; Give access typed (Admin picked) and untyped; "Add a person" typed and
blank. Each calls the row's guard `close` alone (the kit's `closeAlone`), then reads: the row / form shut; every store
unchanged; the people, accounts, access requests, the bell's lines and the change history unchanged; no note; for the typed
ones, reopened — the typing gone (Give access back on Member, its request still waiting; no one added for "Add a person").
The untyped ones also check the premise that the row counts nothing (no refusal added) while its close is held.

`src/ui/msq-guard-rollcall.test.ts` R10: the "owed by KR-1b" list went; R10 now expects no row without a close, and a new
test reads that the four Users rows carry a close handed over by UsersPanel.

**Seen failing:**
- Before any source change (the sources untouched): all 10 new tests failed (8 on "carries its close", R10 on the four
  owed rows, the new R10 test on `userrow`).
- By the patch method after the build (`git diff -- ui/UsersPanel.tsx > patch`, `git checkout --` it, run, `git apply`):
  with guard.ts's table kept and UsersPanel back as it was, all 8 family tests failed and R1 failed (the table names a handed
  close UsersPanel does not hand over). Patch re-applied, all green.
- **New tests that pass on the old code: none.**

**The 58 expected failures** of `msq-guard-drops.test.tsx`: **58 before** (baseline run: 97 passed, 58 expected fail, 2
todo across drops, rollcall and closers) and **58 after** (the suite run below). Unchanged.

## Checks (from `raptor-port/`)

| Command | Result |
|---|---|
| `npx vitest run src/ui/msq-guard-drops.test.tsx src/ui/msq-guard-rollcall.test.ts src/ui/msq-guard-closers.test.tsx --maxWorkers=4` (baseline, before) | PASS — 97 passed, 58 expected fail, 2 todo |
| `npx vitest run src/ui/msq-guard-rollcall.test.ts src/ui/msq-guard-closers.test.tsx --maxWorkers=4` (after) | PASS — 104 passed |
| `npx vitest run msq-guard msq-s2 accounts-ui --exclude "**/msq-guard-open.test.tsx" --maxWorkers=4` (exit 0) | PASS — 90 files; 2896 passed, 58 expected fail, 1 skipped, 9 todo |
| `npx vitest run src/ui/msq-guard-open.test.tsx --maxWorkers=4` (once, at the end) | PASS — 190 passed (exit 0) |
| `npm run lint:changed` | PASS — "no new finding" (UsersPanel's known complexity findings are in the baseline; none new) |
| `node scripts/gatelock.mjs exec "claude/msq-s1-guard-6ae5e1 — KR-1b build" -- npm run build` (lock free, released) | PASS |
| `npm run docsize` | PASS — "every record accounted for" (its "OVER by 1425, deferred (D29)" size line is the branch's, not this change's) |

Outputs: `C:/Users/User/AppData/Local/Temp/claude/s/552215678732/scratchpad/kr1b-*.txt`.

## What only a browser can show (for the walk's scenario designers)

No door calls these closers yet, so nothing changes on screen in KR-1b; the walk owes these once KR-3/KR-4 convert the doors:
- An open Users row, Give access or "Add a person" — typed and untouched — closing at a squadron pick, the member-view
  switch, a bell line: gone with no note, nothing saved, and the keys landing somewhere sensible (`shutAdd` sends the keys
  back to "+ Add a person" as its Cancel does — check it is not stolen across the squadron change).
- The short row (another squadron's man, one line) closing the same way — covered only by the shared `userrow` report here,
  no jsdom test of its own.
- A row open while Admin's other section (Squadrons) is in sight, closing at a door.
- On a phone: the open form's scroll position after it closes under a pick from the ☰ menu.
- G1 (his D3349, "Discard what you typed?") is not built here; its walk is G1's.

```
Status: READY FOR INDEPENDENT REVIEW
Changes: raptor-port/src/ui/UsersPanel.tsx (the four guard reports → useGuardOpen with closeRow(), closeGive(), shutAdd, no
  argument; the add form's report moved below shutAdd); raptor-port/src/ui/guard.ts (the four rows carry handedClose,
  handed); raptor-port/src/ui/msq-guard-closers.test.tsx (8 new tests); raptor-port/src/ui/msq-guard-rollcall.test.ts
  (R10's owed list gone, one new test); this report.
Checks: see the table — all PASS; build PASS under the checks lock.
Open items: none of this step's. KR-3/KR-4 drop `counts` (then the four rows' open() reads "open").
Readings: one, followed not made — KR-1a's reading 1 (counts keep the old "changed" meaning until the doors are
  converted; the close held while open), applied to the four Users rows; the brief's "counts follows open" read through
  its "no refusal is added" and "nothing a person sees changes". Not his rule; for the orchestrator to confirm.
```
