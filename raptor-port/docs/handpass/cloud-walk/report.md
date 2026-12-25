# Cloud walk 595, fixes, part 4 of 5: sort, cancel, dates (Walker 2, steps 1, 2 and 5)

- Commit ce5d65f56274edad04dd98f0be21735156f18c30, bundle index-CW4p9e2k.js, thinking=high
- The app's date: Monday Jul 13 · Today. Chrome 159.0.8154.112, WebKit 26.5
- 12:49 to 13:13 UTC, 25 Dec 2026

## Step 1, Auto sort (pictures s1-, s1r-, e1-, e2-)

1. PASS each of the five sections: one line "‹list› · Auto sorted" (s1r-p-all)
2. PASS 1 for Hunter, nothing for Saber (s1r-w-hunter)
3. PASS Undo and Redo, marked or not: heading, top clock and "New to you" agree (e1-w2-hunter-undo)
4. PASS nothing to move: "Already in order", no line (s1r-d-again)
5. PASS Sort all: its one line (s1-sortall)
6. NOT DONE beside the live app: its address is blocked here. Beside main (438b4d747) built here, "N pending" is the same after all 11 presses (s1-published-new, s1-published-live)
7. PASS second wave, second duty block (e1-w2-all, e1-d2-all)
8. PASS AMT and OFT (e1-amt-all, e1-oft-all)
9. PASS by finger, dragged and tapped in Chrome (e2-finger-all)

## Step 2, cancelled and restored (s2-, e3- to e10-)

10. PASS cancelled jet, duty, sim, ground, programme, input: own name, reason, press lands (s2-cancelled-list)
11. PASS restored: the same; unseen, Hunter reads nothing new (s2-restored-list)
12. PASS after a move, a week change and a reload (s2-moved-list)
13. PASS row deleted: name kept; the press says "That detail is no longer on this day" (s2-deleted-line)
14. PASS phone, cancelled and restored (s2-phone-cancelled-list)
15. PASS both jets, second wave, long reason, no reason (e3-long)
16. PASS a cancel's Undo and Redo: the places agree (e6-redo)
17. PASS published day: "To go out" and grouped by Who name it; presses land (e7-togoout, e4-who)
18. **FAIL, small, ORDINARY** (not in the order): the small card on a cancelled or restored row's dot says the same words twice. Presses: Board, Tue; CX on SDO, "MX", save; History; All changes; point at SDO. It reads "DUTY · SDO · CX DUE MX", then "Duty · SDO · CX DUE MX" (e10-new-cancelled-duty). An ordinary change is headed by its box, "DUTY · SXO · START" (e10-new-ordinary-time-change). After a restore the heading is "… RESTORED". Seen from separate browsers; main has no card there. An ordinary week: every cancelled row pointed at with History open; saved data is right.

## Step 5, a calendar note moved (s5-, e5-, e2-note-)

19. PASS desktop: "Mon 13 Jul → Wed 15 Jul" (s5-desk-line)
20. PASS phone width, WebKit, by mouse (s5-phone-line)
21. PASS by finger, Chrome (e2-note-line)
22. PASS its window offers no date, as the order records (e5-note-window)
23. NOT DONE over a month's end: July does not draw 1 August

24. NOT DONE fit, wrapping, exact looks: for the PC

## Notes

- Other FAIL lines in steps.txt: script misreadings, passed when repeated from a fresh browser, except the month's end (23).
- One sign-in by Hunter stalled 20 seconds with five walks running; its repeat passed. Cause unknown.
- In steps.txt "live" means that main build. Pushed once, at the end.

Pictures: 170. Branch: claude/cloud-walk-595-fixes-4

END: 21 of 24
