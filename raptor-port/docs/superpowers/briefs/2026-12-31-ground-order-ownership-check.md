SOUND

The design's rule for whose line a row is holds on every road I pressed. A line that left never came back by itself, and FIND 1 to 3 of the plan check are ended.

The build is not ready to go on as it stands. It has two faults (1 and 2 below) that the code before the job did not have. Both are slips against the design's own words. Mend both, with their tests, before anything is built on it. There is also one departure from a ruling's words (3).

**The closest call is Fault 1; weigh it yourself.** The design's point 6 settles what must happen: only "a filing explicitly held unplaced" is left off. It never says where a published version remembers that, and the build guessed wrongly. I call it a slip because the cure stores no new kind of value; it keeps the same `null` in the version's own copy of the input. A stricter judge could call it a gap in the design. Either way, one sentence must be added to the design.

**What I ran**
- As found: 165 random roads of 22 or 45 presses, plus about 60 set scenarios, most of them also on `3b8ad06195`.
- With both cures: 105 random roads.
- On the old code: 75 random roads.

## Faults

**Fault 1. Loading the version that is out takes a live meeting off every programme, though nobody rejected it. A slip of the build.**
- **Presses:** Nomad (142's member) has Review filed from last Friday to this Friday, so its line is on last Friday. Saber (142's master admin) publishes this Friday, makes the dates this Friday only (Review lands there, 1 pending), then presses "Load onto working copy" on the version that is out.
- **Seen:** Review is on no day. The list says only "till 17 Jul" → "(no remarks)". The next amendment goes out without Review and leaves 0 pending.
- **Second road (J2):** reject it on last Friday, accept it on this Friday, load. It is off everywhere with 0 pending. The same presses inside one week put it back on its earlier day.
- **Who:** the same for Saber, Hunter (142's admin) and Kestrel (149's admin). Two of my random roads (119 and 169) also hit it.
- **Before the job:** right on both roads.
- **Breaks:** D98, D4781, and the design's point 6.
- **Cause:** `omittedByLoad` reads the version's filing `''` as "held unplaced". It is also `''` when the line stood in another week.
- **Smallest cure (pressed):** `dayInputsFrozen` keeps `came: null` when it is null, and still drops numbers. `omittedByLoad` and `dayAsLoadLeaves` read `snap.inp[id].came === null` instead of `fil[id] === ''`.
- **Failing tests:** J1 and J2, three people each.

**Fault 2. A version that went out with a kept row (D363) loses that row when its rejected meeting's dates come back, and a load cannot restore it. A slip of the build.**
- **Presses:** Review is dragged below BASE and Friday is published. Saber rejects it, moves its dates to Thursday, loads the Original (the row stands as a kept item) and amends. He then makes the dates Friday again.
- **Seen:** the row vanishes: "1 pending, on the programme → removed (earlier)". Loading the version out says "already at AL1" and still leaves 1 pending.
- **Second road (J4):** if it was accepted on Thursday and then moved to Friday, the load cannot put back the order that went out.
- **Before the job:** 0 pending on the first road; the order was kept on the second.
- **Breaks:** D98, D363. The design's words: a historical item "owns no input line", and a load "restores the rows it had in its own order".
- **Smallest cure (pressed):**
  - `reconcileRequestRows` keeps a kept row while `offProgramme(r)`.
  - `markKept` does not clear `kept` while `acc` is `'r'`.
  - `comeAnew` stops skipping kept rows.
- **Failing tests:** J3 and J4.

**With both cures**
- J1 to J4 pass. My other scenarios changed only on the fault lines.
- Eleven older and new test files give 359 passes and the design's same two known red tests.
- No new kind of fault appeared on the 105 roads.

**Fault 3. A scheduler's change of kind does not bring a rejected meeting back on a published day. This is the DESIGN, on purpose.**
- D4781's row says "a scheduler who gives it another kind also brings it back (D1399)".
- On a draft day it lands. On a published day it wakes, stands nowhere, shows 1 pending, and the next amendment goes out without it at 0 pending.
- The old code was no better: it stayed off, then popped back after the amendment as a change nobody made.
- **Cure (pressed):** leave out the kind-change line in `inputedit.tsx` and its line in `keepCame`. It then lands, 1 pending, and goes out right. This breaks one design test and one line of `reqonerow` (`acc` "woken" undefined).

## The eight questions

