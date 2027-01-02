# [EVENT-WINDOW-ASKS] The design and the build plan (his D4991, D4992) — chat 732, 2 Jan 27

**Status: a draft by Opus. Not read yet, nothing built.** HIGH risk (a public holiday decides OIL and leave), so two blind readers before any building: Astra, then a fresh Opus (D4340, D4598). Then the plan's clearance (D4643). The two answers are settled; the readers judge the plan, never the answers.
The item: `OUTSTANDING.md` [EVENT-WINDOW-ASKS]. Full rows: D4991, D4992, D4990, D3413, D3613, D4942, D4980. His page and Astra's view: `../../mock/2027-01-02-event-window-asks/`. His page promised: the window closes by itself; "If you had typed in the window, it asks first"; the cost is opening the event again.

## What was read, and what it shows (2 Jan 27, `main` at 0f40643bf7 joined)

Everything below was READ in the code. Nothing was pressed or run.

1. **The closing signal exists.** `leavewar/state/store.ts` `eventsSig`, `eventsEpoch`, `stepChangesEvents`: the events of the period ON SCREEN compared before and after. Only `lwStore.write` (Undo, Redo) moves `eventEpoch`. `EventSheet.tsx` closes when it has moved, never where "Edit presets" was opened by itself (`presets`).
2. **The question exists.** `state/guard.ts` `askDiscardAt(opts, { step: { changes, restores: false } }, at)` asks each Leave War window's own `count.closesAt(changes)`. The event window's is `stepChangesEvents`. It takes `{ collection: 'lw.war', id, op: 'put', after: <Period> }`, which is what a holiday's plan already holds (`holidayPlan(...).writes`, pairs of period id and Period).
3. **Who writes a holiday:** `holidayRun` (add, change, remove) and `holidaysImport`. Their only screen is `ui/HolidaysPanel.tsx`: the form's Save, "Save and add another" and Delete, the wait that saves by itself (`useEffect` on `told`, `now`), and the import's Add (`addAll`). That Calendar window opens from the Leave War's ⚙ too, so the same holds there.
4. **A form can ask at any change already:** `FormCount.always` (`ui/guard.ts` `countAsks`), used for a sheet read in and a file picked. Every way out goes through `countAsks`: the ✕, Escape and a tap outside (`Sheet.tsx`), Undo and Redo, Logout, a squadron change, a period change.
5. **A page change alone closes nothing** (D3442): the window waits on the Leave War, drawn inside `#page-leavewar`, which then has the class `doze`, not `on`.

## Part 1: D4992, one change asks

In `EventSheet.tsx`, replace the count of boxes (`evBoxes`, `evOpened`, `nameBox`, `kindAt` / `hisKindAt`, and the "KNOWN TO MISCOUNT" note) by ONE yes-or-no, `changed`, and hand it on as `always`:

`count = { boxes: addBoxes, ...(changed ? { always: true } : {}), record, closesAt, holds }`

The ＋ row of "Edit presets" keeps its own count, from two; `askTypesBack` ("‹") is untouched and still asks for that row alone.

`changed` is true where any of these differs between the window NOW and the window UNTOUCHED, both worked out from the presets and the event as they stand now (so a change made in "Edit presets", or written on the event behind the window, is no change of his):

