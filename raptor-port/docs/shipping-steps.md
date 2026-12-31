# Shipping — the steps (read by section, at the moment each is needed)

The full wording of the shipping rules, moved whole on 24 Nov 26 from `.claude/rules/shipping.md` (D2460), which now
loads in every chat as the short form: each rule, and the moment to open its section here. Open the section before you
act on it — never from memory. The sections keep the headings they had, so a pointer to "`shipping.md` §The checks"
lands on the short form, which names the section here. The rulings behind each line are on
`.claude/rules/decisions/how-we-work.md`; the traps of the checks and the deploy are in `gates-and-deploy.md`.

## "Push" and "merge live"

- Push a branch freely; ask before `main`. A branch push changes nothing official and — once its pull request is open
  — rebuilds that pull request's own GitHub preview link while its whole change holds app changes (one whose whole
  change is notes only has none);
  Vercel builds `main` only (D3355, D3356), so it needs no permission; `main` stays gated behind his "merge live" —
  "push" and "merge live" are not the same thing (D60, D1407, D3603, D1980).
- Nothing reaches `main` without his explicit "merge live" or his "auto merge live" for the run, except for notes
  under the rule below (D1093, D4063). Before merging notes alone, check the file list, run the checks below and
  wait for the pull request's run to pass. Merge by the four steps below and say so in the report. Without waiting
  for the chat to close, merge each rules-diet step that only rewrites or shortens his rulings as a separate notes
  job once green and its blind reads find no meaning changed.
  Tell him what it rewrote or shortened and any limit raised (D60, D1407, D4623, D3601, D3603, D1980).
  A chat's notes go with its job's next merge on his "merge live". A notes-only chat merges once, at its close.
  Notes he asks to go live at once still do (D4230). An unattended run's notes wait till morning unless he gave
  "auto merge live" (D1093, D1980).
- "Only notes" means every file is one of: the rulings files (`.claude/rules/decisions/`, `.claude/decisions-full/`,
  `DECISIONS*.md`), `HANDOFF.md`, `OUTSTANDING*.md`, evidence sheets and their pictures (`raptor-port/docs/handpass/`,
  the picture folders) and the other reference documents under `raptor-port/docs/` — never a working guide, and never
  the unscoped `.claude/rules/*.md` (this merge rule among them), `.claude/hooks/`, `.claude/settings*.json`,
  `.claude/skills/`, `.claude/agents/`, `.claude/launch.json`, `AGENTS.md`, `raptor-port/CLAUDE.md` or anything under
  `.github/` (D1407, D1980, D4623). A raise of any size limit on the project's notes counts as notes when a line needs the room, never ahead (D4623). How we work's and its guide's are raised only after making room, in `raptor-port/docs/how-we-work-room.md` (D4502). Before merging, check the diff of `raptor-port/scripts/docsize.mjs` line by line. Only a file's new limit in each list holding it, a rulings page's `by` mark (D3601) and the note of the raise qualify. Any other change to the script, including a check or a message, waits for his "merge live". Name each raise in the closing report (D4623). Vercel builds a change to `docsize.mjs`, so wait for READY as under "Done" below; one to notes alone it skips: confirm the skip there.
