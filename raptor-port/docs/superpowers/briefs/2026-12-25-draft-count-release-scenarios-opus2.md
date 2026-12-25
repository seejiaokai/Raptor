# The FULL check of what is released: scenario list 2 (a fresh, blind Opus, 25 Dec 26, for chat 595)

Its words, unchanged.

**Scenario design: what [DRAFT-COUNT-HANDOVER] releases. Blind designer, read only; nothing was run.**

S = Saber, H = Hunter, R = Ranger. "Clear" = all three press Week, then ✓ Mark all as seen, before the scenario starts.

**Read first: a limit of the walk.** Undo empties at every sign-out (`src/undo/timeline.ts endUndoSession`, D148). With people taking turns in one tab, "H changes, S marks it seen, H presses Undo" cannot be made. Nor can "S marks AL1 seen, H takes it back by Undo". Walk both by hand put-back and Withdraw. List the Undo halves under `Not checked`, resting on `changes-fresh.test.ts` ("Hex Undoes: 1 new"; "taken back by Withdraw or by Undo"), unless a second tab proves workable.

## 1. Surfaces, doors, writers, readers

| Surface | Sign | Gesture |
|---|---|---|
| Day heading, Edit Schedule | N pending (+ gold dot) / N new / clock / nothing on an untouched day | pending → To go out, or New to you with the dot; new → New to you; clock → All changes |
| Board strip `#sbSignBar` | same | same; a look back has no count |
| View-only, unpublished day | N new / clock | same, members too |
| View-only, working draft | as the heading; on a PC the pending count sits on the line of amendments (drawn twice, one hidden) | same |
| View-only, issued face | clock alone | All changes, on "Everything" |
| ⓘ Day details | N new; "N unpublished edits" on a published day | read only |
| Top clock | week number; admin, Edit Schedule only | New to you, else All changes; second tap closes |
| Board's History button | never a number | same rule, that day |
| Window | title line, three tab numbers, gold day dots, NEW on groups, dot on lines, Affects schedule · Everything, Item / Who, folds, foot, Hide / Show bar, ✕, Escape | a line jumps to its place |
| OG tag | draft days only; Edit Schedule, Board, View-only; never in a look | none |
| History bubble and dots | Edit Schedule and live Board while the window is open | hover / tap |

**Lacking from the brief's lists:**
- Amendments box (`ALPanel.tsx`): its own pending count.
- Publish AL's hover, and the look-back bar's "Discard N edits".
- The plan-switch message: "N differences … pending".
- The admin's own member view: his name on a PC, ☰ on a phone.
- The next-week peek day: must show no count.
- The Board's two older-version states.

**Writers:** seat; text and times; notes and their public / scheduler-only switch; row, line or wave added or removed; CX and restore; hidden warnings; Blue/Red answer; sorts; row ▲/▼ (writes no line); template; plan switch; version load; sign-off and clear; publish; withdraw; every input detail; Leave War decisions; OIL; Quals; calendar notes; Undo and Redo.

**Readers of the one number:** heading, dot, ⓘ, top clock, day dots, OG tag, `doorTab`. **Not readers of it:** the New to you list, its tab number, NEW marks and the ✓ button. They read line by line, so they are where disagreement can appear.

## 2. Ranked scenarios

Sizes: P = phone 402, D = 1229 or 1536. All start from Clear.

**A. Specialised surfaces and suspected gaps**

1. **ORDINARY** · Tue published, D+P · H retimes a Tue line; S opens Tue's ⓘ on Edit Schedule, then on View-only's working draft · EXPECTED: heading "1 pending" with dot, and the panel also says something is new (brief "One number"; D3960 "as on the heading") · Disproof: panel reads only "1 unpublished edit".
2. **ORDINARY** · Wed draft, D+P · H retimes 08:00→09:00, then types 08:00 back; S looks · EXPECTED: clock, no number, no day dot, no top number; New to you empty; both lines in All changes without NEW (brief) · Disproof: "New to you 2" or any NEW. `ui-contracts.md` says the tab "may read higher", citing D3958, since replaced by D4130; the brief demands agreement on WHETHER. Report which stands.
3. **ORDINARY** · Wed draft · H sets a start to 07:50; S, unseen, sets 08:00 · EXPECTED: no number for S; "New to you" agrees nothing is new; H's line in All changes (D4569) · Disproof: a number, or NEW on H's line. Then H signs in: "1 new".
4. **ORDINARY** · Thu draft · H moves a ground row with ▲, then Undo; S looks · EXPECTED: heading and New to you agree; RECORD exactly what each says, and whether the move alone leaves any line · Disproof: clock in the heading while New to you holds an NEW "Undo" line.
5. **ORDINARY** · Fri draft where S typed three names and two times, all known · H applies a day template · RECORD the number, OG tags and list (old single count archived, D4167; per-difference count waits) · Fault if: change hidden, tags on rows no longer there, or a door on an empty list. If the number is one plus each of S's vanished boxes, give him the figure and its cost.
6. **ORDINARY** · Fri with Plan A live, a second plan made by S · H retimes one line in A, then switches to B; S looks; S switches back to A and looks · RECORD each number · Fault if: a number for a line not on screen, or the switch missing from All changes.

