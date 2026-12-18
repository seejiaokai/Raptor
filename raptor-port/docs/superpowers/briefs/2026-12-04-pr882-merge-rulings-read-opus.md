# Pull request 882 merge — the settled rulings files, one fresh blind Opus read (chat 265, 4 Dec 26)

Brief: the seven questions at the head of the report below (read-only; told not to open the handoff file or other briefs). Finding F1 checked by the host and fixed (the two rows moved under 3 Dec); the cosmetic order note in the design rulings (D3071 above D3154) left as filed by the rulings tool.

# Blind read of the merge 752eea310 (+ e95bf565d) — record files

Refs: P1 = 752eea310^1 = 134c9f36c (claude/docs-pictures-234); P2 = 752eea310^2 = 56ccb2735 (origin/main);
base = `git merge-base 752eea310^1 752eea310^2` = d9bc2e767; result = e95bf565d (`git diff 752eea310 e95bf565d` touches
only raptor-port/scripts/docsize.mjs). Every file was extracted with `git show <ref>:<path>` (MSYS_NO_PATHCONV=1) into a
scratch folder, and all nine `.claude/decisions-full/*.md` and `.claude/rules/decisions/*.md` were compared, not only
the two named, so a row moving between areas would show. A clean three-way merge of each file was made with
`git merge-file -p P1 base P2` and compared with the result to see exactly where the hand resolution differs.
Scripts: scratchpad/m/rows.py (rows), map.py (DECISIONS.md map), cites.py (page citations), ds.py (docsize comments).

## Findings: 1 (minor)

**F1 — DECISIONS-ARCHIVE.md: two rows archived on 3 Dec now sit under a "Moved 4 Dec 26" heading.**
- What: on origin/main, D1682 (REPLACED BY D3076, archived by commit 257cfc239, 3 Dec 26) and D3123 (REPLACED BY D3129,
  archived by a1d83c9c7, 3 Dec 26) were under `## Moved 3 Dec 26`. In the result they are under a new
  `## Moved 4 Dec 26` heading (lines 582–588) beside D3215; only P1's D3155 stayed under `## Moved 3 Dec 26` (line 576).
  The heading now misdates when those two rows left (the rows' own "(3 Dec 26)" marks are intact, so nothing is lost).
- Cause: the conflict at the shared "Moved 3 Dec 26" table (P1 added D3155, P2 added D1682 and D3123) was resolved by
  opening a new 4 Dec section and moving P2's two rows into it, rather than keeping both sides' rows under 3 Dec.
- Evidence: `git merge-file -p P1 base P2` on the archive → conflict at the 3 Dec table; `diff` of that against the
  result shows the inserted `## Moved 4 Dec 26` header before D1682; `git log -m -S` on main dates both archivings 3 Dec.
- Fix: move the D1682 and D3123 rows up under `## Moved 3 Dec 26` (after D3155), leaving only D3215 under
  `## Moved 4 Dec 26`. Byte-for-byte move, no rewording; the map's Archive list order can stay or follow.

## Question by question

### 1. Lost or duplicated rows — none
- Rows (`^| D<n> |`) live in decisions-full / in the archive: base 1916/316, P1 1959/317, P2 1952/318,
  result 1994/320.
- Every D-number live or archived on P1, P2 or base is live or archived in the result (no LOST).
- No number live twice, none archived twice, none both live and archived in the result.
- Only two rows changed state across the merge: D3215 (live on P1 → archived, see Q3) and D1682 (live on P1, unchanged
  from base; archived by main → archived, correct three-way outcome). No row moved between area files.
- No row lost from a page: every D-number either side newly cited on any `.claude/rules/decisions/*.md` page is cited in
  the result. The 25 how-we-work rulings live but not cited on the page (D9, D13, … D1746) are the same set on base,
  P1 and P2 — homed in the other always-loaded rule files; pre-existing, not from this merge.

### 2. Rows both sides changed — none came out wrong
- Three-way compare of every row's full text (base vs P1 vs P2 vs result): every row changed on only one side came out
  as that side's text; rows unchanged on both are identical. No row was changed by both sides except D3215 (added by
  P1 alone, archived by the merge on purpose).
- `.claude/rules/decisions/how-we-work.md` merged with no conflict, and the result is byte-identical to the clean
  `git merge-file` output (both sides' lines kept: P1's D3241/D3243/D3244 statements and P2's D3070/D3076/D3121/
  D3190/D3191).
- D3001 and D3002: P1 (its last commit 134c9f36c) put them back as on base; P2 added the "NARROWED 4 Dec 26 BY D3191"
  marks; the result carries P2's marks — correct.

### 3. D3215 against D3191 — nothing lost
- D3215 (archive line 588) rule: hand off at about 98% of the weekly allowance, not 99%; past about 93% each step must
  be able to finish before about 98%; at about 98%, or with no room for the next step, stop at the last finished step,
  pushed, and hand off; narrows D3001 and D3002; reading: the steps past 93% now fit before 98% too.
