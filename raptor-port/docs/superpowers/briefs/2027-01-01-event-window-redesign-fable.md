*A fresh Fable, 1 Jan 27, for chat 722 ([EVENT-WINDOW-LEADS] 27, 28, 42; [FAILED-FIX-TRIAL]); its order: `D:/raptor-work/722/fable/order.md`. As handed back.*

# Two faults of the event window: cause and one design each (read only; nothing run, no file changed)

Files, all under `D:/raptor-work/chats/Raptor/distracted-kowalevski-71a12d/raptor-port/`: `src/leavewar/ui/EventSheet.tsx` (ES), `src/leavewar/state/store.ts` (ST), `src/leavewar/engine/eventlist.ts` (EL), `src/leavewar/ui/bidpicker.css`, `src/leavewar/ui/eventover.test.tsx`, `src/leavewar/eventover-store.test.ts`, `e2e/eventfoot-leavewar.spec.ts`.

## X1. A finger's press on Done lost

**Cause.** `pressing` ends at `pointerup` (ES 227). A mouse leaves the box at its `mousedown`, before `pointerup`, so `showProblem` (ES 246–256) waits for the click. A finger leaves the box after `pointerup` and before `click`, so `showProblem` takes the "not pressing" branch (ES 247) and changes the sentence at once.

- Order for the put-right press: `pointerdown` (ES 218–225) → `pointerup` (`pressing=false`) → box left → `updateEventType` succeeds (ES 484) → `boxDone(null)` → `setProblem('')` → the sentence leaves the buttons' row (ES 540).
- The sentence is a full line of that row (`.bidsheet .note.warn`, `flex-basis:100%`, `bidpicker.css` 438) and the window is fixed by its foot (`.bidsheet`, `bottom:14px`, line 59). So Done and ‹ drop 23px before the click, and the click lands on the window.
- The first fix only reset `typesErr` at the next `pointerdown` (ES 222). That cures "held a second time". It does nothing when the words go, where `typesErr` plays no part.
- The 29 Oct fix (`eventslist.test.tsx`, "R3: the refusal shows once the press on Done has finished") cured the same fault for a mouse's order only.

**Nearby cases, each failing today.**
1. `eventover.test.tsx`, a finger's order with a refusal standing: type a good name, `pointerDown(done)`, `pointerUp(done)`, `blur(box)`. Expect the sentence still there. Then `click(done)`; expect the event view. Today the sentence is gone straight after the blur.
2. Same file, the coming: bad name, `pointerDown`, `pointerUp`, `blur`. Expect no sentence yet. Then `click(done)`; expect the presets still up with the sentence; a next press leaves. Today it is drawn at the blur.
3. `e2e/eventfoot-leavewar.spec.ts`, by `tap()` on a phone, once from an event and once from the Events list (Done there goes back to the list), each by Done and by ‹: the order's presses. Expect one tap to leave, and Done's box not to move between the tap's start and its click.
4. Same file, suspected only: with the sentence standing and the name put right, one tap on another row's kind button, ＋ or "Reset to standard" is lost the same way; and a bad name followed by one tap on another row's kind is lost as the sentence comes.

**Design: the sentence never changes inside a press, and a press lasts until its click.**
1. In the effect at ES 216–236, `pressing` becomes true at `pointerdown` and false at that press's `click` (document, capture), at `pointercancel`, or about 0.7 s after a `pointerup` that no click follows. Clear the timer at the next `pointerdown` and on clean-up.
2. Nothing else changes. `boxDone` → `showProblem` already carries both the coming and the going, and its wait-for-click path then serves a finger too.
3. What goes from the first fix:
   - The comment at ES 220–221; its premise (the click falls on the sentence) no longer happens.
   - The test at `eventover.test.tsx` 173, "a finger on Done whose tap is lost as the sentence comes", is rewritten as case 2. It used to expect the sentence on screen straight after the box is left and the tap lost. It will expect nothing drawn until the tap's click has reached Done, then held once. Allowed by D2030. Its last line (the next tap leaves, not held twice) stays.
