# D4882 — Independent read of Revision 1

**I would stop before building.** The arrival number is a good foundation. The revision still leaves three ways to lose a saved order or manufacture a change, and one way to bring back a meeting deliberately left off.

This is a read against the starting code. Confidence below concerns what follows from that code and the proposed changes.

## The nine findings

### F1. Undo — still blocking

**High confidence.** Publish LUNCH 11:00 dragged above EARLY 08:00. Delete LUNCH, change EARLY to 07:00, then Undo twice.

The first Undo can now recover the saved day containing LUNCH. But LUNCH is still deleted from Inputs. The app works out the visible day without it, **then replaces the saved day with that shorter list**. The second Undo restores the input. LUNCH can return below EARLY, leaving a false pending order.

The same loss can follow a plan pick, a copy, a sign-off or a publication. Those actions can save the whole day even when their Undo record contains no change to the Ground list itself.

**Wanted:** Keep the saved day and its marks before and after every action that saves it. Restore and store that exact copy. Work out the display separately. Restore the affected plans, filings and deliberate omissions together.

Redo both steps, then Undo both again. Each must reproduce its own completed result.

If a new pick, sign-off, publish or load occurs between the Undos, that action must be undone first. It ends the previous Redo opportunity. Pulling back a publication must still clear spent signatures, including those on parked plans. An older Undo must never revive them.

Signing out ends personal Undo. Hunter must inherit Saber's completed saved result, without inheriting Saber's Undo. Two simultaneous editors are outside today's arrangement.

### F2. A loaded omission — still blocking

**High confidence.** Publish BRIEF 10:00. File REVIEW 09:00, drag it below BRIEF, copy the plan and publish the amendment. Load Original. Look at the other plan, then pick it **without pressing Accept**.

The preview can correctly omit REVIEW. Picking the plan takes its saved sheet, which has no record of the omission. The final working-out can put REVIEW straight back.

**Wanted:** One omission decision for the live day, shared across plans. Preview, pick and copy must all use it. An older sheet must never supply its own obsolete decision.

There is a second gap. The first part deletes the arrival number when a meeting leaves Ground. The revision needs precisely that number to keep it off. A Common meeting may never have had one.

Keep an identifying number without any position while deliberately omitted. A time change must leave the omission alone. Accept or a genuine departure and return must end it. Moving a meeting to Thursday before loading Friday must never prevent its subsequent return to Friday.

| Route | What must happen |
|---|---|
| Publish, then load | Preserve what the version omitted. Establish the omission against the current input when loading. Never blindly restore an old number. |
| Undo and Redo the load | Restore the omission, input and saved day together in both directions. |
| Reopen from storage | The existing whole-day storage can retain the omission. Reopening must honour it. |
| Template | Carry neither omissions nor arrival numbers from the source. Respect the destination's actual inputs. |
| Split or delete | A new piece inherits neither number nor neighbours. An unchanged surviving piece keeps its own. A deleted input cannot block another. |

I found no direct route into printed content, the four signatures or the ordinary pending count through their selected fields. Whole-day comparisons **do** see these additions. The proposed comparison check must cover loading, named history and historical rows too.

### F3. Returning row identity — only partly cured

**High confidence.** The simple Friday–Thursday–Friday example works if Friday releases its own stale identity.

Now save REVIEW on Thursday, move it to Friday and publish Friday while Thursday's saved copy still contains the old row. Save Thursday without REVIEW. Move REVIEW away from Friday and back.

Friday may originally have needed a second identity because Thursday held the first. The first is now free. The proposed search can give Friday that first identity instead of its published one. The result can be one removal and one addition for an unchanged meeting.

Releasing every stale identity earlier creates the opposite danger. Two saved days can hold the same identity. The next save renames one, potentially losing its marks.

**Wanted:** Prefer the meeting's own published or saved identity for that date. Protect identities still held elsewhere in the saved week, including historical rows. The same meeting on another plan of that date can share its identity. Its position remains the plan's own. Preserving the published participant order is correct.

### F4. Order of work — cured, with one safeguard

