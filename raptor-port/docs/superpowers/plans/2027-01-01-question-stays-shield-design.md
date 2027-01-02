# The press that still gets past "Discard what you typed?": a fresh Fable's design (1 Jan 27, chat 723)

Asked for under D4856 and D4340: a code read found four roads past D4942's guard (`raptor-port/docs/handpass/2026-12-31-quick-press-card.md`, the code reads). Its words below, unchanged but for this head. The job: `OUTSTANDING.md` [FIRST-ADMIN-WALK-LEADS] (45), pull request 1117.

**Design: the press that still gets past "Discard what you typed?"**
Read only, nothing run. Astra's four failures are read from `D:/raptor-work/723/astra1R.txt`, not reproduced by me. Files are under `raptor-port/src/`.

**(a) Cause: one class for 1–3, a second for 4**
- **1–3:** the rail eats *presses*. It wakes only on a primary `pointerdown` heard after the card is up (`useOffCard.down` → `eatPress` → `swallowRest`). Controls act on `click`, `mousedown`, `contextmenu` and any pointer's down/move/up. So whatever acts without a fresh primary pointerdown walks past:
  - a press begun earlier (1);
  - a second button, which sends mouse events and no pointerdown (2);
  - a second finger, let by on purpose at `isPrimary === false → return` (3).
- **4:** a question taken away unanswered resolves `done` as `false`, and `ui/UsersPanel.tsx` line 3051 reads every `false` as "Keep editing". The bell's `taken` listener shuts the list when the card itself uses a key.

**(b) Nearby cases**

| Way in | Acts today | Should |
|---|---|---|
| Held since before, lifted: click | yes (1) | no |
| Held since before, a drag made of pointer events (schedule puck by mouse, a note's person), card raised by Escape, then dropped | yes, by reading | no |
| Second button: left click | yes (2) | no |
| Second button: right-click takes a person off a note; `mousedown` moves the keys to "Suspend", then Space; opens a browser list | yes, by reading | no |
| Second finger: pointer-made drags, anything acting on pointerdown | yes (3); its tap makes no click | only D3288's bars move, a pinch zooms |
| Finger plus mouse or pen | no, each is primary | as is |
| Label handing its click on | eaten with its press; passes on roads 1–2 | no |
| Keys in a question inside the bell's list | yes (4) | no |
| Other page-wide keys with the keys on the card (`ui/Shell.tsx`, `leavewar/ui/Matrix.tsx`, the Tracker) | **not read** | one test |
| Browser picker already open; native drag in flight | no road found to raise the card meanwhile | leave |
| Wheel, swipe, pinch | work | D4942's open reading |

**(c) The mend** — all gated on `stays`; every other card unchanged.
1. **`ui/AskCard.tsx` `useOffCard`: a shield by target, not by press.**
   - Window, capture: `mousedown, click, auxclick, dblclick, contextmenu, dragstart, drop`.
   - Stop and prevent unless the target is in the card, is `onQuestionInFront`, or is a click with `detail` 0 (his keys, the app's own `.click()`).
   - Precedent: `leavewar/ui/Sheet.tsx` `SHIELDED`.
   - Not `pointerup`, moves, `mouseup` or touch events: eating those leaves a drag in the air and breaks scroll and pinch.
2. **Same effect, as it arms:** each of `pressesOwed()` that is not the raiser or in `early` gets `refuse(q, spare-on-question-in-front)`. `ui/presses.ts` already turns a refused lift into a `pointercancel`, so a held drag ends without its drop. No change in `presses.ts`.
3. **Same `down`:** a non-primary pointerdown off the card is eaten (`stopPropagation`, `preventDefault`, `ate`) unless it lands on a bar D3288 names: `.win-bar`, the Leave War sheet's handle, the Input window's bar. Export one selector from where they are drawn. Touch events are untouched, so pinch and scroll stay.
4. **Road 4:**
   - `ui/topbits.tsx` `BellList`: `used` and `taken` return first if `discardIn(ref.current)`.
   - `ui/discard.ts`: `answer(go, his = false)`, kept on the standing record.
   - `ui/DiscardCard.tsx`: `keep` passes `true`.
   - `ui/UsersPanel.tsx` line 3051: reveal only when `s.his`.

**Left alone, and why**
- The other question cards have roads 1–2 too. They need a key or a second button mid-click, and on road 1 what happens is what the held button says.
- A browser picker open beforehand.
- How often: roads 1–3 need two hands working against each other in one second, so a squadron would almost never meet them. Road 4 is the likely one (keyboard, bell open, long names on a short screen), and it costs him his search, not data.
- Cost: about 35 lines in five files, so build all four.

**(d) Tests first**

| Test | Before | After |
|---|---|---|
| Astra's four (`zz-723-astra1/press.test.tsx` rows 1–3, `touch.test.tsx` day 1) | as `astra1R.txt` | pass |
| Left held on the words, right-click a note's person | one fewer person, one more step | unchanged |
| Same hold, `mousedown` on "Suspend", then a `detail` 0 click | suspended | `defaultPrevented`, keys still on "Keep editing" |
| Mouse down on a note's person, Escape, move 40, lift outside | removed | unchanged, no `.pk-drag` |
| Held on a tick box's label, Escape, lift | ticked | not ticked |
| Question in the bell's list, row hidden by "zzz", `closeBellList()` alone | search emptied | "zzz", no question standing |
| Second finger on `.win-bar` moves the window; two fingers on the grid zoom; a swipe scrolls | pass | pass |
| "Delete this input?" and the Input window's two: a press beside closes | pass | pass |
| Every key the page hears, keys on the card | unknown | nothing changes |

**(e) Is the rail right?**
Yes. What leaked is the way it was built, press by press; the shield asks nothing of a press. If this fails too, the simpler way to offer him (D4856) is to let the browser refuse the page behind: one class on `body`, `pointer-events: none` on everything but the question and a question in front. He would need to be told its costs: beside the question, lists inside windows would not scroll, a pinch would not zoom, and the second-finger window move ends. That changes D3288 and settles D4942's open reading the other way.

FIND 1 | TODAY | Saber (142's master admin) ; Admin → Users, Ranger's (142's member's) row open, two boxes changed ; mouse button held on "Save", Escape, let go | D4942: breaks it
FIND 2 | TODAY | Saber (142's master admin) ; same row ; Escape, right button held on the question's words, left click "Suspend" | D4942: breaks it
FIND 3 | TODAY | a signed-in admin ; Inputs calendar, a day open holding a note with one person, Inputs settings half typed ; the settings ✕, one finger rests on the question, a second drags the person out of the note | D4942: breaks it | D3288: breaks it
FIND 4 | TODAY | Saber (142's master admin) ; Admin → Users, row changed, search hiding it, bell open on a short screen ; a bell line, then End | D4942: breaks it
FIND 5 | NO PRESSES KNOWN | by reading, not run: mouse held on a note's person or a schedule puck, Escape raises the question, drag, let go
FIND 6 | NO PRESSES KNOWN | by reading, not run: left button held on the question's words, right-click a person in a note
FIND 7 | NO PRESSES KNOWN | by reading, not run: the question dropped by its menu going (`closeBellList()` alone) clears his Users search as if "Keep editing" were pressed
HIS TO DECIDE: only if this mend fails, whether the page behind the question goes fully dead (no scroll inside windows, no pinch, no second-finger window move).
