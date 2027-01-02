# Who "To go out" names: the second redesign (chat 628, 28 Dec 26)

Job [ASTRA-LOOK-BACK-FAULTS], branch `claude/lookback-published`, pull request 1088. High risk (the published record): part of that job's FULL check.
The Fable's redesign (D4340) cured the faults it was shown, and three blind reads found the same kind again. So by D4597 a fresh Opus and a fresh
Astra each redesigned it, blind. **The chat picked the Opus's** (whole, with its code: `../briefs/2026-12-28-lookback-published-redesign2-opus.md`).
**Its piece about plans was designed again (D4721, his one-off):** a fresh Fable and a fresh Astra, blind. The chat picked the Fable's
(`../briefs/2026-12-28-lookback-published-redesign3-fable.md`) with one rule of Astra's (`…-redesign3-astra.md`): §2, 9 and §10.
**Then he answered whose name it is (D4780, 29 Dec 26): by what each change belongs to.** That rule is §2, 11, and how it was reached is §11. Where §2, 11 and another part differ, §2, 11 holds.
**The last round (chat 650, 29 Dec 26; D4781, D4782, D4783, then D4785, D4882, D4883, D4884 and D4885) is §12.** Where §12 and an earlier part differ, §12 holds.
Where those papers and this plan differ, this plan holds. It replaces §4 of `2026-12-28-lookback-published-as-built-plan.md` where the two differ.

Files it changes: raptor-port/e2e/lookbanner.spec.ts, raptor-port/e2e/oil-uncancel-load.spec.ts, raptor-port/src/engine/inputs-readers.test.ts, raptor-port/src/leavewar/holnotice.test.tsx, raptor-port/src/state/inputcount.test.ts, raptor-port/src/state/p6c-requestonread.test.ts, raptor-port/src/test-support/dead-row.ts, raptor-port/src/ui/EditWeek.tsx, raptor-port/src/ui/OilDayList.tsx, raptor-port/src/ui/amendbatch.test.tsx, raptor-port/src/ui/leftout.test.tsx, raptor-port/src/ui/leftout.ts, raptor-port/src/ui/load-inputs-random.test.tsx, raptor-port/src/ui/load-inputs.test.tsx, raptor-port/src/ui/msq-oil-list-fact.test.tsx, raptor-port/src/ui/msq-oil-list-filed-sqn.test.tsx, raptor-port/src/ui/msq-oil-list-whole-run.test.tsx, raptor-port/src/ui/odreject.test.tsx, raptor-port/src/ui/oilanswer-told.test.tsx, raptor-port/src/ui/oilsign.ts, raptor-port/src/ui/oilwait.test.tsx, raptor-port/src/ui/reqonerow-app.test.tsx, raptor-port/src/ui/scheduler/03-week.css, raptor-port/src/undo/timeline.ts, raptor-port/src/engine/unitswitch.test.ts, raptor-port/src/test-support/ground-load-kit.ts, raptor-port/src/ui/al-older.test.tsx, raptor-port/src/ui/ground-load.test.tsx, raptor-port/src/ui/ground-ownership.test.tsx, raptor-port/src/ui/ground-rejected.test.tsx, raptor-port/src/ui/reqonerow.test.tsx, raptor-port/src/ui/whodid-shelves-random.test.tsx, raptor-port/src/ui/ground-dates.test.tsx, raptor-port/src/state/persist.test.ts, raptor-port/src/state/undo-wire.ts, raptor-port/src/testing/pendgolden.ts, raptor-port/src/ui/SchedBoard.tsx, raptor-port/src/ui/ground-arrive.test.tsx, raptor-port/src/ui/ground-ring-week.test.tsx, raptor-port/src/ui/scheduler/13-board-rows-responsive.css, raptor-port/src/ui/scheduler/18-oil-board.css, raptor-port/src/ui/ground-cure-4.test.tsx, raptor-port/src/engine/blankabsence.test.ts, raptor-port/src/engine/weekctx.ts, raptor-port/src/engine/weekstash.ts, raptor-port/src/state/history.ts, raptor-port/src/state/sched-commit.ts, raptor-port/src/ui/ground-cure-2.test.tsx, raptor-port/src/ui/ground-cure-3.test.tsx, raptor-port/src/ui/ground-cure.test.tsx, raptor-port/src/ui/ground-order-names.test.tsx, raptor-port/src/ui/ground-order-week.test.tsx, raptor-port/src/ui/ground-save.test.tsx, raptor-port/src/ui/ground-visit.test.tsx, raptor-port/src/ui/marklines.test.tsx, raptor-port/src/ui/orderplaces.test.tsx, raptor-port/src/ui/phmember.test.tsx, raptor-port/src/ui/rowtwice-refusal.test.tsx, raptor-port/src/ui/whodid-plans.test.tsx, raptor-port/src/ui/whodid-random.test.tsx, raptor-port/src/ui/whodid-shelves.test.tsx, raptor-port/src/ui/whodid.test.tsx, raptor-port/src/engine/accept.test.ts, raptor-port/src/engine/audit-d-keyspace.test.ts, raptor-port/src/engine/audit-d-published.test.ts, raptor-port/src/engine/canonical.test.ts, raptor-port/src/engine/daytpl.ts, raptor-port/src/engine/drafts.test.ts, raptor-port/src/engine/grouprows.test.ts, raptor-port/src/engine/infoflag.test.ts, raptor-port/src/engine/order.test.ts, raptor-port/src/engine/publish.test.ts, raptor-port/src/engine/reorder.test.ts, raptor-port/src/engine/schema.test.ts, raptor-port/src/engine/signbind.test.ts, raptor-port/src/engine/signsort.test.ts, raptor-port/src/engine/sort.test.ts, raptor-port/src/engine/units-count.test.ts, raptor-port/src/engine/units-match.test.ts, raptor-port/src/engine/units.test.ts, raptor-port/src/state/grouprow-entry.test.ts, raptor-port/src/testing/refwin.ts, raptor-port/src/ui/allavail-common.test.tsx, raptor-port/src/ui/amendretest.test.tsx, raptor-port/src/ui/board.test.tsx, raptor-port/src/ui/boxwords.test.tsx, raptor-port/src/ui/changes-kept.test.tsx, raptor-port/src/ui/drag-named.test.tsx, raptor-port/src/ui/html.test.ts, raptor-port/src/ui/interact.test.tsx, raptor-port/src/ui/orderwho.test.tsx, raptor-port/src/ui/pendprint.test.tsx, raptor-port/src/ui/plan-inputs.test.tsx, raptor-port/src/ui/plan-place-random.test.tsx, raptor-port/src/ui/plan-sheets.test.tsx, raptor-port/src/ui/reqdoor.test.tsx, raptor-port/src/ui/rowdrag.test.tsx, raptor-port/src/ui/scheduler/12-schedule-editing.css, raptor-port/src/ui/ground-astray.test.tsx, raptor-port/src/testing/pendbefore.ts, raptor-port/e2e/geometry.spec.ts, raptor-port/src/state/view.ts, raptor-port/src/engine/data.ts, raptor-port/src/state/holderbase.ts, raptor-port/src/testing/pendworld.ts, raptor-port/src/ui/highlights.ts, raptor-port/src/ui/inputedit.tsx, raptor-port/src/ui/ground-order.test.tsx, raptor-port/src/ui/ground-order-random.test.tsx, raptor-port/src/engine/newid.ts, raptor-port/src/ui/peek.ts, raptor-port/src/ui/boardland.ts, raptor-port/src/ui/board-html.ts, raptor-port/src/engine/canonical.ts, raptor-port/src/engine/order.ts, raptor-port/src/engine/oilev.ts, raptor-port/src/engine/restore.ts, raptor-port/src/state/notices.ts, raptor-port/src/ui/DraftsModal.tsx, raptor-port/src/ui/changesjump.ts, raptor-port/src/ui/changesmodel.ts, raptor-port/src/ui/pops.ts, raptor-port/src/ui/rowdrag.ts, raptor-port/src/engine/validate.ts, raptor-port/src/engine/penditems.ts, raptor-port/src/engine/waiting.ts, raptor-port/src/engine/editlog.ts, raptor-port/src/engine/drafts.ts, raptor-port/src/engine/schema.ts, raptor-port/src/engine/hooks.ts, raptor-port/src/engine/listmatch.ts, raptor-port/src/engine/units.ts, raptor-port/src/engine/orderplaces.ts, raptor-port/src/state/changelines.ts, raptor-port/src/state/person-delete.ts, raptor-port/src/state/store.ts, raptor-port/src/ui/pendlist.ts, raptor-port/src/ui/rowlines.ts, raptor-port/src/engine/publish.ts, raptor-port/src/ui/Modals.tsx, raptor-port/src/ui/ChangesWindow.tsx, raptor-port/src/ui/histbubble.ts, raptor-port/src/engine/reorder.ts, raptor-port/src/ui/interactions.ts, raptor-port/src/ui/textedit.ts, raptor-port/src/engine/stores.ts, raptor-port/src/engine/slots.ts, raptor-port/src/engine/overlay.ts, raptor-port/src/ui/oilputback.ts, raptor-port/src/ui/board.ts, raptor-port/src/ui/html.ts, raptor-port/src/state/deletiondid.ts, raptor-port/src/ui/whodid-posting.test.tsx, raptor-port/src/ui/whodid-weeks.test.tsx, raptor-port/scripts/find-your-way/routes.mjs, raptor-port/scripts/docsize.mjs, raptor-port/vite.config.ts

