# The narrow read of two small fixes round the question cards (his D3225, D3286, D3287) — chat 275, 4 Dec 26

You are a fresh, blind reader of FINISHED code. Part 1 is his call of 4 Dec 26 (D3290: "Should today's one-line fix to
the question cards be read by Astra and a fresh Opus? — Yes, read it"); part 2 is the fix built after it, read with it.
You have seen no walk, no handoff and no other reader's report of this build: the builder's handoff block, the evidence
sheet and every earlier read report of this job are taken out of your copy. If a handoff block is pasted into your
context after a compaction, do not read it, and say so in your report. Read only; change no file of the repo (a test you
write goes in your copy and is reported, never committed). Your report's first line: your model's name, and that you
read an exported copy of commit `e202bbe45`. **State each finding in your output the moment it is confirmed**, not only
at the end — a stopped run keeps what it found.

**Your copy:** the folder your prompt names — an export of commit `e202bbe45` on `claude/msq-s2-u6d-252` (no pictures).
At its top:
- `READ-LETGO.patch` — part 1 (`git diff 726729628 327af2e35 -- raptor-port/src`): in `raptor-port/src/ui/AskCard.tsx`
  the page-wide `pointerup` listener, and three test files (`askcard-twofix-astra.test.tsx`, `askcard-twofix-opus.test.tsx`,
  `askcard-letgo-once.test.tsx`).
- `READ-F37.patch` — part 2 (`git diff 1b9fce0af e202bbe45 -- raptor-port/src`): in `raptor-port/src/ui/InputWindow.tsx`
  one line in `save()` and one block just before the window is drawn, and `inpwin-add-closes-xcard.test.tsx`.

The plan the card's press-off was built on: `raptor-port/docs/superpowers/plans/2026-12-05-msq-s2-u6d-pressoff-reshape.md`
— its §2 (the rules), §5 (the boundaries decided), §9 (what the reads changed). Tests run from `raptor-port/`
(`npx vitest run src/ui/askcard src/ui/inpwin-add-closes-xcard` — 122 of 122 expected) where your copy can run them.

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

## Part 1 — the let-go is stamped once (`327af2e35`)

`AskCard.tsx` keeps the last primary press (`lastPress`: where, its pointer id, when it let go) to tell the second half
of the double-click that RAISED a card (swallowed, the card left up) from a new press off it. The read before this one
found: the `pointerup` listener had lost its "primary only" test, so a later second finger given the raising press's
old pointer id (a browser may reuse a retired id) renewed its let-go, and a new tap was then taken for the double-tap's
second half — eaten, the card left up, nothing pressed or saved. The fix: the let-go is stamped only by a PRIMARY
pointer's up, WITH the press's id, WHILE it has not let go yet (`lastPress.end !== null` returns). "Once" is the
builder's own third condition: with the first two alone, an up with the press's id and no down of its own (a mouse's id
never changes) still renewed it.

1. **Does the fix do what it says, in every shape?** A finger, a mouse, a pen; a primary up with the id after the
   let-go; a non-primary up with the id; a primary up with another id; an up that never comes (`pointercancel`, the
   press taken for a scroll — `end` then stays null: what does the twin check and `live` do with a press that never let
   go, on the NEXT card?); a new primary press between (it replaces `lastPress` — is anything still holding the old one?
   `useOffCard` keeps `raiser` by reference).
2. **Did "once" break what worked on `726729628`?** "One double-click is one press" for a mouse and a finger; a card
   raised at the press's down, at its up, at its click; a touch whose click comes a turn after its up (the `click`
   listener makes a let-go press live again); a mouse whose down was never heard (pressed outside the window, let go
   inside); the input window's own ✕ card (`InputWindow.tsx`, `useOffCard`'s other caller).
3. **Can `lastPress.end`, `lastPress.id` or `live` outlive its moment or be fooled now?**

## Part 2 — pressing Add closes "Close it and lose them?" (`e202bbe45`)

