# Shipping — how a change reaches him (loaded in every chat)

Unscoped on purpose — a notes-only chat ships too (D140, D141, D390, D1735). This is the short form (D2460): every
rule, and the moment to open its steps. The steps, the commands and each rule's full wording are in
`raptor-port/docs/shipping-steps.md` under the same headings — **open the section a line names before you act on it,
never from memory.** The rulings behind each line are on `.claude/rules/decisions/how-we-work.md`; the traps of the
checks and the deploy are in `raptor-port/docs/gates-and-deploy.md`.

## "Push" and "merge live"

- Push a branch freely; ask before `main`. A branch push changes nothing official — once its pull request is open, one
  that changes the app gets its own GitHub preview link; Vercel builds `main` only (D3355, D3356, D3367) — so "push" and "merge
  live" are not the same thing (D60, D1407, D4623, D3603, D3608, D1980, D4230).
- Nothing reaches `main` without his explicit "merge live" or his "auto merge live" for the run, except for notes as
  set out here (D1093, D4063). A chat's notes go with its job's next merge on his "merge live". Merge notes alone
  only once at a notes-only chat's close or at once if he asks. Check the file list, merge once green and report it.
  Without waiting for the chat to close, merge each rules-diet step that only rewrites or shortens his rulings as a
  separate notes job once green and its blind reads find no meaning changed. Tell him what it rewrote or shortened
  (D60, D1407, D4623, D3603, D3608, D1980, D4230).
  An unattended run's notes wait till morning unless he gave "auto merge live" (D1093, D1980).
- **Before deciding a job ships as notes only, and before merging one, open the steps** — §"Push" and "merge live" —
  for the exact file list and the checks to run on his PC first. Rulings files, `HANDOFF.md`, `OUTSTANDING*.md`, evidence
  sheets, reference documents under `raptor-port/docs/` and raises of size limits in `docsize.mjs` (D4623; How we work's and its guide's in `how-we-work-room.md`, only after making room, D4502) can qualify,
  but unscoped rule files, working guides, hooks, settings, skills, agents, `.claude/launch.json`, anything under
  `.github/`, `AGENTS.md` and `raptor-port/CLAUDE.md` cannot (D1407, D4623, D3603, D3608, D1980, D4230).
