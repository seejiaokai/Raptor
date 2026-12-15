I'm Opus 5.5 (claude-opus-5-5), the fresh Opus reader, working blind to the other two. I changed no file. The one thing I did beyond reading was a `git fetch` of `origin/main`, which only updated the remote pointer: `main` is 14 commits ahead, as the plan says.

I read the brief, `design.md`, `build-plan.md`, the full rows of D4073 and of D3954–D3958, D3466, D4047, D4049, D736, D109, D113 and D338, and the scheduler page §History and undo. In the code I checked `rowTouches`, `logEdit`, `logAction`, `elogRowsForDates`, `linesOf`, `isNewToMe`, `markSeen`, the Undo/Redo line writer, the input line writers, `placeOf`/`isList` and the sign line.

## Findings, most severe first

**1. Hidden change: "your own later change" is not tied to the same day (§3.6; plan step 3, items 4–5).**
- **Steps:** Hex clears Monday's CUR CK box. Later, without having looked, Saber signs Tuesday's CUR CK herself.
- **What it reads:** both lines settle on `sign:CUR CK`, a string that is the same on every day. Saber's line is later and her step stands, so Hex's Monday line is settled. Monday reads nothing.
- **What it should read:** "1 new" (D4049, D4073).
- **Same hole:** any key with no hidden row id carries only a day index, so it repeats every week. Saber editing next week's Thursday would settle Hex's change on this week's Thursday. The week count prefixes addresses with the date but says nothing about settle keys.
- **Fix:** M settles L only if `rowTouches(M, D)` for the day being counted. In the week count, prefix settle keys with the date as well. Add a test for each case.

**2. A rule read differently (§3.5, reading 1; case 9; T-U4).**
- **Steps:** Saber saw Hex's move. Hex presses Undo, then Redo; she sees neither.
- **What it reads:** nothing.
- **What it should read:** D4073 says "Someone else's Undo or Redo of a change you saw counts", and a change and its Undo cancel "only if you saw neither". That gives 1. A move dragged away and back by hand reads 1 under the same ruling, so the design treats Undo/Redo and hand put-backs differently.
- **Fix:** count it as 1. That also simplifies §3.5 (finding 9). Otherwise put it to him before building, not as a reading.

**3. Hidden change: what happens when a line has two settle keys (§3.6 condition 2, §5.3; plan `settle: string[]`).**
- **Steps:** Hex changes a meeting's start and end in one save. The times line gets both keys (`…:s`, `…:e`), and so does any old line without `pv`. Saber then changes only the end.
- **The risk:** "equals the settle key" is undefined for a list. Built as "any key matches", Hex's start change is settled and hidden.
- **What it should read:** "1 new" (D4049, exact detail only).
- **Fix:** L is settled only when every one of its keys is covered by a later standing line of yours on that day. Add a test.

**4. Hidden change, and the window can't clear it: an Undo or Redo with no line on that day (§3.5).**
- §3.5 calls an event "unseen" only through its lines on that day. An event with no line there counts as "known", so a seen change whose Undo line is missing from that day reads nothing. The window doesn't list it either.
- The Undo writer (`changelines.ts` ~697) gathers its step's days from `date..end` only. `rowTouches` also uses `wdate`, `wend` and `days`. Today the forward changes mostly cover the gap (inputs, plan notes), but nothing guarantees it, and W11 adds a new `wdate`.
- **Fix:**
  - the Undo writer adds every day `rowTouches` gives for the step's lines;
  - §3.5 ignores an event that has no line on that day, rather than treating it as known;
  - one test with an input moved between days and one with a note moved between days.

**5. Plan step 3.2 cannot be built cleanly.**
- Exporting `linesOf` for the pairing makes `changescount` import `changesmodel`, which re-exports from `changescount`: a circular import.
- `linesOf` also runs `words()` on every line, which reads live labels (`inpLabel`, `INPUTS`, `labelToTitle`). The count would read the live schedule through the back door, and the import-list test (T-K1) would still pass.
- **Fix:** move the pure pairing check (seq, date, person, time, off/on, `placeOf`) into `changescount` or `editlog`, and have `linesOf` call it.

