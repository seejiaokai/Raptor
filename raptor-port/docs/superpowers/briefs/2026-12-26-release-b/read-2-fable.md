<!-- the report as it came, word for word; the host's own results are in raptor-port/docs/handpass/2026-12-26-better-pending.md -->
Fable 5.2 (claude-fable-5-2), high thinking, seat f2. Copy D:/raptor-work/604/printed, commit 4368f89d33. Nothing withheld reached me. Proof files taken away; the copy's `src` is as found.

**1. A kept warning on several people that loses one reads as two changes, the same sentence "appeared" and "cleared". Ran it, through the Quals door.**
- Does: Thursday is published with Wildcard and Talisman (both OCU) on VL BFM, no instructor. An admin changes Talisman's CAT to D.
- Sees: "3 pending": "Talisman · CAT OCU → D"; "Wildcard / OCU with no IP: VL BFM (T/O 09:00) · appeared"; "Wildcard, Talisman / OCU with no IP: VL BFM (T/O 09:00) · cleared". Three trainees: the same. The day's double-turning line does it too, but only with the ground-crew mark set in data (no door ticks it).
- Asks: D4205 case 8, one for a kept warning that changes, "never two for removal and addition"; its own sum makes this day 2.
- Cause: `faceparts.ts about()` makes the people part of which warning it is, so `warnings()` cannot pair them. `faceparts.test.ts` pins it (the `who: ['bane', 'pike']` case of "other people … are another warning").
- Fix: (1) give `pairOff` in `warnings()` a last test: same code, `warn.key`, items, `sansDomain`, `wave`, and one person in common, so it is one "changed" in today's words; (2) change that test case to one "changed", disjoint people staying two; (3) add the two-trainee day to `pendprint.test.tsx` expecting 2, and give its `apart()` the same rule.

**2. A one-person input with a title, re-timed, no longer says whose it is. Ran it, the two records changed in data.**
- Does: Ranger's and Nomad's own "Dentist" appointments under Unavailable on published Thursday are each re-timed.
- Sees: two lines both headed "Dentist" ("Start · 10:00 → 10:30", "… → 10:40"). Switch off: "Ranger · Dentist", "Nomad · Dentist".
- Asks: D4295's DR3 draws "Planning", an item on the programme. Deleted or moved, the same input still reads "Ranger · Dentist".
- Cause: `pendlist.ts inputLine`, `goesOn && titleOf(…)`, newest diff; `unitswitch-words.test.tsx` pins `['Dentist', 'Start · …']`.
- Fix: title alone only where the input stands on the programme (`placeOf(rec) === 'g'`); otherwise person, then label. Add the Unavailable case to that test.

**The three readings**
- A setting that moves no printed brief adds nothing beside another change: right by D4205 ("if it changes a printed time") and D4208. Ran it: the one flight given a typed brief leaves 1, its time line.
- A group warning whose people change is 2: does not sit right; finding 1.
- Over five flights, three "and N more": fits brief-by (five in full) and brief-long (twelve). Six reads "… and 3 more" and opens.

**Checked, found right** (ran, unless said)
- Posting out set ahead: nothing until it runs, then "Posted out" on each published day he is named on, earlier days too, as with the switch off; named: whoever saved it.
- SANS posting set ahead: Wednesday nothing; Thursday and Friday his SANS line and its warning, 2; nothing more when it runs.
- Restored on Admin → Users, or by Undo post out, after AL1: "No longer posted out", the restorer's name and time.
- Deleted: his marks say nothing, the seat he left is the line; a kept warning naming him stays.
- Renamed beside a CAT change: 1. Twice on the day: 1.
- Setting moved twice, then one Undo: the last mover's name and time, then the earlier one's.
- A seat taken off that will clear a kept warning: the seat's line alone, as today.
- A warning hidden since, then reworded or cleared by a CAT: the hide line goes, CAT and warning are 2.
- Count and lines: one list item for every counted change; the ALPanel, ChangesWindow and AL-stamp counts all read that list (by reading). Printed lines carry no tap; the long brief line opens by the browser's own fold, untouched by the click handler (by reading).
- Escaping, by reading: heading, names and the opened flight list through `esc`, `said` through `escMsg`.
- Switch off: the newest `pendlist.ts` and `publish.ts` changes are reached only by an item with `unit` or `face` (by reading).
- An older version, a saved plan, a week not on screen (by reading): the count compares with the current version, flights are named by row id, and only the loaded week is counted.
- Pictures sxo, posted, both, two-out, brief-by, brief-long, warnings match the lines drawn.

**Breaks no test caught** (each planted alone; `pendprint.test.tsx` passed, and `faceparts.test.ts` for the first)
- kept lines left unsorted (`faceparts.ts`);
- `alone` ignoring a waiting hide (`dayFaceItems`);
- `FLIGHTS_IN_FULL` 6: nothing tests exactly six;
- "No longer on the roster" worded "Posted out";
- "No longer posted out" worded "Posted out";
- the heading never falling back to the kept callsign;
- the kept callsigns ignored when matching (`w.cs`): a rename beside another printed change would then read as a changed warning; the real code gives 1.

**Not covered:** the full suite, a browser, the fold's look on a phone; `units.ts`, `ownparts.ts` and `penditems.ts` beyond the lines; the load's "Discard N edits". Six of my other planted breaks were caught; the rest of my list was not run.

Both faults are WITH THE SWITCH ON; no shipped build has it on, so neither can be pressed today, and the gate's shape for that is used below.

FIND 1 | NO PRESSES KNOWN | WITH THE SWITCH ON only (setUnitsV2ForTest(true); off in every build). Then: an admin ; Quals ; changes Talisman's CAT from OCU to D while he and Wildcard (OCU) share VL BFM with no instructor on published Thursday, and opens Thursday's "3 pending" | D4205: breaks it
FIND 2 | NO PRESSES KNOWN | WITH THE SWITCH ON only (setUnitsV2ForTest(true); off in every build). Then: Ranger and Nomad each change the start of his own "Dentist" appointment filed under Unavailable on published Thursday, and an admin opens "To go out"; tried with the two records changed in data, not through the Inputs door
FIND 3-9 | NOT THE APP | src/ui/pendprint.test.tsx and src/engine/faceparts.test.ts: the seven breaks above pass
HIS TO DECIDE: a warning hidden as the day went out and cleared since still counts 1, "cleared"; D4205 counts a cleared warning "because the issued copy still shows it", which is not so here.
