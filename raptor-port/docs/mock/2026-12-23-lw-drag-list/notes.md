# Notes: the drag window with no list (drawn 23 Dec 26; not built, nothing committed or published)

Page `index.html`, pictures `img/` (`-clean` copies carry no yellow line), scripts `src/`: `data.mjs` his 20 leaves, `stage20.mjs` places them, `fix16.mjs` puts Ghost's 16 Dec right, `facts.mjs` presses today's app, `draw.mjs` draws the window, `after.mjs` draws the note and the grid after a decision, `build.mjs` builds the page, `look.mjs` checks it. `go.sh <script>` runs one. The last page is `../drag-mock/`, unchanged.

## The design in ten lines
1. No list. One line under the title counts the picked LEAVES by state: "20 leaves: 12 pending, 8 approved. Refuse skips approved leave." Same for one person and for several. It sits above the refused-bid lines and the manning line; the window stands on the foot of the screen, so no button moves.
2. Approve and Refuse take the pending ones only. Move and Delete take everything. Each button carries its number. A count is of leaves, one line on Approvals = one, never days.
3. With nothing pending, Refuse means the approved ones and Approve means the refused ones, and each asks first. Nothing it could take: dim, in its place, no number.
4. Any question is the app's own amber note just above the four buttons, and the pressed button reads "… sure?", as Delete does today. The button grows upwards; the other three keep their size and every foot stays put.
5. Delete's question counts leaves, says how many are approved, and names every award: "Delete 20 leaves for 6 people, 8 of them approved? Tap Delete again."
6. The dragged days keep the cyan mark while the window is open, and a leave of several days stays ONE bar under it, so the boxes on the grid add up to the count.
7. After Approve or Refuse the window closes. A note shows only if a picked leave was skipped: "12 refused. 8 approved leaves stay." It is Approvals' own note, with its Undo.
8. One leave, wholly inside: no line, no numbers. A leave longer than the drag: a grey line names it, "The LL runs 7–11 Dec. Only 9–11 Dec changes." Two or more such: "2 leaves run longer. Only the days picked change." (not drawn).
9. An OIL award counts in Delete only and gets a grey line. So does what the window cannot change ("The OML stays.").
10. Refused leaves: up to three keep their "Placed … Refused …" lines; four or more are only the number, and the amber note becomes "Placing leave replaces 12 refused leaves and their remarks." (Question 2.)

## Where I left the brief, and why
- **"6 people" is not in the line.** The title just above already says "6 people", or names two or three. Without it, one person and several read the same.
- **"Approved leave stays." became "Refuse skips approved leave."** With "Delete 20" in the same window the first is untrue: Delete and Move take approved leave. With pending and refused: "Approve skips refused leave." With all three: "Approve and Refuse take pending only."
- **The note shows only when something stayed.** D850: no passing note where the screen already shows it. So the second press in step 3 has none. If the changed days are off the screen, D850 would call for one: the builder's to add.
- **The note is Approvals' (words left, Undo right), not the plain toast.** Same act, same note. It is on round 15's branch, not on `main`. The look rulings D1668 and D1669 are for "Blocked:" refusals; this is not one.
- **Delete's number includes the award** (3, where Move says 2), because Delete takes three things; the grey line says so.

## Rulings it would change (each needs his word)
- **D1339, D1341 (and D3249 for a file):** typed words go on every day dragged, whatever is pressed. Now, on Approve or Refuse, only onto the leaves that press changed. Closing, Move, Delete and placing leave: unchanged. Question 1.
- **D4120, D4116 (as built in round 15):** one line a refused leave and each named in the amber note. Now only up to three. Question 2.
- **D2926, D2965 (drawing d17, d18):** the line and the numbers are new parts. Order, columns and sizes stay (D487).
- **D260, D4272:** kept. The words of Delete's question count leaves instead of days; awards are still named, still above the buttons, still half a second.
- **D1359's build note:** today a day the drag selects loses the joined bar on purpose (`td:not(.selcell)`). Line 6 needs the opposite while the window is open.
- Not changed: D1347 and D1362 (the grey remark lines stay, since there is no list to take them in), D4113, D4114, D4119, D1461, D3021, D3028.
- The "three" in line 10 is my figure, not his.
- Told to him as a fact, not asked: Refuse over an approved and a pending day no longer takes both.

## Rejected, and why
- **The list, short or folded ("Show 20")**: his answer.
- **Small dashed and solid boxes in the line as a key**: decoration once known; the page says it in words.
- **Pending in amber in the line**: he had amber taken out of a title line before (lesson 39).
- **Approve dim whenever nothing is pending**: today a refused leave can be approved from this window; dim would take that away in silence. It asks instead.
- **The whole leave changes when only part is dragged**: today only the dragged days do, and the drag says which days.
- **A note after every decision**: D850.

