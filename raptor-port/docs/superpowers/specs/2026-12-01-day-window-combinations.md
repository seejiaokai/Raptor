<!-- saved by chat 226 (1 Dec 26) as returned by a fresh Fable for his D2993; its NEW sentences go to a second fresh Fable (D2441) before they reach him; its OPEN cells are his to rule -->
# The Leave War's day window — every combination of entries on one day (his D2993)

> **His D3037 (1 Dec 26) overrules every line below that has a changed leave keep its remarks and Document** — A01, A05, A26, the "＋ Add" line under B03 (D3026, replaced), and the readings list's items 12 and 13: any change to a leave — another leave over it, its kind, days, half or hours — removes them, an amber line warning first where there is something to lose, else one tap. Read each such line with that rule.

> **A build note found 1 Dec 26 (chat 227, his question on a long Document name):** drawn on the real app, a long name is cut with "…" in its chip, but on a phone the chip then squeezes the card's Remarks box to a sliver ("Dentist" broken over two lines) — `raptor-port/docs/mock/2026-12-01-day-window-qs/img/q27c-long-doc-name-*.png`. The build keeps the Remarks box a usable width and cuts the name shorter (or drops the chip to its own line), and the drawing check covers a long name on a phone. To put to him with the build's drawings.

A fresh Fable's list, 1 Dec 26. Read only: no file in the repo changed. For his look before the build, and for D2441's review of the words.

Read for it: the Leave War page (whole), the plan `2026-11-28-lw-day-window-plan.md` (§0–§8), `fable-words-r3.md` and `-r2.md`, the full rows D2954–D3032 and D79, D80, D81, D82, D260, D261, D265, D1211, D1318, D1350, D1391, D1399, D1543, D1544, D1552, D2031, D2882, D2886, D2887, D2888, D2892, D2897, D2898, D2922, D2923, D2924, D2925, D2928, D2932, D2933, D2934, D2936; and how the app counts today (`leavewar/engine/dayview.ts`, `leavewar/absences.ts`).

> **Fable's words review, 1 Dec 26 (chat 227, `2026-12-01-day-window-words-227.md`):** every amber line that removes remarks or a Document names only what the entry really has — "its remarks", "its Document", "its remarks and Document", or nothing when there is nothing to lose (his D3040, 1 Dec 26: "A"); a change of kind (LL to CCL) and a course turned into leave need each form; measure the longest on a phone.

## How to read it

- **Outcome** is one of: **REFUSED** (with the words shown) · **AMBER** (allowed, the first tap shows one amber line, the second tap does it, any other tap cancels — D2987, D2991, D2994, D3025) · **SILENT** (one tap, no line) · **NOT OFFERED** (no button there) · **OPEN — his to rule**.
- **Words**: a sentence already approved is marked **(approved)** with where; one already in the app **(in the app)**; one I wrote in the approved style is marked **NEW** for review.
- **Counts**: "away" is what the day counts on the war — 1, 0.5 or 0. The app counts by halves: the morning is away if anything that counts touches it, the same for the afternoon, so two entries in the same half still count 0.5 and the most a day counts is 1 (`dayview.ts`, the "away" rule; D998, D1357).
- **reading** marks a reading of his words, mine or one the rulings' own rows already carry.
- People in the examples: Hex (admin), Cutter (WSO, member), Ranger (member).

## The kinds, and what each counts

| On a card | Counts away | Comes off a balance | Rests on |
|---|---|---|---|
| Leave — LL, OL, OIL (taken), CCL, FCL, PL, EL, CL — pending or approved | 1 whole day, 0.5 a half | yes: LL and OL off LVE, OIL (taken) off his OIL, the others off their own | D998, D1153, D1472 |
| Leave with set hours | 0.5 at six hours or less, 1 above; the half is the side of noon its middle falls on | the same | D3031 |
| A refused bid | 0 | nothing | D998 ("a leave bid not refused") |
| Medical ATT C, HL, OML | 1 or 0.5 | none | D998 |
| Medical ATT B | 0 | none | D998 ("not ATT B"), D2979 |
| Course (CSE), overseas duty (OD) | 1 (0.5 only if a half-day one can exist — see O3) | none | D1357, D1350 |
| Other (OTH) under Unavailable, Attach (ATCH) | 1 or 0.5 | none | D1357, D2954 |
| OIL award (given by hand) | 0 | adds to his OIL | D80, D82 |
| OIL earned (FO*, HO*) | 0 away (he was at work) | adds to his OIL | D2963, D82 |

