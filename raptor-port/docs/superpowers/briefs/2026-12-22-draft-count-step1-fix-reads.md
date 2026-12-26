# Draft count, step 1 — the three blind reads of the last fix, word for word (22 Dec 26, chat 521)

Each read the fix of fdea1616f5 against df4e7e5ffc in its own exported copy, blind to the others. None of the findings is reproduced by the host yet.

---

## Astra 1

Exported copy: D:/raptor-work/521/read-fix-astra1
Commit: fdea1616f5, base df4e7e5ffc
First heading: Read brief — [DRAFT-COUNT-HANDOVER] step 1, the last fix round (chat 519, 22 Dec 26)
Last heading: Your copy
Withheld material: None seen. The two required designs contain references to earlier work. I did not open those earlier documents.

Verdict: Two wrong counts remain. Both reproduced in both directions.

F1 — Fixed but broke something else. The repeated-wording rule works, including the TANKER example. It exposes a wrong formation match when one of two formations sharing a callsign disappears.

F2 — Still broken. The specified examples pass, but ordinary alternative ways of writing altitude ranges give a wrong count. Crew-rest readings are unchanged.

F3 — Fixed. No errors on the mixed-ID days I ran. The stored comparison's wave entries were retained.

F4 — Still broken. The new tests catch the named deliberate breaks, including failing to remove duplicate formation names. They still pass when the second formation sharing a callsign is ignored altogether.

FINDINGS

1. A formation disappears and six changes become five.

High confidence. Failing test run both ways. The earlier version gives six.

Earlier day, Wave 1 has three formations on separate rows, VL, RU and vl. Its in-times are:

VL 0600
RU 0800
VL 0700
HELO

Later day, the vl formation is removed. VL and RU retain their rows. The in-times are:

VL 0610
VL 0710 WALK
OTHER
RU 0800

Actual, 5:

- VL 0600 → VL 0610
- VL 0700 → VL 0710 WALK
- HELO → OTHER
- In-time list reordered
- Formation vl removed

Required, 6:

- Above RU, VL 0600 → VL 0610
- Above RU, VL 0710 WALK added
- Above RU, OTHER added
- Below RU, VL 0700 removed
- Below RU, HELO removed
- Formation vl removed

RU stood. The earlier VL wording names two formations. The later wording names only one. D4313 permits the first retiming by wording, but the remaining lines do not name the same set of formations. There is no reorder.

Cause: units.ts, formationsNamed, lines 87–97. It searches only surviving rows. When one matching row survives, it drops the other matching row instead of including its callsign. The new sameLines wording match leaves one line on each side, making that mistaken formation match possible.

Exact fix: Resolve every matching formation on its own day. Give each surviving row its row identity and each unmatched row its normalised callsign. Then remove duplicates and sort the complete set. Do not choose between surviving rows and callsigns for the group as a whole.

Add the example above in both directions. Also keep the second row but rename vl to BM. That version correctly gives six today. It must fail if the reader is changed to take only the first matching row. I made that deliberate break and all 244 existing matching tests still passed.

2. An altitude range written with an en dash makes four changes read as three.

High confidence on the reproduced behaviour. D4314 says one altitude marker covers the range. It does not limit that rule to the keyboard hyphen.

Earlier day, Wave 1 Traffic:

HELO FL100–250 0900H
HELO FL100–250 1000H
ST

Later day:

ST
HELO FL100–240 0900H
HELO FL100–240 1000H

Actual, 3:

- First HELO line changed from FL100–250 to FL100–240
- Second HELO line changed likewise
- Traffic reordered

Required, 4:

- Both old HELO lines removed above ST
- Both new HELO lines added below ST

The altitude changed. Neither line is known again by its wording. ST is the only standing line.

Cause: reporting.ts, noClock, lines 60–66. The range checks recognise a keyboard hyphen or a close slash. They discard 250 and 240 as clock times when the separator is an en dash.

