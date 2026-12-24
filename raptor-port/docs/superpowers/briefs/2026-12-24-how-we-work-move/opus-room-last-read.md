READ OF THE LAST FIXES (D4502), `git show HEAD` = 811deb4e19. I changed nothing in the worktree and it is still clean.

**Verdict:** nearly ready. Every "before go-live" finding is fixed as meant, but one fix brought in a new fault, and it will hit the multi-squadron chat. Fix finding 1, and tell him the two extra things in finding 2, before his go-live word. The rest can be filed.

`node --test raptor-port/scripts/docsize-sections.test.mjs`: 64 of 64 pass.

## BEFORE GO-LIVE

**1. MEDIUM, new in this commit: joining `main` can fail GitHub's document check, and no later commit clears it.**
- **Where:** `ceilingMovedWithCode` in `raptor-port/scripts/docsize.mjs`, which now also watches the figures file. In a merge that brings app code, it fails any figure that is neither parent's.
- **Case B (run):**
  - The multi-squadron branch joins `main`, which has new code. The page is 6,803 bytes over.
  - The message says "if this change brings in the lines of one of these jobs, take its row out first". The chat takes the row out inside the join.
  - The end-of-turn check passes, because it skips this test. The full check, as GitHub runs it, then fails: "a ceiling … changed in merge …, which also touches raptor-port/src".
- **Case A (run):**
  - `main` has already taken out the limits test's row. The branch took its own row out properly, in a notes commit, then joins `main` with both rows correctly gone.
  - It fails the same way. `roomFigures` gives the page's figure less all held room as one number, so the right result is neither side's.
  - A later notes commit does not clear it, nor does joining `main` again.
- **What works today (case E, run):** commit the join with `main`'s own copy of the figures, then take the row out in a notes commit after it. `gates-and-deploy.md`, "Before joining branches", says this for limits in general. The figures file, which the message says to read first, does not.
- **Smallest fix, words only.** In `raptor-port/docs/how-we-work-room.md`, after "A job takes its own row out in the change that brings its lines in, and nobody else does;…", add: "When joining `main`, commit the join with `main`'s copy of this file as it is, then take the row out, or change any figure, in a commit after it that touches no app code: a figure changed inside the join fails GitHub's check, and no later commit clears it."
- **Better fix, in code (can follow, or replace the words).** In the two merge branches of `ceilingMovedWithCode`, the committed merge and the merge in progress, compare only `docsize.mjs`'s own rows, as before this commit. Keep the figures file in the ordinary-commit and uncommitted checks.
  - `roomProblems` already compares the figures with `main`'s during a join and asks for a new "Last tidied" line.
  - I ran this in a copy: A and B pass, and a raise in one ordinary commit with app code still fails. It would need a self-test case for A or B.

**2. LOW to fix, but he must hear it: two things he was not told are missing from the "to be told" list.** `HANDOFF.md` tells the host to give him "the three readings" marked "to be told" (3, 4 and 5).
- **Where the page ends up.** He was told "back down once the three are live". Reading 1 now says "in the end to the page's size then", which could be near 50,000 rather than 38,000. The Fable review's finding 4 asked for this to be said plainly, and it is not marked.
- **Step 6 of the figures file.** "A rule moved whole into a section raises that section's figure by its size. No tidy is owed there." His rule says make room first, and raise only if it still does not fit. The step falls under "the agent's reading", but D4502's row does not list it, so nobody would tell him.
- **Fix:** say both in the go-live report. In the row, add "to be told" to the end of reading 1. Add to reading 3: "a rule moved whole raises its section's figure by its size, no tidy owed there: to be told". In `HANDOFF.md`, "three readings" becomes "the readings".

## CAN BE FILED

**3. LOW: the old D29 sentence still stands without the exception in files chats load.**
- `raptor-port/CLAUDE.md` line 205 loads in every app job: "a code change never trims a document (D29)". `AGENTS.md` line 75 and `raptor-port/docs/guide-full.md` line 693 say the same.
- An app chat meets the contradiction the Fable review's finding 2 described. The check's message and `doc-structure.md` point the right way, so the harm is small.
- Fix: add "(How we work and its guide aside, D4502)" to each. It is worth doing in this pull request if you are pushing anyway.

**4. LOW: the page still says Astra reads rule lines in the guide.**
- Lines 65 and 77 of `how-we-work.md` say so. The guide and the figures file now say no Astra. A chat that sees only the page would spend a needless read.
- Fix on line 65, after "Astra's too (the agent's readings)": "; in the when-needed guide a fresh Opus alone (the agent's reading, D4502)". This costs about 85 of the page's 201 free bytes.

**5. LOW: the code reader's leftover findings are filed nowhere.**
- They are its 7 (every chat stopped if `main` itself is over), 8 (no early warning of `main`'s growth on this page) and the rest of 9 (later raises pass once "Last tidied" has changed on a branch).
- Fix: one sentence in [WHEN-NEEDED-GUIDE-SIZE] naming `opus-room-code-read.md`.

**6. LOW: a tidy may reword lines the multi-squadron branch is still changing.**
- With 201 bytes left, the first tidy is close, and the figures file does not say to leave those lines alone. Step 9 settles the clash afterwards.
- Fix, a clause in step 2: "leave the lines [HOW-WE-WORK-MOVE-REST] names to that job".

## YOUR FOUR QUESTIONS

**1. The earlier findings.**
- **Code read, its 1 to 6:** fixed.
  - The held job is told to take its row out before anything else.
  - Held room cannot be taken without a new "Last tidied" line. A row deleted or lowered fails, and an indented row is read normally.
  - The end-of-turn message is right in all six mixes I ran. "Restore it from the base" now shows only when something else really failed.
  - The guide's head, a second title and a doubled section are all measured.
  - A figure raised in one commit with app code fails. That fix is what brought in finding 1.
- **Fable review, its 1 to 5:** fixed, except the parts in findings 2, 3 and 4 above. Its 6 to 11 are taken into the figures file.

**2. The figures file read alone, "the page is 150 bytes over".**
- A new AI would do the right thing in the right order: archive, move, join, shorten last, a fresh Opus comparing, and only then raise the figure. No step lets a live rule be lost.
- It meets D3306, D3441, D3448, D3603 and D4072 correctly. The only departure from D4502's own sentence is step 6 (finding 2).
- The one place it would go wrong is during a join with `main` (finding 1).

**3. Claims made as his.** None unmarked in D4502's row or D29's new mark, apart from finding 2. `record-decisions.md` line 80 and `doc-budget.md` line 121 state the D29 exception without "the agent's reading". `doc-structure.md` and the full row do mark it, so I would leave them.

**4. The changed rule lines.** Nothing dropped; they are true and readable. The held shares add up: 7,250 + 4,850 + 500 = 12,600, and 50,600 less that is 38,000.

## NOT CHECKED
- The self-test, unit suite, build and browser, as told. I only read the changed self-test cases.
- GitHub's own workflow. I ran the same script in full mode in a small throwaway repo.
- The three held branches themselves: their real lines, sizes, and how they will in fact join `main`.
- The end-of-turn hook with the real check behind it; I used a stand-in.
- Whether the tests catch deliberately broken code. The earlier reader did that before these fixes; I did not repeat it.
- The other reports added in this commit (`opus-d4502-rule-read.md`, `opus-join-read.md`), and the guide beyond its first two sections.

Probes: `D:/raptor-work/how-we-work-move/reader-last2/probe.mjs` (cases A to D; set `FIX=1` to try the code fix) and `probe2.mjs` (case E and the hook). `repo/` there is a throwaway repo of a few copied files, not a clone.