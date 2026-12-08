# Section 1 (the guard rail), step G1-4 — "Discard what you typed?" at Undo and Redo, inside the hook `state/undo-wire.ts squadronRefusal` (drafted 8 Dec 26)

**Status: REVISION 2 — a fresh Fable's check FOLDED IN (his D3350), chat 321, 8 Dec 26.** The check:
`2026-12-08-msq-guard-g1-4-brief-fable-check.md` beside this file (F1–F9 and its answers to the eight questions).
**Read §"Revision 2" at the foot FIRST: where it and the sections above differ, it wins.** The names G1-2a's build
changed are corrected in place below. What waits for him is listed under "Waits for his answer" in Revision 2.

Draft 1 was drafted for chat 321 by a fresh Opus planner, read-only, from the committed code at `37a34bb05`; every
file:line below was read there (`git show HEAD:<path>`). G1-2a's two commits (764d92ec3, ee242be43) have since moved lines
in `state/undo-wire.ts`, `state/store.ts`, `state/guard.ts` and `ui/guard.ts` (`squadronRefusal` now l.658–670, `stepPage`
l.319, `formsAtRisk` l.526) — find each by its name, the line a hint. Nothing of G1-4 is built.

**You are a fresh Opus builder.** Build **G1-4**, red first: every new test seen failing on the old code before the code
changes. **Start only once G1-3 is joined** (his D3423: never G1-2, G1-3 and G1-4 at once; G1-5 may run beside you, in
its own copy, on Admin → Users and Squadrons — touch neither of its files). The coordinator names the commit. Commit only
where the coordinator says; push nothing; never `git stash`; never switch `main`. `raptor-port/node_modules` is a
junction: never delete through it, never `npm ci`. Report:
`raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-4-report.md`, given as your final reply.

## What to read first

