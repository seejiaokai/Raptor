# Chat 452 - Astra 2's read, the one retry under his D4220 (GPT-6.3 Astra, a fresh session; other readers read separately and you will not see their work)

This is a product-conformance review of an app the owner is building for his own squadron: a scheduling app with
several kinds of user. The owner has written down, as rulings, what each kind of user should be able to see and do on
each screen. Your job is to check the app against those rulings and report where it differs.

**Your question (his D4220): for each kind of person, does each screen follow his rulings?**

For each screen and action below, and for each kind of person listed further down:
- what the screen offers that person (which buttons, boxes, menu items and rows are shown, live or greyed, and the words
  beside them), and whether that matches the rulings;
- when the person presses it, what happens, followed from the button through to what is saved - the saved record, the
  bell line, the change-history line and the Undo step - and whether that matches the rulings;
- where the same action can be started from more than one place in the app (another page, a window, a bell line, a
  menu, the phone menu, a keyboard key), check each place the same way: the rulings say what the action should do, not
  which button starts it, so each place should give the same answer;
- where the rulings say the action is not allowed for that person, check the app says so with its words and that nothing
  is saved afterwards (no record, no bell line, no history line, no Undo step).

The screens and actions: Admin -> Users (access, roles, sign-ins, suspend, archive, restore, delete, + Add a person,
answering a waiting request), the squadron picker, Edit Schedule and publishing while another squadron is in view,
Inputs, Quals, the Leave War's windows, the bell, Undo.

Run the existing tests in the areas you read (single files only), and name the file and function behind each finding.

Read-only except your scratch folder D:/r452c/raptor-port/src/zz-scratch-astra2/. No git commands. Begin your report
with: "Astra 2 (retry under D4220), read an exported copy of 4a3c1370c9 (chat 452's blind copy)."

## The shared brief

**Your copy:** `D:/r452c` - an exported repo of commit `4a3c1370c9` (branch `claude/msq-s1-guard-340`). Earlier reviews,
evidence sheets and handoff notes are blanked there on purpose ("Removed from this reader's copy"): do not look for them,
do not read git history, read nothing under `D:/raptor-work/`. Its `raptor-port/node_modules` is a JUNCTION to another
folder's packages: **never run `npm ci` or `npm install` there.** You may run single test files from
`D:/r452c/raptor-port` (`npx vitest run <file>`); never the whole suite, never a browser test, never a build.

**What you read:** the code that decides, on each screen, what a person sees and may change, and the shared rule the
app applies when a change is saved - and whether each screen's own check gives the same answer as that shared rule.
Start from: `src/state/view.ts`, `src/state/accounts.ts`, `src/state/person-delete.ts`,
`src/state/people-settings-commit.ts`, `src/state/quals-write.ts`, `src/state/units.ts`, `src/ui/Shell.tsx`,
`src/ui/UsersPanel.tsx`, `src/ui/UserAccess.tsx`, `src/ui/AccessScreen.tsx`, `src/ui/AdminPage.tsx`,
`src/ui/SquadronsPanel.tsx`, `src/ui/QualsPage.tsx`, the Inputs pages (`src/ui/inputedit.tsx`, `InputsPage.tsx`), the
Leave War's windows (`src/leavewar/state/store.ts`, `src/leavewar/sync.ts`, its `ui/`), the bell (`src/state/notices.ts`)
and Undo (`src/undo/`, `src/state/undo-wire.ts`). `src/state/perms.ts` and `src/command/` are the reference - the shared
rule applied when a change is saved. Follow any other file the trail leads to.

**The rulings:** `.claude/rules/decisions/people-accounts.md` first, then `scheduler.md`, `leave-war.md`, `oil.md`,
`inputs.md`, `tracker.md`, `how-we-work.md`; full rows by shell grep (`grep -h '^| D2806 |' .claude/decisions-full/*.md`),
the later ruling winning; `raptor-port/docs/data-model.md` §11 (the table of who may do what - where it lags a later
ruling, the ruling wins). The kinds of person: a master admin; a squadron admin; an admin of 142 holding Plan of 149; one
holding View of 149; a member; a member holding View; an admin in the member view; a person waiting for access; a
suspended, archived or deleted account; a man who moved squadron (no screen moves one yet - the move is reached only
through the code; say so where a finding depends on it).

**A finding** is a concrete difference from the rulings, its cause and its fix (D489): a control a page offers that the
rulings do not allow that person (or withholds one they allow); a page whose own check gives a different answer from the
shared rule (forgetting a kind of person - the Plan holder especially - or including one the rulings leave out); a
change the app says is not allowed that still leaves something saved, a bell line, a history line or an Undo step; one
squadron's page showing or changing another squadron's records where the rulings say it should not. **Every finding is
written as a failing test before you report it** - in `D:/r452c/raptor-port/src/zz-scratch-astra2/` only, run red, its
file and test name in your report. A claim you cannot make red is reported as "not proved", with why.

**Not a finding:** a problem living only in data already stored where the code is right going forward (D56); anything
that needs developer tools or a hand-written storage record (D2955); a scheduler who is not an admin (D785); web-only
behaviour that goes at the move to the database - the Logout's two presses with a Leave War window open (D4183), a change
of rights reaching only the same browser, the sign-in card, the password box (D4182) - name it in one line, do not chase
it.

**Your report** is your final message: your seat and model first; each finding with the kind of person, the screen, the
steps a person would press, what happens, what the rulings say (numbers), the cause (file and function), the fix, and the
failing test; then "not proved" claims; then what you did not read. After your open read the host sends you a list of
past misses to check against - answer it separately.
