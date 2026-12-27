# A man's move on his old squadron's published day: the design, its read, the code and the tests (24 Dec 26, chat 570)

For [MSQ-MOVE-TOLD] in `OUTSTANDING.md`, at the Transfer step. Written against `bb782c953e`. Section 1 says which half was built in chat 570 and which was not, and wins over the rest. File paths under `D:/` were scratch copies and may be gone; what mattered in them is below.

## 1. The host's split

### THE HOST'S SPLIT OF DESIGN 8 (24 Dec 26, 13:4x). It wins over design 7, design 8, both sets of host's lines and the read

**Why.** `state/units.ts setHome` has no caller: no screen can save a move, so nobody can meet the move part and no walk can press it. The read (`read.md`) found five things there still to settle. But the same leak is met TODAY without a move: a meeting that names 142's Hunter and 149's Osprey stands on 142's published day; 142 takes Hunter out, so the meeting is 149's; 149 re-titles it; 142's next amendment PUBLISHES 149's words (`zz-scratch-R8/today/r1.test.ts` H2, red on today's code, green on design 8). Every seat's F1 is the same hole.

#### BUILT NOW
1. `inputHere`, `dayInput`, `inputLeft` (`engine/inputs.ts`), whole as design 8 has them (the frozen date too), and every reader of a day asking through them: `overlay.ts` (rows, reconcile), `publish.ts`, `pendlist.ts`, `changesjump.ts`, `lineinput.ts`. Design 5's words "moved off this day" stay.
2. The read's finding 1, for what can be met: when an earlier picture of a day is put back (Undo and Redo, a saved plan opened, "Load onto working copy"), the row of an input that is no longer this squadron's that day is left out before the save check (`fix.py`, one helper, three calls), so nothing jams. Cases, each a test on today's code and on the cure, all by a HAND-OVER, no move:
   a. Saber adds an item to Friday, undoes it, takes Hunter out of the meeting, presses Redo; and Undo pressed back through everything, with and without 149 having typed on the meeting in between.
   b. Plan A holds the meeting, Plan B is live, the hand-over, Plan A opened: published day and unpublished day. The app's own "Friday is now "Plan A"" is never said when it was refused.
   c. "Load onto working copy" after the hand-over: the button's count and what it does agree.
   d. The hand-over, one sign-off (or one added item), then Undo until the hand-over is taken back: Friday reads as published, the row back, the names as they were.
   If a row left out in b or c would leave the person untold, say where in the report; write no new words.
3. `day-readers.test.ts`: the listing test that no reader of a day finds an input by its id another way. It stands in place of the standing check for now.
4. The tap in "Changes" that must never land on another squadron's day (B2, C2).
5. Plan 6's 5A and its permission call `inputHere`, as already decided.

**Accepted now:** after a hand-over by 142's own edit, 142's line changes from "not on the programme" to "deleted" if 149 deletes the meeting (H1). No word of 149's shows and the four names stay. Pinned by a test, filed.

#### NOT BUILT NOW, filed whole under [MSQ-MOVE-TOLD] for the Transfer step
- `weekStale` and `weekUpToDate` (`holderbase.ts`, `sched-commit.ts`): the week worked out again when a move is saved. Neither file's part is built, the line in `commitPublish` neither.
- The base that keeps the row of an input away with its man (finding 2, `fix3.py`); the kept list of who was ours, ground crew too (finding 3a, `fix2.py`); the kept line a move or a hand-over writes (the limit, H1, J1).
- The standing check (`rule14.ts`): finding 4 shows it fails on correct work.
- 142's four names falling when 149 changes a moved man's CAT or archives him (finding 5): older, a move's.
- Tests of a move that pass with what is built now are kept as tests; those that need the parts above are not put in the tree, they are in the filed document.

## 2. Design 8

DESIGN 8 (chat 570), fresh Fable, thinking high. Everything is in `D:/raptor-work/570/design8/` (index: `notes.md`) and my cured copy `D:/raptor-work/570/read/COPY-2/raptor-port/src/zz-scratch-design8/tree/`. Nothing outside those two was changed. `frozenInputMatch`, `inputAxes` and `currentBindNow` are untouched, and the cure does not need them.

**RAN / READ.** Everything in the cases table marked RAN went through the launcher, one test file a command, on the final cured copy; my new files also ran on today's code. Chat 576 held the PC for about 25 minutes: three asks were refused and asked again later, no guard worked round. Not run: listed at the end. Three things I predicted wrong and report as found: the "Load onto working copy" case, a man given back after 142 really edited the day, and one test of mine that looked at the wrong squadron (corrected).

#### 1. The missing fact
Whose a day of an input is has TWO causes, the input being written and a man's home row being written, and it is answered AT A MOMENT: a published copy was answered when it went out, the working day is answered now. Design 7 asked the question in one place but every consumer still listened to the input alone and asked "now", so a move re-worked and excused nothing, a published copy was asked about today's squadrons, and "moved off" was guessed from the issued names.

#### 2. The design
- **The one asker, `inputHere(r, day, squadron)`** (`engine/inputs.ts`), agrees with the day's list on both kinds of date. On a frozen date (a published face drawn or judged) it answers from the copies that version went out with, never from today's home rows. On every other date: live record and today's home rows. It takes a week label or `yyyy-mm-dd`, and any squadron.
- **O 1** falls out of that: the issued copy finds its own row; no caller needed changing (`events.ts:69` runs with the frozen copies installed). `publish.ts:1022` and `drafts.ts markKept` read a WOULD-BE WORKING day, so the working question is right there.
- **O 2, one place: `weekUpToDate` (`state/sched-commit.ts`).** The pass that works the week out now keeps the home rows it read (`homesSig`, the signature the other keepers of a worked-out week already use). `weekUpToDate` re-works when they have changed: (a) as ANY command ends (a move, its Undo, Redo, a move back), at once; (b) before every publish or amendment. It is the existing after-command pass: nobody's change, nothing saved, baseline follows. Cost while nothing moved: one string compare.
- **O 4, O 5: "moved off this day"** is read when the input is no longer this squadron's on the day AND a man the day went out with has become another squadron's there SINCE. "Since" comes from the roster the version itself froze (`snap.ros`), so a guest from another squadron is not a mover. It reads the issued copy and the home rows only, never the live record, not even whether it exists.
  - Nothing 149 does moves 142's line, delete included. RAN.
  - A man 142 took out first does not hide the move (O's L1). RAN.
  - 142's own delete or re-date keeps its own words while nobody the day went out with has moved (a guest in it included). RAN.
  - **THE LIMIT, exactly:** once a man the day went out with HAS moved, the records cannot tell 142's own earlier delete (or re-date) from 149's later one. The only trace of a delete is the record being gone, and 142's "Changes" line is frozen words (only leave carries a mark). 142 then reads **"moved off this day"**. So O's L2 (142 deletes, then he moves) flips from "deleted" to "moved off this day" at the move; so does a shared meeting 142 deletes after one of its men moved. A leave 142 re-dated reads the same words before and after. Pinned as a test with its twin. The fact that would tell them apart is a kept line written BY THE MOVE for each day an input comes off; it is new on screen, so I filed it for the Transfer step as **[MSQ-MOVE-TOLD]** (my name; not in the backlog yet), not built.
- **OIL (earned leave):** not cured. Decision 3 struck. The tail "· what the day earns changes with it" shows only while somebody the day went out with is still this squadron's there, or the input stood for a crowd (ALL AVAIL). A line of men who have all gone says nothing of OIL.
- **Plan 6's 5A in one line:** the squadrons a "taken out" or "added" line also goes to on day `d` are those `u` with `inputHere(recordOfThoseWhoStay, d, u)`, `d` as `yyyy-mm-dd`; the permission's "stands there without him" is `inputHere(c.after, d, u)`.

#### 3. The code (`make8.py`: once-only replacements on top of design 7's copy; `patched/`, `diffs/` against bb782c953e)
| File | Change |
|---|---|
| `engine/inputs.ts` (+41 −1) | `inputHere` with the frozen branch and ISO days; `inputLeft(r, day, unit, then)` by who moved since; `dayInput` as design 7 |
| `engine/lineinput.ts` (3 lines) | `notTheirs` and the last line of `lineGoes` call `inputHere` |
| `state/holderbase.ts` (+13) | `WORKED`, `weekStale()`; the pass records what it read |
| `state/sched-commit.ts` (+20 −2) | `weekUpToDate`; registered on the commit stream; called before `commit` in `commitPublish` (not inside another command) |
| `ui/pendlist.ts` | `issuedRoster`; `left` by `inputLeft(was, dt, undefined, ros)`; the tail's condition. The rest is design 7's |
| `overlay.ts`, `publish.ts`, `changesjump.ts` | design 7's, unchanged |

#### 4. The cases (RAN = on the final cured copy; "today" = same file on today's code)
| Case | 142's working day | "To go out" | Published copy | 142's four sign-off names | Ran |
|---|---|---|---|---|---|
| Timed meeting 08:00–17:00, he moves (O 1) | row off at once | one line, "moved off this day", no clash, same after reload | as issued | — | RAN `e8-rows` 9/9; today 0/9 |
| The move, amendment pressed at once (O 2, P1) | off at once | empty after | row gone in ONE amendment | — | RAN; `p.test` 4/4 |
| Nobody's change | — | — | — | — | RAN: baseline clean after the move; 142's next real edit of Monday names no Friday record |
| Amend first then move; back at once; move, amend, back | follows each at once; after the amendment and his return it lands again | "not on the programme → on the programme", a button | off after the amendment | — | RAN |
| Undo and Redo of the move | back, off again, at once | follows | as issued | — | RAN |
| The move taken back after 149 typed | 142's again as it now reads (149's title) | the change, a button | as issued | — | RAN |
| Third squadron (149 then 150) | off | moved off; 149's typing moves nothing | as issued | — | RAN |
| First publish after the move; unpublish and publish again | no row | — | goes out without it | — | RAN `e8-break` |
| Same from 149's side (149 published, he returns to 142) | 149's row off at once | moved off | off at 149's amendment | — | RAN |
| Move saved with 149's week on screen | lands on 149's Friday at once | — | — | — | RAN |
| Past published Saturday (seen Mon 20 Jul) | off | moved off | off at the amendment | — | RAN |
| **Names signed BEFORE the move** | — | — | — | **all four come down AT the move** | RAN; today the same |
| **Names signed AFTER the move; 149 re-titles, adds a man, deletes** | — | — | — | **all four stay** | RAN; **today they come down when 149 types** |
| L1: 142 takes Hunter out, Ranger moves, 149 re-titles, deletes (O 4) | off | "Sync · 2 people · Hunter, Ranger · moved off this day", unchanged throughout | as issued | — | RAN `e8-list` 7/7; today 2/7 |
| 142 deletes a meeting of its man and a 149 guest (O 5) | — | "on the programme → deleted" | — | — | RAN; passes today too |
| 142 re-dates a leave, then he moves; 149 types, deletes | — | "moved off this day" before and after, unchanged | — | — | RAN |
| THE LIMIT: 142 deletes, then he moves | — | "deleted" becomes "moved off this day" | — | — | RAN, pinned; O's L2 stays red in `o.test` |
| Its twin: he moves, 149 deletes | — | "moved off this day", unchanged | — | — | RAN |
| Placeholder-only, no stamp, filer moves | follows the filer, off | moved off; 149's typing moves nothing | as issued | — | RAN |
| Same, stamped 142's | stays | one line of 142's own: "who it stands for · Ranger → no longer free" | as issued | — | RAN; passes today |
| Saturday, one man | off | "moved off this day", NO OIL tail | off at amendment | — | RAN `e8-oil` 3/3. Ranger's credit in 142 stays before and after |
| Saturday, several, one moved | stays | nothing | unchanged | — | RAN; both credits stay; same today |
| Saturday, ALL AVAIL with a named man, until D2265 is built | follows him off | moved off, WITH the tail | off at amendment | — | RAN: Hunter's credit goes at the amendment, Ranger's stays |
| Leave, course, overseas duty, a man's own hours, the amendment with 149's words | — | as design 7 | — | — | RAN: `d-findings` 7/7, `a-twins` 4/4, `a-piece` 1/1, `b1` 2/2, `c-pend-twins` 2/2, `d-amend` 1/1 |
| The jump from "Changes" | — | — | — | — | RAN: `c-jump-row` 1/1; `b2` fails on its premise only (the row can no longer stand there); `b2x`, premise turned, 1/1 |
| Design 7's six cases with the new rule | — | — | — | — | RAN `cases` 6/6 (1/6 under the draft rule) |
| Seat O's file | — | — | — | — | RAN `o.test` 2/6: L1, L3 pass; O1, O2, O3 are the OIL faults filed; L2 is the limit |
| "Load onto working copy" | see below | | | | RAN |
| A man given back after 142 really edited the day | see below | | | | RAN, red |
| A day with an EOD | cannot happen: no EOD publish exists in the code | | | | READ |
| SANS | no test world can file one; it has no programme row | | | | NOT RUN |

**Sign-offs, the coordinator's question.** With the cure a whole input that moves off takes names signed before the move down at the move. The rule is D103, through the signature's binding to the whole pending comparison (the `pd` part of `currentBind`, not touched). Today's code does the same at the move. So this agrees with chat 569's fix for a part cut out and signed over: both follow "something new is waiting, sign again". After the move, 149's typing never clears them with the cure; today it does.

**Credits.** Laid side by side from the same file on both copies: identical in all three Saturday cases. This cure changes no credit that stands today.

**Two things found by running that the host should decide or file:**
1. **"Load onto working copy" after the input moved off is refused whole.** The button counts "Discard 1 edit"; the load puts his row back; the commit gate then refuses ("a schedule day newly naming a man who is another squadron's that day") and the day stays as it was. Nothing of 149's shows, but the button promises what it cannot do. Recommended: the load leaves that row out and says so, which needs new words drawn first; file with the Transfer step.
2. **A man given back after 142 really edited that day does not get his row back by itself.** The list reads "on the programme → not on the programme"; the holder's Accept restores it, else 142's next amendment takes it off. Nothing silent. Seat O's P3 "passed" only because its `test.edit` is an unregistered command type and was refused, so the edit never happened. The same holds for design 7's and O's other "142 edits" presses.

#### 5. How to break each part
- `inputHere` without the frozen branch: `e8-rows` O 1 red (the clash returns).
- `weekUpToDate` off the commit stream: O 2, Undo, orders and `e8-break` red. Out of `commitPublish`: nothing I ran goes red (see Not run).
- `inputLeft` back to "everyone issued": L1 red. Without `then`: the guest-delete case red. Reading the live record: the twin red.
- The tail unconditional: Saturday one-man red.
- `lineinput` back to `inputOnDay`: nothing red; it is the same answer, kept by `day-readers`-style listing only.

#### 6. What must not change
- Every line of an input still this squadron's on the day; a deleted request's "on the programme → deleted" where nobody it went out with has moved (two such cases pass on today's code and on the cure).
- The issued copy, always. The landing, the fingerprint and the accepted mark asking the first day. A dead kept row (D363).
- Published-face answers where no move is involved: the frozen branch also asks that the record covers the day, as before.

#### 7. The standing check (rule 18 when built; `tests/rule14.ts`)
- Made as ordered: a `settings` row `home:…` excuses the inputs naming that man; keyed by date and squadron; each cause excuses one date or one man; a `people` write excuses only that man; it looks as every command BEGINS and ends, and at the test's end.
- RAN: finds nothing in design 7's six cases or in my two orders on the cure. On today's code it finds the re-made row, the changed line and the late-leaving row in both orders ("149 types, then 142's first press is an edit of another day"; seat D's sign and publish).
- **Cost, measured on his PC, not on GitHub's machines:** about 0.2 to 0.65 ms a look, two looks a command. Two real test files copied in, plain against with the rule: 1.22 s to 1.28 s (5 tests, 112 looks, 69 ms) and 1.74 s to 1.85 s (8 tests, 184 looks, 8 ms). About 5 to 6%, under the host's tenth.
- Two things running it taught: its two hooks must sit INSIDE the world set-up's own (registered as the file loads, it held the set-up's commands against the test); and a test that writes a day by hand, outside every command, is found and must say so, as the history rule's made-up switch does.

#### 8. Documents
Design 7's list stands (ui-contracts 1502–1507, engine-rules 3653, feature-impact 148, file-map, the history rule's list). Add: engine-rules 1518 and 1564 and data-model 1661 (the week is also worked out again when a home row changes, and before a publish); feature-impact 448 and 851; file-map 1476 (`holderbase.ts`); the backlog: [MSQ-MOVE-TOLD] new, the two finds above, and the OIL conditions beside [MSQ-OIL-TWO-SQUADRONS].

#### 9. Build notes
- Build `inputHere` first; plan 6 calls it. Tests use a registered command type (`SCHED_TYPES.mutate`) and read the result.
- Signing in again enters the person's own squadron: a test that looks at 149's week must not sign in after entering it.
- `history-kept-for-another.test.ts`: one of its 8 fails on the cured copy on its premise (a row standing on 149's day), with or without the rule.
- `dayInput` still leaves out the SANS-day test that `inputsOn` makes (F 7); not changed, because it cannot be run.

#### 10. New on screen
No new words or controls. Existing things in new places, none reachable until a man can be moved on screen: "moved off this day" on more lines; a row leaving (or landing) the moment a move is saved; the OIL tail missing where it was untrue; the four names coming down at a move (as today) and no longer when 149 types. Two to tell him at the close: the limit (delete then move reads "moved off this day") and the refused load.

#### 11. Not run
- The publish door for home rows changed OUTSIDE every command (another tab, a reload of the rows): written, no test presses it.
- How a move saved on another device reaches a week open here; a View holder's open screen.
- The real history rule over the cured copy; the full suite; the build and type check; any browser or phone.
- The rule's cost on GitHub's machines. SANS. The false clash on View-only Sched itself (same cause, seen only through "To go out").
- A hand-over by an edit (142 swaps its man for a 149 man) rather than a move: outside the order, by reading it reads today's words.
- `e8-break`'s last case is red on the cured copy on purpose: it is find 2 above, reported, not bent.


---
### THE HOST'S LINES (24 Dec 26, 12:3x). They win over the design

1. **The limit is accepted for this build:** once a man the day went out with has moved, 142's own earlier delete or re-date reads "moved off this day". Nobody can move a man on screen before the Transfer step. Told to him at the close; the cure, a line the move itself writes for each day an input comes off, is filed as [MSQ-MOVE-TOLD].
2. **"Load onto working copy" refused whole after a move:** filed with the Transfer step (new words, drawn first). Not built here.
3. **A man given back after 142 really edited the day:** 142's list says so and Accept restores the row. Nothing is silent, so it stays, and is filed beside 2 as a case for the Transfer step's walk.
4. **The check before a publish (`weekUpToDate` in `commitPublish`) has no test that goes red without it.** The builder writes one (home rows changed outside every command, then a publish), shown failing without the line. If no such state can be reached, the line is not built, and the report says so.
5. **`history-kept-for-another.test.ts`:** one case turns, because its premise (the row standing on 149's day) can no longer happen. Its title and premise are remade so that it still tests the tap; the ruling is D2194. Named to him.
6. **The standing check** goes in as rule 18 or the next free number after plan 6's, with its hooks inside the world set-up. Its cost is measured on GitHub's machines; over about a tenth, it asks only the days a command touched.
7. `frozenInputMatch`, `inputAxes`, `currentBindNow`: still not touched (promised to chat 569).

## 3. The read of design 8

READY WITH CORRECTIONS

The core holds: rows, list, published copy, and one amendment after a move. Five things need correcting. Findings 1 to 3 only bite once a man can be moved. Finding 4 bites the day the standing check goes in. "Today" is the same test on the uncured code.

#### Findings

**1. HIGH once men can move, fault of the design. Undo, Redo and saved plans jam after a move.** (`r2` U1, U2, U3; `r3` PL)
- **Cause:** the row now leaves the day, so any earlier picture of that day "newly names" him. The save check then refuses the whole press.
- **Redo:** Saber adds an item to Friday, undoes it, moves Ranger, presses Redo. Every press is refused: "That couldn't be completed just now — something else changed on this week."
- **Undo:** Saber edits Monday, edits Friday, then moves Ranger. After midnight the move itself can't be undone. Undo then stops at the Friday edit on every press, so Monday's edit is out of reach too.
- **Saved plans:** Plan A holds the meeting, Plan B is live, he moves. Plan A can never be opened again, on a published or an unpublished day. The app refuses, then says **"Friday is now "Plan A""**, which is false.
- **Today:** all of these work. This is wider than host line 2, which covers only "Load onto working copy".
- **Correction:** when an earlier picture of a day is put back (Undo/Redo in `schedWriteRecords`, `draftSelect`, `loadVersionToWorkingCopy`), leave out the row of an input that has gone with its man, before the save check.
  - One helper, three calls (`fix.py`). In my trial copy U1, U2, U3 and both plan cases pass.
  - The same call sits in "Load onto working copy", but I did not press that button in the trial.
  - It drops the row without saying so; the words are still the host's to decide.

**2. MEDIUM, fault of the design. Undoing everything does not give the day back.** (`r6`: 2 of 3 fail; today 3 of 3 pass)
- **Steps:** Saber moves Ranger by mistake, signs one box (or adds one item) on that Friday, presses Undo twice. Both succeed.
- **Result:** the meeting is still off 142's Friday, the list reads "on the programme → not on the programme", and no sign-off names show.
- **Host line 3** accepted this only after 142 "really edited the day". A single sign-off is enough, and signing again is what 142 does next, because the names come down at the move.
- **Correction:** the holder base keeps, hidden, the row of an input that is away with its man (`fix3.py`, about 12 lines).
  - In the trial `r6` passes 3/3, `e8-rows` 9/9, and `e8-break` 5/5, including the designer's own red case.
  - It breaks that file's rule that the base is always the stored row, and I did not test a true reload from storage.
  - So either settle that point, or widen host line 3 knowingly.

**3. MEDIUM. 149 can still move 142's line in three cases.** The pattern is always "on the programme → not on the programme" turning into "deleted" when 149 deletes. The four names stayed up in G2, H1 and SG.
- **(a) Ground crew, one wrong list (`r1` G1, G2).** "Who was ours when it went out" is read from `snap.ros`, which leaves out ground crew. Cotter moves and 142's line never says "moved off this day".
  - Correction: the version keeps its own list of the input people who were this squadron's that day (`fix2.py`). G1, G2 and `e8-list` 7/7 then pass. It is one new kept field.
- **(b) A guest at issue (`r1` H1).** The meeting goes out with Hunter and 149's Osprey, then 142 takes Hunter out.
- **(c) A mover who joined after issue (`r5` J1).** It goes out with Hunter alone; 142 adds Ranger, takes Hunter out, then Ranger moves.
- (b) and (c) have the same cause as the accepted limit, but the limit as written does not cover them. Add them to host line 1 and to [MSQ-MOVE-TOLD]: the kept line must also be written by an edit that hands an input over. Plan 6's 5A makes (b) more common.

**4. HIGH for the build, fault of the check. The standing check fails on correct work.** (`r4`: 4 false finds)
- **The board's ✕ on 142's own request row**, published or not. The board changes the day first and opens the command after, so the look "as a command begins" sees a change with no cause. "→ Ground" and "→ Unavail" are written the same way (read, not run).
- **A posting the app runs past midnight.** Origin `projection` is ignored, so 142's own man leaving 142's inputs is reported. `writeInputsBatchProjection` gives the same false find.
- **It does catch real faults:** it found both G and H.
- **Correction:** count causes from every origin. A find made as a command begins should stand only if another squadron's command was recorded since the last look. I did not trial this.
- **Blind spot:** it excuses every `people` write, so it cannot see finding 5. It also skips the "who it stands for" lines, which carry no input id (read).

**5. MEDIUM-LOW, not new. 149 can still take down 142's four names after the move.** (`r7` Q1; `r2` D1)
- 142 signs after the move, then Kestrel changes Ranger's CAT. 142's Friday gains "Ranger · CAT · IP → A" and all four names fall.
- Archiving him does the same: "Ranger · posted out · no → yes".
- Today is the same, but the design's sentence "149's typing never clears them" is untrue.
- **Correction:** in `peopleAttrsNow`, skip a man who is another squadron's that day and is on the issued day only through inputs that have left. The SANS exception there has the same shape. Otherwise file it.

**Host line 4:** I could reach that state only by rewriting the stored rows by hand (`r5` P1; the cure then publishes correctly). In the app, home rows are re-read only at boot and inside commands. By your own rule, the line in `commitPublish` need not be built.

#### Tried and held
- **The new pass:**
  - A refused move changes nothing.
  - The baseline stays clean after a move, and the next filing names no day record.
  - Two weeks opened, left and reopened after a move, then moved back: right each time.
  - An edit of another day, then the move back, returns the row.
- **By reading:** a read-only week is left alone; a week not loaded is skipped; a command refused half way never reaches the pass.
- **`inputHere`:** I found no caller getting the wrong answer. The published faces and the official check install the frozen copies; the working-day callers do not.
- **149's words:** I searched the edit week, board, day panel, warnings, "To go out", View-only Sched, "Changes" and the stored version, before and after the amendment, for a meeting, leave and a timed duty. Nothing found. Today the meeting and the duty leak.
- **A Wed to Fri meeting across the move:** Friday reads "moved off", Wednesday keeps its row, and 149 alone can't change it.
- **An amendment after a hand-over** carries nothing of 149's.

#### What the design did not run
- **Before the build closes:** type check and build, the full suite with the corrected check switched on, and the real history rule.
- **Can wait for the Transfer or database step:** a move saved on another device, a View holder's open screen, SANS.

#### Runs
One file a command, through the launcher.

| File | Design 8 | Today | With my trial corrections |
|---|---|---|---|
| r1 | 3 of 4 fail | 4 of 4 fail | 1 of 4 fails (H1) |
| r2 | 6 of 11 fail | 6 of 11 fail | 4 of 11 fail |
| r3 | 2 of 7 fail | 3 of 7 fail | 7 pass |
| r4 | 4 of 6 fail | not run | not run |
| r5 | 2 of 7 fail | not run | not run |
| r6 | 2 of 3 fail | 3 pass | 3 pass |
| r7 | 1 of 1 fails | 1 of 1 fails | not run |
| e8-rows, e8-list, e8-break | not re-run | not re-run | 9/9, 7/7, 5/5 |

- **Failures that are my tests' fault, not findings:** in `r2`, C1 and P1 ran on a week left open by the test before (remade in `r5`, both pass), and S1 signs outside a command (`r6` does it properly). In `r5`, Q1 was refused because he was still 142's that day (remade as `r7`).
- **The 4 left in the trial `r2`:** those three, and D1 (finding 5).

Everything is in `D:/raptor-work/570/read/COPY-2/raptor-port/src/zz-scratch-R8/`: `tree/zz/` (tests on design 8), `today/`, `tree2/` (trial corrections), `fix.py`, `fix2.py`, `fix3.py`, `runs/`, `log.txt`.

**Not checked:** any browser or phone; the build and type check; the full suite; SANS; deleting him at 149 (my press was refused); a placeholder or a split part beyond the designer's own cases; earned leave; a true reload from storage with trial correction 3; the check's time cost.

The project folder was not written to. Nothing was committed or pushed, and no lock was touched.

## 4. Design 7, which design 8 stands on

DESIGN 7 (chat 570), fresh Fable, thinking high. Copy: COPY-1, commit bb782c953e. Everything is in D:/raptor-work/570/design7/ (index: notes.md) and my scratch D:/raptor-work/570/read/COPY-1/raptor-port/src/zz-scratch-design7/. No file of COPY-1 outside my scratch was changed.

**WHAT I RAN, AND WHAT I ONLY READ (say this first to the host):**
- RUN, 1 file: seat D's F1 test (`amend.test.ts`, unchanged) on a copy of src with the cure in it: 1 passed, 8 s (run-cured-d-amend.txt). So the row cure stops 142's amendment publishing 149's title, remark and man. The copy was changed afterwards only in pendlist.ts and by one added function in inputs.ts, not in overlay.ts.
- NOT RUN, everything else. Chat 576's check held the PC from 10:17; three asks through the launcher waited 5 minutes each and were refused, and the guard said to stop at ask 3. All tests below are written and waiting; their expected answers are my predictions until run.
- A first try by mocks hung (a mock of a module inside an import loop never finishes); I stopped it and checked that no process or lock of mine was left. The proof is therefore a whole copy of src in `zz-scratch-design7/tree/`, no mock.
- Commands for the host, one file each, from COPY-1/raptor-port: `npx vitest run src/zz-scratch-design7/tree/zz/<f>.test.ts` for f = d-findings, a-twins, a-piece, b1, b2, c-pend-twins, c-jump-row, cases, day-readers, d-amend (again, on the final copy); and `npx vitest run src/zz-scratch-design7/today-cases.test.ts` (the app as it stands: must FAIL in cases 1, 2, 3 and 5).

#### 1. THE ONE QUESTION, AND WHERE IT IS ASKED ONCE
**"Does this input cover this day, and is it this squadron's there?"** A day LIST has always asked it (`inputsOn`). The fault is every reader that comes BY ID (a programme row's `src`, a "To go out" item's id) and calls `INPUTS.find`, reading whatever the record says now.
**One place: engine/inputs.ts, straight under `inputsOn`** (dayinput-body.ts): `inputHere(r, dt, unit)` is the test `inputsOn` already makes (and `inputsOn` now calls it); `dayInput(id, dt)` is its twin by id, the live record only while that day of it is the squadron's, else null. A reader handed null already knows what to do, because a deleted input reads the same way: the copy the day went out with, or the row. `inputLeft(r, dt)` asks the copy a published day went out with whether that day has gone to another squadron. Rows get it through one line: `overlay.ts rowMayStand` asks `inputHere` with the week's own squadron, so reconcile, `standsOn`, `requestOfBox`, the load and the tap all follow.
It changes no "whose is it" rule (`inputOnDay` is untouched), so when D2265's "a meeting naming a moved man stays where filed" is built there, every reader follows with no further edit.

**Roll-call (read in the code unless marked):**
| Reader / writer | Verdict |
|---|---|
| Crew list, counts, warnings, Board, print of a working day (`inputsOn`, `inputLinesOn`) | asks it |
| What publishing freezes (`dayInputsFrozen`) | asks it |
| Comparison's live side (`frozenInputMatch`) | asks it |
| Published view, print of an issued day | must not: they read the frozen copy alone (D44, D179) |
| Working programme rows (`reconcileRequestRows`, `rowMayStand`) | **MISSING: F1.** Cured |
| `standsOn`, `standingRow`, `requestOfBox`, load's `markKept`, `standingRowIn`, holder's accepted-mark pass, OIL's "does its row stand" | **MISSING, all through `rowMayStand`.** Cured by its default squadron |
| "To go out": `requestWords`, `rowRequestName`, `entryName`, `foldedWords`, the `piece` look-up, `drawnRowKeys`, `crowdChange` | **MISSING: F2, F3, F4.** Cured (`oursOn` goes) |
| An item's people (`publish.ts dayPendingItemsIn`) | **MISSING: F2.** Cured |
| The tap from "Changes" (`changesjump.ts jumpOf`) | **MISSING: B2 = C2.** Cured |
| Landing, the filing fingerprint, the accepted mark | must not: a WRITER asks the first day only, or each squadron's load undoes the other's (the plan's A-iii, Fable F4). Left as built |
| OIL credit pass | must not: it reads the last published copy alone (D142, D2) |
| The amendment's stored record | asks nothing itself: it stores the comparison, which is clean once the row is |
| The bell and history of an amendment | must not: "Published — AL1", no input words |
| Board and Edit Schedule boxes typed on a request's row (`requestOfBox`) | MISSING before; with the cure the row is not on the day at all |

#### 2. THE THREE DECISIONS
1. **By the rulings (D44, D45, D179, D363, D142), no question needed.** The published Friday keeps his row exactly as issued until 142 amends. 142's working day drops it at once, as his leave already leaves the Unavailable list. "To go out" says one line, "Ranger · Sync, moved off this day", no button. The amendment takes it off. An older version loaded later puts the row back dead, with its issued words (D363). **A 142 meeting where he alone moved:** it stays 142's, and his name stays on it until someone with the right takes him out (D2265; his 5A of 24 Dec; D45, nothing changes unacknowledged).
   - To tell the host, not a new question: D2265 also says a lone moved man's meeting stays where filed. It is not built (Transfer step), and the app gives it to his new squadron, which is what makes F1 possible for a meeting.
2. **Recommend "moved off this day" stays** after 149 deletes it: 149 deleting its own input is 149's business (D2194). Built that way: the line is decided by the people in the copy 142 published, never by the live record, so nothing 149 does can move it. It is my reading, so put it to him if you want his word. In plain words: "Ranger's meeting was on 142's published Friday; he is 149's that day now; Kestrel (149's admin) deletes it. A (recommended): 142's list still says 'moved off this day'. B: it says 'deleted'."
3. **OIL does not change silently.** Credit is read from the last published copy, which neither his move nor 149's typing touches. It changes only when 142 publishes the amendment that takes his row off (D142's own consequence), and the line then ends "· what the day earns changes with it" (D45). Read, not run on an earning day.

#### 3. THE CODE (make_scratch.py: exact once-only replacements; results in patched/, diffs beside)
- **engine/inputs.ts** (+3 functions, 1 line): `inputHere`, `dayInput`, `inputLeft`; `inputsOn` calls `inputHere`.
- **engine/overlay.ts** (8 lines): `rowMayStand(r, dt, unit = UNIT)` asks `inputHere`; `standingRow`, `standsOn`, reconcile and the landing's `stands` pass the squadron; `viewOfWeek` works the squadron out once. A row on a day that is another squadron's of its request is taken off the working day (reason `cover`), never re-made.
- **engine/publish.ts** (1 line): an item's people come from `dayInput`, else the issued copy, else the live record.
- **ui/pendlist.ts**: one resolver `inputOfItem` (here / was / left), `namedInput`, `leftWords`; one early answer at the top of `pendItemWords`, before the fold; `piece` asks `inputHere`.
- **ui/changesjump.ts** (3 lines become 1): `di = go.day ? days.indexOf(go.day) : -1`.

**B2 = C2, "prove or better": better, I think.** With the row cure a row cannot stand on another squadron's day, so `stands(i)` can no longer find one, and C's test premise itself turns false. I then removed jumpOf's day-picking, so `lineGoes` alone decides, as its comment claims. By reading: a row standing on the picked day means the input covers it, so `lineGoes` already answered that day or null; the week fallback needs a standing row where `lineGoes` found no day, which cannot happen for the squadron in view. One case loses its button: a read-only (quarantined) request's row on a day it no longer covers. If you want that kept, keep the fallback for `inputProtected` only. C's cure inside `lineGoes` would be a second asker of the same thing.

#### 4. THE CASES (scenarios7.ts, six tests; other kinds by the readers' own files)
| Case | 142's working Friday | "To go out" | Published copy |
|---|---|---|---|
| One man moved; 149 re-titles, adds a man, deletes | row off | "Ranger · Sync, moved off this day", still | as issued; off at the amendment |
| Several, all moved | row off | "Sync · 2 people", the issued names | as issued |
| Several, one moved | row and his name stay | nothing waits | unchanged |
| Moved back | 142's again as it now reads | the change, a button | as issued |
| Moved again (to 150) | off | moved off | as issued |
| 142's meeting with a borrowed 149 man | stands, his name on it | nothing | unchanged |
| ALL AVAIL with stamp | stays where stamped (D2243) | — | — |
| ALL AVAIL plus a named man who moves | follows him until D2265 is built | moved off (C's test) | as issued |
| Unknown name | judged as `inputsOn` judges it, the same body | — | not run |
| Unavailable, leave, overseas duty, course | no row to drop | moved off, issued name and people (A, D tests) | as issued |
| A man's own hours split off | — | "taken out", no button (D's F4, A's c) | — |
| SANS | no test world can file one (B) | — | not run |
Two predictions to check when run: that Kestrel alone is refused on a shared input (`may: false`), and that `removeInput` by her deletes it.

#### 5. THE STANDING CHECK, its own way
- **rule14.ts (draft of rule 14): non-interference.** What a squadron reads of one input on one of its days (working row, "To go out" line, issued row) may change only by a press that is its business that day: the input written while it was that squadron's there (by the home rows of the men named before and after, never `inputOnDay`), a roster change, its own day written, or its own publish (list and issued copy only, never a working row). It never says what the squadron should read, so it cannot repeat the reader's rule. It looks at each command's end and at the test's end, so a test that only looks is held too. It should catch F1 (row re-made), F2, F3 (line changed) and F4 (hours changed through another record). It does not catch a line that is wrong before anyone types; the case tests hold that.
- **day-readers.test.ts:** the by-id look-ups left in the five day readers, each with its reason; a new one fails until it uses `dayInput` or is named.

#### 6. HOW TO BREAK EACH (for the builder)
- `rowMayStand` back to `inputCoversDate`: F1 and rule 14 red.
- Early return out of `pendItemWords`: F3 red.
- People from the live record first: F2 1a red.
- `piece` without `inputHere`: F4 red.
- `left` asked of the live record: the "149 deletes" case red.
- jumpOf's fallback back without the row cure: b2 and c-jump-row red.
- Rule 14 without its list part: F2 and F3 pass unseen.

#### 7. WHAT MUST NOT CHANGE
- Every line about an input that is still 142's on the day.
- A deleted request's "on the programme → deleted" (`namedInput` answers null for a deleted record on purpose).
- The landing, the fingerprint and the accepted mark asking the first day.
- A dead kept row (D363). A deleted or posted-out man's input (it has not "moved": `inputLeft` says no).
- The issued copy, always.
**One wording that does move, name it under D4303 if a test pins it:** an own-squadron request re-titled and re-dated off its published day is now named as published, as leave already is.
**One knock-on:** a 142 request's row a scheduler had put on a later day that is 149's of it no longer stands there; it lands again on its first day.

#### 8. DOCUMENTS
- ui-contracts.md lines 1502 to 1507 (names `pendlist.ts oursOn`) and the one-request-one-row passage.
- engine-rules.md 3653 ("the inputs on a date, ONE reader").
- feature-impact.md 148. file-map.md 1394 and 3430, plus the new test files.
- history-rule.ts's rule list and its plan's §5 (rule 14).
- [LW-UNDO-LANDING-GAPS] and the evidence sheet.
No new ruling unless he answers decision 2.

#### 9. NEW ON SCREEN?
No new words, marks or controls. Two existing things appear where they did not: "moved off this day" on a request's line (it read "on the programme → not on the programme"), and a programme row leaving the working day when its only man moves. Neither can be reached by a press today: nobody can be moved on screen yet (D3164).

#### 10. BUILD NOTES
- **Tidiness on lines I touch:** `oursOn` goes, and with it A's "`!iso ||` answers ours" and the day spelt three ways (now `dtOf(di)`; `editRowOf` keeps its ISO). pendlist.ts drops `UNIT`, `inputCoversDate`, `inputOnDay` from its imports; check overlay.ts's `inputCoversDate` import. changesjump.ts loses `stands` and `pi` (B), and "never chosen here" becomes true (C).
- **Passed on, not mine:** lineinput.ts asks "covers and the squadron's" twice (D), its head comment and three unused exports (B, C), `DAY` repeating roster's pattern; `theirDay` and `sqnHas` in history-rule.ts (C); A's `wordLines` loop and `undo-wire` comment.
- **C's browser test:** the page is scrolled by the wheel and read after a fixed 200 ms (wait until `scrollY` is steady, or `scrollTo`); the holiday case's `shorten` gives up silently after 12 rounds (fail loudly; "Keep editing" may be off so short a screen); desktop only.

#### NOT CHECKED
- Every run but one, above.
- The real history rule over the cured copy (it is loaded for the real tree, not my copy).
- Whether a man could be credited OIL twice for one day if 149 publishes that day before 142 amends.
- SANS, an unknown name, a phone, a browser, the full suite.


### THE HOST'S LINES (24 Dec 26; they win over everything above)

1. Taken whole: the one question in `engine/inputs.ts` (`inputHere`, `dayInput`, `inputLeft`), the row cure, "To go out" by one early answer, `jumpOf` without a day of its own. The read-only (quarantined) request's lost button is accepted.
2. Decision 2: "moved off this day" stays after 149 deletes its input: the agent's reading of D2194, told to him in the closing report, not asked now.
3. **To settle before the build, by the plan readers:** can a man be credited OIL (earned leave) twice for one day, once from 142's published copy that still names him and once from 149's published day, or lose it between the two? Read `leavewar/sync.ts runOilPass`, `engine/oil.ts` and how each squadron's credits are kept; say what happens today and after this cure, with a test if it can be run.
4. Chat 569 is changing `frozenInputMatch` and `inputAxes` (`engine/inputs.ts`, `publish.ts`) and `currentBindNow` is near: leave those three alone (promised). If the build finds it must touch one, stop and tell the host.
5. The builder runs every test of `zz/` as real tests in the tree first (failing on today's code), since almost none was run here; a prediction that proves wrong is reported, never bent.
6. Built together with plan 6 (`design6/plan.md`), this one first: 5A's "in what squadrons is this input that day" and this cure's question must be one function, not two.

## 5. The code: each file against `bb782c953e`

### inputs.ts

```diff
--- bb782c953e:raptor-port/src/engine/inputs.ts
+++ design8:engine/inputs.ts
@@ -76,7 +76,49 @@
   if(FZ){const k=dateOrd(dt); const f=k!=null?FZ.get(k):undefined; if(f)return f;}
   /* the schedule in view's own (multi-squadron step 3): a frozen face above is already its unit's issued copy */
   const at=inputAtIso(dt);
-  return INPUTS.filter((inp:any)=>inputCoversDate(inp,dt)&&inputBelongs(inp,UNIT,at)&&sansShownOn(inp,at));}
+  return INPUTS.filter((inp:any)=>inputHere(inp,dt)&&sansShownOn(inp,at));}
+/* "DOES THIS INPUT COVER THIS DAY, AND IS IT THIS SQUADRON'S THERE?" — THE ONE QUESTION, ITS ONE ASKER, AND THE ONE DOOR BY ID
+   (design 7 and design 8, chat 570, 24 Dec 26; D2194, D4432, D2243, D44, D179).
+
+   THE ANSWER HAS TWO CAUSES AND A MOMENT. It moves when the input is written AND when a home row is written (a man's move); and
+   it is given AT a moment: a published day was given its answer when it went out, the working day is given it now.
+     · A FROZEN DATE (a published face drawn or judged: withFrozenInputs, above) answers from the copies it went out with, as
+       inputsOn does — an input is "here" exactly when that version holds it (and the record asked about covers the day, as
+       every caller was asked before: a live record re-dated away since is not that version's). Never from today's home rows: a published day
+       whose man has since gone to 149 still holds his row and his input, and went on clashing with itself when its row was
+       asked "whose is he now" (the plan read's O 1: "Ranger — Conflict: SYNC 08:00–17:00 & Sync 08:00–17:00").
+     · EVERY OTHER DATE answers from the live record and today's home rows (inputOnDay, below: one of its named people is the
+       squadron's that day; placeholders only, its stamp, else its filer's).
+   So inputHere(r, dt) is true exactly when inputsOn(dt) holds r (bar a SANS record on a day its men are not SANS): the day's
+   list, its rows (engine/overlay.ts rowMayStand) and its "To go out" lines (ui/pendlist.ts) cannot disagree, on either kind of
+   date. What keeps the WORKING week in step with the second cause is state/sched-commit.ts weekUpToDate.
+
+     inputHere  the question. `dt`: a day of the week on screen by its label, or any day as yyyy-mm-dd (the History's tap,
+                engine/lineinput.ts; a "Changes" line's squadrons, state/changelines.ts) — asked of ANY squadron (`unit`);
+                the frozen answer is the squadron in view's alone, and only for a labelled day (the frozen copies are keyed so).
+     dayInput   inputsOn's twin by id: the live record, only while this day of it is the squadron's; else null. A reader handed
+                null already knows what to do, because a deleted input reads the same: the copy the day went out with, or its row.
+     inputLeft  asked of the COPY A PUBLISHED DAY WENT OUT WITH, once the input is no longer here: has a man it went out with
+                become ANOTHER squadron's on that day since? `then`: who was this squadron's on that day when it went out (the
+                version's own roster, engine/publish.ts snap.ros) — so a man of another squadron who was only ever a guest in it
+                is not "moved", and neither is one since deleted or posted out (he has no squadron that day). Read from the
+                issued copy and the home rows ALONE, never the live record — not its words, its people, its dates, nor whether
+                it still exists: once a man in it is another squadron's, that record is theirs to change (D2194).
+   No reader of a DAY finds an input by its id any other way (engine/day-readers.test.ts keeps the list, each with its reason). */
+const ISO_DAY=/^\d{4}-\d{2}-\d{2}$/;
+const coversDay=(r:any,dt:any):boolean=>{ if(ISO_DAY.test(String(dt))){const sp=inputSpanIso(r); return !!sp&&sp[0]<=dt&&dt<=sp[1];} return inputCoversDate(r,dt); };
+export function inputHere(r:any,dt:any,unit:any=UNIT):boolean{ if(!r||dt==null)return false;
+  if(FZ&&unit===UNIT){const k=dateOrd(dt); const f=k!=null?FZ.get(k):undefined; if(f)return coversDay(r,dt)&&r.iid!=null&&f.some((x:any)=>x&&x.iid===r.iid);}
+  return coversDay(r,dt)&&inputBelongs(r,unit,inputAtIso(dt));}
+export function inputLeft(r:any,dt:any,unit:any=UNIT,then?:readonly any[]|null):boolean{ if(!r||!coversDay(r,dt))return false;
+  const iso=inputAtIso(dt); if(!iso)return false;
+  const moved=(p:any):boolean=>{const u=p==null||p===''?null:homeUnitOf(String(p),iso); return !!u&&u!==unit&&(!then||then.some((x:any)=>String(x)===String(p)));};
+  const named=namedOf(r);
+  if(named.length)return named.some((e:any)=>moved(e.p));
+  return stampOf(r)?false:moved(filerOfPh(r));}   // (a stamped ALL AVAIL input stays where it was filed, whoever moves: D2243)
+export function dayInput(iid:any,dt:any,unit:any=UNIT):any{const id=String(iid??''); if(!id||dt==null)return null;
+  const r=INPUTS.find((x:any)=>x&&String(x.iid??'')===id);   // (never inpId: a read mints nothing)
+  return r&&inputHere(r,dt,unit)?r:null;}
 /* SANS AVAILABILITY SHOWS AND COUNTS ONLY ON A DAY HE IS SANS (owner D2341, 23 Nov 26 — "Is there a way to show like it's
    deleted instead of faded? But counts again if it's undone"). Filed for a day that has stopped being one of his SANS days —
    his SANS posting moved later, taken back or given another outcome; a tick taken off — the record is HIDDEN on that day,
```

### overlay.ts

```diff
--- bb782c953e:raptor-port/src/engine/overlay.ts
+++ design8:engine/overlay.ts
@@ -23,6 +23,7 @@
 import { unitOf } from '../storage/unitid'
 import { goesOnProg, INPUTS, inputOnDay, inputAtIso, inpId, inpLabel, isPersonal, inputCoversDate, dateOrd, idsOf, leadOf, onlyNamed, remarksShown } from './inputs'
 import { hhmm } from './time'
+import { inputHere, dayInput } from './inputs'
 import { inputProtected } from './quarantine'
 import { rowElsewhere } from './weekstash'
 import { DAYS } from './data'
@@ -290,14 +291,14 @@
 }
 /* may a row for request `r` stand on a day dated `dt`: the request is an activity (a meeting, an appointment — isPersonal),
    covers the day, and is not filed under Unavailable. A request taken off ('r') still qualifies: its row stands as it is. */
-export const rowMayStand = (r: any, dt: any): boolean => !!r && (isPersonal(r.type) || goesOnProg(r)) && r.acc !== 'u' && inputCoversDate(r, dt)
+export const rowMayStand = (r: any, dt: any, unit: string = UNIT): boolean => !!r && (isPersonal(r.type) || goesOnProg(r)) && r.acc !== 'u' && inputHere(r, dt, unit)
 /* is this row its request's row, for "one request, one row": every row with `src` whose request can stand on its day —
    never a DEAD one (its request gone, or a `kept` row on a day its request cannot stand on: D363 keeps it on the day the
    version had it, but it is not the request's row). A read-only request's rows are left exactly as they are. */
-export function standingRow(row: any, r: any, dt: any): boolean {
+export function standingRow(row: any, r: any, dt: any, unit: string = UNIT): boolean {
   if (!row || !row.src || !r) return false
   if (inputProtected(r)) return true
-  return rowMayStand(r, dt)
+  return rowMayStand(r, dt, unit)
 }
 
 /* THE REQUEST'S STANDING ROW ON ONE DAY — the row that is its row there, or undefined. Never a dead `kept` row (the holder's
@@ -306,11 +307,11 @@
    OIL evidence, a load's leave-out) asks this, never the first row carrying its id (Astra's round-3 read, finding 1: the
    OIL evidence found the dead row, cancelled, first and credited nothing for the live one). `r`: the request, when the caller
    has it (found by id otherwise). */
-export function standsOn(d: any, id: any, r?: any): any {
+export function standsOn(d: any, id: any, r?: any, unit: string = UNIT): any {
   const want = String(id || '')
   if (!want || !d) return undefined
   const req = r !== undefined ? r : (INPUTS as any[]).find((x: any) => x && String(x.iid || '') === want)
-  return ((d.ground || []) as any[]).find((g: any) => g && String(g.src || '') === want && standingRow(g, req, d.dt))
+  return ((d.ground || []) as any[]).find((g: any) => g && String(g.src || '') === want && standingRow(g, req, d.dt, unit))
 }
 
 /* THE FOUR BOXES OF ITS ROW THAT ARE THE REQUEST'S (owner D739, D740 — 10 Oct 26: "a time or a remark the scheduler types
@@ -360,7 +361,7 @@
 }
 
 /* ---- reconcile: each row with `src`, against its request (plan §3 (c) rules 1–7) ---- */
-function reconcileRequestRows(days: any[], info: ViewDayInfo[], ctx: ViewCtx): void {
+function reconcileRequestRows(days: any[], info: ViewDayInfo[], ctx: ViewCtx, unit: string = UNIT): void {
   const reqs = requestsById()
   const first = new Set<string>()                         // rule 7: the first standing row per request, in day order
   days.forEach((d: any, di: number) => {
@@ -370,7 +371,7 @@
       if (!row || !row.src) { keep.push(row); continue }
       const id = String(row.src), r = reqs.get(id)
       if (r && inputProtected(r)) { keep.push(row); first.add(id); continue }   // a read-only request: left as it is
-      const may = rowMayStand(r, d.dt)
+      const may = rowMayStand(r, d.dt, unit)
       /* 3. kept: while its request is gone or cannot stand here, the holder's version choice stands (a dead row); once
          the request can stand here again the row is its row again — the flag clears in the view (the stored row keeps
          it until the holder next saves the day) */
@@ -431,7 +432,7 @@
   const ordOf = days.map((d: any) => (d && d.dt != null ? dateOrd(d.dt) : null))
   const reqs = requestsById()
   const stands = (ds: any[], id: string) => ds.some((d: any) =>
-    ((d && d.ground) || []).some((g: any) => g && String(g.src || '') === id && standingRow(g, reqs.get(id), d.dt)))
+    ((d && d.ground) || []).some((g: any) => g && String(g.src || '') === id && standingRow(g, reqs.get(id), d.dt, unit)))
   /* OLDEST FIRST: a filing goes to the FRONT of the request list, so the list read backwards lands each request after the
      ones filed before it — a row never moves down a line because someone else filed (the board's "nothing re-orders
      itself", 10 Aug 26; the build before (c) appended each landing at its filing). Found by the FULL check's walk. */
@@ -479,9 +480,10 @@
   /* every row is written in its OWN week's year (D1095 — the fresh read's F1, 20 Oct 26): a week read while another is on
      screen comes out as it does when it is loaded itself */
   const own = { ...ctx, year: +String(v).split('/')[2] || undefined }
-  reconcileRequestRows(days, info, own)
+  const unit = unitOf(String(v)) ?? UNIT
+  reconcileRequestRows(days, info, own, unit)
   overlayDeletedWeek(String(v), days, ctx.book)
-  landRequests(days, own, info, taken, unitOf(String(v)) ?? UNIT)
+  landRequests(days, own, info, taken, unit)
   return info
 }
 /* would a week read need the view's landing — some activity request, not taken off or filed, starts on one of its days.
```

### publish.ts

```diff
--- bb782c953e:raptor-port/src/engine/publish.ts
+++ design8:engine/publish.ts
@@ -10,6 +10,7 @@
 import type { DeltaEntry, PendUnit } from './canonical'
 import { isOD, INPUTS, inputsOnDay, inputsOnFirstDay, inpId, inputCoversDate, inpDetailKey, frozenInputMatch, stableJson, idsOf, namedOf, goesOnProg, sansDayView, isSansAvail } from './inputs'
 import { CURWEEK, isStandalone } from './waves'
+import { inputHere, dayInput } from './inputs'
 import { groundOrder } from './order'
 import { dayIso, verId, parseVerId, verSeq, verSeqLabel, isValidVerId } from './verid'
 import { isPreservedWeek, rowElsewhere } from './weekstash'
@@ -269,7 +270,7 @@
     if(!item){item={kind:'input',addr:'',jump:[],keys:[],entry:(g.fil||g.val)!,axis:g.fil?'filing':'input'}; items.push(item);}
     /* an input of SEVERAL names its people on its one line (D736 — "one line, naming its people"): the live record's,
        else the copy the issued version froze */
-    {const r0:any=(INPUTS as any[]).find((r:any)=>r&&String(r.iid||'')===id)||(snap.inp||{})[id]; if(r0&&idsOf(r0).length>1)item.people=idsOf(r0).map(String);}
+    {const r0:any=dayInput(id,(DAYS[di]||{}).dt)||(snap.inp||{})[id]||(INPUTS as any[]).find((r:any)=>r&&String(r.iid||'')===id); if(r0&&idsOf(r0).length>1)item.people=idsOf(r0).map(String);}
     if(g.val){item.val=g.val;
       const ch=ax.changed.find((x:any)=>x.id===id); if(ch){item.was=ch.was; item.now=ch.now;}
       for(let i=items.length-1;i>=0;i--){const u:any=items[i];
```

### lineinput.ts

```diff
--- bb782c953e:raptor-port/src/engine/lineinput.ts
+++ design8:engine/lineinput.ts
@@ -13,7 +13,7 @@
    filed under: it goes with the input while that stands on the day asked, whoever has joined or left since.
    · `lineItem` — WHOSE AND WHAT IT WAS, for the item it stands under and that item's title: the line's own record where the
      input is no longer that man's, whatever has become of the input since. */
-import { holds, idsOf, inpById, inputOnDay, inputSpanIso, inputTouches } from './inputs'
+import { holds, idsOf, inpById, inputHere, inputOnDay, inputSpanIso, inputTouches } from './inputs'
 import { PEOPLE } from './people'
 import { homeChangesOf } from './roster'
 import { lineReaches, lineRuns, rowTouches, type LineDays } from './editlog'
@@ -36,7 +36,7 @@
    A LINE KEPT FOR ANOTHER SQUADRON'S DAY OPENS NOTHING there: it never follows (`lineKeptForAnother`). */
 const covers = (x: any, a: string, b: string): boolean => { const sp = inputSpanIso(x); return !!sp && sp[0] <= b && a <= sp[1] }
 /* is this day of it another squadron's now (a day it is not on, or none asked: has the line's squadron no day of it at all)? */
-const notTheirs = (r: LineOf, x: any, iso?: string | null): boolean => !!r.u && (iso && covers(x, iso, iso) ? !inputOnDay(x, r.u, iso) : !inputTouches(x, r.u))
+const notTheirs = (r: LineOf, x: any, iso?: string | null): boolean => !!r.u && (iso && covers(x, iso, iso) ? !inputHere(x, iso, r.u) : !inputTouches(x, r.u))
 /* …and is it still the line's man's? A man put in or taken out (`one`), and a change to the whole of it (`all`), are lines about the
    INPUT, which they stay; and a man the roster does not have is not asked for */
 const isHis = (r: LineOf, x: any, iso?: string | null): boolean => !notTheirs(r, x, iso) && (!!r.one || !!r.all || !r.sub || !(PEOPLE as any)[r.sub] || holds(x, r.sub))
@@ -70,7 +70,7 @@
   if (pick && days.includes(pick) && (lineReaches(r, pick) || onIt(r, pick))) return at(pick)
   for (const d of [...days.filter(d => lineReaches(r, d)), ...days.filter(d => !lineReaches(r, d) && rowTouches(r, d))]) { const go = at(d); if (go) return go }
   const x = lineFollows(r)
-  return x ? { inp: x, day: days.find(d => covers(x, d, d) && (!r.u || inputOnDay(x, r.u, d))) ?? null } : null
+  return x ? { inp: x, day: days.find(d => (r.u ? inputHere(x, d, r.u) : covers(x, d, d))) ?? null } : null
 }
 /** the item a line stands under on a day: its id (an input's, or that input's while it was this man's), and the input as it is
  *  now where it is still what the line was about — null, the line's own record (`sub`, `itype`, `iname`) names it */
```

### pendlist.ts

```diff
--- bb782c953e:raptor-port/src/ui/pendlist.ts
+++ design8:ui/pendlist.ts
@@ -23,8 +23,8 @@
 import { DAYS } from '../engine/data'
 import { REPORTING_LABEL } from '../engine/reporting'
 import { PEOPLE, whoId, isSpecial } from '../engine/people'
-import { isOD, INPUTS, inpId, inpLabel, goneRequestName, isFly, titleOf, toOf, inputCoversDate, inputOnDay, idsOf, holds, placeholderOf, remarksShown, listedUnavail, listedPersonal } from '../engine/inputs'
-import { UNIT } from '../engine/unitview'
+import { isOD, INPUTS, inpId, inpLabel, goneRequestName, isFly, titleOf, toOf, idsOf, holds, placeholderOf, remarksShown, listedUnavail, listedPersonal } from '../engine/inputs'
+import { inputHere, inputLeft, dayInput } from '../engine/inputs'
 import { officialSliceNow } from '../engine/validate'
 import { dayPendingItems, inputIdOf, daySnapOf, dayCurVer, nextSeq, MOVE_LABELS, requestRow, warnMsgKey, warnCallsigns, peopleAttrsNow, faceRuleVals, faceRuleValsCompared, hidePending } from '../engine/publish'
 import type { PendItem } from '../engine/publish'
@@ -138,7 +138,7 @@
 const FIL: any = { '': 'not on the programme', g: 'on the programme', u: 'under Unavailable', r: 'taken off' }
 
 /* `lead`: where a tap that goes to the input's row goes first — a man split out to his own record (pendListHTML) */
-type Words = { where: string; from: string; to: string; who: string; when: string; jump: boolean; edited?: boolean; lead?: string[] }
+type Words = { where: string; from: string; to: string; who: string; when: string; jump: boolean; edited?: boolean; lead?: string[]; left?: boolean }
 /* a request's filing entry in words: whose request, what it is, where it stood → where it stands. A request DELETED on
    the Inputs page is no longer there to name — its row, when the change has one, still carries whose and what (the
    landing mints the row from the request: who, the type, the remarks), so the line names it from the row and says it was
@@ -148,9 +148,9 @@
    ([REQ-DOOR-WORDS] 3, 28 Sep 26 — Fable's D176 read F2): it read "A request · under Unavailable → deleted". The issued
    copy (`snap.inp`, a published day's frozen record) says whose and what — the same source inputWords names a deleted
    leave from — never the change history's wording (Astra 11). `was`: the pending item's own record, or that copy. */
-function requestWords(e: any, row?: any, was?: any): { where: string, from: string, to: string } {
+function requestWords(di: number, e: any, row?: any, was?: any): { where: string, from: string, to: string } {
   const id = decodeURIComponent(String(e.addr || '').split('.').slice(1).join('.'))
-  const inp = INPUTS.find((x: any) => inpId(x) === id)
+  const inp = namedInput(di, id, was)
   /* an overseas duty with no mark stood under Unavailable, by its kind (D1393 — the code read's F4) */
   const od = isOD((inp || was || {}).type), fil = (v: any) => FIL[(od && !v) ? 'u' : (v || '')] || ''
   const from = fil(e.from)
@@ -165,7 +165,7 @@
   const who = row ? cs(row.who) : '', what = row ? goneRequestName(row) : ''
   return what ? `${who ? who + ' · ' : ''}${what}` : 'A request'
 }
-const rowRequestName = (row: any) => requestName(INPUTS.find((x: any) => inpId(x) === row.src), row)
+const rowRequestName = (di: number, row: any) => requestName(namedInput(di, row.src), row)
 /* the newest edit-log row among a change's own cells */
 function lastEdit(keys: string[]) {
   const set = new Set(keys.map(String))
@@ -210,7 +210,46 @@
 }
 /* IS THIS DAY OF THE INPUT THE SQUADRON IN VIEW'S NOW (D2194, D4432; the History's tap asks the same, engine/lineinput.ts)? Leave on 142's
    published day of a man who is 149's there since has left 142's day: "moved off this day", no button, and none of the words 149 types of it */
-const oursOn = (x: any, di: number): boolean => { const iso = weekDates()[di]; return !iso || inputOnDay(x, UNIT, iso) }
+/* THE ONE QUESTION, ASKED ONCE FOR EVERY LINE (engine/inputs.ts inputHere / dayInput — the by-id twin of inputsOn, so the list,
+   the rows and these words cannot disagree). `here`: the live record, only while this day of it is the squadron in view's.
+   `was`: the copy the day went out with. `left`: the input is not here, and a man the day went out with has become another
+   squadron's on this day SINCE (engine/inputs.ts inputLeft, with the roster the version itself kept) — asked of the issued
+   copy and the home rows alone, never of the live record, so nothing the other squadron does to it (a man added, a new date,
+   a delete) can change this squadron's line, and a man this squadron itself took out first does not hide the move. Where
+   nobody it went out with has moved, the line is this squadron's own act and keeps today's words (deleted, moved off this
+   day, not on the programme). THE LIMIT: once a man it went out with HAS moved, the list no longer tells this squadron's own
+   earlier delete or re-date of it from the move — the only trace of either is the live record, which is the other
+   squadron's to change — and reads "moved off this day" ([MSQ-MOVE-TOLD] files the kept line that would tell them apart). */
+const issuedRoster = (di: number): any[] | null => { const snap: any = daySnapOf(di, dayCurVer(di)); return snap && Array.isArray(snap.ros) ? snap.ros : null }
+const dtOf = (di: number): any => (DAYS[di] as any)?.dt
+const issuedCopy = (di: number, id: any): any => { const snap: any = daySnapOf(di, dayCurVer(di)); return (snap && snap.inp && snap.inp[String(id)]) || null }
+function inputOfItem(di: number, it: PendItem, id: string | null = inputIdOf(it)): { here: any; was: any; left: boolean } {
+  const dt = dtOf(di), was = it.was || (id ? issuedCopy(di, id) : null)
+  const here = dt == null ? null : (it.now && inputHere(it.now, dt) ? it.now : id ? dayInput(id, dt) : null)
+  return { here, was, left: !here && !!was && dt != null && inputLeft(was, dt, undefined, issuedRoster(di)) }
+}
+/* the record a line is NAMED from: the live one while this day of it is ours; else the copy the day went out with; else (an
+   input the day never froze, listed by the filing axis alone, which lists only this squadron's by their first day) itself */
+/* (null once the record is gone altogether: a DELETED input is named and worded as it always was, by its callers) */
+const namedInput = (di: number, id: any, was?: any): any => {
+  const live = INPUTS.find((x: any) => inpId(x) === id), dt = dtOf(di)
+  return !live ? null : (dt != null && dayInput(id, dt)) || was || issuedCopy(di, id) || live
+}
+/* THE LINE OF AN INPUT THAT IS ANOTHER SQUADRON'S ON THIS DAY NOW (D2194, D4432): what the day went out with, by the name and the
+   people it went out with, "moved off this day", no button — whatever its filing, whatever became of it since */
+function leftWords(di: number, it: PendItem, was: any): Words & { names?: string[] } {
+  /* THE OIL TAIL IS SAID ONLY WHERE IT IS TRUE (the plan reads, O 3 and F 1): this squadron's pass gives and takes back the
+     credit of people who are ITS on the day (leavewar/sync.ts runOilPass), so the credit of a man who has gone stays whatever
+     the amendment does — filed with [MSQ-OIL-TWO-SQUADRONS] for the Transfer step — and a line of men who have all gone says
+     nothing of what the day earns. It is true, and said, while somebody the day went out with is still this squadron's
+     there, or the input stood for a crowd (ALL AVAIL, ALL: every man of this squadron behind it loses the day at the
+     amendment — D2243, D2265, until the meeting stays where filed). */
+  const earns = it.oilFold && (!!placeholderOf(was) || inputHere(was, dtOf(di))) ? ' · what the day earns changes with it' : ''
+  const ids = idsOf(was), base = { from: '', to: 'moved off this day' + earns, ...whoWhen(editRowOf(di, it)), jump: false, left: true }
+  if (ids.length < 2) return { where: requestName(was), ...base }
+  const names = ids.map(cs).filter(Boolean).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
+  return { where: `${inpLabel(was)} · ${names.length || 1} people`, ...base, names }
+}
 /* A LINE ABOUT AN INPUT THAT FOUND NO PLACE OF ITS OWN GOES TO THE INPUT'S ROW — WHERE THE PAGE DRAWS ONE (the walk of
    8 Nov 26, W1b S30: "Bolt · LL · filed" stood still, the same on main's build, while its row wears the waiting mark the
    line is about, D1784; the History window's twin is ui/changesjump.ts jumpOf). Worked out once, for every line, after
@@ -225,8 +264,8 @@
 function drawnRowKeys(di: number, it: PendItem): string[] | null {
   const id = inputIdOf(it)
   if (!id || !DAYS[di]) return null
-  const now: any = it.now || INPUTS.find((x: any) => inpId(x) === id) || null
-  if (!now || !INPUTS.some((x: any) => inpId(x) === inpId(now)) || !inputCoversDate(now, (DAYS[di] as any).dt) || !oursOn(now, di)) return null
+  const now: any = inputOfItem(di, it, id).here
+  if (!now || !INPUTS.some((x: any) => inpId(x) === inpId(now))) return null
   const drawn = listedUnavail(now) || (listedPersonal(now) && (CURPAGE === 'editsched' || SBDAY != null))
   return drawn ? inputRowKeys(now, it) : null
 }
@@ -234,18 +273,18 @@
   const e: any = it.val || {}, id = String(e.addr || '').split('.').slice(1).join('.')
   /* the two records the comparison paired — the live one may be another record of the same man's (a medical takeover's
      tail, Fable F2), so it comes off the item before the record by this id */
-  const snap: any = daySnapOf(di, dayCurVer(di)), was = it.was || (snap && snap.inp && snap.inp[id]) || null
-  const now = it.now || INPUTS.find((x: any) => inpId(x) === id) || null
-  const here = !!now && !!DAYS[di] && inputCoversDate(now, (DAYS[di] as any).dt) && oursOn(now, di)
+  const at = inputOfItem(di, it, id), was = at.was, now = at.here, here = !!now
+  const live = now || INPUTS.find((x: any) => inpId(x) === id) || null
   /* a line whose input re-landed a row on this day takes the view to it (Fable F4); one with no programme row goes to the
      input's own row where the page draws it — worked out after the words, for every line (drawnRowKeys) */
   const none = { ...whoWhen(editRowOf(di, it)), jump: !!(it.jump && it.jump.length) }
-  const name = requestName(here ? now : (was || now))
+  const name = requestName(now || was || live)
   if (!was) {
     const f: any = it.inp || (it.entry && String((it.entry as any).addr || '').startsWith('inp:') ? it.entry : null)
     return { where: name, from: '', to: f && f.to === 'u' ? 'filed under Unavailable' : f && f.to === 'g' ? 'filed — on the programme' : 'filed', ...none }
   }
-  if (!here) return { where: name, from: '', to: now ? 'moved off this day' : 'deleted', ...none }
+  if (at.left) return leftWords(di, it, was)
+  if (!here) return { where: name, from: '', to: live ? 'moved off this day' : 'deleted', ...none }
   /* ONE PERSON put in or taken out — his own line (owner D736: "one man taken off its row or added to it is one change
      each"; engine/publish.ts, the people step) */
   /* a MOVE from one input to another is one line, said as a move reads everywhere else — "Ranger: Training → Meeting"
@@ -261,7 +300,7 @@
      the count cannot disagree — Fable's third read, finding 1.) */
   const piece = it.pp && it.pp.role === 'off' && now ? INPUTS.find((x: any) => x && x !== now && inpId(x) !== inpId(now)
     && idsOf(x).length === 1 && String(idsOf(x)[0]) === String(it.pp!.p) && x.type === now.type
-    && x.at != null && x.at === now.at && (x.by === now.by || (!!was && x.by === was.by)) && !!DAYS[di] && inputCoversDate(x, (DAYS[di] as any).dt)) : null
+    && x.at != null && x.at === now.at && (x.by === now.by || (!!was && x.by === was.by)) && inputHere(x, dtOf(di))) : null
   /* (his own record is where he now is, so a tap that goes to the input's row goes there first — `lead`, pendListHTML) */
   if (it.pp && piece) return { where: `${cs(it.pp.p)} · ${inpLabel(now)}`, from: '', to: `his own now — ${winWords(piece)}`, ...none, lead: [`iu:${inpId(piece)}`], edited: true } as Words
   if (it.pp) return { where: `${cs(it.pp.p)} · ${inpLabel(now)}`, from: '', to: it.pp.role === 'on' ? 'added' : 'taken out', ...none, edited: true } as Words
@@ -392,13 +431,12 @@
 /* what a shared input is called on its one line: its own name (title, else kind) — from the live record, else the copy
    the issued version froze, else the row that carried it */
 function entryName(di: number, it: PendItem): string {
-  const snap: any = daySnapOf(di, dayCurVer(di))
   const id = inputIdOf(it)
-  const rec = id ? (INPUTS.find((x: any) => inpId(x) === id) || (snap && snap.inp && snap.inp[id])) : null
+  const rec = id ? (namedInput(di, id, it.was) || issuedCopy(di, id)) : null
   if (rec) return inpLabel(rec)
   const row = requestRow(it, it.kind === 'delete' ? (issuedDays(di) || [])[di] : DAYS[di])
   if (!row) return 'A shared input'
-  const live = INPUTS.find((x: any) => inpId(x) === row.src) || (snap && snap.inp && snap.inp[row.src])
+  const live = namedInput(di, row.src) || issuedCopy(di, row.src)
   return live ? inpLabel(live) : goneRequestName(row) || 'A shared input'
 }
 /* THE PUCK THAT WENT WITH A MAN (owner D745) — FOR A ROW ISSUED BEFORE THE ONE-RULE BUILD ONLY (`srcg`, below): the
@@ -407,6 +445,8 @@
    "comes off with him", and a line about such an input names it among its people like anyone else. */
 const wentWith =(row: any): string => { const p = ((row && row.more) || []).map((v: any) => whoId(v)).filter((x: any) => x && isSpecial(x)).map(cs); return p.length ? ` · ${p.join(', ')} came off with him` : '' }
 export function pendItemWords(di: number, it: PendItem): Words {
+  /* an input that is another squadron's on this day now: its one line, before any other wording is tried (inputOfItem) */
+  if (!it.pp) { const id = inputIdOf(it), at = id ? inputOfItem(di, it, id) : null; if (at && at.left) return leftWords(di, it, at.was) }
   /* an input of several: one line, led by the input and naming its people (D736) — never a person's own line (`pp`) */
   if (it.people && it.people.length > 1 && !it.pp) return foldedWords(di, it)
   const e: any = it.entry || {}
@@ -475,7 +515,7 @@
       const earns = it.oilFold && !wentWith(row) ? ' · what the day earns changes with it' : ''
       return { where: was ? requestName(was) : requestName(null, row), from: 'on the programme', to: `taken out${wentWith(row)}${earns}`, ...whoWhen(editRowOf(di, it)), jump: false }
     }
-    { const w = requestWords(it.inp, row)
+    { const w = requestWords(di, it.inp, row)
       /* (✕ on a request's row that carried a placeholder used to add "· ALL AVAIL came off with him" — D745. The
          placeholder is one of the input's people now, D755: the input was taken off, with everyone in it, and the line
          says only that — the same whichever of them joined first. Found by the re-expressed tests, 12 Oct 26.) */
@@ -487,7 +527,7 @@
      looks after the load's sentence has gone, D99) */
   if (it.kind === 'add') {
     const row = requestRow(it, DAYS[di])
-    if (row && row.src) return { where: rowRequestName(row), from: '', to: 'on the programme', ...none, jump }
+    if (row && row.src) return { where: rowRequestName(di, row), from: '', to: 'on the programme', ...none, jump }
     return { where: keyLabel(it.addr || e.addr), from: '', to: 'added', ...none, jump }
   }
   if (it.kind === 'delete') {
@@ -496,7 +536,7 @@
     const row = requestRow(it, (arr || [])[di])
     if (row && row.src) {
       const dj = DAYS.findIndex((d: any, j: number) => j !== di && !!standsOn(d, row.src))   // where it STANDS now (overlay.ts)
-      return { where: rowRequestName(row), from: 'on the programme', to: dj >= 0 ? `on ${DAYS[dj].dow}'s programme` : 'removed', ...none, jump: false }
+      return { where: rowRequestName(di, row), from: 'on the programme', to: dj >= 0 ? `on ${DAYS[dj].dow}'s programme` : 'removed', ...none, jump: false }
     }
     return { where: arr ? keyLabel(e.addr, arr) : 'An item', from: '', to: 'removed', ...none, jump: false }
   }
@@ -510,7 +550,7 @@
     const id = decodeURIComponent(String(e.addr || '').split('.').slice(1).join('.'))
     const bySrc = (d: any) => ((d && d.ground) || []).find((g: any) => g && g.src === id)
     const snap: any = daySnapOf(di, dayCurVer(di)), was = (it as any).was || (snap && snap.inp && snap.inp[id]) || null
-    return { ...requestWords(e, bySrc(DAYS[di]) || bySrc((issuedDays(di) || [])[di]), was), ...whoWhen(editRowOf(di, it)), jump: false }
+    return { ...requestWords(di, e, bySrc(DAYS[di]) || bySrc((issuedDays(di) || [])[di]), was), ...whoWhen(editRowOf(di, it)), jump: false }
   }
   /* WHAT THE DAY EARNS — say WHO and WHERE when it is the crowd behind a placeholder that moved (walker B1, 25 Sep 26:
      "What this day earns · changed" named nobody and could not be tapped, so the scheduler still had to go looking —
@@ -592,7 +632,7 @@
       const ph = was ? [was.who, ...(was.more || [])].map((v: any) => whoId(v)).find((p: any) => p && isSpecial(p)) : null
       const what = `who ${ph ? cs(ph) : 'its puck'} stood for`
       if (!row && was) return { where: `${was.prog || 'A request'} · ${what}`, from: names(x.off), to: 'gone with it', keys: [] }
-      const live: any = INPUTS.find((r: any) => inpId(r) === iid)
+      const live: any = dayInput(iid, dtOf(di))
       if (row && ph && live && !placeholderOf(live)) return { where: `${row.name} · ${what}`, from: names(x.off), to: `${cs(ph)} taken out`, keys: row.keys }
     }
     return { where: (row ? row.name : 'A placeholder') + ' · who it stands for', from: names(x.off),
```

### changesjump.ts

```diff
--- bb782c953e:raptor-port/src/ui/changesjump.ts
+++ design8:ui/changesjump.ts
@@ -34,9 +34,7 @@
     /* THE DAY IT GOES TO IS THE DAY THAT ANSWERED: its row is drawn there now, under Unavailable or Personal Inputs. A programme row adds two
        days: the day looked at, where that row stands, and, the input on no day of this week that is the squadron's, the first day
        its row stands on. Drawn on no day of this week, the line is listed, not a button (Fable's final read, F5) */
-    const stands = (i: number) => i >= 0 && i < days.length && !!standsOn((DAYS as any)[i], iid, inp)
-    const pi = pick ? days.indexOf(pick) : -1
-    const di = stands(pi) ? pi : go.day ? days.indexOf(go.day) : days.findIndex((_, i) => stands(i))
+    const di = go.day ? days.indexOf(go.day) : -1
     if (di < 0 || !(DAYS as any)[di]) return null
     /* one man's row of an input that holds several is named with him (engine/keys.ts iuParts) — the line's own man */
     /* (HIS NAME IS ON THE LINE'S ROW — the window's own line carries no `sub` (ui/changesmodel.ts CLine); the change
```

### holderbase.ts

```diff
--- bb782c953e:raptor-port/src/state/holderbase.ts
+++ design8:state/holderbase.ts
@@ -23,6 +23,7 @@
 import { DAYS } from '../engine/data'
 import { INPUTS, goesOnProg } from '../engine/inputs'
 import { UNIT } from '../engine/unitview'
+import { homesSig } from '../engine/roster'
 import { CURWEEK } from '../engine/waves'
 import { SCHED, dayApproved, dayCurVer, daySnapOf, protectedWeek } from '../engine/publish'
 import { keyDay } from '../engine/keys'
@@ -42,6 +43,17 @@
 let BASE_WEEK: string | null = null
 /* what the last pass left, per day — the yardstick for a change made outside every command */
 let LAST: string[] = []
+/* WHAT THE WEEK ON SCREEN WAS LAST WORKED OUT FROM, BESIDE ITS OWN BASE (design 8, chat 570). Whose a day of a request is has two
+   causes: the request, and the home rows (engine/inputs.ts inputHere). A request's command enlists the scheduler, so the
+   after-command pass follows it; a move writes a home row alone, and nothing followed that: the row of a man gone to 149 stood
+   on 142's working Friday until some later press, and an amendment pressed first froze it. The pass keeps the home rows it
+   read (engine/roster.ts homesSig: the signature every other keeper of a worked-out week keys on, overlay.ts landingSig),
+   and weekStale answers whether they have changed since. Asked in ONE place, state/sched-commit.ts weekUpToDate. The next
+   thing the working-out comes to read that no scheduler command writes is added to workedFrom, once. */
+let WORKED: string | null = null
+const workedFrom = (): string => homesSig()
+/** the week on screen was worked out from home rows that have changed since */
+export function weekStale(): boolean { return baseActive() && WORKED !== null && WORKED !== workedFrom() }
 
 // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the day's image as it is saved, the yardstick a later pass is measured against: JSON drops keys set to undefined, as saving does, which structuredClone would keep
 const clone = (o: any) => (o == null ? o : JSON.parse(JSON.stringify(o)))
@@ -137,6 +149,7 @@
 export function rederive(opts: { absorb?: Iterable<number>; live?: boolean } = {}): boolean {
   if (!baseActive()) return false
   /* a read-only (byte-preserved) week is shown as it is saved — nothing worked out on it (as (d), store.ts applyWeekModel) */
+  WORKED = workedFrom()
   if (isPreservedWeek(String(CURWEEK)) || protectedWeek()) { LAST = DAYS.map((_d: any, di: number) => sigOf(di)); return false }
   const base = BASE!
   const want = new Set<number>(opts.absorb || [])
```

### sched-commit.ts

```diff
--- bb782c953e:raptor-port/src/state/sched-commit.ts
+++ design8:state/sched-commit.ts
@@ -57,8 +57,8 @@
 import { NOTICES, noticePass, replacedBidsOf, APP_ACTS, notePassMade } from './notices'
 import { WARNOFF, DPREV, prunePreviews } from './view'
 import { canEditSched } from './auth'
-import { deriveActor, isCommitting, isEnlisted, activeEnvelope } from '../command'
-import { rederive, daysNamed } from './holderbase'
+import { deriveActor, isCommitting, isEnlisted, activeEnvelope, onCommit } from '../command'
+import { rederive, daysNamed, weekStale } from './holderbase'
 import { commitAs } from '../command/commit'
 import { systemActor } from '../command/actor'
 
@@ -554,6 +554,23 @@
   })
 }
 
+/* THE WEEK ON SCREEN IS NEVER LEFT WORKED OUT FROM HOME ROWS THAT HAVE CHANGED SINCE — THE ONE PLACE (design 8, chat 570; D2194,
+   D44, D45). Asked at the two moments it matters, in whichever order they come:
+     · when ANY command ends (the stream's listener, registered below): a move, its Undo or Redo, a move back enlist no
+       scheduler, so the after-command pass never ran for them; the week is worked out again here, at once, and shown;
+     · before a publish or an amendment freezes a day (commitPublish): home rows that changed outside every command (another
+       tab, a reload of the rows) are taken up first, so no version goes out with a row its day no longer has.
+   It is the after-command pass's own working-out (state/holderbase.ts rederive) and, like it, nobody's change: the base does
+   not move, nothing is saved, the baseline follows it, so no command records it and no Undo step holds it. It costs one
+   string compare while the home rows stand as they were (homesSig is kept until a row is written). */
+export function weekUpToDate(live = false): boolean {
+  if (!weekStale()) return false
+  const changed = rederive({ live })
+  resyncSchedBaseline()
+  if (changed) HOOKS.reflow()
+  return changed
+}
+
 /* [DB-READINESS] group A, phase 1.3 (plan §3, R2-07) — a day is one saved row, so the command's own housekeeping must not
    change a day it was not asked to. Two writers did:
    - ensureRowIds re-mints the SECOND of two rows sharing an id, week-wide, first seen first — so a copy landing on
@@ -798,6 +815,7 @@
       applyEnd()   // SR-001: commitPublish builds its OWN Command, so it needs the shared advance too
     },
   }
+  if (!isCommitting()) weekUpToDate()   // nothing is frozen from a week worked out before the home rows last changed (above)
   return commit(cmd)
 }
 
@@ -870,6 +888,7 @@
   // undo/redo/quarantine/loadWeek/boot by construction (R2-07: registered at
   // module-eval via wireStore, so a loadWeek/histInit without initStore is covered)
   setSchedResync(resyncSchedBaseline)
+  onCommit(() => { weekUpToDate(true) })   // a command that wrote a home row and no schedule (weekUpToDate, above)
   // the afterSchedMutate BACKSTOP (rows A/A2/B): when the board epilogue runs
   // OUTSIDE a command, wrap it so the preceding in-place mutation is captured.
   // ALWAYS commitSchedVoid — never a raw branch (SR-I-001/F-03, the same reason
```

## 6. The reader's trial corrections

### fix.py

```python
# trial correction (reader's own copy only: tree2): an earlier image of a day that is put back leaves out the row of an input that
# has gone with its man to another squadron, before the save check judges the day.
import io
T = 'D:/raptor-work/570/read/COPY-2/raptor-port/src/zz-scratch-R8/tree2'


def rd(p):
    return io.open(p, encoding='utf-8', newline='').read()


def wr(p, s):
    io.open(p, 'w', encoding='utf-8', newline='').write(s)


def once(s, a, b, n=1):
    assert s.count(a) == n, (a, s.count(a))
    return s.replace(a, b)


p = T + '/engine/overlay.ts'
s = rd(p)
s += """
/* TRIAL (read of design 8): the rows of an earlier image of this day whose input has gone with its man to another squadron */
export function dropGoneRows(d: any): void {
  if (!d || !Array.isArray(d.ground)) return
  const iso = inputAtIso(d.dt); if (!iso) return
  d.ground = d.ground.filter((g: any) => {
    if (!g || !g.src) return true
    const r = (INPUTS as any[]).find((x: any) => x && String(x.iid || '') === String(g.src))
    if (r && rowMayStand(r, d.dt)) return true
    return ![g.who, ...(g.more || [])].some((v: any) => { const u = homeUnitOf(String(whoId(v) || ''), iso); return !!v && !!u && u !== UNIT && !!PEOPLE[whoId(v)] })
  })
}
"""
s = once(s, "import { homesSig } from './roster'", "import { homesSig, homeUnitOf } from './roster'")
wr(p, s)

p = T + '/state/sched-commit.ts'
s = rd(p)
s = once(s, "  if (restore) for (const di of touchedDays) reconcileDayFiling(di)\n", "  if (restore) for (const di of touchedDays) { dropGoneRows(DAYS[di]); reconcileDayFiling(di) }\n")
s = once(s, "import { DAYS } from '../engine/data'\n", "import { DAYS } from '../engine/data'\nimport { dropGoneRows } from '../engine/overlay'\n")
wr(p, s)

p = T + '/engine/drafts.ts'
s = rd(p)
s = once(s, "import { rowMayStand, viewOfWeek, standsOn } from './overlay'", "import { rowMayStand, viewOfWeek, standsOn, dropGoneRows } from './overlay'")
s = once(s, "  leaveOut(di, nd)\n", "  leaveOut(di, nd); dropGoneRows(nd)\n")
s = once(s, "  leaveOut(di, nd, false)\n", "  leaveOut(di, nd, false); dropGoneRows(nd)\n")
wr(p, s)
print('ok')
```

### fix2.py

```python
# trial correction 2 (reader's own copy only: tree2): the version keeps which of the people its inputs name were this squadron's that day
import io
T = 'D:/raptor-work/570/read/COPY-2/raptor-port/src/zz-scratch-R8/tree2'


def rd(p):
    return io.open(p, encoding='utf-8', newline='').read()


def wr(p, s):
    io.open(p, 'w', encoding='utf-8', newline='').write(s)


def once(s, a, b):
    assert s.count(a) == 1, (a, s.count(a))
    return s.replace(a, b)


p = T + '/engine/publish.ts'
s = rd(p)
s = once(s, "snap.ros=rosterIds(dayIso(CURWEEK,di)); }", "snap.ros=rosterIds(dayIso(CURWEEK,di));\n  {const iso=dayIso(CURWEEK,di), mine=new Set<string>(); Object.values(snap.inp||{}).forEach((r:any)=>{[...namedOf(r).map((e:any)=>e.p),r.by,...((r.people||[]) as any[]).map((e:any)=>e&&e.by)].forEach((p:any)=>{if(p!=null&&p!==''&&homeUnitOf(p,iso)===UNIT)mine.add(String(p));});}); snap.mine=[...mine].sort();} }")
wr(p, s)
p = T + '/ui/pendlist.ts'
s = rd(p)
s = once(s, "return snap && Array.isArray(snap.ros) ? snap.ros : null }", "return snap && Array.isArray(snap.mine) ? snap.mine : null }")
wr(p, s)
print('ok')
```

### fix3.py

```python
# trial correction 3 (reader's own copy only: tree2): a day taken into the base keeps, hidden, the row of an input that is away with its
# man, so taking the move back brings it back
import io
p = 'D:/raptor-work/570/read/COPY-2/raptor-port/src/zz-scratch-R8/tree2/state/holderbase.ts'
s = io.open(p, encoding='utf-8', newline='').read()


def once(s, a, b):
    assert s.count(a) == 1, (a, s.count(a))
    return s.replace(a, b)


s = once(s, "      base[di] = { d: clone(DAYS[di]), m: marksOf(di) }\n      absorbed.add(di)\n",
         "      const away = awayRows(base[di] && base[di].d, DAYS[di])\n      base[di] = { d: withAway(clone(DAYS[di]), away), m: marksOf(di) }\n      absorbed.add(di); AWAY.set(di, away)\n")
s = once(s, "  for (const di of absorbed) base[di] = { d: clone(DAYS[di]), m: marksOf(di) }\n",
         "  for (const di of absorbed) base[di] = { d: withAway(clone(DAYS[di]), AWAY.get(di) || []), m: marksOf(di) }\n")
s = once(s, "/** THE PASS", """/* TRIAL (read of design 8) */
const AWAY = new Map<number, any[]>()
function awayRows(was: any, now: any): any[] {
  if (!was || !now) return []
  const have = new Set(((now.ground || []) as any[]).map((g: any) => String((g && g.src) || '')))
  const probe = { dt: now.dt, ground: clone(was.ground || []) }, all = probe.ground.length
  dropGoneRows(probe)
  if (probe.ground.length === all) return []
  const kept = new Set(probe.ground.map((g: any) => g && g.rid))
  return ((was.ground || []) as any[]).filter((g: any) => g && g.src && !have.has(String(g.src)) && !kept.has(g.rid))
}
const withAway = (d: any, away: any[]) => { if (d && away.length) d.ground = [...(d.ground || []), ...clone(away)]; return d }
/** THE PASS""")
s = once(s, "import { viewOfWeek, standingRow,", "import { dropGoneRows, viewOfWeek, standingRow,")
io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('ok')
```

## 7. The tests

### Design 8: e8-rows

```ts
// @vitest-environment jsdom
/* DESIGN 8 (chat 570) — THE ROWS, THE PUBLISHED DAY, AND EVERY ORDER OF MOVE, PUBLISH AND AMENDMENT. The same text runs twice: in
   tree/zz/ on the cured copy (must pass) and in zz-scratch-design8/ on the app as it stands (must fail where the cure is needed).
   Ranger = 142's member who moves ('bane'); his mate = 142's 'prowler'; Osprey = 149's member; Kestrel = 149's admin; Hunter =
   142's admin; Saber = the master admin. 142 publishes Fri 17 Jul 26; the clock stands at Wed 15 Jul, so a move counts from
   Thu 16. Each `now()` reads what 142 has of the day WITHOUT loading the week again, unless the test says "reload". */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, on, signInAs, third, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { loadVersionToWorkingCopy } from '../engine/drafts'
import { dayApproved, dayCurVer, dayDiscardCount, dayHasChanges, daySnapOf, setSign, signOf, signShown } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { commitPublishALDay, SCHED_TYPES, commitSchedVoid, commitSetDayApproved, schedBaselineClean } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'
import { globalRedo, globalUndo } from '../undo'

withThird()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', OSPREY = 'osp9', MON = 0, FRI = 4, SAT = 5
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-design8/log-rows.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const reload = () => { look('kestrel', 'u149'); look('hunter', 'u142') }
const sign = (di = FRI) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ') + (g.kept ? ' (dead)' : '')
/* what 142 has of the day, as it stands on screen this moment */
const now = (di = FRI) => {
  const box = document.createElement('div'); box.innerHTML = pendListHTML(di)
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  const list = [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
  const snap: any = daySnapOf(di, dayCurVer(di))
  return { rows: ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own').map(row), list, issued: ((snap && snap.d.ground) || []).filter((g: any) => g.src === 'own').map(row) }
}
const file = (x: object = {}) => { signInAs('saber'); enterSquadron('u142'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }], ...x } as any) })).toBe(true) }
const only = (di: number) => commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[di] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own') }) })
const published = (di = FRI) => { look('saber', 'u142'); only(di); sign(di); commitSetDayApproved(di, true); expect(dayApproved(di), 'the premise: published').toBe(true); return now(di) }
const go = (unit: string, ...men: string[]) => { signInAs('saber'); for (const m of men) expect(moveMan(m, unit)).toMatchObject({ ok: true }) }
const by149 = (change: object, men: string[]) => { signInAs('kestrel'); enterSquadron('u149'); const ok = commitInput(own(), { ...draftOf(own()), ...change } as any, men); look('hunter', 'u142'); return ok }
const amend = (di = FRI) => { signInAs('saber'); sign(di); const r = commitPublishALDay(di); return { ok: r.ok, ...now(di) } }
const AS = { rows: ['SYNC / Trip / bane'], list: [], issued: ['SYNC / Trip / bane'] }
const OFF = { rows: [], list: ['Ranger · Sync |  | moved off this day | still'], issued: ['SYNC / Trip / bane'] }
const GONE = { rows: [], list: [], issued: [] }

