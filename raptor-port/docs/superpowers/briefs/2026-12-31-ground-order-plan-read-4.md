**HOLDS.** "Load onto working copy" of one day still takes a meeting off another day, or puts a rejected one back on another day. Neither is in the plan. All presses below are by the app's own controls in `D:/raptor-work/680/pub/brk` at `57419b8a00`. "Before" is the code at `3b8ad06195`, run on the same tests in a copy of mine.

## What must change

**A. A load takes a meeting off another day (F1, F8).** U22's rule "one the loaded version itself held left off, whatever became of it since" has no exception for a line that stands on another day. The same part says "A line on a day of another week is never cleared by a load".
- **F1a, one week.**
  - Presses: Saber (142's master admin) loads Thursday's Original, which leaves off a Thursday–Friday meeting. He publishes that, accepts the meeting on Friday and publishes Friday. He types a line on Thursday and loads Thursday's own published version.
  - Seen: the meeting is off Friday, "1 pending", and Friday's next amendment goes out without it. The question said "Discard 1 edit". The note said "Thursday is back to AL2. Viewers still see AL2. 1 request stays as filed because it covers another day."
- **F1b, two weeks.** Loading Monday empties last Friday.
- **Before (F1):** on the same presses, loading Thursday or Monday moved nothing on the other day.
- **F8.**
  - Presses: a Friday–Monday meeting is rejected and Monday goes out so. It is accepted on Friday and published. Monday's own version is loaded.
  - Seen: the meeting is off Friday. The note says nothing of it.
  - Before: it stayed on Friday, though its filing was already changed wrongly.
- **F1 is a slip of the build.** The design's own table says "the other day".
- **It is close to Fault 1 of the design's check**, whose cure is in: there too, loading the version out took a live meeting off a day it stood on. Whether that is "the same fault still there" (D4871, point 5: stop and tell him) is for the host to judge.

**B. A load puts a rejected meeting back on another day (F7).**
- Presses: a Friday–Monday meeting, both days out. It is rejected on Friday and Friday is published so. A line is typed on Monday and Monday's own version is loaded.
- Seen: the meeting stands on last Friday again, "1 pending". The note says nothing.
- Before: the rejection was already undone, but the meeting stayed off the programme.
- Cause of F7 and F8: `publish.ts filingRestorePlan` looks only at the week on screen for "another day it covers". The older landing rule hid most of the harm, and this design removes that rule. This is a gap in the design.

**C. The version that is out, loaded, no longer gets the day there (F2).**
- Presses: a Thursday–Friday meeting is rejected on Thursday and published so. It is accepted again, then the published version is loaded.
- Seen: "Discard 0", and the meeting stays. On the Friday–Saturday form I read the note: "Friday is already at AL1. 1 input moved onto the programme since publishing stays there, pending."
- Before: it went off, with 1 still pending for the filing. A one-day meeting is right in both.
- This is a gap in the design: U22 does not name a meeting the loaded version had rejected, where its filing cannot be set back.

**D. OIL of a meeting a load left off (F5).**
- Presses: a Saturday meeting with OIL answered Yes goes out in AL1. The Original is loaded and published as AL2.
- Seen: AL2 has no such meeting and nothing waits, yet Nomad (142's member) still earns OIL from it, in the published version too. The same meeting rejected earns nothing.
- Before: AL2 also paid, but the meeting came back by itself with 2 pending. Now nothing shows it.
- The plan must say that a left-off meeting earns nothing, or he is asked.

**A cure I tried in a copy of my own (two files, three places):**
- `omittedByLoad` skips a meeting whose line stands on another day (`standsOn` on the other days, `rowElsewhere`).
- `omittedByLoad` also leaves off one the loaded version's own inputs have as rejected.
- `filingRestorePlan` leaves as filed an input that also covers a day of another week.

With it F1a, F1b, F2, F7 and F8 pass, as do `ground-load` 12, `ground-ownership` 20, `ground-rejected` 5, `reqonerow` 20 and `plan-inputs` 54. No more was run on it. It is offered as evidence, not a design.

**To put into words, holding nothing:**
- `came` null keeps no day. After Friday's load, a Wednesday–Friday meeting cut to Wednesday and Thursday stands nowhere (F3). The design's check knew this.
- A meeting left off while ALL AVAIL, then given to Pike, comes onto Friday (F4). U21 allows it ("from one to the other is an arrival"). U22's "stays off … an Accept, or a move away and back" does not name it.
- `came` null keeps no squadron either (FIND 6). By a test's call, a meeting 142 left off was handed to a man of 149. It stood on no day of 149's. Once 149 had accepted and published it, 142's load by the master admin took it off 149's published Friday, and 142's own admin was refused the load. The people picker offers one squadron's people, so I know no presses for it today.
- §3 row 27 and U9 still say the app puts a meeting on by itself. The turned test in `whodid-shelves` says it has nothing left to put on.
- "Discard 2" beside 1 pending after an Accept over a kept row (F6). Known to the design's check.

**Right where I pressed:**
- Left off, it stayed off through a member's new time, another kind, other people, a later end, an amendment, plans, another week, Unpublish, Undo and Redo.
- A version with a kept row, loaded again.
- One-day meetings rejected or accepted, then loaded.
- Random roads found F2, F7 and F8 by themselves: 40, then about 190 of 231, stopped by me.

**Not checked:** a browser, a type check, the four signatures beside each find, the ring and the amber sign on screen, the random roads on the code before, and a reload from storage.

## The lines
U1 AGREES D4340 "a fresh Fable finds the cause and redesigns, and Opus builds": the history of the redesigns
U1 AGREES D4780 "The app finds the name by what the change belongs to: its plan, the whole day, or the meeting or person it's about": "by what each change belongs to"
U1 AGREES D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": §12 named as holding
U1 AGREES D4782 "are mended in one last round and read once more, then come the walk and going live": the last round
U1 AGREES D4783 "it is off every plan of that day, the Other until it is moved back to the Ground Programme": §12 named
U1 AGREES D4785 "picking it pastes that sheet over the live copy just as the sheet stands, nothing worked out": §12 named
U1 AGREES D4882 "a new time never moves a line, a typed item's or an input's, whoever gives it and wherever": §12 named
U1 AGREES D4883 "its own Auto sort button on the Scheduler Board turns amber, its words and its edge only": §12 named
U1 AGREES D4884 "wears the just-added ring on its line there, the same cyan box for the same 6 seconds or so": §12 named
U1 APART D4871: who redesigns a returning fault from 31 Dec on; U1 tells only the earlier rounds
U1 APART D4004: where the keys go after an OIL list closes; U1 gives no answer about keys
U1 APART D865: what the note after a load or a switch says; U1 gives no note
U1 APART D98: a day back to what went out shows nothing pending; U1 gives no count
U3 AGREES D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": named as a change to the number
U3 AGREES D4783 "it is off every plan of that day, the Other until it is moved back to the Ground Programme": the same
U3 AGREES D4882 "An input that comes onto the Ground Programme, for the first time or again, goes to its time": the order named as changed
U3 AGREES D4883 "its own Auto sort button on the Scheduler Board turns amber, its words and its edge only": the sign
U3 AGREES D4884 "wears the just-added ring on its line there, the same cyan box for the same 6 seconds or so": the ring
U3 AGREES D119 "The pending list shows the newest change first, as edit history does": place in the list
U3 AGREES D2808 "A line carries no name where the app did it by itself on a posting's date": first of the three small things
U3 APART D4004: where the keys go after an OIL list closes; U3 gives no answer about keys
U3 APART D865: what the note after a load or a switch says; U3 gives no note
U3 AGREES D4780 "The app finds the name by what the change belongs to: its plan, the whole day, or the meeting or person it's about": only name and time differ
U3 APART D98: a day back to what went out shows nothing pending; U3 only lists what may differ, the count of a load is held in U22
U3 AGREES D4785 "A line typed by hand, and an order dragged by hand, stay on their own plan": the order of Ground items
U3 APART D2990: an archived admin gets no bell line about another man's posting; U3 speaks of history lines, not the bell
U3 APART D2908: a move's bell line is sent once; U3 speaks of history lines, not the bell
U9 AGREES D56 "(i) the harm exists only in data already stored, AND (ii) the code is already correct going forward": lines kept before this build
U9 AGREES D4182 "do not fix it or build a check for it. Mark it accepted, with the reason, where the fault is recorded": "Accepted, not fixed"
U9 AGREES D1752 "button is removed, so nobody can erase the app's change history by hand": "The button goes at the move to the database"
U9 AGREES D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": the row left by a plan is gone
U9 AGREES D4783 "it is off every plan of that day, the Other until it is moved back to the Ground Programme": the same
U9 APART D4782: how this job's round of names ends; U9 only lists what cannot be known
U9 AGREES D4780 "The app finds the name by what the change belongs to: its plan, the whole day, or the meeting or person it's about": "earlier" where it cannot be sure
U9 APART D1426: a built screen that differs from its drawing is shown to him first; U9 has no drawing
U9 APART D4057: a fault he finds after a walk gets a test and a lesson the same day; U9 tells of none
U9 APART D4416: the amber second press; U9 names only when the history button goes, not how it asks
U9 APART D4218: the history button names the squadron on both presses; U9 quotes no words of it
U9 APART D4004: where the keys go after an OIL list closes; U9 gives no answer about keys
U9 APART D865: what the note after a load or a switch says; U9 gives no note
U13 AGREES D4340 "a fresh Fable finds the cause and redesigns, and Opus builds": the plan read before the build
U13 AGREES D4341 "High risk: two Astra sessions and one Opus": the readers after it
U13 AGREES D4171 "one fresh reader checks only the rewritten part against his answers and the rest of the plan before building": a fresh helper checks the rewrite
U13 AGREES D4780 "The app finds the name by what the change belongs to: its plan, the whole day, or the meeting or person it's about": its build read whole
U13 APART D2236: the multi-squadron build keeps all its readers; this job is not that build
U13 APART D3471: a low-risk change is read by Astra alone; this job is high risk, so D4341's three read it
U13 APART D2233: who mends a returning fault in the multi-squadron build; this job is not that build
U13 APART D2255: Fable hosting and building in the multi-squadron build; this job is not that build
U13 APART D2258: which model takes which risk; D4340 has narrowed it, and U13 names only readers
U13 APART D790: a fresh, blind Opus reads finished code; that reader is one of D4341's three, which U13 names
U13 APART D1411: a read for sign-in, rights and who sees what; under D4341 the Opus seat does it, no extra reader
U13 APART D590: which second reader sits beside Astra; D4341 states the readers now
U13 APART D4781: what a pick of a plan does to an input; U13 only orders reads
U17 AGREES D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": 1, out of and into the plan
U17 AGREES D4782 "are mended in one last round and read once more, then come the walk and going live": the round
U17 AGREES D4783 "it is off every plan of that day, the Other until it is moved back to the Ground Programme": 1, a deleted input's row
U17 AGREES D175 "it leaves that row out and says so": 1, no longer on this day, with its note
U17 AGREES D4785 "A change to a meeting or other input holds for every plan of that day": 1, where it stands
U17 AGREES D4882 "An input that comes onto the Ground Programme, for the first time or again, goes to its time": 1, else at its time
U17 AGREES D363 "Loading an older issued version puts back every row that version had": 1, a load still brings back
U17 AGREES D98 "A day that is back to what was published shows nothing pending and is no amendment": 1, a pick alone; the load is held in U22
U17 AGREES D865 "brings no input back, so the OIL line in its note and the OIL list go": 1, the switch's line goes
U17 AGREES D4004 "a switch of plans opens no OIL list, so that road falls away; the road by a load stays": 1, the same
U17 AGREES D4503 "say in plain words in the closing report what it used to expect and what it expects now": 1, ON12 turned, told him
U17 AGREES D4780 "The app finds the name by what the change belongs to: its plan, the whole day, or the meeting or person it's about": 2, people and inputs
U17 APART D4884: the ring on Edit Schedule for an accepted input; U17 speaks of picks of a plan, which ring nothing
U19 AGREES D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": 8 (i)
U19 AGREES D4783 "it is off every plan of that day, the Other until it is moved back to the Ground Programme": 6
U19 AGREES D4782 "are mended in one last round and read once more, then come the walk and going live": 8
U19 AGREES D4785 "picking it pastes that sheet over the live copy just as the sheet stands, nothing worked out": 8 (iv)
U19 AGREES D4340 "a fresh Fable finds the cause and redesigns, and Opus builds": 8 (iv), the history
U19 APART D4871: who redesigns a returning fault from 31 Dec on; U19 tells what was done on 29 Dec
U19 APART D4004: where the keys go after an OIL list closes; U19 gives no answer about keys
U19 APART D865: what the note after a load or a switch says; U19 gives no note
U19 AGREES D4780 "The app finds the name by what the change belongs to: its plan, the whole day, or the meeting or person it's about": 8, missing names
U19 AGREES D4882 "An input that comes onto the Ground Programme, for the first time or again, goes to its time": 8 (i) sends the reader to (iv)
U20 AGREES D4882 "a new time never moves a line, a typed item's or an input's, whoever gives it and wherever": what moves a line, what moves none, the arrival
U20 AGREES D4871 "a fresh Astra redesigns alone and a fresh Opus only checks its design": "put to him (D4871), he changed the feature"
U20 AGREES D98 "A day that is back to what was published shows nothing pending and is no amendment": changed and changed back
U20 AGREES D739 "A time or a remark the scheduler types on a shared input's row on the schedule changes the input itself, for everyone in it": a start typed on an input's row
U20 APART D4883: the amber Auto sort button; U20 says what the press does, the sign is in U24
U20 APART D4884: the ring on Edit Schedule; U20 says where a line goes, the ring is in U23 and U24
U20 AGREES D4785 "A line typed by hand, and an order dragged by hand, stay on their own plan": the stored list
U20 APART D4340: who redesigns after one failed fix; U20 follows its later form, D4871
U21 AGREES D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": question 1
U21 AGREES D4783 "it is off every plan of that day, the Other until it is moved back to the Ground Programme": question 1
U21 AGREES D1751 "only the day's holder saves a day (§9 rule 9, built in group A phase 6) stands, held by the app": a member writes no day
U21 APART D4004: where the keys go after an OIL list closes; U21 gives no answer about keys
U21 APART D865: what the note after a load or a switch says; U21 gives no note
U21 APART D4780: whose name stands beside a change; U21 says whose line a row is and names nobody
U21 APART D2212: one editor a day, others only read it; the lock is not built and U21 rests nothing on it
U22 AGREES D363 "Loading an older issued version puts back every row that version had": a kept row stands as it went out
U22 BREAKS D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": a version loaded; must say that a load never undoes the rejection of an input that also covers another week's day (F7)
U22 AGREES D1399 "it stays rejected until a scheduler accepts it": a member's change of kind
U22 BREAKS D175 "one day's load never moves another (AM1)": what a load leaves off; must read "unless its line stands on another day, of this week or another", and a load must not reject one standing there (F1, F8)
U22 BREAKS D98 "A day that is back to what was published shows nothing pending and is no amendment": what a load leaves off; must also name one the loaded version had rejected (F2)
U22 AGREES D4785 "A change to a meeting or other input holds for every plan of that day": the plans
U22 APART D4004: where the keys go after an OIL list closes; U22 gives no answer about keys
U22 APART D865: what the note after a load or a switch says; U22 quotes no note
U22 AGREES D4783 "Loading an older published version that had it still brings it back": the kept row
U22 APART D4780: whose name stands beside a change; U22 says what stands on the day and names nobody
U22 AGREES D4882 "An input that comes onto the Ground Programme, for the first time or again, goes to its time": the plans, the template, an Accept
U22 BREAKS D142 "a later amendment or EOD that takes a man off a past day takes that day’s OIL away from him": nobody named it, and that it covers this case is my reading; "What a load left off stays off" must say it earns no OIL (F5)
U23 AGREES D175 "it leaves that row out and says so": `away` stays
U23 AGREES D4780 "The app finds the name by what the change belongs to: its plan, the whole day, or the meeting or person it's about": an order's name
U23 AGREES D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": never the picker's
U23 AGREES D955 "input lands on the Common Programme, in time order, for every kind it is offered for": the Common Programme
U23 AGREES D2619 "a changed time, name, area or remark is marked by the amendment's colour and a line under it": a row back with another start
U23 APART D4004: where the keys go after an OIL list closes; U23 gives no answer about keys
U23 APART D865: what the note after a load or a switch says; U23 gives no note
U23 APART D4783: a deleted input or an Other under Unavailable is on no plan; U23 speaks of the order of lines that stand
U23 APART D3139: the key line of AL buttons has no words "Changed in"; U23 speaks only of the mark on a row that came back
U23 APART D2977: on the board the amendment line runs only under the changed words; U23 says when a row is marked, not how wide the line is
U23 APART D2974: an older amendment's puck wears a small dot; U23 speaks of a waiting change of time, no puck
U23 APART D2735: there is no colour-blind switch; U23 adds no colour and no switch
U23 APART D2738: the second amendment keeps its orange though Personal Inputs has it too; U23 says only that a row back with another start wears its mark, and picks no colour
U23 APART D2737: an older amendment's puck tab is smaller than the newest number; U23 speaks of a row's time, no puck
U23 APART D93: a waiting change on a puck wears a mark and no ring round it; U23's ring is the just-added one, round a line
U23 APART D92: a published change on a puck has no ring round it; U23's ring is the just-added one, round a line
U24 AGREES D4883 "its own Auto sort button on the Scheduler Board turns amber, its words and its edge only": the sign
U24 AGREES D1625 "is drawn and shown to him as a mock-up before it is built": both drawings named
U24 AGREES D4884 "An input that a scheduler accepts on Edit Schedule onto the day's programme, for the first time or again": the ring there
U24 AGREES D56 "(i) the harm exists only in data already stored, AND (ii) the code is already correct going forward": stored before this
U24 AGREES D4882 "a new time never moves a line, a typed item's or an input's, whoever gives it and wherever": the tests
U24 APART D98: a day back to what went out shows nothing pending; U24 only lists tests, the load is held in U22
U24 AGREES D4785 "A line typed by hand, and an order dragged by hand, stay on their own plan": the tests over plans
U25 AGREES D4882 "a new time never moves a line, a typed item's or an input's, whoever gives it and wherever": the tests turned round
U25 AGREES D4503 "say in plain words in the closing report what it used to expect and what it expects now": each named in the closing report
U25 AGREES D4785 "A change to a meeting or other input holds for every plan of that day": `plan-sheets`
U25 AGREES D175 "it leaves that row out and says so": the note at the first pick
U25 AGREES D4884 "wears the just-added ring on its line there, the same cyan box for the same 6 seconds or so": `ground-ring-week`
U25 APART D98: a day back to what went out shows nothing pending; U25 only lists tests, the load is held in U22
U26 AGREES D4782 "are mended in one last round and read once more, then come the walk and going live": "After it"
U26 AGREES D4781 "on the programme, it is on every plan of that day; rejected, it is on none until a scheduler accepts it": the tests of §12, 1
U26 AGREES D4783 "it is off every plan of that day, the Other until it is moved back to the Ground Programme": the same
U26 AGREES D4780 "The app finds the name by what the change belongs to: its plan, the whole day, or the meeting or person it's about": rare names filed
U26 AGREES D4882 "a new time never moves a line, a typed item's or an input's, whoever gives it and wherever": tests turned round
U26 AGREES D4503 "say in plain words in the closing report what it used to expect and what it expects now": each named for him
U26 AGREES D4341 "High risk: two Astra sessions and one Opus": the read of the mends
U26 AGREES D4690 "For the walk of the published record's look-back fixes only (pull request 1088), Astra, not Opus, plans the walk": the walk
U26 APART D4004: where the keys go after an OIL list closes; U26 gives no answer about keys
U26 APART D865: what the note after a load or a switch says; U26 only lists tests with OIL answered or not
U26 APART D4884: the ring on Edit Schedule for an accepted input; U26 lists other tests and the reads
U26 APART D98: a day back to what went out shows nothing pending; U26 only lists tests, the load is held in U22
U26 APART D4785: a plan is pasted as the sheet stands; U26 lists which tests and reads come, not how a sheet is pasted
U26 APART D2236: the multi-squadron build keeps all its readers; this job is not that build
U26 APART D3471: an ordinary change ranked low risk is read by Astra alone; U26 orders the reads of a high-risk change to the published record, where D4341 sets two Astras and an Opus
U26 APART D2233: who mends a returning fault in the multi-squadron build; this job is not that build
U26 APART D2255: Fable hosting and building in the multi-squadron build; this job is not that build
U26 APART D2258: which model takes which risk; D4340 has narrowed it, and U26 names only readers
U26 APART D790: a fresh, blind Opus reads finished code; that reader is one of D4341's three, which U26 names
U26 APART D1411: a read for sign-in, rights and who sees what; under D4341 the Opus seat does it, no extra reader
U26 APART D590: which second reader sits beside Astra; D4341 states the readers now

## The failing tests
One file, `src/ui/<name>.test.tsx`. F1a, F1b, F7 and F8 end red on the last line, and F2 also on its soft check. F5 is red here and before. F2, F7 and F8 are cut to their checks; I ran them with the notes read as well.
```ts
// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, useFriday } from '../test-support/waiting-doors'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { oilEarnedWork, oilEvidenceOf } from '../engine/oilev'
import { dayCurVer, daySnapOf } from '../engine/publish'
import { writeInputs } from '../state/store'
import * as K from '../test-support/ground-load-kit'
const { THU, FRI, SAT, file, card, line, pub, amend, ver, load, go, pend, where, names, inp } = K
useMsqWorld(); useFriday()
const wipe = async () => { for (const n of [-3, FRI, 7]) { await go(n); for (const d of DAYS as any[]) d.ground = []; await K.settle() } await go(FRI) }
beforeEach(async () => { plainDay(); as('saber', 7); (INPUTS as any[]).splice(0); await wipe() })
afterEach(async () => { await go(FRI) })
const leftOff = async (n: number, a: number, b: number) => { await line(n, 'BASE', '11:00'); await pub(n); const o = ver(n); await file(['pike'], a, b); expect(await amend(n)).toBe(true); await load(n, o); expect(await amend(n)).toBe(true); expect([where(), pend(n)]).toEqual(['-', 0]) }
it('F1a left off on Thursday, accepted on Friday and out; Thursday’s own version loaded leaves Friday alone', async () => {
  await leftOff(THU, THU, FRI); await card('g', FRI); await pub(FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 0])
  await line(THU, 'NEW', '13:00'); await load(THU, ver(THU)); expect([where(), pend(FRI)]).toEqual(['Jul 17', 0])
})
it('F1b two weeks: Monday’s own version loaded leaves last Friday alone', async () => {
  await leftOff(FRI, FRI, 7); await line(7, 'KIT', '11:00'); await pub(7); await card('g', FRI); expect(await amend(FRI)).toBe(true)
  await line(7, 'NEW', '13:00'); await load(7, ver(7)); await go(FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 0])
})
it('F2 Thursday to Friday, rejected, out so, accepted on Thursday: the version out, loaded, has it off again', async () => {
  await line(THU, 'BASE', '11:00'); await file(['pike'], THU, FRI); await pub(THU); await card('x', THU); expect(await amend(THU)).toBe(true); await card('g', THU)
  const r = await load(THU, ver(THU)); expect.soft(r.discard).toBe(1); expect(names(DAYS[THU])).toBe('BASE.')
})
it('F5 left off a Saturday and out so: it earns nothing', async () => {
  await go(SAT); await line(SAT, 'BASE', '11:00'); await pub(SAT); const o = ver(SAT); await file(['pike'], SAT); writeInputs(() => { inp().oil = { [K.iso(SAT)]: 1 } }); await K.settle(); await amend(SAT); await load(SAT, o); await amend(SAT); expect([where(), pend(SAT)]).toEqual(['-', 0])
  const s: any = daySnapOf(SAT, dayCurVer(SAT)); expect([(oilEarnedWork(s.d, s.d.oilev).pike || []).length, (oilEarnedWork(DAYS[SAT], oilEvidenceOf(SAT)).pike || []).length]).toEqual([0, 0])
})
it('F7 Friday to Monday, rejected on Friday and out so; Monday’s own version loaded: it stays rejected', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, 7); await pub(FRI); await line(7, 'KIT', '11:00'); await pub(7); await card('x', FRI); expect(await amend(FRI)).toBe(true)
  await line(7, 'NEW', '13:00'); await load(7, ver(7)); await go(FRI); expect([where(), pend(FRI), inp().acc]).toEqual(['-', 0, 'r'])
})
it('F8 Friday to Monday, Monday out while rejected, accepted on Friday and out; Monday’s own version loaded: it stays on Friday', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, 7); await card('x', FRI); await line(7, 'KIT', '11:00'); await pub(7); await card('g', FRI); await pub(FRI)
  await line(7, 'NEW', '13:00'); await load(7, ver(7)); await go(FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 0])
})
```
All my tests as run, with `cures.diff`, are in `C:/Users/User/AppData/Local/Temp/claude/s/695513465128/scratchpad/reader4/`. My files are out of the copy, which is as I found it. My two scratch copies are deleted.

**How blind I was:** I opened the two briefs only after pressing. I then also saw a few matching lines of an earlier helper's report on this order (V-7189a6ed). Nothing else under `680/pub` was read.

HOLDS V-82980d13: U22: (1) a load leaves nothing off, rejects nothing and brings back nothing whose line or dates reach another day, of this week or another (F1, F7, F8); (2) a meeting the loaded version had rejected goes off its day again though it covers another day (F2); (3) say whether a meeting left off by a load earns OIL (F5). The failing tests above first.

FIND 1 | TODAY | Saber (142's master admin) ; Edit Schedule ; load Thursday's Original, which leaves off a Thursday–Friday meeting, publish it, Accept the meeting on Friday, publish Friday, type a line on Thursday, "Load onto working copy" on Thursday's published version: the meeting is off Friday, 1 pending | D175: breaks it
FIND 2 | TODAY | Saber (142's master admin) ; Edit Schedule ; reject a Thursday–Friday meeting on Thursday, publish, Accept it on Thursday, load the version that is out: it stays, "Discard 0" | D98: breaks it
FIND 3 | TODAY | Saber (142's master admin) ; Edit Schedule, two weeks ; publish Friday and Monday with a Friday–Monday meeting, reject it on Friday, publish, type a line on Monday, load Monday's published version: it is back on Friday, 1 pending | D4781: breaks it
FIND 4 | TODAY | Saber (142's master admin) ; Edit Schedule, two weeks ; publish Monday while a Friday–Monday meeting is rejected, Accept it on Friday, publish Friday, type a line on Monday, load Monday's published version: it is off Friday, 1 pending | D175: breaks it
FIND 5 | TODAY | Saber (142's master admin) ; Edit Schedule, a published Saturday ; a meeting answered Yes for OIL goes out in AL1, load the Original, publish AL2: the meeting is on no programme and still earns OIL | D142: breaks it
FIND 6 | NOT TODAY shared-entry
HIS TO DECIDE: does a meeting that a loaded version left off the programme still earn the OIL its Yes gave? Recommended: no, as a rejected one.