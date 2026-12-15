**Yes, I think several changes to one input should count as 1 new.** When I take over a schedule, I want to know how many things I need to look at. If Hex creates one meeting and fills in five details, I have one meeting to review.

I would make **two pairs of numbers agree**, and keep the full history separate.

## 1. What each number should mean

| Where | What it should tell me |
|---|---|
| **Day heading** | How many changes are waiting to be published, or how many items I need to review. |
| **New to you** | How many items other people have changed that I haven't marked seen. |
| **All changes** | Every recorded step, including mine, who made it, when, and any reversals. |
| **To go out** | Exactly what will change in the next amendment compared with the published schedule. |

The heading keeps one number. **Pending** takes priority, followed by **new**, then the History clock. The gold dot beside pending still tells me someone else has made changes I haven't seen.

### Which inconsistencies matter?

- **1 new opening New to you 5.** This is the most confusing. Both numbers sound like they answer the same question. I'd make them agree.
- **1 pending opening To go out 1.** Correct. These must always agree.
- **1 pending but All changes 5.** Completely reasonable. One new Programme line took five steps to create.
- **1 new but 2 pending.** Also reasonable once their meanings are clear. I have one meeting to review, but two changes will be published.
- **A change put back by hand still attracting attention.** This is the genuine compromise. It creates unnecessary reading at handover, but missing a real change is worse.

There's also a distinction in your earlier decision. Your example was a dentist appointment being counted twice because it also had a row on the schedule. An existing Programme line having its start and remark changed is a different case. I wouldn't change how pending works because of that.

## 2. My proposed solution

I'd take **A, with one improvement**. Make New to you count the same items as the heading, while keeping every individual change visible underneath.

For your draft Friday example, Saber would see:

**1 new** → **New to you 1** → **Programme meeting · 5 entries**

She can immediately see the start, end, Ranger and remark underneath. All changes still records five entries.

Here is how I'd count the everyday cases. Each starts separately, Hex makes the changes and Saber hasn't seen them. The last column shows what would be waiting if the same edits were made to a published day.

| What Hex does | Draft heading | New to you | All changes added | Pending / To go out |
|---|---:|---:|---:|---:|
| Adds a Programme line and four details | 1 new | 1 | 5 | 1 |
| Changes an existing line's start and remark | 1 new | 1 | 2 | 2 |
| Moves Ranger from one meeting to another | 1 new | 1 | 1 | 1 |
| Moves Ranger, then drags him back | 2 new | 2 | 2 | 0 |
| Swaps two pilots within one formation | 1 new | 1 | 2 | 2 |
| Changes a meeting's time and adds Ranger | 1 new | 1 | 2 | 2 |
| Signs one box | 1 new | 1 | 1 | 0 |
| Moves Ranger, then presses Undo | History | 0 | 2 | 0 |

A move belongs to the meeting Ranger **arrives at** for counting. The entry names both meetings and remains discoverable from either. Dragging him back creates a second arrival.

A few important rules would stay:

- If someone reverses something I already saw or did myself, I get **1 new**.
- A signature remains new even if a later edit clears its box.
- A change belongs to the day it was made for. Editing another detail myself doesn't dismiss it.
- Opening the window clears nothing. **Mark all as seen** clears my list alone. Publishing clears pending.
- An unseen change and its own Undo stay together in All changes, with neither asking for my attention.

## 3. What it costs to build

| Option | Estimated effort | Main drawback |
|---|---|---|
| **A — smaller heading count** | 1–2 days | The heading and New to you still disagree. |
| **My recommendation** | 2–3 days | Manual reversals can still attract attention. |
| **B — exact differences since last seen** | Substantially more, with no dependable finish date | Can silently miss real changes. |

My estimate includes making the window's count agree, handling moves once and checking the different ways people mark changes seen.

The recommended approach uses the history already loaded and each person's existing seen record. It needs no additional saved copies of the schedule or signatures. It should be light on a phone and carries across naturally to Dataverse.

Every counted item must have a visible entry that the button can clear. Grouping keeps the detail available. The remaining limitation is that anything the app fails to record in history cannot be counted this way either.

B offers the most attractive result on paper. But three rounds found roughly 48 issues each, including genuine changes disappearing from the heading every round. I'd stop investing in that approach. If exact comparisons become essential later, I'd investigate saving what each person actually knew.

## 4. What I'd change from your earlier decisions

- **D3958** — reverse the decision allowing New to you to count more than the heading.
- **D118, D3461, D3462, D3466 and D4048** — manual put-backs can count. A change and its own unseen Undo still cancel.
- **D109 and D736** — keep the existing publishing rules, but count a formation swap or an edited meeting with a new attendee as one item for handover.
- **D3956** — keep one changed input counting once.

The personal seen rules, OG tags, signatures and single heading count stay.

**My recommendation — choose A, make New to you match it, keep pending exact and preserve every step in All changes.**

**Q1.** Would you accept occasionally being shown something another scheduler changed and put back by hand, in exchange for a simpler count that is much less likely to miss something you genuinely need to review?

I'd accept that trade-off.

Rulings: none this session. Read-only advice, no changes made.