it('O 1 — A TIMED meeting (08:00–17:00): after his move the published Friday says one thing, "moved off this day", and never that the meeting clashes with itself; the same before and after the week is loaded again', () => {
  file({ allday: false, s: 480, e: 1020 })
  expect(published()).toEqual(AS)
  go('u149', RANGER)
  const atOnce = now(); reload(); const reloaded = now()
  say('O1', atOnce, reloaded)
  expect({ atOnce, reloaded }).toEqual({ atOnce: OFF, reloaded: OFF })
})
it('O 2 — THE MOVE TAKES THE ROW OFF THE WORKING DAY AT ONCE, and it is nobody’s change: nothing is left for the next press to record, 142’s next edit of another day names no Friday record, and the amendment pressed straight after freezes no row', () => {
  file(); published()
  go('u149', RANGER)
  const atOnce = now()
  const clean = schedBaselineClean()
  look('saber', 'u142')
  const edit: any = commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[MON] as any).ground = [...((DAYS[MON] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] })
  const named = ((edit.envelope && edit.envelope.changes) || []).map((c: any) => `${c.collection}/${c.id}`).filter((k: string) => /#4$/.test(k))
  const out = amend()
  say('O2', atOnce, { clean, named }, out, dayHasChanges(FRI))
  expect({ atOnce, clean, edited: edit.ok, named, out, more: dayHasChanges(FRI) }).toEqual({ atOnce: OFF, clean: true, edited: true, named: [], out: { ok: true, ...GONE }, more: false })
})
it('O 2 — THE OTHER ORDERS: an amendment first and then the move; the move taken back at once; the move, the amendment, then back', () => {
  file(); published()
  look('saber', 'u142')
  commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[FRI] as any).ground = [...((DAYS[FRI] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] })
  const first = amend()                                   // 142's own amendment, before anybody moves
  go('u149', RANGER); const moved = now()
  go('u142', RANGER); const back = now()                  // taken back at once: the row is his again, nothing waits
  go('u149', RANGER); const out = amend()                 // moved again, amended: the row is off the published day
  go('u142', RANGER); const home = now()                  // and back once more: it lands again, as a change waiting
  say('orders', first, moved, back, out, home)
  expect({ first: [first.ok, first.rows, first.issued], moved, back, out: [out.ok, out.rows, out.list, out.issued] })
    .toEqual({ first: [true, AS.rows, AS.issued], moved: OFF, back: AS, out: [true, [], [], []] })
  expect([home.rows, home.issued, home.list.length, home.list[0]?.endsWith('button')]).toEqual([AS.rows, [], 1, true])
})
it('F 7 — THE MOVE ITSELF TAKEN BACK BY UNDO, and brought back by Redo: the row follows each at once', () => {
  file(); published()
  go('u149', RANGER); const moved = now()
  const u = globalUndo(); const undone = now()                       // (Saber, who saved the move, is still signed in)
  const r = globalRedo(); const redone = now()
  say('undo', u.ok, undone, r.ok, redone)
  expect({ moved, u: u.ok, undone, r: r.ok, redone }).toEqual({ moved: OFF, u: true, undone: AS, r: true, redone: OFF })
})
it('F 7 — THE MOVE TAKEN BACK AFTER 149 TYPED: the meeting is 142’s again as it now reads, a change waiting with a button; nothing of it showed while it was away', () => {
  file(); published()
  go('u149', RANGER)
  expect(by149({ title: 'Board of inquiry', remarks: 'Knee' }, [RANGER]), 'the premise: 149’s admin may change it').toBe(true)
  const away = now()
  go('u142', RANGER)                                       // (the same home rows an Undo of the move leaves; the Undo itself is the case above)
  const back = now()
  say('back after 149', away, back)
  expect(away).toEqual(OFF)
  expect([back.rows, back.issued, back.list.length, back.list[0]?.endsWith('button')]).toEqual([['BOARD OF INQUIRY / Knee / bane'], AS.issued, 1, true])
})
it('F 7 — A THIRD SQUADRON: gone on from 149 to 150 it is still off 142’s day, and what 150’s or 149’s admin does to it moves nothing of 142’s', () => {
  file(); published()
  go('u149', RANGER); go(third.u150, RANGER)
  const moved = now()
  signInAs('kestrel'); enterSquadron('u149'); const may149 = commitInput(own(), { ...draftOf(own()), title: 'Other' } as any, [RANGER])
  look('hunter', 'u142')
  say('third', moved, may149, now())
  expect({ moved, after: now() }).toEqual({ moved: OFF, after: OFF })
})
it('F 7 — "LOAD ONTO WORKING COPY" of the published version, after its input moved off: the count the button shows, the row it puts back, and that 149’s typing never re-makes it', () => {
  file(); published()
  go('u149', RANGER)
  look('saber', 'u142')
  const count = dayDiscardCount(FRI), ver = dayCurVer(FRI)
  /* (as the button does it: the load itself, then the command that takes up what it wrote — ui/interactions.ts) */
  const loaded: unknown = loadVersionToWorkingCopy(FRI, ver)
  const took: any = commitSchedVoid(SCHED_TYPES.mutate, () => { /* nothing more */ })
  say('load, the day as the load left it', { loaded, took: took.ok, why: took.message }, ((DAYS[FRI] as any).ground || []).map((g: any) => [g.prog, g.src || '', g.kept ? 'dead' : '']))
  const after = now()
  expect(by149({ title: 'Board of inquiry', remarks: 'Knee' }, [RANGER, OSPREY])).toBe(true)
  const typed = now()
  say('load', { count, loaded: !!loaded }, after, typed)
  expect(typed, 'nothing 149 types reaches the row the load put back').toEqual(after)
  expect(after.rows.join(), 'the row the load puts back carries the words the version went out with, never the live ones').not.toContain('BOARD')
  expect(after.issued).toEqual(AS.issued)
})
it('F 7 — A PAST PUBLISHED SATURDAY (looked at on Mon 20 Jul): his move still takes the row off the working day, the line reads the same, and the amendment takes it off the published day', () => {
  file({ date: 'Jul 18', type: 'Duty', title: 'Range duty', allday: false, s: 480, e: 1020, remarks: '' })
  const AS6 = published(SAT)
  go('u149', RANGER)
  on(20); look('hunter', 'u142')
  const past = now(SAT), out = amend(SAT)
  say('past sat', AS6, past, out)
  expect({ past, out }).toEqual({ past: { rows: [], list: ['Ranger · Range duty |  | moved off this day | still'], issued: AS6.issued }, out: { ok: true, ...GONE } })
})
it('THE FOUR SIGN-OFF NAMES (D103): names signed before the move come down AT the move (something new is waiting); names signed after it stay up whatever 149 types, adds or deletes', () => {
  file(); published()
  look('saber', 'u142')
  commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[FRI] as any).ground = [...((DAYS[FRI] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] })
  const four = () => { setSign(FRI, 'cur', 'ignite'); setSign(FRI, 'sked', 'stiff'); setSign(FRI, 'plan', 'stiff'); setSign(FRI, 'appr', 'pump'); return signShown(FRI) }
  const SIGNED = { cur: 'ignite', sked: 'stiff', plan: 'stiff', appr: 'pump' }, NONE = { cur: '', sked: '', plan: '', appr: '' }
  const before = four()
  go('u149', RANGER); const atMove = signShown(FRI)
  look('saber', 'u142'); const again = four()
  expect(by149({ title: 'Board of inquiry', remarks: 'Knee' }, [RANGER, OSPREY])).toBe(true); const typed = signShown(FRI)
  signInAs('kestrel'); enterSquadron('u149'); removeInput(own()); look('hunter', 'u142'); const deleted = signShown(FRI)
  say('signs', { before, atMove, again, typed, deleted })
  expect({ before, atMove, again, typed, deleted }).toEqual({ before: SIGNED, atMove: NONE, again: SIGNED, typed: SIGNED, deleted: SIGNED })
})
```

### Design 8: e8-list

```ts
// @vitest-environment jsdom
/* DESIGN 8 (chat 570) — WHEN DOES A PUBLISHED INPUT READ "moved off this day" (the plan read's O 4, O 5; F 7's placeholder cases).
   The same text runs on the cured copy (tree/zz/) and on the app as it stands (zz-scratch-design8/). Names as e8-rows.test.ts;
   'prowler' is called Hunter on screen here (142's member beside Ranger). */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayApproved, dayCurVer, daySnapOf, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'

