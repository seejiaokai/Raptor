# Astra’s redesign — whose line is a row

**The five supplied failures are fixed in the prototype.** All 766 checks in the 20 requested files passed. All 40 new random runs passed. Two extra diagnostic tests remain red for the previously filed naming and warning faults.

My recommendation is to send this design to the fresh Opus for its independent check. I would not take the reader’s three-line cure forward alone.

## 1. The cause

The program treated a missing arrival number as permission to recognise a row, even when the input had been rejected and owned no row anywhere. It also tried to reconstruct a scheduler’s decision to leave a line off from the version currently out, although that version can change and the input can leave and return between publications.

## 2. The design

**Decide whether the input can own a line before looking for its number.** Then decide which day owns the line, and finally where it stands on that day.

### What the input keeps

| State | What is kept | What it means |
|---|---|---|
| On Ground or Common | `came = { t, over, under }` | One present arrival, with the neighbours needed until its day is saved. |
| Rejected | `acc = 'r'`, no `came` | No line on any day or plan. |
| Under Unavailable | Its existing filing or kind, no `came` | No programme line. |
| Deliberately left unplaced | `came = null` | An active input which can still warn and be accepted, but owns no programme line. |
| Older or demo input without a number | `came` absent | An eligible unnumbered row may match an eligible unnumbered input. |
| Deleted | No input | No live line. D363 can still restore the version’s independent item. |

**The only new stored value is `null` for `came`.** It holds no date, row, position, plan, earlier number or person’s name.

There is no new rejection record. The existing rejection decision answers that question.

The distinction between absent and explicitly unplaced is necessary. I reproduced a meeting being left off by a load, an amendment being published without it, and the meeting then coming straight back. Looking at the current issue cannot recover the decision after that publication.

### Rules for the builder

1. **Read the input first.** A rejection, an absence which cannot stand on the programme, a deletion or an explicit unplaced decision cannot claim a saved row. This includes a row without a number.

2. **Read saved days by identity.** For an eligible input, its saved line must cover the day and wear its present number. Use the same test on the saved week behind the screen and on other saved weeks.

3. **Account for the line nobody has saved yet.** Where no saved row owns a numbered arrival, the line stands on the input’s first day. A card or load on another week must respect that line too. The search used while constructing the first day itself must search saved rows only, otherwise the arrival would keep itself out.

4. **Accept means a new arrival.** Refuse a second line where one already stands. Otherwise place the row on the particular covered day the scheduler chose, give it a fresh number and put it at its time. Never adopt a dormant row’s position.

5. **A version load supplies its own day and order.** If its row can be restored and the input has no current arrival, the load marks that particular row for numbering. The command numbers it on the day it actually put it down. This is how a Wednesday–Friday meeting comes back on Friday.

6. **A version can deliberately leave a line off.** If it omits a live line the current issue placed there, or restores a filing explicitly held unplaced, record the unplaced decision. A subsequent amendment, plan pick, time edit or week change cannot reverse it. Accept or a move can bring a new arrival.

7. **A published rejection describes the issue.** It cannot veto a subsequent valid arrival. A scheduler changing only the kind of a published rejection can still wake it for warnings without placing it, preserving D176. An explicit choice of Ground places it.

8. **A plan owns its order.** An existing row of the present arrival stays in its own place on that plan. An old arrival or a missing row comes in at its time. Rejected, deleted and unavailable inputs are off every plan.

9. **A template supplies the surrounding list.** Carry the day’s live input lines into it at their times. In particular, a template must not move an acceptance from a later covered day to the first day.

10. **Keep the published face separate.** The frozen input copy does not carry the live arrival number. Once a day has been worked out, its own row must still be recognised when checking its warnings.

11. **Undo and Redo restore the recorded state.** Neither is an arrival. Keep the existing saved-day restoration, including its check that the day restored agrees with the inputs as restored.

The number remains useful. It answers whether an eligible saved row belongs to this arrival. It cannot answer whether an input is eligible to own a row in the first place.