Exact fix: Give both range checks the same separator rule, accepting a hyphen, en dash, em dash and the separate word “to”, with surrounding spaces. Retain the existing distinction for clocks with H or L, colon times and the spaced slash. Keep this change confined to the count's reading of words.

I ran 48 comparisons covering FL, A and FT ranges, four separators, both directions and both versions. All 24 earlier-version comparisons passed. The patch passed the six keyboard-hyphen comparisons and failed the other 18.

WHAT CHECKED OUT

- Independent count using every possible choice of copies, including crossing choices, on 59,124 distinct list pairs, both ways. All 118,248 comparisons agreed. These included 19,738 pairs with a renamed formation. The separate disappearing-formation case above was outside that generated set.
- Traffic marks agreed on the coloured lines in all 36,554 comparisons without a reorder. The settled difference in removed-line dots was allowed.
- Rebuilt the three earlier source files from the patch and verified their contents against the earlier recorded versions. intimeFold, intimeTime and parseReportingLines agreed on 182,000 different texts.
- 900 distinct whole-day pairs, both ways, with every combination of all, some and no row IDs. All 117,137 lines outside the wave lists agreed in full, including boxes, destinations and history keys. In 154 directions the earlier version stopped on the wave lookup, so I compared the remaining lines against a second earlier-version copy that skipped only that failing wave step.
- Checked 172,336 stored entries. No unexplained loss. Sixty-two apparent omissions were input-row order changes intentionally covered by another change on the same row.
- The deliberate breaks exchanging list boxes and row destinations, using a wave's earlier position, dropping wave history keys, naming the wrong earlier Traffic line, accepting 25:90 and retaining duplicate formation names were caught.
- Lists of 50, 100 and 200 lines in both wave lists completed without a cutoff. The slowest 200-line comparison took about 23 milliseconds.
- All requested test files passed, 547 tests. The additional state units file passed another 22.

The chosen design's earlier table gives four for the moved line and two retimings. Its corrected §7 and D4313 give three. I used three. The known-lines design's original exclusions for feet and altitude ranges are superseded by its D4314 correction. The changed expected count from four to three for repeated retimed wording is justified by D4313.

Pre-existing faults outside this fix: None separately established.

Rulings: None this session.
Not checked: Browser, full suite, typecheck and live test-guard trial count. The review was confined to the export. I used the project's test settings with caching disabled and the default test-file ordering because the configured ordering failed with the non-writing configuration loader. No tracked file changed. Throwaway tests and results are in scratch-fix-astra1.

TIDINESS

The changed matching code separates the count from the choice of copies clearly. The main avoidable repetition is the two separate altitude-range patterns in noClock. Sharing their separator rule would make the second finding harder to repeat. The new test counter's coverage totals would also be easier to follow if each run owned its totals instead of updating a shared object. Neither needs a wider rewrite.

---

## Astra 2

Copy: D:/raptor-work/521/read-fix-astra2
Commit: fdea1616f5, base df4e7e5ffc
First heading: Read brief — [DRAFT-COUNT-HANDOVER] step 1, the last fix round (chat 519, 22 Dec 26)
Last heading: Your copy
Withheld material: No separate withheld document opened. The required chosen design itself contains earlier challenge conclusions and scores, and the known-lines design contains earlier prototype results. I encountered those within the authorised reading. I did not follow their references.

Verdict: Return for repair. I reproduced three wrong counts, one wrong account of a removal and a gap in the new tests.

F1 — Fixed but broke something else. The two retimed TANKERs and the new order correctly count three. Two combinations of copies with other edits give wrong answers.

F2 — Still broken. The listed examples pass, but some ordinary ways of writing height ranges still produce a wrong count. Crew-rest behaviour is unchanged.

F3 — Still broken. The crash is fixed. The newly accessible comparison can invent a crew move and lose a replacement.

F4 — Still broken. The new tests catch the listed mistakes in their particular examples. A deliberately broken version that recognises only the first of two formations sharing a callsign nevertheless passed all 244 matching tests.

FINDINGS

1. An unchanged back-seater is counted as moving, and a front-seat replacement loses one name.

