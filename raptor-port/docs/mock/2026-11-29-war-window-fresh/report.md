# The Leave War's day window and drag window — a from-scratch layout

29 Nov 26. A fresh design helper, running on **Fable 5.2**. Nothing in the app was changed, committed or pushed; no
build or test suite was run. The pictures are in
`raptor-port/docs/mock/2026-11-29-war-window-fresh/img/`, the drawing script beside them, `draw-fresh.mjs` (it opens
the real windows on the existing build and re-orders their own parts).

How it was done, honestly: the layout was decided from the app, the rulings and the scenarios before the questions
page (Q7b–Q7j, Q10) was read. Two things were seen earlier than that: his own picture of today's window (in the brief
and the coordinator's note), and the card shape inside the older drawing script, which had to be opened to learn how to
draw on the real app. Each picture has a marked copy and a `-clean` copy without markers.

---

## 1. The layout, in a few principles

**The window, top to bottom — always the same four zones:**

1. **Whose day, and is it safe** — the name and date; under it the manning line. An admin's Auto-approve switch at the
   title row's right, only while leave buttons are on show (as ruled).
2. **What is already there** — one card for each entry. Every card reads in the same order:
   - **what it is**: the coloured box, its state and how much of the day ("Approved · 10:00–15:00"), the pucks, who
     placed it; the pencil at the right end;
   - **its note and paperwork**: Remarks · till date · Document;
   - **what the buttons will act on**: one row, only when there is a choice — the days ("All 5 days | Wed 16"), the
     people ("3 pax | Cutter"), or both;
   - **the buttons**, the card's last row.
3. **Add leave** — Whole day · AM · PM · Pick a range and the eight leave buttons, only where leave can still be added
   (an empty day, a free half, over a course or an overseas duty).
4. **Add something else** — CSE · OD · Grant OIL · ⋯, the window's last row, every day, as today.

**Five ideas behind it:**

- **Read first, act last.** A card says what it is, then shows the reason and the document, then offers the buttons.
  An admin reads "Sister's wedding" before his thumb reaches Approve. Today's order puts Approve and Delete above the
  remark.
- **Every button has one column, on every card and in the drag window.** Column 1 Approve, column 2 Refuse, column 3
  Move (or Edit… on an OIL award), column 4 Delete. A card with no Approve or Refuse leaves columns 1 and 2 empty
  rather than sliding Move and Delete left. Delete is never where Refuse or Move was a moment ago. The same four columns
  carry CSE · OD · Grant OIL · ⋯ underneath.
- **One row answers "act on what?"** The several-day buttons and the group's pax buttons are the same kind of thing —
  they choose what Approve, Move and Delete touch — so they share one row, right above those buttons. Two buttons fill
  the row; four (a group over several days) take a column each.
- **A card describes; the big coloured pad is for adding.** On a leave that already exists, the Duration row and the
  eight leave buttons are the least-used and loudest part of the card. They stay closed until the pencil is pressed,
  and then open at the card's foot, so nothing above them moves. On an empty day they are open, because there placing
  a leave is the whole point.
- **The pencil always means "change this entry".** On a plain leave it opens the Duration row and the leave buttons
  inside the card. On an entry whose details live in its own window (set hours, a group, a course, an overseas duty, an
  Other, an Attach) it opens that window over the war, as already ruled. The hours themselves are read in the heading.

**Kept as they are:** the title and manning line, the look of every button and box, the Remarks · till · Document row,
the empty-day window, the last row, the earned-OIL card with only its link, Auto-approve's place.

**Button sizes (his rule that sizes do not change without his word):** heights are unchanged everywhere. Two widths
change and need his word: (a) the "All 5 days", "Wed 16", "3 pax" and name buttons grow to fill half the row (or a
column each when there are four); (b) when the pencil opens the Duration row inside a card, Whole day · AM · PM stand on
the card's four columns (AM and PM share column 2) — the same change the questions page already asks about.

---

## 2. Where every button sits, by kind of card

