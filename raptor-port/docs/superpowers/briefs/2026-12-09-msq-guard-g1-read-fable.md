# G1 "Discard what you typed?" — blind code read (Fable), chat 325

**I read an exported copy of `cba894330` (branch `claude/msq-s1-guard-6ae5e1`), blind.** I saw no other reader's report, no walk report and no handoff block (none was pasted into my context). I changed no file in the copy; my proof tests are in `D:/raptor-work/325/reads/fable-scratch/`. Nothing committed, nothing pushed.

## What I read, and what I did not
- **Whole:** `ui/guard.ts`, `state/guard.ts`, `ui/discard.ts`, `ui/DiscardCard.tsx`, `ui/logout.ts`, `state/pick.ts`, `state/doorwait.ts`, `ui/topstate.ts`, `ui/lastcaret.ts`, `ui/lastpress.ts`, `ui/trackerdiscard.ts`, `ui/adminopen.ts`, `ui/cutdraft.ts`, `ui/discard-names.ts`, `leavewar/ui/sheetcount.ts`, `tracker/components/formcount.js`.
- **Every app-code hunk of the patch, plus the code around the parts that mattered** (not the whole file): `state/store.ts`, `state/undo-wire.ts`, `state/view.ts`, `state/belltap.ts`, `state/accounts.ts`, `ui/UsersPanel.tsx`, `ui/SquadronsPanel.tsx`, `ui/FloatWindow.tsx`, `ui/Drawer.tsx`, `ui/SquadronMenu.tsx`, `ui/HelpPage.tsx`, `ui/HolidaysPanel.tsx`, `ui/DaysWindow.tsx`, `ui/EveryWeekday.tsx`, `ui/InputWindow.tsx`, both settings windows, `ui/OilDayList.tsx`, `ui/QualsPage.tsx`, `ui/AskCard.tsx`, `ui/useraccess-model.ts`, `ui/Shell.tsx`, the Leave War sheets, the Tracker's `core.js`, `role.js`, `Modals.jsx`, `FlexSettings.jsx`.
- **The rulings:** the page's lines and the full rows of D3349, D3364, D3413, D3436, D3442, D3446, D2825, D2594, D2592, D3368, D2821, D1622, D1626, and D3101, D3167, D3168, D2730, D3293.
- **Tests — only partly read.** I read the changes to the older tests and test kits, `msq-guard-discard-admin.test.tsx` whole and the first 135 lines of `msq-guard-discard-undo-inplace.test.tsx`. I did **not** read the other new test files line by line (about 4,500 lines). Task 4 is therefore answered only for what I read.
- **Run:** `msq-guard-discard-undo-inplace.test.tsx` (12 pass, 1 todo), and three proof tests of my own, each run alone.

---

## Findings (most important first)

