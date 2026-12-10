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

1. **G1-2 is split, one builder after the other (the check's question 4; D3490 — never two builders in the guard's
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


## Revision 3 — G1-2a built, and what the drawing found (chat 321, 8 Dec 26) — this section wins over Revision 2

Two new facts. **G1-2a is built** (764d92ec3, ee242be43; its report `…/briefs/2026-12-08-msq-guard-g1-2a-report.md`): the
bar's squadron menu asks; every other road carries a named mark. **The drawing of the presses not drawn before**
(`raptor-port/docs/mock/2026-12-08-g1-placements/` — its README; the helper's report `…/briefs/2026-12-08-msq-guard-g1-draw-report.md`)
found that **no press reaches two of G1-2b's doors**: the OIL list's card bringing another squadron (its fact 3), and the
page door by a page link (its fact 2). So **G1-2b is the bell only, plus the rest of G1-2a's presses once drawn and he says
yes.**

1. **The names as built — use these, not the names above** (the G1-2a report, "How it is built"):
   - the helper `ui/discard.ts askDiscard({ forms, at })` → a promise, true for Discard; each form `{ name, open, el }`
     (`DiscardForm`); one card at a time; re-read on every store change; in `ui/pops.ts`'s reset list;
   - the card `ui/DiscardCard.tsx`, mounted once in `ui/App.tsx`: `AskCard look="panel"` — look A, class `ac-panel`, this
     card only; hung inside a menu's own wrapper where the control sits in one (`MENU_HOSTS`, today `.sqm-wrap` only), one
     layer above it (491 over the bar's menu, 490); its Escape the newest entry of the app's Escape list (`escCloses`);
   - the seam `state/guard.ts askDiscardAt(opts)` / `setDiscardAsk((skip, answered) => …)`, installed by `ui/guard.ts`
     (it counts `formsAtRisk(skip)` less the rows answered, names each by `ui/discard-names.ts DISCARD_NAMES` through
     `discardName`, reads the control by `ui/lastpress.ts lastPressedOrOpener()` — the pressed control, or the menu's own
     button where the row went with its menu — and calls the helper);
   - step 3a `state/doorwait.ts discardFirst`; the carried answer `GuardOpts.discard` (the row ids answered);
   - the caret `ui/lastcaret.ts` (`lastCaret`, `caretBack`) — Keep editing's box: the last typed or picked in, inside a
     named form; else the first box of the first named form (item 6);
   - the choke point: `state/guard.ts closeOpen(skip, pass)` tells `EntryChecker.closing` (`testing/entry-checker.ts`);
   - the marks `GuardOpts.asks` (`DiscardMark`): **`'undrawn'`** — `state/pick.ts pickPress` (the ☰ menu's squadron row,
     "Edit on 142 →") and `state/store.ts closeThenSwitch` (the switch's three presses); **`'G1-2b'`** — `state/belltap.ts
     enterForLine` (the bell, and the OIL list's card, which enters through it) and `state/store.ts landThrough`'s default
     (the page door); **`'G1-4'`** — `state/undo-wire.ts squadronRefusal` and `state/store.ts stepPage` (in the kept
     `STEP`), G1-4's to remove.
2. **G1-2b now — the bell** (the Revision 2 item 1's "the bell's four taps", F3 and F4 unchanged):
   - **a bell line** (drawn: 04a, inside the bell's list, the list open under it) and **the lit bell** (drawn: 04b, from
     the bell on the top bar) — where the tap brings another squadron into view (`enterForLine`), **or brings his own back
     through the page door** (`ownFirst`) — the drawing's fact 2: a bell line of his own squadron is the one road a person
     can take to the page door. Step 3a in `ownFirst`, after its refusal and its wait, before `view.setPage(p)`, never in
     `landOwn` (F4). Each `again` takes the carried answer (F3: `bellTap(from, carried)`, `openNotice(n, carried)`,
     `openBellRequest(open, toast, carried)`); Discard → exactly one card at each.
   - **the bell's OIL tap** (`bellTap`'s `oilHit`), **his SANS reminder** and **a holiday's line** hang from the line or
     the bell as 04a and 04b do — not drawn one by one; **told to him as following 04a/04b** (a reading — "Waits" 3).
   - the bell's list as a host in `DiscardCard.tsx MENU_HOSTS` (`.bell-list`, a portal into it, so `ui/topbits.tsx` is not
     edited), one layer above 500 (the drawing used 505; one above is the same rule as G1-2a's 491); the lit bell's card on
     the top bar's layer (the drawing's 65).
   - **What the drawing showed, for the tests and the walk:** Saber's bell starts with 149 switched **off** in its Show row
     — a test or walk switches it on first, by its own button; an access request makes **no line** — the lit bell goes
     straight to 149's Admin → Users (fact 5). On the phone the card covers the bell list's foot (the Show row, "Mark all
     read") — for his look (fact 6).
3. **The OIL list's card and a page link** reach the same functions the bell now asks in (`enterForLine`, `ownFirst`): they
   ask by the same code, with **no mark, no card of their own drawn, nothing built for them** — no press reaches either
   case (the drawing's facts 2 and 3; `msq-guard-drops.test.tsx` D7: "a belt … reached by the raw entry"). Each is pinned
   by a test that no press reaches it: the OIL list always opens for the squadron in view and every door closes it; on a
   squadron he only views, the bar and the ☰ menu offer only pages that squadron offers (View-only Sched and Help), so
   `setPage` sets them directly. So **the `'G1-2b'` mark leaves every road** — `enterForLine` and `landThrough`'s default
   alike — and the choke point then holds them with no exception. **The planner's fold, for the coordinator to confirm**;
   the other way, a new mark `'unreached'` on those two roads, keeps a hole in the choke point and is not recommended.
4. **G1-2b after his yes — the rest of G1-2a's presses**, each by the G1-2a report's recipe ("The undrawn presses — what
   each will need"), each dropping its `'undrawn'` mark:
   - **the ☰ menu's squadron row** (drawn: 01, **phone only** — at 1536 there is no ☰ menu): `.drawer-sqn` added to
     `MENU_HOSTS`, the card one layer above 440; the menu not closed and the keys not moved before the answer
     (`pickWillAsk` stays the Tracker's alone);
   - **the ☰ menu's switch line** (drawn: 02, **phone only**; the card covers Logout, just below — fact 6): `ui/Drawer.tsx`
     must not close the menu before the door; `discardFirst` added to `state/store.ts switchFrom` and `afterSwitchAsk`;
   - **the name badge** (drawn: 03, **desktop only** — hidden on the phone), the same switch road;
   - **"Edit on 142 →"** (drawn: 06): **corrected by the drawing's fact 1** — the short row it sits in holds at most one
     choice (None · View · Plan, or none) and **never asks by itself**; the G1-2 check's F5 ("the row it is pressed in is
     the form at risk") and the G1-2a report's undrawn item 2 are wrong there. The card comes only from another form of
     two boxes open on the same page ("Add a person" beside it — 06), its second line naming that form. Tests: that case →
     the card from the link; the short row alone, its one choice changed → no card;
   - **the Input window's "Back to the admin view" chip** — **not drawn**: a drawing is owed before it is built
     (`skip` its own window; another form beside it counts). The G1-2a report's open item 5 (F9's other half — a box that
     refuses as it is left) is tested here.
   - Tests at the sizes each press exists: the ☰ presses at 402 × 874 only, the badge at a desktop only (fact 4).
5. **Carried from G1-2a's report, open:** its browser file (`e2e/msq-guard-discard.spec.ts`) not yet run against the build
   — the coordinator's, under the checks lock, on a free port (a busy port is reused silently); the forms' names (its
   table) for a fresh Fable's word read before he sees them (D2441) — "SANS calendar settings" or "SANS settings", and the
   new "Holiday sheet" and "Place of 149"; the late card's keys after Discard not put back on the bar's button (for the
   walk). The G1-2b browser file adds a bell line and the lit bell, then each press of item 4 as it is built: the point at
   the middle of Keep editing is that button.
6. **Readings carried, each named, none his rule:** Keep editing closes the bar's menu and the ☰ menu, leaves the bell's
   list open, the line unread; the late card hangs from the bar's button; the caret's first box where the last box is not
   in a named form (Revision 2 item 4); the card names only the forms at risk (at "Edit on 142 →", "Add a person", not
   Ace's row — the drawing's reading); inside a menu or list the card's edge follows `AskCard`'s rule (on the phone the
   ☰ cards and the bell-line card sit at the screen's left).

### Waits for his answer

1. **The presses drawn on the night of 8 Dec** — the ☰ menu's squadron row (01) and switch line (02), the name badge (03),
   a bell line (04a), the lit bell (04b), "Edit on 142 →" (06): build them as drawn? *Waits:* all of G1-2b (items 2 and
   4) but the chip. *Recommended:* yes, as drawn.
2. **The Input window's chip** — not drawn. *Waits:* that press. *Recommended:* a helper draws it; built after his yes.
3. **The bell's OIL tap, his SANS reminder and a holiday's line** hang from the line or the bell as 04a and 04b do — told,
   not drawn one by one. *Waits:* those three taps. *Recommended:* yes.
4. **Keep editing for a form scrolling cannot reach** (question 3 — "Add a person" typed on Users, then Squadrons shown,
   then a pick): 08A (as ruled, 142 A: the menu closes, Squadrons stays, the form kept out of sight) or 08B (Users shown
   again, the form just under everything pinned, the caret in its box). *Waits:* nothing — A is built. *Recommended:* B —
   "Keep editing" should put him back in the form he chose to keep, on the same page; it changes his 142 A, so it is his.
5. **The caret when the last box he was in is not in a named form** — the first box of the first named form. *Waits:*
   nothing; built so. *Recommended:* kept.
6. **A card inside a menu or list covers what is below the control** — Logout under the ☰ switch line; the menu's first
   page names under its squadron list; the bell list's foot on the phone (the drawing's fact 6). *Waits:* nothing.
   *Recommended:* kept — the card goes the moment he answers.

**Size, Revision 3:** G1-2b — the bell, about 3–4 h; the five presses of item 4 once he says yes, about 2–3 h (one call
each, the G1-2a report). **About 5–7 h** in all — the planner's estimate, not a check's. This section is about 10 KB; the
brief with it about 29 KB.


## Revision 4 — G1-2b now, all of it (chat 323, the night of 8 Dec 26) — this section wins over Revision 3 and everything above

**Why:** since Revision 3, (a) **G1-3b is built** (`ae10c7cf8`; its report `…/briefs/2026-12-08-msq-guard-g1-3b-report.md`
— read it whole, with its Fable check `…-g1-3b-brief-fable-check.md`): the page door within one squadron now asks by
default, the presses not drawn carry `asks: 'undrawn'` at their own call sites, Logout names every form, the Input window
included; (b) **his round three is answered**: card 154 part 1 showed him the ☰ menu's squadron row (01), its switch line
(02), the name badge (03), a bell line about another squadron (04a), the lit bell (04b) and "Edit on 142 →" (06) **as his
rule already** — he raised no objection — and **his D3442** ("All 17 as written", 8 Dec 26) made card 154 part 2's
readings his rule, among them reading 1: **Keep editing brings Users back into view with the cursor in his box when he
had moved to Squadrons** (Revision 3's "Waits" 4, choice 08B); (c) **round four's drawing** (`D:/raptor-work/323/`, to be
copied to `raptor-port/docs/mock/2026-12-08-g1-round4/`) found the Input window's "Back to the admin view" chip
**unreachable** — switching to the member view closes the Input window first — and pressed the name badge with a changed
Input window: **the switch dropped it with no question** (today's `'undrawn'` road).

So **"Waits for his answer" 1, 3, 4 and 5 are settled** (1 and 3 his rule as drawn and told; 4 by D3442 reading 1; 5 by
D3442 reading 3); 2 (the chip) needs nothing built — a test pins that no press reaches it; 6 stands as told.

### What G1-2b builds — one builder, red first

1. **The bell** — Revision 3 item 2 whole (a bell line, the lit bell, the bell's OIL tap, the SANS reminder and a
   holiday's line, where the tap brings another squadron, or brings his own back through `ownFirst`), F3's carried answer
   at each `again`, Discard → exactly one card. The bell's list a host in `MENU_HOSTS` by a portal, one layer above 500;
   `ui/topbits.tsx` is NOT edited (the bell chat's file).
2. **Revision 3 item 3 — the `'G1-2b'` mark leaves every road** (`enterForLine`, `landThrough`'s default), the choke
   point then holding them with no exception — **confirmed by the coordinator** (the planner's fold). **G1-3b's Fable
   check F4:** an `'undrawn'` mark carried by a same-squadron press must never travel onto this road; G1-3b strips it at
   `setPage`'s other branch — keep that, and test that a marked press on that road now asks.
3. **Revision 3 item 4 — the switch and the pick's undrawn presses, all of them now** (his rule, card 154 part 1): the ☰
   menu's squadron row (`.drawer-sqn` host, one layer above 440, the menu not closed and the keys not moved before the
   answer), the ☰ menu's switch line (`ui/Drawer.tsx` must not close the menu before the door — as G1-3b did for the ☰
   page links; `discardFirst` in `switchFrom` and `afterSwitchAsk`), the name badge (the same switch road), "Edit on
   142 →" (as Revision 3 corrects it: the card only from another two-box form on the page). Each drops its `'undrawn'`
   mark (`state/pick.ts pickPress`, `state/store.ts closeThenSwitch`); the `DiscardMark` comment in `state/guard.ts`
   rewritten.
4. **The Input window at the switch** — counted at **one** change (`form: { at: 1 }`, his D3413 141 A) and named on the
   switch's card, closed on Discard. A view switch closes it where a page change does not (G1-3b's "kept, so not
   asked" is the page door's alone — never borrowed here). Test: the badge with Remarks typed in a new input → the card
   names "New input, …"; Keep editing → still the admin view, the window as typed; Discard → the member view, the window
   gone, nothing stored.
5. **The chip:** a test that no press reaches the "Back to the admin view" chip with the Input window open (the switch
   closes the window first) — nothing else built for it.
6. **Keep editing brings the form back where scrolling cannot (his D3442 reading 1 — Revision 3 "Waits" 4's 08B):**
   "Add a person" half typed on Admin → Users, Squadrons then shown, a pick, Keep editing → Users shown again, the form
   in view just under everything pinned, the caret back in his box, the menu closed. Today (G1-2a) he stays on
   Squadrons, the form out of sight — change it, red first, in the Keep editing path (`ui/DiscardCard.tsx`'s bring-into-view;
   the Admin section shown by Admin's own section setter — read `ui/AdminPage.tsx` only, never edit it: it is the bell
   chat's; if showing Users needs an edit there, STOP and report). Only another part of the same page, never another page.
7. **G1-3b's open item 1:** the other squadron's page door names a form that only the page change loses (Help's "Report
   a problem", the settings windows) — a pick from Help with Help's form two boxes typed lands on another squadron's page
   only if Help is not offered there; read whether that can happen (Help is offered on every squadron) and test the
   answer; if no press reaches it, pin it so.
8. **G1-4's carried line** (the G1-4 brief's Revision 3, row 13: `landThrough` drops the answer) — fixed here if it is on
   G1-2b's road, with its test; else left to G1-4 and named.
9. **Words:** the card's names table (`ui/discard-names.ts`) — "SANS calendar settings", "Holiday sheet", "Place of 149"
   were owed a fresh Fable's word read (Revision 3 item 5). That read is the coordinator's, after the build, beside the
   code reads; the builder adds no new name.

### Tests and checks

As Revision 2 and 3 list, plus items 4–8 above; the browser file (`e2e/msq-guard-discard.spec.ts`) gains a bell line and
the lit bell (desktop and his iPhone), the ☰ squadron row and switch line (402 × 874 only), the name badge (desktop only),
"Edit on 142 →" — at each, the point at the middle of Keep editing is that button, the card wholly on screen, 9px from the
control. Under the checks lock: the build and the browser file, its port checked free first. The guard rail's test files,
the touched files' own tests, `lint:changed`, `docsize`, `npm run readings` (none of G1-2b's).

### Off limits (unchanged, plus)

`ui/AdminPage.tsx`, `ui/guardnote.ts`, `ui/topbits.tsx`, `ui/DisplayPanel.tsx` (the bell chat's — read only); `undo/timeline.ts`;
`src/engine/`; `ui/UsersPanel.tsx` (read only — G1-5's next); the Leave War's sheet files. No new words on screen.

**Size:** about 6–8 h (the bell 3–4 h, the switch and pick presses 2–3 h, items 4–8 about 1–2 h). One builder (D3490).


### Revision 4a — the Fable check folded in (chat 323, the night of 8 Dec 26) — wins over Revision 4 where they differ

The check: `2026-12-08-msq-guard-g1-2b-brief-fable-check.md` beside this file. **Apply every fix F1–F12 exactly as its
"Fix" block words it.** Its F12 list of lines that no longer hold is struck here by name: Revision 3 item 6's "leaves the
bell's list open"; the body's "its list as it was" (the line stays unread, the list closes — his D3442 reading 2);
Revision 2 item 3 and `ui/DiscardCard.tsx`'s header line "a form scrolling cannot reach is left where it is" (item 6
replaces it — the comment rewritten citing `ruled D3442`). The same-squadron `'undrawn'` marks in `ui/topstate.ts`,
`ui/OilDayList.tsx`, `ui/WelcomeBack.tsx`, `ui/HolidaysPanel.tsx`, `ui/QualsPage.tsx` **stay** (card 156 waits for his look).

**The coordinator's decisions on the check's "For the owner":** both are built, as covered by his rules, and told to him
in the morning — not readings held back: (1) a bell line or the lit bell of his own squadron pressed while he views
another asks the same question under the line (his D3349: "a bell line" — any; D3364 122 B: at the control pressed);
(2) Help's "Report a problem" half typed when a bell tap takes him to another squadron and another page asks first,
naming "Report a problem" (F4 — D3349 with his D3442 reading 6).

**Build in parts, committing each when its tests are green** (a stop mid-build then leaves a state its tests describe):
(a) the bell — F1, F2, F3, F4, F5 and Revision 4 items 1, 2, 7, 8; (b) the ☰ menu's squadron row and switch line, the
badge, "Edit on 142 →", the Input window at the switch, the chip's pin — F6, F7, F9 and items 3, 4, 5; (c) Keep editing
brings the form's Admin section back — F8 and item 6; (d) F12's comments and the `DiscardMark` type; then the test
files F11 lists, by path filter, and the build and the browser file under the lock (F10's list).

**Size:** the check's **8–10 h**.
