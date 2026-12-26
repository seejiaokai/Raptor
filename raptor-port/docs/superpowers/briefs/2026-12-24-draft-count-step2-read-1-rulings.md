<!-- [DRAFT-COUNT-HANDOVER] step 2, read 1, the Opus on rulings, safety and tests, 24 Dec 26, word for word. -->

Model: Opus 5.6 (claude-opus-5-6), thinking high. Copy: D:/raptor-work/581/read1-opus (export of 5e79cd27e0 by the brief; the copy has no git of its own to confirm it). Brief: first heading "Read brief: [DRAFT-COUNT-HANDOVER] step 2…", last "Your copy". Withheld material seen: none.

**Verdict: OFF, nothing moves. ON, two number faults and four line faults, F1 and F2 the ones to fix first.**

4a holds, but the switch is a build setting where design §7 says "a constant in the code" (see Safety).
4b holds. I rebuilt the old code by reversing the patch: `dayPendingItemsBefore` is identical line for line. The old code also gives exactly `pendbefore.ts` (all cases, 1,200 days).
4c holds.
4d broken (F1, F3).
4e holds for the number; its words are lost (F4).
4f holds, but its fall-back line has no test.
4g holds.
4h holds.
4i holds, but the test named "…and its Undo" never performs an Undo.
4j broken (F1 to F6).

R1 right (D189, design V5). One edge: "Hold till 10 pax" also reads as a date.
R2 right (D760, D4165).
R3 right (D114).
R4 right (D114, D4308).
R5 right as a rule (D736, D4166); the code does not keep it (F1, F3).
R6 right (D114).
R7 right (D4166, D755).

## Findings
F1 to F5 show only with the switch ON. F6 shows in both. All were run; failing tests are in `src/engine/zz-find.test.ts` and `zz-find2.test.ts`. I am sure of each.

**F1. A person given his own part of a leave, then put on or taken off a seat.**
- Issued: leave for Blade and Rebel. Now: Rebel's row under Unavailable is typed 08:00–12:00 (D737) and he goes onto an afternoon jet.
- Gives 1: "Rebel: LL → VL BFM · #1 RCP". His half-day leave is named nowhere.
- Should be 2 (D736, D4165). OFF gives 2, and so does the same act on a one-man leave.
- Put into another meeting instead: also 1, his own leave unsaid. OFF does that too.
- The reverse, own part given and taken off his jet: 2, but both lines read "Rebel · LL — his own now". The emptied seat is never said.
- Cause: `units.ts people()` treats his own record as an ordinary added row, so the "both kept" move wins and the leftover is dropped as "that row's own line says it". It has no such line.
- Fix: pair a cut-out arrival with the departure from its own input before `replaced()` and every other test.
- A scheduler would do this. `countApart` has the same mistake (`kept: false`), so the made-up days cannot find it.

**F2. A person moved from an input into one newly filed for him.**
- Rebel comes out of the shared leave and an ATT C is filed for him.
- 2 is right, but the lines are "Rebel · ATT C — filed" twice. Nothing says he left the leave. OFF says "taken out" and "filed". The same from a meeting to sick leave, or a leave to a meeting.
- Cause: the `pp.role 'move'` item goes to the old `inputWords`, which returns "filed" when `was` is null before it reaches the move words.
- Fix: in `unitWords`, let role 'move' use the `who` branch ("LL → ATT C").
- Everyday act.

