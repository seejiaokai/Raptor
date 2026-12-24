**JOB 1, the tidy: fit to go live once finding 2 is corrected. No rule is lost or changed.**
**JOB 2, the test guard out: fit to go live once finding 1 is corrected. The rule on reversed tests is whole.**

## Findings, worst first

**1. A live work brief still orders the guard's duties. Fix before going live.**
- Place: `raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md`, step 13. `HANDOFF.md` line 53 calls it among "the only ones to use", and [ASTRA-LOOK-BACK-FAULTS] sends its next chats there. So it is not history.
- Words: "an answer to every test-guard flag and the trial count, before any "merge live" is asked for, until the guard blocks or he drops it; and, for any test that now expects the opposite, … (D4303)".
- Harm: the next fix chat looks for a tool and a count that are gone, may hold up his "merge live", and is given a replaced ruling number.
- Fix: cut from "an answer to every test-guard flag" to "he drops it; and,", keep the reversed-test part, and change D4303 to D4503.

**2. The room file says something untrue. Fix before going live.**
- Place: `raptor-port/docs/how-we-work-room.md`, "Last tidied": "both figures lowered, none raised".
- Fact: only §Order of work's figure went down (19,500 to 16,700). The page's is 50,600 before and after, and `HANDOFF.md` says it was kept on purpose.
- Harm: a later chat believes the 552 bytes were already taken off the page's figure.
- Fix: "§Order of work's figure lowered, the page's kept at 50,600 so about 1,000 bytes stay free, none raised". Add who compared before and after (a fresh Opus) on the same line.

**3. Low: how an older branch behaves is stated wrongly.**
- Places: D4503 reading (1), and `gates-and-deploy.md`: "A branch cut before … runs its own copy until it brings `main` in".
- By `deploy.yml`'s own comment, GitHub checks a pull request's merge with `main`. So once this is live, a new run on an older branch should no longer have the guard. I read this; I did not test it.
- "Its flags need no answer" stays right, so there is no harm.
- Fix: "A run started before the drop may still show flags; they need no answer."

**4. Low: a changed reading is not in its ruling's row.**
- The room file now adds "but leaves about 1,000 bytes free (step 3)" to the rule that moving lines off the page lowers its figure.
- D4502 reading (1), which he was told, still says without exception that the room is not filled again.
- Fix: add the same few words to that reading, marked as the agent's.

**5. Low, can wait: `.claude/rules/shipping.md` still cites D1930, D4030 and D4184, now archived.**
- It cites D4081, D4224 and D4225 too, archived earlier. The rules beside them stand on live rulings (D822, D4032, D4430).
- [HOW-WE-WORK-MOVE-REST] covers only the page and the guide. Fix: add `shipping.md` to it.

**Reminder, not a fault:** dropping the guard changes how chats work, so D4401 owes every running chat one line once it is live. The handoff block lists only the line about the page.

## Checked and found right: Job 1

- **The page's line on D3900, clause by clause:**

| Clause | Where it stands now |
|---|---|
| The shorter GitHub run | Done: pull request 946 live, D3900 spent, the rest filed as [MAIN-REPEAT-RUN]. D1089 still stands in `shipping.md` |
| The test diet (D3901, D3905, D3950) | The guide's [TEST-DIET] line; D3908 is spent |
| Walk pictures (D3903) | The guide's line, whole |
| Checks to GitHub (D3500, D3972, D3993) | The guide's [CHECKS-ON-GITHUB] line and §Walks and his PC |
| Walks and Claude's cloud | The page's §Checking the running app |
| Booked places | §Walks and his PC, and the [PC-PLACES] line |
| Mac trial (D3997), Sol trial (D4031) | A guide line each |

- The page's top list sends a chat to these sections at the right moments.
- **D3903 and D4031:** nothing lost. The page only named them, and both guide lines are unchanged.
- **Archive file:** all 14 pieces match the live version byte for byte. Taking them out of the old guide gives the new guide exactly, except two small joins ("the break tests, started by hand" and a full stop). Both keep the meaning.
- **Finished history:** pull requests 715, 946, 949, 951, 952 and 978 are all merged. The other two jobs are archived as built. The still-open parts of [TEST-DIET] and [PC-PLACES] stayed in the guide.
- **D1930, D4030, D4184:** they ask nothing more. The lasting part of D1930 stands in D822 and the shipping steps. Their old rows are kept whole, with only a mark and a pointer added.
- **"Where it lives" cells:** true for every ruling the removed line named.
- **The two backlog items:** true. 17 lines left adds up, pull request 1022 is open, `msq-faults-486` does add D2905 and D3350, and the note on D4234 and D4236 is right.

## Checked and found right: Job 2

- **D4503 against D4303:** nothing he still needs is lost. His condition is stated truly, both verdicts say what D4503 reports (129 flags), and the readings are marked as the agent's. The change of judge is recorded as his one-off. D4303's row is unchanged but for its mark.
- **The reversed-test rule** (old and new answer, his decision named, ask first if none) is whole on the page, in `AGENTS.md`, in `gates-and-deploy.md` and at checklist step 20. "Never weaken a test to pass" stands in the first three, and also in `raptor-port/CLAUDE.md`. The security read still asks whether a test was weakened.
- **The Docs guard workflow:** only the guard's three steps, one `if` line and comments went. Triggers and every other step are the same, and none of those left may fail quietly. The held copy matches.
- **The dropped `if: !cancelled()`** is harmless. It served only the guard's steps; without it the last test is skipped after a failure, as before, and the job is already failed.
- **The edited test line** is as strong as before: it still cuts the workflow's last working line and expects the same message.
- **Nothing else live** tells a chat to answer flags, count the trial or write `Test-change:` lines. No live instruction points at a deleted file; the mentions left in `HANDOFF.md` are marked as history.
- **Runs:** `docsize` OK; `checks-passed.test.mjs` 19 of 19; `docsize-sections.test.mjs` 64 of 64. GitHub's Docs guard is green on f2fb541fcf, every step.

## Not checked

- What was actually said to him in the chats, including D4502's marks "told 24 Dec 26, before his "merge live"".
- The judges' verdicts against the real code changes.
- The other small test files on this PC: the guard refused my loop, and I relied on GitHub's green run.
- The main app checks on GitHub for this commit, still queued when I looked.
- How the other open branches will join with this one.

I changed nothing in the project.