- Before such a merge — since `npm run rulecheck` reads the behaviour registers and the gates skip a notes-only pull request —
  the agent runs it, until [REVIEW-LAYERS] builds the guard that does it (D1407, D1980; the project's secrets scan is off, D3988) — before a
  rules-diet step's merge too (D3603). The unit tests that read documents need no run by hand any more: GitHub counts a document
  a test reads as an app file, and runs every test on a change to one (the list: §The checks, "Docs-only changes skip the gates").
- Chats may run side by side as long as they never clash in anything, and above all two never merge at once: parallel
  chats merge one at a time — each on his word, or by itself where the next bullet allows — each under the merge lock
  and level check below; the later one merges `main` in first and renumbers its own clashing rulings (D78, D1746).
- Every merge into `main` — on his word, a notes-only pull request merging by itself (D1407, D3603, D1980), an "auto merge
  live" run (D1093) — is made in the Bash tool from the repo root, each command whole on one line (split, it runs without the
  folder setting and aims at the checks lock, which `take` refuses), in four steps (D1746):
  1. Take the merge lock — the Bash call's timeout 600000 — and go on only once it prints `gatelock: taken`:
     `RAPTOR_GATE_LOCK='C:/Users/User/.raptor-merge-lock' node raptor-port/scripts/gatelock.mjs take "<branch> — merge <PR>"`
  2. Read `main`'s newest check of the app: `gh run list --workflow deploy.yml --branch main --event push --limit 1`.
     Failed, timed out or cancelled: release the lock and merge nothing, notes included, while that is its newest result.
     Only the merge that mends it or puts the old version back goes ahead, on the word it needs (§"Done" means LIVE). Its own chat runs it again and tells him:
     message that chat, and if it has closed or does not answer, do both yourself. A newer run or a re-run still going is no reason to wait (D4638, the agent's readings). Then
     `git fetch origin main <branch>`, and `git merge-base --is-ancestor origin/main origin/<branch> && echo level || echo behind`.
     Behind: release the lock; once no run of the branch is queued or in progress (D151), bring `main` in, wait for that
     run to pass and start again at 1. His word still stands unless settling a clash changed this branch's own app code,
     which goes back for his look (D1742, D1746). Bringing `main` in is `git merge --no-commit --no-ff origin/main`, then
     the settle step first, `node raptor-port/scripts/records-merge.mjs`, then the rulings merge it names, then your own edits (D1930).
  3. Level, and "checks passed" green on its last pushed commit, never "quick check only" (D4701; notes alone pass under the
     same name): `gh pr merge <PR> --merge --match-head-commit <that commit, whole>`, so GitHub refuses it if a save came
     in between — never `--auto`, which merges later, outside the lock
     (`main` does not make GitHub ask for an up-to-date branch, so this check is the only guard) (D1746).
  4. Release a lock you took at once, whatever happened next — merged, refused or stopped — never after a `take` stopped
     while it waited (release deletes the folder whoever holds it), and with its folder written out (a bare `release` deletes
     the checks lock, D228) (D1746):
     `RAPTOR_GATE_LOCK='C:/Users/User/.raptor-merge-lock' node raptor-port/scripts/gatelock.mjs release`

## The loop, change by change

- Not held to the end: two to four related jobs of one area share one branch, one check and one merge on his "merge
  live"; a job he wants live at once goes on its own; nothing is piled up for one merge at the end (D1087, D485, D822).
- Finished jobs waiting on his "merge live" at once may merge as one (D822, D1930): each job's chat agrees and freezes its
  branch at a named commit; a new branch from `main` takes each by its own merge commit (a job is dropped by building it
  again without it, never a revert), its run green, its link and job list sent to him, jobs sharing a screen or file checked
  together (D485); his "merge live" for that named batch, typed in the chat that merges it (D1742; a clash settled in a job's
  app code goes back for his look, D1746); the job pull requests closed with a pointer once it is green; then the four steps
  above. Not a notes-only pull request (D1407, D3603, D1980) nor the D1795/D1796 chats' own rule; never stacked on another's branch.
- Change → its own tests green, one short unit file here, several or a slow one by the send (D4851) (the whole gate set too once the repo is private again — §The checks) → commit
  and push to the session branch (one open pull request accumulates the lot) → once the work is ready for his look
  (built and checked) and its GitHub preview link serves the pushed commit's build (below), send him that link — not
  after every push of unfinished work (D905, D906, D3356).
- The link and the pictures come whenever you need him to review something, and when the work is done (D906).
- **The full check and the quick check (D4701).** The switch is GitHub's own draft state. A pull request that is ready gets the
  full check at each push. A draft gets a quick one of about 5 minutes: the build, the original's 728 answers, the code check,
  the tests that only read files, and the document check beside it. GitHub refuses to merge a draft, and its last part is named
  "quick check only", never the "checks passed" GitHub asks for. Forgetting the draft only runs a full check. Forgetting to mark
  it ready stops the merge.
  1. The job is built: open the pull request ready, not as a draft. Its first full check runs during the first of the walk and
     the read (D1086, D4692). A branch that clashes with `main` starts no run at all: bring `main` in first.
  2. Before the first fix is pushed: `gh pr ready <n> --undo` (notes alone: never a draft, their check is short already). Each push is then
     a quick check. Run the tests of what the fix touches beside it (§The checks: several unit test files by the send).
  3. The last fix is in: still a draft, bring `main` in and save the closing records, the evidence sheet among them. No fix was
     needed: do the same while it is ready; that push is the last full check, so go to step 5.
  4. Once no run of that commit is going: `gh pr ready <n>`. This starts the full check by itself, with no push. See within five
     minutes that it has started. If none has, or it was cancelled, make it a draft and ready again; a clash with `main` starts
     none, so bring `main` in. The ready mark does not start the document check: a cancelled one is run again (`gh run rerun <run>`).
  5. Green means "checks passed" on the last pushed commit, and the run has ended: the link's early update asks for a finished
     run. `gh pr checks <n>` shows "checks passed" and "docs-guard", both with "pass", and the run list in "Never push while"
     below none going. Only then ask for his look. Where only another merge was brought in (step 6), one already
     asked for or given is not asked for again (D1097, D1640).
     **A full check is red, the first or the last:** read which parts failed. One that fell over by chance: its evidence filed,
     and one re-run (`gates-and-deploy.md`, "An intermittent gate stop"). A fault: from step 2, and before marking it ready run
     the very tests that failed. A quick check runs none of the app's unit tests but those that only read files, no browser test
     and nothing of the Tracker's: unit files by the send (one short one alone on the PC), one browser file on the PC
     (`npm run test:e2e -- e2e/<file>`). The Tracker's smoke, the adapted probes and the speed check run in the full check alone:
     mark it ready for those, and see that very part pass.
  6. He asks for a change, or settling a clash changed this job's own app code: from step 2 again, and his look again (D1742,
     D1746). Another merge, notes too, has left the branch behind, before his "merge live" or after it: bring `main` in with the
     pull request still ready and nothing else saved. That push starts its one full check: step 5. After his "merge live", then
     the four merge steps: his word stands. If that check falls over by chance, push nothing: `gh run rerun <run> --failed`, once,
     and file its evidence after the merge. A real fault stops the merge: from step 2, and his look again.
  7. At the merge, the four steps above, the level check above all: GitHub does not ask for it.

  The two habits (D4701): bring `main` in just before asking for his look, and again only if another merge leaves the branch
  behind. Chats suggest who goes first. The order stays his.
- **What failed and then passed (D4701).** The run's part "failed then passed" names each test, or part and step, that failed and
  then passed with no app file changed: on the run's page, and in `node raptor-port/scripts/ci/unsteady.mjs list` for the last 14
  days. The chat whose run names one looks into it that day: mends it, or files it by name. The part judges nothing and never
  turns a run red. It cannot tell where the app files have changed since the failure: judge that one yourself.
- Do not go quiet waiting on the checks — take the next change. While a preview or a check run cooks he will hand you
  more work: take it; never idle waiting on a rollout.
- Never push while that pull request's checks are running: any push restarts the whole run and cancels the one in
  progress, even a notes-only push. Look first — a push starts two runs at once, the short documents guard and the full
  checks, so read them all: `gh run list --branch <branch> --limit 6 --json status,workflowName,headSha`, and push
  only when no run of the branch's last pushed commit is `queued` or `in_progress`; batch, and push when it has
  finished ([RUN-CHECK-BOTH-RUNS], D151, D870).
- The pull request's checks finish after each push: read their results on your next turn and fix a red one then —
  never discover it at "merge live".
- A green pull request sitting open is the intended resting state, not a thing to finish. The link never gates the
  merge. For when his "merge live" is needed, follow `.claude/rules/shipping.md` (D4063).
- Where the link is (D3356): `https://seejiaokai.github.io/Raptor/pr/<number>/`, built by the pull request's run of the
  "GitHub link and previews" workflow (`.github/workflows/pages.yml`), whose summary names the link, the commit and its
  page's bundle file. Before sending it, check the run's summary names the pushed head commit — a pull request that
  clashes with `main` gets no new run, so bring `main` in and push first — then that the link serves that bundle —
  `curl -s <link> | grep -o 'assets/index-[^"]*\.js'` equal to the summary's — since GitHub Pages can serve the old page
  for up to about ten minutes after a publish. Each preview keeps its own saved data on his phone (`raptor-port/src/storage/dataspace.ts`),
  so he starts it on the demo data with its own sign-in. A chat never pushes `gh-pages` by hand. Hand it to him every
  time; a Vercel link only when he asks for one (D3356).
