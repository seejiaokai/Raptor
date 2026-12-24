CODE READ of 1dc82c176d..e0ca4023ad (raptor-port/scripts, .claude/hooks)

VERDICT: the requested test files all pass and I found no false failure for other chats. Three gaps should be fixed before merge (findings 1 to 3). In each, the full gate printed "docsize OK", exit 0, on something it should stop.

The worktree is untouched (status clean, still at e0ca4023ad). My probes and outputs are in D:/raptor-work/how-we-work-move/reader-code/. That folder is about 900 MB; its `trial` and `trial2` clones can go. "Gate" below means the whole `docsize.mjs`, run on throwaway commits in `trial2`.

## Tests (all exit 0, none failed or skipped)

| File | Result |
|---|---|
| docsize-sections | 49 of 49 |
| docsize-stale | 41 of 41 |
| docsize-history | 43 of 43 |
| docsize-selftest `--parts 3` | 488 cases, "every scenario behaved as designed" (1,758 s) |
| records-merge | 136 of 136 |
| astra-rules | 36 of 36 |
| test-guard | 209 of 209 |

The self-test's own limit on this PC is 1,800 s a part, so it came close. My probes were running beside it.

## Findings

### 1. HIGH: the whole "Open its section first" list can be deleted and the gate stays green
- **Where:** docsize-rulings.mjs:649 (`openedSections`), used at 657 and 672.
- **What is wrong:** D4500 lets a rule stand in the guide alone only "if the list at the top of the page names its section and when to open it". The code accepts any "§Name" anywhere on the page. Each section is also named by a bare line such as "Opened when needed: §Readers and checks.", so the list holds nothing up.
- **Proof, gate:** `node e2e.mjs "^A1"` removes all 11 "→ §" lines. Result: `"code": 0, "fails": []`, page 34,744 bytes.
- **Proof, one line at a time:** `node p1.mjs`. Each of the 11 lines dropped alone gives `debts [] | pointer []`.
- **Also counted as pointing** (`node p2.mjs`, block O): "Never open §Compaction for this.", "§Compaction was retired, do not use it." and "See `shipping.md` §Compaction".
- **Effect:** 108 general rulings are stated only in the guide today. A chat could lose the instruction to open them with nothing said.
- **Fix:** count a section as opened only by a bullet under "## Open its section first" that has words before "→ §Name". Make `pointerProblems` require one such bullet per section. Add a self-test that drops one list line.

### 2. HIGH/MEDIUM: a passing mention in the guide now keeps a page rule "stated"
- **Where:** docsize-rulings.mjs:540-559.
- **Proof, new code:** `node e2e.mjs "^A2"` deletes the page line "What chats and helpers make goes in D:\raptor-work\<chat>\, never loose; … a chat deletes its own copies…" [D3373]. Result: code 0, no failures.
- **Proof, old code on the old page:** the same deletion gives code 1, "D3373 is a live ruling … and no statement states it".
- **Why it passes:** the only remaining cite is guide line 84, about the IT side's kit, "unpacked only into a chat's folder on D [D3373]". The clean-up and weekly-sweep parts of the rule are then stated nowhere.
- **Scale:** `node p1.mjs` finds 71 of 110 page statements can be deleted one at a time with these checks green. Many of those are still stated elsewhere. `node p3.mjs` lists the ones only the guide covers. Most of those are fairly covered; D3373 is the clear bad one, and D203 (guide line 282, a 15-ruling line) looks thin.
- **Fix:** when a line leaves the page and its ruling is now stated only in the guide, fail or at least print a note naming the ruling and the guide line that now holds it, so a reader compares them. Immediate repair: drop the [D3373] cite from guide line 84, or state D3373 whole in the guide.

