# Walker 5: the plain user, then the breaker ([DRAFT-COUNT-HANDOVER], chat 595)

- Commit: 385f09b7b3798dd376f014b188a96fe0ea80dc26
- Bundle: assets/index-g2r35yVk.js
- thinking=high
- The app's date: Mon 13 July 2026, from 09:00, zone Etc/GMT-8, clock running
- Browsers: Chrome for Testing 159.0.8154.112 (desktop, 1229 wide), WebKit 26.5 (phone, 402 wide)
- Start 10:26, end 10:52 UTC, 25 Dec 2026
- Branch: claude/cloud-walk-595-release-5
- Hunter needed no new sign-in: the demo already has him as an admin with one.

**In short.** Two FAILs. Edit Schedule, View-only Sched, the Scheduler Board, the info panel and the window's day dots agreed at every full look, and nothing was missing from "All changes" under "Everything". The top clock agreed too, except where one change stands on two days (odd point 5).

## FAILs

### F1. Touching another person's new, unseen wave makes your own number jump. ORDINARY
Saber adds a wave on Tuesday (one line, two crew). Hunter reads "1 new". Hunter changes one thing in it, and Hunter's number goes up, though nobody else did anything:

| What Hunter does | Hunter's number |
|---|---|
| Replaces the front-seat man | 1 to 5 |
| Then retimes the take-off | 5 to 4 |
| Cancels the line (CX) | 1 to 6 |
| Undoes the cancel, or presses Un-cancel | stays 6 |
| Cancels a new ground item instead | 1 to 4 |
| Publishes the day, touching nothing | stays 1 |

In the plain-user round Tuesday stood at 13 for Hunter after the edits, where Hunter had read 3 before them. The number looks like the wave's own details, counted one by one once Hunter has touched it. Every place shows the same wrong number, and "Mark all as seen" clears it. The other people still read 1.

- Presses: Saber, board, Tue, + Wave, Flying wave, ZU / ACM / 18:00 / 19:20, Nomad, Ledger, Done. Hunter, board, Tue, drag Torch onto Nomad (or CX, WX, Cancel line).
- Repeated from fresh browsers: the seat twice (B10c, B10e), the cancel three times. The ground item was done once.
- Pictures: b10-hunter-before-seat-1-new, b10-hunter-after-seat-5-new, p2-01, p2-02, p2-03, p1-17
- For the host: "theirs is settled, and the place it left still counts" may be meant to give this. It still fails "does the number match what was done".

### F2. A second withdrawal of the same day counts 0 for someone who marked the first. RARE
Hunter marks AL1 as seen. Saber withdraws it: Hunter reads 1, and marks it. Saber publishes AL1 again: 0, and the Mark button is greyed, so Hunter cannot mark the new issue. Saber withdraws it again: **0 everywhere**, and "New to you" has no line. "All changes" does list both withdrawals. If Hunter does not mark the first withdrawal, the second one reads 1.

- Repeated once from a fresh browser (B5, B5r).
- Pictures: b05-hunter-al1-withdrawn (1), b05-hunter-reissued-mark-button, b05-hunter-withdrawn-again-nothing-new (0)

## The scenarios