## What the builder must know
- **Pressed on this build (`raw/facts.txt`).** Over the 20: Refuse took 19, 7 of the 8 approved (it spared only the CCL sharing 16 Dec with a pending half), saying "35 decided. 37 skipped (no bid, or filed on the Inputs page)." Approve took the 12: "17 decided. 18 already approved. 37 skipped". Those are DAYS, and both notes go. Delete asked "Delete 12 days for 6 people?".
- So the decide must go by leave and state, not by day (`setBidStates`): on one press only pending; with none, approved for Refuse and refused for Approve, both halves of a day in the same press.
- Move and Delete already take refused leaves as well (Move said "36 entries", which is days).
- A longer leave is already cut: Refuse on 9–14 Dec left 7 and 8 Dec approved; approving part of a pending one left the rest pending.
- **With 12 refused leaves today's window has 12 lines and an 8-line amber note.** On a phone it fills the screen and hides the days. In the approved row order the four buttons fall below its foot.
- **The dragged block must be in view above the window on a phone.** Today the app scrolls it there for one person only (`nPeople !== 1` returns). I scrolled it by hand. A block too tall to fit keeps its first rows in view; the grid behind scrolls.
- The cyan mark today goes as the finger lifts (found last time, `../drag-mock/src/mark.mjs`).
- **"Approve 12" on a phone** has 3.6 px each side, after closing the letters up a little (0.01 em) and the gap after the tick. If wider letters leave under 3 px, the tick goes, never the number. Three digits not tried.
- If the rules stop some of them ("He posted out on 1 Mar"), the window stays open with the reason, as today, and the numbers are read again. A new count that differs takes back a waiting "sure?".
- **Question 1's harm was met by accident:** in the last page's stage, "House move" typed for Ghost's afternoon LL on 16 Dec had also gone onto the approved morning CCL. For these pictures both were deleted and placed again, and the LL alone given its remark in the one-day window.
- The number in the note is what really changed, never what the button said.
- Courses, overseas duty, Attach, Other and Inputs-page leave: not counted, on the "stays" line. A member's drag has no Approve or Refuse; his line and numbers are not drawn.
- Seen in passing, not part of this: on a desktop the round 15 build CENTRES the refused lines and the grey remark lines in the window (`.bidsheet-row`'s centring wins over the column); I drew them at the left. On a phone "6 people" and its dates break over two lines. A lone "Cutter" stands over the calm manning line.
- New words, not yet read by a fresh reader: every line in quotes in lines 1, 5, 7, 8, 9 and 10 above, "Refuse 8 approved leaves? Tap Refuse again.", "Refuse this approved leave? Tap Refuse again."

## Not checked
- His iPhone. The phone pictures are Chromium at 402 x 874; the "wider letters" case is spacing added, not his font.
- Nothing drawn was pressed: the second press, the half second and the note's Undo are described, not run. "Approve 12" asking first is in words only.
- A fresh reader has not seen the page (D4337), and its pictures were checked by me alone.
- The narrow desktop (1024), a member's window, two squadrons, a damaged week, more than six people, "Blocked:" or a below-zero question together with the new line.
- The rulings were read from chat 530's folder, not from `main`.
- How often each case happens is my judgement.

## How it was drawn
Served: the build in the questions copy (`agent-a76dc86f16a79e98f`, `index-CGawyjP0.js`), as last time, clock held at Fri 27 Nov 26, 12:46, Saber (admin) signed in, on a port the app's own launcher books. The 20 leaves were placed through the real drag window and read back. Every window starts from a real drag; every leave named was matched to the grid, and the grid held no other. The 12 and then the 8 were really refused on the app, one drag each, so the grids after are real; the note on them is drawn. Desktop is 1280 x 800 so the names stand near the days.
Drawn by hand: the line, the numbers, the held cyan, the questions, the note, the row order of D2965. Real app: `s2-appr`, `s3-done`, `s6-after`, `q1-a`, `q1-b` (its remark was really typed over that leave to show choice B). `ok-tap` is his approved drawing r11 with the last page's yellow line; `old-list` is the last page's own picture, unmarked; its label is "Last page's drawing", a fourth label, since none of the three asked for was true of it.

## After the fresh review (23 Dec 26)
- The page now marks each departure from what he said yes to with "Changed" (steps 1, 2, 3). All four are kept.
- The step beside the old list is gone: he had already ruled the list out. So the page has seven steps, and `old-list-phone` and `s4-three-clean-phone` are no longer used.
- Question 1 now says A also changes his answer of 4 Dec on a file (D3249); question 2 that A also changes the amber note (D4116).
- `q2-b` and `s7-mixed` were redrawn with "Placed by Saber", "Refused by Saber" (D2927, built with the new day window). `q1-a` and `q1-b` are the real app and keep today's words.
- Open: "Approve 12" over 12 pending and 8 approved. All 20 end approved. This page's reading is no note, since nothing was left different; the page does not say so.
- Open: one approved leave asks before "Refuse" when dragged, but not when tapped. The page says so in step 5.
- The page and pictures as they were before the review: `raw/before-review/`.

# The third page (23 Dec 26, later): the asking button, and the corrections

This folder is a copy of `../drag-mock2/` with the asking button redrawn (question 3) and a second reviewer's word corrections. Where this part differs from the text above, this part wins.

His words: "The button can stay same size? Can u design something nicer".

## The asking button
- **A, recommended.** The button keeps its box. It fills with the app's own amber (`--adv` #E5A83B, words #1d1405, as `.appr-all.armed`), its edge solid in the same amber (Delete's dashes go while it asks). Its own words with a question mark: "Refuse 8?", "Delete 20?", and "Delete?" where there is no number. The icon stays if at least 3 px is left each side; otherwise it goes, by the row's own rule.
- The question above keeps its words, its left edge and its plain amber. Under it a thin amber line (60 %) dips over the button that asked. The line is drawn, not a character, and takes no press.
- The other three go to 75 % while it asks (a button that cannot be pressed is 42 %). Meant to stay pressable. A press on another one, a close or a change of count should take the question back.
- Motion: fill and word colour only, 150 ms, easing out; none with reduced motion. No glow, no size change.
- Not red: solid red is a leave already refused (D2881), and D332 keeps Delete off red.
- **B.** The four give their place to two halves, "Yes, refuse 8" and "Keep", 32 high, the "Yes" half always over the button pressed. Its catch: three actions gone until answered, and "Keep" changes sides. "Yes" also needs the half second, since a double press lands on it.
- Rejected: solid red (reads as done); an amber edge with no fill (too quiet beside the coloured rows); smaller letters for "Delete — sure?" (no room for an iPhone's letters); a bar that empties while waiting (nothing times out).
- Rulings: A and B both change D1395's C (two lines). D1387, D4272, D487 and D260 are kept. It would go to every `DeleteChip` that asks. The Events list's cross keeps its own red (D1515) and "Really delete?" on a counter its red (D673): neither is in this question.

## Measured (left, top, width x height in px, on the pages as drawn)
| | At rest | Asking, A | Two lines |
|---|---|---|---|
| Phone, Refuse | 114.5, 779, 83.5 x 32 | 114.5, 779, 83.5 x 32 | 42.4 high (drawn) |
| Phone, Delete | 293.5, 779, 83.5 x 32 | 293.5, 779, 83.5 x 32 | 44.75 high (real app: 32 before, 44.75 after) |
| Desktop, Refuse | 508, 705, 129 x 32 | 508, 705, 129 x 32 | 44.75 high (drawn) |
| Desktop, Delete | 778, 705, 129 x 32 | 778, 705, 129 x 32 | 44.75 high (drawn) |

- The other three buttons did not move or change either, and the window's foot moved 0. Only its top rises, to make room for the question: 32 px on both sizes. B: same top and height, each half 173 wide on a phone and 264 on a desktop; its question lifts the window 23 px.
- Room each side of the words on a phone, then with the letters exactly a seventh wider: "Refuse 8?" with its cross 9.5, then 6.1. "Delete 20?" 9.1, then 4.7. Desktop: 25 and 31.4, then 21.1 and 26.9.
- With wider letters the question over "Delete 20" takes two lines on a phone: the window rises 16 px more and the buttons stay.
- Worked out from those widths, not drawn: "Approve 12?" on a phone has about 1 px each side with its tick, so the tick goes; it then has about 10 (5 with letters a seventh wider). "Refuse 12?" has about 6, and drops its cross with wider letters.
- In the real window today "Approve" and "Refuse" grow with "Delete"; "Move" does not.

## The corrections put in
- The second reviewer's points 2 to 8 (`../held/fable-questions.md`).
- **"Refuse" asks only when it would take two or more approved leaves**, dragged or tapped. One approved leave never asks. This replaces line 3 of "The design in ten lines" for a single leave, and closes the open point about drag and tap. Step 5's picture now shows that leave at rest.
- My reading, for the chat to settle: "Approve" over refused leave follows the same count (one never asks, two or more ask). The page only shows 12.
- `q2-three`: exactly three refused leaves on a phone, of Ghost, Grit and Hex (7 to 11 Dec), beside one approved. Three lines of two rows, an amber note of three rows, all four buttons in view. The note's words are the app's own.
- The yellow mark on an asking picture now goes round the question and the row together, so it does not sit on the amber.

## For the builder, added
- **Files and the "till" tick (question 1, A).** The tick follows the same rule as the remark and the file: only the leaves the button changed. The 20-file check counts only those too. Today `keep` checks every dragged leave, so one skipped leave already at 20 refuses the whole press.
- **Joins.** With a typed remark, an approved leave no longer joins an approved neighbour of the same kind, because `doorApprove` joins only equal remarks and files. Two bars show.
- **Blocked presses.** After a blocked press, closing still writes the remark on every leave (D4240), so a reason for refusing can land on approved leave. Which rule wins must be said before building.

## Not checked on this page
- His iPhone: the phone is Chromium at 402 x 874, and the wider letters are worked out. The fade, the half second and "the other three still work" are described, not run. "Delete?" in the day window, the day's list and the closed note is not drawn.
- What the corrections say about the app's code is the reviewer's reading. I did not run it.
- Scripts: `asking.mjs` presses "Delete" on the real app (`q3-real`) and stacks before and after (`q3-same`). Logs: `raw/draw3.txt`, `raw/draw3b.txt`, `raw/asking.txt`, `raw/look.txt`.