- **G1-2's brief (its Revision 2, then its Revision 3, win) and its Fable check whole**
  (`…/briefs/2026-12-08-msq-guard-g1-2-brief.md`, `…-g1-2-brief-fable-check.md` — F1–F12; **F4 is this step's own**:
  G1-2a lets the Undo's two roads through its choke point by a named mark, `GuardOpts.asks: 'G1-4'` — built at
  `state/undo-wire.ts squadronRefusal` (`closeOpen([], { asks: 'G1-4' })`) and in `state/store.ts stepPage`, which puts the
  mark in the kept `STEP` — which you remove). G1-2a's, G1-2b's and G1-3's reports: the helper `ui/discard.ts
  askDiscard({ forms, at })` (each form `{ name, open, el }`) and its card `ui/DiscardCard.tsx`; the seam
  `state/guard.ts askDiscardAt(opts)` / `setDiscardAsk`, installed by `ui/guard.ts` and **widened by G1-3 to take which rows
  a press loses**; the carried answer `GuardOpts.discard` (the row ids answered); the closing `closeOpen(skip, pass)` and
  `EntryChecker.closing`; `ui/lastcaret.ts`; `ui/lastpress.ts lastPressed()`; look A (`AskCard look="panel"`, `ac-panel`);
  the names table `ui/discard-names.ts`.
- The plan `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` — §5's table (the row "an Undo /
  Redo — row 21, row 13"), **§14 risk 7 whole**, §16.1 Q-H and the "told" list's last line (the Tracker's own Undo),
  §16.2, **§16.3's G1-4 paragraph whole** (read "Keep typing" as "Keep editing", D3413 143 A).
- His rulings, full rows: D3413 (137 A), D3349, D3364, D2825 (and D3368, its answered readings: an Undo that closed his
  work still says its own "Undid: …"), D2593 and D148 (Undo reaches only the squadron in view; only his own steps), D350
  (what Undo does not take back), D2636 (group B's Undo), D3101, D3167 (a Users row's "changed while it was open"
  note), D1626, D3225, D3286, D3365, D3350, D3423. The People & accounts page l.185–196 and l.101; the design page
  l.55–58. `raptor-port/docs/undo-contract.md` §4 before touching anything the step reads.
- The drawings: round two `raptor-port/docs/mock/2026-12-07-g1-round2/` — README F4 (what Undo does today: adding a man
  cannot be undone, D350; Undo of giving Bandit a sign-in with his row changed closes the row **with the grey note**
  "Bandit's row changed while it was open, so nothing was saved. Open it again."; the Tracker's own Undo is out of reach
  under "Edit details"), and picture **01** — the card hanging from the top bar's Undo on a desktop, its second line
  "Bandit". **The only Undo press that was drawn.** The cards' page text, card 137.
- The cards' Fable read's "could not check" list (`…/briefs/2026-12-07-msq-guard-g1-round2-cards-fable.md`) — carried
  below.

## What he ruled — what G1-4 builds

**D3413 137 A (Q-H):** "Discard what you typed?" asks **wherever an Undo or a Redo would close the form** — by leaving the
squadron, by leaving the page, or in place (the record under it removed or changed so the form closes); **Keep editing
means the Undo or Redo is not made**; **where the form stays open, nothing is asked.** D3349 names Undo and Redo among the
ways of leaving; D2825 stands (nothing refused for open work; "Not saved" alone stops an Undo that moves the squadron,
D2594). One control one box, forms counted one by one, the Input window at one change (D3364, D3413 141 A, 144 A). The
card at the control pressed (D1626, D3364 122 B), look A (D3365). D3368: an Undo that closed his work still says its own
"Undid: …" bubble.

## Where it is asked — the hook, and why there (plan §16.3 G1-4, F14, R2-2, R2-3)

The press cannot know beforehand which step `globalUndo` takes, whether another refusal stops it, or where it lands. So
the question is asked **inside `state/undo-wire.ts squadronRefusal`** (l.658–669), the last refusal asked before anything
moves: `undo/timeline.ts globalUndo` l.1197 runs `stuck`, `mayReverse`, the conflict check, `standingConflict`,
`emptiedBy`, `stuckLate`, `restoreRefusal`, `missingStores`, then the hook (l.1219), then `snap` (l.1220 → `loadContext`,
`snapView`, l.1072–1075), then the second conflict check (l.1225–1227) and the apply (l.1228); `globalRedo` the same,
its hook at l.1254. The hook is installed at `undo-wire.ts` l.864. `undo/timeline.ts` is left alone (§5's table; risk 7).

**Today the hook** answers only two cases (l.659–665): **row 21** (`takesUnit` — the step changes the `unit:<id>` row
of the squadron in view) and **row 13** (`awayToLand` — its landing is a page the squadron in view does not offer); it
asks "Not saved" (`refuse`, l.666) and, for row 21, closes everything (`closeOpen`, l.667 — since G1-2a
`closeOpen([], { asks: 'G1-4' })`, l.668). Every other step returns null
at l.665 — **including the two G1-4 must now answer** (the plan: "the hook learns the two cases it answers nothing for
today — the same-squadron page landing and the in-place losses — from G1-1's record and page").

## The four cases, each with what closes the form

| Case | How the hook knows | Forms at risk | What closes them after Discard |
|---|---|---|---|
| **Row 21** — the squadron in view changes | `takesUnit` (l.661–662) | every counted form (all close: `closeOpen`) | `closeOpen()` in the hook, as KR-4 (l.667) — now with the carried Discard, so G1-2's choke point is met (the `'G1-4'` mark removed) |
| **Row 13** — the landing brings his own squadron back | `awayToLand` (l.664) | every counted form (the landing's `landThrough` → `closeOpen`, `store.ts` l.195–207) | the landing, after the step, as today — through `stepPage` (`store.ts` l.318–326) → `STEP` → `landOnOwnPage` → `landOwn` → `landThrough`; **the carried Discard must reach `STEP`'s opts** (today `stepPage(p)` takes no opts: it builds its door with `pressDoor(undefined, undefined)`, and since G1-2a puts `asks: 'G1-4'` in the kept `STEP`, `store.ts` l.326), so the landing's `closeOpen` sees the answer (`GuardOpts.discard`) — the `'G1-4'` mark removed |
| **A page landing within one squadron** (new) | `landingOf(entry, dir)` (l.172) — `land.primary && CURPAGE !== land.primary && !land.also.includes(CURPAGE)` and `pageOffered(land.primary)`, **read exactly as `snapView` reads it** (l.296) | the forms a page change loses — `formsAtRisk([], row => !!row.form?.page)` (`ui/guard.ts` l.526 now), asked through the seam with the `'page'` rows G1-3 widened it to take | the page change itself in `snapView` → `stepPage` → `view.setPage` (`store.ts` l.319), as today; nothing else closed |
| **In place** (new) — the step removes or changes the record under an open form so the form closes or is replaced | each counted form's `record` (G1-1: `state/guard.ts` l.117 `FormCount.record`) against the step's changes (`entry.inverse` for an Undo, `entry.forward` for a Redo — as `takesUnit` reads them, l.659) — **but see the Users row below** | only the forms whose record the step touches | **the planner's reading (Open item 2): closed by their own close, in the hook, before the step** — never by the step's own draw |

Where none applies the hook asks nothing — for example an Undo of an input pressed on the Inputs page with the Inputs
calendar settings window at two changes: the landing is the page shown (`landingOf` → `'inputs'`, l.180), nothing moves,
the window stays. **A test per case that the form stays open and no card shows** (137 A: "where the form stays open,
nothing is asked"). Take care that a press on one page can land on another: an Undo of a Logic rule pressed on Admin
lands on Logic (l.233–234) and so leaves Admin — that one asks.

**The in-place case is not a record match for a Users row.** G1-1's Users row count names only the man
(`ui/UsersPanel.tsx` l.1171 `record: { coll: 'people', id: pid }`), but the row's own judge closes it — with the grey
note — when **his access** changed while it was open (D3101, D3167; `ui/useraccess-model.ts` l.119–145
`accessChangedSince`: his sign-ins, `settings/account:<id>` rows, and his grants, `settings/` rows under `GRANT_PFX`).
The drawn case — round two 01, an Undo of giving Bandit his sign-in — writes `settings/account:<id>`, which a match on
`people/<pid>` misses: the card would never come and the row would close with the grey note, exactly today's fault. **The
builder's reading, to be checked:** the Users row hands, beside its count, a predicate built from the judge's own reading
— "would this step's changes change his access as `accessChangedSince` reads it" (the same `accessFactsOf` /
`accountsReadFrom` body over the rows as they stand with the step's account and grant changes laid on), or a list of
records widened to his account and grant rows. **Either way it lives in `ui/useraccess-model.ts` beside the judge, and
`UsersPanel.tsx` only hands it — a file G1-5 may be in: message G1-5 through the coordinator before touching it (D3352,
`shipping.md` §The checks).** Give access (`record: settings/accessreq:<id>`, l.2633), Squadrons' rows
(`settings/unit:…`, `settings/place:…`) and the Input window (`inputs/<iid>`) are records the step names directly —
**check each id is compared in the change stream's own spelling** (settings ids carry a unit prefix, `u149@…`,
`undo-wire.ts` l.221 `localOf`).

**The Leave War's records** (`lw.cell`, `lw.ledger`, the coarse `lw.config/all` and `lw.war/<id>` — G1-1's helpers'
report, "Please decide") are met by no Undo press today: a blocking sheet's backdrop takes the press on the top bar's Undo
(round one's 04x; G1-6's tap outside), and the two sheets that do not block (`ReqPanel`, `SelectSheet` — `modal={false}`)
carry no record. **Say so and pin it with a test** (a blocking sheet open → the press lands on its backdrop, no Undo);
read no war record in the hook. If the check finds a road, the coarse records then need a part named, never a whole-war
match (it would ask where the sheet stays open — against 137 A).

**The Inputs tabs and month a landing sets** (`landingOf`'s `then`: l.195, l.206, l.248, l.272–273) lose no counted form
(G1-3's tests: the told Q-J reading) — no question; one test with the settings windows at two changes.

## How it works — on G1-2's helper

- **The card through G1-2a's seam** (the hook is in `state/`, the card and the engine in `ui/`) — `state/guard.ts
  askDiscardAt(opts)`, as G1-3 widened it to take which rows the press loses, whose installed asker (`ui/guard.ts`) names
  each form and calls `ui/discard.ts askDiscard({ forms, at })` (each form `{ name, open, el }`), which counts and closes
  nothing (check F12): the hook says which rows are at risk (per case, above) and the asker reads the control
  — `ui/lastpress.ts lastPressed()`: the top bar's Undo or Redo (`ui/topbits.tsx UndoPair` l.243–252, drawn by
  `ui/Shell.tsx` l.458), the board's pair (`ui/SchedBoard.tsx` l.766), the Events window's Undo (`leavewar/ui/EventsSheet.tsx`
  l.200–205, inside a sheet — the card inside that sheet). While the card stands the hook returns **`UNSAID`**
  (`state/guard.ts` l.79), so the engine says nothing more (`ui/topstate.ts` l.350, l.352 `saidByGuard`) and `globalUndo`
  returns before any snap or write (l.1219). **Nothing is marked blocked** — the hook's reason is never `sayBlocked`'s,
  so `LAST_BLOCKED` is untouched and the same step is offered at the next press.
- **The order in the hook** (§5's order for the doors that have it): "Not saved" first where it applies (rows 21 and 13 —
  `refuse`, l.666; **never** for a same-squadron landing or an in-place loss: D2594 stops only the squadron doors) →
  the card (step 3a) → row 21's `closeOpen` (l.667). The Tracker's question and the save waits stay out of row 21 (risk
  7, unchanged).
- **Discard runs the press again with an answer that names the step and its direction** — the entry's `seq` and
  `'undo' | 'redo'` (plan §16.3). `globalUndo` takes no argument and `timeline.ts` is off limits, so the answer is held by
  `undo-wire.ts` **only for the one synchronous re-run it is set for** — set, the engine's own `undo()`/`redo()` called,
  cleared in a `finally` — and the hook lets that step through only where the entry and direction match. A re-run that
  reaches the hook with another step (a step taken by another admin meanwhile, a passed-over step) asks afresh. Never a
  flag left for a later press: a test presses Undo after an answered card and finds no answer waiting. Name in the report
  why this is not "a module flag of one turn" (G1-2's rule) — it lives inside one call.
- **Every refusal asked before the hook passes again** on the re-run (it runs `globalUndo` from the top) — Discard, then
  a refusal before the hook (another admin's change to the same thing since — D148's "says who") → **the form whole**,
  the refusal said as today.
- **The two refusals after the hook** — the second conflict check (l.1225–1227) and the apply's own (l.1228; inside,
  `restoreCommit`'s second ask, l.1043–1047) — can still refuse once the form is gone (row 21: closed in the hook; a page
  landing: the page changed in `snap`). Named in risk 7, filed with group B's Undo (D2636). State it in the report; test
  one (Discard, then a restore rule that refuses inside → the step not taken, the form gone, the refusal's words said).
- **Keep editing** → the step not taken, nothing closed, nothing said, nothing marked blocked; the caret back in the last
  box he was in (G1-2a's `ui/lastcaret.ts`) — **it must be restored, not left**: on Safari the Undo press itself blurred
  the box on purpose (`ui/topstate.ts` l.332–336 `offCaret`: the blur, then the body on a timer of 0 — so the hook runs
  after the box was left, and its words, where the box saves on leave, are a change of their own before the Undo, as
  KR-4's F9 fix decided). The focus put back inside the Keep editing press's own handler (his iPhone's keyboard). A form
  out of view scrolled into view — scrolling only (G1-2's Revision 2 item 3).
- **A box that saves on leave and the Undo** — `offCaret`'s blur (l.320–336) makes such a box's words a change of
  their own **before** the Undo runs, as a desktop click on the button already does; KR-4 kept that on purpose (its
  comment). The card asks only about counted forms, whose boxes do not save on leave (Q-G), so the blur changes no count.
  A test: a counted form's draft box focused, Undo pressed Safari's way → the count unchanged by the blur, the card
  naming the form; and the step the card asks about is the step `globalUndo` reaches **after** the blur's own change, as
  today — say in the report which step that is when the focused box saves on leave, and if it is not the step he pressed
  for, STOP and report (a fault of today's, not G1-4's to change silently).
- **Row 13's landing after Discard** still asks the Tracker's question at the landing (`landOwn` l.153) — **after** the
  step wrote (risk 7's family). Stay there: the page and squadron unchanged, the step taken, **the forms whole** (closed
  only in `landThrough`). Test it; name it.
- **The grey note after Discard.** Round two F4: the row's judge closes Bandit's row on the step's draw **with** the note
  "Bandit’s row changed while it was open, so nothing was saved. Open it again." After he answered Discard, that note
  says what he already chose. **The planner's reading (Open item 2):** on Discard the hook closes each in-place form by
  its own silent close (`ui/guard.ts` the row's `close` — `handedClose('userrow')`, l.243; the same closers `closeOpen`
  uses) before the step, so the judge finds no open row and says nothing; the plan's "the hook closes nothing" (§16.3)
  was written before this was pressed. The "Undid: …" bubble stays (D3368).
- **The card's second line:** the row's heading — "Bandit" (drawn 01; his callsign — **told, not contradicted**, D3413's
  row). The rest from G1-2a's names table.

## The presses

| Press | Where | Drawn? |
|---|---|---|
| The top bar's Undo / Redo, desktop | `Shell.tsx` l.458, `topbits.tsx` l.243–252, engine `topstate.ts` l.337–353 | **Undo drawn (01)**; Redo not drawn — waits for his look (D1625, D3080) |
| The top bar's Undo / Redo on his iPhone | the same | not drawn — waits |
| The Scheduler Board's pair | `SchedBoard.tsx` l.766 | not drawn — waits |
| The Events window's Undo (after a delete) | `EventsSheet.tsx` l.200–205 → `globalUndoEngine().undo()` | not drawn — waits |
| The Tracker page's own Undo / Redo | `topstate.ts trackerUndoEngine` (l.359), the Tracker's own history | **not G1-4's**: round two F4 — it cannot be pressed under "Edit details" (the surround takes the press, which closes the window: G1-6's tap outside); Ctrl+Z in a box of it does nothing. **Not pressed:** with the event editor of Edit chart layout or the flex settings open (each has its own surround or scrim — `tracker/components/Modals.jsx` l.273, `FlexSettings.jsx` l.100). Test both; if Ctrl+Z (`tracker/App.jsx` l.144) reaches the Tracker's Undo with either open and closes it, STOP and report — D3349 names "an Undo" with no exception (plan §16.1's told list). |

There is no keyboard shortcut for the one Undo (no `'z'` key handler outside the Tracker — checked).

## Readings to name in your report (none is his rule)

- The four cases are the planner's reading of 137 A's "wherever an Undo or Redo would close the form".
- The Users row's in-place loss is judged by the row's own access rule, not by its record alone (the builder's reading,
  above).
- The Leave War's records are read by no case today.
- On Discard the in-place forms are closed silently by their own close before the step (no grey note).
- The answer held for one synchronous re-run.
- The second line names a row by its heading ("Bandit") — told, not contradicted.

## Carried from the cards' Fable read's "could not check" list

- **Redo in 137 was not pressed** — test each case by Redo as by Undo.
- **Whether the grey "row changed" note still shows after Discard at Undo** — Open item 2; a test either way.
- **Another admin's change to windows other than a Users row** — a change he did not press asks nothing (D3413's row,
  a reading): not G1-4's to ask; one test that a remote change closing a form raises no card.
- **The Calendar window over the Tracker with unsaved chart edits** — not met at Undo (the Tracker page shows its own
  Undo); none here.

## Tests first — each seen failing on the old code

At **each of the three presses** (the top bar, the board, the Events window): row 21 (the Undo of "+ New squadron" with
151 picked, "Add a person" typed) → the card from the press; Keep editing → the step not taken, 151 still in view, the
form as typed, the same step offered next, nothing marked blocked; Discard → the step taken, 142 entered, the form gone,
"Undid: …" said. Row 13 (an access step's landing on Admin with a squadron he only views picked) the same, through the
landing. A same-squadron landing (an Undo of a Quals change pressed on Admin with "Add a person" typed — `landingOf`
`people` → `quals`, l.215–218) → the card; Discard → Quals shown, the form gone. In place: Bandit's row changed in two
boxes, Undo of giving him his sign-in (round two 01) → the card naming "Bandit"; Discard → the sign-in taken back, the
row closed **with no grey note** (or as Open item 2 settles); Keep editing → nothing taken back. Give access open on a
request an Undo removes → the card. The Input window at **one** change over an input an Undo removes → the card (141 A).
And: one box → no card, as today; a step that leaves every form open → no card; "Not saved" up at row 21 → the Retry
note, no card; Discard then a refusal before the hook (on the re-run) → the form whole, the refusal said; Discard then
the landing's Tracker Stay (row 13) → the form whole, the step taken; Redo for each; Keep editing then Undo again → the
card again (nothing remembered); the caret back after Keep editing, pressed Safari's way (the box focused, the Undo
pressed, `offCaret`'s blur run); a blocking Leave War sheet open → the press is its backdrop's; G1-2's `'G1-4'` marks gone
and the choke point holds on both roads; the Tracker's Ctrl+Z with the event editor and the flex settings open. Every
existing Undo and guard test stays green — none weakened (`msq-guard-drops.test.tsx` D8, the row-21 Logic case, K8's
tests among them); one whose premise G1-4 changes is re-pointed with the ruling named.

## Off limits — stop and report if one seems to need a change

`undo/timeline.ts` (anything the hook cannot reach → STOP, back to him with its cost — the plan's words); `src/engine/`;
`ui/UsersPanel.tsx` beyond handing the row's predicate (G1-5's file — message first); the bell chat's files; G1-2a's
helper's behaviour; the Leave War's sheet files; KR-5 Part B's kept items. No word on screen but the card's.

## Open for the check (Fable, answer each)

1. **The Users row's in-place loss** — a predicate beside the judge, or records widened to his account and grant rows?
   Does either still ask where the judge would keep the row open (a callsign change on another squadron's list, D3168 —
   that must ask nothing)?
2. **The grey note after Discard** — close the in-place forms silently in the hook before the step (the planner's
   reading), or keep the plan's "the hook closes nothing" and let the note show after he chose Discard? The first changes
   one line of §16.3; the second says something he did not need.
3. **The answer held for one re-run** — is a value set and cleared inside one synchronous call acceptable under G1-2's
   "never a module flag of one turn", given `timeline.ts` cannot take an argument?
4. **Row 13's carried answer into `stepPage`** — `stepPage(p)` gains an opts argument, `snapView` (l.296) hands the
   answer; does anything else call `stepPage`? (Read: only `snapView`.)
5. **A same-squadron landing that is also an in-place loss** (an Undo of Give access pressed on Quals) — one card naming
   both? The planner's reading: one card, the forms of both cases together.
6. **The undrawn presses** (Redo, the phone, the board's pair, the Events window's Undo) — as G1-2's Revision 2 item 2:
   build the top bar's Undo only until he says yes?
7. Is there a road by which an Undo closes a Leave War sheet with a record, or a Tracker window, that this brief misses?
8. Is anything above a reading of his words stated as his rule?

## Size

The plan's ~4 h is short. Four cases (two new), the Users row's prediction beside its judge, the answer threaded through
the re-run and into `stepPage`, the grey note, three presses and Redo for each: **~6–7 h.** One builder, after G1-3;
G1-5 may run beside it in its own copy (D3423) — the Users file the one shared contact, settled by message first.

## Report

Status / Changes / Checks / Open items / Readings (the raptor-executor footer); the failing-first evidence per test; a
table of the four cases with the test that holds each; every reading met, named as the builder's.

## Revision 2 — the Fable check folded in (chat 321, 8 Dec 26) — this section wins

Each fix below is the check's own wording, taken whole: open `2026-12-08-msq-guard-g1-4-brief-fable-check.md` and apply
its "Fix" block for each finding named, **exactly as written**. Where a fix and an item below differ, the item below
wins (each says so). What the coordinator decided on top:

1. **Every fix applies, F1–F9** — where each lands:
   - **F1** — the "In place" row's second and third cells, and the sentence beginning "Give access (…", replaced by the
     check's per-form table ("each form by what closes it today, never by 'the step touches its record'"): the Input
     window and Squadrons' two rows only when the step **removes** what is under them; Give access by removal or by its
     own handed predicate; the Users rows by F4; the other seven forms **pressed before building**, each fact written in
     the report (closes → joins the table; stays → asks nothing; would save over a missing record → STOP). A test per row
     both ways. Give access's in-place case is reached by a **Redo** of answering it — the Draft 1 test line "Give access
     open on a request an Undo removes" cannot be pressed and is dropped.
   - **F2** — the Leave War paragraph replaced by the check's: the blocking sheets pinned unreachable (backdrop; Tab held);
     the two real losses (the picked-days panel at every applied step; a step of another leave war changing the war in
     view) — the Required panel only if a press shows it closes; the hook learns it from a mark on the sheet's own entry
     (`state/guard.ts WarSheet`, e.g. `goesAt: 'restore'`), set by `SelectSheet` on its `<Sheet>`. **One prop in
     `leavewar/ui/Sheet.tsx` and `SelectSheet.tsx`, files this brief puts off limits: the coordinator's word is owed before
     the build starts** — grant those two lines, or hold the case and say so to him (never left silent). G1-6a also works in
     `Sheet.tsx` and never runs beside G1-4 (D3423 — G1-4 is in the core): whichever lands second brings the other in.
   - **F3** — the re-run is the press's own **body**, named once in `ui/topstate.ts` and handed to the wire for the length
     of the call (`undoPress(dir, run)`; Discard calls `withAnswer({ seq, dir, forms }, run)`, all synchronous); never
     `offCaret`, never `timeline.ts` bare. "Not saved" is asked again on the re-run; the answer is spent as the hook lets
     the step through. Its three tests. Also say: `probe-bridge.ts` l.137 calls `globalUndo()` bare.
   - **F4** — the Users row hands the hook its own verdict, `closesAt(changes) → boolean`, by the channel its close is
     handed by (`useGuardCloses` / `CLOSERS` in `ui/guard.ts`) — **never inside the count, which is stored as JSON**: a whole
     or archived row by `accessChangedSince`'s reading; a short row only where its pick could no longer be sent
     (`pickCannotGo`). Give access hands the same for a changed request. Held by one agreement test over the check's list
     of steps against every kind of row. `UsersPanel.tsx` is G1-5's: message through the coordinator first (D3352), saying
     exactly "one more handed function on `useRowReports` and on Give access's `useGuardOpen`".
   - **F5** — the Events window's row of "The presses" replaced: show by test that it reaches the delete just made and no
     case asks there; any case that can raise a card at it → STOP. "Tests first" opens instead with the check's line: the
     cases at the top bar's pair, Undo and Redo; at the board's pair only the cases that can be pressed there, listed first.
   - **F6** — the "In place" last cell and the grey-note bullet replaced: **in place, the hook closes nothing** (the plan's
     §16.3 stands); after Discard the wire runs the body and, **only where the step is seen taken** (`entry.undone === (dir
     === 'undo')`, read straight after, same call, before any draw), closes each in-place form the answer named by its own
     silent close — no grey note, no "That input was removed…" note; the "Undid: …" bubble stays (D3368). A refusal
     anywhere → nothing closed. Proved in a browser as well as jsdom; if it cannot hold, STOP — never fall back to closing
     before the step without the coordinator's word. Row 21 keeps `closeOpen` in the hook before the step.
   - **F7** — row 13's last cell gains `stepPage`'s waited road (a save still going): the same answer handed to that
     `setPage(p)`, so the page door asks nothing more. Its test: one card in all.
   - **F8** — the row-13 Stay test reads "…→ the Input window whole, the step taken".
   - **F9** — the four small corrections: a line of what D3225 / D3286 and D3365 give G1-4; the late cut-off's twin
     (`also: ['inputs']`) asks nothing; the other-step re-run test builds its state by hand and says so; each landing's own
     `then` on the page shown pressed with a counted form open — one that closes or replaces it is an in-place case, back to
     the coordinator.
2. **Readings stated as his rule (the check's question 8), moved:** "What he ruled" stops at card 137's words — "ask
   first, wherever an Undo or Redo would close a form with two boxes changed … Keep editing means the Undo is not made.
   Where the form stays open, nothing is asked." The gloss "— by leaving the squadron, by leaving the page, or in place
   (…)" moves to "Readings to name". Also there, marked: 144 A's "Discard closes every open form" read for an Undo as only
   the forms that Undo would close (the plan's G1-3 reading); "never for a same-squadron landing or an in-place loss" —
   the plan's reading, not D2594's words. "'Not saved' alone stops an Undo that moves the squadron" cites the page's line
   (D2627, D2825), not D2594.
3. **The names G1-2a's build changed**, corrected in place above: the marks are `GuardOpts.asks: 'G1-4'`, built at
   `undo-wire.ts squadronRefusal` (`closeOpen([], { asks: 'G1-4' })`) and at `store.ts stepPage` (in the kept `STEP`) —
   both removed by G1-4; the answer is `GuardOpts.discard` (row ids), and for the hook the answer F3 holds names the step
   too (`{ seq, dir, forms }`); the helper `askDiscard({ forms, at })` with forms `{ name, open, el }`, reached only through
   `askDiscardAt` as G1-3 widened it; look A `ac-panel`; the names `ui/discard-names.ts`. **G1-2b's and G1-3's reports do not
   exist yet: before G1-4 starts, the coordinator re-reads this brief against both** and corrects any name they changed
   (G1-3's widened seam above all).
4. **The undrawn presses (the check's question 6): the hook is built once, for every press of the one engine — no press is
   left out by a bypass**, which would lose typing in silence at Redo, on the phone and on the board. This departs from G1-2's
   Revision 2 item 2 ("only the drawn presses are built") on purpose, for that reason. What waits for his look is only
   **where the card hangs** at Redo, on his iPhone's top bar and on the board's pair: a helper draws those three now, and
   they are shown to him before the batch merges (the merge boundary, F20). The Events window's Undo raises no card in any
   case found (F5) and needs no drawing.
5. **Off limits, changed:** `leavewar/ui/Sheet.tsx` and `SelectSheet.tsx` — the one prop of F2, on the coordinator's word
   only; `ui/UsersPanel.tsx` — the two handed functions of F4, after the message to G1-5; `ui/topstate.ts` — the body named
   once (F3). Everything else in "Off limits" stands; `undo/timeline.ts` needs no change (the check found none needed).

**The check's answers to "Open for the check"** (taken as the answers):
1. The Users row — a predicate, never widened records; and not `accessChangedSince` alone: a short row stays open through
   a change of his access, so its verdict is `pickCannotGo`'s (F4).
2. The grey note after Discard — neither as drafted: the in-place forms are closed silently **straight after the re-run,
   only where the step is seen taken** (F6). That no note shows after Discard is a reading — for him (below).
3. The answer held for one re-run — acceptable, with three conditions: it wraps the press's synchronous body, never
   `offCaret`; the hook spends it as it lets the step through; it never skips "Not saved", only the card (F3).
4. `stepPage` gains opts — yes, only `snapView` calls it; its waited road is missed — F7.
5. A landing that is also an in-place loss — one card naming the forms of both, each once.
6. The undrawn presses — item 4 above.
7. A road the brief misses — two, both on the Leave War (F2); no road closes a Tracker window (the top bar shows the
   Tracker's own pair there).
8. Readings stated as his rule — item 2 above.

**Readings to name, added by this revision** (none is his rule): the four cases (the plan's reading of 137 A); no note
after Discard; Discard at an Undo closes only the forms that Undo would close; the answer held inside one call; the
hook built for every press before the three placements are drawn.

### Waits for his answer

Each with the pieces that wait and the recommendation put to him (the check's "For him", 1–4):

1. **After Discard at Undo, no second note** — neither the grey "Bandit's row changed while it was open, so nothing was
   saved. Open it again." nor the Input window's "That input was removed while its window was open…". *Waits:* nothing of
   the build (built so, F6); shown to him with a picture of the built thing. *Recommended:* no note — he has just chosen
   to discard.
2. **The picked-days panel on the Leave War** (F2) — every Undo or Redo closes it today; under his 137 A it asks first at
   two boxes. Not on card 137, so said to him with a picture. *Waits:* the coordinator's word on F2's two lines (above);
   if held, the case is held and told. *Recommended:* it asks, as his rule's words cover it.
3. **Where the card hangs at Redo, on his iPhone's top bar and on the board's pair** — not drawn. *Waits:* the three
   placements (drawn by a helper now), seen by him before the batch merges; the hook itself is built for them (item 4).
   *Recommended:* the same placement as the drawn Undo (round two 01) — hanging from the button pressed.
4. **Discard at an Undo closes only the forms that Undo would close**, not every open form (his 144 A read for a press
   that changes no squadron). *Waits:* nothing; built so. *Recommended:* told, kept unless he objects.

## Size, Revision 2

The check's figure: **about 9–11 h**, one builder, after G1-3 is joined; G1-5 may run beside it in its own copy (D3423),
the Users file the one shared contact, settled by message first. This brief is now about 36 KB (Draft 1 was 23 KB).

## Revision 3 — re-read against G1-3's build (chat 321, 8 Dec 26) — this section wins over Revision 2

A fresh Opus re-read this brief against G1-3's Logout part as committed (87485e2b3, 2ec3115fd, ee180a070; its report
`2026-12-08-msq-guard-g1-3-report.md`) and against round three's page (cards 145–154). G1-2b is not built (it waits for
card 145). Each item: what was wrong, what it is now, where. Lines are at ee180a070; find each by its name.

### A. Names and signatures G1-3 changed

1. **The seam.** *Was:* "`askDiscardAt(opts)` … widened by G1-3 to take which rows a press loses" (no shape given).
   *Now:* `state/guard.ts askDiscardAt(opts: GuardOpts, which: DiscardWhich = 'all')` (l.143);
   `DiscardWhich = 'all' | 'page' | readonly string[]` (l.136); the installed asker `setDiscardAsk((skip, answered, which)
   => …)` in `ui/guard.ts` (l.672) filters `formsAtRisk(skip, losesOf(which))` (`losesOf` l.670: 'all' every row, 'page'
   `row.form?.page`, an array the row ids named). It returns null at once where `opts.asks` is set, so the hook never
   passes a mark to it. Its test: `msq-guard-logout.test.tsx` "the seam asks for the forms the press loses (F5)" — keep it
   green.
2. **`which` per case.** Row 21 → `'all'` (its `closeOpen([])` closes everything). Row 13 → `'all'` (the landing's
   `landThrough` closes everything, `skip` none). A same-squadron landing → `'page'` (exactly the filter of the page check
   below). In place → the rows the step closes.
3. **The in-place case and the combined case cannot be said with G1-3's `which`.** *Was:* the brief assumed the hook names
   the in-place rows and asks "one card naming both" for a landing that is also an in-place loss (Open item 5's answer).
   *Now:* the hook is in `state/` and cannot see which forms are open or read their records (the counts and the handed
   `closesAt` of F4 live in `ui/guard.ts`); and `DiscardWhich` has no shape for "the page's rows plus these". So G1-4
   **widens `DiscardWhich` by one shape carrying the step**, e.g. `{ step: { changes, dir }; page?: boolean }`, resolved in
   the `ui/guard.ts` asker **after** `formsAtRisk` (the in-place test needs each form's `count.record` and its row's
   handed `closesAt`, which a row filter does not see), the page's rows added where `page` is true; the card's `named` is
   then the answer's `forms`. G1-3's three shapes keep their meaning. This is G1-3's type: say so in the report.
4. **The control.** *Was:* "`ui/lastpress.ts lastPressed()`". *Now:* the asker reads `lastPressedOrOpener()` (G1-2a's,
   missed in Revision 2) — the Undo or Redo pressed. No Undo or Redo sits in a menu host: `DiscardCard.tsx MENU_HOSTS` is
   now `'.sqm-wrap, #drawer .drawer-panel'` (G1-3 added the ☰ panel for Logout); G1-4 adds no host.
5. **The marks G1-4 removes are four, not two.** *Was:* "`undo-wire.ts squadronRefusal` and `store.ts stepPage` (in the
   kept `STEP`)". *Now:* `undo-wire.ts` l.668 `closeOpen([], { asks: 'G1-4' })`; `store.ts stepPage` l.338 (the page
   offered: `view.setPage(p, { asks: 'G1-4' })`), l.344 (`STEP`'s opts) and l.345 (`view.setPage(p, { asks: 'G1-4' })`).
   Then `DiscardMark` (`state/guard.ts` l.31) loses `'G1-4'`, and its comments (`state/guard.ts` l.27,
   `testing/entry-checker.ts` l.83).

### B. Where G1-4 must now go through what G1-3 added

6. **The page check — a third hold, and `stepPage` must carry its pass.** G1-3 made `state/view.ts setPage(p, pass:
   PagePass)` (l.625) tell the test set-ups' checker on every real page change, before anything closes
   (`checkPageChange` → `testing/entry-checker.ts page`, l.95): a counted form a page change loses (`form.page`), open
   with neither the press's Discard nor a mark nor `app`, fails the test. So:
   - `stepPage` gains its opts (`stepPage(p: string, o: GuardOpts = {})`) and **both** of its page changes carry
     `passOf(o)` — l.338 (a same-squadron landing: his Discard for the page's rows) and l.345 (row 13); `STEP`'s opts
     become `{ ...k.opts, ...o }`. Never bare: R11 (c) (`msq-guard-rollcall.test.ts storeBarePageChanges`) fails a
     `view.setPage` in `store.ts` with no second argument. Never an `APP_MOVE`: the Undo is his press.
   - "The choke point holds on both roads" becomes **three holds**: the closing (row 21's hook; row 13's `landThrough`),
     the page check (`stepPage`'s two page changes), and R11's roll-call. A test per hold: Discard carried → passes; the
     answer dropped (planted) → fails.
7. **The answer must still be readable at `snap`, after the hook spends it.** `timeline.ts globalUndo` asks the hook
   (l.1219) and then calls `snap` (l.1220 → `snapView` → `stepPage`); Redo l.1254 / l.1255. F3 says the hook spends the
   answer as it lets the step through. *Now:* "spent" means it can let no other step through; its `forms` stay readable by
   `snapView` for the rest of the same call, which hands them to `stepPage(land.primary, { discard })`. Cleared in the
   body's `finally`, as F3. A test: a same-squadron landing, Discard → the page check passes (it fails if `snapView`
   finds the answer already cleared).
8. **Row 13's landing drops the answer (found on the way — G1-2a's line, not G1-3's).** *Was:* "the carried Discard must
   reach `STEP`'s opts … so the landing's `closeOpen` sees the answer". *Now:* `store.ts landThrough` (l.213) builds its
   own pass, `{ asks: kept.opts.asks ?? 'G1-2b' }` — `discard` never reaches `closeOpen`. With `'G1-4'` gone from `STEP`,
   the `'G1-2b'` default would let the choke point through **with the wrong mark, silently**. G1-4 changes that line to
   carry the answer — e.g. `kept.opts.discard ? passOf(kept.opts) : { asks: kept.opts.asks ?? 'G1-2b' }` — leaving the
   default for G1-2b to remove (its Revision 3 item 3). Its test asserts the pass the checker is told carries `discard`,
   not merely that nothing threw.
9. **F7's waited road carries G1-2b's mark today, not G1-4's.** *Was:* G1-3's report, roll-call row 21: "the Undo's
   landing after a save it waited for — must not — `'G1-4'`". *Now (the code):* `stepPage`'s waited road (l.341)
   calls the store's `setPage(p)` with no opts — the page offered by then → G1-3's `'undrawn'` tag (l.306); not offered →
   `ownFirst` → `view.setPage(p, { asks: 'G1-2b' })` (l.360) and `landThrough`'s `'G1-2b'`. No test pins row 21 (R11 (a)
   scans only outside `store.ts`). F7's fix stands, made exact: `setPage(p, { door: 'page', discard: forms ?? [] })` —
   the door named, so `pressDoor`'s `PRESSED` (another press of the same turn) cannot replace the opts; `discard` always
   present, so the road never wears `'undrawn'`. The coordinator corrects row 21 of G1-3's report.
10. **The roll-calls to re-point (none weakened, the ruling named):** R5's census entry `"stepPage(land.primary) !==
    'went'"` (`msq-guard-rollcall.test.ts` l.731) and its mutation test (l.835), and R11's row 16 (l.1089: `at` follows
    the new call; `now: 'G1-4'` → `'asks'`), `PressNow`'s `'G1-4'` and its comment (l.1067–1069);
    `msq-guard-discard.test.tsx` l.341 uses `'G1-4'` as its sample mark — re-point to `'undrawn'`; R11's planted string
    (l.1200) is a sample — re-point it so the "marks gone" scan finds no `'G1-4'` in `src/`.
