# U5 read — the security reader, a fresh blind Opus 5.5 (exported copy D:/cx/u5r-sec of 3b90152d3; its final reply, saved by the host, 2 Dec 26)

Model: Opus 5.5 (claude-opus-5-5), as my environment states. No handoff block was pasted into my context. I worked only in D:/cx/u5r-sec.

## Result: no security finding confirmed

Every claim below was written as a test in my copy and run alone. All five probe files pass, so each one is an explicit negative, not a fault. I tested every road in my scope that I could think of, and none showed a hole.

Proof files, each run with `npx vitest run <file>` from D:/cx/u5r-sec/raptor-port:
- D:/cx/u5r-sec/raptor-port/src/ui/zz-sec-proof-1.test.tsx (3 passed)
- D:/cx/u5r-sec/raptor-port/src/ui/zz-sec-proof-2.test.tsx (18 passed)
- D:/cx/u5r-sec/raptor-port/src/ui/zz-sec-proof-3.test.ts (1 passed)
- D:/cx/u5r-sec/raptor-port/src/ui/zz-sec-proof-4.test.tsx (5 passed)
- D:/cx/u5r-sec/raptor-port/src/ui/zz-sec-proof-5.test.tsx (2 passed)

## Explicit negatives

**1. No sign-in name and no account id of another squadron's man appears anywhere on the page (proof-1).**
- Method: I read every attribute and every piece of text on the page. Every fold was opened, "View only" was opened, every row in the block, in "View only" and in every squadron's group was opened in turn, and each Role tick (Member, Admin, Plans, Master admin) was set alone.
- Checked as Kestrel on 149 (with Mako given Plan of 149, so a 150 man is named), as Mako on 150, and as Hunter on 149 through his Plan (with Mako given View of 149).
- Controls: Osprey's own sign-in is seen, the block is drawn, and more than five rows were opened.

**2. Typing another squadron's man's sign-in into the search gets the same answer as a search that matches nobody (proof-2).**
- What was compared: every row and where it sits, every heading and its count, every grey line, "Nobody matches." and "Showing n of m".
- Sign-ins tried: Hunter's ("ad2"), a View holder's and a Plan holder's made for the test ("qxview", "qxplan"), and a shared prefix ("qx").
- Each was tried with no tick and with the Member, Plans 149 and Admin ticks. On 150, Mako typed Hunter's sign-in.
- Control: the same man's callsign does find him, in "View only".

**3. The block lists exactly the people who hold a right in the page's squadron today, on 142, 149 and 150 (proof-3).**
- Ground truth: the app's own level reader, applied to every live, unarchived man of another squadron.
- It matched after each step of a run made through the real doors: as made; Mako given Plan of 149; Mako made a master admin; Hunter suspended (he stays listed, his right holds); Ranger archived (gone); a new 142 member given View of 149; his posting out set; his move to 150 saved; the clock past midnight; past his posting-out day.

**4. The R8a guard holds at the edges the branch's own tests do not press (proof-4).** Each case below is refused, nothing is written, and the note is said once:
- "hun" typed, Hunter's row opened in the block, Plan taken unseen.
- "mak" typed, Mako's row opened in "View only", Plan given unseen.
- "Admin" ticked, Mako's row opened in his home squadron's group, Plan given unseen.
- "Plans 149" ticked, Hunter's row opened under "▾ 142", Plan taken unseen.
- Saber stripped of master admin unseen while his row in the block was open: a line press writes nothing.

**5. Outgoing and Incoming hold only the page's own men (proof-5 a).**
- Postings out were set on Ranger (142), Osprey and Raven (149).
- Pages read as Kestrel, Hunter (by his Plan), Saber picking 149 while 142's Leave War is loaded, Saber on 142, and Mako on 150. No stray man of another squadron appeared in either group, in the counts or on the drawn page.
- Control: each page's own men are in its Outgoing.

**From reading the code:**
- The block's short row shows his callsign, number, seat, CAT, role in words and "also plans / also views 149". It shows no sign-in, no account id, no dots, no badge and no posting tag.
- Its line Save sends only that squadron's line.
- The landing, "shown once while searching", the block's count and "View only"'s count read nothing beyond that.
- Every list matches another squadron's man by his callsign only.

## Notes for the host — not findings

**N1. By ruling R8, a Save from his home-group copy can give a right after an unseen change, if any redraw happens before the press (proof-5 b pins this as built).**
- Steps: Kestrel opens Hunter under "▾ 142" and picks View. Saber takes Hunter's Plan unseen. Kestrel then does anything that redraws the page — here, opening "▸ 150". Then Save.
- Result: View is written, with no note.
- What he sees change: the row never moves. The only signs are that "also plans 149" leaves its second line and the line marks show View picked against None held. Hunter also leaves the block higher up the page.
- This is the ruled behaviour (R8: "a visible row follows a regrouping on the next draw"; "Plan ended — his row under ▾ 142", what he typed kept), and before U5 the "still on People" check behaved the same way. R8a only covers a press with nothing redrawn.
- Worth naming to him only if he means R8a to cover a change he would barely notice.

**N2. Already filed as [MSQ-S2-NO-HOME-ROW]: a Plan holder whose home squadron the app cannot read stays on People with the whole row, sign-in included.** It cannot happen in today's store and is closed before the database step. U5 keeps it as built (D6).

**N3. Whether another squadron's man has a sign-in can be told on 149's page, but his sign-in name cannot.**
- Opening his short row says "No sign-in. Ask 142's admin…", and the Member or Admin tick hides men with no sign-in.
- This is ruled, came before U5, and does not affect the block, where every man has an account.

## Not checked
- The real browser: everything here ran in the test page, with no walk.
- Undo or Redo pressed by the viewing admin himself while a row is open — that is his own act, not an unseen change.
- The Transfer step and arrivals from another squadron, which are not built (C5).
