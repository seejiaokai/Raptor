# [EVENT-WINDOW-ASKS] The design and the build plan (his D4991, D4992) — chat 732, 2 Jan 27

Files it changes: raptor-port/src/leavewar/ui/EventSheet.tsx, raptor-port/src/leavewar/state/store.ts, raptor-port/src/leavewar/sync.ts, raptor-port/src/ui/HolidaysPanel.tsx, raptor-port/src/ui/DiscardCard.tsx, raptor-port/src/ui/guard.ts, raptor-port/src/state/guard.ts

**Status: by Opus (chat 732), read by Astra and a fresh Opus, blind to each other (chat 733, 2 Jan 27): both "build with these changes", all put in below; nothing built.** HIGH risk (a public holiday decides OIL and leave; D4340, D4598). Its clearance (D4643): `plan-gate.mjs state` says. The two answers are settled; the readers judge the plan, never the answers.
The item: `OUTSTANDING.md` [EVENT-WINDOW-ASKS]. Full rows: D4991, D4992, D4990, D3413, D3613, D4942, D4980. His page and Astra's view: `../../mock/2027-01-02-event-window-asks/`. His page promised: the window closes by itself; "If you had typed in the window, it asks first"; the cost is opening the event again.

## What was read, and what it shows (2 Jan 27, `main` at 0f40643bf7 joined)

Everything below was READ in the code, by the writer and both readers. Nothing was pressed or run, "Move…" aside (pressed 2 Jan 27: it drops what is not saved).

1. **The closing signal exists.** `leavewar/state/store.ts` `eventsSig`, `eventsEpoch`, `stepChangesEvents`: the events of the period ON SCREEN compared before and after. Only `lwStore.write` (Undo, Redo) moves `eventEpoch`. `EventSheet.tsx` closes when it has moved, never where "Edit presets" was opened by itself (`presets`).
2. **The question exists.** `state/guard.ts` `askDiscardAt(opts, { step: { changes, restores: false } }, at)` asks each Leave War window's own `count.closesAt(changes)`. The event window's is `stepChangesEvents`. It takes `{ collection: 'lw.war', id, op: 'put', after: <Period> }`, which is what a holiday's plan already holds (`holidayPlan(...).writes`, pairs of period id and Period).
3. **Who writes a holiday:** `holidayRun` (add, change, remove) and `holidaysImport`. Their only screen is `ui/HolidaysPanel.tsx`: the form's Save, "Save and add another" and Delete, the wait that saves by itself (`useEffect` on `told`, `now`), and the import's Add (`addAll`). That Calendar window opens from the Leave War's ⚙ too, so the same holds there.
4. **A form can ask at any change already:** `FormCount.always` (`ui/guard.ts` `countAsks`), used for a sheet read in and a file picked. Every way out goes through `countAsks`: the ✕, Escape and a tap outside (`Sheet.tsx`), Undo and Redo, Logout, a squadron change, a period change.
5. **A page change alone closes nothing** (D3442): the window waits on the Leave War, drawn inside `#page-leavewar`, which then has the class `doze`, not `on`.

## Part 1: D4992, one change asks

In `EventSheet.tsx`, replace the count of boxes (`evBoxes`, `evOpened`, `nameBox`, `kindAt` / `hisKindAt`, and the "KNOWN TO MISCOUNT" note) by ONE yes-or-no, `changed`, and hand it on as `always`.

