# U2L — fix round 1 (chat 222 wrote it, 30 Nov 26): what the read of four found, test first

For ONE fresh Opus builder (new faults of U2L's own code, none a fault come back — D2233). Work in the worktree the
next chat names (branch `claude/msq-s2-users-685735`; app in `raptor-port/`). **Do not commit, push, build, switch branch
or take the checks lock**; single test files only, run from `raptor-port/` with `npx vitest run <one file>`; keep Windows
line endings (edit with the Edit tool). Read first: `.claude/rules/raptor-executor.md`; BRIEF 2 of
`raptor-port/docs/superpowers/briefs/2026-11-28-msq-s2-d2826-u2l-brief.md` (its head's decisions 1–7 win); the build
report `…/2026-11-29-msq-s2-u2l-build-report.md`; the four readers' reports `…/2026-11-30-msq-s2-u2l-read-{astra,fable,opus,security}.md`
and their proofs (saved as `.txt`) in `…/2026-11-30-msq-s2-u2l-read-proofs/`; the full rows
`grep -h -E '^\| D(2808|2626|2654|2437|1693|1699|148|2311|2955|2956) \|' .claude/decisions-full/*.md`; and, before
touching the commit gate, D2956's three documents (`docs/how-we-work-when-needed.md` §The platform and the database,
`docs/data-model.md` §11 with its 8 Nov 26 note, `docs/handover-dataverse.md` §1–§2). D2955: a road that needs code
typed into the browser's developer tools is no finding. **Every proof named below was re-run by the host (chat 222) on
`0dc23f679` and fails as its reader says** (the `host-repro` logs in the proofs folder).

## Fault 1 (high) — an honest Post out refused (Fable 1, proof `zz-fable-4`)
Saber (master admin) posts Hunter (142's admin, Plan of 149) out from today as SANS — it runs, his Plan stays — then
changes the sheet to Overseas Sqn (or Delete), same date: the whole Post out is refused ("That posting date was not
taken."); permanent while he holds the Plan. Also a SANS posting that ran days ago, changed the same way. **Should**
(D2808): the posting runs at once, Kestrel and Mako told "Plan of 149 ended: posted out overseas · Saber" ("… deleted ·
Saber"). Cause: `state/perms.ts postingRanIn` counts a posting as run only where its done mark (`poDone`) changed; the
store clears the mark at the save and the pass sets it again to the same date inside the one command, so the net change
shows none ran, no line is owed, and the honest line refuses the command. **Fix:** count it as run where the done mark
stands on a posting whose outcome or date this command changed (Fable's step 1, or its step 2 — a flag passed only from
`planLineViolation`'s loop, the pass's own rule keeping the strict form; say which and why). The line stays tied to a
real ending (`planEndHow` still needs him newly archived by his posting, or newly deleted). Tests: the proof's six
cases into `src/state/msq-s2-u2l-lines.test.ts`, plus a gate case — a `lw.postout` changing only the outcome, with no
archive, owes no "overseas" line.

## Fault 2 (medium) — an honest Undo refused for good (all three Claude readers: security 1 = Opus 1 = Fable 2; proofs `zz-security-1`, `zz-opus-1`, `zz-fable-1`)
Saber makes Hunter a master admin; Kestrel and Mako (given Plan of 149 by Kestrel) each told; Mako reads it; Kestrel,
on his own device, ends Mako's Plan of 149; Saber presses Undo (his own last step, D148): refused, every retry ("That
couldn't be completed just now."), every earlier step of his stuck behind it. The same for U2's own lines (Saber ends
Hunter's Plan, Mako reads, Kestrel ends Mako's Plan, Saber undoes) — before U2L that Undo worked. **Should:** the Undo
goes through; Mako, no longer 149's reader, is told nothing more — his old line simply goes, as an unread one does.
Cause: `state/acctlines.ts planFollowUps` answers every reader of a read line it takes back, never asking whether he is
still in the squadron's audience on the restore's world; the gate (`perms.ts planLineViolation`, its answer branch)
owes answers only to that audience, so it refuses — the gate is right, the writer wrong. **Fix (writer side; leave the
gate):** in `planFollowUps`, answer only readers in `adminLineAudience(u, today, rowsB, <acctB's accounts>, <people as
the gate reads them>)` — the same world the gate reads (`w.rowsB`, `w.acctB`, `w.personB`); check the people argument
matches the gate's (Fable's step 2 reads the stored person first). Tests: the three proofs' cases (made-master and a U2
line, read and the unread control), plus a reader suspended in between, and the Redo direction (it already passes —
pin it).

## Fault 3 (medium) — a reader archived in the same automatic run loses his line (Astra 1; proof `zz-astra-1`, written by Astra unrun, run by the host: fails as predicted)
Ranger made a master admin by Saber; Ranger posts Hunter and Saber out Overseas Sqn, both from 16 Jul; past midnight
the app's run archives both in one pass: Kestrel and Ranger get Hunter's unsigned "Plan of 149 ended: posted out
overseas"; Saber — a master admin who could sign in BEFORE the command, so one of its readers (the plan's §3.4, "on the
rows before the command") — gets none, and so none after he is restored. Cause: the audience is right
(`acctlines.ts`), but `state/notices.ts noticePlanLine` filters it through `here(t)`, which reads the roster as it is
now and drops a man archived earlier in the same pass. **Fix:** let `tellAccess`'s writing keep a reader the
before-world audience names though the same command archived him (keep the man-himself and presser exclusions and the
one-per-reader key; other callers keep `here`). **First check, and say in the report:** what the posting's own line
("Posted out · archived, account suspended", `noticePosting`) does for Saber in the same run — if it also drops him,
the two must agree: either fix both the same way, or, if fixing the posting line is out of this job's reach, STOP and
report it (the host puts it to him). **Do not** add a "every owed reader must be written" check to the gate (Astra's
step 3): a missing line must never refuse the app's own run. Tests: the proof, the same batch with Hunter's outcome
Delete, and the negative — Saber already archived BEFORE the run gets nothing.

## Not to build — filed
- **Fable 3 (low, words):** Saber makes Hunter a master admin, Kestrel reads it; Undo answers Kestrel "Given Plan of 149
  · Saber"; before Kestrel looks, Redo: the unread answer stays as the newest line on his bell though it is untrue again.
  His own account's lines (`acctFollowUps`, "as built until [BELL-WORDS-CLEAR]", decision 2's model) behave the same, so
  it is one fix for both, with a gate removal path for a vouched restore — filed by the host under [BELL-WORDS-CLEAR]'s
  job, for his look; not this round.
- **Fable's word note:** the Undo's answer "Given Plan of 149 · Saber" reads as a fresh gift; Fable's candidate "Plan of
  149 given back · Saber" — no ruling gives it; for his look with [BELL-WORDS-CLEAR].
- **A stale comment** (`perms.ts`, about lines 4727–4729: U2L's endings "owe no line today") — correct it in this round
  (a comment, no behaviour).

## Tests and checks
Every new test seen failing first (say which and what it printed), then passing. Then, one at a time:
`msq-s2-u2l-lines`, `msq-s2-u2l-tap`, `msq-s2-u2-lines`, `msq-s2-u2fix4-moveday`, every `msq-s2-u2fix*` state file,
`msq-s2-u2-replay`, `msq-s2-u2-gate`, `msq-s2-u2-doors`, the bell files (`msq-acct-lines`, `msq-bell-audience`,
`postout-notice`, `bellnotices`, `bellnotices-scenarios`, `person-delete`), the posting files (`postout-outcomes`,
`postout-roster`, `multi-sqn-fixread3-postlock`, `msq-war-a5-a6`), `undo/timeline`, `timeline-cr`, `integration`,
`msq-undo-rights`, `msq-guard-rollcall`; `npm run lint:changed` (no new finding). Records in the same change where the
behaviour changes (`docs/data-model.md` §11, `docs/notifications-register.md`).

## Your report (your final message)
Status; the changes, file by file; every test seen failing first and its output; Fault 1's choice and why; Fault 3's
check of the posting's own line and what you did; the counts of every file run; anything left. A ten-line summary.
