# Section 1 (the guard rail), step G1-2 — "Discard what you typed?" at the squadron doors (chat 317, 8 Dec 26)

**Status: REVISION 2 — a fresh Fable's check FOLDED IN (his D3350), chat 321, 8 Dec 26.** Written by chat 321 (its
first commits say 317). The check: `2026-12-08-msq-guard-g1-2-brief-fable-check.md` beside this file (F1–F12 and its
answers to the four questions). **Read §"Revision 2" at the foot FIRST: where it and the sections above differ, it
wins.**

**You are a fresh Opus builder.** Working copy: the one the coordinating chat names; branch `claude/msq-s1-guard-6ae5e1`
(no upstream) at the commit it names, or a local branch cut from it. Build **G1-2**, red first: every new test seen
failing on the old code before the code changes. Commit only where the coordinator says; push nothing; never `git
stash` (the stash list is shared); never switch `main`. `raptor-port/node_modules` is a junction to the main folder's:
never delete through it, never `npm ci`. Save your report to
`raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-2-report.md` and give it as your final reply.

## What to read first

- The plan `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` — §5 (the door order and its
  table: every door G1-2 touches has a row), §16 head, §16.1 whole (both rounds' answers; **read "Keep typing" as "Keep
  editing" everywhere**, his D3413 143 A), §16.2 whole (step 3a — where the question sits), §16.3's G1-1 (built: what a
  count is and where it comes from) and G1-2 paragraphs; §14 risk 7.
- His rulings (full rows: `grep -h '^| D3349 |' .claude/decisions-full/*.md`, the same for D3364, D3413, D2825, D2594,
  D2627, D3365, D1626, D3225): the People & accounts page's lines on the guard rail (`.claude/rules/decisions/people-accounts.md`
  — "A form with two or more boxes…", "Discard what you typed? also asks…", "Nothing is refused…", "Not saved alone…").
- The drawings of record: G1-0's card `raptor-port/docs/mock/2026-12-05-g1-discard-card/` (its README — the card 9px under
  the pressed row, inside the squadron menu's own wrapper above its layer, 490, or the menu closes under it; 300 wide) and
  round two's `raptor-port/docs/mock/2026-12-07-g1-round2/` (README §Facts, SUMMARY; pictures 06A/06B — Keep editing with
  the form out of sight). The card's look: his D3365, look A "Panel" ([QCARD-REDESIGN] in `OUTSTANDING.md`;
  `raptor-port/docs/mock/2026-12-05-qcard-redesign/A-*.png`). Built cards to copy: `ui/AskCard.tsx` (`AskCard`, `useOffCard`).
- G1-1's work: `ui/guard.ts` (`useGuardCount`, `formCount`, `countsOf`, `countAsks`, `formsAtRisk`, the table's `form:
  { at, page }` column), `state/guard.ts` (`FormCount`, `warSheetCounts`), `leavewar/ui/sheetcount.ts`,
  `tracker/role.js trackerFormCount`; the tests `src/ui/msq-guard-count.test.tsx`, `src/leavewar/ui/g1-sheet-count*.test.tsx`;
  the survey `raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md`.
- The doors as KR-3 and KR-4 left them: `state/pick.ts` (`pickFrom`, `afterAsk`, `enterPicked`, `pickWillAsk`,
  `pickRefused`), `state/store.ts` (`switchFrom`, `afterSwitchAsk`, `landOwn`, `landAfterAsk`, `ownFirst`),
  `state/belltap.ts` (`enterForLine`, `openBellRequest`), `ui/topstate.ts` (`openNotice`, `bellTap`), `ui/OilDayList.tsx
  openInput`, `state/doorwait.ts`, `ui/guard.ts closeOpen` and `guardAsk`; the reports
  `…/briefs/2026-12-05-msq-s1-kr3-report.md`, `…-kr4-report.md` and KR-3's brief's Fable check (its traps apply to every
  door: a menu moving the keys before the door, a test kit that empties a door list, a helper shared with a door not yet
  converted, the order pinned at each door, the files that press a door outside the usual filter).
- The test kits: `src/test-support/msq-guard-testkit.ts`, `msq-guard-drops-kit.ts`, `msq-world.ts`; the D9 family in
  `src/ui/msq-guard-drops.test.tsx`.

## What he ruled — the rule G1-2 builds