4. What stays: the `typesErr` reset at `pointerdown` (still needed for a press dragged off Done), the per-view `refused`, and `turn` clearing the presets' refusal.

**Rejected.**
- Keeping the sentence's space open: something he would newly see, and D4951 says the presets' messages stay as they are.
- Saving the box after the click: the pressed ✕ or kind would run before a waiting rename and could hit the wrong row.
- No guard is simpler.

**Could break.** The sentence for a finger now shows a moment later, after the tap. A press that never clicks shows it within 1.5 s (the existing fallback). The mouse tests (`eventslist.test.tsx` R3 ×2, `eventover.test.tsx` 182) keep their order and should pass unchanged.

**He sees nothing new.** To press: phone, Saber, Edit presets, PH → "Off day", Done (held, words shown), name → "PH day", Done once: gone. Same by ‹ and from the Events list. On a computer one click, as now.

## X2. An event's own days in its way

**Cause.** The window tells Save only a name (`was`, ES 376). `eventPlan` works out the extent of "its own event" again at Save from the live grid: `eventAt(p, e.line, e.date, state.eventDefs)` (ST 5098–5100). Since the first fix that run is joined by the kind shown (`sameDay`, EL 37–41), which reads the presets, and the presets change inside the same window.

- After PH is renamed, Mon, Tue, Thu and Fri (no tag) are notes and Wed (own tag) is a holiday. The live run on the cell is Mon–Tue.
- The window's kind is still `off` (`otherKind`, ES 292). In the walk at ST 5113–5124 Wed is "same" and Thu–Fri are not, so they are pushed as in the way (ST 5122).
- The event then goes to a free row (ST 5125), and only Mon–Tue leave the old row (ST 5146).
- Delete shares it: ES 418 sends no `was`, so only the live run goes.

**Nearby cases, each failing today.** In `eventover-store.test.ts`, with the new fields `wasFrom`/`wasTo`. Set-up for S1–S3 and S5: `holidayAdd` PH on WED, then PH as a repeat MON–FRI.
- S1: rename PH → "Holiday", then `eventLanding` and `saveEvent` (repeat MON–FRI, "PH", kind `off`, was "PH", span MON–FRI). Expect line 0, nothing in the way, row 0 PH ×5, row 1 empty, one list line, one Undo back. Today: row 1 PH ×5 and row 0 `- - PH PH PH`.
- S2: the preset's kind changed to Off day instead, draft kind null. Expect row 1 empty. Today Wed is "in the way" and the event is doubled.
- S3: after the rename, an empty word over the span. Expect row 0 empty. Today `- - PH PH PH`.
- S4: "Camp" ×5 opened whole, WED made "Off day" behind it, saved as "Camp 2". Expect row 0 `- - Off day - -` and row 1 Camp 2 ×5. Today "Camp" stays on Thu–Fri.
- S5: opened on TUE (date TUE, span MON–FRI), rename, repeat TUE–FRI. Expect nothing in the way.
- S6: MON "Ex" tagged Work, TUE–WED "Ex" notes, opened on TUE (span TUE–WED); preset "Ex" (Work) added; saved MON–WED as No leave. Expect MON in the way, named alone, and kept. Today MON counts as its own and is written over with no word.
- In `eventover.test.tsx`: the order's presses through the window (no amber line; Save leaves row 1 empty), and Delete after the rename takes all five days.

