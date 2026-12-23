# The redesign of how an In-time line's times are read ([INTIME-ONE-RULE])

**Status: ROUGH FIRST DRAFT, written before the prototype ran. Figures and the rows that change are filled in below as they are measured. Where this file says "to measure", nothing has been run yet.**
By a fresh Fable, 23 Dec 26, on the order `D:/raptor-work/560/order-fable.md`. Nothing in the project is changed; the prototype is in this folder.

## 1. The cause
- Today three separate pieces each decide part of the answer: `eventTimes` (which times a brief, a step or a take-off takes), `readPiece` (which of the rest is the in-time) and `cutAt` (whether the row is two formations' lines).
- Each asks only "which case do I match?", picks a winner and stops. None asks "is every time on this row now somebody's, and has every formation named here been given one?".
- `cutAt` is a second set of conditions about the same times. When it disagrees with the reading, the row is cut in the wrong place (the reader's finding 1) or not at all (findings 5 and 6).
- So a row that falls between two cases is read wrongly and silently, and each fix adds a case that moves the gap somewhere else.

## 2. The shape that removes it: every time gets an owner, by one table
One function still serves every reader (`readLine`). Inside it, in this order:

1. **List.** The row's times (and tries: something standing where a time would, that is no time), its formations' names (names side by side are one group), IN TIME, and the words BRIEF, STEP, T/O.
2. **Who could own each time.** For each time: the brief, step or take-off word it stands against; the formation named against it; the whole wave; nobody.
3. **Give them out, all at once.** One pairing over the whole row, chosen so that **as many of the words and names as possible have a time of their own** (so no name is left with none while a time is left with no owner). Ties are settled by one ordered list (section 3).
4. **The cut falls out of the pairing.** Each formation that was given a time of its own (or says IN TIME) starts a statement. The row is cut where the second statement begins. There is no second set of conditions.
5. **Within one statement** the in-time is D4445's: the time that opens it, else the one beside IN TIME, else the first, among the times no brief, step or take-off took.
6. **What is left.** A readable time that is nobody's (not the in-time, not a brief's, step's or take-off's, not the far end of a stretch such as `0900-0930`) is *left over*. Whether a left-over time gets a note is one switch (section 5).

## 3. The rules, one sentence each (11)
*Reaching:* a word or a name reaches a time across marks and small words, never across a comma or semicolon, another formation's name, another time, or another of the words BRIEF, STEP, T/O.

1. **A stretch is one time.** `0900-0930`, `0900 TO 0930`: the far end goes with the first end and never counts by itself.
2. **Account for the row.** The pairing that gives the most words and names a time of their own wins.
3. **A brief, step or take-off before a formation, a formation before the whole wave**, where two pairings do as well.
4. **The time after, unless the row opens with a time.** A word or name takes the time after it; in a row that opens with a time, the one before it. (Ties only.)
5. **BRIEF, STEP and T/O take only a time against them**: straight after (marks, AT, IS, TIME, or a formation's name between), or straight before (marks only; or other words where that time opens the row or its part, as in `1020H: MASS BRIEF`). A time they could only reach across other words goes to them only if nobody else on the row wants it.
6. **A named brief is a list.** Where a formation's name stands straight against the word (`VL BRIEF 1020 RU 1100`, `BRIEF VL 1020 RU 1100`), the `name time` pairs that follow are that word's too.
7. **A formation starts a statement of its own only at a join**: the row's start, after a comma, semicolon, slash, bracket, AND, & or +, straight after a time, or with IN TIME against it. After other words it is only mentioned (`MEET RU 1130`), and is put in with the statement it stands in.
8. **After a brief's own time, a formation with no IN TIME and no brief word of its own is only mentioned** (`VL IN TIME 0900 BRIEF 1020 RU 1120`): the safe reading, since 1120 may be RU's brief.
9. **IN TIME with a time and no name is the whole wave's statement**, cut off from a formation that has a time of its own after it (`IN TIME 0900 RU 1000`).
10. **One time a statement (D4445, D501).** The time that opens it, else the one beside IN TIME (after it, else before it), else the first; a try in that place makes the statement unread.
11. **A row is cut where a second statement begins** that has a time or a try of its own, or says IN TIME.

Lines that say IN TIME and lines that do not use the same table. The one difference is rule 10's middle step, which only a line that says IN TIME can use.

## 4. The safe side
Where the table cannot tell, it takes the reading that puts nobody in later than a time typed for them:
- A name that could own two times keeps the earlier-standing one unless the other is plainly its own (rules 4, 8, 9).
- A formation only mentioned shares the statement's time, which stands earlier in the row.
- BRIEF, STEP and T/O never take a time across other words from a formation or the wave that wants it (rule 5), so `ALL IN 0900H AT BRIEFING ROOM` is in at 09:00.
- What is still unsure ends as a left-over time, which the switch in section 5 can tell.

## 5. A time left over (his to decide)
One switch, `LEFTOVER`, read in one place (`lineNotes`). The reading does not change with it: each reading already carries the places of its left-over times.
- OFF: as today, no note.
- ON: a line with a left-over readable time gets a note that waits for the box to be left (D4462), never blocks publishing.
- Figures both ways: **to measure** (right, noted, silently early, silently late, good lines noted for nothing).
- Recommendation and the one question for him: **after the figures.**

## 6. The 241 rows
**To measure.** Each row kept, or named here with its old and new answer and the ruling that allows it.

## 7. What stays as it is
- The one door `readLine(text, callsigns)` and its callers: crew rest, OIL, the sort, the header, the bold, the notes, the box.
- `time` and `names` on each reading, for the bold (D4423, D4460).
- `waits` and `fails` on the notes; the two notes' words (D4463); told at once or waiting (D4462).
- The fold: never moves a time, twice is once.
- A cut row is never cut again; a stored uncut row reads the same as its cut pieces.
- A visit writes nothing (`was`).
- The join of rows in one box (`reportingLinesTyped`), which asks the reader and has no rules about times of its own.
- The scan: `lineClocks`, the names, the tries, the dates.

## 8. For the builder
**To write once the prototype has settled.** In outline: tests first (the rows, the reader's lists as a second file, the generator as a property with fixed counts, the "owner of every time" property), then replace `eventTimes`, `readPiece` and `cutAt` by the one pairing; `scan`, the fold, the join and the notes stay.
