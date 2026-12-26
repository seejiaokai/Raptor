# [MSQ-PICK-GUARD] Step KR — the refusals dropped (his D2825, 27 Nov 26): the plan

**Section 1 (the guard rail), chat 204. A plan only.** Written by a fresh Opus planner from
`../briefs/2026-11-27-msq-s1-kr-plan-brief.md` on branch `claude/msq-s1-guard-6ae5e1` (K8c landed, `1e5dfd5ad`).
**Round 2 (this version):** the red team folded — Astra (`../briefs/2026-11-27-msq-s1-kr-redteam-astra.md`, 9 findings
plus 3 on the questions) and a fresh, blind Opus (`…-kr-redteam-opus.md`, 11), each claim checked against the code
first (§15, the ledger); chat 205's answers to §10; the coordinator's trimming (§11). **It stands on its own:** a builder
on the next account (D2824) needs this file, the files it names and `HANDOFF.md`'s block for this branch.

**How to read it.** Rulings by number. **"The planner's reading" marks this planner's call, never his rule** (lesson 32;
every one is in §13). Code read on this branch by `grep`/`sed`; line numbers are a guide.

**KR-1's first act: bring the batch branch in (after 205's U2) and read D2821, D2825, D2826 and D2827 whole** — their
rows are on the batch branch, not yet here; this plan's §0 paraphrases them (Opus 8). Anything that differs is fixed in
this plan before code.

---

## 0. What D2825 says, and what it sets aside

**D2825 (27 Nov 26, question 29):** the guard rail refuses nothing for an open window or work not saved. A pick of another
squadron, the switch to or from the member view, a bell line or a button bringing another squadron, and an Undo that
changes the squadron go through; what is open closes and anything half-typed is dropped, with no note — as within one
squadron (D2821). **Still standing:** "Not saved" stops them until Retry (D2594); the Tracker still asks about unsaved
chart edits; show-only windows close as before (D2596, D2597); Logic's and Quals' edit modes end (D2627 A4).

