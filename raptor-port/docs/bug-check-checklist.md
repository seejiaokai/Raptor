# The bug check, step by step — which part of the order to open, and when

**What this is (the rules diet, step 3 — his D1735, 7 Nov 26):** the way into `bug-check-order.md`. That file stays the
authority and is not cut; this page is its order of steps, each with the section to open when the step comes. **Open
every section a step names, whole, when that step applies** — a section that applies is a required read, never skipped
to save room, and its one line here is a reminder, never the rule. **A step's parentheses name what to mind in a section,
never the part to read: the section is read whole. A section's rule that applies by kind of change applies whatever the
tier that gates its step.** A step that does not apply to the tier is passed, said so in the sheet. To open a section,
find its heading or bold start (`grep -n '^## 6\.\|^\*\*7\.0 ' docs/bug-check-order.md`) and read from there to the
next. Never from memory — the order changes.

At the corresponding step open the local checks named in `.claude/skills/SUPERPOWERS-VENDORED.md`
change 10: Plan and Start before the work, Delegate or Review at handoff, Test before tests, Diagnose
on failure and Finish before reporting. Use the project rules for roles and approvals.

## The steps

1. **It has fired** (`.claude/rules/bug-check.md`, the order §0a): a bug check, a test, a "make sure it works", a
   change under `raptor-port/src`, work about to be called done, a fault he reports, a finding about to be acted on.
2. **The tier.** Open **§5** (whole: the eight questions, the tier rule and table, the batch and order-of-steps rules)
   and **§2b** (what is not a finding). Answer the eight — money (what a man is owed or paid, OIL included, or how many
   count as present), the published record, saved data, a shared drawer, a new gesture or mode (a new control, tap
   target, mode or button), a new surface, roles, the warning list (what warnings say, or how a rule is read); a question
   not answerable NO with a written reason is YES. YES to 1, 2, 3, 7 or 8 → FULL; else YES to 4, 5 or 6 → WALK; else
   cosmetic on one surface → LOOK; words only → NONE. A cosmetic change to a shared drawer is never LOOK.
3. **Tell him at once, in one block, the tier and its checks** (§0a step 3, D4059). Where both are due, say which
   comes first (§5, D4692). Read first only on FULL when 5 and 6 are NO, no mark appears in a new place and only what
   the app works out, saves or allows changes. Otherwise, or in doubt, walk first. For a walk give a first estimate
   of size and time — from the last recorded run or "not measured". Once all affected places are listed and before
   walking, tell him the firm size, why and how long it should take (step 10). He reads it. He does not choose it.
   A FULL check names its chats too when its start plus what its area pages will load (`docsize.mjs --reads`) leaves
   too little room for the walk — A for the tier, sheet, roll-call, break tests and scenario brief, B for the walk,
   the reads and the fixes.
4. **Lay down the evidence sheet now** (WALK and FULL) — open **§9**: every section it lists as an empty heading, the
   roll-call table drawn one row per surface, so a row nobody walked shows as a blank during the walk, not at the close.
5. **Something new he will see** — a box, a message, a mark, a button, even inside a fix: drawn and shown to him before
   it is built (§5, D1625). **A change to the look or layout of a surface he uses daily:** the whole screen, before and
   after, shown to him before it is built, whoever filed it and even when it came as a defect (§11).
