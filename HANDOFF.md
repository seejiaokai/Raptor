# HANDOFF — where things stand, and what is next

**A new chat reads this first.** It is the ONE handoff (D140, 24 Sep 26): `## Now` holds one block per open chat's
branch — where it stands, what it left, what to do next — and `## Next, in order` is the project's order; below
them, the standing facts. It holds CURRENT state only: a finished story is in git and, when a whole section left,
in `raptor-port/docs/archive/` (the 4 Sep 26 snapshot of this file is `HANDOFF-ARCHIVE.md`, frozen); open work is
in `OUTSTANDING.md`; where each kind of fact goes is `.claude/rules/doc-structure.md`, loaded in every chat.

**Before acting on a block:** `git fetch`, then check the branch and PR it names — it describes the world when it
was written. Never push while a PR's checks are running (D151) — a push starts two runs, so read them all: `gh run list --branch <branch> --limit 6 --json status,workflowName,headSha`, none of the last pushed commit `queued` or `in_progress` (D870).
Bring the checkout level BEFORE reading this file: a chat continuing a pushed branch runs `git pull --ff-only`; a fresh
worktree has no upstream, so "git pull" pulls nothing there — `git fetch origin`, then `git merge --ff-only origin/main`.
Before building anything, list the live chats and the files each one's branch changes, compare them with the files your job will touch, and if they overlap tell him plainly — which chat, what clashes, and whether to wait, go first or run alongside (D3352). List the live chats (`ListAgents`): if the one that wrote
the block is still running, or another already holds the item you were told to start, message it and agree who owns
each remaining step before touching anything. If your opening message and the block's "Opening line" or "Pick up
here" differ, name the difference to him and ask before starting.
**Writing a block** (the session-handoff skill does it, at every handoff): rewrite ONLY your own block, between its
markers, even when nothing is pending; newest block first; remove another chat's block only after `git fetch` shows
its work merged and its open residue is filed in `OUTSTANDING.md`. Two parallel chats each keep their own block, and
the later merge keeps both (D78).