Training, Meeting, Personal, Appointment, Duty and Event never show on the war (D2954), so they are in no cell.

## The two clash rules everything below rests on

1. **Leave against leave clashes only on the same hours** — an AM LL and a PM OL stand together (D2989). A pending bid clashes as an approved leave does; a refused bid clashes with nothing (`dayview.ts`, as built).
2. **Leave against ATT C, HL or OML clashes on the same hours** (D2987). ATT B never clashes (D2979).

Nothing else clashes: a course, OD, Other, Attach or OIL award never clashes with leave or with each other (D2987, D2985, D1552, D2924, D80).

## The amber line's shapes (from `fable-words-r3.md`, D3025)

- A card's pencil, another kind tapped: **"Changes this LL to OL. Tap OL again to go ahead."** (approved — r3 line 2, Q9b)
- With remarks or a Document that will go: **"Changes this course to LL and removes its remarks. Tap LL again to go ahead."** — "…its Document", "…its remarks and Document", or nothing where there is neither (approved — r3 line 3)
- With a balance below zero: **"…and takes Cutter to −0.5 … . Tap … again to go ahead."** (approved shape — r3 lines 2 and 3; see finding F1 on the balance's name)
- "＋ Add" over a leave on the same hours: **"Replaces Cutter’s AM LL with a whole-day LL. Tap LL again to go ahead."** (approved — r3 line 1)
- A card's change that also lands on another card: **"Whole-day OL replaces this course and Cutter’s AM LL. Tap OL again to go ahead."** (approved — D3025)
- Order inside one line: the change, then what else goes, then the balance, then the tap (r3, "Across all four"). Never more than two taps (D2994).

---

## Part A — a card changed into another kind (the pencil)

What the pencil opens: Whole day · AM · PM, the 8 leave buttons, CSE, OD, Grant OIL (an admin only), ⋯ (D2991). A tap there always replaces that entry; only "＋ Add" makes another (D2991).

### A-1. The matrix

Rows: the card. Columns: what is tapped in it. Each cell names its case below.

| Card ↓ / tapped → | another leave kind | Whole day · AM · PM | CSE or OD | Attach or Other | Grant OIL (admin) | ⋯ Post out / Post in |
|---|---|---|---|---|---|---|
| Leave, pending bid | A01, A02, A04, A08 | A05, A06, A07 | A09 | A10 | A11 | O6 |
| Leave, approved (placed on the war or filed on the Inputs page — one card, D2886) | A01, A02, A04, A08 | A05, A06, A07 | A09 | A10 | A11 | O6 |
| Leave with set hours | A26, A27 | A25 | A09 | A10 | A11 | O6 |
| Refused bid | O5 | O5 | O5 | O5 | O5 | O6 |
| Course or OD | A13, A14 | O3 | A15 | A15 | A16 | O6 |
| Other or Attach | A13, A14 | A17 | A15 | A15 | A16 | O6 |
| An entry a scheduler has moved (member pressing) | A18 | A17 | A18 | A18 | — | — |
| Medical (ATT C, HL, OML, ATT B) | O1 | O1 | O1 | O1 | O1 | O1 |
| OIL award | A22 — no pencil | A22 | A22 | A22 | A22 | A22 |
| OIL earned (FO*, HO*) | A23 — no icons | A23 | A23 | A23 | A23 | A23 |
| Several-day entry | A28, O10 | A28, O10 | A28 | A28 | A28 | O6 |
| Group entry | A29, O11 | A29, O11 | A29 | A29 | A29 | O6 |

No button on the war makes a medical, so "changed into a medical" is not a column: it can only happen in the entry's own window, by its Type list (D3032, D2885), where the Inputs window's own rules hold (D2889, D1724).

### A-2. The cases

**Leave into leave**

- **A01 — a leave's kind changed, same hours, nothing else in the way.** AMBER: "Changes this LL to OL. Tap OL again to go ahead." (approved). Remarks and Document kept (D2932, D2923, D2992). Away count unchanged. Balance: the old kind's days come back, the new kind's come off (LL to OL: no change, both are LVE).
  - A01a — its own member, approved leave: it goes back to pending (D2925, D2922); only on a day open for bidding (D2934).
  - A01b — an admin, approved leave: Auto-approve on, it stays approved; off, it goes to pending; the switch shows on the card (D2925, D2933).
  - A01c — its own member, pending bid: stays pending (D2932).
  - A01d — an admin, pending bid: **ANSWERED — O4, D3033, D3034:** every change he makes to it follows his Auto-approve switch — on, approved; off, pending.
- **A02 — the same, and the new kind's balance goes below zero.** AMBER, one line: "Changes this LL to CCL and takes Cutter to −0.5 CCL. Tap CCL again to go ahead." (approved shape, r3 line 2; D2994). Two taps in all.
- **A03 — the leave's own lit kind tapped.** Nothing happens (D2884: a tap on the leave itself never changes it — reading: it is not a second tap for anything either).
- **A04 — to or from OIL (taken).** AMBER as A01: "Changes this LL to OIL. Tap OIL again to go ahead." (approved shape). LL to OIL: the day comes back to LVE and comes off his OIL; OIL to LL the reverse, nothing of his OIL lost (D25; the plan's step 6). Below zero: "…and takes Cutter to −0.5 OIL." — reading: OIL asks as every other balance does; check at the build what the app does today when OIL is taken with none left.
- **A05 — the half changed, the new hours free** (Whole day to AM or PM, AM to PM, PM to AM, a half to Whole day). SILENT, one tap — reading: D2991 asks the second tap for "a different kind", and D2986 calls the row "the quick change". Away count and balance follow: a whole day 1, a half 0.5. Remarks and Document kept (reading: same kind, D2992). Its member: back to pending (D2922, "its half of the day"). An admin: follows Auto-approve (D3030).
- **A06 — a half made a whole day, and the extra half takes the balance below zero.** AMBER. NEW: "Takes Cutter to −0.5 LVE. Tap Whole day again to go ahead." (D2994; the line stands just above the buttons, D2031.)
- **A07 — the half changed onto hours another leave card holds** (Cutter's AM LL made Whole day while his PM OL stands; or AM LL made PM). AMBER, one line naming both, the second tap replaces the other (D3025). NEW: "Whole-day LL replaces Cutter’s PM OL. Tap Whole day again to go ahead." / "PM LL replaces Cutter’s PM OL. Tap PM again to go ahead." Away 1 (or 0.5 for the second). What happens to the replaced OL's remarks and Document: **ANSWERED — O7, D3035:** they are removed, and the line says so (new words, a fresh Fable's, D2441).
- **A08 — the kind changed and the result lands on another leave card** (PM LL card, already made Whole day, OL tapped — or any change of kind whose hours another leave holds). AMBER: "Whole-day OL replaces this LL and Cutter’s AM CCL. Tap OL again to go ahead." (approved shape, D3025). The second tap replaces both. State as A01a–d.

**Leave into something that is not leave**

- **A09 — a leave changed to a course or an OD.** AMBER. NEW: "Changes this LL to CSE and removes its remarks and Document. Tap CSE again to go ahead." ("…removes its remarks", "…its Document", or neither — r3 line 3's rule.) Remarks and Document go (D2992). The leave's days come back to its balance. The course or OD stands at once, no approval, for a member too (D1318); a member only on a day open for bidding and not past (D2934, D3030). Away: 1 as a whole day. Whether a half-day leave becomes a half-day or a whole-day course: **OPEN — O3**. A weekend or holiday: the OIL question is asked first, as the app already asks it (D783, D804; the plan's step 4).
- **A10 — a leave changed to an Attach or (an admin) an Other.** AMBER. NEW: "Changes this LL to Other and removes its remarks. Tap Other again to go ahead." / "…to Attach…". The Other goes under Unavailable and takes the card's half (D1356); away 1 or 0.5 as before. A member's ⋯ holds Attach only (the page's ⋯ line, D1326).
- **A11 — a leave changed by Grant OIL (an admin only).** AMBER — his own words: "It replaces the LL" (D2991). NEW: "Changes this LL to an OIL award and removes its remarks and Document. Tap Grant OIL again to go ahead." The leave goes: its days come back to its balance, the day counts 0 away (an award counts nobody away, D80), and his OIL rises by the amount given. Reading: the amount, reason and "given by" are asked by Grant OIL's own picks as on any day (D1392), the amber line showing above its button. A member has no Grant OIL. If the leave was approved, its man is told on his bell as for a deleted leave (D1142) — reading.

**Something that is not leave into leave**

- **A13 — a course, OD, Other or Attach changed to a leave.** AMBER: "Changes this course to LL and removes its remarks. Tap LL again to go ahead." — with its three sister lines for Document only, both, or neither (approved — r3 line 3). With the balance: "Changes this course to LL, removes its remarks and takes Cutter to −0.5 LL. Tap LL again to go ahead." (approved, r3's "Watch" — measure it at 370px; see F1). NEW, same shape, for the other kinds: "Changes this overseas duty to LL…", "Changes this Other to LL…", "Changes this Attach to LL…". Away count unchanged for the same hours; the leave comes off its balance. An admin: approved or pending by his Auto-approve (reading: "as any leave he places", D1147, D2925). Its own member: a pending bid, and only on a day open for bidding and not past — elsewhere the leave buttons are not in his card (reading: D1177, D1211).
- **A14 — the same, landing on hours another leave card holds.** AMBER: "Whole-day OL replaces this course and Cutter’s AM LL. Tap OL again to go ahead." (approved — D3025; with remarks on the course: "…and Cutter’s AM LL, and removes the course’s remarks." — approved, r3 line 4, likely three lines on a phone.) The second tap replaces both.

**Something that is not leave into another such**

- **A15 — a course to an OD, an OD to a course, either to an Attach or Other, an Other or Attach to any of them.** AMBER (each is "a different type" — D2992's reading). NEW: "Changes this course to OD and removes its remarks. Tap OD again to go ahead." Away count unchanged for the same hours. Never a clash with another card (D2987).
- **A16 — a course, OD, Other or Attach changed by Grant OIL (an admin).** AMBER. NEW: "Changes this course to an OIL award and removes its remarks. Tap Grant OIL again to go ahead." Away goes to 0 for those hours; his OIL rises.
- **A17 — an Other's or Attach's half changed** (Whole day · AM · PM). SILENT, one tap (D2986, D1356). Away 1 or 0.5. A member's own entry a scheduler has moved keeps its times his to change (the page's "only where it stands is locked" line, D1356).
- **A18 — a member changes the kind of his own entry that a scheduler has moved.** REFUSED: "A scheduler has moved this input, so only a scheduler can change it to LL" (in the app — D1400; a kind that cannot stand where the scheduler put it is refused, D1399's line). An admin's same change is A13 or A15.

**Cards that are never replaced**

- **A20 — a medical.** No Move, no Delete (D2888). Its Document, and the window icon to its own window, where its Type list offers the war's kinds (D3032). Whether it has a pencil at all: **OPEN — O1**.
- **A22 — an OIL award.** The window icon only, never the pencil: nothing in the day window replaces an award (D2995). Delete, and for an admin Move, which carries it alone to any day, whatever else is there staying (D3021, D3023, D3028). A member's own award is read only (D261, D3028).
- **A23 — OIL earned (FO*, HO*).** No icons, no buttons, only "Show on the schedule ›" (in the app's words — D2963, D2986).

**Set hours**

- **A25 — a set-hours leave pressed Whole day, AM or PM.** SILENT: it drops its hours with no question (D3030, D2936). Away: before, by its length (D3031); after, 1 or 0.5. Its member: back to pending (D2936). An admin: follows Auto-approve (D3030).
- **A26 — a set-hours leave's kind changed.** AMBER as A01: "Changes this LL to OL. Tap OL again to go ahead." (approved). Reading: the hours, remarks and Document are kept ("leave into leave on the same hours", D2992); its member's goes to pending keeping its hours, as his Move does (D2936).
- **A27 — a set-hours leave clashes by its real hours, not its half** (D2989, "the same hours"; `dayview.ts`). Ranger's 10:00–14:00 LL is in the way of a PM OL (they share 12:01–14:00) but not of a 14:00–17:00 one. Where a line must name it — NEW: "Whole-day OL replaces this course and Ranger’s 10:00–14:00 LL. Tap OL again to go ahead."

**Several days, groups**

- **A28 — a several-day entry.** The card's row "All n days" · the day tapped chooses what a change touches (D2965). The day tapped alone: that day is cut out and changed, the other days stay one entry each side, nothing joining by itself (D1346). Lines and counts as the one-day cases above. A change for all days that lands on another entry on a day not in this window: **OPEN — O10**.
- **A29 — a group entry.** "3 pax" changes it for everyone; the man's name changes his alone, and he leaves the group only when a change is made for him (D2778, D2930, D2965). Lines and counts as the one-man cases, per man. A change for all that lands on one man's own entry: **OPEN — O11**.

---

## Part B — "＋ Add": an entry added beside what is there

The add part is headed "Add"; on a half-taken day Whole day and AM stay pressable; a button that would clash is never greyed (D2985, D2987). Rows: what the day already holds. Columns: what is added.

### B-1. The matrix

| Already there ↓ / added → | Leave, hours free | Leave, on the same hours | CSE or OD (whole days, D1350) | Other or Attach | OIL award (admin) |
|---|---|---|---|---|---|
| Nothing | B01 | — | B13 | B14 | B15 |
| Leave, pending or approved (whole day) | — | B03, B04, O8 | B13 | B14 | B15 |
| Leave on one half | B02 | B03, B04, O8 | B13 | B14 | B15 |
| Two leaves, AM and PM | — | B05, O7 | B13 | B14 | B15 |
| Leave with set hours | B20 | B20, O12 | B13 | B14 | B15 |
| Refused bid | B07 | B07 | B13 | B14 | B15 |
| ATT C, HL or OML | B08 | O2 | B13 | B14 | B15 |
| ATT B | B09 | B09 | B13 | B14 | B15 |
| Course, OD, Other or Attach | B10 | B10 | B13 | B14 | B15 |
| OIL award | B11 | B11 | B13 | B14 | B16 |
| OIL earned (FO*, HO*) | B12 | B12 | B13 | B14 | B15 |

### B-2. The cases

- **B01 — an empty day.** SILENT. Leave: an admin's is approved or pending by Auto-approve (D1147); a member's is a bid. Below zero: "That takes Cutter to −0.5 LVE. Tap the same leave again to go ahead." (in the app — D2031). Away 1 or 0.5.
- **B02 — a leave added on the free half beside a leave** (AM LL there, PM OL added — or a PM LL, the same kind). SILENT (D2989). Two entries; they never join by themselves (D1346). Away 1. Each comes off its own balance, 0.5 each.
- **B03 — a leave added on hours a leave already holds** (a different kind, or a different length). AMBER, the second tap replaces it (D2987):
  - AM LL there, Whole day picked, LL tapped: "Replaces Cutter’s AM LL with a whole-day LL. Tap LL again to go ahead." (approved — r3 line 1)
  - AM LL there, Whole day picked, OL tapped — NEW, same shape: "Replaces Cutter’s AM LL with a whole-day OL. Tap OL again to go ahead."
  - AM LL there, AM picked, OL tapped — NEW: "Replaces Cutter’s AM LL with an AM OL. Tap OL again to go ahead."
  - Whole-day LL there, AM picked, OL tapped — NEW: "Replaces Cutter’s whole-day LL with an AM OL. Tap OL again to go ahead." (reading: D2987 as written — the afternoon is then free; away falls from 1 to 0.5.)
  - The old leave's remarks and Document are removed, the amber line saying so (D3037, replacing D3026). An admin's is approved or pending by Auto-approve; a member replacing his own approved leave this way gets a pending bid (reading: D2922 — it is a change of his approved leave).
  - Who is told: the man, on his bell, when an admin replaces his bid or his approved leave (D1142); nobody running the Leave War is told of a replaced bid (D3030).
- **B04 — the same, and the new leave takes a balance below zero.** AMBER, one line (D2994). NEW: "Replaces Cutter’s AM LL with a whole-day CCL and takes Cutter to −1 CCL. Tap CCL again to go ahead."
- **B05 — a whole-day leave added where an AM leave and a PM leave both stand.** AMBER, one line naming both (D2987, D3025's "names both"). NEW: "Replaces Cutter’s AM LL and PM OL with a whole-day CCL. Tap CCL again to go ahead." Away stays 1. Whose remarks and Document the new leave keeps: **ANSWERED — O7, D3035:** none; both leaves' are removed, the line "Replaces Cutter’s AM LL and PM OL with a whole-day CCL and removes their remarks and Documents. Tap CCL again to go ahead."
- **B07 — a leave added on the hours of a refused bid.** SILENT; the refused card stays as history and counts nothing (as built — a refused bid clashes with nothing). Its Approve is then greyed, the reason naming what holds the day — "LL holds 11 Nov, so the bid can't be approved" (in the app — D1544).
- **B08 — a leave added on the half a medical does not hold** (ATT C in the morning, PM LL added). SILENT. Away 1.
- **B09 — a leave added on a day of ATT B.** SILENT, any hours (ATT B never clashes — D2979). Away is the leave's alone: ATT B counts 0 (D998).
- **B10 — a leave added over a course, OD, Other or Attach.** SILENT (D1552, D2924, D2987). Away stays at most 1 — a PM LL on a whole-day course still counts 1, an AM LL beside an AM Other 0.5. The leave still comes off its balance.
- **B11 — a leave added on a day holding an OIL award.** SILENT; the award never flags a leave day (D80). Away is the leave's; his OIL unchanged.
- **B12 — a leave added on hours the published schedule credits him OIL for (FO*, HO*).** SILENT in the window; the day then wears the grid's amber "!" (as built: leave on recorded work flags the day and is never refused — `dayview.ts`; D2979 keeps the same "!" for a medical). Reading: the add part shows no line of its own, because D2987 names only two clashes. The FO* or HO* stands until the day is published again.
- **B13 — a course or OD added, whatever the day holds.** SILENT, always whole days (D1350), no approval, any date, a member on his own row (D1318). It never clashes (D2987, D2985) — over leave, a medical, an award, earned OIL, another course. Away becomes 1. On a weekend or a holiday the OIL question comes first, as the app already asks it (D783, D804).
- **B14 — an Other (an admin) or an Attach added, whatever the day holds.** SILENT. The Other goes under Unavailable and takes the Duration picked — Whole day, AM or PM (D1356); it never clashes (D2985, D2987). Away rises by the halves it newly covers.
- **B15 — an OIL award added by Grant OIL (an admin), whatever the day holds.** SILENT; any day, never flags, adds to a worked day's credit (D79, D80, D82). An HO is drawn in the morning unless the morning is held (D1391). Away unchanged; his OIL rises.
- **B16 — a second OIL award on a day that has one.** SILENT; both stand and add up — reading, from D82 ("an award and a worked day add up"); his rulings do not speak of two awards on one day.
- **B20 — beside a leave with set hours.** By its real hours (D2989): a leave added on hours it does not touch is SILENT; on hours it touches, AMBER — NEW: "Replaces Ranger’s 10:00–14:00 LL with a whole-day OL. Tap OL again to go ahead." Away by D3031. What two short leaves in the same half cost: **OPEN — O12**.
- **B17 — Pick a range in the add part.** The range adds leave over several days as one entry (D1339). A day in the range that already holds leave on those hours: **ANSWERED — O9, D3038:** skipped, the line saying so, as today.
- **B19 — ⋯ Post out, Post in.** Not entries: they open the posting's own sheet and replace nothing (D2885; People and accounts' posting lines).

---

## Part C — who is pressing, and when

- **C01 — an admin, any day he can reach, past days too** (D1211). Everything in Parts A and B. Auto-approve shows whenever a card or the add part has leave buttons (D2933).
- **C02 — a member, his own day, open for bidding, today or later.** His bid's card and his approved leave's card: Move, Delete, Whole day · AM · PM, the leave buttons — no Approve, no Refuse, no Grant OIL, no Auto-approve (D2898). Any move or change of his approved leave goes back to pending; Delete just removes it; remarks or a Document alone leave it approved (D2922). His ⋯ holds Attach only; CSE · OD stand (the page's last-row line, D1320).
- **C03 — a member, his own approved leave on a day closed for bidding.** NOT OFFERED: remarks and Document only — no pencil, no Move, no Delete; he changes it on the Inputs page, where it stays approved (D2934, D1166).
- **C04 — a member, his own approved leave on a past day.** The same as C03 (D3030).
- **C05 — a member, his own pending bid on a closed day.** Delete only, and its words; no change of kind or half (D1177); a course or an OD can still be added (D1318). This window is left as it is today (the plan's R1).
- **C06 — a member on another man's day.** Read-only cards, no icons, no add part (D3029). Every cell of Parts A and B: NOT OFFERED.
- **C07 — a published day** (an admin; or a member where C02 lets him). Every allowed change still goes through, onto the working copy: the published version does not change until the scheduler publishes again, the pending mark showing it (D44, D45, D1724). OIL the published day earned (FO*, HO*) stays as published until then; leave or a medical put on those hours raises the "!" (B12, D2979).
- **C08 — a locked week.** REFUSED with the Inputs page's own locked-week note, word for word — no new sentence (D1724; the plan's w12).
- **C09 — days from a posting with the Delete outcome.** *[Changed 20 Dec 26 by his D4242: until the delete has run, such a day is like any other — nothing is refused for the posting. What follows holds only for a man already deleted.]* Leave there cannot be approved: an admin's add with Auto-approve on, or an approval, is refused with the reason the app already gives (D1541, D1545, D1555). A course, OD, Other or award is not touched by that rule.
- **C10 — a posted-out or not-yet-arrived day, another squadron's day, the drag window.** Not part of the day window: each opens what it opens today (D1722; the plan's R1).

---

## OPEN — his to rule (12)

Each with a worked example and my recommendation. None is decided here.

- **O1 — Can a medical's card be changed into something else by its pencil?** *Hex opens Cutter's OML on Wed 11 Nov, presses its pencil and taps LL.* D2986's row reads "a medical follows the rule like any other entry" (the agent's reading, never asked), which with D2991 would replace the medical; D2888 says a medical is never deleted on the war. **Recommended:** a medical's card has the window icon only, like an OIL award — nothing in the day window replaces a medical; its kind is changed in its own window.
- **O2 — Leave placed on hours ATT C, HL or OML holds.** *Cutter has OML on Wed 11 Nov; Hex opens "＋ Add" and taps LL.* D2987 says a clashing button's second tap replaces what is there and names this pair; D2888 says a medical cannot be deleted on the war; D1552 took the leave buttons off such a day. **Recommended:** refused, one amber line, no second tap — NEW: "OML holds Wed 11 Nov, so leave can't go on it." (the shape of D1544's line). The same when a card's change would land on a medical.
- **O3 — Can a course or an OD be a half day on the war?** *Hex opens Cutter's whole-day course on Mon 14 Dec, presses its pencil and taps AM. Or: he changes Cutter's AM LL into a course.* D1350 says a course or OD filed from the war is whole days, "neither has halves on the Inputs page"; D2986 gives every card Whole day · AM · PM, and the approved lines speak of a "PM course" (D3025). **Recommended:** on a course's or OD's card the three buttons work as on an Other — a half-day course counts 0.5 — and a half-day leave changed into a course keeps its half; a new course from "＋ Add" stays whole days (D1350).
- **O4 — An admin changes the kind of a bid that is still pending.** *Cutter's LL bid on Wed 2 Dec is pending; Hex, Auto-approve on, taps OL twice.* D2925 rules only for approved leave; the plan keeps it pending. **Recommended:** it stays pending — changing a kind is not deciding it, and Approve is one tap away on the same card. **ANSWERED 1 Dec 26 — D3033, B (against the recommendation):** it follows his Auto-approve switch — on, the bid is approved as he changes it; off, it stays pending. A change of half, and a leave placed over a pending bid through "＋ Add", do the same (D3034).
- **O5 — A refused bid's kind or half changed.** *Cutter's LL bid on Wed 23 Dec was refused; he changes it to OL.* The card is drawn with its leave buttons (D3029); no ruling says what state the changed bid has. **Recommended:** it goes back to pending, whoever changes it — it is a new ask.
- **O6 — Post out and Post in inside a card's ⋯.** *Hex presses the pencil on Cutter's LL card, opens ⋯ and taps Post out.* D2991 says every tap in a card replaces that entry; a posting is not an entry. **Recommended:** a card's ⋯ holds Attach and Other only; Post out and Post in stay under "＋ Add". **ANSWERED 1 Dec 26 — D3036, B:** every card's ⋯ keeps Post out and Post in below Attach and Other, a thin line between, as drawn (frame r24); they open the posting form and leave the card's entry as it is.
- **O7 — When a leave replaces another card's leave, or two leaves, whose remarks and Document stay?** *Cutter has an AM LL ("Dentist") and a PM OL ("Flight 6pm", a ticket attached); Hex adds a whole-day CCL over both. Or: Hex makes the AM LL a whole day, replacing the PM OL.* D3026 covers one leave replaced by "＋ Add"; D3025 does not say. **Recommended:** nothing is lost — the remarks are joined and every Document kept, as a replaced bid's are (D2959); so the line needs no "removes". **ANSWERED 1 Dec 26 — D3035, B (against the recommendation):** the replaced leaves' remarks and Documents are removed, and the line says so; whether one leave replaced through "＋ Add" (D3026) starts clean too is a reading still open on D3035.
- **O8 — The very same leave added again** (the same kind on the same hours). *Cutter has a whole-day LL; Hex opens "＋ Add" and taps LL with Whole day picked.* By D2987 it "clashes", but replacing a leave with itself changes nothing. **Recommended:** no second tap; one amber line — NEW: "Cutter already has a whole-day LL."
- **O9 — Pick a range across a day that already holds leave.** *Hex adds LL for 9–12 Dec by Pick a range; Cutter has an OL on Thu 10 Dec.* D1552: the held day is skipped with its reason. D2987: a clash is replaced on a second tap. **Recommended:** a range never replaces — it skips the held day and says so, as today; replacing is done on that day itself. **ANSWERED 1 Dec 26 — D3038, A, as recommended.**
- **O10 — A several-day entry changed for "All n days" lands on another entry on a day not in the window.** *Cutter has a course Mon 7 – Thu 10 Dec and an AM CCL on the Wednesday. Hex opens the Monday, keeps "All 4 days" picked and changes the course to LL — which on the Wednesday lands on the CCL.* D3025 speaks of "another card", which here is on another day. **Recommended:** the same one line, naming the day — NEW: "Changes this course to LL on all 4 days and replaces Cutter’s AM CCL on Wed 9 Dec. Tap LL again to go ahead."
- **O11 — A group change for "3 pax" lands on one man's own entry.** *Cutter, Ghost and Dash share a course on Mon 21 Dec; Ghost has his own AM LL that day. Hex changes the course to OL for all three.* **Recommended:** one line naming the man — NEW: "Changes this course to OL for 3 pax and replaces Ghost’s AM LL. Tap OL again to go ahead."
- **O12 — Two short leaves in the same half: what do they cost?** *Ranger has LL 08:00–10:00 and OL 10:00–11:00 on Tue 8 Dec (they do not overlap, so both stand — D2989).* Today a half is charged once, to the longer leave (his rule of 20 Sep 26); D3031 says each set-hours leave "counts 0.5". **Recommended:** keep today's rule — one half-day comes off in all, and the day counts 0.5 away.

---

## Findings for the host (not his to rule — to fix or to check)

- **F1 — the approved example lines name a balance the app does not have.** r3's "takes Cutter to −0.5 OL" and "−0.5 LL": LL and OL both come off LVE, and the app's own line says "−3 LVE". A change from LL to OL can never take a balance below zero by itself. The lines should name the balance as the app does — LVE, OIL, CCL, FCL, PL, EL, CL — as A02 and B04 do here.
- **F2 — the page's short line "a replaced bid tells nobody" (D3030) reads wider than what he was asked** (Q9i: "nobody running the Leave War is told"). The man himself is still told on his bell (D1142, D2957). B03 follows the question as asked.
- **F3 — D2994's "or take an OIL award with it" has no case in this list.** An award clashes with nothing (D80) and nothing in the day window replaces one (D2995), so no tap here takes an award away with something else. If he had a case in mind, it is not in the rulings.
- **F4 — two older lines still stated on the page are overtaken in the day window:** D1552's "the eight leave buttons are not drawn over leave" (now tap-to-replace, D2987 — the medical half of it is O2), and D1543's greyed Whole day with "The morning is LL. Pick PM to place the afternoon." (now pressable, D2985). The drag window was not redrawn and keeps them.
- **F5 — not checked in the app:** what happens today when OIL is taken with none left (A04); whether the Inputs page lets a course carry set hours (O3); what a re-typed refused bid does today (O5). Each is a short look before the build.
- **F6 — NEW sentences in this list, for D2441's review:** A06, A07 (two), A09, A10, A11, A13 (three sister lines), A15, A16, A27, B03 (three), B04, B05, B20, and the recommended lines of O2, O8, O10, O11.