**F3. His own part has a ground row.**
- (a) An overseas duty for three on the Ground Programme, one man's remark saved through the Leave War's save function (`setLeaveRemarks`, run).
- (b) His own part of a meeting under Unavailable, then sent to Ground.
- Gives 2: "OD · 2 people — changed" (false: nothing changed for those two) and "his own now". It is also counted as an added row.
- Asked: 1 for (a) (D736; the code's own comment "his row with it"). For (b), at least no false line.
- Cause: `penditems.ts inputOfRow → cutFrom` hands the new row to `inputItems` as the shared input's own row.
- Fix: a cut-out record's added row should ride his "own part" line, not make a whole-input line.

**F4. "What the day earns changes with it" is lost on a replacement.**
- On an earning day the meeting's only person is replaced. OFF: "Ranger → Nomad · what the day earns changes with it". ON: "Nomad replaces Ranger". The OIL entry is folded away and shown nowhere (D45, miss 7).
- Cause: the `who` branch of `unitWords` never reads `oilFold`.
- Fix: add that line there. The put-in and taken-out lines are silent too, as in OFF.

**F5. Areas and area times are labelled "Schedule".**
- "VL BFM — Schedule · D1", where OFF says "VL · area". Both together give two lines each labelled "Schedule".
- Cause: `boxLabel` calls `keyLabel` with the split addresses (`aa:`, `fa:`, `au:`, `ft:`), which it does not know.
- Fix: map them to `ar:` / `at:` first, as `entryJump` does.

**F6. An input re-timed, or a person put in, then taken off the programme.**
- The one line reads "12:00–13:00 → 12:10–13:00", or only "changed". It never says "taken off". D114 asks that the line say so.
- An old fault, live today. The new code hands these back to the old words.
- Fix: where the filing moved and the record still exists, lead with `requestWords(filing)`.

**Old faults, not worsened:** a changed SANS F/O/A reads only "changed". OFF, a man dragged from a meeting onto an occupied jet is not named as its new man (ON fixes this).

## Safety
- Nobody is shown a list he could not open before. Everything drawn, `said` included, goes through `esc` (run with HTML in a title, remark, note, in-time and callsign).
- The setter is named nowhere outside its file and is not on the test bridge.
- The build setting is held off only by the test's list of files. That list leaves out `vercel.json`, `.env.local` and `.env.*.local`, and cannot see Vercel's own dashboard settings. One variable there would ship it ON with no code change. A constant is safer.

## Tests
- D4503: nothing weakened. `units.test.ts` holds exactly the same 116,281 pairs (86 + 85 + 85 + 85 first lists, each × 341).
- `pendcases.ts`: every number is what he ruled. Missing: own part with a row, own part plus a seat, a man into a newly filed input, areas, SANS.
- `pendcount.ts` imports nothing from the code but shares F1. Its days cut only leaves, so never F3, and it leaves OIL out.

**Breaks.** I made 89 against `unitswitch.test.ts`, on 60 to 150 made-up days with the unrelated OFF tests skipped; 36 were caught. Four survivors were re-run at the full 1,200 days and still survived. The OIL breaks (all but the last two) also ran on `inputcount.test.ts`. The PC was busy, so the rest were not re-run at 1,200, nor on the other changed test files. How each matters below is my reading of the code.

*Missed, can move a number:*
- A row landing with no filing change no longer makes the input whole (`|| row` dropped).
- The added-and-removed row guard.
- The rows-only fall-back (`if (!out.length)`).
- The OIL fold's `via && c.fil` half; the fold finding no line; folding a crowd somebody else changed (these last two were not run on `inputcount.test.ts`).
- `whoId` and dead-row (`kept`) tests in the row look-ups.
- A cut-out record treated as kept.
- The "never 0" fall-back line (I found no day that needs it).

*Missed, words or taps only:*
- **`esc` removed from any of the three texts in `lineHTML`**: no test holds that typed text is escaped.
- All taps on an input's people (`inputJump`, `rowJump`), and the hidden warning's tap.
- A move's from-place, a row "removed", a departure's `was` mark.
- The order-of-people line, the people's names under a line, "earlier" as the author.
- CX and red-box words (when beside another change), a removed note's text, the "earns" words.
- Which day names a removed box.
- Which units ride the times or the words.

*Missed, probably changes nothing:* the reject filter in `cutFrom`, sorting people, the order of arrivals, `item.axis`.

## Checked and sound
- About 90 hand-made days, ON and OFF.
- About 2,000 made-up days without own parts: never 0 beside a change, every stored input named, every jet and desk seat in exactly one box.
- `uv` through save, reload and Unpublish. The discard count. Inputs with and without rows, re-dated, dead rows, ALL AVAIL, wave, sim and desk rows.
- Not run: a browser, a real Undo.

## Tidiness
- `unitswitch.test.ts`: `expect(list.every(x => x.unit && pendListHTML))` tests a function's name, not a call.
- `pendgolden.ts`: `void DAYS` only hides an unused import.
- The OIL fold now stands twice; delete one when OFF goes.
- My `zz-*` files remain. `zz-h.ts` makes the "nothing outside a test sets it" test fail in this copy only.
