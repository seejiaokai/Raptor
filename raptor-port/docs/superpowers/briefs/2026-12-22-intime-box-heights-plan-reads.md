# [INTIME-BOX-HEIGHTS] — the two blind reads of the plan, word for word (22 Dec 26)

Both read the plan as committed at 53720f49d1; what was taken from each is in the plan itself, §7.

---

## A fresh Opus

# Blind read of the plan [INTIME-BOX-HEIGHTS] (Opus)

**Verdict:** the shape is right: one blanking function that every reader finds clocks through. The grammar in §2 (4) is not yet safe to build. As written it silently loses real in-times (findings 1 to 3) and still reads ordinary height ranges as times (finding 4). The §4 tests would pass with both faults present.

**How I ran it:** I copied the app's present pattern into `D:/raptor-work/521/plan-opus/lib.mjs` and wrote §2 out literally as a blanking function. `a.mjs` beside it runs about 60 single texts, then a sweep of 191,520 lines (each time joined to each height by seven joiners, both orders). "Ran" means run there, not in the app. The plan gives no pattern, so "after" is my most literal reading of §2. A builder could guess better, but nothing in the plan makes them.

## Findings, worst first

**1. A real in-time after an A-number and a dash is lost.** Ran.

| Text | Today | After |
|---|---|---|
| `A1-1030 IN TIME` | 10:30 | none |
| `A4 - 1030 VL IN TIME` | 10:30 | none |
| `A10 - 1200 IN TIME` | 12:00 | none |
| `A330 - 1745 IN TIME` | 17:45 | none |
| `A200 - 1030 VL IN TIME` | 10:30 | none |

- **What happens:** crew rest and OIL drop to the whole-wave line, or to the nominal lead, and nothing is said.
- **Cause:** §2 (4) limits the figures after FL ("only two or three") but sets no limit after A. Its "first number of four figures" rule covers only the first number of a range.
- **Evidence:** the draft-count branch already guards this. Its `noClock` takes a second number after FL or A only when it has three figures.
- **Change to the plan:** in a range after A or FL, the second number belongs to the height only if both hold; otherwise only the first number is blanked:
  - it is higher than the first;
  - it has as many figures as the first, or the first has two and the second three (`A80-120`, `FL22-250`).
- `A1000-2000` still works under this.

**2. A real three-figure in-time after FL is lost.** Ran.
- **Texts:** `FL 900 IN TIME`, `FL 830 IN TIME`, `RU FL 730 SHOW` (FL also reads as "flight lead"), `FL240 - 900 IN TIME`, `FL240-930`. All are right today and none after.
- **Cause:** "after FL only two or three figures are a level" protects `FL 0900` but not `FL 900`, a spelling the app accepts and tests (`900 IN TIME`).
- **Change to the plan:** a level is at most 600. That saves every three-figure time from 06:01 and costs no real flight level. `FL 530` stays doubtful; see finding 3.

**3. A formation called FT (reading 6b) loses its in-time, and so does one called FL.** Ran.
- **Texts:** `1200 FT IN TIME`, `1745 FT IN TIME + WX/NOTAMS` and `930 FT IN TIME` all go to none, with no red note either, because §2 (2) removes it. The seeds use only VL, RU and HK, but the callsign box is free text.
- **Exact fix:** `parseReportingLines` already holds the wave's callsigns (`css`). Hand them to the blanking function, and when the wave has a formation called FT (or FL), that word is a callsign there and marks no height. Proved: 12:00 and 05:30 come back.
- `intimeFold` and the drawing know no wave, so such a line stays unfolded and unbold (`1200 FT IN TIME`) but is read correctly. That is cosmetic, and folding still never moves what is read.
- **Cost, to be stated in the plan:** in a wave with a formation called FT, `500 FT` reads as it does today.

**4. Ordinary height ranges are still read, and rewritten, as times.** Ran. §2 (1) promises "ranges included", but the plan names only the dash.

