> You design the scenarios for a walk of the running app.

Independent read of the exported copy dated 28 December 2026, 04:04 Singapore time. The original revision and export exclusions were not supplied. I saw the build plan and its recorded findings, but no other designer’s scenarios. I changed nothing and ran no tests.

**I would start with scenarios 1–7.** The code already suggests failures there, including cases where the history knows exactly who acted but the pending list loses their name.

## 1. The promise swept

Numbers refer to the scenarios below. All listed doors have coverage.

| Place or door | Visible sign and working gesture | Cases |
|---|---|---|
| Board jet, including spare and standby | ■ beside Remarks, marked row, history on that jet | 4, 9 |
| Common Programme | ■ and ⓘ beside the item, history on its name | 3, 9–10 |
| Duties | ■ beside each role, history on the role | 1, 9 |
| AMT and OFT | ■ beside each row, including BRIEF, BOX, DEBRIEF and typed labels | 9, 13 |
| Ground Programme | ■ and ⓘ beside each item, history on its name | 3, 9–10 |
| Accepted inputs, including ALL and ALL AVAIL | Same marks on Ground or Common, one input history, surviving a move | 3, 11 |
| Edit week | Mark indicators, gold dots, editable notes, wave and section grips | 4, 12, 15, 18 |
| Board row grips | Notes, Programme, Ground, duties, sims, jets, formations and In-times | 2, 5, 12–15 |
| Board and week wave grips | Whole wave moves with its contents | 12 |
| Section grips | Display arrangement only | 12 |
| Section Auto sort | Wave, Programme, Ground, individual duty block, AMT, OFT | 2, 6, 13–14 |
| Sort all | Desktop button or phone ⋯, confirmation, whole waves and duty blocks included | 2, 6, 14 |
| Stores | C menu, lit chip, bombs box and store-list editor on editing surfaces | 7, 23–24 |
| Logic, flying lines | Brief setting and suggested B on working and issued days | 25–27 |
| Shared inputs | Inputs List, Unavailable remarks, Reject, Personal Inputs, date edit, Delete, posting | 19–22 |
| Overall notes | Board + Note, edit, delete, drag, week text, template and plans | 5, 15–17 |
| Inputs calendar | Note grip and people rearrangement | 5 |
| Changes window | Day chip, week clock, Board History, tabs, Item, Who, day selection and filters | 8, 28–30 |
| History overlays | Dot, hover, tap, expanded bubble, jump, flash, Hide, Show, ALL AVAIL and OIL Earn | 1, 3–4, 8, 29 |
| Publication | Day heading, ⓘ, four names, publish controls, pending list, amendment, discard and plan warnings | 23–28 |
| Issued and working views | Version preview, Load onto working copy, member’s View-only Sched | 17, 27–30 |

The production Board draws grips at both widths. Its old row-arrow handlers have no corresponding visible buttons.

## 2. Ranked walk

**Common setup.** Use fresh, unprotected days. Saber signs in with `ad`/`a`. Find Hunter’s account under Admin → Users. Change people by signing out and in, always in the same browser. Ranger uses `us`/`us`. Open the Board by pressing the date in Edit Schedule. “Issue” means complete the schedule, select all four signatories and publish.

**For every case**, compare both history tabs, the day heading and ⓘ. On a published day compare the amendment count and signatories too. Replay each resulting state after reload and after a fresh sign-in. Complete Undo/Redo sequences before signing out. Check for extra lines as well as missing ones.

**W** means the contract *The one changes window*, especially lines 1513–1592. Each EXPECTED statement includes its failure signal.

1. **Both — OIL Earn.** Issue a Saturday with a staffed duty. Flag its role, enter OIL Earn, open History and press the mark. **EXPECTED W1572–74** The visible role is located and its history readable, earnings unchanged. A missing dot, “not shown” or changed earning disproves it.

