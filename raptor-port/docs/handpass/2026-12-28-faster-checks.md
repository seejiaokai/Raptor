# GitHub's checks made faster, and the main link's early update — evidence (28 Dec 26, chat 622)

Pull request 1089, branch `claude/faster-checks-622`. His go and words: `docs/superpowers/briefs/2026-12-28-faster-checks-his-words.md` (D4638). The plan: `docs/superpowers/plans/2026-12-28-faster-checks-plan.md`.

## The eight answers and the tier
All NO: no app behaviour changes. The one line of app code, `src/ui/AskCard.tsx`, is inside a switch that only tests call (searched: every caller is a test or a test set-up). **Tier NONE, no walk.** Ranked medium risk for the reads, because every later green run rests on it.

## The time, GitHub's own clock
| Run | Start to end | Notes |
|---|---|---|
| Before: 52140800282, 52145886548, 52148323426 | 20 to 21 min | |
| 52179796898 (new parts) | 32.4 min | the proof run and another chat's run on the same 20 machines |
| 52186133138 (new parts, after the first fixes) | **17.5 min** | sharing machines with the proof run |

Scheduler unit parts in the second: 8.8 to 12.0 minutes (before: 11 to 20). Test time: the scheduler's 19 percent less, the Leave War's 10 to 26 percent less. The plan's model says about 15 minutes for a run alone: not measured, for no run had the machines to itself.

**The cut of the long files, in the outline he approved, is not built:** by the plan's model it saves under a quarter of a minute once the tools are faster. A test now turns red if one file grows past a quarter more than one worker's share.

## Every test still runs
Each test of run 52148323426 (project, file, full title, outcome) against run 52186133138: 9 gone, all of the replaced tool's own file; 63 new, all this job's; no other difference in outcome or count; nothing retried.

## The proof of the search tool
Run 52196744500 on `claude/faster-checks-622-proof` (`6824df1737`), 14 of 14 unit parts green, the tools as they go live (`605afd144c`). Every answer the tool gave was asked of jsdom too:

| Compared, none different | querySelectorAll | querySelector | closest | matches |
|---|---|---|---|---|
| Scheduler | 186,305 | 137,437 | 8,668,896 | 3,105,917 |
| Leave War | 19,326 | 110,980 | 28,200 | 602,158 |

12,859,219 in all. The run before it (52190280085, the tools before their last mend) compared 12,853,495, none different. **How to run it again:** a spare branch with `FAST_QSA_VERIFY: '1'` on the unit job in `deploy.yml`, its limit at 60 minutes, `testTimeout` 90,000, `hookTimeout` 60,000 and three retries in `vite.config.ts`, the checks started by hand on it. A retry cannot hide a difference: `scripts/ci/search-alarm.test.mjs` holds that. Two earlier proof runs were red with none different: the app eats a second tap for half a second, and asking every search twice used that time up in two double-tap tests; on the proof branch alone that test's pause was shortened.

## Broken on purpose
Each cure's test was seen red first (the builder's reports). 34 of the first fix round's guards were taken out one at a time: 32 turned a test red, the two others' tests were tightened, and then all 34 did.

## Expectations turned (D4503)
| Test | Used to expect | Expects now | By |
|---|---|---|---|
| the search tool's own | `.puck[data-person]` and `[data-slot="1"]` left to jsdom | answered, as jsdom answers | his go of 28 Dec, 03:37, to faster tools that give the same answers (D4638) |
| the same | an answered search is a plain list (an Array) | jsdom's own kind of list | the same |
| `scripts/live-check.test.mjs`, "which version a link step published is read off the words it prints" | the live check works out from GitHub's logs what the link shows | gone: the link carries a record of it, and the check reads that; "nothing is rebuilt from runs" holds it | the same go (D4638); a read found the logs could give a wrong LIVE |
| the same file, "the page is asked for after the link runs", and the line on a log that would not open | an old copy of the page read before the publish is not live | gone with the logs; "the address without the record yet, or with the one before, waits" holds the same promise | the same |
| `scripts/held-by-runners.test.mjs` | 12 unit and 8 browser reports | 14 and 9 | the same go |

## The reads
Two blind reads of the plan (Astra 22 points, a fresh Opus 15), all answered in its second version. Two of the finished code at `de728ccb4d` (Astra 11, a fresh Opus 5), all real, all cured in the first fix round. Of the fixes: see below.

The first fix round (`f9875cbd2c`) by a fresh Astra (7 points) and a fresh Opus (3; it broke 26 lines of the cures one at a time, 25 turned a test red, the last cannot be reached). Both found the live check still able to hide or say the wrong thing about what the link shows, the same kind of fault after a fix, so a fresh Fable found the cause (nothing recorded which commit the link shows) and redesigned that piece. The rest was cured in the second round.

The second fix round (`f3c19d628e`) by a fresh Astra (7 points) and a fresh Opus (2). Five of the nine were in the tool that puts an old version back, which nothing uses while the early update is off: it was taken out. The other four were small and are cured in the third round (`80a60218ad`): the record counts only in the exact bytes the publisher writes, no build may hold a file of the record's name, the preview workflow's events are held by a test again, and the publisher's tests no longer ask the machine's own GitHub sign-in.

The third fix round (`80a60218ad`) by a fresh Opus (sound; it loosened the guards fifteen ways, each turned a test red) and a fresh Astra (no important point; three small ones, none met as things stand). The three go with the small pull request that switches the early update on, which changes the same files ([MAIN-REPEAT-RUN]).

## What was not walked or checked, and why
- No walk: nothing in the app changes.
- The early update on a real push to `main`: it is not switched on by this merge. A small pull request of its own switches it on once this merge has shown the link's new record.
- The record's first real write and first serving: only on `main`, so this job's own merge is their first trial. If the write fails, the link stays on the old version and the live check says so.
- Three of the link's jobs waiting at once: held by reading, never acted out on GitHub.
- A run with GitHub's machines to itself.

`Walk: NOT DONE — no app change.`