The fault (found on the walk, his question F37): the input window's ✕ card up, the keys moved to Add (or Save) and
Enter — the OIL question (`OilConfirm`, one of the window's blocking `sheets`) opened IN FRONT with the card still up
behind it, and the first pointer press on its "Yes" was a press off that card: it closed the card and picked nothing.
The fix: (a) `save()` calls `setEscAsk(false)` first, whatever it does next — saved, asked about, refused (his D3287);
(b) just before the window is drawn, while any of `docConf`, `upConf`, `medConf`, `oilConf` is up, each of the
window's cards that is up — `escAsk`, `swap`, `delAll`, `takeOut` — is set down, as its Cancel.

**A reading to rule on, not part of the promise:** (b) is the HOST's reading of D3287, not his words — "any of the
window's question cards left up when one of its blocking questions opens by the keyboard is answered as its Cancel at
once" ("Answer…" or "Change…" with the ✕ card up; Save with "Delete this input for all N people?" up). Say whether the
code and the rulings support it, contradict it, or leave it the owner's to decide — and whether any door it closes
should NOT be closed (a card whose Cancel is not the safe answer there; `swap`'s card, whose question is about ANOTHER
input waiting to open).

1. **Starting from the promise, not the diff:** list every way `save()` is reached (the Add / Save button by mouse and
   by keyboard, Enter in a text box, the document ask's "No document" → `save(true)`, any other caller) and every way a
   blocking sheet is raised (`setOilConf`, `setUpConf`, `setMedConf`, `setDocConf` — in `save`, `del`, "Change…",
   "Answer…", the effect that follows a bar's drag or the bell, `OILASK`). **Assume every existing line may be correct
   and the defect may be a MISSING call site**: is there a route by which a card of this window, or of another window
   or sheet (the opened day's Delete-key card, the Leave War posting sheet's card — `AskCard` elsewhere), is still up
   with a blocking question in front, so the first press on that question is swallowed?
2. **Does (a) lose anything?** `save()` returning early with the card closed: `held`, `undecided()`; a refusal's toast;
   Enter in a text box while the card is up; a save that closes the window. Is "Keep editing"'s effect ever wrong here —
   could closing the card drop unsaved words, or leave the ✕ unable to ask again?
3. **Does (b) loop, or fire where it should not?** It sets state while rendering: can it render for ever, fight the
   two lines above it (the `swap` guards), or take down a card that was raised AFTER the sheet (a sheet up, then the
   keyboard raises a card behind it — should that card stand)? `swap` set down while `swapOk` / `swapOn` hold a note of
   it; `delAll` set down while its "Delete" is mid-press; where the keyboard returns when a card is taken down this
   way (`AskCard`'s focus hand-back on unmount; the ✕ card has none).
4. **The half left as it is:** a MOUSE press on Add with the card up only closes the card (D3286) — still so?

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the code, and the exact
  fix, step by step. **Write it as a failing test first** (vitest + jsdom, as `src/ui/inpwin-add-closes-xcard.test.tsx`
  and `src/ui/askcard-letgo-once.test.tsx` do), in your copy only — name it `src/ui/zz-read-<your model>-<n>.test.tsx`
  — run it, and state the finding only once it fails; paste the test whole and its failing output. If your sandbox
  cannot run tests or write files, write the test whole in your report and mark it NOT RUN: the host runs it before the
  finding counts. jsdom has no layout and makes no real touch, double-click or context menu: say so where a claim rests
  on a real browser's behaviour.
- **Not findings:** the plan's §5 boundaries, decided and read (say only if the CODE does other than a boundary says);
  anything outside these two changes (one line under "outside the brief", no more); the second finger on a sheet's bar
  (D3288); a scheduler who is not an admin (D785); missing screen-reader words (D3071). This app is pre-promulgation
  and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem
  whose harm exists only in data already stored when the code is already correct going forward** — no migration, no
  back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it.
- Then: explicit negatives — what you looked at and found sound, one line each against every numbered question of both
  parts; what you could not check; a tidiness note on the changed lines only (a new responsibility in a busy file? a
  feature-only branch in a shared flow? a helper that already exists?) — filed, not fixed.