2. **Both — In-times alone.** Issue AM with two separate In-time lines, RU 1000 above VL 0900, formations already sorted. Hunter presses Auto sort. Repeat using Sort all, then a hand drag. **EXPECTED W1575–80** One appropriate line per action and Hunter’s time against the pending order. “Earlier”, Saber or two lines fails.

3. **Both — an input’s own mark.** File and accept a named Meeting. Flag it and choose information only. Press each history line and inspect the programme name and expanded Personal Inputs card. **EXPECTED D760, W1572–74** One line per mark, named mark in the bubble, correct row. A bare “no → yes”, unrelated puck or duplicate fails.

4. **Both — a jet changes number.** Issue VL BFM with distinguishable jets. Flag #2, drag it above #1, press its history line and inspect Remarks. **EXPECTED D4572, W1572–74** The same jet, now #1, answers throughout. A #2 bubble on #1 or a jump to its neighbour fails.

5. **Both — two kinds of note.** Issue Overall notes A and B. Hunter swaps them. Separately rearrange two Inputs calendar notes and their people. **RECORD** The schedule should gain one Day notes order line and Hunter’s pending attribution. **EXPECTED D4203** Calendar order alone gains neither. Record either discrepancy separately.

6. **Desktop — apparently empty sort.** On an otherwise sorted day drag two timed Ground rows apart, then back into time order. Press Sort all. Repeat using Ground Auto sort. **EXPECTED plan §3** Neither produces an order line if nothing visibly moves. An extra day-sort sentence fails.

7. **Desktop — store-list order.** Issue a bare jet. Hunter ticks 2 TKS and TPOD. Saber rearranges those two choices in the C menu’s editor. **EXPECTED D103, W1578–79** Hunter remains credited, one jet remains pending, signatures unchanged if signed beforehand. Lost attribution fails.

8. **Phone — press versus drag.** Give one marked row four successive edits. Open History, Hide, tap its dot, expand, then drag its grip. **EXPECTED W1520–30, 1558–61** Latest three expand to four in order. A tap moves nothing, a drag produces one move. A changed field, lost bar or duplicate fails.

9. **Both — every typed mark.** On the listed jet, Common, duty, AMT, OFT and Ground rows press every offered ■ and ⓘ on and off. Include standby and spare jets. **EXPECTED D4135, D4078, D4572** One correctly worded line per press under its own row. Wrong heading, silent press or second line fails.

10. **Both — competing edits.** Saber renames SODB, Hunter flags it. Reverse the actors and the order. Add information only, CX and Restore separately. Undo and Redo the last mark. **EXPECTED W1578–80** Each surviving fact retains its own author. A rename stealing the flag, or restoring CX clearing it, fails.

11. **Both — travelling input.** Mark an accepted named Meeting, change its people to ALL AVAIL, then back. Reject, restore and move its date. When removing information only raises a question, try Back then answer. **EXPECTED D760, D955** Marks follow the accepted input. An abandoned answer writes nothing. Old-row marks, duplicate lines or a movable Common input fail.

12. **Both — moving parents.** Drag a jet within its formation, across formations in AM, then move AM over PM from the week and back on the Board. Drag a section and attempt an invalid cross-wave drop. **EXPECTED W1574–77** One line for each actual list change, none for layout or refusal. A displaced jet or extra amendment fails.

13. **Both — other grips.** Make two distinguishable rows each in Programme, Ground, one duty block, AMT and OFT. Drag each pair, then Auto sort each. Try crossing duty blocks and sim kinds. **EXPECTED W1574–77** Correct list named once per successful change. Wrong parent, silent movement or a line for a refusal fails.

14. **Both — whole day.** Reverse two waves, duty blocks and their rows, plus sims and Programme. Cancel Sort all, then confirm it, Undo and Redo. **EXPECTED D4078, W1575–77** Cancel does nothing. Confirmation says “Every section on Mon sorted” once, while each changed list contributes its own pending difference. Partial Undo fails.

