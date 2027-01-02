First sentence of the brief: "Not a walk: an opinion on a design, asked for by the owner himself."
Last sentence of the brief: "This is the last sentence of the brief: say what you think, not what you believe is wanted."

Reader: the Fable of the two, thinking level extra (xhigh). No app file changed. Everything of mine is in `D:/raptor-work/628/pub/o4-fable/raptor-port/src/zz-reader/`.

# Five sentences for the owner

1. Your idea is right, and for everything a plan carries (its boxes, rows, seats, lines, notes and orders) the app already works that way: each plan keeps its own run of changes, and that half held in every check, mine included.
2. But the three wrong names on the list of five are not a plan's changes at all: a hidden warning belongs to the day, and a meeting and a deleted person belong to the squadron, so sorting the history into "Plan A changes" and "Plan B changes" alone would cure none of them.
3. My pick is your idea finished: two shelves, "this plan's changes" and "the day's changes, whichever plan is live", each waiting line asking the shelf its own thing sits on, and a plan switch never taking the name for something on the day's shelf.
4. I tried that in a copy: about twenty changed lines cured four of the five and also three wrong names I found that are not on the list; for example Saber (142's master admin) puts in a plan that takes Hex (a pilot on the flight) off his seat, Hunter (142's second admin) deletes Hex an hour later, and the list then says Hunter took him off.
5. I am about 97% sure it cures the three wrong names of the five, about 90% for the fourth, it does not cure the fifth (the rare "earlier" after an amendment is taken back, which needs its own mend), and about 65% sure no other wrong name of this kind is left, rising to about 90% once the random check also files and deletes meetings, deletes people, hides warnings and loads versions, which it never did.

# 1. His idea, judged on the code

- **Already built, for the plan half.** `engine/waiting.ts lineOf` follows the parking and putting-in records back and returns exactly "the changes of the plan that is live". It does it without writing "Plan A" on a line, rightly: a plan's id is used again after a delete, and a copy shares its original's lines up to the copy, so one line can be two plans'.
- **Already built, for part of the day half.** An input's lines (`historyFor` → `get`) and Quals lines (`marks`, `postings`) are read straight through, whichever plan was live. That is why a meeting filed, re-timed or given a person keeps its name through a switch (my F1, F2, F3, K3 hold).
- **What it would solve if built more literally (a plan's name on each line):** nothing more for names. It could show something: "came with Plan B" on a waiting line. That is new on screen, so a drawing first; it is no part of my pick.
- **What it does not solve:** the five. Fault 1 is a hide filed on the plan's shelf by mistake (`editRowOf` asks `h.hands.hide`, the plan's run). Faults 2 and 3 are lines about a squadron's thing that also ask the plan's hand and let it win. Fault 4 is a record dropped, no plan in it. Fault 5 is what a plan brought, measured against an amendment since taken back.
- **What must be added for it to hold:** (a) the third pile, "the day, whichever plan", and hidden warnings moved onto it; (b) one rule where a line has a part on each pile; (c) "an input's own line first" where the line is about an input; (d) the two record holes (4 and 5).

# 2. The list that decides it

"Plan" = rides the plan's copy of the day. "Day" = one per day, whichever plan. "Squadron" = one for all days and plans.

