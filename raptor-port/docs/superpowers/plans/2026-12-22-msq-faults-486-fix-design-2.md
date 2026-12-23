# The first read's fixes, redesigned (chat 515, 22 Dec 26)

Written by a fresh Fable (high) under D4340 and D4341, after two blind readers called parts A and E of the first design wrong. It replaces
`2026-12-22-msq-faults-486-fix-design.md`. The host's corrections come first and win over the text below them. Findings by row:
`../briefs/2026-12-22-msq-faults-486-read1-findings.md`. High risk: OIL and saved answers. No permission is given or widened.

## The host's corrections (Opus 5.6, each checked in the code)

1. **A1, one reader the page misses:** `leavewar/sync.ts askFiledOil` (897) also reads the reader's cut. It takes `oilOpenOn(from, to, unit)`.
   `ui/topstate.ts listedOil` (102) is the other one, and becomes the squadron's fact as the page says.
2. **A1 confirmed from the history:** at this job's base (`cc2d8199e8`) the list, its save, the sign-off, the put-back and the line's count all read
   `oilOpenOn`; commits `495593a72d` and `20e1f9166a` of this job switched them. `ui/msq-bell-oil-own-sqn.test.ts` is not on `main`.
   Host decisions 6 and 7 of the job's plan rest on the reader's cut and go with it: the list shows the row, so his own one-man input is
   on it, and the first run with anything open is the list that opens.
3. **D, every place that overwrites the whole answer record** (the page names four): `inputedit.tsx` 1586, 1938 and 2462; `InputWindow.tsx` 677
   (a new input: nothing to merge over), 711 and 719; `InputsPage.tsx` 508; `reqdoor.ts` 498. All but 677 go through `mergeOil`. Where
   nobody of the old input remains the old answers are deleted first, in the same command, so the merge never brings one back.
4. **D, which questions are narrowed:** only the bell's (to its days) and "Answer…" (to the unanswered days). A save, a swap, an added man, a
   mark taken off and "Change…" ask the days they ask today, and merge.
5. **B, `voidedOil` needs the hours as they stood:** the save hands it only the person and the answers (1580). It must be handed the saved
   type, all-day, start and end, read BEFORE the fields are overwritten. The gate (`perms.ts` 1431) already passes whole records.
6. **T8:** `ui/oilmode.ts` 131 reads the day's worked hours, not the stored number. Only `changelines.ts oilWords` is left in T8.
7. **E and row 26, run by the host today:** six of the eight holiday sequences fail, every one by counting a day twice, none silent; Opus 3 and
   Astra 1 pass and must keep passing (weekdays only: see 18). Row 26 fails as claimed. The tests: `D:/raptor-work/515/host-tests/`.
8. **Shared with the guard branch:** if the way `OilDayList` opens or takes the keys changes, `ui/msq-escape-over-lw.test.tsx` (on that branch)
   is run at the join.

**After the check** (a fresh, blind Opus, whole: no part wrong; Astra stopped by its service, partial. Reports: `../briefs/2026-12-22-msq-faults-486-fix-design-2-check-*.md`):

