# Brief — a fresh Fable re-plans round 15 around his D4036, and hunts the bugs it could bring (written by chat 396, 14 Dec 26)

You are a fresh Fable helper: you have written nothing in this job. Read-only: change no file. Your answer goes in your final message, headed "# Round 15 plan, D4036".

## His design (D4036, 14 Dec 26 — read his full row: `grep -h '^| D4036 |' .claude/decisions-full/*.md`, the shell)
On the Leave War's Approvals list, a request approved or refused there **leaves the list at once** — the list shows only what still waits — and the lines below slide up smoothly; a tap on a line that has just moved up is ignored for a split second; a short note names who and what was decided, with **Undo**, which puts the request back to waiting. His own words: "if approve and refused is always refreshed whenever u click … the line dissapears and the next line will move up to your thumb to press … would this solve alot of the bugs u mentioned?", then "yeah go with my idea. then see if there are any more bugs associated with it".

It replaces the keeping of decided lines lit (D1421, now narrowed) — the mechanism behind every fault of fix rounds 10-14 — and makes the questions about Back (Q1-Q4 of `raptor-port/docs/superpowers/plans/2026-12-14-lw-undo-landing-round15-plan.md` §(c)) moot.

## Read
- The job: `### [LW-UNDO-LANDING-GAPS]` in `OUTSTANDING.md`; the Leave War page `.claude/rules/decisions/leave-war.md` (its Approvals lines) and `.claude/rules/seams/leave-war.md`; the full rows of D4036, D1421, D1428, D1467, D1506, D1544, D4013, D4006.
- The earlier plan and both blind checks of it, for the faults and cases already known (they remain the test list): `raptor-port/docs/superpowers/plans/2026-12-14-lw-undo-landing-round15-plan.md`, `raptor-port/docs/superpowers/briefs/2026-12-14-lw-undo-landing-round15-fable-review.md`, `…-plan-read-astra.md`, `…-plan-read-opus.md`.
- The code: `raptor-port/src/leavewar/ui/ApprovalsPage.tsx`, `leavewar/approvals.ts`, `leavewar/state/store.ts`, `leavewar/sync.ts`, `leavewar/ui/lwnav.ts`, `leavewar/LeaveWarPage.tsx`, `state/undo-wire.ts`, `undo/timeline.ts`.

## Answer
1. **What D4036 removes.** Which code (file and function) exists only to keep decided lines true — the visit map, the replay, the following of ids, the pieces of a split line, the restored rows — and can go; which still has a job (say what).
2. **Each known fault and case** (round 14's eight, the review's seven extra, both checks' findings): closed by D4036, still open, or changed — and why.
3. **The bugs D4036 could bring — hunt them hard; this is his ask.** At least: a double tap or a tap during the slide deciding the next person (the guard's length, a tap that started before the move, a keyboard press, a mouse on a PC); the note — which press it undoes after two quick decisions, two notes at once, a note left up while he changes period, squadron or tab, a note's Undo after something else changed the same request, the note on a phone covering a line; Undo from the top bar against the note's Undo — one step each, never twice; Approve all and the split-second guard; a press that is refused (it must not leave the list); a refusal that the store turns into something else; a line split by a partial decision (part of a run); half-day lines; the phone's month chips and the list's scroll place when a line leaves; the slim bar and Back (the list is now always fresh — anything still kept?); the "New" dots and "since you last looked"; the bell lines a decision sends; a person's balance and Lowest Avail on the lines that move up; the OIL tracker over Approvals; several admins at the database step. For each: the steps, what he would see, and the fix in the plan.
4. **Faults 1 and 6 and Approve all's arming** (the approve door, the Placed time, "tap again" after a trip to the grid): what still stands from the earlier plan.
5. **The plan for round 15**, test first, for Opus to build (D4026): each step's change (file, function), the test that fails before it, what must keep working; the existing tests to delete because they assert lit lines (name each), and the ones that must stay green.
6. **What he must see before the build** (D1625: anything new he will see is drawn first): the note's words and place, the slide, the guard — each as a question laid out step by step with pictures (D4029), plus Q5 and Q6 of the earlier plan if they still stand; each with a recommendation.

Not a finding: a problem only in data already stored, the code correct going forward (D56); a scheduler who is not an admin (D785).