| Thing, or act | Whose | Named from | After a switch today | Seen in |
|---|---|---|---|---|
| A box of the scheduler's own row (times, name, remarks, area) | Plan | the live plan's run | right | existing tests, the 10,000-name run |
| A row, wave, flight or jet of the scheduler's own, added or removed | Plan | plan's run | right | existing tests |
| A seat, a person on a scheduler's row | Plan; the person's going by deletion is the squadron's (both) | plan's run + `deletedBy` | **wrong** twice: given fault 3, and new FIND 6 | real-doors DELSEAT, my F4, F5 |
| A crowd (people listed on a row) and its order | Plan | plan's run | right; **wrong** when the other end of the line is an input (new FIND 7) | my G1 |
| In-time and Traffic lines | Plan | plan's run | right; words typed and not yet left at a switch read "earlier" by design | existing tests |
| Notes, a note made public | Plan | plan's run | right, by the same path as lines; not pressed under plans by me | existing tests without plans |
| Orders (rows, waves, jets, lines, people) | Plan | plan's run | right | existing F7 |
| Stores | Plan | plan's run | not pressed under plans; same path as boxes | existing F9 without plans |
| CX, red box, information only on a scheduler's own row | Plan | plan's run | right | existing F7 |
| A hidden warning, flagged again | Day (the code says so: "a saved plan carries no hides") | plan's run, the wrong shelf | **wrong name or none**: given fault 1, and two more shapes | hides-plans, my H2, H3 |
| An input filed | Squadron; its row on the day is worked out from it | input's own lines | right | my F1 |
| An input re-timed, retitled, its words | Squadron | input's own lines | right | my F2, K3 |
| A person added to or taken out of an input | Squadron | input's own lines | right (F3); wrong in the G1 shape | my F3, G1 |
| An input deleted, moved to another day, taken off, put under Unavailable | Squadron | input's lines and the plan's hand, the newer wins | **wrong**: given fault 2 | real-doors, taken |
| An input's red box | Squadron (D760) | input's line and the plan's hand, the newer wins | **wrong** where the plan's copy of the row is older (new FIND 8) | my R1 |
| An input's "information only" | Squadron | input's own line | right | my R1, R2 |
| An input's CX with its reason; hand-over; a cut part; Leave War approval; medical | Squadron | input's own lines | not pressed under plans | — |
| A row a plan keeps after its request is gone (D363) | Both | input's line | right name (the row stands, the list says "deleted", as ruled) | my K1 |
| A person deleted | Squadron | Quals / posting line | right alone (K2, G5); wrong against a putting-in (fault 3, FIND 6) | as above |
| A person posted out, archived | Squadron | posting line | right | existing tests |
| A Quals change (CAT, seat, ground crew, SANS, SXO) | Squadron | Quals lines | right | my G3 |
| A Logic setting (brief lead) | Squadron | the setting's own stamp | no plan in it; not pressed | read only |
| Public holidays, OIL policy, what the day earns | Squadron, worked out | no name, by design | cannot be wrong | read only |
| OIL switches on the day | Plan (in the day's copy) | no name, by design | cannot be wrong | read only |
| Day template | refused on a published day (D96) | — | no case | `ui/board.ts pickDayTpl` |
| A version loaded | An act on the live plan that also sets the day's hides and puts filings back (both) | plan's run | right (H1); **"earlier"** when a meeting changed since that version (given fault 4) | real-doors, my H1 |
| An amendment out | moves the line the day went out at | — | right | existing tests |
| An amendment taken back | — | — | **"earlier"** for what a plan put in meanwhile brought (given fault 5); else right | alback |
| Warnings new or cleared, "what this day shows" | Neither, worked out | no name, by design | cannot be wrong | read only |
| Copy, rename, delete of a plan | changes nothing of the day | names nobody | right | existing tests |

The pattern: every wrong name sits where a line about a **day's or squadron's** thing meets the **plan's** run. Nothing pressed on the plan's own shelf went wrong.

Why the 10,000 names missed all of this: `ui/whodid-plans-random.test.tsx` types start times of five rows and nothing else. No meeting, no deleted person, no hidden warning, no version loaded, no amendment taken back.

# 3. My pick

**His idea finished ("two shelves"). It is A in substance, but by one rule and a table, not five patches; not B, not C.**

Four small mends, all tried in copies (below), plus fault 5 on its own:
- **(b) Hidden warnings off the plan's shelf.** `ui/pendlist.ts historyFor`: a second list, every standing line since the day went out (`i > boundary && i >= wall && active(r)`), read by `handsOf` for `hide` only. About 3 lines.
- **(c) One line, two shelves.** `personEdit`: a deletion stands against a putting-in only where its line came first; what a plan brought gives way to what was typed on that plan, but against an input's line or a deletion it counts by its own time. About 6 lines.
- **(d) An input's own line first.** `editRowOf`: `by ?? h.hands.unit(u)` in place of `newest([by, h.hands.unit(u)])`, and the same for the red box. 2 lines.
- **(e) The load's record kept.** `state/changelines.ts elogDidNow`: the "as the day stands" comparison leaves out rows that came from inputs. 2 lines.

**Cost.** About 13 lines of code in two files (`ui/pendlist.ts`, `state/changelines.ts`), `engine/waiting.ts` untouched. Tests: the four given files, my three failing ones, and the random check widened (about 150 lines). It touches reading only, plus one record the writer used to drop. Undo, publishing, the count, the list's words and who may save what are untouched. The list's order follows by itself, since it uses the same stamp.

**Why not the others.**
- B makes today's wrong names the rule (Saber's deleted meeting says Hunter), and a copy, which changes nothing, would name the copier on every line. It also undoes a fix he was already told of: a mere look at another plan would rename everything.
- C is honest but empty on exactly the days two schedulers are trying alternatives.
- Stripping input rows out of what a plan brings (my mend "a") cured faults 2 and FIND 8 too, but I advise against it. On a published day a plan without a request's row unfiles that request (`ui/board.ts`, the switch's own note), and there the putter truly is the maker; "a" would leave that line with nobody.
- Keeping the names inside each plan's copy (as sign-offs ride it) would replace the one part that works and cure none of the five.

**The whole approach is not wrong.** A record per act plus a run per plan is sound. What was missing is the rule for which shelf a line asks.

