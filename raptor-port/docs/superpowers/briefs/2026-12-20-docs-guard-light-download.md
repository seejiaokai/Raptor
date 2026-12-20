# The document check's lighter download — old and new side by side (chat 482, 19–20 Dec 26)

Backlog item [DOCS-GUARD-SELFTEST-TIME]; pull request 1017. How it works now and its traps: `raptor-port/docs/gates-and-deploy.md`, "The
Docs guard's time limit". Bug-check tier: NONE (nothing in the app changed, so no walk); the code reads of a medium-risk change.

## Time, on GitHub

| | Before | After |
|---|---|---|
| Checkout, in the side-by-side runs (three runs) | 275 s · 203 s · 346 s | 13 s · 10 s · 10 s (16 s in the switched check itself) |
| Checkout, eight earlier runs of 19 Dec | 197–510 s | — |
| Old document versions, fetched together | in the checkout | 0.1–1 s on an ordinary change, 9 s on pull request 826 (3,068 versions) |
| The whole job | 5 min 38 s – 12 min | 2 min 59 s (run 50507703072) |

The self-test inside it: 86–134 s, the same both ways.

## Answers, old against new

Each run compared exit code and every word printed, timings aside. Run 1 (50502756970): all the same but the milliseconds one
skipped test printed; the comparison was told to ignore them. Run 2 (50504174273): 39 of 39 the same. Run 3 (50507703062, the final code, strict
mode on in the new copy): 41 of 41 the same. Of those, 12 ran the final strict check itself (the pull request, the two source spans, the nine
planted cases); the 15 replayed merges and pull requests ran the check as it stood at their own commit, so they prove the download and the proof; the other 14 are
the job's test steps. Not covered: a fork's pull request, a first push, a change whose rename search downloads pictures (the last by the readers' own probes only).

| Case | Old | New |
|---|---|---|
| The job's 15 steps on the pull request | pass | same |
| The last 12 merges into `main` | pass | same |
| Open pull requests 965, 840, 826 | pass | same |
| Two spans holding changes to the app's own files (from before 978 and before 966) | pass | same |
| Planted: a backlog item cut · a ruling lost · an archive line lost · a new walk picture · an old one re-drawn · the handoff deleted · a reading unmarked · a failed git read | refused | refused, word for word |
| Planted: a harmless note | pass | same |
| New copy only: nothing fetched beforehand | — | same answer as the old; 433 fetches of its own from GitHub, 69 s |
| New copy only: a backlog item cut, the connection lost | — | refused, by the check itself and by the proof |

In run 1 the last case PASSED the check alone and only the proof refused it: the reason strict mode was added.

## The reads (D4246: one fresh Astra, one fresh Fable, blind; then a fresh Opus with their reports)

- **Round 1.** Both: the check itself still took a failed read for an absent file, and a git that never started leaves no trace — fixed
  (strict mode). Astra only: rename-limit warnings failed the proof — reproduced, fixed; a picture home with an accented name — fixed; a
  first push holding one commit — declined, cannot happen here. Fable only: changed source files' old versions were not fetched beforehand and the
  guide said the count reads 0 — fixed; two safety lines no test held — tests added; the fetch over GitHub's own connection never
  proved — proved in run 3; rename search fetches deleted pictures once — written in the guide.
- **Fix round.** Both confirmed all five fixed, Fable by taking each piece out and seeing its test fail. Both found the same leftover, low: a ruling whose home is a folder holding
  only pictures with accented names fails in the lighter copy. None exists, and it can only stop a good change — filed in the backlog item.
- **Last.** a fresh Opus, with the reports: no code fix before the merge; four small finds of its own, filed; the claim "41 of 41" narrowed as above

## Not proved

A slow day on GitHub's network; git in another language than English (the job sets its own).

# Pull request 1018 — the faster self-test, the 8-minute limit, "docs-guard" required (20 Dec 26)

His "Let's do the things filed for later" (D4259) and "Yes, make the document check a must" (D4270). Tier: NONE, no walk (nothing in the app changed); the code reads of a medium-risk change.

| On GitHub | One process (`main`, run 50512628511) | Four parts (50546011351 · the fix rounds' 108 s · 50551991586) |
|---|---|---|
| The self-test | 123 s | 51 s · 32 s · 32 s |
| The whole job | 207 s | 143 s · 108 s · 105 s |

**The proof:** every PASS line of the 469 cases is the same, word for word, in `main`'s one-process run and in each of the three four-part runs; none missed, skipped or doubled.

**The reads (two fresh Astras, blind, each round; then a fresh Opus with their reports; Fable on his call).**
- Round 0. Both: a skipped case counted as run — fixed; a hand-kept list of case names — declined ([TEST-WEAKEN-GUARD] is the job for a deleted case); a new folder home refused in the lighter copy — see round 1. Astra 1 only: one download per commit for replaced pictures — fixed. Astra 2 only: a program that never started passed for a refusal — fixed; the parent's untested refusals — tests added.
- Round 1. Both: the folder-home rewrite let bad changes pass that `main` stops — taken out whole, not patched. Astra 2 only: two refusal cases and four merge preparations that a killed program could pass — fixed.
- Round 2. Both: clean. Astra 2 only: nine older preparations unchecked, the same on `main` — filed. They are: a ruling moved to different areas on the two sides (both moves); moved on one side and marked on the other (the conversion and the move); moved on the other side alone (one move); retired against an edited row, and against a rewritten short line (both retirements); the refused heading and the merge that needs hand work (both conversions).
- Last. Opus: the code is sound, no fault to fix before the merge; D4270 had been archived as spent though it lasts — put back live; two guide lines were out of date — corrected; two of the nine unchecked preparations pass even when never run, and the older gaps in the ruling checks were filed nowhere — filed.
- **The decisions, read by a fresh Fable on his ask ("Fable could u review what was decided so far makes sense"):** all seven sound, nothing in the code to change before the merge. Its finds: the cost of "a must" told to him was incomplete (a limit met, or a fault in the check itself, now stops every merge, notes too, and the fix waits for his "merge live"; an old pass still counts; on GitHub Free it stops binding once the project is private); the talon plan's ruleset line was out of date; the older weaknesses were not filed — all put right in this change or told to him.

**Not proved:** a real hung part on GitHub (a killed part is refused in the small test, on Windows and on GitHub's Linux); pull request 826's own check with the four parts and the 8-minute limit (it passed both download comparisons of 19 Dec).
