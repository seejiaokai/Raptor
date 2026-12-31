Cleared: V-bd736aab by helper a49220c1f656bac0f, 94 lines of its files written before
Build: claude/elastic-noether-204974
# Quick presses beside "Discard what you typed?": the plan ([FIRST-ADMIN-WALK-LEADS] (45); chats 690, 693, 697, 707; rewritten 31 Dec 26 to his D4940 and D4941)

Files it changes: raptor-port/src/ui/presses.ts, raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/DiscardCard.tsx, raptor-port/src/ui/stoodthere.ts, raptor-port/src/ui/pinchzoom.ts, raptor-port/src/ui/askcard-off-press-moves.test.tsx, raptor-port/e2e/users-fit.spec.ts, raptor-port/scripts/handpass/cardjump.mjs, raptor-port/scripts/handpass/menuback.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/file-map.md

## The fault
Saber (142's master admin), Admin → Users: Ranger's (142's member's) row open with two boxes changed, up to the top of the list, another name pressed, "Discard what you typed?" up, two or three
quick presses beside it. The first is Keep editing (D3225) and brings the page back to Ranger's row (D3413, card 142 A). The next falls on "Suspend" or "Archive", whichever stands there now, and one
on "Delete" makes it ask. In the live app; repeated on GitHub before any mend.

## Why this is the fourth form
Two cures were built and failed (one by the walk, one by both code reads), and a third design was refused before it was built. Each asked **what stood where** and **how near** a press was to the one before it,
and each time a rarer road went between the two. The guard rail asks neither (D2404). His answers: "1A" (D4940), then "Leave both alone" (D4941).

## What changes
1. **After a press beside "Discard what you typed?" closes it, nothing else can be pressed until he has stopped pressing for half a second.** The half second runs from the newest let-go of every press he made since, held or
   not; a second finger put down while the first is still on the glass never ends it; or from when he can see the page moved, if that is later (the first frame drawn after the press). Every press made sooner is held and starts it again: wherever it lands, by whatever button, finger, mouse or pen.
   A press made exactly half a second after, or later, is his.
2. **Only the very thing that press landed on answers at once** (D3286), moved or not, whatever it now says, by any part of it: known by being the same one, never by its like. The click a phone hands on to
   something else is not heard. Drawn afresh, it is no longer the same one and waits like the rest.
3. **A press on the card not yet answered as it closes is refused**: a stalled phone's late "Discard" (the readers' find 3).
4. **What it leaves alone.** Keys and typing, scrolling, and the time after half a second. A press on a question standing in front of the card is that question's and starts no wait (D3292). Escape, and a press ON the card,
   "Keep editing" itself with it, start none: after an answer the second quick press is ignored and a third counts, as in the live app (D4941). Every other question card, the Input window's two among them, is as in the live app (D4941, D3286).
5. **The guard built on this branch comes out whole:** `eatWhatComes`, the `landing` mode, its second slot and its 48-pixel look. `eatAnswerTwin` and `stoodthere.ts` go back to `main`'s own words. With them goes the one other thing this
   branch mended there, a name at the very foot of the screen not heard at a second press (one more press, nothing harmed): filed at (47).

No word, size, colour or place changes, and nothing new is seen, so nothing is drawn first (D1625).