9. **T6 comes into the NOW list** (Astra's lead, run by the host: fails today, no move needed). The list open for Sat to Sun, Saturday answered No,
   Yes picked for Sunday, then Undo of Saturday's No behind the list: Save writes Yes on BOTH days. A pick keeps the days it was made for; Save
   writes only those of them still open. `OilDayList.tsx Body`, `oilday.ts saveOilDay`, `oilsign.ts holdSave`.
10. **The sign-off compares Yes or No** (Astra's lead, run by the host: fails today). `engine/publish.ts oilAnsBoundOk` compares the stored amounts, so a Yes
   stored as 0.5 and given again as 1 clears the names signed over it (D2869). It compares null, No or Yes. A real change still clears them. The test
   writes the amount directly; the everyday road is a changed "Full day of OIL", then "Change…", Yes again (reasoned).
   Tests of 9 and 10: `D:/raptor-work/515/host-tests/leads.test.tsx`.
11. **B, the window's helper is handed its draft, record and people** (Opus 1). 413 passes `draftOf(r)` and the record's own people: the window's state is
   still the last window's there. The other four pass `whoFor()`, never `ppl`: off the Inputs page the Person box changes the draft alone. Red test: that box on
   Edit Schedule, an answered duty handed to another man, is asked afresh.
12. **D, the Inputs list's "OIL?" button is narrowed too** (Opus 2). "OIL" (change) stays the whole plan.
13. **D, narrowed means the days with NO STANDING ANSWER** (Opus 8): unanswered, or a Yes gone stale in this draft: `oilGate`'s own test.
14. **D, the sentence "This input covers N non-working days" stays true** (Opus 5): the gate hands the sheet the whole count beside the narrowed plan. No new
   words now. Whether a narrowed question should say more is put to him with the next card.
15. **D, the bell's rule keeps today's second half** (Opus 6): a day no live holiday line of his holds AND lists this input on.
16. **D, "nothing changed" compares with the merged answer** (Opus 7): `commitInput` 2390 and 2462.
17. **D, the change history reads only the days the input covers** (Opus 4): `changelines.ts oilWords` reads every stored day, so an old No kept beside a new Yes
   says "earns part OIL". The file is the guard chat's: asked of chat 517, due with D, not at Transfer.
18. **E, first and last off weekday are found over the line's WHOLE stored run, before newer lines' dates are taken out** (Opus 3), else an open Saturday is on
   no line: A Fri to Mon, shortened to Fri, B made on Mon. A line left with weekend days alone is hidden: a plain weekend has no holiday line today
   either. This replaces the page's "No sequence leaves a day on no line". A ninth test.
19. **F, row 26 reads the holiday, not "a day off"** (Opus 9): `unitDayFacts(unit, day).kind`, tested on a run with a weekend in it.
20. Notes: `oilGate` has 14 callers outside tests. `noneRemain(null, …)` is false (a new input). The host's tests that import `oilMineOn` are re-pointed in A1's step.
   T3 must also cure a refused row picked by hand stopping the whole list.
21. **As built, two changes** (22 Dec 26). **E:** a newer line takes only the days it SHOWS, never its whole stored run: A Fri to Mon shortened to Fri,
   then B made Sat to Mon, starts B on its Monday, and by the page's rule the open Saturday and Sunday were on no line (two tests fail so). A line's
   name is its first off weekday's. **Correction 10's other half:** the published day's key (`engine/oilev.ts insSeg`) reads the answer as Yes or No too:
   the same Yes given again read "1 pending" on a published day and took the names down.

---

# Chat 515: parts A, B, D and E redesigned (a fresh Fable, 22 Dec 26). Read only; nothing run, nothing changed

"Read" = I followed the code today. "Reasoned" = worked out, not checked in code. ESTABLISHED items are taken as given.

## The cause
The old design tried to give a new RIGHT (who may answer) to cure a fault of TELLING (who is shown the question), and it defined that right by whose holiday list asks at the moment, while the answer is one stored value for everyone and stores no squadron. Under it sat a second cause: the stored NUMBER (0.5 or 1) was treated as the answer, so every door that changes people had to remember to re-price it; the credit itself only ever reads Yes or No (`claimDefault`). And the holiday line reads a stored from-to span, so one day can sit inside two lines.

## The size
REACH: I found no road today that the host's list misses. Two notes, both reasoned: a Logic change to "Full day of OIL" makes stored numbers differ from the price inside ONE squadron today (this is why B's rule matters now); an input whose only named man has no squadron on a day gives `inputWhoProblem` an empty list, so anybody passes (older, not this job's, filed below).

**NOW (a person can meet it today, or this job added it)**
1. A1: undo this job's switch behind row 9. The squadron's fact decides who is told, counted and held. No permission code changes.
2. B, small form: people required; one window helper; the row drag; the heading; "nobody of the old input remains"; and the Yes/No rule.
3. C as designed.
4. D: the bell lists every open day; the day travels to the question; every save MERGES answers.
5. E: each day belongs to one line.
6. F, with rows 21, 22, 26, 3, 12, 20, 25. Row 5: done elsewhere.

**TRANSFER STEP (conditions that step must meet; failing test named where one exists)**
- T1 The per-day right, rule in A2 below. `D:/raptor-work/507/host-tests/r01.test.ts`.
- T2 His two answers (His question, below) BEFORE T1 is built.
- T3 A row the reader may not answer: shown, no Yes or No, says who can; Save and the bulk buttons on his rows only. Drawn first (D1625). `r09a.test.ts`, `r09b.test.ts` in their final form, `r24.test.tsx`, o3's `f1-holiday-silent.test.ts`.
- T4 The window's Answer… and Change… and the calendar's "OIL?" shown by the per-day right, not `mayEditInput` (row 17). `mayAnswerOil` must test with a value that differs: a day already No passes for anybody today.
- T5 The put-back across a move: find the restored inputs first, read their open days over their whole span, send each day to its own squadron (D862, D865). No test yet.
- T6 A pick remembers the days and amount it was made for; Save never widens it. No test yet.
- T7 Thresholds that differ: `r18pay.test.ts` extended to publish the day in each squadron and read the earned record; `r04a/b`, `r06`, `r15`, `r16`, `r18` re-run with two squadrons' men.
- T8 Every place that SAYS FO or HO from the stored number says the worked-out one: `changelines.ts oilWords` (the guard chat's), `ui/oilmode.ts` line 131 (not read).
- T9 The gate's `handedOver` (perms.ts 1430) uses `noneRemain`; a named man with no squadron that day never passes through an empty list; an unreadable holiday list never widens a right.
- T10 A question never opens ahead of a save the gate will refuse (Astra 12: `dryRun` stops before the last permission check).
- T11 The same holiday entered by 149 then 142 over a shared duty, both orders, Yes and No, publish in each, Undo, Redo.

**Does leaving A's right to Transfer make anything worse than before this job?** Yes, one thing, and A1 cures it: this job's switch lets a sign-off go through past a hidden question and silences the put-back note and the holiday maker's list (rows 9, 23, 24). After A1 the unreachable state is as it was before the job: the row is listed, a save of it is refused aloud, Later works. Nothing else is worse.

## A1. Who is told (now)
**Rule, one place:** `leavewar/sync.ts oilOpenOn(from, to, unit)` is the squadron's fact. It alone decides the list's rows, the line's count, the sign-off's hold, the put-back note and which list a new holiday opens. The reader's right decides only what he may save, and that stays the gate's, unchanged.

Changes (read):
- `ui/oilsign.ts signAsks`: `oilOpenOn(iso, iso, unit).length`.
- `ui/oilputback.ts openNow`: `oilOpenOn(lo, hi, UNIT)`.
- `ui/OilDayList.tsx Body` line 99 and `ui/oilday.ts saveOilDay`: rows and `todo` from `oilOpenOn`.
- `sync.ts holidayLeft`: always `oilOpenOn`; drop the `own` split and `to` from its key. `tellHoliday`: `first = todo[0]`.
- `ui/topstate.ts`: its `oilMineOn` use (not read) becomes the fact.
- `oilMineOn` is deleted once no reader is left. `oilPendingFor` keeps `mayAnswerOil` for the filer's own bell (D711 (4)).
- One thing kept from item F, nothing new on screen: "Yes to all" and "No to all" pick only rows where `mayAnswerOil()(row, o.days[0])` is true, so one such row never stops the rest saving (D2262). A row he may not answer keeps the look it had before this job; hand-picked and saved, the gate refuses aloud. T3 replaces that look.

**Stays:** `inputWhoProblem`, `mayAnswerOil`, `inputUnitViolation`, `inputStuck`: untouched. `state/perms.ts` is not edited by this job.

**Tests, red first:** `r09a`, `r09b` (signed where held is due), `f1-holiday-silent`, `r24`/`q2-foot` (reasoned green by this), o2's undone wirings for `signAsks` and the put-back opener; new: "Yes to all" with one row he may not answer saves the rest and leaves that row unpicked; the hold stands and Later signs.

**Expectations that change:** `ui/msq-bell-oil-own-sqn.test.ts` cases that expect a shared duty off the list, the hold or the count now expect it listed, held and counted (D2294, D2800, D780, D762 reading 3). That file is this branch's own, not on `main` (checked by git), so it is a correction of an unshipped test.

## A2. Who may answer (Transfer; written to build from)
One body in `state/perms.ts`, first after `inputWhoProblem`'s "nothing changed" test, and a second, direct per-day function for the screens (never a simulated write). The gate asks both.
1. Actor's role in force is admin.
2. ANSWER ONLY: both records are objects; with `oil`, `modBy`, `modAt` removed they are equal over EVERY key (not `saysSame`, which skips keys; only the derived programme mark is reconciled as `said` does); `oil` is a plain object or absent on both sides; at least one key differs.
3. `modBy` is the actor, or the recorded value in a vouched replay.
4. Each changed key: a canonical `YYYY-MM-DD` inside the span of the record BEFORE the command; a day `oilPlanOf(before)` lists; the new value 0 or exactly that plan's amount; a removed key only in a vouched Undo or Redo. No reader installed: no day asks, no exception.
5. The day's squadrons: the stamp if any, plus each named man's home that day by the rows before the command; nobody named and no stamp: the filer's. Any named man with no home that day, or none found: no exception.
6. Exactly ONE squadron, and the day is a weekend or a holiday in THAT squadron's own list by positive evidence: its admin (`levelInForce` 'admin') may answer.
7. Two or more: his question. Until answered, no exception: an admin of every squadron the input touches, as today.
8. Any key failing: the whole change is judged as today. Nothing else widens.

## B. Whom the save leaves, and when an answer is stale
**Rule, one place: an answer is Yes or No.**
- `engine/inputs.ts noneRemain(before, peopleAfter)`: no id of the saved input, a placeholder included, is among those the save leaves.
- `engine/oil.ts yesStale(beforeHours, afterHours, unit)`: `inputOilAmt` of the saved hours differs from that of the new hours, both under ONE unit, the squadron of whoever is first named after the save. Never compared with the stored number.
- None remain: every answer is void, the question is asked afresh. Somebody remains: a No stands; a Yes stands unless `yesStale`. No amount is rewritten when people change.

This is right at every reader (point 5):
- Publish: `claimDefault` reads `ans > 0` and works the amount from the hours (read; ESTABLISHED).
- `OilConfirm`'s earlier pick reads `(prev[iso] ?? 0) > 0` (read): Yes or No already.
- `voidedOil`: today drops a Yes when `was[k] !== now` (read), so a remarks-only save drops a Yes whenever the number is stale. Becomes: void on `noneRemain`, drop a Yes only on `yesStale`. His 28 Aug 26 words are "a positive answer the new hours no longer price", so this is closer to them. `perms.ts inputBreach` calls the same function, so the gate moves with it without an edit.
- `repricedOil` (a schedule row's hours, D739, D740): stays; only its person test becomes `noneRemain`.
- `oilGate`: stale = a plan day with no standing answer, or a standing Yes that is `yesStale`.
- `oilWords` and any FO/HO word read from the stored number: can now lag the price. Today only after a Logic change, which is older and unchanged; T8.

**Functions:** `ui/inputedit.tsx oilGate(draft, prevRow, people, opts?: { force, swap, who })`, `people` required. `who`: the door's own, else the draft's person if he stays, else the first who stays.
- `saveInputEdit` (near 1580): hand `voidedOil` the hours as they stood and the unit after the save (`opts.oilUnit`, set by `commitInput` from the final people).
- `commitInput` (2431 on): after `gone` and `added`, `if (noneRemain(have, r)) delete r.oil`, before any answer given with the save.

**Each door that changes people, and what it does:**
| Door | What it does |
|---|---|
| Window Save, new input, Answer…, Change… (`InputWindow.tsx` 817, 883, 1331, 1347) and the bell's open (413) | one helper: the draft, the record, the people picked now |
| `reqdoor.ts rowPut` 283 | as now, people passed |
| `rowMove` 387 | gate gets `[...people(target), him]`; the end he leaves is covered by `commitInput`'s rule |
| `rowTake`, `rowLeaveTo`, `leave` | no question; `commitInput`'s rule |
| `reassignInput` one man (1977) | none remain: asked afresh, as today |
| `reassignInput` in an input of several (1944) | others remain: answers stand, nothing written |
| `ownPartSave` / `ownInputOf` | the copy carries the answers (read: a deep copy); he remains, so they stand |
| `person-delete.ts` 262, 264 | others remain: answers stand; no write |
| Member's "Take me out" | `oil` untouched, so `ownPart` passes (cures Opus 2, Astra 8) |
| `caldrag.ts` 182, `interactions.ts` 1301, `reqdoor.ts` 421, `inputedit.tsx` 2040, `InputsPage.tsx` 496 | change nobody: pass the saved people |

**Tests, red first:** `r04a.test.tsx`, `r04b.test.tsx`, `r06.test.ts`, `r15.test.tsx`, `r16.test.ts`; o2's wirings (row 12); new: a Yes kept through a remarks-only save after "Full day of OIL" changes; first man out plus hours 5 to 7 where the price holds (Astra 10); ALL AVAIL left alone counts as remaining; a published day pins the amount worked from the hours.
**Reverses:** `r18.test.ts` as the host wrote it (the stored amount rewritten) is refused: it becomes "the Yes stays, nothing asked" plus `r18pay`. Any existing test expecting a re-ask or a dropped Yes with hours unchanged reverses, under the 28 Aug 26 rule and D739/D740 reading 4; none found, not searched (reasoned).
**A reading to name in the closing report:** everyone replaced by several different people is treated as "none remain" (host decision 9 covers one new man only).

## C. Sound. As designed (`r07.test.ts`).

## D. The day travels, and every save merges
**Rule:** a question carries the days it is about; a save writes only those days over the answers that stand.
- `sync.ts oilPendingFor`: one entry an input, `{ iid, iso, days }`, every unanswered, unprotected day he may answer; the bell's count unchanged.
- `ui/topstate.ts bellTap`: the first entry with a day no live holiday line of his holds, and those days. `oilTap`: "still his" asks for those days. `setOilAsk({ iid, days })`.
- The window helper narrows the plan to the carried days still unanswered; none left, nothing opens. "Answer…" asks the unanswered days only; "Change…" stays the whole plan, the explicit revise.
- One `mergeOil(r, answers)` in `inputedit.tsx` = `{ ...(r.oil || {}), ...answers }`, at all write sites: `saveInputEdit` (today `r.oil = { ...opts.oil }`, read), `commitInput` 2462 (read), the window's answer-only save and `InputsPage reviseOil` (not read).
- Why now: a Fri-Sat duty with Friday answered Yes from the day list and Saturday opened by the bell; "No" today rewrites Friday too and so clears Friday's sign-offs (D2869). Reasoned from `OilConfirm.save` writing every plan day.
- Kept by the merge: an answer for a day the input no longer covers stays on the record (D731).

**Tests:** `r08.test.ts` taken through the question, the save and a reload: every untouched day the same, an earlier signed day's names standing; Undo one step.
**Reverses:** any test expecting the whole answer record replaced (D731). Rights on two days of one input: T4.

## E. One line a holiday
**Rule:** for one reader and one squadron, every date inside a line's stored run belongs to the NEWEST of his lines whose stored run holds it. A line's days are its dates that are off now for its squadron, between its first and last off weekday; none left, hidden. Its name is its first day's name now. Its count is the open inputs with a day among its days. No names are compared.
- `state/notices.ts`: `noticeSpan` returns `{ a, b, days, name, u }`. The dates a newer line's stored run holds are taken out here, then the reader installed by `setHolidaySpan` (now handed the dates and the unit) keeps those off now. "Newer line" = another holiday notice to the same person, same `u`, that passes the checks every line shares (left bell, right held, squadron shown). `noticeLive`'s "a newer one holds all of this one's" loop goes. `holidayLineOn` and `holidayLineAny` ask day membership.
- `sync.ts holidaySpan` becomes the days reader; `holidayLeft` counts by the days, keyed on them.
- The list a line opens keeps its from-to (first to last of its days). It can show one day a newer line owns when that day sits between; answered once, both lines fall. Accepted, not hidden.

**The eight sequences, worked by hand (reasoned; today's results are the host's):**
1. Row 19 (shortened, the dropped day made a different holiday): each day its own line. Counts 2 of 2 (today 3).
2. Row 19+ (Tue-Thu deleted, Tue and Thu made separately): the old line owns nothing, hidden. 2 of 2 (today 4).
3. Opus 1 (Long Thu-Fri shortened, Thu made Eve, Fri renamed): Thu to the new line, Fri stays on the old one, named by Friday's name now. 2 of 2.
4. Opus 2 (PH Tue-Thu shortened to Tue, Thu made PH again): Tue old, Thu new, nothing across Wednesday. 2 of 2.
5. Opus 3 (Thu removed and re-made as Long, Fri renamed): the new line's run is the whole holiday, it owns both. 2 of 2, still passes.
6. Astra 1 (A and B imported side by side): one line, both days. 2 of 2, still passes; the name is A's only.
7. Astra 2 (A Mon-Wed shortened to Mon, A again on Wed): Mon old, Wed new. 2 of 2.
8. Astra 3 (A Mon-Tue, Tuesday renamed B, C added on Monday): Monday to C's line, Tuesday stays on the old line, named B. 2 of 2.
No sequence leaves a day on no line: a date inside any stored run always has an owner.

**Where the line is MADE:** `holidayTodo` would have to split a run at each change of holiday; the gate's `holidayLinesOwed` follows by itself. Not for now: nobody is untold, only the second holiday's name is missing from the line and the list's lead, and it would turn the host's passing Astra 1 from one line into two. File it as its own small item.
**Tests, red first:** `raptor-port/src/zz-host-515/holidays.test.ts` made the job's own (all eight, counts adding up to the open days), plus `r19.test.ts`; unnamed holidays; a Plan holder with 142's and 149's lines on one day keeps both.
**Reverses:** line counts in `holnotice` tests where a day was counted twice (D783 (6)).

## His question
After D762 (one answer, the filer or an admin), D2265 (a meeting naming a moved man stays on the squadron it was filed on) and D2206 (a man's holiday OIL follows his own list), two choices are really open:
1. A day that belongs to two squadrons: an admin of either, only an admin of both, or an admin of the squadron it was filed on. The third needs the filed-on squadron kept on an input that names people, which is not stored today (read: such an input carries no stamp).
2. One squadron answered; the other later makes the same day a holiday: does the answer stand for its man, or is it asked again? "Asked again" needs the record to say whose question was answered.

**He need not answer now.** Nothing built now depends on either: no screen can make an input that stands in two squadrons on one day, and the now list leaves the right exactly as it is. Both are condition T2 of the Transfer step. The card covers a weekend and a holiday, says under "either" that the second squadron is not asked, and is not "one word".

**Row 11** can be met today (reasoned): pick a name, Undo, archive the man on Admin → Users (not an Undo step, D350, so Redo survives), Redo. Low harm, seen at once, put right by picking again. Nothing here depends on it: a separate small card, whenever the host next has questions for him. D4281 is silent on Redo.

## New on screen
Now: **none.** A1 returns the list to the look before this job; D shows fewer days in an existing sheet; E changes counts and which lines show. Transfer: the row with no Yes or No and who can answer (T3), and any sentence T5 brings.

## F. Astra's corrections, each in one line
- 21: take. Dated SANS reading for every day shown; compare the kept preview with a fresh drawing.
- 22: take the guard on `place` and on the paths that measure the grid; refuse "reposition on return" (Opus read `place` runs on every paint; not checked by me).
- 26: take, and one more: a list opened by a new holiday closes itself once no day of its run is a holiday of its squadron, so the lead, the heading and the unsaved picks go together. Red test: `raptor-port/src/zz-host-515/r26.test.tsx`.
- 5: done elsewhere. 3, 12, 20, 25: take; comments after A1.
- Publication check for B: take (T7, and the one-squadron pin now).

## Build order, each step ends green
1. C. 2. B (engine rule, `oilGate` signature and its thirteen callers, the helper, `commitInput`). 3. D. 4. A1. 5. E. 6. F. Then GitHub's full run; re-walk as the old page lists.

**Files:** `engine/oil.ts`, `engine/inputs.ts`, `ui/inputedit.tsx`, `ui/InputWindow.tsx`, `ui/InputsPage.tsx`, `ui/reqdoor.ts`, `ui/caldrag.ts`, `ui/interactions.ts`, `ui/pops.ts`, `ui/topstate.ts`, `ui/oilsign.ts`, `ui/oilputback.ts`, `ui/oilday.ts`, `ui/OilDayList.tsx`, `ui/peek.ts`, `leavewar/sync.ts`, `leavewar/ui/FlyEdit.tsx`, `state/notices.ts`, their tests, the reference docs. Not touched: `state/perms.ts`, `changelines.ts`, `sheetfocus.ts`, `winorder.ts`, `FloatWindow.tsx`, `leavewar/ui/Sheet.tsx`, `logout.ts`.

**Risk rank:** high (OIL, saved answers, what the gate's member check reads through `voidedOil`). No right is given or widened, and no sign-in or permission file is edited. It follows a redesign, so by the page's own rule the read is the larger round.

## Refused from the two reads
- Astra's "one calculation for every door, date and right": that is the Transfer build. Three single-body rules now; the per-day right joins at Transfer.
- Astra 9, re-pricing every resulting input: not needed once no amount is rewritten when people change.
- Astra 13's stored holiday identity: ownership by the newest line needs none.
- Opus 7 (row 2, `signPick`): needs another person's change arriving while a box is open; one browser, one signed-in person today (reasoned). A database-step condition.
- The old page's exception inside `inputWhoProblem` now, and its `setLwAsksProbe`: T1 uses `oilPlanOf`.
- The card for him now.

## Not read
`inputBreach` beyond 1420-1440; `levelInForce`; `inputStuck`; `doorFile`; `holidaysIn`; `holOf` and `noticeHoliday`; `InputWindow` beyond 403-420; `reviseOil`; `reassignInput`; `dryRun`; `swapPerson`; `projectOilInputs`, `oilEarnedWork`; `inputOnDay`; `peek.ts`; `FlyEdit.tsx`; `oilmode.ts`; the bell tap's OIL half; `OilDayList` beyond its key lines; the text of the host's tests. Full rows read: D2262, D2265, D2206, D762, D2195, D2800, D2294; the others only as their page lines. Whether the credit honours D2206 man by man was not checked.