| Text | Read after the plan | Saved as |
|---|---|---|
| `500/1000 FT` | 05:00 | `05:00/1000 FT` |
| `FL100/250`, `A100/250` | 02:50 | `FL100/02:50` |
| `FL100–250`, `500–1000 FT` (long dash, as pasted or phone-made) | 02:50, 05:00 | rewritten |
| `500 TO 1000 FT`, `FL100 TO 250` | 05:00, 02:50 | rewritten |
| `10,000-15,000 FT` | **00:00** | `10,00:00-15,000 FT` |
| `1,500-2,500 FT` | 05:00 | `1,05:00-2,500 FT` |

- The slash forms are already pinned as heights in the draft-count branch's `units-match.test.ts` (`FL100/250`, `A100/250`). So §5's claim that the two differ only "on the doubtful numbers of §2 (4)" is untrue, and swapping `noClock` for this function would break those tests.
- **Change to the plan:** name the joiners: hyphen, en dash and em dash (spaces allowed), a slash with no spaces, and the word TO. Allow a thousands comma inside a number. The rules of findings 1, 2 and 5 apply to every joiner, or `1030/500 FT` would be lost.
- `BETWEEN 500 AND 1000 FT` and `500 & 1000 FT` also stay times. I would accept those and list them as known.

**5. A bare in-time joined by a dash to a lower height is lost.** Ran.
- **Texts:** `1030-500 FT`, `1730-500FT WX` and `900 - 500 FT CEILING` are right today and none after.
- **Change to the plan:** a height range must climb. If the first number is not lower than the second, only the second is a height. This removes every descending case of reading 6a at no cost.

**6. The §4 tests can pass with findings 1 to 5 all present.** By reading.
- The "identical to the old reader" comparison leaves out every line holding FT, FL, an A-number or a decimal. Those are the only lines this change can harm.
- The existing check that folding never moves what is read also passes when both read a line wrongly. My literal version scored 0 violations there while losing 3,650 in-times in the sweep.
- **Add to §4 step 1:**
  - A sweep: every clock of the day in every accepted spelling, beside every height form, both orders, every joiner. Any line the old reader read rightly must read the same, except a short written list of accepted losses.
  - Every text in findings 1 to 5 as a named case.
- With my proposed rules the sweep's losses fall from 3,650 to 1,581, even though it now accepts slashes. What remains is bare times glued to a height as a climbing range. All `A200` / `FL240` + four-figure losses are gone.

**7. The neutral character must be a letter, never a space, and the H/L must be copied from the typed line.** Ran.
- The present pattern takes the spaces after a clock as part of its suffix. With spaces as blanks, writing that suffix back turns `0930 FL240` into `09:30` plus blanks: **the height is deleted from the saved line**. `0930 500 FT VL IN TIME` loses its height the same way.
- **Change to §3:** blank with a letter that is not H or L (`x`), and take everything but the clock's digits from the typed text. A letter also keeps glued numbers glued.
- **Also state:** a height or range may not start right after a colon. Otherwise `10:30-500 FT` can lose its `30` and with it the in-time.
- Use `\s`, not a typed space, because an editable box can hold non-breaking spaces.

**8. A height-only line that says IN TIME goes quiet.** Ran for the reading; the note by reading the code.
- `VL 1200 FT IN TIME` today gives a wrong in-time. After, it gives no in-time and no note.
- **Suggested:** keep §2 (2), except when the line has the words IN TIME, no clock, and a blanked number that the old reader would have taken as a clock. That line gets the existing "no recognised clock. Check the time." `inWord` is already in the file, unused. Bare `500 FT`, `FL240 WEST IN TIME` and `500FT` stay quiet.

**9. Missing from the plan: the record.** Checked.
- His answer has only its words file: no ruling number, full row or page line.
- On the draft-count branch, D4314's page line says "The In-time box still turns `500 FT` into `05:00 FT`, his answer awaited", and `OUTSTANDING.md` there says it waits on his yes. §5 should name both for correction when the branches meet.
- §5 should also expect a clash in `intimeFold`: that branch has already rewritten it around a shared `eachClock`.

## The open readings

