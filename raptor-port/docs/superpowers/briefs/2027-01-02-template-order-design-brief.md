# Design: a day template never changes the order of the day's inputs (brief for a fresh Fable, 2 Jan 27)

You design; Opus builds. Change no file of the app or its documents; proof tests, if you need one, go in `raptor-port/src/zz-design/` and are deleted after. One short unit test file at a time, from `raptor-port`: `node node_modules/vitest/vitest.mjs run --project raptor <file>`; no whole suite, build or browser. Never start Node with an encoded or inline loader. One wait in a step, 4 minutes at most. Start no helpers. Commit nothing. Thinking level: high.

## What he chose
2 Jan 27, to Question 16, *"Ok let's go with no"*: loading a day template never changes the order of the day's meetings (every input on the Ground Programme). His words and what he was told: `raptor-port/docs/superpowers/briefs/2027-01-02-template-order-his-words.md`. Told him: REVIEW 13:00 stays above LUNCH 12:00 after a template; Auto sort then turns amber and one press tidies; the two no longer swap at a pick of another plan because of a template; the template's own lines keep their saved order; the inputs fit in among them "by keeping both lists in their own order and each time taking whichever next line starts earlier, nothing remembered".

Rules beside it (full rows: `grep -h '^| D4882 |' .claude/decisions-full/*.md`, the same for D5000, D4885, D4785, D4883): only a drag, Auto sort or Sort all moves a line that stands there; an input that comes on goes to its time; a pick never turns round two inputs nobody moved. The names plan, `raptor-port/docs/superpowers/plans/2026-12-28-lookback-published-names-plan.md`, §14, is the last design of this piece; its faults before are in §12 and §13.

## As it is built now
`raptor-port/src/engine/daytpl.ts applyDayTpl`: the template's lines replace the day's, then `placeRows(nd, [], the day's input rows)` puts each input at its time, and `forgetPlaces(nd.dt)` empties the neighbours each input remembers (`Came.over`, `Came.under`), which are used for an input whose row no stored day holds yet (a member's filing saves no day: D1751, `overlay.ts viewOfWeek`). Door: `ui/board.ts pickDayTpl`. Refused on a day that is out (D96).

## Cases the host sees; find more
1. **A line with no time.** The plain merge told to him, taken literally, treats it as last: a template whose first line has no time would send every input above BRIEF 10:00, out of time order although the inputs were in order. Say how a line with no time goes (an input with none too), keeping both orders, and keep it simple.
2. A template whose own lines are out of time order, or has none; a day with no inputs; equal times (a typed item stands above an input at one start: D4882).
3. Both lists in time order: the result must be exactly what Auto sort gives, as today.
4. Inputs on the Common Programme (ALL AVAIL: `onCommon`), which stand there by start and keep a stored place; `kept` rows (today left out of the carry).
5. An input whose row no stored day holds yet, filed by a member: which row does `cur` hold, and what does it stand beside at the next working-out (`viewOfWeek`), after a new time given to it or another, after a reload? `forgetPlaces` sends it to its time: that can turn two inputs round. What should its remembered neighbours be after a template?
6. The day's other plans (`Came.plans`, `drafts.ts levelGround`, `parkedAsNow`): what is kept for the plan the template was put on, while it is the live one and once it is parked; then a pick back and forth, a copy, a look.
7. Undo and Redo of the template; a second template on top; a template, then a published version loaded, then the template's plan picked.
8. The other squadron's inputs; an input covering several days, whose row stands on this day.

## Hand back, in your final message, under 1,200 words
1. **The rule**, in one or two sentences a scheduler would understand, and anything in it he was NOT told (he will be).
2. **The design:** the exact algorithm in short pseudo-code, each function and file it touches, what goes. The simplest complete one: nothing new saved unless a case above cannot be met without it, and say which.
3. **Each case above:** what happens, and why it is right.
4. **The tests:** each as set-up, presses, expected list; which existing tests must be restated, by file and name (`ui/ground-*.test.tsx`, `ui/plan-*.test.tsx`, `ui/load-inputs.test.tsx`, `engine/daytpl.test.ts`), each with what it expects now and then.
5. **What could still go wrong**, what the readers and the walk should press hardest, and what you only assume.
6. If you think the design should be refused or simplified further, say so first.
