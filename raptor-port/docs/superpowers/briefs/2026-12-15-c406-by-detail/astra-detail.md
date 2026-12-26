# Blind review — A by detail

**Verdict: Neither as written.** A by detail is the better starting point, but it can still hide changes. I would keep it, fix the gaps below and accept that dragging something back by hand still counts as new.

## 1. Can it hide a change?

Yes. These are the cases I found.

| What happens | Heading reads | Should read |
|---|---:|---:|
| Hex flags a programme line with the red box **for the next scheduler**. Nothing else changes. The app records no history line. | 0 | 1 |
| Hex changes a programme item to Info only, or drags an existing programme row into another position. Neither writes a history line. | 0 | 1 each |
| You saw all four signatures. Hex publishes, then presses Undo before you look. The publish and Undo cancel, but the four signatures are gone. | 0 | At least 1 |
| You marked Hex's changed start time seen. Hex presses Undo. Reusing the existing cancellation calculation removes both lines. | 0 | 1 |
| You marked the Undo seen too. Hex presses Redo. The same calculation brings back the original, already-seen line. | 0 | 1 |
| Hex changes Friday's start on Plan B. You switch to A, change the corresponding start yourself, then switch back to B. The two plans share the same row identity. With rule 5, your edit can settle Hex's. | 0 | 1 |
| Hex changes an input's start. You change only its end. Both edits are recorded under “times”. With rule 5, yours can settle his. | 0 | 1 |
| Someone changes Tuesday. Before you look, 2,000 later history lines elsewhere push that change out. | 0 | 1 |

The first two and the history limit affect **both A choices**. They can happen with newly made data.

There is also a risk with two schedulers working simultaneously. If an edit arrives after you mark seen but sorts before your bookmark, it reads as already seen. The planned database's own running numbers should address this. Today's browser-only app cannot demonstrate a genuine two-device handover.

**Mark all as seen:** I found no count it cannot clear after a successful save, provided the count uses exactly the window's unseen lines. Opening alone must do nothing.

For a meeting moved Tuesday to Thursday, count its move on both days. Marking that shared line clears both. An earlier Tuesday remark stays Tuesday's. Today's window also brings earlier details onto the meeting's current day, so that existing behaviour must change.

## 2. Do the lines carry enough information?

**No. Most ordinary edits do.**

- **Saved plans and day templates:** switching or applying one records the action, without identifying every changed detail. Count 1 for the action. The individual edits also need to say which plan they belong to.
- **Leave War:** approvals and moves carry their dates and people, including split absences. Some decisions and earned-leave corrections lack the identity of the particular record. Two corrections to one award could read 2 instead of 1.
- **Planning-calendar notes:** the history lacks the note's identity. Moving one records its destination but misses its departure.
- **Clear all signatures:** one line, without identifying which boxes were cleared. Count 1 for the press unless more is recorded.
- **Crowds:** people shuffle up when someone leaves. Their positions alone cannot identify whose membership changed.

Keep an unrecognised line as 1. Never discard it. Older demo-only lines are excluded under D56.

## 3. Everyday counts

Assuming unseen changes by someone else, with each move counted once and new rows folded into their addition.

| Case | Pending | A by detail | A by thing |
|---|---:|---:|---:|
| New programme line with four details | 1 | 1 | 1 |
| Two details on an existing line | 2 | 2 | 1 |
| Move between two items | 1 | 1 | 1 |
| Drag him back by hand | 0 | 1* | 2 |
| Swap within one formation | 2 | 2 | 1 |
| Re-time meeting and add one man | 2 | 2 | 1 |
| Four boxes signed | 0 additional | 4 | 1 |
| Change and its unseen Undo | 0 | 0 | 0 |
| You later change the same start time | 1† | 0 | 1 |

\* Assuming the same man's return is counted under the same move. Counting each destination gives 2. The sketch needs to settle this.

† Assuming your final time differs from the published time.

I checked the existing grouping separately. It gives **two groups** both for one move between items and for adding a programme line then filling it in. Both A choices need explicit handling.

## 4. Building it

My estimate is **3–5 working days for A by detail**, including focused checks, against 1–2 for basic A by thing. Fixing the shared recording gaps adds work. Risk is medium to high, especially around Undo and your own edits.

No saved copy of the day is needed. Some newly written history lines need better identification. A single pass over 2,000 lines should be inexpensive. The supplied 0.13 ms desktop measurement is encouraging, but phone speed remains unverified.

## 5. Which rulings bend?

- **D118, D170, D3461, D3462, D3466, D4048:** a manual return to the previous state still counts. This includes adding then removing a row.
- **D3955 and D4049:** rule 5 is unsafe wherever two different details share an address. Apply it only where the exact detail is certain. Preserve the place a man left.
- **D3957:** four unseen signatures followed by publication could read 5 instead of 1. Publication needs an explicit rule.
- **D109 and D736:** A by thing additionally loses the separate counts for swaps and meeting membership changes.

I checked the source and exercised the existing grouping, Undo and bookmark calculations in memory. This was a read-only design review, without a browser walk or phone timing.

**Rulings:** none this session.