| Kind of card | Heading says | Pencil | "Act on what" row | Last row of the card (columns 1 · 2 · 3 · 4) | Opened by the pencil |
|---|---|---|---|---|---|
| Pending bid | Pending · Whole day / AM / PM | opens in the card | — | Approve · Refuse · Move · Delete | Whole day · AM · PM, the 8 leave buttons |
| Approved leave, placed on the war | Approved · … | opens in the card | — | Approved · Refuse · Move · Delete | the same |
| Refused bid | Refused · … | opens in the card | — | Approve · Refused · Move · Delete | the same |
| Leave over several days | Approved · … | opens in the card | All 5 days · Wed 16 | as its state above | the same |
| Leave filed on the Inputs page, whole or half day | Approved · … | opens in the card | days, if several | — · — · Move · Delete | the same |
| Leave with set hours (one day or several) | Approved · 10:00–15:00 | opens its own window | days, if several | — · — · Move · Delete | — (hours are typed in its window) |
| Group leave | Approved · … | opens its own window | 3 pax · Cutter (and the days, if several) | Approved · Refuse · Move · Delete, or — · — · Move · Delete with set hours | — |
| A member's own leave | Approved · … | as the kind above | days, if several | — · — · Move · Delete | as the kind above; no Approve or Refuse ever |
| Course, overseas duty, Other, Attach | Whole day | opens its own window | pax, if a group | — · — · Move · Delete | — |
| Medical | its code | opens its own window | — | no buttons | — |
| OIL award | OIL award · a day | none | — | — · — · Edit… · Delete | — |
| OIL the schedule earned (FO*, HO*) | OIL earned · a day | none | — | no buttons; the link "Show on the schedule ›" | — |
| Empty day, a free half, room over a course or OD | — | — | — | — | the add part is open: Remarks row (empty day), Whole day · AM · PM · Pick a range, the 8 leave buttons |
| The drag window | names and dates in the title | — | — | Approve · Refuse · Move · Delete, just above the window's last row, only when the dragged days hold something | Remarks, Whole day · AM · PM and the 8 leave buttons stand above it |

The window's last row is always CSE · OD · Grant OIL · ⋯ (a member: CSE · OD · empty · ⋯).

---

## 3. The scenarios

Phone pictures are his iPhone's width, sharp at twice size; desktop at his PC's width. Paths are inside
`raptor-port/docs/mock/2026-11-29-war-window-fresh/img/`.

**1 · A pending bid, one day, placed on the war** — `f01-pending-phone.png`, `f01-pending-desktop.png`
Example: Cutter (WSO) bid LL for Wed 2 Dec with the remark "Sister's wedding". Hex (admin) taps the day to decide it.
The window: what it is (1), his reason and Document (2), then Approve · Refuse · Move · Delete (3), then the last row
(4). Four rows in all; nothing else.

**2 · The same bid with the pencil pressed, on a busy day, admin** — `f02-pending-open-busy-phone.png`, `f02-pending-open-busy-desktop.png`
Example: Hex (admin) wants to change Cutter's (WSO) bid to a morning only, on a day when four manning rows are short.
The manning line names each row in its colour and wraps if it must (1). Auto-approve shows because leave buttons are
now on show (2). The pencil is lit (3). The Duration row and the eight leave buttons have opened at the card's foot
(4); Approve · Refuse · Move · Delete did not move.
This picture is also what the card would look like if he prefers the Duration row and leave buttons always open.

**3 · Set hours over several days, filed on the Inputs page** — `f03-several-days-hours-phone.png`
Example: Ghost (WSO) filed LL on the Inputs page, 10:00–15:00 each day, Mon 14 – Fri 18 Dec. Hex (admin) taps Wed 16.
The heading carries the hours (1). The pencil opens Ghost's input window, where hours are typed (2). "All 5 days |
Wed 16" choose what Move and Delete take (3), right above them (4). The till tick reads "till 18 Dec". No Approve or
Refuse: leave from the Inputs page lands approved.

**4 · A half day over several days, placed on the war** — `f04-several-days-half-phone.png`
Example: Hex (admin) placed mornings off for Ghost (WSO), Mon 14 – Fri 18 Dec, and now wants to refuse only Wed 16.
He presses "Wed 16" (1), then Refuse (2). The heading says "Approved · AM".

**5 · A group leave** — `f05-group-phone.png`, `f05-group-desktop.png`
Example: Saber (admin) placed one LL for Cutter (WSO), Ghost (WSO) and Dash (WSO) on Mon 21 Dec, "Family trip". Hex
(admin) opens Cutter's day.
"3 pax | Cutter" (1) sits where the days sat in picture 3 — the same row, the same job. The pencil opens the group's
own window (2). The three pucks stay on one line.

**6 · A group, several days, set hours — the fullest card** — `f06-group-days-hours-phone.png`
Example: the same three, 10:00–15:00, Mon 21 – Wed 23 Dec. Hex (admin) opens Cutter's (WSO) Monday.
One row holds both choices (1): 3 pax · Cutter · All 3 days · Mon 21, a column each. The card is still only five rows.