| | What | Result | What showed |
|---|---|---|---|
| 1 | Plain-user round, three people, desktop and phone | FAIL | F1 (Tuesday 13). Everything else matched what was done, and every change was listed. p1-01 to p1-32 |
| B1 | A row changed, dragged up, changed, deleted, all undone | PASS | 1, 1, 2, 1, then 2, then nothing. b01 |
| B2 | An input changed, then its row on the schedule | PASS | 1 throughout; put back after seen 1; never seen, nothing. b02 |
| B3 | The same row changed in turn, three times each | PASS | 1 each time; the put-back 1. See odd point 4. b03 |
| B4 | Mark a day, then the week, then the same changes undone | PASS | 2, 1, 0, then 1, 2, and redone: nothing. b04 |
| B5 | Withdraw, publish, withdraw | FAIL | F2. b05 |
| B6 | A document, a calendar note and a real change, undone together | PASS | 1, then nothing; all six lines under Everything. b06 |
| B7 | Quick presses, a reload straight after typing, a double press on Mark | PASS | 2, all kept; the double press marks once. b07 |
| B8 | One person's Mark and the others | PASS | Never reached anyone else, also after a reload. b08 |
| B9 | A member's own input, its row retimed by an admin | PASS | The member 1, the other admin 1, the one who did it nothing. b09 |
| B10 | Your own change inside another's unseen wave | FAIL | F1. b10 |
| B11 | An input moved to another day | RECORD | 1 on Tue, 1 on Thu, top clock 1. Marking Thu clears both. b11 |
| B12 | A whole wave deleted, undone, seen and unseen | PASS | 1, nothing; marked and then put back: 1. b12 |
| B13 | Changes on two weeks | PASS | Each week keeps its own number and mark, also after a reload. b13 |
| B14 | A swap, swapped back | PASS | 2; swapped back after seen 2; never seen, nothing. b14 |
| B15 | A second plan made, changed, the first plan again | RECORD | 2 new on a day that is just as it was. b15 |
| B16 | Two people's pending changes, then AL1 | PASS | 2 pending with the dot, the issued face a clock alone; after AL1 each reads the other's 1. b16 |
| B17 | About 27 kinds of change, one by one | PASS | Each listed, but for the red box and "information only", which are not meant to be. b17 |
| B18 | Two unseen changes, the row then deleted by the other person | PASS | The deleter nothing, the others 1. No picture |
| B19 | A day template put on Wednesday, undone | PASS | 1, then nothing. b19 |
| B20 | Delete, Undo, Redo, Mark, Publish pressed again after a switch of page, then a reload | PASS | All kept and counted once. b20 |

## What confused me as a plain user, and odd points

1. **A cancelled line cannot be found from the list. ORDINARY.** It reads "The day: CX DUE WX, this line". It names no line, a press goes nowhere, and its hover says "This change has no place on this page to go to". A cancelled item reads "CX, this item". Seen on the phone and a desktop. p2-04, p1-21
2. **An Undo does not say what was undone. ORDINARY.** "1 new" can open on the one line "Undo, a change to the schedule", even when a whole wave came back. b12-hunter-wave-back
3. **"3 new" opens a list headed "New to you 24". ORDINARY.** The heading counts items, the list counts lines. The order allows it, but a first-time user will ask which is right. p1-06
4. **A put-back can read 1 when nobody saw the change. Old demo data only.** The demo writes some times without the colon (0845). Typed back as 08:45, the two do not match. Times typed in the app are always given the colon, and then the put-back reads nothing (B3b, B3c).
5. **An input moved from Tue to Thu gives "1 new" on both days and 1 on the top clock (B11). ORDINARY.** So the headings add up to 2. b11-hunter-input-moved
6. **Making a second plan counts 1, going back to the first counts another (B15).** The day is then exactly as Hunter last saw it. A scheduler who uses plans would meet it.

## OLDER (nothing to do with this)

- A man moved to a simulator's extra seat reads "X0 Vandal moved in": X0 means nothing to a reader.
- An old start time is listed as "1330" beside the new "13:45".
- WebKit said "Couldn't save that document" when the document was added on the phone. The walk guide names this as a known limit of the test browser.

## NOT DONE, and limits

- The breaker orders were all on the desktop. The phone was walked in the plain-user round only.
- Pressing the last button again after a switch of page was done as an order of its own (B20), not after every order.
- The agreement look read the days each order touched, not all seven. In B10 some in-between numbers were read from Edit Schedule or the board alone.
- To pass one world between Chrome and WebKit, the browser's saved data was copied across. The app's code was never called.
- Fit and wrapping by eye: not judged, for the PC. No finger swipe or drag was needed.
- In a few orders my script's own press missed (a window was still open). Those orders were run again from a fresh browser. steps.txt marks them.

Page errors, console errors, failed requests: none.
Pictures: 74.

END: 21 of 21