## 3. What goes out and what comes in

The prototype is in the assigned working copy. Ten existing source files changed, with 124 lines added and 81 removed. One new test file was added.

Paths below are relative to `raptor-port/src`.

| File and lines | Change |
|---|---|
| `engine/overlay.ts:296–317, 379–431` | Remove the blanket acceptance of rejected rows. Separate eligibility, matching a saved arrival, and recognising a row on an already resolved day. Reject departed rows before considering reuse or placement. |
| `engine/overlay.ts:472, 508–515` | A version restoring a line with no current number identifies its actual new row for the command, instead of erasing its number and leaving the command to guess. |
| `engine/overlay.ts:540–555, 585–598` | Remove the published rejection’s permanent veto and the inference of a load’s omission from matching arrival numbers. Respect the explicit unplaced decision, including in cached reads and the load preview. |
| `engine/weekstash.ts:152–163, 272, 300–321` | Use the same ownership test in saved weeks. Separate finding a saved row from finding a line elsewhere, including one nobody has saved. Read a published rejection on the input’s own first day. |
| `state/sched-commit.ts:527–533, 554–585` | Remove the fallback that guessed a row on the first day. Record the actual day and row supplied by Accept or Load. Number that row on that day. Respect a newly unplaced input. |
| `engine/slots.ts:535–551` | Remove the dormant-row adoption. Accept checks for a current line, removes an unreconciled dormant copy on the chosen sheet if necessary, and places a fresh row. |
| `engine/drafts.ts:191–208, 235, 251, 786–810` | Determine explicit omissions before replacing the day. Use that decision for both the preview and the load. Do not leave a temporary arrival mark on a historical item. |
| `engine/daytpl.ts:263–268` | Carry the live input lines onto the template’s day at their times, preserving the chosen day. |
| `engine/publish.ts:1360, 1497` | Give the load preview the version’s filing record. Give the other-week check the date being loaded, so an independent D363 item outside the input’s dates remains possible. |
| `engine/hooks.ts:78` | Pass that filing record through the existing preview connection. |
| `engine/schema.ts:251–253` | Allow the explicit unplaced value. |
| `ui/inputedit.tsx:1833–1835` | Preserve the distinction between a kind change that wakes a published rejection for warnings and an explicit placement. |
| `ui/ground-ownership.test.tsx:1–403` | State model, focused failures, random journeys across three weeks, storage checks and the two separate outstanding diagnostics. |

`levelGround`, the saved-day Undo mechanism in `holderbase.ts`, and the ordinary time-placement rule remain in use. There is no new list of old positions and no permanent record of abandoned arrivals.

One important distinction emerged during the work. Applying the live-number test indiscriminately to the frozen published face created a false conflict between Review and itself. The final design uses the strict number test where saved rows can be stale, and retains the resolved-day test where a version has already supplied the day.

## 4. The states and their answers

The table describes the intended result after each operation. A historical item marked `kept` is separate from an input’s live line.

