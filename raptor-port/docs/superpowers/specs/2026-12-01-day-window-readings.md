<!-- saved by chat 226 (1 Dec 26) as returned: a third fresh Fable — job 1 reviews Q34 and Q22 lines of the questions page (D2441); job 2 lists the readings the combinations list took, for him to strike (D2611) -->

Read only; no file changed. HANDOFF.md not opened.

## Job 1: words review (Q34's two draft lines, Q22's proposed line)

| The draft line | My line | Why |
|---|---|---|
| **Q34 (1)** "Replaces Ranger’s AM LL with a whole-day LL and sends it back to pending. Tap LL again to go ahead." | **"Replaces Ranger’s approved AM LL with a pending whole-day LL. Tap LL again to go ahead."** (16 words against 20) | "It" points at the wrong leave. The whole-day LL is new, so it cannot go "back", and the AM LL is gone. Read as Ranger, the draft can mean only the added afternoon waits and his approved morning stands. In fact the approved morning goes and the whole day waits. Naming both states says that. It also adds no clause, so a below-zero balance still joins with one "and" ("…with a pending whole-day LL and takes Ranger to −0.5 LVE."). The reader is the member, or an admin with Auto-approve off; the line asks neither for anything that is not theirs. |
| **Q34 (2)** "Changes this LL to OL and sends it back to pending. Tap OL again to go ahead." | **keep** | Here there is one leave, on the card he is looking at, so "it" and "back" are true. The verb matches the app's own "tap again to send it back to waiting", "Already put back to pending" and the bell's "LL back to pending". With a balance it becomes "Changes this LL to CCL, sends it back to pending and takes Ranger to −0.5 CCL. Tap CCL again to go ahead." That is about 105 characters: measure it on the phone. |
| **Q22 (whole day)** "OML holds 11 Nov, so leave can’t go on it" | **"OML holds 11 Nov, so leave can’t go over it"** | The app's verb for this event is "go over": "leave can't go over a medical", "a bid can’t go over it". "Go on it" also reads as "carry on". The rest stands: the opening matches the approved "OML holds 11 Nov, so the bid can’t be approved", with no dash, no weekday and no full stop. |
| **Q22 (a half)** "OML (AM) holds 11 Nov, so leave can’t go on those hours" | **"OML (AM) holds 11 Nov, so leave can’t go over it"** | One ending for both cases. "(AM)" already says which hours, as the grid's box writes it. A medical with set hours then needs no third form. |

Four things for the host:

- **The same event already has three older sentences in the app.** They are "That day is already OML — leave can't go over a medical.", "OML runs 09:00–14:00 that day — leave can't go over a medical." (both in `raptor-port/src/leavewar/state/store.ts`, about line 3519) and "CUTTER is on OML on 11 Nov — leave can't go over a medical" (`raptor-port/src/leavewar/inputgate.ts`, line 216). If the day window gets the new line and the drag window keeps the old, one event speaks two ways. Rewording the old ones is a change of its own to put to him, not one to make unasked.
- **The app has two words for one state.** The lit Approve's hover says "back to waiting"; the bell, the legend and the Approvals note say "pending". The new lines use "pending", the writing guide's listed name. The hover is worth aligning in the same job.
- **Q34's words do not cover the clash-shaped lines.** "Whole-day LL replaces Ranger’s PM OL. Tap Whole day again to go ahead." (A07, A08) also sends a member's approved leave back to pending. If he answers Q34 A, those need the same treatment: "Pending whole-day LL replaces Ranger’s approved PM OL. Tap Whole day again to go ahead."
- **Three ways still send a member's approved leave back to pending with no word.** They are a change of half alone, Move, and Whole day · AM · PM pressed on a set-hours leave. Q34's small note names only the first.

## Job 2: the list's readings, for him to strike

Ordered by how much each matters to a person. The case id follows in brackets for the host. Items 3, 9, 10, 15, 16 and 17 are not marked "reading" in the list, but no ruling states their outcome outright.

**OIL and balances**