- D3191 (decisions-full/how-we-work.md) states the same 98%, the same 93% step rule ("work goes on in steps that can
  each finish before about 98%"), the same stop condition (about 98% or no room for the next step), "pushed, and hands
  off", narrows D3001 and D3002, and adds that the 93% line and the steps rule stand. Its reading ("usage" is the
  weekly allowance) is what D3215 wrote in its rule. Same quoted words of his.
- What only D3215 has: its provenance (said to chat 248, the number chosen past D3207). That is history, kept in the
  archive row, not a requirement. No condition, threshold or exception of D3215 is missing from D3191.
- The archive mark "REPLACED BY D3191 (4 Dec 26) — the same words of his …" is accurate.

### 4. The allowance line and the D3001/D3002 marks — correct
- Result page line 148: "past about 93% weekly it goes on in steps that can each finish before about 98%, reading the
  figure before each, and at about 98%, with no room for the next step, or at the coordinator's STOP it stops at the
  last finished step, pushed, and hands off to his next account on the same PC [D1033, D1415, D2866, D3001, D3002,
  D3191]." — matches D3191 and keeps D3002's "reads the figure before each step" and the coordinator's STOP.
  Same as P2's line; P1's still said 99% and cited no D3215 at all. No "99%" remains on any rules page
  (`grep -n '99%' rules/*.md` → none).
- D3001 row: "— NARROWED 4 Dec 26 BY D3191: the hand-off comes at about 98%, not 99%." D3002 row: "— NARROWED 4 Dec 26
  BY D3191: each step must finish before about 98%, and the stop comes at about 98%, not 99%." Both correct.
  (Placement in the "his words" cell is main's own style, unchanged by the merge.)

### 5. DECISIONS.md map and conflict marks — correct
- For every area row, the D-numbers listed equal exactly the live rows of that area's decisions-full file (how-we-work
  303, tracker 73, people-accounts 123, leave-war 516, scheduler 658, inputs 164, oil 69, design 79, it-flow-guide 9);
  the Archive row equals exactly the 320 archived rows. No number listed twice, none in two rows, none archived listed
  as live (D3215 and D1682 only in the Archive row).
- No line starting `<<<<<<<`, `=======` or `>>>>>>>` in any of the files checked (all nine decisions-full, all nine
  rules pages, DECISIONS.md, DECISIONS-ARCHIVE.md, design-practices.md, docsize.mjs).
- origin/main's decisions-full/design.md lines 11–15 held the three marks around D3071 and D3067. In the result both
  rows survive exactly once (lines 11 and 13), with P1's D3154 between them, and the marks are gone.
- Cosmetic only, not a finding: in design.md (full rows and the map) D3071 (2 Dec) sits above D3154 (3 Dec), so that
  table is not strictly newest first. Nothing reads the order.

### 6. design-practices.md lessons — correct
- Result order: 176, 172, 171, 170, 151, 150, 102 … 1. P1 added 176 (3 Dec, D3154); P2 added 172 (3 Dec, D3132, D3129);
  both present, descending, no number twice. (60 after 31 is the same on base; pre-existing.)

### 7. docsize.mjs at e95bf565d — limits cover; reasons kept
- Sizes at e95bf565d: OUTSTANDING.md 3,577 lines (`git show e95bf565d:OUTSTANDING.md | wc -l`) ≤ 3580;
  scheduler.md 138,807 bytes (`git cat-file -s e95bf565d:.claude/rules/decisions/scheduler.md`) ≤ 138900 in both the
  ruling-bytes row and the PAGE_LIMITS row (138900, 138900). Running `node scripts/docsize.mjs` in the worktree (HEAD
  e95bf565d; only HANDOFF.md and the skill log differ) → "docsize: OK".
- OUTSTANDING.md row: both sides' 3550 → 3560 reasons kept (P1's D3156–D3160, D3175–D3178, [DOC-ONE-BUTTON],
  [DOC-APPROVE-IN-VIEWER]; main's D3141 [TRAFFIC-FROZEN]) and the shared history from "Before: 3530 -> 3550" on is
  intact. Shortened from P1's wording: "merged only on his merge live" and its "3,554 lines" figure — superseded by the
  new 3,577 figure; no reason lost.
- scheduler.md rows (both lists): P1's 136100 → 136300 (D3156 narrowing D731 (10)) and main's whole chain are kept.
  Base's/P1's "135700 → 136100 (1 Dec 26, chat 226)" entry is absent, but main itself folded it into its own
  "136400 → 136900 (2 Dec 26, chat 233) … main's D2958 and D3032 lines (chat 226's raise 135700 -> 136100 there)"
  (commit 8f71a770b), so the result carries it in main's form — correct three-way outcome.
- Outside the three conflicts, docsize.mjs equals the clean `git merge-file` output.
