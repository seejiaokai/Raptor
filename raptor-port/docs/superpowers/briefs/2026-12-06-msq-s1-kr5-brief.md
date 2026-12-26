# Section 1 (the guard rail), step KR-5 — what the dropped refusals left unused comes out, nothing G1 will read (chat 301, 6 Dec 26) — DRAFT, not yet checked

**Status: a draft by chat 301 (Opus 5.5).** Before any builder starts: the host re-reads it against the code at the
branch tip, then a fresh Fable checks it (his D3350), its findings folded in under a closing section that wins over
anything above. Nothing here is built.

**You are a fresh Opus builder.** Working copy: the folder the host names, local branch `claude/msq-s1-guard-6ae5e1`
(no upstream), at `dcef54612` (KR's fix round) or later — a later commit carries only records. Build **KR-5**, red
first where a test can be red (below). Commit nothing, push nothing, never switch the branch, never `git stash` (the
patch method only). Save your report to `raptor-port/docs/superpowers/briefs/2026-12-06-msq-s1-kr5-report.md` and give
it as your final reply. `raptor-port/node_modules` is a junction to the main folder's: never delete through it.

## Why this step is narrower than the plan's §4 list — the order question (chat 301)
The plan's §11 puts KR-5 straight after KR-4; its later §16.3 puts KR-5 after G1 ("Then §11's KR-5 … KR-8") and says
"KR-5's removal list is re-read after G1-1, so it takes out no report G1 reads", and that `useGuardOpen`'s fourth
argument `counts` "stays until KR-5". G1-1 waits on his round-two answers. **The host's reading (technical, not his
rule):** KR-5 goes now, split in two — **Part A** below comes out now (only the refusal WORDS and the refusal tests'
helpers, which G1 never reads: G1's card has its own words); **Part B** stays, untouched, until G1-1 is built, and is
then re-read as §16.3 says. If any Part A item turns out to be read by a G1 path named in §16.3, it moves to Part B —
say so in the report; never remove it.

## What to read first
The plan `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` — §2, §4 (the list), §7, §8.2,
§11's KR-5 row, §13, §16.3 (G1-1 to G1-4 — what G1 will read). The KR-4 report
(`…/briefs/2026-12-05-msq-s1-kr4-report.md`) and the KR check's sheet
(`raptor-port/docs/handpass/2026-12-06-msq-s1-kr/README.md`, §10 — the four fixes, FX1–FX4, which must stay fixed).
The areas: People & accounts (`.claude/rules/decisions/people-accounts.md`), the screen-design page (the "Not saved"
band and "Blocked:" lines).

## Part A — comes out now (each only after a grep of its readers; a reader outside this list → STOP, report)
In `ui/guard.ts` unless named:
- `GuardRefusal.reason`'s `'window'` and `'row'` (only `unsaved` refuses now — D2594).
- `rowRefuses`, `rowReachable` — their test-support readers (`test-support/msq-guard-testkit.ts`,
  `test-support/msq-guard-a10.ts`) re-pointed or the helper dropped with its tests, each change traced to D2825.
- Every lead but `retry`: `GUARD_UNDO_LEADS`, `guardUndoLead`, `ROW_NAMES`, every `LEAD_NAMES` entry but `retry`.
  (`workSay` and the `SAYS` table are NOT here — Part B.)
- The lead context's four out-of-sight fields (`underCal`, `usersOut`, `squadronsOut`, `trkBehindInfo`) and
  `calendarOver`, `trackerBehindInfo`; `ui/winorder.ts winAbove` if nothing else reads it; the Tracker bridge's
  `behind: 'info'` if nothing else reads it.
- `msq-guard-note.test.tsx` cut to the Retry note (§11's KR-5 row).
- `ui/guardnote.ts`: see F3 below (the bell chat's BL2 lines are not on this branch — do not add them).

## Part B — stays until G1-1 is built (§16.3), untouched
- `useGuardOpen`'s fourth argument `counts` (G1-1 adds a fifth beside it).
- The older hook's reports — `useGuardWork('inputsset' | 'sansset' | 'everywd' | 'holiday' | 'holimport' …)` and the
  rows' `dirty` and `holds` they feed: G1-1 moves each reporter to `useGuardOpen` or hands it a count.
- `useGuardSection` and its two calls, `usersOutOfSight`, `squadronsOutOfSight` (the reading: G1's out-of-sight case,
  Q-K, may read whether the form is in view; unread once the lead fields go — leave them, with a one-line comment
  `kept for G1-1 (KR-5 brief, Part B)`).
- `workSay` and the `SAYS` table (`ui/guard.ts`, set by `useGuardWork`'s third argument, e.g. `EveryWeekday.tsx`'s
  `` `Every ${name}` ``): the host's check of 6 Dec found them fed by the Part B reporters, and his D3613 has the card
  name the form on its second line — the reading that G1 reads this name; re-read at G1-1. Only the lead context's
  `say:` field (line ~571) may go with the leads, if nothing else reads it.
- §4's "Kept" list, as the plan says.

## Tests
- Removal has no red-first test of its own; instead: **before any change**, run the guard set (below) on the old code
  and save the pass count; after, the same count less only the tests that tested a removed lead's words (name each, with
  the D-number it named). No test weakened: a test whose only subject was a removed word is deleted whole, never
  loosened.
- Add one test, seen failing first (patch method): a refusal's lead can only be the Retry note — `GUARD_LEADS` (or what
  replaces it) has exactly one key, `retry`, naming D2825 and D2594.

## Off limits — stop and report if one seems to need a change
- Part B, `undo/timeline.ts`, `src/engine/`, the bell chat's files (as the KR-4 brief's "Off limits" lists them), S2's
  files. No word on screen added or changed — the Retry note's words stay.