withThird()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', OSPREY = 'osp9', FRI = 4
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-design8/log-list.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const sign = () => { const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ')
const now = () => {
  const box = document.createElement('div'); box.innerHTML = pendListHTML(FRI)
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  const list = [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
  const snap: any = daySnapOf(FRI, dayCurVer(FRI))
  return { rows: ((DAYS[FRI] as any).ground || []).filter((g: any) => g.src === 'own').map(row), list, issued: ((snap && snap.d.ground) || []).filter((g: any) => g.src === 'own').map(row) }
}
const file = (x: object = {}) => { signInAs('saber'); enterSquadron('u142'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }], ...x } as any) })).toBe(true) }
const published = () => {
  look('saber', 'u142')
  commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[FRI] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[FRI] as any).ground || []).filter((g: any) => g.src === 'own') }) })
  sign(); commitSetDayApproved(FRI, true); expect(dayApproved(FRI), 'the premise: published').toBe(true); return now()
}
const go = (unit: string, ...men: string[]) => { signInAs('saber'); for (const m of men) expect(moveMan(m, unit)).toMatchObject({ ok: true }); look('hunter', 'u142') }
const in142 = (fn: () => void) => { look('saber', 'u142'); fn(); look('hunter', 'u142') }
const in149 = (fn: () => void) => { signInAs('kestrel'); enterSquadron('u149'); fn(); look('hunter', 'u142') }
const retitle = (men: string[]) => in149(() => { expect(commitInput(own(), { ...draftOf(own()), title: 'Secret', remarks: 'Knee' } as any, men), 'the premise: 149’s admin may change it').toBe(true) })