**6. Built ahead of his answer (§3.7; plan step 3.4; T-P1).**
- Folding signatures into a publish ships as the default (`SIGN_FOLDS_INTO_PUBLISH = true`) before he answers Q2.
- The standing rule (D4049, restated in D4073) is that each box counts once until marked seen, which gives 5. Folding departs from that.
- **Fix:** default the switch to off until he answers.

**7. Hidden change risk: crowd or seat decided without the live input rows (§2 rows 6/7; plan 3.1).**
- `placeOf(k, inputRows)` treats a ground row made from an input (D736's single shared row) as a list only when it is given the live set of input rows.
- Without it, the head place reads as a fixed seat `g:d.r`. If person-key lines are ever written on such a row, Saber replacing the man who shuffled up would settle Hex's "Bane taken off" through `k:` and hide it.
- **Fix:** the plan's check should name this case. Either prove these rows only ever write input lines (row 15), or tell list from seat from fields on the line itself.

**8. Plan step 1: the audit test is too weak and too narrow.**
- "At least one line with this step" passes a W11-type hole, where the line exists but misses the day the change left. Step 1 adds that check for the calendar note alone.
- The sweep covers only the board's and the week's handlers. It misses the Inputs page edit window, the Leave War, the request-door drag, OIL sign and mode, Admin and the ALL AVAIL window.
- **Fix (simpler and stronger):** a test-mode check in the command funnel. For every command, each day its forward changes touch (the same day set the Undo writer computes) must get a line that `rowTouches` puts on that day. Run it across the whole existing suite.

**9. Simpler.**
- With finding 2 taken, §3.5 becomes one rule:
  - you saw no event of the step: its lines count only if the change stands now;
  - you saw any event: its details count while a later event is unseen.
- Drop the Q2 switch; build the ruled behaviour and add the fold in one line if he picks it.

**10. A reading presented as his ruling (§6.3).**
- "That is D4049's own example" overstates it. D4049 rules only what shows as new, and on which day.
- Dropping the meeting's Tuesday lines from Thursday's "All changes" (and perhaps from its History bubble) is the designer's reading. It removes history from the meeting's current day.
- **Fix:** list it among the readings he is told.

**11. Low.**
- Lines with no person attached (`!r.pid`) are never new. Confirm no writer that changes a day writes one. Row 23 lists "Cleared N items of old clutter" as counting, which contradicts this if that line has no person.
- Table order: the "whose" line carries `pl inp:<iid>:people` and `sub`, so row 15 catches it before row 16. Put row 16 first.
- Union-find over-joins and reads low without being listed. Example: Bane put on seat 1, moved to SODB, then Ace put on seat 1 reads 1 where pending reads 2.
- The person address should use the decoded man (`elogVal`), never the raw callsign.
- T-S5's "red today" is a guess; mark it "check".
- T-K3's 15 ms limit in the test runner may flake on GitHub.
- The scheduler page's "not built" markers for D4073's lines go stale with this build; the documents step should update them.

## Checked and sound

- "Mark all as seen" clears the count by §7.2, provided finding 4 is fixed.
- Moves count once by the pair.
- Crowds are filed by the man.
- The fold for a new or deleted item.
- One input counts once.
- The `whole:` mark stops a plan switch from settling.
- The publish-Undo exception.
- Main brought in as step 0.

**Verdict:** build with the listed fixes. Findings 1, 3 and 4 are specification holes that would hide changes, each closed by a stated rule and a test. Finding 2 is a reading that contradicts D4073's wording. Finding 5 must be settled before step 3. The architecture itself holds: lines only, addresses, folding and the bookmark.