- A comment line under `raptor-port/src` giving a reading without `READING D<n>` fails `npm run docsize`.

## Checks (from `raptor-port/`, by its full path inside each command)
- While building: `msq-guard msq-s2 msq-trk msq-bell msq-s3-display accounts-ui` with `--maxWorkers=4`, old code first.
- `npm run build` under the checks lock (§11's KR-5 row): `node scripts/gatelock.mjs status`; if free,
  `node scripts/gatelock.mjs exec "301-guard — KR-5 build" -- npm run build`. Held: report NOT RUN; never wait in a loop.
- The full unit suite under the lock as well (removal touches shared helpers; KR-3 missed a red by running only its
  set): `node scripts/gatelock.mjs exec "301-guard — KR-5 full suite" -- npm test`, output to a scratchpad file.
- `npm run lint:changed` (name any finding); `npm run docsize` passes.

## The bug check after the build (the host's, not the builder's)
The host states the tier from the order's eight questions; the reading of the host drafting this: no behaviour should
change (only unreachable words and unread helpers go), so LOOK at most — the build, the full suite, a short look that the
Retry note still stands at a door with "Not saved" up (`?savefail`), desktop and phone — unless the diff shows otherwise.
Code read: Astra and a fresh, blind Opus (his standing D2440 call for the multi-squadron build adds a fresh, blind
Fable).

## Added after a fresh Fable's check (`2026-12-06-msq-s1-kr5-brief-fable-check.md`, F1–F9) — these WIN over anything above that differs
The host (chat 301) reproduced F1 (`whatIsOpen` calls `rowRefuses` and `rowReachable` and reads `row.dirty`), F3 (no
`bellListEl` in this branch's `ui/guardnote.ts`; `inside` there is `.bell-list`) and F9 (`GUARD_LEADS.window` at
`msq-guard-doors-switch.test.tsx` l.152) in the code. Read the check whole before building; in short:
- **F1 — Part B gains `rowRefuses` and `rowReachable`.** `whatIsOpen` answers exactly as today, its body untouched;
  `test-support/msq-guard-testkit.ts` and `msq-guard-a10.ts` need no change in KR-5. Nothing of the 151 "counted means
  drawn" tests or B4's list is deleted.
- **F2 — only `state/guard.ts GuardRefusal.reason` narrows to `'unsaved'`.** `whatIsOpen`'s return type and value stay
  (Part B). `guardWords` drops its unused first argument (or takes `string`); re-point its five test callers and R6's
  stand-in (`reason: 'unsaved'`, `msq-guard-rollcall.test.ts` l.955, `msq-guard-note.test.tsx` l.623); no assertion on
  `whatIsOpen().reason` changes.
- **F3 — `ui/guardnote.ts` needs no change in Part A** (`guardSay` still reads `guardLead(row).names` for the Retry
  note). Do not touch `lineEl` or the `'line'` case of `noteAtFor`: the bell chat's BL2 fix (`bellListEl`, on
  `claude/msq-s3-bell-next` `0e06abbea`) changes those lines and joins with the batch — do not add it here. If a change to
  this file seems needed, STOP.
