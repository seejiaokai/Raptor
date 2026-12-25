# The Undo across squadrons: what was found on the night of 26 Dec 26, and the ways forward (chat 599)
Stopped by D4551 and his own order ("If the same kind of Undo fault comes back again, stop job 1, tell me"). Nothing patched. His choice.

## What works now (walks h, i; seven readers; about 1,500 random runs)
- Undo and Redo reach only the squadron picked. No press took back another squadron's change. No wrong record was saved by the new design.
- With an ordinary number of changes, a refusal names the right squadron, and doing it opens the way. No circle.

## What does not (all reproduced)
1. **One squadron, everyday, NEW with this design.** Saber (master admin) edits Monday twice, Undo, publishes Monday, Redo, Undo: refused at every press, all older Undos out of reach; Unpublish does not free it. Cause: the order of Undo now goes by when a change was last put in force, one older rule still by when it was first made. Cure tried by two readers, one line, 148 random runs with publishing clean.
1b. **Four ordinary presses, NEW (seat B).** On 142 Saber (master admin) ends Hunter's (142's admin) Plan of 149, gives it again on 149, presses Undo on 142: "That couldn’t be completed just now.", no squadron named, and the next press takes an OLDER change. Cause: the app asks its save check about all the presses at once, and it refuses the lot though it takes each in turn.
2. **Many changes elsewhere, NEW.** From about 40 on one other squadron, or 5 to 20 on each of two, the search for the way gives up: the refusal names no squadron, at every press or once.
3. **A way that leads through a third squadron and back** (F7): "Kestrel is 151's last admin…" at every press, no squadron named. Older in another shape.
4. **Slow, NEW.** A refused press can hold the page about 3 seconds, a look at the grey arrow about 0.7.
5. Older and small: an answer that changes with what he was told before; a Redo said once that is said again.
Common cause of 2 to 5: the app works out, at each press, which squadron stands in the way by trying his next presses. Any limit on that search is a guess.

## The ways forward
**A. One simple order (recommended; the guard rail D2404 asks for).** Changes to who may do what (sign-ins, roles, View and Plan, squadrons, places, callsigns) are taken back newest first over ALL his squadrons. If a later one of his stands on another squadron, Undo says "Undo your changes on 149 first.", the words he has. Everything else (schedule, inputs, leave, Tracker) stays as now, each squadron by itself.
- Gone with it: the search, the limit, the slow press, faults 2 to 5 (by design: taking back in reverse order always fits). Fault 1 needs its one-line cure in any case.
- Cost: he is sometimes sent to a squadron that has nothing to do with it. Example: Saber gives Ranger View of 149 on 142, then renames Osprey's sign-in on 149, then presses Undo on 142: today it goes, then it would say "Undo your changes on 149 first.". Only someone who works on more than one squadron meets it.
- Rulings: adds to D2593 (each squadron keeps its own steps) and D4249; changes no words. Redo: the same, the last undone first.
- Work: smaller than what is there; high risk all the same: design read, seven readers, a walk. About one night.

**B. Mend the present design.** Faults 1, 2 and 3 have cures the readers tried. The search and its limit stay, so a fifth shape is likely; this kind has come back after two redesigns. About one night.

**C. No Undo for those changes at all:** the grey arrow says why, as for adding or archiving a person (D350). Fewest parts of all. Cost: a wrong role or right is put back by hand on Admin → Users; the Undo of "+ New squadron" he settled (D4249) goes.

**In all three** the branch can go live without waiting only if fault 1 is cured: it is in everyday use by one squadron. The app live today does not have it.

## Put to him 26 Dec 26 (chat 599), with pictures: https://claude.ai/artifact/MNVnwJJKyzLnWy7N6WcJdY
One question, A, B or C, A recommended. What the page's fresh reviewer added, for whoever builds his answer:
1. A does not cure everything that can block a step: an archive or a delete is never an Undo step and still blocks an older one ([UNDO-LIST-MOVES-ON], walk I3), "+ New squadron" still asks about work on its schedule and Tracker, and a pair that can never both stand can still block a Redo.
2. Under A, Redo follows the same order, so a 149 change taken back only to reach one of 142 is made again by hand. The page says so.
3. Quals ticks, rules and required figures are outside A's order, as the schedule is. If the design read finds they must be inside, tell him before building: he would be sent away far more often.
4. B: the third-squadron cure was tried and worked; the cure of the first fault (a right ended here and given again there) was suggested, not tried.
The readers' reports and failing tests: `D:/raptor-work/599/read17/`, `D:/raptor-work/599/host-tests/` (his PC only; copy the tests with the build).
