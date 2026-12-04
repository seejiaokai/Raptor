# The narrow read of two one-line fixes round the question cards (his D3225, D3286, D3287) — chat 276, 4 Dec 26

You are a fresh, blind reader of FINISHED code. This read is his call of 4 Dec 26 (D3291, "Yes R4": "should the two new
one-line fixes be read by Astra and a fresh Opus as well? … One of them is in the same code where two earlier unread
one-line fixes each brought a fault"). You have seen no walk, no handoff and no other reader's report of this build: the
builder's handoff block, the evidence sheet, and every brief and read report of this job are taken out of your copy. If
a handoff block is pasted into your context after a compaction, do not read it, and say so in your report. Read only;
change no file of the repo (a test you write goes in your copy and is reported, never committed). Your report's first
line: your model's name, and that you read an exported copy of commit `212d2c777`. **State each finding in your output
the moment it is confirmed**, not only at the end — a stopped run keeps what it found.

**Your copy:** the folder your prompt names — an export of commit `212d2c777` on `claude/msq-s2-u6d-252` (no pictures).
At its top, `READ-TWOFIXES.patch` (`git diff e202bbe45 212d2c777 -- raptor-port/src`):
- **Fix A** — `raptor-port/src/ui/AskCard.tsx`: the constant `BLOCKING_QUESTION = '.upconf-pop'` and ONE guard line in
  `useOffCard`'s page-wide `pointerdown` listener, after the "press on another question card" line.
- **Fix B** — `raptor-port/src/ui/InputWindow.tsx`: in `save()`, `setEscAsk(false)` moved to the FIRST line, above
  `if (held || undecided()) return`.
- Four test files that came with them, written by the readers who found the two faults:
  `inpwin-f37read-astra.test.tsx`, `inpwin-f37read-opus-1.test.tsx`, `-2`, `-3`.

The plan the card's press-off was built on: `raptor-port/docs/superpowers/plans/2026-12-05-msq-s2-u6d-pressoff-reshape.md`
— its §2 (the rules), §5 (the boundaries decided), §9 (what the reads changed). Tests run from `raptor-port/`
(`npx vitest run src/ui/askcard src/ui/inpwin-add-closes-xcard src/ui/inpwin-f37read` — every one expected to pass)
where your copy can run them.

## The rulings, from their full rows (`.claude/decisions-full/design.md`)

- **D3225:** "A question card that hangs from the control pressed closes on a click or tap anywhere off it, as a menu
  does — Cancel's effect: nothing is deleted or saved, and the choice that raised it stays picked; every question card
  in the app alike."
- **D3286:** "A press off a question card that lands on another control only closes the card: that control is not
  pressed, and a second press on it is an ordinary press — in an input's window too, where a press on a text box closes
  the card and a second press puts the cursor in."
- **D3287:** "In an input's window, pressing Add with "Close it and lose them?" up closes that card at once — he chose to
  add, so that question is over — and the first click on the OIL question that Add opens picks its answer."
- **D3288 (not a finding):** a second finger dragging a sheet's or window's top bar while one rests on a card is left as
  built.

## What was there before, and what the two fixes are for

`e202bbe45` built D3287: `save()` closed the input window's ✕ card ("Close it and lose them?"), and just before the
window is drawn, while any of its blocking questions (`docConf`, `upConf`, `medConf`, `oilConf`) is up, each of the
WINDOW'S OWN cards that is up (`escAsk`, `swap`, `delAll`, `takeOut`) is set down as its Cancel. Its read found two
gaps, and `212d2c777` closes them:

- **Fix A.** A card of ANOTHER window — the opened day's "Delete this input?" (`AskCard`, raised by the Delete key on a
  line of the day window), the keys then moved to the input window's Add and Enter — stayed up behind the OIL question,
  and the first pointer press on the OIL question's "Yes" was a press off that card: it closed the card and picked
  nothing. The input window cannot reach another window's card. So `useOffCard` now treats a press on a blocking
  question standing in front of its card as that question's: the card goes as its Cancel and the press is NOT stopped
  or swallowed — it goes on to the answer it landed on. Never a question the card stands INSIDE (`q.contains(c)`): a
  press there, off the card, is still an ordinary press off it.
- **Fix B.** `setEscAsk(false)` stood under `save()`'s first return, so a Save refused because a field was changed
  behind the open window (`undecided()` — "Choose which to keep first"), or a Save from a held window (`held`), left
  the ✕ card up. It is now the first line.

