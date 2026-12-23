**Read of 6035d5702b (Opus 5.6). The mend is right. Nothing must be fixed before his go-live word.** There is one small hole and three smaller points. I ran 13 figure cases and 6 own-row cases in throwaway repos, nearly all both committed and in progress. The tree is unchanged.

**1. The correct join: RIGHT.**
- Two held rows both gone, main bringing app code: passes committed and in progress. It also passes with code on both sides, and with a later notes commit on top.
- The commit before this one failed every one of these.
- The raise is still printed ("RAISED ... 4,700 to 5,000").

**2. A figure raised with app code in an ordinary commit: RIGHT, still fails.**
- Tried with the page's figure, a section row and a held row taken out, each committed and uncommitted.
- A raise made with code on the branch before `main` is joined still fails after the join.

**3. docsize.mjs's own rows in merges: RIGHT, same as 0c1dedfd7d.**
- Six cases, committed and in progress, gave the same result old and new: carried from main; neither side's value; a row deleted; another row set; moved with code before the join; no code on either side.
- Only the message differs. It now also names how-we-work-room.md for a merge, which can never be the cause there. Harmless.

**4. A figure raised unseen through a join: mostly no. One silent hole, LOW, can wait.**
- **Silent: a section row smaller than "Any other section" is deleted in the join.**
  - Case: "§Overnight runs | 900" deleted, so that section may now fill to 2,000. It passes with no message, committed and in progress. The commit before caught it when the join brought code.
  - Cause: `roomProblems` looks only at section rows that exist now, not at ones that were there. So a notes-only commit has the same hole, and it is older than this mend.
  - It cannot happen with today's table: all four section rows are above 6,000.
  - Fix, in the `up` list of `roomProblems`: replace `[...room.sections.keys()].map(` with `[...new Set([...room.sections.keys(), ...was.sections.keys()])].filter(n => names.has(n)).map(`. I ran it on five small cases: it catches this one, and dropping a larger row stays free. Add a test with it.
- **Seen but not failed: a raise in a join that keeps the branch's own earlier "Last tidied" line.**
  - 4,700 to 9,000 passed with only the RAISED line. The commit before failed it when code came too.
  - This is the known "later raises pass once Last tidied has changed", already filed under [WHEN-NEEDED-GUIDE-SIZE]. Add there that it now covers joins bringing app code.
- **Seen but not failed, and not from this mend: `main` lowered a figure and the join keeps the branch's whole old file.** It passes, printing RAISED with the old tidy line. Someone has to choose the old file on purpose. File it with the point above.
- **Until this job is live, `main` has no figures file, so there is nothing to compare with and no raise is announced at all.** If `main` is joined again before go-live, compare the table by eye with this commit's. It ends by itself once live.
- Caught properly: a raise in the join under main's own tidy line, and a raise brought in from another branch with the old tidy line.

**5. The rule lines: RIGHT, nothing dropped. One wording point, LOW.**
- **The page's new line** (a fresh Opus alone in the when-needed guide, no Astra) matches reading (4) of the row. It sits straight after the general line it is an exception to, and is marked as the agent's reading.
- **The row's two new "to be told" marks** are true and match how-we-work-room.md: the page may end near 50,000, not 38,000; a rule moved whole raises its new section's figure with no tidy owed. The first is a fair correction, since he was told "back down once the three are live".
- **AGENTS.md and guide-full.md:** true. Neither says "in a commit of its own", but the ruling they cite does.
- **raptor-port/CLAUDE.md:** "a code change never trims documents (D29, D4502)" cites D4502 but not its exception, so read alone it still says "never". Its full text and doc-structure.md, loaded in every chat, both state the exception. If the line's 350-character limit allows: "trims no document but How we work and its guide (D29, D4502)".
- **HANDOFF's "85 bytes free"** is right: 37,915 of 38,000.

**Not checked:**
- The real check on the real project, the self-test, the unit files, any build, and GitHub's run (as told).
- A base commit on GitHub older than the `main` that was joined: reasoned through, not run.
- Merges of more than two branches.
- The saved report file opus-room-last-read.md and record.md: not opened, to stay blind.
- Rule lines this commit did not change, except where a changed line leans on them.

Probes are in `D:/raptor-work/how-we-work-move/reader-mend/`: `cases.mjs`, its output `out.txt`, and `fix4d.mjs` for the fix above.
