**SOUND WITH CHANGES.**
The core holds: two marks set when a change is made, nothing searched at a press. I could not break the section 1 property with presses a person can make today.
Three things need changing before the one try: the build order, two extras bundled in that the rule does not need, and several sentences that say a wrong thing.

Fable, thinking level high. I opened none of the forbidden files (I saw their names in a folder listing only) and met no other view of the design.

## Finds, worst first

**1. AFTER. The app's own advice ends the Undo it speaks of.** Failing test: `src/zz-read/f1-rename-advice.test.ts`.
- **Who and where:** Saber (master admin), Quals on 142, then Admin → Users and Quals on 149.
- **Presses:** rename Ranger (142's member) to Rex on 142. Pick 149, add a person called Ranger with no sign-in. Pick 142, Undo.
- **He sees:** "Ranger is taken on the roster now — rename one of them first." He does that on 149 and comes back. Undo now says "Can't undo that, because you've changed a callsign on 149 since…", and Ranger stays Rex for good.
- **He should see:** a sentence that does not send him to the one press that ends it.
- **Cause:** the added man is no access change, so nothing ends. The rename the sentence asks for is one, so by D4590 it ends 142's. The ruling means that; the sentence is what is wrong.
- **On one squadron** (run, probe `p4` G): after he renames the new man, the next Undo takes that rename back. The design's table already says this happens in today's app.
- **On Redo:** the same sentence comes (run, probe `p7`). The rename then ends that Redo in silence (read, not run).
- **Smallest cure:** when Undo or Redo says it, drop the advice: "…so this can't be undone here. Change it back by hand." Do it with the words step.

**2. AFTER, words. Three cases the table in section 9 lacks**, each run on the trial's stand-in words:
- **The later change was an archive, a posting out today or a delete of a man with a sign-in** (probe `p2`; all three end 142's). The note says "you've changed access on 149 since". He archived a man.
- **The later change was made by mistake and undone at once** (probe `p5` C2). 149's is still ended, and its note says "because you've changed access on 142 since" though nothing on 142 differs. This belongs with section 13's readings to tell him: one mis-click on 142 ends 149's list, and nothing says so at the time.
- **The man is a master admin by now** (probe `p4` D). "Hunter still has no Plan of 149. Change it back on Admin → Users." The app refuses that, since a master admin holds no rights.

**3. Small, in the tests.** The kit's `note()` writes nothing on 149 (probe `p5`: it reads back empty and makes no step). So "a day note on 149" is not there in `d4590-ends` ("a change of another kind…") or `d4590-redo` ("each squadron counts by itself"). The input and the tick carry both tests; a day note on another squadron is untested.

**4. Small, in the design.** Section 13 says a Tracker change ends no Redo outside the Tracker. The trial skips only a step that wrote Tracker records alone. The code is right; the sentence is not.

## The six answers

**1. The whole approach.** Right, and it is the ruling written down: what a change ends is settled as it is made.
- **A simpler one exists only against his approved drawings:** say the ending once at the moment he makes the change on 149 and never offer the ended change again. That removes the lit arrow that undoes nothing, one press per ended change, the tail rules and most of the 15 word cases. D4590 and D4611 fix the note at the press on 142, so it is not open.
- **Cost as designed:** 184 tests to turn, 15 word cases unwritten, and two extras riding along (answers 4 and 5.8).

**2. Can the property be broken?** Not by me.
- **By reading:** every step a person makes passes `newChange`. Whether a step is an access change is read off its own records and never changes later. Nobody can change his own sign-in or rights, so "a squadron he has left" needs `others-change` or `man-moved`: NOT TODAY, both.
- **By run:** the walk on fresh seeds (from 40001, up to 150 of each kind, 50 s each) is green. My probes found none of the following: a right left on two rows, a rule or leave period put back over one made on another squadron, or "something else changed this" after a save that makes no step.
- **What is refused for good is what he ruled:** the mis-click case in find 2, and routine roster work on 149 (archiving a man who has a sign-in) ending 142's.

**3. What an access change is.** Right and whole for today's doors.
- **Run:** archive with a sign-in ends; post out today ends; post out next month does not; delete with a sign-in ends; a man with no sign-in added or archived does not; Restore does not (his sign-in stays off).
- **Not counted:** an admin "made again" after a move, his role still reading admin. NOT TODAY `man-moved`.
- **A reason to keep reading records, not names:** Restore of an archived man is recorded under the posting's command name.
- **Missing guard:** a test that fails when a sign-in row gains a field, or settings gain a new kind of row, until it is classed as a fact or not.

**4. The refusals and the turned tests.**
- **Groups A, B and C** rest on D4590 and D4611. No ruling is lost if the last part of B is done as the design says.
- **`undo-leave-own-redo`** (13 fail on the trial, run): one-person roads that D4590 ends on purpose. Their twins with others pressing already exist, so they simply turn.
- **`deleteposting-restore`** (15 fail, 11 pass, run), `deletednorow` and the rest: first find which judgements already have a twin with another person, and write new twins only for the rest. Do this at step 2. The design has not tried it.
- **The six on no ruling: hold back.** His choice of 25 Dec put that wide cure later, and D4612 adds nothing new without his word. Mark those three refusals as standing and loosen the walk's check B for them. The cost: the Undo stuck behind an archive (walk I3) stays as in the live app and goes on his list (D4613, rule 2). Bringing it forward needs his word (D4503).

**5. The eight open points.**
1. **Ended Redo:** his to decide. D4590's row says "said once" of the Undo; the People & accounts line says it of both. I recommend the grey Redo arrow says why, with no extra press. Ship silent until its words are read; nothing is lost.
2. **Several ended in a row:** one press each, as designed. Each note is one he approved (D4611); one press for all needs a note not drawn (D1625). Tell him the reading.
3. **The Tracker:** a step that writes any common record counts like any other; one that wrote Tracker records alone ends nothing (D4590, D349). The trial does this.
4. **A man with no sign-in** archived, deleted, restored or added: no. A request approved: yes, it gives a sign-in. Restore under a new callsign: yes (D4590's list; D4613).
5. **Dates:** a squadron's place, yes, and the trial already counts it. For rights, roles and the master mark no door changes a date alone today, so keep dates out.
6. **Publish and a saved copy:** yes, with no extra code. His own publish is a new change on that squadron and ends every Redo there (read, not run). "By anyone" is `others-change`.
7. **Two fast taps:** leave it. It is said, and a timer would be a new part. If a cure is wanted, add words to the next "Undid:" note, as the app does when it goes past an archive.
8. **The dry run:** drop it, as designed. It is not in the live app, and it is the part behind the slow press. Two conditions: a walk with a member placing bids (where the save check is known to refuse) before trusting "never refused", and a test that such a refusal leaves the page where it was.

**6. The build.**
- **Tests must turn with their rule:** group B at step 2, A at step 4, C and D at step 5. As written, B is red from step 2 to step 5, so "each step green" cannot hold, and step 2 cannot be judged alone as D4613 requires.
- **The walk is the net for step 4** and must run from there, not at step 7. Add a member and leave to it.
- **Step 4 is too big.** Build the fallback first (every access change ended as it is made) and walk it, then relax it to "ended by one on another squadron". The fallback is then proven, not one untried line.
- **Start the words now**, find 1's sentence and find 2's three cases included. D4611 says they are written and read before the build.
- **Missing steps:** run the nine browser tests the design names after steps 2 and 5; draw the fallback's grey-arrow words for him now (D4613, D1625).

## Not checked
- **No browser, no build, no whole suite.**
- **Not run:** `d4590-redo`, `-first`, `-look`; the cut of step 5; anything on today's code without the trial.
- **Read only:** 36 of the 38 turned files; whether a save-check refusal moves the page; the lit arrow's wording over an ended change.
- **Not exercised:** members, Leave War bids, OIL, the Tracker, "Not saved", Retry, reload.
- **Run and green:** `d4590-ends` (36), `-half` (14), `-ways` (10), the walk (4, fresh seeds).
- **My files:** `src/zz-read/`. `f1` is the failing test; `p2` to `p7` are probes that print by failing their last test on purpose.

FIND 1 | TODAY | Saber (master admin) ; Quals on 142, then Admin → Users and Quals on 149 ; rename Ranger to Rex on 142, pick 149, add a person called Ranger with no sign-in, pick 142, Undo, pick 149, rename the new man, pick 142, Undo | D4590: means it so
FIND 2 | NOT THE APP | design.md section 9: three word cases missing (the later change an archive, posting or delete of a man with a sign-in; the later change itself undone; the man a master admin by now)
FIND 3 | NOT THE APP | src/zz-603/kit.ts `note`: writes nothing on 149, so two tests' day note on 149 is not there
FIND 4 | NOT THE APP | design.md section 13: "a Tracker change ends no Redo outside the Tracker" against the trial's code
FIND 5 | NOT THE APP | design.md section 11: tests turn at step 5 though their rules land at steps 2 and 4; the walk comes last; the fallback is untried as a base
HIS TO DECIDE: whether a Redo ended by his access change on another squadron is said (the People & accounts line reads "Undo and Redo… said once"; D4590's own row says it of the Undo only)