**7 · An OIL award beside a leave bid** — `f07-oil-and-bid-phone.png`, `f07-oil-and-bid-desktop.png`
Example: Saber (admin) gave Cutter (WSO) a day of OIL on Fri 18 Dec; Cutter also bid LL that day. Hex (admin) opens it.
Two cards. The award's Edit… and Delete (1) stand in the same two columns as the bid's Move and Delete (2).

**8 · An overseas duty with an OIL award** — `f08-od-and-oil-phone.png`
Example: Cutter (WSO) is on overseas duty on Fri 11 Dec and Saber (admin) gave him a day of OIL for it.
The duty's pencil opens its own window (1); the award keeps Edit… · Delete (2).

**9 · A course, with room to add leave** — `f09-course-add-phone.png`
Example: Cutter (WSO) has a course on Mon 14 Dec; Hex (admin) may still place leave over it.
The course's card (1), then the add part — Whole day · AM · PM · Pick a range and the leave buttons (2) — and
Auto-approve, shown because leave buttons are (3).

**10 · OIL the schedule earned** — `f10-oil-earned-phone.png`
Example: Cutter (WSO) worked Sat 12 Dec on the published schedule and was credited a day.
No buttons, only the link "Show on the schedule ›" (1), as ruled.

**11 · A member's own leave with set hours, one day** — `f11-member-hours-phone.png`
Example: Ranger (pilot, a member) looks at his own LL on Tue 8 Dec, 10:00–15:00.
The pencil opens his input's window to change the hours (1). Move · Delete in their usual columns (2). His last row has
no Grant OIL.

**12 · A member's own approved leave** — `f12-member-own-phone.png`
Example: Ranger (pilot, a member) opens his approved LL on Thu 3 Dec.
The pencil (1) opens Whole day · AM · PM and the leave buttons if he wants to change it; Move · Delete (2). This is the
window a member sees most, and it is the shortest.

**13 · An empty day** — `f13-empty-day-phone.png`
Example: Hex (admin) taps Cutter's (WSO) free Tue 1 Dec to place a leave.
Today's window, unchanged: the leave buttons (1) and the last row (2).

**14 · The drag window over several days** — `f14-drag-days-phone.png`
Example: Hex (admin) drags across Ghost's (WSO) 14–16 Dec, which already hold approved leave.
The leave buttons for placing (1) come first; Approve · Refuse · Move · Delete for what the days already hold (2) sit
just above the last row, in the same columns as on a card.

**15 · The drag window over several people** — `f15-drag-people-phone.png`, `f15-drag-people-desktop.png`
Example: Hex (admin) drags over Dash (WSO), Fable (WSO) and Ghost (WSO), 14–15 Dec.
The same order; the decision row (1) in the same place.

---

## 4. The honest comparison

### Against today's window and the approved drawing

**More intuitive**
- **Shorter where it matters.** A leave's card goes from seven rows to four. On his phone the pending-bid window is
  about 275 points tall against roughly 380 in the current drawing, so more of the grid stays in view above it.
- **The reason comes before the decision.** Remarks and Document sit above Approve · Refuse, not under them.
- **Delete keeps one place.** In the current plan a card without Approve and Refuse puts Move and Delete in columns 1
  and 2, so Delete lands where Refuse is on the next card. Here Delete is always the far right.
- **The buttons sit at a fixed spot near the foot of the window**, where a thumb is, whatever the card holds.
- **The loud coloured pad no longer suggests "pick a kind" on a leave that is already placed.**

**Worse**
- **One more tap to change a leave's kind or its half.** Pencil, then the button. Today it is one tap. A scheduler who
  often retypes a leave would feel it; a member almost never would.
- **The pencil does two things** — opens inside the card on a plain leave, opens a window on the others. Both mean
  "change this", but it is a difference to learn.
- **Empty columns** to the left of Move · Delete on a member's card look like a gap. That is the price of Delete never
  moving.
- **Where set hours are changed is still not spelled out on the card** — the heading shows the hours and the pencil is
  the way in. The questions page's answer A (the hours as a lit button) is more direct on that one point.

### Against the Q7b–Q7j proposals

- **Q7b (where to change set hours).** Theirs: a lit hours button in the Duration row. Mine: hours in the heading, the
  pencil. Theirs is clearer for that single case; mine avoids showing Whole day · AM · PM on a card where they are not
  what is set.
- **Q7c, Q7d, Q7e (lining the Duration row up on four columns).** I reached the same four columns. I would keep that
  work for wherever the Duration row shows — the empty day, the add part, the opened card.