**Design: the window says which days it was opened on; Save never asks the grid again.**
1. ES: read the event once as the window opens, `eventAt(period, line, date, defs)`, for every window that is not new. The drag's `swept` (ES 154) becomes this one read. Keep its `from`, `to`, `text`.
2. ES: the draft (ES 376) and the whole-run Delete (ES 418) send `was`, `wasFrom`, `wasTo`.
3. ST `EventSave`: two optional fields. `eventPlan`'s own event becomes:
   - none for a new one;
   - the bar over the cell if it is named `was` (as now);
   - else, with a span sent, every day of the span on that row, under no bar, whose name is still `was` (by `defKey`). No preset is read;
   - with no span sent (the list's ✕, older callers), as today.
   `ownDay` becomes "is one of those days". `moves` becomes "a bar, or every own day lies inside the dates". `tagKept`, `left` and `gone` keep their meaning.
4. ST 5113–5124: a stretch of another event ends where an own day begins (clip `z`), because a live run can now reach across own days (S6).
5. Nothing of the first fix goes: `sameDay`, `eventAt` with the presets and `tagKept` stay, so the list, its ✕, a drag and Save still read a form's PH and a grid's PH side by side as one. What goes is ST 5098–5100 reading the extent live when a span was sent.

**Rejected.**
- Own = the run of one name: it would swallow a same-named event of another kind, which the test "the same name of another kind is another event" forbids.
- A guard refusing a preset change while events follow it: it changes D644/D645 and costs far more.

**Could break.**
- Nothing where the grid has not changed behind the window: the span equals the live run.
- Older store tests send no span and are untouched, including "a day of the run that is another event by now is not taken", which speaks for the list's ✕.
- Through the window, days after a changed middle day are now the window's own (S4). That is a change from today, and it matches the title's dates.
- A day inside the span that an Undo gave the same name but another kind counts as its own (suspected edge, not tested).
- After a preset's kind change, Save writes the kind the window shows on every own day, so a form-made holiday in the run follows it.

**He sees nothing new.** To press: the order's presses. No amber line; Save leaves PH Mon–Fri on Event 1 only; the Events list shows one line. Delete from that window takes all five days. Same on a phone.

## Not checked
- Nothing was run: no app, no test. The finger's event order is the order's own observation plus how browsers send a tap; I did not measure it.
- A real iPhone may keep the box active when Done is tapped (ES 264–267 handles that inside the click); not verified.
- That Undo can be pressed behind the event window only on a touch screen is read from `docs/superpowers/briefs/2026-12-22-undo-boxes-list.md`, not pressed.
- Not read: `Sheet.tsx` whole, `gridguard.ts`, `eventfoot.ts`, `Matrix.tsx`, `holidayPlan`, `moveEventProblem`.

FIND X1 | TODAY | Saber ; Leave War, Edit presets, on a phone ; PH's name to "Off day", Done (held), name to "PH day", Done once: the window stays | D2030: breaks it
FIND X2 | TODAY | Saber ; Leave War, Events list ; PH on Wed by the Holidays form, PH Mon–Fri as "Repeat each day", its pencil, Edit presets, PH renamed "Holiday", Done, Save: PH all week on Event 2 and Wed–Fri on Event 1 | D4950: breaks it
FIND 3 | TODAY | Saber ; Leave War, Events list ; the same set-up, pencil, Edit presets, PH renamed "Holiday", Done, Delete: only Mon–Tue go under a title of five days (read, not pressed; cured by X2's step 2)
FIND 4 | TODAY | Saber ; Leave War, Events list ; the same set-up, pencil, Edit presets, PH's kind pressed to "Off day", Done, Save: the amber line names 18 Nov, its own day, and the event is doubled (read, not pressed; cured by X2)
FIND 5 | TODAY | Saber ; Leave War grid ; "Ex" as Other… Work on Mon, "Ex" as Note on Tue, tap Tue, Edit presets, add preset "Ex" Work, Done, Other…, No leave, A range Mon–Tue, Repeat each day, Save: Monday's event is written over with no amber line (read, not pressed; cured by X2's steps 3–4) | D4950: breaks it
FIND 6 | TODAY | Saber on a phone ; Leave War grid ; an "Off day" on Tue opened, Name "Camp", Save, tap Tue, Undo in the top bar, Delete: the Off day that came back is deleted under a window that says Camp (`deleteEvent` reads no `was`; read, not pressed) | D4360: ruled, not built
FIND 7 | NO PRESSES KNOWN | read only: a preset's name typed, then one click or tap on that same row's kind button or ✕, may be lost by mouse and finger alike, because the row is keyed by its name (ES 477) and is rebuilt as the box is left; not pressed
