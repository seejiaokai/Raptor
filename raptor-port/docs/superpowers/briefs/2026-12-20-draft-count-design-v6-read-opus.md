# Design v6 — the fresh Opus's blind read (20 Dec 26, chat 495; Opus 5.5, high), as written

**Model:** Opus 5.5 (claude-opus-5-5). **Folder:** D:/raptor-work/495/read-opus.
**First paragraph:** "Two readers, GPT-6.3 Astra and a fresh Opus, each blind to the other (D1761, D1770)."
**Last paragraph:** "Under 1,500 words. Put the whole report in your final message."

## Findings

Code claims were read in the file named. Nothing was run.

### Would build the wrong thing

**1. A posting to Overseas Sqn set ahead never becomes "new" (§4.3; step 4b).**
- **Case:** on Monday Hex posts Ranger out from Thursday. Published Friday names him. On Thursday the posting runs and Friday reads "1 pending · posted out".
- **Cause:** `archived` is set only in `leavewar/sync.ts runLoadedPostings`, as the app. The design writes that run "as a save by nobody", known to everyone. That is right for SANS, whose print doesn't change on the run, but not for `archived`. The saved-ahead command writes no version either, because `attrsOf` answers the same before and after. D4194 and D4205 case 4 make it new. A posting dated today runs inside Hex's own command and would count.
- **Branch H errs the other way:** the posting line counts as soon as it is saved, before anything prints differently. It never counts on earlier published days that name him, though `archived` is undated and those days go pending (D321).
- **Fix:**
  - Save who set the posting, and write the run's `archived` version in that person's name. Only the SANS run stays nobody's.
  - On H, count the line once `archived` is set, on every issue naming him.
  - Change 4b's "nothing is new to anyone" test to SANS only.

**2. Row 15's rule is too wide (§4.3, §5.3; H test 4).**
- **Case:** Saber marks ORIG seen with CAT C. Hex withdraws it, makes the CAT B and puts ORIG out again. The design gives nothing new. The same sequence with a start time gives "1 new" (D4292). Changing the CAT a minute before the withdrawal also gives 1.
- **Cause:** it drops every change made while the day was not out, not only those before the day first printed him.
- **Fix:** if the day was not out with R at the base position, take R's record at the moment it next went out with him. After that, apply only P's own saves and nobody's. All four of step 3's limit tests still pass. Add this case as a fifth. On H, test 4 becomes "the day had already gone out with R before the line was written".

**3. Nothing says who may write the shared record (§5.1; step 4).**
- **Cause:** step 4 tests ownership only for the seen row. Versions will also be written by members (own inputs, own Quals row), by admins, and by the app for other squadrons (`runForeignPostings`). A version with a wrong author hides a change from that person. One with no author hides it from everybody.
- **Fix:** the commit gate refuses a version unless all of these hold:
  - its record is among that command's own changes;
  - its author is the signed-in person;
  - its squadron is the record's;
  - no author is allowed only from the app itself.

  Add these to `perms.ts`, `data-model.md` §11 and step 4's tests first.

**4. "Both edits of the setting stay in All changes" has no writer (§6; 6a part 2).**
- **Cause:** D4191 and D4294 require both edits. The design says a Logic change writes no history line and keeps only "who last". The put-back clears nothing, so it leaves no entry.
- **Closed week:** two changes must leave two entries (D4298), but "who last" holds one. If Saber changes the same setting after Hex, the late notice names Saber for Hex's clearing.
- **Fix:** have `settings.rules` keep a short dated list of OIL-setting changes until each affected day's entry is written. Write an entry for each change that moves a day's earnings or boxes.

**5. The late notice has no defined writer (§6; 6a part 1).**
- **Cause:** "Written when the week is next opened" could mean a member, two people at once, or a visitor with View rights. History lines carry the signed-in person. `editlog.ts push` files a line its giver may not write into the giver's own squadron. So a 149 visitor opening 142's week could file 142's notice in 149's history.
- **Fix:**
  - the app writes it, filed to the week's squadron;
  - it carries Hex's id and time;
  - one fixed id per day and change, so a second opener adds nothing.

  Test first as a member, a visitor and two openers.

**6. Branch H miscounts an Undo or Redo of a publish (§9 item 14).**
- **Cause:** the item looks for "AL n withdrawn" lines and "publish line… follows". An Undo or Redo writes neither (`changelines.ts boundaryLines` runs only on user commands; `logReversed` writes one line, possibly for several neighbouring days). After Hex's Redo no publish line follows, so "1 new" stays. Step 3's cases (b) and (c) fail.
- **Fix:** replay the issued versions as `changesmodel.ts newPlaces` already does (`ver` place, `verPush`/`verPop`, by step).

**7. Numbers do change before the gate (build plan, order of work).**
- **6a part 1:** today a line that names no place counts 1 (`newPlaces`, last branch), so the clearing notice raises others' "N new".
- **Step 8:** listing the move line on the day left raises that day's count (`rowTouches` reads `wdate`).
- **5a part 1:** its "two weeks past → no number" test cannot pass, because today's count has no two-week limit.
- **Fix:**
  - exempt the notice and the added day from today's count;
  - move the old-week row to part 2, or say the limit is built in part 1 and changes a number.

**8. Two existing writers erase "who last changed" (§6).**
- **Cause:** `cutoff.ts saveCutOf` rewrites another squadron's whole `rules` record as `{v,s}`. `rules.ts rulesReset` stores null.
- **Case:** a master changes 149's request cut-off and 149's "Hex · 09:12" goes blank. Reset changes the brief setting and records nobody.
- **Fix:** both must carry that part through. Reset records its presser for each value it moves. Test both.

