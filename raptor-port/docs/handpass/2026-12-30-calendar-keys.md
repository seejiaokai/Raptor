# The calendar's keyboard cursor, always in sight — evidence (30 Dec 26, chat 669, overnight)

[CALENDAR-KEYS-UNSEEN], branch `claude/holiday-drawings-669` (on `claude/holiday-warning-623`, pull request 1092, not merged). The plan `docs/superpowers/plans/2026-12-30-calendar-keys-plan.md`, cleared as `V-9a2f9444`.

**The fault, on the live app too.** On a computer, in a window with little room, the arrow keys took the calendar's cursor to dates behind the form's buttons, under its title or below its foot, and Enter picked a date nobody could see.

## The eight answers and the tier
1 Money NO: which date is picked and what is saved are as before. 2 Published record NO. 3 Saved data NO. **4 Shared drawer YES:** one calendar in every window that has one. 5 Gesture NO: no new key or control; the old keys now also scroll. 6 Surface NO. 7 Roles NO. 8 Warnings NO. **Tier WALK, medium risk. The walk first, then the read (D4692).**

## Sizing, before any walker (30 Dec, 05:10)
1. **Type:** D (one thing drawn in many windows) and E (what lies over it).
2. **What only a walk finds here:** what covers the cursor in each window, at each size, with the keys where the app's own presses leave them; a press while a key is held; a message coming; two engines. The tests carry: the Holidays form at 450 and 456 (WebKit too), the event window, both input windows, "Jump to a date" on the board, the OIL question, Admin's date box and range, Approvals at 370.
3. **The ledger on D and E:** such walks found places never wired up, and parts pinned over others; one session a walker, 25 to 45 minutes.
4. **The walk chosen:** two fresh Opus on his PC, one after the other (his "Low"), on the frozen build, the build before the change beside it. Walker 1, who signs off: the plain-user round and 12 rows, every window. Walker 2, the breaker: 12 rows, the orders. Two lists designed blind (Astra 27, a fresh Opus 28), joined by the host. First estimate: 45 minutes each.
5. The ledger's row: after the walk.

**The host's own route first,** both builds: Holidays dragged to 450, a holiday waiting, 19 key stops: 19 out of sight before, 0 with the change. Two mends before the walk, each with a test that failed first: a very low Approvals list cut the date though a whole row fits (the fresh Opus's scenario 1); Option+Tab, Safari's way from button to button on a Mac, was not followed (the builder's find).

**Scenarios set aside, each with its reason**
- Astra 14 to 24 where they ask what is picked, saved or refused ("as before"): nothing there changed; one pick and its result is checked in each window of walker 1's rows, and the calendar's own tests (`datecal.test.tsx`, 75) hold the rest.
- Astra 22, all six posting boxes, and 27, the other doors to the OIL question: one floating card and one question, each one piece of code (`DateBox.tsx`, `OilConfirm.tsx`); two posting boxes and one more door are walked.
- The tablet with keys on its screen (Astra 12, Opus 27): a tablet's screen keys have no arrows and no Tab, so the two cannot meet; the phone rows look at the lift alone.
- "Not saved" showing (Opus 28): kept, in walker 2.

**The lessons of §7.11, checked once at sizing**
- Held by a row: 3, 5, 12, 22, 34, 35, 36, 38, 41 (walker 1); 4, 17, 19, 31, 39, 40, 45, 47 (a pinch: only on a phone, row 1.12), 52, 60 (walker 2); 14: the windows were found by searching the code, twice, blind; 61: the cure sits in the calendar itself, not in each window; 28 and 30: row 1.12.
- Cannot apply: 1, 9, 11, 18, 23, 23b, 32, 33, 37, 44, 48, 53, 63, 65, 68, 69 (no figure, words, list or saved answer changes); 2, 7, 13, 20, 21, 24, 26 (no finger's gesture changes; what only his iPhone shows is named for his look); 6, 10, 15, 16, 25, 27, 29, 42, 43, 46, 49, 50, 51, 54, 55, 56, 57, 58, 59, 62, 64, 66, 67 (no bar, clock, question, right, count or kind of row is touched); 8: no drawing, nothing new on screen.

## Roll-call: every window with the calendar
| Place | Shows the cursor whole | Tab followed | What stands over it | Row |
|---|---|---|---|---|
| Holidays form | | | buttons, messages | 1.1 to 1.4 |
| Input window: Inputs, SANS, Medical | | | buttons | 1.7 |
| Input window: schedule, Scheduler Board | | | nothing | 1.7 |
| OIL question, "Only some days…" | | | buttons | 1.8 |
| Jump to a date: week, board | | | nothing | 1.9 |
| Event window; new period; a bid's range; Open for bidding | | | the title | 1.5 |
| Approvals, "Pick dates…" | | | the Undo note; the top bar under 700 wide | 1.6, 2.1 |
| Inputs List's dates; Admin → Data | | | the top bar | 1.9 |
| The floating card: weekday rules, Upchit, posting, OIL credit, Users, Tracker | | | nothing | 1.10 |
| Inputs' and SANS's month titles | | | nothing | 1.11 |
| OIL tracker's Range; a "New leave war" sheet dragged below the screen | must not: nothing scrolls there | | | [CALENDAR-CUT-LOW-WINDOW] |

## The walk
**Walker two, the breaker** (05:28 to 06:18, on `index-C04mNe0G.js`, the build before beside it; 413 pictures, `D:/raptor-work/669/walk/shots/b/`): 12 of 12 rows, 11 as they should be, one not.
- **2.1, not:** Approvals in a narrow window, the note with Undo standing: it covered the date the keys were on though a whole row fitted above it (860 x 420, 768 x 400, 1100 x 460); hidden before the change too. The change measured what the list declares it keeps clear, not what lies there. **Mended the same hour:** the room is now read down to the first thing that lies over it, whatever it is; the unit test and the browser test failed first. Pressed again by the host with real keys at the three sizes: whole, above the note. Kept: `kept/2026-12-30-calendar-keys/note-over-the-date-before.png`, `-after.png`.
- 2.3, better than before: with an arrow held, a date or › pressed is the one taken in both engines; before, the press was lost where the month turned.
- 2.4: the form moves only by the wheel and by a key, read at every painted frame. Enter on a covered date picks it, as before.
- 2.5: Tab with a calendar left open elsewhere, 141 steps: no difference. On Admin → Data and Inputs' List three controls Tab went to were hidden before and show now.
- 2.7: at the calendar's first and last day the same key again does not bring the date back, on either build: the cursor has not moved.
- 2.10: whole at 200% and at a real 125%. 2.11: whole below the "Not saved" band, where it was hidden before.
- Recorded, left as they are: a fresh arrow pressed while the mouse is held down on a date moves the form as any key does, so the release may land elsewhere; a right press whose release never reaches the page lets a held arrow take one step only, until the mouse moves (made by a browser command, no presses known).
- Older, filed as [CALENDAR-KEYS-LEADS]: Tab moves the Approvals list for a button in sight; Safari's engine slides the Holidays form under a dragged month list.
- No console or page error.

## The reads

## Break tests

## Errors seen

## What was not walked, and why

## Gates so far
