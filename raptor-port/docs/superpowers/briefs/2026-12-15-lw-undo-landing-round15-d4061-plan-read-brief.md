# Brief — a blind check of round 15's plan, re-planned for his D4061 and D4062 (chat 403, 15 Dec 26)

You are a fresh reader. You did not write this plan and you see no other reader's report of it. Work read-only: change no file in the repo. Your report goes in your final message (Codex: into the report file you were given).

## The job
Raptor is a squadron scheduling app (React + TypeScript, `raptor-port/`). On the Leave War a member bids for leave; an admin approves or refuses each request — on the **Approvals** list, in the bid windows, or on the grid. A refused bid stays on its day as a grey, struck-through record. Leave filed on the **Inputs** page lands approved. The job [LW-UNDO-LANDING-GAPS] is what Approvals shows after Undo, Redo and Back; round 15 rebuilds the list so a decided request leaves it at once (his D4036).

The owner has since ruled:
- **D4061** — a man's new leave request clears his own refused bid by itself, in the same step, only where the two clash and only the part that clashes (a refused whole day under a new AM keeps its refused PM); one Undo brings it back; his bell line saying it was refused stays; where nothing clashes both stay. Its nine readings in the full row are the agent's, not yet checked with him.
- **D4062** — his answers to round 15's ten questions, each the recommended one (Q6 moot under D4061): a grid decision is not on the list after Back; after a look at the grid "Approve all" asks for both taps again; Back after moving a still-waiting request shows All with it outlined; a month's chip whose last request is decided stays, dimmed, until other dates or leaving Approvals; an emptied period's card says so in a line.

(These two were numbered D4038 and D4039 in chat 399's files; renumbered because `main` took those numbers. Same rulings.)

A fresh reviewer re-planned round 15 for them: `raptor-port/docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4061-plan.md`, with the host's notes at its foot (facts checked against the code, one correction). It revises the earlier plan `raptor-port/docs/superpowers/plans/2026-12-14-lw-undo-landing-round15-d4036-plan-revised.md`, which two blind readers already checked (`raptor-port/docs/superpowers/briefs/2026-12-14-lw-undo-landing-round15-d4036-plan-read-astra.md`, `…-plan-read-opus.md`). Opus will build it, test first. **Step 1 changes saved data and a permissions gate.**

## What to read
- The repo copy named in your start line — an exported copy of the branch head; use `git -C`, never `cd ..` from it. `HANDOFF.md` is left out on purpose. Do not open anything under `D:/raptor-work/` outside your copy.
- The new plan (above), whole; the earlier plan and its two checks, for what it carries forward.
- The code it names, with its callers: at least `raptor-port/src/leavewar/engine/warrecs.ts`, `raptor-port/src/leavewar/inputgate.ts`, `raptor-port/src/leavewar/state/store.ts` (`putList`, `setCell`, `writeMany`, `placeApproved`, `moveRecords`, `decideRequest`, `decisionTells`), `raptor-port/src/leavewar/sync.ts` (`approveWhy`, `heldWhy`, `decideApprovedWhy`, `doorMoveApproved`, `doorDecideApproved`), `raptor-port/src/state/perms.ts` (`onlyTakesPending` and its caller), `raptor-port/src/state/changelines.ts`, `raptor-port/src/state/undo-wire.ts`, `raptor-port/src/leavewar/ui/ApprovalsPage.tsx`, and the tests the plan names.
- The rules (you load none by yourself): `.claude/rules/decisions/leave-war.md` (its bid windows and Approvals sections), `.claude/rules/seams/leave-war.md`, `.claude/rules/decisions/people-accounts.md` (who may do what), `.claude/rules/decisions/design.md`. His words, full rows (the shell): `grep -h '^| D4061 |\|^| D4062 |\|^| D4036 |\|^| D4013 |\|^| D1444 |\|^| D1464 |\|^| D1467 |\|^| D1420 |\|^| D1544 |\|^| D3037 |\|^| D3044 |\|^| D2957 |\|^| D3038 |\|^| D1541 |\|^| D1545 |\|^| D1166 |\|^| D1211 |\|^| D148 |' .claude/decisions-full/*.md`. The backlog item `[LW-UNDO-LANDING-GAPS]` in `OUTSTANDING.md`; its look-only rows: `grep -h 'Look only: \[LW-UNDO-LANDING-GAPS\]' .claude/decisions-full/*.md`.

You may run single unit test files to check a claim (`cd <your copy>/raptor-port && npx vitest run <file>`). Never run `npm ci` or `npm install`: the packages folder is a link to another checkout's, and an install would wipe that one. No full suite.

## What to answer
1. **Does Step 1 do what D4061 says, by every door a request lands by** — nothing more, nothing less? Name any door it misses, any door where the cut would go wrong (a half, set hours, several days, another man's bid, an admin placing for him, a move across periods), and any reading of the nine it builds that changes what he sees or what is saved without being put to him.
2. **Saved data:** after every door, could a day's list break the load check (`listProblem`), lose a record, or be left half-written? Is one Undo / Redo always exactly one step that restores the refused bid whole — remarks and documents too? Any path where the cut and the new request land in two steps?
3. **The permissions change (Step 1d):** is it the narrowest that lets a member's lawful filing through? Name any command it would let through that the rules forbid (a member removing a refusal with no leave of his own, on another man's row, or on another squadron's day).
4. **The bell and the change history:** after the plan's fix, which line does the man get, and which does the change history show, for each door? Anything sent that D4061 or D2957 says should not be, or missed that should be?
5. **D4062 folded in (steps 2 and 4):** does each answer — Q5, Q7, Q8, Q9, Q10 — come out as he chose? Q8's chip and Q9's note of changed requests above all: steps that would show the wrong thing.
6. **What else it breaks — look hard.** Cases a person could hit after round 15, each with steps and what the screen shows: medical days (D1544), Delete postings (D1541, D1545), the amber second-tap lines, Pick a range's skipped days (D3038), Auto-approve, Approvals' counts and outline, Undo across periods, two admins.
7. **The build order and test-first list:** sound? Any existing test the plan forgets that its change would break, or one it rewrites that guards something still ruled?
8. **The questions for him (§6):** each a real product choice, fairly put, with a sound recommendation? Any missing? Any a technical choice the builder should make?

A claim is a finding only with a concrete failure (the steps and what the screen shows or what is saved), its cause (file and function, or the plan's step) and the fix to the plan. Rank by severity. A problem that lives only in data already stored, where the code is correct going forward, is not a finding (D56). A scheduler is always an admin (D785). Short sentences; the app's own words for what is on screen.