11. **The silent close after the step (F6) has G1-3's precedent:** `ui/logout.ts closeUnchangedInput` closes a form by its
    own row's close, `guardRow(id)?.close?.()` (`ui/guard.ts` l.604, exported). The after-step close lives in `ui/` (the
    body in `ui/topstate.ts`), where `guardRow` is reachable — never from `state/undo-wire.ts`.

### C. Stale lines (find by name)

`store.ts`: `stepPage` l.336–347 (was 318–326 / 319), its waited road l.341 (F7's "l.322"), its page change l.345 (F8's
"l.324"), `landThrough` l.207–219 (was 195–207), `landOwn`'s Tracker question l.166 (was l.153), the page door `setPage`
l.298, `ownFirst` l.349. `undo-wire.ts`: the hook l.658–670, installed l.865 (was 864). `state/guard.ts`: `FormCount`
l.175 (was l.117), `WarSheet` l.171, `UNSAID` l.98 (was l.79). `ui/guard.ts`: `handedClose('userrow')` l.251 (was 243).
Unchanged: `snapView` l.296, `landingOf` l.172, `formsAtRisk` l.526, `offCaret` l.332–336, `timeline.ts` l.1219–1220 /
1254–1255.

### D. G1-2b not built — what that leaves open for G1-4

- **What G1-4 would take from G1-2b:** the removal of `landThrough`'s `'G1-2b'` default (G1-4 changes the same line,
  item 8, and leaves the default); `ownFirst`'s card (G1-2b's step 3a, before `view.setPage(p)` l.360), which F7's waited
  road reaches; the `'G1-2b'` value of `DiscardMark` (both remove a value from the same type line).