| Starting state and action | Which day owns the line afterwards | Which row stands |
|---|---|---|
| Newly filed named activity | First day | Fresh Ground arrival at its time, with the ring. |
| ALL or ALL AVAIL | First day, or the covered day chosen on acceptance | One Common line, under Common’s ordering rule. |
| Named people changed to other named people | The standing day | Same arrival and position, with the new people. |
| Common changed to named people | The day of the new Ground arrival | Fresh Ground placement at its time, with the ring. |
| Ground changed to Common | The day of the new Common arrival | Common’s placement, without reserving the old Ground position. |
| Start, end or other words changed | The standing day | Same arrival and position. |
| Dates extended or shortened while the saved line remains covered | The saved line’s day, even if later than the first day | Same numbered row, same position. |
| Dates exclude the day which held the line | New first day | New numbered arrival at its time. |
| No day saved since filing or moving, and the first day changes | New first day | New arrival. The existing saved-versus-unsaved distinction remains. |
| Moved away and back | Day returned to | Fresh arrival. An earlier drag is gone. |
| Reject or programme ✕ | None | No working row, irrespective of old copies. |
| Rejected input’s dates, time or people changed | None | No row returns. |
| Member changes a rejected input’s kind | None where the change is allowed | Rejection remains. An incompatible kind remains subject to its existing refusal. |
| Scheduler changes only the kind of a published rejection | None until placed | Active for warnings under D176. |
| Scheduler explicitly chooses Ground on the Inputs page | First day of the new placement | Fresh arrival. |
| Accept from Personal Inputs or the board | The covered day selected | Fresh numbered row at its time. |
| Accept on another covered day while a line already stands | Existing day | No second line. |
| Other moved under Unavailable | None | Off every plan. |
| Leave or another kind which stands under Unavailable | None | No Ground or Common line. |
| Return from Unavailable | First day or the covered day explicitly chosen | Fresh arrival at its time. |
| Deleted | None | No live row on any plan. |
| Undo deletion or rejection | The former day | Former list, row, number and position. |
| Redo | The result of the original command | Same result as that command. |
| Drag | Same day | Only the selected plan’s chosen row moves. |
| Auto sort or Sort all | Same day | The relevant list is sorted under D4882. |
| Publish or amend | Same day, or none | Freeze what stands. Neither creates an arrival. An identical working day reads zero pending. |
| Unpublish | Same working day, or none | Compare against the remaining issue, if any. |
| Load a version with a rejected meeting on its later day | That version’s day | The version’s own order, with the restored arrival numbered there. |
| Load a version with a line standing on another covered day | The other day | Leave the incoming duplicate out and name the other day. |
| Load a version while the live line stands unsaved in another week | That other week’s first day | Leave the incoming duplicate out. |
| Load a version deliberately without an issued line | None | Explicitly unplaced on every plan, including after another amendment. |
| Load a version which never knew a subsequent filing | Its ordinary landing day, unless the load deliberately omits an issued placement | The subsequent filing still lands. |
| Load an older version containing a deleted input | No live input line | Its independent historical item may stand under D363. |
| Load a version containing a row outside the input’s present dates | The live input keeps its own covered day | A permitted historical item does not own the input or its OIL. |
| Apply a template to an unpublished day | The input’s existing day | Live lines placed at their times among the template’s lines. Rejected inputs stay off. |
| Look at, pick or copy another plan | Same day or none | Same live inputs on every sheet. Each sheet retains its own order. |
| Leave and reopen a week | Unchanged | Reconstruct the current arrival, ignoring departed copies. |
| Member files or moves an activity | Its resulting first day, unless its saved line remains covered | The member writes the input. The day is worked out on read. |
| 149’s scheduler works on 149’s day | 149’s own day | The same ownership rule. No placement borrowed from 142. |

### What a left-behind row can do

| Where an old row survives | Result |
|---|---|
| No old row | A fresh arrival can be constructed normally. |
| One old row on the first day | It cannot claim the line. Its identity may be reused for a genuine new arrival there, at its time. |
| One old row on a later covered day | It cannot claim the line. |
| Two old rows on different days | Neither owns the line unless one wears the eligible input’s current number. |
| Another week | Same test. It cannot falsely remove Accept from the card. |
| A parked plan | It cannot restore a departed arrival or its old position. |
| The version currently out | It supplies the comparison and, where possible, the identity for a returning row. It cannot veto a later valid arrival. |
| An older version | It can supply the order and placement when deliberately loaded, subject to D175 and D363. |
| Any of these while rejected | None can become its live line. |

The table is a state analysis. I did not press every possible combination of every row and operation.

## 5. Evidence

### Tests seen failing before the change

All five supplied expectations were left intact.

