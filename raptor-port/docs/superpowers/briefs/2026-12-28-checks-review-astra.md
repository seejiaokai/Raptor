# Independent review of the four choices

**My recommendation is 1A with a change, 2B for now, 3A and 4A.** I disagree with doing all four immediately. Pro has changed what is worth spending days building.

## 1. Quick checks while building — A, with a better third choice

Use the existing smaller checks while building, without requiring a five-minute check every time a chat saves. Start the full check alongside the final walk whenever possible, so you keep the benefit of doing both together. A fault elsewhere could still be discovered later, but nothing goes live without the finished app passing in full.

## 2. Stop repeating the full check after merging — B for now

I disagree with the recommendation. Only one of the six merges on the measured busy day would have qualified, and the proposed nightly check would have spent that saving again. Your link already updates early, so I would measure the remaining waste on Pro before spending several days changing this protection.

I would reconsider A before going private, or sooner if the measurements justify it.

## 3. Stop repeating the full check for written notes — A

This is the first repeat I would remove. Start with reports the heavy tests already leave out, then widen the list only where proven safe. Keep checking the documents themselves, and always run everything when another chat's app changes arrive.

## 4. Divide the slowest tests — A

This is now worthwhile because you have 40 machines. Try the 36-part arrangement first, aiming for 10–12 minutes, and go further only if the measured improvement warrants it. Compare every test before and after, including phone and desktop coverage, and prove each divided group still catches a deliberately introduced fault.

## What is missing

**Your time to answer before the old version goes back.** On 28 December you were told you had at least half an hour. With faster checks, you might have considerably less. I recommend preserving a minimum 30-minute response window, even if the old version passes sooner.

**Who deals with a failure overnight?** A chat may have finished and closed hours earlier. The proposed nightly check needs someone responsible for notifying you and starting the recovery. GitHub itself says [scheduled runs can be delayed or dropped](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). A missed night must be noticed and made up.

**A dangerous apparently successful result.** Marking a draft ready currently starts no full check by itself. GitHub also [counts a skipped required check as successful](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions). If the draft approach is built, prove that marking it ready without another save starts the full check and that merging remains impossible until it passes.

**The protection for written notes needs tightening today.** The existing exemption includes the instructions that stop chats pushing at the wrong time. A change confined to those instructions can skip their own automated tests. Fix that before widening the exemption.

## Building order and value

I would change the order.

1. **Immediately** — batch fixes and closing notes, use smaller checks during development, and coordinate which chat finishes first. Repair the three unreliable tests alongside this.
2. **Build the two safety rules you already approved.** Do not leave them waiting behind several days of speed improvements.
3. **Trial 4A**, while recording what 2A and 3A would have skipped.
4. **Switch on 3A** once enough real examples prove it safe. Decide whether 2A earns its building time from those results.

The draft system in 1A may be unnecessary if the simpler working arrangement succeeds.

## Figures that could mislead you

- **Ten minutes saved after merging** is optimistic once 4A is working. Astra's plan, section 6D, estimates **five to seven minutes** then, with normally no improvement to your link.
- **Four checks per job** is Fable's measured middle figure per branch. The proposed two or three is an estimate, with no trial yet.
- **The twelve-minute limit** comes from an earlier saved measurement. Refresh it before cutting files. Both plans acknowledge the need for a trial.
- **57 minutes** included 42 minutes waiting for machines. Your PC's measured automatic sequence on 12 December took 34.8 minutes, with fewer tests than today.

## Do the choices work separately?

Yes, with two qualifications. **1A without 3A** still pays for a full repeat when closing notes are added after passing. **3A without 2A** still gets the full repeat after merging, so I would avoid paying for an additional nightly run where that same finished version has already passed again.

With both enabled, an earlier pass must always trace back to a genuine full check. Reusing it must never restart its 24-hour lifetime.

**Rulings:** None this session.  
**Not checked:** No tests or trials run, no changes made. I reviewed the recorded measurements and current arrangements, without independently recounting GitHub's history.

FIND 1 | NOT THE APP | Question 4 — faster recovery could shorten the owner's promised answering time  
FIND 2 | NOT THE APP | Questions 2 and 3 — overnight failure ownership and missed runs  
FIND 3 | NOT THE APP | Question 1 — draft becoming ready without a fresh compulsory full check  
FIND 4 | NOT THE APP | Question 3 — existing notes exemption skips tests of the push protections  
FIND 5 | NOT THE APP | Questions 2 and 3 — overlapping savings and unnecessary nightly repeats  
FIND 6 | NOT THE APP | Questions 1, 2 and 4 — estimates and comparison figures need qualification  
END OF REVIEW