- Vercel is never your drive target: it sits behind his Vercel sign-in, so he can open it and your browser cannot (it
  answers with a 302 to `vercel.com/sso-api`). Your fast surface is the local `npm run build && npx vite preview` — the
  same bundle, byte for byte (`raptor-port/CLAUDE.md` §Build & verify); the GitHub links are public, so you can open them
  too.
- The preview link is not a gate: it is built from GitHub's trial merge of the pull request into `main` as soon as the
  code builds, before the tests finish — a red preview is still just a preview; correctness rides the gates.

## Ship once per session, at the end (10 Aug 26) — moved whole to `raptor-port/docs/archive/rule-files-2026-11-02.md` (D1556); its live points are in "The loop" and "The checks" (D1086, D1087)

## "Done" means LIVE — on the GitHub link, Vercel brought up to date

- On his "merge live": the job's closing records were pushed before his look was asked for, written to be true once it
  is live; merge at once if the full check on the last pushed commit is green (never a quick one, D4701) and the branch is level with `main`, under the
  merge lock, then confirm the live app as below (a later build whose commit holds the merge counts) —
  nothing is pushed between his word and the merge, except bringing `main` in when the branch is behind it (step 2
  above) (D1742, D78, D1746).
- If his look brings a change, the fix and its records are pushed together and his look is asked again — so too when
  bringing `main` in to settle a clash changed this branch's own app code (D1742, D1746).
- His "auto merge live" for a run covers all it produces, its records pull request too (D1093).
- The closing report that asks for his look or his "merge live", or tells him a job is live, carries the program's print of
  that minute (`bug-check-order.md` §9, D4643). The one line in the chat after `LIVE` stays one line.