it('O 4 — A MAN 142 ITSELF TOOK OUT FIRST DOES NOT HIDE THE MOVE: Ranger and Hunter’s meeting went out; 142 takes Hunter out; Ranger moves. The line reads "moved off this day" by the name and people the day went out with, and stays so when 149 re-titles it and when 149 deletes it', () => {
  file({ people: [{ p: RANGER }, { p: MATE }] }); published()
  in142(() => { expect(writeInputs(() => { own().people = [{ p: RANGER }] })).toBe(true) })
  const out = now().list
  go('u149', RANGER); const moved = now()
  retitle([RANGER]); const typed = now()
  in149(() => { removeInput(own()) }); expect(own(), 'the premise: 149 deleted it').toBeUndefined(); const deleted = now()
  say('O4', out, moved, typed, deleted)
  const OFF = { rows: [], list: ['Sync · 2 people | Hunter, Ranger | moved off this day | still'], issued: ['SYNC / Trip / bane / prowler'] }
  expect({ moved, typed, deleted }).toEqual({ moved: OFF, typed: OFF, deleted: OFF })
})
it('O 5 — 142’S OWN DELETE KEEPS ITS OWN WORDS while nobody the day went out with has moved: a meeting of 142’s Hunter and 149’s Osprey (a guest, never 142’s) deleted by 142 reads "deleted", not "moved off this day"', () => {
  file({ people: [{ p: MATE }, { p: OSPREY }] }); published()
  in142(() => { removeInput(own()) })
  const l = now().list
  say('O5 guest', l)
  expect([l.length, /deleted/.test(l[0] ?? ''), /moved off/.test(l[0] ?? '')]).toEqual([1, true, false])
})
it('O 5 — 142’S OWN RE-DATE OF A LEAVE, THEN HIS MOVE: the words are the same before and after ("moved off this day"), and nothing 149 then does changes the line', () => {
  file({ type: 'LL', title: undefined, remarks: '' }); published()
  in142(() => { expect(writeInputs(() => { own().date = 'Jul 24' })).toBe(true) })
  const redated = now().list
  go('u149', RANGER); const moved = now().list
  retitle([RANGER, OSPREY]); const typed = now().list
  in149(() => { removeInput(own()) }); const deleted = now().list
  say('O5 redate', redated, moved, typed, deleted)
  const chg = (l: string[]) => l.map(x => x.split(' | ')[2])
  expect({ redated: chg(redated), moved: chg(moved) }).toEqual({ redated: ['moved off this day'], moved: ['moved off this day'] })
  expect({ typed, deleted }).toEqual({ typed: moved, deleted: moved })
})
it('O 5 — THE LIMIT, PINNED SO IT IS NEVER A SURPRISE: 142 deletes Ranger’s meeting ("on the programme → deleted"), THEN he moves — the line now reads "moved off this day". The records cannot tell this from 149 deleting it after the move (the next case), and that one must not change 142’s line (D2194)', () => {
  file(); published()
  in142(() => { removeInput(own()) })
  const deleted = now().list
  go('u149', RANGER); const moved = now().list
  say('limit', deleted, moved)
  expect({ deleted, moved }).toEqual({ deleted: ['Ranger · SYNC |  | on the programme → deleted | still'], moved: ['Ranger · Sync |  | moved off this day | still'] })
})
it('…AND ITS TWIN: he moves, then 149 deletes the meeting — 142’s line does not change', () => {
  file(); published()
  go('u149', RANGER); const moved = now().list
  in149(() => { removeInput(own()) }); const deleted = now().list
  say('twin', moved, deleted)
  expect({ moved, deleted }).toEqual({ moved: ['Ranger · Sync |  | moved off this day | still'], deleted: ['Ranger · Sync |  | moved off this day | still'] })
})
it('F 7 — A PLACEHOLDER-ONLY INPUT WITH NO STAMP WHOSE FILER MOVES (an old record) follows its filer: off 142’s working day, "moved off this day", and 149’s typing moves nothing; WITH its stamp it stays where it was filed (D2243)', () => {
  file({ people: [{ p: 'allavail', by: RANGER, at: 1 }], by: RANGER }); const as = published()
  go('u149', RANGER); const moved = now()
  in149(() => { writeInputs(() => { own().title = 'Secret' }) }); const typed = now()
  say('ph no stamp', as, moved, typed)
  expect([moved.rows, moved.list.length, /moved off this day/.test(moved.list[0] ?? ''), /Secret/i.test(JSON.stringify(typed)), typed.issued]).toEqual([[], 1, true, false, as.issued])
  expect(typed).toEqual(moved)
})
it('F 7 — …and the same input STAMPED 142’s stays 142’s when its filer moves: row, list and published day as they were', () => {
  file({ u: 'u142', people: [{ p: 'allavail', by: RANGER, at: 1 }], by: RANGER }); const as = published()
  go('u149', RANGER)
  const moved = now()
  say('ph stamp', as, moved)
  /* (the one line that waits is 142's own: Ranger is no longer one of the men ALL AVAIL stands for there — D44) */
  expect(moved).toEqual({ ...as, list: ['SYNC · who it stands for |  | Ranger → no longer free | button'] })
})
```

### Design 8: e8-oil

```ts
// @vitest-environment jsdom
/* DESIGN 8 (chat 570) — THE SATURDAY CASES (OIL is earned leave, time off banked, never pay). NOT CURED HERE: a moved man's credit
   in his old squadron stays whatever 142 does next, and 149 may credit the same day (filed with [MSQ-OIL-TWO-SQUADRONS] for the
   Transfer step). These cases say who holds a credit before and after 142's amendment, and that the line's tail "· what the day
   earns changes with it" is shown only where it is true. The same text runs on the cured copy and on the app as it stands; every
   state is printed to log-oil.txt under CURED or TODAY, so the credits of the two can be laid side by side. */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayApproved, dayCurVer, dayHasChanges, daySnapOf, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { recordsAt } from '../leavewar/state/store'
