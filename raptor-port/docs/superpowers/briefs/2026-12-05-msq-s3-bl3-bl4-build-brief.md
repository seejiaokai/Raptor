# Build brief — the bell section's BL3 and BL4 (chat A283, 5 Dec 26; builder: a fresh Fable, D3338, F9, F11)

You are the builder. Work in the folder `C:\Users\User\projects\Raptor\.claude\worktrees\msq-s3-bell-next-cfd085`, on
branch `claude/msq-s3-bell-next` (already checked out). Commit each step on that branch; **never push, never switch
branch, never merge.** Chat A283 (the host) reads, walks and pushes.

## Read first, whole or by section as named
- `.claude/rules/raptor-executor.md` — your policy (approved spec, red first, no weakened test, the closing report).
- `raptor-port/CLAUDE.md` — the project guide: the mutation and persistence funnels, the one command layer, engine
  bodies verbatim (a diff in `src/engine/` is the behaviour change only), house style.
- The plan `raptor-port/docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md` §19.6, §19.7, §19.8, §21.3 (BL3,
  BL4: files it changes, must not touch, tests V23–V28).
- The step-0 read `raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md` F9–F12 — it WINS over the
  plan where they differ.
- The People & accounts page `.claude/rules/decisions/people-accounts.md`; open a ruling's full row by
  `grep -h '^| D3329 |' .claude/decisions-full/*.md` before acting on its detail. His rulings win over plan and step 0.
- `OUTSTANDING.md` `### [MSQ-S3-BELL]`; the drawing `raptor-port/docs/mock/2026-12-05-s3-signed-line/card-T.md`.

## What to build — his rulings, newest first
**BL4 first (his D3338: built now, red first, to D3329).**
- D3329 (full row): bug reports are for master admins only, everywhere — only a master admin sees Help's bug-report
  list, and only a master admin's bell rings for a new report, always, even for a squadron he has switched off under
  Show. A squadron's own admin no longer sees bug reports or is rung for them; each report still wears its squadron's
  grey number on its title line. (It narrows D2628 and answers step 0's question 3 the other way from its
  recommendation: the bell rings whatever Show says.)
- D2731 Q5: each master admin's own look puts out only his own bell (step 0 F11: V24 and per-admin "seen" records ARE
  built). Q6: the numbers stay grey.
- Plan §19.6, as narrowed: a saved record through the command layer, one collection for the whole app (never bound
  to the squadron in view); "seen" a record of its own per report per master admin; neither filing nor seeing is an
  Undo step (the settings shape step 0 F12 names: `NOT_STEPS`, `SETTINGS_ROW_PREFIXES`, the people-settings wire,
  `perms.ts`'s row table and owner check, `LOGICAL_TO_BLOB`); the commit gate with the security reader's three gaps
  (pid is the actor's own, never a stored `who`; the squadron his home or one he holds View or Plan of that day, any
  for a master admin; an unknown category or over-long text refused; no edit or delete; only one's own "seen"); the
  read rule in `perms.ts`'s table and `raptor-port/docs/data-model.md` §11 — now: a master admin reads every report;
  anyone else reads only his own (the host's reading of D3329 with the plan's "a member reads only his own" — if the
  app today shows a filer his own sent reports, keep that; if it does not, add nothing and say so).
- Records true in the same change: `raptor-port/docs/data-schema.md` and `data-model.md` (the two new tables, D473),
  `docs/file-map.md` for any new file, `docs/notifications-register.md` for the bell line.
- Tests (`raptor-port/src/ui/msq-s3-*.test.tsx` or `src/state/…test.ts`): V23–V26 as narrowed by D3329 — Osprey
  (149's member) files, logs out; Saber (master admin) signs in: lit, listed with "149" — and lit with 149 switched
  OFF under Show; Kestrel (149's admin): NOT listed, NOT rung; Saber opens Help: his bell out, a second master admin's
  still lit; his next Undo undoes his last schedule change and his bell stays out; V25 the squadron in view stamps it;
  V26 every refusal by name, and Osprey files then Undo: the step before is undone, the report still filed; a
  waiting person files nothing. Write each red first and see it fail for the right reason before the code.

**BL3 second.**
- D2628 C7 narrowed by D2655 D10 (plan §19.7, V27): on a squadron he only views, the badge reads "Hunter · View only"
  ("Ranger · View only" for a member), plain words, not a button (no press, the keys skip it); the ☰ menu's line the
  same and no "Switch to the member view" line there (step 0 F12's reading: "Back to the admin view" drops there too —
  record it in your report); where he holds Plan, "Admin", switching as today.
- D2655 D12, D2646, D2638 (plan §19.8 as replaced by step 0 F9): in the sign-off boxes' list, and in the closed box, a
  man whose home that day is not the day's squadron reads "Hunter · 142" — plain letters and the app's dot, the
  browser's own list kept, no colour. `engine/publish.ts signPeople` untouched: who is offered does not change.
- D3337 (full row; answers D2731 Q7): at publishing — the original and every amendment — the frozen signer's name is
  kept with his squadron's number as words, "Saber · 142", the number his squadron ON THE DAY HE SIGNED, kept with the
  published day; a later move never changes an old day; a man of the day's own squadron stays plain; versions
  published before keep what they froze. The behaviour change only in `engine/publish.ts signNames` (verbatim style).
  The Signed line prints it on View-only Sched, the board and the edit week.
- V27, V28 with F9's additions: publish 149's day signed by Saber → "Saber · 142"; an amendment the same; Saber moved
  to 149 since → the old day still "· 142".

## Must not touch
`ui/UsersPanel.tsx`, `state/notices.ts` (lines' words are their writers'), `ui/topstate.ts` beyond reading, the
posting sheet's files, `engine/publish.ts signPeople`, any Admin → Users file. No new words beyond those quoted above:
if you need any other on-screen word, stop and write it in your report as a question (D2441 — the host has it drafted
and reviewed). No screen-reader work (D3071, D3162).

## How to check, on this PC
Run from `raptor-port/` (cd into it by its full path in every command). One test file at a time while iterating
(`npx vitest run <file>`); then the area's test folder by path filter; `npm run build` for types (`tsc --noEmit` is
hollow here). Do NOT run the full unit suite, any Playwright file or the Tracker smoke: the host holds the checks lock
and runs those. `npm run docsize` after any document change; `npm run lint:changed` before your last commit.
Git Bash traps: `sed -i` and heredocs with a backslash are refused by a guard — use the Edit and Write tools; in a node
edit script use `s.replace(a, () => b)`.

## When you stop
Commit BL4 and BL3 as separate commits (each with the line `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`),
then write your closing report — Status / Changes / Checks (each command, PASS / FAIL / NOT RUN) / Open items /
Readings — to `C:\Users\User\AppData\Local\Temp\claude\s\215878684019\scratchpad\build-report.md`, and return a short
summary. Any point where the plan, step 0 and his rulings leave a material choice open: stop that piece, report
BLOCKED for it with the decision needed, and build the rest.