### F1 — Discard at an Undo or Redo still says the window's own second note. CONFIRMED by a failing proof.
- **Place:** `src/ui/topstate.ts` l.377–378 — `undoPress('undo', runUndo)` and `undoPress('redo', runRedo)` hand no closer; the comment at l.367–369 says so; `src/ui/msq-guard-discard-undo-inplace.test.tsx` l.95 holds it as `it.todo`.
- **Rule:** D3442 reading 10 (no second "nothing was saved" note after Discard at an Undo, "its picture shown before it is built") and D3446 (card 158: that picture stands, and Redo works the same). The brief's promise states it and the not-built list does not except it.
- **What a person sees:** Hunter files an LL, opens its window, types remarks, presses the top bar's Undo, answers Discard. He gets "Undid: Hunter's LL" **and** the toast "That input was removed while its window was open, so the window has closed" — a second note about work he has just said to discard. The same shape on Admin → Users would say "…'s row changed while it was open, so nothing was saved. Open it again."
- **Cause:** `state/undo-wire.ts rerun` closes the forms in `after` only through the closer the press handed; the three presses hand none.
- **Proof:** `fable-scratch/proof1-undo-second-note.test.ts` — fails on this commit with exactly that toast (log: `fable-scratch/proof1.log`).
- **Fix, step by step:**
  1. In `src/ui/topstate.ts` add `import { closeNamedForm } from './guard'`.
  2. l.377: `undo: () => offCaret(() => undoPress('undo', runUndo, closeNamedForm)),` — l.378 the same with `'redo', runRedo`.
  3. Replace the comment at l.367–369 with one line naming D3442 reading 10 and D3446.
  4. Turn the `it.todo` at `msq-guard-discard-undo-inplace.test.tsx` l.95 into a test through `#undoBtn` (my proof's body), and add its Redo twin (D3446).
  5. Add the same assertion for a Users row and for Give access in `msq-guard-discard-undo-users.test.tsx` (no "…row changed while it was open…" toast after Discard), and for a squadron's row and a place's row.
  6. Run `msq-guard-discard-undo-war.test.tsx`: the closer must still never be asked for the Leave War's picked-days panel.
  7. The board's pair and the Events window's Undo come through the same engine, so they need no change — press each once in the walk.

### F2 — Escape over a half-typed "Add a person" (and an open Users row) drops it with no question. CONFIRMED by a failing proof.
- **Place:** `src/ui/UsersPanel.tsx` l.2540–2543 — `escCloses(() => addRef.current, shutAdd, …)`; the open row's Escape at l.2789 — `useEscRow(…, closeRow, …)`.
- **Rule:** D3413 140 A, and the People & accounts page l.188: "at ✕ and Escape (never Cancel)". It is not on the brief's not-built list, and the plan's G1-5 (another row opened in its place) and G1-6 (Leave War sheets, floating windows, the Tracker, the OIL award editors) name no Admin Escape — so no step holds it.
- **What a person loses:** Hunter types a callsign and initials into "Add a person" and presses Escape (to close a picker, or by habit). The form folds and is emptied; nothing asks. Cancel doing this is his rule; Escape is not.
- **Proof:** `fable-scratch/proof2-escape-admin.test.ts` — the form counts two boxes and asks at a door (premise asserted), then Escape: no card, form gone (log: `fable-scratch/proof2.log`).
- **Not proven, read only:** the open row's Escape goes to the same silent `closeRow`. A press on the open row's own heading also closes it silently (`toggle`, l.2723) — whether that counts as a way out that asks is **his to decide**.
- **Fix, step by step:**
  1. Put it to him first with a drawn card (D1625): where the card stands for a form with no ✕ — D3436 152 A says the top right corner of a window with no ✕; a row is not a window, so the place is his.
  2. In `UsersPanel.tsx` write one helper, `leaveAsking(ids, at, close)`: `const risk = formsAtRisk([], r => ids.includes(r.id))`; none → `close()` at once; else `askDiscard({ forms: risk.map(f => ({ name: discardName(f), open: () => f.row.open(), el: () => document.querySelector(f.row.sel) })), at }).then(go => { if (go) close() })` — the shape `FloatWindow.tsx leave` already uses.
  3. l.2543: hand `() => leaveAsking(['addperson'], <the ruled control>, shutAdd)` in place of `shutAdd`.
  4. l.2789: hand `() => leaveAsking(['userrow', 'archrow'], …, closeRow)` in place of `closeRow`; the same for Give access's Escape if it has one.
  5. Leave Cancel, Save and the doors' closers untouched (they must never ask).
  6. Tests first: my proof 2; its twin for an open row with two boxes; one box → closes at once; Cancel → never asks.
  7. Add the two Escapes to the roll-call so a later form cannot miss it.

### F3 — "Calendar…" pressed while the Calendar is already open drops a sheet read in, or a half-typed holiday, with no question. CONFIRMED by a failing proof.
- **Place:** `src/ui/DaysWindow.tsx` l.121 — `<DaysBody key={DAYSWIN + '|' + u} …>`: the body is keyed by the date asked for. Four presses ask for it at a date of their own: `ui/InputsSettings.tsx` l.86, `ui/SansSettings.tsx` l.96, `ui/SansDay.tsx` l.158 (the day's own date, so almost always another key), `leavewar/sync.ts` l.4945.
- **What a person loses:** with the Calendar open on May and a holiday sheet read in (which "always asks", D3364 Q-B2), he presses "Calendar…" on the Inputs calendar settings window. The Calendar is asked for at July, its body is built afresh, and the sheet — or a half-typed "Add a holiday" or "Every Monday" — is gone. No card. The test set-ups' checker cannot see it: no door, no page change.
- **Why it is G1's:** the rule is "never lost silently" at any press; this press is on neither the built list nor the not-built list (G1-6c is "another Calendar form taking its place", which is a different press).
- **Proof:** `fable-scratch/proof3-calendar-reopened.test.ts` — "Calendar asked for 2026-05-01 → 2026-07-01 | card false | sheet kept false" (log: `fable-scratch/proof3.log`).
- **Fix, step by step (recommended: lose nothing, so no new card to draw):**
  1. `DaysWindow.tsx` l.121: key the body by the squadron alone — `key={u}`.
  2. In `DaysBody`, when `at` changes, move the month shown to `at`'s month (the file's own `useOnChange` pattern from `HolidaysPanel.tsx` l.123–126: `useOnChange(at, () => setYm(monthOf(at)))`), touching neither `side` nor the Holidays list's state.
  3. Test: my proof 3 (the sheet kept, the month moved); the same with a half-typed holiday form; and an unchanged Calendar still jumps to the month asked for.
  4. The other way, if he prefers a question: one helper `openCalendarAt(iso)` used by all four presses — Calendar open at another date and one of `holiday`, `everywd`, `holimport` at risk → `askDiscard` at the control pressed, Discard → `setDaysWin(iso)`. That needs its card drawn for him first (D1625).

### F4 — An older test's assertion was left half empty, with a comment that is no longer true. Read, not run.
- **Place:** `src/ui/msq-guard-doors.test.tsx`, `throughBy` (the hunk at l.100–115) and `drawerPick` (l.58–65).
- **What is wrong:** `drawerPick` now presses Discard itself when a card stands, so by the time `throughBy` runs `expect(!!tid('discard-card')).toBe(atRisk && list === 'the bar\'s list')` the ☰ menu's branch always sees no card — it passes whether or not the ☰ menu asked. The comment above it says "The ☰ menu's list asks nothing yet", which G1-2b made untrue.
- **Fix:** (1) take the Discard press out of `drawerPick` into a `drawerPickDiscard` used by the other callers; (2) in `throughBy` assert `toBe(atRisk)` for both lists, then press Discard; (3) correct the comment.
- **The wider pattern, for his eye:** every re-pointed older test (`msq-guard-drops.test.tsx` — `topPickDiscard`, `discardIfAsked`, `andDiscard`, `tapLineD`, `pressD`) answers Discard **if** a card stands. Each names its ruling, so none is loosened without one. But those tests no longer say whether a card should have come; only the new `msq-guard-discard-*.test.tsx` files do.

### F5 — Comments that state a reading as his rule, or cite no ruling number. Read only.
1. `state/guard.ts` (the `goesAt` comment), `ui/guard.ts` (above `CLOSES_ON_REMOVAL`), `leavewar/ui/Sheet.tsx` (`goesAt` prop), `leavewar/ui/SelectSheet.tsx` l.459: "his rule, card 154 part 1, 'So it will ask'" — no D-number. D3442 records card 154's part 2 only. Fix: cite D3413 137 A if that is the rule meant, or mark it `READING D3413`.
2. `ui/FloatWindow.tsx` head and `ui/trackerdiscard.ts`: Escape's card hanging from the ✕ is given as "(his D1626)". D1626's own row calls that part "the agent's reading". Fix: `READING D1626`.
3. `state/doorwait.ts` step 3a: "Q-I, told on the page, a reading" — fix: `READING D3413`.
4. `ui/guard.ts` `helpbug` row, its `why` text: "his D3442 (reading 6): … no squadron door closes it — Help stays shown on every squadron". Only the first half is his; the second is the builder's. Fix: split, the second half `READING D3442`.
5. `ui/HelpPage.tsx`: "After Send report … the Category stays as picked, so the form holds nothing" sits under "his D3442". Fix: `READING D3442`.
6. `ui/UsersPanel.tsx` l.512 and `ui/useraccess-model.ts` l.98 still say `READING D3101`; D3167 and D3168 answered both on 3 Dec. Fix: cite D3168 (and D3167) as ruled.

### F6 — Logout's Discard closes Leave War windows outside the doors' "closing" mode. NOT confirmed — a scenario for the host or the walk.
- **Place:** `src/ui/logout.ts` l.67 — `closeNamedForm(id)` → `closeWarAll(flushSync)`, with no `whileClosingForDoor` and no leaving of the focused box first (`ui/guard.ts closeOpen` does both).
- **Input to run:** his iPhone's browser (a pressed button takes no focus). Leave War → an event → its presets view; type two boxes in the add row; empty a preset's own name and leave the caret there; ☰ → Logout → Discard.
- **Expected:** every window closed silently, then the Tracker's question or the sign-out.
- **Would disprove correctness:** the preset's "needs a name" sentence said while signing out, or the presets window still standing over the Tracker's question.
- **Fix if it shows:** in `logOut`, wrap the `for … closeNamedForm` loop and `closeUnchangedInput()` in `whileClosingForDoor(() => { … })` from `state/guard.ts`, blurring the focused box first as `closeOpen` does.

---

## The promise, object by object — where the question should stand, and what I found

| Form | Asks at | Built doors — verdict |
|---|---|---|
| Input window (both shapes) | 1 change | pick, switch, bell, Undo/Redo on removal, Logout (named, own Cancel closes it) — has it. Page change: kept, not named (D3442 8) — I checked it is drawn at the app's top level and its draft survives the change. |
| Users row, archived row, Give access | 2 | pick, switch, page tabs, ☰ links, bell, Logout, Undo/Redo by the page's own judge — has it. **Escape: MISSING (F2).** |
| "Add a person" | 2 | as above — has it. **Escape: MISSING (F2).** |
| "+ New squadron", a squadron's place, a place's row | 2 | has it at the doors; no Escape exists there. |
| Inputs / SANS calendar settings | 2 | doors, page change, ✕, Escape — has it; Cancel and Save never ask. |
| "Add a holiday", "Every Monday", a sheet read in | 2 / always | doors, own ✕ and Escape, the Calendar's ✕ and Escape — has it. **Calendar asked for again at another date: MISSING (F3).** |
| Help's bug report | 2 | page change, Logout, a bell tap that changes the page — has it; pick and switch must not ask — I checked Help stays mounted across a pick, so nothing is lost. |
| Leave War windows | 2 | doors and Logout — has it; an Undo asks only for the picked-days panel — I checked the Required-figures panel survives an Undo, so its missing mark is right. |
| Tracker's "Edit details", "Edit poke-ball", flex settings | 2 | doors, surround, Escape, flex ✕ — has it; Cancel and Save never ask. |
| Quals' "Add qualification" | never alone | one box — must not ask; it does not. |

## Ranked scenarios still worth pressing (least-shared first)
1. **F3**, on a desktop: Calendar on May, sheet read in → SANS day → "Calendar…". Expected: sheet kept, or the card. Disproof: preview gone, no card.
2. **F2**, an open Users row with a role and a sign-in changed → Escape. Expected: the card. Disproof: row closed, no card.
3. **F1** on Admin → Users: Bandit's row open with two boxes changed → Undo of the step that gave him Plan → Discard. Expected: only "Undid: …". Disproof: the "…row changed while it was open…" toast.
4. **F6**, as written above.
5. The Tracker's "Edit details" with two boxes changed, the card standing, then a tap on the dark surround again. Expected: one card, still standing. Disproof: two cards, or the window closed. (Read: the tap answers the first card Keep editing and raises a second — the card reappears; harmless but worth one look.)
6. Phone, form scrolled out of view, the card standing from the ☰ menu, a tap on a button in the page body. Expected: Keep editing, the form brought back, and only the button he pressed acted on. Disproof: a different control takes the tap after the instant scroll.

## Explicit negatives — I checked, and found nothing
- **Typed work saved into the wrong squadron or the wrong man:** Keep editing changes nothing; Discard reaches the closing only through `closeOpen`, which leaves the focused box while the old squadron is still in view. Nothing.
- **Two cards for one press / an answer applied to another press:** one standing card at a time; a stale card (person, squadron or every form gone) answers Keep editing; a pick's answer rides in the press's own opts; an Undo's answer is held for one synchronous call and matched to the step and direction. Nothing.
- **An Undo or Redo taken twice or not at all:** the re-run calls the engine once; a re-run that meets another step or another form asks afresh. Nothing.
- **"Not saved" (D2594) bypassed:** every door still refuses before step 3a, and again after Discard. Nothing.
- **Logout half signed out:** Keep editing returns before anything closes; Discard then the Tracker's Stay leaves him signed in with the forms gone, as ruled (D3442 11). Nothing.
- **Asking where it must not:** Cancel and Save never reach the ask; one box closes quietly; search and filter boxes carry no count; self-saving boxes carry none; the holiday form's "On grid" hint counts only once he types in it. Nothing.
- **Refusing where nothing may be refused:** no new refusal. Nothing.
- **A keyboard Undo that skips the question:** every press of the app's Undo goes through `globalUndoEngine`; the Tracker's own Ctrl+Z stands aside while a card it asked stands. Nothing.
- **The browser's Back:** the app listens for none. Nothing to check.
- **A missing page-door caller:** I listed every caller of the store's `setPage`; each either asks or carries the `undrawn` mark at its own call. The bell's access-request tap and its OIL tap on his own squadron carry that mark; the brief's not-built list names "bell lines", not these two taps — confirm card 156 covers them.

## The open readings — my ruling on each
| Reading | Ruling |
|---|---|
| D3101, both (`UsersPanel.tsx` l.512, `useraccess-model.ts` l.98) | **Supported** — answered by D3167 and D3168; the marks are stale (F5.6). |
| D2730 (`UsersPanel.tsx` l.1872) | **His to decide** — still open on its row; G1 does not touch it. |
| D3293 (only Users' own filter and search clear at a pick) | **His to decide** — nothing of it is built; no code clears either. |
| The range counts by what the window acts on | Supported (one control one box, D3364 Q-B). |
| Opening a panel is not a box | Supported (a box counts by its value). |
| Remarks compared untrimmed | His to decide — a typed space counts; it errs toward asking. |
| A counter counts the shape Save would write | Supported (D3364 Q-G: only what is lost). |
| The presets view counts the event's draft plus the add row as one | **His to decide — it leans against D3413 144 A** ("never added up"): one box in each asks. The OIL tracker's one count does the same (award editor + person picked + the bar's boxes). Errs toward asking. |
| A day list whose award has gone counts 0 | Supported. |
| Keep editing's caret to the first box of the first form | Supported — ruled, D3442 3. |
| The late card hangs from the nearest control still on screen | Supported — ruled, D3442 4. |
| This question first, then the Tracker's | Supported for Logout (D3413 138 A); elsewhere a told reading, not contradicted. |
| An unchanged Input window closes with no question before the Tracker's | Supported for Logout (D3442 12); the code does it only there. |
| Which forms a page change loses is the `page` column | Supported — D3442 8. |
| The app's own page moves are not his press | Supported (D3413's told reading: a change he did not press asks nothing). |
| After "Send report" the Category left as picked is how the form stands | His to decide. |
| Help's form is not asked about at a pick or switch | Supported — nothing is lost there. |
| The ☰ row's menu closes in the same turn after the door | His to decide (not contradicted). |
| At an Undo, who is looking lapses…; a judge that throws counts as "closes" | Supported — both err toward asking. |
| Escape's card hangs from the ✕ | His to decide — D1626's own row calls it the agent's reading (F5.2). |
| The Tracker's seam answers "nothing" for one box | Supported (fewer close quietly). |
| A counter, not a flag, for "a card stands" | Supported — technical. |
| **Nobody listed:** in "Every Monday", choosing "a date" and then picking the date is two boxes, so that one act asks | His to decide. |
| **Nobody listed:** a press on the open Users row's own heading closes it silently | His to decide (F2). |
| **Nobody listed:** at a door the OIL credit bar's work is named "OIL tracker", where D3442 13 names it "OIL credits · Cinch" | For G1-6a — say so in its brief. |

## The tests (task 4) — what I can and cannot say
- Run and green: `msq-guard-discard-undo-inplace.test.tsx`. Its tests assert the premise before the press.
- The re-pointed older tests each name their ruling; one is left half empty (F4).
- `msq-guard-discard-float.test.tsx`, `msq-guard-count.test.tsx` and the three `g1-sheet-count*.test.tsx` files carry no line with the word "premise". I did not read them, so I cannot say their premises are asserted another way — a reader should open those five.
- I did not verify "fails before, passes after" for any new test: the copy has no earlier commit to run against.

## Tidiness note (filed, not fixed)
- **Is each piece needed where it sits?** `ui/guard.ts` still carries `closeShown`, `workSay`, `useGuardSection`'s two readers' "kept for G1-1" notes, `calendarOver` and `trackerBehindInfo`; G1-1 is built, so each should now be used or go. `state/pick.ts askBeforeEntering` has no caller.
- **Is it where a reader would look?** The same four lines that turn a form at risk into the card's shape (`name`, `open`, `el`) are written in `ui/guard.ts` (the seam's ask), `ui/FloatWindow.tsx leave` and `ui/trackerdiscard.ts`; F2's fix would add a fourth. One exported helper in `ui/guard.ts` would hold them.
- **Is any of it repeated?** `TRK_FORM_EL` (`ui/guard.ts`) and `WIN_EL` (`ui/trackerdiscard.ts`) are the same table twice. `TYPED` is declared three times (`ui/guard.ts`, `ui/lastcaret.ts`, `ui/DiscardCard.tsx`) with small differences.

## Files
- Report: `D:/raptor-work/325/reads/g1-read-fable.md`
- Proofs and logs: `D:/raptor-work/325/reads/fable-scratch/proof1-undo-second-note.test.ts`, `proof2-escape-admin.test.ts`, `proof3-calendar-reopened.test.ts`, `proof1.log`, `proof2.log`, `proof3.log`, and `vitest.config.ts` (the config that runs a proof from outside the copy: `cd D:/raptor-work/325/rc/raptor-port && npx vitest run <proof file> --config D:/raptor-work/325/reads/fable-scratch/vitest.config.ts --maxWorkers=2`, one file at a time).