import { runOilPass } from '../leavewar/sync'
import { pendListHTML } from '../ui/pendlist'
import * as SC from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'

const TAG = 'weekUpToDate' in SC ? 'CURED' : 'TODAY'
withThird()
afterEach(() => { stashClear() })
const R = 'bane', H = 'prowler', SAT = 5, ISO = '2026-07-18'
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-design8/log-oil.txt', TAG + ' ' + x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad(); runOilPass() }
const sign = () => { const g = signOf(SAT); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const credit = (p: string) => recordsAt(p, ISO).filter((r: any) => r.kind === 'credit').map((r: any) => `${r.code}/${r.oil}`).join()
const credits = () => ({ Ranger: credit(R), Hunter: credit(H) })
const rows = () => ((DAYS[SAT] as any).ground || []).filter((g: any) => g.src === 'own').map((g: any) => `${g.prog}/${[g.who, ...(g.more ?? [])]}`)
const issued = () => { const s: any = daySnapOf(SAT, dayCurVer(SAT)); return ((s && s.d.ground) || []).filter((g: any) => g.src === 'own').map((g: any) => `${g.prog}/${[g.who, ...(g.more ?? [])]}`) }
const list = () => { const b = document.createElement('div'); b.innerHTML = pendListHTML(SAT); return [...b.querySelectorAll('.pl-item')].map(e => ['.pl-where', '.pl-names', '.pl-chg'].map(c => e.querySelector(c)?.textContent ?? '').join(' | ')) }
const file = (x: object = {}) => { signInAs('saber'); enterSquadron('u142'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: false, s: 480, e: 1020, iid: 'own', type: 'Duty', title: 'Range duty', date: 'Jul 18', people: [{ p: R }], oil: { [ISO]: 1 }, remarks: '', ...x } as any) })).toBe(true) }
const publish = () => {
  look('saber', 'u142')
  SC.commitSchedVoid(SC.SCHED_TYPES.mutate, () => { Object.assign(DAYS[SAT] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[SAT] as any).ground || []).filter((g: any) => g.src === 'own') }) })
  sign(); SC.commitSetDayApproved(SAT, true); expect(dayApproved(SAT)).toBe(true); runOilPass()
  return { credits: credits(), rows: rows() }
}
const go = () => { signInAs('saber'); expect(moveMan(R, 'u149')).toMatchObject({ ok: true }); look('hunter', 'u142'); return { credits: credits(), rows: rows(), list: list() } }
const amend = () => { signInAs('saber'); sign(); const r = SC.commitPublishALDay(SAT); runOilPass(); return { ok: r.ok, credits: credits(), rows: rows(), issued: issued(), list: list() } }

