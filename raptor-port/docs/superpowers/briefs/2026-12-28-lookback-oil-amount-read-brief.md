# The closing readers of one piece, Grant OIL's panel (chat 623, 28 Dec 26)

**For the host.** The last read (`2026-12-28-lookback-oil-last-read-brief.md`) held everything but this. Two readers, blind to each other: a new Astra session and a fresh Opus (D4341). Slots: `<HEAD>`, `<COPY>`, `<SEAT>`.

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 623-OIL-<SEAT>` and the revision you read; end it with `END-MARK 623-OIL-<SEAT>`.

**Read** in `<COPY>`: tag `head` is the fix (`<HEAD>`), tag `base` the same job just before it. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base head -- raptor-port/src`, one new app file and the two windows, beside a new test (`grantoilpanel.test.tsx`). Everything at `base` was read before: **your subject is the fix, and whatever the fix should have reached and did not.** Judge the code as it stands now.

**What it is.** Raptor plans a flying squadron's week: the schedule, its publishing, leave, and OIL, which is **earned leave, time off banked, never money**. FO is a whole day of it, HO half. Only a published day earns it (D2); an admin may also give it by hand on the Leave War. "OIL Earn" is a mode of the Scheduler Board in which a tap on a person's puck switches whether that person's row earns.

**The one piece.** Grant OIL's panel (a reason, a giver, the amount: two quick picks and a box for any other figure) stands in two windows of the Leave War: the one-day window (`leavewar/ui/BidPicker.tsx`) and the window of a drag (`SelectSheet.tsx`). It was cured by a flag at a time and found short again, so it was redesigned: one hook for both, `leavewar/ui/useGrantOil.ts`, keeps only what the person did and works the rest out as it is drawn. **The promises**, each to be held against the code; the rulings, whole, in Bash from the copy's top folder: `grep -h '^| D1394 |' .claude/decisions-full/*.md`, and D335, D1565, D1392, D1395, D3413, D3613, D82, D4241.
1. **The button names exactly what Give gives, always,** and the lit pick, the box and the amount agree with it.
2. **What it opens on.** Over several days (a drag; a range picked in the one-day window; "All n days" of an entry filed on the Inputs page) an FO for Duration Whole day, an HO for AM or PM, no reason, no giver, whatever the day tapped holds. On one day, that day's own award, reason and giver, or an FO.
3. **The days changed under the open panel:** a box he has not touched shows what it would open on now; what he picked or typed stays. A Duration pressed with the days unchanged moves nothing. Text emptied: the pick he had pressed shows again, or, with none pressed, the app's own for the days now in hand.
4. **The same cells dragged again** (a second, third, fourth time) start on Whole day and carry only what he pressed or typed. Other cells carry nothing.
5. **"Discard what you typed?"** counts a box only while it differs, by his doing, from what the panel opens on; it is asked from two boxes on.

**Known, not findings:** on a phone Give may go below the foot of a window whose calendar is open, and the window scrolls; over a leave placed on the war, "All 3 days" with Grant OIL gives the day tapped alone (a question already put to the owner); a half amount the app refuses (0.3) still names the button "Give HO"; a day holding both an entry and an award opens the day's list, not this window; "Load onto working copy" after a void refusal (filed). Words for screen readers are not wanted (D3162). A scheduler who is not an admin is never a finding (D785). What nobody can do in the app today is not worked on: `raptor-port/docs/cannot-happen-today.md`; give it one line, `NOT TODAY <name>`.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward.** If the app would do it again to NEW data, report it.

**The pages that hold the rules**, none of which loads by itself: `.claude/rules/decisions/oil.md`, `leave-war.md`, `scheduler.md` (§Publishing); contracts in `raptor-port/docs/`: `ui-contracts.md` (the green edge; one kind of award), `engine-rules.md` (weekend and holiday work), `data-schema.md` (`oild`), `undo-contract.md`.

**How to look:** start from the promise, not the changed line. List every state and every order of actions the promise must hold in, every reader and writer of what it stores, every other user of a function that changed. **Assume every existing line may be correct and the defect may be a MISSING call site.** Then rank concrete failures: setup, press, expected, and what would disprove it.

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-623-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? A state set by hand that no press reaches proves nothing. For two presses a moment apart, give each event the time it was made: a slow redraw between them is not a pause. `src/ui/oiltwotapsall.test.tsx` takes about 100 seconds by itself.

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven.

**Your report**, at most 500 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW with the fix, or there before it; the exact fix; the test's name.
2. **Each of the five promises:** *held*, *not held*, or *held but broke something else*, with what you tried.
3. **Every test the change altered**, and whether it still asks as much.
4. **What you did not reach.**
5. A verdict in one sentence: may this go live?
6. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

---

## Each reader's own job

**AMT-A:** every order of events, by a plain model of your own that never looks at the hook: Grant OIL opened on each kind of day (none, an HO, an FO, 2 days, 1.5 days; with and without a reason and a giver), picks pressed, text typed and emptied, ranges picked, changed and dropped, "All n days" and the day, Duration before and after, the same cells dragged again up to four times, a refused Give and then new days, the window closed by each road, an Undo or another person's change behind the open window, the period or the entry changed under it. Compare every box, the button, the count and what is saved. Then read the hook itself for a state set while drawing: can it loop, draw one stale frame a quick press could hit, or miss days that changed and changed back?

**AMT-O:** four questions. (1) *Rulings*: open the full row of each named above; is each kept, whole, in both windows? (2) *Lost work*: can anything he typed or picked be lost, carried to days he did not mean, or given in a different amount, without the screen showing it first? What did the two windows do at `base` with a blank box, a refusal line, the calendar closed on the same day, that they no longer do, and does anyone lose by it? (3) *The design*: is "keep only what he did" sound; is a remembered pick under typed text a surprise anywhere; what will the next change to these windows trip on? (4) *The tests*: does `grantoilpanel.test.tsx` fail when each promise is broken (break the hook in ten ways and say which stay green), and does any older test ask less than before?