## Now
<!-- now:claude/intime-glued-time-532 -->
### CHAT 560 — [INTIME-ONE-RULE]: the plan mended after its last reader (section 12); being BUILT by two fresh Opus helpers — written 23 Dec 26, about 20:40; verify before use
- **Branch:** `claude/intime-n1-n2`; notes and a drawing script only, no pull request; they go live with the job. Nothing in the app is changed.
- **The plan:** `raptor-port/docs/superpowers/plans/2026-12-23-intime-one-rule-plan.md`. Its section 12 wins over 11, and 11 over 1 to 10. Astra is out of allowance until 27 Dec, 05:58; a Fable sat in on the plan, nothing owed. The reader on section 11 (D4171, a fresh Opus) found 15 points, each run by the host; its report `D:/raptor-work/560/reader-report.md`.
- **His answers:** D4456 to D4460, and on the drawing *"All as recommended"*: D4461 (BB hides its lines), D4462 (when a note shows), D4463 (the words and the bold's look, look-only), D4464 (`0900 WX NOTAMS` counts, as today).
- **The notes' words:** `raptor-port/docs/superpowers/briefs/2026-12-23-intime-notes-words.md`: Opus drafted, a fresh Opus adjusted, a third read them cold. It holds five points the build must test.
- **The drawing:** `raptor-port/docs/mock/2026-12-23-intime-one-rule/` (`draw.mjs`, `kit.mjs`, `words.mjs`), run by `D:/raptor-work/557/probe/shoot.sh` (five groups side by side, one PC place each). **The page he answered:** https://claude.ai/artifact/FD5tBhd9Pv1oUt4DTDfV5n (private to him; its pictures in `img/` beside the script, the page itself written by `D:/raptor-work/557/page/build.py`). Reviewed by a fresh Opus (D4337), 23 fixes taken. The foot of the page tells him the changed readings, `BRF`, and the rest of the new words.
- **Being built, 23 Dec:** the work orders `D:/raptor-work/560/order-common.md`, `order-a.md` (reading, cut, join, notes: this branch, in the chat's own copy) and `order-b.md` (the typed title: branch `claude/intime-title-560`, copy `D:/raptor-work/560/title`, not pushed). The evidence sheet: `raptor-port/docs/handpass/2026-12-23-intime-one-rule.md`, its tables empty.
- **B, the typed title: BUILT, its code read by the host** (23 Dec, about 21:10; report `D:/raptor-work/560/b/report.md`): `claude/intime-title-560` at b4e0110006, pushed, not yet in this branch. Its own 2,304 tests on 78 files passed; the host's re-run waits for the PC. Accepted: the kept-night mark (`wasNight`) is saved but never compared, so it alone never makes a published day pending; a line's ✕ on a wave just turned does nothing. No test's old answer changed. **For the walk:** type SC, then tap an In-time line and Tab, real browser, desktop and phone. **To file:** `sc` typed over a flying wave already NAMED `SC` turns it with no history line; the Traffic window left open while Undo or Redo turns its wave; the comment in `html.ts` (about 2202) that still calls BB an open reading. The scheduler page's "Not built yet" goes as the job closes.
- **A, the reading, the cut and the notes: BUILT** (23 Dec, about 21:30; f6f9eca93a; report `D:/raptor-work/560/a/report.md`, its list of tests that now expect the new way included, for D4303). It stopped on lines the plan's letter read wrongly; the host settled them as the plan's points 21 to 24 (built, 66a747c50f) and 25 and 26 (with the same helper to build). No more line-by-line additions after that: the blind reader is asked whether the design itself is right, and if it says no, a fresh Fable redesigns (D4340). **Not yet:** the host's own read of its code, the blind read (D4054). Until the quiet while typing is wired, both new notes show as he types. **To file:** `23/12/2026` in a line reads as 20:26 (older; the 8-hour note now shows on it). **To mend with the next step:** `feature-impact.md` line 71 "first-valid clock"; the walk scripts `kw-walk.mjs`, `stk2-S-s4.mjs` pin the old note's words; `titleturn.test.tsx` takes 108 seconds, split it in two.
- **NEXT:** (1) A's work checked by the host, then read blind (D4054); (2) the bold formations, the quiet while typing and the box points (11.13, 11.15, 11.16, 12.15), with B's branch brought in; (3) the pull request, the FULL check; the walk: first guess two walkers, sized later; (4) as it closes, section 12's agent's readings into the full rows, a fresh Opus checking, and told to him.
- **After it, recommended:** [SCHED-PRESS-ODDITIES] 3, the first press after typing in a box is lost.
- **Told to him, no answer needed:** lines that come back in an amendment carry no mark.
- **Chat 530's branch** (`claude/msq-530-escape`) changes `drag.ts` and `rowdrag.ts` too: `dropDragInHand()` and `cancelRowDrags()`; whoever joins `main` second makes the two one.
- **Chat 554** (draft count, `claude/draft-count-handover-360`; rulings D4470 and D4471 are its) edits `reporting.ts` too: only `clocklessWords`, the heights pattern, `units.ts`, `listmatch.ts`. Told 23 Dec: `parseReportingLines` will give two readings for one row that cuts in two (its `units.ts` keys them by the line's text), `lineClocks` will read HR and HRS. **Promised:** the final shape sent to it once built and read; whoever joins `main` second runs both sets of tests (`units-match.test.ts`, `intimerule.test.ts`).
- **On his PC:** `D:/raptor-work/553/`: `model3.mjs` (the rules as they now stand, a model, not code to copy), `cases.txt`, `cases2.txt`, `check3.mjs <seed>`, `sealed/`. `D:/raptor-work/557/probe/`: `model-check.mjs`, `told.mjs` (the page's examples through the model). `D:/raptor-work/538/rewalk/m2-typed.mjs`: a title typed on Edit Schedule in the real app.
- **Rulings:** D4461 to D4464 (scheduler), checked by a fresh Opus, its fixes taken · **Limit raised (D3601):** the scheduler page 146180 to 146900 · **Next free ruling:** D4465 (check every branch) · **Next free chat number:** 561 (558 and 559 are the PC fixes chats) · **Reads owed:** none · **Allowance:** weekly 87%, Fable 92% (resets 24 Dec, 17:00) · **Model:** Opus 5.6, high.
- **Opening line:** "This is the next free chat number (558 or later — check main's HANDOFF.md, every open branch's, ListAgents, the session titles and D:/raptor-work/; put it first in this chat's title); confirm with get_session you are Opus 5.6, high. List the live chats and say where you are: branch, uncommitted changes, level with origin/main or not. If chat 557 is still running, stop and ask it. Otherwise git fetch origin && git switch claude/intime-n1-n2 && git pull --ff-only origin claude/intime-n1-n2; if another checkout holds it, release it there only if clean and level, else stop and tell me. Once you hold the branch, check chat 557 is idle and its work is committed and pushed, archive it yourself and tell me in one line (D3351). Then bring main in if it moved, read HANDOFF.md, the CHAT 557 block, and carry on from its NEXT."
<!-- /now -->
<!-- now:claude/aircrew-tasked-537 -->
### CHAT 537 — LIVE on his "merge live for all three", 23 Dec 26: the instruction audit (1039), the document check (1042), the day's figures (1040, this branch) — written 23 Dec 26 — verify before use
- **State:** if this block is on `main`, all three are merged; nothing is left to build. The next handoff removes it: what is open is in the backlog.
- **What changed in the app (1040):** a man only standing by counts as free in the day's figures (D2858). Sheet: `raptor-port/docs/handpass/2026-12-23-figures-standby-free.md`. No route changed (`Guide:` none, D4372).
- **For every chat (1042):** `docs-guard.yml`, and the first and last jobs of `deploy.yml`, are held as copies in `raptor-port/scripts/ci/` (`docs-guard.held.yml`, `deploy.held.yml`): a change to one is made in both, in the same pull request, or "checks passed" goes red and says so.
- **His ruling:** D4392, one copy of a note two branches both added to the agents' log. What the tool does not yet do: [RECORDS-MERGE-READS-443] (7).
- **Filed, open:** [STANDBY-FLIES-STRIP-START], [CREW-STRIP-HALF-DAY], [CREW-STRIP-WAVES], [LOOK-BACK-CREW-INFO], [BOARD-COUNT-HELD], (7) of [SANS-STANDBY-WALK-LEADS], a note in [ALL-AVAIL-STANDBY], a lead in [LW-TESTS-SETTLE-SWEEP], and what [DOCS-GUARD-LEFTOVERS] and [RECORDS-MERGE-READS-443] leave open. Chat 530 fixes [DATECAL-GLIDE-TEST-FLAKE] after its Escape build.
- **Stale lines found, not touched:** [ASTRA-RULES-LOADER] still says it waits, though its script is on `main`; the blocks of chats 520, 511 and 494, and `claude/docs-guard-leftovers-482`, whose work is on `main`.
- **Astra's allowance ran out at 7:43 am, 23 Dec; back 27 Dec, 5:58 am.** Until then a fresh, blind Opus or Fable sits in, nothing owed (D3464, D3468).
- **Rulings:** D4392; D4393 to D4399 unused · **Walk:** 25 scenarios, two fresh Opus walkers in Claude's cloud, 780 pictures, no fault of the change · **Reads owed:** none · **Next chat number:** 539 (check the live titles) · **Model:** Opus 5.6.
<!-- /now -->
<!-- now:claude/lw-month-line-sans-fyw -->
### THE NIGHT OF 23 DEC 26 — chat 536: "Find your way", the Quals ✕ and the Leave War month line, all three live on his "merge live" — written 23 Dec 26, about 1:25 pm — verify before use
- **Live:** pull request 1037 ([FIND-YOUR-WAY], D4372 to D4374); 1043 (the ✕ on Quals' pinned headings); 1041 (the month line D3024, no SANS choice for someone already SANS D2163, a window closing when its person leaves the grid D4422). His words for the last two: "Merge live both", 23 Dec. If this block is on `main`, 1041 is in.
- **Evidence:** `raptor-port/docs/handpass/2026-12-23-quals-pinned-x.md` and `2026-12-23-lw-month-line.md`. The running log: `D:/raptor-work/find-your-way/night-state.md`.
- **Open, each in the backlog:** [QUALS-SANS-ASK] (his D4421), to be built with chat 530's amber job [ASK-TWICE-AMBER], place 8, its line shown to him first; [PO-SECOND-POSTING] (his D4420), after the multi-squadron batch is live; [E2E-SEND] (his yes), after `claude/jovial-bardeen-ddedea` is live; [WALK-CLOSE-LIMIT], which that chat may take; [LW-NIGHT1223-OLDER], [PINCH-PAGE-LEFT], [QUALS-HEAD-SEE-THROUGH], [QUALS-EDIT-SMALL-FINDS], the older finds. The design guide's colour table is still to gain the cyan line, a working-guide change.
- **For the multi-squadron join:** a SANS choice withdrawn with nothing lit must meet D3164's refusal, never fall to Overseas Sqn (chat 530 has noted it).
- **Not checked on a real iPhone by the agents:** the two-finger pinch and the double tap on a ✕.
- **Astra is out of allowance until 27 Dec 26, 5:58 am:** a fresh, blind Fable (or Opus) sits in, nothing owed (D3464, D4341).
- **Clean up:** the readers' copies `D:/raptor-work/fyw-*`; the walks' pictures stay on D two weeks past merge live.
- **Questions waiting for him:** none · **Rulings:** D4372 to D4374, D4420 to D4422 · **Reads owed:** none.
<!-- /now -->
<!-- now:claude/cloud-walks-notes-2026-12-23 -->
### CLOUD WALKS AND HEAVY CHECKS — sending test sets to GitHub is LIVE; the walk split by length (D4370) is LIVE — written 23 Dec 26, about 0:45 am — verify before use
- **Live, 23 Dec:** [TESTS-SEND], several unit test files on GitHub (pull request 1034; how: `raptor-port/docs/shipping-steps.md`, "Several unit test files"); the open chats 515, 518, 528, 530 and 534 told.
- **Live too, 23 Dec (pull request 1035), the open chats told:** D4370, his *"yes"* in chat 534: a live walk expected over about 15 minutes goes to Claude's cloud at once, a shorter one only when his PC is busy; in D4367's place. Read by a fresh Opus (the pair whole, the rule, the how-to) and by Astra (the how-to, its first read as a guide); all fixed but Astra's two repeats of rules a walker's brief already carries.
- **Pull request 1036, his *"Start on them"* (23 Dec): one `node --test` file no longer has to hold his whole PC.** The cause: the PC's browser count saw only its own folder's Playwright, so the guard sent every test file of an older checkout that could open a browser through the whole-PC route (chat 528's job, 152 of 156 runs on 22 Dec). Now any folder's is counted (`raptor-port/scripts/pc-browser.mjs`; how to use it: `raptor-port/docs/shipping-steps.md`, "One `node --test` file"). Medium risk; Astra and a fresh Opus read it twice. **Next, in order:** (1) once it is live, tell chat 528 the address of a copy level with `main` (never the main folder's, 194 behind on 23 Dec); its timing files keep the whole PC; (2) score the first five cloud walks (`D:/raptor-work/cloud-walks-2/score.md`; one done, chat 534's; one must be a phone walk with swipes and drags; cost measured after 24 Dec, 5 pm, on a quiet PC) and put them to him with the 15 minutes; (3) the WAIT line's hint.
- **Rulings:** D4369 (a one-off, spent), D4370 · **Walk:** none, no app change · **Not checked:** a test send on a busy day to its end; a send killed midway; what a cloud walk costs · **Remind him** about 4 Jan 27 that the doubled usage ends (D4365) · **Model:** Opus 5.6.
<!-- /now -->
<!-- now:claude/lucid-cerf-c07e1c -->
### CHAT 520 — Astra no longer reads rules (D4349); a records change, waiting for his "merge live" — written 22 Dec 26 — verify before use
- **His words, 22 Dec 26:** *"Since my Astra allowance is getting lower. I'll remove Astra as a second reader for rules"*; then Q1 A (a fresh Opus checks each rule) and Q2 A (Astra stays on the working guides). Kept in `raptor-port/docs/superpowers/briefs/2026-12-22-astra-off-rules-his-words.md`.
- **Done:** D4349 replaces D4344; the rulings pages, the recording rule, the bug-check rule file's citations, the handoff guide and `AGENTS.md` brought level.
- **Reads:** a fresh Opus on the wording and the replaced pair, its finds fixed; Astra on the two guide edits, both right, one older gap filed under [MODEL-RULES-RIPPLE].
- **For the open branches:** each brings `main` in to get it. Where a branch's own text still has Astra checking rules, D4349 wins (D90).
- **Pick up here:** his "merge live" (a rule file, a guide and `AGENTS.md` changed, so not a notes-only merge; no app code). His private instructions file still says Astra checks each rule: his to change (D2254).
- **Rulings:** D4349; D4350 free (check every branch) · **Walk:** none, no app change · **Reads owed:** none · **Next chat number:** 521 (check the live titles) · **Model:** Opus 5.6.
<!-- /now -->
<!-- now:claude/cranky-heisenberg-b18db0 -->
### CHAT 511 — the look-back faults held; the shared-input delete warning and every question card's look AGREED and recorded; nothing built — written 22 Dec 26 — verify before use
- **His answers, 22 Dec 26, word for word:** *"dark card with big buttons, rest as recommended. in the future make sure u reference what the app design is, even those not built but agreed upon and follow it."* Recorded: **D4346** (every small question card: dark, big buttons), **D4347** (the delete warning names everyone, a scheduler's too; every scheduler in the squadron told once a member has deleted one), **D4348** (how we work: find and follow the agreed design, unbuilt too, before drawing). Written by Opus, checked by Astra; design lesson 181.
- **Drawing of record:** `raptor-port/docs/mock/2026-12-22-shared-delete/index.html` (his page: https://claude.ai/artifact/C6h2w7LGAUSfCs4xdKm4MD); the questions he answered are kept beside it in `questions.html`; `shoot.mjs` part "final" draws it again.
- **This chat's miss, the reason for D4348:** he had already picked these cards' look on 5 Dec 26 (D3614), recorded only on the multi-squadron branches. **When those branches meet main:** D3614 is marked REPLACED BY D4346 after one fresh reader's check, their page line restated, their item for the dark card and [QCARD-BIG-BUTTONS] made one. Chats 507 and 512 told.
- **The builds wait:** [QCARD-BIG-BUTTONS] for the multi-squadron batch; D4347 with the accounts job of [ASTRA-LOOK-BACK-FAULTS]. New small items: [SANS-EDGE-OVER-FOOT], [AGREED-DESIGN-SEARCH].
- **The start check, 22 Dec 26:** 30 items not started on any branch: OIL 6, published record 10, accounts and shared inputs 5 ([ASTRA-LOOK-BACK-FAULTS]); 8 of [C389-MSQ-FAULTS] (R3-4, R3-6, R5-4, R6-1, R6-2, R6-5, R6-6, R6-7); the Quals change-history gap of [MSQ-FABLE-REVIEW]. The tests were not re-run. **All wait:** OIL and the published record for chats 507, 509 (now 512) and 510; accounts for 507, 512 and the Refresh card. The briefs in `D:/raptor-work/425/pending-chats-444-446.md` predate Model C: correct them first (Opus plans and builds, D4340, D4341), with new chat numbers. Start a chat only on his word. His three chats of the 13 Dec lines (OIL, Published-record, Accounts and sign-in) changed nothing; he archived them from his phone, this PC still listed them open.
- **Pick up here:** ask for his "merge live" for these records (a design-guide lesson is among them, so not a notes-only merge; no app code). Then wait for his word on the held jobs.
- **Reading open, not asked:** when a scheduler deletes a shared input, are the other schedulers told (D4347's row)?
- **Clean up when the job closes:** `D:/raptor-work/511/app` is a worktree whose `raptor-port/node_modules` is a JUNCTION to this chat's folder: `cmd /c rmdir` the link first.
- **Rulings:** D4346 to D4348; D4349 free · **Walk:** none, no app change · **Reads owed:** none · **Next chat number:** 514 (check the live titles) · **Model:** Opus 5.6, high.
<!-- /now -->
<!-- now:claude/silly-driscoll-8366f4 -->
### CHAT 508 — MODEL C, the new model mix (D4340 to D4345): LIVE since 22 Dec 26, pull request 1023; nothing left to build — written 22 Dec 26 — verify before use
- **Where it started:** Opus 5.6 and Sonnet 5.6 came out and he asked what the mix should be. His words, the table he approved and the readings: `raptor-port/docs/superpowers/plans/2026-12-22-model-c.md`. His "Merge live and inform all chats" is his yes to the table and his "merge live" for this change.
- **Done:** a blind rule-writing test, Opus 5.6 against Astra, a near tie (`raptor-port/docs/superpowers/briefs/2026-12-22-rule-writing-test.md`); six rulings; eleven replaced ones archived; the general page, the bug-check order and its checklist, the Codex, design, overnight, handoff and mock-up guides, `AGENTS.md` and the project guide brought level; his personal instructions file on his PC too (the old copy: `D:/raptor-work/506-writing-test/personal-claude-before.md`). Read blind by Astra and a fresh Opus, their findings fixed. Notes, rules and guides only, no app file.
- **Told:** chats 488, 502, 504 and 505, before the merge; 502, 504, 505 and 507 that it is live.
- **Left:** the twin build on the next suitable new medium-risk job (D4124); the Claude cost after 4 Jan 27; [ASTRA-BLIND-TEST] and [HIGH-RISK-ASTRA-GUIDES] to archive; the old staffing history in the order's §4 and the guide's full text to an archive ([MODEL-RULES-RIPPLE]). The Model B trial's end totals were not drawn up.
- **For the open branches:** each brings `main` in to get Model C. Where a branch's own text still names the old mix, D4340 to D4345 win (D90).
- **Opening line:** none — nothing to continue.
- **Rulings:** D4340 to D4345 (How we work); D4346 to D4349 free · **Walk:** none — no app change · **Not checked:** Opus 5.6 as a builder here; whether each open chat acts on the message · **Reads owed:** none · **Next chat number:** 509 (506 is promised to chat 502's opening line) · **Model:** Opus 5.6 hosting
<!-- /now -->
<!-- now:claude/lucid-hertz-043843 -->
### CHAT 494 — the test guard on GitHub, kept for a trial, reporting only (D4303, restating D4302), and the "Not checked:" report line (D4301): pull request 1020 open, not live — written 20 Dec 26, late evening — verify before use
- **Where it started:** he sent a Reddit comment and a newsletter (an AI hiding its faults) and asked what to improve and whether Claude had ever changed tests to pass. Found: no hidden case; three softened tests, over a dozen that could never fail, reports that claimed too much. His "go, start on the GitHub test guard and report line".
- **Built by Astra:** `raptor-port/scripts/test-guard.mjs` and its 212 tests, the last steps of `docs-guard.yml`, the file map and `gates-and-deploy.md`. Two fix rounds done. It catches the five past softenings; 3 of the last 15 merges touching tests would have needed a reason; today 53 files on pull request 826, 13 on 965, 0 on the limits test. **First run on GitHub green** (20 Dec, Node 22): install 4 seconds, its tests 15, the comparison 1; the whole document check 2 minutes 40.
- **Answered 20 Dec 26, "As Recommended for all":** carry on with a limit (the new design gets one build and one fix round, else stop and bring him the small version: deleted tests, switched-off tests, changed answers), and "D with both" (D4302). Both in full in [TEST-WEAKEN-GUARD]. Report-only is `continue-on-error: true` on the guard's steps (today the workflow still blocks); the trial's end from 27 Dec is said by the guard itself.
- **Where it stands:** all built, worded, read and recorded: D4301 and D4303 on the pages, D3090, D4300 and D4302 archived; each guard step has `timeout-minutes: 1` (the last Opus read: a hang could fail the required check), proved on GitHub by run 50645767328: the step made to hang was cut off at about a minute and the whole job passed; its throwaway branch is deleted. Pull request 1020 holds everything, its title and text up to date.
- **Then:** (1) GitHub green and level with `main`, then his "merge live" (trial count 0 of 10; the guard's own flags on this branch: none). (2) The live chats (481, 484, 488, 501, 502, 503) are told before it merges: every closing report carries `Not checked:` and answers the guard's flags with the trial count. (3) After live: delete this job's copies in `D:/raptor-work/494/` (r1a to r5b), never the written reports. (4) The trial: the first chat that finds it over, by date or count, starts the two fresh judges ([TEST-WEAKEN-GUARD]). Not read again: the very last corrections to D4303's wording.
- **The guard, KEPT for the trial on his "ok as recommended" (20 Dec, late evening):** the last blind read found one more unseen change (two existing imports swapped), so it was to be dropped; he talked it through, a fresh Fable and a fresh Astra advised keeping it, and he agreed to four points, in full in [TEST-WEAKEN-GUARD]. It stays exactly as built at `b9c352e2f9`; only its header, the guides and the rulings' numbers change. Every order, design and read: `raptor-port/docs/superpowers/briefs/2026-12-20-test-guard/`.
- **Figures for the tally:** at the start all models 30%, Fable 37%, Codex 24% (20 Dec, about 17:34 his time); build about 25 minutes, fix 1 about 20. Plan written by this chat (Opus); Fable's view of Q1 about 151k tokens.
- **Files and reports:** `D:/raptor-work/494/` (order.md, report.md, fix1-order.md, fix1-report.md, rules-order.md, rules-report.md). Limits raised: the general page 55920 → 56500 (D3601), `raptor-executor.md` 110 → 111 (on his "merge live").
- **Opening line:** "This is the chat after 494 (next free number). First list the live chats and say where you are: git branch --show-current, git status, level with origin or not. If chat 494 is still live, message it. git fetch origin; git switch claude/lucid-hertz-043843 (if another folder holds it, stop and tell me). Read its block in HANDOFF.md and carry on from 'Then'."
- **Rulings:** D4301, D4303 (How we work); D4304 held by this chat, free once it merges · **Walk:** none — no app change · **Not checked:** the cancelling of runs on GitHub; a manual run there · **Reads owed:** the reads above · **Next chat number:** 495 · **Model:** Opus 5.5 hosting (high); Astra (high) builds and reads
<!-- /now -->
<!-- now:claude/app-speed-readout-161 -->
### CHAT 481 — the hidden `?timing` readout ([APP-SPEED] step 1) and the bell's closing rule (D4258): LIVE since 20 Dec 26, pull request 840; nothing left to build — written 20 Dec 26 — verify before use
- **Waiting on him:** the figures from the slow office computer ([APP-SPEED], "Next"). They start step 2, a job of its own in a fresh chat.
- **Answered 20 Dec 26 ("Q1-4 as recommended"):** the folded button's place and the failed-copy line stay as built (D4260). Chat 482 is archived; 473 and 474 are not in this account's list, so this chat could not archive them. The four leftover folders are deleted; their few files not in the project are kept in `D:/raptor-work/481/kept-from-older-folders/`.
- **Filed:** [WINDOW-OLD-FINDS-481], [BELL-KEYS-INTO-LIST] (his call, with a picture), [HELD-KEY-MOVES]. The sheet: `raptor-port/docs/handpass/2026-12-18-timing-readout-main.md`.
- **With chat 484** (multi-squadron, claude/msq-guard-484): when `main` comes in, it checks that one Escape closes only the top one with its squadron list or question card over the bell's list. The trial merge clashes in store.ts, view.ts, tracker/App.jsx, FloatWindow.tsx, Login.tsx, boardescape.ts.
- **Scorecard 2:** `raptor-port/docs/superpowers/plans/2026-12-19-scorecard-2.md`; the next is due 26 Dec 26.
- **Opening line:** none — nothing to continue.
- **Rulings:** D4258 (screen design), D4260 (How we work) · **Next free ruling:** D4261 to D4269, then D4271 (check every branch) · **Walk:** done and re-walked · **Reads owed:** none · **Next chat number:** 485 · **Model:** Opus 5.5 hosting (high); Astra (high) the fixes, two blind reads a round and the rule lines; Fable (high) the bell's design; Opus (high) the last read
<!-- /now -->
<!-- now:claude/docs-guard-leftovers-482 -->
### CHAT 482 — the document check made faster, and a must on GitHub (pull requests 1017 and 1018) — written 20 Dec 26 — verify before use
- **Where it started:** his "Let's do the things filed for later" (20 Dec 26), after 1017 (the lighter download) went live; his "After everything is done merge live" the same day.
- **Built:** the check's self-test runs in four parts: the whole check takes about 2 minutes instead of 3½ (6 to 12 before 1017). Its limit is 8 minutes, down from 15 (D4259). All 469 cases give the same words as before. Results and reads: `raptor-port/docs/superpowers/briefs/2026-12-20-docs-guard-light-download.md`.
- **On GitHub since 20 Dec 26:** nothing merges into `main` unless "docs-guard" has passed, beside "checks passed" (D4270, his yes). How it works and how to undo it: `raptor-port/docs/gates-and-deploy.md`, the "checks passed" lines.
- **If the check goes red at "Check every history read" or says "Git read failed":** a download failed, not a lost record; re-run the job once.
- **Left:** [DOCS-GUARD-LEFTOVERS], small, none urgent.
- **Told to him:** every check on GitHub leaves the walk pictures out; Vercel and a new copy on his PC still take them all; [GITHUB-SHRINK] makes both about 7 times lighter.
- **Branch:** `claude/docs-guard-leftovers-482`, done once 1018 is live. Nothing running.
- **Gates:** GitHub's run on the pull request, the full set.
- **Open questions for him:** none.
- **Opening line:** none — nothing to continue.
- **Rulings:** D4259, done and archived; D4270, standing, on the How we work page · **Walk:** none — no app change · **Reads owed:** none · **Next chat number:** 485 · **Next free ruling:** D4271, with D4260–D4269 left to chat 481 and D4247–D4257 chat 483's — check every branch · **Model:** Opus 5.5 hosting (high); Astra built (high); two Astras, Opus and Fable read (high)
<!-- /now -->
<!-- now:claude/astra-look-back-386 -->
### CHAT 480 (after 389 and 479) — the Astra look-back's records brought to `main` (pull request 975); next, pull request 840's bug check — written 19 Dec 26 — verify before use
- **Where it started:** his "Go. For job 1 & 2" (19 Dec 26): job 1 this branch, job 2 pull request 840 (the hidden `?timing` readout — its state is chat 475's block on `claude/app-speed-readout-161`).
- **Done here:** `main` brought in; the shared-input ruling renumbered D4009 → **D4239** (`main` gave D4009 to the walks-on-GitHub ruling of the same day); its D4008 kept. `main`'s newer wording kept on every line both sides changed, this branch's citations carried onto it. [ASTRA-LOOK-BACK-FAULTS] given its own priority line and brought up to date. No app file changed.
- **What the records hold:** 34 real faults in the multi-squadron batch's code, 42 failing tests kept beside them (`raptor-port/docs/superpowers/briefs/2026-12-13-c389-look-back/`). None is fixed: 13 are the batch's own ([C389-MSQ-FAULTS] on its branch), 21 the OIL, published-record and accounts groups in [ASTRA-LOOK-BACK-FAULTS].
- **The fix chats:** the briefs to use are `D:/raptor-work/425/pending-chats-444-446.md` (chat 449's block below says how to start them), not this folder's older `handoff-prompts.md`, whose numbers and builder question are overtaken (Astra builds high-risk fixes, D4070; readers by D4128).
- **Limits raised:** the OIL page 19200 → 19250 (D3601, for D4239's citations).
- **Removed here:** the blocks of chat 479 (live, pull request 1015) and chat 471 (live, pull request 978; its open residue is [PC-PLACES] and [PC-PLACES-WORDS]).
- **Open questions for him:** Q3 and Q4 of the Leave War page https://claude.ai/artifact/B17BX2ZWBjXaA9MnimRaqh (A recommended for both), which hold up the multi-squadron work; his answers go word for word into `raptor-port/docs/superpowers/briefs/2026-12-17-lw-round15-fixround4-his-answers.md` on `claude/msq-s1-guard-340`.
- **Pick up here:** pull request 840 — chat 475's block on its branch, its "Pick up here" (1) to (6). Bring `main` in first, once this branch is live (clashes on 19 Dec: the skill log, `DECISIONS.md`, `HANDOFF.md`). Then the host reproduces Astra's 12 FAILs; nothing of that is started.
- **Opening line:** "This is chat [the next free number in main's HANDOFF.md, the live chat titles and no folder D:/raptor-work/<n> yet]. Confirm with get_session which model you are (Opus 5.5, high). First list the live chats (ListAgents) and say where you are: git branch --show-current, git status --short --untracked-files=no, level with origin/main or not. If a live chat already holds this job, message it before any heavy read. Job: finish the bug check of pull request 840 (branch claude/app-speed-readout-161, the hidden ?timing readout). git fetch origin; if git worktree list shows another checkout holding the branch, stop and tell me; otherwise git switch claude/app-speed-readout-161, git branch -u origin/claude/app-speed-readout-161, git pull --ff-only. Read chat 480's block in main's HANDOFF.md (git show origin/main:HANDOFF.md), then chat 475's block on that branch, and do its 'Pick up here', reading the weekly allowance first. Tell me which model does which task before starting."
- **Rulings:** none new (D4239 is D4009 renumbered) · **Walk:** none — no app change · **Reads owed:** none · **Next chat number:** 481; next ruling D4246, D4242–D4244 held by `claude/msq-s1-guard-340`, check every branch · **Model:** Opus 5.5 hosting; a fresh Astra read the merged records blind
<!-- /now -->
<!-- now:claude/test-guard-records-472 -->
### CHAT 472 — [BRANCH-ONLY-RULINGS] (1) and (2): the new kinds of leave's records live (pull request 1006); 880's records brought across (this branch); 840 handed to a fresh chat — written 18 Dec 26 — verify before use
- **Done here:** `claude/lw-leave-types-246-7dcc8b` merged into `claude/leave-kinds-records-472` and settled by `records-merge.mjs` and `backlog-archive.mjs --rulings --merge`: 46 rulings and their full rows, [LW-LEAVE-KINDS] and its plan, the mock-up folder, design lesson 179, five skill notes (1557–1561). Its D3413 → **D4237** (the batch keeps its D3413; told to chats 457, 461, 469). Left out: its `.impeccable/config.json` and its handoff blocks. A fresh Astra read the settled records blind (D:/raptor-work/472/report-read1.md): all 46 rulings and 43 page lines whole, no clash with a newer ruling; eight stale points in the carried text, all checked and fixed — four reworded by Astra (D4037), four by the host.
- **For the chat that merges second on the Leave War page:** chat 457's `claude/lookback-fable-441` rewords several lines this merge cites onto — the Balances heading, Official bal, "Not typed" (replaced there by "never reads Not typed"), the person window's line, "A leave balance changes only by…", the day window's and the leave block's lines; keep its new wording and carry this merge's added citations onto it.
- **Limits raised:** the general page 54850 → 55000 (D3601, D3263's line); the backlog's tripwire 3830 → 3900 (`main` was 47 over; his "merge live").
- **His call, 18 Dec 26 ("Yes to all"):** the leave-kinds branch closed (deleted on GitHub; its tip was inside `main`). (2) 880: D3090 and [TEST-WEAKEN-GUARD] brought word for word on `claude/test-guard-records-472` (D3090's line under the general page's §Order of work; a fresh Astra checked it, two wording fixes taken); the backlog's tripwire 3900 → 3910 and the general page 55000 → 55250 (D3601) — so it waits for his "merge live". (3) 840: a fresh chat, opening line below.
- **Pull request 840, for the fresh chat:** `claude/app-speed-readout-161` (25 ahead, about 2,300 behind). Finished and green on 24 Nov (chats 161–167, his look answered, D2485); held only because Vercel's daily build limit hid its preview, then forgotten. Bringing `main` in: one code clash, `raptor-port/src/main.tsx` (the readout's start-up marks), the rest records for the two scripts. The risk is staleness: it hooks into Escape and the movable windows (`boardescape.ts`, `topbits.tsx`, the shared window), which `main` may have changed. Medium risk: Astra settles the clash and any fix, Opus hosts at high; two fresh Astras read blind, then Opus; walk scenarios by Astra and a fresh Fable, blind; Sonnet walks and signs off, Astra walks too; Escape and the movable windows on a phone and a desktop, the readout on and off; then his "merge live".
- **Opening line for 840:** "This is chat [the next free number in main's HANDOFF.md, the live chat titles and no folder D:/raptor-work/<n> yet]. Confirm with get_session which model you are (Opus 5.5, high). Job: bring pull request 840 (branch claude/app-speed-readout-161, the hidden ?timing readout) into main — read chat 472's block in HANDOFF.md and OUTSTANDING.md [BRANCH-ONLY-RULINGS] first. Work on that branch: git fetch origin, git switch claude/app-speed-readout-161, git branch -u origin/claude/app-speed-readout-161, git pull --ff-only. Bring main in by shipping-steps.md step 2 (records-merge.mjs, then backlog-archive.mjs --rulings --merge); Astra (high) settles the raptor-port/src/main.tsx clash; check every ruling number (D2481–D2485) and skill note against main and every open branch. Then the bug check by its checklist: tell me the tier and the walk's size first. Readers and walkers as chat 472's block says. Tell me which model does which task before starting."
- **Copies:** `D:/raptor-work/472/c1` deleted once live; the reports and briefs in `D:/raptor-work/472/` kept.
- **Rulings:** none new (D4237 is D3413 renumbered) · **Walk:** none — no app change · **Reads owed:** none · **Next chat number:** 473 (check `main`, the live titles and `D:/raptor-work/`) · **Next free ruling:** D4238 (D4240–D4245 held) · **Model:** Opus 5.5 hosting (high); Astra (high) read blind and wrote the four rewordings; a fresh Astra (high) read them
<!-- /now -->
<!-- now:claude/handoff-449 -->
### CHAT 449 — took over chat 425's three waiting fix chats and held them; nothing started — written 18 Dec 26 about 13:15 — verify before use
- **Where it started:** his paste of 16 Dec 26: take over from chat 425, do nothing until he asks, and when he asks whether it is a good time to start 444 (OIL), 445 (published record) and 446 (accounts and shared inputs), check the numbers, the files against the running chats and the newest ruling on every branch, then say which can start and which wait; start a chat only on his word. He never asked; on 18 Dec 26 he moved the job to his other account on the same PC.
- **Shipped:** this block only — pull request for `claude/handoff-449`, notes only.
- **Unfinished:** the start check itself, never run. Chat 425's block (below) and `D:/raptor-work/425/pending-chats-444-446.md` stay the briefs; that file is on this PC, so the other account reads it too. Already stale in them: 444 and 447 went to other chats (PC places, guard rail), so the OIL job and the seven walks need new numbers; they name 438–443 as the running chats, all closed since. Chat 457 ("lookback-fable close-out", 17 Dec) and the open pull request 975 (Astra look-back) may already hold some of these faults — check both before calling any job free.
- **Branch:** `claude/handoff-449`; released here once its pull request merges.
- **Gates:** none on his PC — notes only; GitHub's run on the pull request decides the merge.
- **Open questions for him:** none.
- **Running when written:** nothing. PC: chat 464 rewrites its PC-check scripts and gives every chat 10 minutes' notice before the check starts (no heavy runs during it). Chat 469's rules clean-up (pull request 1003) asks to be told before any line of the general page, `raptor-port/CLAUDE.md` or the always-loaded rule files is changed.
- **Pick up here:** wait for his ask; then run the check in "Where it started", redoing it from scratch.
- **Opening line:** "This is the chat after chat 449 — the next free number in main's HANDOFF.md, put first in this chat's title. First list the live chats (`ListAgents`; where this chat has no such tool, say whose the folder is cannot be checked, and take the worktree below) and say where you are: `git branch --show-current`, `git status --short --untracked-files=no`, level with `origin/main` or not. If a live chat already holds this job — the block's writer, or one opened with this same line — message it before any heavy read. If that shows changes you did not make, or another live chat works in this folder, do not switch branches here: a new job runs `git worktree add --no-track -b claude/<new-name> C:/Users/User/projects/Raptor-<short> origin/main`, a continuing one `git worktree add C:/Users/User/projects/Raptor-<short> claude/<name>` (the branch itself, never detached, so its commits land on it), and works only there; make one write there first, and if the file tools refuse it (a chat started in a worktree may not write into another), stop and tell him. Run `git fetch origin` and check this branch is level with `origin/main`. Confirm with get_session which model you are. Read HANDOFF.md — chat 449's block and chat 425's under `## Now` — then `D:/raptor-work/425/pending-chats-444-446.md`. You hold the three waiting look-back fix chats (OIL, published record, accounts). Do nothing until I ask. When I ask whether it is a good time to start them: check whether each job is still open (chat 457 and pull request 975 may hold some), pick free chat numbers, check each job's files against what every running chat is changing, read the newest ruling number on every branch, then tell me plainly which can start now and which should wait, and why. Start a chat only on my word."
- **Rulings:** none · **Walk:** none — no app change · **Reads owed:** none · **Next chat number:** 471 (as told by chat 470's block; check `main`) · **Model:** Opus 5.5, high
<!-- /now -->
<!-- now:claude/held-reviews-425 -->
### CHAT 425 — held reviews done; the parallel look-back fix chats, three started and three waiting — written 16 Dec 26 about 19:00 his time — verify before use
- **The four held reviews (his D4128)** are done, every finding reproduced by the host and filed: `raptor-port/docs/superpowers/briefs/2026-12-16-held-reviews-425.md`. The lost document is accepted under his D4182. U1–U3 on `claude/msq-s1-guard-340` were proved by chat 426, and D4182 accepts them on that branch. The guard's landing tests went into round 15's order. The split-test gap: [TEST-DIET], now chat 442's job. His D4140: the runner stays registered and the write account is his IT side's.
- **Started 16 Dec 26 from this chat, on his word:** 441 Fable's permission review (read-only, from `claude/msq-s1-guard-340`), 442 test-split coverage check (`main`, medium risk), 443 records-merge duplicate fix (`main`, medium risk). Astra's progress survey: `D:/raptor-work/425/astra-progress/report.md`. Running already: 436 (database limits test), 438 (draft counts, pull request 965), 439 (msq-s1-guard fix round, holds the branch), 440 (PC places, pull request 978).
- **Waiting — the successor starts them on his word:** 444 OIL, 445 published record, 446 accounts and shared inputs. Their briefs, the order (Astra: OIL first once 439 is stable, accounts last) and the corrected model line-up are in `D:/raptor-work/425/pending-chats-444-446.md`. Astra checked the line-up against main's rules (`D:/raptor-work/425/astra-models/report.md`), and his view on starting fewer at once is in `D:/raptor-work/425/astra-parallel/report.md`. Before starting any: check the chat numbers are still free, check each job's files against the running chats, and read the newest ruling number on every branch.
- **Later — chat 447, the seven walks:** `D:/raptor-work/425/prompt-447-walks.md`, which he pastes himself once 444–446 and the batch's 13 fixes have landed. Correct its fix-chat numbers first (see the pending file).
- **Rulings:** D4140 → How we work. **Walk:** none — no app change. **Model:** Opus 5.5, high; Astra for each survey and the rule lines. **Next free:** chat 448 (444–447 kept); ruling D4189 (as told by chats 439 and 440, 16 Dec 26 — check every branch).
<!-- /now -->

- **Thirteen merged chats' blocks** (chats 330, 319, C286, 296, the Documents pictures' 234–265, 358, [TRAFFIC-FROZEN]'s 239–241, 198, A213, 208, 201, the SANS words job, 170): moved whole to `raptor-port/docs/archive/handoff-merged-blocks-2026-12-18.md` on 18 Dec 26 by chat 466 ([HANDOFF-TRIM]), each block's leftovers checked first — still open ones filed in `OUTSTANDING.md`, the rest found done or overtaken (the archive's head says how).

<!-- now:claude/sel-jump-239 -->
### CHAT 239 — [AL-LOOK] closed (merged 3 Dec 26, pull request 876; chat 236's block removed); [SEL-JUMP] being planned — written 3 Dec 26 — verify before use
- **After a compaction:** re-read this block and the files of the step in hand before the next change; note the compaction here with its time (`date`).
- **Chat number:** 239 (237 is the Documents-pictures chat, 238 promised to the multi-squadron chat by chat 235's block). Ruling range: D3141–D3150, checked against every branch before each one is taken (D3135–D3138 chat 235's, D3140 found taken). Design lessons: 173+ after checking every branch.
- **Branch:** `claude/sel-jump-239`, from `main` (3 Dec), no upstream — push `git push origin HEAD:refs/heads/claude/sel-jump-239`.
- **Done:** [AL-LOOK] archived (its one priority line made an item word for word, then moved by the script; homes: the evidence sheet `raptor-port/docs/handpass/2026-12-01-al-look.md`, the scheduler page); the drawings' measured facts from chat 236's block copied into `raptor-port/docs/mock/2026-12-03-sel-jump/README.md`.
- **[SEL-JUMP] — in hand:** the plan, from the settled design (D3077–D3079, D3120, D3122, D3124, D3125, D3129–D3134, D3139), `raptor-port/docs/mock/2026-12-03-sel-jump/fable/STANDARD.md` §Final set and the drawings `…/fable/img/final2-*.png`. High risk: Fable plans or reads beside Astra and a fresh Opus; a FULL bug check.
- **Left standing from chat 236 (not done — another live chat may still use them):** previews on ports 4891 (`D:/w234pages`, which the drawing script reads) and 4887 — stop by port when no chat needs them; then delete `D:/w233*`, `D:/rc232`, `D:/rc233*`, `D:/w232dist`, and `D:/w234*` only once the Documents chat (237, `docs-pictures-234`) has finished with them. `.claude/launch.json` was found clean in the main folder (3 Dec).
- **Rulings:** none yet. **Walk:** none yet (no app change). **Reads owed:** none.
<!-- /now -->

## Next, in order

**MODEL C (his D4340 to D4345, 22 Dec 26):** who builds, reads, walks and writes is on the general rulings page, §Models and
readers; the Model B trial is over. Every chat that finishes a job that builds or fixes something still adds its row to the
tally (each reader's and the walk's own finds, D4122; who shaped the plan, D4123), so it reads the usage figures at the job's
START as well as its end: `raptor-port/docs/superpowers/plans/2026-12-12-model-b-trial-tally.md` §Who writes what, and when.
The next suitable new medium-risk job is built twice, by Opus 5.6 and by Astra (D4124): the chat that meets it says so.

**HIS ORDER OF WORK (D2086, 16 Nov 26, changed 17 Nov 26 by D2186–D2188):** the multi-squadron and detachment design (answered whole, chat 104) → its BUILD now, in batches, before the database step, each batch's agreed design and mock-up shown to him first (`[MULTI-SQN-DESIGN]`; D2187, D2188) → the Tracker expansion with the Tracker's small fixes. Caps and ops limits (`[CAPS-OPS-LIMITS]`) PAUSED until he calls for it (D2186).

**RIGHT NOW (7 Nov 26):** the rules diet (`[RULES-DIET]`, plan `raptor-port/docs/superpowers/plans/2026-11-07-rules-diet-plan.md` §7) — step 1 LIVE (pull request 656) → step 2 LIVE (pull request 657) → step 3, reading by section, LIVE (pull request 658; re-measured: about 7% of a job's read) → step 4, the every-chat layer → step 5a, the small areas, OIL first → re-measure and report to him → step 5b, the big three (all LIVE 9 Nov 26: Inputs, the scheduler, the Leave War — pull request 732) → step 6, the final measure, to him (done 9 Nov 26) → one follow-up (D1949, LIVE 10 Nov 26, pull request 735); each step on his "merge live" (D1737). Left: stating once what both the general page and a checklist state (D1762), later.

*(The "RIGHT NOW" lines of 6 Oct to 5 Nov 26, with his two words of 12 Oct 26 (D774, D775 — rulings in `how-we-work.md`) — all done, live or filed — are in `raptor-port/docs/archive/handoff-right-now-2026-11-07.md`, moved whole on 7 Nov 26; more of 13 to 20 Oct 26 in `raptor-port/docs/archive/handoff-right-now-2026-10-20.md`.)*

0. **THE DATABASE COMES AT THE END (D473, 1 Oct 26 — replaces D354's "starts now"):** the app's features are built first; after
   phase 7 no more database-readiness work until then; the table list (`raptor-port/docs/data-model.md`) is kept up to date as
   each feature is added, and he — with his AI — writes the table format for the IT side to enter. `[WARN-HIDE-KEPT]` is BUILT, FULL-checked and MERGED (1 Oct 26, PR #478); `[INSIGHTS-WHICH-COPY]` (D477, D478) BUILT, WALK-checked and MERGED on his "merge live" (1 Oct 26, PR #479). *(Its next two, `[WORKSPAN-NEGATIVE]` (D483) and `[INSIGHTS-BOARD-DOOR]` (D481), are done and archived — checked 17 Nov 26.)*
   *Done while the step was "starting now" (29 Sep – 1 Oct 26):* `[IT-FLOW-GUIDE]` DONE (the guide for IT, `raptor-port/docs/it-flow-guide/`, 29 Sep 26); `[DB-SYNC-MODEL]`'s design DONE and merged (PR #475); `[DB-READINESS]` group A PLANNED 30 Sep 26 (plan v4,
   `claude/db-readiness-table-shaping-4094f6`) — its build under way: phases 0–5 and 5b built 30 Sep 26, the group's FULL check done (the walk and both code reads, every finding fixed); phase 6 (a), (b), (d) built and FULL-checked 30 Sep 26 (`raptor-port/docs/handpass/2026-09-30-dbr-phase6-check.md`); phase 6 (c) v3 built and FULL-checked 1 Oct 26 on `claude/db-readiness-p6c-holder-base` (D467 — `…/2026-10-01-dbr-phase6c-check.md`) — phases 0–6 MERGED 1 Oct 26 on his "merge live" (PR #476); phase 7, the small OIL follow-ups, BUILT and FULL-checked 1 Oct 26 (`…/2026-10-01-dbr-phase7-check.md`) and MERGED the same day on his "merge live" (PR #477) — group A is closed (D453); `[WARN-HIDE-KEPT]` (D469, D471, D472, D475) BUILT, FULL-checked and MERGED 1 Oct 26 (PR #478). The IT team is taking the app into Dataverse now, and he means to
   keep working on the app beside it. What to finish before the hand-over was put to him the same day; record his answer
   here and in `OUTSTANDING.md`'s priority list the moment he gives it. Everything below keeps its ORDER; its timing is overtaken — *and that hand-over now waits for the end (D473).*
1. **HIS ORDER to the database step (D203, 26 Sep 26 — its timing overtaken by D354):** `[ACCOUNTS]`, `[ACCOUNTS-NEW-PERSON]`,
   `[POST-OUT-OUTCOMES]`, `[LW-MOVE-STANDARD]` (D264–D266) and `[ONE-DOOR]` (D309, D310, with `[POST-IN-DATE]`) MERGED
   (PRs #442, #443, #446, #447, #450) → **the one changes window (`[DRAFT-PENDING]`)** MERGED (PR #451, 28 Sep 26); its
   two follow-ups `[HIST-PHONE-HIDE]` and `[CHG-BY-ITEM]` (D345, D346) MERGED (PR #455, 28 Sep 26); beside it, he talks to the IT side
   (`[IT-QUESTIONS]`). Development as normal: `[HUMAN-RETEST]`'s remaining three in his order (D147 — the absence record
   with `[S4-HUNT-REST]` and D260–D262 MERGED, PR #444 — then change-recording, the Leave War links last), then `[LW-LOCKMARK]` → `[LW-WEEKDAY-WORK]` (`[PUB-UNAVAIL]`
   closed by the absence-record re-test).
2. **HIS ORDER NOW (D453, 29 Sep 26):** `[DB-SYNC-MODEL]`'s design fixed with the red team's findings → `[DB-READINESS]`
   **group A** (what decides the tables' shape — saving in small pieces, the schedule a day per piece, the change log, no
   week-deleting reconcile, the planning calendar's own records, no demo seed; with the small OIL follow-ups, D147) BEFORE
   IT settles its tables → the app connected (`[DB-STEP]`) → **group B** (tuned against the real database) → the lock's
   screens. *(D473, 1 Oct 26: group A is built; the connection, group B and the lock's screens wait for the end — there is no
   "before its tables settle" to race now.)* The whole list: `OUTSTANDING.md`'s priority list.
3. Filed, none blocking: `[TRK-ASYNC-STALE]` (with `[DB-READINESS]`); `[TRK-PINCH-ASK]`, `[LW-FROZEN-BAR-GAP]`, `[SAVE-NOTE-COVERS]` and
   `[TRK-REMOUNT-LANDING]` are done and archived (checked 17 Nov 26). Everything else: `OUTSTANDING.md`'s priority list.
4. **Before ANY collaborator:** take the checks runner off this repo (Astra SEC-101, `[REPO-PRIVATE]`).

## Gate baseline

**The latest counts watched — 19 Oct 26, `claude/schedule-amendments-fixes-fffce0` at `40c7af45e` (`main` with the D994 batch, every fix of its check in — NOT `main`'s code), the whole gate set under the PC lock in one run, browser tests on 4232: build clean · tfin 728 / 0 · unit 11855 / 11855 · e2e 865 passed, 0 failed, 61 skipped · smoke 453 / 0 · rulecheck OK · docsize OK — WHOLLY GREEN.** (The run before it, at `9cbdc5e64`, met the Leave War phone test of `[LW-WINDOW-PRUNE-FLAKE-2]` once — 2 of 3 alone.)

Older counts, 9–19 Oct 26: moved whole to `raptor-port/docs/archive/handoff-gate-baseline-2026-11-07.md` (D1733).

Only the newest count stays in this section: when a newer one is written, the one it replaces moves whole to that archive file (D1733).

## Standing constraints

Every one of these is the same missing piece — the server / sync backend —
wearing a different hat.

- **No shared data.** localStorage only; two devices never see each other's
  edits. Needs a server or sync backend; touches the storage seam (`raptor-port/src/storage/`,
  `raptor-port/CLAUDE.md` §Where things live) and the mutation funnel. *(Corrected 24 Sep 26: it used to name
  `engine/hooks.ts:storeBackend`, which the storage seam replaced for everything but the `sqn142_*` settings.)*
- **Prototype auth.** *(Rewritten 26 Sep 26 by `[ACCOUNTS]`, on its branch.)* Accounts — one per person, tied to a
  callsign, managed on Admin → Users; the sign-in stands for the defence mail's and the app keeps no password; people on
  no list ask for access (D166, D204). Like all data, they live in one browser until the database, and the sign-in is no
  security (the app sits behind his Vercel sign-in — Vercel's lock, not the app's). A member is NOT view-only: they
  add, edit and delete their own Inputs and edit their own Quals row (D149).
  Roles table `docs/engine-rules.md` §Auth / roles; ONE permissions module (`raptor-port/src/state/perms.ts`,
  mirroring `data-model.md` §11, drift-tested); enforcement at the page, the write path and the command gate.
- **One dataset.** The schedule is the demo week (Mon 13 – Sun 19 Jul 26; the
  weekend is non-flying, duty crew only). Week chips re-label but every week
  shows the same data. *(Corrected 24 Sep 26: a second demo week is authored from Mon 20 Jul —
  `raptor-port/src/engine/week2.ts` — and a week once edited keeps its own copy, persisted; an untouched week
  still falls back to the seed.)*
- **What survives a reload** — nearly everything, on a built site (the 19 Aug "session-only" rule was superseded 17 Sep 26 and its text archived in `raptor-port/docs/archive/handoff-2026-09-24.md`): the authoritative table is `raptor-port/docs/data-schema.md`; the short form is `raptor-port/CLAUDE.md` §WHAT ACTUALLY PERSISTS.

## Where to look

The map of every document is `raptor-port/CLAUDE.md` §Where things live (it loads with any file under
`raptor-port/`). From the root: the backlog `OUTSTANDING.md`, the rulings map `DECISIONS.md`, and — loaded in every
chat — `.claude/rules/shipping.md` (how a change ships) and `.claude/rules/doc-structure.md` (where each fact goes).

## Moved on 24 Sep 26 — where each old section of this file lives now

| Old section | Now |
|---|---|
| §Reference docs — where to look | `raptor-port/CLAUDE.md` §Where things live; the old table: `raptor-port/docs/archive/handoff-2026-09-24.md` |
| §Gate status (the baselines, the per-gate table, the Windows note, "How the gates lie") | `raptor-port/docs/gates-and-deploy.md` §How the gates lie |
| §In flight (and its storage-seam "Historical" story) | `raptor-port/docs/archive/handoff-2026-09-24.md` |
| §Open / deferred / queued — incl. "PARKED DIRECTION", "Unverified on a real iPhone", "Open questions for the owner" | open items → `OUTSTANDING.md`; the parked Power Apps direction → `raptor-port/docs/architecture-direction.md`; the iPhone caveats → `raptor-port/docs/ui-contracts.md` §Device caveats; the rest → `raptor-port/docs/archive/handoff-2026-09-24.md` (its head lists every new home) |
| §Known issues / open work (its name before 4 Sep 26) | `HANDOFF-ARCHIVE.md` (the frozen 4 Sep snapshot) |
| §Deploy — the traps | `raptor-port/docs/gates-and-deploy.md` §Deploy |
| §File map | `raptor-port/docs/file-map.md` |
| `HANDOFF-NEXT.md` | this file's `## Now` and `## Next, in order`; "How rulings are kept" → `DECISIONS.md` (its head) and `.claude/rules/record-decisions.md`; its merged stories → `raptor-port/docs/archive/handoff-2026-09-24.md`; "the checks run on his PC" and "how pushes cost runs" → `raptor-port/docs/gates-and-deploy.md` |
