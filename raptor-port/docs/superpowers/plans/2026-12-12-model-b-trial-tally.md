# The Model B trial's tally — every job of 12–26 Dec 26, Model A's and Model B's side by side (his D3941)

**What it is for:** his D3941 ("ok B", 12 Dec 26) — for two weeks from 12 Dec 26 GPT-6.3 Astra builds the ordinary and
medium-risk jobs (Model B), a Claude chat running each, and Fable keeps high-risk work; the faults he finds after each
change and each job's Claude allowance are counted against Model A, and he decides at the end. This sheet is that count.
The rule in full: `.claude/rules/decisions/how-we-work.md` §Models and readers. Its backlog item: `[ASTRA-BLIND-TEST]`
in `OUTSTANDING.md`; the blind test before it: `2026-12-12-astra-blind-test.md` here.

**What he ruled, and what is the agent's:** his ruling counts two things — the faults he finds after each change, and
each job's Claude allowance. Everything else recorded here is the agent's reading of what a fair comparison needs: the
Codex allowance (told to him with D3941), the time, the readers' finds, the rules pages carried, changes undone or
redone (borrowed from the two-week scorecard, D1409), and faults he finds at his look before a change is live.

**Before the first Astra build:** the rules loader (his D3942, `[ASTRA-RULES-LOADER]`) must be live on `main` — until
then no trial job is built by Astra, and every row reads Model A.

## Who writes what, and when

- **Every chat that finishes a job that builds or fixes something in the app, its tests or its scripts** — Model A's
  jobs as well as Astra's, or the two sides cannot be compared — adds one row to "The jobs" in its closing records, the
  same commit as its `HANDOFF.md` block. A notes-only job adds no row. A job handed from chat to chat keeps one row:
  each chat adds its own figures to it.
