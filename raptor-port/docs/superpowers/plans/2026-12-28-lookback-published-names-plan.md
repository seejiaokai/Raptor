# Who "To go out" names: the second redesign (chat 628, 28 Dec 26)

Job [ASTRA-LOOK-BACK-FAULTS], branch `claude/lookback-published`, pull request 1088. High risk (the published record): part of that job's FULL check.
The Fable's redesign (D4340) cured the faults it was shown, and three blind reads found the same kind again. So by D4597 a fresh Opus and a fresh
Astra each redesigned it, blind. **The chat picked the Opus's** (whole, with its code: `../briefs/2026-12-28-lookback-published-redesign2-opus.md`).
**Its piece about plans was designed again (D4721, his one-off):** a fresh Fable and a fresh Astra, blind. The chat picked the Fable's
(`../briefs/2026-12-28-lookback-published-redesign3-fable.md`) with one rule of Astra's (`…-redesign3-astra.md`): §2, 9 and §10.
Where those papers and this plan differ, this plan holds. It replaces §4 of `2026-12-28-lookback-published-as-built-plan.md` where the two differ.

Files it changes: raptor-port/src/engine/waiting.ts, raptor-port/src/engine/editlog.ts, raptor-port/src/engine/drafts.ts, raptor-port/src/engine/schema.ts, raptor-port/src/engine/hooks.ts, raptor-port/src/engine/listmatch.ts, raptor-port/src/engine/units.ts, raptor-port/src/engine/orderplaces.ts, raptor-port/src/state/changelines.ts, raptor-port/src/state/person-delete.ts, raptor-port/src/state/store.ts, raptor-port/src/ui/pendlist.ts, raptor-port/src/ui/rowlines.ts, raptor-port/src/engine/publish.ts, raptor-port/src/ui/Modals.tsx, raptor-port/src/ui/ChangesWindow.tsx, raptor-port/src/ui/histbubble.ts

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
4. The old reader of sentences in `ui/pendlist.ts` goes. What stays from the lines: an input's own facts, a person's own part, hidden warnings.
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

## 3. The eleven faults and what the list will say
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

**Fault 8 is a reading, told to him at the close.** D4167 rules that loading a saved version counts as a plan switch does, and a switch names the
switcher; it does not say who is named. The load has its own history line and made the difference, so its maker is known (D99). Today's plan said "earlier".

## 4. What it cannot know
- Lines kept before this build, past the history's 2,000 lines, or cleared in Admin → Data: "earlier". The demo data is cleared before the database step (D56).
- Two lines that read the same: which copy is whose cannot be told, so each waiting line names one hand whose act on that wording still stands. The day
  went out with "Alpha" twice: Saber takes one and Hunter the other, one line each; Hunter takes the other and types it back, one line, Saber's.
- An order has one name, the newest hand among the pairs still turned (as today).
- A plan brought back whose note is gone (past the 2,000 lines, or a record that will not read): "earlier" for what it brings. Where the
  record that will not read stands between, what was done before it is not followed either.
- **Accepted, not fixed (D4182):** after "Clear edit history…" on Admin → Data takes only a stretch of the history, a day with several plans may name
  the wrong person for a change older than that stretch. The button goes at the move to the database (D1752). No cure, no test; not D4721's stop.
- Words typed in the Traffic window, never given a line, on a plan then set aside: "earlier" there. No presses are known that do it.
- Which changes belong to a plan's run goes by the order the history lines are kept in, as "since the day went out" already does: a PC
  clock set back between presses and a reload could misplace one.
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
- every control in the design's §4, one hand: that hand is named;
- **the standing rule:** a step that changes a published day leaves a record on a history line, held in every scheduler test (`testing/record-rule.ts`, its own test beside it). A test that writes straight
  into a day, as no control does, says so in words (`noRecordAsked`), where it writes: nineteen files do (each step looked at one by one, 28 Dec; no real button was among them);
- the lines that stood are crossed exactly where the count says "new order"; the count is the same with and without this build.

Three tests change what they expect (D4503), all to be told him: `pendwho.test.tsx`, a plan switched back to names who put the person on it, at that
time, where it named whoever switched (§2, 9: D99); the test that each box has a table of its parts (`BOX_PARTS`, whose table goes) becomes "every
kind of waiting change has its place in the record"; and `orderplaces.test.tsx`'s Traffic case, which wrote two boxes in one save, uses the window.

## 6. Speed and size
About 2 ms more for an edit on a published day, measured in the test runner on his PC; opening the list gets quicker. To be timed on a phone-sized
run before the walk. A list of 40 lines re-ordered 40 times opens in 5 to 8 ms, against 11 before the build. A usual record is 70 to 800
letters, a plan switch some 160 on top of what it changed; one full stop put to one of eight long day notes keeps some 2,000 (each line kept once).

## 7. The papers it corrects
`ui-contracts.md` (a line deleted and typed again "names nobody": now its hand; whose name shows with several plans), `data-schema.md` and
`data-model.md` (the record on a history line, a plan's mark),
`file-map.md`, and §3 and §4 of the as-built plan (an In-time drag keeps its own line and words).

## 8. The check
A fresh Astra and a fresh Opus read this plan and its trial code before it is built (D4340). After it: two Astras and one Opus, blind (D4341), with the
small fixes of 28 Dec. Then the walk, with a case for each row of §3. For the piece about plans, each designer worked blind on the
code as it stood, and the chat ran each trial against the other's tests. A fresh helper checks this rewrite against his rulings and the rest of the plan
(D4171). The three code readers read it as built.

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