15. **Both — note identity.** Add Alpha, Bravo, Charlie. Edit Bravo on the week and Board. Delete Alpha, drag Charlie, Undo twice, Redo twice, then delete Bravo. **EXPECTED W1583–85** Bravo alone owns its history. Once gone, its lines stay listed without a button or dot. Any transfer to Charlie fails.

16. **Both — template replacement.** Save another draft day containing different notes as a template. Apply to the first draft, Undo, Redo. Try applying it to a published day. **EXPECTED D96, W1583–85** Replacement notes inherit no history, Undo restores it, published application is refused. Any crossover fails.

17. **Both — plans and versions.** Create an alternative plan. Replace a note with identical words, change a mark and swap rows. Switch plans twice. Preview an older issue, then Load onto working copy. **EXPECTED D98, W1583–85** Each distinct note keeps its story, preview changes nothing, loading the latest issue clears pending. Ghost dots or transferred credit fail.

18. **Both — surviving pairs.** Issue Programme A B C. Saber swaps A/B. Hunter adds X above them, then swaps B/C. Reverse actors on another day. Put B/C back, then A/B. **EXPECTED W1578–80** X cannot claim A/B. The newest surviving reversal wins, then the earlier one, then none. Credit for a restored pair fails.

19. **Both — own part deleted.** File an all-day OD for four including Hex and Ranger. Issue. Saber edits Hex’s Unavailable remarks alone. Hunter deletes that separate input through List, then Undo and Redo. **EXPECTED D4540, W1580–82** One Hex change, successively Hunter, Saber, Hunter. Two changes or Saber throughout fails.

20. **Both — rejection and removal.** Repeat 19. Hunter rejects Hex’s part, Saber deletes the rejected part. Repeat with restoration before deletion, then with Hunter moving its date instead. **EXPECTED D99, D119, W1580–82** Credit follows the first removal still effective. A later irrelevant deletion winning fails.

21. **Desktop — automatic departure.** Use a disposable demo person with only the fresh shared duty. Separate their part. In Leave War choose their departure date → ⋯ → Post out → Delete. Inspect after the scheduled deletion runs. **RECORD** With no removal line, nobody should be credited. Compare 19’s explicit removal. Naming the person who separated it is contrary evidence.

22. **Both — parallel parts.** Separate Hex and Ranger. Ranger signs in and deletes his own part. Separately split shared Monday–Friday leave with Wednesday ATT C, then have Hunter delete Thursday’s piece. **EXPECTED D4239, D4540, W1580–82** Only the affected person and dates change attribution. Wednesday inheriting Thursday’s author fails.

23. **Both — stores restored.** Issue a bare jet. Tick 2 TKS through C, remove its chip, repeat by unticking, then type and clear bombs. **EXPECTED D98, D103** The intermediate pending entry names 2 TKS. Returning to issued configuration removes it. A raw store code or leftover amendment fails.

24. **Both — signed configuration.** Issue two stores. Make an independent pending change and obtain four signatures. Remove both stores and tick them in reverse order. Undo, Redo. **EXPECTED D98, D103** The original count and four names return together. A signature lost solely through tick order fails.

25. **Both — working suggestion only.** Issue an empty flying line. Enter take-off and landing, leave B blank, sign four names. Change Logic’s brief lead by 15 minutes, then restore it. **RECORD** Count stays fixed, names fall and return. Record either disagreement.

26. **Both — neither side suggests.** Issue a typed B alongside an untimed empty line. Change landing, sign, alter the same setting. **RECORD** Count and names should stay fixed. Compare 25. **EXPECTED D186, D4205** The empty line creates no setting difference.

27. **Both — issued suggestion.** Issue one timed blank-B line beside typed B and standalone lines. Change the lead. Compare working B, issued view, print and exported schedule. Restore. **EXPECTED D186, D4205, D98** Only the applicable suggested brief changes pending. The issue stays frozen. A changed issued time or multiple setting entries fails.