The number in "N pending", what is listed, every word of the list, the signatures, the published record and everyone's rights stay as they are, but for what D4781 and D4783 change (§12, 1), the order of Ground items (D4882; §12, 8 (iv)), the amber "Auto sort?" (D4883), the ring (D4882, D4884), what a load does with filed inputs (D4885: the number left waiting after it, the "Discard N edits" count, its note, the box "Left out", no OIL list) and the mends of §12, 8.
Only the name and the time beside a waiting change, and so its place in the list (newest first, D119), can differ from today; and "All changes" no
longer gets a line for two like notes that change places (§2, 5). Three small things more, each told him at the close:
- the history lines a posting out writes when it runs by itself carry no name; until now they carried whoever was signed in (D2808);
- the last blank Traffic line taken off gets its history line, "(blank) → —"; it had none;
- a dash typed alone in a Traffic box is an empty line, as in every other text box. So there the list, and the number where the dash went into a blank
  line, can differ from today.

## 1. Why it kept coming back
"N pending" compares two whole days. The name was worked out afterwards from the history's sentences, with a second way of matching. A sentence says
what was pressed, not what became different. Each act the sentences could not explain was a new fault, eleven so far.

## 2. What is built
1. **Each act on a published day keeps what it changed on that day**, before and after, on the first history line of its step (`ELogRow.did`). It is
   worked out in one place, from the command's own record, so no button has to remember it. Not for a day that is not out, nor for the step that
   puts a version out or takes one back. It is kept only for the squadron the line belongs to, so no squadron learns more than its lines say today.
2. **The name comes from those records alone** (`engine/waiting.ts`), using the count's own matcher. A waiting change names the newest act that made it
   stand as it does now. Where a change has several parts, each part is asked by itself and the newest answer is named. A new order is asked
   pair by pair of the day that went out, matched by the count after each act, so lines that read alike never stand in for one another.
3. **Where something changed and no record was kept, nobody is named: the line says "earlier"**, for a change to an input or a person too (D4780). No name at all only where nobody did it (§12, 5). Never a guess (D99).
4. The old reader of sentences in `ui/pendlist.ts` goes. What stays from the lines: an input's own facts, a person's own part, a person's SANS days and posting.
5. Two day notes with the same words that change places write no history line, for nothing anyone can see moved.
6. A change saved before its line was given (words typed in the Traffic window and saved by something else before the box is left) waits for its
   maker's next line. Another's change to that day, an automatic one, an Undo or a publish ends the wait, and nobody is named.
