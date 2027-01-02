# Undo over a preset's refused box: the cause and the redesign, by a fresh Fable, 2 Jan 27 ([EVENT-WINDOW-LEADS], the sheet's S3; [FAILED-FIX-TRIAL] 17)

Its report whole, as handed back; built the same hour. Its FIND 2 was mended with it (S10).

**Redesign of the "Undo tap over a refused preset name" fault — a design only, nothing run, nothing changed in the project (high thinking).**

## Cause

The reason a refused name holds a press lives in the window (`EventSheet.tsx`: `typesErr`, set in `boxDone` while `leaving` is true, spent by `heldOnce`). Only the window's own ways out ask it: Done, ‹, the backdrop, Escape. The top bar's Undo never asks; the failed fix guessed instead, by comparing the box's words in `offCaret`, and that guess only works while the box still has the keys at the click. By a real finger the box is left at `mousedown`, before the click, so `offCaret` finds no box and runs the Undo. The window's hold is set and waiting, but nobody reads it.

## The design: Undo, Redo and the grey arrow ask the window's own hold

One mechanism for every press: `heldOnce`. The top bar reaches it by the road the window already uses to tell Undo things, its count (`FormCount`, beside `closesAt`).

**1. `src/state/guard.ts`**
- `FormCount` gains `holds?: () => boolean`: "a box of this form, left by the press now being made, refused its words; the reason is to be read, so the press does nothing else. Asked once a press, answered once."
- New export `warPressHeld(): boolean`: asks `count?.().holds?.()` of every sheet in `sheetsNow()`, each at most once and each in a try/catch, and returns true if any said true. A throw counts as false, so a press is never lost for good.

**2. `src/leavewar/ui/EventSheet.tsx`**
- `count` gains `...(view === 'types' ? { holds: heldOnce } : {})`. It applies in both openings, since `count` is always handed to `Sheet`.
- Nothing else changes: `heldOnce`, `typesErr`, `leaving`, `down`, `tell`, `boxDone` and the two boxes stay as they stand.

**3. `src/ui/topstate.ts`, `offCaret`** (its three callers are unchanged)

```ts
const offCaret = (body: () => void) => {
  const a = typeof document === 'undefined' ? null : document.activeElement as HTMLElement | null
  const typing = !!a && a !== document.body && (editingText() || a.matches('[data-saves-itself]'))
  if (warPressHeld()) return
  if (typing) { a!.blur(); setTimeout(body, 0); return }
  body()
}
```

- **Taken out:** `box`, `typed` and the comparison `box.value === typed`, and its comment sentence. They are needless now.
- **Order matters, three ways:**
  - `typing` is read before the question, because the window may leave the box while answering.
  - The question is asked in the click itself, never on a timer. The window's own `tell` runs at the end of that click and clears the hold.
  - The 0-timer before `body` stays. Inside one click React draws nothing between the save and the Undo, so without it the Name box would keep showing the undone name when the presets are opened from the Events list.
- **Why ask first:** `heldOnce` sets `leaving` itself before it leaves the box, so the hold does not depend on a `pointerdown` having been heard.

**Nothing changes in** `Sheet.tsx` (its shield already lets a lit or grey-but-tappable Undo or Redo through), `ui/guard.ts`, `undo-wire.ts` or `sheetfocus.ts`.

**Rejected:** the window eating the click itself on the way down. It would need a second list of which outside controls it may eat, beside the shield's, because the backdrop and the shield's taps must still reach the window's own close, which asks "Discard" first.

## The nearby cases

1. **Undo, Redo; Name, letters; both openings.** All three presses pass `offCaret`; both boxes call `boxDone`; the count carries `holds` from an event and from the Events list alike.
2. **Both orders.**
   - Box left before the click: the refusal sets `typesErr` at `mousedown`, the click finds it and is held, and `tell` draws the reason after the click.
   - Box still holding the keys: `heldOnce` leaves it inside the click, it is refused and held, and the reason is drawn as that click ends.
3. **A name accepted.** Saved at the `mousedown` or by `heldOnce`, not held, and the Undo takes back that one step. From an event the window then closes (D4990); from the list it stays and shows the old name.
4. **A refusal met by an earlier press.** Every `pointerdown` clears `typesErr`, so the next tap on Undo undoes at once.
5. **Grey Undo, drag-off, long press.**
   - Grey Undo on a screen that cannot hover: goes through `greyTap` to `offCaret`, is held, and raises no "Nothing to undo" note over the reason.
   - Dragged off: no click, so nothing runs; if the box was left, the reason comes 0.7 s after the lift and holds nothing later.
   - Long press: the 0.7 s counts from the lift, so a click that follows is held like a tap.
