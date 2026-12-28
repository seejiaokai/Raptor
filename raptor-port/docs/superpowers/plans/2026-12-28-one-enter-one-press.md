# One Enter, one press: two blind designs and the choice (28 Dec 26, chat 624; [HELD-KEY-MOVES]) — NOT BUILT

**What a person meets today, pressed in a real browser on the live app's own code (28 Dec 26):** the keyboard on a button, Enter held a little long.
- Saber, Admin → Users, Hex's Delete: it asks "Tap again to delete Hex" and answers itself; Hex is deleted.
- Saber, Admin → Data, "Clear edit history…": it asks and clears in the one press.
- Ranger, an input's window, ✕, "Keep editing": the question goes, the draft is saved and the window closes.

**The choice (D4597: two fresh designers on extra thinking, blind to each other, both chose it):** one rule for the whole app, in `src/ui/escape.ts`, the first listener: a repeated Enter presses nothing and saves nothing; a fresh one always works. Allowed on purpose: more lines in a long text box where the press began, the Leave War's flying figures walked by Enter, the Tracker's Find.
**Why not on the night it was designed:** it reaches every button and box of the app, so it takes a walk of its own (this item said so on 20 Dec 26), and an hour was left.
**D4416 does not cure it by itself:** a second press on a button that asks twice counts only after about half a second (his ruling, not built; both buttons are on its list), and a held key goes on repeating past that. Build the two together or this one first.
**To settle when it is built:** how a box says it is walked by Enter (Opus: a mark on the box; Astra: named in the guard, the figures' cells only while untouched); whether Space is covered too (Opus: yes, one clause). The two small card fixes both designs carry are already in (chat 624).

## The first design (Opus)
Read in the code only (my copy, last commit `8e5f59fe`). Nothing was run or pressed.

### The root
A browser presses on Enter's way DOWN and repeats that down while the key is held. Each repeat goes to whatever has the keys by then, or to the same button with a new meaning. Nothing in the app says "that is still the same press". Every cure so far guards one landing place, so each fix finds the next one.

The app already has at least eight hand-made guards for this:
- `sheetfocus.ts` 584, `SchedBoard.tsx` 639 and 677, `topbits.tsx` 316, `interactions.ts` 1065 and 1104
- the Leave War's `SheetActions.tsx` 63, `SelectSheet.tsx` 261, `apprmotion.ts` 89
- this job's own in `useQuestion`

Escape had the same fault and was cured once, in `ui/escape.ts` (loaded first by `main.tsx`: "One Escape per press"). The backlog's [HELD-KEY-MOVES] already asks for "one guard, not four", there.

**Worse roads with no question card, so (a) and (b) both miss them:**
- **Admin → Data, "Clear edit history…"** (`AdminPage.tsx` ClearForm `go`). One button arms, then clears. A held Enter does both, and by its own comment the clearing is for good. "Clear old clutter" uses the same form.
- **Leave War, the events list's ✕** (`EventsSheet.tsx` `pressX`). A held Enter arms, then deletes. The keys then land on the note's Undo, which the next repeat presses, and round again.

### What I would build: (c), with two named exceptions
A repeated Enter presses nothing and saves nothing, anywhere.

- **(a) the three boxes:** cures one road. `save(false)` has many cousins: `CreditForm`, `ReqNameForm`, `EventSheet` add, `GradesSheet`, `QualsPage`, the Tracker's questions.
- **(b) on `onAnswered`:** needs an answer to have been given, so it misses both roads above. It also waits for a let-go that a window losing the keys never hears.
- **"Repeats count only where the press began" alone** (the backlog's wording): also misses both, since the button is the same one. I use it only for the exceptions.

### Exact changes

**1. `src/ui/escape.ts`: add a second listener** (about 12 lines, no imports, so it stays first):
```ts
/* ONE ENTER PER PRESS (D4347, D3413, D287 (3): an answer, and a save, each take a press of their own). The browser repeats Enter's down while it is held, each repeat to whatever has the keys by then: a repeat presses and saves nothing. Let through: more lines in the long box where the press itself made one; and boxes walked by Enter, which say so (data-enter-walks). Space, held on after the keys have moved, presses nothing there. The let-go is never asked for: a window that loses the keys never hears it */
const LINES = 'textarea, [contenteditable=""], [contenteditable="true"]', WALKS = '[data-enter-walks]'
let began: KeyboardEvent | null = null
if (typeof window !== 'undefined') window.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return
  if (!e.repeat) { began = e; return }
  const at = e.target as Element, from = began?.target as Element | null | undefined
  if (at === from && (e.key === ' ' || (at.matches?.(LINES) && !began!.defaultPrevented))) return
  if (e.key === 'Enter' && at.matches?.(WALKS) && from?.matches?.(WALKS)) return
  e.stopImmediatePropagation(); e.preventDefault()
}, true)
```
- `defaultPrevented` separates a long box where Enter makes a line from one where Enter saves (the Leave War's Remarks, the schedule's boxes). The second kind is refused with no list to keep.
- "Began in this same box" also stops "Keep editing", held, from putting blank lines in his words when it gives the keys back to a long box.
- **Space** is one clause and can be left out. Real buttons press on Space's let-go. But some controls act on Space's down (`InputCard.tsx` 90), so a question raised there is answered as he lets go. That is the safe answer only, and nothing is saved.

**2. `data-enter-walks` on two boxes**, so nothing he has today is lost:
- `leavewar/ui/FlyEdit.tsx`, the `fly-edit-input` (its strip says "Enter next day"; a new box for each day).
- `tracker/components/Header.jsx`, `#hSearch` (Enter goes to the next match).

**3. `src/ui/AskCard.tsx`, `useQuestion`:** take out this job's `held` keydown effect, now dead. Put the mouse one in its place (small one A).

**4. Leave the older guards alone.** They do no harm, and `apprmotion`'s still serves Space. File their tidy-up under [HELD-KEY-MOVES]; its (2) and (3) close, (1) Backspace and (4) stay open.

**5. Records:**
- `escape-rollcall.test.ts` listener table: `ui/escape.ts` 1 → 2, `ui/AskCard.tsx` 5 → 4, with their reasons. The Escape-name count stays 1.
- `ui-contracts.md` line 2114, and `file-map.md`'s `escape.ts` row.

### The two small ones
**A. The Input window's own card.** Move `onmousedown` out of `AskCard` (and its clean-up) into `useQuestion`, in the effect just freed:
```ts
const el = on ? card.current : null
if (!el) return
const keep = (e: MouseEvent) => { if (!(e.target as Element).closest('button')) e.preventDefault() }
el.addEventListener('mousedown', keep)
return () => el.removeEventListener('mousedown', keep)
```

**B. The names.** Move by whole lines, from a line's edge:
```ts
const L = parseFloat(getComputedStyle(n).lineHeight) || 16, at = Math.round(n.scrollTop / L) * L
const fit = Math.max(1, Math.floor(n.clientHeight / L)) * L, step = Math.min(2 * L, fit), pg = Math.max(step, fit - L)
```
Use `at` in place of `n.scrollTop` in the four moves.
- 24 px showing moves 16.2, so the next line is whole. 16 px showing also moves 16.2.
- The rounding stops drift from the browser's whole-pixel scroll, and rights a place left mid-line by a wheel.
- In `askcard-click-keys.test.tsx` the 100-tall case becomes 32, 112, 80, 0 (was 32, 116, 84, 0). The 16 and 40 cases hold as written.

### What it must not change, and how I know
- **A fresh Enter:** returned from on the first line, never touched.
- **Arrow keys, Page keys, Tab, Delete, Backspace:** never looked at. Lists walked by arrows are as before.
- **Held Space** typing spaces or scrolling the page: same target, let through.
- **Enter or Shift+Enter held in a long box:** still makes lines.
- **Listeners that count keys** (`AskCard` `hear`, `gridguard`, `lastpress`, `keyOn`): they hear the first down, all they need.
- **Existing held-key tests** (`bell-escape`, `boardkeys`, `boardmenukeys`, `m4list`, `dragblocked`, `lookbanner`, `leavewar` "D4062 4"): all expect "refused". By reading they still pass. Run them.

### Tests, red first
Real browser. In Playwright a second `keyboard.down('Enter')` with no `up` is a true repeat.
1. **The third road** (`inputs-shared-delete.spec.ts`): Remarks typed; Enter on ✕; then Enter on "Keep editing", held for 5 more downs 40 ms apart. The card is gone, the keys are in Remarks, the window is up, the record is unchanged. Let go, press Enter afresh: saved.
2. **Admin → Data:** Enter held on "Clear edit history…" leaves it asking, count unchanged. A fresh Enter clears.
3. **Leave War events list:** Enter held on ✕ deletes nothing. A fresh Enter deletes.
4. **Not broken:** Enter held in Help's "What happened" makes lines; held in the flying figures' box it walks the days; held in the Tracker's Find it walks the matches.
5. **Space** held on another input's card, with unsaved words in the window: the question still stands after he lets go.
6. **Names at 24 px** on a real card: every line is whole at some step, by Arrow Down and by Page Down.

Unit:
7. New `ui/held-enter.test.tsx`, importing `./escape` first:
   - refused: button, one-line box, long box reached by a moved press, long box whose first Enter was taken
   - let through: long box where it began, walking boxes, Space in the same box
8. `main.tsx` loads `./ui/escape` before any other key listener. The backlog says no test holds this today, and now two rules rest on it.
9. `askcard-answer-guard.test.tsx`: import `./escape` first. Add mouse-down on the Input window's own card's words: refused.

### What could go wrong
- **Holding Enter on a button no longer repeats it** (next month, + and −, Undo). It then acts as a mouse held down does: one press. I found no ruling or document asking for the repeat. Name it in the closing report.
- **A box I missed that is walked by Enter** would stop after one step. That is the safe way to fail, and one attribute cures it.
- **A device marking a fresh press as a repeat** would leave Enter dead there. Escape has carried the same risk since 20 Dec 26.
- **It reaches every screen,** so it needs a walk of its own: the schedule's boxes, the Leave War, OIL, Quals, Admin, the Tracker. The backlog says so too.

### How sure
- About 95% that it closes this fault and any other road by a held Enter.
- About 90% on Space (Chrome's way of pressing a button on the let-go, from memory).
- About 90% on the names' figures; test 6 settles it.

FINDS (all read in the code, none pressed; the design above cures each):
FIND 1 | TODAY | Ranger ; Inputs, his shared Meeting's window ; type in Remarks, Tab to ✕, Enter, then press Enter on "Keep editing" and hold it: the draft is saved and the window closes | D4347: breaks it
FIND 2 | TODAY | an admin ; Admin → Data, Edit history ; pick a date that has entries, Tab to "Clear edit history…", hold Enter: it asks and clears in one press, for good ("Clear old clutter" the same)
FIND 3 | TODAY | an admin ; Leave War, the window's events list (Holidays / Squadron events) ; Tab to an event's ✕, hold Enter: it asks and deletes in one press, then Undo is pressed, and round again | D1516: breaks it
FIND 4 | TODAY | any member ; Inputs, an input's window with unsaved words and a day opened beside it ; Tab to another input's card in that day, hold Space, let go: the question is answered "Keep editing" by itself, nothing lost
FIND 5 | TODAY | an admin ; Tracker, the chart ; arrows to an event, hold Enter: its marking window opens and closes over and over, no mark changed

## The second design (Astra)
**Build C — one Enter press can perform one action, anywhere in the app.**

The card protects itself only while it exists. Keep editing correctly returns the cursor to Remarks. The card then disappears, taking its protection with it. The next repeat reaches an ordinary Save.

**There is already a likely fourth route.** Admin → Users changes Delete to “Tap again to delete” on the very same button. Nothing there distinguishes a repeat from confirmation (`UsersPanel.tsx` 1373–1376, 1416–1417, 1525–1528, 1547–1548). Confirm this in a browser before accepting it as reproduced.

#### Why C

| Choice | Reach and cost |
|---|---|
| A. Three boxes | Three tiny changes. Misses every other destination, including a button that regains focus. |
| B. Protect an answer until release | Covers registered questions if extended correctly. Today `sheetfocus.ts` 343, 402–415 and `AskCard.tsx` 173–176, 208 recognise pointer answers only. Misses standalone saves and the same-button Delete. A missed release can leave protection stuck. |
| C. App-wide | One early check covers native buttons, form submissions, React handlers, ordinary keyboard listeners and questions opened over other questions. Needs explicit exceptions for continuous movement and typing. |

I found 67 lines naming Enter across 36 production files, besides buttons that the browser presses itself.

#### Exact changes

- **`ui/escape.ts` 1–8** — extend the existing first window capture listener, loaded by `main.tsx` 3. For repeated Enter, call both `preventDefault()` and `stopImmediatePropagation()`. The former alone cannot stop an explicit Save. Every fresh Enter passes. No timer or release-dependent lock. Leave composition to the browser.
- Remember only permitted continuations from the fresh press, cleared on window blur and replaced on every fresh Enter. Allow line breaks only in the same genuine multiline editor, with the same applicable modifiers. Mark those editors in `HelpPage.tsx` 130, Tracker `Modals.jsx` 319–320, 348 and `ShowAllPanel.jsx` 50–51. Preserve the schedule’s Shift+Enter (`textedit.ts` 701–809). **Never exempt all textareas** — Leave War `ReqWords.tsx` 70–82 saves on Enter. Tracker Ctrl/Cmd+Enter saves too.
- Permit continued Tracker search in `Header.jsx` 184–193. In Leave War `FlyEdit.tsx` 175–184, 212–215, 274–280, permit movement along the same Required row through untouched cells only. Repeats must bypass saving and stop at changed, pending or refused work. Each cell recreates its box.
- **`AskCard.tsx` 344–353, 373–391** — retire the local Enter listener. Move the existing non-button mouse-down protection and cleanup into `useQuestion`, covering the ✕ card too. Leave focus restoration, pointer protection and all three Input saves unchanged.
- **Names, `AskCard.tsx` 384** — between one and two measured line heights, cap both steps at `max(1, floor(height − lineHeight))`. At 24 px that gives 7 px, allowing for the fractional line. At 16 px retain the existing 16 px movement. Preserve larger steps.
- Update `escape-rollcall.test.ts` 81, 90 for the removed listener, import the early guard in `askcard-answer-guard.test.tsx`, and correct `ui-contracts.md` 2114–2116.

#### Tests first

1. **Real browser, `inputs-shared-delete.spec.ts` 304–317.** Open ✕ normally. Hold Enter **on Keep editing itself**, sending several downs before one up. After every repeat check the window, cursor, draft and unchanged saved record. Release and press afresh. Exactly one save, confirmed after reload. Repeat for Title, Attached to, swap and the shared Discard card.
2. Keep both existing opener-hold tests. Hold Keep with Delete regaining focus, and hold Delete on a disposable active and archived Admin row. Neither may confirm or reopen anything.
3. Exercise Leave War posting, Remarks, OIL choices and Save, Tracker questions and Ctrl/Cmd+Enter. Each action happens once. Verify search, unchanged flying-day movement, multiline typing, arrows, Tab, Escape, Space, composition and immediate fresh Enter after a lost release.
4. Click the ✕ question’s words and check focus. At 16, 24, 40 and 100 px test both scrolling directions. In a browser verify every line fits wholly into view somewhere when physically possible.

**Confidence high on the cause and choice.** The main risk is suppressing legitimate continuous navigation or typing. The exceptions need browser proof.

```text
FIND 1 | TODAY | Ranger (member) ; Inputs ; edit shared Meeting Remarks, press ✕, hold Enter on Keep editing
FIND 2 | TODAY | Saber (admin) ; Admin → Users ; open an eligible person's row, hold Enter on Delete
FIND 3 | TODAY | Ranger (member) ; Inputs ; edit Remarks, press ✕, click the question's words
FIND 4 | TODAY | Ranger (member) ; Inputs ; open a long shared-delete warning on a short screen, press Page Down or Arrow Down
```

Rulings: none this session.  
Not checked: browser behaviour or tests, as ordered. Read-only review. No changes.
