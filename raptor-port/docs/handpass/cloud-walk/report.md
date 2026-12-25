# Cloud walk, chat 590, walker B: the keys, the Undo and the smallest window

- Commit walked: `cbd9dc83291fb14b3b98ef384e347c03ee0c5975`. Bundle: `index-c7riawKq.js`.
- Compared with `main` at `060134cd5` (24 Dec 26, an ancestor of the walked commit), built beside it. Bundle: `index-CQ3yd1gg.js`.
- The app's date: Mon 13 July 2026, 09:00, the clock running.
- Browsers: Google Chrome 159.0.8154.112 for the desktop; Playwright 1.62.1's WebKit (build 2336) for the phone.
- `thinking=high`
- Start 02:41 UTC, end 03:15 UTC, 25 Dec 26.
- Every step and what it read: `steps.txt`. Pictures are named after the script that took them.

## In short

Eight scenarios pass. Two are marked FAIL, each on one point, and **both faults are on `main` too**, so neither comes from this change:

1. **Escape can put the keys on a button hidden behind the Scheduler Board** (scenario 10, order G).
2. **A change line reached by the keys has no ring, only a faint tint** (scenario 4).

No door opened on an empty "New to you" in any of the ten scenarios.

## The scenarios

**1. Undo of a change that writes no line: PASS.** A bid for Ranger on Wed 15 July, which had nothing on it.
- Auto-approve off: the bid writes no line. Its Undo and its Redo each add one line, under "Everything" only.
- Auto-approve on: "LL approved", its Undo and its Redo are in both views.
- Hunter and Ranger see the same lines in the same views.
- Ranger bidding for himself (July opened for bidding first): his Undo and his Redo are under "Everything" only.
- No number, dot or "N pending" moved. The day had no button before; after the Undo it has its clock (oddity 2).
- Pictures: `s1off-04-after-undo`, `s1off-06-after-redo-AS`, `s1on-05-after-redo`, `s1self-04-undo`.

**2. The Inputs calendar: PASS.** Two people on a note swapped by a drag, and a whole note dragged above another.
- Each drag landed, writes no line, and its Undo put the order back. The Undo and the Redo are under "Everything" only. No count moved.
- Pictures: `s2people-02-mid-drag`, `s2people-05-undo-as`, `s2people-06-redo-ev`, `s2notes-03-after-drag`, `s2notes-04-undo-ev`.

**3. The trap in that fix: PASS.**

| The change | The change itself | Its Undo and its Redo |
|---|---|---|
| A Ground Programme row moved | writes no line | both views |
| A wave sorted | writes no line | both views |
| A start; a plan switched; a meeting's times; a Quals CAT | both views | both views |
| Approved leave placed; approved leave taken back | both views | both views |
| A balance; a grade; a plan created; a document | "Everything" only | "Everything" only |

- After a reload the two views and the counts were the same line for line, in all six scripts. Every line of "Affects schedule" is in "Everything" too.
- Pictures: `s3board-01-row-in-hand`, `s3wave-01-wave-sorted`, `s3plan-04-plan-switched`, `s3input-03-document-added`, `s3people-01-balance`, `s3leave-01-delete-asked`.