- **§2 (2) no note for a height: supported**, with finding 8's exception. `FL240` draws none today, and a height is no attempt at a time.
- **§2 (3) frequencies: not in his words, not contradicted; keep and tell him.** D4314 speaks only of altitudes. The draft-count branch already treats a decimal as no clock. I found no sensible in-time of three figures, a point and one to three figures.
- **§2 (4), bullet by bullet:**
  - Colon, H or L always a time: right.
  - `0900 FT` a time: right.
  - FL with two or three figures: incomplete (finding 2).
  - Point only after three figures: right.
  - Numbers with no mark stay times: supported by his "B" in D4314.
  - `1000 - 1500 FT` reads 10:00: the safer choice, but it breaks promise (1) and his ruling as worded, since it is saved as `10:00 - 1500 FT`. **His to decide**; at least name it to him as a known exception. The deciding pair is `1000 - 1500 FT` (a block) against `1030 - 1500 FT CEILING` (a time, then a height).
- **6(a) `1000-1500 FT` all height: supported** by D4314's reading that one FT covers both numbers, provided the range climbs (finding 5). The loss left is a bare time glued to a higher height, such as `1030-1500 FT`. Tell him.
- **6(b) a formation called FT: do not accept the loss.** It is cheap to fix (finding 3).
- `500 FEET` stays a time under his words (FT, FL or A). **His to decide**; a one-line question.

## Simpler shape?

No simpler one keeps the promise. A "what stands before and after" test, as in `noClock`, needs a second copy for the red note's two patterns; blanking serves all four places. But write the exact pattern into §3 before building, since every loss above comes from what the prose leaves open. A working draft is `mine()` in `lib.mjs`. It covers findings 1 to 5, not 8, and is a starting point, not reviewed code.

## Checked and found sound

- **Places that read the lines:** crew rest, the long day, OIL, the wave header and "(prev day)", wave windows, Auto sort and Sort all, the warning list, the red note (built, refreshed, while typing, on leaving) and "+ In-time" all go through `parseReportingLines`. Week, board, View-only and look-back all draw through `intimeLineHTML`. I found no further reader or folder of these lines in `src`. `testing/reporting-fixture.ts` holds a copy of the fold pattern but is marked retired.
- **Leave, click in and out, Undo, Redo, reload, publish, amend (by reading):** these store, restore or compare the stored text. Once both the fold and the drawing are fixed, I found no order that records a change nobody made. The third folding place in `html.ts` is real, and §1 is right about it.
- **§1's reading column:** the six rows I ran match (I did not run `VL 500 FT IN TIME 0900`'s note or the `500FT` note).
- **Two visits:** `500`, leave, then ` FT` gives `05:00 FT`, which stays a time. That follows the colon rule and is visible on screen; not a finding.

**Not checked:** nothing was run in the app or a browser, and no test suite was run. The checkout is unchanged.

---

## Astra

# Plan review — INTIME-BOX-HEIGHTS

**Revise before building.** The shared clock reader is the right direction. The proposed exceptions can silently discard a genuine reporting time, and I reproduced a separate false pending change using newly entered data.

I ran individual examples against the existing code in memory. Where I tested the proposed behaviour, I simulated the specified exclusions and passed the result through the existing reporting calculations. No implementation exists yet.

## Findings, worst first

### 1. A formation can lose its reporting time because its callsign looks like a height marker

**High risk. Ran the examples and simulated the proposed exclusions.**

Take a wave with formations FT, FL, A and VL, a 16:00 take-off, a 13:40 brief and a whole-wave instruction of `13:00 IN TIME`.

| Additional instruction | Today | Proposed reading |
|---|---:|---:|
| `1200 FT IN TIME` | FT 12:00 | FT 13:00 |
| `1200 FT IN TIME, BRIEF 1315` | FT 12:00 | FT 13:15 |
| `FL 900 IN TIME` | FL 09:00 | FL 13:00 |
| `FL 900 IN TIME, BRIEF 1030` | FL 09:00 | FL 10:30 |
| `A 900 IN TIME` | A 09:00 | A 09:00 |

The fourth case could erase a crew-rest warning for someone whose rest expires at 09:30. The simulation also changed the start used for earned leave.

There is a second collision in the opposite direction. With FT and VL in the wave, `VL 500 FT IN TIME 0900` targets **both formations**, even after the height is excluded from the clock search.

**Cause.** `reporting.ts` — `intimeTime`, `parseReportingLines`, `resolveReporting`. The proposed exclusion sees the text alone. The formation search independently sees every bounded callsign in the original text.