High confidence. Reproduced both ways. Scratch proof in zz-crew.test.ts.

Earlier day: Wave 1, VL, one jet, Ranger in front and Blade behind. In-time VL 06:00. No hidden row ids.

Later day: The same wave, formation and jet with hidden ids w, v and j. Pike replaces Ranger. Blade stays. In-time VL 06:10.

The stored comparison has four entries. The fix gives five units.

It correctly gives the wave added, wave removed and changed in-time. It then says Blade moved from his own rear seat to that same seat, and Ranger left the front seat. It omits Pike from the replacement. Backwards it invents the same move and says Ranger arrived.

Required under F3, D109, D4166 and D4308: four units. Keep the three wave entries and give one replacement, Ranger → Pike, at 3.0.0.0.p, jumping there with history key 3.w.v.j.p. Backwards, Pike → Ranger with the later day's positional key. No rear-seat change.

A scheduler comparing the days would see one replacement.

Cause: units.ts, unitsOf and people. The wave comparison now falls back to position correctly. The people comparison still groups one day's positional addresses and the other day's hidden-id addresses separately. Resolving the positional address on both days then mistakes an unchanged occupant for a move.

Exact fix: When the stored comparison pairs rows by position because one day has no ids, give their people the same comparison identity before pairing departures and arrivals. Retain each day's original addresses separately for boxes, jumps and history. Keep the stored structural entries unchanged.

The earlier version threw on this forward comparison. This fix newly reaches the incorrect result.

2. Removing one of two formations sharing a callsign can turn six changes into five.

High confidence. Reproduced both ways. Scratch proof in zz-formation.test.ts, copies cases. The base produced the required six.

Earlier formations: VL, vl and RU, on rows v, u and r.
Earlier in-times: VL 05:30 WX, VL 06:00 WX, FERRY, RU 07:00.

Later formations: VL and RU, on rows v and r.
Later in-times: VL 05:40 WX, RU 07:00, VL 06:10 LOW, CREW.

Actual five:

- VL 05:30 WX → VL 05:40 WX.
- VL 06:00 WX → VL 06:10 LOW.
- FERRY → CREW.
- New in-time order.
- Formation vl removed.

Required six:

- VL 05:30 WX → VL 05:40 WX.
- VL 06:00 WX and FERRY removed.
- VL 06:10 LOW and CREW added.
- Formation vl removed.

The remaining older VL line names two formations. The newer one names only one. They cannot be joined by the formation test. RU separates the removals from the additions. There is no new order.

All five required in-time entries belong to wl:3.w, jump to it:3.0 and carry it:3.w. The removed formation belongs to ff:3.w.u.cs with its earlier boxes, its own history keys and no jump. Reverse those changes backwards.

Cause: units.ts, formationsNamed, reached by the changed sameLines in listmatch.ts. Once it finds a surviving row for a callsign, it drops every other matching row that disappeared. The newly correct wording match leaves one line for this incorrect formation match.

Exact fix: Resolve every matching formation separately. Use its row identity if it survives and its normalised callsign otherwise. Compare the complete set after removing duplicates. A surviving namesake must never erase a departed namesake.

3. An altitude range written with an en dash can reduce four changes to three.

High confidence in the reproduced result. The interpretation follows D4314's rule covering both numbers of a range. Scratch proof in zz-numbers.test.ts.

Earlier Traffic: HELO FL100–250 0900, HELO FL100–250 1000, VIP.
Later Traffic: VIP, HELO FL100–240 0900, HELO FL100–240 1000.

Actual three: new order and two changed HELO lines.

Required four: remove the two old HELO lines and add the two new ones. VIP stood. Neither new HELO has the old altitude.

Both directions fail. The base gave four. The same failure occurs with A100–250 → A100–240, 500–1000 FT → 600–1000 FT and 500-1,000 FT → 600-1,000 FT.

All four entries belong to wl:3.w, with box and jump tr:3.0 and history key tr:3.w. The erroneous order entry belongs to tr:3.w.

A scheduler would recognise these as different altitude blocks. The punctuation should not decide the number.

