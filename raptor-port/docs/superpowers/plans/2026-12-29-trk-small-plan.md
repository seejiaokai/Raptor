# Two small Tracker fixes: one tick is a full backup, and a deleted man leaves a chart with no events (29 Dec 26, chat 646)

[TRK-EXPORT-NOT-FULL] (his D4670) and [TRK-GONE-EMPTY-CHART] (his D4591). Pull request 1102, branch `claude/trk-small-646`. Built in the night of 29 Dec 26 on his "Go"; written down whole here once the readers' finds had been cured, since the branch then held more than 40 lines of code.

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/components/Modals.jsx, raptor-port/scripts/find-your-way/routes.mjs, raptor-port/scripts/handpass/trk-1102-route.mjs

## The faults, as a person meets them
1. Tracker, File → Export says "Tick both for a full backup". With both ticked the file held only the chart on screen: a person who did not read the closing message kept a backup that lost the others.
2. Admin → Users deletes a man who stands on a new chart with no events yet. He had nothing to do there, so he counted as finished and stayed on it for good, with every event drawn later to do.

## The rules that bind
- D4670: ticking "Students & courses" also ticks every syllabus, each can still be unticked by hand; unticking it puts the list back as it was before that tick, unless the list was changed by hand in between; the window opens as before; no words change.
- D3349, D3613: leaving a window asks "Discard what you typed?" when two or more things were changed by the person; what the app fills in is not his change, and a thing put back as it was does not count.
- D4591: Delete keeps a man's past and takes him out of everything current or coming; on a chart with no events he finished nothing, so he leaves it. D981, D299: he stays on a course only where all his events there were done when the Tracker first found him deleted. D4592: an archived man stays. D132, D124: an import that empties a chart leaves its marks stored; an event deleted by hand takes its marks with it.

## The design
**Export, `core.js`.** One more value beside the ticks, `copyFill`: null, or what the list was before the tick and whether the list was changed since. The tick keeps the old list and ticks every syllabus; the untick gives the old list back if nothing was changed since; a press on the list (a box, All, None) that alters a tick marks it changed; opening or closing the window forgets it. "Changed by hand in between" is read as any press after the tick that altered a tick, even if a later one put it back; All with every box ticked already alters none, so his list still comes back.
`copyListForCount()` gives `Modals.jsx` the list the closing question counts: the list from before the tick while nothing was changed, or while every syllabus stands ticked as the tick made it; otherwise the list as it stands.
**The deleted man, `core.js` `leaveRunningCoursesNow`.** A chart with no events, as saved, no longer counts as finished: he leaves that chart. It is not an event to do either, so it takes him off no other chart of the course. One exception: a mark of his, done or N.A., still stored on that chart keeps him, for an import can put an empty copy in the place of a chart he had finished, and he must be on it when the full one comes back.
An open fault, not cured here, [TRK-GONE-EMPTIED-PART]: a man who had done only some events before an import emptied the chart stays when he is deleted, and so does one marked done on an event drawn and never saved; both as on `main`. The app cannot tell him from a man who had finished, and to drop a finished man's place is the worse harm. Until it is cured a hand can take him off (Remove).
**Edit events, `core.js` `saveSylText`.** An event's code typed as a bare number is kept as text, in `prereqs` too, and a code that is neither text nor a number is refused with the sentence already there, so that deleting the event wipes its marks (D124) and no leftover mark keeps a deleted man on the emptied chart.
**The guide.** `routes.mjs`: a route for a full backup (D4634), ending at the ticked window, since the next press opens the browser's own save box. `trk-1102-route.mjs`: the main route pressed once by the host, the walkers' recipe.

## What it does not do
No word, button, size or place on screen changes, so no drawing goes to him first (D1625). Not here: a full backup that leaves out a chart an import put away ([TRK-BACKUP-HIDDEN-CHART]); an older backup bringing a deleted man back ([TRK-GONE-OLD-BACKUP]); a deleted man who had done only part of a chart now empty ([TRK-GONE-EMPTIED-PART]); Cancel while the browser still opens the chosen file ([TRK-EXPORT-CANCEL-WRITES]).

## Tests, failing first
`trk-export-full.test.tsx`, 17 cases (the tick, the untick, each press in between, what the question counts, the file); `gone-kept.test.ts`, its last block (the delete with the Tracker open and closed, a finished chart beside the empty one, an import, a course and a chart put away, an archived man, the first event's Undo and Redo, codes typed as numbers and codes refused, and the open fault's two cases as they behave today); `gone-random.test.ts`, whose own judge knows the rule, each run ending with a chart an import left empty.
One expectation turned (D4503): the random test used to expect a deleted man on an empty chart to stay; it expects him to leave, by D4591.

## The check
Saved data: FULL, high risk. Nothing new to press, no new screen, no mark in a new place: read first, then the walk (D4692). Two Astra reads and a fresh Opus, blind; the finds cured and the cures read afresh; two fresh Opus walkers from two blind lists; the sheet `raptor-port/docs/handpass/2026-12-29-trk-small.md`.