- **Q7h and Q7i (set hours over several days; the day buttons beside the heading).** These exist because the Duration
  row was asked to hold too much: the half, the hours, Pick a range and the days. With the days moved to the row above
  the buttons, and the Duration row closed on an existing leave, both questions fall away — and so does the "not drawn
  yet" worry about a group over several days, where the heading would have to hold the words, two buttons and the
  pencil (picture 6 shows it fits here). Q7i's place costs no extra row, though; mine adds one row on a several-day
  leave, on a card that is still shorter overall.
- **The group's "Change: 3 pax · Cutter" row.** Theirs keeps the word "Change" and a row of its own. Mine drops the
  word and shares the row with the days. One fewer kind of row to learn; one ruled word gone.
- **Q7g (the plan of every card).** Its table puts Move · Delete in columns 1–2 on cards with no Approve or Refuse. I
  would change that whatever else is decided.
- **Q7j (the busy manning line).** Kept exactly as theirs; their reasoning for not putting buttons beside it holds.
- **Q10 (the Type box in an input window opened from the war).** Not touched by this layout. Their answer C reads right.

**What of theirs I would keep:** the four-column grid; the card's heading, pucks and "Placed by" line; the manning
line; the earned-OIL link; the last row; Auto-approve only with leave buttons; Q10's answer C.

### What it costs to build

- The new day window is **not built yet**, so this is mostly a change to the plan and its drawings, not to working
  screens. The drawings approved as the record for the day window would be redrawn, and the questions page's Q7 cards
  rewritten around the new order — about a day of drawing and checking before the build resumes.
- In the build itself: the card's rows in a new order; one new open-or-closed state on a leave card; the row of
  "act on what" buttons replacing two separate pieces (the several-day buttons and the group's Change row).
- The drag window: one existing row moves down. Small.
- The empty-day window, the manning line, the last row, the Approvals page, the bell: untouched.

### Which of his rulings or answers it would change (his word needed on each)

1. **The day window "built as drawn" — a leave's card always showing its Duration row and eight leave buttons**
   (D2887, D2926). Here they open by the pencil. This is the big one.
2. **The pencil only on cards holding what the card cannot change; plain leave and bids none** (D2892). Here every
   leave card has it.
3. **The group line reading the word "Change", then the two buttons** (D2784). Here the buttons stand without the
   word, and share a row with the days.
4. **The several-day buttons standing at the right end of the Duration row** (D1448, D1461; and Q7d / Q7i's newer
   places for them). Here they stand above the card's buttons.
5. **A member's set-hours leave getting Whole day · AM · PM on its card** (D2936). Here they are not on that card; he
   changes the hours, or to a whole or half day, in the window the pencil opens.
6. **Button sizes** (D487): the two width changes named in section 1.
7. **The order Approve · Refuse · Move · Delete above Remarks** (the approved drawing). Here Remarks comes first.

Not changed: one kind of leave a day and its second-tap rule (it happens in the opened part), "Placed by", the colours
and marks, Delete's look, Move's look, the earned-OIL card (D2963), Auto-approve's rule.

---

## 5. Recommendation

**Adopt three parts now; put the fourth to him as one clear choice.**

Adopt, whatever else is decided — they are cheap, change little that is ruled, and each removes a real stumble:
1. **Remarks · Document above the card's buttons**, so the reason is read before the decision.
2. **One column for each button, always** — Delete far right on every card and in the drag window.
3. **One "act on what" row above the buttons** for the days and the people. This alone settles Q7h and Q7i and the
   undrawn group-over-several-days card.

The one real choice for him: **should a leave that already exists keep its Duration row and eight leave buttons open
(picture 2), or closed behind the pencil (picture 1)?**
My recommendation is **closed**. Members are on phones and mostly read or delete; the card becomes four rows; and the
Duration row stops being asked to carry hours, ranges and days at once, which is what the last five questions were all
about. The cost is one extra tap for an admin who changes a kind or a half. If that tap matters more to him than the
shorter window, choose **open** — the first three parts still stand, and picture 2 is exactly how it would look.

I would not keep the current direction unchanged: its order (buttons, then the remark, then the Duration row, then the
kinds) is workable, but every new case has needed a new place in the Duration row, and Delete moving between columns is
a slip waiting to happen.

**Limits of this work:** drawings only, on demo people; one look at each picture and one batch of fixes. The drag
window's Whole day · AM · PM were left at today's size, not yet on the four columns. The opened-card state was drawn
for a pending bid only. No one has pressed these as a working screen.
