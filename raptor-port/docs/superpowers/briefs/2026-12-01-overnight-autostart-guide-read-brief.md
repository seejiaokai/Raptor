You are a blind reader of a change to a WORKING GUIDE (a skill file an AI agent follows), not code. Read only what this brief names; open no other reader's report (none exists in your copy). Change no file. Do not run the app.

THE GUIDE: `.claude/skills/overnight/SKILL.md` — the `/overnight` command: before the owner sleeps, the agent recommends the night's jobs and puts its questions to him, he selects, then it runs unattended in one chat. Read the whole file as it now stands. The change is the last commit (`git show HEAD~0` in the main repo; in an exported copy the diff is given below).

THE OWNER'S RULING THE CHANGE CARRIES OUT — D3008, 1 Dec 26 (full row, recorded on another branch not yet merged, so it is not in this copy):
| D3008 | 1 Dec 26 | "yeah if i dont reply after a certaiin time u can start the work for overnight", then "30 minutes?" (1 Dec 26, asked whether a night should start on the recommended jobs when he gives no reply — his note that morning, "I thought u would have started", after `/overnight 12` waited on him) | When `/overnight` has put the night's recommended jobs and its questions to him and he has not replied within 30 minutes, it starts the night on the recommended jobs, each unanswered question taken at its recommendation, as an unattended run parks his choices and carries on. A reply within the 30 minutes is followed as before. The `/overnight` skill does not do this yet: changing it is a working-guide change — read by Astra and a second reader before his approval, live on his "merge live" — filed as [OVERNIGHT-AUTOSTART]. |

Related rulings you may look up by their full rows (`grep -h '^| D596 |' .claude/decisions-full/*.md`, likewise D867, D869, D1443, D1104, D1093, D1980): D596 unattended runs park his questions and carry on; D867 the overnight command; D1443 when his message names the work; D1104 "Low or Medium?".

