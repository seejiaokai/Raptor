# The list of changes keeps the lines being read: the plan ([CHANGES-LIST-JUMPS], chat 669, 30 Dec 26)

**For:** the changes window (`src/ui/ChangesWindow.tsx`), on Edit Schedule, View-only Sched and the Scheduler Board. Built by a fresh Opus from the chat's order. **Said plainly:** this plan was written after the build, which came out larger than the order expected (about 75 lines); the build is held against it all the same. Risk: low (one window, nothing saved, nobody's rights). Tier: WALK, the walk first, then the read (D4692).

Files it changes: raptor-port/src/ui/ChangesWindow.tsx, raptor-port/src/ui/scheduler/20-changes-quals.css

## What a person meets today
The list open and scrolled a little; someone is put on a line that already has an entry in it: the list jumps to its top and the lines being read are gone. The entry goes to the top as the newest, and the browser's own scroll anchoring follows it there.

## What a person gets
1. The list redrawn under a reader keeps the first line in sight where it stood, if that line is still there and its item did not itself move to another place in the list; else the next such line. Where only the item that moved is in sight, that one is held.
2. At the very top the newest shows, as now; nudged from it by less than a line's words (12 px) counts as the top.
3. Another day, tab, view or grouping starts at its top, as now. After the phone's slim bar the same list stands as far down as it was scrolled, as now; the lines a change behind the bar brought in above it are not made up for (filed).
4. A heading pressed to fold or open its item stays under the pointer.
5. "To go out" does the same: the first line in sight that did not itself change stays. (Until 30 Dec, 09:10, this plan left its scroll as it was; pressed, every change pushed the lines being read down by one line, 47 px, on the live app too. A fresh Opus's scenario found it before the walk.)
6. The window dragged narrower, wider, taller or shorter by its corner, the browser's own window sized, a phone turned: the first line in sight stays where it stood in the list, as on the live app.
7. Groups are open until folded, newest first, one change one line, a header and a line a change for more (D345); the window stays open at a press on a line (D167); Escape as now (D2112). None of it changes. Nothing new is on screen, so nothing is drawn first (D1625).

## The build (its deciding part designed anew by a fresh Fable, 30 Dec, 09:40, after one of its own tests failed on GitHub, D4340)
- The browser's own holding stays on, always, as on the live app; a redraw corrects only what is left over once the browser is done. (The first build switched it off: dragged narrower and wider, the window lost the line being read, the first walk's find. Designed again by a fresh Opus and a fresh Astra, blind to each other, D4597, both the same way.) Places are measured from the list's own top, since a phone turned moves the list itself. Within 12 px of the top the scroll goes back to what it was; with no line known, the browser's own place is left (since his word of 30 Dec, below).
- `ListBox`, a small class in place of `useListPlace`: it draws the box, reads where the lines in sight stand just before the page is changed (`getSnapshotBeforeUpdate`: the last redraw's places would be stale, the window having been scrolled or resized since), and scrolls by as much as the held line moved, writing nothing where nothing moved.
- How far the list is scrolled is asked of the box itself, never of a copy a scroll event writes: the browser sends that event with its next picture, and a change drawn before it held nothing (pressed in both engines). The copy, its handler and its effects are gone. `ListBox` stays through the phone's slim bar, drawing nothing there, and keeps the list's name and depth from the moment before the bar takes the box away.
- "To go out" is one string written anew at each change, no element of it surviving: its lines are known by their words (`waiting`), so a line that changed is another line and the next one holds; lines of the same words are counted from the foot, a new one coming in on top.
- A group has moved if its newest change is another now (`data-last`) and it passed one that stayed. A line with less than 12 px in sight shows none of its words and is not held.
- Left as they are, another chat's branch changes them: the import from `./changesmodel`, `EntryLine`'s `who`, `anyDots`, the `cw-ghname` heading, `changesmodel.ts`, `changesjump.ts`, `pendlist.ts`.

- **Added on his word (30 Dec 26, about 20:35, as a fresh Fable's review has it), the three together:** the week's "To go out" knows its day buttons by their date; a change is known by its oldest history number (`data-cwline`), alone or under a heading, on Item and on Who, and it is its words that stay where they stood; with no line known nothing is moved, the third without the second bringing the first jump back.

## Tests, each seen failing on the app as it was, or shown to bite by breaking the build
`e2e/changes-list-place.spec.ts`, in Chromium at a computer's size and in WebKit at a phone's: a line already listed, scrolled 60 and 150; its Undo and Redo; a line not listed yet; the line being read the one changed; at the very top; "Who"; fold and open; the window made taller between two changes; another day and back; "To go out": one more waiting, another man on a row waiting already, its Undo and its Redo, and at the very top. A change in the very moment after a scroll; the list nudged 5 px; Hide in the very moment after a scroll, a change behind the bar, Show, close and open.

`e2e/changes-list-resize.spec.ts`, 11 tests, Chromium and WebKit: the corner dragged by steps and in one drag; the browser's window; a change between two sizings and in the middle of a drag; a wrap and a change in one moment; a redraw that moves nothing writes nothing; back at the top; a phone turned twice.

## Not in it
"To go out": a line opened by its "▸" closes at the next change, as before (older; filed).
