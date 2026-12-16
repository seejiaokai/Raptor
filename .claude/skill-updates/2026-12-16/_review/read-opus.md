**Blind read: skill-notes review drafts of 16 Dec 26 (branch claude/skill-notes-review-431, commit 9d7faaf918)**

I changed no files. I ran two read-only commands: `check-dispositions.mjs`, which reports 280 headings, 213 open (162 draft, 12 already reflected, 30 backlog, 7 close, 2 his choice), and `install.mjs --check`.

## Findings

### Medium

**M1. Session-handoff drops a safeguard: "awaiting merge live" is the normal end.**
- **Failure:** The draft removes this live text: "So most sessions end on "pushed, PR open, awaiting merge live": hand him the Vercel preview link and say so in chat. **That is the NORMAL end state, not an Unfinished item.**" The next paragraph still defines "Unfinished" as including "work not yet … handed to the owner". A chat can now report every open pull request as unfinished.
- **Cause:** No note asked for this. The rewrite comes from [D3603-SKILL-LINE], which only needed the D1737 clause changed.
- **Fix:** After "…give its GitHub preview, Vercel only on request (D3356).", add: "So most sessions end on "pushed, PR open, awaiting merge live": hand him the GitHub preview link and say so in chat. **That is the NORMAL end state, not an Unfinished item.**"

**M2. bug-check-order §5 "A fix is new code" loses its round cap and its question. Closing 1279 leans on a stopping rule D4128 does not contain.**
- **What was removed:**
  - "repeated on each round's fixes for at most about three rounds (the agent's cap, borrowed from the plan-review one, §4a); the sheet says which round was last and what carries the rest"
  - the brief's question "is each fix right and complete, and what did it break beside it"
- **Why it matters:** D4128 (full row) names "the last round" for the Fable and Opus seats but sets no cap. Note 1279, which asks for a stopping rule, is closed as "D4128 controls recurrence and final rounds". After the draft, nothing defines when a fix loop ends.
- **Fix:** Keep both removed clauses after "…at the seats and rounds in How we work §Models and readers (D4128)." Change 1279's reason to: "The cap of about three rounds in §5 stays, and D4128 sets the seats per round. A stopping rule by severity would change D23 and is not taken."

**M3. Notes 1183 and 1254: the wait-for-trimming step is not in the line the new chat receives.**
- **Failure:** "Wait for initial trimming to finish and reread status. On an index lock, wait and recheck … Continue to tracking and pull only after a successful switch." sits as loose guidance above the quoted templates. The quoted continue-branch template still lists `git switch …`, `git branch -u …`, `git pull --ff-only` separated by commas. That is the exact `;`-chained failure in 1183, and the new chat that meets the lock never sees the guidance.
- **Fix:** Inside the quoted template, write `git fetch origin && git switch claude/<name> && git branch -u origin/claude/<name> && git pull --ff-only`, followed by: "If git reports index.lock, or status lists pictures as deleted while the copy is being trimmed, wait until the lock goes, then re-read status. Never delete the lock. If still busy, stop."
- Also move "keep new working copies in the chat's D folder (D3373)" out from between "does the switching:" and the bullet list.

**M4. Note 1204 misread (bug-check-order §8).**
- **Failure:** The draft says "budget for repeated break runs". The note asks the plan to size for at least two read-and-fix rounds and to state a stopping rule before the first read. Break runs are a separate point.
- **Fix:** Replace "When tests are the deliverable, budget for repeated break runs." with: "When tests are the deliverable, size the plan for at least two read-and-fix rounds and state before the first read what is fixed, what is filed and what falls back to the safe state."

**M5. Note 1113 (gates-and-deploy, bringing main in): the concrete fix is lost.**
- **Failure:** "Respect D29's separate documents pass" does not say what the note proved: raising a size limit inside the merge commit fails the document check.
- **Fix:** Replace it with: "Commit the merge with every limit as `main` had it. Then raise any limit the joined lines need in a separate notes-only commit (D3601, D4072)."