D500 and D504 explicitly preserve callsign recognition anywhere, including remarks. D1034 and D2017 preserve the formation's own instruction over the whole-wave instruction. D4315 has not settled this collision.

**Change the plan.** Add a decision covering both directions of the collision before building. Include the same text with and without FT or FL as an actual formation, and with a later clock in the remarks. My recommendation is to preserve unmistakable formation instructions and have the owner decide how a genuine height marker that also names a formation affects targeting.

If recognition depends on the wave's callsigns, that context must reach the reader, fold, drawing and amendment comparison together. Also test renaming a formation without editing its instructions.

### 2. The range exceptions can lose real times and still invent times from heights

**High risk. Ran the current reader and simulated the stated choices.**

| Typed | Problem |
|---|---|
| `VL IN TIME 1000-1500 FT` | Today's 10:00 disappears under §6(a). |
| `VL IN TIME 900 - 1500 FT` | Today's 09:00 disappears because the first number has three figures. |
| `HELO 1000 - 1500 FT VL IN TIME 0930` | The proposed exception retains 10:00 instead of finding 09:30. |
| `HELO 0500 FT VL IN TIME 0930` | The leading-zero exception retains 05:00 instead of finding 09:30. |

In the first two examples, the simulated formation fell back to the whole-wave 13:00 without an unreadable-clock warning.

The distinction between `1000-1500 FT` and `1000 - 1500 FT` makes the reporting time depend on spaces around a dash. The distinction between `900` and `0900` also conflicts with the existing acceptance of both spellings as times.

**Cause.** §2(4) and §6(a), to be implemented in `reporting.ts` — `intimeTime` and `intimeFold`.

**Change the plan.** Replace these exceptions with an agreed table of complete examples. Cover a genuine height range, a time followed by a height, both widths of compact time, and each spacing of the dash. Keep an explicit time such as `10:00` or `1000H` unambiguous. The bare ambiguous forms need the owner's decision.

### 3. The proposed frequency rule removes genuine reporting times outside the approved change

**High risk. Ran the example and simulated the proposed exclusion.**

`VL IN TIME 900.2 SHIPS`

Today the instruction is 09:00. The proposed three-figures, point, one-to-three-figures rule removes `900.2` completely. With a whole-wave 13:00 instruction, VL now reports at 13:00. With a later clock in the remarks, that clock can take over instead.

The same problem applies to `930.2 SHIPS`. A missing space after a full stop is enough.

**Cause.** §2(3), in the proposed shared exclusion in `reporting.ts`.

**Change the plan.** Leave frequencies out of this build unless the owner expressly includes them. If included, agree how to distinguish them from punctuation and numbered text. Preserve the existing malformed-time treatment of `8.00` and `08.00`.

The draft-count branch's need to retain frequencies when comparing words does not independently authorise changing crew rest.

### 4. The plan leaves ordinary height spellings unspecified

**High risk where a height precedes the actual reporting time. Ran the current reader. The proposed outcomes depend on the unfinished pattern.**

| Text | Today's first clock |
|---|---:|
| `HELO 500 TO 1000 FT IN TIME 0930` | 05:00 |
| `HELO 500–1000 FT IN TIME 0930` | 05:00 |
| `HELO 500-1,000 FT IN TIME 0930` | 05:00 |
| `HELO 1,000-1,500 FT 0930` | 00:00 |
| `FL 100 TO 250 IN TIME 0930` | 01:00 |
| `FL100/250` | 02:50 |
| `A22-250` | 02:50 |
| `A 200` | 02:00 |

The first five are particularly important because a simple pattern recognising digits and a normal hyphen would leave some of the height available to the clock reader.

**Cause.** §3 says to blank every height without specifying the accepted separators, punctuation, number grouping and boundaries. The existing clock search treats punctuation as a valid boundary.

**Change the plan.** Specify and test complete height expressions, including short levels, repeated units, mixed case, ordinary and non-breaking spaces, hyphens, en dashes, slash ranges, `TO` ranges and comma-grouped feet. Decide the spaced A spelling separately.

