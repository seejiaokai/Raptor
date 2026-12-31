# A press beside "Discard what you typed?" does nothing: the plan ([FIRST-ADMIN-WALK-LEADS] (45); chats 690, 693, 697, 707, 710; rewritten 1 Jan 27 to his D4942)

Files it changes: raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/DiscardCard.tsx, raptor-port/src/ui/presses.ts, raptor-port/src/ui/askcard-off-press-moves.test.tsx, raptor-port/src/ui/msq-guard-discard-float.test.tsx, raptor-port/src/ui/users-filter-half-second.test.tsx, raptor-port/e2e/users-fit.spec.ts, raptor-port/scripts/handpass/cardjump.mjs, raptor-port/scripts/handpass/menuback.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/file-map.md

## The fault
Saber (142's master admin), Admin → Users: Ranger's (142's member's) row open with two boxes changed, another name pressed, "Discard what you typed?" up, two or three quick presses beside it. The first is Keep editing (D3225) and brings the page back to Ranger's row (D3413, 142 A); the next falls on "Suspend", "Archive" or "Delete", whichever came there. In the live app.

## Why the fifth form asks nothing of time or place
Two cures that asked what stood where and how near a press was failed; a third design was refused; the half-second wait (D4940), built, let a press through on a page slowed six times with a search hiding his row (the cloud walk of 31 Dec 26, A3). Each let the first press move the page and then tried to judge the next one. **The press no longer moves the page, so there is nothing to judge** (a guard rail, D2404; his "1C", D4942, offered as the simpler way, D4856).

## What changes
1. While the card stands, a press beside it is eaten whole, as today, and answers nothing: the card stays, the keys stay on it, the page does not move. Any number of presses, any finger, pen, mouse or button.
2. "Discard", "Keep editing" and Escape answer it, as today.
3. A press on a question standing in front of it (`onQuestionInFront`) is that question's, this card going as Keep editing, as today (D3292).
   **Where another window HIDES the card, a press off it is Keep editing and presses nothing, as today:** a door reached by the keys with a pop-up open raises the card behind that pop-up's backdrop ([G1-CARD-UNDER-POPUP-KEYS]), and if every press were eaten there a mouse user would be shut out by a question he cannot see. The page that moves then lies behind that same window. A reading of D4942, open, to be told him.
4. The wait comes out whole: `waitForPause`, `WAIT_MS`, `THING`, `thingOf` (AskCard.tsx); `setGate`, `gate`, `lastOffGlass`, `offGlass`, their listener and their comment (presses.ts). `presses.ts` goes back to `main`'s own words.
5. **Kept:** `pinchzoom.ts` hearing its fingers' end on the window. Two fingers put down beside a standing card still have their touch ends eaten, and the grid stayed stretched (in the live app too); its test stays, asked with the card up.
6. **As in the live app (D4942):** the second quick press on "Keep editing" ignored, a third his own; Escape starts no wait; the Input window's own two questions and every other question card close on a press beside them.

## How it is built
`AskCard`'s word `pauses` becomes `stays`, set by `DiscardCard` alone and handed to `useOffCard`. There, after the press is eaten and the raising press's second half is looked for: `if (stays && !hidden(c)) return`, before `cancelRef.current?.()`. `hidden(card)`: at the middle of its safe answer the page shows something that is not the card (`document.elementFromPoint`), asked only at such a press. Nothing else in the road changes. No timer, nothing kept from one press to the next.
Nothing new is seen, so nothing is drawn first (D1625): it was put to him with a picture of the question as it stays.

## What it costs
The question no longer goes by a press elsewhere, the other question cards still do: he was told. A door pressed while it stands (another name, a tab, the bell) does nothing: he answers first.

## Can he be left stuck? (by reading, each a test or a walk line)
- The card always stands whole on the screen, 8 from its edge, its control scrolled away or gone (`place`, `stand`).
- A card whose question no longer stands is dropped by itself (`discardStale`), and by the window closed another road.
- Hung in a menu (the squadron menu, the ☰ menu, the bell's list): the menu's own press-outside closer hears nothing, so menu and card stay.
- Another window drawn over it: point 3. A band, the claw or a passing note over a part of it: to be looked for by the readers and the walk. The keys still answer it.

## The tests, on GitHub, each seen failing on today's form first
1. Two, three and ten quick presses beside it by mouse, finger, pen and the right button, near, 30, 100 and 480 pixels off: the card stays, nothing pressed, the page not moved, the keys on "Keep editing".
2. The walk's own case: a search, and a Filter tick, hiding his row, the first frame 0.6 s late, presses for 2 s: nothing.
3. A press on what is in plain view beside it: "Archive" twice, "Delete" three times, "Save", the raising name again, the ✕ that raised it: nothing.
4. Then "Keep editing" (row and caret back), "Discard" (what he pressed goes on) and Escape each still answer it, at once after a press beside it.
5. A finger that scrolls beside it: the page scrolls, the card stays whole on the screen. Two fingers on the Leave War's grid beside it: the grid at rest after.
6. Hung in the squadron menu, the ☰ menu and the bell's list: a press outside leaves both.
7. "Discard" tapped, its click late, a tap beside: Discard stands, once. A press beside, then the same finger quickly on "Discard": his own.
8. A question in front keeps its press. Behind the Input window and a Calendar sheet, raised by the keys: one press takes it away as Keep editing, and that window works again. Every other question card and the Input window's two close as in the live app. "Keep editing" twice and three times as in the live app.
9. The answers' own second-tap guard (`eatAnswerTwin`) and the Filter's half second (D4812), as they are.
**Tests of `main` turned only by D4942, each to be named to him (D4503):** `msq-guard-discard-float.test.tsx` "the ✕ pressed again while the card stands"; `users-filter-half-second.test.tsx`, three ("a pen's press off", "a tap on the search box, a press off the card", "a card raised by a press elsewhere"); any other the full run on GitHub finds.
This branch's own tests of the wait, never live, go with it.

## The check
WALK, high risk (a safety guard, D4341; its cures have failed). This plan read blind by a fresh Astra and a fresh Opus (D1760, D4340). Then, a check that changes a control on screen: walk first, then the reads (D4692), in Claude's cloud, phone and desktop, two fresh Opus (D4342, D4365); then two separate Astras and one fresh Opus on the code. No test or walk on his PC (his wish, 31 Dec 26). A problem the plan's readers find comes back to him before building (told him, 1 Jan 27). If the built form fails: stop and come to him (D4856, reading 4).
The evidence sheet: `raptor-port/docs/handpass/2026-12-31-quick-press-card.md`. The earlier forms' plans: this file at commits `51634101a2` and `e74b0ca88f`.
