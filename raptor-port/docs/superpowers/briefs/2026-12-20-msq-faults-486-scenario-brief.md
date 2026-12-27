# Design the walk's scenarios: four faults and the crew lists (chat 486)

You design the scenarios for a walk of the running app. You are blind to the other designer. Change no file, start no server or
browser. Repo root: C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e (the app in `raptor-port/`).
The fix is NOT built yet: work from what is promised, not from the code's shape.

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying
object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume
every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and
the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected
result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not
report a problem whose harm exists only in data already stored when the code is already correct going forward** - no migration,
no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it.

## The promise (each from its ruling's full row in `.claude/decisions-full/`; open them)
1. Work filed for several men on one squadron's Leave War opens that squadron's OIL list, and Save, Undo and Redo touch only
   that squadron's inputs, whatever holiday lines wait on his bell (D782, D804, D2195, D2197, D2201).
2. When a man's Plan of a squadron is withdrawn or cut to View, that squadron's duty he filed no longer lights his bell, asks
   or opens; a moved man still meets and can answer his own question (D2310, D2621, D2622).
3. A holiday line of one squadron never hides his own OIL question of another squadron on the same date (D2195, D769, D782).
4. Before his post-in date a man is not offered in Edit Schedule's or the Scheduler Board's crew list, in "free all day" or in
   CUR CK; from that date he is, however far ahead the day is planned (D308, D2328, D2243, D2245).
5. From his posting-out date the crew lists leave a man out, by the day listed: one posted out ahead, and a last admin whose
   posting waits, whose sign-in and place on Quals stay and whose Leave War count stays as built (D4247, D306, D2328).
Must stay: published days unchanged and not pending (D44, D45); names already signed; Plan holders and master admins in the
three scheduler boxes (D2245); SANS men by the day (D2313, D2329, D2340); archived and deleted men's past days (D327, D297).

## Also cover
More than two squadrons and one person holding rights in several (D2630); admin, master admin, Plan holder, View holder, member,
an admin in the member view (a scheduler who is not an admin is out of scope, D785); desktop and iPhone size; a seat picked and
none; the week changed; Undo, Redo, reload; the plain-user round (everyday tasks end to end). Read the one-line lessons at the
foot of `raptor-port/docs/bug-check-checklist.md` and say which apply.

## Give back, in your final message
A ranked list, each: number, surface and size, role, setup through the app's own controls, action, EXPECTED with its source (a
ruling or two surfaces that must agree; with no source write "RECORD exactly what it says"), what would disprove it, and whether
a browser is needed or a unit test is enough. Then the negatives you checked, and any reading of his words you relied on.