| Supplied case | Before | Final |
|---|---|---|
| Friday → Thursday → Thursday–Friday → Reject | Review returned on Friday | Off both days, off the other plan and absent from the next amendment. |
| Accept again on Friday | Stood on Thursday | Friday, at its time. |
| Rejected elsewhere, given Friday’s dates again | Returned on Friday | Remains rejected. |
| Old Monday row in the following week | Friday’s card offered no Accept | Accept available on Friday. |
| Published Wednesday–Friday meeting accepted on Friday, rejected, version loaded | Wednesday and two pending | Friday in the version’s order, zero pending. |

The first eight new focused cases also failed against the original implementation. The first five random seeds all found a failure before the change.

### The reader’s three-line cure

I tried it separately before building this design. It dealt with the original rejection and later-day restoration mechanism, but further presses still failed.

| Further case | Three-line cure | Final design |
|---|---|---|
| Rejection published on Friday, accepted elsewhere, then moved back | Friday had no line | Fresh Friday arrival. |
| Scheduler explicitly places a retyped rejected meeting on published Friday | No line | Ground line present. |
| Older version without a reaccepted issued line loaded | Line remained | Off. |
| Publish the omission as another amendment | Meeting returned immediately | Off, zero pending. |
| Omission through Undo, Redo and storage | Not preserved | Preserved. |
| Rejected input and an unnumbered saved row | Recognised as a match | Refused. |

I also corrected a mistake in my new random test’s setup. After Undo, the app could be on a different page, so the test had to reopen Edit Schedule before using its plan menu. No existing expectation was changed.

### Further failures caught during this redesign

| Case | First attempt | Final result |
|---|---|---|
| Load while an earlier week has the unsaved live line | Took the line from the other week | Leaves it there. |
| Load the issued version which itself contains an omission | Line returned | Off, zero pending. |
| Load without the later-day issued line | Jumped to Wednesday | Off until placed. |
| Apply a template around a later-day acceptance | Jumped to Wednesday | Friday, at its time. |
| Other-week check applied to a historical item outside the input’s dates | Eight existing saved-request tests failed | All 42 pass. |
| Kind change alone on a published rejection | Automatically placed the line | Wakes for warnings. All 20 existing one-row tests pass. |

The distinction in the last row is particularly important. I found no older test that needed changing by a new ruling.

### Final runs

Each file was run separately.

| Requested file | Passed | Skipped |
|---|---:|---:|
| `ground-rejected` | 5 | 0 |
| `ground-dates` | 31 | 0 |
| `ground-arrive` | 55 | 0 |
| `ground-order` | 140 | 0 |
| `ground-order-random`, seeds 1–20 | 20 | 0 |
| `ground-order-week` | 8 | 0 |
| `ground-visit` | 17 | 0 |
| `ground-cure` | 41 | 0 |
| `ground-cure-2` | 29 | 0 |
| `ground-cure-3` | 52 | 0 |
| `ground-cure-4` | 78 | 2 |
| `plan-inputs` | 54 | 0 |
| `plan-sheets` | 59 | 0 |
| `reqonerow` | 20 | 0 |
| `state/reqorphan` | 20 | 0 |
| `state/p6c-requestonread` | 42 | 0 |
| `state/p6d-deleteonread` | 15 | 0 |
| `engine/publish` | 50 | 0 |
| `engine/onerecord` | 20 | 0 |
| `oilkeepcredit` | 10 | 0 |
| **Requested total** | **766** | **2** |

The two skipped cases are the optional measurements of how long the older history list takes.

Additional runs:

| Check | Result |
|---|---:|
| `engine/daytpl` | 27 passed |
| `ui/goesheld` | 25 passed |
| New ownership cases | 17 passed |
| New random ownership journeys, seeds 1–40 | 40 passed |
| Additional known-fault diagnostics | 2 failed |
| Type check | Passed |
| Difference and whitespace check | Passed |

**Total across the distinct checks — 875 passed, 2 failed, 2 skipped.**

The new random test makes 32 random choices per seed, besides its opening sequence, across three weeks and two or three plans. That is 1,280 random choices across 40 journeys.