**B. Today's new rule**

7. **ORDINARY** · Inputs → Calendar, a day of the loaded week · H adds a note, rewords it, moves it a day, removes it, Undo, Redo; S looks after each · EXPECTED: no number, dot or NEW anywhere; heading shows the clock; Edit Schedule's window reads "No changes on … affect the schedule" with Show everything; View-only starts on Everything and lists them (D4296, D4204) · Disproof: any NEW; any missing line.
8. **ORDINARY** · Known one-day input of R's · H adds a document only; S looks. H then changes time and document in one save; S looks · EXPECTED: nothing; then 1 (brief) · Disproof: 1 on the first, 2 or 0 on the second; the document line lost.
9. **ORDINARY** · R files a meeting; S, without marking, adds a document to it; H then deletes it · EXPECTED: after S's document the input still counts 1 or not: RECORD; after H's delete 1, because S's document shows she knew the input (brief) · Disproof: 0 after the delete.
10. **RARE** · Input marked LATE · H hides its LATE mark, then shows it; then hides it and changes remarks together · EXPECTED: nothing, nothing, 1.
11. **RARE** · H types a day title on the calendar · EXPECTED: no number, no NEW; RECORD whether any line is written (D4203: none).
12. **ORDINARY** · In one sitting H adds a calendar note, adds a document to R's input, and moves a man on the same day · EXPECTED: 1 everywhere; OG on the man alone · Disproof: 3; or marking leaves something new behind.

**C. Published days**

