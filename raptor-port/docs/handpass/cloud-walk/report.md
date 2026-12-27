# Live walk C603-FULL-W5 — scenarios 21, 22, 49, 50

## 1. The run

- Commit: `4bb4f209137d5fe0e114ac14823e135ddd973611` (printed after the checkout, as ordered)
- Bundle: `assets/index-6G1nOxk6.js`, `assets/index-4axW2z7Y.css`
- The app's date: Tue 14 Jul 2026, 09:00, UTC+08:00, running. The Leave War marks Tue 14 as today and every change is stamped 14/7.
- Browser: Chrome for Testing 159.0.8154.112, 1536 × 864. The two members' MY LEAVE in 22: the same browser at 402 × 874. No scenario here asked for the phone engine, so it was not installed.
- `thinking=high`
- Start 09:48 UTC, last press about 10:04 UTC, 27 Dec 2026.
- Three departures from the order:
  - 49 and 50 were walked while 22 was still being finished, each in a browser of its own with its own storage. No two sign-ins ever shared a world.
  - The first push came after all four scenarios, not after the second.
  - The four signing lists, the input's Type list and View-only's version list were set through the browser driver, not by mouse on the open list.
- No console error, page error or browser dialog in any world.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 21 | PASS | `21-3-142-togoout`, `21-3-142-view-issued`, `21-4-142-window-DECIDES-b`, `21-4-149-window-DECIDES-b`, `21-2-149-publish-b` | 142 read "1 pending" (Cinder added, by Saber) in every place while its issued face still showed Ranger alone; 149 stayed ORIG with the plain clock. ALL AVAIL on Sunday: 45 names on 142, 10 on 149, none shared. 149's Signed line reads "Saber · 142", 142's plain "Saber". Kestrel and Ranger each saw only their own squadron. The same after a reload. |
| 22 | FAIL, one line, for its words | `22-1-149-ORIG-oil`, `22-3-149-AL1-oil`, `22b-3-149-withdrawn-DECIDES-oil`, `22b-6-ranger-FO-card` | The failed line: Ranger's award does not read "awarded" beside "earned"; section 4, lead 2, says what stands there. Every figure was right: Osprey 0, then 1 once published; still 1 while the swap waited; Harrier 1 and Osprey 0 at AL1; Osprey 1 and Harrier 0 once AL1 was withdrawn, the swap left waiting. Ranger 0, 1, 0 on Undo, 1 on Redo, and never moved after. Nothing of 149's on 142. |
| 49 | PASS | `49-3-149-DECIDES-togoout` | 1 waiting change, then 2, then 1 again. After the posting a line of its own reads "STORES · who it stands for", "Osprey, Gannet → no longer free". 142 showed nothing. The same two lines after a reload. |
| 50 | PASS | `50-2-149-1800-DECIDES-togoout`, `50-2-149-1800-DECIDES-window` | 149 at 1630: 1, the same 9 names. At 1800: 2, the second line "Osprey → no longer free", 8 names. 142 at 1130: 1, the same 43 names. 149 back at 1600: the plain clock. Never a name of the other squadron. The same after a reload. |

The other squadron, looked at before leaving each scenario:

- 21: both read on Friday and Sunday, before and after the reload; nothing crossed.
- 22: 142's Sat 18 stayed DRAFT, with no 149 name on either schedule page, in All changes, the OIL tracker, Balances or the bell ("Nothing new").
- 49: 142's Friday stayed DRAFT, with no Gannet and no STORES.
- 50: each squadron's count was read after the other's change and had not moved.

## 3. The RECORDs

- **21, which of 149's boxes offer Saber:** three of four. SKED CK, PLANNED BY and APPROVED BY each offer "Kestrel" and "Saber · 142". CUR CK offers only 149's ten people, so Condor signed there. (`21-2-149-signed`)
- **22, the Unpublish words:** there was no asking press.
  - First press, at AL1: AL1 came off at once. "Saturday: AL1 withdrawn. Its changes are back on the working copy as pending, and Original is the issued schedule. Publishing reissues AL1." The button still read "Unpublish". Seen twice. (`22-3-unpub1-a`, `22-3-unpub1-b`, `22b-3-unpub1-b`)
  - Second press, about a second later: the Original came off too. "Saturday unpublished. It is a draft again, and publishing reissues the Original." Seen once. (`22-3-unpub2-b`)