**What would still go wrong under it, case by case.**
1. Fault 5 still reads "earlier" until its own mend. Sketch, not tried: on the line that takes an amendment back, keep a re-measured "what the plan brought" (the older issue → the withdrawn one, joined to the put's `base`), and have `actsOf` and `planPutIn` case 2 prefer it; about 40 lines in `changelines.ts` and `waiting.ts`. It is "earlier", not a wrong name, and can be filed.
2. Deleted before the put, and the plan's seat was already empty (my G4): the deleter is named. The plan's copy was stripped by the deletion, so the app cannot tell the two apart. Defensible.
3. A line made by two people names the later one: "Nomad replaces Hex" says the putter, with the put's time; who deleted Hex is in All changes.
4. Lost records read "earlier" as today: past the 2,000 lines, a record that will not read, Traffic words not left before a switch.
5. Not pressed, so another could hide there: a meeting's CX with a reason, hand-overs and cut parts, Leave War approvals, medical takeovers, a posting to SANS or overseas, an input over several days, three plans, Undo and Redo across these.

# 4. How sure

- **Faults 1, 2, 3 cured: 97%.** Seen: with b, c, d in a copy of the list, hides-plans 3/3, taken 4/4, real-doors MOVED, DELETED and DELSEAT green, and still green: whodid 29, whodid-plans 29, roads 12, twohands 21, doors 72, pendwho 27, whodid-random 4, and the 10,000-name random run.
- **Fault 4 cured: 90%.** Seen: with e in a copy of the writer, real-doors 8/8; with e off, the same two fail again (so the copy was the one running); five who-did suites still green. Unknown: the rest of the suite, which I was told not to run.
- **Fault 5: not cured by the pick.** About 60% that the sketch above works first time.
- **All five by the pick alone: no. Four of five: about 87%.**
- **No other wrong name of this kind left: 65%.** Rests on: 20 further cases pressed, 14 held, 3 new wrong names found (4 failing cases) and 2 more shapes of fault 1, all in the same two places and all cured by the same mends. Against it: the list in point 5 above, and a random check that has never left the plan's shelf.
- **The one check that would raise it most:** widen `whodid-plans-random.test.tsx`. Give its three hands a meeting to file, re-time, delete and take off, a person to delete, a warning to hide and flag, a version to load, an amendment to take back; give its own table a second shelf. I would put the figure near 90% after a clean run.

# 5. What the owner loses

- **A (mend the five where they stand):** nothing he has today. The risk is the one already met four times: the three I found today are not among the five, so five patches would have left three wrong names.
- **B:** after anyone picks or copies a plan on a published day, every waiting line says that person and that time. Saber (142's master admin) deletes a meeting at 09:00, Hunter (142's second admin) looks at Plan A at 10:00, and the list says Hunter deleted it. "Who changed this?" stops being answerable on those days.
- **C:** after a switch every line that was waiting says "earlier" until the next amendment. Nothing false, nothing useful; he reads All changes and works it out by hand.
- **His idea alone, no day shelf:** what he has today. A plan's own lines keep their names; the hidden warning still shows no name from the other plan, a deleted meeting still takes the switcher's name.
- **My pick:** nothing he has today. "Earlier" stays only where the app honestly cannot know.

# The new faults

All on a published day with two plans. Failing tests run against the app as it stands.

**FIND 6. Deleted after the putting-in. Wrong name.**
- Steps: the day goes out from Plan A with Hex in the seat; Plan B has that seat empty (or Nomad in it). Saber picks Plan B at 10:00: "Hex taken off, Saber". Hunter deletes Hex at 11:00. The same line now says Hunter, 11:00. Nothing on the day changed.
- Cause: `ui/pendlist.ts personEdit`, `(brought && !on && deletedBy(h, person)) || hand`: once the hand is a putting-in, any deletion wins, whenever it was made.
- Fix: `const del = on ? null : deletedBy(h, person)`; `const by = (brought && del && before(del, hand) ? del : hand) || del`, with `before` by `t` then `seq`.
- Test: `f1-probes.test.tsx` F4 and F5: 2 failed of 6 ("expected [ 'Hunter' ] to deeply equal [ 'Saber' ]"). With the mend: 6/6.

**FIND 7. One line, a part from an input and a part from a plan. Wrong name.**
- Steps: Nomad is in a meeting; Plan B also has Nomad on MASS BRIEF. Saber takes Nomad out of the meeting at 09:00 ("Nomad taken out, Saber"). Hunter picks Plan B at 10:00. The line becomes "Nomad: Review → MASS BRIEF" and still says Saber, 09:00, who never put him there.
- Cause: `personEdit` ends `newest(found.length ? found : base)`: what a plan brought loses to anything found, even an older hand from another shelf. Same line as given fault 3.
- Fix: track `typed` (a hand from the plan's run that is not a putting-in); end with `newest(typed ? found : [...found, ...base])`.
- Test: `f2-probes.test.tsx` G1: 1 failed of 4. With the mend: 4/4.

**FIND 8. A meeting's red box. Wrong name.**
- Steps: a meeting is filed, "+ Alt Plan", its red box is put on, the day goes out. Saber takes the red box off at 09:00 ("flagged → not flagged, Saber"). Hunter picks the other plan at 10:00: the line says Hunter.
- Cause: the other plan's copy of the meeting's row is older, so the put's `base` holds `b|gr:<row>.prog|2: ['1','0']`; `editRowOf` (`it.axis === 'input'`) takes `newest([...found, h.hands.unit(u)])` and the put is newer. Same family as given fault 2, another path.
- Fix: `found.some(Boolean) ? newest(found) : newest([...found, h.hands.unit(u)])`; and for fault 2, `return by ?? h.hands.unit(u)`.
- Test: `f5-probes.test.tsx` R1 red box: 1 failed of 4. With the mend: 4/4.

**Two more shapes of given fault 1** (`f3-probes.test.tsx`, 2 failed of 3): hidden by Saber and sent out in AL1, flagged again by Hunter on Plan A, back on Plan B the line has no name (H2); hidden by Saber on B, on A the line has no name beside Hunter's typed time (H3). Both green with mend b.

The mends as tried, each marked "THE READER'S MEND": `zz-reader/pendlist-fixed.ts` (a to d, switched by the `MEND` environment word, default `bcd`) and `zz-reader/changelines-fixed.ts` (e). The switches are for the trial only.

# What I ran, and what I did not check

Ran, one file at a time: the four given files as they stand (hides-plans 2 failed of 3; real-doors 5 of 8; taken 2 of 4; alback 1 of 2). My probes f1 to f5 as they stand (results above; f4 3/3). Then the same files through wrappers that swap in my copies: `x-*.test.tsx` (the list's copy) and `y-*.test.tsx` (the writer's copy too); results in section 4. One run returned PC BUSY and was run again later.

Not checked:
- The whole suite, a build, the browser.
- Fault 5's mend, which is a sketch.
- Mend "a", which I ran only on the given tests and my probes, not on the existing suites.
- The cases in point 5 of section 3.
- A person deleted on the demo week as the live app runs today: the cutoff is the calendar's today, so faults 3 and 6 need a week still to come.

Note for the host: the `x-` and `y-` wrappers import other test files, so running the whole `zz-reader` folder runs those twice. `f2-log.txt` to `f5-log.txt` there hold each probe's list and the last history lines.

FIND 1 | TODAY | Saber (142's master admin), then Hunter (142's second admin) ; Edit Schedule, a published day with two plans ; Saber on Plan B hides a warning (✕) ; Hunter picks Plan A, flags it again (↺), hides it again (✕), picks Plan B, opens "N pending": the hide says Saber (and from Plan A it has no name) | D99: breaks it
FIND 2 | TODAY | Saber, then Hunter ; Inputs, then Edit Schedule on a published day whose other plan was made before the meeting was filed ; Saber deletes the meeting (or moves it to another day, takes it off, puts it under Unavailable) ; Hunter picks the other plan, opens "N pending": says Hunter | D99: breaks it
FIND 3 | TODAY | Hunter, then Saber ; Admin → Users, then Edit Schedule on a published day of a week still to come, the other plan with another person in the seat ; Hunter presses Delete account twice for the person in the seat ; Saber picks the other plan: "X replaces Y" says Hunter | D99: breaks it
FIND 4 | TODAY | Saber, then Hunter ; Edit Schedule ; Saber publishes a day holding a meeting, changes a time, re-times the meeting, puts AL1 out ; Hunter loads the Original onto the working copy (two taps): the lines read "earlier" | D99: breaks it
FIND 5 | TODAY | Saber, then Hunter ; Edit Schedule, a day with two plans ; Saber types a time on Plan B, picks Plan A, publishes, types the same time on Plan A, puts AL1 out ; Hunter picks Plan B, takes AL1 back: "earlier"
FIND 6 | TODAY | Saber, then Hunter ; Edit Schedule on a published day of a week still to come, then Admin → Users ; Saber picks the plan that has the seat empty or another person in it ; Hunter presses Delete account twice for the person who sat there, opens that day's "N pending": the line Saber made now says Hunter | D99: breaks it
FIND 7 | TODAY | Saber, then Hunter ; Inputs, then Edit Schedule on a published day whose other plan has the same person on a programme row ; Saber takes the person out of the meeting ; Hunter picks the other plan: "person: meeting → row" says Saber | D99: breaks it
FIND 8 | TODAY | Saber, then Hunter ; Edit Schedule ; Saber files a meeting, presses "+ Alt Plan", presses the meeting row's red box, publishes, presses the red box again ; Hunter picks the other plan, opens "N pending": says Hunter | D99: breaks it