Cause: reporting.ts, noClock. The range checks recognise an ordinary hyphen and selected slash forms. They miss an en dash and a thousands separator in the other endpoint.

Exact fix: Recognise complete marked altitude ranges before removing clocks, accepting the usual range dashes and grouped digits in feet. Preserve the typed altitude wording. Keep this entirely inside the comparison reader, leaving intimeFold, intimeTime and parseReportingLines alone.

4. A retimed identical twin makes the wrong old Traffic line disappear.

High confidence. Reproduced both ways. Scratch proof in zz-open.test.ts. The base paired these correctly.

Earlier Traffic: HELO, TANKER 0900, TANKER 0900.
Later Traffic: TANKER LOW, TANKER 0910.

Actual three: HELO → TANKER LOW, TANKER 0900 → TANKER 0910, and one TANKER removed.

Required three: HELO removed, one TANKER → TANKER LOW, the other TANKER → TANKER 0910. No reorder.

The Traffic marks independently put the removal above both TANKERs. The count names a different removal. Backwards it invents a TANKER addition instead of the HELO addition.

Every line has the correct destination and history, tr:3.0 and tr:3.w respectively, on wl:3.w. The before and after wording is wrong.

Cause: listmatch.ts, sameLines and pairLines. Two choices keep the order and leave the same number of lines. The first choice wins before the likeness of the remaining edits is considered. The later pairing cannot recover the other identical copy.

Exact fix: Among choices that preserve all required matches, order and minimum leftover count, apply the existing D3336 tie rules before committing the retimed copies. Include the likeness of the remaining changed lines. Here the second TANKER must supply the retime, leaving the first available for TANKER LOW.

This is a gap in the known-lines design too. Its scoring example does not settle this final tie.

5. The mixed-capitals test does not prove that both formations were recognised.

High confidence. Deliberately broken copy ran all 244 matching tests successfully. The new counterexample failed against that copy both ways and passed against production.

Earlier formations VL, vl, RU. Later VL, HK, RU, with the second formation renamed on its own row.

Earlier in-times: VL 06:00 WX, FERRY, RU 07:00.
Later in-times: RU 07:00, VL 06:10 LOW, CREW.

Correct five: two removals, two additions and the formation rename. The four line changes jump to it:3.0 with it:3.w. The rename jumps to ff:3.0.1.cs with ff:3.w.u.cs.

The broken copy recognises only the first matching row. It gives four: a new order, two rewordings and the rename.

Cause: units-match.test.ts, “two formations whose callsigns differ only in capitals are both named, each once”. Its existing example leaves both formations named on both sides. Silently ignoring the second on both sides gives the same answer.

Exact fix: Keep the existing example and add this one, plus finding 2's deletion case. Assert each complete line both ways.

WHAT PASSED

I ran 11 existing test files separately. All 555 tests passed, including the four changed or directly concerned matching and counting files, Traffic marks, in-times, reporting and crew-rest checks.

The independent checks also covered:

- 106 hand-built route checks, including retiming, copying, rewording, deleting, adding or removing a time, dragging, and two waves edited and moved in all six action orders, forwards and backwards.
- 1,024 combinations of wave sizes, formations, seats and missing ids. No exceptions, no empty result beside a stored difference, and no unequal totals where the stored entry counts agreed. Finding 1 shows why those checks alone are insufficient.
- 26,880 different strings compared with the base. Crew-rest formatting, time recognition and parsed reporting lines agreed throughout.
- Four waves with 100 in-times and 100 Traffic lines each. Both directions returned 800 changes, taking about 45 milliseconds together on this run.
- The supplied exhaustive 116,281 list pairs, 3,000 distinct timed-day pairs and 8,115 distinct Traffic pairs.
- Deliberately exchanged list identities, exchanged row jumps, earlier wave destinations, missing whole-wave history, wrong TANKER wording, and an invalid clock treated as valid. The new tests caught those breaks.