- **F4 — Part B gains `calendarOver`, `winorder.ts winAbove`, `trackerBehindInfo` and the Tracker bridge's
  `behind: 'info'`** (round two's L5, "bring it into view", is unanswered; A13 reads `behind: 'info'`), each with the
  Part B comment. Part A removes only the lead context's four fields that read them. **Off limits: no file under
  `src/tracker/` changes in KR-5.**
- **F5 — `msq-guard-note.test.tsx` is not "cut to the Retry note".** Delete a test only if every assertion in it is a
  removed lead's words; where it also pins a state, a Part B helper or the place table, keep it and take out only the
  words lines. The words-only tests that go: l.76–82, 88–140, 172–184, 195–201, 217–327, 383–408, 423–443, 453–484,
  626–632. Re-point as the check lists: l.83 to `OPEN.unsaved`; l.160 to `workSay('everywd')`; l.185, l.202, l.329 to
  their helpers' values; l.357, l.409, l.444, l.485 lose only their words lines; l.506–706 stay whole, l.613's second
  half re-pointed to the `unsaved` row.
- **F6 — a pin first, green before and after:** with `OPEN.unsaved`, `guardLead(guardRow('unsaved')!)` is
  `{ key: 'retry', words: GUARD_LEADS.retry, names: '.savestat.failed button' }`, and a refused pick's note is placed
  with those names (spy `toastAt`); `msq-guard-doors-undo` l.245 (the Undo's "Blocked: … then press Undo again.") kept.
  This replaces the "exactly one key" test above as the step's first test.
- **F7 — the working set adds `msq-kr msq-night`** (FX1, FX3, FX4 live in `ui/msq-kr-fullcheck.test.tsx`).
- **F8 — Part B gains `closeShown`, `guardCloseShown`, `setGuardClose`** (untouched; the readers of `holds` and
  `dirty`; re-read at G1-1). Correct the comments that promise more than Part A — `state/guard.ts` l.86–87, `ui/guard.ts`
  l.376 and l.441 — to "until G1-1 is built (KR-5 Part B)".
- **F9 — `msq-guard-doors-switch.test.tsx` l.152:** make `lead` optional and drop it from "a window open"; the case and its
  24 tests stay. `scripts/handpass/n204/q-lib.mjs` is left as it is.

**What Part A is now, in one list:** `GuardRefusal.reason`'s `'window'`/`'row'` (F2's limits); every lead but `retry` —
`GUARD_UNDO_LEADS`, `guardUndoLead`, `ROW_NAMES`, every `LEAD_NAMES` entry but `retry`; the lead context's four
out-of-sight fields and its `say:` field if unread; `guardWords`' first argument; `msq-guard-note`'s words-only tests
(F5); the stale comments corrected (F8). **The host's reading of the tier after this narrowing:** nothing a person sees
or saves changes, save the Retry note's place, pinned by F6 — LOOK (the build, the full suite, the Retry note at a door
under `?savefail`, desktop and phone), the diff deciding.
