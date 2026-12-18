---
target: the file window G, as drawn
total_score: 25
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
timestamp: 2026-12-03T16-00-56Z
slug: raptor-port-src-ui-docviewer-tsx
---
Method: dual-agent (A: fresh Opus design review · B: fresh Sonnet, detector CLI + in-browser detector)

Target: the proposed file window "G" (the document viewer, src/ui/DocViewer.tsx), as drawn step by step on the real app in docs/mock/2026-12-02-documents-everywhere/img-flow/ (round 20 of the questions page). G is a drawing, not built.

## Design Health Score

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | After Remove inside an input's own window the button reads "2" with no sign the change is not kept until Save |
| 2 | Match with the real world | 3 | Plain squadron words; "Remove" beside "Edit input" does not say what it removes |
| 3 | User control and freedom | 2 | Remove from a list is kept at once; whether the top bar's Undo brings a file back is unchecked |
| 4 | Consistency and standards | 2 | Two feet that look the same keep changes two different ways (own window vs Leave War window / list); the line under the title changes shape by place |
| 5 | Error prevention | 2 | The big Next skips an input's files 2 and 3 without a word |
| 6 | Recognition over recall | 3 | Labelled buttons; but whether a Save sits behind the window must be remembered |
| 7 | Flexibility and efficiency | 2 | No keyboard set written down; on Approvals the letter is read where it cannot be approved |
| 8 | Aesthetic and minimalist | 3 | Phone foot tidy; desktop foot lopsided (Next 36px from Edit input, 222px of air left of Previous) |
| 9 | Error recovery | 2 | "No file left" and a too-big file not drawn; a removal leaves no trace of what went |
| 10 | Help and documentation | 3 | Needs no help text, rightly; nothing explains the two ways of keeping a change |
| | Total | 25/40 | Acceptable: a sound idea with gaps in its states |

## Design specificity
Authored for this app: the person's puck, the coloured code box and "1–3 Dec · 3 days" in the title; the app's own foot buttons; danger on the left, constructive on the right as in the input's window. The generic part is inherited: two pagers stacked one above the other that do not look related — the small fixed-width "‹ 1 of 3 ›" mid-window and the large "‹ Previous · Input 7 of 9 · Next ›" at the foot.

Detector: CLI scan of DocViewer.tsx clean (0). In the running app, the in-browser detector found one hit inside the window at both sizes: tiny text, 11px, on the "Placed by …" line (a part G keeps). Nothing on the foot, arrows, shade or ✕; the G foot is a drawing and could not be scanned. Page-wide counts behind the window are out of scope; the "cyan on dark" family is a false positive (the app's deliberate palette).

## Strengths
1. Remove left, ＋ Add right, as Delete and Save in the input's window: a habit tap at the bottom right never removes a file.
2. Previous / Next on a fixed bottom row on a phone, three equal columns, the count centred.
3. Edit input returns to the file window on the same input; "a Save in sight decides" reuses how the app already keeps changes.

## Priority issues
[P1] Next still moves: the window changes height. The window is centred on the screen (its shade centres it); the "‹ 1 of 3 ›" row shows only with two or more files and the "Placed by" line only in some places, so the window's height and its foot move between inputs and after a removal (phone: Dash 715 tall before the removal, 640 after; Next moves about 37 points). Verified by the host from the stylesheet and the picture heights. Fix: hold the window at one height for the whole visit (the file area takes the slack), or always keep the file-pager row (greyed at "1 of 1"). Command: harden.

[P1] Two "next" controls, the loud one skipping files. On Cutter's 3-file leave, Next goes to Dash; files 2 and 3 were never seen. The approval letter may be file 2. Fix: name both levels alike — "File 1 of 3" over the file, "Input 7 of 9" at the foot, in one type — or let Next walk every file of every input. Command: clarify.

[P2] The line under the title has four shapes and loses the file name with one file (today's rule, kept by his "unchanged" answer: the name shows only when an entry holds several). "Placed by" shows on some places and not on the Inputs list (not confirmed: the drawing filed its leaves by a shortcut that may not stamp who placed them — possibly demo data only). Fix: one line everywhere, remark · file name; "Placed by" always as a quieter second line, or never. Command: polish.

[P2] One foot, two ways of keeping a change, the cue hidden. From an input's own window Remove waits for Save; from a list or the Leave War window it is kept at once and asks first. Fix (a product choice for him): files kept the moment they are added or removed everywhere, Remove always asks — one rule. Command: clarify.

[P2] On Approvals the letter is read where it cannot be approved: the look-only window's upper row is empty. Fix: on Approvals only, Refuse (left) and Approve (right) in that row, Approve stepping to the next input (Fable raised the same question earlier). Command: adapt.

## Persona red flags
Scheduler at a desk checking 20 letters: Next makes him miss second and third files; on Approvals he opens, closes and approves 20 times, holding each verdict in mind; on a desktop Next sits beside Edit input among five buttons.
Member on an iPhone fixing his own file: My leave's paperclip is faint and jammed against the date; Remove asks first on the Leave War but not on the Inputs page; after a swap nothing confirms which file went; the ✕ is a reach to the top corner.
Keyboard / screen reader: focus after Next greys on the last input, after Remove empties an input, and the Remove question's first focus (the safe answer) are not specified.

## Minor observations
- Desktop: Edit input at the right, on a phone in the middle; the phone's two rows on a desktop too would fix this and the lopsided foot.
- "Remove" does not name the file; "Remove this file?" does not either — "Remove Leave form dash.jpg?" would.
- "＋ Add" sits a few pixels lower than its neighbours on a phone.
- "3 Dec 26, 23:40" prints the year.
- "Placed by Ranger" in the file window, "Placed Ranger" in the Leave War window.
- Approvals desktop: the file's frame loses its bottom edge under the foot.
- Lists' paperclips: no number on the Inputs list and My leave (his ruling adds it; today's lists drawn).
- Not drawn: 375 width, the "no file left" state, the Remove question on a desktop.
- The "Placed by" line is 11px (detector).

## Questions to consider
1. If Next is where the thumb lives, should it walk every file of every input (Cutter 1/3, 2/3, 3/3, then Dash), the top arrows only for going back?
2. A leave's file is the proof it was approved: should a member remove it after approval with no line in the change history?
3. On Approvals, is this a file viewer, or the approving screen?
