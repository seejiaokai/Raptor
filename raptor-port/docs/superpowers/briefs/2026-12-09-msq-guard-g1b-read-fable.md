# G1 "Discard what you typed?" — blind code read of the last steps (fresh Fable)

**What I read:** an exported copy of `93d221c4b` (folder `rc2`), blind. I saw no other reader's report, no handoff block was pasted into my context, and I opened nothing outside `rc2` and my scratch folder. I changed no file in `rc2` (its `git status` is empty after my runs).

**Verdict:** I found no road built tonight that saves typed work into the wrong squadron or the wrong man's record, and none where Discard or Keep editing writes the OIL record. I found **five places where typed work of two or more boxes still goes with nothing asked, or the card says or does the wrong thing** — three proven by tests I ran, two read from the code.

**Limits of this read — please weigh the negatives by them:**
- I read the whole patch for every non-test file, and in full: `ui/guard.ts`, `state/guard.ts`, `ui/discard.ts`, `ui/DiscardCard.tsx`, `ui/discard-names.ts`, `state/doorwait.ts`, `state/pick.ts`, `ui/logout.ts`, `leavewar/ui/sheetask.ts`, `sheetcount.ts`, most of `Sheet.tsx`, the page door in `state/store.ts`, the Undo's press in `state/undo-wire.ts`, the bell's entry in `state/belltap.ts`.
- I did **not** read every touched file whole. `UsersPanel.tsx` (3,199 lines), `InputWindow.tsx`, `OilTracker.tsx`, `Matrix.tsx`, `InputsPage.tsx` and `AdminPage.tsx` I read at the changed parts and the code they call, not end to end.
- The new test files I read by their titles and set-ups, and the re-pointed older tests line by line; I did not read every new test's body.
- No browser, no build, no whole suite. Three proof files run, one file at a time.

Proof tests (in `D:/raptor-work/325/reads2/fable-scratch/`): `g1b-fable-proof-oil.test.tsx` (4 passed), `g1b-fable-proof-presets.test.tsx` (3 passed), `g1b-fable-proof-defwin.test.tsx` (a probe, see scenario S1). Each proof asserts what the app does **today**, so it passes as proof of the fault; the fix turns the lines marked `TODAY` round. To run one: copy it to `rc2/raptor-port/src/__proof__/`, `npx vitest run src/__proof__/<file> --maxWorkers=2`, delete it.

---

## Findings, most harmful first

