---
paths:
  - raptor-port/src/tracker/**
  - raptor-port/src/state/perms.ts
  - raptor-port/docs/tracker/**
  - raptor-port/scripts/tracker/**
  - raptor-port/e2e/trk-*
  - raptor-port/e2e/consistency-heights.spec.ts
  - raptor-port/e2e/datecal.spec.ts
  - raptor-port/e2e/geometry.spec.ts
  - raptor-port/e2e/save-note.spec.ts
  - raptor-port/docs/**/*tracker*
  - raptor-port/docs/**/*tracker*/**
  - raptor-port/docs/**/*trk*
  - raptor-port/scripts/handpass/trk-*.mjs
  - raptor-port/src/ui/logout.ts
  - raptor-port/scripts/drawcheck/specs/chat9-tracker.mjs
---

# The Tracker — how it works now

<!-- shape: page -->
<!-- trial: built rulings by test -->

Loads by itself with a Tracker file (the `paths:` above). It holds his standing rules, what he likes, and what a fresh model would get wrong if not told, each line's rulings after it. What is built lives in the app and its tests, listed by number on the "Built, held by tests" line, each named by a test that holds it whole; one its tests hold only in part stays written out.

His words, the agent's readings (never stated here as his rule) and the history are in the full rows, `.claude/decisions-full/tracker.md`: open the row before acting on a rule's detail or asking him about it. The architecture and the Tracker's documents: `.claude/rules/seams/tracker.md`; the map: `DECISIONS.md`.