D2825 stands: the doors refuse nothing for open work, "Not saved" alone stops them (D2594). **D3349:** an open form with
two or more boxes filled or changed is never lost silently — at the door, one question first, **"Discard what you
typed?"**, answered **Discard** (the form closes, its typing dropped, the press goes through) or **Keep editing**
(D3413 143 A: nothing changes — he stays where he was, the form as it stood). Fewer boxes: the door closes it quietly, as
today. **D3364:** what counts is G1-1's count (one control one box; a sheet read in or a file picked always asks; a box
that saves itself never counts); the question is the app's card at the control pressed, on a phone as on a desktop
(D1626 kept, no bottom panel); its words his question, the form's name on the card's lighter second line (Q-D B; two
forms "Add a person · SANS settings"). **D3413:** forms counted one by one, never added up, and Discard closes every
open form (144 A); the Input window asks at ONE change (141 A — its row's `form.at: 1`); Keep editing scrolls a form
that is out of view back into view, the caret in its box, on his iPhone the keyboard up (142 A, L5); where both are due
at one press, this question first, then the Tracker's (Q-I, told); a change he did not press asks nothing.

## The doors G1-2 asks at (§16.3's G1-2; §5's table)

1. **The pick** — the squadron button in the top bar and the ☰ menu's list (`state/pick.ts`).
2. **The switch to and from the member view**, both ways (`state/store.ts switchFrom`).
3. **The bell** — a line, the lit bell, the bell's OIL tap (`topstate.ts bellTap`'s `oilHit`), his SANS reminder, a
   holiday's line (`state/belltap.ts enterForLine`, `openBellRequest`; `topstate.ts openNotice`) — where it brings
   another squadron into view.
4. **The page door that brings his own squadron back** (`landOwn`, `landAfterAsk`, `ownFirst`).
5. **The OIL list's card** (`OilDayList.tsx openInput`, `skip: ['oilday']`).

**Not G1-2's** (each its own step, never built here): a page change within one squadron, Log out, the Inputs page's own
tabs and month, a bell line of the same squadron (G1-3); Undo and Redo, row 21's hook included (G1-4); another row or form
opened in its place on Admin → Users and Squadrons (G1-5). A form's own ✕, Escape and a tap outside a sheet (D3364 Q-K,
D3413 140 A) — **see "Open for the check" below.**

## How it works (§16.2 — the plan's reading F16, kept)