**M6. Notes 1007, 1083, 1130, 1313 (design-practices §8): the cause of the note is not covered.**
- **Failure:** The missed ruling sat on an area page that loads only when a source file is opened, and was worded from the opposite side. The draft says "Search by visible name, routes and opposite outcome across live branches" but never says what to search or that the area pages must be opened.
- **Fix:** Use: "Search the full rulings rows with the shell's grep for the part's on-screen name, each control that reaches it, and the opposite outcome. Open the area page of every source file the fix touches."

### Low

- **L1. Changes with no note behind them, missing from the summary.** These match the rulings but should be named to the owner:
  - overnight's allowance rule rewritten to D3191 (about 93% / about 98%, stop for the account handoff);
  - session-handoff's Vercel, unattended-notes and working-guide lines;
  - the D4128 staffing rewrites across bug-check-order §4, §4a and §5, codex-guide and the checklist's step 17. These overlap [HIGH-RISK-ASTRA-GUIDES] and [MODEL-RULES-RIPPLE].
  - Fix: list them in the summary, and say which parts of those backlog items the drafts close.
- **L2. Note 1168's close reason answers a different proposal.** The note asks to surface permission-needing steps early, not for a standing permission. True reason: "The Pages force-push step is gone. Previews come from the pull request's own run, and a chat never pushes gh-pages by hand (shipping-steps)."
- **L3. The install check refuses two files, not one.** It names `TASK-OBSERVER-VENDORED.md` (renumbered D4151 to D4170 after the base commit) as well as the log. The draft already says D4170, so moving the base forward is safe. Before moving it, compare the old and new base commits for all 14 guides; today only those two files differ.
- **L4. Q1's option B is a strawman.** "Have the person revising the plan check the changes" is a self-check, against "no chat reads its own work", and is not today's rule. Fair B: "Keep today's rule: one review round, then build." Q1 also does not say how often the case happens (D2439).
- **L5. Two close rows also change guides.** 1146 changes design-practices (§1, §2) and 1075 changes gates-and-deploy, yet both statuses read DECLINED. The changes are right. The statuses should say the stale line was corrected.
- **L6. bug-check-order §2b addition is misplaced.** It sits inside the D56 numbered conditions and renders as part of item 2. Move it after "If the app would do the same thing again…". It also repeats the §4 brief bullet; keep one and point to it from the other.
- **L7. codex-guide step 5 loses a requirement.** Removed: "The saved report's head says it read an exported copy, and of which commit." The new "Record the exported revision…" names no place. Keep the head requirement.
- **L8. Note 983:** the explicit "never `--ours`/`--theirs` on a whole file" was dropped. Add it.
- **L9. Session-handoff:** the template wording "the next free number in `main`'s `HANDOFF.md` when you start (was N at <time>)" was dropped.
- **L10. design-practices §1:** "and is not moved to the new thing" was dropped. Keep it.
- **L11. Bulk.** The new top blocks of bug-check-order §8 and gates-and-deploy "How the gates lie" carry single-case details, such as safe integer arithmetic (1216) and "Request Bash for Bash syntax". There is also a doubled blank line after the source-scan paragraph in gates-and-deploy.
- **L12. Other open branches change the same guides.**
  - pc-places-book-391: codex-guide, gates-and-deploy, walk-scripts.
  - msq-s1-guard-340: bug-check-order, design-practices, gates-and-deploy, walk-scripts.
  - Git merges protect against silent loss, but under shipping the host messages those chats before installing.
- **L13. [TURN-END-CHECK-SLOW] (c) is "left for his word" in its priority line.** The routing choice (change 10 plus pointers) should be put to him as his approval, not only as "I chose".

## The non-draft rows