1. **`came = null`.**
   - Set where nobody meant it: only Fault 1.
   - Right on these: filed since, moved away and back, ALL AVAIL then named again, stretched, cut, a member's new time, another version, the same version twice, Undo, Redo, and a reload from storage.
   - The other squadron's meeting that day was untouched with Saber, Hunter and Kestrel each loading.
   - It stays off after Unpublish, a plan pick and a template, as the design says.
2. **Counts after a load.** As before the job, apart from D4882's order changes and Faults 1 and 2. The question before the load gives the wrong number in one case, and the old code does the same: a published meeting moved off the day reads "Discard 1 edit" and nothing changes.
3. **Published record.** I read the issued copy after each amendment. No rejected or deleted meeting went out except D363's kept rows. A live one was left off with nothing pending only by Faults 1 and 3.
4. **Accept.** Always one line, on the day pressed, at its time, with the ring. A meeting nobody has saved in another week now shows its right day (the old card wrongly offered Accept), and is acceptable again once rejected.
5. **Template.** Right for every case you listed, with Undo and Redo exact. It is refused on a published day.
6. **Change of kind.** A member's change keeps it rejected everywhere. For a scheduler's change, see Fault 3.
7. **Warnings, crew list, OIL.** All follow at once. OIL credit is the same as before the job.
8. **What could be left out.**
   - The kind-change rule in Fault 3.
   - The dormant-copy filter in `acceptInput` and the `(out && !t)` skip in `landRequests`. With both out, ten test files gave the same results. I did not run random roads without them.

## GitHub's older tests

- **(a) `unitswitch`, four tests: the test's setting is wrong (D4781).**
  - No button leaves a rejected input's row on a day. Reject and the ✕ both take it out; only a D363 kept row can stand there, as its own item.
  - With the row taken off as the buttons do, old and new agree on all but 5 of 800 made-up day runs.
  - On four of those the old code counted an order change although the order was the same. The fifth lists the same changes in another sequence.
- **(b) `al-older` test 4: the test's setting is wrong (D4781).**
  - No door does it; `writeDelete` has no caller in the app.
  - By the store call the row lands again at once, 0 waiting. By its ✕ it is rejected, 1 waiting. A typed row taken off gives 1 waiting, so the test should use a typed row. I did not run the test with that change.
- **(c) `whodid-shelves-random`, round 11: the app is right, the test's record is wrong.**
  - TALK4 is off: Hunter's load left it off, and taking AL2 back is not an arrival.
  - Against the version now out, what waits is that it was filed, so "filed, Kestrel 08:25" is right (D4780, D4781).

## What the builder must watch
- Add to the design: "a published version keeps the unplaced decision in its own copy of the input."
- With cure 2, accepting onto a day with a kept row goes to its time, but the question then said "Discard 2" with 1 pending.
- After a load leaves a meeting off, cutting its last day still leaves it off until Accept or a new first day.

## Not pressed
- A real browser, a type check, the whole suite, and `unitswitch` and `al-older` with the cures.
- A person shared between squadrons.
- I read the design before writing how a cure could fail, so D4871's point 4 was not kept in that order.

The worktree is back at `a0ff546a2e`, with only `raptor-port/seen.txt` untracked. Copies are in `C:/Users/User/AppData/Local/Temp/claude/s/695513465128/scratchpad/judge/`:
- `tests/zz-judge-e.test.tsx` (J1 to J4), which needs `tests/zz-judge-kit.ts` beside it
- `cures.diff`

FIND 1 | TODAY | Saber (142's master admin) ; Inputs and Edit Schedule, this Friday ; Review filed last Friday to this Friday, publish this Friday, make its dates this Friday only, Load onto working copy on the version that is out, publish the amendment: Review is on no day and goes out missing, 0 pending | D98: breaks it
FIND 2 | TODAY | Saber (142's master admin) ; Edit Schedule, a published Friday ; Reject Review, move its dates to Thursday, load the Original, publish the amendment, make its dates Friday again: its row vanishes, 1 pending, and loading the version out leaves 1 pending | D98: breaks it
FIND 3 | TODAY | Saber (142's master admin) ; Inputs, with Friday published while Review was rejected ; change Review from Meeting to Training, publish the amendment: Review is live, on no programme, 0 pending | D4781: breaks it
FIND 4 | NOT THE APP | src/engine/unitswitch.test.ts with src/testing/pendcases.ts: sets a rejection and leaves its row standing
FIND 5 | NOT THE APP | src/ui/al-older.test.tsx, test 4: takes an input's row off by a store call no button makes
FIND 6 | NOT THE APP | src/ui/whodid-shelves-random.test.tsx, round 11: its record wants the loader's name for "filed"