Fresh, blind Opus read of fix round 1 (commit 74a13bc99, built on 11834c722), D3360 + D3363, bell section [MSQ-S3-BELL]. I worked from the code and `git show` in D:/raptor-work/chats/guard-323 only. No file changed, nothing run.

**Verdict.** Fix 1 is right and complete. Fix 2 does what the commit says, but the reason recorded for where the line is drawn does not match the code for one kind of line. That kind's change from "drops" to "keeps" has no test, and the page line he reads is now stale. Three findings and three small notes follow.

## Findings

**F1. The full row's stated rule and the code disagree for a line of a squadron his pages may never be.**
- **Cause.** D3363's full row (.claude/decisions-full/people-accounts.md) draws the line like this: "his own account's line, which opens nothing by design, D2309, still drops it: D3368 names a line whose target is gone".
  - The code, `ui/topstate.ts` `openNotice`, also keeps the slide on the `where === 'no'` branches. These are a posting line, a Leave War line or a holiday line, plus the `sqplan` `!page` branch, for a squadron `ownPageMayBe` refuses.
  - The commit message and ui-contracts.md list this case too ("a squadron his pages may never be").
  - That line's target is not gone. It opens nothing because of his rights, which is "by design" in the row's own sense. By the recorded reasoning it should drop the slide, like the account line.
  - Before this fix it did drop (`read()`). So the fix widened D3368 past its words ("its input since deleted"), and the recorded reason does not cover the widening.
- **Concrete failure.** Hunter is admin of 142 with a Plan of 149, so Display is his (`AdminPage` shows it to anyone whose bell carries more than one squadron). An old Leave War line of 150, a squadron he has since left, is in his bell.
  - He slides 149 on Display, no Save, then taps the 150 line.
  - `enterForLine` returns 'no', the line is marked read and the slide stays.
  - His own account's line in the same state drops the slide. Both open nothing "by design", and the row says they behave alike.
- **Exact fix (pick one, then make the question to him name the case):**
  - (a) Code follows the row: in the `where === 'no' && (postOf(n) || isWarNotice(n) || kindOf(n) === 'oilhol')` branch and the `sqplan` `if (!page)` branch, call `read()` instead of `markNoticeRead(n.id)`. Only the target-gone lines then keep the slide: the `lineOpensNothing` first check and its belts for input gone, man gone, and unknown kind.
  - (b) The row follows the code: rewrite the D3363 full row's parenthetical, and the question in the night's report, to say every line that opens nothing keeps the slide (input gone, man gone, a Plan line with no row, an unknown kind, a squadron his pages may never be), and name why his own account's line is the exception.
  - Either way, the question put to him must list the `where === 'no'` case explicitly. Today it reads as covering only the deleted-input case.

**F2. Two behaviour changes in this fix have no test.**
- **Cause.** The only new keep-test is an input's line with the input gone, which goes through the `lineOpensNothing` first check. Two other changes flipped from drop to keep with nothing holding them:
  - a posting line whose man is deleted or a placeholder, and a Plan line with no row (both through the `lineOpensNothing` first check);
  - the `where === 'no'` branches.
- **Concrete failure.** Someone later puts `read()` back in the `where === 'no'` branch, or in the posting part of `lineOpensNothing`. The doors file stays 9 of 9, and the behaviour he will rule on changes unseen.
- **Exact fix.** In `src/ui/msq-s3-display-doors.test.tsx`, add:
  - one test with a `po` line whose `who` is deleted (`PEOPLE[who].deleted = true`): read, slide kept, no note;
  - one test of a line of a squadron `ownPageMayBe` refuses (an admin who is not master, or a squadron he has left): read, and the slide kept or dropped as F1 settles.
  - Both titles name D3368 / D3363 and "reading, put to him", like the existing one.