**4. The Board, keys only: FAIL on one point, older than this change.**
- The point: "the ring visible". The X, tabs, days, choice, Item, Who and group headings show a ring. **A change line shows none, only a faint gold tint**, the same as under the mouse (`s6-20-keyed-line-close`, beside a day's ring in `s6-21-keyed-day-close`). Read twice in fresh browsers; the same on `main`.
- Presses: the Board on Tuesday, Enter on History, Tab down to the first line.
- All the rest passes: Enter on History, then Tab goes into the window; Tab goes round it and out to the Board's next button; Shift+Tab goes back through every stop and out on History; never the page behind.
- The choice is one stop. The arrows, Home and End switch it and the keys go along.
- Escape closes the window only, the keys back on History. Tab then goes from the Board's last stop to its first and back. The next Escape closes the Board, the keys on the day's date.
- Pictures: `s4-01-opened`, `s4-02-choice-keyed`, `s4-03-escaped`, `s4-04-board-closed`.

**5. "Mark all as seen" by Enter, then Tab: PASS.** The keys go to "New to you", and the next Tab is still in the window.
- The same after "Show everything" goes, after a fold, and after Enter on a line.
- Tab down 15 lines: each comes into sight, then on to the button.
- Pictures: `s4-05-long-list`, `s4-06-marked`, `s4-07-line-entered`, `s4-08-show-everything`.

**6. The window open, Tab on the Board: PASS.** From a programme, flying, duty and ground time box, four Tabs on and two back land on the same boxes with the window open as shut. A start typed and left by Tab is saved, is in the list at once, and the keys are on the next box.
- Pictures: `s6-01-window-open`, `s6-02-typed`.

**7. Every other window over the Board: PASS.**

| Window | Tab | Escape |
|---|---|---|
| Insights, an input's window, "+ Add", a question ("No document") | stays in it | closes it only; the keys go back to where they were |
| ALL AVAIL | goes in, then on round the Board | closes it only |
| Day details, Traffic, the bell's list (opened by Enter; the keys stay on their button) | goes on along the Board, not into the window (oddity 4) | closes it only |
| Plans, Templates, + Wave, + Block, the ⋯ menu (Board at 700 wide) | goes through it; it shuts itself as the keys leave | closes it only; the keys on its button |
| Jump to a date | goes through it, then on along the Board | closes it only |

- ALL AVAIL and the changes window together: Tab stays in the one holding the keys. Escape closes the one last opened or pressed, then the other, then the Board.
- An input's window over the changes window: the first Escape closes the input's, the second the changes window, and the Board stays.
- A jet's stores are plain buttons at this size, with no menu.
- Pictures: `s7p1-01` to `s7p1-09`, `s7p2-01` to `s7p2-04`, `s7bwindows-01` to `-03`, `s7bnarrow-02-more-menu`.

**8. Edit Schedule and View-only Sched, keys only: PASS.** The same presses were made on `main`.
- Where the keys land after a close, by Escape or by Enter on the X: on the button that opened it. After "Mark all as seen", on the clock that took the count's place.
- Better than `main`: after "Mark all as seen" by Enter the keys stay in the window. On `main` they were lost.
- The same as `main`: the keys are not taken into the window, and Tab takes long to reach it. From the top clock, 11 presses of Shift+Tab, and not within 700 of Tab. From a member's day count, 119 of Tab or 82 of Shift+Tab.
- Pictures: `s8-01-top-clock`, `s8-02-day-count-edit`, `s8-04-day-count-view`, `s8-05-member-view`.

**9. The smallest window: PASS.** It stops at 280 by 371, by a slow drag and by one flick.
- Walked at 1229, 1536 and 1024 wide and on a screen 600 tall as Saber, and at 1229 as Ranger on View-only Sched. Friday published with four changes waiting.
- Every tab, both views, Item and Who, on Friday, the week, Sunday and Monday: at least one whole line, or the whole message. The title, the X and the foot were in reach every time. The tightest list is 97px, a member's "All changes", with one whole line.
- Dragged low, the browser narrowed to 860, closed, reopened, widened: the title and the X always in reach. Reopened, it is back at its first size and place.
- The phone's panel at 402: 12px in from the sides and the foot, 62% high, no corner to drag, the same on both tabs and both views.
- Pictures: `s9-1229x800-saber-slow-02` to `-10`, `s9-1229x800-ranger-flick-04`, `s9-1229x600-saber-flick-04`, `s9phone-01` to `-04`.

**10. My own orders: FAIL on one point in seven orders, older than this change.** After each step every count, clock and the top clock was pressed and its list compared.
- A. Undo, Undo, Redo, Undo, Undo, Redo over changes Saber had partly seen, a reload, marked, then one more made and undone: agree.
- B. A published day: two of Hunter's and one of Saber's own waiting, marked, undone, redone, AL1 published: agree.
- C. Undone bids alone, then beside a real start, then a second start undone, a reload: agree.
- D. Two presses at once on a count, on "Mark all as seen" and on the top clock; Tuesday then Thursday at once; the Board moved to another day under the window: agree.
- E. Saber types Hunter's start back to what it was; another week pressed with the window open (it shuts); a change there; back: agree.
- F. A start changed on a line that is then deleted, calendar notes on three days, one day marked alone, notes undone and redone: agree.
- G. The keys when the opening button goes, a day published under the open window, the Board closed under it: the keys are never lost, **except**:

**The fault in G.** Presses: Edit Schedule, press the top clock (the week's window opens). Open Tuesday on the Board. Put the keys in the window, or press one of its tabs. Press Escape.
- What happens: the window closes and the Board stays, but the keys are on the top clock, hidden behind the Board. Nothing on screen shows where they are. Enter then opens the week's window again.
- The next Tab does come back to the Board.
- Seen in order G, then repeated twice from a fresh browser. `main` does the same.
- Pictures: `s11this-02`, `s11this-03`, `s11main-01`, `s11main-02`.
- Close by: Thursday's window opened from its count on the week, then shut by Enter on its X over the Board, leaves the keys nowhere, here and on `main`.

## Oddities (for the host to judge)

1. **A change made and undone is still listed in "New to you", with a gold dot, though no number shows it.** Hunter changes a start and undoes it: Saber's day shows a clock and no number, and the clock opens "All changes", yet the tab beside it reads "New to you 2". With an undone bid the window reads "0 entries this week" above "New to you 1". The door follows the number, so it never opens on an empty list, but the tab and the number disagree. Pictures: `s10c-01-undone-bid-new-tab`, `s11this-01-undone-new-to-you`.
2. **A day where nothing stands changed gets a clock.** After an undone bid the day's clock opens "No changes on Wednesday affect the schedule. Show everything". Picture: `s1off-06-after-redo-AS`.
3. **The day's number and the tab's number differ whenever something was undone:** Wednesday "3 new", its tab "New to you 5". The number leaves out what was undone; the list holds every entry. Picture: `s2people-07-hunter`.
4. **Day details, Traffic and the bell's list lie over the Board, but Tab passes behind them** along the Board. Not compared with `main`.
5. **Shift+Tab from the Board's button after History goes to History, not into the window's last stop**, though Tab the other way passes through the window.
6. **Undo pressed on Edit Schedule for a bid or a calendar note goes to that page** (the Leave War, Inputs).

## OLDER

- The two faults above (scenario 4's line with no ring, scenario 10's keys behind the Board) are both on `main`.

## Not walked

- Undo of a change after another person has signed in: signing out clears the Undo list, so in one tab it cannot be done.
- Of the questions that can lie over the Board, only "No document". Not the one about OIL when signing.
- The keys on the phone, and the Board's keys at 1536 and 1024 wide.

## Errors

- Page errors: none. Console errors: none. Failed requests: none.
- `steps.txt` holds the final run of each script. Earlier runs that stopped on a mistake of the script (a wrong button, a wave already in order, a click on a covered title) are left out; none was a fault in the app.

165 pictures. Branch: `claude/cloud-walk-590-last-b`.

END: 10 of 10
