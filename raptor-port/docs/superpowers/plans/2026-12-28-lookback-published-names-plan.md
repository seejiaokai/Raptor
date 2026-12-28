# Who "To go out" names: the second redesign (chat 628, 28 Dec 26)

Job [ASTRA-LOOK-BACK-FAULTS], branch `claude/lookback-published`, pull request 1088. High risk (the published record): part of that job's FULL check.
The Fable's redesign (D4340) cured the faults it was shown, and three blind reads found the same kind again. So by D4597 a fresh Opus and a fresh
Astra each redesigned it, blind. **The chat picked the Opus's** (whole, with its code: `../briefs/2026-12-28-lookback-published-redesign2-opus.md`).
**Its piece about plans was designed again (D4721, his one-off):** a fresh Fable and a fresh Astra, blind. The chat picked the Fable's
(`../briefs/2026-12-28-lookback-published-redesign3-fable.md`) with one rule of Astra's (`…-redesign3-astra.md`): §2, 9 and §10.
**Then he answered whose name it is (D4780, 29 Dec 26): by what each change belongs to.** That rule is §2, 11, and how it was reached is §11. Where §2, 11 and another part differ, §2, 11 holds.
Where those papers and this plan differ, this plan holds. It replaces §4 of `2026-12-28-lookback-published-as-built-plan.md` where the two differ.

Files it changes: raptor-port/src/engine/waiting.ts, raptor-port/src/engine/editlog.ts, raptor-port/src/engine/drafts.ts, raptor-port/src/engine/schema.ts, raptor-port/src/engine/hooks.ts, raptor-port/src/engine/listmatch.ts, raptor-port/src/engine/units.ts, raptor-port/src/engine/orderplaces.ts, raptor-port/src/state/changelines.ts, raptor-port/src/state/person-delete.ts, raptor-port/src/state/store.ts, raptor-port/src/ui/pendlist.ts, raptor-port/src/ui/rowlines.ts, raptor-port/src/engine/publish.ts, raptor-port/src/ui/Modals.tsx, raptor-port/src/ui/ChangesWindow.tsx, raptor-port/src/ui/histbubble.ts, raptor-port/src/engine/reorder.ts, raptor-port/src/ui/interactions.ts, raptor-port/src/ui/textedit.ts, raptor-port/src/engine/stores.ts

The number in "N pending", what is listed, every word of the list, the signatures, the published record and everyone's rights stay as they are.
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
3. **Where something changed and no record was kept, nobody is named** ("earlier", or blank where the list is blank today). Never a guess (D99).
4. The old reader of sentences in `ui/pendlist.ts` goes. What stays from the lines: an input's own facts, a person's own part, a person's SANS days and posting.
5. Two day notes with the same words that change places write no history line, for nothing anyone can see moved.
6. A change saved before its line was given (words typed in the Traffic window and saved by something else before the box is left) waits for its
   maker's next line. Another's change to that day, an automatic one, an Undo or a publish ends the wait, and nobody is named.