### F1 — OIL credit bar: pressing a name drops everything typed in the bar, nothing asked (PROVEN)
- **Where:** `leavewar/ui/OilTracker.tsx:974` (`<CreditForm key={selIds.join('|')} …>`), `:852` (a name's `onClick={() => toggle(p.id)}`), `:501` (the fold's test leaves out `[data-oilpick]`, so a press on a name is never asked about).
- **What a person loses:** on the OIL tracker he picks Cinch, types a reason and a "given by" (three boxes with the pick). He then presses a second man's name to add him. The bar is rebuilt for the two men: the reason, the amount, the date and the given-by are all back to empty, with no question. Pressing Cinch's own name again folds the bar the same way, the reason gone, no question — although his D3442 reading 7 says "picked with a reason typed asks".
- **Cause:** the bar's form is keyed by the list of men picked, so any change to the pick throws its typed state away; the one listener that asks deliberately stands aside for a press on a name.
- **Proof:** `g1b-fable-proof-oil.test.tsx`, both `F1` tests, pass.
- **Does it write OIL?** No. Nothing is credited; only typing is lost.
- **Fix, step by step:**
  1. In `OilTracker.tsx`, stop keying `CreditForm` by the men picked (remove `key={selIds.join('|')}`), so adding or removing a man keeps the amount, date, reason and given-by. `CreditForm` already takes `ids` as a prop and reads it at Save; check `defs`/`shownHalf` (an HO's half) still recompute from the new `ids` — they are derived per render, so they do.
  2. For the last picked man's own name pressed again (the press that empties the pick and so folds the bar): in the click listener (`:489`), treat a click on a `[data-oilpick]` cell whose row is the **only** one picked as a click that closes the bar — `barClose` true for that case — so with `barBoxes >= 2` it asks, the card under the name, as his D3492 card 160 A does for a row's own name on Admin.
  3. Tests: turn the two `F1` proofs round (reason kept after a second name; the card stands and the bar stays after his own name). Add the pin "picked alone, his name again: folds quietly".
- **His to decide (a reading nobody listed):** whether his own name pressed again on the credit bar asks, as an Admin row's does. Step 1 needs no ruling: it loses nothing and asks nothing.

### F2 — "Selected days" and the Required panel: a new drag replaces or closes the panel, two boxes lost, nothing asked (READ FROM THE CODE, not run)
- **Where:** `leavewar/ui/Matrix.tsx:3845` (a new drag across people's days: `setSel(s)`; the panel is keyed by the block at `:4505`, so it is rebuilt), `:3850` (a drag on an event line: `setSel(null)`), `:3854` (a drag on the Required rows: `setSel(null)`), and `:3845`/`:3850` again (`flyPickRef.current?.close()` closes the Required panel).
- **What a person loses:** "Selected days" open over empty days with a remark typed and AM picked (two boxes — the very case `msq-guard-discard-lw-grid.test.tsx` uses). He drags across other days. The panel is rebuilt for the new block, his remark and half gone, no question. The same panel closes silently at a drag over the Required rows or an event line; the Required panel with a figure and "from here on" set closes silently at a drag across people's days.
- **Cause:** tonight's asking was added for a plain click on a day (`Sheet.tsx`, the grid's click listener) and for ✕ and Escape. The grid's drag hands its new pick straight to the page, which replaces or drops the panel.
- **What the code makes "a tap outside" cover:** a plain click on one day, only. A drag that replaces the panel is his D642's rule ("a new drag replaces what the panel is acting on") and no ruling I opened says whether it asks. **His to decide**; until then it is a silent loss of two boxes, which D3349 says never happens.
- **Fix if he rules it asks:**
  1. In `Matrix.tsx`, wrap the three handlers (`onSelect`, `onEventSelect`, `onReqSelect`): before `setSel(…)` / `flyPickRef.current?.close()`, ask about the panel that would go — `askDiscardAt({}, ['lwsheet'])` is too wide (it names every open sheet), so hand the page a small asker from the panel itself: have `Sheet` expose its `leave` (for example through `MARK`, beside `close` and `count`) and call that with the drag's last day as the control.
  2. Discard: run the handler as today. Keep editing: drop the new pick, leave the panel as typed.
  3. Tests: two boxes typed, a drag to other days → the card, the panel as typed; one box → replaced quietly (pin).
- **Host to run, to see it:** on the Leave War as an admin, drag two empty days of one man, type a remark and press AM, then drag two other days.

### F3 — OIL award editor: after Discard, the name the drag just picked is un-picked (PROVEN, with the drag's swallow stood in)
- **Where:** `leavewar/ui/OilTracker.tsx:489–531` (the click listener on the document, capture, added when the editor opens) against `leavewar/ui/select.ts:513–529` (`swallowNextClick`, which a drag adds later on the same node).
- **What a person sees:** an award's editor open with two boxes changed. He drags across names to pick men for a credit. The drag picks them; the click the drag leaves behind is meant to be swallowed by the drag. But the tracker's listener was added first, so it hears that click first: it asks "Discard what you typed?" under the last name. He presses Discard; the editor closes and the held click is pressed again on that name (`:526`) — which un-picks the man the drag had just picked. Before tonight the drag's click closed the editor silently and pressed nothing.
- **Cause:** listeners on one node run in the order added; the Leave War grid's own listener was put on the grid's element for exactly this reason (`Sheet.tsx`, "below the document, so a drag's own trailing click … never reaches it"), the OIL tracker's was not.
- **Proof:** `g1b-fable-proof-oil.test.tsx`, test `F2`, passes: the swallow added after the tracker's listener still hears the click, the card stands, and after Discard the name reads not picked. The drag itself is stood in for by the keys and by a swallow written exactly as `select.ts` writes it — I did not drive the real gesture.
- **Fix, step by step:**
  1. Move the click listener at `OilTracker.tsx:531` from `document` to the tracker's own panel (`[data-testid="oil-sheet"]`, capture). Every click outside the panel already returns early at `:497` ("the window asks, once"), so nothing is lost; the document-level swallow then runs before it.
  2. Keep `pointerdown`/`pointerup` where they are (they only track where the press began).
  3. The date calendar is a layer on `<body>`: a click in it never reaches a listener on the panel. Check that the editor's click-away still stays put for it — it does, since a click that never arrives closes nothing.
  4. Tests: turn the `F2` proof round (no card for a swallowed click; the name stays picked).

### F4 — Event presets opened by itself: "‹" and "Done" close the window over two typed boxes, nothing asked (PROVEN)
- **Where:** `leavewar/ui/EventSheet.tsx:209–218` (`typesBack`), `:366` (the head's corner button, "‹"), `:440` ("Done").
- **What a person loses:** Leave War → Settings → Events… → Edit presets. He types a new preset's name and its short form (two boxes of the add row) and has not pressed ＋. Escape asks, a tap outside asks. The corner button "‹" — the only button in the head, where every other window has its ✕ — and "Done" close the window, both boxes gone, no question.
- **Cause:** the head ✕ of every Leave War window became the guarded close tonight; this one button was left out by name (`msq-guard-discard-lw.test.tsx:119`, "'Back' on the presets alone"). Opened from an event, "‹" only goes back to the event; opened by itself it closes the window, as a ✕ does.
- **Proof:** `g1b-fable-proof-presets.test.tsx`, three tests pass (Escape asks; "‹" and "Done" do not).
- **Reading nobody listed — his to decide:** is "‹" a ✕ (asks) and is "Done" a Cancel (never asks)? Opened from an event the same two buttons drop the add row's boxes and keep the event's draft (`g1-sheet-count-b.test.tsx:157`, "as today").
- **Fix if he rules "‹" asks:** at `EventSheet.tsx:366`, where `presets` is true, draw `<SheetX testid="types-back" label="Back" />` in place of the bare button (the frame then asks at two boxes and closes by the window's own close, which is `typesBack`); leave "Done" as his answer says. Update the roll-call test's exception.

### F5 — At the OIL tracker's own ✕, Escape or a tap outside, the credit bar is named "OIL tracker" (PROVEN)
- **Where:** `leavewar/ui/Sheet.tsx:556–562` (`leave` → `askSheet`, which names the window by its head) with `OilTracker.tsx` handing the frame one summed count.
- **What a person sees:** only the credit bar half typed (Cinch picked, a reason typed); he presses the tracker's ✕. The card's grey line reads "OIL tracker" — the name his D3442 reading 16 gives the award editor — not "OIL credits · Cinch" (reading 13). With both forms half typed it reads "OIL tracker" once, where a door's card (fixed tonight, item 6) reads "OIL tracker · OIL credits · Cinch".
- **Proof:** `g1b-fable-proof-oil.test.tsx`, test `F5`, passes.
- **Harm:** words only; nothing is lost or written. The two ways of asking about one window now name it differently.
- **Fix:** in `Sheet.tsx` `leave`, where `countRef.current?.parts` is given, build the card's forms from the parts that ask — each named by its `name` (`asGiven`) or, with none, by the head — the same rule `ui/guard.ts discardName` uses at a door; one helper for both.

---

## Scenarios I could not settle — for the host to run

- **S1 — "Default window" across a change of his own squadron that no door makes.** The editor is not rebuilt when his pages' squadron changes (`Shell.tsx:721` draws `<InputsPage />` with no key; Save writes `pageUnit('own')` — `InputsPage.tsx:74`). Every door now closes it (fix 9). His own move at midnight is not a door. For an ordinary admin the move makes him a member there, so Save is not offered. For a master admin moved by another master admin the editor would stand over the new squadron with the old draft, and Save would write it there. My probe could not make the move (the test world has one master admin: "Only a master admin can do that"); it only confirmed the editor and draft survive midnight when nothing moves. **Input to run:** two master admins; A opens Inputs → dates → Default window on 142 and changes both boxes; B saves A's move to 149 for tomorrow; pass midnight; press Save; read 142's and 149's setting. Expected: nothing written to 149. Disproof: 149 holds A's figures.
- **S2 — Keep editing after a search hid the row, on his iPhone.** `UsersPanel.tsx:2890–2902` puts the caret back in a step after the press ("desktop work, his D820"), not inside the press's own handler. His D3413 142 A says "on his iPhone the keyboard up". Whether an iPhone raises the keyboard for a focus given just after the handler is the phone's to show. **Run on his iPhone:** Admin → Users, open a row, change two boxes, type a search that hides it, press a page tab, Keep editing. Expected: row shown, caret in the box, keyboard up.

---

## What I checked and found nothing (explicit negatives)

1. **Wrong squadron / wrong man.** The pick re-checks his right to read after the card's wait and after a save's (`state/pick.ts:127`); the bell line's road re-runs its whole order after Discard, the right included (`state/belltap.ts` `enterForLine` step 1); the view switch re-checks too (`state/store.ts:1005`). "Default window" and the two clear forms are closed by every door's closing whether changed or not (`ui/guard.ts:432`, the handed closer), and the clear forms are rebuilt per squadron. The clear forms' closer only resets the form; neither answer clears anything.
2. **OIL record.** The editor's and the bar's card, Keep editing and Discard only close what is open; the click pressed again after Discard is the person's own click. No path through the new listener calls a write.
3. **Undo / Redo taken twice or not at all.** The answer is held for one synchronous re-run, matched to the step and its direction, and spent once (`state/undo-wire.ts:715–745`); forms the step closes are closed quietly only once the step is seen taken. I found no way to take it twice.
4. **"Not saved" (D2594) bypassed.** Every door still calls `refuse` before the card and again after anything that waited. The new in-place asks (another row, Escape, a name pressed again, the Calendar's swap, the Leave War's ✕) change no squadron and no page, so D2594 does not reach them.
5. **Logout half signed out.** Keep editing returns before anything is closed; Discard closes the named forms in the doors' closing mode, then the Tracker's question, then the session ends. No path ends the session with a card standing.
6. **Two cards for one press / a card left after its form went.** One card at a time (`ui/discard.ts`); the card drops itself when none of its forms is open, the person changes or the squadron in view moves. The Input window sets its own "Close it and lose them?" down the moment G1's card is up. The Leave War frame leaves Escape and Tab to any card on the page.
7. **A press while a card stands.** A pointer press off the card is Keep editing and presses nothing else (`AskCard.tsx useOffCard`); a door by the keys replaces the card; the Tracker's Ctrl+Z and Delete stand aside under any card; the Tracker's own Escape listener is on the way back up and never hears an Escape the card took. The app has no browser-back handling at all (no `popstate` or history code in `src`), so Back leaves the app as it always did — outside this job.
8. **Asking where it must not.** Cancel and Save go to each form's own close, never through the asker (Sheet's `leave` is wired only to ✕, tap outside, Escape and a grid day). One box closes quietly at every new ask I read. A slide of the OIL list folds nothing. Search and filter boxes are in no count.
9. **Head ✕ of the Leave War's windows.** Each old ✕'s handler equals its window's `onClose` (BidPicker and the closed note: `closeKeeping`; "Selected days": `closeKeeping`), so the guarded close closes exactly as the ✕ did. Every `SheetX` sits inside its `Sheet`.
10. **Admin → Users slots.** The row, Give access and "Add a person" are three separate slots; opening one never replaces another, so only same-slot swaps can lose typing, and those ask.
11. **Older tests re-pointed.** Thirteen older tests changed; each names its ruling (D3413, D3442, D3446, D3492, D2175 as the builder's change). None is loosened without one. The `throughBy` change in `msq-guard-doors.test.tsx` makes the test stricter (the card asserted before Discard).

---

## The open readings in the brief — my ruling on each

| Reading | Ruling |
|---|---|
| Discard then the Tracker's "Stay" at a pick or the view switch leaves the forms open; at Logout they are gone | **His to decide.** D3442 reading 11 rules Logout only. At a pick the forms close at the door's last step, after the Tracker's answer, so Stay closes nothing — consistent with "a Stay … has closed nothing" (D2825's order), but he has answered Discard. |
| Remarks compared untrimmed | **His to decide** — D3613 Q-B says "differs from what the form opened with"; a trailing space differs. Not contradicted. |
| A counter counts only the shape Save would write | **Supported** by D3613 Q-B (typed and put back does not count). |
| Help's Category kept after Send | **His to decide**; the code now says it is the builder's choice (`HelpPage.tsx`). |
| A throwing Undo judge counts as "closes" | **Supported** — asks rather than loses (D3349). |
| The range counted by what the window acts on | **Supported** by "one control is one box" (D3613). |
| "Every Monday": choosing "a date" then picking it is two boxes | **His to decide** — two controls, so two boxes by Q-B's letter, but one intention. |
| The kind carried in at "Other…" is not a box | **Supported** by D3613's "a box the app fills itself is not counted"; marked as the builder's choice in the code. |
| Escape's card from a ✕ hangs from the ✕ | **Supported** by D1626's row, which the code now says is the row's wording, not his words. |
| The question order at doors other than Logout | **His to decide** — D3413 rules Logout; the rest was told on his page. The code says so. |
| Comments that say "named … as R<n>" | **Not a rule:** they point to a report I may not open. They state no reading as his; fine as pointers, of no use to a reader without the report. |

**What the code makes each ruled word cover — readings nobody listed:**
- **"a tap outside"** — a plain click on one grid day, the scrim, the phone's shield. Not a drag that replaces the panel (F2).
- **"✕"** — every Leave War head ✕, but not the presets' "‹", which closes the window when opened by itself (F4).
- **"another row opened"** — Admin's rows and the Calendar's side form. Not another man's name on the OIL credit bar, which rebuilds its form (F1).
- **"the form named"** — at a door, by its own words; at the window's own ✕, by the window's head (F5).
- **"closes"** (the Undo) — a form whose record the step removes, or whose page judges it closed; a Leave War sheet only by its own mark. I found no form this leaves out.

---

## 4. The tests
- **Premise before the press:** the tests I read in full assert it (the Logout presets test: "the premise: Logout asks for the add row"; the grid and OIL tests assert the card and the form before each answer).
- **Weak spot:** `msq-guard-discard-lw-grid.test.tsx` drives a hand-made two-cell grid, not the Leave War's own. It proves the frame's listener, not that the real grid's drags and clicks reach it — which is how F2 got through. A test over the real page would have met it.
- **Answers given by `asked.answer(true)`**, not by pressing Discard, in four re-pointed tests (`msq-guard-g`, `msq-guard-open`, `msq-s2-d2826`, `msq-s2-rejudge5`): fine for what they pin, but they would pass with the Discard button dead.
- I did not run the existing suites; I ran only my three proof files.

## 5. Comments stating a reading as his rule
- `OilTracker.tsx:416` — "his D2175's rule, now the bar's too": D2175 is about the editor; carrying it to the bar is the builder's change (the test file says so, the code does not).
- `UsersPanel.tsx:2890` — "desktop work, his D820: a step after the press": D820 says who mostly uses a desk; it does not rule that Keep editing may skip the iPhone's keyboard, which D3413 142 A asks for. This is a reading, unmarked (see S2).
- The rest I read mark their readings ("the builder's choice", "as D1626's row words it, not his own words", "the coordinator's call").

---

## Tidiness note — filed, not fixed
- **Is each piece needed where it sits?** `ASK_CORNER`, `AT_CORNER` and `Corner` are written twice, word for word, in `UsersPanel.tsx` and `SquadronsPanel.tsx`; in `SquadronsPanel.tsx` they sit between two import lines. `standIn` (`sheetask.ts`) and the Tracker's own stand-in do the same job a third way.
- **Is it where a reader would look?** The rule "which name does the card give a form" now lives in three places — `ui/guard.ts discardName`, `sheetask.ts askSheet`, and inline in `OilTracker.tsx`'s listener — which is why F5 differs between them. `TRK_FORM_EL` (`ui/guard.ts`) and `WIN_EL` (`ui/trackerdiscard.ts`) are two tables of the same windows, now out of step (Export is in one).
- **Is any of it repeated?** The "held click pressed again after Discard, behind a `passing` flag" is written twice (`Sheet.tsx`, `OilTracker.tsx`). The "ask, then act only if still the one asked about" shape is written six times across `UsersPanel.tsx` and `SquadronsPanel.tsx`.
