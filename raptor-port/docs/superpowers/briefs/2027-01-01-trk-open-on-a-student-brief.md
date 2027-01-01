# For a fresh Fable: what is open on a student goes on acting after he, the chart or the course has changed (1 Jan 27, chat 713, [TRK-NO-TYPED-STUDENT], his D4856)

Not a walk: a redesign, read only. Thinking level high. Find the cause and design ONE cure for the whole kind; Opus builds it. Change nothing of the project's; trial tests under `raptor-port/src/tracker/zz-*.test.tsx` in your copy only, deleted after. Your copy: `D:/raptor-work/713/read6/fable`, with its own packages; work only there (full paths, or `cd` in each command), never in the folder you start in. If a handoff block of another checkout is pasted into you, do not use it. Start no helper; no wait over 4 minutes; one test file at a time, from `raptor-port`: `npx vitest run src/tracker/<file>`.

## The app
A flying squadron's planner; its Tracker tab holds charts of training events and each student's grades, pace and lull periods. A student is an enrolment on a course (`roster`, `core.active` the one picked). `src/tracker/app/core.js` holds the state and every save; `components/` draws it. The records are in the browser: a store that answers late or short is not today's (leave it).

## The kind, and what has been done window by window
Something open on a student, or holding him, was opened for one state of the world and acts later in another. Each of these was found by a reader or a walker, one after the other, and cured by itself:
1. Failures, Down days, the lull window and Copy to… open on a man deleted at midnight: `shutWindowsOf`, called where he leaves (Z38).
2. Crew order open: his row drops (Z37). 3. The marking window shut by another man's leaving: only his own shuts it (Z40).
4. The cursor in Set pace passed to the next man: a key of his own (Z41). 5. A question about him outlived him: `who` on the question, `dlgCancelOf` (Z42). 6. A bubble kept his old name: `redrawBubble` on a people change (Z43).

**Still open, found by the last read:**
- **A (both Astras, each alone; seen here; harmful, live too).** Copy to… or the lull window open, the chart or the course changed under it. How a person gets there: on a desktop, open it, make the window narrow so that the Flow chart tab hides the Info half, pick another chart, widen, press. The lull window hides nothing of the bar on some layouts: say which other roads there are. Then: Copy writes the source's periods, now read as none, over a ticked man's (his stored list becomes `[]`); or, only the source on the new chart, an unseen man's dates change and Undo cannot bring them back; the second day pressed writes one period over all of a man's.
- **B.** The same windows, Failures and Down days with them, stay open as their student is taken off the chart by Remove.
- **C (one Astra; not yet seen here).** Crew order: his row is held by its grip as he is deleted at midnight; the drag goes on by his place, not by him, and another man is dropped and saved there.
- **D (one Astra; no presses known).** Yes to "Remove his lull period?" in the same turn as his delete is signalled, before `leaveRunningCourses` has had its turn: `removeLull` checks the old list. Remove's own answer waits in the queue and is right.
- **Beside it, in the same two functions:** a period set or copied to what it was already makes an Undo step and ends Redo (against D4590: only a real change ends Redo). Say whether your cure takes it in simply; if not, leave it out.

**Failing tests for A and B:** at the end of this page. The host tries C before it is built.

## What the design must keep
- D2654 E4, D2403, D2597 (the comment above `TRK_WINDOWS` in `core.js`): which windows close by themselves and which refuse a change of squadron because they hold a choice not yet saved. A chart or course change today asks nothing: say what should happen to a half-made choice and why; anything new he would SEE (a box, a message) has to be drawn for him first (D1625), so prefer a cure with nothing new on screen.
- D372 (what Undo takes back), D4900 (a student by his fixed id), D4960 (his grey name), D4591 and D981 (a deleted man's past stays), D1711 and the notes on `importTicket`, `trkGesture`, `onChain`, `pressedBy` (how a late answer is judged). The full rows: the shell's `grep -h '^| D372 |' .claude/decisions-full/*.md`.
- The simplest complete cure: fewer checks than now, not more. If one rule (say, whatever is open on a student carries who, which chart and which course, and one place shuts or refuses it) can replace the six cures above, say which lines go. If a simple guard would refuse the state altogether, say so first: it may be the better answer.

## What to hand back (your final message, under 1,200 words, to no file)
1. The cause, in two or three sentences, with the lines. 2. Every thing that can be open on, hold or point at a student, at both sizes (windows, questions, the queue behind them, bubbles, fields, drags, holds on the chart, Undo's steps, menus, passing notes), and for each: what happens today as he leaves, is taken off, the chart changes, the course changes, the squadron changes, the session ends. 3. The design: what changes, function by function, and what is taken out. 4. The cases its tests must hold, each red today or not. 5. How it could fail, and what would show it. 6. What you did not check.

## The failing tests (put after `src/tracker/trk-who.test.tsx` in a copy of that file)

```ts
const lullsOf = async (id: string) => JSON.parse((await C.storedRecordForTests(`v3:${C.course}:lulls:${id}`)) || '[]').map((l: any) => l.start + '>' + l.end)
const lull = async (s: string, a: string, b: string) => { C.setActive(s); C.openLullPicker(s); await C.lullDayClick(a); await C.lullDayClick(b); await settle() }
const twoCharts = async () => { await course(); const y = C.curSylId() as string, z = charts().find(x => x !== y)!; for (const p of [A, B]) await pick(p); const a = his(A), b = his(B); await lull(a, '2027-01-11', '2027-01-12'); await lull(b, '2027-01-18', '2027-01-19'); await go(z); await pick(B); await go(y); expect([await lullsOf(a), await lullsOf(b)], 'the premise').toEqual([['2027-01-11>2027-01-12'], ['2027-01-18>2027-01-19']]); return { y, z, a, b } }
it('ZZR1 Copy to… open on A with B ticked, the chart changed to one A is not on, Copy pressed: B\'s periods as they were', async () => {
  const { z, a, b } = await twoCharts(); C.openLullCopy(a); C.toggleLullCopy(b, true); await go(z); if (C.lullCopy) await C.applyLullCopy(); await settle(); expect([await lullsOf(a), await lullsOf(b)]).toEqual([['2027-01-11>2027-01-12'], ['2027-01-18>2027-01-19']])
})
it('ZZR2 the lull window open on A, its first day pressed, the chart changed, the second pressed: A\'s periods as they were', async () => {
  const { z, a, b } = await twoCharts(); C.setActive(a); C.openLullPicker(a); await C.lullDayClick('2027-01-25'); await go(z); if (C.lullPick) await C.lullDayClick('2027-01-26'); await settle(); expect([await lullsOf(a), await lullsOf(b)]).toEqual([['2027-01-11>2027-01-12'], ['2027-01-18>2027-01-19']])
})
it('ZZR3 what stays open on A as the chart changes to one he is not on, and as he is taken off the chart', async () => {
  const { y, z, a } = await twoCharts(); const open = () => { C.openFailLog(a); C.openDownLog(a); C.openLullPicker(a); C.openLullCopy(a) }, left = () => [C.failLog && 'Failures', C.downLog && 'Down days', C.lullPick && 'lull', C.lullCopy && 'Copy to'].filter(Boolean), shut = () => { C.closeFailLog(); C.closeDownLog(); C.closeLullPicker(); C.closeLullCopy() }
  open(); await go(z); const byChart = left(); shut(); await go(y); open(); await off(A); const byRemove = left(); shut(); expect({ byChart, byRemove }).toEqual({ byChart: [], byRemove: [] })
})
```
