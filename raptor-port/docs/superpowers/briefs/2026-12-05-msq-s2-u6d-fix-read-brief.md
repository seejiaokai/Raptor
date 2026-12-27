# The fixes' re-read — three fixes to the question card's "a press off it is its Cancel" (his D3225) — chat 260, 4 Dec 26

You are a fresh, blind reader. You have seen no walk, no handoff and no other reader's report for this change. Read only;
change no file of the repo (a test you write goes in your copy, named below, and is reported, never committed). Write your
whole report to the file your prompt names, its first line your model's name.

**Your copy:** the folder your prompt names — an export of commit `4710d615a` on `claude/msq-s2-u6d-252` (no walk
pictures, no walk notes, no builder's handoff). The change to read: `READ-FIX.patch` at the copy's top (`git diff
8c8fdd37c 4710d615a -- raptor-port/src`) — three fixes in `src/ui/AskCard.tsx`, a comment in
`src/leavewar/ui/BidPicker.tsx`, and two new test files. For context, `READ-U6D.patch` is the whole card change the fixes
sit on (`git diff 6a453b468 8c8fdd37c -- raptor-port/src`); it was read before and is not this read's subject, except
where a fix changes how it behaves. Tests run from `raptor-port/` (`npx vitest run src/ui/askcard`); `node_modules` is
linked in.

## What the card does (built before the fixes; his D3225, 3 Dec 26)

"A question card hanging from a control closes on a click or tap anywhere off it, as a menu does — as its Cancel, nothing
deleted or saved, the choice that raised it still picked; every question card alike." A pointerdown off the card, caught
on the window in the capture phase (`useOffCard`), answers the card's Cancel, and the rest of that press — its up, the
mouse events a touch makes, its click — is swallowed (`swallowRest`) so nothing under it is pressed. The builder's
reading, not yet put to him: a press off the card that lands on another control presses nothing; a quick second press
after it is an ordinary press. The cards: the Leave War's posting delete on the one-day sheet, the drag sheet and the
Posted out sheet (its Delete chip, and its date moved to today: "Delete <name> now?"); the input window's four cards; the
opened day's Delete-key card.

## The three faults the fixes are meant to close (found by the code read of 4 Dec)

- **F1 — one double-click raised and closed the card.** A double-click (or double tap) on a control that raises a card
  (the Delete chip; a date picked on the calendar raising "Delete <name> now?"): the first half raised the card, the
  second half, landing where the first did, counted as a press off it and answered Cancel — the card showed and went.
  Fix: the last pointer click is remembered (`lastClick`); the first press off a newly raised card, within 400 ms and
  24 px of the click that raised it, is that click's twin — swallowed, the card left up.
- **A1 — a key during a held press off the card let its click through.** Card up → press down on a neighbouring control
  (e.g. SANS on the Posted out sheet) and hold → press any key → let go: the key ended the swallow, so the press's own
  click pressed SANS. Fix: `held` — while the first finger or the mouse is still down, a key does not end the swallow, and
  a keyboard-made click (`detail` 0) passes without ending it; once let go, either ends it.
- **A2 — a second finger during the press off the card could drag.** Card up → one finger down off the card → a second
  finger down on a sheet's handle or a window's bar and moved: the second finger's events were let through and could
  start that drag. Fix: a second finger's down (`isPrimary` false) during the swallow is eaten with the press, and its
  lift never ends the swallow.

## The questions — about the three fixes only

1. **Does each fix close its fault in every shape?** F1: a mouse double-click and a finger double tap; the card raised at
   the press's down, and a card raised at its let-go (the calendar's date); a second half landing 1 px, 23 px and 25 px
   away, at 399 ms and 401 ms. A1: Shift, a letter, Enter, Space, Escape pressed while held — the mouse and a finger;
   a key held down through the let-go. A2: a second finger landing on a handle, a bar, a button, another man's cell; the
   second finger lifted before and after the first.
2. **Does a fix break a case that worked?** In particular:
   - the builder's reading R1 — a quick second press, off a card that was already up (not the click that raised it), is
     an ordinary press and acts once;
   - a key pressed AFTER a press off is let go outside the window (no up, no click ever comes) must still work at once —
     the next key is never eaten or left waiting;
   - a second finger during a press off the card belongs to that press (the first finger's lift and click are still that
     press's, and swallowed);
   - Escape, Enter and Space on a card's own buttons; a press ON the card is never eaten — the twin check included (can a
     press on the card itself, within 400 ms of the raising click, be swallowed?).
3. **Can a fix's new state outlive its moment?** `lastClick` is module-wide and never cleared by a card: can a click
   long before, or on another card, or from a different control that raised nothing, make a later honest press off a
   card count as a twin and be swallowed (the card left up when it should close)? Is `held` reset on every way a press
   can end — pointerup of the first finger, pointercancel, a press let go outside the window, a card unmounted mid-press,
   a new card raised while the swallow is running?
4. Anything else in the patch that is wrong.

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the code, and the fix,
  step by step. **Write it as a failing test first** (vitest + jsdom, as in `src/ui/askcard-dblpress.test.tsx` and
  `src/ui/askcard-press-overlap.test.tsx`), run it in your copy, and state the finding only once that test fails; name
  the file and paste the failing output. If your sandbox cannot run tests, write the test whole and mark it NOT RUN — the
  host runs it before the finding counts. jsdom has no layout and makes no real touch or real double-click: say so where a
  claim rests on a real browser's behaviour (how a real browser numbers a touch's `detail`, orders a second finger's
  events, or fires a click after a held key).
- **Not findings:** a problem that lives only in data already stored while the code is right going forward (D56 — all
  stored data is demo data); a scheduler who is not an admin (D785 — a scheduler is always an admin); missing
  screen-reader words (D3071 — skipped everywhere by his ruling); the D3305 Filter-tick jumps (not touched by the fixes).
- Then: what you looked at and found sound (explicit negatives, one line each against questions 1–3); what you could not
  check; a tidiness note on the changed lines only (three questions: a new responsibility in a busy file? a
  feature-only branch in a shared flow? a helper that already exists?) — filed, not fixed.
