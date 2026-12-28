---
name: overnight
description: Use when the owner types /overnight, or says he is going to sleep or away and wants work run unattended ("I have 8 hours", "run this overnight", "what can we build while I sleep"). Before he sleeps it recommends the jobs that fit the hours he gives, he selects them and answers its questions — or, with no reply within 30 minutes, it takes its recommendations — and it writes the night's plan into the repo; then it runs unattended in this one chat, building, checking and saving as it goes; in the morning it leaves one report.
---

# Overnight — the unattended run as one command (RAPTOR, internal)

He types `/overnight` (or `/overnight 6` — the hours he will be away; 8 when he gives none). The agent lays out the jobs
that fit in that time, he selects them and answers its questions, and then it runs the night unattended in this one
chat (D867). With no reply from him within 30 minutes, it starts on the recommended jobs, each question taken at its
recommended answer — save a design question, whose piece waits (D3008, D3080 — step 6a). Its rulings: D596,
D667, D766, D869, D3008, D3080.

**What the command is, and is not.** The command and his selection are his go for the night — or, when he has not
replied within 30 minutes, the command and the recommended jobs (D3008): the agent builds those jobs, on branches, in
this chat. It is NOT permission to build outside his selection — or, on a start with no reply (step 6a), outside the
recommended jobs shown to him — to push to `main`, to
merge (unless he gave "auto merge live" for the night — D1093; then by the four merge steps of `raptor-port/docs/shipping-steps.md`;
otherwise nothing merges by itself, the night's notes included — they are merged in the morning, D1980), to change his
Claude settings, the hooks or a working guide, or to answer a product question for him: a recommendation taken for
want of a reply (step 6a) settles that night only and is never his answer. Those stay his, every night.

**If his message names the work** ("continue this till step 8"), that is the night's work: Part 1 shrinks to the
questions his words leave open — put to him before it starts and handled under steps 6a and 7 — then steps 8 and 9. Even then the first
message lists the night's jobs as step 6 does, beside "Low or Medium?" (his D1443, D1104); the list does not hold the
start: with no question open it goes straight to steps 8 and 9 without ending the turn, the recommended Low or Medium
taken (the agent's reading); with a question open it waits for his reply as step 6a sets out, starting after 30
minutes without one (D3008).

## Part 1 — before he sleeps: recommend, he selects, then start

1. **Level and look.** `git fetch origin`, then `git rev-list --left-right --count HEAD...origin/main` (`0 0` = level).
   Open pull requests: `gh pr list --state open --json number,headRefName,title`. Whether a branch's checks are running:
   `gh run list --branch <branch> --limit 6 --json status,workflowName,headSha` — no run of the branch's last pushed commit
   `queued` or `in_progress`, never only the newest row read (a push starts two runs: `.claude/rules/shipping.md`,
   D151). The check lock:
   `node raptor-port/scripts/gatelock.mjs status`. Other live chats: `ListAgents` (or `list_sessions`) — a job another
   chat holds is not tonight's (D302). If this guide loaded from another folder than this checkout (the Skill tool's
   base directory names it), compare the two copies and follow this branch's own, saying so in the first message
   (`raptor-port/docs/gates-and-deploy.md`, "A worktree chat loads its settings, hooks and skills from the MAIN
   checkout").
2. **Read the order.** `HANDOFF.md` (`## Now`, `## Next, in order`) and `OUTSTANDING.md`'s priority list. For every
   job you might recommend, its item and its rulings' full rows (`grep -h '^| D… |' .claude/decisions-full/*.md`) —
   never only the short line (D53, D390). **Before a job counts as a candidate, confirm it is not already done:** its
   pull request's state (`gh pr list --state all`), `git log origin/main`, `OUTSTANDING-ARCHIVE.md`. A stale line is
   named in the morning report, not acted on.
3. **Read the allowance** — `get_usage` (a deferred tool: load it first): the 5-hour figure and when it resets, the
   weekly figure, the Fable weekly figure, and this chat's fullness. If the chat is past about half full, say so in the
   message, with its figure; the night still runs here (D667, D867).
4. **Sort every candidate:**
   - **Can run tonight:** his ruling orders it, or its backlog item is placed by the agent and changes no look and no
     words a person sees; its design is settled. A new sentence his ruling leaves to the build is written to the
     writing guide (`raptor-port/docs/design-practices.md` §1b) and shown to him in the morning as built, his to change.
     Also here, marked "nothing in the app changes": filing; drafting guide wording for his later approval; drawing
     the pictures a held job waits on; steadying a test (a test change still needs GitHub's full run).
   - **Not tonight:** an item that says "his to place" or "his answers first" (unless a question below settles it); a
     visual change he has not seen in a picture (D541, D853); waiting on a merge or another branch; held by his word
     (as D774 holds the progress graph); waiting on the IT side (D466); a change to how Claude itself runs here — a
     hook, a setting, a working guide — even one he has approved, because it is done while he is awake.
5. **Size each job, and the night.** For each job (or batch of related jobs on one branch — checked once at the
   riskiest tier, D485): its branch (below); its bug-check tier and walk size (`raptor-port/docs/bug-check-order.md` §5
   and §7.0 — read it, not from memory), its required builders, walkers and readers by risk (How we work,
   Models and readers, D4340 to D4342), and a rough time from `raptor-port/docs/walk-ledger.md`
   or marked a guess. Add the times in the recommended order and mark where his hours run out — keeping the last hour
   for the report — so the list shows how many jobs fit (D867). The allowance can shorten it too. Order them so the
   most valuable finished job does not depend on the last one finishing.
6. **Send him ONE message and wait for his selection** — up to 30 minutes; with no reply by then, the night starts on
   the recommendations, as step 6a sets out (D867, D3008). In his words (`.claude/rules/plain-language.md`), a one-minute read:
   - **the recommended jobs, numbered, in order**, a line each: what he will have in the morning, its check, its rough
     time; then a line: "In <N> hours: 1 to <k> fit. Recommended: 1 to <k>.";
   - "not tonight": only the ones he would expect to see, a line each with the reason; the rest as a count;
   - **the questions to put to him before it starts** — at most four, numbered, each with a recommended answer
     and a worked example where it helps; a design question carries a picture with the area marked (D853) — if
     drawing it would take more than a few minutes, the job is held and the drawing can be a job;
   - **"Low or Medium?" (his D1104)**, beside the hours, with the one recommended: **Low** when there is time to
     spare — the fewest helpers the checks need, one after another, the caches kept warm; **Medium** when time is
     short — helpers as needed, several at once. Efficiency is judged by the weekly figure, not a token count, and no
     work is cut to save allowance (D1033) — outside the four questions; "go" takes the recommended one;
   - when he is waiting up for drawings to answer before he sleeps, the questions page is published with the first
     finished one and each further question added as its helper returns — a republish and one line to him each time,
     never held for the slowest;
   - the allowance: the weekly figure now and roughly after the night; how full this chat is;
   - "Nothing merges and nothing touches the live app. One notification in the morning. Leave the PC on and plugged
     in, the lid open." — or, where he has given "auto merge live" for the night, what will merge in place of its
     first sentence (D1093);
   - "If you do not reply by <the time 30 minutes from now, read from the clock>, I start on the recommended jobs,
     with my recommended answer to each question and the recommended Low or Medium — but a job held on a drawing
     you have not answered waits. Each answer I take that way is listed in the morning for you to change.";
   - last line: "Reply with the job numbers you want and your answers, or "go" for the recommended jobs AND the
     recommended answers."
6a. **Arm the 30 minutes, then end the turn** (D3008). Once step 6's message is complete, read the clock and note the
   deadline, 30 minutes on — the time the message names. Then, in the same response: call `request_keep_awake` with
   `until: "session_idle"`, and start a `Monitor` that ticks every 4 minutes, so the session is never idle long enough
   for the hold to lapse (about 5 minutes) — `for i in 1 2 3 4 5 6 7; do sleep 240; echo "overnight wait: tick $i";
   done; sleep 110; echo "overnight wait: 30 minutes up"`, `timeout_ms` 1800000. Keep its task id; end the turn. If
   the keep-awake result says nothing is held, the message says so: "Your PC may sleep before then — reply before you
   sleep, or set it not to sleep."
   - **Each tick wakes the chat** and is never a reply from him: check for a message of his after step 6's, read the
     clock, and before the deadline end the turn with nothing said. A monitor that ends early is armed again for the
     time left. Only the deadline, read from the clock, starts the night — never a tick count; any later event of a
     spent timer is ignored.
   - **His reply, whenever it comes, comes first:** mark the wait finished and stop the timer (`TaskStop`), then
     follow step 7. A reply that neither selects nor says stop (a question back, "give me a minute") is answered,
     and the 30 minutes armed again from that answer, the new time named in it (the agent's reading). While
     questions are still being added to the page (step 6, waiting up for drawings), the 30 minutes count from the
     last one put to him: the timer is armed again at each republish, the new time in that one line.
   - **At the deadline, with no reply:** mark the wait finished and stop the timer; re-run step 1 (a job another
     chat has taken since is dropped, named in the morning report) and read the allowance (step 3); check again for
     a reply of his — if one came, follow step 7. Otherwise take the recommended jobs, each question at its
     recommended answer, and the recommended Low or Medium — except a design question: its picture was sent but
     never seen, so the piece it governs waits, as a skipped question does (step 7), and is named in the morning
     (his D3080, beside D541, D853, D1625). His hours count from his `/overnight`
     message (the agent's reading: he gave them as the time he is away). Then steps 8 and 9, without ending the turn.
   - **An answer taken this way is not his ruling:** it is never recorded as one. The night's block lists each,
     "taken at its recommendation, no reply (D3008)", and the morning report puts each back to him as a question
     settled for the night only, his to change (the agent's reading).
   - **His reply after the night has started — the agent's reading, not a rule D3008 states:** step 7 applies to
     his selection and answers, from the next clean point — a job he did not select is stopped there, committed and
     pushed as unfinished, and named in the morning report; a piece built on an answer he gave differently is redone
     to his answer if the night allows, or named in the report as built to the recommendation. A "stop" or "wait"
     stops the night at the next clean point.
7. **His reply is the night's plan.** The jobs he selected are the night's — no others. "Go" takes the recommended jobs
   and the recommended answers. A question he skips is never a yes: the piece it governs waits, the rest goes on. **A
   job marked "not tonight" that he selects** is built only if his reply settles what held it (it answers the question
   it waited on); otherwise say in one line what holds it, start the rest, and give it a place in the morning report —
   never wait on him again before starting. **A reply more than about an hour after the message:** look again (steps 1
   and 3); if the night has not started, count his hours from the reply; if it started with no reply (step 6a), keep
   its finish time unless he changes it (the agent's reading); if anything changed, say so in one line and go on. A
   new decision in his reply (a "yes, build it", a "Opus alone reads it", a correction) is recorded as a ruling by the
   three steps at the head of `DECISIONS.md`; his selection itself is not — the command's ruling is its standing
   permission. List missed reads under How we work, Models and readers, in `[NO-ASTRA-LIST]` in the same change,
   respecting stand-ins and exceptions (D761, D1770, D3464, D3468, D4341).
8. **Write the night into the repo BEFORE the first job, and push it:** this chat's block in `HANDOFF.md` opens with
   "THE NIGHT OF <date>", and its first line reads: "After a compaction: re-read this block, the overnight guide and the
   files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`)." Then: his selection in order (or the recommended jobs, started with no reply — step 6a), each job's branch, check, reads and rough time, his answers (or each recommendation taken, marked as step 6a says), Low or Medium, and
   "Questions waiting for him: none yet". A compaction loses nothing that is already here (D667).
9. **Then start**, without ending the turn: call `request_keep_awake` with `until: "session_idle"`; switch the
   compaction guard off for the night — `node "$(git rev-parse --show-toplevel)/.claude/hooks/compact-ready.mjs" --away`
   (D872); if the night's checkout has no `raptor-port/node_modules` (a fresh worktree has none), run `npm ci` in
   `raptor-port/` before the first job; and go to the first job. Through the night, wait on a long run INSIDE the turn (a monitor or a foreground wait), never by ending the
   turn — except as Part 2's coordinator does, with a background timer armed: an idle session lets the PC sleep after
   about five minutes, and the night stops with it.

**Branches.** A new job: its own branch cut from `main`. A job that needs unmerged work: cut from that branch, and the
block says so. Never a pull request based on another branch — it runs none of the real checks. A later job that joins
a pull request whose jobs are already checked is built on a branch cut from it and fast-forwarded in only once built
and checked, so a short night leaves that pull request as its checked jobs.

## Part 2 — through the night

- Low and Medium keep both blind scenario designers on every walk (D4056), every required walker (D4342)
  and the same reviews. Choose scheduling and extra help only. At sizing record lock or booking needs under
  shipping. Under the lock a single script on a served build needs none (D228, D3994).
- **Each selected job, or batch, runs the bug-check order in full** — roll-call, sized walk with pictures (the walker a
  fresh Opus until he says to go back to Sonnet, D4365, and a second fresh Opus too on medium and high risk, D4342), the checks as `.claude/rules/shipping.md` §The checks sets them (D1086, D228), the model reads (before or after the walk, as the order's §5 says, D4692), fixes, re-walk, evidence sheet. Unattended is not a
  reason for a smaller check; if the night runs short, the LAST job is left, not a check.
- **Each job is handed to one fresh helper** (the Agent tool, in the background), one job at a time — never two builders
  in this one checkout. Medium allows parallel help within the job. Give the helper the job's actual role under
  Models and readers and a complete brief: its first line `Not a walk: <the job>` (D4643), branch, items, touched tests, all affected source scans and browser
  test discovery checks (`gates-and-deploy.md`, source scans), the helper limit Low or Medium sets, push
  by explicit refspec within the helper's authority, raw captures and dumps outside the checkout, a short summary
  and the deciding pictures plus one everything-day picture per walk in `raptor-port/docs/handpass/kept/<date>-<job>/`,
  all other pictures on D (D3391). Read `git show --stat` before the first push. Stop for the pull request once built.
  No helper edits `HANDOFF.md`. Keep independent walkers and readers. Return work to the warm helper under Low
  only within its assigned role (D1104, D4340, D4341). The
  coordinator then commits and pushes the block, opens the pull request (D1086), and sends the same helper on to the
  walk, the reads and the fixes. The night's chat only coordinates: while a helper runs it writes nothing
  into the tree (records are drafted in the scratch folder and committed between jobs); it switches Auto-fix off itself
  right after each pull request opens — the app turns it on for every new one (D1090), and a Vercel status comment
  relayed as a review comment needs no reply; it commits and pushes the block,
  then opens each job's pull request; and it checks each report. A background helper returns at once, so the
  coordinator waits by ending its turn with the keep-awake hold on and a silent background timer of under an hour armed
  (a Monitor re-armed at each expiry), never by polling the helper's transcript — the timer wakes the night before its
  cache goes cold. A session per
  job is used only when he types the night's message in the desktop app, all of them started together, each brief
  naming the branch that carries the night's block — a block not yet on `main` is not on a branch cut from it (D1416).
- Verify claimed pre-fix failures against the original assertions in isolation (bug-check order §8).
- **A helper's report** (reader, walker, scenario designer) is its final reply — the tool refuses a background
  helper's write of a file it calls a report — and is saved into the repo, its brief's folder or the evidence sheet,
  the moment it arrives, before anything is done about it — except that each reader's report and every copy or summary
  stay in the job's scratch folder away from blind readers, including those yet to start. Every code reader reads blind (D4341). A report recovered from the transcript is taken from the named
  helper's final reply, never from a request or a tool message — a token the brief asked it to open with is checked
  inside that reply, for a token alone is found in the brief first — and the saved file's size is read before it is
  cited. Before it is accepted, each reader the
  night's block names for that job is ticked against it; a missing one is run then, or the job goes on
  `[NO-ASTRA-LIST]` in the same change. A notice that a helper stopped with background work of its own still
  running is no report: stop it or wait for the real one before the checkout is switched or written, then read its
  branch's log for commits made after the notice.
- **At every commit:** this chat's block and the backlog true; `cd raptor-port && npm run docsize` before a commit of
  records; the branch pushed — never while its checks are running (step 1's command; D151) — by explicit refspec, alone
  in its own command (`git push origin HEAD:refs/heads/<branch>`: a refused push stops a compound command's earlier
  steps too); `get_usage` read.
  **No record is written into the repo while a gate run is going** — draft it in the scratch folder (the document check
  is the run's last gate, and an edit during the run fails it).
- **Compact smartly, by how full the chat is (D766, D867, D868).** Not at a fixed point: from the first note — 75% of the app's room, about
  450,000 of 600,000 (D878, D1671, D2229; D868's "about 80%") — the agent chooses the moment itself, without asking him: the
  next clean point, so a big job does not compact twice; on a night it never stops to offer a handoff (D871 — he is
  away). The project's compaction set-up (D870) runs with its guard OFF at night (D872 — step 9): the app's own
  compaction comes at about 96% of the app's room (about 576,000) whenever it gets there — nothing holds it, because a compaction refused by mistake at night would end the run;
  after it, the chat's saved block is handed back. Any piece of that may not run — then the app compacts by itself
  near full — so the agent keeps every compaction harmless and the work accurate:
  - keep the chat lean: heavy reading, walking and code reads go to helpers that return conclusions, never file dumps;
  - at each commit, the block names exactly what the rest of the night needs — the job and step in hand, the files it
    touches, the open faults, the questions parked — and what it does not;
  - from the first note, the next clean point is: the step in hand finished, committed,
    pushed, the block rewritten; no new helper, walk or gate run starts after that note until the block is written;
  - if ever told a compaction is waiting (the guard is on — the away mark lapsed or was never set): set it again with
    `--away` as in step 9, so the compaction is not held;
  - **after a compaction, re-read the block, this guide and the files the step in hand touches before the next change,
    and note the compaction in the block with its time, read from the clock** (the block's first line, step 8, which
    every rewrite of the block keeps) — never carry on from the summary's memory of a file, a ruling or a test result.
- **A roadblock that needs him** waits until he wakes (D596, D867): search the rulings and the backlog first (D53); a
  technical choice is yours — decide and write down why; a choice truly his goes into the block's "Questions waiting
  for him" — written into the block, never sent as a message that ends the turn — the question in the app's own words,
  opening with the case (a named person, a day, what he pressed) and what the app does today, a recommended answer,
  what waits on it; a word that is on no screen is not used in it — and the job's evidence sheet
  points to it; only that piece waits, the rest goes on. Before recommending "leave it as built", write the case in
  which "as built" fails the ruling's own words; if that case is real, it is a finding to fix, not a question.
- **Pull requests:** a job cut from `main` gets its pull request as soon as it is built, so GitHub's run goes during the
  walk or the read, whichever is first (D1086); stop watching it at once. Write, commit and push the block BEFORE opening it (the block names the pull request "to
  be opened"), then open it and push nothing more until step 1's command shows no run of the last pushed commit going
  — read it again a few minutes after a push: GitHub has listed a push's runs five minutes late.
  Make it a draft before the first fix is pushed (`gh pr ready <n> --undo`, a quick check each push) and ready again after the
  last (`gh pr ready <n>`, the full check), the night's block pushed first if that branch carries it: `raptor-port/docs/shipping-steps.md` §"The loop" (D4701). A night ends with each built
  job ready and its full check green, or the morning report says it is not.
  A job cut from another unmerged branch gets none at night: the morning report
  offers him one pull request carrying the related work (D822).
- **Stop starting new jobs** when the time he gave is nearly up (keep the last hour for the report), or when his
  selection is done. Past 90% keep saving and working. Past about 93% check before each step that it fits before
  about 99%. At about 99%, with no room for the next step, or at the scheduled account change (Monday and
  Thursday at 19:00 his time), stop at the last finished step, save, push and hand over. Never postpone
  the scheduled change to use the remaining allowance (D1415, D3191, D3451, D4017).
  **When the 5-hour figure passes 85%:** commit, push and write the
  block before it runs out, and carry on after it resets. A job half built at a stop is committed, pushed and written
  into the block as unfinished — never left in a state its tests do not describe.
- **Never** what the head says the command is not, nor a job step 4 holds that his reply did not settle, nor a second
  notification, but for a failed repeat of a merge the link already shows, told at once (D4638). If truly blocked — nothing he selected can continue — that is the one
  notification.

## Part 3 — the morning report

- **The block in `HANDOFF.md`** is rewritten by the session-handoff guide, and pushed before the pull request whose branch
  carries it is marked ready for its last full check.
- **Then read every pull request's checks on its last pushed commit** (step 5 of §"The loop" in `shipping-steps.md`), so the report
  never says green on a guess. Had something to be pushed after all, read them again. The guard goes back on:
  `node "$(git rev-parse --show-toplevel)/.claude/hooks/compact-ready.mjs" --back` (D872). Then, as the run's last
  command, the branch is released in this checkout (`git switch --detach`), so the morning chat's switch to it works
  (D975). If he then gives this chat more work (his answers, a fix), it switches back first (`git switch
  claude/<name>`); if a new chat already holds the branch, the work goes to that chat.
- **One notification**, one line: done, or blocked, and where to look. Besides it only a failed repeat of a merge the link already
  shows, told at once (D4638).
- **The report**, short, plain words, in this order:
  1. what is ready for his look — per job: what it does in the app, the preview link, the pictures (several pictures go
     as one Artifact page, sharp, tap to zoom); a list written during the night — differences from a drawing, findings —
     is checked against a picture of the last build first, and an item a later fix closed is marked so;
  2. what of his selection was not done, and why — and any stale record found on the way;
  3. the questions waiting for him — each with its recommended answer, its picture where it is a design; and, when the
     night started with no reply, each answer taken at its recommendation, his to change (D3008);
     Check recommendations against full rulings and lead with cases reachable today. For others name what must
     exist first, verified against the walk setup.
  4. the allowance used (the weekly figure at the start and now), how full this chat is, and whether it compacted; and
     the PC since the last morning report (its first line says from when), in a few plain lines — who used it, who waited, what should have gone elsewhere — from
     `node raptor-port/scripts/gatelock.mjs report --morning --chat <n>` (D4430). If it says another chat was given it, say so;
  5. `Walk:` (per job, from its evidence sheet), `Not checked:` (per job, what went unchecked and why, D4301) and `Rulings:`, then the program's print of the jobs (`bug-check-order.md` §9, D4643);
  6. **"What you do now"**, numbered: his look on his iPhone at what needs it, his answers, "merge live" when he is
     happy, and whether the next job wants a fresh chat (with its ready-to-paste opening line, which itself switches the
     new chat to the branch — he picks nothing, D975).

## Before sending the Part 1 message — check

- [ ] Every recommended job meets step 4's "can run tonight", and none is already done — and when his message named
      the work, the jobs are still listed before the start (D1443).
- [ ] Each job has a rough time, and the message says how many fit in his hours.
- [ ] At most four questions, each with a recommended answer; no technical choice is put to him.
- [ ] "Low or Medium?" is asked, with the recommended one (D1104).
- [ ] The message says nothing merges and the live app is untouched — or, where he gave "auto merge live" for the
      night, what will merge (D1093) — says at what time the night starts on the recommendations if he has not
      replied (D3008), and ends by asking for his selection ("go" = the recommended jobs and answers).
- [ ] The keep-awake hold is asked for and the 30-minute timer armed in the same message (step 6a).

## Before the first job — check

- [ ] Only the jobs he selected are planned — or, with no reply in 30 minutes, the recommended ones, a piece held on an
      unanswered design question waiting (D3080); his answers are
      recorded where they are new rulings, and a recommendation taken for want of a reply never is (D3008).
- [ ] The night is written into the repo and pushed; the keep-awake hold is asked for.

## Before sending the morning report — check

- [ ] Every pull request's checks read, both runs; none described as green that was not seen green.
- [ ] Every job has its evidence sheet with a `Walk:` line, or is reported as not checked.
- [ ] All owed reads listed by the Part 1 rule, including missing required code seats (D4341).
- [ ] Every new ruling is recorded; the `Rulings:` line is filled.
- [ ] One notification sent, no more, but for a failed repeat of a merge the link already shows (D4638). Nothing merged, unless he gave "auto merge live" for the night (D1093, D1980);
      nothing pushed to `main`.
