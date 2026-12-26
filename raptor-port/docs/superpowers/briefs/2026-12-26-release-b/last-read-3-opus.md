**BLIND-READ-611-LAST-3, seat 3 (Opus).** I cannot read my own thinking setting from inside, so I cannot confirm "high". Please check it on the start call. I met no other reader's conclusions. I did see their working file names when I listed the `work` folder, and opened only the order.

## Verdict
One small finding: a name left blank. I found no hidden change, no crash, no wrong number, no wrong name and no security fault.

## Finding 1: a Leave War change to the next day leaves a published day's line with no name (RARE to occasional)
**Presses**
- Ranger's leave on Thursday 16 Jul is approved, and Thursday is published by Saber.
- Hunter signs in and approves Ranger's Friday on the Leave War. The leave becomes one record, Thu to Fri.

**Result**
- Thursday rightly reads "1 pending": "Ranger · LL, till 16 Jul → till 17 Jul".
- The name and time are blank, so the line sorts to the bottom.
- It should read Hunter, 11:00, at the top.
- The same happens when Hunter deletes the Friday of a two-day leave on the Leave War.
- The same stretch made on the Inputs page names Hunter correctly.

**Why it counts:** D99 asks for who and when "where the app knows", and D119 asks for newest first. The app does know here. The Leave War's history line keeps the leave's id and the day.

**Cause:** in `historyFor`, `input()` reads an approve, delete or take-back line only as "on this day or not". It never records the new last day unless the line is a "moved" one.

**Severity:** it hides nothing and the number is right. It is better than before the patch, when this line named Saber, the wrong person.

## Read and found sound
**His rulings, part 1 (ALL AVAIL)**
- I compared the crowd line with a plain-hours yardstick of my own, on an ordinary day and one that earns OIL.
- Acts: re-time, move, cancel, remove, jobs, leave, and a meeting with ALL AVAIL in or out.
- 360 rounds, 1,788 checks, 0 disagreements. 48 ambiguous checks (two ALL AVAILs moving at once, or one moved from or to a cancelled row) were left out.

**His rulings, part 2 (names)**
- I photographed the whole day after every act by two hands, with Undo and Redo.
- Acts: seats, desks, sims, moves, swaps, texts, times, cancels, rows added or removed, notes, and a meeting's people and details.
- About 20,400 lines, 0 wrong names. My yardstick differed on 12 lines of one round, and the app was right: a jet's own cancel was credited to whoever cancelled it.
- With saved plans switched and versions loaded: 4,112 lines, 0 wrong names. 11 more differences were my yardstick's error, since corrected. 10 lines were unnamed; those I looked at followed two plan switches in a row, which the brief allows.
- In-time and traffic lines: 945 of 945 right.
- 21 single acts on inputs all named rightly: sick leave over leave, own hours, meeting off and on, deleted and filed again, and so on.
- An amendment withdrawn, a person archived afterwards, and leave approved and moved on the Leave War that same day all named rightly.

**Part 3 (landing):** read only, code and tests. It fits D733.

**Security**
- Nothing in the patch writes a record, a signature or a right.
- Typed markup in names, remarks, notes, callsigns, wave titles, input titles and history names came out as plain text.

**Old or garbled history:** 700 saved histories with missing or junk fields, loaded as a reload does. The list opened every time with every line.

**Cost (middle of 25 draws, 42 waiting lines)**

| History | Before the patch | Now |
|---|---|---|
| 50 lines | 7.0 ms | 5.8 ms |
| 2,000 lines, all on that day | 5.4 ms | 9.9 ms |

The count alone takes 3.6 ms and does not read the history. "Before" is the old list on the new count.

The change's own two test files pass: 81 and 27.

## Not checked
- The running app on a screen.
- Another squadron in view, or a week not on screen, beyond reading the code.
- Crowds with SANS people or postings in my own rounds; the change's own tests cover them.
- Crowd rounds across saved plans or a loaded version.
- The full test suite.

## Failing test
In `src/ui/zz-seat3-war.test.tsx`. It imports `useMsqWorld, signInAs, PID, on` from msq-world, `setCell, setBidState, setRole, closeDates, getState, changeAbsenceById` from the Leave War store, and `pendListHTML`.
```ts
const THU = 3, W = '2026-07-16', F = '2026-07-17', M = PID.ranger
const as = (who: 'saber' | 'hunter', h: number) => { signInAs(who); setPage('editsched'); setBoardDay(null as any); setRole('admin'); on(15, h) }
const approve = async (iso: string) => { setCell(M, iso, 'LL'); setBidState(M, iso, 'approved'); await settle() }
const start = () => { INPUTS.splice(0, INPUTS.length, ...(INPUTS as any[]).filter(x => !holds(x, M))); as('saber', 9); const p = getState().period; closeDates(p.start, p.end) }

it('Thursday out with Ranger on leave; Hunter approves his Friday next to it on the Leave War', async () => {
  start(); await approve(W); await publish(THU)
  as('hunter', 11); await approve(F)
  expect(lines(pendListHTML, THU)).toEqual([expect.stringContaining('Hunter15/7 11:00')])
})
// got: "Ranger · LL | “till 16 Jul” → “till 17 Jul” | "        (the list of before: "… | Saber15/7 09:00")

it('Thursday out with Ranger on leave Thu and Fri; Hunter deletes the Friday on the Leave War', async () => {
  start(); await approve(W); await approve(F); await publish(THU)
  as('hunter', 11); const r = leave()[0]
  expect(changeAbsenceById(M, F, String(r.iid), 'removed')).toBeNull(); await settle()
  expect(lines(pendListHTML, THU)).toEqual([expect.stringContaining('Hunter15/7 11:00')])
})
// got: "Ranger · LL | “till 17 Jul” → “till 16 Jul” | "
```
My tests stay in the copy as `zz-seat3-*`. The "tally" and "cost" tests fail on purpose, to print their figures.

FIND 1 | TODAY | Saber, then Hunter ; Leave War, then Edit Schedule's changes window ; Saber approves Ranger's Thursday leave on the Leave War and publishes Thursday, signs out ; Hunter signs in, approves Ranger's Friday leave on the Leave War, opens Edit Schedule, presses Thursday's "1 pending": the line has no name or time | D99: breaks it
