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
- **Keep, word for word:** chat 299's BL2 fix in `ui/guardnote.ts` — the helper
  `bellListEl = () => document.querySelector('.bell-list:not(.bl-preview)')`, `lineEl` searching inside `bellListEl()`,
  and `inside: bellListEl` (the bell chat's correction of 6 Dec: NOT a `[data-testid="bell-list"]` form; with the class
  form `msq-guard-note`, `msq-guard-closeopen` and `msq-s3-display` pass unchanged — 150/150 on its branch).

## Part B — stays until G1-1 is built (§16.3), untouched
- `useGuardOpen`'s fourth argument `counts` (G1-1 adds a fifth beside it).
- The older hook's reports — `useGuardWork('inputsset' | 'sansset' | 'everywd' | 'holiday' | 'holimport' …)` and the
  rows' `dirty` and `holds` they feed: G1-1 moves each reporter to `useGuardOpen` or hands it a count.
- `useGuardSection` and its two calls, `usersOutOfSight`, `squadronsOutOfSight` (the reading: G1's out-of-sight case,
  Q-K, may read whether the form is in view; unread once the lead fields go — leave them, with a one-line comment
  `kept for G1-1 (KR-5 brief, Part B)`).
- `workSay` and the `SAYS` table (`ui/guard.ts`, set by `useGuardWork`'s third argument, e.g. `EveryWeekday.tsx`'s
  `` `Every ${name}` ``): the host's check of 6 Dec found them fed by the Part B reporters, and his D3364 has the card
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