1. Cutter (member) has no OIL left and changes his LL to OIL. The line reads "Changes this LL to OIL and takes Cutter to −0.5 OIL. Tap OIL again to go ahead.", and a second tap lets it through, so OIL can go below zero like any other balance. [A04; what the app does today was not checked]
2. Hex (admin) opens the pencil on Cutter's (member) LL and taps Grant OIL. The amount picks open as on any day, and the amber line and second tap sit on the Give button ("Tap Give FO again to go ahead."). [A11]
3. On that second tap Cutter's LL is gone and its remarks and Document are removed. Its days return to his LVE, the day no longer counts him away, and his OIL rises by the amount given. [A11; his words were "It replaces the LL", the rest is worked out from other rulings]
4. If that LL was approved, Cutter (member) is told on his bell, as for a deleted leave. [A11]
5. Hex (admin) does the same on Cutter's course, OD, Other or Attach. It is replaced by the OIL award, its remarks are removed, the day stops counting him away and his OIL rises. [A16]
6. Hex (admin) gives Cutter (member) a second OIL award on a day that already has one. One tap, both stand, and they add up. [B16; the app already has a note for a day holding several awards, not walked]
7. Cutter (member) has a whole-day LL and Hex (admin) opens "＋ Add", picks AM and taps OL twice. The whole-day LL is replaced by a morning OL, the afternoon is no longer leave, half a day returns to his LVE and the day counts 0.5 away. [B03, third line]
8. Hex (admin) adds leave for Cutter (member) on a published weekend day that credits him FO* or HO*. One tap and no line in the window; the day wears the amber "!" on the grid, and the FO* stays until the day is published again. [B12]
9. Cutter (member) has an AM LL and no LVE left, and taps Whole day. The line reads "That takes Cutter to −0.5 LVE. Tap Whole day again to go ahead.", so the second tap is on the Whole day button, not a leave button. [A06]
10. Ranger (member) has an LL from 10:00 to 14:00. A PM OL counts as on the same hours and asks to replace it; an OL from 14:00 to 17:00 goes in beside it with one tap. [A27, B20]

**Remarks and Documents**

11. Hex (admin) changes Cutter's (member) course to an OD, or either to an Other or an Attach, or a leave to an Other or an Attach. It takes two taps and removes the remarks and Document, as leave to a course does. [A15, A10; his own example was only a leave changed to a course]
12. Cutter (member) changes only the half of his leave, such as AM to Whole day. Its remarks and Document are kept. [A05] **— Overruled by his D3037 (1 Dec 26): they are removed, an amber line warning first.**
13. Ranger (member) changes his 10:00–14:00 LL to OL. It keeps its hours, remarks and Document, and if it was approved it goes back to pending. [A26] **— Overruled by his D3037 (1 Dec 26): its remarks and Document are removed, an amber line warning first.**

**One tap or two**

14. Cutter (member) taps Whole day, AM or PM on his own leave where the new hours are free. It changes at once, one tap and no line, and the balance follows. If the leave was approved it goes back to pending with nothing saying so. [A05; that it goes back to pending is his rule, the silence is the reading]
15. Hex (admin) adds a PM LL beside Cutter's (member) AM LL. One tap; they stay two half-day LL cards and are never joined into one whole-day LL. [B02; his ruling spoke of two different kinds]
16. Hex (admin) adds leave on the hours of Cutter's (member) refused bid. One tap; the refused card stays as history, and its Approve is greyed with "LL holds 11 Nov, so the bid can’t be approved". [B07; marked "as built", no ruling cited]
17. Cutter (member) taps the leave button that is already lit on his card (LL on an LL). Nothing happens. [A03]

**Approved or pending, and who is told**

18. Ranger (member) replaces his own approved AM LL through "＋ Add" (Whole day, LL, LL). The new whole-day LL is a pending bid. [B03]
19. Hex (admin) changes Cutter's (member) course to LL. The LL is approved with Auto-approve on and pending with it off. [A13]
20. Cutter (member) changes his own course to LL. It becomes a pending bid, and only on a day open for bidding and not past; elsewhere his course's card has no leave buttons. [A13]
21. Hex (admin) replaces Cutter's (member) bid or approved leave with another. Cutter is told on his bell, and the admins are told nothing. [B03 and finding F2; the list reads his "nobody is told when a bid is replaced" as meaning the admins only]

Not in this list: the twelve OPEN cases (O1 to O12) already go to him as questions. That includes the earlier unasked reading that a medical's card follows the pencil rule like any other entry, which is O1.

Files read: `raptor-port/docs/mock/2026-11-28-day-window-more/body.html` and `fable-words-r3.md` beside it; `raptor-port/docs/superpowers/specs/2026-12-01-day-window-combinations.md` and `…-combinations-words.md`; `raptor-port/docs/design-practices.md` §1b; lesson 33 in `raptor-port/docs/bug-check-order.md`; the full rows of the rulings the list cites; the app's sentences in `raptor-port/src/leavewar/` (`state/store.ts`, `inputgate.ts`, `sync.ts`, `ui/belowzero.ts`, `ui/BidPicker.tsx`, `ui/DayList.tsx`, `ui/ClosedNoteSheet.tsx`) and the bell's line in `raptor-port/src/state/notices.ts`.