# The check of the redesigned fixes: a fresh, blind Opus (chat 515, 22 Dec 26)

BEGIN-MARK 515-A. … END-MARK 515-Z.

Fresh reader standing in for Astra. I read only and ran nothing: no file changed, no test, build, browser or git write. "Read" = followed in today's code. "Reasoned" = worked out from it.

# Verdict per part

| Part | Verdict |
|---|---|
| The size, A1 | **Sound** |
| B | **Change this** (finding 1; the rule itself is sound) |
| D | **Change this** (findings 1, 2, 4, 5, 6, 7, 8) |
| E | **Change this** (finding 3; one line of the rule) |
| F, C, build order | **Sound**, one clarification (finding 9) and two build notes |
| His question | **Sound**: nothing built now depends on it |
| On screen | **Change this**: D makes one existing sentence untrue (finding 5); otherwise nothing new |

## The size
**Can a Transfer row be met today? No (read).**
- `state/units.ts setHome` has no caller outside tests, so no screen moves a man.
- No screen can put men of two squadrons on one input:
  - The window's Person list comes from one squadron (`InputWindow.tsx` 1008, 1057, `pickUnit`).
  - The archived names come from the same squadron (1028).
  - A drop is refused by `ui/drag.ts` 268-284, before any input's row is written.
  - The save check refuses a schedule day newly naming another squadron's man (`perms.ts schedDayNamesViolation`).
- So in today's world everyone on a squadron's list has that squadron's home, and its admin may answer every row.

**Does A1 bring back anything this job cured that a person can meet today? No (read).** The two cuts give the same rows until a man moves. `askFiledOil` and `listedOil` are rightly in the host's corrections. `oilUnansweredLine` and `holidayTodo` already read the fact.