**High confidence.** Dragging ALL AVAIL from SAFETY 09:00 onto LUNCH 08:00 now removes LUNCH before placing SAFETY above BRIEF 10:00.

Use the original and completed lists of the whole successful action. Give each arrival one number, even where saving runs several times. A closed week already worked out with the new inputs must not supply the supposed earlier list.

### F5. Loading — partly cured

**High confidence on the original two cases.** Settling filings first and refreshing times before inserting additions cures both.

**Remaining risk, moderate confidence.** Publish REVIEW on Common, with BRIEF 10:00 on Ground. Change REVIEW to named people at 09:00. Load the published version.

Stamping every restored row with its present number can preserve REVIEW's former Common storage position below BRIEF. It has no previous Ground position. It belongs above BRIEF.

Also, publish REVIEW rejected, publish an amendment accepting it, reject it again and load Original. The existing discard calculation can count the rejection even though Original keeps it. The confirmation must use the **chosen version's** completed result and count only pending edits actually lost.

### F6. Another week — cured in principle, with a new risk

The revised search addresses the missing meeting across weeks. Include the open week's actual rows when working on another week. Keep the genuine acceptance on another covered day and the message explaining an excluded row.

**Moderate confidence.** Publish a timed meeting and check the official programme for clashes. The published input loses its arrival number while the published row retains one. Requiring equality everywhere can make the official check treat the row and its input as separate commitments.

The published copies must agree. Once ordinary placement stops consulting the issued number, remove that number from the published row unless a specific load decision still needs it.

### F7. Who made the change — correct rule, incomplete means

**High confidence in the gap.** Saber drags REVIEW above BRIEF. Hunter subsequently moves REVIEW away and back, or returns it from Common. Open **To go out**.

The existing history can still name Saber. Record Hunter's actual arrival as evidence for the surviving reversal, across copies, picks and Undo. A later genuine drag wins. Preserve D4780's distinction for differences already on a parked plan at publication.

### F8. Older Undo list — cured

Complete the existing step once, after the display settles. A refused action adds nothing and leaves Redo intact. No ordinary button currently uses this older list. This repair does not cure F1.

### F9. Cyan ring — cured

Removing ALL AVAIL while retaining a named person now qualifies. Start the roughly six-second ring once after success. Preserve existing Common arrivals. Neither Undo nor Redo restarts it.

## What remains and what can go

The original table and door 4 still rely on the latest published arrival number. Withdraw that general rule explicitly. Keep the distinction between a deliberate omission and an input filed since publication.

The first read's remaining material omissions are split handling, repeated saves within one action, automatic postings and older unsaved placements. Each can affect a person's displayed order. Historical rows must remain visible without claiming a live meeting's place.

The simplest design needs no hidden positions, no second copy of every plan and no separate omission decision per plan. Keep the saved-day evidence in Undo and neighbours only for live arrivals awaiting their first day save.

**Rulings:** None made. D4882 governs this review.

**Not checked:** No browser, tests, storage round trips or rendered results. Nothing changed. No Git writes.

```text
FIND 1 | TODAY | Hunter (142's second admin) ; Board and Inputs ; publish dragged LUNCH, delete it, edit EARLY, Undo twice | D4882: ruled, not built
FIND 2 | TODAY | Saber (142's master admin) ; Board ; load Original without REVIEW, preview and pick the other plan without Accept | D4882: ruled, not built
FIND 3 | TODAY | Saber ; Inputs and Board ; save Thursday REVIEW, move and publish Friday, save Thursday without it, move away and back | D4882: ruled, not built
FIND 5 | TODAY | Saber ; Board ; publish Common REVIEW, change to named people, load the version | D4882: ruled, not built
FIND 6 | TODAY | Saber ; Board ; publish a timed meeting, check official clashes | D4882: ruled, not built
FIND 7 | TODAY | Saber then Hunter ; Board and Inputs ; drag REVIEW, change admin, return REVIEW from Common, open To go out | D4882: ruled, not built
```

**NOT SOUND — Undo can still overwrite the saved position, a plan pick can defeat a deliberate omission, and a returning meeting can still acquire the wrong published identity.**