- **22, the withdrawal's number:** after one press, "1 pending" in every place, one line "Harrier replaces Osprey". After the second press the day is a DRAFT with no number. (`22b-3-149-withdrawn-togoout`, `22-3-149-withdrawn-week`)
- **49, step 3's number:** 2. Gannet's name did **not** leave the meeting: the line still reads "Meeting · 2 people", "Gannet, Osprey", and his puck is still on Friday's MEETING row. (`49-3-149-DECIDES-togoout`, `49-3-149-meeting-row`)

## 4. Leads, and my own paths

1. **A man posted out from Thursday stays on Friday's programme and nothing warns.** In 49, Gannet was posted out from Thu 16 and stayed on Friday's meeting while the board read "No conflicts flagged for Friday". Seen again in a fresh world. See "My own paths" for the flying line. (`49-3-149-meeting-row`)
2. **22's words.** No screen I opened puts "awarded" beside "earned". What stands there:
   - The OIL tracker marks Osprey's credit "AUTO · Weekend/PH" and Ranger's only with his reason, "EXTRA".
   - Ranger's card on the grid says "OIL AWARD", "Awarded by hand by an admin."; Osprey's says "Worked out by the app from the published schedule."
   - The tracker's "?" says "Auto = earned on a weekend or PH".
   - So the two can be told apart, but not by the pair of words. I looked in the tracker, its help, Balances, MY LEAVE, both men's day cards and the grid's day window. (`22-2-142-redone-oil`, `22b-6-ranger-FO-card`, `22b-6-osprey-cell`, `22b-7-oil-help`)
3. **Two presses on Unpublish take a whole published day back to a draft,** and with it the OIL it had given, because neither press asks. In the code (read, not pressed) it asks first only when some of that OIL is already spent.
4. **The OIL tracker says "18 Jul 26 – today" when today is 14 Jul.** With one credit dated ahead, the start of the range is later than its end. Seen in both worlds of 22. (`22-3-149-AL1-oil`)
5. **149's All changes drops the "· 142".** It reads "Signed · SKED CK · Saber" and "Saber · 14/7" where the day's own Signed line reads "Saber · 142". Seen on Friday and on Sunday. (`21-5-kestrel-day4-changes`)

### My own paths

- **Posting out a man who is flying.** Why: in 49 Gannet stayed on a meeting, so I tried a flying line.
  - 149: STORES with ALL AVAIL on Fri 17, signed and published; the meeting; Gannet and then Harrier posted out to Overseas Sqn from Thu 16.
  - Harrier left the crew list but stayed in Friday's front seat (HK, 0940). The board read "No conflicts flagged for Friday". The only trace was his name in "STORES · who it stands for".
  - The same after a reload; View-only Sched still named him. (`path1-friday-board`, `path1-togoout`, `path1-reload-149-friday`, `path1-reload-149-view`)
- **The same on 142.** Ranger on Friday's SODB, a draft day, then posted out from Thu 16: still on SODB, "No conflicts flagged for Friday". Once. (`path1b-142-friday`)

## 5. Where I had to look for a control

- **Taking a man off a line.** Pressing his puck only picks him, and pressing another man in the crew list then only picks that man; nothing is swapped. Dragging the puck onto the crew list takes him off ("Osprey removed"). The guide has no route for it.
- **Friday, Saturday and Sunday** on both schedule pages are off to the right: the wheel sideways brings them.
- **Gannet's row** on 149's Leave War is the last one, a short scroll down.
- **The input's dates** are below the fold of the New input window.
- **"Undo post out"** is at the foot of the sheet that opens from the PO cell.

## 6. What I did not look at, and why

- Fit, wrapping and exact looks: judged elsewhere.
- The phone engine: none of the four scenarios is a phone scenario.
- What the app says about a posted-out man once Thu 16 has come, and whether the amendment can be published with him still on it: the walk stayed on 14 Jul.
- Unpublish when some of the day's OIL is already spent, the case where it should ask.
- Kestrel's and Ranger's pages in 21 were read on a desktop only.

## 7. Count

296 pictures, cut to 256 colours, none cropped. Branch: `claude/cloud-walk-614-w5`.

END: 4 of 4