7. A person deleted is off their days by the deletion itself, on any week: "To go out" names whoever deleted them, or set the posting out
   that did, before the day went out or since (a reading, told him at the close). A posting out that runs by itself writes its lines with no
   name (D2808, a ruling on the bell's lines: using it here is a reading, told him too). A person's own part of a shared input that such a posting
   takes away still names nobody, as today.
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
     an input's row answers only where those lines are silent. A change to the input itself with no line of its own names nobody: whoever
     picked a plan did not make it. (That "meeting" means any input is a reading, D4780's fifth.)
   A line with parts from two of these names the newest part, each at its own time. One exception: what a plan brought is older than whatever was
   typed on that same plan (9). Of a deletion and a plan put in, whichever came first took the person off; a posting counts from its date.
12. **Each In-time line, Traffic line and note is followed from press to press,** not found by counting how many read the same. A note goes by its own
   id. A line has none, so the control that touched it says which one it was (`ELogRow.pl`, "lines:"). Where nothing says which of two
   lines that read alike was meant, every way it can have been is followed, and somebody is named only if every way names them.
   The count and its matching are untouched (D4532).
13. **SANS and postings by the day.** A line that changes which days a person is SANS, or posted out, keeps those days before and after ("person:days").
   The list names whoever last changed the answer for THAT day, not whoever later ticked another. SANS goes by the day itself (D2313).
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
| 13 | Saber deletes a meeting, moves it, rejects it or puts it under Unavailable; Hunter picks a plan made before it was filed | Saber |
| 14 | Saber puts a meeting back; Hunter picks another plan | Saber |
| 15 | Saber presses a meeting's red box; Hunter picks a plan that has it the other way | Saber |
| 16 | Hunter deletes Hex; Saber then picks a plan with Nomad in that seat | Saber, for Nomad in Hex's place |
| 17 | Saber picks a plan without Hex; Hunter then deletes Hex | Saber |
| 18 | Saber takes Nomad out of a meeting; Hunter picks a plan that has Nomad on a row | Hunter, for the one line that says both |
| 19 | Hunter loads an older version after a meeting was re-timed | Hunter |
| 20 | Hunter picks a plan that reads as AL1 does; AL1 is taken back | Hunter |
| 21 | No plan: Saber ticks SANS for Friday, Hunter for later days | Saber, on Friday |
| 22 | No plan: Saber gives one note, In-time or Traffic line the words "Hold", Hunter another | each his own line |
| 23 | No plan: Saber clears a line or a note and takes it off; Hunter clears another and types it back, or adds an empty one and takes it off | Saber |
| 24 | Two of the same placeholder on one row, put on by two people | each his own |
| 25 | Saber moves a meeting off the day, Hunter deletes it | Hunter |
| 26 | A plan's own row of a meeting that was rejected or deleted since | who rejected or deleted it |
| 27 | The app itself puts a meeting on, as a version goes out or is taken back | nobody, never the next to pick a plan |

**Fault 8 is a reading, told to him at the close.** D4167 rules that loading a saved version counts as a plan switch does, and a switch names the
switcher; it does not say who is named. The load has its own history line and made the difference, so its maker is known (D99). Today's plan said "earlier".

## 4. What it cannot know
- Lines kept before this build, past the history's 2,000 lines, or cleared in Admin → Data: "earlier". The demo data is cleared before the database step (D56).
- Two lines that read the same are each named by their own maker (§2, 12) but for these, which say "earlier" where two people could be meant: lines
  kept before this build; one of several alike left after a plan or a version came in; more than 64 ways it can have been. Where every way
  is one person's, he is named, at the newest of the times it can have been. Two alike dragged past each other leave no history, as nothing moved.
- Two of the same placeholder on one row, one taken off since: "earlier" where it could be either's.
- A line typed over by one person and taken off by another names who took it off.
- A meeting the app itself puts on as a version goes out or is taken back: no name, for nobody did it (row 27). That it then waits to go
  out though nobody changed it is older than this job: filed as [APP-PUTS-MEETING-ON].
- An order has one name, the newest hand among the pairs still turned (as today).
- A plan brought back whose note is gone (past the 2,000 lines, or a record that will not read): "earlier" for what it brings. Where the
  record that will not read stands between, what was done before it is not followed either.
- **Accepted, not fixed (D4182):** after "Clear edit history…" on Admin → Data takes only a stretch of the history, a day with several plans may name
  the wrong person for a change older than that stretch. The button goes at the move to the database (D1752). No cure, no test; not D4721's stop.
- Words typed in the Traffic window, never given a line, on a plan then set aside: "earlier" there. No presses are known that do it.
- Which changes belong to a plan's run goes by the order the history lines are kept in, as "since the day went out" already does: a PC
  clock set back between presses and a reload could misplace one.
- A meeting already under Unavailable as the day went out, whose row a plan still holds, then moved: likely nobody named (read in the code, not pressed).
- "What this day earns" names nobody, as today, even where one press did it: filed as [OIL-DECISION-NAME].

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
- **the shelves** (`ui/whodid-shelves.test.tsx`): rows 12 to 27, by the app's own controls (`test-support/waiting-doors.ts`);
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
- **Not built:** a day record for an input's own changes (§2, 10). A store named "—" is refused since 28 Dec. "No OIL earned" has no name today either:
  filed.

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
  meeting or person it is about), and says "earlier" where the app can't be sure. This plan is rewritten for it before it is built. **If a wrong name round plans turns up once more after that, stop and
  tell him** (D4721, until this job is live); the simple rule, whoever switched last, is no longer the one to recommend: he turned it down.

## 11. D4780's rule: how it was reached (29 Dec 26)
- **Two blind views, on his ask:** `../briefs/2026-12-29-lookback-published-names-opinion-fable.md` and `…-astra.md`. Both found his idea right and mostly built: what each plan holds already had a run of its
  own, and nothing on it went wrong. The wrong names came where a line about the day's or a meeting's thing met the plan's run. The Fable's shape was taken (two shelves, about 20 lines), with what only Astra
  had found (lines alike, SANS days, a meeting put back).
- **Built first as a trial** in a copy, by a fresh Opus. Nine files of the app, some 330 lines more than before. Larger than the Fable's 20: following each line (§2, 12) is about half of it. Astra's own
  shape was guessed at 310 to 520.
- **What the random check met while it was built:** the rounds that differed from its record, run by run (80 to 160 rounds a run): 41, 19, 4, 4, 2, 7, 3, 4, 2, 0, 2, 1. Each was looked into; from the fifth run on more
  than half were the check's own faults. The two rounds still open were then cured (a kept row
  of a meeting under Unavailable; the time of the earlier of one person's two presses), and **80 fresh rounds, 20,930 names, met no mismatch**: the first clean run held to the strict check. It shows such a name is rare now, not that none is left.
- **What that means for the stop in D4721:** a rare wrong name may still be there. The next one met is told him before anything more is built, and the walk has a list of its own for it
  (`../briefs/2026-12-29-lookback-published-walk-host.md`, §3).