it('SATURDAY, ONE MAN (Ranger’s duty): the line says "moved off this day" with NO word about what the day earns — his credit in 142 stands before and after 142’s amendment (until the Transfer step)', () => {
  file(); const pub = publish(), moved = go(), out = amend()
  say('ONE MAN', { pub, moved, out })
  expect({ pub, moved, out }).toEqual({
    pub: { credits: { Ranger: 'FO/auto', Hunter: '' }, rows: ['RANGE DUTY/bane'] },
    moved: { credits: { Ranger: 'FO/auto', Hunter: '' }, rows: [], list: ['Ranger · Range duty |  | moved off this day'] },
    out: { ok: true, credits: { Ranger: 'FO/auto', Hunter: '' }, rows: [], issued: [], list: [] },
  })
})
it('SATURDAY, SEVERAL WITH ONE MOVED (Ranger and Hunter’s duty; Ranger moves): it stays 142’s — row, names and both credits as they were, nothing waits, nothing to amend', () => {
  file({ people: [{ p: R }, { p: H }] }); const pub = publish(), moved = go()
  say('SEVERAL ONE MOVED', { pub, moved, pending: dayHasChanges(SAT) })
  expect({ pub, moved, pending: dayHasChanges(SAT) }).toEqual({
    pub: { credits: { Ranger: 'FO/auto', Hunter: 'FO/auto' }, rows: ['RANGE DUTY/bane,prowler'] },
    moved: { credits: { Ranger: 'FO/auto', Hunter: 'FO/auto' }, rows: ['RANGE DUTY/bane,prowler'], list: [] },
    pending: false,
  })
})
it('SATURDAY, ALL AVAIL WITH A NAMED MAN (142’s duty for ALL AVAIL and Ranger; Ranger moves), UNTIL D2265 IS BUILT: it follows him off 142’s day; the line DOES say what the day earns changes, because every 142 man behind ALL AVAIL loses the day at 142’s amendment — Hunter’s credit goes, Ranger’s stays', () => {
  file({ u: 'u142', by: 'stiff', people: [{ p: 'allavail', by: 'stiff', at: 1 }, { p: R, by: 'stiff', at: 1 }] }); const pub = publish(), moved = go(), out = amend()
  say('ALL AVAIL', { pub, moved, out })
  expect({ pub, moved, out }).toEqual({
    pub: { credits: { Ranger: 'FO/auto', Hunter: 'FO/auto' }, rows: ['RANGE DUTY/allavail,bane'] },
    moved: { credits: { Ranger: 'FO/auto', Hunter: 'FO/auto' }, rows: [], list: ['Range duty · 2 people | ALL AVAIL, Ranger | moved off this day · what the day earns changes with it'] },
    out: { ok: true, credits: { Ranger: 'FO/auto', Hunter: '' }, rows: [], issued: [], list: [] },
  })
})
```

### Design 8: e8-break

```ts
// @vitest-environment jsdom
/* DESIGN 8 (chat 570) — TRYING TO BREAK IT THE WAY A PERSON WOULD: orders the other files do not press. Names as e8-rows.test.ts. */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayApproved, dayCurVer, daySnapOf, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { pendListHTML } from '../ui/pendlist'
import { commitPublishALDay, SCHED_TYPES, commitSchedVoid, commitSetDayApproved, commitUnpublish } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'

withThird()
afterEach(() => { stashClear() })
const RANGER = 'bane', FRI = 4
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-design8/log-break.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const sign = (a = 'stiff', b = 'ignite', c = 'pump') => { const g = signOf(FRI); g.cur = b; g.sked = a; g.plan = a; g.appr = c }
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ') + (g.kept ? ' (dead)' : '')
const now = () => {
  const box = document.createElement('div'); box.innerHTML = dayApproved(FRI) ? pendListHTML(FRI) : ''
  const list = [...box.querySelectorAll('.pl-item')].map(e => ['.pl-where', '.pl-chg'].map(c => e.querySelector(c)?.textContent ?? '').join(' | '))
  const snap: any = dayApproved(FRI) ? daySnapOf(FRI, dayCurVer(FRI)) : null
  return { rows: ((DAYS[FRI] as any).ground || []).filter((g: any) => g.src === 'own').map(row), list, issued: ((snap && snap.d.ground) || []).filter((g: any) => g.src === 'own').map(row) }
}
const file = () => { signInAs('saber'); enterSquadron('u142'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }] } as any) })).toBe(true); look('saber', 'u142') }
const only = () => commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[FRI] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[FRI] as any).ground || []).filter((g: any) => g.src === 'own') }) })
const go = (unit: string) => { signInAs('saber'); expect(moveMan(RANGER, unit)).toMatchObject({ ok: true }) }
const AS = ['SYNC / Trip / bane']

it('he moves BEFORE the day is ever published: its first publish goes out without his row', () => {
  file(); only(); const before = now().rows
  go('u149'); const moved = now().rows
  sign(); commitSetDayApproved(FRI, true)
  say('first publish', before, moved, dayApproved(FRI), now())
  expect({ before, moved, published: dayApproved(FRI), out: now() }).toEqual({ before: AS, moved: [], published: true, out: { rows: [], list: [], issued: [] } })
})
it('published, he moves, 142 UNPUBLISHES the day and publishes it again: the day that goes out the second time has no row of his', () => {
  file(); only(); sign(); commitSetDayApproved(FRI, true); expect(now().issued).toEqual(AS)
  go('u149')
  const un = commitUnpublish(FRI); const pulled = { approved: dayApproved(FRI), ...now() }
  sign(); commitSetDayApproved(FRI, true)
  say('unpublish', un.ok, pulled, now())
  expect({ un: un.ok, pulled: [pulled.approved, pulled.rows], out: [dayApproved(FRI), now()] }).toEqual({ un: true, pulled: [false, []], out: [true, { rows: [], list: [], issued: [] }] })
})
it('the move saved WITH 149’S WEEK ON SCREEN: his meeting lands on 149’s Friday at once, and 142’s week, opened afterwards, has let it go', () => {
  file(); only(); sign(); commitSetDayApproved(FRI, true)
  look('saber', 'u149'); const before149 = now().rows
  expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true }); const in149 = now().rows   // (Saber is signed in and 149 is on screen: signing in again would bring his own squadron's week back)
  look('hunter', 'u142'); const in142 = now()
  say('149 on screen', before149, in149, in142)
  expect({ before149, in149, in142 }).toEqual({ before149: [], in149: AS, in142: { rows: [], list: ['Ranger · Sync | moved off this day'], issued: AS } })
})
it('THE SAME FROM THE OTHER SIDE: 149 publishes its Friday with his meeting, then he goes back to 142 — 149’s working day lets it go at once, 149’s list says it moved off, 149’s amendment takes it off', () => {
  file(); go('u149')
  look('kestrel', 'u149'); only(); sign('kes9', 'kes9', 'kes9'); commitSetDayApproved(FRI, true)
  const pub = { approved: dayApproved(FRI), ...now() }
  go('u142'); look('kestrel', 'u149'); const moved = now()
  sign('kes9', 'kes9', 'kes9'); const al = commitPublishALDay(FRI)
  say('other side', pub, moved, al.ok, now())
  expect({ pub, moved, al: al.ok, out: now() }).toEqual({ pub: { approved: true, rows: AS, list: [], issued: AS }, moved: { rows: [], list: ['Ranger · Sync | moved off this day'], issued: AS }, al: true, out: { rows: [], list: [], issued: [] } })
})
it('SEAT O’S P 3 WITH A REAL EDIT (its own "test.edit" was a command type nobody registered, so it was refused and never edited): he moves, 142 really edits that Friday, he comes back — what 142 has of the meeting', () => {
  file(); only(); sign(); commitSetDayApproved(FRI, true)
  go('u149'); look('saber', 'u142')
  const e: any = commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[FRI] as any).ground = [...((DAYS[FRI] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: 'prowler', more: [], rmks: '' }] })
  const edited = now()
  go('u142'); const back = now()
  look('kestrel', 'u149'); look('saber', 'u142'); const reloaded = now()
  say('P3 real edit', e.ok, edited, back, reloaded)
  expect({ ok: e.ok, back: back.rows, reloaded: reloaded.rows }).toEqual({ ok: true, back: AS, reloaded: AS })
})
```

### Design 8: e8-rule

```ts
// @vitest-environment jsdom
/* DESIGN 8 (chat 570) — THE STANDING CHECK ITSELF, tried on the two orders design 7's draft was blind to (the plan reads' O 6 (c),
   F 3). Each test lets the rule look and then reads what it found: nothing, with the cure. On the app as it stands the same
   presses must be FOUND (this file run in zz-scratch-design8/ fails there, each find printed). */
import { afterEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayApproved, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commitInput, draftOf } from '../ui/inputedit'
import { commitPublishALDay, SCHED_TYPES, commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'
import { interferenceExpected, ruleCost, takeInterference, useRule } from './rule14'

withThird(); useRule()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', OSPREY = 'osp9', MON = 0, FRI = 4
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const sign = () => { const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const start = () => {
  signInAs('saber'); enterSquadron('u142')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }] } as any) })).toBe(true)
  look('saber', 'u142'); sign(); commitSetDayApproved(FRI, true); expect(dayApproved(FRI)).toBe(true)
  signInAs('saber'); expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  look('hunter', 'u142')
  commitSchedVoid(SCHED_TYPES.mutate, () => { /* 142 presses something that changes nothing: the rule has looked at 142 after the move */ })
  signInAs('kestrel'); enterSquadron('u149')
  expect(commitInput(own(), { ...draftOf(own()), title: 'Board of inquiry', remarks: 'Knee' } as any, [RANGER, OSPREY])).toBe(true)
}
it('149 types, then 142’s FIRST press is its own edit of ANOTHER day (Monday): nothing of 142’s Friday may have moved', () => {
  interferenceExpected(); start()
  look('hunter', 'u142')
  commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[MON] as any).ground = [...((DAYS[MON] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] })
  const found = takeInterference()
  console.log('[e8-rule] first press an edit:', JSON.stringify(found), JSON.stringify(ruleCost()))
  expect(found).toEqual([])
})
it('149 types, then 142 signs and publishes its amendment of that Friday (seat D’s own order): the publish excuses the list and the published rows, never a working row re-made from 149’s words', () => {
  interferenceExpected(); start()
  look('saber', 'u142'); sign(); commitPublishALDay(FRI)
  const found = takeInterference()
  console.log('[e8-rule] sign and publish:', JSON.stringify(found), JSON.stringify(ruleCost()))
  expect(found).toEqual([])
})
```

### The read: r1

```ts
// @vitest-environment jsdom
/* READ OF DESIGN 8 — R1: who counts as "moved", hand-over by an edit, his deletion after the move. Never the designer's file. */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { dayApproved, dayCurVer, daySnapOf, setSign, signOf, signShown } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'

withThird()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', OSPREY = 'osp9', GROUND = 'spanner', FRI = 4
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-R8/log.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const sign = () => { const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const four = () => { setSign(FRI, 'cur', 'ignite'); setSign(FRI, 'sked', 'stiff'); setSign(FRI, 'plan', 'stiff'); setSign(FRI, 'appr', 'pump'); return Object.values(signShown(FRI) as any).filter(Boolean).length }
const names = () => Object.values(signShown(FRI) as any).filter(Boolean).length
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ')
const now = () => {
  const box = document.createElement('div'); box.innerHTML = pendListHTML(FRI)
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  const list = [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
  const snap: any = daySnapOf(FRI, dayCurVer(FRI))
  return { rows: ((DAYS[FRI] as any).ground || []).filter((g: any) => g.src === 'own').map(row), list, issued: ((snap && snap.d.ground) || []).filter((g: any) => g.src === 'own').map(row) }
}
const file = (x: object = {}) => { signInAs('saber'); enterSquadron('u142'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }], ...x } as any) })).toBe(true) }
const published = () => {
  look('saber', 'u142')
  commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[FRI] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[FRI] as any).ground || []).filter((g: any) => g.src === 'own') }) })
  sign(); commitSetDayApproved(FRI, true); expect(dayApproved(FRI), 'the premise: published').toBe(true); return now()
}
const go = (unit: string, ...men: string[]) => { signInAs('saber'); for (const m of men) expect(moveMan(m, unit)).toMatchObject({ ok: true }); look('hunter', 'u142') }
const in142 = (fn: () => void) => { look('saber', 'u142'); fn(); look('hunter', 'u142') }
const in149 = (fn: () => void) => { signInAs('kestrel'); enterSquadron('u149'); fn(); look('hunter', 'u142') }
const retitle = (men: string[], x: object = {}) => in149(() => { expect(commitInput(own(), { ...draftOf(own()), title: 'Secret', remarks: 'Knee', ...x } as any, men), 'the premise: 149’s admin may change it').toBe(true) })

it('G1 a GROUND-CREW man of 142 (Cotter) alone in the meeting moves: 142 reads "moved off this day" and 149’s re-title and delete move nothing', () => {
  expect((PEOPLE as any)[GROUND].pers).toBe(true)
  file({ people: [{ p: GROUND }] }); const as = published()
  const snap: any = daySnapOf(FRI, dayCurVer(FRI))
  go('u149', GROUND); const moved = now()
  retitle([GROUND]); const typed = now()
  in149(() => { removeInput(own()) }); expect(own()).toBeUndefined(); const deleted = now()
  say('G1', { inRos: snap.ros.includes(GROUND), rangerInRos: snap.ros.includes(RANGER) }, as, moved, typed, deleted)
  expect({ typed, deleted }).toEqual({ typed: moved, deleted: moved })
})
it('G2 the same, 142 signs after the move: 149’s delete leaves the line and the four names', () => {
  file({ people: [{ p: GROUND }], type: 'LL', title: undefined, remarks: '' }); published()
  go('u149', GROUND); in142(() => { expect(four()).toBe(4) }); const moved = [now().list, names()]
  in149(() => { removeInput(own()) }); const deleted = [now().list, names()]
  say('G2', moved, deleted)
  expect(deleted).toEqual(moved)
})
it('H1 HAND-OVER BY AN EDIT, no move at all: 142’s meeting of Hunter and 149’s Osprey went out; 142 takes Hunter out, so it is 149’s from then on; 149 re-titles it, re-dates it, deletes it', () => {
  file({ people: [{ p: MATE }, { p: OSPREY }] }); const as = published()
  in142(() => { expect(commitInput(own(), draftOf(own()) as any, [OSPREY])).toBe(true) })
  const out = now()
  in142(() => { four() }); const signed = names()
  retitle([OSPREY]); const typed = [now(), names()]
  in149(() => { writeInputs(() => { own().date = 'Jul 24' }) }); const redated = [now(), names()]
  in149(() => { removeInput(own()) }); expect(own()).toBeUndefined(); const deleted = [now(), names()]
  say('H1', as, out, signed, typed, redated, deleted)
  expect({ typed, redated, deleted }).toEqual({ typed: [out, signed], redated: [out, signed], deleted: [out, signed] })
})
it('H2 the same with 142’s amendment pressed after 149 typed: nothing of 149’s in what 142 publishes', () => {
  file({ people: [{ p: MATE }, { p: OSPREY }] }); published()
  in142(() => { commitInput(own(), draftOf(own()) as any, [OSPREY]) })
  retitle([OSPREY])
  in142(() => { sign(); commitPublishALDay(FRI) })
  const a = now(); const snap: any = daySnapOf(FRI, dayCurVer(FRI))
  say('H2', a, !!snap.inp.own)
  expect(JSON.stringify([a, snap])).not.toMatch(/Secret|Knee/i)
})
```

### The read: r2

```ts
// @vitest-environment jsdom
/* READ OF DESIGN 8 — R2: deletion after the move, Undo and Redo of a schedule edit beside a move, refused moves, two weeks, a sign
   between the move and his return, home rows changed outside every command. */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, on, signInAs, withThird, mem, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayApproved, dayCurVer, daySnapOf, setSign, signOf, signShown } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commandStream } from '../command'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved, commitPublishALDay, schedBaselineClean } from '../state/sched-commit'
import { enterSquadron, loadWeek, writeInputs } from '../state/store'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { unitsLoad } from '../state/units'
import { globalRedo, globalUndo } from '../undo'

withThird()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', FRI = 4, MON = 0
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-R8/log.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const sign = (di = FRI) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const four = () => { setSign(FRI, 'cur', 'ignite'); setSign(FRI, 'sked', 'stiff'); setSign(FRI, 'plan', 'stiff'); setSign(FRI, 'appr', 'pump') }
const names = () => Object.values(signShown(FRI) as any).filter(Boolean).length
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ')
const rowsOf = (di = FRI) => ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own' || g.prog === 'BRIEF').map(row)
const now = (di = FRI) => {
  const box = document.createElement('div'); box.innerHTML = dayApproved(di) ? pendListHTML(di) : ''
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  const list = [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
  const snap: any = dayApproved(di) ? daySnapOf(di, dayCurVer(di)) : null
  return { rows: rowsOf(di), list, issued: ((snap && snap.d.ground) || []).filter((g: any) => g.src === 'own').map(row) }
}
const file = (x: object = {}) => { signInAs('saber'); enterSquadron('u142'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }], ...x } as any) })).toBe(true); look('saber', 'u142') }
const only = (di = FRI) => commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[di] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own') }) })
const publish = (di = FRI) => { only(di); sign(di); commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true) }
const move = (unit: string) => expect(moveMan(RANGER, unit)).toMatchObject({ ok: true })
const brief = (di = FRI): any => commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[di] as any).ground = [...((DAYS[di] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] })
const res = (r: any) => [r.ok, r.reason ?? '']

