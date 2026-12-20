# [PC-PLACES] step 4 — a fresh Opus's blind read of four working-guide lines (chat 454, 17 Dec 26). Saved verbatim from its hand-back by script. Brief: D:/raptor-work/454/guide-read-brief.md.

Opus 5.5 (fresh, blind reader). It took about 5 minutes. I changed no file, committed nothing and ran no tests. I did not open any other report in D:/raptor-work/454/.

**Verdict: all four lines say what their ruling and the code mean. None contradicts another guide or a ruling, none drops a safeguard, and none adds real bulk.** Below are four low-level precision points, each with exact replacement words, plus one optional addition. None of them blocks the change.

**1. `.claude/rules/shipping.md`, the booked-places line (D4186).**
- It matches D4186's rule sentence almost word for word ("in which case new … wait or are refused until … check finishes").
- It agrees with how-we-work.md lines 91–92 and with how-we-work-when-needed.md line 104.
- It agrees with the code as D4186 records it: `admission` waits for any heavy lock with a holder, and the guard refuses a build at once.
- It is better than the planner's suggested "; then they …" because it keeps the ruling's own words.
- No finding. Reminder: this is an unscoped rule file, so it goes live only on his "merge live", not as notes.

**2. `raptor-port/docs/shipping-steps.md`.**
- (a) The merge aside, "aims at the checks lock, which `take` refuses", is true to the code: `take` throws for the checks lock unless it comes from a launcher. It fixes the old false "takes the checks lock".
  - Low, optional: the aside heads all four steps, and a split step-4 `release` is not refused. It acts on the checks lock instead and leaves the merge lock held.
  - Replacement if wanted: "(split, it runs without the folder setting and aims at the checks lock instead — `take` refuses it, and a split `release` leaves the merge lock held)".
- (b) The new line "A step still waiting, or any error, up to the exit fails the walk; nothing is excused." matches piece A in the code: the excuse block is gone from `crashRoute`, `group.forced` is gone, `finishWalk` has its one-turn wait, and `groupEnded` sits in `finally` after `ticket.finish`.
  - Low: "any error" is too broad, because an error the script catches does not fail the walk. Also, a waiting step fails the walk only if it throws when the browsers close. This file also lacks the remedy that gates-and-deploy gives.
  - Replacement: "A step still waiting when the browsers close, or any uncaught error, up to the exit fails the walk; nothing is excused — await or catch every step before `finishWalk`."

**3. `raptor-port/docs/gates-and-deploy.md`, hold (1), the two added sentences.**
- Correct, and they carry the planner's remedy word for word. `page.unrouteAll({ behavior: 'ignoreErrors' })` exists in the project's Playwright (^1.62).
- Low: as in point 2(b), "or any error" → "or any uncaught error".
- Organisation note, no change needed: the rule is about failing a walk, not about a hold that outlasts its command. It is fine beside `finishWalk`, as the planner directed.

**4. The plan, part E2, three bullets.**
- **Bullet 1 (crash fails the walk):** accurate to the code, both the one-turn wait and "a group stays live until its places are returned". No finding. Same optional "uncaught" point as above.
- **Bullet 2 (adopted port):** accurate for a counted walk. `adoptPort` runs under `update`, the read is retried for 2 seconds, and `releasePort` checks `t.port === port || t.adopted === port`.
  - Low point 1: when the ticket has no number (a walk inside a heavy run, or one running uncounted), the code only calls `ownsPort`. Nothing is written on the booking and a release mid-walk is not refused.
  - Low point 2: "live ticket" is slightly wrong. `releasePort` refuses for any ticket still in the record, including an expired one not yet freed. That errs on the safe side.
  - Replacement: "the reservation is checked and the port recorded on the ticket under the record's writer, retried for 2 seconds (a walk with no ticket number — inside a heavy run or uncounted — only has its ownership checked); `releasePort` refuses a port any ticket in the record holds or adopted (R3, R8)."
- **Bullet 3 (lock release):** accurate to the code (`renameSync` to `.released-<pid>-<time>`, then `rmSync` in a try that ignores failure). `endHold`'s "release could not be confirmed" still covers a refused rename, so gates-and-deploy line 233 stays true.
  - Low: it is the rename that, if refused, leaves the lock whole. A delete refused after the rename leaves a leftover `.released-…` folder that nothing clears. It is harmless, but it is not said anywhere.
  - Replacement: "so a refused rename leaves the lock whole rather than an ownerless folder; a delete refused after the rename leaves only a harmless `.released-…` folder beside it (R9)."

**Search of the other guides** for "excused", "closed", "adopt" and "release" (shipping-steps, gates-and-deploy, walk-scripts, codex-guide, raptor-port/CLAUDE.md, guide-full, .claude/rules):
- "excused" appears only in the three new lines.
- No guide still describes the old exception for Playwright's closed error.
- "adopt" appears only in the plan.
- Both "`port --release` … when done" lines (shipping-steps line 217, walk-scripts.md line 41) agree with piece B, because the walk has ended by then.

**Optional addition, not a contradiction:** `raptor-port/docs/walk-scripts.md` line 38 is the guide walk-script writers actually read, and it does not carry the new rule. The planner's list of docs to update did not name it. If wanted, append to that bullet: "A step still waiting when the browsers close, or any uncaught error, fails the walk — await or catch every step (or `await page.unrouteAll({ behavior: 'ignoreErrors' })`) before `finishWalk`."
