# The second fixes' re-read — four more fixes to the question card's "a press off it is its Cancel" (his D3225) — chat 260, 4 Dec 26

You are a fresh, blind reader. You have seen no walk, no handoff and no other reader's report for this change. Read only;
change no file of the repo (a test you write goes in your copy, named below, and is reported, never committed). Write your
whole report to the file your prompt names, its first line your model's name.

**Your copy:** the folder your prompt names — an export of commit `3d994e76d` on `claude/msq-s2-u6d-252` (no walk
pictures, no walk notes, no builder's handoff). The change to read: `READ-FIX2.patch` at the copy's top (`git diff
4710d615a 3d994e76d -- raptor-port/src`) — `src/ui/AskCard.tsx` and the test file `src/ui/askcard-fixread.test.tsx`.
For context: `READ-FIX.patch` (`8c8fdd37c..4710d615a`, the first fixes) and `READ-U6D.patch` (`6a453b468..8c8fdd37c`,
the card change itself) — read before, not this read's subject except where these fixes change how they behave. Tests run
from `raptor-port/` (`npx vitest run src/ui/askcard`); `node_modules` is linked in.

## What the card does (his D3225, 3 Dec 26)

"A question card hanging from a control closes on a click or tap anywhere off it, as a menu does — as its Cancel, nothing
deleted or saved, the choice that raised it still picked; every question card alike." A pointerdown off the card, caught
on the window in the capture phase (`useOffCard`), answers Cancel; the rest of that press (`swallowRest`) is swallowed so
nothing under it is pressed. Earlier fixes: the second half of the double-click that RAISED the card is not a press off
it (the card stays up); a key pressed while the press off is held does not let its click through; a second finger during
it is eaten with it. The builder's reading, not yet put to him: a press off the card that lands on another control
presses nothing; a quick second press after it is an ordinary press.

## The four faults these fixes are meant to close (found by the re-read of 4710d615a)

- **Twin from the wrong click (1).** The double-click allowance read the LAST click anywhere: a click on some other control,
  then a card raised by the Delete key within 400 ms — a press off near that click was swallowed and the card stayed up.
- **Twin from a later click (2).** The card up for seconds, a click on its own words, then within 400 ms a press just off
  it — swallowed, the card stayed up.
  Fix for both: the card keeps, by reference, THE PRESS THAT RAISED IT (`lastPress` at the card's mount, through
  `raisingPress`): gone down before it, let go within 400 ms before it or not yet, and no key after its let-go — read by
  the order events came in (`n`, `order`, `lastKeyN`), never the clock; a keyboard's click (`detail` 0) counts as a key.
  The twin: a press within 400 ms of that press's let-go and 24 px of where it went down.
- **Two cards (3).** Card A raised by a click, card B by the keyboard within 400 ms; a press on B's own button near A's
  click was taken for A's twin and swallowed. Fix: the "press on another question card" check comes before the twin.
- **A let-go that never comes (4).** A press off the card released outside the window: `held` stayed true and the
  keyboard's context menu (Menu key, Shift+F10) was eaten until the next press. Fix: a primary `pointermove` with no
  button down, or the window's `blur`, ends the hold (`lost`); a `contextmenu` after a key during the swallow passes
  (`keyed`).

## The questions — about these four fixes only

1. **Does each close its fault in every shape?** The raising press: a click, a press whose down raises, a press whose
   let-go raises (the calendar's date raises "Delete <name> now?" at the let-go), a finger tap; raised by Enter, Space,
   the Delete key; raised by a timer or a save with no press at all. Two cards: either order, both by keys, both by
   clicks, the press on A's own button too.
2. **Does a fix break a case that worked?** The double-click that raised the card (mouse and finger, raised at down, up or
   click; 1 / 23 / 25 px; 399 / 401 ms); R1's quick second press; a key after a press let go outside the window; a key
   while the press is held (its click still eaten); a second finger; a press ON the card; Escape, Enter, Space on the
   card's buttons; a real right-click off the card (its context menu while the swallow runs — eaten or not, and is that
   right?); a pen.
3. **Can the new state outlive its moment or be fooled?** `lastPress` and `lastKeyN` are module-wide; `lost` ends the
   hold on any buttonless mouse move — can a real browser send one during a held press (a touch's emulated mouse, a pen's
   hover, a second mouse), ending the hold too early and so letting a key-made event through, or a held key let the
   press's own click through? Can `keyed` let a real right-click's context menu through after any key?
4. Anything else in the patch that is wrong.

## How to report

- A finding is a concrete failure: the presses, what he sees, what he should see, the cause in the code, and the fix,
  step by step. **Write it as a failing test first** (vitest + jsdom, as in `src/ui/askcard-fixread.test.tsx`), run it in
  your copy, and state the finding only once that test fails; name the file and paste the failing output. If your sandbox
  cannot run tests, write the test whole and mark it NOT RUN — the host runs it before the finding counts. jsdom has no
  layout and makes no real touch or real double-click: say so where a claim rests on a real browser's behaviour.
- **Not findings:** a problem that lives only in data already stored while the code is right going forward (D56 — all
  stored data is demo data); a scheduler who is not an admin (D785); missing screen-reader words (D3071).
- Then: what you looked at and found sound (explicit negatives, one line each against questions 1–3); what you could not
  check; a tidiness note on the changed lines only (three questions: a new responsibility in a busy file? a
  feature-only branch in a shared flow? a helper that already exists?) — filed, not fixed.