- **Step 3a**, after §5 steps 1–3 (not a change; "Not saved" → the Retry note; a save going → the doors' one wait),
  before 3b and 4 (the Tracker): `formsAtRisk(skip)` — a form whose count asks → the card. "Not saved" up → the Retry
  note, never the card.
- **One helper,** `askDiscard(…)` → go / stay, in `ui/` (the card is a screen thing; the doors are in `state/` — reach it
  through a seam as the guard's `say` is, never an import from `state/` into `ui/` the other way). One card at a time.
- **Keep editing** → stop: nothing closed, nothing said, the press not made; the caret back in the box it was in —
  restored, not merely left (a desktop click moves focus to the control first; `topstate.ts offCaret` — the Undo press
  leaves the box on Safari on purpose); a form out of view brought into view first (142 A), only then.
- **Discard is carried with the press,** in its opts as `skip` is (`GuardOpts` travel with one press the whole way),
  naming the forms it was answered for; good until that press ends (entered, Stay, a refusal, dropped by a later press),
  **never a module flag of one turn**. Step 5 re-runs 1–3, and 3a only for a counted form the answer did not name (R2-1).
- **The form is closed by step 6 (`closeOpen`)** with everything else — so a later Tracker Stay, or "Not saved" at step
  5, leaves the form whole. `closeOpen` already blurs the focused box first (6a, `leaveFocusedBox`): a box that saves on
  leave saves into its own squadron (the survey's finding 1 is met at these doors — prove it with the Grades rename box
  and the OIL tracker settings' number box, each focused, at a pick: saved on 142, never on 149).
- **A save the closing itself starts that then fails** (step 7) leaves him on 142 with the form gone — he answered
  Discard (R2-11). Stated and tested.
- **What answers a standing card (F17):** a second door pressed by the keys replaces it, as §5 step 4's question; his
  midnight move, a sign-out, the form closed or the target squadron removed under it answer it Keep editing and drop it.
- **The choke point (F19, R2-4):** `closeOpen` requires the Discard the press carries — in the test set-ups it throws
  when a counted form of two or more is open and no answer was carried; the entry checker (§7) makes the same check. Say
  in the report how a press that reaches `closeOpen` without passing 3a is caught.
- **The ☰ menu** closes itself before a question (`state/pick.ts pickWillAsk`, `ui/Drawer.tsx` — the walk fault of 23
  Nov): `pickWillAsk` must also say yes when G1's card will come, so the card is never drawn under the menu's panel —
  **but** G1-0's drawing hangs the card inside the squadron menu's own wrapper with the menu kept open: read both and say
  which the bar's menu and the ☰ menu each do; the bell's list and the menu's page links the same (F13). A bell line
  answered Keep editing stays unread, its list as it was (the planner's reading — name it).
- **The card's words:** "Discard what you typed?", buttons "Discard" (the app's danger button, left) and "Keep editing"
  (filled, right, holding the keys — the safe answer last, `AskCard`'s rule); the second line names each form at risk,
  "·" between two. **The names are new words a person reads (D2441): draft each form's line off the running app (W3's
  table in `…/briefs/2026-12-05-msq-guard-g1-0-fable-read.md` — the Tracker's window reads "ST-02 — details", a person's
  row his callsign, D3413), put them in your report as a table; a fresh Fable reviews and adjusts them before anything
  is shown to him.** No other word is added or changed.
- **Keyboard:** Escape = Keep editing; Enter never Discards by default; Tab stays inside the card; the keys return to
  the box (Keep editing) or go on with the press (Discard).

## Readings to name in your report (none is his rule — each says so; `DECISIONS.md`, "A reading")

From G1-1, told with the count: a Duration, a range or "All n days" picked counts as a box (Q-B "a pick"); a box the app
fills itself is not counted until he changes it (a new war's Name, an event's On grid suggestion, Grant OIL boxes
prefilled); one control one box — the Grant OIL amount (pick + other box) is one, a counter's filter counts each of its
fields; the Tracker's "every window he fills in" read as three — "Edit details" (the window reads "ST-02 — details"),
the event editor of Edit chart layout, the flex settings — the Export options, Show All's editor and the lull pop-ups
left out; the Inputs calendar's day (`inputsday`) left out — its one lost box, the picker's ticks, never reaches two
(Q-J, told), its note boxes saving as left; a Manning row's numbers and a Required row's name edit the war's one
settings record (`lw.config/all`), coarse (G1-4 reads it so). The two helper builders' readings for the other eight war
sheets: their reports (`C:/…/scratchpad/g1-helper-a-report.md`, `-b-report.md`), copied into the KR plan by the
coordinator.

## Carried from the cards' Fable read's "could not check" list (`…/briefs/2026-12-07-msq-guard-g1-round2-cards-fable.md`)

- Not pressed: 144's one-box-each case (two forms of one box each, a pick → quiet) — test it; the Calendar window over
  the Tracker with unsaved chart edits (Q-I's order: this card first, then the Tracker's) — test it.
- Builder's points: whether the grey "row changed while it was open" note still shows after Discard (Users — G1-5's, but
  say if a squadron door shows it).
- The survey's finding 2: the event presets opened from the event sheet (`EventSheet.tsx`, `presets=false`) call the
  parent's `onClose` — at these doors `closeOpen` closes every sheet anyway; check the event sheet's count is still in the
  list while its presets show (else a half-filled event under its presets is lost unasked).

## Tests first (the D9 family in `msq-guard-drops.test.tsx`, or a new `msq-guard-discard.test.tsx`) — each seen failing

At **each door above**: two boxes typed → the card; Keep editing → nothing moved, the form as typed, the caret in its
box, nothing stored; Discard → moved, the form gone, nothing stored; one box → no card, closed quietly (today's
behaviour kept); a sheet read in → the card; the Input window at one change → the card. And: Discard then the Tracker's
Stay → the form whole; Discard, then a save the door waits for, then step 5 → no second card; "Not saved" up → the Retry
note, no card; two forms at risk → one card naming both, Discard closes both; a form out of view (the Users list scrolled
— round two's 06) → Keep editing brings it into view; a second door by the keys while the card stands → replaces it;
the choke point throws in the set-ups; the ☰ menu and the bell list never under the card; the focused blur-only boxes
saved into 142 at a pick. Every existing guard test stays green — none weakened; a test whose premise G1 changes is
re-pointed with the ruling named.

## Off limits — stop and report if one seems to need a change

`undo/timeline.ts`; `src/engine/`; KR-5 Part B (kept for G1 — re-read 8 Dec 26: `useGuardSection`, `usersOutOfSight`,
`squadronsOutOfSight`, `calendarOver`, `winAbove`, `trackerBehindInfo` and the bridge's `behind: 'info'` are G1-2's to
read for "bring it into view"; `workSay`/`SAYS` for the card's second line; `dirty`, `holds`, `rowRefuses`,
`rowReachable`, `whatIsOpen` stay until the choke point is built — use them, remove none); the bell chat's files
(`AdminPage.tsx`, `guardnote.ts`, `topbits.tsx`, `ui/DisplayPanel.tsx` — message the bell chat through the coordinator
before any change); the Leave War's eight sheet files the G1-1 helpers changed (read only). No word on screen but the
card's.

## Open for the check (the coordinator's questions — Fable, answer each)

1. **A form's own ✕, Escape and a tap outside** (D3364 Q-K, D3413 140 A, Cancel never) belong to no step in §16.3.
   The recommendation: a step of its own, **G1-6**, built after G1-2 (it reuses G1-2's card and helper), beside G1-5
   (other files): the Leave War's `Sheet.tsx` backdrop, ✕ and Escape in one place; the floating windows' ✕ and Escape
   (Inputs and SANS settings, the holiday and Every-Monday forms, the Tracker's "Edit details"); the Input window keeps
   its own "Close it and lose them?" (F6 — G1 never doubles it). The survey's finding 1 is G1-6's there: a tap outside on
   his iPhone blurs nothing, so a blur-only box must be blurred (or saved) before the sheet closes. Or should G1-2 carry
   it?
2. Is anything above a reading of his words stated as his rule?
3. Does any door in §5's table reach `closeOpen` by a road this brief does not name?
4. Size: §16.3 says ~6 h for G1-2. Say if this brief is bigger.

## Report

Status / Changes / Checks / Open items / Readings (the raptor-executor footer); the failing-first evidence per test;
the forms' second-line names as a table for the Fable word read; every reading met, named as the builder's.

## Revision 2 — the Fable check folded in (chat 321, 8 Dec 26) — this section wins

Each fix below is the check's own wording, taken whole: open `2026-12-08-msq-guard-g1-2-brief-fable-check.md` and apply
its "Fix" block for each finding named, exactly as written. What the coordinator decided on top:

1. **G1-2 is split, one builder after the other (the check's question 4; D3423 — never two builders in the guard's
   core):** **G1-2a** — the helper (F12's shape), the card (F1, F7), Keep editing and the caret (F2, F6, F9), the
   carried answer, the choke point (F4), and the doors of the pick (the bar, the ☰ menu's row, "Edit on 142 →") and the
   switch (the name badge, the ☰ menu's switch line, the Input window's chip) — F5's items 1 and 2. **G1-2b** — the
   bell's four taps (F3), the page door (F4's `ownFirst`, F5's item 4), the OIL list's card (F3). Each its own report,
   `…-g1-2a-report.md` and `…-g1-2b-report.md`.
2. **F1, F5 — the presses not yet drawn for him** (the ☰ menu's squadron row and switch line, a bell line, the lit bell,
   the name badge, the OIL list's card, "Edit on 142 →") are put to him (question 2 of chat 321's night). **Until he
   answers yes, only the drawn presses are built:** the top bar's squadron menu (G1-0's drawing) — everything else of
   G1-2a's list is built behind it only once he says so; a helper draws the undrawn presses the same night for his
   morning look. If his answer is "wait for the drawings", G1-2a stops at the core and the bar's menu.
3. **F6 — Keep editing for a form scrolling cannot reach** (Admin's other section; under the Calendar on a phone; a form
   on another page) is put to him with a picture (question 3). **Built: scrolling only, as 142 A rules; those cases are
   left as they are, the card's second line naming the form.** The check's "planner's reading" for them is NOT built.
4. **F2's caret reading** (where the last box is not in a named form, the caret goes to the form's first changed box)
   is the builder's reading, named in the report, put to him in the morning.
5. **F7 — look A for this card only** (`ac-panel`), as the check says; `[QCARD-REDESIGN]` stays its own job.
6. **F8 — the event draft under its presets:** the G1-1 helper adds the count (asked 8 Dec 26); G1-2 only tests it. **G1-2
   starts from the commit that joins the helpers' eight sheets** (the coordinator names it); their reports are copied
   into `docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-helpers-report.md`.
7. **Question 1 (✕, Escape, a tap outside) → a step of its own, G1-6**, after G1-2, beside G1-5, written into the plan
   §16.3 with the check's three conditions (it joins the merge boundary; G1-2's helper is built for it; its list adds
   the two OIL award editors, the Tracker's "Edit details" surround and the Leave War's phone shield) — ~5–6 h.
8. **F11's readings** move as the check says; **F10's** two test lines are corrected as it says.

Size now: G1-2a ~6–7 h, G1-2b ~4–6 h.