Bring across the relevant examples already on the draft-count branch in `units-match.test.ts`. Preserve its distinctions between `FL100/250`, `FL240 / 930`, `FL240/930H`, `PLAN A 0900H`, `RAFL 240` and `1000 FTR`.

### 5. A height entered in two visits can still become a reporting time

**Ran the two successive folds. Did not drive the browser.**

1. Type `500` and leave the box.
2. The app changes it to `05:00`.
3. Return and append ` FT`.
4. The saved instruction is now `05:00 FT`, reporting at 05:00.

The proposed colon exception preserves that outcome. Likewise, entering `1000`, leaving and then adding `-1500 FT` leaves an explicit 10:00 at the front.

**Cause.** `textedit.ts` — `routeFocusOut` commits the automatic colon before the scheduler completes the height. `reporting.ts` — `intimeFold` cannot subsequently distinguish the automatic colon from one deliberately typed.

**Change the plan.** Add this sequence explicitly. Decide whether the promise covers completing a height across separate edits. If it does, the design needs a way to distinguish an automatically formatted number from a deliberately typed clock. If it does not, state the limitation. Silently treating an explicit `05:00 FT` as a height would introduce another genuine-time loss.

### 6. A newly created line can produce a false pending amendment after the height is put back

**Reproduced in memory using the actual add-line calculation, drawing, fold, saved-value comparison and pending-list wording.**

1. Set Logic's In-time words to `0900 VL IN TIME A200`.
2. With no take-off entered, press **+ In-time**.
3. The stored line starts `0900`. The drawing starts `09:00`.
4. Enter the take-off and publish.
5. Change `A200` to `A250` and leave.
6. Change it back to `A200` and leave.

The issued and working lines now draw identically. The comparison still reports a change from `0900 VL IN TIME A200` to `09:00 VL IN TIME A200`.

A simple click in and out correctly produced no change in my run. The intervening real edit is what exposes the fault.

**Cause.**

- `interactions.ts` — `routeClick` appends the configured literal text when no reporting clock can be supplied.
- `html.ts` — `intimeLineHTML` formats the leading clock for display.
- `textedit.ts` — `routeFocusOut` stores the formatted clock on a genuine edit.
- `restore.ts` — `dayKeys` compares the original strings.
- `canonical.ts` — `canonicalDiff` reports the difference.
- `pendlist.ts` — `reportingLineWords` presents it as a change.
- `html.ts` — `itMarks` compares drawn lines, so its answer can differ from the pending count.

This affects new data. D56 does not exclude it.

**Change the plan.** Give newly created lines and subsequently edited lines the same agreed clock formatting, while preserving D511's customised words. Alternatively, use the same comparison form for in-time lines wherever restored and issued values are compared. Add the complete sequence above and require zero pending changes after restoration.

### 7. The test plan can pass while the reporting calculation remains wrong

**Read the tests and traced the callers. No suite run.**

The proposed 09:00 earned-leave test has a particular trap. With a 12:00 take-off and the default three-hour lead, **09:00 is also the answer when the app loses the instruction altogether**.

The proposed comparison with the old reader also deliberately excludes precisely the inputs most likely to expose lost reporting times.

**Change §4 as follows.**

- Use a take-off whose default report differs from the expected answer, such as 14:00 with a three-hour lead. Assert the actual report, earned-leave start, hours and crew-rest result separately.
- Include another formation with a different whole-wave instruction. Assert both formations' answers.
- Put rest expiry between the correct and incorrect answers. Assert that the warning appears or disappears for the right reason.
- Include a previous-evening instruction, a blank take-off, duplicate instructions and an actual rally box.
- Compare the old and proposed readers on **marked text containing genuine times**, including the callsign collisions, alongside the unmarked corpus.
- Test the height-only note and a height beside a malformed clock, such as `500 FT 25:90` and `500 FT 0800IN`. The latter two must still explain the bad clock.
- Exercise both Auto sort routes, **+ In-time**, live feedback, Enter, Escape, Tab, clicking away, Undo, Redo, reload, publish, amend, put back and viewing an earlier issue.
- Establish a genuinely issued baseline before asserting no pending mark. A real first edit on an already published day **should** produce a pending change.
- Check the actual saved strings, change history, pending count and amendment marks independently.