- Every stop that waits on him — the work done and his next step due, a question, an answer, a look or any other
  input — gets one `PushNotification`, whether or not he seems to be watching: one line, plainly, never for progress,
  never twice for the same work; an unattended run keeps its one at the end (D1097, D596);
  a repeat that fails after the link showed the merge gets its own, at once, there too (D4638, the agent's reading).
- **Right after a merge, start the shared live check in the background — never a watch of your own (D4555):**
  `node raptor-port/scripts/live-check.mjs <pull request>`, and for a merge that changes the app also the same command
  with `--link`, both at once. Each reads every part the bullet after the next names, also for a merge
  of notes alone and one that leaves the app the same, and always ends; wait for the finish notice, never poll it.
  `ON THE LINK` (from `--link`): the link shows the merge, and Vercel is finished
  with it; `main`'s check of the version shown is going, or a later merge's in its place. Send the one notification below, saying so; the other command sees the repeat through (D4638).
  `LIVE`: the job is done. Send the one notification below unless either command's ending already sent it; then one line in the chat.
  Either ending: an unattended run keeps the notification for its one at the end (D596); if its Vercel part says BEHIND, report that and catch up as below.
  `PROBLEM`: look at once at the part it names, or at why GitHub could not be read. If it names `main`'s own checks, read `main-link.json` (`gates-and-deploy.md`):
  where the link already shows the merge, or an earlier merge marked `early` whose checks this one's run also decided, follow
  the next bullet, once for both commands. But where it says "cancelled, and nothing took its place", of any part,
  first look why: `gh run view <run>`. "Exceeded the maximum execution time" there is a failure, though GitHub calls it cancelled,
  and so is a second cancellation: the next bullet where it is `main`'s own checks and the link shows the merge, else a red check like any other. Otherwise it is
  no failure: only if nothing newer has started, the chat whose merge the run belongs to runs it again whole, once,
  `gh run rerun <run>`, and tells him in the chat. Either way each chat that got this starts its live check again, without
  `--link` if he has had the one notification (the agent's reading). `STILL GOING`: past its stop, about
  half as long again as usual: a part is still going, or something never started. Look why, tell him in the chat (no
  notification), and start it again. Any other ending: it could not start; read its message. Tell him at the merge the usual time it prints
  (`--once` prints it at once, and its `STILL GOING` then means only not live yet). The bullet after the next says what each part
  means, and is followed by hand where the check cannot run.
- **If `main`'s checks fail after the link has shown the merge, or an earlier one they also decide (D4638):**
  1. Tell him at once, with a notification of its own: the link may show a fault. Where a later merge's run failed for both,
     that later merge's chat messages the other, sends the one notification and does the rest.
  2. Run the failed part again, once: `gh run rerun <run> --failed`, only when `main` has no newer run of the app's checks (a
     newer one holds this merge too). Then start the live check again, without `--link`: for this merge after its re-run, for the newer merge
     where that one's run goes instead (asked about this one, it says PROBLEM until the link shows the newer merge). `LIVE`: done, one line in the chat, no notification.
  3. Red again, or a real fault: tell him what shows wrong and what you would do. This stop waits on him, so it gets its one
     notification (D1097); an unattended run whose "auto merge live" still covers the fix makes it and merges it; otherwise it
     parks the question and goes on with work that needs no merge (D596, D1093). The fix
     waits for his "merge live", or an "auto merge live" that still covers it (D1093; the agent's reading). Putting the old
     version back waits for his word too, until he has answered whether it must (D4638, a reading still open).
  4. To put the old version back, on his word, and only while `main`'s newest run of the app's checks is still this merge's
     own (otherwise a later app change has gone in: mend forward). In a fresh copy of the project, on a new branch level with `main`:
     - List the files: `git diff --no-renames --name-status <merge>^1 <merge>`. Leave out the docs-only list (§The checks,
       "Docs-only changes skip the gates"): those all stay, but a file under `.claude/` on it that calls a file you put
       back goes back with it, and joins the list. What `EXCEPT` names (§The checks), the guards and `.claude/settings.json` among
       them, is not docs-only: it always goes back with the app.
     - `M` or `D`: `git checkout <merge>^1 -- <file>`. `A`: `git rm <file>`. Commit.
     - Check: `git diff --name-only <merge>^1 HEAD` names only files on that list.
     - In a second commit, say in the job's block and its backlog item that the app change is out, and correct any document
       that says it is live, the route guide (`find-your-way.md`, by its script) and `file-map.md` among them. Then a pull request, its full check, and the four merge steps.
     The job's own branch must bring `main` in and `git revert` the first commit before it lands again.
- A green check is not done, and a merged pull request is not done. Once he has said "merge live" — never before —
  carry it the whole way without checking in: merge when the pull request's checks are green → the "GitHub link and
  previews" run's main-link job publishes that commit, within minutes where the merge's files are proven to be the ones
  its pull request's run passed less than a day ago (D4638), else once `main`'s own run is
  green (that run is on GitHub's machines while the repo is public, on his PC once it is private). The link run's summary names the commit (`curl -s https://seejiaokai.github.io/Raptor/ | grep
  -o 'assets/index-[^"]*\.js'` serves the same bundle, allowing GitHub Pages about ten minutes; the merged pull
  request's own preview is taken down by its closing run) → Vercel reports the live app READY (the Production deployment
  for that `main` commit — `gh api repos/<owner>/<repo>/deployments?environment=Production`, then its statuses), or its
  daily limit refuses it (its own message says so): then it is not waited for, the report saying Vercel is behind; the chat
  brings it up to date once its limit allows, by the way
  [VERCEL-CATCH-UP] sets — open until built, nothing pushed to `main` for it meanwhile — no Promote asked of him (D2906,
  D3356) → one notification, with the GitHub link, saying so if the repeat is still running (D143, D3356) → done once `main`'s
  own run is green (D4638, the agent's reading); if it fails after the link showed the merge, the bullet above. When it is not early, the main link publishes the merge once `main`'s own
  check of it has passed, whatever was merged after it; a rebuild by hand (Actions → "GitHub link and previews"
  → Run workflow) publishes the newest merge whose check passed. Neither writes over a later version, so the old version is never put back. A merge whose every changed file Vercel
  counts as a note — the "only notes" list, and anything under `raptor-port/docs/`, a working guide there included
  (`raptor-port/scripts/vercel-ignore.mjs`) — normally starts no build on Vercel (D2032): a confirmed skip shows as
  Canceled and leaves the existing app serving — check it as `gates-and-deploy.md` "A notes-only push skips its build"
  says, and report it merged without waiting for a new READY deployment; if it builds instead, wait for READY
  (corrected 24 Nov 26, D201).
- His "merge live" (or "merge now") means his own look is done — never ask him about it again (D1640).
- His look on his phone is on the GitHub links — a job's preview, then the main link once merged; Vercel sits behind
  his sign-in, the agent is never given a login to it (D143), and its link is sent only when he asks (D3353, D3356;
  the earlier "no GitHub Pages" wording of D59 and D343 narrowed by D3356).
- During an unattended run a question is not a reason to stop or to notify: park it in the run's one list and carry on
  with everything else; preview links and questions go in the closing report; one notification (a failed repeat aside, D4638), when the run ends or
  when nothing authorised can continue (D596).
- The only reasons to come back sooner: a failed repeat the link already shows (D4638), a red check you cannot fix, a genuine question, or a merge he has told you to
  hold. Waiting is not a reason — schedule a check-in and let it fire, rather than reporting "still building".

## The checks

- While the repo is public, GitHub's run of the pull request, ready and not a draft, is a job's full check. Open the pull request into `main`
  as soon as the job is built — a branch pushed with no pull request, or a pull request based on another branch, starts
  no checks — so GitHub's run goes during the walk or the read, whichever is first (D1086).
- That run takes about 18 minutes (17.5 measured 28 Dec 26, this job's own proof run sharing GitHub's machines; 20 to 21 before
  that day's speeding up, and longer when several chats' runs go at once) and is the same set as his PC's: build, the original's 728,
  unit, browser, the Tracker's, the rule and document checks. Its slowest checks are split across more machines, every
  area still run (D1089).
- While the repo is public, on his PC run only the tests of what you change and the build the walk drives — no full
  gate run there (D1086).
- Nothing merges until GitHub's full check is green. Fix a red run before asking for his look (D1086, D4701).
  For when his "merge live" is needed, follow `.claude/rules/shipping.md` §"Push" and "merge live" (D4063).
- GitHub's machines download the project without the walks' pictures, which no check reads (D1091).
- GitHub's run holds the six adapted browser probes and the speed check too, in one step of its Tracker job
  (`scripts/ci/probes-gate.mjs`; either failing turns that job red) — no longer only on his PC, by hand. The break
  tests (`breaks.yml`) and the walk trial (`walk-trial.yml`) are started by hand, never by a push (D3500); a walk runs
  there only as D3993 sets: a finished desktop walk script, on Windows, when his PC is busy — every other walk on his PC
  (D1797) or, a live one, in Claude's cloud (D4424, D4368).
- The run that counts is the one on the branch's last pushed commit; fixes found during the walk are batched and pushed
  only once the run in progress has finished (D151).
- A small follow-up fix on an open pull request whose whole set has already passed runs only the tests it touches
  before the push; GitHub's run of that push is a quick check, the last full one is its full check (D4701), and nothing merges until that is green. A job's
  first push keeps the whole set on his PC — except while the repo is public, when GitHub's run is that check too
  (D902, D1086).
- While the repo is public the checks run on GitHub's machines — the workflow sends a public repo there by itself — and
  his PC's runner stays stopped. Once it is private again (D106 ended — D1530, D3904 keep it public until everything is built and handed to his IT side),
  the runner starts again and the full check is back on his PC. First switch off the door's rows
  (`raptor-port/scripts/pc-door.mjs`, `ROUTES`: each `'run'` and `'send'` to `null`), or his PC goes on refusing it, and grouped or slow unit tests with it (D4430, D4851); read first how they then run, moved whole to
  `raptor-port/docs/gates-and-deploy.md` §The checks run on HIS PC (D89, D106, D1530, D1556).
- **PC bookings** (D228, D3994, D4000). Keep each chat's branch, ports and rulings range separate. Merges still have
  their own lock (§"Push" and "merge live", D1746). Run the commands below from this checkout's `raptor-port/`.
  Reading code, git, document checks, sending to GitHub and waiting there, and an idle preview take no place.
- Run `npm run build`, `npm test -- src/…/one.test.ts` (one short test file: a slow one goes to GitHub, below), `npm run pc -- ci` or `npm run pc -- install <package>`.
  Four light jobs can run together, even beside a walk. A fifth waits its turn, and says for whom.
  Both `npm run build` and `npm run build:powerapps` count once from before typechecking through bundling.
  While a heavy check runs, or is first in line waiting for a walk or browser test to end, a light job waits its turn, up to
  5 minutes. A wait given up is never run uncounted (D4430).
  If the lock's owner file stays unreadable after brief retries, a build warns and continues. Other jobs
  report the problem and stop. On an older branch's hand-held lock with no live command, a unit file or
  install waits and a build warns and runs, counted. If a booking stalls for a minute and cannot be confirmed,
  a unit file or install stops with "Retry the command." Run it again. A build continues uncounted (D4030).
  Use the install commands here even without hooks.
- **Heavy checks go to GitHub first, and his PC refuses the ones GitHub can run (D4430).** The full unit suite, several test files together, Tracker smoke, speed check
  and probes need the PC to themselves. The full set runs on GitHub with the pull request.
  **Several unit test files, or one slow one, saved or not** ([TESTS-SEND], D4851): the files that test one version go as one
  send, grouped before you start, never one by one; if the sender says to split them, as it says. (Where a copy's files need more than three sends, the test program's own refusal prints the first three; ask it again for the rest after them.) A file of a minute or more by GitHub's own times
  (`src/testing/unit-times.ts`) goes the same way, alone too: the PC refuses it and prints the line. Two or more files named in full in one test run it refuses
  wherever they are typed, but for the known gaps below (D4854), with no ready line (D4854): write the send yourself. In the background:
  `node "<this checkout>/raptor-port/scripts/ci/tests-send.mjs" --chat <n> --files "<src/a.test.ts src/b.test.tsx>"`.
  Change nothing until it prints `SNAPSHOT TAKEN`. It sends this checkout as it is on disk, unsaved work too, on a spare
  public branch, and changes nothing in it. New code under `src/` and `scripts/` goes too. Any other new file goes only after
  `git add`. Ignored files never go, nor do this branch's own files in `raptor-port/docs/img`,
  `raptor-port/docs/handpass` and `raptor-port/docs/mock`, saved or not: GitHub's machine leaves those folders out, so no
  test there can open them.
  Run `src/powerapps/private-files.test.ts` on the PC, by itself: it reads git's own list of files, so every send refuses it.
  It names the unsaved files it sends and the new ones it leaves out, those folders aside. What is sent
  stays public after the branch is deleted, so nothing private may be in a tracked file, a new code file or a test's
  output: look before you send, for it goes at once. If anything in it must stay private, send nothing: run the files one at a
  time on the PC, a slow one by the way back, below, with `private`. `--dry-run` lists the unsaved work and sends
  nothing; what is committed here and not yet on `main` goes too, unlisted: `git diff --stat origin/main...HEAD` shows it (a helper's copy
  shows everything). Read the last line, which, once the code was taken, ends with `Whose code:` and a folder (D4854: is it the one you mean?): `PASSED` (exit 0), `FAILED` (3, each test named),
  `WRONG COMMAND` (2, nothing sent) or `NO RESULT` (4). Exit 1, or no such line, is also no result. No result is neither
  a pass nor a failed test: send again, or run the files one at a time on the PC, a slow one by the way back, below. A before-and-after proof is two sends: the first must say `FAILED`
  and name the test you mean, the second `PASSED`
  without listing it as skipped. A `FAILED` that says `did not load` ran no test, so it proves nothing about a fix.
  A test about Windows stays on the PC: one file is a light job there (a slow one by the way back), several
  need `--why windows` (next). A send never replaces the pull request's own run.
  Ten sends may be out at once over all chats, four for one chat, and three while two of the pull requests' check runs (`deploy.yml`, quick ones too) are going or queued, or GitHub does not say. With no place
  free the sender looks every 30 seconds for 5 minutes, then ends as no result (D4851).
  **A helper's copy** cannot send by itself; its chat's checkout sends for it, run by the helper, or by the host for Astra, which
  cannot push. The host writes this whole line into the helper's order, all but the files filled in (D4854): `node "<the chat's checkout>/raptor-port/scripts/ci/tests-send.mjs" --chat <n> --copy "<the copy>" --commit
  <the whole number of the commit it was made from> --files "…"`. In a copy made by the recipe (`codex-guide.md`) vitest prints this
  line, all but the chat's number, once its packages are in (several files named in full: with the launcher in front, below); without them fill it in yourself: the send needs none there. Typed in a copy with no `--copy`, or with another folder's, the sender
  refuses; so it does where the copy's two settings are missing or name another chat's folder or commit, or where `--copy` names a worktree of this git. Typed in a folder reached by a shortcut (a link, a mapped drive letter, in `cmd` a short Windows name), every send is refused, a correct one too (D4855): go to the real folder the refusal names. `--copy` may still name the copy through one: its real place counts. Git Bash hides a link, so the send is not refused for it and the place it leads to counts: typed through a link out of a copy, it may test the chat's code. Read `Whose code:`. `changed while it was read` is no result: before `SNAPSHOT TAKEN` a file moved, or the copy, its git or its two settings were replaced, so look which folder stands there now, then send again; what other chats do in this git meanwhile stops nothing. Leave the sending checkout where it is until the send ends, or its public branch may stay up. **It sees only the folder the command stands in, and a Claude helper's shell starts every command in its chat's folder:** there a line without `--copy` tests the chat's code and says `PASSED`. So use the line in your order
  whole, and read `Whose code:`. A copy's commit must be on GitHub already. Only code under `src/` and `scripts/` is taken from the copy, new files
  too. A reader's own files never go, stop nothing and are named as left out: at the copy's top a patch (`.diff`, `.patch`), a note (`.md`), `report.txt` or
  `….report.txt`, and what git does not leave out in a new folder `probe/` there (output as `.txt`: git leaves a `.log` out, and that stops the send). **Anything else that differs from the commit stops the send by its name**, left-out pictures and notes aside
  (but not the few documents a test reads, `engine-rules.md` among them): another stray file or folder (move it into `probe/`), a changed walk script (GitHub's machine has only four of them), any `.env…`, and any file
  git leaves out there, for it may be private, `.claude/settings.local.json` among them (take it out of the copy). Or run the test
  from the copy on the PC. What an install, a build or a test run makes stops nothing. Every changed file that goes is named, and the difference printed or, if long, the command that shows it. All of it stays public: a new
  test holds no finding, ruling or name. A report that names unsent tests is unsigned until the same reader has read the
  answers (Astra is woken by the command in `codex-guide.md` §When you build, step 3).
  **A helper in a worktree of this git** is no copy: it uses that worktree's own `tests-send.mjs`, with no `--copy` and no `--commit`, its unsaved and unpushed work included; the chat's sender would take the chat's folder, or refuse.
  **A send takes the whole folder,** another helper's half-done work in it too: helpers that share one folder send nothing and list their files; the host sends once all have stopped.
  **The way back to the PC for one slow file**, as a light job, never the whole PC: `PC_ONE_FILE=no-result npx vitest run <file>`; in
  PowerShell, `cmd /c "set PC_ONE_FILE=no-result&& npx vitest run <file>"`. Use it only after `NO RESULT`, or where GitHub cannot be
  given the version. With a true reason put `private`, `windows` or `timing` in its place. The summary he reads counts each.
- **The PC's one door (D4430).** `PC DOOR — NOT RUN HERE` means nothing ran and GitHub can do it, even with the PC
  free. Several test files named in full are refused however they are typed, but for the known gaps below (D4854), in a folder GitHub cannot take too, in words alone, for the guard cannot know whose code they are (D4854): write the send as above. Unsure of the line? Type it plainly in the tests' own `raptor-port/`
  (`npx vitest run <files>`, no other settings) with `gatelock.mjs exec` in front and no reason: vitest, which knows the files, prints it, or, where GitHub cannot take them, runs them here with the PC to itself. In any
  other form or folder the launcher refuses them without a true reason. One file, names in part, a folder or `--changed` are counted only in
  `raptor-port/` itself: type them there. The chosen-tests sender never takes a break list's own runs. Otherwise follow the way it prints: the send line for several unit test files or a slow one; for the full suite, all browser tests,
  the gate set, Tracker smoke, speed check, adapted probes or the document self-test, push and read the pull request's
  full run (a draft's quick check does not hold them: mark it ready, D4701); for a break-test list naming several test files, GitHub's break job (`breaks.yml`).
  A heavy check GitHub cannot run yet (several chosen browser files, one probe, several `node --test` files, any other
  command) runs with `node scripts/gatelock.mjs exec "<branch> — <what>" --chat <n> -- <command>` (D976). It asks no
  reason and records that GitHub had no way. `--in <folder>` runs it in another folder.
  **Known gaps, left open on his word (D4854):** the guard does not read, nor mostly the launcher, several names held in a variable or an array, joined by commas in PowerShell, written with braces, fed by `xargs`, with a redirect between them or before the command, or typed as a bare name, `./name` or `../folder/name`; a test program started in a way the guard does not know (`npm exec -c`, `pnpx`, `bunx`, `corepack`, `node` with vitest's inner file or `-e`, `iex`, `Start-Process`, `npx.ps1`); names in a script, a file or `<<`, or made while the command runs.
  In the app's own `raptor-port` the test program still counts such a run; from another folder or an older copy nothing does, nor anywhere while `CI` is set (where the shell came with it, the guard believes a step that takes it out, `unset CI`, even one that never ran, or ran in a pipe or a job of its own). So type the names in full, `src/` in front, after a plain `npx vitest run`.
  A way found later is added here; nothing is built for it unless chats come to use one, and then it is put to him (the agent's reading).
  When a check GitHub can run must run here, put a true reason before the `--`: `--why private` (needs files or a
  sign-in only this PC has), `windows` (tests how Windows itself behaves) or `timing` (measures speed). `run`, the whole
  gate set, needs one too. The PC takes the chat's word, and the summary he reads lists each one with its command.
  Inside `exec` a check GitHub can run is refused as well, unless `exec` was given a reason. A light job given to `exec`
  as a plain command from this checkout's `raptor-port/` (no pipe, `&&`, quote, `cd` or setting in front, no `--config` or
  folder option) runs as a light job, without the lock. With a reason, or written any other way, it takes the whole PC. A script file that runs several `node --test` files at
  once, or one by one through a variable, needs `exec`. A folder GitHub cannot take (no commit shared with `origin/main`, and no
  settings that name its chat's checkout) and a cloud machine are not sent away, but in that folder several files named in full need the launcher in front, as above. Where git does not answer, nobody can say whose the files are: a group runs here with the PC to itself.
  A sandbox that cannot push or take the lock runs a single short unit test file here; several on one version, a slow one or a
  heavy check it names in its report for the host.
- **Every wait for the PC ends at 5 minutes (D4430).** Start whatever may wait in the background. A light job in the
  foreground needs a time limit that covers the wait and the job, never under 6 minutes: a build cut off part-way keeps its
  place for 15 minutes. Never put a limit on `exec`, `run` or a browser test that could cut the check short.
  Each ask waits its turn by itself, so do not loop, sleep or poll for the PC.
  A line beginning `PC BUSY — NOT RUN` means nothing ran: neither a pass nor a failed test (exit 75). A `WAIT —` line, or
  `exec`'s "this command is not read", can come before it.
  It says when to ask again and where the job can go instead. It comes at once when the PC cannot be free in time.
  A heavy check sent away keeps its place in line for 15 minutes: ask again with the same command and it goes ahead of
  every heavy check that asked later, after the walks and light jobs already started. After the third `PC BUSY` for the
  same check, name it under `Not checked:` if it cannot wait. A walk or browser test does not count time spent waiting for a
  busy PC record, which keeps its two hours (D4188). A heavy check that finds the record busy or
  unreadable stops at once with the same `PC BUSY — NOT RUN` (exit 75) and says what to do. The merge lock keeps its own wait.
- **What `exec` and `run` do.** They wait in line holding nothing, take the lock once no walk or browser test is booked,
  let the light jobs finish, then start. Three seconds are left after each heavy check so that waiting light jobs get in. They keep
  the lock while their child is still running. Builds and browsers inside that command are part of its hold.
  Never take the checks lock by hand. To keep the PC from the first heavy check to the last, give `exec`
  one quoted command of plain words after `--`, joining the checks with `&&`. The launcher refuses, before anything
  runs, a quoted command that Windows' own shell would read otherwise than you typed it (a `'`, a pipe, a `;`, a line end, a `$NAME`,
  a setting or a script file as its first word, a `cd` to another drive): put that one in a script file and give `exec` the file, or give the folder with `--in` (D4430).
  If the next check depends on the result,
  give the PC back between checks. The next waits its turn or goes to GitHub (D4032). Checks in it that GitHub can
  run need a reason, as above: give `exec` the reason of its heaviest check.
  Before starting, the launcher records "starting", then records the command's process number (D4030).
  "Could not protect the heavy command" means nothing ran. "Could not record the heavy command" means
  the launcher stopped it. In either case run it again.
  An interrupted `exec` releases only once its command has closed. If the command did not stop, `exec`
  keeps the lock and exits 130. A launcher killed between "starting" and the number leaves the PC held
  for up to two hours. Check `status`. Use `release --force` only after three missed beats and once the
  work has ended.
- **Browsers share 12 numbered places.** Two more stay free for his use. A walk or browser test waits for the old
  lock to clear and for processor use to fall to 90% or less over three seconds. It retries for up to 5 minutes (D4430).
  For one browser file use `npm run test:e2e -- e2e/geometry.spec.ts` with the actual path. It builds first,
  then sets its workers from the places granted together. Across all chats at most eight places go to tests,
  one per worker plus one if that file launches a second browser. Until [LW-TESTS-SETTLE-SWEEP],
  `e2e/leavewar.spec.ts` waits for all walks to finish and new walks wait for it.
- **Walks on the PC.** Build first. Set `HP_SHOTS` to the walk's own folder, clear `HP_URL`, set `WALK_PORT=auto`
  for a shared driver and run `node --import ./scripts/pc-browser.mjs scripts/handpass/<script>.mjs`.
  Use that import for every local script opening a browser, even a scratch script. Astra gets it through
  `NODE_OPTIONS` in `codex-guide.md`. Set `WALK_BROWSERS` to the peak including children. Known multi-browser
  scripts and shared starters have their own defaults, otherwise one. The script books the whole group at first launch. Close each
  browser to reuse its place. The script keeps all its places and its automatic preview until it ends.
  End every walk with `await finishWalk(code)` from `walk-late.mjs` or the shared driver (`lib.mjs`,
  `trk-lib.mjs` or `tf-walk-c-lib.mjs`). It closes the browsers, returns the places and exits (D4030).
  Any uncaught error up to the exit fails the walk, including one from a step still waiting when the browsers
  close; nothing is excused — await or catch every step before `finishWalk`.
  A plain `process.exit` returns the places only if every browser is already closed. Otherwise
  the places stay booked for about a minute after the script ends, or up to 15 if it started helper programs (D4430). With the preload, a crash closes the browsers
  and returns the places before exiting 1. A child sharing the group ends the same way.
  A browser that has not closed 60 seconds after it was told to fails the walk. A walk or browser test that has held its places for
  45 minutes is ended as failed, not a pass: split it (D4430). A cloud machine has no such limit.
  Without a build in this folder the automatic preview refuses with "Build first".
  Start children asynchronously. The owner serves their preview on request and waits for their browsers to
  disconnect before returning places. An extra launch waits briefly for reuse. A refused launch fails the
  group even if the script catches it. Rerun with the combined peak or split the group.
  For saved worlds and scripts needing the address before launch, reserve it with `node scripts/gatelock.mjs port`,
  serve with `npx vite preview --port <number> --strictPort` and set `WALK_PORT` to that number (4600–4649).
  Stop that server and run `node scripts/gatelock.mjs port --release <number>` when done; while a booked walk uses the
  port it cannot be released or expire, and a script naming a number this chat did not reserve is refused (not
  inside a heavy check or when running uncounted).
  Repeat any group marked late (over 250 ms on the driver's clock).
- **One `node --test` file that could open a browser**, itself or through a helper: `node --import=<file address of pc-browser.mjs> --test
  <the file>`. It never takes the whole PC. A file seen to open a browser, or run with `WALK_BROWSERS` set, books its places before its
  first test and waits there for up to 5 minutes; they come back when the file ends. A test cannot wait inside itself, so a file whose launch is hidden
  tries once and fails at once on a busy PC: set `WALK_BROWSERS=1` and run it again. For two open at once set it to the most open
  together, or the second is refused, naming the figure to set (D4430). A file that opens none books nothing. A
  checkout too old to have `scripts/pc-browser.mjs` names, by its full `file:///` address, the copy in a checkout level with `main`:
  an older copy leaves the browser uncounted, and the main folder is often behind. A file that books nothing does not wait by
  itself: look at `gatelock.mjs status` once, and if it shows a heavy check do other work and start the file later. A test that times things, or several files, still goes
  through `gatelock.mjs exec`, without the import there.
- **Known gaps in the browser count (D4021).** The shared walk starters, the test runner's settings and the
  counter loaded into Node scripts count browsers. A command written on the spot that calls another script,
  a browser started outside the counter or a new or unusual command option can leave a browser uncounted.
  The guard warns when it can spot a gap. Some gaps pass silently.
  **Advice for checking a failure.** A browser test that fails while such a gap may have been open is run again
  with the PC free before the failure is accepted.
- **Check who is running** with `node scripts/gatelock.mjs status`. It shows the lock, its holder, true age and expected
  finish, the line of waiting heavy checks, numbered places with their ages, test and light counts and ports. A walk or test gets a booking only if the record confirmed
  it less than a minute ago. Otherwise it stops with "Delayed booking could not be confirmed in time."
  Run the command again. Later browsers in a walk ask the group for a place without reading the lock (D4030).
  Jobs refresh every minute. After 15 minutes without a refresh the next check frees the places and automatic
  port. Where the program that booked has ended, its place comes back sooner: after 1 minute for a walk, 2 for one browser or
  unit test file. A build, an install and a walk that started helper programs keep the 15 minutes, since their programs
  can outlive it. A light job or heavy check that hangs while its program still runs is not ended, only named: tell its chat (D4430).
  Counted browsers stop a minute before expiry if refreshes keep failing. A paused script cannot reopen
  on expired places. If shutdown is uncertain, leave the places to expire. A busy writer is retried.
  If recording still fails, light work and browser launches warn and run uncounted within any readable limits.
  This does not override a refused booking. Check the record before relying on the totals (`gates-and-deploy.md`).
- **Who used the PC** (D4430): `node scripts/gatelock.mjs report` says in plain words who had the whole PC, who waited
  and what should have gone elsewhere, for the last 12 hours or `--since <time>`. Run it when he asks. An overnight run's
  morning report uses `report --morning`, which covers the time since the last one.
- **Before launching a finished desktop script** (D3993), use the send command. Commit every change, name an `--out`
  folder that is new or empty, and run it IN THE BACKGROUND — a send waits up to 40 minutes, and a command killed in
  the foreground leaves its GitHub run and spare branch behind — moving in by the full path, since a background
  command starts in the chat's first folder: `cd "<this checkout>/raptor-port" && node scripts/ci/walk-send.mjs --chat <n> --scripts
  "scripts/handpass/<a>.mjs …" --pictures docs/img/handpass/<the folder the scripts write to> --out
  D:/raptor-work/<chat>/walks/<date>-<job>`. The first local wave defaults to one browser per script up to 12.
  Use `--browsers <1–12>` for a different simultaneous count. A wait over 2½ minutes or unknown sends the walk
  to GitHub, subject to the walk form's limits. Read the exit code. 5 means launch locally as above. No places are
  held until launch, so another chat may have taken them. Run the command again for remaining groups.
  A dry run sends nothing. 4 means
  GitHub started no walk machine within 2 minutes and the run was stopped, or a phone part of a script was refused
  there (D3993) — walk on the PC every script sent, or after a refusal each script the command names, whole, into a
  fresh folder (the pictures in `--out` may be partial), using the PC walk steps above.
  3 means two sends are already out. Wait for one to finish or walk on the PC as for 4. 0 means walked green, the
  pictures in `--out` (or a `--dry-run` passed); 1 it refused the send, a step or the walk failed, or a run may still
  be going — read what it printed and the run's page before walking it anywhere else; 2 a wrong command or a form it
  refused (a phone walk, a bad script or pictures folder). A send never takes or holds the lock. Not for a walk still
  being written or fixed, a live walk or a phone walk: those stay on the PC, a live one that
  is long or would wait going to Claude's cloud (D4424, D4368).
- **Hand holds and changeover** (D228, D4032). Never take the checks lock by hand. `take` refuses and names
  `exec`. The merge lock is unchanged. Use `take`, `beat` and `release` with `RAPTOR_GATE_LOCK` naming
  `.raptor-merge-lock` each time (§"Push" and "merge live", D1746).
  Respect an older branch's hand-held checks lock (D4020, D4030). New walks, browser tests, unit files and
  installs wait. Use the send command first for a finished desktop walk (D3993). A new build warns and runs,
  counted, unless a heavy command is confirmed live.
  For either hand hold, refresh your own with `beat` during long work ([GATELOCK-STALE-LIVE]). Release at
  once with `release` on success or `release --failed` on failure or early stop so the time is excluded.
  Two hours without a beat is stale. Ask the holder before breaking a stale lock and report it.
  Use `release --force` only after the holder confirms the work ended (D302). Never remove the folder.
- **Changeover** (D4020). An older branch sees the heavy lock but misses its new "starting" protection (D4030).
  Its build records itself under step 2, its walks follow the old rules and its heavy run can start beside a
  new walk. New walks always wait for the lock. An older branch's heavy check also still waits up to two hours, holding the lock
  as it does, and does not see the line of waiting checks (D4430).
  Each open chat brings in the new script or uses GitHub before a heavy run. Repeat any failed heavy run from
  an older branch once before accepting the failure. Report the date the last open branch has the new script.
- The guard ([PUSH-LOCK-GUARD], D976) refuses unbooked full runs, light jobs and single browser test files started in the
  foreground with a limit under 6 minutes during another chat's heavy check (D4430), pushes landing on `main` and pushes during the branch's checks. In Bash and PowerShell it also
  refuses a command that sets `RAPTOR_GATE_HOLDER` by hand. The command inherits it from the launcher
  (D4030, D4032). When GitHub cannot be reached it lets a push through with a note. Keep these rules even
  without hooks.
- Parallel chats talk to each other so they never clash in anything: before changing a file or function another open
  chat's branch also changes (compare the branches: `git diff --name-only $(git merge-base origin/main <branch>) <branch>`),
  message that chat (`ListAgents`, then `SendMessage`) — what you will change there and what you will leave; answer
  the same when asked; settle an overlap between you at once; repeat what you promised in your own `HANDOFF.md` block.
  The merge order and "merge live" stay his — a chat never merges for another, and two never merge at once (the merge
  lock, §"Push" and "merge live") (D302, D60, D78, D1746; notes only: D1407, D3603, D1980).
- Docs-only changes skip the gates (`deploy.yml`'s list: `**.md`, `.claude/**`, `.impeccable/**`, the document-gate
  scripts `raptor-port/scripts/docsize*.mjs`, `backlog-archive.mjs`, `records-merge*`, and `docs-guard.yml` — on a push to `main` by
  its `paths:` list; on a pull request the run still starts, its first job skips the gates, and its last, "checks passed" ("quick
  check only" on a draft), always reports, so GitHub can require it beside the Docs guard, D4270 — `raptor-port/docs/gates-and-deploy.md`), but the Docs guard
  (`docs-guard.yml`) still runs on every pull request and every push to `main`.
  **Not on that list, though their names would put them there, because a test reads them or they go out with the app (`EXCEPT`
  in `raptor-port/scripts/ci/checks-passed.mjs`):** `held-by-tests.md`, `data-model.md`, `engine-rules.md`,
  `find-your-way.md`, `remarks-vocabulary.md`, `walk-scripts.md` (in `raptor-port/docs/`), `.claude/hooks/**`, `.claude/settings.json`,
  and everything in `raptor-port/public/`. A change to one runs every test. The test machines download no other `.md` file, so a new test that reads one fails there until it joins the list.
- The exemption covers the gates only. For when notes may merge by themselves, including a rules-diet step that
  only rewrites or shortens his rulings, follow §"Push" and "merge live" (D1407, D4623, D3603, D1980, D4230).
  A rule that governs the agent, a hook, a setting, a working guide or a workflow still needs his "merge live".
- A pull request that mixes code and docs runs everything (a draft the quick check) — and GitHub judges the whole pull request, so once it
  carries code even a notes-only push re-runs every gate (D151), or on a draft the quick check (D4701).

## Pull requests

- Do not watch pull requests: the harness auto-watches an opened one and floods his phone with check, review and
  Vercel `<wake>` blocks for little gain. Call `unsubscribe_pr_activity` immediately after opening any pull request;
  never leave one watched. This does not change the ship-to-live duty. An explicit "babysit this PR" ask overrides, for
  that pull request only.
- The app's "Auto-fix" is not left on either: found on, switch it off and say so (D1090).
- Reading the preview URL off the pull request once is not watching — fetch the link, then unsubscribe.

## The old wording of this file, its stories and worked examples with it — moved whole to `raptor-port/docs/archive/rule-files-2026-11-08.md` (D138, D1735)