13. **ORDINARY** · S signs and publishes Mon; H withdraws it · EXPECTED for S: "1 new", line "The Original withdrawn" NEW, top clock 1; marking clears it (D4292). H signs four times and republishes before S looks: nothing · Disproof: sign-offs counted, or 1 after the reissue.
14. **ORDINARY** · H signs and publishes Tue, nothing else; S looks · EXPECTED: clock, no NEW, ✓ button greyed. H withdraws: nothing for S, never marked seen (D4292, T4's catch) · Disproof: a number. RECORD that S had no way to mark it.
15. **RARE** · S publishes Original and AL1; H withdraws both · EXPECTED: 1.
16. **ORDINARY** · Mon published; S makes two changes, H one elsewhere · EXPECTED for S: "3 pending" with dot → New to you; mark; dot gone, still "3 pending" → To go out (D4290). For H: own dot for S's two · Disproof: pending moves on marking; wrong tab.
17. **ORDINARY, pending parity** · Same published day in this build and the live app · Same steps in both: retime; move between two seats; swap; replacement; note; CX; row added; row removed; input filed, retimed, deleted; plan switch; then put each back · EXPECTED: number identical at every step in heading, Board, title line, To go out tab, Amendments box, Publish AL hover (brief) · Disproof: any difference.
18. **ORDINARY** · Wed published, one change waiting; R on View-only, P+D · Issued face: clock alone, no pending, no "To sign"; press → All changes, Everything (D3959). Working draft: "1 pending" with dot, tag on the line of amendments · Disproof: any count on the issued face; two pending counts visible at once.
19. **ORDINARY** · Tag cycle on a published day · change → "To sign"; four sign-offs → "To publish"; another change → "To sign"; publish → no tag · Check the three pages, heading height at each step (D3495, D3498).

**D. Everyday counting on drafts**

20. **ORDINARY** · H drags a man A→B→C across sections; swaps two; replaces one; moves one Tue→Wed · EXPECTED: 1, 2, 1, and one on each day (D109, D113); week number RECORD · OG tags on arrivals only; all lines listed.
21. **ORDINARY** · S puts Ranger on a seat; H removes him by hand · EXPECTED: S "1 new" (D3954), no OG on the empty seat. S puts him back: nothing for S, 1 for H.
22. **ORDINARY** · H adds a ground row and fills name, times, a man; S marks; H deletes the row · EXPECTED: 1, then 1. Added and deleted unseen: nothing · Disproof: one per box.
23. **ORDINARY** · H cancels a line with a reason; S marks; H restores · EXPECTED: 1, then 1; cancel and restore both unseen: nothing.
24. **ORDINARY** · H adds a day note, then a scheduler-only one; then switches a known note's visibility · EXPECTED: each added note counts (brief); switch RECORD. R on View-only: RECORD count and wording, and whether it reveals a scheduler-only note's words.
25. **ORDINARY** · R files a two-day appointment; H puts it on the programme; H changes time and remark · EXPECTED for S: 1 on each day, 1 on the top clock throughout; its row never counts separately (D3956). For R: 1 once H has acted.
26. **ORDINARY** · Known shared input of four · H removes one, adds two · EXPECTED: 3 (D736). An unseen filing for four, then one removed: 1.
27. **ORDINARY** · Known input on Tue · H moves it to Thu · EXPECTED: 1 on Tue, 1 on Thu, week 1; lines listed on both; the Tue door opens on a non-empty list. H deletes it: RECORD per day.
28. **ORDINARY** · H uses one section's sort, then Sort all · RECORD both numbers and the lines; Sort all on an ordered day: nothing · Fault if a section sort leaves no line at all.
29. **ORDINARY** · H signs, changes the schedule so sign-offs fall, clears one, signs again · EXPECTED: only the schedule change counts (D4192).
30. **ORDINARY** · H approves leave on the Leave War for the loaded week; H changes a man's CAT · RECORD both, with day and wording. Real date is outside the demo week, so the CAT line may land on no loaded day.

**E. Reading, marking, surviving**

31. **ORDINARY** · H makes changes on Mon and Wed; S opens, scrolls, folds, taps lines, switches tabs, closes · EXPECTED: nothing marked. Mark on Mon: Mon clears, Wed and top clock keep the rest. Then Week → mark: all clear · Disproof: opening marks; day press reaches Wed.
32. **ORDINARY** · Multi-day input · S marks from Tue only · EXPECTED: Thu clears too if it is the same line; RECORD.
33. **ORDINARY** · S marks half, reloads; signs out; R signs in; S returns; next week and back · EXPECTED: S's state exact, R's own unaffected, another week shows its own numbers, and nothing carries over. Repeat with an input spanning both weeks.
34. **ORDINARY** · Board, P+D · move by day arrows across: new, pending, untouched, looking at an older version · EXPECTED: History opens that day on the right tab, looks the same either way; a look shows no count, no OG, no history dots; Publish and selector keep one spot (D3496, D4290).
35. **ORDINARY** · Heading geometry, three pages, P+D · states: untouched, clock, "1 new", "12 new", "12 pending"+dot, long plan name, today, many amendments · Measure height and every control's box · EXPECTED: equal; only the line of amendments wraps; "N new" in the pending look (D3498, D3964).

## 3. Plain-user round (no route guide; P for R, D for S and H)

1. **S** signs in, reads the top clock, presses it, reads New to you, presses All changes, Affects schedule / Everything, Item / Who, folds a group, marks, closes with ✕.
2. **S** plans Wed: opens it on the Board, adds a wave and names, a ground row, a note, two times, one CX. ✓ Done. Expects no "new" of her own; clock on Wed.
3. **R** on his phone: Wed says new; opens it, taps a change, Show ▴, marks, Hide, ✕. Files an appointment for Wed.
4. **H**: top clock; opens it, closes with Escape. Puts R's appointment on the programme, swaps two men, undoes one change of his own, corrects one of S's times, adds a calendar note and a document.
5. **S**: presses "N new", then checks ⓘ, day dots, OG tags, the Board's History and the week clock against each other; hovers a history dot; marks. Signs four times, publishes.
6. **H**: changes a man, sees "1 pending" and "To sign", opens To go out, taps the line, signs, publishes AL1. Withdraws it.
7. **R**: View-only issued face → clock → closes; working draft → count → New to you; ⓘ.
8. **S**: sees the pending count with dot; marks; looks at the Original and returns; goes to next week and back; reloads; signs out and in.

Afterwards look at: all seven headings on all three pages, the Amendments box, the Inputs list and calendar, Unavailable, the bell, Undo's label, the admin's member view.

## 4. Lessons

| Lesson | Carried by |
|---|---|
| 1 states table | 18, 34, 35 |
| 2 swipe speed | 20's drag and the phone panel's drag, quick and slow |
| 3 what tells him | 31; the ✓ press pictured |
| 4 page behind window | 34: change days with the window open |
| 5 moved into sight | tapped line on P against bar, slim bar, heading |
| 6, 7, 21 phone's own motion | no gesture is new; name list bounce as his iPhone look |
| 8 approved drawing | 35 beside drawings DR1–DR7 and the round 5 picture; only the parts released |
| 9 heading against lines | 2, 16, 17 |
| 10 hidden and shown | 33; also change on Inputs, return to Edit Schedule, WebKit |
| 11 zoomed out | 35 at 1536 and 2560. No year's ends here |
| 12 every page opens it | 1, 16, 18, 34 |
| 13 pinch | cannot apply: the window has no pinch |
| 14 keyboard boxes | arrows, Home, End on the view chips; Tab after ✓ greys; no text box here |
| 15 bars over scrolling | window foot and slim bar, scrolled, zoomed |
| 16 after a refusal | locked Publish day, sign, press again (19) |
| 17 show / hide both ways | Hide/Show, folds, window open/close: page measured |
| 18 print | not changed by this job; one print-preview look that no count or window prints |
| 19 closing each way | ✕, Escape, second tap, page change, week change, sign-out |
| 20 gesture variety | slim bar and panel drag; otherwise no new gesture |
| 22 drawn pixels | the gold dot, clock, top-bar badge, first frame |
| 23 ruled window | 16, 18, 34, from D4290, not the build |
| 23b side by side | 35 with iPhone letters |
| 24 top bar and flicks | window under the bar after a flick to the foot |
| 25 every place | 20 and 22 in flying, duty, sim, ground, common programme |
| 26 what stays under fingers | row under the finger on the drop in 20 |
| 27 neighbours move | 35: ✓ Mark, then boxes beside it |
| 28 phone, no script scroll | 31 on P |
| 29 today | page open past midnight: "· Today" and the CAT line's day (30) |
| 30 tap frames | count and clock taps on P within 100ms |
| 31 125% window | the changes window list in a browser started at 125% |
| 32 same question elsewhere | 1, 2, 17 |
| 33 words read as reader | the D4563 hovers; a member's window has no "Read only" foot (D4561) |

## 5. Negatives and suspected missing call sites

**Suspected (read in code, unproved):**
1. **ⓘ panel, `src/ui/html.ts dayInfoHTML`.** With anything waiting it draws only "N unpublished edits"; the "new" number it has worked out is dropped. The heading has a dot, the panel has nothing. Shown by scenario 1.
2. **New to you list, `src/ui/changesmodel.ts linesFor`.** It asks only whether each line is unseen, never whether its place still counts. So an unseen put-back, or a change you have overridden, stays NEW beside a heading with no number. A present test expects it (`draft-count-fresh.test.tsx` cites D3958, replaced); that test may need a decision, not a quiet change. Scenarios 2, 3.
3. **Undo of a step that wrote no line** (row ▲/▼; a calendar note reordered). Its Undo line names a step with no place to count, but `linesFor` still marks it NEW. Scenarios 4, 7.
4. **Template or plan switch, `newPlaces`.** Vanished rows from a template or switch write no "row removed" line, so each box the viewer knew may count alone, plus one for the act. Scenarios 5, 6.

A builder was due to change `changesmodel.ts`; it was unmodified in the checkout when I read it. Re-check 2 to 4 on the finished build.

**Checked, nothing to design for:**
- Next-week peek: `peek.ts` builds its own heading and never asks the count. One glance is enough.
- Door choice: every day chip, the top clock and the Board go through `doorTab`; I found no other opener choosing a tab.
- Issued face and looks: the count is held to nothing under both, and OG refuses there. Covered by 18 and 34.
- Guest or waiting person: sees no schedule (D2239).
- A scheduler who is not an admin: excluded (D785).
- Seen state across people: one row each, own row only. Covered by 33.
- History's 2,000-line limit: too long to reach by hand; not walked.
