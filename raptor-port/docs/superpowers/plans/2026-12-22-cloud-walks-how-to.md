# Sending a live walk to Claude's cloud — how, for every chat (22 Dec 26)

His word, 22 Dec 26: *"ok can we implement these on all chats. Since alot of jobs are waiting for one another and i want
them to start in parallel now and not be held up by my PC"*. The why, the figures and the two reads:
`2026-12-22-cloud-walks-plan.md` beside this file; where the two differ, this file wins. The rule: D4367. The first five cloud
walks across all chats are scored; keep the score (the end).

## When
- **Cloud:** a live walk, desktop or phone, whose wait on the PC is known to be over 5 minutes, or that has waited 5 minutes;
  the second Opus walker of a medium- or high-risk walk, at once, even when the PC is free. For now
  there is no limit on how many cloud walks run together, in a chat or across chats (his word, 22 Dec); the sizing step still
  sets how many walkers a job needs (the agent's reading).
- **The PC:** rows judging fit, wrapping or exact looks (the cloud's letters differ); any walk whose cloud start is refused.
- **As before:** a finished desktop script (`raptor-port/scripts/ci/walk-send.mjs`), heavy checks to GitHub first (D3994),
  each job's sizing, scenarios, roll-call and evidence sheet. Walkers are Opus for now (D4365): the first signs off, the
  second never does.

## Start it
`start_session`: `initiation` "user_asked", `target` "cloud", `environment` "raptor" for a phone walk (leave it out for a
desktop one), `context` "fresh". It starts from your branch as PUSHED. Never push while your pull request's checks run
(D151): push the same commit to a spare branch and name that commit in the order. The app refuses a start while he drives
the chat from another device, while the chat is off his screen, or on a turn another chat's message began. Do not work
round a refusal: walk on the PC, and note the refusal and its reason. Also give `title`, `prompt` (the order below) and
`background` (at least 80 characters): a call refused for a missing field is not a refused start, so fix it and call again. Never
use a helper with `isolation` "remote": it runs on his PC. Create no one-time cloud task: he has not answered that.

## The order — put all of this in the prompt
1. A live walk for `<job>`, not a bug check of its own: write no project records. Never stop to ask. Use no connector
   (Gmail or any other), only the repository and the browser.
2. `git fetch origin <full commit>` and check it out; print `git rev-parse HEAD`. From `raptor-port/`: `npm run pc -- ci`, `npm run build`;
   print the bundle's name from `dist/index.html`.
3. The clock at his offset, UTC+08:00, never a place's name; print the date the app shows.
4. Desktop browser: the installed one, `executablePath: '/usr/bin/google-chrome'`. Phone: in "raptor", with
   `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`. Start each browser script with
   `node --import=file://<raptor-port>/scripts/pc-browser.mjs`; close every browser from inside it, never `kill -9`.
   Swipes and drags by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), since WebKit's driver cannot swipe;
   untried in the cloud, so if they do not work, NOT DONE, for the PC.
5. The walker's brief and scenarios, whole, as for a PC walk (`raptor-port/docs/walk-scripts.md` §2). Anything on his D drive
   is not there: paste it in. Blind: no evidence sheet, no other walker's report.
6. Scenarios on fit, wrapping or exact looks: NOT DONE, left for the PC.
7. Push to the branch it is given: a folder `cloud-walk/` with `report.md`, the step log and EVERY picture. No pull request, never
   `main`. The repository is public: no personal details, tokens, environment values or place names.
8. The report: commit, bundle, the app's date, browser version, model and thinking level, start and end times, every scenario PASS / FAIL /
   NOT DONE with its picture, the number of pictures, its branch, and a last line "END: <done> of <planned>".

## When it comes back
- A note may come when its first turn ends; do not rely on it. Set yourself a check and read it with
  `mcp__claude-code-remote__list_events`. No report 60 minutes after it started: NOT WALKED, walk on the PC.
- Accept it only with everything in 8, the picture count matching, and from Opus 5.6 at medium thinking or above, high on
  medium or high risk, never max (D4365, D4227; neither can be set at the start). Otherwise: NOT WALKED.
- Copy its folder to `D:/raptor-work/<chat>/walks/<date>-<job>/` (D3391), check the count, open the deciding pictures. Then
  delete its branch and any spare branch, never the job's own.
- Reproduce each find on the PC before it counts. One that will not reproduce is written "cloud only", never dropped.
- The evidence sheet and the ledger row say which walker walked where, and any refusal.
- **The score, one line, to `D:/raptor-work/cloud-walks-2/score.md`:** date, chat, job, desktop or phone, minutes waited on the PC,
  minutes to start, minutes walked, finds, finds the PC walker had and it missed, refused or failed and why, cost (its tokens if shown,
  else his weekly figure before and after). At least one of the first five is a phone walk with swipes and drags. Cloud walks go
  on after the fifth until he rules.
- A fault later found, by anyone, in something a cloud walker passed: no new cloud walk until he has been told.