It checks the expected day independently of the programme’s answer, counts live rows across all three weeks, checks the covered date, programme, arrival number, ring on acceptance, parked sheets, pending list and count. It checks zero when restored to the same issued list and one for a change of order alone where the other contents match.

The two additional red tests are at the end of `ground-ownership.test.tsx`, beginning at lines 387 and 397. They retain the expected correct person and count. I have not made either failure an expected success.

## 6. The two names

**They do not come free with this redesign.**

The arrival number identifies the present row. The change history used for naming does not reliably identify the press which gave that number to the input. In particular, extending the dates over a day can leave a history entry without putting the line there.

I reproduced both cases independently.

- Saber moves Review away, Hunter extends its dates, Saber brings it back. The order and count are correct. **Hunter** is named.
- Saber cuts the dates of his Wednesday–Friday meeting, then extends them again. The line remains on Wednesday. Friday names **earlier**.

The second case also exposes the separately filed false conflict between a multi-day meeting and itself. Its correct placement change is accompanied by an extra warning, giving two pending instead of one.

I left the naming and warning code unchanged. The plan expressly places the latter in the separate midnight-clashes design after earlier attempts hid true clashes.

For the naming job, the useful fact would be the history entry which gave an arrival its number, and the entry which ended the previous arrival. Recording or reconstructing those facts is a separate change to the history design.

## 7. Replacement words for the plan

In §12, 8 (iv), keep the opening rule that an input coming onto the list goes to its time.

Replace **“EVERY ARRIVAL HAS A NUMBER, and that is all that is kept”** and **“THE LINE IS THE ROW THAT WEARS ITS INPUT’S NUMBER”** with:

> **First decide whether the input may own a line.** A rejected input owns none, even beside an old row with no number. An input under Unavailable or deleted owns none. An active input which a version deliberately left unplaced owns none until Accept or another arrival. A change of kind alone can wake a published rejection for warnings without placing it.
>
> **Every arrival has a number.** The input holds the number and the names of the lines it came between until its day is saved. Its row wears that number. An explicitly unplaced input holds `came = null`, with no number or place. A rejection uses its existing filing decision. An eligible older input and row which both have no number may match.
>
> **A saved row is its input’s line only if the input is eligible, covers that day and the row wears its current number.** Ask this on every saved day of every week. If no saved row owns a numbered arrival, the line stands on its first day. A load or Accept elsewhere must respect that line even before anyone saves its day.

Keep the paragraph beginning **“A change of dates is an arrival only where the line comes to another day”**, with the following addition:

> Read both sides from the saved days, falling back to the first day only for an eligible arrival with no saved line. A scheduler’s Accept or a version load which supplies a row tells the command the particular day it put it on. Number that row there, even when it is on a later day.

Remove **“Nothing new is stored”** from that passage.

Replace the paragraph beginning **“A saved row that wears its input’s present number stands where it is”** with:

> An eligible saved row wearing the present number stands where it is. A row of a departed arrival claims nothing. On the first day, where an eligible input genuinely arrives and has no line elsewhere, its old row’s identity and marks may be used again at its time. Never reuse a departed position. Accept puts a new arrival on the chosen covered day and refuses a second line. A version’s independent historical item owns no input line.

Keep the Undo paragraph. Replace the sentence beginning **“None of it is shown, counted, told, compared or signed”** with:

> The arrival number, neighbours and explicit unplaced value are internal. They do not themselves print, count or sign. The line’s actual presence, order and filing still do. A frozen issued day is read by its own rows and filings, without asking its frozen input copy for the live arrival number.

Replace **“A day template, or an older version loaded”**, including **“the version that is out places it and wears its present number”**, with:

> **A template keeps this day’s live inputs on this day**, placing them at their times among its own lines. A version loaded restores the rows it had in its own order, except where the same input already stands on another covered day. A restored row with no current arrival is numbered on the day the version puts it.
>
> **What a load deliberately left off stays off.** Record that decision on the active input, without an old place. It survives looking at, picking or copying a plan, a new time, an amendment, a week change and a reload. An input filed since publication which the load does not deliberately remove still lands normally. A move away and back or an Accept is a fresh arrival. Another squadron’s day and inputs are untouched.