- **G1-4 can be built before G1-2b**, after G1-3 is joined (D3423 — never G1-2, G1-3 and G1-4 at once; G1-2b waits for
  card 145 anyway). Conditions: (a) item 8's line carries `discard` and keeps the default; (b) F7's "one card in all"
  test passes trivially until G1-2b puts a card in `ownFirst` — G1-4's report names it, and G1-2b's brief re-runs it once
  its card is in; it holds then only because `askDiscardAt` leaves out the rows `opts.discard` names (item 9's handed
  answer); (c) the overlaps are lines, not behaviour: `store.ts landThrough`, `state/guard.ts DiscardMark`,
  `ui/topstate.ts` (G1-4: the Undo body, F3; G1-2b: the bell's functions), `msq-guard-rollcall.test.ts` — whichever
  lands second brings the other in, as for `Sheet.tsx` (Revision 2 item 1, F2).

### E. Round three's cards 149 and 150 — what the brief treated as settled

- **Card 149 (where the card hangs at Redo, his iPhone's Undo, the board's Undo)** — the brief already holds these
  placements for him (Revision 2 item 4, "Waits" 3), and the hook is built for every press either way. Corrections:
  "Waits" 3's "drawn by a helper now" is done — round three 05, 06, 07, put as card 149 (recommended A, unanswered).
  Facts to build and test by (round three README, facts 4–5 and the measures): on his iPhone the card's left edge stops
  8px from the screen's edge, its pointer at Undo's middle (right edges together would run off); **the board's Undo
  cannot be pressed with the schedule's Input pop-up open** (its grey surround covers the board's bar), so F5's list for
  the board ("the Input window, the Calendar's forms") is **the Calendar's floating windows only**, and the one board case
  is row 21 (07: "Add a holiday" over the board, the card at layer 420 over it). Add the drawn Redo as a test: Bandit's
  role saved, undone, his row open with Sign-in and Role changed, Redo → the card from Redo naming "Bandit". If he answers
  B, only the placement changes.