**Two forms, each with its own answer and its own name** (both readers: one count named "Event presets" where the event's name was at risk). By the count's `parts`, as the OIL tracker does (`OilTracker.tsx`; `state/guard.ts` FormCount `parts`, `sheetask.ts` askSheet): the event, `{ boxes: 0, always: changed, name, record, closesAt }`, and, while "Edit presets" shows, the ＋ row, `{ boxes: addBoxes, name, closesAt }`, from two. Opened by itself ("Edit presets" of the Events list) there is the ＋ row alone, no `closesAt`, named as today. The window's own answer, for Escape and a tap outside, is that either asks; `holds` stays the window's. `askTypesBack` ("‹") still asks for the ＋ row alone. Names: part 2, point 6.

`changed` is true where any of these differs between the window NOW and the window UNTOUCHED, both worked out from the presets and the event as they stand now (so a change made in "Edit presets", or written on the event behind the window, is no change of his):

| Part | Compared | Why so |
|---|---|---|
| The name | the text Save would write (`textNow`, trimmed; else the lit preset's name), letter for letter | ph over PH differs. PH emptied by pressing another preset and then PH again is PH: put back |
| What is lit | `pick` against `openPick` | a preset or "Other…" pressed |
| The kind | under "Other…" only: `otherKind` against the event's own kind (`kindOf(orig)`) | a Work event, PH pressed, then "Other…", shows Public holiday and Save would write one. Today that counts as nothing |
| On grid | the letters he sees (`gridTyped ? grid : own ?? suggestion`; emptied = what would print, `hint`, so "!!!" with its dot is no change) against the same untouched | typed and put back to what it showed is put back, even where the letters were the app's own |
| Days | `scope`; `mode` and `range` only while "A range" is lit | dates hidden by "This day" are not saved |

**Save and the question give the same answer on letters put back (Astra).** Today XY, then PH again, on a PH that follows its preset, is handed to Save as letters of its own: a later change of the preset's letters passes that day by, and with a kind of its own beside them it stands on its own (D4971) and parts from the PH next to it. So where the name stands and the box shows again what it showed untouched, `lettersAsIs` is true: nothing is handed in, and each day of a run keeps its own. Letters typed on a NEW event, or under another name, are his as today. Tests, each proved by changing the preset's letters afterwards: a follower; a holiday made on Inputs; an event standing on its own; a run; a merged bar.

`formsOneByOne` stays for the OIL tracker. `FormCount.always`'s comments gain this third use.

**Nearby cases, each a test before the code:** ph over PH alone · the same with XY · typed and put back: the name, the letters, the kind, a preset, the dates, scope · PH, OFF, PH · a Work event, PH, "Other…" · an event named `ph` opened, OFF then PH (Save would write PH: asks) · a name with two spaces inside, untouched · a new event untouched (asks nothing), and with only "Other…" pressed (asks) · a preset renamed, deleted, re-lettered or reset in "Edit presets", the event untouched (asks nothing) · one change, then "Edit presets", then Escape, a tap outside, Undo (ask, and name the event), "‹" and Done (ask nothing of the event), "‹" and then the ✕ (asks); one change and two boxes of the ＋ row: both named · one box alone in the ＋ row (asks nothing), two (asks). Each way out once with one change. The roads of [EVENT-WINDOW-LEADS] 63: `D:/raptor-work/730/keep-asks/count.test.tsx`, `sequence.test.tsx`, `presses-part.txt`; they expect box counts of the old rule, so their expectations are rewritten to asked / not asked.

**A first draft of these tests, not run:** `D:/raptor-work/733/tests/eventwindow-asks.test.tsx` (to `src/leavewar/ui/`).

**Tests that change their answer (D4503), each named in the closing report, all because D4992 asks at one change:**
| File | Test | Was | Will be |
|---|---|---|---|
| `src/ui/eventwindow-undo.test.tsx` | "one box changed: closed quietly" | no question | asks |
| same | "an older event back on the very day it was opened on" ("Other…", then Undo) | closes | asks; Discard, then the rest |
| same | "a step that is refused, or finds nothing to do" | reaches the refusal | answer Discard first, or it proves nothing |
| `src/ui/msq-guard-discard-oil.test.tsx` | the event's presets opened from an event, one box in each, Escape | closes | asks for the event alone |
| `src/ui/msq-guard-discard-warswitch.test.tsx` | the "Event" line, an Undo into another period | no question | asks; unrelated steps of this period stay quiet |
| `src/ui/msq-guard-discard-names.test.tsx` | "New event", "Event 1" | drawn with another page shown | go to the Leave War first; the long names beside them |
| `src/leavewar/ui/eventsheet-outofdate.test.tsx` | "a day not published, and a weekend, are not named" | PH, ✕: gone | Discard before the next day is opened |
| `e2e/eventfoot-leavewar.spec.ts` | the D4742 test | Off day, ✕: gone | answer the question first |
| `src/leavewar/ui/g1-sheet-count-b.test.tsx`, `eventpreset-keep.test.tsx` ("counts once") | the event window's numbers | 1, 2, 3, 4 | asks / does not ask, every untouched and put-back case kept |
`src/ui/msq-guard-rollcall.test.ts`: the new question, and its check after an answer, go on its list. `msq-guard-discard-lw.test.tsx` should not change.

## Part 2: D4991, a holiday changed closes it, and asks first

1. **The store says what a holiday write would change, and nothing is written:** `holidayWould(draft | null, line | null)` and `holidaysImportWould(drafts)` return the changes in the shape of fact 2, from the same plan the write uses (`holidayPlan`; `withoutHoliday` for a delete; `holidaysImport`'s loop moved whole into one planner both call). Refused or nothing to write: an empty list. Handed over through `leavewar/sync.ts`, as the other holiday functions are.
2. **The store tells the closing:** in `holidayRun` and `holidaysImport`, `moved = stepChangesEvents(those changes)` before the write; then inside the gesture `if (moved && !cmdDeferEffect(bump)) bump()`, where `bump` adds one to `eventEpoch` AND tells the readers (`notify`), as `lwStore.write` does: the holiday writers repaint at once, inside the command, before a deferred number has moved (Astra). Once for the whole of a move or an import; deferred, so that a refused save closes nothing. Never in `updateWar` or the gesture itself: "Edit presets" would close its own window.
   **A command refused at the last step is told as refused** (Astra): both writers use `gestureAnswer`, not `gesture`, and hand its reason back. Today they answer "done" and the form closes, or the import's list goes, with nothing saved. No press is known that reaches it; it is in the two functions this job changes, and "a refused save closes nothing" rests on it. The form and the import's list stay and say why, no OIL list and no notice comes.
3. **The Holidays window asks** through one helper in `HolidaysPanel.tsx`: changes empty, or no window asks: write at once. Else the card hangs from the button pressed. It names every part of a Leave War window that would close and asks. Keep editing: nothing written, the holiday form, the sheet read in and the event's typing all as they were, the keys back on that button, nothing scrolled, on whichever page: these forms give the card no box of their own to go to (the Calendar stays open across pages, and over the Leave War the keys went under it). Discard: if the form, or the import's list, still stands, the same save is run again, planned afresh (the import's own "read again at Add" too); refused by then, it says why, closes nothing and the event's typing stands. Gone by then, nothing is written. The event window is never closed by hand here: only the signal closes it, after a real change.
4. **The wait that saves by itself CAN meet the question** (both readers): a holiday of the period on screen moved to a year with no period, Save, "Create the 2028 leave period": the form saves by itself and takes the holiday off the period the event window stands on. Through the same helper, and the card hangs from the form's Save, the button pressed being gone (D3442, reading 4). Asked once: the wait ends as the question is put (`setTold('')`). Keep editing: nothing written, the period made stays, both drafts stay, and it is never tried again by itself, a later Undo and Redo of that period included; he presses Save, which asks afresh. Discard: saved, and the event window closes. While something is held (D4980) no question comes and nothing is written: the wait ends the same way.
5. **"Keep editing" on another page.** `DiscardCard.tsx` `backToHisBox` would look for the event window's box on the hidden page: no box takes the keys, and the page shown may be scrolled by a measure of nothing. So a form on a page not shown is left out there, by the one test of it the app has (`ui/sheetfocus.ts`, which already tells a hidden page from the Tracker's own; no second one); where none is left, the keys go back to the button pressed and nothing scrolls. Admin's hidden sections are on the shown page and keep their way back. It cures the same at an Undo pressed on another page.
6. **The question names the event.** The words, drafted by chat 732, adjusted by a fresh Opus (D4345, 2 Jan 27) and shown to him in picture (D1625; his page, `../../mock/2027-01-02-event-window-move/`):
   - an event already there: **Leave War event: Camp, 14–15 Jul**, **Leave War event: Camp, 14 Jul**;
   - a new one: **New Leave War event, 14 Jul**, or with no dates yet **New Leave War event**;
   - the ＋ row of "Edit presets": **Leave War event presets**.
   The name and dates the window opened with, never what he typed; the name through `oneName` first (a "·" in it reads as two forms); dates by `compactSpan`. From the Holidays window these always, whatever page is shown; at every other way out only while the Leave War is not the page shown, else "Event 1", "New event", "Event presets" as today. `name` is a getter, read at the ask: a page change does not draw the window again.

**Nearby cases, each a test before the code:** add, change, delete and import, each with the window untouched (closes), with one change (asks; both answers) · the kept pair `eventwindow-otherpage.test.tsx.txt` (Save, Delete) · a holiday of another period (nothing) · moved from this period to another and back (both) · an import into two periods, and into the other alone · refused: all Event rows used, a period's edge, gone since; a Save that changes nothing (a one-day holiday or a bar: a run of one word is made a bar even unchanged, [EVENT-WINDOW-LEADS] 53, so it rightly closes); an import only looked at, or whose Add stops to be checked (nothing closes) · a command refused at the store · a new event's window · "Edit presets" under an event (closes), and by itself (stays) · a preset changed in the window does not close it · one Undo after it takes back the holiday alone · the card up, Logout · a holiday moved to a year with no period, the period made: both answers, Escape, a held press, a refusal, Undo and Redo of the period after Keep editing · the Calendar over the event window on the Leave War: the name, the keys · "Edit presets" showing over a changed event, a holiday saved · "Save and add another" twice: the second asks nothing · Logout and a squadron pick from Inputs: the long name, the page still · a holiday form half filled and the event changed, Logout: both named, the keys in the form in sight · a refusal at the store's last step, before and after Discard, all four buttons · who reads the number as he is told · the OIL list that a new public holiday opens still opens · a mouse button held (D4980): nothing written, pressed again it works.

## "Move…": put to him 2 Jan 27, built by his answer
It closes the window and drops what is not saved, with no question (pressed: Camp renamed and made Work, moved to 10 Jul, still "Camp", an Off day). His page, `../../mock/2027-01-02-event-window-move/`, Question 1:
- **1A, recommended:** asks at one change, naming the move, as his D4332 has it for the drag window: "Move Camp without your changes?", the grey line "The new name and kind won't be saved." ("The new name won't be saved."; three or more, "Your changes won't be saved."; no name, "Move this event without your changes?"), "Move" and "Keep editing". The agent's reading: a press beside it closes it as Keep editing, as on every card but "Discard what you typed?" (D4942).
- **1B:** "Discard what you typed?". **1C:** as today.
Asked before `onClose()`, hung from "Move…". Test both answers, then Cancel of the move itself. **The rest does not wait for this answer.**
"Delete" takes the event itself, so it asks nothing (the agent's reading).

## Left, on purpose
- A pick held by its place in the list ([EVENT-PICKED-PRESET]): a preset above it removed can light the one the event opened with, and nothing is asked. Its own job.
- "Done" in "Edit presets" drops a preset half typed: D4622, built and not live on `claude/lw-foot-bars-603`, which changes `EventSheet.tsx` too. Whichever comes second keeps both.
- Found beside it and filed, [EVENT-WINDOW-LEADS]: an import's list lost as the browser is narrowed; the event window closing at a Delete that was refused.

## Order, size and checks

- **Tier: FULL** (questions 1 and 3: OIL and leave rest on the holiday kept; 5 and 6 no, but a question appears at presses that never had it), so **walk first, then the code reads** (D4692, in doubt). Scenarios by Astra and a fresh Opus, blind. Two fresh Opus walkers (D4365), phone and desktop. Code reads at high risk: two Astras and one Opus.
- Order: the readers (done) → the words and the card's picture, with the "Move…" question (done) → tests failing → part 1 → part 2 → pull request → walk → fixes → reads → the full check → his look.
- No new route for `find-your-way.md`: nobody sets out to do this. No new thing saved: `data-schema.md` unchanged. `feature-impact.md`: one line, the Holidays window now closes the event window.
- `store.ts` has Windows line endings. Pull request 1117 is live and joined here. No other open branch changed these files on 2 Jan 27, compared by git: look again before building.