it.each(['archive', 'delete'])('D1 he moves to 149 and is then taken off the roster there (%s): 142’s line and its four names', how => {
  file(); publish(); move('u149'); four(); const moved = [now(), names()]
  signInAs('kestrel'); enterSquadron('u149'); on(16)
  const r: any = how === 'archive' ? archivePerson(RANGER) : deletePerson(RANGER)
  look('hunter', 'u142')
  const after = [now(), names()]
  say('D1', how, r, moved, after)
  expect(after).toEqual(moved)
})
it('U1 REDO beside a move, one sitting: Saber adds BRIEF to Friday, takes it back, moves Ranger, presses Redo', () => {
  file(); publish()
  expect(brief().ok).toBe(true); const u = globalUndo(); const undone = now()
  move('u149'); const moved = now()
  const r = globalRedo(), r2 = globalRedo()
  say('U1', res(u), undone, moved, res(r), res(r2), now())
  expect([r.ok, now().rows]).toEqual([true, ['BRIEF /  / prowler']])
})
it('U2 UNDO of his own Friday edit once the move’s day has begun (the move itself can no longer be undone), then of an older edit of Monday', () => {
  file(); publish()
  expect(brief(MON).ok).toBe(true); expect(brief().ok).toBe(true); move('u149')
  on(16, 0, 5)
  const a = [globalUndo(), globalUndo(), globalUndo(), globalUndo()].map(res)
  say('U2', a, now(), rowsOf(MON))
  expect([now().rows, rowsOf(MON)]).toEqual([[], []])
})
it('U3 UNDO of an amendment made before the move, the move’s day begun', () => {
  file(); publish(); expect(brief().ok).toBe(true); sign(); expect(commitPublishALDay(FRI).ok).toBe(true); move('u149')
  on(16, 0, 5)
  const a = [globalUndo(), globalUndo(), globalUndo()].map(res)
  say('U3', a, now())
  expect(a.some(x => x[0])).toBe(true)
})
it('S1 the move, 142 only SIGNS that Friday again (no edit), then the move is taken back: his row', () => {
  file(); publish(); move('u149')
  four(); expect(names()).toBe(4)
  move('u142'); const back = now()
  say('S1', back)
  expect(back).toEqual({ rows: ['SYNC / Trip / bane'], list: [], issued: ['SYNC / Trip / bane'] })
})
it('S2 the move, then an edit of ANOTHER day (Monday), then the move is taken back: his row', () => {
  file(); publish(); move('u149'); expect(brief(MON).ok).toBe(true)
  move('u142'); say('S2', now()); expect(now().rows).toEqual(['SYNC / Trip / bane'])
})
it('W1 TWO WEEKS: published Friday 24 Jul; the move saved with the week of 13 Jul on screen; then the week of 20 Jul opened, left, opened again', () => {
  file({ date: 'Jul 24' }); loadWeek('20/07/2026'); publish()
  loadWeek('13/07/2026'); move('u149'); const clean = schedBaselineClean()
  loadWeek('20/07/2026'); const a = now(); loadWeek('13/07/2026'); loadWeek('20/07/2026'); const b = now()
  move('u142'); const c = now(); loadWeek('13/07/2026'); loadWeek('20/07/2026'); const d = now()
  say('W1', clean, a, b, c, d)
  expect([clean, a.rows, a.list.length, b, c.rows, d.rows]).toEqual([true, [], 1, a, ['SYNC / Trip / bane'], ['SYNC / Trip / bane']])
})
it('C1 a REFUSED move (a member presses it): the row stays, the baseline is clean, nothing reaches the stream', () => {
  file(); publish(); look('ranger', 'u142'); const n = commandStream().length
  const r = moveMan(MATE, 'u149'); say('C1', r, now(), schedBaselineClean())
  expect([(r as any).ok, now().rows, schedBaselineClean(), commandStream().length]).toEqual([false, ['SYNC / Trip / bane'], true, n])
})
it('C2 the pass is nobody’s change: a member’s own filing straight after the move writes no day of 142', () => {
  file(); publish(); move('u149'); signInAs('hunter'); enterSquadron('u142')
  const n = commandStream().length
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'h1', type: 'LL', date: 'Jul 16', people: [{ p: MATE }] } as any) })).toBe(true)
  const keys = commandStream().slice(n).flatMap(e => e.changes.map(c => c.collection + '/' + c.id))
  say('C2', keys); expect(keys.filter(k => /^(days|sched)/.test(k))).toEqual([])
})
it('P1 HOME ROWS CHANGED OUTSIDE EVERY COMMAND (the stored rows re-read), then the amendment: his row is not frozen', () => {
  file(); publish(); move('u149')
  const keep = Object.fromEntries(Object.entries(mem).filter(([k]) => k.includes('home:')))
  move('u142'); expect(now().rows).toEqual(['SYNC / Trip / bane'])
  brief(FRI); const before = now().rows
  for (const k of Object.keys(mem)) if (k.includes('home:')) delete mem[k]
  Object.assign(mem, keep); unitsLoad(); sign(); const r = commitPublishALDay(FRI)
  say('P1', Object.keys(keep), before, r.ok, now())
  expect(now().issued).toEqual([])
})
```

### The read: r3

```ts
// @vitest-environment jsdom
/* READ OF DESIGN 8 — R3: a saved plan beside a move; every surface of 142's Friday searched for 149's words; a several-day input. */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad, weekDates } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { dayApproved, dayCurVer, daySnapOf, setSign, signOf, signShown } from '../engine/publish'
import { dayDrafts, draftDup, curDraftId } from '../engine/drafts'
import { stashClear } from '../engine/weekstash'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { commitInput, draftOf } from '../ui/inputedit'
import { switchDraft, boardHTML } from '../ui/board'
import { dayHTML, viewDayHTML, dayInfoHTML, dayWarnHTML } from '../ui/html'
import { linesFor } from '../ui/changesmodel'
import * as view from '../state/view'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'

withThird()
const EM = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EM })
const RANGER = 'bane', MATE = 'prowler', OSPREY = 'osp9', FRI = 4, WED = 2
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-R8/log.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const sign = (di = FRI) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ') + (g.kept ? ' (dead)' : '')
const rows = (di = FRI) => ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own' || g.prog === 'BRIEF').map(row)
const list = (di = FRI) => {
  const box = document.createElement('div'); box.innerHTML = dayApproved(di) ? pendListHTML(di) : ''
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  return [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
}
const file = (x: object = {}) => { signInAs('saber'); enterSquadron('u142'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }], ...x } as any) })).toBe(true); look('saber', 'u142') }
const only = (di = FRI) => commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[di] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own') }) })
const publish = (di = FRI) => { only(di); sign(di); commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true) }
const move = (unit: string) => { expect(moveMan(RANGER, unit)).toMatchObject({ ok: true }) }
const toasts = () => (HOOKS.toast as any).mock.calls.map((c: any[]) => c[0])

it.each([['a day not published', false], ['a published day', true]])('PL A SAVED PLAN on %s: Plan A holds the meeting, Plan B is worked on; he moves; 142 switches back to Plan A', (_n, pub) => {
  file(); only()
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) })
  if (pub) { sign(); commitSetDayApproved(FRI, true) }
  const [a, b] = dayDrafts(FRI); expect(curDraftId(FRI)).toBe(b.id)
  commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[FRI] as any).ground = [...((DAYS[FRI] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] })
  move('u149')
  HOOKS.editMode = () => true
  const before = [curDraftId(FRI) === b.id, rows()]; (HOOKS.toast as any).mockClear()
  switchDraft(FRI, a.id)
  const after = [curDraftId(FRI) === a.id, rows()]
  say('PL', pub, before, after, toasts())
  expect(curDraftId(FRI), '142 can still open its own Plan A').toBe(a.id)
})
const TOKENS = /Secret|Knee|Blimey/i
const surfaces = (di = FRI): Record<string, boolean> => {
  const out: Record<string, boolean> = {}
  const put = (k: string, f: () => unknown) => { let s = ''; try { s = String(typeof f === 'function' ? JSON.stringify(f()) : '') } catch (e) { s = 'ERR ' + (e as Error).message; say('surface err', k, s) } out[k] = TOKENS.test(s) }
  view.setPage('editsched'); put('edit week', () => dayHTML(di, true)); put('board', () => boardHTML(di)); put('day panel', () => dayInfoHTML(di)); put('warnings', () => dayWarnHTML(di)); put('to go out', () => pendListHTML(di))
  view.setPage('viewsched'); put('view week', () => viewDayHTML(di)); put('day panel view', () => dayInfoHTML(di))
  put('changes', () => linesFor([weekDates()[di]!].filter(Boolean)))
  put('snap', () => daySnapOf(di, dayCurVer(di)))
  return out
}
it.each([['Meeting', {}], ['LL', { type: 'LL', title: undefined }], ['Duty timed', { type: 'Duty', allday: false, s: 480, e: 1020 }]])('SF every surface of 142’s Friday after 149 re-titled and re-remarked it (%s), before and after 142’s amendment', (_n, x) => {
  file(x); publish(); move('u149')
  signInAs('kestrel'); enterSquadron('u149')
  expect(commitInput(own(), { ...draftOf(own()), title: 'Secret', remarks: 'Knee Blimey' } as any, [RANGER, OSPREY])).toBe(true)
  look('hunter', 'u142'); const a = surfaces()
  look('saber', 'u142'); sign(); commitPublishALDay(FRI); look('hunter', 'u142'); const b = surfaces()
  say('SF', _n, a, b)
  expect(Object.values(a).concat(Object.values(b)).some(Boolean)).toBe(false)
})
it('MD A MEETING OF WED 15 TO FRI 17, both days published by 142, he moves from Thu 16: Friday says it moved off, Wednesday keeps its row; who may change it, and what 142’s two days then say', () => {
  file({ endDate: 'Jul 17', date: 'Jul 15' }); publish(WED); publish(FRI)
  const as = [rows(WED), rows(FRI), list(WED), list(FRI)]
  move('u149'); look('hunter', 'u142')
  const moved = [rows(WED), rows(FRI), list(WED), list(FRI)]
  signInAs('kestrel'); enterSquadron('u149')
  const may = commitInput(own(), { ...draftOf(own()), title: 'Secret' } as any, [RANGER]); look('hunter', 'u142')
  const typed = [rows(WED), rows(FRI), list(WED), list(FRI)]
  say('MD', as, moved, may, typed)
  expect([typed[1], typed[3]]).toEqual([moved[1], moved[3]])
})
it('SG the hand-over by an edit, then 149 deletes AFTER 142 signed: is the day still signed, and does the amendment still go', () => {
  file({ people: [{ p: MATE }, { p: OSPREY }] }); publish()
  expect(commitInput(own(), draftOf(own()) as any, [OSPREY])).toBe(true)
  setSign(FRI, 'cur', 'ignite'); setSign(FRI, 'sked', 'stiff'); setSign(FRI, 'plan', 'stiff'); setSign(FRI, 'appr', 'pump')
  const l1 = list()
  signInAs('kestrel'); enterSquadron('u149'); expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(own()), 1) })).toBe(true)
  look('hunter', 'u142'); say('SG', l1, list(), signShown(FRI))
  expect(Object.values(signShown(FRI) as any).filter(Boolean).length).toBe(4)
})
```

### The read: r4

```ts
// @vitest-environment jsdom
/* READ OF DESIGN 8 — R4: THE STANDING CHECK. False alarms on correct work through the app's own doors, and does it find the
   hand-over's fault. Each test reads what the rule found (interferenceExpected), so a find is printed and judged here. */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, on, signInAs, pastMidnight, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayApproved, signOf } from '../engine/publish'
import { unacceptInput } from '../engine/slots'
import { stashClear } from '../engine/weekstash'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { afterSchedMutate, enterSquadron, writeInputs, writeInputsBatchProjection } from '../state/store'
import { postOut } from '../leavewar/sync'
import { interferenceExpected, lookNow, takeInterference, useRule } from './rule14'

withThird(); useRule()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', OSPREY = 'osp9', FRI = 4
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-R8/log.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const start = (people: any[], pub = true) => {
  interferenceExpected(); signInAs('saber'); enterSquadron('u142')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people } as any) })).toBe(true)
  look('saber', 'u142')
  if (pub) { const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump'; commitSetDayApproved(FRI, true); expect(dayApproved(FRI)).toBe(true) }
  commitSchedVoid(SCHED_TYPES.mutate, () => { /* nothing: the rule has looked */ })
  const f = takeInterference(); say('R4 set-up finds', f)
}
it.each([true, false])('F1 the board’s ✕ on 142’s own request row, exactly as ui/board.ts does it (the change first, then afterSchedMutate) — published %s', pub => {
  start([{ p: RANGER }], pub)
  expect(((DAYS[FRI] as any).ground || []).some((g: any) => g.src === 'own')).toBe(true)
  expect(unacceptInput(FRI, own())).toBeTruthy(); afterSchedMutate()
  lookNow(); const f = takeInterference(); say('F1', pub, f)
  expect(f).toEqual([])
})
it('F2 an input of 142’s own changed by the app itself (origin projection)', () => {
  start([{ p: RANGER }, { p: MATE }])
  writeInputsBatchProjection(() => { own().people = [{ p: RANGER }] })
  lookNow(); const f = takeInterference(); say('F2', f)
  expect(f).toEqual([])
})
it('F3 the same through a real door: 142’s man posted out from Fri 17 Jul, his posting run by the app past midnight', () => {
  start([{ p: RANGER }, { p: MATE }])
  signInAs('saber'); const r = postOut(RANGER, '2026-07-16', 'delete')
  on(15, 23, 59); pastMidnight()
  look('saber', 'u142'); commitSchedVoid(SCHED_TYPES.mutate, () => {}); lookNow()
  const f = takeInterference(); say('F3', r, own() && own().people, f)
  expect(f).toEqual([])
})
it('H the hand-over by an edit, then 149 deletes the meeting: does the rule find the line that 149 moved', () => {
  start([{ p: MATE }, { p: OSPREY }])
  expect(commitInput(own(), draftOf(own()) as any, [OSPREY])).toBe(true); lookNow(); takeInterference()
  signInAs('kestrel'); enterSquadron('u149'); removeInput(own()); look('hunter', 'u142'); lookNow()
  const f = takeInterference(); say('H rule', f); expect(f.length, 'found').toBe(1)
})
it('G the ground-crew man moves, then 149 deletes: does the rule find it', () => {
  start([{ p: 'spanner' }])
  signInAs('saber'); expect(moveMan('spanner', 'u149')).toMatchObject({ ok: true }); look('hunter', 'u142'); lookNow(); takeInterference()
  signInAs('kestrel'); enterSquadron('u149'); removeInput(own()); look('hunter', 'u142'); lookNow()
  const f = takeInterference(); say('G rule', f); expect(f.length, 'found').toBe(1)
})
```

### The read: r5

```ts
// @vitest-environment jsdom
/* READ OF DESIGN 8 — R5: the mover who joined after the day went out; a several-day input filed after it; his CAT changed by 149;
   a refused move; home rows changed outside every command. */
import { appendFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, mem, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { dayApproved, dayCurVer, daySnapOf, setSign, signOf, signShown } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commandStream } from '../command'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { commitPeopleEdit } from '../state/people-settings-commit'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved, commitPublishALDay, schedBaselineClean } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'
import { unitsLoad } from '../state/units'
import { weekStale } from '../state/holderbase'

withThird()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', OSPREY = 'osp9', FRI = 4
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-R8/log.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const sign = (di = FRI) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const four = () => { setSign(FRI, 'cur', 'ignite'); setSign(FRI, 'sked', 'stiff'); setSign(FRI, 'plan', 'stiff'); setSign(FRI, 'appr', 'pump') }
const names = () => Object.values(signShown(FRI) as any).filter(Boolean).length
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ')
const now = (di = FRI) => {
  const box = document.createElement('div'); box.innerHTML = dayApproved(di) ? pendListHTML(di) : ''
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  const list = [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
  const snap: any = dayApproved(di) ? daySnapOf(di, dayCurVer(di)) : null
  return { rows: ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own' || g.prog === 'BRIEF').map(row), list, issued: ((snap && snap.d.ground) || []).filter((g: any) => g.src === 'own').map(row) }
}
const add = (x: object) => expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }], ...x } as any) })).toBe(true)
const file = (x: object = {}) => { signInAs('saber'); enterSquadron('u142'); add(x); look('saber', 'u142') }
const only = (di = FRI) => commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[di] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own') }) })
const publish = (di = FRI) => { only(di); sign(di); commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true) }
const move = (unit: string) => { signInAs('saber'); expect(moveMan(RANGER, unit)).toMatchObject({ ok: true }) }
const brief = (): any => commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[FRI] as any).ground = [...((DAYS[FRI] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] })

it('J1 the meeting went out with Hunter alone; 142 adds Ranger, then takes Hunter out; Ranger moves; 149 re-titles and deletes: 142’s line', () => {
  file({ people: [{ p: MATE }] }); publish()
  expect(commitInput(own(), draftOf(own()) as any, [MATE, RANGER])).toBe(true); expect(commitInput(own(), draftOf(own()) as any, [RANGER])).toBe(true)
  const before = now(); move('u149'); look('hunter', 'u142'); const moved = now()
  signInAs('kestrel'); enterSquadron('u149'); expect(commitInput(own(), { ...draftOf(own()), title: 'Secret' } as any, [RANGER])).toBe(true); look('hunter', 'u142'); const typed = now()
  signInAs('kestrel'); enterSquadron('u149'); removeInput(own()); look('hunter', 'u142'); const deleted = now()
  say('J1', before, moved, typed, deleted)
  expect({ typed, deleted }).toEqual({ typed: moved, deleted: moved })
})
it.each(['', 'g', 'u'])('K1 Friday published; a meeting of Wed 15 to Fri 17 filed since (filing "%s"); he moves from Thu; 149 re-titles it: 142’s FRIDAY list', acc => {
  signInAs('saber'); enterSquadron('u142'); look('saber', 'u142'); publish()
  add({ date: 'Jul 15', endDate: 'Jul 17', ...(acc ? { acc } : {}) }); look('saber', 'u142')
  const before = now(); move('u149'); look('hunter', 'u142'); const moved = now()
  signInAs('kestrel'); enterSquadron('u149'); const may = commitInput(own(), { ...draftOf(own()), title: 'Secret' } as any, [RANGER]); look('hunter', 'u142')
  say('K1', acc, before, moved, may, now())
  expect(now()).toEqual(moved)
})
it('Q1 he moves; 142 signs; 149’s admin changes his CAT: 142’s Friday list and four names', () => {
  file(); publish(); move('u149'); look('saber', 'u142'); four(); const moved = [now().list, names()]
  signInAs('kestrel'); enterSquadron('u149')
  const r: any = commitPeopleEdit(() => { const p = (PEOPLE as any)[RANGER]; p.q = p.q === 'A' ? 'B' : 'A' }, { id: RANGER })
  look('hunter', 'u142'); const after = [now().list, names()]
  say('Q1', r.ok, r.message ?? '', moved, after)
  expect([r.ok, after]).toEqual([true, moved])
})
it('C1 a REFUSED move (a member presses it): the row stays, the baseline is clean, nothing reaches the stream', () => {
  file(); publish(); look('ranger', 'u142'); const before = now(); const n = commandStream().length
  const r = moveMan(MATE, 'u149')
  say('C1', r, before, now(), schedBaselineClean())
  expect([(r as any).ok, now(), schedBaselineClean(), commandStream().length]).toEqual([false, before, true, n])
})
it('P1 HOME ROWS CHANGED OUTSIDE EVERY COMMAND (the stored rows re-read), then the amendment: his row is not frozen', () => {
  file(); publish(); brief(); expect(now().rows.length).toBe(2)
  move('u149'); const keep = Object.fromEntries(Object.entries(mem).filter(([k]) => k.includes('home:')))
  move('u142'); look('saber', 'u142'); const back = now()
  for (const k of Object.keys(mem)) if (k.includes('home:')) delete mem[k]
  Object.assign(mem, keep); unitsLoad(); const stale = weekStale(), still = now().rows
  sign(); const r: any = commitPublishALDay(FRI)
  say('P1', Object.keys(keep), back, { stale, still }, r.ok, r.message ?? '', now())
  expect([stale, r.ok, now().issued, now().list]).toEqual([true, true, [], []])
})
```

### The read: r6

```ts
// @vitest-environment jsdom
/* READ OF DESIGN 8 — R6: one sitting, everything undone in order: the move by mistake, one press on that Friday, Undo, Undo. */
import { appendFileSync } from 'node:fs'
import { afterEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayApproved, dayCurVer, daySnapOf, setSign, signOf, signShown } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'
import { globalUndo } from '../undo'

