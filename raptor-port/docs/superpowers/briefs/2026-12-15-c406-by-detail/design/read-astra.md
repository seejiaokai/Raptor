# Blind review — A by detail

**The choice of counting from history alone is sound. The design still has ways to show nothing when the day has changed.** I would fix those before building.

## Findings, most severe first

**1. Marking one day can hide an Undo on another.**  
§3.5, §6.1, build step 3

Hex moves Pike from a Tuesday–Wednesday meeting into another meeting on Tuesday. Saber marks Wednesday seen. That marks Pike’s departure on Tuesday too, but his arrival remains unseen. Hex presses Undo.

Tuesday reads **History**. It should read **1 new**. Saber knew Pike had left the first meeting. He is back. D338, D3466, D4073.

The design treats the entire action as unseen whenever one of its lines is unseen. Judge each original line against its own acknowledgement before joining the move.

There is a second case for the week. Hex moves a meeting from Tuesday to Thursday. Saber marks the move seen. Hex undoes it. Saber marks Tuesday alone. Hex redoes it. Tuesday reads 1, but repeating the calculation across the week can produce zero. The week should read 1. Combine the days’ surviving changes, counting shared ones once.

**2. Changing a label can hide a change to the wave.**  
§2 row 2, §3.6

Hex changes WAVE 1 to Night wave on the Board. Saber types WAVE 1 back on the week. It remains a night wave.

The design gives **History** instead of **1 new**. D3955, D4073.

Both edits have the same address. The existing tests already demonstrate that restoring the label leaves the night setting untouched. Use the before-and-after values already recorded to distinguish the settings Saber actually changed.

**3. The same mistake survives on dates and times.**  
§2 row 14, §5.3, build step 2d

Hex extends a Tuesday–Thursday meeting back to Monday. Saber extends its end to Friday.

Monday reads **History** instead of **1 new**. She never changed its start. D4049, D4073.

Separate the two ends of the date range when deciding what Saber settled. The proposed instructions for times also name the wrong stored values. The app keeps the start and end as minutes. Read those and the half-day setting. Test changing either end separately, and changing both followed by setting just one.

**4. Editing a note can hide who may read it.**  
§2 rows 1 and 4, build step 3.1

Hex makes the programme notes public. Saber edits their words.

**History** instead of **1 new**. The public setting remains changed. D4073.

The first matching rule wins. The ordinary typed-box rule catches the public-setting line before its own rule can. Recognise the public setting first. Check the same ordering for handing a one-person input to somebody else, which currently also matches the ordinary membership rule.

**5. Publishing one plan can swallow another plan’s signatures.**  
§3.7

Friday has two plans. Hex signs a box on A. Saber switches to the already signed B and publishes B.

Under the recommended answer, the new-change indication disappears. A’s signature should still contribute **1 new** under D4049 and D4073. Each plan owns its signatures.

The proposal absorbs every earlier signature on the day. Restrict any agreed grouping to the signatures used for that publication. Keep the question about four signatures and publication open. His ruling has not answered it.

**6. Manage plans still has silent changes.**  
§5.2, build step 1

With two saved plans, Hex renames the live one or deletes the alternative.

Each can leave **History** instead of **1 new**. D4073.

Both actions are undoable, but neither writes a history line. The proposed sweep lists creating and switching plans and misses the separate management window. Add a dated line for each successful action. Test its Undo after marking it seen.

**7. The window’s way of recognising moves cannot do the count’s job.**  
§2 rows 6–8 and 15, §3.2

- Drag Pike between two existing meetings on Tuesday. The design counts **2 instead of 1**.
- Swap Bane and Hex between two programme crowds. It counts **4 instead of 2**.

D109, D4073. The existing tests already expect two for that swap.

The window pairs neighbouring departures and arrivals within a second and a half. It misses meeting membership changes and replacements on both sides of a swap. Match departures and arrivals by person and day for counting. Leave the window’s presentation alone.

**8. Two admitted or introduced double counts.**

- §7.3. Hex answers Blue/Red, then removes the containing wave. **2 instead of 1** under D4073. Record which wave the answer belongs to so it can be counted inside the deletion.
- §5 W9, build step 2b. Drag two different in-times into reverse order. **2 instead of 1** under D4073. This drag already records the old and new order. Exclude it from the extra order line. Check for exactly one line where one is expected.

## Build plan

**9. The proposed order breaks the build and loses useful evidence.**  
Steps 2e–5

Step 2 removes the saved signatures and input-date helpers while the old count still reads them. Keep those dependencies until the replacement takes over. Run all proposed failing tests against today’s branch before changing the writers.

The seen-move Undo and Redo cases already have tests expecting 1. So does the separate acknowledgement of non-neighbouring days. Establish their actual results before calling them failures.

The instruction to keep the existing changes tests green also conflicts with their expectations of zero for an unseen manual put-back and an undone publication. Update those explicitly. Preserve the squadron-separation checks that use the retiring input-date helper.

**10. The phone cost test misses the expensive bookmark.**  
§9, test K3

Leave the oldest Monday change unseen and mark the following 1,999 Tuesday changes seen. Checking every line against that long list repeatedly can require millions of comparisons. Make one temporary lookup of the marked lines and reuse it. Measure that case as well as an empty bookmark.

## Clearing and simpler design

I found **no independent stuck count** if the button really marks every contributing unseen line. The History bubble already checks the dates on an input’s own lines.

The simpler order is to establish what each person has seen on each day, remove only the exact details they subsequently set, then group moves, inputs and deleted items. Derive the week from those results.

Read-only review of the design, plan, rulings and code. These are predicted results. I ran no tests and changed no files.

Rulings: none this session.

**Verdict — build with the listed fixes. Keep the history-only approach, but correct the hidden changes before trusting a zero.**