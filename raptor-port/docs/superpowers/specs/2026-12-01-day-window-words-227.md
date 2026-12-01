# Fresh Fable review of three amber lines (chat 227, D2441)

Read only; no repo file changed. Checked against the full rows D3037, D3035, D2992, D2932, D3025, D3030, the Leave War page's lines for the day window, the two earlier Fable reviews (`2026-12-01-day-window-combinations-words.md`, `...-readings.md`), the questions page source, and the app's own below-zero words (`raptor-port/src/leavewar/ui/belowzero.ts`).

## Line 1: KEEP

"Changes this course to LL, removes its remarks and takes Cutter to −0.5 LVE. Tap LL again to go ahead."

- Same shape as the line the earlier Fable approved for three things at once ("Changes this LL to CCL, sends it back to pending and takes Ranger to −0.5 CCL.").
- The balance is right: the app names it LVE for both LL and OL (`belowzero.ts`, `balanceLabel`).
- Variant, course with no remarks: "Changes this course to LL and takes Cutter to −0.5 LVE. Tap LL again to go ahead." The line should not promise to remove remarks that are not there.
- "Document" here: not checked to the end. The Leave War page says a course filed there "ask[s] for no document" (D1318), and the earlier approved lines say only "removes its remarks" for a course. But the Inputs page's rules list a "document" among what a member keeps on a course (D1388, D1398). If a course filed on the Inputs page can carry a Document, the line for that course must read: "Changes this course to LL, removes its remarks and Document, and takes Cutter to −0.5 LVE. Tap LL again to go ahead." The host should check which is true before the build.

## Line 2: KEEP as the "nothing to lose" form; three more forms are needed

"Changes this LL to CCL and takes Cutter to −0.5 CCL. Tap CCL again to go ahead." is right only when the LL has no remark and no Document. By D3037 a change of kind removes both, and the line must say so when there is one.

- Nothing to lose: the line as drafted.
- A remark only: "Changes this LL to CCL, removes its remarks and takes Cutter to −0.5 CCL. Tap CCL again to go ahead."
- A Document only: "Changes this LL to CCL, removes its Document and takes Cutter to −0.5 CCL. Tap CCL again to go ahead."
- Both: "Changes this LL to CCL, removes its remarks and Document, and takes Cutter to −0.5 CCL. Tap CCL again to go ahead." The comma before the last "and" stops "Document and takes" running together. About 115 characters: measure it on the phone.
- Something to lose, balance staying above zero: "Changes this LL to CCL and removes its remarks and Document. Tap CCL again to go ahead." (the shape already approved for LL to a course).

Reason, in plain words: without these, an admin could change Cutter's LL to CCL and lose his remark and his uploaded approval with no warning, which is the very thing D3037 says must be warned.

The balance named (CCL, its own balance) is right, and the correction on the page is right that LL to OL can never show a below-zero part.

## Line 3: KEEP

"Replaces Cutter’s AM LL and PM OL with a whole-day CCL and removes their remarks and Documents. Tap CCL again to go ahead."

- These are the words he chose (Q27 B, quoted in D3035's row), and they follow the approved "Replaces … with …" shape.
- One small untruth in this exact example: only the PM OL has a Document, so "Documents" promises more than is there. The honest form for the example is "…and removes their remarks and Document." Rule for the build: name only what exists, with "remarks" or "Document(s)" dropped when neither leave has one, and the whole clause dropped (back to "Replaces Cutter’s AM LL and PM OL with a whole-day CCL.") when there is nothing to lose. Since he approved the words himself, the change from "Documents" to "Document" is his to see in the build's drawing, not a silent edit.
- If the whole-day CCL also takes him below zero: "Replaces Cutter’s AM LL and PM OL with a whole-day CCL, removes their remarks and Documents, and takes Cutter to −1 CCL. Tap CCL again to go ahead." That is long (about 135 characters): measure it on the phone.

## For the host

- One open point of fact: whether a course can carry a Document (line 1 above).
- One rule to settle once for all these lines: the clause names only what the entry really has. I recommend it; the earlier approved lines ("removes its remarks and Document") did not say either way.
- The questions page still shows the older caption under the "leave added over a leave" drawing, "the new one keeps the old one's remarks". D3037 replaced that; the caption and its line ("Replaces Cutter’s AM LL with a whole-day LL.") need "and removes its remarks" where there is something to lose.