The ordinary TANKER example is three. Closing up after a deletion adds no order. A true crossing still counts. A renamed formation on a surviving row and a retyped formation with the same callsign work in the supplied single-formation cases. I found no separate regression in the tested crew, Ground, note or shared-list cases.

DECISIONS AND DESIGN

D4293 narrows D4210 to one order per list. D4309 counts that order alongside changed lines. D4313 and the chosen design's §7 override its earlier example giving four for the dragged and retimed lines. D4314 overrides the known-lines design's older paragraph deliberately leaving feet and some range endpoints as clocks.

The repeated-wording expectation correctly changed from four removals/additions to three changes under D4313. The deliberate difference between Traffic dots and removal counts is settled and is not a finding here.

CHECK LIMITS

Rulings: none this session.

Walk: Not done, as instructed. The function has no screen caller yet.

Not checked: The whole suite, deployment, live checkout, withheld material and test-guard trial count. The review used the exported copy only. A temporary test configuration bypassed a file-ordering failure while retaining the project's test setup. All temporary files are in scratch. I verified that all seven supplied changed files still match the patch and that the three reconstructed base source files match its earlier versions.

TIDINESS

The new separation between counting known lines and choosing copies is useful. The difficult part is that sameLines chooses copies and pairLines subsequently chooses some of them again. The comments describe the reason, but the final tie between a retimed twin and the remaining rewordings is missing. I would give that decision one explicit home and one direct test. The altitude checks would also be easier to follow as one clearly defined range reader. No other unnecessary changed production lines stood out.

---

## A fresh Opus

BLIND READ: rulings, design, tests, lost work. [DRAFT-COUNT-HANDOVER] step 1, the last fix round.