### 3. MEDIUM: the reshaped page switched off two of the sort's strong clues (part (d) is weaker than before)
- **Where:** docsize-rulings.mjs:681-694 (`pointersOf`).
- **What is wrong:** it knows a pointer line only as "…when-needed.md` §X" or "Of §X:". The new list is written "→ §X".
- **Consequence 1:** a new ruling added to a section's own list line no longer fails.
- **Consequence 2:** rulings cited on those lines stop counting as the section's own, so "it changes D…" and "cites the section's rulings" go quiet for them.
- **Proof, gate:** a new D4603 on the Compaction line gives code 0 and only a "may belong to" note (`^C1`). The same edit on the old page with the old check gives code 1 (`^C2`).
- **Proof, `node p4.mjs`:** "a new ruling on each of the 11 list lines — fails as shipped: 0 | with the one-line fix: 11". New rulings changing D1033, D3003, D4374, D3907 and D1271: shipped "nothing", fixed "FAILS" with the right section for all five.
- **Why the tests miss it:** the fixture page in docsize-sections.test.mjs:23 still uses the old wording, so those tests pass on a shape the real page no longer mainly uses.
- **Fix:** at line 689 also accept `/→ §\s*([^`|;:,.\[(]+)/`. Change the fixture to the "→ §" shape and add a real-page test. DECISIONS.md allows a harm-if-missed rule on a list line, so the `every-chat:` trailer stays as the way out.

### 4. MEDIUM: any new ruling, on any subject, unlocks the page's size limit
- **Where:** docsize-rulings.mjs:808-813.
- **Proof, gate:** `node e2e.mjs "^B1"` records a new D4602, "Every report to him is written in British spelling", and raises 38,500 to 59,800 citing D4602. Result: code 0, "38014 of 59800 bytes — 21786 left".
- **Context:** the comment at 795-798 says judging this is the reader's job, so it is a known limit. But the likely slip is an agent citing the very ruling whose line does not fit.
- **Fix:** also require the cited ruling's full row to cite D4501 or name the page and the new figure. Print a loud note on every raise.

### 5. LOW: a shallow copy with no `main` passes a raise in silence
- **Where:** docsize.mjs:1360.
- **Proof:** a one-commit history with no `main`, limit raised to 45,000 under D3601, gives "docsize OK", with or without an unreachable `DOCSGUARD_BASE` (out/shallow.txt). I marked the history shallow by hand; a true depth-1 clone was too slow and I stopped it.
- **Not live on GitHub:** docs-guard.yml uses `fetch-depth: 0`. The base falling back to HEAD is older behaviour.
- **Fix:** print "limit not compared, no base" when BASE is HEAD and there is no `main`; fail under `DOCSGUARD_STRICT`.

### 6. LOW: a new guide debt is forgiven twice during a bring-in
- **Where:** docsize-rulings.mjs:478-482 (`newDebts`).
- **What happens:** the fork point and `main` hold the same old debt, and each forgives one, so a real new debt passes until the merge is committed.
- **Proof, `p2.mjs` block N:** fork only gives `mark:D51>D52 L5`; merging gives `[]`; after the commit it is back.
- **Fix:** forgive the larger of the two counts, not their sum.

### 7. LOW: mending an old debt pays for a new wrong line elsewhere in the guide
- **Proof:** `p2.mjs` block N, last case, gives `[]`. The comment shows debts are counted this way by design.
- **Fix, if wanted:** a line whose words are new to the base should not use an old allowance.

### 8. LOW: rules under a later "# …" title still count as the last section's
- **Where:** docsize-rulings.mjs:660.
- **Proof:** `p2.mjs` block H. A rule under "# Retired, no longer in force" counts as stated.
- **Fix:** let a single "#" title end the section.

### 9. LOW: `limitsIn` gives up on a harmless reformat of the base's row
- Double quotes, `38_500` or a fifth column each return null, and the gate then prints only a note. The "today's rows are found" test should catch this in the change that reformats. Failing instead of noting would close it.

## Where I looked for false failures and found none (gate runs)
- This change against old `main`: green.
- GitHub's settings (strict, old base given, detached): green. I ran it on the branch commit, not a real merge commit.
- `main` itself after the merge: green.
- A branch forked before the change, with only an ordinary note, bringing `main` in: green mid-merge and after the commit.
- An old branch with its own general rule and a 59,900 limit under D3601: clashes as expected. With `main`'s figures taken, the rule put in the guide and its row's home changed to the guide, the recorder and gate are both green.
- The same branch keeping its higher limit: correctly refused.
- A raise under an old ruling, on a detached head and as a push to `main`: refused both times.
- A raise under D3601: refused.
- CRLF copies: green. The page counts 188 bytes bigger, but .gitattributes pins it to LF.

One thing to tell other chats: a rule moved to the guide also needs its full row's home cell changed. Otherwise the homes check fails and the recorder puts everything back.

New section words (part (d)): the words do send lines to the three new sections. Lines that arguably bind every chat, such as "Blind readers never see another reader's report" or "Booked places are given up the moment a chat stops", also fail. The commit trailer is the way out.

## Existing tests
No existing case was removed. The room-line and hook-advice expectations changed to match D4500/D4501. The D4233 test now supplies its own excuse instead of using the shipped list, so it no longer checks shipped data; that follows from (e). The moved guide lines are outside the stale-lines check, which reads only loaded files.

## Tidiness
- The self-test scenarios at docsize-selftest.mjs:1559 and 1565 are the same empty case.
- The "WHEN-NEEDED SORT" comment still says a rule is "only cited on the page's line for that section", which D4500 replaced.
- The base-finding logic still has a second copy in docsize-history.mjs that could drift.

## Not checked
- Whether each moved rule kept its wording (outside this brief).
- The unit suite, a build, a browser, or a real GitHub run.
- The Stop hook on the live repo, beyond its tests.
- A bring-in through a batch branch, a rebase or a squash: reasoned through, not run.
- Findings 1 to 4 have no failing test in the repo yet; only the fix for 3 was tried, in a trial copy.