Keep the existing plans paragraph. Add to the paragraph beginning **“A turn is whoever’s act made it”**:

> For an input which left and returned, the person to name is whoever brought its present line onto the day. Extending the dates over the day is not proof that the press brought the line. The two known exceptions remain filed under D4782.

## 8. Limits and handoff

**Rulings:** D4882, D4781, D4783, D4785, D175, D98, D363, D1751, D1399 and D176 applied. D4780’s two naming exceptions remain open under D4782. No new owner ruling was made.

**Walk:** NOT DONE — this was the requested isolated redesign and unit-test exercise.

**Not checked:** Browser or physical-device behaviour, the whole suite, actual shared-database concurrency, exhaustive combinations of all absence kinds, and the separate overnight warning design. The random test is broad, but finite. The saved-versus-unsaved first-day distinction remains as previously filed.

**Guide:** No new control or route was added.

The working copy remains detached at the supplied starting point. I changed no older test, installed nothing, committed nothing and pushed nothing. The pre-existing `seen.txt` and supplied rejection test remain untouched. No project document was changed.

The following program print covers the working copy. No pull request was named for this isolated exercise. Its GitHub statements do not measure the local runs above.

- **PRINTED CHECK, 31 Dec 18:30. Written by a program, not by the chat.**
- No job was named, so nothing of this report is checked: GitHub checks only work that has a pull request.
- This PC: 13 files changed and not saved, 25 saved changes not yet sent to GitHub.
- Test "two old rows": NOT CHECKED. No job was named.
- Test "loads an older issue": NOT CHECKED. No job was named.
- Test "a rejection printed": NOT CHECKED. No job was named.
- Test "scheduler changes the kind": NOT CHECKED. No job was named.
- Test "a reaccepted line": NOT CHECKED. No job was named.
- Test "a member changes": NOT CHECKED. No job was named.
- Test "an Other from Unavailable": NOT CHECKED. No job was named.
- Test "D4882 ownership over three weeks": NOT CHECKED. No job was named.
- Test "deliberately leaves one off": NOT CHECKED. No job was named.
- Test "through Undo and Redo and storage": NOT CHECKED. No job was named.
- Test "an unnumbered row": NOT CHECKED. No job was named.
- Test "stands unsaved": NOT CHECKED. No job was named.
- Test "a deliberate omission": NOT CHECKED. No job was named.
- Test "issued later-day line": NOT CHECKED. No job was named.
- Test "template changes the list": NOT CHECKED. No job was named.
- Test "scheduler restores a line": NOT CHECKED. No job was named.
- Test "a kind change alone": NOT CHECKED. No job was named.
- Test "Saber brings it back": NOT CHECKED. No job was named.
- Test "cut and extend by one person": NOT CHECKED. No job was named.
- **END OF PRINTED CHECK. NOT CHECKED by the program: all else in this message. It is the chat's own word: what was built, the walk, its times and counts.**

The next step under D4871 is the fresh Opus’s independent design check. I have not claimed that clearance.

FIND 1 | TODAY | Saber moves Review from published Friday to Thursday, Hunter extends it through Friday, Saber returns it to Friday alone. “Order changed” names Hunter instead of Saber. | D4780 broken | Already filed under D4782.

FIND 2 | TODAY | Saber cuts a Wednesday–Friday meeting accepted on published Friday to Wednesday–Thursday, then extends it again. Friday names “earlier” for his own change. | D4780 broken | Already filed under D4782.

FIND 3 | TODAY | The same cut and extension leaves the line correctly on Wednesday, but Friday reports a conflict between Review and itself and shows two pending instead of one. | Incorrect warning and pending count | Already filed under MIDNIGHT-CLASHES.