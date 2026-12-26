# U2L — fix round 2 (chat 223, 30 Nov 26): an Undo's answer to a line that Undo did not take

For ONE fresh **Fable** builder: this is fault 2 of round 1 come back by another road (an honest Undo refused for good),
so it is Fable's to fix (his D2233). Work in the MAIN checkout `C:/Users/User/projects/Raptor` (local branch `a223-s2` =
`claude/msq-s2-users-685735`; app in `raptor-port/`). **Do not commit, push, build, switch branch or take the checks
lock**; single test files only, from `raptor-port/`, `npx vitest run <one file>`; keep each file's line endings (the
Edit tool). Another builder works in `D:/wt/a223-u3` — never touch it.

Read first: `.claude/rules/raptor-executor.md`; the round-1 brief `…/2026-11-30-msq-s2-u2l-fix1-brief.md` (fault 2) and
its report `…-fix1-report.md`; the read of round 1 — `…/2026-11-30-msq-s2-u2l-fix1-read-fable.md` (the finding, its
cause and its trial fix, step by step) and the other three (`-astra`, `-opus`, `-security`: no hole found — their
negatives must stay true); the full rows `grep -h -E '^\| D(148|2437|1693|2310|2218|2808|2990|2955|2956) \|'
.claude/decisions-full/*.md`; BRIEF 2's head of `…/2026-11-28-msq-s2-d2826-u2l-brief.md` (decision 2: "never an answer to
a line the restore did not take"). Before touching the commit gate, D2956's three documents
(`docs/how-we-work-when-needed.md` §The platform and the database, `docs/data-model.md` §11 with its 8 Nov 26 note,
`docs/handover-dataverse.md` §1–§2). D2955: a road needing code typed into the browser's developer tools is no finding.

## The fault (proof `…-fix1-read-proofs/zz-fable-1.txt`; the host re-ran it on `7d9eba921`: 2 of 2 fail as Fable says, log `fable-host-repro-1.log.txt`)
Saber (master admin) makes Hunter (142's admin, holding Plan of 149) a master admin; Kestrel (149's admin) and Mako (150's
admin, holding Plan of 149) are told; Mako reads it; Kestrel ends Mako's Plan of 149; Saber's Undo goes through (Mako's
line simply goes — round 1); Saber's Redo goes through (Mako's line is left out — he is no reader); Kestrel gives Mako
Plan of 149 again; Saber's second Undo is **refused, for good** ("a squadron's Plan line answering no line this Undo or
Redo takes back or puts back"). Also where the first Undo answered Mako and Kestrel ended his Plan after it.
**Should:** the Undo goes through (D148); Mako gets no answer — this Undo took no line of his (decision 2; D2437, D1693).
**Cause:** `state/acctlines.ts planFollowUps`'s `owed` filter asks only "is the step's line off the bell now, and had he
read it", never whether THIS restore took it away (Undo) or put it back (Redo); the gate rightly refuses an answer to a
line the restore did not touch. The same blind spot is read in the Redo arm and in `acctFollowUps` (his own account's
lines, whose put-back `noticeLeftBell` can leave out, D2218) — not proved by the reader.

## The fix — the writer answers only a line this very restore took away (Undo) or put back (Redo)
Fable's steps 1–4 in the finding (a `linesStood` hook taken just before the restore's write in `undo/timeline.ts
restoreCommit`, `took` / `put` sets passed through `reversed` → `leavewar/sync.ts acctNoticesReversed` →
`planFollowUps` and `acctFollowUps`), or its step 6 if you judge `undo/timeline.ts` should stay untouched — **say which
and why**; leave the gate as it is. Prove first whether the Redo arm and `acctFollowUps` have the same road (a test
each); fix them the same way where they do; where one cannot be reached by the app's own controls, say so and pin it.

## Tests and checks
The proof's two cases into `src/state/msq-s2-u2l-lines.test.ts` (or a sibling `msq-s2-u2l-*` file), each seen failing
first (say what it printed); the Redo arm and `acctFollowUps` cases; round 1's fault-2 tests and Redo pin stay green.
Then, one file at a time: every `msq-s2-u2l-*` file, `msq-s2-u2-lines`, `msq-s2-u2fix4-moveday`, every `msq-s2-u2fix*`
state file, `msq-s2-u2-replay`, `msq-s2-u2-gate`, `msq-s2-u2-doors`, `msq-acct-lines`, `msq-bell-audience`,
`postout-notice`, `bellnotices`, `bellnotices-scenarios`, `person-delete`, `postout-outcomes`, `undo/timeline`,
`timeline-cr`, `integration`, `msq-undo-rights`, `msq-guard-rollcall`, and every test file under `src/undo/`; `npm run
lint:changed` from the repo root (no new finding). Records in the same change where the behaviour changes
(`docs/undo-contract.md` if the restore's hooks change; `docs/notifications-register.md`).

## Your report (your final message — the file tool will refuse a report file; return it as text)
Status; the changes file by file; every test seen failing first and what it printed; the hook-or-step-6 choice and why;
what you found for the Redo arm and `acctFollowUps`; the counts of every file run; anything left. A ten-line summary first.