**Two readings to rule on, not part of the promise (the host's, not his words):**
- (R-A) Fix A widens D3287's second half ("the first click on the OIL question that Add opens picks its answer") from
  the input window's own ✕ card to ANY question card, of any window or sheet, that a blocking question stands in front
  of — and to every blocking question that wears `.upconf-pop` (the OIL question, the upchit summary, the medical clash,
  the document ask), however it was opened. Say whether the code and the rulings support it, contradict it, or leave it
  the owner's to decide — and whether there is a card whose Cancel is NOT the safe answer when a blocking question is
  pressed in front of it.
- (R-B) Fix B reads "pressing Add … closes that card at once" as "whatever the save does next — saved, asked about,
  refused, or not done because the window is held". Supported, contradicted, or the owner's?

## Fix A — a press on a blocking question in front of a card is that question's

1. **Starting from the promise, not the diff:** list every `AskCard` in the app and the input window's own ✕ card
   (`useOffCard`'s two callers), and every surface that can stand IN FRONT of one while it is up: each element that
   wears `.upconf-pop` (search the source and the styles for the class), and every OTHER blocking question, sheet or
   window that can open in front of a card without wearing it (the OIL one list, a sign-off's list, a publish or
   unpublish confirmation, the Leave War's sheets, the day-details window, the document viewer, a toast with a button…).
   **Assume every existing line may be correct and the defect may be a MISSING call site**: is there a route — keyboard,
   a timer, the bell, an effect, another window — by which a card is up with such a surface in front, so the first press
   on that surface is still swallowed? For each, the presses that make it.
2. **Does the guard fire where it should NOT?** Who else wears `.upconf-pop`, or sits inside an element that does? A
   card raised from INSIDE a blocking question (pressed off, inside the question — must stay an ordinary press off); a
   card inside one `.upconf-pop` and a press on ANOTHER `.upconf-pop`; a `.upconf-pop` that is in the page but hidden,
   closing, or NOT in front of the card (drawn beside it, or under it); a press on the question's blank part, its title,
   its ✕ or its Back rather than an answer — the card behind goes as its Cancel: is that ever wrong?
3. **The press that goes on.** It is neither stopped nor swallowed: the down goes on, then its up, its click. What does
   the rest of the listener's state do with it — `lastPress`, `raiser`, the twin check, `live`, a swallow of an EARLIER
   press still in flight (`swallowRest`, its tail)? The card's Cancel runs during `pointerdown`: the card unmounts and
   hands the keyboard back to its opener (`AskCard`'s focus hand-back) — can that move focus out of the blocking
   question, bring another window in front of it, or shift what is under the pointer before the click lands, so the
   click misses the answer? With TWO cards up, each with its own listener? A finger, a mouse, a pen; a double-click on
   the answer.
4. **The half left as it is (D3286):** a press off a card that lands on anything that is NOT a blocking question in
   front of it still only closes the card and presses nothing — still so, for a mouse and a finger? A press on the card
   itself; a press on another question card.

## Fix B — Save answers the ✕ card on its first line

1. **Every way `save()` is reached** (the Add / Save button by mouse and by keyboard, Enter in a text box, the document
   ask's "No document" → `save(true)`, any other caller), and every return inside it: with the ✕ card up, is the card
   closed on every one? Is `save()` ever reached while React is rendering (a state change during render)?
2. **Does closing it lose anything?** A Save refused or not done (`held`, `undecided()`, no date, a refusal's note) with
   the card now closed: are the unsaved words kept, can ✕ ask again, is the note still shown, is anything saved that
   should not be? **A held window's Save with the ✕ card up has no test of its own — write one** (the tests that make a
   window held: `src/ui/msq-pick-windows.test.tsx`, `msq-s2-rejudge.test.tsx`).
3. **The other cards of the window on a refused Save** — `swap` ("Open the other input and lose them?"), `delAll`
   ("Delete this input for all N people?"), `takeOut` — are set down only when a blocking question opens, so on a
   REFUSED Save they stay up. Right by the rulings' words, wrong, or the owner's to decide?
4. **The half left as it is (D3286):** a MOUSE press on Add / Save with the ✕ card up only closes the card — nothing
   added, no question opened — still so?

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the code, and the exact
  fix, step by step. **Write it as a failing test first** (vitest + jsdom, as `src/ui/inpwin-f37read-astra.test.tsx`
  and `src/ui/inpwin-add-closes-xcard.test.tsx` do), in your copy only — name it
  `src/ui/zz-read-<your model>-<n>.test.tsx` — run it, and state the finding only once it fails; paste the test whole
  and its failing output. If your sandbox cannot run tests or write files, write the test whole in your report and mark
  it NOT RUN: the host runs it before the finding counts. jsdom has no layout and makes no real touch, double-click or
  context menu: say so where a claim rests on a real browser's behaviour.
- **Not findings:** the plan's §5 boundaries, decided and read (say only if the CODE does other than a boundary says);
  anything outside these two changes (one line under "outside the brief", no more); what `e202bbe45` itself built — the
  window's own cards set down when one of its blocking questions opens, and the "Open the other input…" card set down by
  a Save (the other input then not opened): both already put to him; the second finger on a sheet's bar (D3288); a
  scheduler who is not an admin (D785); missing screen-reader words (D3071). This app is pre-promulgation and its entire
  stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists
  only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an
  existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and
  this exclusion does not touch it.
- Then: explicit negatives — what you looked at and found sound, one line each against every numbered question of both
  fixes and against each of the two readings; what you could not check; a tidiness note on the changed lines only (a new
  responsibility in a busy file? a feature-only branch in a shared flow? a helper that already exists?) — filed, not
  fixed.