withThird()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', FRI = 4
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-R8/log.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ')
const names = () => Object.values(signShown(FRI) as any).filter(Boolean).length
const now = () => {
  const box = document.createElement('div'); box.innerHTML = dayApproved(FRI) ? pendListHTML(FRI) : ''
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  const list = [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
  const snap: any = daySnapOf(FRI, dayCurVer(FRI))
  return { rows: ((DAYS[FRI] as any).ground || []).filter((g: any) => g.src === 'own' || g.prog === 'BRIEF').map(row), list, issued: ((snap && snap.d.ground) || []).filter((g: any) => g.src === 'own').map(row) }
}
const press: Record<string, () => any> = {
  'nothing': () => ({ ok: true }),
  'a sign-off': () => commitSchedVoid(SCHED_TYPES.sign, () => { setSign(FRI, 'cur', 'ignite') }),
  'an item added': () => commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[FRI] as any).ground = [...((DAYS[FRI] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] }),
}
it.each(Object.keys(press))('Saber moves Ranger by mistake, presses %s on that Friday, then Undo until the move is taken back: Friday as published', what => {
  signInAs('saber'); enterSquadron('u142')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }] } as any) })).toBe(true)
  commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[FRI] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[FRI] as any).ground || []).filter((g: any) => g.src === 'own') }) })
  const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump'
  commitSetDayApproved(FRI, true); const as = now()
  expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  expect(press[what]!().ok).toBe(true)
  const u = [globalUndo()]; if (what !== 'nothing') u.push(globalUndo())
  const back = now()
  say('R6', what, u.map(x => [x.ok, (x as any).entry?.type ?? x.reason]), as, back, names())
  expect(u.every(x => x.ok)).toBe(true)
  expect(back).toEqual(as)
})
```

### The read: r7

```ts
// @vitest-environment jsdom
/* READ OF DESIGN 8 — R5: the mover who joined after the day went out; a several-day input filed after it; his CAT changed by 149;
   a refused move; home rows changed outside every command. */
import { appendFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { moveMan, on, signInAs, withThird, mem, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { dayApproved, dayCurVer, daySnapOf, setSign, signOf, signShown } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commandStream } from '../command'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { commitPeopleEdit } from '../state/people-settings-commit'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved, commitPublishALDay, schedBaselineClean } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'
import { unitsLoad } from '../state/units'
import { weekStale } from '../state/holderbase'

withThird()
afterEach(() => { stashClear() })
const RANGER = 'bane', MATE = 'prowler', OSPREY = 'osp9', FRI = 4
const say = (...x: unknown[]) => appendFileSync('src/zz-scratch-R8/log.txt', x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' | ') + '\n')
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const sign = (di = FRI) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const four = () => { setSign(FRI, 'cur', 'ignite'); setSign(FRI, 'sked', 'stiff'); setSign(FRI, 'plan', 'stiff'); setSign(FRI, 'appr', 'pump') }
const names = () => Object.values(signShown(FRI) as any).filter(Boolean).length
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ')
const now = (di = FRI) => {
  const box = document.createElement('div'); box.innerHTML = dayApproved(di) ? pendListHTML(di) : ''
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  const list = [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
  const snap: any = dayApproved(di) ? daySnapOf(di, dayCurVer(di)) : null
  return { rows: ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own' || g.prog === 'BRIEF').map(row), list, issued: ((snap && snap.d.ground) || []).filter((g: any) => g.src === 'own').map(row) }
}
const add = (x: object) => expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: RANGER }], ...x } as any) })).toBe(true)
const file = (x: object = {}) => { signInAs('saber'); enterSquadron('u142'); add(x); look('saber', 'u142') }
const only = (di = FRI) => commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(DAYS[di] as any, { waves: [], dutywaves: [], sims: {}, allhands: [], ground: ((DAYS[di] as any).ground || []).filter((g: any) => g.src === 'own') }) })
const publish = (di = FRI) => { only(di); sign(di); commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true) }
const move = (unit: string) => { signInAs('saber'); expect(moveMan(RANGER, unit)).toMatchObject({ ok: true }) }
const brief = (): any => commitSchedVoid(SCHED_TYPES.mutate, () => { (DAYS[FRI] as any).ground = [...((DAYS[FRI] as any).ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: MATE, more: [], rmks: '' }] })

it('Q1 he moves; 142 signs; 149’s admin changes his CAT: 142’s Friday list and four names', () => {
  file(); publish(); move('u149'); look('saber', 'u142'); four(); const moved = [now().list, names()]
  on(16); signInAs('kestrel'); enterSquadron('u149')
  const r: any = commitPeopleEdit(() => { const p = (PEOPLE as any)[RANGER]; p.q = p.q === 'A' ? 'B' : 'A' }, { id: RANGER })
  look('hunter', 'u142'); const after = [now().list, names()]
  say('Q1', r.ok, r.message ?? '', moved, after)
  expect([r.ok, after]).toEqual([true, moved])
})
```

### The standing check: rule14.ts

```ts
/* DESIGN 8 (chat 570) — THE STANDING CHECK'S NEW RULE, made right (design 7's draft: design7/rule14.ts; the plan reads' O 6, F 3).
   When built: the next free rule of testing/history-rule.ts after plan 6's two (14 and 15 are used: so 18), or a setup file of
   its own beside it, loaded into every test of both suites. (The file keeps the draft's name so design 7's cases load it.)

   18 nobody else's words   what a squadron reads of ONE input on ONE of its dates — its row on the working programme, its line
                            in "To go out", its row in the day as last published — changes only by a press that is that
                            squadron's business on that date (D2194, D4432).

   It never says what the squadron SHOULD read (that is the reader's rule, and a check that repeats the reader's rule passes
   whatever the reader gets wrong). It says only that what it reads may not MOVE without a cause, and names the causes from each
   command's own before and after. A cause excuses ONE DATE, or ONE MAN, never a week:
     · the input was written while it was that squadron's on that date, before or after the write — asked of the men NAMED in
       the two records by the roster's home rows of that date (never engine/inputs.ts inputOnDay, inputHere or dayInput):
       excuses that input, and any other naming one of those men, on that date;
     · a man's HOME row was written (a `settings` row `home:…` — a move, its Undo, a move back): excuses every input that names
       HIM, in every squadron, on every date. A `people` row written (a rename, a posting) excuses the inputs naming that man;
     · the squadron's own day was written (its `days`, `sched.book` or `sched.mutes` row): its working rows and its list, that
       date alone;
     · the squadron published, amended or unpublished that date (`sched.issuance`, `sched.retraction`): its list and its issued
       rows, that date alone — never a working row.
   Anything else that moves is another squadron's hand showing through.

   WHEN IT LOOKS: as every command of a person begins AND as it ends, for the squadron then in view, and once more when the test
   ends. Looking as a command BEGINS is what holds "149 typed, then 142's first press is its own edit": 142 is looked at before
   its own press is counted as a cause (the draft looked only at the end, and that press excused everything since its last
   look). A squadron come into view is therefore looked at before anything it does; one only looked at, with no press, is
   held by the look at the test's end (or lookNow). Keyed by DATE and squadron, so a change of the week on screen compares
   nothing it did not see before. */
import { appendFileSync } from 'node:fs'
import { afterAll, afterEach, beforeAll, beforeEach, expect } from 'vitest'

type Mods = {
  C: typeof import('../command'); K: typeof import('../command/commit'); D: typeof import('../engine/data'); I: typeof import('../engine/inputs')
  R: typeof import('../engine/roster'); P: typeof import('../engine/publish'); L: typeof import('../ui/pendlist'); U: typeof import('../engine/unitview')
  E: typeof import('../engine/editlog')
}
let X: Mods | null = null
const FINDS: string[] = []
/** what was found since the test began, handed over (for the tests that must see it fail) */
export const takeInterference = (): string[] => FINDS.splice(0)
let EXPECTED = false
/** a test that shows the fault on purpose says so, and reads the finds itself */
export const interferenceExpected = (): void => { EXPECTED = true }
/* its cost, measured: the looks made and the time they took (ruleCost; printed as each file ends) */
const COST = { looks: 0, ms: 0 }
export const ruleCost = (): { looks: number; ms: number } => ({ looks: COST.looks, ms: Math.round(COST.ms) })

type Ledger = { inputs: Set<string>; menDay: Set<string>; men: Set<string>; day: Set<string>; issue: Set<string> }
const fresh = (): Ledger => ({ inputs: new Set(), menDay: new Set(), men: new Set(), day: new Set(), issue: new Set() })
type Seen = { at: Map<string, string>; dates: Set<string>; men: Map<string, Set<string>> }
let SEEN = new Map<string, Seen>()                     // squadron → what it last read, by date | input | part
let SINCE = new Map<string, Ledger>()                  // squadron → the causes since it last looked
const ledger = (u: string) => { let l = SINCE.get(u); if (!l) SINCE.set(u, l = fresh()); return l }

const menOf = (m: Mods, rec: any): string[] => !rec ? [] : (Array.isArray(rec.people) ? rec.people.map((e: any) => e && e.p) : [rec.person])
  .filter((p: any) => p != null && p !== '' && !m.I.placeholderOf({ people: [{ p }] })).map(String)
/* is this record that squadron's on that date — by the men it names and the roster's home rows; nobody named: its stamp, else its filer's */
function theirs(m: Mods, rec: any, u: string, iso: string): boolean {
  const sp = rec && m.I.inputSpanIso(rec)
  if (!sp || iso < sp[0] || iso > sp[1]) return false
  const men = menOf(m, rec)
  if (men.length) return men.some(p => m.R.homeUnitOf(p, iso) === u)
  if (typeof rec.u === 'string' && rec.u) return rec.u === u
  const ph = (Array.isArray(rec.people) ? rec.people : []).find((e: any) => e && e.by != null && e.by !== '')
  return m.R.homeUnitOf(String((ph && ph.by) ?? rec.by ?? ''), iso) === u
}
const say = (v: unknown) => JSON.stringify(v)
/* what the squadron in view reads of each input on each date of the week on screen, and the men each input names there */
function look(m: Mods): Seen {
  const t0 = performance.now()
  const at = new Map<string, string>(), men = new Map<string, Set<string>>(), days = m.D.DAYS as any[], isos = m.E.weekDates() as string[]
  const dates = new Set<string>(isos.filter(Boolean))
  const names = (id: string, ps: any[]) => { let s = men.get(id); if (!s) men.set(id, s = new Set()); for (const p of ps) if (p != null && p !== '') s.add(String(p)) }
  for (const r of m.I.INPUTS as any[]) if (r && r.iid) names(String(r.iid), menOf(m, r))
  days.forEach((d: any, di: number) => {
    const iso = isos[di]; if (!d || !iso) return
    const rowOf = (g: any) => [g.prog, g.str, g.end, g.who, ...(g.more || []), g.rmks, g.kept ? 'kept' : '']
    const put = (id: string, part: string, v: unknown) => { const k = `${iso}|${id}|${part}`; at.set(k, (at.get(k) || '') + say(v)) }
    for (const g of (d.ground || [])) if (g && g.src) { put(String(g.src), 'W', rowOf(g)); names(String(g.src), [g.who, ...(g.more || [])]) }
    if (!m.P.dayApproved(di)) return
    const snap: any = m.P.daySnapOf(di, m.P.dayCurVer(di))
    for (const g of ((snap && snap.d && snap.d.ground) || [])) if (g && g.src) { put(String(g.src), 'I', rowOf(g)); names(String(g.src), [g.who, ...(g.more || [])]) }
    for (const id of Object.keys((snap && snap.inp) || {})) names(id, menOf(m, snap.inp[id]))
    for (const it of m.P.dayPendingItems(di)) {
      const id = m.P.inputIdOf(it); if (!id) continue
      const w: any = m.L.pendItemWords(di, it)
      put(id, 'L', [w.where, w.names || [], w.from, w.to, w.lead || [], (w.rows || []).map((r: any) => [r.where, r.from, r.to])])
    }
  })
  COST.looks++; COST.ms += performance.now() - t0
  return { at, dates, men }
}
const PART: Record<string, string> = { W: 'its row on the working programme', L: 'its line in "To go out"', I: 'its row as last published' }
function compare(m: Mods, why: string): void {
  const u = m.U.UNIT, now = look(m), was = SEEN.get(u), l = ledger(u)
  if (was) for (const k of new Set([...was.at.keys(), ...now.at.keys()])) {
    const a = was.at.get(k) || '', b = now.at.get(k) || ''
    if (a === b) continue
    const [iso, id, part] = k.split('|') as [string, string, string]
    if (!was.dates.has(iso) || !now.dates.has(iso)) continue            // a date one of the two looks never saw
    const who = [...(was.men.get(id) || []), ...(now.men.get(id) || [])]
    const ok = l.inputs.has(`${iso}|${id}`) || who.some(p => l.men.has(p) || l.menDay.has(`${iso}|${p}`))
      || (part !== 'I' && l.day.has(iso)) || (part !== 'W' && l.issue.has(iso))
    if (!ok) FINDS.push(`[rule 18] ${u}, ${iso}, input ${id}: ${PART[part]} changed by a press that was none of ${u}'s business that date (${why}) — ${a || 'nothing'} → ${b || 'nothing'}`)
  }
  SEEN.set(u, now); SINCE.set(u, fresh())
}
/* the causes one command is, for every squadron that has looked or will */
function causes(m: Mods, env: any): void {
  const units = new Set<string>([m.U.UNIT, ...SEEN.keys(), ...SINCE.keys()])
  const datesOf = (u: string): string[] => [...new Set([...(SEEN.get(u)?.dates || []), ...(m.E.weekDates() as string[]).filter(Boolean)])]
  for (const c of env.changes as any[]) {
    const id = String(c.id || '')
    if (c.collection === 'inputs') {
      for (const u of units) for (const iso of datesOf(u)) if (theirs(m, c.before, u, iso) || theirs(m, c.after, u, iso)) {
        ledger(u).inputs.add(`${iso}|${id}`)
        for (const p of [...menOf(m, c.before), ...menOf(m, c.after)]) ledger(u).menDay.add(`${iso}|${p}`)
      }
    } else if (c.collection === 'settings' && id.startsWith('home:')) {
      for (const p of [c.before && c.before.pid, c.after && c.after.pid]) if (p != null && p !== '') for (const u of units) ledger(u).men.add(String(p))
    } else if (c.collection === 'people') { for (const u of units) ledger(u).men.add(id) }
    else if (c.collection === 'days' || c.collection === 'sched.book' || c.collection === 'sched.mutes') {
      const h = id.indexOf('#'), a = id.indexOf('@'); if (h < 0 || a < 0) continue
      const iso = (m.E.weekDates(id.slice(a + 1, h)) as string[])[Number(id.slice(h + 1))]
      if (iso) ledger(id.slice(0, a)).day.add(iso)
    } else if (c.collection === 'sched.issuance' || c.collection === 'sched.retraction') {
      const a = id.indexOf('@'), x = /:(\d{4}-\d{2}-\d{2})#/.exec(id); if (a >= 0 && x) ledger(id.slice(0, a)).issue.add(x[1]!)
    }
  }
}

beforeAll(async () => {
  if (X) return
  const [C, K, D, I, R, P, L, U, E] = await Promise.all([import('../command'), import('../command/commit'), import('../engine/data'), import('../engine/inputs'),
    import('../engine/roster'), import('../engine/publish'), import('../ui/pendlist'), import('../engine/unitview'), import('../engine/editlog')])
  const m: Mods = X = { C, K, D, I, R, P, L, U, E }
  K.onPipelineBegin((env: any) => { compare(m, `seen as its next press began: ${env.type}`) }, ['user', 'restore'] as any)
  C.onCommit(env => {
    if (env.origin !== 'user' && env.origin !== 'restore') return
    causes(m, env)
    C.deferEffect(() => { C.deferEffect(() => compare(m, env.type)) })
  })
}, 60_000)
/* ITS TWO HOOKS SIT INSIDE THE WORLD'S OWN (found by running it: registered as this file loads, its reset ran BEFORE the test
   world was set up and its last look AFTER the world was torn down, so the set-up's own commands were held against the test
   before — "own … deleted", seen as inputs.write began). A test file calls useRule() AFTER its world's set-up call; when
   built, the world set-ups (test-support/msq-world.ts useMsqWorld and its kin) register these two as their own last lines. */
export function useRule(): void {
  beforeEach(() => { FINDS.length = 0; EXPECTED = false; SEEN = new Map(); SINCE = new Map() })
  afterEach(() => {
    if (X) compare(X, 'seen when the test ended')
    SEEN = new Map(); SINCE = new Map()
    if (QUIET) { for (const f of FINDS.splice(0)) note(`FOUND ${f}`); return }
    if (EXPECTED) return
    if (FINDS.length) { const all = FINDS.splice(0); throw new Error(all.slice(0, 6).join('\n')) }
  })
}
/* (scratch only, for the cost runs over real test files: look and count, and write what is found to the log, never fail) */
let QUIET = false
export const interferenceOff = (): void => { QUIET = true }
const note = (s: string): void => { try { appendFileSync('src/zz-scratch-design8/log-cost.txt', `${String(expect.getState().testPath || '').split(/[\\/]/).pop()} ${s}\n`) } catch { /* a log, nothing more */ } }
afterAll(() => { note(`COST ${COST.looks} looks, ${Math.round(COST.ms)} ms`) })
/** look now, for the squadron in view (a test's own "142 opens its list") */
export const lookNow = (): void => { if (X) compare(X, 'seen when looked at') }
```

### Chat 569's probe for point 9: zzseat2c.test.ts

```ts
// @vitest-environment jsdom
import { appendFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, moveMan } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from './data'
import { INPUTS, idsOf, placeOf, inputBelongs } from './inputs'
import { SCHED, dayPendingItems, dayApproved, daySigned, signMissing, signShown } from './publish'
import { stashClear } from './weekstash'
import { CURWEEK } from './waves'
import { commitSetDayApproved } from '../state/sched-commit'
import { loadWeek, switchUnit } from '../state/store'
import { setPage, setBoardDay } from '../state/view'
import { setSign } from './publish'
import { commitInput, draftOf, setInpField } from '../ui/inputedit'
import { accCtl } from '../ui/html'
import { routeClick } from '../ui/interactions'

useMsqWorld()
const W1 = '13/07/2026', TUE = 1, THU = 3
const DSNAP = JSON.stringify(DAYS)
beforeEach(() => {
  if (CURWEEK !== W1) loadWeek(W1)
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld()
})
const say = (...a: any[]) => appendFileSync('D:/raptor-work/569/r2-c.txt', a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + String.fromCharCode(10))
const mark = 'Exercise X', HEX = 'rocky'
const mine = () => INPUTS.filter((r: any) => String(r.remarks || '').startsWith(mark)) as any[]
const own = () => mine().find(r => idsOf(r).length === 1 && String(idsOf(r)[0]) === HEX)
const signs = (d: number) => { for (const [r, w] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(d, r, w) }
const press = (dest: string, r: any, d: number) => {
  const box = document.createElement('div'); box.innerHTML = accCtl(d, r)
  const b = box.querySelector(`[data-acc="${dest}"]`); expect(b, 'button ' + dest).toBeTruthy()
  document.body.append(box)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { box.remove() }
}
const go = (u: 'u142' | 'u149', d: number) => { signInAs(u === 'u149' ? 'kestrel' : 'saber'); switchUnit(u); setPage('editsched'); setBoardDay(d) }
describe('149 reads his Thursday; 142 moves his part (its first day is 142\'s)', () => {
  for (const people of [[HEX], [HEX, 'bane'], ['bane', HEX]]) for (const cut of people.length > 1 ? [true, false] : [false]) it(`${people} cut ${cut}`, () => {
    go('u142', TUE)
    expect(commitInput(null, draftOf({ person: people[0], type: 'OD', date: 'Jul 14', endDate: 'Jul 16', yr: 2026, allday: true, remarks: mark }), people)).toBe(true)
    expect(moveMan(HEX, 'u149')).toMatchObject({ ok: true })
    go('u149', THU)
    signs(THU); if (!daySigned(THU)) { say('will not sign', signMissing(THU)); return }
    commitSetDayApproved(THU, true); if (!dayApproved(THU)) { say('not published'); return }
    if (cut) { go('u142', TUE); expect(setInpField(mine()[0], 'rmks', `${mark} own`, HEX)).toBe(true); go('u149', THU) }
    signs(THU)
    const t = () => mine().find(r => idsOf(r).map(String).includes(HEX))
    say(String(people), 'cut', cut, 'on 149 Thu', inputBelongs(t(), 'u149', '2026-07-16'), 'signed', daySigned(THU), 'pend', dayPendingItems(THU).length, 'place', placeOf(t()))
    go('u142', TUE); press('x', t(), TUE); go('u149', THU)
    say('   rejected by 142: place', placeOf(t()), 'names', signShown(THU).cur !== '', 'pend', dayPendingItems(THU).length)
    go('u142', TUE); press('g', t(), TUE); go('u149', THU)
    say('   -> Ground by 142: place', placeOf(t()), 'names', signShown(THU).cur !== '', 'pend', dayPendingItems(THU).length)
  })
})
```