**Is "Yes to all" skipping enough? Yes for today.**
- `mayAnswerOil` tries a 0 on `o.days[0]`, which is unanswered by construction, so the test there is real.
- `all()` replaces the whole pick set, so an earlier hand-pick of a refused row is dropped too.
- Limit: a refused row picked by hand and saved still stops the whole list (D2262's last clause). It cannot be met today. T3 should name it as something it must cure, not only change the look.

## B, the rule itself
Sound at every reader and writer I followed:
- **Credit:** `oilev.ts claimDefault` reads `ans > 0`; `oilEarnedWork` works from hours.
- **Signature:** `publish.ts oilAnsBoundOk` compares the stored number, so not rewriting amounts when people change is also what keeps sign-offs standing.
- **Take-out:** `ownPart` passes once `oil` is untouched.
- **Hand-over and swap:** `replace` and `reassignInput` of one man go through `commitInputEdit`, so the answers are void. `reassignInput` of several and `swapPerson` leave others in, so they stand.
- **Delete:** `person-delete.ts` 262 and 264 take one man out and leave the rest. `ownInputOf` is a deep copy.
- **Gate:** `perms.ts` 1431 passes whole records, so it moves with `voidedOil`. It agrees with the save in each case above, given host correction 5. B must stay before D, as ordered: until `voidedOil` changes, the gate would refuse a filer's one-day answer beside an older Yes whose number a Logic change made stale.
- **Existing tests:** I searched `voidedoil.test.ts` and `oilconfirm.test.tsx`. None reverses. They need only the new call shape.

## E, what I could not break
- Read and unread lines.
- Two squadrons on one bell.
- Undo and Redo of making, shortening or removing.
- Equal times (the id decides).
- A right ended or begun again.
- Any newly-off day with something open always gets a new line whose run holds it.
- The gate's owed lines still match, because `holidayLinesOwed` reads `holidayTodo`, which E leaves alone.
- Publishing a week plays no part.

What breaks is a weekend inside a run (finding 3).

## F, C, order
- **C** sound. `picks` is sorted by person first, so the true minimum is needed.
- **21** sound. `sansSig` carries no day.
- **22** sound, and refusing "reposition on return" is right. The return's resize kick (`LeaveWarPage.tsx` 213) already re-places the box through `FlyEdit`'s own `again`. On leaving, `lwLeft()` drops the flag before anything redraws. Guard on `isLwOnScreen()`.

# Findings, ranked

**1. HIGH if built as worded: "the people picked now" is the wrong value at two of the helper's five doors. (Read)** B, door table row 1.
- **The bell's open, `InputWindow.tsx` 413.** It runs in the same effect that calls `setPpl(p0)` and `setDraft(...)` (394-403). There `ppl` and `draft` are still the previous window's, or `[]` and `null` on first open.
  - *Sequence:* the bell is tapped for Ranger's duty with no window open. A helper reading `ppl` gets `[]`. So "none remain" is true, the standing answers are ignored, and the days are judged for nobody.
- **The one-man save, 883.** Off the Inputs page a one-man input has no picker (`picker`, 347). Its Person select (about line 1092) changes `draft.person` only; `ppl` keeps the old man.
  - *Sequence:* on Edit Schedule, open Ranger's answered Saturday duty, set Person to Hunter, Save. The helper passes `[Ranger]`, so somebody "remains", the old Yes covers the day and nothing is asked. `commitInputEdit` then voids it. Hunter is left unanswered with nobody asked. The code passes `draft.person` today and asks correctly.
- *Ruling:* D762; host decision 9; the 28 Aug 26 rule.
- *Smallest change:* "The helper is handed its draft, record and people. 413 passes `draftOf(r)` and the record's own people. The other four pass `whoFor()`, never `ppl`." Add a red test for the schedule window's Person select.

**2. MEDIUM: the desktop Inputs list's "OIL?" button on an input of several still rewrites the days already answered. (Read)** D, host correction 4.
- *Sequence:* a Fri–Sat duty for two men, Saturday answered Yes at filing. Friday is later made a holiday and left for Later. The row's button reads "Nobody has answered the OIL question for 17 Jul" (`InputsPage.tsx` 1053, `team && oilSignDay(r)`). `reviseOil` (495) opens the whole plan. "No OIL" writes Saturday too, so Saturday's Yes is lost and its sign-offs clear (D2869).
- This is exactly the harm D gives as its reason, by a very ordinary road. Merging does not help, because the plan itself names Saturday.
- *Ruling:* D762, D777, D2869.
- *Smallest change:* correction 4 adds "and the Inputs list's 'OIL?' button". The "OIL" button (change) stays the whole plan.

**3. MEDIUM: E can leave an open weekend day on no line, and the page says it cannot. (Reasoned from read code)**
- *Sequence:* duties open on Fri 24, Sat 25 and Mon 27 Jul.
  1. Make "A" Fri 24–Mon 27: one line, three days.
  2. Shorten A to Friday.
  3. Make "B" on Monday: a new line whose run is Monday alone.
- By E, B's line owns Monday. The old line owns Fri, Sat and Sun, but its days run only "between its first and last off weekday", now Friday to Friday. Saturday is on neither line. Today's `holidaySpan` reads the old line as Fri–Mon again and counts Saturday (and Monday twice).
- "A date inside any stored run always has an owner" is true of ownership, not of being shown. The host's eight sequences use weekdays only, so they cannot catch it.
- *Ruling:* D780, D783.
- *Smallest change:* work out the first and last off weekday over the line's whole stored run, **before** the newer lines' dates are taken out. The old line then holds Fri, Sat and Sun.
- State the one remainder: a line left holding only weekend days is hidden, because a plain weekend has no holiday line today either and its question stays on the filer's bell and at sign-off. Replace the "no sequence" sentence and add this as a ninth test.

**4. MEDIUM: merging makes the change history say the wrong thing, today, not only after Transfer. (Read)** D with T8; `state/changelines.ts oilWords` 107-111.
- *Sequence:* an all-day duty on Sat 18 Jul answered No is dragged to Sat 25 and answered Yes. Today the save replaces the record with `{25: 1}`, and the history says "earns OIL". With D it is `{18: 0, 25: 1}`, and the history says "earns part OIL". The other way round, a Yes then a No also reads "earns part OIL" when the input earns nothing.
- Keeping the old answer is right (D731). The words read every key, covered or not. The page puts `oilWords` in T8 for the amount only and lists the file as not touched.
- *Smallest change:* D says `oilWords` reads only the days the input covers. As `changelines.ts` is the guard chat's file, hand it over as due with D, not at Transfer.

**5. LOW to MEDIUM, on screen: a narrowed question states something untrue. (Read)** `ui/OilConfirm.tsx` prints "This input covers {plan.length} non-working days (weekend / PH)".
- *Sequence:* a Fri–Sun duty. Friday is on his holiday line; Saturday and Sunday are open. The bell carries two days, so the sheet says the input covers 2 non-working days when it covers 3.
- One day left reads correctly.
- *Ruling:* D1625, D4345.
- *Smallest change:* D names this sentence. Either it is reworded for a narrowed question by the usual words route and shown to him, or the page records it as a new wording to put to him. "New on screen: none" is not true as it stands.

**6. LOW: a literal reading of D's bell rule can hide a question from a Plan holder today. (Read)** D says "the first entry with a day no live holiday line of his holds".
- *Sequence:* Hunter, 142's admin with Plan of 149, has 149's Fri–Mon holiday line. His own 142 duty on that Saturday is unanswered. 149's line holds Saturday but its list does not hold his duty. By the page's words the tap opens the bell's list, and his question is nowhere on it.
- Today `listedOil` also asks whether that line's list holds this input.
- *Smallest change:* "…that no live line of his holds **and lists this input on**".

**7. LOW: "nothing changed" is still judged on the unmerged answer. (Read)** `commitInput` line 2390 (`answers`) and the test at 2462 compare the whole stored record with the answer handed in.
- *Sequence:* a shared duty holds `{18: 0, 25: 1}`, 18 no longer covered. "Change…", Yes again: `{25: 1}` differs from the record, so it writes "changed by" and an Undo step for no change.
- *Smallest change:* both compare the record with `mergeOil(...)`. Add 2390 to correction 3.

**8. LOW: "unanswered days only" must include a Yes gone stale in the same draft. (Reasoned)**
- *Sequence:* a duty moved from Sat 18 (Yes, kept by D731) to Sat 25, unanswered. In the window the dates are widened to 18–25 and the hours change its price. "Answer…" asks 19 and 25 only. The save drops 18's stale Yes, and 18 ends unanswered with nobody asked. Today "Answer…" asks the whole plan.
- *Smallest change:* the helper narrows to days with **no standing answer**, the gate's own stale test.

**9. LOW: row 26's "no day of its run is a holiday" must read the holiday, not "a day off". (Reasoned)**
- `nonWorkingFor` is true for every weekend. A list opened by a Fri–Mon holiday and then undone would never close.
- *Smallest change:* name `unitDayFacts(unit, day).kind`, and test a run with a weekend in it.

# Build notes, not findings
- `oilGate` has 14 callers outside tests, not thirteen: `InputWindow` 5, `inputedit` 3, `reqdoor` 3, `caldrag`, `interactions` and `InputsPage` 1 each. Required `people` will find them.
- A new input passes `null` as the record. `noneRemain(null, …)` must be defined (nobody to remain).
- A1 deletes `oilMineOn`, but the host's tests r08, r16, r18pay and r26 import it. r26 is F's red test and comes after A1. Re-point them in A1's step.

# His question
True that nothing built now depends on his answer. No screen makes an input that stands in two squadrons on one day (roads checked above). B's single unit, D's per-day "may he" and E's per-squadron lines all give one answer while no man moves. T2 is rightly a condition of Transfer.

# What I did not read
- `inputStuck` beyond its name.
- `doorFile`'s callers.
- `medical` saves beyond their OIL lines.
- `projectOilInputs`' callers.
- `Matrix.tsx` beyond the width fix and its screen listener.
- `Shell.tsx` beyond the bell count.
- The browser tests.
- The bodies of most existing test files (searched by name only).
- Whether each host test fails for its stated reason.
- `r21`, `r22`, `r24`, `r09a/b`.
- D2206 man by man in the credit.
- The older plan page below its build order.

I opened nothing in either `reads/` folder. I did open one reader's scratch test, `D:/raptor-work/507/r/s/copy/raptor-port/src/zz-scratch-s/s5.test.tsx`, about its first 70 lines, for row 22. It is a test, not a report.