- **Already reflected (12): all true.**
  - 120 and 122: D73 statuses kept.
  - 1070: "make one write there first".
  - 1258: D4121's install guard. The block template's bare "npm ci first" remains, but the guard covers it.
  - 984: D2232; bug-check-order §4 "its log is read for claims".
  - 1335: codex-guide "on Astra's input".
  - 1053: D2439.
  - 1066 and 1068: walk-scripts lines 21 and 167.
  - 1089: code-check.mjs `skippedCheckReasons`.
  - 1202: pull request 918's runs check.
  - 1285: session-handoff step 3 line 202.
- **Close (7).**
  - 1075, 1146 and 1099: true (D2752, D3071, D3355/D3356).
  - 986: true, though its free second half ("a clean fix round means the fixes are clean, not the batch") could sit in §5.
  - 1272: true by D1761 and D4128.
  - 1279: overstated (M2).
  - 1168: wrong reason (L2).
- **Backlog sample (8): all true.**
  - 1383, 1253, and 990 with 1157: [CHECK-TOOLS-HARDEN] points (x), (y) and (z) say what is claimed.
  - 1022: point (g) exists.
  - 1241: [COPY-CLEANUP-STEPS] names it.
  - 1015: [RULE-FILE-LESSONS] (d) exists.
  - 1274: D3454 is marked SPENT.
  - 1142: a new point inside the existing job.

## The install script

- It refuses a live guide whose committed or working copy differs from the base commit. This is confirmed: `--check` stopped on two files.
- It writes only the 14 named guides, the log, `last-review-date.txt` and a log backup inside the holding folder. It commits nothing.
- The rehearsal puts back only the files it overlaid, and leaves any file that changed meanwhile.
- It does not compare against `origin/main`. Today the base commit equals `main`, and later merges are three-way, so nothing would be silently lost.

## The two questions

- Both are truly his. Q1 changes D4128's one-round rule. Q2 resolves a clash between D3484 (record each answer in one quick step) and D4037 (Astra writes every rule line).
- Both are plain and have recommendations. Q2 is fair. Q1 needs a fair option B (L4).

## Notes and files opened

**Notes:** 120, 122, 982, 983, 984, 986, 988, 989, 992, 997, 1002, 1007, 1012, 1015, 1019, 1029, 1040, 1042, 1051, 1052, 1053, 1060, 1061, 1062, 1063, 1066, 1067, 1068, 1069, 1070, 1075, 1089, 1092, 1093, 1099, 1101, 1102, 1105, 1113, 1115, 1128, 1131, 1134, 1140, 1142, 1146, 1150, 1158, 1163, 1168, 1183, 1184, 1200, 1202, 1204, 1215, 1236, 1243, 1254, 1256, 1258, 1271, 1272, 1279, 1285, 1303, 1326, 1335, 1342, 1349, 1350, 1351, 1366.

**Files:**
- the review folder's `_review/` (dispositions, diff.patch, summary, questions, statuses, base-commit), `_docs/OUTSTANDING-items.md` and `_install/` (both scripts);
- the drafts of session-handoff and overnight;
- the live guides: session-handoff, bug-check-order (lines 328–340), gates-and-deploy (scan section), SUPERPOWERS-VENDORED (changes 9 and 10), and TASK-OBSERVER-VENDORED §Reviews;
- the section headings of the vendored skills that change 10 names;
- `raptor-port/docs/how-we-work-when-needed.md` §Overnight runs;
- `OUTSTANDING.md` items: [CHECK-TOOLS-HARDEN], [COPY-CLEANUP-STEPS], [RULE-FILE-LESSONS], [TURN-END-CHECK-SLOW], [NO-SCREEN-READER-GUIDE], [D3603-SKILL-LINE], [HIGH-RISK-ASTRA-GUIDES], [MODEL-RULES-RIPPLE], [RULES-CHAINS-RESTATE], [HELD-REGISTER-HEAD];
- full rows of D3191, D3071, D2752, D4128, D976, D3373 and D3454;
- `.claude/rules/decisions/design.md` (the D3071 line);
- `raptor-port/scripts/code-check.mjs`.

**Verdict: REVISE.** Fix M1–M6. The low findings are optional except L2 and L4.