6. **"Discard what you typed?" due at the same press.** The held press takes no step, so no card; the card comes at the next tap, before the step. This differs on purpose from the backdrop, whose own press is the one that would lose the boxes.
7. **Other top-bar buttons and a page change.** Untouched: still the shield's tap outside, or the door's silent drop.
8. **Unmarked self-saving boxes elsewhere.** `offCaret`'s test of what to leave is the same as the committed one, and `warPressHeld()` is false where no window offers `holds`.
9. **The window's own hold.** Same flag, spent once by whoever asks first and cleared at every `pointerdown`. A held Undo leaves nothing to hold a later Done or Escape, and a held Done leaves nothing to hold a later Undo.

## Tests to write (`src/ui/eventwindow-presses.test.tsx`, the whole app)

Two helpers for the two orders:
- **Order A (box left first):** in one `act`, `pointerDown`, `pointerUp`, `mouseDown` on the button, then `box.blur()`. In a second `act`, `mouseUp`, `click`.
- **Order B (keys still in the box):** today's `press()`.

The current `byButton` helper focuses the button before `pointerdown`, which is no real order and must not be used for these.

1. **The fault** (fails today in order A). Undo and Redo × Name "PH" and letters "#" × from an event and from the list × A and B.
   - In A, before the click, no red words.
   - After the tap: the reason, the window up, the event and the step count unchanged, the box back to its old words.
   - Next tap: the step goes; from an event the window closes, from the list it stays.
2. **Accepted name, A and B.** One step net and Redo offered. From the list the window stays and the Name box reads "PH".
3. **Earlier refusal on view.** Met by Done (held once), and met by Enter or Tab with no press: then a tap on Undo undoes at once.
4. **Grey Undo** (`matchMedia('(hover: none)')` true, nothing to undo).
   - Refused, A and B: the reason, no toast, window up; a second tap gives the toast.
   - Accepted, B: saved and taken back by that tap.
5. **Dragged off and long press.**
   - `pointerDown` on Undo, lift on the body, no click: nothing undone; the keys and words stay (finger), or the reason comes after 750 ms (box left).
   - `pointerDown`, wait 1 s, then the rest of order A: held, and no reason before the click.
6. **Discard due.** Two event boxes changed, refused name, tap Undo (A and B): no card, the reason shown, nothing undone. Next tap: the card, nothing undone.
7. **Neither swallows the other.** Undo held then Done: back at once. Undo held then Escape: closes at once. Done held then Undo: undoes at once. A second refused name after a held Undo is held again by Done. The existing backdrop, Done and Escape tests pass untouched.
8. **`state/guard` unit.** `warPressHeld()` is false with no sheet; with a planted sheet it asks `holds` once per call; a `holds` that throws gives false.
9. **Untouched suites stay green:** `eventwindow-undo.test.tsx`, and the schedule's Undo-under-a-caret tests.

## What it does not cover

- **Late click:** one reaching Undo more than 0.7 s after the lift, or a second finger down between the lift and the click. Both clear the hold, as they do for Done today.
- **Quick double tap:** the first tap is held and the second undoes, as ruled ("no later press").
- **Presses of an Undo that skip `offCaret`:** the Approvals note's own Undo (`undoDecision`) and the Tracker's pair.
- **A stale reason:** the red words stay after a later Undo makes them untrue (FIND 2).
- **A side effect:** with the caret in the ＋ row's name box, a tap on Undo now leaves that box first, as Done does. Nothing is saved or lost by it.
- **A computer:** nothing changes; the click lands on the backdrop.
- **The iPhone's own movement** as its keyboard folds.

## What would make me call it wrong

- **A real iPhone leaving the box before `pointerdown` of the same tap.** The window would then not count the refusal as this press's, and the Undo would run. Please measure the order of a real tap on Undo on his iPhone, keyboard up and caret in a preset box. After the build, repeat tonight's real taps in WebKit at a phone's size and Chromium at a tablet's.
- **His wanting "Discard what you typed?" at the same tap as the refusal, as the backdrop does.** The hold would then belong after the card, inside the Undo's own question. His "that tap only puts the old name back and says why" says otherwise.
- **Anything copying or serialising a Leave War count,** which would drop `holds`. I found none; `closesAt` already rides there.
- **Test 2 failing** (from the list, the box showing the undone name): the 0-timer was lost.

## Not checked

Nothing was run, in jsdom or a browser; everything is from reading the branch with its unsaved changes. The real iPhone event order is unmeasured.

FIND 1 | TODAY | an admin, on a phone or tablet ; Leave War → ⚙ → Events… → an event's line → Edit presets ; type "PH" over "Off day", tap Undo with the keys still in the box: the event behind is undone and the window closes over the reason (read in the code, not pressed by me) | D4360: breaks it
FIND 2 | TODAY | an admin, on a phone or tablet ; Leave War → ⚙ → Events… → Edit presets ; add a preset "Camp" with ＋, type "Camp" over "Off day", tap Done (held, reason shown), tap Undo: "Camp" is gone and the red "Camp is already an event type" still stands (read in the code, not pressed) | D4360: ruled, not built
FIND 3 | NO PRESSES KNOWN | the Approvals note's own Undo (`undoDecision`, `src/ui/topstate.ts`) runs without `offCaret`, so a self-saving box is neither saved first nor held; no route found to press it over an open preset box