7. A person deleted is off their days by the deletion itself, on any week: "To go out" names whoever deleted them, or set the posting out
   that did, before the day went out or since (a reading, told him at the close). A posting out that runs by itself writes its lines with no
   name (D2808, a ruling on the bell's lines: using it here is a reading, told him too). A person's own part of a shared input that such a posting
   takes away names whoever set it too (§12, 2).
8. A row deleted tells only of the people still on it. "Make public" is told apart from the note's words. A warning hidden, or shown again
   by a version loaded, is told in the same record.
9. **Several plans on one day (readings, told to him at the close).** The step that sets a plan aside, and the step that brings one back,
   each write down which run of changes that plan carries, as it is done. The list follows those notes; it never works a plan out
   afterwards from the order of presses or from a plan's id, which is used again after a delete. So:
   - what a plan already differed by as the day went out names whoever brought it in, at that time. Another who looks elsewhere and
     comes back takes that name, as today: he brought it in last;
   - what was changed on a plan since stays theirs who changed it, with its own time, however often anybody looks at another (D99);
   - "+ Alt Plan" brings nothing in, so it can take nobody's name; the copy carries its original's makers up to the copy;
   - what a plan brought never beats what somebody typed on it since, in one change of several parts (a take-off and a landing);
   - a plan set aside carries a mark of its own (`DayDraft.parked`: a ticket, and the issue the day stood at), and the history line keeps the
     two notes (`DayDid.park`, `DayDid.put`), by one place in the code, from the command's own record: no button has to remember it.
10. **An input's own changes are not in these records.** A meeting's row is worked out from its input, whose history lines already say who
   changed what, on every day. "To go out" reads those, as today.
11. **ONE RULE FOR EVERY NAME (D4780), said once in the code, at the head of `engine/waiting.ts`.** A waiting change is named by what it belongs to:
   - **its plan** (rows, boxes, seats, lines, notes, their order): asked only of the presses that built the plan now live (9);
   - **the whole day** (a warning hidden or flagged again): asked of every press since the day went out, whichever plan was live;
   - **the meeting, any other input, or the person it is about**: asked of the history's own lines about it, whichever plan was live. A plan's copy of
     an input's row never answers for the input (D4781; §12, 1). A change to the input itself with no line of its own names nobody: whoever
     picked a plan did not make it. (That "meeting" means any input is a reading, D4780's fifth.)
   A line with parts from two of these names the newest part, each at its own time. One exception: what a plan brought is older than whatever was
   typed on that same plan (9). Of a deletion and a plan put in, whichever came first took the person off; a posting counts from its date.
12. **Each In-time line, Traffic line and note is followed from press to press,** not found by counting how many read the same. A note goes by its own
   id. A line has none, so the control that touched it says which one it was (`ELogRow.pl`, "lines:"). Where nothing says which of two
   lines that read alike was meant, every way it can have been is followed, and somebody is named only if every way names them.
   The count and its matching are untouched (D4532).
13. **SANS and postings by the day.** A line that changes which days a person is SANS, or posted out, keeps those days before and after ("person:days").
   For SANS the list names whoever last changed the answer for THAT day, not whoever later ticked another (D2313). For "Posted out" it names whoever set the posting that ran, or archived them by hand (§12, 3).
14. **An amendment taken back.** What a plan brought is measured against each issue it was set aside before, not only the one standing then
   (`DayDid.put.vs`, `back`), so taking AL1 back keeps the name.
15. **A version loaded keeps its record** though a meeting's row is worked out again straight after it.

## 3. The faults and what the list will say
Rows 1 to 11: the first two redesigns. Rows 12 to 27: found by the three code readers, the two views of 28 Dec and the trial's own random check.
| | What happens | Named |
|---|---|---|
| 1 | Saber drags In-time lines or notes; Hunter deletes one and types it at the foot, or types them back and swaps two others | Hunter |
| 2 | Saber swaps two of three In-times; Hunter retypes all three so another pair is turned | Hunter |
| 3 | Someone switches to an identical plan; later another person drags a line holding " / " | who dragged |
| 4 | Two notes with the same words change places after Saber's real move | Saber, and no new line |
| 5 | An input filed since the day went out is handed to another man by Hunter | Hunter |
| 6 | Two lines swapped by typing over both boxes: In-time, Traffic, day notes | who typed the second |
| 7 | Plan B, then A, then B again by Hunter | Hunter, for what stood on B as the day went out; whoever changed B since, for that |
| 7a | The same, then "+ Alt Plan" by Hunter, who types nothing | the same names as before the copy |
| 7b | B's take-off differed as the day went out; Saber changes the landing on B; Hunter looks at A and comes back | Saber, for the one time change |
| 7c | A plan deleted, "+ Alt Plan" again: the new plan takes the old one's id | whoever changed the new one; what it copied, its original's makers |
| 8 | An older issued version is loaded over a newer one | who loaded it |
| 9 | Saber ticks TPOD; Hunter ticks NAV and unticks it | Saber |
| 10 | Saber cut Hex's part out; Hunter hands it to another man | Hunter, on both lines |
| 11 | The first of two notes with the same words is deleted | who deleted it |
| 12 | Saber hides a warning on Plan B; Hunter picks A | Saber, on both; Hunter once he has flagged it again and hidden it himself |
| 13 | Saber deletes a meeting, moves it or rejects it, or puts an Other under Unavailable; Hunter picks a plan made before it was filed | Saber |
| 14 | Saber puts a meeting back; Hunter picks another plan | Saber, on every plan: picking a plan never changes whether a meeting is on (D4781) |
| 15 | Saber presses a meeting's red box; Hunter picks a plan that has it the other way | Saber |
| 16 | Hunter deletes Hex; Saber then picks a plan with Nomad in that seat | Saber, for Nomad in Hex's place |
| 17 | Saber picks a plan without Hex; Hunter then deletes Hex | Saber |
| 18 | Saber takes Nomad out of a meeting; Hunter picks a plan that has Nomad on a row | Hunter, for the one line that says both |
| 19 | Hunter loads an older version after Saber re-timed a meeting | Hunter for what the load changed; Saber for the meeting's own line, if its new time still waits |
| 20 | Hunter picks a plan that reads as AL1 does; AL1 is taken back | Hunter |
| 21 | No plan: Saber ticks SANS for Friday, Hunter for later days | Saber, on Friday |
| 22 | No plan: Saber gives one note, In-time or Traffic line the words "Hold", Hunter another | each his own line |
| 23 | No plan: Saber clears a line or a note and takes it off; Hunter clears another and types it back, or adds an empty one and takes it off | Saber |
| 24 | Two of the same placeholder on one row, put on by two people | each his own |
| 25 | Saber moves a meeting off the day, Hunter deletes it | Hunter |
| 26 | A meeting rejected or deleted since; then plans picked | who rejected or deleted it, where it stood on the day that went out. Filed since and rejected or deleted since: nothing waits. No plan holds its row (D4781, D4783) |
| 27 | The app itself puts a meeting on, as a version goes out or is taken back | nobody did it: no name, not "earlier"; never the next to pick a plan |
| 28 | Nomad is in a meeting; Saber puts him on another row; Hunter rejects the meeting | Hunter, for "Review → SODB" |
| 29 | A posting out set by Saber for Friday, moved to Thursday by Hunter | Hunter, on every day it is looked at |
| 30 | A posting out with "Delete" runs | whoever set it, on the seat, the person's own inputs and the shared ones alike, though another had moved the input before |
| 31 | A posting set by Saber runs after Hunter changed the same person's SXO | Saber: a posting counts from its date |
| 32 | Hunter moves a SANS posting later, and the person's SANS availability goes from the day | Hunter, on both lines |
| 33 | Two ALL AVAIL on a row, by Saber and Hunter; the first is taken off, another put on | each that stands, whoever put that one on |
| 34 | Lines that read alike, a version loaded, an unrelated line taken off beside them | the unrelated one its own hand; of the two alike "earlier", where two people could be meant |
| 35 | Auto sort or Sort all with two In-time lines alike | each line keeps its own hand |
| 36 | Hunter turns on "No OIL earned" for a published Saturday | Hunter, for "What this day earns" |

**Fault 8 is a reading, told to him at the close.** D4167 rules that loading a saved version counts as a plan switch does, and a switch names the
switcher; it does not say who is named. The load has its own history line and made the difference, so its maker is known (D99). Today's plan said "earlier".

## 4. What it cannot know
- Lines kept before this build, past the history's 2,000 lines, or cleared in Admin → Data: "earlier". The demo data is cleared before the database step (D56).
- Two lines that read the same are each named by their own maker (§2, 12) but for these, which say "earlier" where two people could be meant: lines
  kept before this build; one of several alike left after a plan or a version came in; more than 64 ways for that group of lines (§12, 4). Where every way
  is one person's, he is named, at the newest of the times it can have been. Two alike dragged past each other leave no history, as nothing moved.
- Two of the same placeholder on one row, one taken off since by something that does not say which (a version, a plan): "earlier" where it could be either's.
- A line typed over by one person and taken off by another names who took it off.
- A meeting the app itself puts on as a version goes out or is taken back: no name, for nobody did it (row 27). That it then waits to go
  out though nobody changed it is older than this job: filed as [APP-PUTS-MEETING-ON].
- An order names everybody whose turn of two rows still stands (§12, 8 (iv)).
- A plan brought back whose note is gone (past the 2,000 lines, or a record that will not read): "earlier" for what it brings. Where the
  record that will not read stands between, what was done before it is not followed either.
- **Accepted, not fixed (D4182):** after "Clear edit history…" on Admin → Data takes only a stretch of the history, a day with several plans may name
  the wrong person for a change older than that stretch. The button goes at the move to the database (D1752). No cure, no test; not D4721's stop.
- Words typed in the Traffic window, never given a line, on a plan then set aside: "earlier" there. No presses are known that do it.
- Which changes belong to a plan's run goes by the order the history lines are kept in, as "since the day went out" already does: a PC
  clock set back between presses and a reload could misplace one.
- (A meeting's row left behind by a plan, once listed here: gone with D4781 and D4783.)
- "What this day earns" has no name where no OIL decision somebody pressed is behind it (another person now stands behind ALL AVAIL). The line about Logic values is one of its own, unnamed until [OIL-SETTING-HISTORY]. Pressed, it names that person: §12, 7.

## 5. Tests, written first
New files `ui/whodid*.test.tsx` and `engine/waiting.test.ts`:
- each of the eleven, by the button or box that does it where a test can press it; the Traffic window's own boxes for fault 6;
- every order of two hands over a swap, and of three hands over three lines (all 216 runs of three new orders, held against a simple check of its own);
- one hand, three hands and plan switches at random, a fixed seed: never a wrong name, never a blank;
- Undo and Redo, a reload, the week left and come back to, Publish and Unpublish, the 2,000 limit, an unreadable record, a refused act, another squadron;
- plans (`ui/whodid-plans.test.tsx`, `engine/waiting-plans.test.ts`): every road the designers' order lists: a switch, back, a copy first, after a
  look and twice, a rename, a delete down to one, three plans and four, Undo and Redo, a reload, the week left, a version loaded, an amendment out
  and taken back between, the 2,000 limit, a person posted out or deleted off a plan set aside; and rows 7a to 7c;
- three hands switch, copy, delete, rename, undo and publish at random (`ui/whodid-plans-random.test.tsx`), held against a table of its own;
- **the shelves** (`ui/whodid-shelves.test.tsx`): rows 12 to 27 (14, 16, 18, 19 and 27 had no case of their own until §12), by the app's own controls (`test-support/waiting-doors.ts`);
- **everything at once** (`ui/whodid-shelves-random.test.tsx`): three hands, one of them another squadron's admin, file, re-time, move, reject, put back and
  delete meetings, press red boxes, seat and delete people, change SANS days, hide warnings, type lines and notes alike, copy, pick and delete plans,
  put amendments out and take them back, load versions, undo, redo, leave the week. After every press each name AND time is held against a record of
  its own, read off the day before and after the press, never off the history or the list. 26 kept rounds of 60 presses; many more while it was built (§11);
- lines alike (`engine/waiting-lines.test.ts`) and placeholders alike (`engine/waiting-crowd.test.ts`), 600 runs a kind, against a record of who touched which;
- every part of every box made of several, one at a time, by two people (`engine/waiting-parts.test.ts`), so a part the app grows later cannot be forgotten in silence;
- every control in the design's §4, one hand: that hand is named;
- **the standing rule:** a step that changes a published day leaves a record on a history line, held in every scheduler test (`testing/record-rule.ts`, its own test beside it); since 29 Dec another person's line cannot stand for the missing one. A test that writes straight
  into a day, as no control does, says so in words (`noRecordAsked`), where it writes: nineteen files do (each step looked at one by one, 28 Dec; no real button was among them);
- the lines that stood are crossed exactly where the count says "new order"; the count is the same with and without this build.

Three tests change what they expect (D4503), all to be told him: `pendwho.test.tsx`, a plan switched back to names who put the person on it, at that
time, where it named whoever switched (§2, 9: D99, D4780); the test that each box has a table of its parts (`BOX_PARTS`, whose table goes) becomes "every
kind of waiting change has its place in the record"; and `orderplaces.test.tsx`'s Traffic case, which wrote two boxes in one save, uses the window.

## 6. Speed and size
About 2 ms more for an edit on a published day, measured in the test runner on his PC; opening the list gets quicker. To be timed on a phone-sized
run before the walk. A list of 40 lines re-ordered 40 times opens in 5 to 8 ms, against 11 before the build. A usual record is 70 to 800
letters, a plan switch some 160 on top of what it changed, and what the plan differed by from each older issue it was set aside before; one full stop put to one of eight long day notes keeps some 2,000 (each line kept once).

With D4780's rule in (29 Dec): drawing the list takes 4.0 ms against 3.3 before it; with 20,000 history lines 8.3 against 6.4.

## 7. The papers it corrects
`ui-contracts.md` (a line deleted and typed again "names nobody": now its hand; whose name shows with several plans), `data-schema.md` and
`data-model.md` (the record on a history line, a plan's mark),
`file-map.md`, and §3 and §4 of the as-built plan (an In-time drag keeps its own line and words).
For §12, 8 (iv): `data-schema.md` and `data-model.md` (`arr` on a ground row, `came` on an input; `gman` gone), `ui-contracts.md` and
`engine-rules.md` (every line that has the Ground list read in start-time order by itself, or stand still once dragged), `file-map.md` (the new files), the rulings pages' "Not built".
For loads (D4885): every line that states the old rule, listed in `../briefs/2027-01-01-load-rule-check.md` (`ui-contracts.md`, `engine-rules.md`, `feature-impact.md` among them), and `file-map.md` (`oilputback.ts` gone; `leftout.ts`, `dead-row.ts` new).

## 8. The check
A fresh Astra and a fresh Opus read this plan and its trial code before it is built (D4340). After it: two Astras and one Opus, blind (D4341), with the
small fixes of 28 Dec. Then the walk, with a case for each row of §3. For the piece about plans, each designer worked blind on the
code as it stood, and the chat ran each trial against the other's tests. A fresh helper checks this rewrite against his rulings and the rest of the plan
(D4171). The three code readers read it as built. **For D4780's build:** a fresh helper checks this rewrite; two fresh Astras and a fresh Opus
read the whole change blind, as on a first read, for it is no small fix.

## 9. What its two readers found (28 Dec 26), and what became of it
Both read the plan and the trial blind. The build was committed on the branch as their reports came in, and pushed only once every find was cured. Astra: twelve finds, "do not build unchanged". The Opus: five, "build with these changes". The host reproduced
each on the built code, then cured it, its test first (`ui/whodid-twohands.test.tsx`, `ui/whodid.test.tsx`).
- **Cured:** a move credited to whoever deleted the empty row; a posting out at midnight naming whoever was signed in, two of them keeping one record,
  a deletion with another week open; "Make public" passing to whoever retyped the note; two swaps among lines alike; a version bringing back a hidden
  warning; the last blank Traffic line taken off with no history line; a plan looked at taking another's name; a damaged record stopping the list; the
  whole list kept twice; the long list's speed. The plan's checker then found two more: the first "+ Alt Plan" kept no record of the plan it left,
  and a posting set before the day went out named nobody. Both cured. Chat 641 pressed one more: the day a person came, changed after their posting out was set,
  took the credit for their going. Cured: the line about their coming is marked.
- **Not built:** a day record for an input's own changes (§2, 10). A store named "—" is refused since 28 Dec. "No OIL earned" had no name either: built in the last round (§12, 7).

## 10. The piece about plans, designed a third time (D4721, 28 Dec 26)
**Why it kept coming back.** A day with several plans is not built in the order things were pressed: each plan has its own run of changes, and a copy
shares its original's. The app kept only the order of presses and guessed the rest from the plans' ids, so each mend taught it one more case.
- **The Fable's:** the notes of §2, 9. 224 lines in, 78 out, six files. **Astra's:** each plan carries a chain of its own acts, in the day's saved book.
  220 to 300 lines, and it touches publishing, Undo and who may save what. Both cure the fault he was told of.
- **Each trial was run against the other's tests.** The Fable's alone still gave a wrong name in row 7b, and where an In-time line had been
  typed over; Astra's rule (the fourth point of §2, 9) cures both, in three small edits. What was left of Astra's that fails is no wrong name.
- **Not taken:** the simple rule (whoever switched or copied last is named for all that waits). It names people for what they did not do (D99).
- **An older wrong name it cures as well:** once the history had passed its 2,000 lines, whoever came back to a plan was named for another's change.
  It reads "earlier" now. The Fable's cure for a cleared stretch of history is left out (§4, D4182).
- **A wrong name round plans turned up again at the code reads (28 Dec 26), and he was told.** His answer, D4780: "To go out" finds the name by what a change belongs to (its plan, the whole day, or the
  meeting or person it is about), and says "earlier" where the app can't be sure. This plan was rewritten for it; the build was committed before the rewrite was checked. Two more wrong names round plans turned up on 29 Dec, he was told, and he answered: D4781 and D4782, which took D4721's place (§12); the simple rule, whoever switched last, is no longer the one to recommend: he turned it down.

## 11. D4780's rule: how it was reached (29 Dec 26)
- **Two blind views, on his ask:** `../briefs/2026-12-29-lookback-published-names-opinion-fable.md` and `…-astra.md`. Both found his idea right and mostly built: what each plan holds already had a run of its
  own, and nothing on it went wrong. The wrong names came where a line about the day's or a meeting's thing met the plan's run. The Fable's shape was taken (two shelves, about 20 lines), with what only Astra
  had found (lines alike, SANS days, a meeting put back).
- **Built first as a trial** in a copy, by a fresh Opus. Nine files of the app, some 330 lines more than before. Larger than the Fable's 20: following each line (§2, 12) is about half of it. Astra's own
  shape was guessed at 310 to 520.
- **What the random check met while it was built:** the rounds that differed from its record, run by run (80 to 160 rounds a run): 41, 19, 4, 4, 2, 7, 3, 4, 2, 0, 2, 1. Each was looked into; from the fifth run on more
  than half were the check's own faults. The two rounds still open were then cured (a kept row
  of a meeting under Unavailable; the time of the earlier of one person's two presses), and **80 fresh rounds, 20,930 names, met no mismatch**: the first clean run held to the strict check. It shows such a name is rare now, not that none is left.
- **What that meant:** a rare wrong name was still there: the plan's checker met two round plans by ordinary controls, which the random check had not. He was told (§12). The walk has a list of its own for it
  (`../briefs/2026-12-29-lookback-published-walk-host.md`, §3).

## 12. The last round (chat 650, 29 Dec 26): D4781, D4782, D4783
**His answers.** Picking another plan never changes whether an input is on (D4781), nor brings back a deleted one or an Other moved under Unavailable
(D4783). The kinds of wrong or missing names found by the morning of 29 Dec are mended in one last round, read once, then the walk and live (D4782).
The finds: the plan's checker (two), Astra 1 (five), Astra 2 (six), the Opus (six); some are the same. The papers: `D:/raptor-work/628/pub/`
`plancheck-d4780.md`, `report4-astra1.md`, `report4-astra2.md`, `report4-opus.md`. **Each reader's own failing test comes in first, renamed as the
app's own**, from `c4-astra1`, `c4-astra2`, `c4-opus` there (`raptor-port/src/zz-reader/`), and `zz-put-back.test.tsx`, `zz-plans-meeting.test.tsx`.

1. **An input's row goes by the input, never by the plan (D4781, D4783).** One body for it in `engine/drafts.ts`, used by the pick of a plan and by the 👁 look at one:
   - out of the plan coming in: every row of an input that is deleted, rejected, under Unavailable, or no longer on this day (the last is D175's, with its note, as today);
   - into it: the row, as it stands on the live day, of every input that is on this day's programme and has no row in that plan. Same row id, so its marks and its
     history hold. Where it stands there: 8 (iv) below (D4785, D4882): in a plan it stood on, where it stood, unless it has come on again since; else
     at its time. Tested with two rows of one start, two with no time and a list dragged by hand. On a day not yet out the app already lands it; on a published day nothing did.
   - so `reconcileDayFiling` finds nothing to change at a pick of a plan. It stays for a template, an Undo and a Redo; a template already leaves
     a filed input on the day; a load goes the way a pick goes (D4885, "A version loaded" below).
   - an input that is read-only (`inputProtected`) stays as the live day has it: picking a plan neither puts its row on nor takes it off. An overseas duty on the Ground Programme goes by the same rule, with its own mark.
   - a plan signed before such a change is not signed for the day it now makes: its four names must not come back valid. Held by a test.
   - no load brings back the row of a deleted input any more (D4885); one an older save still holds goes when another plan is picked, and does not come back with the plan (the agent's reading of D4783).
   - the switch's line "1 input needs an OIL answer" and its OIL list go (D865, D4004, narrowed by D4781); the load's go too: no load puts an input back, so none opens that list (D4885; D818, D862). `ui/oilwait.test.tsx` ON12 turns round: D4781 (D4503, told him). **D4885 turns round or takes out more, each to be named to him with it (D4503):** ON11 first (a load's OIL list, expected to open under D818, now never opens), then every one listed in `../briefs/2027-01-01-load-build-report.md`, "Older tests turned", those taken out with that list among them.
   - `ui/pendlist.ts`: such a row is never the plan's, so an input's row coming or going asks the input's lines only. What `historyFor` re-told of rows (`land`, `told`, `inStep`,
     `filing`, `rowsOf`) goes, but for a dead row an older save holds (its input deleted), which is its loader's. `editRowOf` no longer falls back to the plan for
     an input's red box or any other detail of it: where its lines are silent the line says "earlier". The rule at the head of `engine/waiting.ts` is put right with it. If a test shows a part of it still needed, keep that part and say why.
2. **People and inputs** (the Opus's finds 1, 3, 4, 5; Astra 1's find 1). The Opus's cures as they stand in its `mkfix.mjs`, with one change:
   - a person who came to a meeting or left it: asked of three facts together, their own line, the meeting's day and its filing. Left: the earliest that still says so. Came: the newest;
   - people changed on a meeting's row where the row's record is silent: "earlier" (§12, 8);
   - a posting out with "Delete" names its setter on the person's inputs too. **The change:** for an input that is gone, first its own deletion line, then the posting
     that deleted all its people, and only then a line that moved it off the day: a move is no deletion.
3. **Postings** (Astra 1's finds 2, 3, 4; the Opus's find 2). The two readers asked for different names in row 29. **Taken: Astra 1's.** Whoever set the date the posting ran on, for a deletion already
   names them (§2, 7), and he was told "a posting out names whoever set it". So:
   - "Posted out" by a posting (`archivedBy` 'po'): the newest line after which the posting stood on the day it ran (`archivedOn`), and before which it did not, before the day went out
     too. By hand: the archive's own line. The clock of the reader's own day is not asked any more;
   - beside another mark of the same person, it counts from the day it ran, as a deletion does (`deletedBy`), not from the day it was set;
   - a SANS availability that is still filed for the day and the person but no longer shown, or shown again: the line that changed whether they are SANS that day (`dayMark`). A shared one, person by person.
4. **Lines and placeholders alike** (Astra 2's six finds). The count, its matching and every word stay as they are (D4532).
   - **Groups.** A list is followed in groups of words that have to do with each other: two words are of one group once an act took one off and put the other on in the same list. Each group is
     followed by itself, over the list with only its own words left in. So eight pairs alike are eight small questions, a line taken off beside them keeps its name, and a load that takes
     a line of another group off is a single change for this one, every way of which is looked at.
   - **The limit** of 64 ways is for one group, checked while the ways are made. Past it that group is not known until its lines read as they went out again: ways that later
     look the same never make it known.
   - **Sorts.** Auto sort and Sort all keep lines alike in their own order. The history line of a sort says that it is one (its `pl`), and the follower then takes, for each word, the first place not yet used. A drag stays as it is.
   - **Placeholders** (ALL, ALL AVAIL) are followed by the place they stand in on their row, by the same follower: a place emptied stays empty and the others keep theirs. Put on, taken off, put back:
     only what still stands is asked, and a person put back in their place ends what stood there. `waiting-crowd.test.ts` gets a record of its own of which one survived.
5. **"earlier", never a blank** (the Opus's find 6, Astra 1's find 5, the checker). `whoWhen` says "earlier" where nobody can be named. No name at all only for: a warning that came or went; what the day earns where no OIL decision differs from the day that went out (7); the brief setting's line where its setter was never kept (saved before names were); the line "OIL on this day · Logic values changed…" (D4164, D4191: ruled, a job of its own by D4567, [OIL-SETTING-HISTORY]); and a meeting the app itself put
   on as a version went out or was taken back (its filing alone differs, no line tells of it, and the history since the day went out is whole). The random tests stop accepting a blank.
7. **"What this day earns" names whoever pressed the OIL decision behind it** ([OIL-DECISION-NAME], found 28 Dec by this plan's own Astra reader; D4780, D4782). The decisions stand on the day itself (`oild`: a person, a row, "No OIL
   earned"), so each plan has its own copy, and they go on its shelf: a step that changes one keeps it before and after in the same record (`DayDid.at`, a kind of its own, `o|`), worked out in the same one place. The line names the newest hand among
   the decisions that differ from the day that went out, and only where those decisions alone explain the difference: with the issued ones put back, the day earns what it went out with. Where a decision pressed and another
   cause share the line (Hunter taps Ranger off, and Tally's leave takes Tally out of the ALL AVAIL crowd) it says "earlier". No name only where no decision differs from the day that went out. A line the earnings are folded into
   (`oilFold`) keeps its own name. Tests: "No OIL earned" on a published Saturday, by Hunter; one person tapped off by Saber, another by Hunter; a decision and a Logic change together, which the app lists
   as two lines ("What this day earns" says Hunter; "OIL on this day · Logic values changed…" has no name until [OIL-SETTING-HISTORY]); a decision and somebody's leave together ("earlier"); a plan picked after.
6. **Tidy:** the unused `past` in `waiting.ts` and `out` in `changelines.ts` go; `ui-contracts.md` says what a sort and an In-time control tell, and D4781's and D4783's behaviour in place of "ruled, not built".

8. **What the one blind read found, 29 Dec 26, and its cures** (all three readers; `D:/raptor-work/650/pub/report5-*.md`). Mended, by D4782 (a count, a hidden change, or an ordinary press), each with a test seen failing first:
   - **a pick gave "1 pending" nobody made.** (i) A row of an input the plan already held kept its old words and its old place, so one re-timed, or rejected and accepted again, stood elsewhere among the rows of one start. Now an input's row is the live row whole, and where neither the
     plan's list nor the live one was dragged by hand (`gman`) every input's row went in at its live place; a dragged list keeps its places (then `inputsAsLive`, now `levelGround`). (Where a row stands now: (iv) below, D4785.) This also ends the 👁 look at a plan with an input's old name, time and people. (ii) A warning kept with a version
     carries its row's stored place (`g:4.2`); a day drawn alike with its rows at other stored places shared the working copy's warnings and read "changed". Such a day is now judged on its own rows (`engine/validate.ts officialDiverges`);
   - **a hidden change:** words typed on the row of a deleted input that a loaded version brought back (none does now: D4885; an older save may hold one) were folded into the line "→ deleted" (`engine/penditems.ts inputOfRow`: such a row, `kept` on the live day, is the scheduler's own);
   - *(a false conflict, older, a two-day meeting against itself: mended, and the mend taken out again: [MIDNIGHT-CLASHES], below);*
   - **a missing name:** a meeting cut short by the posting that deletes its people names whoever set the posting, unless a line of its own took it off the day (`ui/pendlist.ts inputEdit`, `wentWithAll`). Of those who were in it as the postings ran, not as the day went out (the read of the mends; this ends Astra 1's wrong name of two dates too);
   - `srcOf` in `ui/pendlist.ts personEdit` is gone: new in this round, reached only on such a brought-back row, and there it could name the wrong person. It now says "earlier".
   **From the read of the mends, the same day** (`report6-*.md`), each with its failing test: (i) the mend of the false conflict hid a true clash past midnight; the cure of that made false ones (the last read, eight finds): **both are out**, `engine/events.ts` and `engine/avail.ts` are `main`'s, and the whole subject, older and on the live app, is a job of its own, a design first: [MIDNIGHT-CLASHES]. (ii) A meeting ended by postings: who was in it as
   they ran. (iii) Its row moved to or off this day by one, its time changed by another, in one line: the newest of the two (`ui/pendlist.ts inputEdit`).
   (iv) **Where a row stands at a pick: every plan is a sheet of paper (D4785; his own design, after three mends that worked the place out at the pick, the last a fresh Fable's, had each failed: D4340, D4597).** A plan is saved whole with its order, and a pick pastes it.
   What changed of the inputs is written on every other plan at one moment, as the live plan is left (picked away from, or copied), before the picked one is pasted (`engine/drafts.ts levelPlans`); a look works out the same and saves nothing (`dayFromPlan`); Undo of the pick brings the old sheets back whole, for they are in the day's saved book.
   Two blind designs, both tested (D4597): `../briefs/2026-12-29-plans-like-paper-design-opus.md`, picked and built, and `…-astra.md`. **What was built then failed its read** (29 Dec, three blind readers alike): as a plan was left it worked out, from two pictures of its list, which input had landed
   (`asLeft`), and took a typed line re-timed and put back, a template, a version loaded, or two meetings re-timed together for a landing; another plan's rows turned round, with "1 pending" nobody made and its four names gone. Stopped and put to him (D4597).
   **HIS RULE, D4882 (31 Dec 26, "it can act like a new input"), in the place of D4880, D4840 and D4806: the stored list IS the order shown; a new time never moves a line, whoever gives it; an input that comes onto the list, for the first time or again, goes to its time, and no place is kept for a line that has left; an Undo puts the list back as it was.** Nothing sorts at drawing and nothing remembers a drag. The forms before it, each held up by a reader or changed by him: `git show 1693eb0bbb:HANDOFF.md`, and this file at `3b8ad06195`, `bb21c989ba` and `9727e4c594`.
   Tried whole in a throwaway copy by chat 680, 31 Dec (`D:/raptor-work/680/pub/brk`, against `3b8ad06195`: every edit, app and tests, is its diff). The places kept for lines that had left (D4880) had been designed by a Fable, then by an Astra, and failed again; put to him (D4871), he changed the feature. The design of what follows: `../briefs/2026-12-31-ground-order-arrivals-design.md`, its Revision 3, after two fresh Astras' reads beside it (`…-read-astra.md`, `…-read-astra-2.md`), every case of theirs a test. `../briefs/2026-12-31-ground-order-design.md` is D4840's: where it and this differ, this holds. `gman` (the by-hand flag) goes.
   - **One reader for all,** `engine/order.ts drawnGround(day)`: the stored rows with their places, less an input's row that stands on the Common Programme (`onCommon`). `canonical.ts`, `drafts.ts`, `publish.ts`, `units.ts`, `reorder.ts`, `board-html.ts`, `boardland.ts`, `html.ts`, `peek.ts`, `rowlines.ts` ask it.
   - **The rule,** `ruleOrder(a, b)`: by start, none last; at one start typed rows before inputs'; typed rows as typed and inputs as filed, both read off the id, which begins with the moment it was made (`newid.ts madeAt`; `newId` gets a count, so that ids made in one moment keep their order). Rows whose ids do not say (the seeds') keep their stored order. Asked by Auto sort, Sort all, an input that comes to a day and the Common Programme, never by the drawing of the Ground Programme.
   - **What moves a line that stands there:** a drag (`moveGroundRow`), that one line, as `moveProg`; the freeze and its landing address (`LANDED_KEY`) go. Auto sort and Sort all (`sortGround`), every line by the rule, a dragged one too; a row on the Common Programme keeps its stored place and is not asked; a list in order says "Already in order", and the note "Ground programme back to time order" goes. Nothing else.
   - **What moves none:** a start or an end, typed on the row, given in the input's window, on the calendar or by the member, cleared, or typed back; an input's words and people; its dates, while the day its line stands on is still one of its days: no new place, no ring, no order waits. So a published day whose meeting was changed and changed back shows nothing pending and keeps its four names (D98). A start typed on an input's own row writes the input alone (D739), as on `main`: `ui/reqrow.ts` is not changed.
   - **An input that comes onto the list goes to its time** (`order.ts ruledPlace`: the gap where the fewest rows stand against the rule to it, of gaps as good the lowest), among the lines that stand there, never counting one that is off it: filed, accepted, moved there from another day or from Unavailable, or changed from ALL AVAIL to named people; the first time or again. A drag it had before is gone with it.
   - **WHOSE LINE A ROW IS** (a fresh Astra's design, 31 Dec, after a cure by the host and a design by a fresh Fable had each failed its read; checked by a fresh Opus: sound. `../briefs/2026-12-31-ground-order-ownership-design.md`, `…-ownership-check.md`; where they and this differ, this holds.) Three questions, in this order:
     **1. May the input own a line at all?** Not one rejected, under Unavailable or deleted (D4781, D4783), whatever row stands beside it, with a number or without. Nothing else keeps one off: no load does (D4885).
     **2. Is this row its line?** Only if the row's day is one of the input's days and the row wears the number of its last arrival; a row and an input that both have none are the demo's or older ones, and match (`wearsNumber`, `ownsRow`). Asked of the saved rows, on every day of every week, by one body: the working-out of a week (`reconcileRequestRows`, `landRequests`), the finder of the other weeks (`weekstash.ts savedRowElsewhere`), the numbering, and Accept. An issued version is read by its own rows and its own copy of the inputs, never by the live number.
     **3. No row is?** Then the line of an input that may own one stands on the first of its days, at the place its arrival gave it.
     **EVERY ARRIVAL HAS A NUMBER.** On the input `came = { t, over, under }`: the number, and the names of the lines it came between, so that it is placed the same at each read till its day is saved. On the row it brought `arr`, the same number. One a command, on the Ground Programme and the Common one alike (from one to the other is an arrival); gone when the input leaves the programme. Written in one function at the end of every command, from the input before and after it (`state/sched-commit.ts keepCame`), so no button has to remember it, and a member, who may write no day, may still file and move a meeting (D1751). The demo's own filings get theirs as a fresh store starts (`seedGroundPlaces`), before its week is worked out, once. An Accept that puts down a row says which (`arr` `new` till the command ends), so it is numbered on that day, be it a later one of the input's days.
     **No mark is kept of a load (D4885).** The design before this one marked an input a load left off (`came` null, on the input and in a version's own copy of the inputs); its plan's fourth reader found loads still moving filed inputs, and the mark is gone with what it served.
     **A change of dates is an arrival only where the line comes to another day than it stood on** (`keepCame`, `savedLine`, `lineDay`): its day before the press is that of the saved row wearing its number on a day the old dates cover, else the old first day; its day after is that same row's while the new dates still cover it, else the new first day. The same day, on the same programme: the input keeps its number, its names, its place. Another: a new number, at its time, with the ring, though its first day may be as it was (Wed to Fri with its line on Friday, cut to Wed to Thu). Both are read off the SAVED days: a week not on screen is worked out with the new dates and shows where the line will be.
     **Not ended, older; pressed on the live app before it is filed, not yet done:** a line no day was saved with (a member's filing) is on the day the input starts and follows it as a new arrival; once that day is saved it stays there while its dates cover it. An input's names and number belong to the day of the one squadron it is read as (`inputUnitOf`), so nothing done on another squadron's day of the same date writes them.
     **A saved row that is its input's line stands where it is. Any other is of a line that left, on whichever day it is, and goes; but on the day the input starts, where the input may own a line and has none anywhere, that same row (its id, its marks) is moved to its time,** so nothing reads as one taken off and one added (`reconcileRequestRows`, `hasLine`). A row the saved day has not lands with the id it went out with, where that is free, its people in the order they went out in. An Accept that puts a row where none stands is always a new arrival, on the day pressed, and is refused where the input has a line. Lines that left in the same command are taken off first. In the names of inputs' lines the number stands with the id, so one that left and came back is no neighbour of anybody's.
     **A dead row (`kept`), its input gone, rejected or moved away,** is made by nothing now (D4885); one in an older save stands as it was saved, is no input's line, and stays so if the input's dates come back while it is rejected.
     **A scheduler who gives a rejected input another kind brings it back, on a draft day and a published one alike** (D4781, D1399): 1 pending, and the next amendment has it. A member's change of kind leaves it rejected.
     **Undo:** the saved day as it was before a command is kept in memory under that command (`holderbase.ts KEPT`), and an Undo of it uses that day only if, worked out with the inputs as they now are, it is exactly the day the Undo put on the screen. Nothing more is stored; Undo lives only till sign-out.
     The number and the names are the app's own: none of them is shown, counted, told, compared or signed; what the line does (whether it is there, its place, its filing) is, as ever. No template carries any, and no issued version a number. Two days alike but for their numbers print, count, sign and are named the same (a test).
   - **✕, Reject and Accept on the board begin their command before the first step is taken** (`ui/board.ts fileOnBoard`; `ui/interactions.ts`): one press leaves one step in the older step list too. What they say, ring, ask and refuse is as before (15 presses compared with the code before, on a draft and on a published day).
   - **A day template** gives the list round them, never the day an input belongs to: the lines this day has of its inputs stay on this day, one accepted here after its first day too, at their times (replaced by D5001, §15: in the order they had) among the template's (`daytpl.ts`).
   - **A version loaded (D4885, his own design of 1 Jan 27; the full row holds what he was told and the readings) goes the way a pick of a plan goes:** `drafts.ts loadVersionToWorkingCopy` takes a copy of the version's day through `dayFromPlan`: the live day's inputs' rows written onto it, then the sheet is the day. So no load puts an input on a programme or takes one off, on that day or any other, for either squadron, on a day published or not; an input still on stays as it now is, and one the version has goes to its place there, though it was rejected and accepted again since, or moved away and back: the order is the version's and comes back with it (D4885), so a load of the version that is out leaves no order waiting for it (D98; `levelGround`'s `asOut`, the one thing in which a load differs from a pick, where such a one goes to its time: D4882). One the version never had goes to its time, without the ring, wherever it had been dragged. Everything else is the version's: typed lines, flying, duties, notes, order, the warnings hidden (D469), the day's OIL decisions. The version's record is never written to.
     Out went what put inputs back or took them off: `omittedByLoad`, `filingRestorePlan`, the lists of what stayed or moved, `came` null, the load's `reconcileDayFiling`, and the OIL list a load opened (`ui/oilputback.ts`). Some 26 files, about 230 lines fewer.
     **"Discard N edits & load"** counts no change to an input of any kind (`publish.ts dayDiscardCount`). With nothing else to bring back the load still names what is left out, in place of "already at the Original" alone.
     **The box "Left out" (`ui/leftout.ts`; drawn and approved: `D:/raptor-work/680/pub/left/left-out.png`, as built `left/built/`):** what that version had on its programme on that day and is now off it: its name, its people, and Rejected, Deleted, Under Unavailable, Now on Thursday (another week: "Now on Fri 24 Jul"; where nothing fits, "Off the programme"). Edit Schedule, above the sign-off; the Scheduler Board, first in the checks; never View-only Sched, a look at a version or a print. In memory, the loader's own, never saved. The newest step on that day not undone says what stands, so an Undo or a Redo of a load, a publish, an unpublish or a pick needs no word of its own; ✕ is no step. A load that finds the day already as the version has it is no step either: its box goes with the step that made the day so, the load or the pick before it, at the Undo of that, and is back at its Redo; asked for again after ✕ it shows again. A line goes once its input is on that day again, noticed as the day is drawn: one put back and off again from the Inputs page with nobody looking at the day between keeps its line, whose reason is then the present one, and true (the agent's reading); with the last line the box. About five lines, then it scrolls with "↓ N more".
     **The note:** "Friday is back to the Original, but 2 inputs are left out. Viewers still see the Original."; for an older version, how many accepted or filed since stay on; today's sentences about an input changed or filed since stay. History's line ends with what was left out.
   - **The plans (D4785):** `levelGround`, as the live plan is left, on each other sheet: its lines and their order are its own; an input's row takes the live row's words, its new time too, at the place it has; one whose number is not the present one goes to its time there, and so does one the sheet never held (since 2 Jan 27 the time it CAME with, its place settled then: §14, D5000); one off the day goes. **To be told him (told 31 Dec, 13:14, "Tell me if you don't want either"):** so picking a plan that never held a meeting can show "1 pending" for the order; and an input rejected and accepted again on a published day can too, which narrows D98.
     `asLeft`'s `landed`, `byHand`, `base`, `shelf` and `level`, `keepHandOrder`, `besideRows`, `amongLines`, `sideIn` and the record's `hand` go; `away` (D175) and `dayFromPlan` stay.
   - **"Order changed", the count** (`units.ts turnedByHand`): of two rows that stand the other way round, their times did it where the rule has them as they went out by that day's starts, and as they stand now by today's: a time typed and then sorted is the time alone, 1 pending. Anything else is an order.
   - **Its name:** everybody whose turn of two rows still stands, the newest last, with the newest's time ("Saber, Hunter"; `waiting.ts turned`), for every list that can be put in another order; "earlier" where one of them cannot be told. **A new time turns nothing, so whoever gives one is never named for an order.**
     **A drag by the mouse leaves its history line, as the ▲/▼ arrows do, in every list** (`ui/rowdrag.ts`: `logOrders`, `ordersOf`): without it "To go out" said "earlier" (Astra, 31 Dec; four lists of four, seen failing; this branch's own gap, not on `main`).
     **A turn is whoever's act made it:** a drag, a sort, an Accept (its input goes to its time), or the pick that brought in a plan on which it stood as the day went out (D4780's first reading). **What a pick alters of the plan it brings in is never the picker's:** that is an input that came on again since, on every plan alike (D4781), and is whoever put it on. Where the input has stood on the day since it went out and the plan never held it, the order is that plan's, and its picker's. So is every pair where a line wears another number than at the older act, and every arrival with no act on the day (`waiting.ts turnOf`, `pendlist.ts given`: filed, accepted, moved to the day, ALL AVAIL changed to named people). Both rows inputs', and two people did so: "earlier".
     The older tests' helper found the first form naming the picker (31 Dec, 14:35: Saber rejects and accepts on Plan B, Hunter only picks Plan A): nine cases near it, seven seen failing.
   - **The Common Programme:** its ALL and ALL AVAIL inputs stand by time (D955), those of one start as filed, whatever is dragged or sorted on the Ground Programme ([COMMON-ORDER-SILENT]); the signature reads them in that order.
   - **The ring:** each input a person's press brought onto the programme wears the board's just-added ring, by its number, so by every door alike (`sched-commit.ts`), on a published day one that went out too (the ring alone, no added row). A new time, a drag, an Undo, a Redo or a look rings nothing. One for ALL or ALL AVAIL is ringed on the Common Programme.
     It goes by the row, not by its place (`highlights.ts paintFreshAdds`; an added line of the Common Programme too, `publish.ts markStructuralAdd`), so a drag or an Undo never rings another line; ringed again, it has its whole time over again (`state/view.ts flashAdded`).
   - **A row that comes back by an Accept with another start than it went out with wears its mark** (D2619): `holderbase.ts remarkDay`, asked after an Accept (`ui/interactions.ts`), for the working-out finds nothing left to change there.
   - **THE SIGN (D4883, his "Yes to both", 31 Dec, in the place of D4881; D1625): the Ground Programme's own Auto sort button on the Scheduler Board turns amber while the times are out of order,** its words, its mark and its edge, and reads "Auto sort?"; the button about 6 pixels wider at all times, so the same size and place in both states (`board-html.ts sbSortBtn`, class `astray`; `.mbtn[data-sortsec].astray` as `.mbtn.red`). Up while `order.ts timesAstray(day)`: a timed line stands under one that starts later; a line with no time is not asked. Pointed at on a PC it says "Times out of order. Sort this section."; else "Sort this section", as today. The other sections' buttons stay as they are; no sign on Edit Schedule or View-only Sched. It stops nothing, counts nowhere and writes nothing. It is as wide as its longer words in whatever letters a device draws (a hidden line under it, `18-oil-board.css`), and is put right in place while the caret still holds the section, which is written again only as the caret leaves (`refreshSortSign`, beside `refreshWaveReports`). A cancelled line counts while its time shows (the agent's reading, to be told him). It is built with the rest, and the pull request does not merge without it: a meeting moved to an early time can be missed. The drawing: `D:/raptor-work/680/pub/qm/question-6.png`; it goes into the job's kept pictures.
   - **THE RING ON EDIT SCHEDULE (D4884, his "Yes to both", 31 Dec): an input accepted there wears the just-added ring on its line, on the Ground or the Common Programme, about 6 seconds; no other arrival or added line wears it there; not on View-only Sched or an older version looked at** (`interactions.ts`, the one Accept door of both screens; `view.ts flashOnWeek`; `highlights.ts paintFreshWeek`). The drawing: `D:/raptor-work/680/pub/ring/question-5.png`.
   - **Stored before this:** a list stored out of time order is drawn so (D56). The demo Monday alone was stored out of order (its last two lines): changed round in `engine/data.ts`, so its first screen stays as it is.
   - **Tests, red first:** `ui/ground-order.test.tsx`, 139: each act above on a typed item and on an input's row, a reload, Undo and Redo, plans, a version, a template, the count, the names and the ring; `ui/ground-order-week.test.tsx`, other weeks and a real reload; `ui/ground-order-names.test.tsx`; `ui/ground-cure.test.tsx`, `-2`, `-3` and `-4`, the cases the older design's judge wrote, held against D4882, with random runs held against the rule written out as a model; `ui/ground-visit.test.tsx`; `ui/ground-save.test.tsx`, a reading adds nothing and a save takes up; `ui/ground-arrive.test.tsx`, 55: the two Astras' cases, the plan's reader's (an input's dates over a day, two days and two weeks; the other squadron's day of the same date, by a plain admin and the master, both directions),
   `ui/ground-dates.test.tsx`, 31: a line moved, cut and stretched by its dates, by its window, its bar on the Calendar and the member, on the week on screen and on another, over plans, Undo and Redo, a version loaded, ALL AVAIL, 149's own Friday; 20 of them seen failing first; the Undo, the loads, the ring by every door, the numbers seen nowhere, the names;
   `ui/ground-ownership.test.tsx`, 20: each road by which a line leaves, over a load, a template, a plan, Undo and Redo, a reload, another week, and random roads (1 to 80 run); `ui/ground-rejected.test.tsx`, the plan's third reader's five; `ui/ground-load.test.tsx`: the design's checker's four, turned to D4885; `ui/load-inputs.test.tsx`, 42 (35 seen failing): an input rejected and accepted again, moved away and back, made a leave or put under Unavailable and back, one of two days, dragged back or not (the plan's fifth and sixth readers' case, 1 Jan); the plan's fourth reader's five faults, a deleted input, Fable's three, an older version, each day of an input of several days, the other squadron's, Unavailable, ALL AVAIL, Undo and Redo, a pick after a load, a day not published, the stored version the same after; `ui/load-inputs-random.test.tsx`: after every load on any road no input's filing and no other day changed and what the version and the day both have stands in the version's order (rounds 1 to 40 with an input often off and on again; the order put back as it was before fails round 10); `ui/leftout.test.tsx`, 22, and `e2e/oil-uncancel-load.spec.ts`: the box. The reader's five and the checker's eight were seen failing first; each rule of this design is broken on purpose, and must be caught;
     `ui/drag-named.test.tsx`: a real drag by the mouse and the arrows, in every list, names its hand and leaves its history line; `ui/ground-order-random.test.tsx`: two schedulers, any road, an input's dates, one away and stretched back with its week open or closed, and the other squadron's Friday among them, and only the acts above ever turn two lines (rounds 1 to 100 on each form tried);
     for the ring on Edit Schedule and the sign with the caret in the list, `ui/ground-ring-week.test.tsx`, the whole app mounted; for the sign, `ui/ground-astray.test.tsx`: up by a typed time, a member's new time and a drag; gone by a drag back, Auto sort and an Undo; none for a line with no time; on the Board alone, and on no other section's button; "N pending", the signatures and Sign unchanged by it.
     Older tests whose lines expect a sort at drawing, a freeze, or a drag kept through a sort or its own place for an input that comes back, are turned round by D4882, each named in the closing report (D4503; the list: `D:/raptor-work/680/pub/turned-4882.md`, `turned-4882-host.md`). `testing/pendbefore.ts`, the printed record of what is stored and signed, is written again in part, only the entries D4882 changes: compared old against new over 79 cases and 1,200 days it differs only by where a Ground row stands, and on 117 made-up days by an "Order changed" that is gone. A rejected input's line stood on some of those made-up days, which no button leaves; it goes now (`testing/pendworld.ts`), and code before and after was run over the same days again: the number is the same on every one, five days read otherwise, an input accepted again whose row now lands. The rule, the count and the names are each broken on purpose, one way at a time.
   **Kept from the build of D4785:**
   - **The note about a row left out (D175)** comes when any plan that lost the row to another day (of this week, or of a week saved with the row in it, as on the live app: `rowsLeftOut`) is first picked, however many plans or copies were passed between: the row lost is kept in `away` until then (the plan's check, 29 Dec: only the first pick said it). Two tests in `ui/plan-inputs.test.tsx`.
   **Tests:** `ui/plan-sheets.test.tsx`, 59: the three plans; a hand's order; every door that changes an input (its window, its card, a drop, a typed time, red box, CX, information only, Accept, Reject, Unavailable, a posting that runs, a person deleted, another week) with a parked plan looked at after it, after its Undo and its Redo, and picked. 18 of them were seen red first.
   `ui/plan-place-random.test.tsx`, pressed at random, made harder: roads over every plan, the four names one by one, drags and sorts, Undo and Redo, versions loaded and taken back.
   **From the last read, the same day** (`report7-opus.md`), each seen failing first: (v) a meeting's dates turn "till <date>" on or off: it names whoever made one day several, or several one, never one who moves the dates on after (`pendlist.ts inputEdit`, the fact `days`; the read of 29 Dec found the first form of it wrong, three readers apart); (vi) (iii) asked who last filed the meeting, and one rejected and put back where it stood took the name:
   it now names whoever's act moved the row (`engine/waiting.ts loaded`). (A third, on the drag, went out with (i).)
   Filed, rare names: [WAITING-NAMES-RARE]. **Filed, older:** [REFILED-READS-PENDING], [PICKER-WEEK-EDGE], [BROUGHT-BACK-ROWS], [MIDNIGHT-CLASHES]; an input of several days dragged on the Calendar to begin a day earlier keeps its row on the old first day (Astra, 31 Dec; to be pressed on the live app before it is filed). ([COMMON-ORDER-SILENT] and [RETIMED-THEN-DRAGGED] are mended here: 8 (iv).) Each is on the live app too, pressed there, and no worse here, so it is no fault of this job but a job of its own, in the backlog, and he is told each: "always mended" (D4782's second reading) is said of the faults of this pull request. (A row a load brought back of an input since gone is made by nothing now, D4885: what [BROUGHT-BACK-ROWS] says of it is of older saves alone, D56, and closes with this build.)

**Tests.** The readers' failing tests; rows 14, 16, 18, 19 and 27 in `whodid-shelves`, 28 to 36 in `whodid-inputs-people`, `whodid-lines-alike` and `whodid-oil`; a new `ui/plan-inputs.test.tsx` for §12, 1: filed, accepted, rejected, deleted, moved under Unavailable (an Other), moved to another day and
back, for one person and several, picked there and back over two and three plans, on a day not out and a published one, with Undo and Redo, a reload, the week left, a signed plan, the look at a plan, OIL answered or not, an amendment out and taken back.
`whodid-shelves-random` gets postings (all but Transfer), placeholders, sorts and versions loaded over lines alike. The count and the words with and without this round are the same but for §12, 1 and the mends of §12, 8.
Each test is seen failing first. All 1,503 tests of the 39 files run before stay green, but for those D4781, D4783, D4780, D4882 and D4885 turn round (D4885's: `../briefs/2027-01-01-load-build-report.md`), each named for him with its ruling (D4503).

**After it.** One blind read, two Astras and an Opus (D4341, D4782). What it or the walk then finds: a rare name is filed; one an ordinary press brings up is mended, and if it comes back, stop and tell him; a fault that hides a
change, or alters the count or the published day, is always mended (D4782). The read is done, and its mends (§12, 8) are read by themselves, fresh and blind, by two Astras and an Opus (D4341). Then the walk (planned by Astra, D4690).

## 13. A posting out that runs by itself (chat 729, 2 Jan 27; a fresh Fable's redesign, D4856)
Where this part and an earlier one differ, this part holds: §12, 8 still tells of `wentWithAll`, which goes here.

**Why.** A posting out with Delete runs by itself on its date (D2808) and cuts short, or deletes, the inputs of the person posted out. Nothing kept what it did, so the list worked it out from how the meeting looked afterwards ("its last day
is the day before the deletion and everyone in it is deleted": `pendlist.ts cutBy`, `wentWithAll`). Any ordinary edit before the night or after it made that guess name the wrong person, or nobody: a meeting made longer first, somebody put in after, the meeting
handed on, its days put back. Three rounds of reads each broke it anew.

**What is built.**
1. The run's own command keeps what it did to each input, as a person's command does: the input's own history lines (deleted, its dates, its people, a part of their own made) and where its line went (`m|<input>`). They carry no name (D2808) and say whose
   posting it was (`ELogRow.po`). `state/person-delete.ts applyDelete` says which inputs it touched, and for whom, as it does it (`state/deletiondid.ts`). Nothing is worked out later.
2. "To go out" reads those lines as any other, at the time the run happened: newer than what was typed before that night, older than what is typed after. Only as a name is given is such a line turned into whoever last set that person's posting
   (`pendlist.ts setOf`; D4780, §2, 7). `cutBy` and `wentWithAll` go. A person's seats stay as §2, 7 has them. An older history without these lines says "earlier".
3. Two postings of one night: a line about one person is that person's posting's; one about the whole input, the last of them; each input's move is told on its own line.
4. Those lines belong in "All changes", with no name (D263, D337, D2808), as a posting made today already lists them with the presser's. How they look there is drawn and shown to him first (D1625). Until he has seen it they are kept and not shown, in no
   list, dot or bubble (`editlog.ts unlisted`), and the listing is filed as owed: [POSTING-RUN-LINES].
5. **Beside it, from the same reads, each one ordinary press or a few:** a meeting over a weekend has its line in one of its two weeks, and every day of the other reads "not on the programme": each of those days that is out now names whoever put the line in the other
   week, or brought it (D4780); the "till" that comes back by itself as one day is made several again names whoever made it several.

**What does not change.** The number in "N pending", what is listed, every word but a name and its time, the signatures, the published record, the deletion itself and everyone's rights. What is saved gains the run's lines and their `po`.

**The papers.** `docs/ui-contracts.md` (who is named), `docs/data-schema.md`, `docs/data-model.md`, `docs/file-map.md`.

**Tests, each seen failing on the code before where it was wrong.** `ui/whodid-posting.test.tsx` (25) and `ui/whodid-weeks.test.tsx` (14): the three readers' cases and their neighbours: who is signed in as the day turns (nobody, a member, another admin), the run late, its date
changed by another, taken back and set again, two postings in one night, the other squadron's man, an older history, Undo and Redo after it. Fifteen breaks in `scripts/handpass/breaks/2027-01-02-row-moved.json`.

**After it.** One round of three blind readers, two Astras and an Opus (D4341), then the cases walked again. If the same fault is still there (a rare one is filed, D4782): stop, offer him the simpler way (such a cut says "earlier"), and wait (D4856).

**Three files outside the app's code, in the line above for the gate's count:** `scripts/find-your-way/routes.mjs` (two routes of the guide: Auto sort on the Ground Programme, and the "Left out" box after a load; D4634), `scripts/docsize.mjs` (the size limits of four rulings pages raised for this job's rulings, D3601) and `vite.config.ts` (the record rule, `src/testing/record-rule.ts`, set beside every scheduler test: a step that changes a published day keeps what it did).

## 14. Where an input's line stands on a plan that was parked as it came on (chat 729, 2 Jan 27; a fresh Fable's design, D4340)

**HE CHOSE IT ON 2 JAN 27 (D5000, his "A" to Question 15; the fresh Astra's redesign of D4856 skipped, this once).** What a person sees is the older fault of §12, 8 (iv) and [PLAN-ORDER-THIRD] come back, in the same piece (`levelGround`): another plan's lines turned round and "1 pending" nobody made. Its cause is another (a time given
after the input came on), but the rule goes by the fault. The plan's id is handed in by name (`drafts.ts dayFromPlan`'s `plan`). Where this part and an earlier one differ, this part holds.

**Why.** An input that comes on goes to its time on every plan of the day (D4882), and is written on a parked plan only as the live plan is left (D4785). A new time given in between moves no line on the live day, so it must move none there. The first mend, of the walk's case 3-11 (3), kept the start the
input came with (`Came.at`) and worked its place out at the pick. But its place also hung on the times the OTHER lines had as it came. Two meetings that came on while a plan was parked, one given a new time between, changed places at a pick, and "1 pending" showed on a day nobody had changed; with the
earlier of them on both plans it was so before that mend too. A version loaded took the start of the coming as well, though it is no plan of the day.

**What is built.**
1. The place is worked out at the one moment when all it hangs on is known: as the input comes on. For each plan of that day that is parked, the app reads the plan as a pick would show it at that moment (`engine/drafts.ts parkedAsNow`), lets the input come to it at its time, and keeps on the input the
   lines it came between there (`engine/schema.ts Came.plans`, by the plan; `engine/overlay.ts arrives`, called by `state/sched-commit.ts keepCame`). Read only: no day and no plan is written, for a member's command may write none (D1751). A week not on screen gives its plans from its saved copy
   (`engine/weekstash.ts stashPlans`).
2. As the live plan is left, or another plan looked at or picked, an input it has not, or has from before it left and came back, goes between those lines; where none of them is left, or an older save kept none, at its time (`levelGround`, `overlay.ts placeRows`). The plan's own lines and its dragged order stay.
3. A version loaded is a record of the day, no plan of it: an input it never had comes onto that list by the times of today (D4885's reading, D4882).
4. `Came.at` goes: nothing asks it any more.

**What does not change.** Which inputs are on (D4781, D4783), what "N pending" counts, the names, a drag, a sort, the live day's own order, the published record. What is saved gains `Came.plans`, on the input, and loses `Came.at`.

**What he sees.** Nothing new on screen. A plan picked no longer swaps two meetings nobody moved.

**Tests.** `ui/ground-load.test.tsx`: the two readers' three cases, each failing before. `ui/plan-place-random.test.tsx` asks the same rule of random days. Breaks: `scripts/handpass/breaks/2027-01-02-row-moved.json`.

**After it.** Two fresh Astras and an Opus read the mend alone (D4341), then the walk. If a pick still turns round two inputs nobody moved, on plans whose own lines are the same and in the same order, rare or not: stop and tell him (D5000, D4856); narrowed by §16 (D5002).
Not this fault: a load that puts an input the version never had at the time it has then (D5000, D4885), or that brings back the version's own order; an input that stands elsewhere among a plan's own different lines; a drag or a sort made on one plan alone.

## 15. A day template keeps the order of the day's inputs (D5001, 2 Jan 27)

The third walk met it: a template put on one plan sent the day's meetings to their times, so a pick of the other plan showed two of them turned round and "Order changed". Put to him as Question 16; he chose that a template never changes their order. A fresh Fable designed it (D4856); the brief: `raptor-port/docs/superpowers/briefs/2027-01-02-template-order-design-brief.md`.

**The rule.** The day's inputs keep the order they stand in, the template's lines the order they were saved in. The two are fitted together by taking, each time, whichever next line starts earlier; at one start the template's goes first. A line with no time goes in with the next line under it, in its own list, that has one; with none under it, at the foot.

**What is built.** One pure function, `engine/order.ts fitInputs`, asked by `engine/daytpl.ts applyDayTpl`. Gone: `placeRows` there, and `overlay.ts forgetPlaces` whole. Nothing new is saved and no input is written: the lines an input came between (`Came`) are asked only for a row no saved day holds, and the template's own command saves the day with every row on it. The inputs on the Common Programme (ALL AVAIL) stay out of the fitting.

**Why a line with no time is not simply last,** as the words told him would have it: a template whose first line has none would send every meeting above it; of 2,000 random pairs of tidy lists that left the times out of order in 550, this rule in none (the designer's count). When both lists are in Auto sort's order the result is Auto sort's.

**What he sees that he was not told,** to be told: that; a meeting out of time order holds back those under it (SAFETY 12:30 from the template stands above REVIEW 13:00 and LUNCH 12:00); a template saved out of time order stays so; at one start the template's line stands above the meeting (D4882); an input for ALL AVAIL stays on the Common Programme; "meetings" means every input on the Ground Programme.

**Tests.** `ui/ground-template.test.tsx` (17, 14 failing before); `engine/order.test.ts` (2,000 random pairs); a template among the random presses of `ui/ground-cure-2` and `ui/plan-place-random`. Breaks: `scripts/handpass/breaks/2027-01-02-template-order.json`. **Three tests restated by D5001 (D4503):** `ground-cure-2` F2, LUNCH DRILL REVIEW to LUNCH REVIEW DRILL; `plan-came-sheets`, a template put on the live plan, LUNCH REVIEW to REVIEW LUNCH; `ground-cure-4` 1, a template, the meeting over BRIEF and no longer under it.

**After it.** Two fresh Astras and an Opus read it alone (D4341), then a short walk. The stop of §14 stands.

## 16. A new input at its time on each plan: right as it is (D5002, chat 731, 2 Jan 27)

**Met by** both blind Astras, the Opus and the host: an input filed after a template was put on one plan can stand above another meeting there and under it on the other plan, so a pick turns the two round. `order.ts ruledPlace` weighs each plan's own list by itself; where that list is out of time order, more than one place fits equally badly and the lowest is taken. Older than §15, and met with no template where the plans' typed lines differ.

**His ruling:** that is right. Each plan follows the rules: the new one is at its time, and the one out of place waits for a drag or Auto sort. Nothing is built for it, now or later. Words: `../briefs/2027-01-02-template-order-his-words.md`.

**What stays a fault, and a stop (D5000, D4856):** a pick that turns round any two meetings nobody moved, save a new input and another meeting as ruled here; so too where a time given after both came on does it.
