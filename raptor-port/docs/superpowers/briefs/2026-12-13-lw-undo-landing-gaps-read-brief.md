# Brief — a blind code read of fix round 5: where a Leave War Undo lands (D3993, D3994, F1–F3) (chat 378, 13 Dec 26)

You are a fresh, blind reader; you see no other reader's report and no walk report. Ask what is MISSING — a case the
code does not handle — as well as what is wrong. Your report goes in your final message; state each finding there
the moment you have confirmed it.

## What to read
- Repo `D:/raptor-work/chats/Raptor/objective-hopper-cf647f` (use `git -C`; never `cd ..` from it), branch
  `claude/msq-s1-guard-340`. The round: `git diff {{BASE}} {{HEAD}} -- raptor-port/src raptor-port/e2e` (built by
  GPT-6.3 Astra under his D3991). Read the changed functions whole, and their callers.
- Do NOT open `raptor-port/docs/handpass/2026-12-13-lw-undo-landing-gaps.md`, any `*-report*`, `*-read-*` or
  `*-scenarios-*` file under `raptor-port/docs/superpowers/briefs/`, nor `HANDOFF.md`, nor `D:/raptor-work/378-fix/`.
- The rules pages that govern these files (Codex-style readers load none by themselves): `.claude/rules/decisions/
  leave-war.md`, `people-accounts.md` (the guard rail's lines), `design.md`, `.claude/rules/seams/leave-war.md`. His
  words: `grep -h '^| D3993 |\|^| D3994 |\|^| D672 |\|^| D670 |\|^| D3413 |\|^| D3349 |\|^| D3613 |\|^| D1421 |\|^| D3610 |' .claude/decisions-full/*.md`
  (the shell — the Grep tool hides a long row). The backlog item `[LW-UNDO-LANDING-GAPS]` in `OUTSTANDING.md`.

## What the round must do
1. **D3993:** an Undo or Redo of a Leave War change in another period, pressed while a Leave War form holds typed work,
   asks "Discard what you typed?" first, as the View box does — Keep editing undoes nothing; Discard closes the form,
   switches the period and shows the change. Counted as the View box counts: two changed boxes ask, one closes quietly
   (D3349, D3613). A step in the period in view: no new question (D3413). Pressed from another page: unchanged.
2. **D3994:** on Approvals, an Undo (and Redo — the agent's reading, not yet told to him) of a decision whose request
   lies in a period not in view switches Approvals to that period and shows the request as it now stands, Approvals
   staying in front; the question first only where a typed form is open over Approvals. Balances: nothing moves.
3. **F1** (phone: an Undo of a bid in another period landed on the right year and man, wrong month), **F2** (Manning
   folded: a Required figure's Undo from another period landed on January), **F3** (desktop 125%: a row flush with the
   foot strip, to a fraction of a pixel, jumped 66 px).

## The questions
1. Does each of the five close — for its case and its neighbours: both sizes; Undo and Redo; every kind of war form
   (the Required panel, Selected days, the windows with a backdrop, the OIL tracker's award editor, one box / two / none
   / typed-and-put-back); every kind of war step (a bid, a decision, a holiday, an event, a Required figure, an OIL
   award, a weekday rule, a step with no day); pressed on the Grid, Approvals, Balances, the OIL tracker, from Inputs
   and from Edit Schedule? Is the question ever asked where the step would not switch, or skipped where it would?
   Can Keep editing leave anything changed (the period, a form, a record, history)? After Discard, is exactly one step
   taken? Does Selected days get one question, not two, and lose its draft as the View box loses it?
2. **The grid's months (`Matrix.tsx`):** the window is now reset during render when the period changes, and the first
   month follows a soft focus date. Does every other way the period changes (the View box, a bell line, Approvals'
   links, a new period, a war deleted, a squadron switch, the first visit's landing on the open date) still land where
   it did? Any render loop, a stale window for one frame, or a phone month range that drifts?
3. **Approvals (`ApprovalsPage.tsx`, `lwnav.ts`):** which request is shown, when its decision was undone vs redone; a
   filter chip or "New" picked; the list long or short; a step that is not a decision (an award, a placed bid) — what
   happens, and does it leave the request unseen or a stale ask that fires later on another visit?
4. **The row check (`cellring.ts`):** does the half-pixel slack let a row that is really cut by a pixel stay put? Every
   edge (top under the pinned dates, the foot, the slim Approvals bar, the phone's day panel, the note)?
5. **What rounds 1–4 got right that this round could undo:** the step's own period brought forward when nothing stands
   in the way; Balances never moving; the restore of a war step off screen; Selected days asked at every applied Undo;
   the roll of the guard's reasons (`msq-guard-rollcall.test.ts`) true; the `loadContext` switch removed — does any
   step now restore into the wrong period or fail to switch where it used to?
6. Do the tests added fail without their fix, and does any changed test now prove less than it did?

## What is NOT a finding
Data already stored only, with the code correct going forward (his D56); a scheduler who is not an admin (his D785);
the cases left for later — F4 (a day window over the name), F5 (the phone turned sideways), the weekday rule wholly off
screen, X8, X9, the foot note, the full-screen OIL tracker; style — but end with a tidiness note: three questions of the
changed lines (is anything duplicated, is any name or comment wrong, is anything more complex than it needs to be),
filed, not fixed (his D489).

## How to report
Each finding: what a person does (page, size — desktop 1536 at 125% or phone 402 — steps), what the screen does, what
the rule says, the cause (file and function), the fix, and a failing test — a unit test run with
`npx vitest run <file>` from `raptor-port/`, kept in your own scratch folder `D:/raptor-work/378-fix/reads/{{WHO}}/`
(never a test file under the app's source) or written into your report. Change no repo file. No browser test, no
full suite. Rank them; "none" if none.
