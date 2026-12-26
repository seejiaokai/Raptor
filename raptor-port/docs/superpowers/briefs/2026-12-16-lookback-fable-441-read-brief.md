# Chat 441 — the blind code reads of who may see and change what (his D4128 high-risk combo, D1411, D2259)

**Your copy:** `D:/r441c` — an exported repo of commit `4a3c1370c9` (branch `claude/msq-s1-guard-340`). Earlier reviews,
evidence sheets and handoff notes are blanked there on purpose ("Removed from this reader's copy"): do not look for them,
do not read git history, read nothing under `D:/raptor-work/`. Its `raptor-port/node_modules` is a JUNCTION to another
folder's packages: **never run `npm ci` or `npm install` there.** You may run single test files from `D:/r441c/raptor-port`
(`npx vitest run <file>`); never the whole suite, never a browser test, never a build.

**What you read:** the code that decides, on each SCREEN, what a person may see and change — and whether each screen asks
the same rule the commit gate asks. Start from: `src/state/view.ts`, `src/state/accounts.ts`, `src/state/person-delete.ts`,
`src/state/people-settings-commit.ts`, `src/state/quals-write.ts`, `src/state/units.ts`, `src/ui/Shell.tsx`,
`src/ui/UsersPanel.tsx`, `src/ui/UserAccess.tsx`, `src/ui/AccessScreen.tsx`, `src/ui/AdminPage.tsx`,
`src/ui/SquadronsPanel.tsx`, `src/ui/QualsPage.tsx`, the Inputs pages (`src/ui/inputedit.tsx`, `InputsPage.tsx`), the
Leave War's doors (`src/leavewar/state/store.ts`, `src/leavewar/sync.ts`, its `ui/`), the bell (`src/state/notices.ts`)
and Undo (`src/undo/`, `src/state/undo-wire.ts`). `src/state/perms.ts` and `src/command/` are the reference — what the
gate allows. Follow any other file the trail leads to.

**The rules:** `.claude/rules/decisions/people-accounts.md` first, then `scheduler.md`, `leave-war.md`, `oil.md`,
`inputs.md`, `tracker.md`, `how-we-work.md`; full rows by shell grep (`grep -h '^| D2806 |' .claude/decisions-full/*.md`),
the later ruling winning; `raptor-port/docs/data-model.md` §11 (the permissions table — where it lags a later ruling,
the ruling wins). The kinds of person: a master admin; a squadron admin; an admin of 142 holding Plan of 149; one holding
View of 149; a member; a member holding View; an admin in the member view; a person waiting for access; a suspended,
archived or deleted account; a man who moved squadron (no screen moves one yet — the move is reached only through the
code; say so where a finding depends on it).

**A finding** is a concrete failure, its cause and its fix (D489): a control a page offers that the rulings forbid (or
withholds that they allow); a write that skips the gate; a page asking its own role check that forgets a kind (the Plan
holder especially); a refused change that still leaves something saved, a bell line, a history line or an Undo step; a
person or squadron reaching another's data. **Every claim is written as a failing test before you report it** — in
`D:/r441c/raptor-port/src/zz-scratch-<your seat>/` only (your seat: fable, opus, astra1, astra2), run red, its file and
test name in your report. A claim you cannot make red is reported as "not proved", with why.

**Not a finding:** a problem living only in data already stored where the code is right going forward (D56); a road that
needs developer tools or a hand-written storage record (D2955); a scheduler who is not an admin (D785); web-only behaviour
that goes at the move to the database — the Logout's two presses with a Leave War window open (D4183), a change of rights
reaching only the same browser, the sign-in card, the password box (D4182) — name it in one line, do not chase it.

**Your report** is your final message: your seat and model first; each finding with the kind of person, the screen, the
steps a person would press, what happens, what the rulings say (numbers), the cause (file and function), the fix, and the
failing test; then "not proved" claims; then what you did not read. After your open read the host sends you a list of
past misses to check against — answer it separately.