- **Before every merge into `main`** — on his word, a notes-only one, an "auto merge live" run — **open the steps and
  follow the four there:** take the merge lock, check that `main`'s newest check of the app has not failed, timed out or been
  cancelled (one still running is fine; only a merge that mends it or puts the old version back goes onto a failed one;
  D4638, the agent's reading) and that the branch is level with `main`, `gh pr merge <PR> --merge --match-head-commit <the commit whose checks were read>` (never `--auto`), release the lock (D1746).
- Parallel chats never clash in anything and two never merge at once: each merges on his word, or by itself where the
  notes rule allows, one at a time; the later one brings `main` in first and renumbers its own clashing rulings; each
  keeps its own branch, ports and rulings range (D78, D228, D1746, D3994, D4000, D4020, D4021, D4032, D4186, D4430, D4851). How many chats work at once is his to decide —
  more than three or four is fine; no chat stops, refuses or flags a start for the count (the agent's reading, D3431).

## The loop, change by change

- Not held to the end: two to four related jobs of one area share one branch, one check and one merge on his "merge
  live"; a job he wants live at once goes on its own; nothing is piled up for one merge at the end (D1087, D485, D822).
- Finished jobs waiting on his "merge live" at once may merge as one — **open the steps first** (D822, D1930).
- Change → its own tests green locally → commit and push to the session branch (one open pull request accumulates the
  lot) → open the pull request into `main` as soon as the job is built, so its checks run during the walk or
  the read, whichever is first (D1086, D4692, D4701, D4851) → once the work is ready for his look, send him its GitHub preview link, built by the pull request's own
  run, its saved data kept till another preview opens; all links GitHub's, Vercel's on his ask (D3353, D3356, D3367).
- **One full check when the job is built, a quick one (about 5 minutes) at each save that fixes something, one full check at the end
  (D4701): open the steps before pushing the first fix.** The pull request opens ready: the full check. `gh pr ready <n> --undo`
  makes it a draft: each push is a quick check, and GitHub refuses to merge it. After the last fix bring `main` in, then `gh pr ready <n>`: the full
  check. "Green" means "checks passed" on the last pushed commit, its run ended, never "quick check only"; only then his look.
- The link and the pictures come whenever you need him to review something, and when the work is done — not after
  every push of unfinished work (D905, D906, D4301). Where the link is: the steps.
- **Never push while that pull request's checks are running:** any push, even of notes, cancels the run in progress
  and restarts it. Look first — the command is in the steps, and a push starts two runs, so read them all — then batch,
  and push when it has finished ([RUN-CHECK-BOTH-RUNS], D151, D870).
- Do not go quiet waiting on the checks or a preview: take the next change. Read the checks' results on your next turn
  and fix a red one then — never discover it at "merge live".
- A green pull request sitting open is the intended resting state. The link never gates the merge. Wait for his
  "merge live" unless the notes rule above applies or his "auto merge live" covers the run (D1093, D1407, D4623, D1980, D4230, D3603, D3608, D4063).
- Vercel is never your drive target: it sits behind his sign-in. Your surface is the local build and preview, the same
  bundle; the GitHub links are public, so you may open them too. The preview link is not a gate — correctness rides the
  gates.

## "Done" means LIVE — on the GitHub link, Vercel brought up to date

- The job's closing records are pushed before his look is asked for, written to be true once it is live. On his "merge
  live", merge at once if the full check on the last pushed commit is green and the branch is level with `main`; nothing is
  pushed between his word and the merge, except bringing `main` in when the branch is behind it (D1742, D78, D1746).
- Then carry it the whole way without checking in — **open the steps for how to read each:** the GitHub link shows the merge,
  within minutes where its files are proven to be exactly those that passed less than a day ago, else once `main`'s own run is
  green (D4638) → a READY Vercel Production deployment holding the merge, or its daily limit's refusal (its own message says so;
  any other failure is chased) → one notification, with the GitHub link, saying so if the repeat check is still running → done once
  `main`'s own run is green (the agent's reading). **If that run fails after the link showed the merge, tell him at once and open the
  steps** (D4638). A green check or a merged pull request alone is not done (D143). A build the limit refused is not waited for: the
  report says Vercel is behind; the chat brings it up to date once its limit allows, by the way [VERCEL-CATCH-UP] sets — open until
  built, nothing pushed to `main` for it meanwhile — no Promote asked of him (D2906, D3353, D3356, D3367).
- A merge whose every changed file Vercel counts as a note — the notes-only list, and anything under
  `raptor-port/docs/`, a working guide there included (`raptor-port/scripts/vercel-ignore.mjs`) — normally starts no
  build: `main`'s own run green as above, then confirm the skip (`raptor-port/docs/gates-and-deploy.md`, "A notes-only
  push skips its build") and report it merged, without waiting for a new READY; if it builds instead, wait for READY
  as above, unless its daily limit refuses it — then as above (D2032, D3353, D3356, D3367).