- **Card 150 (the picked-days panel)** — **the brief treated it as settled; it is not.** Revision 2 item 1 (F2), item 5
  and "Waits" 2 make the case buildable on the coordinator's word for the two `Sheet.tsx` / `SelectSheet.tsx` lines.
  Card 150 puts it to him with B "leave it as today", unanswered. *Now:* the panel's case — the `WarSheet` mark, the
  hook's reading of it, its tests — is **held until he answers 150**, as well as the coordinator's word; under B, a test
  pins today's close and the hook reads no war sheet. Card 150 shows only F2's road (a): an Undo of a step of the war in
  view (08: LL on Cinch's 10 Dec). F2's road (b), a step of another leave war, closes the same panel, so his answer covers
  it — a reading, named in the report. The Required panel, if a press shows it closes, was put to him nowhere: back to
  the coordinator before it is built. The card's second line "Selected days" is the names table's (`'select-sheet'`);
  a posting panel reads "Post out: <who>" / "Post in: <who>" — test one of each.
- **Card 154, for the coordinator (not a brief fix):** under "Small points, as built" it tells him "After Discard at an
  Undo there is no second grey note" — G1-4 is not built. "Waits" 1 still owes the picture of the built thing at his
  look. "Waits" 4 (Discard at an Undo closes only the forms that Undo would close) is now told on card 154: kept unless he
  objects.

**Readings to name, added by this revision** (none is his rule): `DiscardWhich` widened by a shape carrying the step;
the answer's forms kept for `snap` after the hook spends it; `landThrough` carrying the answer with G1-2b's default kept;
the picked-days panel's other road covered by his answer to card 150.


## Revision 4 — re-read against G1-3b and G1-2b as built, and the second Fable check (chat 323, the night of 8 Dec 26) — this section wins over everything above

The check: `2026-12-08-msq-guard-g1-4b-brief-fable-check.md` beside this file — its re-read table S1–S13 and its
findings F1–F10. **Apply every correction S1–S13 and every fix F1–F10 exactly as it words it**, with the coordinator's
decisions below on top. Start from commit **d30586d60** (G1-1, G1-2a, G1-2b, G1-3, G1-3b built). Nothing else builds
beside you (his D3423); a drawing helper works in another copy and touches no code.

**His rulings since Revision 3:** his D3442 ("All 17 as written", 8 Dec 26) rules card 154 part 2's readings — among them
**9: Discard at an Undo closes only what that Undo would close** (built here), and **10: no second "nothing was saved" note
after Discard at an Undo — "Not built yet; you will see it with a picture first."** Card 150 is withdrawn: the Leave War's
picked-days panel is his rule (card 154 part 1, "So it will ask"), nothing of it held (S11, F1).

**The coordinator's decisions:**
1. **Reading 10 is NOT built tonight.** His own words put its picture before it. Today's grey note after the Undo stays
   as it is; a drawing helper draws the picture tonight for his morning look. Build so that dropping the note later is
   one small change (name the line in your report). Every test of "no grey note after Discard" is written as a `todo`
   naming D3442 reading 10.
2. **F1 — the one prop is granted:** `leavewar/ui/Sheet.tsx` takes `goesAt?: 'restore'` (its `MARK` entry and the
   probe's list), `WarSheet` gains it, `leavewar/ui/SelectSheet.tsx` passes it (the earlier coordinator decision: G1-4 may
   add one prop to `Sheet.tsx` / `SelectSheet.tsx`).
3. **F3 — the Events window's Undo:** press it first (in a test). If the panel survives under the window, the three lines
   in `leavewar/ui/EventsSheet.tsx` and the one condition in `Sheet.tsx`'s Tab trap are granted, as the check words them;
   the card there hangs under that Undo — covered by his rule (D3413 137 A: an Undo asks; D3364 122 B: at the control
   pressed), to be told to him with a picture in the morning. If the panel does not survive, pin that.
4. **F2 — saved data:** the after-step close never runs over `lwsheet` (Discard must never write the panel's words).
   This is the one place this build could write where today's does not: its test is required, red first.
5. **F7 — the seam's shape** exactly as F7 gives it; the full unit suite is **not** run here (GitHub's run on the join
   is the full check) — instead the guard files, every file the check names, and the Undo files by path filter
   (`src/undo/`, `src/state/undo-wire`, `src/ui/topbar-pair`, `*undo*`).
6. **Build in the four parts the check names, committing each once its tests are green** (a) the hook, the answer, the
   marks; (b) the in-place cases and the after-step close; (c) the Leave War's panel and the Events window; (d) the
   re-points, the browser file, the report — so a stop between parts leaves a state its tests describe.

**Size:** the check's 12–14 h.