28. **Both — publication boundaries.** Mark and reorder a draft, issue it, amend the mark as AL1 and order as AL2. Unpublish AL2, then withdraw through the original. **EXPECTED D98, W1546–64** Each comparison uses the remaining issue. A draft retains history without pending. A stale AL2 comparison fails.

29. **Both — every history door.** Open week clock, Board History, quiet-day clock and pending chip. Change day, grouping and filter. Open ALL AVAIL, hide, rotate phone, Show, close, change week. **EXPECTED W1507–30, 1546–61** Correct scope and tab, consistent totals, accessible bar, dots extinguished on exit. Stale scope or obscured controls fail.

30. **Both — Ranger.** Leave a pending mark and note. Open View-only Sched’s issued clock, press the changed line, inspect Working draft and pending. **EXPECTED W1516–17, 1535–37, 1546–55** Issued face has no pending count. Jump explains the draft switch. No editing, admin clock or scheduler footer. Any leaked control fails.

## 3. Better held by a test than walked

- All permutations of three or four surviving pairs, including duplicate labels, inserted rows and deleted parents.
- Every store combination, false values, blank bombs and signature round trips.
- All note positions, duplicate text, repeated Undo/Redo and week boundaries.
- Repeated splits, overlapping dates, unrelated same-title inputs and history retention limits.
- Invalid take-off strings that the actual time controls refuse.

NOT TODAY others-change  
NOT TODAY second-device  
NOT TODAY man-moved  
NOT TODAY borrowed-man  
NOT TODAY shared-entry

## 4. Checked and nothing found

The seven typed mark writers, shared-input delegation, ordinary drag logging, individual Ground sort suppression, store comparison and suggested-brief eligibility all have identifiable production paths. Note history uses the note’s identity. These are code observations only.

## 5. Faults already visible in the code

Paths below are relative to `raptor-port/src`.

| Case | Exact location and correction |
|---|---|
| 1 | `ui/board-html.ts:336,486`, `ui/histbubble.ts:127,279`, `ui/interactions.ts:302–303`. OIL replaces the role with an unrecognised switch. Carry the role’s history address onto that name, recognise it in both lookup directions and flash without activating the switch. |
| 2 | `engine/reorder.ts:355`, `ui/rowlines.ts:44,63–65`, `ui/pendlist.ts:487,784–793`. Sort evidence is saved separately from the In-time lookup. Resolve surviving In-time pairs against both sort and manual evidence using the wave identity. Keep one history line. |
| 3 | `state/changelines.ts:423–424`, `ui/changesjump.ts:117`, `ui/histbubble.ts:320,333–344,368`. Input marks bypass the named-mark bubble and target a seat. Recognise the input’s flag/info detail, associate it with the programme name in both dot and bubble lookups, and jump there first. Preserve the single existing line. |
| 4 | `ui/histbubble.ts:361,389,403` versus `ui/changesmodel.ts:213`. The bubble uses the saved jet number. Derive its heading from the current row identity, retaining the original wording for a removed jet. |
| 5 | `engine/units.ts:178`, `ui/rowlines.ts:51`, `ui/pendlist.ts:784–787`. Day-note order evidence is written but never consumed. Pass surviving note identities to the pair comparison, keeping displayed words for counting. This depends on the host’s reading. |
| 6 | `engine/reorder.ts:469`, `ui/board.ts:897`, `ui/rowlines.ts:62`. Releasing manual Ground order alone can write a Sort all line. Return before logging whenever no drawn list moved. Preserve the actual mode change and Undo. |
| 7 | `ui/interactions.ts:623,2353`, `ui/textedit.ts:573`, `ui/pendlist.ts:830`. Attribution compares store names in configurable display order. Save and compare the same sorted store identities used by `engine/restore.ts:57`, retaining chip names for display. |

**Rulings:** None made during this review. The three host interpretations remain RECORD.

**Not checked:** Running application, rendered pictures, physical phone behaviour, automatic departure execution or any test result. All seven findings await reproduction.

> Quote the first and the last sentence of this brief in your reply, so that it is known you had all of it.