## How it is built
- **`presses.ts`, one gate.** Its own press listener hears a press before every other that acts on one (`ui/escape.ts` is earlier, and only ends a held Enter). After it has recorded a press it asks the one gate set, if any: `gate?.(p, e)`. So no other listener (the open Filter's, a card's, a Leave War window's) can hear a press before the
  wait does (the readers' find 2). `setGate(fn | null)`; `resetPresses` clears it. It also notes when the last finger leaves the glass (a touch's end with no touches left), which a scroll does not
  hide. The record itself, and how a click finds its press, are not touched.
- **`AskCard.tsx`, `waitForPause(p, card)`,** beside `eatPress`. It keeps: `spare`, the thing the press went down on, named by ONE `closest` over ONE list held in `AskCard.tsx`, so the innermost wins:
  a button, link, box, label (its box), `role="button"`, a day of the Leave War's grid (its "LL" and its bare edge alike), an award or a name in the OIL tracker; never a tabindex alone; or, where it has none of these, the bare thing itself.
  Not `leavewar/ui/sheetask.ts tappedControl`: that says where a card hangs, and takes an award's open editor whole, "Save" and "Delete" with it; `seen`, null until the first frame; and every press since, `p` among them.
  A later press is on `spare` when its own thing, named the same way, IS `spare`; never because it is only inside it, or bare page pressed first would spare every button on it.
  It refuses, by number, each press on record that went down on the card and still waits for its click (`pressesOn(card)`). The gate then asks of each later press `q`:
  - a second finger of the same touch (not primary): never ends the wait. Where its first was let on it is heard going down, or a pinch on the Leave War's grid would arm a selection (D1282), and is then refused whole by its number, lift and click, wherever it lands: it presses, picks up and moves nothing. Where its first was held, or is the very press beside the card, it is held;
  - made half a second or more after both `seen` and the newest let-go of all those presses: the wait is over, the gate is taken down, `q` goes on. While `seen` is null nothing is over. A finger's press that a scroll took counts from when the last finger left the glass; one whose let-go never came, from its down: a new first finger means no older one is still on the glass. **Known limit:** a mouse or a pen used while a finger is held down beside it is timed from that finger's down, or one lost let-go could leave a device dead;
  - on `spare`: `q` goes on. A finger's or a pen's click is heard only on `spare` (`refuse`), for a phone hands a tap's click on; never its lift, and nothing of a mouse's, so a drag begun on it ends where he lets go;
  - else held: `stopImmediatePropagation`, then `eatPress`; a second finger's by its number alone, so the first finger's own rest is still eaten.
- **`AskCard`, a word `pauses`,** a plain yes, set by `DiscardCard` alone and handed to `useOffCard`: only where a press off the card was eaten whole and answers it (its last line) is `waitForPause` called, before the answer, so before anything moves.
- **No timer, no place, no look at the page.** The gate is asked only at a press. With no such question closed since the last press it costs one comparison a press.
- **The question raised again inside the wait** (he presses the same name again, find 1): the press beside it can only be on `spare` again, so the wait goes on with the same one thing spared. A press on that new card is held too, "Discard" on it first of all, until he has stopped: point 4's
  "a question standing in front" is of the press that closes the card, never of a press inside the wait. And the press that raised the card, made again beside it at once, answers nothing (as today) and so starts no wait.

**A swipe the app reads itself** waits inside the wait, like a press; the browser's own scroll does not, nor does a pinch of the Leave War's grid: it zooms, for it presses nothing. But an eaten press eats its fingers' touch ends on the window, before the pinch hears them on the page, so the grid stayed stretched until the next touch (in the live app too, by two fingers put down beside the card). `pinchzoom.ts` hears its fingers' end on the window: one word in two lines.

## What it costs
Any other button, name or box pressed within half a second of the last press needs one more: "Save" too; and a thing that is no button and not on the list (a row of the Inputs list, a puck on the week) is spared only by the very part he pressed. He was told (question 1). A press held is hidden from the rest of the page: an open Filter does not shut by it, and a note that goes at his next press stays for one more.

## The tests, each failing first on GitHub on the form it guards against
1. Both readers' proofs and the design's cases that still ask something (`D:/raptor-work/697/proofs/`): finds 1, 2 and 3; find 5's "exactly half a second is his"; find 6's two parts of one button. Find 4 (48 pixels) goes with the look.
2. The 30-pixel road, by mouse, finger and pen; 100 and 300 pixels; the other corner of the page.
3. A drift; a slow burst; ten presses 0.3 s apart, then one after half a second.
4. A slow page: busy 0.6 s, a press 0.03 s after the first frame, and one made before the frame but past half a second: held, both.
5. The spared thing: unmoved, moved, reworded, greyed then live, by another part (a day of the Leave War's grid on its "LL", then on its bare edge; an award; a name; but an award's open editor, its Reason box pressed beside the card, then "Save" and "Delete" at once: both held; and the Tracker's bare chart, then an event: held), a cell that is no button; its click handed on by a phone; drawn afresh: waits.
6. What stood unmoved, "Save" among it: waits, then is his after half a second. This turns this branch's own never-live tests that said "pressed as ever" (D4940; named in the closing report, D4503). A test of `main` that presses on at once
   after a press beside this card is turned only by D4940, each named to him; the full unit run on GitHub finds them.
7. Not touched: typing, Enter on a button, a scroll begun inside the wait; Escape's Keep editing; "Keep editing" pressed twice and three times; the Input window's two questions, as `main` has them; every other question card; the Filter's own half second (D4812) with no question; a question in front (D3292).
8. A finger that slides into a scroll: held at 0.15 s, taken by the browser at 0.25 s, off the glass at 0.62 s: a tap at 0.70 s held; in a run of its own, with none at 0.70 s, one at 1.13 s his; the same where the press beside the card itself became the scroll. The question raised again
   inside the wait: its "Discard" 30 pixels away 0.35 s on is held, his words kept. The raising press made again beside the card: no wait. A pinch begun on the spared day of the grid: the selection lets go. A greyed button tapped inside the wait.
   Two fingers: the first held down, the second put down 0.7 s later, both lifted, then a tap 0.09 s on: held; and the second lifted first. The first resting on the spared thing, the second tapping "Suspend", its click with its own number, then dragging a row by its ⠿: nothing pressed, nothing moved. Two fingers down inside the wait, spread, both lifted, and the same beside the card itself: the grid at rest. A drag begun on the spared thing, by mouse and finger, ends where he lets go. Bare page pressed first spares no button on it. A lost let-go; a press taken back by the browser; the gate gone after half a second, on another page too, and between tests.

## The check
WALK, high risk since 31 Dec 26 (a safety guard, D4341; two cures of it have failed): this plan read by a fresh Opus and by a second fresh reader blind to it (D1760; Astra's service stopped its read on its safeguard, so another takes its seat, D4644); walk first, then the reads (D4692). A re-walk in Claude's cloud, phone and desktop, by two fresh Opus (D4342, D4365), its order made from walk c's, the 30-pixel road and
the slow page in it. Then two separate Astras and one fresh Opus read the code, blind (D4341). No test or walk on his PC (his wish, 31 Dec 26). If this form fails too: stop and tell him (D4871). **Only his iPhone can show,** named to him at his look: whether the keys rising after Keep editing move the page more than half a second later, upright and on its side. The evidence sheet: `raptor-port/docs/handpass/2026-12-31-quick-press-card.md`.

The three earlier forms' plan: this file at commit `51634101a2`.