- **At the job's start:** read the weekly figures (`get_usage`: "Weekly · all models", and "Weekly · Fable" where Fable
  works) and, for an Astra job, his Codex weekly figure; write them in the chat's `HANDOFF.md` block so they survive a
  compaction. The Codex figure is in the newest file under `~/.codex/sessions/<year>/<month>/<day>/` — every Codex run
  writes it: `grep -o '"used_percent":[0-9.]*,"window_minutes":10080' <that file> | tail -1` (10080 minutes is the
  week; read it after the job's last Codex run for the end figure).
- **At the job's end:** the same figures again, and the job's own Claude tokens — the explain-usage skill run in the
  job's chat; if it does not show the helpers' tokens, the row says so. On an Astra job the Claude tokens are all the
  Claude side spent: running the job, the reads, the walk, the records. The weekly figures are shared by every chat
  running at once, so the row says how many other chats were working; the job's own tokens are the fair comparison.
  For Astra: the tokens its run printed (`tokens used`, at the foot of its log), for the build and for each fix round.
- **A fault he finds in a trial job's change:** the chat that handles it adds it under "Faults he found", against the
  job whose change let it in — whichever model built it — naming that job's chat and item, and whether he found it at
  his look or after it went live.
- **A change undone or redone within two weeks** goes under the same heading, marked so.
- **At the trial's end** the totals go to him, both models side by side, with a recommendation — and with the question
  D3941 left open: what runs if the two weeks pass before he decides.

## The jobs

Risk: low, medium or high, as the agent ranked the job before building (`how-we-work.md` §Models and readers).
Builder: **B** — Astra built it; **A** — a Claude model built it, named (a high-risk job is always A). Time: from the
work order to the first finished build, then to green and ready for his look. Finds: what the code reads and the walk
found in the build and the host reproduced — real ones only, with how many were serious (a wrong saved record, wrong
OIL, lost data, a permission wrong, a screen that cannot do its job).

| Date | Chat | Job (item) | Risk | Builder | Time: build / to ready | Claude: own tokens · weekly % before→after (other chats working) | Codex: tokens · weekly % before→after | Readers' and walk's finds (serious) | Rules pages carried (loader) | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| 12 Dec 26 | 374 | [LOOK-CLOSE-KEYS] | low (keyboard focus only) | B | ~11 min / ~2 h 45 min (the build plus three fix rounds of ~11 min each, four reads, four walks) | the chat's context reached ~440k (the explain-usage skill not run — the figure is the context's, not a full count); the readers ~215–231k each (four), the scenario designers before the build not counted · all models 63%→65%, Fable 48%→48% (3 other chats working) | output 11.4k, 13.8k, 12.2k, 12.1k (input ~11–14M a round, nearly all cached) · 9%→11% | 5 real, 0 serious: F1 held Enter opened the menu (read), F4 keys under the top bar (walk), G1 sideways (read of round 1), H1 under the folded CREW tab and H2 the arrows not told (read of round 2); 3 older drops filed | 6: how-we-work, design, oil, scheduler, raptor-executor, ui-design; `--against` clean each round | the trial's first Astra build; each fix round's new fault came from the round before's own change (G1 from round 1, H1–H2 from round 2) |
| 13 Dec 26 | 377 | [LOOK-CLOSE-OTHER-KEYS] | low (keyboard focus only; a shared window's way back read) | B | ~18 min / ~2 h 55 min (red tests 00:36 → ready about 03:00; the fix round alone 93 min) | the chat's context 239k at the end, one compaction (the explain-usage skill not run — the context's figure, not a full count); the readers: build 1's not recorded (lost in the compaction), the fix round's 162k; the two scenario designers before the build not counted · all models 66%→72%, Fable 49%→52% (3–4 other chats working) | output 19.9k (build 1), 19.1k (fix round 1; input 14.4M and 23.5M, nearly all cached) · 11%→15% (other chats' Codex runs in the same week) | 2 real, 0 serious: F1 a mouse close of the OIL list moved the week and the keys, F2 a look opened while the list is up sent the keys to the page (both the read of build 1); F3 not reproduced, filed; the walks found none | 7: how-we-work, design, oil, scheduler, raptor-executor, ui-design, and inputs (named by `--against` after build 1: `OilDayList.tsx` was not in the order, carried in the fix round); the fix round's `--against` named only the host's own notes | the fix round took five times the build's time for a small change (Astra ran every browser set again); its read found nothing |
| 13 Dec 26 | 381 | [PC-PLACES] step 1's fix rounds (Opus, chat 376, built step 1) | medium (the PC's checks lock every chat shares, the walk job on GitHub; no app change) | B | round 1 ~11 min, rounds 2–4 ~10–40 min each / ready not reached when written (four rounds in about 1 h 10 min of Astra time; the reads between them about 6–8 min each) | the chat's context 72% of 600k at round 4's read (explain-usage not run — the context's figure); the readers ~155–230k each (two code reads and a narrow read so far, two guide reads, three Fable line reads) · all models 78%→80%, Fable 57%→59% (2–3 other chats working) | output 21.5k, 10.5k, 6.0k, 15.0k (input 6.5M, 3.6M, 1.6M, 5.7M, nearly all cached) · 19%→20% | code: round 1's read 8 real (a phone walk through other size words, no warning when GitHub cannot be read early, a stopped run's length recorded, a 10 s stop confirmation, the hand release changed three ways, two sends into one folder, the route before the cheap refusals), 0 serious; round 2–3's read 7 real, 1 medium (a hand release could delete a live run's lock), 0 serious; the host 2 (the folder claim never given back, the project's address typed in); round 4's read (the third round) 2 medium (a killed run's later gate not seen by a hand release — an older first-line flaw, also in the push guard; the size check blind to hard-coded phone sections), 5 low, left for round 5. Guides: 2 medium (walking on the PC without the lock, the background command's folder), 9 low | 5: how-we-work, design, scheduler, raptor-executor, ui-design (the src test file brings the last three); `--against` named only the host's notes | a real send ran green on round 1 (159 s); one on round 3 fell back correctly (no machine within 2 min while the branch's own checks held GitHub's machines). Astra also widened one thing unasked (a session check on the hand release) — the read caught its side effects |

## Faults he found, and changes undone or redone

| Date | Job (chat, item) | Builder | What he found (or what was undone) | At his look, or after live | Found by a check before? | Fix (chat, pull request) |
|---|---|---|---|---|---|---|

## At the end (26 Dec 26)

Per model: jobs, by risk; faults he found per job, those after live apart; serious faults; changes undone or redone;
readers' finds per job; median time to ready; Claude tokens per job and Codex tokens per job. Unlike the blind test,
no job here is built twice, so the two sides did different jobs: a difference over a handful of jobs is a lean, not a
proof — said so to him in plain words.