| Part | Compared | Why so |
|---|---|---|
| The name | the text Save would write (`textNow`, trimmed; else the lit preset's name), letter for letter | ph over PH differs. PH emptied by pressing another preset and then PH again is PH: put back |
| What is lit | `pick` against `openPick` | a preset or "Other…" pressed |
| The kind | under "Other…" only: `otherKind` against the event's own kind (`kindOf(orig)`) | a Work event, PH pressed, then "Other…", shows Public holiday and Save would write one. Today that counts as nothing |
| On grid | the letters he sees (`gridTyped ? grid : own ?? suggestion`; emptied = the suggestion) against the same untouched | typed and put back to what it showed is put back, even where the letters were the app's own |
| Days | `scope`; `mode` and `range` only while "A range" is lit | dates hidden by "This day" are not saved |

`formsOneByOne` stays for the OIL tracker. `FormCount.always`'s comments gain this third use.

**Nearby cases, each a test before the code:** ph over PH alone · the same with XY · typed and put back: the name, the letters, the kind, a preset, the dates, scope · PH, OFF, PH · a Work event, PH, "Other…" · an event named `ph` opened, OFF then PH (Save would write PH: asks) · a name with two spaces inside, untouched · a new event untouched (asks nothing), and with only "Other…" pressed (asks) · a preset renamed, deleted, re-lettered or reset in "Edit presets", the event untouched (asks nothing) · one change, then "Edit presets", then the ✕, a tap outside, Undo (asks), "‹" and Done (ask nothing of the event) · one box alone in the ＋ row (asks nothing), two (asks). Each way out once with one change. The roads of [EVENT-WINDOW-LEADS] 63: `D:/raptor-work/730/keep-asks/count.test.tsx`, `sequence.test.tsx`, `presses-part.txt`; they expect box counts of the old rule, so their expectations are rewritten to asked / not asked.

**A test that changes its answer (D4503), named in the closing report:** `src/ui/eventwindow-undo.test.tsx`, "one box changed: closed quietly": it expected one change to go without a question at an Undo; now it expects the question (D4992). Others that read the event window's `boxes` (`leavewar/ui/g1-sheet-count-b.test.tsx`, `ui/msq-guard-discard-lw.test.tsx` among them) are to be listed when run; not checked yet.

## Part 2: D4991, a holiday changed closes it, and asks first

1. **The store says what a holiday write would change, and nothing is written:** `holidayWould(draft | null, line | null)` and `holidaysImportWould(drafts)` return the changes in the shape of fact 2, from the same plan the write uses (`holidayPlan`; `withoutHoliday` for a delete; `holidaysImport`'s loop moved whole into one planner both call). Refused or nothing to write: an empty list. Handed over through `leavewar/sync.ts`, as the other holiday functions are.
2. **The store tells the closing:** in `holidayRun` and `holidaysImport`, `moved = stepChangesEvents(those changes)` before the write; then, FIRST inside the gesture, `if (moved && !cmdDeferEffect(bump)) bump()`, where `bump` adds one to `eventEpoch`. First, so that the repaint already finds it moved (`lwStore.write` has the same order); deferred, so that a refused save closes nothing. Never in `updateWar` or the gesture itself: "Edit presets" would close its own window.
3. **The Holidays window asks** through one helper in `HolidaysPanel.tsx`: changes empty, or no window asks: write at once. Else the card hangs from the button pressed. Keep editing: nothing written, the holiday form, the sheet read in and the event's typing all as they were. Discard: the same save is run again, planned afresh; refused by then, it says why, closes nothing and the event's typing stands. The event window is never closed by hand here: only the signal closes it, after a real change.
4. **The wait that saves by itself** goes through the same helper. Believed unreachable with a question up (a period that has only just come to cover the dates cannot already hold an open event window): prove it with a test, or, if it can be met, show it.
5. **"Keep editing" on another page.** `DiscardCard.tsx` `backToHisBox` would look for the event window's box on the hidden page: no box takes the keys, and the page shown may be scrolled by a measure of nothing. So a form on a page not shown (`closest('.page:not(.on)')`) is left out there; where none is left, the keys go back to the button pressed and nothing scrolls. Admin's hidden sections are on the shown page and keep their way back. It cures the same at an Undo pressed on another page.
6. **The question names the event.** On its own page the grey line stays "Event 1" / "New event". While the Leave War is not the page shown, it has to say which event and where, or it reads as the holiday itself. Draft: **"Leave War event: Camp, 14–15 Jul"**, and "Leave War: new event"; the event as it was opened, never what he has typed. By the count's own `name` (`state/guard.ts` FormCount), read at the ask. New words: a fresh Opus reviews them (D4345), and he sees them on the card's picture before they are built (D1625).

**Nearby cases, each a test before the code:** add, change, delete and import, each with the window untouched (closes), with one change (asks; both answers) · the kept pair `eventwindow-otherpage.test.tsx.txt` (Save, Delete) · a holiday of another period (nothing) · moved from this period to another and back (both) · an import into two periods, and into the other alone · refused: all Event rows used, a period's edge, gone since; a Save that changes nothing; an import only looked at, or whose Add stops to be checked (nothing closes) · a command refused at the store · a new event's window · "Edit presets" under an event (closes), and by itself (stays) · a preset changed in the window does not close it · one Undo after it takes back the holiday alone · the card up, Logout · the OIL list that a new public holiday opens still opens · a mouse button held (D4980): nothing written, pressed again it works.

## To put to him with this plan (one question, its picture from the built app)

**"Move…" in the event window** closes it and drops what is not saved, with no question however much was changed (`EventSheet.tsx`, the press on "Move…": read, not pressed). Should it ask too? Recommended: yes, the same question. Left open by D4992. "Delete" takes the event itself, so it asks nothing more (the agent's reading).

## Order, size and checks

- **Tier: FULL** (questions 1 and 3: OIL and leave rest on the holiday kept; 5 and 6 no, but a question appears at presses that never had it), so **walk first, then the code reads** (D4692, in doubt). Scenarios by Astra and a fresh Opus, blind. Two fresh Opus walkers (D4365), phone and desktop. Code reads at high risk: two Astras and one Opus.
- Order: the readers → the words and the card's picture, with the "Move…" question → tests failing → part 1 → part 2 → pull request → walk → fixes → reads → the full check → his look.
- No new route for `find-your-way.md`: nobody sets out to do this. No new thing saved: `data-schema.md` unchanged. `feature-impact.md`: one line, the Holidays window now closes the event window.
- `store.ts` has Windows line endings. Pull request 1117 is live and joined here. No other open branch changed these files on 2 Jan 27, compared by git: look again before building.
