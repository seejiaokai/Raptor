# The read of the simple "N new"'s two last fixes (a fresh, blind Opus, 25 Dec 26, for chat 595)

Its words, unchanged.

**No fault found in the two fixes on an ordinary day.** No signing, publish, calendar note, document, LATE mark or day title counts or shows NEW on any path I traced. Two low findings, one departure in wording under (c), and a correction to the rule line.

## Findings

**1. Low. An Undo or Redo of a change that wrote no line is NEW beside a heading with no number.**
- What happens: Hex moves a ground row with ▲/▼, or a member places a Leave War bid. Neither writes a line. He then presses Undo. Saber's day shows no number, but "New to you" lists "Undo — …" as NEW. A Redo does the same.
- Rule: 6. This is close to the known "change and its unseen put-back", but here the change is not listed at all.
- Where: `src/ui/changesmodel.ts`, `quiet` in `issueNews`. It falls back to the line's stamp only for Inputs-page kinds. In `newPlaces` the step has nothing to replay, so it counts 0.
- Older than both commits. `changes-fresh.test.ts` pins the bid case as `[0, 1]`.
- Certain from the code and that test for bids; by reading only for the ground row. Perhaps a few times a week. No change is hidden and no door opens wrongly.
```ts
it('the Undo of a row reorder, which wrote no line: no number, so nothing NEW', () => {
  put(undo(['p.s1'], { page: 'schedule', affects: true }))
  expect([fresh(), news().length]).toEqual([0, 0])   // today [0, 1]
})
```

**2. Low. A withdrawal goes uncounted once the issue's own publish line has left the history.**
- What happens: Saber issues AL1. An admin clears the edit history, or 2,000 newer lines push the publish line out. Hex withdraws AL1. Saber gets no "1 new" and no NEW.
- Rule: 3.
- Where: `issueNews`, `if (d.out.includes(ver) === on) return`. The issue was never seen going out, so taking it back is ignored.
- Certain by reading; almost never on an ordinary day. It does hide a withdrawal, so it deserves a backlog line. Who marked the issue seen cannot be recovered once the line is gone.
```ts
it('issued by you, its line cleared from the history, then withdrawn by Hex: 1', () => {
  put(mine({ ...AL1 })); ELOG.rows.length = 0
  put(row({ ...TAKEN1 }))
  expect(fresh()).toBe(1)   // today 0
})
```

## The three to judge

**(a) No harm found.**
- The press marks exactly the lines drawn for that day or week. The only extra ones since the change are the never-new kinds.
- It can mark something she was not looking at: those lines sit in "All changes", and notes, documents and LATE marks only under "Everything". For an issue, D4292 T4 wants exactly that. The others cannot count later.
- A marked document or LATE line also counts as proof she knew the input. I looked for a case where that settles a filing the same press did not already settle, and found none.
- I found nothing newly left behind to count. The known posted-man input remains.

**(b) Not by the letter.**
- D4292 T4 says only a press, or issuing it yourself, tells the app you saw an issue. An issue never marked seen adds nothing when taken back.
- `isNewToMe` treats everything before the account was made as known, so the new person gets "1 new" for an issue he never marked.
- This follows the app's rule that a new account starts with nothing new. It is rare, harmless and hides nothing. I would file it, not hold the release.
- Test: an account whose `seenFrom` is after Hex's publish, then Hex withdraws. Expect 0; today 1.

**(c) Yes, D4292 asks for those words.**
- Its worked example is itself an Undo: Hex takes AL1 back with Undo, and "New to you" shows "AL1 withdrawn", marked NEW; opening it shows how. D4296 repeats "only 'AL1 withdrawn' new".
- The bold rule sentence alone requires only the count.
- As built, the line reads "Undo — publishing a day", or "Undo — publishing an amendment" for an AL. It never says which issue, nor that it is withdrawn.
- D4567 parks how numbers are counted, not this wording. But the build order said no new words, and rule 7 keeps every line's words. So tell him it is a departure and file it. The count and NEW mark are right.

## The rule line

The new kinds match D4296. Four things are missing or loose:
- "or issued yourself" is dropped.
- "an issue you marked seen" should be "the issue you **last** marked seen". As written, two withdrawn could read as 2.
- Undo and Redo, and "never NEW", are not said.
- D4192, D4202 and D4292 are not cited.

Use:

> That simple "N new" compares what you last knew with what stands. Signing, clearing a sign-off, publishing, Inputs calendar notes, input documents, the LATE mark and day titles add nothing and are never NEW, nor are their Undo and Redo, with one exception. If someone else takes back, by Withdraw or Undo, the issue you last marked seen or issued yourself, that counts 1 until you mark it seen or the issue goes out again. Your own later change to the same place settles theirs; elsewhere theirs still counts [D4192,D4202,D4292,D4296,D4567,D4569].

Also, the "No hand-over button" line, which cites D4567, says the press "marks only the new changes" shown. The build also marks the never-new lines, as D4292 T4 needs for issues. Add: "and records that you saw the issue then out".

## Checked and found right
- **Withdrawals:** by button, Undo, Redo and Undo of a withdrawal; two taken back; reissue (the number is reused, so AL1 matches AL1); your own issue; an issue you missed; a press after the withdrawal.
- **Quiet kinds:** every line-writer in `changelines.ts` and every other `logAction` call, against the never-new list. A day title writes no line, nor does its Undo.
- **Inputs:** mixed saves, filing with a document, and your own document or LATE mark as proof.
- **One number:** heading, gold dot, ⓘ panel, day picker, top clock, OG tag and doors all read it.
- **Security:** a press writes only the signed-in person's own row, for the squadron in view. No line became visible to anyone new. The removed copy of signers' names has no reader left.
- **`unitsV2()`:** not touched by either commit.
- **Reversed expectations:** each follows D4192 or D4296; none weakened.
- **Runs:** `changes-fresh.test.ts` 80 passed; `draft-count-fresh.test.tsx` 77 passed.

## Not reached
- The running app.
- The window, doors and fix test files were read as diffs, not run.
- My three proposed tests were not run.
- `histbubble.ts` was only searched: it reads no "new" mark.
- D3956, D3466, D113 and D736 exist only in the archive, as replaced rulings; I read them there.
- I opened no other reader's or walker's report.