**9. A man now in another squadron (§5.1, §5.5; H).**
- **Case:** Ranger is on 142's published Tuesday, moves to 149, and 149 changes his CAT. Tuesday goes pending.
- **Cause:** H never sees the Quals line, which is filed to his home squadron while only the squadron in view's history is loaded (`editlog.ts push`). C doesn't say that 142 may read his versions.
- **Fix:** key his versions by person, readable wherever an issue lists him. Clear them only when no squadron's tracked day needs them. State H's limit.

### Would confuse the builder

**10. Review marks.** Step 5 turns the switch on, "not turned back" once an amendment is stamped, so it should be review: yes (D4054). So should branch H's switch-on. 6a part 1 adds saved data and app-written history, so also yes.

**11. `faceParts` must not copy `faceWords`' matching.** `faceWords` matches by code and words in a Set. The stored entry compares whole warnings, and two clashes worded alike are two warnings (`validate.ts add`, D2001). One of a pair going would name nothing. **Fix:** match one for one.

### Wording

**12.** §14 says a person reaches the empty "New to you" "only by tapping the tab". They also reach it after the press and through the day picker.

## Who may act, and whose record

- The press writes only `seen:<own id>`, and the gate holds that (`perms.ts`). The new maps in that row keep it so.
- `settings.rules` is held to that squadron's admin.
- A posting writes the posted man's version, correctly. Under finding 3's gate it can write nobody else's.
- I found no Undo that writes another person's seen row.
- The gaps are findings 3, 5 and 8.

## Rows 14 and 15

- **Row 14: supported; need not go to him.** D4291 clears "the same listed change". The page told him a day keeps its dot for "something else about Ranger". D4199 S8 shows only what is new. The count is the same either way.
- **Row 15: half supported.**
  - First publish, or an amendment that adds him: nothing new. This follows D4194 and D4210 P4 and need not go to him.
  - A day she marked, withdrawn, changed while a draft and reissued: not supported. P4 speaks only of the draft, and D4292 points the other way. D4291 is silent. Use finding 2's fix. If the host keeps the design's version, it must go to him.

## The eight answers

1. **Reach.**
   - The three-day CAT, SXO on Thursday only, SANS from Thursday, changed again or back, the reissue, the unloaded week and the late save all come out right on C.
   - H gives the same, except for a change made and put back unseen.
   - What fails is findings 1, 2 and 9.

2. **Row 4h: it fails; keep the field.**
   - `markSeen` folds marked lines into `upto`, where everything earlier is seen. On H, Hex's signatures and publishes are never NEW, so they are never marked.
   - If the fold stops at them, every person's row fills with ids, up to the 2,000-line limit.
   - If it passes them, this breaks: AL1 goes out on Tuesday unpressed, Saber presses on Wednesday, the fold passes AL1, and Hex's withdrawal gives a false "1 new" (against T4).
   - An account's `seenFrom` start fails the same way for an AL1 issued before the account existed.
   - Save the version that was out beside the position, because publish lines can drop off the history.

3. **Row 5: safe for signatures.** `warnDelta` and its fingerprints don't move. A day can be pending with nothing to name, because the stored comparison is finer than the naming (finding 11). I did not find a live trigger. Keep the fallback of 1, and don't call it unreachable.

4. **No clash.** D4293's own row says T2 covers a person's printed change and D4149 stands for an input. The design follows both.

5. **Doors.** Today's code has three openers:
   - `interactions.ts` 1113: the heading's "N pending", "N new" and History, on Edit Schedule, the Board and View-only;
   - `SchedBoard.tsx` 789;
   - `Shell.tsx` 457.

   Each gets a first tab with something new, with nothing new and after two weeks. "N pending" on an old week opens "To go out" if Q1 is A. The exception is the old-week row before the gate (finding 7).

6. **Withdrawal left standing.**

| Case | C |
|---|---|
| Marked seen, by Withdraw or Undo | 1 |
| Never marked | 0 |
| Issued herself | 1 |
| Two withdrawn | 1 |
| Redone, before or after marking | 0 |
| Reissued unchanged | 0 |
| Reissued changed | the change only; a CAT is missed (finding 2) |
| Second person | judged by their own row |

   H is wrong for Undo and Redo (finding 6).

7. **Safety.**
   - No step moves what a signature binds to or an issued record.
   - The press marks nothing unlisted beyond the two exceptions.
   - Writing in another's name is open until finding 3 is closed.

8. **Order.**
   - Steps 0, 1, 2, 2b and 7 stand on either result. 2b needs 6a part 1, which comes first.
   - 6a part 1, 8 and 5a part 1 stand only with finding 7's fixes.
   - 5a part 1's old-week test rests on work after the gate.
   - Review marks: finding 10.

**For the host:** a withdrawn issue's snapshot is kept whole, with the time it was withdrawn (`publish.ts retiredEntry`). That settles half of H test 4's unchecked point.

## Not read

- The drawings themselves.
- `drawings-list.md` past drawing 3's heading.
- Designs v2–v5 and the database test's plan.
- `undo/timeline.ts`, and the bodies of `runForeignPostings` and Admin → Users' commands.
- Existing tests, and the bug-check order's §7.11.
- Full rows other than D4149, D4191, D4194, D4204, D4205, D4210, D4290–D4298 and D321. D3501, D4198, D4138, D4148, D4190 and D4209 were read in part.
- `HANDOFF.md`, and any other reader's report.