**No student name, mark or date may enter the repository** (public until everything is built and handed to his IT side, How we work's D106, D1530, D3904; collaborators read it anyway): `src/tracker/data/` is verbatim course content only.

## What it keeps
- Never again exported as a standalone app: it lives in the app for good, as a tab [D1538].
- This page keeps his standing rules, likes and what a fresh model would get wrong untold. Keep the full rows whole. The "Built, held by tests" line takes only this area's rulings, each named and held whole by a test. Only Tracker, Inputs, the scheduler and Leave War use this check. No other area takes it until he says so, one at a time [D1942, D1941].
- A syllabus is one shared thing, one Syllabus row a chart: an edit reaches every course and student on it, never a copy per course (a variant: Duplicate); marks are the student's, filed under his enrolment (one student, course, chart) and the event's fixed code, so moving, redrawing or re-wording a ball keeps them, a new ball is ungraded, a deleted one loses them [D474, D124].
- His charts, syllabi and ball details are kept: no change wipes them without putting them back, and he is told first so he can export a copy [D464, D120].
- The database route is export, wipe, import, so a fault it removes is not a finding: today's stored data, the converters of older stored data and older file formats are out of every check; what the app would do again to new data is a finding [D120, D56].
- Two faults wait for the database step, filed (`[TRK-IMPORT-ONE-GROUP]`, `[TRK-FIRST-ORDER-PLACE]`): an import saved as many groups, not one; a stale tab undoing the first save of the chart order [D983].

## Students
- Every student is a man on the roster, picked from it, none added by a typed name, so his down days come from the Inputs and the typed "No. of Down Days" box is gone for everyone [D1931, D1005].
- To build (`[TRK-NO-TYPED-STUDENT]`): + Add loses its "Or type a callsign" box, a search matching nobody adds nothing, with nobody on the roster to offer it adds nobody; until then the app still adds a typed name as a student linked to nobody, down days "—", none of it kept or extended (the agent's reading) [D1931].
- "Last flown currency" is typed by the member for a non-syllabus flight and moves only the IP requirement (landing currency) [D1005, D1931].
- Each person reopens the Tracker on his own last course, chart and student, on that browser, never another's; someone new starts on the first course, its last-graded student, else the first; a half-typed day in Done on or Failed on is refused, never recorded as today, an empty box still meaning today [D376, D292, D377].

## Look
- The flight symbol is the tapered wing, so the label reads clearly: sloping leading edges, a curved lower wing, the nose and tail as they were, a clear blue backing behind the label; the blocky wide wing stays rejected [D566].
- Ball and ring size, palette, his fonts, charts and details, and how a ball is marked and tapped stay unless he changes them [D566].
- The private pictures behind the symbol are kept locally and stay private, never published and never put in the repository; no student name, mark or date from them is put into the repository [D566].

## Moving
- On a phone the chart and the Info half are scrolled by the phone itself, its frame rate, glide, bounce and touch-to-stop meeting the glide's rulings below [D992, D985, D986, D987].
- A finger scroll glides: it speeds up with the finger and slows to a stop after the lift, never stopping dead; a touch while it glides or bounces only stops it: nothing opens, no pop-up, no button; a second tap works; a touch that goes on to drag carries the view from where it stopped [D985, D986].
- A glide bounces a little past an end and springs back, like the iPhone's lists, the one bounce the design guide allows; only a finger or pen glides (a phone, an iPad, a touch laptop); a mouse drag stops where let go, no bounce; trackpad and mouse wheel are the browser's own [D987, D988].
- Two fingers stop a glide, the pinch and its take-back unchanged; the app's own move (a pick, a search, the keyboard, the zoom buttons) stops it and wins; it stays on when the phone asks for less motion; Edit chart layout is untouched; a lift after a drag or glide opens nothing [D989, D992].
- A pinch stretches the chart as a picture while the fingers move and lays it out sharp at the lift, the spot under the fingers kept; Edit chart layout pans as the chart does [D992].
- The chart lands its event mid-box wherever it can, never with empty space above the chart's start in view (an event near the top sits as high as the chart goes); one body does every landing: a crew pick, a search, the start-up, a person's own place, the Tracker coming back on screen [D984].

## Marking
- When the window would not fit below the event tapped, the chart slides the event up under the tabs with its own smooth scroll, only as far as needed, staying there after Close, and the window opens whole below it, phone and desktop; the landing is unchanged, the slide coming only as the window opens [D1935, D1861, D1290, D984].
- For an event too near the chart's end to slide, nothing moves and the window stands above the event, not below — kept as built, his word [D1935].
- As built: above the event the window is whole where it fits, else held between the tabs and the event, scrolling inside, a desktop the same under the Tracker's bar, no new words; the chart's end may stop the slide short while the window still fits; while sliding the chart takes no press, no key but Escape and Tab; less motion jumps; the window shows once the chart rests [D1935, D1861].
- On a screen too short for the window (a phone on its side) the chart lifts the event as high as it may go and the window opens under it, scrolling inside itself, as built: the event stays in view, the grade buttons show first [D1861].
- The three date boxes (a course date, Done on, Failed on) open the app's one calendar, a tap picking; his fallback stands: if a tap proves too easy to get wrong there, a tick at the top right of the calendar's head, the Tracker alone [D801, D796].
- The attempt history is what the pop-up keeps (each failure with its day, then the day it was done, each stamped with who marked it) with the Failures card; no second list; a grade changed later is a correction, not another try [D979].

## Bar and Find
- On a desktop the labels Crew, Course and Syllabus take the small spaced capitals of Quals' "Viewing" (size, weight, spacing, grey), words kept, nothing moved; the phone has no labels [D1136].
- The search magnifier is the app's own, its handle as long as every other search box's, the shorter drawing gone; on a phone the Find ✕ empties the box and puts Find away (keyboard down, tabs back) as Escape does, its hover words "Clear the search and close Find"; a pick from the list puts Find away on purpose [D1900, D1935, D1127].
- Kept as built, his word: the phone's way holds wherever Find is the strip, up to 1050 wide, a narrow desktop too; wider, the ✕ stays in the box and only clears ("Clear the search"), the keys staying in the box or, from the keyboard, going back to the magnifier [D1935].

## Layout and import
- The chart's drags (a ball, a line's end, a bend handle) carried to the edge pan the chart at the feel of the app's other edge scrolls; a fix that would add a look waits for him [D899].
- In the Tracker's Export window, ticking "Students & courses" also ticks every syllabus, and each can still be unticked by hand; unticking "Students & courses" puts the list back as it was before that tick, unless the list was changed by hand in between; the window opens as before, with Charts ticked, "Students & courses" not, and only the syllabus on screen ticked. Not built: [TRK-EXPORT-NOT-FULL] [D4670].
- On a chart the app ships, ↺ Reset layout puts the original chart back whole: its events in their places, its own lines, arrows and prerequisites; what anyone added or changed goes (typed details on original events: still to be asked), an added event's grades with it, students' grades on the original events staying. Not built: [TRK-LINE-LOSES-LINK] [D4820].
- On a copy, or a chart he made, ↺ Reset layout moves the events to the map's places; every drawn line goes, the prerequisites those lines had made stay as plain arrows, a line not yet saved too (the agent's reading), the arrows he bent keep their bends and letter sizes go back to the chart's own. Not built: [TRK-LINE-LOSES-LINK] [D4820].
- On every chart Reset says first what will go, waits for ✓ Save changes, and ↶ Undo brings it all back. Not built: [TRK-LINE-LOSES-LINK], its new question shown to him first [D4820].
- A prerequisite a drawn line made follows that line until ✓ Save changes (drawn, moved, turned, deleted), so a slip put right leaves nothing behind. Once saved, no change to a line takes it out: it stays as a plain arrow, and one button names it and removes it. Several plain lines may join one line with one arrowhead, which gives the flow of them all; none of those needs its own. A drawing with no arrowhead: still to be asked. What ↺ Reset layout does with it: the two lines above. Not built: [TRK-LINE-LOSES-LINK], ticks, pictures: see D4676 [D4673, D4676, D4677, D4820].
- An event under a bar, a new one too, needs everything that leads into the bar, and still does when another line is drawn on from the bar; the event that line reaches needs all of that too, each offered for ticking (D4676). The second line adds no arrows but its own and takes away none there, save a plain arrow it now shows itself. Which events lead into the bar and which are under it never goes by height (D4677). A bar with no arrow into it stays as it is: its events come before what the line reaches (all three the agent's readings). Not built: [TRK-LINE-LOSES-LINK] [D4674, D4676, D4677].
- Where an earlier event's plain line joins a drawing makes no difference: on the bar before the arrow, the arrow, the bar after it or one later event's own short line, every event after the bar needs that earlier event, and still needs all it needed before, each offered for ticking (D4676). He said it of T-02 on chart 2026, which both events there need anyway; that it holds for every event and chart, and never against an arrow, are the agent's readings. A line put on an event itself is for that event only. Not built: [TRK-LINE-LOSES-LINK] [D4678, D4674, D4676, D4677].
- The line fix's first step, a plan of its own that first checks it can be built alone: a drawn line and its prerequisite are saved together or not at all, and a joined line with no arrowhead never runs by height. What is behind the arrow, or needed by what is, comes before what it points to; failing that, an event whose only way to the last event is through the bar comes before the bar, one that leads on by itself after. Two fresh readers check the plan before any build; if it fails, only the saving is fixed now, lines link as today. Not built: [TRK-LINE-LOSES-LINK] [D4676, D4677, D4678].
- The line fix's second step: when a drawn line joins another line, the app links nothing by itself (until this step is live it does). It shows the links D4673, D4674 and D4678 describe, never read by height, and the person drawing ticks what is right. A line straight from one event to another links by itself in both steps. Drawings with no arrowhead run as D4677 says until he is asked about them (all but the showing and ticking: the agent's readings). Not built: [TRK-LINE-LOSES-LINK], pictures to him before this step is built [D4676, D4677, D4678, D4820].
- On chart 2024 IAT-02 and AVI-10 need AVI-06 to AVI-09, all four, as on 2026, and its drawing is mended to show it: the lines of AVI-07 and AVI-08 joined to the bar, with the one arrowhead 2026 has (the arrowhead, and that he meant this drawing: the agent's readings). Only the app's own copy changes; a 2024 chart someone has changed and saved keeps its own list. Not built: [TRK-2024-TWO-NOT-LINKED], a picture to him first [D4675].
- An import never deletes marks, and a chart import writes none: "Replace it" leaves a dropped ball's marks stored out of sight, importing the old chart back brings them back (the catch accepted: a new ball with that code shows the old marks); a ball's wipe is a Save changes or Revert thing only [D132, D124].

## Settled — leave as they are
- A students import puts a new course at the bottom of the Course list, the courses already there keeping their places, Reorder moving it: not a defect, not to be re-filed [D375].
- A backup does not carry deleted courses; leave it: Restore before exporting [D131].
- The pinch's take-back stays as built: a ball dragged on purpose in Edit chart layout then joined by a second finger goes back to where the drag began (any second finger, however long the first was down, means a zoom), and after a pinch the finger left down does nothing until it lifts, in both modes; neither re-proposed, the second back to him only if the phone will not allow it [D134, D992].
- The tap after a drag is closed as a quirk of the test browser, reopened only if he sees it on a real phone [D158].
- On his iPhone the student, course and year dropdowns draw their words whole: the cut words were the test browser's, nothing changed [D1564].
- At about 1051–1200 wide the bar wraps onto two lines and may be 2 taller (87 to 89), as built, its lines not moved closer; at 1536, at 1050 and under and on a phone, unchanged [D1171].

## Built, stated here: their tests hold only part
- The event box's hint reads "e.g. Lecture, OFT/AMT, 2 x F-15"; the syllabus data and the smoke lines checking it stay outside every privacy sweep [D64, D62, D63].
- A member can do everything an admin can in the Tracker, including Import (a chart after its question, students and marks after one yes) and Export (names and marks when ticked, warning kept). Only admins can change the flex figures or switch. A member tapping Track flex sees no change or extra message. The Flex settings heading already says why. Other roles elsewhere are unchanged [D1014, D4255].
- A course start is entered when a student is added (a date box atop "+ Add", today by default, above the list since a tap on a name adds him at once) and changed in the Info panel where the Upchit box was, no clear cross, no height added [D1005, D1931, D1018].
- On a touch screen the chart draws no scroll bars yet scrolls, glides and pinches; the Info half, Show All and every window keep theirs; a desktop with a mouse keeps the chart's and the Info panel's [D1406].
- On a desktop one Tab stop (not one per event) takes the keys into the chart; → the next event along a line, ← the one it needs first, ↑ ↓ the one above or below, the event wearing the plain blue ring, no glow; Enter opens the pop-up, the keyboard inside; Escape returns to the same event; with two events to go to, the build chooses and says so [D980].
- A day after today is refused in Done on, Failed on, Last Flown (Syllabus) and Last Flown (Currency): the box goes back to what it had, one line says the day cannot be after today, nothing saved, no undo step; the end dates A and B take any day [D374, D56].
- Every control on the bar is as tall as its dropdowns, 30 on a desktop, 26 on a phone, the bar no taller (except where a narrow desktop wraps it, Settled) and nothing moving; with the gear and Legend added it stays two rows on a phone, one on a desktop [D1171, D487, D1018].
- The bar's buttons, the menu items and the Students card wear the app's line icons (the pencils the one solid pencil; ⓘ, ☰ before Show All, ⇪ before File, the bar's ^, the phone's "Flow chart" tab's map; Reorder, Duplicate, Import and the empty Tracker's "Import a file…", Export, Delete, the × on each student), nothing moving, no button changing what it does; on a phone the Flow chart, Info and Show All tabs sit joined in one box [D1132, D1134, D919, D1135].
- Each tool of Edit chart layout takes a drawn mark, as drawn: Move a hand, Select a dashed box, Select all a ticked box, Connect two joined points, Delete the bin, Line a line, Arrow a headed line, Edit lines a curve, Fit four corners, Reset layout a turning-back arrow, Edit events the list; Merge and Unmerge keep their words alone; the lull's Copy to… the copy mark, its × the drawn ✕; copy, bin, list and ✕ the Tracker's own, the rest new in the same style [D1705].
- On a short screen (a phone on its side) Edit chart layout folds its tools into one row: the tool in use with its one-line hint, Fit and "Tools ▾", which opens the whole set over the chart (a tap outside closes it); the double-click note, hint line and Flow, Info and Show All tabs step aside; upright phones and computers keep the strip [D373].
- Deleting a ball wipes its marks (a new ball with the same code starts ungraded, not counted in Overall) and its typed details, a built-in chart's shipped wording not being typed work; both at ✓ Save changes (and "Revert edits only", for the balls the edits had added); an undo before the save brings them back [D124, D130].
- The reorder windows (courses, syllabi, crew) take a finger drag in the app's own look: the grip ⠿, not ☰, the carried row ringed, one landing line in the gap, never a box, the list scrolling at its edge; a mouse drag wears the same; the grip's touch area is bigger than it looks, as drawn [D922, D924].
- "Drag a row, or use ▲/▼." is deleted from all three windows, each one's second sentence kept, "This sets the order of the Syllabus dropdown for every course." among them [D924].
- The Tracker's own Undo and Redo sit in the app's top bar only. On a phone a tap on a grey arrow shows why at the foot (not built; the agent's reading). A student's pace, either end date and lull periods are undoable (↶ / Ctrl+Z, ↷ / Ctrl+Y). Adding, removing or renaming students, courses and syllabi, event details and Import stay outside Undo [D372, D348, D1538, D349, D854, D481, D4252, D4455].

## Built, held by tests
- Built, held by tests (each named by a test; the detail is in the app and its full row): D122, D123, D126, D127, D128, D129, D157, D370, D371, D462, D463, D981, D982, D1002, D1004, D1006, D1007, D1015, D1860.

## From other areas (each stated on its own area's file)
- The design file's (the screen rules the Tracker shares: bands, marks, menus, legends, search boxes, rings, drags, the gear): D1901, D1655, D1667, D348, D672, D1706, D1793, D1792, D1701, D926, D1134, D1127, D1122, D1567, D1611, D1632, D1638, D1635, D876, D1614, D895, D1707.
- The Inputs pages' (edge lists, title pencil, cut inputs): D900, D893, D897, D919, D999.
- The Leave War's (glow, pinch, scroll, order, the day in view; the half as .5, the Tracker's ½ kept until he says): D881, D1287, D1246, D1397, D1290, D1449.
- The scheduler's (the one calendar, names at the time, the keys, a flash): D796, D797, D800, D824, D1012, D1020, D1589, D1081, D1412, D1038.
- The scheduler's page no longer loads through the performance guide or the ripple map, so a Tracker job that opens only the Tracker's own files does not have it (the sign-out file and a Tracker mock-up still load it): it is opened before changing what the line above governs, or how a time reads (its §Settled: every time 08:00) [D1949].
- Also open the scheduler's two “Every screen” sections for the writing guide and “OIL earned”, the phone keyboard, windows, calendars, rings, bars and notes [D825, D833, D834, D836, D839, D2000, D1048, D1081, D1412, D997, D901, D916, D2170, D842, D828, D831, D840, D841, D860].
- See the scheduler's “Not built yet” for separate Trackers, detachments, who follows the squadron pick and a course after transfer [D2167, D2132, D2197, D2626, D2201, D2160, D2846, D2842, D2165, D2184, D2195]. For a SANS posting set ahead see “Crew and pucks” [D2329].
- People and accounts' (a deleted man, one database; he leaves a chart with no events yet, which backup may add him back, his callsign given to a new man, an archived man kept on his courses and marked there, his callsign given to a new man too; the "deleted" mark, what an import and a Delete say): D299, D981, D300, D4591, D4592, D4610, D4611, D1105, D1101, D292.
- People and accounts' — the Tracker follows the squadron picked, with no sign-out: D2395 (replacing D2318's hold until sign-out); unsaved chart edits asked about first, at the switch to the member view too: D2318, D2403, D2596, D2597, D2594, D2825, D3349, D3613, D3413, D4005, D4480, D4249, D4590, and before a pick of a squadron he only views too: D2637.
- The IT flow guide's (the Tracker in full, checked in the app): D414.
- How we work's (privacy, the one table, React Doctor, strict checks, the lock, the graph, pinned cells, stored data, the public repo): D62, D63, D1587, D473, D1534, D1537, D228, D774, D1281, D487, D56, D106, D1530.