THE TOOLS the change relies on (the agent's harness, Claude Code desktop): `Monitor` runs a shell command in the background, each line it prints is a notification that wakes the chat, it expires after `timeout_ms` (at most 1,800,000 ms = 30 min) with one notice; such events "are not replies from the user". `request_keep_awake` with `until: "session_idle"` keeps the PC from idle sleep across follow-up turns, letting go once the session is idle about 5 minutes. `TaskStop` cancels a background task. A foreground `sleep` is refused by the harness.

YOUR NARROW BRIEF (the project's rule for reading a working-guide change), one round:
1. Does each change say what his ruling meant — no more, no less? Flag anything that goes beyond D3008 as if it were his rule without marking it "the agent's reading", and anything D3008 says that the change leaves out.
2. Does it contradict another line of the same guide, or another ruling (the ones above, or any you find by searching `.claude/rules/decisions/how-we-work.md` and `raptor-port/docs/how-we-work-when-needed.md` §Overnight runs)?
3. Does it drop a safeguard the guide had (e.g. a question skipped in a reply is never a yes; nothing merges; selected jobs only; a new decision of his recorded as a ruling)?
4. Does it add bulk — wording that is not needed?
5. Will the mechanism actually work as written with the tools above — the timer, the wake, telling the timer's wake from his reply, keeping the PC awake for the 30 minutes, the case where he replies just as it fires? Name any concrete way it fails.

For each finding: the line, the problem, its consequence (what would go wrong on a real night), and the fix in exact words. Say "no finding" for a question with none. Start your report with "SCOPE:" and say what you opened.

THE DIFF:
diff --git a/.claude/skills/overnight/SKILL.md b/.claude/skills/overnight/SKILL.md
index 9d72ff75d..0d04989a2 100644
--- a/.claude/skills/overnight/SKILL.md
+++ b/.claude/skills/overnight/SKILL.md
@@ -1,16 +1,18 @@
 ---
 name: overnight
-description: Use when the owner types /overnight, or says he is going to sleep or away and wants work run unattended ("I have 8 hours", "run this overnight", "what can we build while I sleep"). Before he sleeps it recommends the jobs that fit the hours he gives, he selects them and answers its questions, and it writes the night's plan into the repo; then it runs unattended in this one chat, building, checking and saving as it goes; in the morning it leaves one report.
+description: Use when the owner types /overnight, or says he is going to sleep or away and wants work run unattended ("I have 8 hours", "run this overnight", "what can we build while I sleep"). Before he sleeps it recommends the jobs that fit the hours he gives, he selects them and answers its questions — or, with no reply within 30 minutes, it takes its recommendations — and it writes the night's plan into the repo; then it runs unattended in this one chat, building, checking and saving as it goes; in the morning it leaves one report.
 ---
 
 # Overnight — the unattended run as one command (RAPTOR, internal)
 
 He types `/overnight` (or `/overnight 6` — the hours he will be away; 8 when he gives none). The agent lays out the jobs
 that fit in that time, he selects them and answers its questions, and then it runs the night unattended in this one
-chat (D867). Its rulings: D596, D667, D766, D869.
+chat (D867). With no reply from him within 30 minutes, it starts on the recommended jobs, each question taken at its
+recommended answer (D3008 — step 6a). Its rulings: D596, D667, D766, D869, D3008.
 
-**What the command is, and is not.** The command and his selection are his go for the night: the agent builds the
-jobs he selected, on branches, in this chat. It is NOT permission to build a job he did not select, to push to `main`, to
+**What the command is, and is not.** The command and his selection are his go for the night — or, when he has not
+replied within 30 minutes, the command and the recommended jobs (D3008): the agent builds those jobs, on branches, in
+this chat. It is NOT permission to build a job he did not select, to push to `main`, to
 merge (unless he gave "auto merge live" for the night — D1093; then by the four merge steps of `raptor-port/docs/shipping-steps.md`;
 otherwise nothing merges by itself, the night's notes included — they are merged in the morning, D1980), to change his
 Claude settings, the hooks or a working guide, or to answer a product question for him. Those
@@ -20,7 +22,8 @@ stay his, every night.
 questions his words leave open — asked, and answered, before it starts — then steps 8 and 9. Even then the first
 message lists the night's jobs as step 6 does, beside "Low or Medium?" (his D1443, D1104); the list does not hold the
 start: with no question open it goes straight to steps 8 and 9 without ending the turn, the recommended Low or Medium
-taken (the agent's reading).
+taken (the agent's reading); with a question open it waits for his reply as step 6a sets out, starting after 30
+minutes without one (D3008).
 
 ## Part 1 — before he sleeps: recommend, he selects, then start
 
@@ -59,8 +62,8 @@ taken (the agent's reading).
    or marked a guess. Add the times in the recommended order and mark where his hours run out — keeping the last hour
    for the report — so the list shows how many jobs fit (D867). The allowance can shorten it too. Order them so the
    most valuable finished job does not depend on the last one finishing.
-6. **Send him ONE message and wait for his selection** — the night does not start before he has answered (D867). In his
-   words (`.claude/rules/plain-language.md`), a one-minute read:
+6. **Send him ONE message and wait for his selection** — up to 30 minutes; with no reply by then, the night starts on
+   the recommendations, as step 6a sets out (D867, D3008). In his words (`.claude/rules/plain-language.md`), a one-minute read:
    - **the recommended jobs, numbered, in order**, a line each: what he will have in the morning, its check, its rough
      time; then a line: "In <N> hours: 1 to <k> fit. Recommended: 1 to <k>.";
    - "not tonight": only the ones he would expect to see, a line each with the reason; the rest as a count;
@@ -78,9 +81,30 @@ taken (the agent's reading).
    - "Nothing merges and nothing touches the live app. One notification in the morning. Leave the PC on and plugged
      in, the lid open." — or, where he has given "auto merge live" for the night, what will merge in place of its
      first sentence (D1093);
-   - "Nothing starts until you reply. If you are about to sleep, reply "go" first.";
+   - "If you do not reply by <the time 30 minutes from now, read from the clock>, I start on the recommended jobs,
+     with my recommended answer to each question and the recommended Low or Medium. Each one I take that way is
+     listed in the morning for you to change.";
    - last line: "Reply with the job numbers you want and your answers, or "go" for the recommended jobs AND the
      recommended answers."
+6a. **Arm the 30 minutes, then end the turn** (D3008). In the same message as step 6's: call `request_keep_awake` with
+   `until: "session_idle"`, and start a background timer — a `Monitor` whose command waits 30 minutes then prints one
+   line (`sleep 1800; echo "30 minutes up, no reply"`, `timeout_ms` 1800000 — the longest a monitor runs; if it expires
+   before printing, its expiry notice is the same wake-up). Then end the turn so he can reply.
+   - **His reply before it fires** is followed as before (step 7): stop the timer first (`TaskStop`), so it never
+     wakes the night a second time.
+   - **The timer's line, or its expiry notice, wakes the chat** — it is not a reply from him. Check that no message
+     of his came after step 6's; if one did, the timer is spent — ignore it. If none did, the night starts: re-run
+     step 1 (a job another chat has taken since is dropped, named in the morning report), read the allowance (step 3),
+     and take the recommended jobs, each question at its recommended answer, and the recommended Low or Medium. His
+     hours count from his `/overnight` message (the agent's reading: he gave them as the time he is away). Then steps
+     8 and 9, without ending the turn.
+   - **An answer taken this way is not his ruling:** it is never recorded as one. The night's block lists each,
+     "taken at its recommendation, no reply (D3008)", and the morning report puts each back to him as a question
+     settled for the night only, his to change.
+   - **His reply after the night has started** (step 7 applies to it): his selection and answers rule from the next
+     clean point — a job he did not select is stopped there, committed and pushed as unfinished, and named in the
+     morning report; a piece built on an answer he gave differently is redone to his answer if the night allows, or
+     named in the report as built to the recommendation. A "stop" or "wait" stops the night at the next clean point.
 7. **His reply is the night's plan.** The jobs he selected are the night's — no others. "Go" takes the recommended jobs
    and the recommended answers. A question he skips is never a yes: the piece it governs waits, the rest goes on. **A
    job marked "not tonight" that he selects** is built only if his reply settles what held it (it answers the question
@@ -93,7 +117,7 @@ taken (the agent's reading).
    written onto `OUTSTANDING.md` `[NO-ASTRA-LIST]` in the same change (D761, D1770).
 8. **Write the night into the repo BEFORE the first job, and push it:** this chat's block in `HANDOFF.md` opens with
    "THE NIGHT OF <date>", and its first line reads: "After a compaction: re-read this block, the overnight guide and the
-   files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`)." Then: his selection in order, each job's branch, check, reads and rough time, his answers, Low or Medium, and
+   files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`)." Then: his selection in order (or the recommended jobs, started with no reply — step 6a), each job's branch, check, reads and rough time, his answers (or each recommendation taken, marked as step 6a says), Low or Medium, and
    "Questions waiting for him: none yet". A compaction loses nothing that is already here (D667).
 9. **Then start**, without ending the turn: call `request_keep_awake` with `until: "session_idle"`; switch the
    compaction guard off for the night — `node "$(git rev-parse --show-toplevel)/.claude/hooks/compact-ready.mjs" --away`
@@ -202,7 +226,8 @@ and checked, so a short night leaves that pull request as its checked jobs.
      as one Artifact page, sharp, tap to zoom); a list written during the night — differences from a drawing, findings —
      is checked against a picture of the last build first, and an item a later fix closed is marked so;
   2. what of his selection was not done, and why — and any stale record found on the way;
-  3. the questions waiting for him — each with its recommended answer, its picture where it is a design;
+  3. the questions waiting for him — each with its recommended answer, its picture where it is a design; and, when the
+     night started with no reply, each answer taken at its recommendation, his to change (D3008);
   4. the allowance used (the weekly figure at the start and now), how full this chat is, and whether it compacted;
   5. the lines `Walk:` (per job, from its evidence sheet) and `Rulings:`;
   6. **"What you do now"**, numbered: his look on his iPhone at what needs it, his answers, "merge live" when he is
@@ -217,12 +242,14 @@ and checked, so a short night leaves that pull request as its checked jobs.
 - [ ] At most four questions, each with a recommended answer; no technical choice is put to him.
 - [ ] "Low or Medium?" is asked, with the recommended one (D1104).
 - [ ] The message says nothing merges and the live app is untouched — or, where he gave "auto merge live" for the
-      night, what will merge (D1093) — says nothing starts until he replies, and ends by asking for his selection
-      ("go" = the recommended jobs and answers).
+      night, what will merge (D1093) — says at what time the night starts on the recommendations if he has not
+      replied (D3008), and ends by asking for his selection ("go" = the recommended jobs and answers).
+- [ ] The keep-awake hold is asked for and the 30-minute timer armed in the same message (step 6a).
 
 ## Before the first job — check
 
-- [ ] Only the jobs he selected are planned; his answers are recorded where they are new rulings.
+- [ ] Only the jobs he selected are planned — or, with no reply in 30 minutes, the recommended ones; his answers are
+      recorded where they are new rulings, and a recommendation taken for want of a reply never is (D3008).
 - [ ] The night is written into the repo and pushed; the keep-awake hold is asked for.
 
 ## Before sending the morning report — check
