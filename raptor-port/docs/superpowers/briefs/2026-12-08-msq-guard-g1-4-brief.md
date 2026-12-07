> **Status (chat 321, 8 Dec 26): DRAFT 1, its fresh Fable check beside it (`2026-12-08-msq-guard-g1-4-brief-fable-check.md`) NOT yet folded in — fold it before any build (his D3350). Its presses that were not drawn wait for his look (D1625, D3080).**

# Section 1 (the guard rail), step G1-4 — "Discard what you typed?" at Undo and Redo, inside the hook `state/undo-wire.ts squadronRefusal` (drafted 8 Dec 26)

**Status: DRAFT 1 — for a fresh Fable's check (his D3350).** Drafted for chat 321 by a fresh Opus planner, read-only,
from the committed code at `37a34bb05`; every file:line below was read there (`git show HEAD:<path>`). Nothing is built.

**You are a fresh Opus builder.** Build **G1-4**, red first: every new test seen failing on the old code before the code
changes. **Start only once G1-3 is joined** (his D3423: never G1-2, G1-3 and G1-4 at once; G1-5 may run beside you, in
its own copy, on Admin → Users and Squadrons — touch neither of its files). The coordinator names the commit. Commit only
where the coordinator says; push nothing; never `git stash`; never switch `main`. `raptor-port/node_modules` is a
junction: never delete through it, never `npm ci`. Report:
`raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-4-report.md`, given as your final reply.

## What to read first

- **G1-2's brief (its Revision 2 wins) and its Fable check whole** (`…/briefs/2026-12-08-msq-guard-g1-2-brief.md`,
  `…-g1-2-brief-fable-check.md` — F1–F12; **F4 is this step's own**: G1-2 lets the Undo's two roads through its choke
  point by a named mark, `{ asks: 'G1-4' }`, which you remove). G1-2a's, G1-2b's and G1-3's reports: the helper and its
  seam into `state/`, the carried answer's shape, `ui/lastcaret.ts`, look A, the choke point.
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
asks "Not saved" (`refuse`, l.666) and, for row 21, closes everything (`closeOpen`, l.667). Every other step returns null
at l.665 — **including the two G1-4 must now answer** (the plan: "the hook learns the two cases it answers nothing for
today — the same-squadron page landing and the in-place losses — from G1-1's record and page").

## The four cases, each with what closes the form

| Case | How the hook knows | Forms at risk | What closes them after Discard |
|---|---|---|---|
| **Row 21** — the squadron in view changes | `takesUnit` (l.661–662) | every counted form (all close: `closeOpen`) | `closeOpen()` in the hook, as KR-4 (l.667) — now with the carried Discard, so G1-2's choke point is met (the `'G1-4'` mark removed) |
| **Row 13** — the landing brings his own squadron back | `awayToLand` (l.664) | every counted form (the landing's `landThrough` → `closeOpen`, `store.ts` l.195–207) | the landing, after the step, as today — through `stepPage` (`store.ts` l.318–326) → `STEP` → `landOnOwnPage` → `landOwn` → `landThrough`; **the carried Discard must reach `STEP`'s opts** (today `stepPage(p)` takes no opts: l.320 builds its door with `pressDoor(undefined, undefined)`), so the landing's `closeOpen` sees the answer — the `'G1-4'` mark removed |
| **A page landing within one squadron** (new) | `landingOf(entry, dir)` (l.172) — `land.primary && CURPAGE !== land.primary && !land.also.includes(CURPAGE)` and `pageOffered(land.primary)`, **read exactly as `snapView` reads it** (l.296) | the forms a page change loses — `formsAtRisk([], row => !!row.form?.page)` (`ui/guard.ts` l.518; G1-3's `which`) | the page change itself in `snapView` → `stepPage` → `view.setPage` (`store.ts` l.319), as today; nothing else closed |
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

- **The card through G1-2a's seam** (the hook is in `state/`, the card and the engine in `ui/`) — `askDiscard({ forms,
  at })`, which counts and closes nothing (check F12): the hook hands the forms at risk (per case, above) and the control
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
