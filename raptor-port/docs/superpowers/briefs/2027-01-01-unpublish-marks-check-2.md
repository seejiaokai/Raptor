# [UNPUBLISH-MARKS]: the checking Opus's report on Astra's design, round 2 (1 Jan 27)

**REFUSED.** A note put back to its issued words lights up again when a different note is dragged, and goes out in the new amendment's colour. This is the spec's fault 1, still open one press later.

**The failing case (P1), pressed through the app's doors**
1. Friday is out with notes `FOD`, `BRIEF`, `BUS`.
2. ✕ `BUS`, press + Note, type `BUS`. 0 pending, no dots: right.
3. Drag `FOD` to the foot. 1 pending, "order changed": right.
4. `BUS`, which reads exactly as issued and was not dragged, is now dotted. Publish, and it goes out as changed in AL1. Unpublish, Undo, Redo and another week all keep the fault.

- **P2:** with AL1's colour on `BUS`, it loses that and goes out as AL2.
- **P3:** drag `FOD` below `BRIEF`, type both back (0 pending), drag `BUS` to the top: `FOD` and `BRIEF` are both dotted.
- **P4, the control:** the same drag with nothing put back first is right. So two days that read the same are marked differently, by hidden ids.
- **How ordinary:** every press is common, and no equal notes are needed. The order of them is less common: a note retyped or swapped back, then another dragged past it before the next amendment.
- **Cause:** `engine/units.ts` 205–208. Any note crossed by another is judged by its id, so a retyped note counts as replaced.
- **Against the branch:** the branch dots the note already at step 2, so the trial is better, not worse. But D98 is still broken, by the fault this design was ordered to end.

**(a) Equal notes: mended, two points to know**
- My 1a to 1e pass.
- New cases pass: three equal with three colours and a line above; four equal, one typed over and back; a twin dragged past its twin, then a line above; three equal in-times with two colours. Each was put out, withdrawn, undone, redone, and taken to another week and back.
- Small: `GYM` in AL1's colour, add a second `GYM`, drag it above. The new one wears AL1's colour and the old one the dot. The branch had it the right way round. Both read the same.
- The choice between equal copies can also depend on an earlier put-back (matching alone, below).

**(b) Typed changes**
- Both typed examples are dotted, and so are three notes typed round. A typed swap with a third note dragged and then put back leaves no marks.
- Matching alone: 29,277 runs of up to three presses, none crashed. With no equal notes, no untouched note was dotted in them. The only typed notes without a dot are of the class in (c).
- 47,878 tries of "put back, then one press": 13,860 differ from that press alone, 3,548 of them with no equal notes. These count every possible id arrangement, not how often a person meets it.

**(c) `A, C`: remove A, type A over C**
Right by D98. The day reads `A` as issued, and "Day note removed CCC" says the rest. The branch dots `A`, falsely.

**(d) Count, names, history**
- `listmatch.ts` is back to the branch's code. `units-match` 587, `waiting` 7 and `waiting-lines` 5 pass.
- My `check.test.tsx`: 20 of 20, including single ending, nested commands, Undo, deleted person, member filing and read-only week.

**(e) Simplest?**
- No. The count's match is shared, but `withColours` (176–211) adds a second decision on who survived, by id, on top of the one by words. That mixture is what fails.
- Lines 205–208 exist only to dot a typed swap and not a drag. By reading, without them P1 to P3 would pass and the typed swap would again wear no dot.

**For the builder, if the owner lets any of this go on**
- Keep: the ending (`sched-commit.ts` `applyEnd`, `touchedDays`), the derived day (`holderbase.ts` 184–197), the calls removed, `itMarks` in `html.ts`. I found nothing wrong in them in either check.
- Must change: `units.ts` 205–208.
- Keep as tests: P1 to P4 and E1 to E4 in `src/zz-reader/check2.test.tsx`, and the put-back test in `check2-pure.test.ts`.

**What a person sees differently from the branch**
- A note deleted and retyped, or swapped and typed back, loses its false dots, until another note crosses it.
- `A, C` as in (c): no dot.
- In-times: the changed line is marked, not its twin; earlier colours survive a later edit.
- A deleted or posted-out person's empty places show as waiting.
- Save reason unchanged leaves no mark and no Undo step, so Undo takes back the action before it.
- A seat restored by a cross-day drag regains its colour at once.
- A new twin dragged above the old one, as in (a).

**Not checked:** browser or phone look, drawing speed, types, build, the full suite, a full restart, Sort all, templates, answering the held OIL question. Astra's other test results are its own; I did not re-run them. The patch is on in my copy.

FIND 1 | TODAY | Saber (trial; the branch dots BUS sooner, at the retyping) ; Edit Schedule, Friday out with notes FOD, BRIEF, BUS ; ✕ BUS, + Note, type BUS, drag FOD to the foot, publish the amendment | D98: breaks it
FIND 2 | TODAY | Saber (trial; the branch dots both sooner) ; same day ; drag FOD below BRIEF, type FOD and BRIEF back in their places, drag BUS to the top | D98: breaks it
HIS TO DECIDE: when two notes' words are typed into each other's place, may the day say "1 pending, order changed" with no dot, as for a drag? The failing lines exist only to give that dot.