## Judgement on every open reading

| Reading | Judgement | Deciding text or reason |
|---|---|---|
| A counts only when attached to its number | **His to decide** | He gave `A200` and `A22`. He did not expressly exclude `A 200`. Keeping `PLAN A 0900` as a time supports caution. |
| One marker covers both ends of a range | **Supported** | `FL100-250` was specifically shown to him in the question he answered “Fix it”. The equivalent A and FT forms follow naturally. |
| A height alone produces no unreadable-clock note | **Supported** | The existing rule distinguishes an attempted clock from ordinary digits. `FL240` is already expressly tested as ordinary text. D1648 governs genuine unreadable clocks. |
| `121.500` and similar frequencies receive the same treatment | **His to decide** | The question he approved concerned heights. His earlier answer excludes unmarked numbers from the altitude rule. Frequencies are a separate interpretation. |
| A valid colon time or H/L-suffixed time stays a time | **Supported** | The existing accepted spellings expressly include `09:00`, `0900H`, `0900L` and their colon forms. Keep the validity and word-boundary checks. A punctuation colon after `500 FT` is different. |
| Four figures beginning with zero always win | **Contradicted as a blanket rule** | `HELO 0500 FT` can be a marked height. Nothing in his words excludes leading zeros. The genuine `0900 FT IN TIME` callsign case requires the separate collision decision. |
| Only two or three digits after FL are levels | **His to decide** | His examples support two and three figures. They do not set an exclusive length rule. `FL 900 IN TIME` also proves the callsign problem at three figures. |
| A decimal point matters only after three figures | **His to decide** | Preserving `1.0900` and `1.900` is supported by the existing reader. The proposed frequency distinction itself remains unapproved. |
| Spaces and four digits make `1000 - 1500 FT` begin with a time | **Contradicted as a blanket rule** | A range remains capable of expressing a height regardless of its spacing. His answer did not make spaces decisive. |
| Unmarked numbers retain today's behaviour | **Supported** | He answered that heights carry FT, FL or A. Keep the current valid-clock, impossible-clock and malformed-clock rules, including `100 rounds` and `BLOCK 150-200`. |
| §6(a), `1000-1500 FT` is always a height | **His to decide where ambiguous** | Supported as an altitude range. It also removes a presently recognised reporting time when the dash separates a time and a height. |
| §6(b), `1200 FT IN TIME` loses its time even with formation FT | **Contradicted** | D500, D504 and D1034 preserve actual formation callsigns. His altitude answer never expressly withdrew that instruction format. |

## Simpler design

Keep one shared interpretation of the **original complete line**.

Have it return the positions of protected height expressions, recognised clocks and attempted but unreadable clocks. The reporting calculation takes the first valid clock. The fold replaces only recognised clocks. The drawing uses the same result for its leading bold text. The draft count can use the same recognised positions later.

This avoids a second interpretation of a detached leading number and preserves the original words and spaces. It also makes the callsign decision explicit. A private helper alone, as §3 currently describes it, cannot directly serve the separate drawing code without exposing a shared result.

## What I found sound

- The existing reporting calculation is shared by crew rest, long-day checks, earned leave, wave windows and both sorting routes. I found no separate production clock reader bypassing it.
- The plan correctly catches the independent leading-number formatting in the drawing. Both the board and week use it.
- The available-crew strip and SANS seat checks also consume the shared reporting calculation through `avail.ts` — `availByWave` and `slotRules`. Add them to the checks.
- The schedule PDF and spreadsheet export do not include these free-text lines. No additional formatter there needs changing.
- The published comparison, pending-list wording and amendment marks need explicit coverage. History and saved snapshots otherwise carry the schedule's strings.

**Status:** Read-only plan review complete. No files changed by me.  
**Rulings:** None this session.  
**Test guard:** No test changes or flags from this review. Trial count 0 of 10 on the available main history.  
**Walk:** Not done. This was a pre-build plan review.  
**Not checked:** No test suite, live browser, actual Undo/Redo, reload or publication cycle. The numerical and comparison examples above were run in memory. The proposed exclusions were simulated, not tested against a finished implementation.