Copy: D:/raptor-work/521/read-fix-opus (brief: an export of fdea1616f5, base df4e7e5ffc; the copy's own git shows only its export commit c2fb2941).
Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the last fix round (chat 519, 22 Dec 26)", last heading "Your copy".
Withheld things seen: none. Two files that D4313's row points to are not in the copy (the Q6 words page and the Q6 advice page), so I read D4313 from its full row only. The design pages in the copy quote some earlier reads in passing. I used them only as design.
State of the copy: only zz-* files in src/engine and the scratch folder were added; no existing file changed; nothing of mine is running.

VERDICT ON F1 TO F4
F1 copies and new order: FIXED as the known-lines design defines it. One design question, finding 2.
F2 decimals and altitudes: FIXED for every form the brief names, BUT IT BROKE SOMETHING ELSE. A time followed by a height in feet ("HELO 0900 - 500 FT") is now taken for a height, finding 1. What crew rest reads is unchanged: intimeFold gave the same as the old body on 207,802 different strings, null, undefined and a number included. intimeTime and parseReportingLines are not in the patch.
F3 never stops with an error: FIXED. No error in 7,030 random pairs of full days (4,688 more in a second run), each run both ways, with hidden ids on all, some or no rows of either day. Never 0 beside a stored change. Where one day has ids and the other none, the number was the same both ways wherever the stored comparison's was.
F4 the tests: FIXED for the cases I broke. Putting the F3 crash back, naming the earlier wave by place only, 25:90, the letter case of two formations, and the D3336 naming each make a test fail. I did not re-break the exchanged order lines, the exchanged jumps or the history keys; I read those new tests and they compare whole lines or whole key lists. Gaps left: finding 5.

FINDINGS, worst first

1. MEDIUM. A clock time followed by a height in feet is read as a height, so a line only moved and retimed reads as deleted and typed again. RAN IT. Sure of the behaviour.
 Days: traffic [HELO 0900 - 500 FT, JET 1000 - 1500 FT, ST] to [ST, HELO 0910 - 500 FT, JET 1010 - 1500 FT].
 Gives 4, both ways: two removed, two added, no new order.
 Asked for 3: new order, HELO retimed, JET retimed. D4313 (identical wording ignoring all clock times). D4314 makes only the altitude part of the words, and a time is not one.
 With an H typed (0900H - 500 FT) it gives 3, correctly. "0900/500 FT" fails the same way. "0900 / 500 FT", with spaces, is right.
 Cause: reporting.ts, noClock, last line: /^(\s*-\s*\d+|\/\d+)?\s*FT/ takes any number before "- 500 FT" as the low end of a range. The FL and A side has a guard (three figures only, so "FL240 - 1300" ends in a time); the feet side has none.
 Before this patch the 0900 was dropped as a clock, so this harm is new. In place the number is 1 either way; it shows only when the line also moved.
 Fix, run in memory. Replace that last line by "||feet(typed,after);" and add:
   function feet(typed:string,after:string){
     const m=/^(?:(?:\s*-\s*|\/)(\d[\d,]*))?\s*FT(?![A-Za-z0-9])/i.exec(after);
     return !!m&&(m[1]==null||(!/^0/.test(typed)&&(m[1].includes(',')||+typed<+m[1])));
   }
 That is: a number starting with 0 is a time, and a range goes from low to high. With it the cases above give 3, "1000 - 500 FT" gives 3, "500-1000 FT" and "500 FT" still give 4, and units-match (244) and listmatch (11) stay green. I did not run units-count or units.test with it.
 Still open by nature: "1000 - 1500 FT" is either, and stays a height by D4314's range reading.

2. MEDIUM, A DESIGN QUESTION FOR HIM, not a slip of the build. When evenly spaced lines all slip together, the count says "new order" though nobody moved a line. RAN IT.
 Traffic [TANKER 0900, 1000, 1100] to [TANKER 1000, 1100, 1200] gives 2: "new order" and "TANKER 0900 > TANKER 1200". In-times [VL 06:00, 07:00, 08:00] to [07:00, 08:00, 09:00] give the same.
 [TANKER 0900, 1000] to [1000, 1100] gives 2, one of them "new order".
 [TANKER 0900, 1000, 1100, 1200] to [1100, 1200, 1300, 1400] gives 3, one of them "new order".
 What the sources say: D4313's rule sentence matches identical wording ignoring all clock times first, which would be every line retimed in place. D4309's "new order" is for lines put in another order. The build follows D4313's listed reading (lines that read exactly the same are matched first) and the design §2.5, and listmatch.test.ts pins it (['a1','a2'] to ['a2','a3']). But listmatch.ts itself says "A new order said where another copy kept the old one would be a drag nobody made", and here it says one. The Traffic window, which has no mark for order, would show one dot and one coloured line.
 Cause: listmatch.ts, sameLines: STOOD outranks KNOWN, and the fall-through then takes first with first, so the retimed copy crosses its own wording's lines.
 No person is asked to sign for something hidden: every old and new line is accounted for. But the named change is one nobody made.
 Three ways out:
  (a) Leave it and tell him.
  (b) My recommendation: where the lines that stood keep their own order, and only copies of their own wording are crossed, do not know the crossing line again. Three tankers = 2 (one removed, one added), the four = 4, as the window's marks say. Not run.
  (c) Take the wording's copies in order: 2, 3 and 4 lines retimed, no new order. I ran this at the level of sameLines and pairLines: his Q6-shaped copies case, a pure swap and "one copy stood, its twin moved" were unchanged. But on lists without a new order it would colour more lines than the window does, which the brief says must stay the same.

3. LOW. Some heights D4314 covers are still read as clock times. RAN EACH.
  - "1,500-2,000 FT": the 500 is dropped. [HELO 1,500-2,000 FT, JET 1,500-2,000 FT, ST] to [ST, HELO 1,300-2,000 FT, JET 1,200-2,000 FT] gives 3 with a new order. Asked for: 4 (D4314: one FT covers both numbers). Finding 1's fix mends this one; run, gives 4.
  - "FL100 TO 250", "500 TO 1000 FT", "500–1000 FT" with a long dash, "100-FL250", "500FT-1000", "A1000-1500": one number is dropped. "FL100 TO 250" to "TO 240" on two moved lines gives 3; asked for 4. D4314's examples all use a plain dash, so "TO" and the long dash are my reading of "range".
  Cause: reporting.ts, noClock, both range patterns. Fix for the rest: let the joiner be (\s*[-–—]\s*|\/|\s+TO\s+) in both. Not run. "A1000-1500" and "500FT-1000" can be left, as the second number may be a time.

4. LOW. The comment in noClock is not what the code does. It says "1300H and 13:00 are times whatever stands beside them", but the point and FL tests run before it. "1.0900H TANKER" and "1.06:00 VL" (a numbered line typed without a space) keep their time. RAN IT: [1.0900H TANKER, 2.1000H HELO, ST] to [ST, 1.0910H TANKER, 2.1010H HELO] gives 4; D4313 asks for 3. New with this patch (the point test).
  Fix: ask the two decimal tests only of plain digits without H or L, i.e. put the "typed is digits only, no suffix" test before them and keep the FL test first. Not run.

5. LOW, TESTS. Breaks the tests miss. 92 breaks were made in memory in the patched lines. Each ran against units-match and listmatch; those that survived ran against units-count too. Seven of these survivors (all but R24, R26, R27, R28, R30, R03 and R12) also ran against units.test.
 Move a number, no test fails:
  - reporting.ts: slash in a feet range removed (500/1000 FT): 4 becomes 3.
  - reporting.ts: slash with spaces allowed in a feet range: "HELO 0900 / 500 FT" moved and retimed, 3 becomes 4. The app's own traffic lines are written with " / ", so this one deserves a test.
  - reporting.ts: "24:30" or "10:60" taken as a clock: 4 becomes 3 (only 25:90, which breaks both limits at once, is tested).
  - reporting.ts: at most one space before FT in a range ("500-1000  FT"): 4 becomes 3.
  - reporting.ts: any point before a number, not only one after a digit ("T/O.0900"): 3 becomes 4.
  - reporting.ts: FL or A inside a longer word before a range ("XA100-900"): 3 becomes 4.
  - reporting.ts: what follows the number read from its trailing spaces ("0900 .5"): 4 becomes 3. Not a real line.
  - listmatch.ts, sameLines, named: a wording whose lines name different formations taking the LAST line's formation, two ways of writing it (.at(-1), or only the last line asked). The first line's is caught. At listmatch level it moves 294 of 60,333 lists. In the app it needs a callsign holding a clock-like number.
  - listmatch.ts: formation links taken before wordings where the order is new: 2 of 66,302 lists move, 62 name another line. It needs copies of a wording naming different formations.
 Name another line, same number:
  - units.ts, waveLines: "line.trim()" weakened to "line", so a line of spaces only counts as a wording.
  - units.ts, formationsNamed: callsigns compared without trimming ("VL " on the row, renamed the same day): retimed plus order becomes removed plus added, both 2.
 Change nothing I could find (64,000 to 70,000 dense lists each unless said): the leftovers listed in reverse; KNOWN = 3 instead of n+m+1 (it may matter on lists longer than my 12); ties walked the other way; a leftover pair before a join on a tie; both breaks of "typed"; a clock leaving a space (2,633 lists).
 Caught ONLY by the random comparison in units-count, never by a worked case: the two ranks made equal or nearly equal, KNOWN = 1, the stood check dropped, a pair of leftovers costing 2, formation links left out of the table, formation names not sorted. Do not thin that test.
 Suggested rows: '500/1000 FT', 'HELO 0900 / 500 FT', '24:30', '10:60', 'T/O.0900', 'XA100-900' in the clocklessWords table; formed(['a1','a2'],['a3','c2']) giving one pair in listmatch.test.ts (this last not run).

WHERE THE CODE OR DESIGN DIFFERS FROM HIS WORDS (all there before this patch; for the record and for telling him)
 A. "Exactly one line per day" is asked of the SET of formations a line names, not of a formation. This reading is in the chosen design §7 but NOT among the readings listed in D4313's row, so by the record he was not told it.
   Stricter: in-times [VL + RU 07:00 STEP, BM + HK 08:00 STEP, ST] to [ST, VL 07:10, BM 08:10] give 4. By the letter VL has exactly one line on each day, so 3.
   Looser: [VL 06:00 WX, VL + RU 07:00 STEP, ST] to [ST, VL 06:10] matches VL although two earlier lines name it. The number is 3 either way; the words differ.
   Recommend adding the reading to D4313's row and telling him.
 B. "A wording names a formation only where all its lines that day name the same one" is also a design reading that is not in the row. Rarely reached.
 C. D4197, D4210, D4293, D4309: one order per list, each line changed, added or removed 1. The code agrees.
 D. D3283: with no new order, the coloured lines agree with the marks (their own test, green).
 E. On the brief's left-out list (a callsign's own number), so not a finding: with callsigns VIPER 101 and VIPER 102, [VIPER 101 0600, VIPER 102 0700, ST 08:00] to [ST 08:00, VIPER 102 0710, STEP VIPER 101 0610] says "VIPER 101 0600 > VIPER 102 0710". The number is right (3) but two formations' lines are paired across. If such callsigns are ever used, he should know.

