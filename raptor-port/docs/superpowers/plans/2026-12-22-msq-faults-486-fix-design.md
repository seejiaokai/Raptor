# The first read's fixes — design and build plan (chat 507, 22 Dec 26)

> **REPLACED 22 DEC 26 by `2026-12-22-msq-faults-486-fix-design-2.md`** (a fresh Fable's redesign, D4340). Kept for its eight points and its history.

> **CHALLENGED 22 DEC 26: NOT TO BE BUILT AS WRITTEN.** Two blind readers, Astra (`../briefs/2026-12-22-msq-faults-486-fix-design-read-astra.md`) and
> a fresh Opus (`../briefs/2026-12-22-msq-faults-486-fix-design-read-opus.md`), each say A must change (Astra: wrong) and E is wrong. So a **fresh Fable
> redesigns** (D4340), with both reports in hand; Opus builds. C is sound to both.
>
> **What the redesign must answer, the host's list after checking each against the code by reading:**
> 1. **A: one saved answer, two holiday lists.** Whoever's squadron has the holiday first answers for both, and the other squadron's later holiday asks nobody
>    (both readers). At the least: the exception holds only where the input stands in exactly ONE squadron that day.
> 2. **A: the test of "an answer only"** must be strict: a real date in the span, a day that asks, 0 or the amount due, the true editor, the stamp's squadron
>    counted, homes before the command, an unknown holiday list never widening the right. `mayAnswerOil` tries a 0, so a day already answered No passes for anybody.
> 3. **Who is told is not who may answer** (Astra 3): the squadron's fact decides the count, the bell and the sign-off's hold; the reader's right decides the buttons.
>    A row with no Yes or No is new on screen: drawn for him first (D1625).
> 4. **The day must travel** from the bell through the window to the save, which writes only that day and merges it over the others (Astra 2, Opus 3). Row 17 joins this.
> 5. **B, simpler (Opus 9): an answer is Yes or No;** it goes stale only when the HOURS change what the day is worth, never when the people do; no amount rewritten
>    when people change. It ends both readers' "a member can no longer take himself out" and "a Yes lost before the repricing runs". `people` required, the one
>    window helper, `rowMove`, the heading and "nobody of the old input remains" stay. More doors change people than the list had: `reassignInput` of several,
>    `ownPartSave`, `person-delete.ts`, both ends of a row move.
> 6. **E, simpler (Opus 5): no names.** A day belongs to the newest line of that squadron, to that reader, that holds it; a line's days are its stored days still
>    off, less those a newer line holds; none left, hidden. Test it on both readers' six sequences; Astra's first (two different holidays imported side by side, one
>    line made) is about making the line, not reading it.
> 7. **The put-back across a move** (Astra 4) and **a pick that gains a day before Save** (Astra 14).
> 8. **THE SIZE, the host's recommendation:** D2262's own row says "Not built: at the Transfer step, as no screen moves a man yet". Say which parts this job must fix
>    now (all a person can meet today, and any harm this job itself added), and which go whole to the Transfer step as a written condition of it. Do not grow this job
>    into the Transfer build.
>
> **For him, one card, still to be drawn and reworded by Astra:** who answers when a day belongs to two squadrons: an admin of either, only an admin of both, or an
> admin of the squadron it was filed on (D2265 keeps a meeting naming a moved man there); and whether the first squadron's answer stands when the other makes the
> same day a holiday later.

Written by the host (Opus 5.6, high) under Model C (D4340, D4341). High risk: permissions, OIL, saved data. Challenged blind by
Astra and a fresh Opus before any code. The findings, numbered as here: `../briefs/2026-12-22-msq-faults-486-read1-findings.md`.
The job's plan is `2026-12-20-msq-faults-486-plan.md`; where this page differs from its host decisions 1 to 13, this page says so.

**Reproduced by the host, 22 Dec, on the branch (26 failing cases in 19 files):** rows 1, 2, 4, 5, 6, 7, 8, 9, 13, 14, 15, 16, 18, 22,
23, 24. Not yet: 19 (its later form, 19+), 21 (its first run could not load a helper file), 26.

**What a person can meet today.** No screen moves a man between squadrons yet (D2262, "no screen moves a man yet"), so every row that
needs a moved man (1, 4's amount, 6's second squadron, 9, 13, 15's second threshold, 16+, 18, 23, 24) waits for the Transfer step.
Rows 5, 6, 7, 8, 14, 16, 19, 22, 26 need none. All are still fixed here unless the list below says otherwise: the job is the foundation
Transfer stands on.

## A. Who may answer an OIL question (rows 1, 9, 23, 24)

**The cause.** Item B found questions shown to people whose save was refused, and hid them. The ruling says the opposite: D2262, "the
OIL question for a day of an input is answered by an admin of the squadron that day belongs to, for that day only; nothing else of the
input changes by it … and one such row never stops the rest of a list saving". The save was wrong, not the screen. Hiding left days
nobody is asked about (D780 "never silent", D2294, D2800).

**The rule, in one place.** `state/perms.ts inputWhoProblem` gains one exception, first after its "nothing changed" test, so the gate
(`inputUnitViolation`), the Undo's question (`undo-wire.ts inputStuck`), the doors (`inputWhoProblemNow`) and `mayAnswerOil` all ask the
same body and cannot differ:

- The actor's role in force is admin.
- The change is an ANSWER ONLY: the two records differ in `oil`, `modBy`, `modAt` and nothing else, and at least one key of `oil` differs.
  `oil` is an object before and after, or absent.
- For EACH date whose answer differs: the date is within the input's own span, and he is an admin, by `levelInForce` over the rows before
  the command, of the squadron that day belongs to.
- **The squadron a day belongs to:** the squadrons the input stands in on that date (`inputOnDay`, over the rows before the command) for
  which that date asks the question (a weekend for every one; a holiday or off day only for the squadron whose list has it, D2195).
  - One such squadron: an admin of it may answer.
  - Two or more (a weekend, or both squadrons' holiday, with men of both on it): **HIS QUESTION, below. Until he answers, an admin of
    EVERY one of them, as today.** Written as one named line with `READING D2262`, so his answer changes one word.
- Which squadrons' lists make a date off is the Leave War's fact. The gate gets it by a probe (`setLwAsksProbe`, installed by
  `leavewar/sync.ts` beside the others). With none installed, or a squadron's war unreadable: treat the date as asked by every squadron
  the input stands in, so a missing fact narrows the right and never widens it.

Nothing else widens: a people, date, kind, remark or removal change is judged as today; a member is judged as today; an answer for a date
outside the span, or one that rides with any other change, is judged as today.

**The readers.**

1. `mayAnswerOil()(row, iso)` keeps its shape and now answers per day through that body.
2. `oilMineOn` keeps, of each open input, only the days he may answer, and drops an input with none. The save (`saveOilDay`) already
   writes `o.days` alone, so it writes only his days.
3. `oilPendingFor` (his own bell) asks `mayAnswer` day by day, see D below.
4. `holidayTodo`, `holidayLeft`, `tellHoliday`, `signAsks` and the put-back need no change of their own: for one squadron's day its admin
   now has the row, so the list opens, the line counts, and the press is held. Host decision 7's "the publish note can be the only
   reminder" is left true only for the two-squadron day in the question.
5. Rows 23 and 24 close with this for one squadron's day; for the two-squadron day they wait on his answer.

**The question for him** (put as one card, Astra rewording it, with pictures): *a weekend duty holds a 142 man and a 149 man. Whose admin
answers its one OIL question?* A (recommended): an admin of either; the other squadron's scheduler can still switch his own man off in OIL
Earn on his own day. B: only an admin of both, everyone else sees the row, no Yes or No, and who can answer. B needs a new line on
screen, drawn first (D1625).

**Tests, red first:** the four of `r01`, `r09a`, `r09b` turned into the job's own; the matrix of the gate: his day / the other
squadron's day / a day outside the span / an answer with a remark changed / an answer with a man removed / a member / the member view /
a Plan holder / a master admin / Undo and Redo of the answer by the one who gave it and after his Plan ended; one row of a list he may
not answer never stops the rest saving; the same matrix with the other squadron's war loaded.

## B. Whom the save leaves (rows 4, 6, 15, 16, 18)

**The cause.** `oilGate`'s list of people is optional and falls back in silence to the saved record, so each door that changes who is in
an input can forget to say so. Five readers found two doors that did.

1. **`oilGate(draft, prevRow, people, opts)`: `people` is required**, `opts` holds `force` and `swap`. The build then fails at any door that does not
   say whom its save leaves. Doors that change nobody pass the saved people. All thirteen callers are listed by
   `grep -rn "oilGate(" src`; each is looked at.
2. **The window asks through one helper** for Save, "Answer…" and "Change…" (`InputWindow.tsx` 817, 883, 1331, 1347): the draft, the
   record, the people picked now. Several or one, the same.
3. **`rowMove`** hands it `[...people(target), him]`.
4. **Whose name heads the question** (row 15): `oilGate` works `who` out from the people the save leaves: the draft's person when he stays,
   else the first who stays. A door's own `who` still wins.
5. **Nobody of the old input remains** (row 16; host decision 9, "a new sole person is asked afresh"): one test,
   `noneRemain(prevRow, people)`, no person of the saved input is among those the save leaves. `oilGate` then prices with no old answers,
   and `commitInput` deletes the old answers in the same command before writing any given with the save. Today both test only for one
   person replaced by one. `perms.ts inputBreach`'s `handedOver` uses the same test.
6. **Somebody remains and only the threshold moved** (row 18): his answer stands. A Yes takes the amount the new first person's squadron
   gives, a No stays No, nothing is asked. This is what typing new hours on a row already does (D739, D740; `repricedOil`). In
   `commitInput`, after the people change and only where no answers came with the save. In `oilGate`, a Yes at the amount the draft's
   hours gave under the old first person is not stale; one that differs because the hours changed still is.
   - **What it is worth:** no OIL is lost either way. `oilev.ts claimDefault` reads an answer as yes or no and the amount is worked out
     from the hours at publishing (read by four, the host among them). A test publishes the day and pins that.

**Tests, red first:** `r04a`, `r04b`, `r06`, `r15`, `r16`, `r18` turned into the job's own; o2's seven undone wirings each held by a test
(row 12); Undo and Redo of each in one step; a Yes and a No for each of 5 and 6.

## C. A filing for several opens from its true first day (row 7)

`sync.ts doorFile` passes the smallest date, as it already works out the largest.

## D. The bell asks about every open day (row 8)

`oilPendingFor` returns one entry an input still, with all its unanswered days he may answer: `{ iid, iso, days }`, `iso` the first. The
count on the bell does not change. `bellTap` takes the first entry with a day no live holiday line of his lists, and that day; `oilTap`'s
"still his" test asks for that day.

## E. One bell line a holiday (row 19, 19+)

`holidaySpan` gives a line the days of ITS OWN holiday. Given the line's stored name: among the stored dates, the weekdays that are off
now and carry that name; if none do, those carrying the first off day's name. Never across a working weekday unless the same name stands
on both sides. A nameless holiday is one name, as today. `noticeLive`'s newer-line test is untouched and then hides the old line in both
reproduced cases.

## F. Small ones

- Row 21: `peek.ts peekKey` carries who is SANS by the same dated reading the drawing uses. The undated `sansSig` stays for its other callers.
- Row 22: `FlyEdit.tsx place` does nothing while the Leave War is not the page shown.
- Row 26: the OIL list says "… is now a public holiday" only while that date is one.
- Row 5: `changelines.ts inputLines` hands the history the input's own squadron (`inputUnitOf`) where no person is named on it.
  `changelines.ts` is the guard chat's file: told first.
- Rows 3, 12, 20: the missing tests; `hex` becomes a person of the demo.
- Row 25: only the comments that are now untrue, and the order survivors-then-added written once.

## G. Not fixed, with the reason

- **Rows 13, 14 (a week whose saved copy cannot be read):** accepted under D4182. The cause is one browser's damaged copy of a week. That
  copy goes at the move to the database. Older than this job. Recorded in the evidence sheet.
- **Row 2 (`writeSign` does not ask D4281 again):** the box is the only way in and it offers only who may sign; a held name is asked again.
  A name written by hand-made code is the database step's (D2955).
- **Row 10:** a master admin with no squadron is offered in no sign-off box. D4281's words: "with their own squadron on the day".
- **Row 17:** the window's "Answer…" and "Change…" and the calendar's "OIL?" join the filed "OIL?" item (host decision 2).
- **Row 11 (Redo of an undone sign-off after his posting):** a question for him, put with the one above.

## Order of the build

B, then C, D, E, F, then A (the gate last, on its own commit). Each step: its red test, the code, its own test files green. Then GitHub's
full run. The read of it takes seven readers (A changes a permission). Re-walk: the OIL list, the sign-off press, the bell, the window's
three doors, the row drag, item G by keyboard, and P-L1 once the guard chat's fix is in.