6. **The rulings that apply** — listed for him in the app's words, any clash flagged and resolved (§12's second box;
   `raptor-port/CLAUDE.md`'s standing order "sweep the rules"); each checked against the running build, pass or fail;
   on FULL, swept one mark per surface (§5's table; open **§2a** whole, its "Rules and logic" row). A ruling's "left as
   it is today" half is pinned by a test before the changed half is built (§8, its point 7). **WALK and FULL also:**
   the scenarios designed by Astra and a fresh Opus, each blind to the other, neither of them the builder, the
   host combining the lists, whatever the risk (D2443, D4345), their brief naming the screen's job item, its plan and its
   `Look only` rows — a look-only choice is on no page, and is a scenario too (D3241, D3243) — open **§4** (who reads now, the finder wording, what is not a finding, "before a brief
   leaves").
   Before building, open §6's saved-write and wait/reload checks where applicable. Put the required tables
   in the builder's brief.
7. **Build, then open the pull request into `main`** — GitHub's run is the gates while the repo is public (§5, D1086).
   Opened ready, for its first full check; made a draft before the first fix is pushed (`docs/shipping-steps.md` §"The loop", D4701).
   Built something people will set out to do? Put its route in `docs/find-your-way.md` in the same job (its head says
   how), before any walk of it; walkers do the plain-user round without the guide (D4634). The agent's readings: the
   route, or the written reason none is needed, is in before the walk is sized or, with no walk, before the report.
   Each walker's order names the guide and every route new since `main`, for use only after the plain-user round. A
   route found missing during a walk goes in at once for the walkers still to start; the running walk is not stopped.
   A route that went red: find out why. Correct it only if the change was meant; otherwise fix the app.
8. **The roll-call** — open **§6**. **Its table** (WALK with a shared drawer, and FULL), with **§2a** opened whole
   (its table for the kind of work): name the thing; list every place the app draws it; three columns — does it SHOW,
   is the gesture USABLE, what else is PAINTED there; each cell YES / NO-because / MISSING, no blanks. **Its rows by
   kind of change, whatever the tier:** read the list each time and run every row the change is a kind of — among
   them a floating surface, a wording or one writer of a record, a navigating action (one row per opener), a changed
   quantity, a removed or replaced control, form, event or way out (its list sizes the check), a removed, renamed or
   moved selector (what scrolls among them), a writer's "nothing happened", a listener above its own component, a
   component's second home, competing paint states, replaced record addresses, immediate or deferred writers,
   waiting and reloading across actors and orders, a skipped call, a dry-run save, a new kind of record, every reader of a
   changed input or setting (who counts as away, the settings a day keeps), a part drawn in several copies, a part
   drawn inside another surface by a different owner, a second answer to a question the app already answers.
9. **The door check** (a new gesture or mode): every action the data allows → the control that does it, in every state
   and order (§3, §2a).

**When both checks are due (§5, D4692):**
- **Walk first:** 10–16 → fix what the walk found → 17 → 18.
- **Read first:** press the main route once on the built app (step 13's build), to check it works, a quick look without
  signing off → 17 → fix what the readers found → 10–16 → 18. Include each confirmed fault in the walk.
- Every fix starts with a failing test and tests of its nearby cases, and gets its fresh read (§5, "Before any fix", D4856). No walk starts before sizing and clearance of its brief.

10. **Size the walk** — open **§7.0**, **§2a** whole (its table: what must be covered for each kind of work this change
    is; the words under it: what the day that has everything on it is for the Tracker and the Leave War, and that a new
    area writes its own once) and the walk ledger's sizing step (`docs/walk-ledger.md` §Before any walk); where it
    runs: How we work's guide, §Walks and his PC. Five lines
    into the sheet; a WALK or FULL never has no walk; a screen with an approved drawing gets the drawing check; a test
    carries only repeated cases of a route already walked; resize when the evidence changes. **Check the scenarios
    against every lesson of §7.11 once at sizing** (D4057). In the sizing lines name the scenario or test for each,
    opening the full text of each applicable lesson there. A lesson that cannot apply counts as covered once the sizing
    lines say why. Give each walker only the lessons for its part. Check the combined results cover every lesson.
11. **The plain-user round** (**§7.0a**): the area's everyday tasks start to finish, every control that opens or closes
    something pressed, every other place that shows the result looked at.
12. **The fixture** — the day that has everything on it, in the demo seed (**§7.1**), made through the app's own controls
    (**§7.7**); outside the scheduler, the everything-case **§2a** names for the Tracker and the Leave War, or the one a
    new area writes once (§2a whole, D1937).
13. **Stand up the real build** (**§7.2**): the production build served locally, fresh, phone and desktop, errors watched;
    before writing a walk script or a walker's brief, `docs/walk-scripts.md`.
14. **Walk** — open **§7.3 to §7.10**: surfaces, not rulings; every order and state table; a gesture asserted as the person
    sees it; what each engine does; the picture right after a press, pinned cells, the build beside its drawing, a close-up
    of each new control. Open **§4** (the fan-out paragraphs, the table of what each part holds still, and "before a brief
    leaves" for every walker's brief whose scenario has an EXPECTED line; each brief cleared before its walker starts, `walk-scripts.md` §2): helpers walk in their own worlds and the host
    opens every deciding picture and reproduces every finding. Open **§10** (its anti-pattern 21): a mark, outline or
    highlight asserted as PAINTED, by a computed style on each element it must cover; a mark of more than one colour per
    man, against his own item; every picture a step saves opened before the step counts as looked at.
15. **Walked enough, and each MISSING disposed of** (**§7.5, §7.6**): fixed with a red-first test, ruled "leave it" by him
    with its date, or filed with its place — "rare" is not a disposition unless a scenario proves it rare.
16. **The tests find rather than confirm** (**§8**): over the roll-call, on the everything day, written the way the app
    writes, red first, one break test per wired surface. A change that removes, renames, skips or loosens a test or
    assertion: search `docs/held-by-tests.md` for its file first — one the register names gets proved cover in the
    same change, or its rule's line goes back on its rulings page (§8, its point 9; D3306).
17. **The reads, in §5's order** (FULL, and any job that needs a code read) — open **§4** ("Who reads the finished code
    now", the brief, "What to do with what they hand back") and **§4a**. Follow How we work §Models and readers.
    Give the same brief and each reader's role. No walk report, no other reader's report (D4341).
    Any evidence handed to a reader follows §4’s blindness rules. Readers are asked for what is
    missing; before the sheet goes to anyone, every test or file a "proved by" cell names is checked to exist (§9). **Whatever the tier:** a change that touches sign-in, who may do or see what, or what one
    person can see of another gets the security read too (§5, D1411).
18. **Fix what the last check found (the second, or the only one). Have each fix read afresh and re-walk what it touched** (§5: the re-walk, a fix is new code, the touched suite between rounds).
19. **The full gates green on the last pushed commit, never the quick check alone (D4701)** (§5; `.claude/rules/shipping.md` §The checks).
    The sheet and the closing records are pushed before it: a draft is then marked ready, a job that needed no fix is ready
    already. The check's result goes in the report.
20. **The evidence sheet, closed** (**§9**): the closing report carries the `Walk:` line (or `Walk: NOT DONE — <reason>`),
    `Not checked:` (what went unchecked and why, D4301), `Guide:` on a change people see (the routes added or
    corrected, or why none; the agent's reading, D4634), the program's print of its jobs (§9, D4643),
    each reversed test's old and new answers and his ruling (ask him before release if none, D4503),
    and the `Docs:` and `docsize:` lines copied from `npm run docsize`. No `Walk:` line, no "ready for merge live".
21. **Before calling it bug-checked** — open **§12** and tick every box; nothing stands in for an unticked one.
22. **His look** (**§11**): last, a "look here" card of three to five lines in the app's own words.
23. **A fault he finds** — every defect he finds costs the method a line: a roll-call row, an order line, a kind for the
    everything day or an anti-pattern, in the same change as the fix (§11). For one a walk missed (§7.11's head,
    D4057), the same day, without asking him, show it in a failing test, fix it and log why the walk missed it there.
    Name the kind of gap, never just the screen. One fresh reader checks each lesson says what was missed. Every
    closing report names the lessons added, and he may strike any (the agent's readings under D4057).
    A fault whose harm is only in parts of the web build that go at the database move is marked accepted where it is
    recorded, with its reason: no fix, no check (D4182).

**LOOK:** the gates, one before-and-after picture at phone and desktop, a two-line sheet (§5), the `Guide:` line (step 20); a surface an earlier walk
script already pictures re-runs that one step into a new folder (§5; `docs/walk-scripts.md` §6). **NONE:** nothing, but the `Guide:` line where words people see changed (step 20).
**Every two weeks:** the scorecard — §9a whole, and the comparison it asks for (D1409).
**Background, opened when asked why or when changing the order:** §1, §2, §13.

## The lessons of §7.11 — one line each of what to check (his words and each case stay there)

1. A surface with more than one state: a table of state × every reading it shows, each cell a scenario or a named test.
2. Every drag and swipe at a person's ordinary speed as well as slowly — a quick flick, a short hold — on the phone.
3. After every press: what tells the person it happened, and what is out of sight — pictured.
4. A window that leaves the page behind it working: press the page behind it; does what lights match what the window says?
5. A box or row moved into sight: checked at its resting place against everything that can stand over it, pictured there.
6. A change that hands something to the phone itself (its scrolling, keyboard, bounce): name what only the real phone
   draws; his look or recording before merge. Any walk judging scroll bars: the test browser's `--hide-scrollbars` off.
7. Something steered frame by frame against the phone's own motion: no stand-in proves it — his recording first, and
   the design question (hand the motion to the phone) before a model.
8. A screen with an approved drawing: compared with it while built and after every fix; a departure named to him.
9. Every list or table measured, heading against figures on every line, phone and desktop, each kind of row inside it.
10. A page hidden and shown again: change it while hidden, wait past idle, come back by every route, in WebKit; the
    first frame of each switch pictured.
11. A reading or a mark that depends on how much fits on screen: zoomed out at 1536 and at 2560, pressed at the year's
    two ends.
12. Every page each window can be opened from: open and close it from each; the window in sight, the page under it as left.
13. A pinch part-way down a list as well as at its top, fingers drifting, pictured mid-pinch.
14. A keyboard walk's boxes found by searching the code, never from memory, each tapped on the phone.
15. Every bar over a scrolling area: its own fill, in front; the spill forced; zoomed in and out, scrolled.
16. After a refusal or warning at a box: tap away, tap it afresh, type the figure it shows.
17. Every control that shows, hides or resizes part of a page: pressed both ways and back, the page measured after each.
18. A change that prints or downloads: its result seen in print pictures in Chromium and WebKit; the real phone on his
    look card; and any "only his phone can confirm" waiting in the backlog goes to him with the next look.
19. Every window over another closed by each of its own ways, on a touch screen in WebKit and a desktop; the window
    under it as it was. The app's own question over a window: answered each way; while the window still stands, the same
    way out again, answered again; what stayed, closed and was saved.
20. A gesture the ways a hand makes it — slow, quick, short, long, curling, again before it settles — traced frame by frame.
21. A test browser's touch is not his phone's: every gesture's sheet names what only his phone can show; where his fault
    does not reproduce, an on-screen log of what his phone hands the page, before any fix is guessed.
22. What a person is meant to see is checked by what is drawn — pixels in its box — first frames included.
23. Before asserting what a tap opens: what the rulings say a tap on that kind of entry opens on an ordinary day, walked
    side by side — the ruled window is the expected one, never the build's.

23b. (a second 23 until 20 Nov 26) Every screen a walk pictures is checked for the standing layout lessons — each pair of side-by-side
    boxes measured one height and one line, at a phone's width with an iPhone's letters as well as a desktop's.

24. Anything placed against the top bar, or measured on a scroll or a screen-size change: flicked to the page's very
    foot and back on a phone; a test stands the bar out of place for a moment and sends the screen-size change; what
    the PC cannot show (the bounce, the folding toolbar) named as a look for his iPhone.
25. The thing made through the app's own controls in every place it can be put — each kind of row, seat or list — not
    only where the demo data has it; each result read there.
26. A gesture measured by what the person sees: what was under the fingers stays under them, in every mode; a figure
    that moved proves nothing.
27. Every press that changes what stands beside a control: each neighbouring control's box measured before and after,
    phone and desktop; a move is a fault unless he ruled it.
28. On a phone, what a press opens proved on screen before anything in it is pressed — never a script that scrolls
    first; what a removed or added part moves up or down the page named in the roll-call.
29. Anything that reads today: the clock moved past midnight with the page open, and again on reopening; every reading
    follows the new day without a reload.
30. On a phone every tap pictured within about 100ms of the lift, pointer left where it pressed, beside the settled
    picture; a dense screen's pinned cells stay opaque while pressed (§7.10).
31. A page fitted to the screen that scrolls inside itself: measured in real browser windows started at 125%, no screen
    size emulated, at neighbouring heights, some making the page's height a fraction; the window behind it scrolls by nothing; the list
    keeps the wheel at its ends; what only a real wheel shows named
    as a look for his PC.
32. A ruled word the build had to read, or a question the app already answers elsewhere: each place's rule side by
    side; a case on each side of every open reading, marked to show him — never a pass.
33. Every line of words pictured is read as its reader: who sees it, does it ask that person to do what is theirs, and is
    what it tells him to use on his screen; a ruling on one line lists its sibling lines, and any left as it was is put to
    him with its picture.

**Lessons 34 to 62 have no short line here yet** (`[CHECK-TOOLS-HARDEN]` (w)). They count at sizing all the same: check
the scenarios against each in §7.11.

63. A save's answer, or a count, set beside the screen, the Undo steps and what is saved after a reload: the save inside
    another save refusing (the code acts on that "no"); a press repeated, which answers yes and changes nothing; a count
    with everything already there and nothing new possible.
