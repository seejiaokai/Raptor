**Fresh read of the ten questions (B6–B11, C1–C4). Read-only: nothing changed, nothing run.**

Three are real choices (B6, B7, C1). B9 confirms a ruling. B10 is a wording change. Existing rules already answer the other five. None falls squarely under D4182; B11 comes closest.

## Each question

**B6 — ask, but change it. A, fairly sure.**
- Seen: steps on a squadron's own records already wait silently for their squadron (`undo/timeline.ts:645-647, 1189`). Only steps on people, inputs and access follow him, which is the filed fault. A Redo on 142 survives a change on 149 (`timeline.ts:454-469`).
- The page dropped the older page's "only squadrons you can pick now". If his right to 149 has ended, "Pick 149…" is a dead end. The code already has the test (`state/undo-wire.ts:632`, `timeline.ts:654`).
- Add under A: "It only names a squadron he can still pick."
- Redo words: "Pick 149 to redo what you undid there."
- Add to the example: "Rare: only someone who changes three squadrons."

**B7 — ask, but change it. A, moderately sure.**
- A follows D2593 and removes a special path (`undo-wire.ts:884-900`).
- Gap: the Undo is refused only while a person, place, right or request still names 150 (`state/perms.ts:3295-3301`). Schedule or Logic work in 150 does not stop it (inferred, not pressed). Under A he presses on 142 with 150 out of sight.
- Add: "If 150 has work in it, Undo is refused: 'Undo your changes on 150 first.'"
- The note should name it: "Undid: adding 150".

**B8 — do not ask; build A and show him.**
- D350 ("the greyed button says why") and the design guide's own example ("Nothing to undo", `design-practices.md` about line 150) already require it. B contradicts both.
- Seen: the button is disabled with a hover label only (`ui/topbits.tsx:291-293`).
- Same pattern as the greyed Publish that takes a press (`ui/html.ts:1948-1951`). It must cover the Tracker's pair too (`ui/topstate.ts:512`).
- Other hover-only greyed buttons remain, such as the board's day-template picks (`ui/board.ts:1794`).

**B9 — ask as a confirmation, but change the wording. A, sure.**
- D2405 already says the app stops, with no condition on an open window.
- A better reason than the page's: A lets the live-swap path go (`state/store.ts:1414-1548`), so one path remains. B keeps both.
- Wrong scope: the page says "access changes"; D2405 says "a right taken away". A right given must not stop him and cost unsaved work.
- Replace with: "…if his squadron changes or a right is taken away while no window is open?" Add: "A right given never interrupts him."
- The three card texts hold for their events. No "right taken away" case can arise on screen yet (`store.ts:1489-1496`, marked dormant).

**B10 — ask as it is. A, sure.**
- Only the move card carries a date; the other two cards are timeless. The date is readable (`state/units.ts:113`).
- Knock-on not on the page: "from today" is also in the notes of D2826, D2902 and D2961 and the band of D2243. Say whether they follow or go.

**B11 — do not ask. Technical, and B has no merit.**
- Seen: a waiting change passed its rights check when pressed (`command/commit.ts:33`). The retry writes it with no further check (`storage/postman.ts:70-74, 109`; `storage/browser.ts:74-78`).
- Every reload already tries the save on the way out (`storage/boot.ts:148-153`). So A and B are the same today, and A does what its example says.
- The save also retries by itself at most every 30 seconds (`postman.ts:12-13`).
- This holds for all three reasons the card appears.
- After the database: not settled. The server may refuse a 142 save from a man now 149's. File a try in the database limits test.
- Knock-on: on a desktop the browser's own "Leave site?" would follow the card's Refresh (`boot.ts:152-157`).

**C1 — ask, but change it. A, sure.**
- Seen: the Leave War and "Who's available" read the posting's date (`leavewar/engine/people.ts:339`, `leavewar/sync.ts:2341`). Edit Schedule's crew list reads only today's archive flag (`ui/palette-html.ts:17, 157`), so it still offers him.
- Leave on his days is still approved (D1541, `sync.ts:665-672`).
- OIL (inferred): he is out of the ALL AVAIL crowd, but named on a line he would still earn.
- So the screens disagree, as Astra saw. B contradicts D2328, and past days would flip to PO when the wait ends.
- Replace A with: "A (recommended): he counts as gone from his posting date everywhere. The Leave War and Who's available do this today. Edit Schedule's crew list still offers him and would be fixed. Only his sign-in and his Quals row wait."
- Add: "Rare: only when a squadron's one admin is posted out before another is made."

**C2 — need not be asked; if asked, as it is. A, sure.**
- A is the app's written rule (`ui-contracts.md:10882`).
- Two places already hide a blank giver (`OilTracker.tsx:771`, `BidPicker.tsx:1140`). Three show "Not given" (`BidPicker.tsx:1310, 1452`; `DayList.tsx:527`).
- Missing: a blank Reason shows the same "Not given" (`BidPicker.tsx:1304, 1448`; `DayList.tsx:522`). Treat it the same way.

**C3 — ask as it is. A, sure.**
- Facts right (`tracker/components/FlexSettings.jsx:112, 118`). The switch is already drawn dimmed (`tracker.css:499`).
- It does not clash with B8: here the reason is already on screen.

**C4 — not a real choice. B, sure.**
- The guide's first case already requires a note when the result is off screen. Put B as the rule applied.
- Reword B's heading: "Only when the PO days are off screen."
- Seen: two doors, both on the Leave War (`BidPicker.tsx:818`, `SelectSheet.tsx:592`); none on Admin → Users. Astra pressed only the one-day sheet.

## Rulings that clash or need restating
- B7 A empties the cases of D2654 E7 and D2825 (Undo of "+ New squadron" with that squadron in view). Their lines need restating.
- B9's "access changes" is wider than D2405.
- B10 A changes D2591's approved words (flagged on the page) and leaves the four sibling "from today" texts stale (not flagged).
- C1 B would set aside D2328.

## Facts on the pages that are wrong
- B11: "on a bad connection". Today's build has no connection; "Not saved" comes only when the browser refuses to store.
- B9 and B10: the midnight move cannot happen on screen yet. The home-squadron change is called only from test support (`test-support/msq-world.ts:110`), and Transfer is unbuilt (D3164). B9 says so; B10 and B11 do not.
- B8's drawn note is amber, the warning look. The older page asked for the plain note.
- C page: the "Look at now" lines are too clipped ("Count the last admin? … No."). Write each as a full question.

## Missing, that he should be asked or told
- Should a right given ever raise the card? I recommend no.
- What the grey Undo says when no named squadron is still his. I recommend "Nothing to undo."
- A job, not a question: Edit Schedule's crew list ignores a posting-out date, for a posting dated ahead as well (inferred from the same lines). File it under [FABLE-READ-FAULTS] (r).

## Could not check
- Nothing was run or pressed. Screen facts are Astra's pictures, all opened.
- Undo of "+ New squadron" with schedule-only work in 150.
- OIL for the held man.
- Whether another tab's change reaches an open page (`storage/dataspace.ts:311`, not followed).
- The drag window's Post out with the date off screen, and Post in and "Undo post out".
- Any behaviour on Microsoft's platform.
