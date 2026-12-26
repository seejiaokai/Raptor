## For him

"N new" does not pass your rule. The walkers' two hidden changes are both rare, and one of them is not a fault at all. But the fourth find is an everyday one, and I found the same hole a second way myself.

What happens: Saber adds an In-time line to a wave and presses Auto sort (or Sort all), which moves her line up. Hunter then takes her line off. Saber is told nothing. The same when she changes a time and sorts, and Hunter puts the time and the order back: nothing. Adding a line, sorting and removing a line are all ordinary presses, with no unusual typing.

The cause is in the last redesign itself, not in one slip, so another patch is another gamble: my own small trial mend for the first find cured six hidden cases and broke six checks that used to pass.

What I would do:
1. Have the host press the Auto sort case once on the real app (about 10 minutes). So far it is shown in tests only.
2. If it reads nothing there too: by your own rule, no more fixes. Take "N new" out until the database step and release the rest of the day count. You see a drawing of what stands in its place first.

## For the host

**Find 4, the sort**
- **(a) EVERYDAY.** No unusual typing: "+ In-time" puts its line last with the wave's earliest time, so Auto sort or Sort all moves it by design; a colleague taking that line off, or putting a time back, is ordinary work. Strongest reason against: three things must coincide. The sort must really move a line, someone else must undo exactly her change, and the box must end word for word as it first stood (he takes off another line, or changes hers: 1). Perhaps monthly, and "All changes" lists it.
- **(b) One hole by place, more by cause.** Only the In-time box is reordered with no line carrying its new text, by the wave's Auto sort and Sort all. Typing, "+", x and drag each write one; Traffic has no sorter; rows, flying lines and waves carry ids. The cause is the redesign's rule (`changesTo`): a line counts only if its text links to what the day shows, else the count falls back to the box's oldest text. Plan switches, the Original loaded, templates and next week also rewrite without such lines; they write one day line and read too high (d, e, f): read, not run.
- **(c)** Press it on the app once. If it reads nothing: D4580, number out, rest released, its place drawn first (D1625). A cure means saving the box's text at each sort, or dropping the link: a third redesign.
- Proof: `src/ui/zz-fable-sort.test.tsx` in my copy, 11 pass. Add, sort, his x: 0 (Auto sort, Sort all, the button, his add marked by her). Her own sort wipes a "1 new". New: she changes a time and sorts, he puts time and order back: 0. Controls: 1.

**1.** Both RARE. Find 1 needs a typed " / " inside one line and a cut or join exactly there over two saves; cost: she is not told the lines were re-cut, which can change whose clock a line gives. Find 2: nobody re-dates a rejected meeting in ordinary work.

**2.** Leave it. A reader-only mend, nothing saved changed (`changesmodel.ts` in my copy, marked zz-fable): `zz-fable-recut.test.tsx` 21 pass, six hidden orders 0 → 1, three of them met by me. But 6 standing tests then fail (2 in `draft-count-fresh`, 4 in `new-to-you.kinds`: cut and joined back by hand reads 1). An exact mend must save the lines apart.

**3.** 0 is right. D4195: "New should only show things that are similar to what pending is tracking"; pending reads 0 there.

**4.** None hides. a: D4190, ruled, not built. b, c: a person added counts apart from the meeting's own details once her save settles its arrival; the clock counts a meeting once a week, so 2 against 1. d, e, f: switch and Original lines never cancel; e credits Plan A's change by the same text link as find 4. That link is the deeper fault.

**5.** Does not pass. About 85% sure the sort case reads the same on the app; about 80% that it is everyday by his words.

**Not checked:** nothing pressed on the app; plan, Original and template orders read only; stores order, extras, phone; the other reader's tests read, not run. Thinking: high.

FIND 1 | TODAY | Saber, then Hunter ; Scheduler Board, a wave's In-time box ; Saber types a line with an earlier time under another, presses the wave's Auto sort (or Sort all); Hunter presses that line's x | D3466: breaks it
FIND 2 | TODAY | Saber, then Hunter ; same box ; Saber changes a line's time, presses Auto sort; Hunter types the time back and puts the line back in its place (tested through the typed box, not the drag) | D3466: breaks it
FIND 3 | TODAY | Saber, Hunter, Saber ; same box ; as FIND 2 without his reorder (reads 1); Saber presses Auto sort: the 1 goes
FIND 4 | TODAY | Saber, then Hunter ; same box ; Saber leaves one line "A / B", marks seen; Hunter shortens it to "A", presses "+ In-time", types "B" (or joins two lines the same way)
FIND 5 | TODAY | Saber, then Hunter ; same box ; one line "A / B" marked; Hunter cuts it with Shift+Enter at the slash, changes the second line, changes it back
FIND 6 | TODAY | Saber, then Hunter ; same box ; one line "A, B" marked; Hunter makes the comma " / ", then cuts there with Shift+Enter
FIND 7 | TODAY | Saber, then Hunter ; same box ; one line "A / B" marked; Hunter presses "+ In-time", cuts the first line with Shift+Enter, takes the added line off
FIND 8 | TODAY | Hunter, then Saber ; Inputs and Thursday's list ; Hunter moves a meeting to Friday and puts its title back; Saber marks Thursday alone: Friday stays 1 | D4190: ruled, not built
HIS TO DECIDE: whether "N new" comes out now, once the Auto sort case is pressed on the app and reads nothing.