- Once a merge that changes how chats work is live (a rule, a guard, where checks run), send every running chat one
  line: what changed, what to do differently and where on `main` it is written (the last, the agent's reading). An
  ordinary app change needs none (D4401).
- His "merge live" (or "merge now") means his own look is done — never ask him about it again (D1640). If his look
  brings a change — or bringing `main` in to settle a clash changed this branch's own app code — the fix and its
  records are pushed together and his look is asked again (D1742, D1746).
- His "auto merge live" for a run covers all it produces, its records pull request too (D1093).
- Every stop that waits on him — the work done, a question, an answer, a look or any other input — gets one
  `PushNotification`, whether or not he seems to be watching: one line, plainly, never for progress, never twice for
  the same work (D1097); a repeat check that fails after the link showed the merge gets its own, at once, on an unattended run too (D4638, the agent's reading).
- An unattended run does not stop or notify for a question: it parks it in the run's one list and carries on; preview
  links and questions go in the closing report; one notification (a failed repeat aside, D4638), when the run ends or
  nothing authorised can continue (D596).
- Come back sooner only for a failed repeat the link already shows (D4638), a red check you cannot fix, a genuine question, or a merge he told you to hold. Waiting is
  not a reason — schedule a check-in, never report "still building"; a run is read once, near its measured end, never polled; a helper waits as D4550 says (D3357, D4550).
- His look on his phone is on the GitHub links, a job's preview then the main link; Vercel sits behind his sign-in,
  never given to the agent (D143, D2906, D3353, D3356, D3367).

## The checks

- While the repo is public, GitHub's run of a ready pull request, the same set as his PC's, is a full check; a job's last one is on its final files (how long
  it takes: the steps); on his PC run only the tests of what you change (several files, or a slow one, by the send to GitHub: D4851) and the build the walk drives (D1086, D1089, D902, D4701). A
  branch with no pull request, or one based on another branch, starts no checks. GitHub's machines download the
  project without the walks' pictures, which no check reads (D1091).
- Nothing merges until GitHub's full check on the branch's last pushed commit is green, never a quick one (D4701), and the rules above allow the merge
  (§"Push" and "merge live", D4063). Fix a red run before asking for his look (D1086, D151, D4851).
- A test or part that fails and then passes with no app file changed is named on the run's page by itself. The chat whose run
  names one looks into it that day: mends it, or files it by name (D4701).
- Once the repo is private again — at the handover to his IT side, not before (D3904) — the full check is back on his
  PC and his runner restarts — read the steps first (D89, D106, D1530).
- **His PC is shared by booked places. Open the steps before a heavy check, a walk, a browser test or an install** ([PC-PLACES], D228, D3994, D4000). Heavy checks go to GitHub first: his PC refuses one GitHub can run, any other heavy check runs with its reason recorded, and no wait for a free PC passes 5 minutes (D4430). On his PC a heavy check runs alone through `gatelock.mjs exec`, or `run` for the whole gate set. A check GitHub can run (the whole gate set, the full unit suite, several unit test files or one known to be slow (D4851), all browser tests, Tracker smoke, speed check, the adapted probes, the document self-test, a break-test list naming several files) is refused there unless the chat gives a true reason: it needs files or a sign-in only this PC has, tests Windows itself, or measures speed (D4430, the agent's reading). Any other (several chosen browser files, one probe, several `node --test` files) needs none from the chat. Never take the checks lock by hand. To keep the PC from the first heavy check to the last, give `exec` the checks as one command; one inside it that GitHub can run is refused the same way. The launcher releases the lock when its command ends, pass or fail. For a stale lock follow the steps. The merge lock is unchanged (D4030, D4032, D4430, D4081, D4184, D4224, D4225). Walks, including fanned-out walks, and single-file browser tests book places for their browsers, with room held back. Builds, one short unit test file and installs count as light jobs and never queue behind a walk unless a heavy check is already waiting for it, in which case new light jobs wait or are refused until that check finishes (D4186, D4430). A typecheck alone and work needing no place are never held or counted. A finished desktop walk script goes by itself to GitHub's Windows machines if the expected wait is over about 2½ minutes or unknown, by the steps' send command (D3993), and a live walk that is long or would wait goes to Claude's cloud (D4424, D4368). During the changeover an older branch's heavy run could overlap a walk. A browser started outside the usual routes may go uncounted (D4020, D4021).
- A guard refuses a full run without the lock, a build in the foreground while another chat holds it (in the background it
  waits its turn, D4430, D4851), a push that would land on `main` and a push while that branch's checks run ([PUSH-LOCK-GUARD],
  D976). It is a backstop, not the rule: every rule here is kept by hand all the same.
- **Before changing a file or function another open chat's branch also changes, message that chat** — what you will
  change and what you will leave — and settle the overlap at once; answer the same when asked, and repeat what you
  promised in your own `HANDOFF.md` block (how to compare the branches and reach the other chat: the steps); the
  merge order and "merge live" stay his, and a
  chat never merges for another (D302, D60, D78, D1746; notes only: D1407, D4623, D3603, D3608, D1980, D4230).
- Docs-only changes skip the gates. The Docs guard still runs. Only notes may merge by themselves, under the rule
  above (D4230). A rule that governs the agent, a hook, a setting, a working guide or a workflow still needs his
  "merge live" (D1407, D4623, D3603, D3608, D1980, D4230). A pull request that mixes code and docs runs everything (D151).

## Pull requests

- Do not watch pull requests: call `unsubscribe_pr_activity` immediately after opening one and never leave one
  watched; reading the preview link once is not watching. An explicit "babysit this PR" ask overrides, for that pull
  request only. The ship-to-live duty is unchanged.
- The app's "Auto-fix" is not left on either: found on, switch it off and say so (D1090).

## The full wording of this file, as it stood until 24 Nov 26 — moved whole to `raptor-port/docs/shipping-steps.md` (D2460); older wording, `raptor-port/docs/archive/rule-files-2026-11-08.md` (D138, D1735)
