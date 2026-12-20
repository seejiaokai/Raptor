# Design v6's mend — the fresh check by GPT-6.3 Astra (20 Dec 26, chat 495; high), as written

**Model:** GPT-6 Codex · High reasoning  
**Folder:** `D:\raptor-work\495\recheck`

> A fresh reader, not the writer, checks only the rewrite (D4171). Thinking level: high. Read only: change nothing, build nothing.

> list for 1; then what you did not check. The whole report goes in your final message.

## Findings

**Revise before building.** The two answers are clear. The rewrite still loses changes in several cases.

### 1. A CAT change can disappear after an issue Saber put out herself

§§4.3, 5.3, step 3. Saber marks Monday with Ranger CAT C. Hex takes it back and makes him B. Saber publishes Monday herself without pressing Mark. Hex takes it back again, makes him C and republishes.

The comparison starts at her earlier press, C. It gives zero. D4306 requires B → C, **1 new**.

Use the later of her qualifying press and her own issue containing Ranger, then apply subsequent personal edits and matching marks seen elsewhere. Test this sequence including reload and withdrawal by Undo.

### 2. A closed week can receive a false OIL history

§6, step 6a. Hex lowers the threshold while Saturday has nobody earning OIL. A five-hour input is filed afterwards, before anyone opens Saturday. Replaying Hex’s change against Saturday as it now stands invents an earnings change. Removing an existing input instead can erase a genuine one.

Keep the evidence at the change, or finish the outstanding calculations against the previous state before accepting any intervening change to that evidence. Process outstanding changes before advancing the week’s record, including when another person already has it open.

D4298 also says the next opener. The visitor exception delays the notice without his ruling. Have the app write it independently of the visitor’s rights.

### 3. A deletion can appear on Thursday but disappear from its week

§§3.1, 3.4 property 6, 5.4–5.5. Saber knows Tuesday’s meeting. Hex moves it to Thursday **next week**, then deletes it. Thursday gets the deletion under R17. The weekly comparison considers only where Saber knew the meeting or where it is now. Neither includes next week.

Include the last days covered before deletion in weekly counting, finding changes and retaining past versions. Test both weeks, reload, Undo and Redo.

### 4. Opening a quiet week can miss somebody else’s change

§5.4, step 4. Ranger moves to 149. Its admin changes his CAT. Nobody edits 142’s published Tuesday that week. The opening check asks only whether that week has another person’s save. It can stop before reading Ranger’s change.

Use the same complete check on opening as on refreshing, including people in other squadrons, OIL settings and travelling inputs. Test an unopened week with no local edits.

### 5. The first save fails its own authorship rule

§5.1, steps 4 and 4b. A member’s first input edit must save the previous state anonymously. The rule refuses anonymous records from every personal command. Also, an unchanged SANS run must both write a version and write none.

Allow the app alone to supply the verified starting state alongside the first edit. Omit unchanged SANS versions. Keep the posting setter and verify that a later post-in edit preserves that name through reload.

### 6. Numbers still move before the trial result

Steps 6a, 7, 8 and 5a. Today’s window counts unseen history lines separately from the heading. A newly listed Monday move can raise Monday’s tab count and let Monday’s press clear Wednesday’s move. A combined rewording and move also shifts the words count between days. Step 7 expressly changes the visible All changes total.

Keep today’s counting and marking dates until the switch. Delay the filtered total and new history display too if literally no visible number may move. Step 7’s test that every counted line affects scheduling also fails against today’s counted documents. Move that test to switch-on.

### 7. Some tests cannot supply the promised first failure

Step 2b expects one pending when one of two named SANS crew stops being SANS and a warning disappears. That is **two pending**, one person and one warning. Test the warning separately, then both together.

Existing signature protection, member ownership and unchanged counts already pass. Keep those as safeguards. Pair each with a failing example of the new behaviour.

## The five additions

Keep the second position with finding 1’s correction. Derive input days from successive saved dates. Keep the OIL list with finding 2’s correction and preserve it across Undo and Redo. Keep the posting setter. Keep one durable save number shared by its lines, proving reload preserves it and simultaneous saves cannot reuse it. Today’s command numbering restarts on reload. I found no simpler complete substitute.

D4299 passes. The revised review points and the order of the door tests are sound.

## Finding-by-finding verdicts

| Verdict | Findings |
|---|---|
| Fixed | O1, O8, O10, O12, A2, A3, A4, A5, A9, A10 |
| Still broken | O2, O3, O5, O7, O9, A7 |
| Fixed but broke something else | O4, O11, A6, A8 |
| Rightly left to the fallback | O6, A1 |

The fallback halves of O1, O2, O9, A3, A4 and A8 are rightly listed in §9. Its approval requirement stands.

## Limits

Read-only review of the rewrite, rulings and relevant current code. No build, tests, database trial, pictures or live checkout. Concurrent behaviour was assessed from the design. Q3 left untouched.

**Rulings:** None added. No files changed.
## What the host did with it (chat 495)

All seven hold. Findings 1, 3, 4 and 5 sit in steps that only a passed speed trial opens: listed as known faults, with their fixes, to be mended in one fresh rethink and read before step 3. Findings 2, 6 and 7 touch the steps built first: mended now by making those steps smaller. Its cheaper-shape question (the five additions) goes into the same rethink.
