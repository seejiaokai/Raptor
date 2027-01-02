# A press beside "Discard what you typed?" does nothing: the plan ([FIRST-ADMIN-WALK-LEADS] (45); chats 690, 693, 697, 707, 710, 716; rewritten 1 Jan 27 to his D4942, mended the same day by its two readers)

Files it changes: raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/layers.ts, raptor-port/src/ui/DiscardCard.tsx, raptor-port/src/ui/presses.ts, raptor-port/src/ui/discard.ts, raptor-port/src/ui/topbits.tsx, raptor-port/src/ui/SquadronMenu.tsx, raptor-port/src/ui/Drawer.tsx, raptor-port/src/ui/UsersFilter.tsx, raptor-port/src/ui/askcard-off-press-moves.test.tsx, raptor-port/src/ui/msq-guard-discard-float.test.tsx, raptor-port/src/ui/msq-guard-discard-lw.test.tsx, raptor-port/src/ui/msq-guard-discard-lw-grid.test.tsx, raptor-port/src/ui/users-filter-half-second.test.tsx, raptor-port/e2e/users-fit.spec.ts, raptor-port/scripts/handpass/cardjump.mjs, raptor-port/scripts/handpass/menuback.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/file-map.md

## The fault
Saber (142's master admin), Admin → Users: Ranger's (142's member's) row open with two boxes changed, another name pressed, "Discard what you typed?" up, two or three quick presses beside it. The first is Keep editing (D3225) and brings the page back to Ranger's row (D3413, 142 A); the next falls on "Suspend", "Archive" or "Delete", whichever came there. In the live app.

## Why the fifth form asks nothing of time or place
Two cures that asked what stood where and how near a press was failed; a third design was refused; the half-second wait (D4940), built, let a press through on a page slowed six times with a search hiding his row (the cloud walk of 31 Dec 26, A3). Each let the first press move the page and then tried to judge the next one. **The press no longer moves the page, so there is nothing to judge** (a guard rail, D2404; his "1C", D4942, offered as the simpler way, D4856).

## What changes
1. While the card stands, a press beside it is eaten whole, as today, and answers nothing: the card stays, the keys stay on it, the page does not move. Any number of presses, any finger, pen, mouse or button.
2. "Discard", "Keep editing" and Escape answer it, as today.
3. A press on a question standing in front of it (`onQuestionInFront`) is that question's, this card going as Keep editing, as today (D3292).
   **A press never asks whether the card can be seen.** The first draft closed a card hidden behind another window; both readers showed that look wrong: any small thing over the middle of "Keep editing", or a page zoomed until the button
   left the screen, would have closed it and moved the page, the fault again. What opens last is drawn in front since 22 Dec 26 (`ui/layers.ts drawOrder`), so a card raised by the keys over a pop-up stands over it
   ([G1-CARD-UNDER-POPUP-KEYS] was filed before that; to be seen in a real browser, test 8), and whoever reached it by the keys has Escape. One thing did still cover it: the phone's slim Changes bar, which keeps its place over every movable window, lay over both answers of a question asked from a window dragged low, and a phone has no Escape.
   **So a question that hangs in a movable window is placed 8 clear above that bar,** whichever question it is. With that, D4942's second open reading has no case left: to be told him.
4. The wait comes out whole: `waitForPause`, `WAIT_MS`, `THING`, `thingOf` (AskCard.tsx); `setGate`, `gate`, `lastOffGlass`, `offGlass`, their listener and their comment (presses.ts). `presses.ts` goes back to `main`'s own words.
5. **Kept:** `pinchzoom.ts` hearing its fingers' end on the window. Two fingers put down beside a standing card still have their touch ends eaten, and the grid stayed stretched (in the live app too); its test stays, asked with the card up.
6. **What the card hangs in, and the open Filter, stay with it.** An eaten press is stopped at the window, so nothing on the page hears it; but three that listen for a press outside themselves still could, each found by the readers in the code:
   - the bell's list hears a mouse's or a pen's click on the window itself: it closed, the card went with it unanswered, and the next press suspended a man;
   - the bell's list, the top bar's squadron list and the ☰ menu's hear a SECOND finger's press, which the card leaves to the page (D3288: a second finger may still drag a sheet); in the live app too;
   - the open Filter of Admin → Users hears a press before the card, being there first, and shut (D4942's reading: the question wins, the panel stays).
   Each asks first whether the question stands: a menu, whether it hangs in itself (`discardIn`); the Filter, whether the press is on no question in front.
   **And a menu gone by any other road with the card in it:** the question is dropped as Keep editing with nothing moved (as `discardStale` drops one), never left standing with no card.
7. **As in the live app (D4942):** the second quick press on "Keep editing" ignored, a third his own; Escape starts no wait; the Input window's own two questions and every other question card close on a press beside them.

## How it is built
`AskCard`'s word `pauses` becomes `stays`, set by `DiscardCard` alone and handed to `useOffCard`. There, after the press is eaten and the raising press's second half is looked for: `if (stays) return`, before `cancelRef.current?.()`. Nothing else in the road
changes. No timer, no look at the page, nothing kept from one press to the next.
`ui/discard.ts`: `discardIn(box)`, the question stands on something inside `box`. Asked by `topbits.tsx` (its `down` and its `click`, before either closes the list), `SquadronMenu.tsx` and `Drawer.tsx DrawerSquadron` (each `outside`). `UsersFilter.tsx` `press`:
`if (discardStanding() && !onQuestionInFront(t, el)) return`, first. `DiscardCard`'s effect: a menu host no longer on the page drops the question, `s.answer(false)`, `backToHisBox` not called; it listens to the bell's own signal too (`useBellVersion`), for the bell's list tells nobody else that it goes. Gone is: the box the question is drawn in off the page (the bell's list), or the ☰ menu shut (its panel stays on the page). A line that leaves a list which stays, or a squadron list that goes while its button stays, takes nothing with it: the question stands on in sight and is answered as ever, as in the live app (five older tests, 1 Jan 27).
`AskCard` `place`: in a movable window (`layers.ts WINDOWS`) the room ends above what stands over such windows at the screen's foot (`footUnder`, from `KEEP_CLEAR`, as `titleRoom` reads it).
Nothing new is seen, so nothing is drawn first (D1625): it was put to him with a picture of the question as it stays.

## What it costs
The question no longer goes by a press elsewhere, the other question cards still do: he was told. A door pressed while it stands (another name, a tab, the bell) does nothing: he answers first.

## Can he be left stuck? (by reading, each a test or a walk line)
- The card always stands whole on the screen, 8 from its edge, its control scrolled away or gone (`place`, `stand`).
- A card whose question no longer stands is dropped by itself (`discardStale`), and by the window closed another road.
- Hung in a menu: point 6.
- Another window drawn over it: none is, and the phone's Changes bar is kept clear of (point 3). A passing note can lie over a part of it for its four seconds and lets presses through, in the live app too: looked for in the walk, filed if met. The keys still answer it.

## The tests, on GitHub, each seen failing on today's form first
1. Two, three and ten quick presses beside it by mouse, finger, pen and the right button, near, 30, 100 and 480 pixels off: the card stays, nothing pressed, the page not moved, the keys on "Keep editing" (the keys in a real browser too).
2. The walk's own case: a search, and a Filter tick, hiding his row, the first frame 0.6 s late, presses for 2 s: nothing.
3. A press on what is in plain view beside it: "Archive" twice, "Delete" three times, "Save", the raising name again, the ✕ that raised it: nothing.
4. Then "Keep editing" (row and caret back), "Discard" (what he pressed goes on) and Escape each still answer it, at once after a press beside it.
5. A finger that scrolls beside it: the page scrolls, the card stays whole on the screen. Two fingers on the Leave War's grid beside it: the grid at rest after. (Its zoom is measured from the first movement heard, as in the live app.)
6. Hung in the squadron menu, the ☰ menu's list and the bell's list: a WHOLE press outside, its click with it, by mouse, pen and finger, then a second on "Suspend" in plain view, and a second finger put down outside while the first rests on the card: menu and card both stay,
   nobody suspended; then the card answers. With no question standing each closes by a press outside as ever. The bell's list taken away by another road (`closeBellList()` alone, the app told of nothing), and the ☰ menu: no question left standing, Ctrl+Z his again, the page where it was. The Filter open, the card raised by the keys: a press beside both leaves both, one on the card's answer is that answer's.
7. "Discard" tapped, its click late, a tap beside: the late click is eaten with that tap (D4812, 3A), the card stays, nothing answered; "Discard" tapped again answers, once. A press beside, then the same finger quickly on "Discard": his own.
8. A question in front keeps its press. In a real browser, a question asked from a movable window dragged low on a phone with the slim Changes bar up: both answers on top at their middles. Raised by the keys over the Input window on the Inputs page and over a Calendar sheet: the card is drawn in front, its answers on top where they stand, and a press beside it leaves both. Every other question card and the Input window's two close as in the live app. "Keep editing" twice and three times as in the live app.
9. The answers' own second-tap guard (`eatAnswerTwin`) and the Filter's half second (D4812), as they are.
**Tests of `main` turned only by D4942, each to be named to him (D4503):** `msq-guard-discard-float.test.tsx` "the ✕ pressed again while the card stands"; `users-filter-half-second.test.tsx`, three ("a pen's press off", "a tap on the search box, a press off the card", "a card raised by a press elsewhere"); `msq-guard-discard-lw.test.tsx` "the ✕ pressed again by a pointer while the card stands"; `msq-guard-discard-lw-grid.test.tsx`, its two "a press off the card" rows; any other the full run on GitHub finds. Each keeps what it asks of saving and suspending; only "the card gone" is turned.
This branch's own tests of the wait, never live, go with it.

## The check
WALK, high risk (a safety guard, D4341; its cures have failed). This plan read blind by a fresh Astra and a fresh Opus (D1760, D4340), 1 Jan 27: no problem with his choice itself; their finds are in points 3 and 6 and the tests. Not taken: a two-finger spread made in one single movement (no hand makes one), and a window zoomed until 74 pixels are left of it. Then, a check that changes a control on screen: walk first, then the reads (D4692), in Claude's cloud, phone and desktop, two fresh Opus (D4342, D4365); then two separate Astras and one fresh Opus on the code. No test or walk on his PC (his wish, 31 Dec 26). A problem the plan's readers find comes back to him before building (told him, 1 Jan 27). If the built form fails: stop and come to him (D4856, reading 4).
The evidence sheet: `raptor-port/docs/handpass/2026-12-31-quick-press-card.md`. The earlier forms' plans: this file at commits `51634101a2` and `e74b0ca88f`.