**Set aside by it (D90; what they leave behind is fixed in KR-8, D201):** the refusal half of D2403, D2996, D2595, D2598,
D2627 A6, A7, A8, A10, A11, A16, A18; D2654 E1 (the Calendar refusing while a form of it is half done) and E7 (the Undo of
"+ New squadron" refused); D2729 Q2 (words in "Add qualification" refuse); the words of D2729 Q3, Q4, D2741, D2813,
D2814; the refusal half of D2740. **D2654 E5** (a window held since midnight, then his pick: "the pick goes through and
gives it back") — **the pick goes through under both**; only what becomes of the window differs → question Q2 (§12);
meanwhile the later ruling decides it: the window closes (D90).
**Kept, unchanged:** D2627 A9 (a save in flight is waited for), A13 (the Retry note's words), A14, A15 (where the note
stands), A20 (the Tracker's question both ways); D2594; D2596, D2597, D2740's show-only half; A4; D2592 (Logout); D2621
and K9's doors; D2827 A (already built, B15). **A change he did not make asks nothing and closes nothing** — D2403's own
reading, pinned by the tests named A14 and A15 in `ui/msq-guard-open.test.tsx` (the tests, not his rulings of those
letters: Opus 8).
**K8b stays dropped (D2821); K8c stays; D2826 is chat 205's** (agreed 27 Nov), KR handing it only the add form's closer.

---

## 1. What he will see

With a window open or something half typed, a pick of another squadron, the switch to or from the member view, a bell
line or the lit bell's tap that brings another squadron, the OIL list's card that does, and an Undo that changes the
squadron **go through**: what was open closes, no note. **While "Not saved" shows, each is refused with the grey Retry
note** he has seen, nothing closed. The Tracker still asks about unsaved chart edits; "Edit chart layout", nothing
moved, closes at the member-view switch on his own squadron too (D2827 B). **The planner's reading, until his answer to
Q4:** a box or window that keeps its words when he leaves it today (a plan's name, a template's time, a calendar note, a
Leave War window's remarks) keeps them the same way, saved into its own squadron before the squadron changes — never
into the next one.

---

## 2. The design in one rule

**Keep the table; change what it is for.** `ui/guard.ts GUARD_ROWS` stays the one answer to "what is open" (the plan
§3.1's reason: one function over one table). Two things change:
- **The ask refuses for one row only, `unsaved`** (`saveRefused()`).
- **`closeShown()` becomes `closeOpen(skip?)`:** every open row is closed by its own way out, then the entry — at the same
  last step of every door where `closeShown()` runs today, so a Not-saved refusal, a Stay and a change he did not make
  still close nothing.

**The row kinds keep their names** (`window`, `row`, `closes`, `unsaved`, `no`) — no rename, so nothing in the doors or
the A-tests moves before its door is converted (Astra 10). A `window` or `row` row gains a `close`; R10 fails one without.
`dirty`, `holds` and `rowRefuses` go at the end (KR-5), when nothing reads them.

---

## 3. Every row that refuses today — its closer (brief item 1)

**One rule for what a closer keeps (the planner's reading, put to him as Q4):** each row is closed by **its own close as
he can press it today** — never a new discard path. Where that close **drops** (an Input window's Cancel, a form's
Cancel), the work is dropped. Where it **keeps** what is typed — a box that saves when left, a window whose close keeps its
words — it keeps them, **saved into its own squadron before the squadron changes** (§5 steps 6–7). That is "as within one
squadron" for both kinds, writes nothing new, and never writes into the next squadron. If he answers Q4 "drop those too",
each keeping close needs a dedicated abandon path (Q4's cost).
**A value a box refuses on leaving** (an invalid plan name, an invalid event preset) **is dropped silently at a door**: a
module flag `closingForDoor()` (in `state/guard.ts`, true only inside `closeOpen`) that those boxes read, so their warning
is not said and their "hold the sheet open" is skipped (Astra 5, Astra 6, Opus 1b).

| Row | Its close (today's path) | Module / handed | Lost | Kept, or already stored |
|---|---|---|---|---|
| `inputedit`, `inputdlg` | `setEscAsk(false); setInpEdit(null); notify()` — its Cancel (`InputWindow.tsx` ~l.563), never ✕'s question | module | the draft, people picked, any question sheet over it | files already picked sit in the documents drawer, as after its Cancel today |
| `inputsday` | `closePop()` — ✕ and Escape alike: it runs `showDay(null)` → `settlePick` → `cancelPick` → `finishNewNote([])`, so **a new note whose words passed to the people picker is written with no people** ("a new note keeps its words once", `InputsCal.tsx` ~l.287–292, ~452); a note box saves on blur (noted ~l.299–303) | handed | the picker's ticks, the delete question | **kept: the note's words, on 142**, as its ✕ keeps them (the planner's reading, Q4) |
| `inputsset`, `sansset` | `setInpSet(false)` / `setSansSet(false)` + `notify()` | module | the drafts | none stored before Save |
| `days`, `everywd`, `holiday`, `holimport` | `setDaysWin(null)` + `notify()` — the Calendar's ✕ (`DaysWindow.tsx` l.140), its forms unmounted with it | module | the month; the forms; the sheet read in | day-class presses stored at the press — stay. **A holiday kept waiting for a leave period** ("It is kept here, and saved by itself…") — new **or a change of a saved one** (`holidayChange` can answer `noperiod` too; the report's `'changed'` hides `waiting`: Astra 3) — **is not stored; dropped, as the Calendar's own ✕ drops it today** (Opus 7) → Q3. A draft leave period it made is stored — untouched |
| `oilday` | `setOilList(null)` + `notify()` — ✕ / Close, **never "Later"** (which writes a held sign-off) | module | the picks; a sign-off waiting on the list — nothing signed, as its Close | none |
| `dutytpl`, `wavetpl`, `daytpl` | `setTplEdit(false)` etc. | module | nothing | fields saved as made; **a time box mid-typing: kept** (its blur, §5 6a) |
| `drafts` | `setDraftsEdit(null)` and `setNm(null)` (its Escape) | module + handed | — | **a plan name half typed: kept** — its blur renames 142's plan, as leaving the box does (Astra 6, Opus 4: the plan's first version said "dropped"); an invalid one dropped silently (`closingForDoor`) |
| `cxdlg`, `sortall` | `setCxt(null)`; `cancelSortAll()` | module | the typed reason (the cancel never made) | reasons-list edits stored at once — stay |
| `medmove` | `setMedMove(null)` (writes nothing) | module | the waiting move or delete | none |
| `oilwait` | `setOilWait(null)` — the page change's silent drop, never `leaveOilWait()` (it raises a bar) | module | the waiting swap / add / move | none |
| `oilrevise` | `setOilConf(null)` | handed | the OIL answers picked | none |
| `qualsnew` | `setNewQual('')` (the box's only discard) | handed | the words | none (D2729 Q2 set aside) |
| `userrow`, `archrow`, `giveaccess`, `addperson` | **205's own silent closes, called with no argument: `closeRow()`, `Waiting`'s `closeGive()`, `shutAdd`** — each lets go, says nothing, writes nothing (205, 27 Nov) | handed — 205's file | the typing | none |
| `newsqn`, `sqnmove`, `placeedit` | each editor's `close` (`setOpen(null)`) | handed | the typing | none |
| `lwsheet` | **every open sheet's own close, in a loop** (§5 6c): close, commit, re-read the list, until it is empty | module (the seam's list) | what a sheet holds until its Save (a new bid's draft, Rename, Required figures, a manning row, a counter, New leave war, Open for bidding's run, the OIL tracker settings) | **kept, into 142's war before the war swaps:** the held bid's words (`closeKeeping`, `heldSave` on unmount), the closed note's and Selected days' words, and the unmount savers the first version missed — the day list's bid remarks (`DayList.tsx` l.81) and the leave-remarks box (`ReqWords.tsx` l.206) (Opus 1a). These are D1339's "keep the words" — Q4. A new bid's files: in the drawer, as its ✕ leaves them |
| `trk` | the bridge, each window's exported closer (`closeEdit`, `closeInfo`, `closeModal`, `closeOrd`, `closeCopy`, `closeFlexWin`, `closeShowAll`, `closeLullPicker`, `closeLullCopy` — all `export function` in `core.js`: Opus 11); **a `dlg` prompt and every queued one: the job ended first, then answered cancelled** (§5 3b) | module (via `role.js`) | the fields, the order list, copy picks, lull ticks, Show All's inline typing; an unfinished job's remaining questions | chart chunks a job already saved — kept, never rolled back |
| `trkask` | not closed — the question D2825 keeps (§5 step 4) | — | — | — |
| `unsaved` | **the one refusal** (D2594) | — | — | — |

**Admin's reports count while the row or form is OPEN, changed or not** (205's answer, 27 Nov; Astra 8, Opus 6): an
opened, unchanged Users row, Give access, "+ New squadron", a place's row — each closes silently at a door, so 205's
judge never raises its "…row changed while it was open…" note. **No refusal is added by this.**

The show-only rows (`sansday`, `lwday`, `lwshow`, `avail`, `chg`, `insights`, `trkinfo`, `trkpop`, `trkdown`, `trkfail`)
and the two modes (`lgedit`, `qedit`) close as built; the `'no'` rows and H13's boxes in no window (group B, D2636) are
untouched.

---

## 4. What stays a refusal; the code kept and removed (brief item 2)

**Stays:** `unsaved` alone (D2594). No other row refuses — no interim refusal for Q2 or Q3 (Opus 3).
**Kept:** `state/guard.ts refuse` / `refusalAt` / the say seam / `SAID`…`saidByGuard`; `pick.ts pickRefused` and the ☰
menu closing on a refused pick (A16's menu half — the planner's reading that it stays for Not saved); the page door's
`then`, `KEPT`, `PRESSED`, `STEP`, `ownPageRefused`, `ownSquadronRefused`; `undo-wire.ts squadronRefusal` (refuses only on
Not saved; its `closeShown()` → `closeOpen()`); `state/doorwait.ts` unchanged (not a refusal — A9, D2742); `whatIsOpen`
(what a door closes — tests, the checker, `closeOpen`); `GUARD_ENDINGS`; `ui/guardnote.ts`, `toastAt`, `placeNote`, the ✕
check, `noteAtFoot` (the Retry note still stands by the control, never over Retry or a window's ✕).
**Removed in KR-5, each after a grep of its readers:** `GuardRefusal.reason`'s `'window'`/`'row'`; `rowReachable`,
`rowRefuses`, `dirty`, `holds`; every lead but `retry`, `GUARD_UNDO_LEADS`, `guardUndoLead`, `ROW_NAMES`, every
`LEAD_NAMES` entry but `retry`; `calendarOver`, `trackerBehindInfo`, `usersOutOfSight`, `squadronsOutOfSight`,
`useGuardSection` and its two calls, `SAYS` / `workSay`; `ui/winorder.ts winAbove` if unread; the Tracker bridge's
`behind: 'info'` if unread; the reports that only fed `dirty`, `holds` or words (`inputsset`, `sansset`, `everywd`,
`holiday`, `holimport`).

---

## 5. The doors — one order (brief item 3)

1. **Is the press a change at all?** — as today.
2. **Not saved** → refused, the Retry note by the control (D2594, A13), nothing closed, nothing set (K6's rule).
3. **A save still going** → the doors' one wait (`doorwait.ts`, unchanged — A9), then from 1.
   **3b. A Tracker prompt that is not the switch question** (`dlg`, by the keys — its shade covers the bar): **its job
   ended, then it and every queued prompt answered cancelled** — so the question in step 4 can be drawn
   (`onBeforeTrackerSwitch.ask` opens with `if (dlg) return false`, a silent stop: Astra 7, Opus 2a). "Ended" is a
   navigation signal distinct from the prompt's own Cancel: the bridge bumps the serial the Tracker's jobs already read
   (`sessionSerial`, `core.js` l.~215; the import's `ended()` l.~7602, the export's `gone()` l.~7547) without the rest of
   `endSession()`, so an import whose "Skip this one" would go on to the next chart stops instead (Astra 2). The builder
   reads every `dlg` caller and pins that each stops after a cancelled answer once the serial moved. **The planner's
   reading:** a prompt is open work, gone even if he then answers Stay.
4. **The Tracker's question**, as today (A20; D2827 A). Stay → nothing more closed, nothing changed. **A question already
   standing** (a door by the keys while it is up): the new press waits until the old ask has fully settled — its
   `finally` included — then asks its own (chained on the old promise, so `switchAsking` is never cleared under the new
   question: Opus 2b). The old one is answered Stay. (The planner's reading.)
5. **After Save or Discard:** 1–3 again.
6. **`closeOpen(skip)`**, inside one call:
   - (a) **the focused box blurred** while the old squadron is still in view, `closingForDoor()` true, so a box that saves
     on leave saves into its own squadron and one that refuses its value drops it silently (Safari's buttons take no
     focus, so the press itself does not blur it);
   - (b) every open row's close, in `GUARD_ORDER`, the `skip` rows left out;
   - (c) **the Leave War loop:** each open sheet's close, the closing committed (`flushSync`, outside a render) so the sheet
     unmounts at once and its unmount saves run against 142's war, the list re-read, until it is empty; **the list stays
     honest — a sheet leaves it only at its unmount** (Opus 1). A loop that makes no progress is a fault (its test fails);
     the door then does not enter;
   - (d) **committed before the entry:** straight after `closeOpen()`, `whatIsOpen()` is null and `holdNow()` is `'none'`
     — proved per door by its test; the means (`flushSync`, a module flag) the builder's.
7. **A save the closing started** (6a's blur, a keeping close, Logic's `flushRuleApply`) → the same wait (A9: a save in
   flight is waited for). Not saved → refused with the Retry note, the squadron unchanged; what closed stays closed, its
   words in the Retry. **A press meanwhile drops the wait** (as built): he stays on 142, things closed, the press not
   made, nothing said — stated and tested (Opus 11).
8. **The entry**, as built.

| Door | Where | Note |
|---|---|---|
| the pick (bar, ☰) | `state/pick.ts pickFrom`, `afterAsk`, `enterPicked` | `enterSquadron(u, holdNow() === 'war', true)` kept as a belt |
| the view switch, both ways | `store.ts switchFrom`, `afterSwitchAsk`, `enterRoleView` | + D2827 B (KR-6); the chip's `skip` = "left open" (no press reaches it, B16) |
| a bell line, the lit bell, **the bell's OIL tap** (`topstate.ts bellTap`, its `oilHit` branch — Opus 10) | `belltap.ts enterForLine`, `openBellRequest`; `topstate.ts openNotice` | `closeShown()` → 6–7 |
| the page door, `ownSquadronFirst`, the landing's second ask | `store.ts landOwn`, `landAfterAsk`, `ownFirst` | 6–7 inside the landing |
| the OIL list's card | `OilDayList.tsx openInput` (`skip: ['oilday']`) | the list stays open; it re-keys to the squadron entered (its picks reset) — as today, asserted (Opus 11) |
| an Undo / Redo — row 21, row 13 | `undo-wire.ts squadronRefusal` (K8c's place), `store.ts stepPage` → `landOwn` | **row 21's hook is synchronous** (`undo/timeline.ts` asks it inside `globalUndo`; KR leaves that file alone, agreed with 205): it runs 2, 6 and the step, **not 3, 3b, 4 or 7** — the same as K8 today. What that leaves is named in §14 risk 7 and filed for group B's Undo (D2636). Row 13 runs the full order through the landing |

**Where K10's root meets KR.** KR closes the Input window at every door, so a window open across a pick is gone; the
root still answers a window **held** since midnight (closed at his next pick, Q2), a bell line or the Medical tab opening
another squadron's input (questions 30, 31), and Undo or Redo across squadrons (Build 3). KR changes no line of the root's
patch; whichever lands second re-runs its tests on the other.

---

## 6. The bands (brief item 4)

- **The held Input window** ("This change could not be saved.", D2243 Q7) and **the war under a held window** — unchanged
  at his own move at midnight (a change he did not make). At his next press the window closes (D2825; Q2).
- **The pick's band** (D2323) and **the member view's band** (D2389) with the window's chip — no press reaches them after
  KR (since K4 and K5 for the second). Dead code, **removed with Build 2's refresh card (D2405)**, as the plan §1 item 1
  says — the planner's call not to widen KR (§13). Q2's other answer does not revive the pick's band: a window given
  back on 142 is closed by his next pick of any other squadron (Opus 3).

---

## 7. K3's note, K7's checker, Part A's table (brief item 5)

- **The note — kept for "Not saved" only** (§4). Three Retry notes have no ending of his — the OIL card, a Redo, a press
  naming no door — and stay silent as built until Q1.
- **The checker — re-pointed, and moved early (KR-2, Astra 9, Opus 10):** its first check, at the moment of an entry by
  his press (`enterSquadron` with `byPick`, `switchRoleInForce`), asks `whatIsOpen(skip)` instead of the guard's refusal:
  **the old work must be closed before the entry** — a window the press opens *after* the entry (a bell line's Input
  window, a holiday line's OIL list) is not yet open then, so it is never counted, and no window family is exempted. Its
  second check (nothing opens behind a refusal) stays for Not saved. The allow-list (`rawOnPurpose`, `rawEnter`,
  `rawRole`, `switchRoleViewRaw`) stays. From KR-2 to KR-4 it applies to the doors already converted.
- **The table — kept.** **One hook, `useGuardOpen(id, open, close)`**, replaces `useGuardWork` and `useGuardCloses`: it
  counts the row while open and keeps its latest closer. `say` goes with the words.

---

## 8. The tests (brief item 6)

### 8.1 New, each seen failing first — `src/ui/msq-guard-drops.test.tsx` (jsdom, `withThird()`)
Doors: the pick (bar, ☰); the switch both ways (badge, ☰); a bell line; the lit bell (an access request); **the bell's OIL
tap**; his SANS reminder; a holiday's line; the page door; the OIL list's card; the Undo of "+ New squadron" with 151
picked; row 13's landing.
- **D1 — work open, the press, the change goes through, the work gone, no note** — by family: the Input window with words;
  a Users row changed **and one opened unchanged**; Give access; "Add a person"; "+ New squadron" blank and typed; the
  Calendar with a holiday typed **and one kept waiting (new, and a changed saved one: the saved record unchanged)**; a
  settings window changed; Quals' words; the OIL question from a list row; the OIL list with picks; a Leave War sheet held
  until Save (Rename); a Tracker window (✎ Edit details typed) **and one behind the phone's Flow chart tab (a lull pop-up
  holding its first day)**; the board's cancel-reason box. Each: moved; `whatIsOpen()` null; nothing of it stored on
  either squadron; no toast.
- **D2 — Not saved still refuses, nothing closed** — each door, a window with words open: the Retry note (its words from
  the table), the window still open, nothing changed; Retry lands, the press again: through.
- **D3 — what keeps, keeps, in its own squadron** (the interim of Q4): a template time focused ("0730") → 142's template;
  a plan name half typed → 142's plan renamed; an invalid plan name → dropped, no warning; the Inputs day's new note in
  the picker → written on 142 with no people, 149 untouched; the held bid's remarks, the day list's bid remarks, the
  leave-remarks box — each on 142's war, 149's untouched (a Plan holder whose war follows the pick); Logic's "13h" just
  typed, a bell line → 142 13h, 149 12h.
- **D4 — never held, never swapped under a sheet:** a Plan holder with an ordinary sheet open picks 149: the sheets
  actually mounted are none, `holdNow()` `'none'`, no held band at any moment; **the event presets sheet with an invalid
  preset focused, and with the presets list open:** closed, the war not swapped under it.
- **D5 — a save the closing started fails** → refused, the Retry note, 142 in view, the window closed; **a press during
  that wait** → nothing made, nothing said.
- **D6 — the Tracker:** chart moves unsaved and an "Add event" prompt up, the pick by the keys / the switch both ways:
  the prompt gone, the question drawn and `trackerAsking()` true; Stay → nothing more closed. **An import of three charts
  stopped at the second's question by a pick:** the first stays saved, the third is not imported, no further question.
  **A question standing, a door by the keys:** the new question drawn over the page, `trackerAsking()` true.
- **D7 — the skip:** the OIL card bringing 142: the list open, re-keyed to 142; a second window beside it closed.
- **D8 — row 13 and a Redo:** an Undo landing that brings his own squadron with Logic's value typed: the value on its
  squadron, and the Redo of that Undo still offered.
- **R10** (`msq-guard-rollcall.test.ts`): every `window`, `row` and `closes` row has a closer.

### 8.2 The existing files — each change traced to D2825
An assertion "refused for a window, a row, a form" → **re-pointed** ("goes through, closed, no note"), renamed; Not saved
stays word for word; words of a removed lead → **deleted** (D2825; question 27 moot); a pin of a change he did not make
stays. **Each door step maps every line of KR-1's census to re-pointed / deleted / stays — none unmapped.**

| File | Change |
|---|---|
| `msq-guard-doors` (pick) | B1/B2, B4, B11, B16, B30, B12/B13 (→ "a window and a failed save: Retry note, window open") re-pointed; B3, B4b, the beat, B10, B19, B20, B21 stay |
| `msq-guard-doors-switch` | B5, B11, B12/B13, B16, B30 re-pointed; B4b, B10, B14, B15, B19, B20, B21, P11, row 5 stay |
| `msq-guard-doors-bell` | B6, B6b, B6c, B7, B8, B9, B11, B12/B13, B23, B25–B29, F2b, K7c re-pointed; B7b's entry, B10, B4b, B17, B20, B22 stay |
| `msq-guard-doors-undo` | B24, B23 re-pointed; K8c stays and gains typed work; the card's note block stays silent until Q1 |
| `msq-guard-g` | G1's two refusal clauses re-pointed (the mode ended; the Quals words gone, 149's box empty); the rest stays |
| `msq-guard-note` | every lead's words but Retry's deleted; the place tests re-pointed to the Retry note |
| `msq-guard-open` | A2 → "every row a door closes is seen, with its closer"; A6 + closer, opened-unchanged now counted; A7 → closed wherever it stands; **A12 (the OIL question from a list row) → closed by `setOilConf(null)`, nothing written**; A16 (E1) → the Calendar and its forms close regardless; **A17 → seen while it holds words, emptied at the door**; **A13 → a window behind the Flow chart tab is closed at the door** (re-pointed, not deleted: Opus 9); A4 → closing order; A3, A5, A8, A9, A11, A14, A15 stay |
| `msq-guard-rollcall` | R8 widened; R10 new; R1, R3–R6, R9 stay (R5 re-read for `closeOpen`) |
| `msq-guard-input-sqn`, `msq-guard-drawn-*` / `test-support/msq-guard-a10.ts` | the few refusal lines re-pointed; the rest stays |
| `msq-guard-asis` and the K0 census files (`msq-night-memberview`, `msq-bell-input-ask`, `msq-bell-recheck-after-ask`, `state/msq-trk-cover`, `msq-pick-windows`, `msq-trk-follows-pick`, `msq-trk-pick-ask`, `msq-night-press-held`) | stay — they make a no-press state by the raw entry or switch; any press-refused line re-pointed, named |
| the other files that name the guard (KR-1's census) | each guard-refusal line re-pointed in the door step that turns it red, named |
| **205's:** `msq-s2-rejudge3` (~l.202, ~301), `msq-s2-rejudge4` (~l.1056), `msq-s2-row` (~l.374) | re-pointed by KR in the door step that turns them red, named in its report (205, 27 Nov); `rejudge5`/`rejudge6`'s `workOn` lines — §10 |

### 8.3 Browser tests (K12's, not yet written) — the list KR-8 hands K12
Out: every lead's place at the eight sizes, the Calendar notes rising, the Tracker-tab note. In: the Retry note's place
(under the picker, the badge, the line, the bell, Undo; at the foot on a phone and from ☰; under the band, never over
Retry); a pick on a phone with the Input window open — closed, the fades after the ☰ menu closes (K11); **a template
time box focused in a WebKit browser** (buttons take no focus) — saved on 142; **the focus order of the plan-name box**
(Astra 6); a Leave War sheet closing with no held band drawn.

---

## 9. K5b (brief item 7)

- **D2826 — 205's** (the split, 27 Nov). KR gives it `shutAdd` as the add form's closer; nothing else.
- **D2827 B — KR-6:** in `enterRoleView`, where the switch does not move his pages, the Tracker leaves "Edit chart layout"
  with nothing moved (a new `trackerEndArrange()` in `role.js`; `core.js` running what "Done editing chart" runs when
  nothing is unsaved). With moves unsaved the question asks first (A20). **Both ways — the planner's reading.** Tests
  first beside B14: at home, the editor open, nothing moved, the badge → member view, closed; back → closed; a move
  unsaved → the question, Discard → switched, closed; Stay → as it was. Its own code read (Astra 10).
- **D2827 A** — nothing to build (B15).

---

## 10. Chat 205 — file by file (brief item 8); **205 answered both yes, 27 Nov**

- **`ui/UsersPanel.tsx`** — KR changes only the guard lines: the `userrow` / `archrow` reports in `useRowReports`, the
  `giveaccess` and `addperson` reports become `useGuardOpen(id, opened, close)` with **`closeRow()`, `closeGive()`,
  `shutAdd`, called with no argument**; `useGuardSection('users', …)` removed. Each close is silent and writes nothing.
- **Open, not changed:** an opened unchanged row and an open unchanged Give access count as open for the close (205's
  answer; no refusal is added). **One thing left to settle with 205 in KR-1:** whether anything of 205's still reads
  `workOn`'s old meaning ("changed") — its `rejudge5`/`rejudge6` lines assert "opened, nothing picked → false". If nothing
  but those tests reads it, the lines are re-pointed to "open" with 205's word; if its judge reads it, a separate "changed"
  count stays for 205 alone.
- **205's tests:** KR re-points `msq-s2-rejudge3`, `rejudge4`, `msq-s2-row`'s refused-pick and refused-switch lines in
  the door step that turns them red, named in that step's report (205's answer; Astra 8).
- **`state/undo-wire.ts`** — `squadronRefusal`'s one call renamed; none of U2's grant / `stuck` chain. **`undo/timeline.ts`
  — untouched.** **`ui/topstate.ts`** — nothing beyond K6's lines. **`ui/SquadronsPanel.tsx`** (the core's lines) — the
  three reports → `useGuardOpen` with each editor's `close`; `useGuardSection('squadrons')` removed.
- **Order:** U2 first; KR-1 brings the batch branch in after it. Send 205 this section and §11's file list when the plan
  is approved.

---

## 11. Order and size — trimmed (brief item 9; the coordinator's ask)

**Each sub-step: one Opus builder from a written brief, tests first and seen failing (a patch file, never `git stash`),
a report file; the orchestrator reads the diff, re-runs the touched files, commits, pushes, tells the coordinator.**
**One merge boundary: the coordinator merges KR into the batch branch only after KR-4** — no door half converted
reaches it; KR-5 on merge as they land.

| # | Sub-step | Main files | Size |
|---|---|---|---|
| **KR-1** | **Bring the batch in (after U2); re-read D2821, D2825–D2827 whole; the census of refusal lines. Every closer, no door calling it:** the `close` on every `window`/`row` row; `useGuardOpen` and every report handing its closer (InputsCal, InputsPage, QualsPage, DraftsModal, SquadronsPanel, UsersPanel's guard lines — 205's three closes); `closingForDoor()` and the two boxes that read it (Drafts' name, the event presets); the Leave War loop closer (`closeWarAll`, the list honest); the Tracker bridge's closers and the job-ending serial (`core.js` one registration; `role.js`). Tests: R10; each closer alone shuts its row, writes nothing it does not write today; the Tracker smoke under the checks lock | `ui/guard.ts`, `state/guard.ts`, the report files, `leavewar/ui/Sheet.tsx`, `EventSheet.tsx`, `tracker/app/core.js`, `tracker/role.js` | 6 h |
| **KR-2** | **The closing step and its checks:** `closeOpen(skip)` (6a–6d); the Tracker prompt and the standing question (3b, 4); the save-after-close wait (one helper beside `doorwait.ts`, never a second wait); `guardAsk` refusing only `unsaved` for the doors in `NO_BLOCK_DOORS` (empty here); **the checker re-pointed** (§7) for those doors | `ui/guard.ts`, `state/guard.ts`, `state/doorwait.ts`, `src/testing/entry-checker.ts` | 3.5 h |
| **KR-3** | **The pick and the view switch converted** (both join `NO_BLOCK_DOORS`); D1–D7 for them red first; `msq-guard-doors`, `-switch`, G1, G2, the census lines and 205's lines re-pointed | `state/pick.ts`, `state/store.ts` | 5 h |
| **KR-4** | **The bell (line, lit bell, OIL tap, SANS reminder, holiday line), the page door, the card, the Undo and Redo converted; `NO_BLOCK_DOORS` removed**; D1–D8 for them; `-bell`, `-undo`, `-input-sqn` re-pointed; **the full unit suite under the lock** | `belltap.ts`, `store.ts`, `topstate.ts` (comments), `undo-wire.ts` (one line) | 6 h |
| **KR-5** | **What is now unused comes out** (§4's list); `msq-guard-note` cut to the Retry note; `npm run build` under the lock | `ui/guard.ts`, `guardnote.ts`, `winorder.ts`, `tracker/*`, the reports' files | 2.5 h |
| **KR-6** | **D2827 B** (§9), its own read; the Tracker smoke under the lock | `store.ts`, `tracker/role.js`, `core.js` | 1.5 h |
| **KR-7** | **Q1's endings** — only if he says "say it" (drawn first, D1625) | `ui/guard.ts`, `guardnote.ts` | 1 h — waits on Q1 |
| **KR-8** | **The records**, one docs commit: the plan's §21.1 gains a "KR (D2825)" block winning over §1, §3.1–§3.2's counts, §4.1's "Refused?" column, §4.2, §4.6, each with a pointer (D201); §21.1's table (K3–K8 "refusals out by KR", K8b struck, K5b split); `docs/file-map.md` (the new test file and K12's owed lines: `guardnote.ts`, `test-support/msq-guard-testkit.ts`, `testing/entry-checker.ts`, `test-support/raw-entry.ts`, `state/inputsqn.ts`, `state/doorwait.ts`); `docs/feature-impact.md` (the limit: a form whose typing lives only in its component and never reports is closed by no door — the checker's catch); `OUTSTANDING.md` (`[MSQ-PICK-GUARD]`; group B's Undo item gains §14 risk 7); K12's list (§8.3); `HANDOFF.md`; `npm run docsize` | docs | 1 h |

**New total: 8 sub-steps, about 26.5 hours (25.5 without Q1) — was 15 and 37.**
**What was cut, and why it is safe to cut:**
- **Dropped:** the `'held'` interim refusals for Q2 and Q3 and their step (both rulings let the pick through — Opus 3;
  the Calendar's own ✕ already drops the waiting holiday — Opus 7); the row-kind rename (no safety in a name — Astra 10);
  the separate census step (folded into KR-1); the separate checker step (folded into KR-2, earlier and better); the
  separate K12-list step (folded into the records).
- **Merged:** the module closers, the component closers, the Leave War and the Tracker closers → KR-1 (none changes
  behaviour); the four door steps → two (KR-3, KR-4), keeping the door-by-door switch so no step is half done.
- **Shrunk:** the Tracker closers already exist (Opus 11); the records step.
- **Kept, every one a guard against lost or misplaced data:** Not saved first at every door; the blur while the old
  squadron is in view; the Leave War loop with the honest list (no swap under a sheet, its unmount saves into its own war);
  the Tracker job ending before its prompts are answered; the save-after-close wait; the checker at the entry; R10; D3 and
  D4.

**Checks:** a step's own files without the lock; `npm run build`, the full suite (KR-4), the Tracker smoke (KR-1, KR-6)
under the checks lock, released at once — a held lock is NOT RUN, never a wait in a loop; `npm run lint:changed` each
step (one finding, 205's). **Reads:** after KR-4, Astra and a fresh, blind Opus on the code; the walk's scenarios by
Astra and a fresh, blind Opus (the Fable seat — reads owed, D2819); KR-6 its own read; the batch's FULL check at the end.

---

## 12. Questions for him — four cards (D2439)

**ANSWERED — his "Yes as recommended" to questions 31–34 (27 Nov 26, the coordinator's record on the batch `f808642e7`, D2835–D2838): **31 (D2835)** — a bell line about an OPEN request of a man who has moved opens under his new squadron, brought into view first; a request closed before the move stays with the old squadron; the looks for someone who only views, and for an old squadron's admin only, are drawn for him first. **32 (D2836, KR-Q2)** — a window held since his midnight move closes at a pick. **33 (D2837, KR-Q3)** — a holiday waiting for a leave period is dropped at a switch, and its form says "kept only while this window stays open" (new words: Opus drafts, a fresh Fable reads, drawn first — D2441, D1625). **34 (D2838, KR-Q4)** — a box with no Save button is saved into its own squadron first, then the switch goes through in the same press; if that save fails, the switch is stopped ("Not saved", D2594). KR-Q1 held (`[KR-Q1-HELD]`). Where a line below differs, these answers win; KR-1's builder folds them into §3–§5 and §8 (D2836 removes Q2's case, D2837 adds the form's words and its drop, D2838 makes the save-then-switch with its failure stop part of KR-2's closing step; D2835 is the bell door's, KR-4, with K10's root under D2834).** **Settled 28 Nov (chat A211): D2835's bell squadron — which squadron a bell line about a moved man's open record enters — is K10-c's (`docs/superpowers/plans/2026-11-28-msq-s1-k10-root-plan.md` §3.2, §8); KR-4 only converts the bell door's order (close, no refusal) and changes no squadron it enters.** **D2837's words are settled and built (his D2900, 28 Nov 26, chat A211): the waiting holiday's line reads "It is kept only while this window stays open, and saved by itself as soon as a leave period covers it." (`ui/HolidaysPanel.tsx`, pinned by `holidayspanel.test.tsx`); KR-4 still owes the test that the form stays open when its "Add a leave period for …" button changes page.**

**Q1 — Words for three rare presses while a save has failed.**
*Situation:* rare, any admin. A save of his has not gone through — the "Not saved" band with Retry is up — and, before
pressing Retry, he taps a card on the OIL list that would bring another squadron, presses Redo where it would change the
squadron, or presses another button that brings his own squadron back. The press is stopped (that is already his
D2594); today nothing is said. *Choices:* (A) say the Retry note as every other press does: "Blocked: press Retry to save
your changes, then press the card again." · "…then press Redo again." · "…then try again." (words read by a fresh
Fable, drawn on the real app first); (B) leave it silent. *Recommended:* A — one rule everywhere, at no risk.

**Q2 — A window held since his move at midnight, then his own pick of that window's squadron.**
*Situation:* rare — Saber, a master admin moving from 142 to 149, has an Input window open with words when midnight comes;
the app holds it ("This change could not be saved.", Close), his words visible so he can copy them (D2243). In the
morning he picks 142, the window's own squadron. (Picking any other squadron closes it — both rulings agree the pick goes
through, and nothing keeps a 142 window open over 150.) *Choices:* (A) it closes like every other window, the words gone
(D2825, the later ruling — built meanwhile); (B) it is given back live on 142, his words there to edit, as D2654 E5 said.
*Recommended:* A — the pick is his own act, he has had the words in sight since midnight, and B keeps one exception and
its band alive. *Cost of B:* about 1.5 hours.

**Q3 — A holiday the Calendar says it is keeping, then a pick.**
*Situation:* rare, an admin adding a holiday (or changing a saved one's dates) into a year with no leave period yet; the
Calendar says "It is kept here, and saved by itself as soon as a leave period covers it." Before making the leave period
he picks another squadron or presses a bell line that brings one. Nothing of it is saved yet — only the open form holds
it — and **the Calendar's own ✕ drops it silently today.** *Choices:* (A) dropped, as the ✕ drops it — built meanwhile;
(B) the press stops with the note he has seen, "Blocked: cancel the new holiday, or create its leave period, then pick
149." (a new exception to D2825: a missing leave period, not a failed save — Retry would not fix it); (C) B, and the ✕
asks too (new on screen, drawn first); (D) the waiting holiday kept apart from the form, so it survives any close (a
bigger build). *Recommended:* A — no new note, as he asked; the promise already holds only while the Calendar stays open.

**Q4 — Words that keep themselves when he leaves a box or closes a window.**
*Situation:* any admin, now and then: he is typing in a box that saves itself when left — a plan's name, a template's
time, a calendar note — or in a Leave War window whose close keeps his words (a held bid's remarks, Selected days' words,
the closed note; his D1339's "keep the words"), and, without leaving it, picks another squadron or switches view.
*Choices:* (A) kept — saved into its own squadron (142) before the squadron changes, exactly as leaving the box or closing
the window keeps it today; never into the next squadron; a value the box itself would refuse is dropped silently —
built meanwhile; (B) dropped, as D2825's "half-typed work is dropped" reads literally — each of those boxes and windows
then needs a new "discard" way out, and remarks he typed over saved bids would be lost. *Recommended:* A — "as within one
squadron", nothing lost, nothing in the wrong squadron, no new code. *Cost of B:* about 5 hours, and a wider walk.

---

## 13. The planner's readings (none is his rule)

R1 a row closes by its own close as he can press it today; what that close keeps, it keeps (Q4) · R2 a value a box
refuses on leaving is dropped silently at a door (`closingForDoor`) · R3 a change waiting behind its own question (the OIL
question, the medical question, a sign-off behind the OIL list) is open work, dropped as its Close drops it · R4 a Tracker
prompt is open work, gone even if he then answers the chart question Stay · R5 a door pressed while the Tracker's
question stands waits for the old ask to settle, the old one answered Stay · R6 the save-after-close wait follows A9 for
the save the closing starts · R7 the ☰ menu still closes on a refused (Not saved) pick · R8 the pick's and member view's
bands and the chip are left for Build 2's removal (D2405) · R9 D2827 B both ways · R10 the OIL list stays open when its
own card goes through (`skip`) · R11 the checker re-pointed, not deleted.

---

## 14. The risks, each with its answer (brief item 10)

1. **Data lost that was not half-typed.** §3's last column row by row; stored records (a draft leave period, day-class
   presses, saved-as-made fields, saved chart chunks) never touched; D1 asserts nothing stored was removed; what keeps
   itself is kept (Q4), not lost.
2. **Data written into the next squadron** — a blur-save, an unmount save, a sheet's keeping close or a closer's state
   landing after the entry. §5 6a–6d: blur first, the Leave War loop with the honest list, the closing committed before
   the entry, proved per door; D3, D4; the WebKit case in K12's list.
3. **A war swapped under a sheet that did not close** (the event presets' hold). `closingForDoor` skips the hold; the
   loop runs until the list is empty; D4.
4. **A Tracker job running on after its prompt was answered.** The job-ending serial before the answers; every `dlg`
   caller pinned; D6's import case.
5. **The carry fault back** — a door that forgets `closeOpen()`, or a form whose typing lives only in its component and
   never reports. The checker at the entry (from KR-2); R10; R3's census of frames; the limit written in
   `feature-impact.md`.
6. **Not saved weakened.** Steps 2 and 5 before any closing; D2 at every door; D5.
7. **The Undo of "+ New squadron" with 151 picked (row 21) runs no wait, no Tracker question, no save-after-close wait**
   — its hook is synchronous and `undo/timeline.ts` is left alone. **What it can cost, checked:** a value the closing writes
   (Logic's, a blur-save) goes to 151, its own squadron, never 142 (K8c's order); if that save then fails, "Not saved"
   shows on 142 and Retry re-sends 151's change as made; unsaved chart edits on 151's Tracker are not asked about — as K8
   today. **Rejected as KR's (Astra 1):** making the Undo a door that waits needs `timeline.ts`; **filed for group B's Undo
   (D2636)**, named to him with group B. KR adds D8 and a row-21 case with Logic's value typed.
8. **Half a door changed reaching the batch.** `NO_BLOCK_DOORS` only between KR-2 and KR-4; one merge boundary, after
   KR-4.
9. **205's rows closed from outside.** 205's own silent closes, called with no argument (205's answer); 205's files run in
   every door step.
10. **The test churn hiding a dropped assertion.** KR-1's census; each door step maps every listed line.

---

## 15. The red-team ledger (round 1, 27 Nov 26)

Each claim was checked in the code before it was taken. **Of 21 findings (Astra 10, Opus 11): accepted 20, partly
accepted 1 (A1 — its re-architecture of the Undo rejected), rejected 0.** Astra's notes on the questions are folded into
§12.

| # | Finding | Verdict | Reason (from the code) | Changed |
|---|---|---|---|---|
| A1 | Undo row 21 crosses the failed-save boundary; no Tracker question | **partly accepted** | true: the hook in `globalUndo` is synchronous and K8 never asked the Tracker; but the fix needs `undo/timeline.ts` (left alone, agreed with 205), and a closing write goes to 151, its own squadron — no data lands in the wrong one. Named, tested, filed for group B | §5 table, §8.1 D8, §14 r7 |
| A2 | cancelling a Tracker dialog does not cancel its job | accepted | `_dlgCancelled`; the import continues after "Skip"; jobs read `sessionSerial` (l.~7547, ~7602), bumped only by `endSession` | §3 `trk`, §5 3b, D6 |
| A3 | the waiting holiday's protection misses a changed holiday | accepted | report `line ? 'changed' : waiting ? 'noleave' : 'new'` (HolidaysPanel l.313); `refused` sets `waiting` on any `noperiod` | §3, D1, Q3 |
| A4 | the Inputs day's "Escape path" writes a note | accepted | `closePop` → `showDay(null)` → `settlePick` → `cancelPick` → `finishNewNote([])` (l.~287, ~452, ~507) | §3 `inputsday` (kept, Q4), D3 |
| A5 | a Leave War close can refuse to close while leaving the list | accepted | `EventSheet typesBack` returns early on an invalid preset (l.~204); OPEN drops only at unmount (Sheet l.503) | §3 rule, §5 6c, D4 |
| A6 | the blur saves a plan rename the plan said it drops | accepted | `onBlur={commitName}` (DraftsModal ~l.106) | §3 `drafts` (kept), D3, K12 list |
| A7 | a Tracker prompt stops the chart question silently | accepted | `ask: … if (dlg) return false` (core.js l.~133) | §5 3b, D6 |
| A8 | unchanged Admin forms left open | accepted | the reports count "differs"; 205 agrees open counts for the close | §3, §10 |
| A9 | the checker rejects windows a door opens on purpose | accepted | an end-of-turn check would count the bell line's own Input window | §7 (checked at the entry) |
| A10 | the sub-step order breaks "no behaviour change"; two merge rules | accepted | `rowRefuses` knows only today's kinds; §11 vs risk 9 differed | §2 (no rename), §11 (one boundary; KR-6 its own read) |
| O1 | early drop from the sheet list; unmount savers missed; a close that is not a close | accepted | `DayList` l.81, `ReqWords` l.206, `BidPicker` l.554 save on unmount; OPEN drops at unmount with `warWindowGone` | §3 `lwsheet`, §5 6c, D3, D4 |
| O2 | Tracker prompt silent stop; the `switchAsking` race | accepted | l.~133; the `finally` clears the flag after the next ask starts | §5 3b, 4, D6 |
| O3 | Q2's interim refusal is ruled out by both rulings; 150 ≠ 142 | accepted | Build 1's plan l.1322: E5 "the pick goes through and gives it back" | §0, §4, §6, Q2 |
| O4 | the blur rule saves some boxes and drops others | accepted | the day's note boxes, Drafts, the templates all save on blur | §3 (one rule), Q4 |
| O5 | the Inputs day's chosen path writes a note | accepted | as A4 | as A4 |
| O6 | an unchanged Admin row stays open across a pick | accepted | as A8 | as A8 |
| O7 | the Calendar's ✕ already drops the waiting holiday | accepted | `close = () => { setDaysWin(null); notify() }` (DaysWindow l.140), no question | §3, Q3 (recommendation now A) |
| O8 | rulings cited for what they do not say | accepted | D2627 A14/A15 are the note's place; A13 is the Retry words (the full row) | §0, KR-1's re-read |
| O9 | A13, A17, A12 deleted or mis-grouped | accepted | `qualsnew` and `oilrevise` rows still exist; a hidden window is what a closer misses | §8.2 |
| O10 | the checker blind KR-4–KR-8; two merge rules; the bell's OIL tap missing | accepted | `bellTap`'s `oilHit` branch calls `enterForLine(…, 'bell')` (topstate l.~87) | §5 table, §7, §8.1, §11 |
| O11 | the Tracker closers are exported; the wait dropped by a stray tap; row 13's Redo; the OIL list re-keys | accepted | `export function closeEdit` … (core.js l.4763–7530) | §3 `trk`, §5 7, D5, D7, D8; KR-1 smaller |
| A–Q | Astra on the questions (not counted above): Q1 framed as words only; Q2 "the next pick is deliberate"; Q3 "not a failed save"; a missing question on keep-on-close drafts (D1339) | accepted | — | §12 Q1–Q4 |

**Chat 205's answers (27 Nov), folded:** its three silent closes called with no argument; open-unchanged counts for the
close; KR re-points its three files' refused lines (§3, §10). **The coordinator's trimming:** §11.

---

## 16. G1 — "Discard what you typed?" (his D3349, 5 Dec 26), and who does what from here (his D3350)

**Round 3, by chat A291 (Opus), 5 Dec 26 — after two fresh Fable checks: round 1's
(`../briefs/2026-12-05-msq-guard-g1-plan-fable-check.md`, F1–F20) and round 2's
(`../briefs/2026-12-05-msq-guard-g1-plan-fable-check-r2.md`, R2-1–R2-12); every code claim re-read by the host and
found true: the five own pages unmount at a page change while the Leave War and the Tracker doze, `ui/Shell.tsx`; the
Calendar window floats, `ui/DaysWindow.tsx`; `globalUndo` is synchronous, `undo/timeline.ts`; the Undo hook
`squadronRefusal` and its `UNSAID`, `state/undo-wire.ts`. Round 1 (A285) is in git at `56d963eb7`, round 2 at
`12d7ddce8`; this section states the whole plan as it now stands.** The plan's reads stop here (the cap of about three
rounds, D70): what is left goes into the step briefs, each of G1-2, G1-3 and G1-4 checked by a fresh Fable before its
build. Nothing of G1 is built before G1-0 comes back from him. It began as the recommendation of Fable's two views put
to him with the question (`../briefs/2026-12-05-msq-guard-fable-view-1.md`, `…-view-2.md`); where they and this section
differ, his ruling D3349 decides, then this section.

**What he ruled (D3349):** D2825 stands — the doors refuse nothing for open work — but **an open form with two or more
boxes filled or changed is never lost silently**: at a pick, the switch to or from the member view, **a page change
within one squadron**, a bell line, an Undo or a Redo, one question comes first, "Discard what you typed?", **Discard**
(the form closes, its typing dropped, the press goes through) or **Keep typing** (nothing changes: he stays where he
was, the form as it stood). With fewer boxes the door closes it quietly, as §1–§5 say. "Not saved" (§5 step 2) and the
Tracker's own question (§5 step 4) stand unchanged. Its narrowing of D2821: on Admin → Users within one squadron, a bell
line about another man asks over two or more boxes. **D3350:** Opus plans and builds; fresh Fable helpers only check
each high-risk step, read the code and design the walk.

### 16.1 The readings — each put to him at G1-0, one question each with a worked example (D2611; nothing built on one before his answer)

**ROUND ONE ANSWERED, 5 Dec 26 — his D3613 (cards 116–122, chat A297):** Q-A **1** (every window or row he fills in);
Q-B **as recommended** (one control one box, counted when it differs from how the form opened; typed and put back does
not count); Q-B2 **always asks**; Q-D **B** (his question unchanged, the form's name on the card's lighter second line,
drawn `04d`); Q-G **as stated** (never counted); Q-K **1** (a tap outside a sheet asks too, narrowing his 4 Sep rule and
D2176 for half-filled forms only); card 122 **B** — on a phone the question is the app's card at the press, as on a
desktop (D1626 kept; no bottom panel). The card's look: his D3614 (look A, Panel — [QCARD-REDESIGN]); G1-2 draws its
card in that look. The reading "a box the app fills itself is not counted" was told on the page and not contradicted.
**Round two is next** (Q-C, Q-E, Q-F, Q-H, Q-I, Q-J, L5, W4, and the three the cards' Fable read added) — drawn first
where a picture is needed. Q-C and Q-J stand (Q-A was not "only the big forms").
**ROUND TWO ANSWERED, 7 Dec 26 — his D3413, "ok all as recommended" (cards 137–144):** Q-H **137 A** (Undo and Redo
ask where they would close the form; Keep editing = the step not made); Q-E **138 A** (Logout asks, before the Tracker's
question); Q-F **139 A** (another row, another Give access, another squadron's row ask — narrows D2821); **140 A** (✕ and
Escape ask on every window, Cancel never); **141 A** (the Input window asks at ONE change, at ✕ and a pick alike);
L5 **142 A** (Keep editing scrolls an unseen form back, cursor in its box); W4 **143 A** — **the safe answer reads
"Keep editing" everywhere: read "Keep typing" in this section and §16.2–§16.3 as "Keep editing"**; Q-C **144 A** (forms
counted one by one; Discard closes every open form). The fold's readings were told and not contradicted (D3413's row).
**Round two as put:** cards 137–144 on a new page,
https://claude.ai/artifact/3EtHvaYjrfkopBamNqhAYc (round one's page is his other account's) — 137 Q-H, 138 Q-E, 139 Q-F
(with Give access and Squadrons), 140 ✕ and Escape, 141 the Input window's one change (A / B / C), 142 L5, 143 W4, 144
Q-C. **Q-I and Q-J told in the fold, not asked:** pressed on the running app, the Tracker's question and this one never
meet at "Edit details" (the tap outside asks first, his 121) — the order where both are due at one press (the Calendar
window over the Tracker) told as the planner's reading; no Inputs tab or month loses two boxes. The facts, pictures and
drawing: `../../mock/2026-12-07-g1-round2/` (README §Facts, SUMMARY); the cards' Fable read:
`../briefs/2026-12-07-msq-guard-g1-round2-cards-fable.md` (its "could not check" list goes into G1-1 … G1-4's briefs).

The planner's recommendation follows each; the record of D3349 gains each answer as it comes. **Round one for him:
Q-A, Q-B, Q-B2, Q-D, Q-G; round two the rest** (Q-C and Q-J fall away if Q-A is answered "only the big forms").
- **Q-A Which windows count as "a form".** *Example:* Saber opens the Input window, picks Leave and two dates, then
  picks 149 — the card, or closes quietly? *Choices:* (1) every window or row with boxes he fills — the Input window, a
  Users row, Give access, "Add a person", "+ New squadron", a place's row, the SANS and Inputs calendar settings, a
  holiday form, the Tracker's "Edit details", a Leave War sheet that loses its words; (2) only the big forms, "Add a
  person" and "+ New squadron" — the Input window then closes quietly with its words. A question sheet (the medical, OIL
  or cancel-reason questions), the OIL list's picks and Sort all count under neither. *Recommended:* 1 (F1) — and said
  plainly that the card is then far commoner than the "Add a person" case he ruled on.
- **Q-B What counts as "a box filled or changed".** *Example:* in "Add a person" he types a name and picks two dates in
  one range: two boxes → the card; a name alone: one → quiet. *Recommended:* one control is one box, however many ticks
  or dates it holds; a box counts when its value differs from what the form opened with (typed words, a pick, a tick);
  typed and put back as it was, it does not (F3, R2-8).
- **Q-B2 A sheet read in or a file picked, nothing else typed.** *Example:* on the Calendar he reads in the year's
  holiday sheet, does not yet save it, then picks 149. *Choices:* it counts as one box, so it closes quietly and the
  sheet is gone; or it always asks. *Recommended:* it always asks — it is the most work a form can hold (R2-8).
- **Q-C Two forms, one box each.** *Example:* one number changed in the SANS calendar's settings and a name typed in
  Quals' new qualification, then a pick: the card, or quiet? *Recommended:* counted per form (his words: "an open form
  with two or more boxes") — quiet; with a form of two boxes and one of one open together, the card comes and Discard
  drops both (F2).
- **Q-D The card's words.** *Example:* a Leave War "New leave war" sheet half filled, he on the Inputs page, picks 149.
  *Choices:* his words alone, "Discard what you typed?"; or the form named, "Discard what you typed in <the form>?",
  and with two counted forms "…in 2 forms?" (new words — Opus drafts, a fresh Fable reads, D2441). *Recommended:* the
  form named, since it may be out of sight (F4, R2-9). **Changed by G1-0's Fable read (chat A294, 5 Dec 26 —
  `../briefs/2026-12-05-msq-guard-g1-0-fable-read.md` W1–W3):** the form's heading does not fit inside his sentence for
  most forms ("…in ST-02 — details?", "…in Bandit?"), and "2 forms" is a count where names can stand. Put to him (card
  119) as A, his words alone, or **B (recommended): his question unchanged, the form's name on the card's lighter second
  line (`.askcard-sub`), two forms named "Add a person · SANS settings"**; drawn `04d`. W3's table of each form's line is
  the builder's, each name read off the running app first (the Tracker's window is headed "ST-02 — details", not
  "Edit details").
- **Round two gains, from that read:** Keep typing with the form scrolled out of sight — bring it into view (Fable's
  recommendation, as Undo moves only to what is out of view) or leave the screen (L5, drawn first, keyboard up);
  "Keep typing" against the Input window's own "Keep editing", one family (W4 — his words, a note for him only); and,
  from the cards' own Fable read (`../briefs/2026-12-05-msq-guard-g1-cards-fable.md`, his call, 5 Dec 26): ✕ and Escape
  on any window with two boxes filled — ask the same? (Fable: yes, Cancel alone never asking); the Input window's two
  questions (its own ✕ asks at ONE change, D1622; a pick at TWO); Q-C's pair of forms must be two that can really be
  open at once; what a change he did not press (midnight, another admin) does to a half-filled window. Card 121 names
  D2176 (17 Nov 26, the OIL award editor drops its change on a click outside) as a rule A narrows — the award editor
  counted, one rule. The fold carries the reading "a box the app fills itself (a new leave war's Name, D2158) is not
  counted". Build
  notes, told not asked: where the pressed row is the menu's last, the 9px is measured from the menu's foot (L2); the card
  at Undo, a page change, the bell and the ☰ menu is drawn before those doors are built (P7).
- **Q-E Log out.** *Example:* "Add a person" half typed, he presses Log out. *Recommended:* it asks too; the card comes
  before the Tracker's question at Log out, and D2594's own question for "Not saved", where built, first of all
  (F9, R2-7).
- **Q-F Opening another row or form in its place, on Admin → Users and Admin → Squadrons.** *Example:* "+ New squadron"
  half typed, he opens 149's row. *Recommended:* it asks (D2821's own case, and Squadrons' alike — F7).
- **Q-G A box that saves itself when left, or whose window keeps its words when it closes:** never counted — it is
  saved, not lost. *Examples:* Saber types remarks on a held bid on the Leave War, then picks 149 — the remarks are
  saved on 142 and nothing is asked; a plan's name half typed is saved as the plan's name (D2838). *Recommended:* as
  stated (R2-5; §3's "Lost" column decides which boxes are lost).
- **Q-H Undo and Redo.** *Example:* Bandit's Users row open, two boxes changed; Undo would take back adding Bandit.
  *Recommended:* it asks wherever the step would close or replace the form — by leaving the page or the squadron, or in
  place (the record under it removed, the Inputs page turned to the SANS calendar or another month); nothing is asked
  where the form stays open (F8).
- **Q-I The Tracker's question and this one in one press.** *Example:* Saber has moved two events on the Tracker's
  chart, not saved, and its "Edit details" window is half filled; he picks 149 — which question comes first?
  *Recommended:* this one first, then the Tracker's — so "Keep typing" never comes after the chart edits were
  discarded; Keep typing or the Tracker's Stay each make nothing (F16).
- **Q-J The Inputs page's own tabs (list, calendar, Medical) and a month turned,** where they close a day's window:
  *Example:* on the Inputs calendar he opens 14 March and fills a new note's words and its type, then presses the
  Medical tab. *Recommended:* the same rule as a page change. (If no day window reaches two boxes under Q-B, this is
  told, not asked — G1-1 checks.)
- **Q-K A tap outside a sheet that closes on it** (found by G1-0's drawing, 5 Dec 26 — `../../mock/2026-12-05-g1-discard-card/` 04x, 04y). *Today:* "New leave war" half filled (a name and dates), he taps a page name, ☰ or the squadron button: the sheet closes, its name and dates gone, nothing asked, and the press itself does nothing more (the sheet's backdrop, or on a phone its catch-all, takes it); the Tracker's "Edit details" the same on a phone. D3349's list (a pick, the view switch, a page change, a bell line, Undo, Redo) does not name it, and his rule that a popup closes on a click outside (4 Sep 26, the project guide's standing UI rules) made it so. *Choices:* (1) such a tap asks too when two boxes would be lost — "Discard what you typed?", Keep typing leaving the sheet open; (2) leave it: a tap outside closes quietly, as today. *Recommended:* 1 — the same loss as a pick, one rule; it narrows the 4 Sep rule for forms only, every other popup still closing on a tap outside.
- **Told, not asked — each stated on the card's page, the planner's readings marked so:** a refresh, the browser's Back
  or closing the tab cannot show the card (the browser's own prompt still comes for an unsaved change, `storage/boot.ts
  guardUnload`); a change he did not press (his midnight move, his rights changed, another admin's change) asks
  nothing, as §0; a form's own Cancel, ✕ or Escape keeps what it does today, and G1 never doubles the Input window's
  own "Close it and lose them?" or "Discard and open" — where one of those is asked, G1's is not (F6); opening one form
  over another outside Users and Squadrons (the Tracker's "Edit details" on another event, the Calendar's holiday form
  to its Every-Monday form) keeps what it does today; G1 asks once per press, however many forms would be lost, and the
  Tracker's question may follow it (Q-I) (R2-10); *the planner's reading:* a bell line answered Keep typing stays
  unread and its list as it was, the ☰ menu closed as at a refusal today (D2627 A11, A16 — rulings about a refusal,
  shown on the card's drawing); *to check before G1-4's brief:* whether the Tracker page's own Undo and Redo (its
  `trackerUndoEngine`) close an open "Edit details" — if so, it is put to him, D3349 naming "an Undo" with no exception.

### 16.2 Where it sits in the door order (§5) — the planner's reading, F16

**Step 3a — after steps 1–3 (not saved, a save going), before 3b and 4 (the Tracker):** count; a form of two or more
boxes the press would lose → the card. **Keep typing** → stop: nothing closed, nothing said, the press not made, the
caret back in the box it was in (restored, not merely left — a desktop click moves focus to the control first, and the
Undo press leaves the box on Safari on purpose, `topstate.ts offCaret`). **Discard is carried with the press** — in its
opts, as `skip` is (`GuardOpts` travel with one press the whole way) — naming the forms it was answered for; it is good
until that press ends (entered, Stay, a refusal, dropped by a later press), never a module flag of one turn. Step 5
re-runs 1–3, and 3a only for a counted form the answer did not name (R2-1). The form is closed by step 6 (`closeOpen`)
with everything else, so a later Stay, or "Not saved" at step 5, leaves the form whole; a save the closing itself
starts that then fails (step 7) leaves him on 142 with the form gone — he had answered Discard (R2-11). **What answers a
standing card:** a second door pressed (by the keys) replaces it, as §5 step 4's question; his midnight move, a
sign-out, the form closed or the target squadron removed under it answer it Keep typing and drop it (F17). **The
guards (F19, R2-4):** the squadron doors are held by one choke point — `closeOpen` requires the Discard the press
carries; in the test set-ups it throws when a counted form of two or more is open and no answer was carried, and the
entry checker (§7) makes the same check. The page door, Q-J's tabs and G1-5's rows reach neither `closeOpen` nor an
entry; they are held only by roll-call tests — every caller of the store's `setPage`, every caller of the Inputs page's
tab and month setters, the row openers of Users and Squadrons — the weaker guard, said so.

### 16.3 The steps, in order

- **G1-0 (now, beside KR-1b): his card, drawn and asked.** The card drawn on the real app, desktop and his iPhone
  (402 × 874), at a pick with "Add a person" half typed, and the out-of-sight case on the phone — "Add a person" typed, the people list
  scrolled until the form is off the screen, then a pick (a Leave War sheet cannot be out of sight at a pick: a press
  outside it closes it first — Q-K); both wordings of Q-D drawn,
  and Keep typing's bell-line and ☰-menu readings. A fresh Fable reads the look and every word (D2441). Put to him in
  the two rounds of §16.1, Q-K in the first. **Drawn 5 Dec 26 (chat A291):** `../../mock/2026-12-05-g1-discard-card/`
  (its README: the card hangs 9px under the pressed 149 row, the menu kept open under it, 300 wide; Discard the app's
  danger button on the left, Keep typing filled on the right with the keys on it; the card must sit inside the squadron
  menu's own wrapper above its layer, 490, or the menu closes under it — a build requirement; "today" on this build is
  the pre-KR-4 refusal "Blocked: add or cancel the new person, then pick 149."; not yet drawn: Keep typing's bell-line
  and ☰-menu readings, the ☰ menu's list, a page change, Undo). Still owed before it goes to him: a fresh Fable's read
  of its look and words (D2441). **~3–4 h.**
- **KR-1b → KR-3 → KR-4 as §11** (they build the closing; G1 adds a question in front of it). KR-4's builder keeps
  forms of one box where a case would now ask, and names each case it narrows. **Between KR-4 and G1 the batch drops
  two-box forms silently: it does not go to his look in that state** (F20).
- **G1-1 (after KR-4 and his answers): the count.** Every family hands its count of boxes filled or changed (Q-B, Q-B2) —
  **a box counts only if §3's "Lost" column loses it** (R2-5) — and, beside it, **the record its form edits** (collection
  and id) where it has one and the page it is drawn in (R2-3b), by its own path (F18): `useGuardOpen` gains a fifth
  argument (its fourth, `counts`, stays until KR-5); the older hook's reporters (the Input window, the templates, the
  holiday and Every-Monday forms, both settings windows, the four Users rows) are each moved to it or handed a count;
  each Leave War sheet a `count` on its entry in the war's list (`WarSheet`, `state/guard.ts`); the Tracker one number
  across its bridge. Users' file is held by no other chat now (A217's section closed — the KR-1b brief of 5 Dec); a
  check of the live chats before it is touched (D3352). The table of rows gains two columns — "counted (Q-A)" and "lost
  at a page change" (G1-3). KR-5's removal list is re-read after G1-1, so it takes out no report G1 reads. Tests first:
  each family at 0, 1, 2. **~6–8 h.** Opus builds.
  **Built so far (chat 314, 8 Dec 26 — `src/ui/msq-guard-count.test.tsx`, red first):** the seam (`ui/guard.ts
  useGuardCount`, `formCount`, `formsAtRisk`, `countAsks`; the table's `form: { at, page }` column — Q-A's seventeen rows,
  the Input window `at: 1`; `formCounts` for `lwsheet` and `trk`; `useGuardOpen`'s fifth argument); counts from Admin →
  Users (whole, short and archived row, Give access, "Add a person"), Admin → Squadrons (three), both settings windows,
  a holiday, Every Monday, a sheet read in (`always`), Quals' new qualification (one box), the Input window (both
  shapes); the record each edits in the change stream's own names (`people/<pid>`, `settings/accessreq:…`,
  `settings/unit:…`, `settings/place:…`, `inputs/<iid>`). **Chat 316 (8 Dec 26), red first:** the Tracker's three forms —
  "Edit details", the event editor of Edit chart layout and the flex settings (an admin's) — each its count across
  `role.js` (now one count a form open; Q-A's "every window he fills in" read as these three — the builder's reading, to
  name in G1-2's brief with the Export options, Show All's editor and the lull pop-ups left out); the war's seam
  (`<Sheet count>`, `sheetcount.ts changedBoxes`) and four sheets: "New leave war", Rename a Required row, the Required
  panel (wired, its test owed) and a Manning row's numbers. A survey of every war sheet:
  `../briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md` — eight more sheets lose boxes (the bid window, the drag window,
  a counter, the event window and its presets' add row, the day list's and the OIL tracker's award editors, the OIL credit
  bar, the exact-days calendar), and two findings go to G1-2's brief (boxes that save only on blur are lost at a door that
  blurs nothing; the presets opened from the event window drop the event's draft). **Chat 321 (8 Dec 26; its first commits say 317, a number the bell chat held):** the
  Required panel's test (it counted already) and the record of the two settings sheets — a Manning row's numbers and a
  Required row's name are both in the war's one settings record, `lw.config/all` (`sheetcount.ts LW_SETTINGS_RECORD`;
  coarse — G1-4 reads it so), red first in `g1-sheet-count.test.tsx`; the eight other sheets built by two helpers in their
  own copies (his D3490), joined here — their counts and readings in the handoff block's chat 321 line. **KR-5's removal
  list re-read after G1-1 — nothing comes out yet:** G1-1 reads none of it (every count goes through `useGuardCount` or
  a sheet's `count`), but G1-2 does — `workSay`/`SAYS` for the card's second line (the form named, D3613 Q-D B: "Every
  Tuesday", not the row's fixed name); `useGuardSection`, `usersOutOfSight`, `squadronsOutOfSight`, `calendarOver`,
  `winAbove`, `trackerBehindInfo` and the bridge's `behind: 'info'` for Keep editing's "bring it into view" (D3413 142
  A); `dirty`, `holds`, `rowRefuses`, `rowReachable` and `whatIsOpen` until G1-2's choke point is built (§16.2). The
  reports `inputsset`, `sansset`, `everywd`, `holiday` feed only `dirty`/`holds`, but `holimport`, `qualsnew`, the
  Users and Squadrons rows and `oilrevise` are their rows' `open()` — never removable with them. KR-5 Part B is re-read
  again after G1-2, then after G1-4, taking out only what no G1 step reads. G1-2's brief:
  `../briefs/2026-12-08-msq-guard-g1-2-brief.md` (a fresh Fable checks it, D3350). **Left (superseded by chat 316's
  line above where they differ):** each Leave War sheet's `count` (the seam is there,
  `state/guard.ts WarSheet.count` — every sheet of the plan §3's `lwsheet` losses, read the war's rulings first) and the
  Tracker's "Edit details" count (`tracker/role.js onTrackerFormCount` — its fields in `tracker/app/core.js`); then KR-5's
  removal list re-read; the inputs day (`inputsday`) left out of the forms — its one lost box, the picker's ticks, never
  reaches two (Q-J, told), its note boxes saving as left (the builder's reading, to name in G1-2's brief).
- **G1-2: the question at the squadron doors.** One card, one helper `askDiscard(skip)` (go / stay), at step 3a of the
  pick (bar, ☰), the switch both ways, the bell (a line, the lit bell, the OIL tap, the SANS reminder, a holiday's
  line), the page door that brings his own squadron back, the OIL list's card; the choke point (§16.2). The ☰ menu's
  early close before a question (`state/pick.ts pickWillAsk`, the walk fault of 23 Nov) folds in G1's card, as must the
  bell's list and the menu's page links (F13); what answers a standing card (F17). **High risk — a fresh Fable checks
  the brief.** Tests first (the D9 family in `msq-guard-drops`): two boxes typed at each door → the card; Keep typing →
  nothing moved, the form as typed, no write; Discard → moved, the form gone, nothing stored; one box → no card;
  Discard then the Tracker's Stay → the form whole; Discard, then a save the door waits for, then step 5 → no second
  card. **~6 h.**
- **G1-3: a page change within one squadron — a new door, narrow (F10, F11, F12).** It asks only for the forms (as Q-A
  is answered) **that page change itself would lose**: those drawn inside the page being left (Inputs, Quals, Logic,
  Help, Admin mount only while shown — `ui/Shell.tsx`) and the windows `setPage` closes today (both settings windows —
  `state/view.ts setPage`, `ui/pops.ts`) (R2-12). A form that survives the change (the Calendar window, the OIL list, a
  Leave War sheet, a Tracker window, Logic's edit mode where it survives) is not counted and not closed; nor are
  Admin's sections, which stay mounted when another shows (`ui/AdminPage.tsx`) — no question there. Discard → the page
  changes exactly as today, nothing else closed; nothing is refused — **"Not saved" does not stop a page change**
  (D2594 stops only the squadron doors; Log out apart — Q-E). The door asks nothing where the page asked for is the page
  shown. **Its callers listed first — every caller of the store's `setPage`** (nine files: `Shell.tsx`, `Drawer.tsx`,
  `topstate.ts`, `adminopen.ts`, `WelcomeBack.tsx`, `interactions.ts`, `leavewar/sync.ts`, `Login.tsx`, `logout.ts`),
  Quals' "+ Add person" and "Edit on 142 →", the welcome card's "Check my quals", the Leave War's links into Inputs, the
  board's own bell, the Inputs page's own tabs and month (Q-J), Log out (Q-E), and **a bell line of the same squadron,
  whatever Q-F's answer** (D3349's narrowing of D2821 rules it): it asks for **what its own opening would close or
  replace** — the open row or form on Users, plus, where it changes page, what that page change loses; a line that
  opens nothing asks nothing; a line opening another input over a changed Input window is that window's own "Discard
  and open" (F6, R2-6). Each caller that sets something before the page (a line marked read, a list closed, a tab and
  month, a row to open — `topstate.ts openNotice`, `adminopen.ts`) asks first and sets only after Discard, by the "press
  run again" pattern (`ownPageRefused(…, again)`, `state/store.ts`). **The Undo's own page change (`state/store.ts
  stepPage`) is never given the question** — a card there would stop the page but not the step; the hook asks for it
  (G1-4, R2-4). §12's owed test joins here: the holiday's "Add a leave period for …" (`leavewar/sync.ts openNewPeriod`)
  changes page with no card and the Calendar still open. **High risk — a fresh Fable checks the brief.** **~6–8 h.**
- **G1-4: Undo and Redo, at the hook that already exists (F14, R2-2, R2-3).** The press cannot know beforehand which
  step `globalUndo` takes, whether another refusal stops it, or where it lands — so the question is asked **inside
  `state/undo-wire.ts squadronRefusal`**, the last refusal asked before anything moves: when a counted form would be
  lost, it raises the card (through a seam, as the guard's `say` is — the hook is in `state/`, the card and the engine
  in `ui/`) and hands back `UNSAID` (the "already said" reason the top bar passes over, K8's mechanism). On Discard the
  press is run again with an answer that **names the step and its direction** (the entry's number, undo or redo); a
  second run that reaches the hook with another step asks afresh. The step goes through only if every refusal asked
  **before the hook** passes again. **What closes the form:** row 21 (the squadron changes) — `closeOpen`, as KR-4;
  every other case (a landing on another page of the same squadron, an in-place loss) — the hook closes nothing: the
  answer only lets the step through, and the form goes as it goes today (its page unmounts, its record goes); nothing
  else is closed. The hook learns the two cases it answers nothing for today — the same-squadron page landing and the
  in-place losses — from G1-1's record and page. **Two refusals come after the hook** (the second conflict check and the
  apply's own refusal, `undo/timeline.ts globalUndo`): they can still refuse once the form is gone, as an Undo moves the
  page before it is refused today — named in §14 risk 7 and filed with group B's Undo. An Undo that changes, not
  removes, the man whose Users row is open: the row's own judge and its "row changed while it was open" note stand —
  read before the brief; if it drops typing, back to him. Keep typing puts the caret back (the first run on Safari
  already left the box). The presses: the top bar (`ui/topstate.ts globalUndoEngine`), the board's pair, the Leave War
  Events sheet's — one engine. `undo/timeline.ts` is left alone; anything the hook cannot reach → STOP, back to him with
  its cost. **Tests first:** each of the three presses; row 21; a same-squadron page landing; both in-place cases of
  Q-H; Keep typing → the step not taken, nothing marked blocked, the same step offered at the next press; Discard then a
  refusal asked before the hook → the form whole; one box → no card; a step that leaves the form open → no card.
  **High risk — a fresh Fable checks the brief.** **~4 h.**
- **G1-5: another row or form opened in its place — Admin → Users and Admin → Squadrons** (only if Q-F is yes): asks
  first. **~2.5 h.**
- **G1-6: a form's own ✕, Escape and a tap outside (his D3613 Q-K, D3413 140 A; Cancel never)** — added by chat 321, 8
  Dec 26, on G1-2's Fable check (`../briefs/2026-12-08-msq-guard-g1-2-brief-fable-check.md`, question 1): no step held
  it. After G1-2 (it reuses G1-2's helper, `askDiscard({ forms, at })`, which counts and closes nothing itself), beside
  G1-5 (other files): the Leave War's `Sheet.tsx` backdrop, ✕, Escape and its phone-wide shield in one place; the
  floating windows' ✕ and Escape (Inputs and SANS settings, the holiday and Every-Monday forms); the Tracker's "Edit
  details" and its dark surround; the two OIL award editors (D2176 narrowed). The Input window keeps its own "Close it
  and lose them?" (F6 — G1 never doubles it). The survey's finding 1 is G1-6's: a tap outside on his iPhone blurs
  nothing, so a blur-only box is blurred (or saved) before the sheet closes. **High risk — a fresh Fable checks the
  brief.** **~5–6 h.** G1-2 itself is split, one builder after the other: G1-2a (the helper, the card, Keep editing, the
  choke point, the pick and the switch) ~6–7 h, G1-2b (the bell, the page door, the OIL list's card) ~4–6 h — the
  brief's Revision 2.
- **The merge boundary (F20):** G1-2 … G1-6 reach the batch together, so no build asks at a pick but not at a tab or a ✕.
- **Then §11's KR-5 … KR-8, K10-c/d, K11, K12 as the handoff lists.** KR-8's records gain G1's lines (the permissions
  table untouched — G1 changes who may do nothing). **K12's browser list gains** (Fable's round-1 §6): the card on his
  iPhone at each door — not under the ☰ panel or the bell's list, not behind the keyboard, both buttons in thumb's reach,
  the page behind not scrolling; Keep typing puts the caret back in the same box at the same place, and the iPhone
  keyboard returns; a box that saves on leave is saved once, never into the next squadron; Escape = Keep typing, Enter
  never Discards by default, Tab stays inside the card, a screen reader hears the question; a double tap, and a second
  door while the card stands; "Not saved" up → the Retry note, never the card; the out-of-sight form, both answers; the
  Tracker's question and the card in one press; the holiday's button — no card, the Calendar open; the OIL list's card
  with picks made; Undo and Redo at each of the three presses, one the app refuses before it moves (changed by Viper) —
  the form still there; his PC at 125%, the card beside a movable window.

**What G1 changes in this plan's earlier sections (D201):** §1's "go through … no note" now reads "after the question,
where a form of two or more boxes would be lost"; §3's "Lost" column is lost only after Discard, and it decides which
boxes G1 counts; §5 gains step 3a (§16.2); §8.1's D1 cases keep one box (G1-2 adds the two-box cases); §12's Q4 answer
(D2838) is Q-G's source; §14 risk 7 (row 21) is answered by G1-4, its two later refusals named there. These sections are
left as written and this section wins where they differ.

**Size:** G1-0 ~3–4 h; G1-1 … G1-5 ~24–28 h (Fable's sizes, taken) — the guard rail's remaining building moves from
about 35–40 h to about 62–72 h. **Reads:** the plan's two Fable checks are done (rounds 1 and 2); G1-2, G1-3 and G1-4
each a fresh Fable check of its brief (D3350); the code reads after KR-4 then cover G1 too (Astra, a fresh Opus, a fresh
Fable, the security reader — each blind).
