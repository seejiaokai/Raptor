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
| 13 Dec 26 | 375–376 | the Leave War's Undo row landing (the D672 row fix, [LW-RETURN-KEEPS-SEARCH]) | medium (a shared path: every war step's Undo) | A build (Opus, chat 371), B fixes (Astra, four rounds under his D3991) | fix rounds 1 h 48 min (80 min of it another chat's checks lock), ~17 min, ~9 min, ~6 min / about 5 h 30 min (four fix rounds, twelve blind reads, a re-walk at two sizes) | not counted in full · all models 66%→76% over the night (several other chats working) | output 26.0k, 20.7k, 8.9k, 11.5k · 11%→17% | round 1's reads 4 (R1–R4; two reproduced red, one proved in a browser); rounds 2–3's 1 serious (L1, all three readers, reproduced red) and 1 small (F4); round 4's none; the re-walk none | the loader each round (`--item LW-RETURN-KEEPS-SEARCH`, `--screen`); `--against` clean each round | an A build fixed by B, so it counts for neither side's build; L1 was older than round 1, found because round 2 fixed its neighbour; Astra's sandbox cannot take the PC's checks lock, so from round 3 the host held it by hand while Astra ran browser tests |
| 13 Dec 26 | 377 | [LOOK-CLOSE-OTHER-KEYS] | low (keyboard focus only; a shared window's way back read) | B | ~18 min / ~2 h 55 min (red tests 00:36 → ready about 03:00; the fix round alone 93 min) | the chat's context 239k at the end, one compaction (the explain-usage skill not run — the context's figure, not a full count); the readers: build 1's not recorded (lost in the compaction), the fix round's 162k; the two scenario designers before the build not counted · all models 66%→72%, Fable 49%→52% (3–4 other chats working) | output 19.9k (build 1), 19.1k (fix round 1; input 14.4M and 23.5M, nearly all cached) · 11%→15% (other chats' Codex runs in the same week) | 2 real, 0 serious: F1 a mouse close of the OIL list moved the week and the keys, F2 a look opened while the list is up sent the keys to the page (both the read of build 1); F3 not reproduced, filed; the walks found none | 7: how-we-work, design, oil, scheduler, raptor-executor, ui-design, and inputs (named by `--against` after build 1: `OilDayList.tsx` was not in the order, carried in the fix round); the fix round's `--against` named only the host's own notes | the fix round took five times the build's time for a small change (Astra ran every browser set again); its read found nothing |

## Faults he found, and changes undone or redone

| Date | Job (chat, item) | Builder | What he found (or what was undone) | At his look, or after live | Found by a check before? | Fix (chat, pull request) |
|---|---|---|---|---|---|---|

## At the end (26 Dec 26)

Per model: jobs, by risk; faults he found per job, those after live apart; serious faults; changes undone or redone;
readers' finds per job; median time to ready; Claude tokens per job and Codex tokens per job. Unlike the blind test,
no job here is built twice, so the two sides did different jobs: a difference over a handful of jobs is a lean, not a
proof — said so to him in plain words.