TESTS WEAKENED? No. None skipped, removed without a stronger replacement, or loosened.
 - Opposite expectation (D4303, to be said in the closing report): units-match, two in-time lines with the same words, both moved and retimed: was 4 without an order, now 3 with one, by D4313. Listed in the design's §7.
 - listmatch.test: two rows went from no pair to one pair (§7). sameLines and pairLines now speak in places (§7).
 - units-count: the counter was rewritten and re-pinned (§7). Orders 733 to 814 and moreGone 212 to 225, lists 8,115 unchanged. The separate "those days meet the rule often" test is now checked inside the main run.
 - Beyond §7: the generator's traffic lines were changed (HELO FL240 and FL250 gave way to FL100-250, FL 240, 123.450 MHz and 1500 FT). It widens the test. The D4199 history-key test was replaced by a stricter one, for added and removed waves.

COULD A WRONG MATCH MAKE A PERSON SIGN FOR SOMETHING NOT SHOWN? I found none. Every changed line prints its whole old and new text, and by their own adding-up test each list's lines account for its whole difference. The risk is only wrong wording: "new order" in finding 2, crossed names in E.

CHECKED AND FOUND SOUND
 - Number and new order against a count I wrote apart from the code (an exact table over stood and known lines): 12,147 different pairs of lists, up to about a dozen lines or more, 4,836 of them with both lists over six lines, as in-times and as traffic, both ways: 0 differ. Longer lists had not been tried before.
 - If any choice of copies keeps the order, the table finds it: a full choice is the best score on both ranks, so the check after the walk is exact. Formation links cannot be used twice in a full choice.
 - Speed: lists of 100 lines on each side take 4 to 13 ms. The worst I found was 77 ms, 100 lines against 60 quite different ones; that time is in the likeness pairing, which this patch does not touch. I did not time the fullest day on its own; the random full days ran without trouble.
 - Baseline here: units-match 244, listmatch 11, units 120, units-count 8, all pass.
 - Not a finding: on days where only SOME rows have ids, 7 of 4,688 random pairs gave another number backwards although the stored comparison had the same length both ways. That is only old or hand-made data (D56).

NOT CHECKED: the app itself, a typecheck, trafficmarks.test.ts, the whole suite. Breaks were made only in lines the patch touches and the lines right beside them.

TIDINESS NOTE, changed lines only
 - listmatch.ts, sameLines is long: wordings, formation links, the table, the walk and the fall-back in one function. The formation part could stand alone.
 - "typed" in pairLines and its three-step index are hard to follow, and breaking them changed nothing in 57,000 lists or more. A comment saying it only settles a likeness tie would do.
 - "allStood" and "all" share one declaration line; "all" could be "allKnown".
 - reporting.ts: noClock puts three rules on two lines of patterns, and the word-start pattern is written twice. Naming the parts (decimal, level, range of levels, feet) would also make the order of the tests plain (finding 4).
 - The clocklessWords comment and the design page both still say, without the exception, that a clock is what the reader takes for one. The feet range is the exception to add when finding 1 is fixed.
