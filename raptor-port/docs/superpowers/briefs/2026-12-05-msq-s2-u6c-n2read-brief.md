# The read of Fable's N1 and N2 (chat 248's night, 5 Dec 26) — S2's card answers

You are a fresh, blind reader. You have seen no walk, no handoff and no other reader's report. Read only; change no file
of the repo. If your tools refuse a report file, give the whole report as your final message, first line your model.

**Your copy:** the folder your prompt names — an export of `3803b958d` on `claude/msq-s2-u6c-242`. The change:
`READ-FIX248.patch` (`git diff 8658ff428 3803b958d -- raptor-port/src`, UI) and `READ-LW.patch` (the Leave War tests).

## What it does
- **N1, tests only:** four cases added — `src/leavewar/postout-outcomes.test.ts` (PO9: a SANS posting that ran, changed ON
  its date to Overseas Sqn — tick lifted, archived; to Delete — gone; an Overseas Sqn ahead changed to SANS today — SANS,
  not archived) and `src/leavewar/postout-takeback.test.ts` (D1710: the "now SANS" line taken back on a change to Overseas
  Sqn). They restore cover lost when older cases were turned into refusals (his D3164: no posting with no outcome).
- **N2, a behaviour fix:** `src/ui/UsersPanel.tsx`, the effect that opens a squadron picked while Users is on screen at
  its top (his D3222, the builder's call). Before: skipped whenever a bell landing's ring was on (six seconds), so a pick by
  hand inside those seconds left the page where it stood. Now: skipped only for the landing that came WITH this pick (the
  ring's `seq` new on this draw — `ringSeq`, `ringBefore`). The effect's other duty — the top asked again on the next two
  frames, cancelled by his own scroll or a jump — is unchanged.

## The questions
- Do N1's cases assert what they claim, through the same doors the app uses (no store write standing in for a posting the
  app would refuse)? Is any assertion weaker than the case it sits beside?
- N2: a landing that comes with the pick but a draw later (a pick held by a save in flight, or the Tracker's question); a
  second landing on the same man; a landing on another squadron while Users is hidden; the ring ending; leaving Users and
  coming back; the phone. Does any now scroll to the top over a landing's own scroll to the man's row, or fail to?
- Does the deps change (`ringPid` → `ringSeq`) re-run the effect where it did not before, and does its cleanup then cancel
  something it should keep?

## How to report
As before: a finding is a concrete failure written as a failing test first (or NOT RUN if you cannot run tests); not a
finding: stored demo data (D56), a scheduler not an admin (D785); jsdom has no layout — say where a claim rests on a real
browser. Then explicit negatives, what you could not check, a three-question tidiness note on the changed lines.
