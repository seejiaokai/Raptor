# Quick presses beside "Discard what you typed?": the plan ([FIRST-ADMIN-WALK-LEADS] (45); chats 690, 693, 697; rewritten 31 Dec 26 to his D4920 and D4921)

Files it changes: raptor-port/src/ui/presses.ts, raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/DiscardCard.tsx, raptor-port/src/ui/stoodthere.ts, raptor-port/src/ui/askcard-off-press-moves.test.tsx, raptor-port/e2e/users-fit.spec.ts, raptor-port/scripts/handpass/cardjump.mjs, raptor-port/scripts/handpass/menuback.mjs

## The fault
Saber (142's master admin), Admin → Users: Ranger's (142's member's) row open with two boxes changed, up to the top of the list, another name pressed, "Discard what you typed?" up, two or three
quick presses beside it. The first is Keep editing (D3225) and brings the page back to Ranger's row (D3413, card 142 A). The next falls on "Suspend" or "Archive", whichever stands there now, and one
on "Delete" makes it ask. In the live app; repeated on GitHub before any mend.

## Why this is the fourth form
Two cures were built and failed (one by the walk, one by both code reads), and a third design was refused before it was built. Each asked **what stood where** and **how near** a press was to the one before it,
and each time a rarer road went between the two. The guard rail asks neither (D2404). His answers: "1A" (D4920), then "Leave both alone" (D4921).

## What changes
1. **After a press beside "Discard what you typed?" closes it, nothing else can be pressed until he has stopped pressing for half a second.** The half second runs from the let-go of his last press, held or
   not; or from when he can see the page moved, if that is later (the first frame drawn after the press). Every press made sooner is held and starts it again: wherever it lands, by whatever button, finger, mouse or pen.
   A press made exactly half a second after, or later, is his.
2. **Only the very thing that press landed on answers at once** (D3286), moved or not, whatever it now says, by any part of it: known by being the same one, never by its like. The click a phone hands on to
   something else is not heard. Drawn afresh, it is no longer the same one and waits like the rest.
3. **A press on the card not yet answered as it closes is refused**: a stalled phone's late "Discard" (the readers' find 3).
4. **What it leaves alone.** Keys and typing, scrolling, and the time after half a second. A press on a question standing in front of the card is that question's and starts no wait (D3292). Escape, and a press ON the card,
   "Keep editing" itself with it, start none: after an answer the second quick press is ignored and a third counts, as in the live app (D4921). Every other question card, the Input window's two among them, is as in the live app (D4921, D3286).
5. **The guard built on this branch comes out whole:** `eatWhatComes`, the `landing` mode, its second slot and its 48-pixel look. `eatAnswerTwin` and `stoodthere.ts` go back to `main`'s own words. With them goes the one other thing this
   branch mended there, a name at the very foot of the screen not heard at a second press (one more press, nothing harmed): filed at (47).

No word, size, colour or place changes, and nothing new is seen, so nothing is drawn first (D1625).

## How it is built
- **`presses.ts`, one gate.** Its own press listener is the first the page has. After it has recorded a press it asks the one gate set, if any: `gate?.(p, e)`. So no other listener (the open Filter's, a card's, a Leave War window's) can hear a press before the
  wait does (the readers' find 2). `setGate(fn | null)`; `resetPresses` clears it. The record itself, and how a click finds its press, are not touched.
- **`AskCard.tsx`, `waitForPause(p, card)`,** beside `eatPress`. It keeps: `spare`, the control the press went down on (its closest button, link, box, label or `role="button"`; a label is its box), or the bare thing itself; and `seen`, null until the first frame.
  It refuses, by number, each press on record that went down on the card and still waits for its click (`pressesOn(card)`). The gate then asks of each later press `q`:
  - made half a second or more after both the last press's let-go (its down, where the let-go never came, or a scroll took the press) and `seen`: the wait is over, the gate is taken down, `q` goes on. While `seen` is null nothing is over;
  - on `spare`: `q` goes on, its lift and its click heard only on `spare` (`refuse`); it is the last press now;
  - else held: `stopImmediatePropagation`, then `eatPress`; a second finger's by its number alone, so the first finger's own rest is still eaten. It is the last press now.
- **`AskCard`, a word `pauses`,** set by `DiscardCard` alone and handed to `useOffCard`: only where a press off the card was eaten whole and answers it (its last line) is `waitForPause` called, before the answer, so before anything moves.
- **No timer, no place, no look at the page.** The gate is asked only at a press. With no such question closed since the last press it costs one comparison a press.
- **The question raised again inside the wait** (he presses the same name again, find 1): the press beside it can only be on `spare` again, so the wait goes on with the same one thing spared. A press on that new card is held too, until he has stopped.

## What it costs
Any other button, name or box pressed within half a second of the last press needs one more: "Save" too. He was told (question 1).

## The tests, each failing first on GitHub on the form it guards against
1. Both readers' proofs and the design's cases that still ask something (`D:/raptor-work/697/proofs/`): finds 1, 2 and 3; find 5's "exactly half a second is his"; find 6's two parts of one button. Find 4 (48 pixels) goes with the look.
2. The 30-pixel road, by mouse, finger and pen; 100 and 300 pixels; the other corner of the page.
3. A drift; a slow burst; ten presses 0.3 s apart, then one after half a second.
4. A slow page: busy 0.6 s, a press 0.03 s after the first frame, and one made before the frame but past half a second: held, both.
5. The spared thing: unmoved, moved, reworded, greyed then live, by another part, a cell that is no button; its click handed on by a phone; drawn afresh: waits.
6. What stood unmoved, "Save" among it: waits, then is his after half a second. This turns this branch's own never-live tests that said "pressed as ever" (D4920; named in the closing report, D4503). A test of `main` that presses on at once
   after a press beside this card is turned only by D4920, each named to him; the full unit run on GitHub finds them.
7. Not touched: typing, Enter on a button, a scroll begun inside the wait; Escape's Keep editing; "Keep editing" pressed twice and three times; the Input window's two questions, as `main` has them; every other question card; the Filter's own half second (D4812) with no question; a question in front (D3292).
8. A second finger; a lost let-go; a press taken back by the browser; the gate gone after half a second, on another page too, and between tests.

## The check
WALK, medium risk (the question cards' shared code and the one record of presses): walk first, then the reads (D4692). A re-walk in Claude's cloud, phone and desktop, by two fresh Opus (D4342, D4365), its order made from walk c's, the 30-pixel road and
the slow page in it. Then one Astra and one fresh Opus read the code, blind (D4341). No test or walk on his PC (his wish, 31 Dec 26). If this form fails too: stop and tell him (D4871). The evidence sheet: `raptor-port/docs/handpass/2026-12-31-quick-press-card.md`.

The three earlier forms' plan: this file at commit `51634101a2`.