**F3. The People & accounts page line he and every chat read is now untrue for the build.**
- **Cause.** `.claude/rules/decisions/people-accounts.md` line 216 still says a slide not saved never stops "a bell line …: each goes through, the slide dropped". The build now keeps the slide for lines that open nothing. The clash is written only in the full row, which no chat loads.
- **Concrete failure.** A later chat working from the page sees an input-gone line keeping the slide, takes it for a fault, and "fixes" it back. That undoes the D90 hold before he answers.
- **Exact fix.** Add a pointer to that line: "(a line that opens nothing keeps it for now — his D3368, the clash with D3363 put to him 11 Dec 26)". It is a rule line, so per D3473/D3470 Opus drafts it and a fresh Fable reads it.

## Small notes (not failures)
- **N1.** The `read` comment in `openNotice` lists "a squadron his pages may never be" under "lineOpensNothing and its belts below". It is a separate branch (`where === 'no'`), not a belt. The same comment says lines that open nothing are read "with markNoticeRead alone", without naming the account-line exception, which calls `read()`. Name both.
- **N2.** The test file's header comment lost a line break: "(put to him, 11 Dec 26).   Every press is …" sits on one line.
- **N3.** The input-gone test does not check that "That input is gone" is said (D3368's last clause). Its title does not claim it, so this is optional.

## Checked and cleared
- **The removed check only ever covered "Not saved".** `refusalAt` → `guardAsk` (ui/guard.ts) ignores the door and target and answers only `UNSAVED_ROW.open()`. Dropping `lineDropsSlide` changes behaviour only while "Not saved" stands, which is exactly finding 1.
- **No refused, stopped or waiting line can reach `read()`.**
  - `enterForLine` 'refused' or 'asked' (a Discard card, a Tracker question, a save going) returns first.
  - `ownPageRefused`, `ownSquadronRefused` and `ringAsks` return first.
  - Every page-opening branch calls `read()` only in the page door's `then`, which runs only on arrival.
  - The holiday line calls it only inside `ownSquadronFirst`'s `then`.
  - The `gone` path re-runs the tap, which stops at `lineOpensNothing` and keeps the slide.
- **D2594 is applied correctly.**
  - A line to another squadron is refused in `enterForLine` before any mark.
  - A holiday line while away from his own squadron is refused by `ownSquadronRefused`.
  - His own account's line has no squadron, asks no door and is correctly not refused. Dropping it there matches the Undo's behaviour in the same state, which closes the original finding 1.
- **Which branches drop.** Only two `read()` callers keep him on Display: his own account's line, and the holiday line with his own squadron in view, where the OIL list opens. Every other `read()` caller leaves the page, so Display is closed by the page change anyway, and the extra close is harmless.
- **`closeNamedForm('dispslide')` acts only while `row.open()`,** that is `workOn('dispslide')`, which follows `useGuardOpen`'s `counts = !!slid`. The guard.ts comment "only while it counts, a slide not saved" is true. An open row with no slide is left alone.
- **Undo and Redo are unchanged.** They drop only on `r.ok`.
- **The tests prove their titles:**
  - The 149-line test asserts the refusal note (`said` = ['line']), the line unread and the slide open. Without the refusal the line would enter 149 and its closing would drop the slide, so the assertion means something.
  - The own-account test's `dropped()` asserts no note, no card, no counted row and the saved colour, which proves "nothing said".
  - Both "failed before" claims hold when traced through the old code: the old check said "refused" under "Not saved", and the old first check called `read()`.
- **Imports.** `refusalAt` and `lineDropsSlide` have no remaining use in topstate.ts. `isUnread` is exported from state/noticeseen.ts.
- **Text checked.** ui-contracts.md's new paragraph matches the code, apart from F1's question of where the line is drawn. D3363's full row correctly says a line refused under "Not saved" stays unread and closes nothing.
- **Not raised (outside this fix, or excluded by the brief):** stored data only (D56), a scheduler who is not an admin (D785), screen readers, and Fable's N1 about the keys, which is filed separately.
