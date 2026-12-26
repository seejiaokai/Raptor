**Model: Fable 5.2.** Read only; no file changed.

Read: the brief, the scheduler page's two passages, the full rows of the twelve rulings named, the v5 summary, and the code for history lines, the seen bookmarks and the pending count. Not opened: the red-team reports, the earlier design rounds, the artifact page. So "about 48 faults a round" and A's exact design are taken from the brief and the summary.

## 1. As a user

The four numbers answer two different questions, and that is fine as long as each says which.

- **Heading count** is a badge: "how many places on this day need a look". It should count **things**, not steps.
- **New to you** and **All changes** are lists: every step, who and when. They should count **lines**.
- **To go out** is the amendment's list. It must always equal "N pending" (it does today).

**Several changes to one input = 1 new: yes.** A scheduler taking over wants "three things were touched", then opens each. "5 new" for one new line overstates it.

Inconsistencies I see:

| # | Inconsistency | Matters at a handover? |
|---|---|---|
| 1 | Heading says 1, New to you says 5, nothing on screen explains why | **Yes** — this is what reads as "the app counts differently" |
| 2 | Pending is not one unit: a new line with four details is 1, but two details on an existing line is 2 (run 3); an input is always 1. D3956's "one input once, as pending does" is true only for inputs | A little — only for the amendment's item count |
| 3 | A put-back by hand: nothing in pending, two lines in the lists | No — pending compares with the published day, the lists record what people did |
| 4 | Pending counts your own changes; new counts only other people's | No — right for each |
| 5 | A count that shows nothing when the day did change | **The only dangerous one.** B kept doing it; A cannot |

## 2. My solution — A, plus one label, pending left alone

One rule: **the heading counts things; the lists count lines; the window says both.**

- "N new" = the things holding a line you have not seen (choice A). Each unseen line belongs to exactly one thing, so a move counts once.
- The New to you tab reads **"5 changes in 1 item"**, so the heading and the list visibly agree. With Group by Item, the heading's number is the number of bold headings — he can check it by eye.
- "N pending" stays as built for now.

| Everyday case | N pending / To go out (published day) | N new (draft day) | New to you | All changes |
|---|---|---|---|---|
| New line, then start, end, pilot, remark | 1 | 1 | 5 changes in 1 item | +5 |
| Two details on one existing line | 2 (as today) | 1 | 2 in 1 item | +2 |
| A man moved MET → SODB | 1 | 1 | 1 line, shown under both places | +1 |
| …then dragged back by hand | nothing | **1** (ruled: nothing) | 2 in 1 item | +2 |
| A swap inside one formation | 2 | **1** (ruled: 2) | 2 in 1 item | +2 |
| A man added to a meeting also re-timed | 2 | **1** (ruled: 2) | 2 in 1 item | +2 |
| Four boxes signed, then published | — | 1 | 5 in 1 item | +5 |
| A change and its own Undo | nothing | nothing | both lines listed | +2 |

Every bold cell reads low or high by one; none ever reads nothing when something changed.

## 3. Building it

- **Size:** A's 1–2 days, plus about half a day for the label. Medium risk: no new saved data, no permissions, pending and the published record untouched.
- **Can it hide a change?** No. Every unseen line sits in a thing, and every thing with one counts.
- **Can a count get stuck?** No. It counts only lines the window lists, so "Mark all as seen" always clears it.
- **Phone speed:** one pass over lines already loaded (at most 2,000), reworked only when a line or a bookmark changes. No concern.
- **Database:** nothing new. It uses the history table and each person's seen bookmark, both already planned.
- **Against B:** B rebuilds "what you last knew" from lines never written for that. Three rounds without the fault count falling is the evidence. I would not spend the fourth round.
- **The honest route to B's exactness, later:** save each person's copy of the day when they press "Mark all as seen", then compare as pending does. That is new saved data per person per day, high risk, and against D4048's "never a saved copy". After the database step, only if A proves too coarse in real use.
- **Pending's own unit (row 2):** making it "one line = 1" changes the amendment's item count on the published record. That is high risk and a job of its own; not now.

## 4. Rulings it bends

- **D3461, D3462, D4048** — a change put back by hand before you see it would read "1 new", not nothing. Its own Undo still reads nothing.
- **D4048 ("a swap two")** and the older "counted as pending is" — a swap inside one formation reads 1.
- **D736 / D113** — for "N new" only: a man added to a meeting that also changed reads 1, not 2. Pending keeps both rulings.
- **D3955 / D4049** — as I read A: a detail someone changed that you then set yourself before marking would still read "1 new" until you press the button. A's design should say whether your own later change to the same detail settles it; that small rule looks safe.
- **Kept:** D3956 (one input once), D3957 (a publish you have not seen), D3954, D4047, D338, D172, and D4049's "the day it was made for".

## 5. Recommendation

**Build A, add "N changes in M items" to the New to you tab, leave pending as built, and file "should pending count a line once too?" as a separate later job.**

**The one question for him:** "Hex moves Bane from MET to SODB, then drags him back by hand before you look. Your heading would read '1 new' and the window would show both moves — where you ruled it should read nothing. Is that acceptable, in return for a count that can never hide a change?"