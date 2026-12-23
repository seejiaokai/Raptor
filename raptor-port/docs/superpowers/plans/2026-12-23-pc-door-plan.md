# [PC-DOOR] The PC's one door: the redesign (plan 2, D4430, 23 Dec 26)

By a fresh Fable designer, for an Opus builder (D4340). It replaces the first plan (kept as `2026-12-23-pc-door-plan-first.md`, not to be built) whole. His words and the night's figures: `../briefs/2026-12-23-pc-door-his-words.md`. The two reads it answers: `D:/raptor-work/pc-door/read-fable.md`, `read-opus.md`.

**Checked 23 Dec 26** by one fresh Opus against both reads and the code (`D:/raptor-work/540/read-plan.md`): sound with changes, no redesign. The host (chat 540) reproduced the main ones and wrote all of them into the text, marked **[C]**.

**Goal (his four fixes):** (1) the PC refuses what GitHub can run and says how to send it, small jobs run alongside, the rest has a reason on record; (2) no wait for the PC passes 5 minutes; (3) dead and stuck tests stop blocking the PC by themselves; (5) a record that answers who used the PC, who waited and what should have gone elsewhere, with one morning summary.

**Risk: high** (the guard and the booking code every chat runs through). No app code, nothing on screen; the PC check (§6) is this job's walk.

**Marks:** **[P]** proved today by reading the code or by a scratch trial in `D:/raptor-work/pc-door/design/`; **[R]** proved by a reader's trial; **[A]** assumed, with what proves it or what stands if it fails.

**Never unsafe, unchanged:** two heavy checks never run together; a heavy check never starts beside a booked browser, build or install; no live booking is dropped from outside. The lock, its "starting" line, `holderGone`, the beat, the merge lock, D4188's two hours on a busy record and every accepted very rare problem (D4187, D4223, D4234, D4236) stay as built.

## 1. Why two parts of the first plan were wrong

1. **The door asked the wrong witnesses.** It decided from the command's text and from a reason the chat typed. Text cannot see inside a script, a loop or a filter, and a typed word cannot be checked. So it could be passed with `no-route`, walked round by dropping `exec`, and had no true answer for a mixed script. The facts sit elsewhere: each runner knows what it is about to run (vitest its real file list, Playwright its files, the smoke and the probes their own name), and git knows whether GitHub can take this folder. Plan 2 asks there.
2. **Two short clocks were laid over mechanisms built for the opposite.** The lock is taken first and held while waiting: right when a wait may last two hours and always ends in a run, wrong at 5 minutes, when it shuts the PC for a wait that ends in nothing and keeps no turn. And a booking's process number was taken for the work itself: true for a walk's own browsers, false for a build's or install's programs, a walk's helper programs and Playwright's workers. Plan 2 waits without holding, and frees a dead place only where "owner gone" means "work gone".

## 2. The design

### 2.1 The door: who may have the whole PC

**One rule: the whole PC is given only by `door()`.** The three things that take the checks lock call it (`exec`, `run`, `startHeavy`), and a runner that finds itself inside a hold asks it again. Nothing is sorted from text, and no reason travels in the environment (no `RAPTOR_PC_WHY`).

**On GitHub the door does not exist [C].** With `CI` set nothing is asked, booked or refused; that check stays the first line of every runner's setup, of `requireExclusive` and of the preload. (`exec` and `run` have no such check and need none: no workflow calls them.)

| The check, and who knows it is one | GitHub's way | At the door |
|---|---|---|
| Several unit test files: vitest's own setup, from its real list of files | the sender | refused, with the send line |
| The unit suite (vitest, no file); all browser tests (Playwright, no file); the gate set (`run`); Tracker smoke, speed check, probes (their own first line, `requireExclusive`); the document self-test (by its name) | the pull request's run | refused: "push" |
| Several chosen browser files; one probe (`probes/run.cjs`); `node --test` files; any other command given to `exec` | none yet | runs, reason `no-route` |

**The reasons (his short list): five, three typed.** Typed with `exec … --why <r>` or `run --why <r>`, only what the chat alone can know: `private` (needs files or a sign-in only this PC has), `windows` (tests how Windows itself behaves), `timing` (measures speed). Found by the door, never typed: `no-route` (the table), `copy` (GitHub cannot take this folder: no git, no commit shared with `origin/main`, or no sender script; two git calls, made only when the door is about to refuse) [P: `tests-send.mjs` `snapshot()` needs git and a commit shared with `origin/main`, so there the send line could not work].

`door(kind, { files, why, cwd })`, in order: a typed reason that is one of the three → run (any kind; it is recorded with the command and listed in the summary); any other typed word → exit 2, the list printed; no GitHub way → run as `no-route`; cannot send from here → run as `copy`; else refuse (§2.6).

**Where it is asked.**
- **`startHeavy(kind, pc, facts)`** (vitest with several files or none, Playwright with anything but one file): before it joins the line. Refused: it throws, the runner prints the message and stops, nothing ran.
- **`requireExclusive(command, kind)` outside a hold never lets the script run [C]:** it prints the door's refusal, or the `exec` line where the door would allow it, and exits 1. Its callers are six: the five in §4 and the two picture settings in `setupBrowser` ("chosen browser files").
- **Inside a hold:** vitest's setup, `setupBrowser` and `requireExclusive` read the hold's `why:` line. `no-route` means the hold was given to a command nobody could read, so they ask the door for their own kind and may be refused there. A typed reason or `copy`: run. No `why:` line (an older launcher): run. This one check closes pipes, `&&`, loops, list files and scripts.
- **`exec`**, in order: inside its own hold → run the command, environment unchanged; no `--why` and the command books for itself → run it with no lock (its runner books a small place or browser places, or meets the door); the command is, word for word, one the pull request's run covers (`docsize-selftest.mjs`; `npm run smoke:tracker | perf | probes:adapted`; `npm run test:e2e` or `npx playwright test` with no file) → `door(<that kind>)`, so it is refused before it closes the PC [C]; anything else → `door('other')`, print "not read: anything inside it that GitHub can run will be refused", then the line and the lock.
- **`run`** → `door('gate set')`.

**"Books for itself"** is a strict list; a miss only costs a hold, never a count. All must hold: several words, or one string of plain characters (letters, digits, `@+=:,./-` and spaces; no `%`, no `\` [C]) with at most a trailing `> file` or `2>&1`, which mean the same in cmd and sh; run from this checkout's own `raptor-port`; `CI` not set where `exec` runs, and the first word the tool itself, no `NAME=` before it, because a runner that sees `CI` books nothing [C, proved]; the tool, through `npx` or not, is `vitest [run]`, `playwright test` with exactly one file (more than one keeps `exec`'s hold and its free port [C]), `npm test` or `npm run build | build:powerapps | pc | test | test:e2e | e2e:quick | e2e:leave`; no `--config`, `-c`, `--root`, `--dir`, `--prefix`, `-C`, `--workspace`, `-w`. So one unit file, a build, an install (`npm run pc -- ci`) and one browser file asked through `exec` run as the small jobs they are [P: each books in its own process: `pc-record.mjs` `setup`, `pc-places.mjs` `main` and `setupBrowser`], and a folder filter is counted by vitest itself, not by a reader of words.

### 2.2 The guard (`.claude/hooks/push-guard.mjs`)

It keeps its reading (`needAt`). Five changes:
1. **Three more shapes need the lock**, so a script cannot walk round unnoticed: `node --test` with two files or more, a folder, or none; `node …docsize-selftest.mjs`; a shell given a script file, or the script file itself (`.sh .bash .ps1 .cmd .bat`), whose text, one level deep with comment lines out, names the self-test or has a `node … --test` line with two files or more, or with files it cannot count (a variable, a pattern, a folder, none). A script that names only vitest, Playwright, a build or an install passes: each part books, or meets the door, by itself. An unreadable file passes, as everywhere in the guard.
2. **Its refusal of a heavy command uses the door's own words** (§2.6): the send line, or "push", or the `exec` line. With the PC free too. It prints the send line only when every word is a whole `src/….test.ts(x)` name; for a folder or part of a name it lets the command go, and vitest's own setup refuses it with the real list [C].
3. **A small job beside another chat's live hold waits by itself.** Started in the background, or with a limit of 6 minutes or more, it is let through and its own booking waits (§2.3). In the foreground it is refused with the one line that says so [P: a hook sees `tool_input.run_in_background`, `bg-cwd-guard.mjs:74`; A: `tool_input.timeout` likewise, as the tool's own field — a test fixture pins it]. So no refusal of wait loops is built: their cause is gone, and `status` ends with "do not poll".
4. "Held by … (N min)" counts from the hold's `started:` line, not from its last beat.
5. Each refusal writes one `refused` line to the record (§2.5).

### 2.3 Waiting: 5 minutes, a line, nobody shut out for nothing

| Who is there | A new walk or browser test | A new small job | A new heavy ask |
|---|---|---|---|
| The lock is held (finishing small jobs, or running) | waits | waits | joins the line |
| The first ask in line waits for a walk to end, lock free | waits | waits (D4186, as ruled) | joins the line behind it |
| The first ask in line waited for a check that has just ended, lock free | waits | goes (the 3 seconds of W3) [C] | joins the line behind it |
| A heavy ask's chat is away, its place kept | goes | goes | goes; the one away stands first again when it asks |

- **W1. Every wait for the PC ends at 5 minutes:** `take` (the lock and the small jobs' finish together), and `book` for a walk, a browser test and now a small job too, counted inside `book`'s own loop. Time spent on a busy record is not counted and keeps D4188's two hours. The merge lock keeps its own wait.
- **W2. A heavy ask waits in a line and holds nothing.** Its entry is a file of its own, `line/<id>.json` in the record folder (first asked, branch, session, process number, what, how many asks, and whether it waits for a walk), written only by its owner, so it needs no shared writer. While it waits it touches the file every 2 seconds; "waiting right now" means touched within 10 seconds by a process that is not gone (ESRCH), so a killed ask stops counting at once [C]. Equal times go by id. A line folder that cannot be read counts as nobody waiting: the lock still decides.
- **W3. It takes the lock only when it can use it:** the lock is free (a dead or stale one broken as today), no earlier ask is waiting right now, no walk or browser test is booked, no small job whose program has ended is still booked, and at least 30 seconds of its 5 minutes are left. **An ask that found the lock held takes it only after seeing it free for 3 seconds running [C]:** small jobs look every second, so those waiting get in between two checks (at most 4 fit), and new walks do not. Without this, checks asked back to back shut every small job out for as long as they last (a model of an hour: 39 small jobs run today, 0 under the plan as first written; `D:/raptor-work/540/read-plan/overlap.mjs`). Then it waits for the small jobs to finish, as `drain` does today, and runs. A walk that slips in between the look and the take is waited for, as today.
- **W4. While the first ask in line waits for a walk or browser test to end, new walks, browser tests and small jobs wait; while it waits for anything else, only new walks and browser tests do** (`admission` reads the line folder when the lock is free) [C]. That is D4186 as he ruled it (a check "already waiting for" a walk), now also true for the seconds before the lock; the case he was told of then (a walk that needs a build while a check waits for that walk) now ends at 5 minutes, not two hours. An ask whose chat is away blocks nobody.
- **W5. The place is kept 15 minutes.** When the same chat (its session, or its branch where the session is unknown) asks the same command again within 15 minutes it takes up its first time and stands ahead of every later ask. Only an entry nobody is waiting on now can be taken up, by one atomic rename to the new ask's id, so two helpers of one chat never share a place; the second joins as new. Whoever reads the line clears entries over 15 minutes old [C]. The place counts among heavy asks only: walks and small jobs that came meanwhile are waited for.
- **W6. It leaves at once, not after 5 minutes, when the record says the wait cannot succeed:** the holder's usual finish (`expectedLeftMs`, as `status` already reads it) or a booked walk's (its kind's usual length) lies past the limit, or a booked walk or browser test of no known length is already over 5 minutes old, or a small job whose program has ended frees its place only later than the limit (within the limit it waits in line, lock not taken) [C]. The message says when to ask again.
- **W7. A give-up never becomes "run uncounted".** The error is an `InvalidBooking` with `busy: true`; of the three places that swallow errors, `startJob` (a build) and `vite.config.ts` `buildStart` learn to rethrow it, and the npm branch of `pc-browser.mjs` already rethrows that kind [P: all three read today]. B7 of the ownership plan (a delayed grant runs a build uncounted) stands.
- **W8. A busy record when a heavy ask reads the bookings** fails at once as today ("PC record busy"), with its place kept and its own outcome in the record.

`exec` exits 75 on a give-up. `run` and a test runner cannot promise a code, so the first words are the signal: `PC BUSY — NOT RUN`.

### 2.4 Dead and stuck places

- **D1. Dead.** A booking written by this code carries `v: 2`. In `update()`, a `v: 2` ticket whose owner's number gives ESRCH (nothing weaker) gets `deadAt` stamped on the ticket itself, once and for good, and is dropped when that stamp is 60 seconds old for a walk, 120 seconds for one browser test file and for one unit test file [C]. The stamp is made after the point where `update` notes what it read, or it is never saved; the drop comes before the port clean-up [C]. Never dropped early: a ticket without `v` (older code), a build or an install, an older small-job record (`light/*.json`), a walk marked `children`. They keep today's 15 minutes. A reused number reads as alive, the safe side [R: ESRCH, EPERM and reuse measured by the Fable reader].
  - Why those two: a walk's own browsers hang on its pipe and exit when it closes; a stopped runner's workers ran on "up to about a minute" (D4234) [A, both: the PC check kills each owner alone; a kind whose programs outlive its figure is taken out of the table and keeps 15 minutes].
  - Why a unit test file: vitest's own process books it and its workers hang on it [A: the PC check kills vitest alone]. On 23 Dec one such dead place held a heavy check back for 15 minutes while the plan was being read.
  - Why not a build or an install: `pc-places.mjs` `main` books, then starts tsc, vite or npm as programs of their own, which a kill of the owner alone leaves running [P]. No "uncertain" mark is needed: an owner still alive keeps the 15 minutes by its live number, and one that is gone has closed its own browsers' pipe.
- **D2. `children`, written while healthy.** Before a walk's owner answers its first helper program (`acceptChild`), it writes `children: true` on its ticket, retried until 2 seconds after the helper connected, its wait for a slot included [C] (inside the helper's own 3-second wait for that answer); if it cannot, the helper is refused. A walk with no ticket (inside a heavy run, or uncounted) has nothing to mark.
- **D3. The late browser (chat 528's jam).** In the preload, outside a heavy hold, when the entry file is named `*.test.*`: if it opens a browser by the guard's own static read (`opensBrowser`) or `WALK_BROWSERS` is set, its places are booked before the file loads (`prebookWalk`: the group made as `bookWalk` makes it, with no slot). Otherwise its first launch makes one try and fails at once, naming `WALK_BROWSERS=1`. So no wait happens inside a test and no browser opens after a test has given up. The one try also fails on a busy record or a processor over 90%; its message says so. **Its limits [C]:** a pre-booked group holds the number declared, one by default, so a file that opens two browsers at once is refused the second with the exact `WALK_BROWSERS=<n>` to set (today two launches in one turn are counted together); the guide says it. A test file started inside a walk (`RAPTOR_WALK_GROUP` set) or with `CI` set is not pre-booked. [P: under `node --test` the preload runs once, in the test file's own process, with `argv[1]` the file, and a 2.5 s wait there did not trip a 1 s test limit; the same under plain `node` — `design/pre.mjs`, Node 24.21. No test-context variable is read.]
- **D4. The close that never returns (chat 536's jam).** The tracked `browser.close()` rejects after 60 seconds, and the group is marked failed and ended there and then (`group.end()`) [C]. A script that goes on to end by itself is still kept alive by the browser it could not close, so the rejection alone would leave its booking refreshed until D5; ending the group stops the refreshing, and the place comes back in 15 minutes, or in one if the script is stopped. The walk is not a pass. It changes only a close that has not returned in a minute [A: that walk's browser came through the counter; its booking was being refreshed, so it did].
- **D5. The backstop.** A walk's or browser test's own timer ends it when its booking is 45 minutes old, by the route a lost booking already takes (`expire` → `lost`: browsers closed, the walk failed, places returned, the limit named). Nothing is dropped from outside. It replaces the first plan's 20 minutes for `node --test` files and needs no way to tell a test from a walk. Not on a cloud machine (`CLAUDE_CODE_REMOTE` set), which has its PC to itself [C; A: the cloud sets it, else the how-to says 45 minutes].

### 2.5 The record, the summary, `status`

`door.jsonl` in the record folder (a sandbox can write there), one line per event, all through `note()`: one append, never throws, the command cut to 300 characters with setting values removed (`NAME=…`).

| Event | Written by | Holds |
|---|---|---|
| `ask` | `exec`, `run`, `startHeavy`, before the line | id, kind, what, reason, branch, session, the chat's number if `--chat <n>` was given |
| `end` | the same, as it ends | id, outcome (`ran`, `gave-up`, `record-busy`), waited, ran (from the hand-over, the launcher's own clock), exit code |
| `refused` | the door, the guard | kind, GitHub's way, what |
| `waited` | `book`, when a wait passes 10 s or gives up | job type, kind, length, for whom, outcome |
| `inside` | `book` on an inherited answer, and vitest's and Playwright's setups inside a hold, which never reach `book` [C] | the holder, kind |
| `dropped` | `update()` (D1), the timer (D5) | type, kind, branch |
| `morning` | `report --morning`, after it has printed | |

An `ask` with no `end` is an ask stopped mid-way (the Bash tool's 2-minute limit). The lock's own history file is left as it is: no `running:` line, nothing older code must read differently.

`gatelock.mjs report [--since <time>] [--json]`, the last 12 hours by default, in plain words, by branch and by chat number where given: (1) **had the whole PC**: minutes by chat and by reason, the five longest, each typed reason with its command; (2) **waited**: by chat, asks, minutes, give-ups (three or more marked), stopped mid-wait, small jobs and walks too; (3) **sent to GitHub by the door**, by kind; (4) **should have gone elsewhere**: `no-route` holds by kind (what a new GitHub way would free), holds in which only small jobs were seen (worded so, and never a hold whose command or script names `node --test`, which leaves no line [C]), holds in the lock's history with no `ask` line (chats on older code); (5) **dead or stuck**: places dropped, walks ended at 45 minutes, bookings over 30 minutes old now. `report --morning` prints since the last `morning` mark, then writes the mark; a later caller is told "given at 05:10 by <branch>" and shown what is new since. `--since` shows any window again, so nothing is lost with a caller that dies.

`status`: the hold's true age (from `started:`); when it is finishing small jobs, which ones; the line (who, asked when, waiting now or away); each booking's age, and "program ended, frees at HH:MM" for a stamped one; last line "Do not poll this: a job asked for now waits its turn by itself."

### 2.6 The words chats read (one builder, `say()`, used by the door, the guard, `take` and `book`)

Every message names the next step for a Claude chat, a helper in a copy and Codex in a sandbox.
- **GitHub can run it, several unit files:** `PC DOOR — NOT RUN HERE (D4430): GitHub can run these <n> unit test files.` / `Send them, in the background (about <m> min): node "<checkout>/raptor-port/scripts/ci/tests-send.mjs" --chat <your chat's number> --files "<src/a.test.ts …>"` (the sender by its full address, so one line works in either shell [step 2]; paths cleaned to `src/…`; over 10 minutes by `minutesFor`, as many lines as it takes, at most 3, the sender's own limit; past that, "push" [C]; "a test-name filter is not sent: the whole files run" when one was given) / `Cannot push from here? Run the files one at a time (each is a small job), or list them in your report for the host.` / `Only if it must run on this PC: node scripts/gatelock.mjs exec "<branch> — <what>" --why <private|windows|timing> -- <command>`.
- **GitHub can run it, a whole check:** `PC DOOR — NOT RUN HERE (D4430): the pull request's own run does this (<kind>). Push, never while its checks are running, and read its run; with no pull request into main, open one (a branch without one, or based on another branch, runs no checks).` / `Cannot push from here? Name it in your report for the host.` [C] Then the same last line.
- **Needs the lock, no GitHub way (the guard):** `LOCK GUARD (D4430): a full check run needs the PC to itself, and GitHub cannot run this one yet. In the background: cd "<dir>" && node "<gatelock>" exec "<branch> — <what>" -- <command>. It waits up to 5 minutes and keeps its place. One test file at a time needs no lock. Cannot take the lock from here? Name it in your report for the host.` [C]
- **A give-up:** `PC BUSY — NOT RUN: waited <n> min for <who> (<what>, booked <age> ago; free in about <N> min | finish time unknown).` Then by job. Heavy: `Your place in line is kept for 15 minutes. Do other work; ask again with the same command in about <N> min, in the background.` (the third time: `Name it under Not checked in your closing report.`). Small job: `Ask again in about <N> min, in the background. One unit test file can also go to GitHub: <send line>.` Walk: `A live walk goes to Claude's cloud now (D4370): <how-to>. A finished desktop walk script goes to GitHub: scripts/ci/walk-send.mjs. Fit, wrapping and exact looks stay here: ask again in about <N> min.` Browser test file: `Ask again in about <N> min.` A holder with no `why:` line adds `It runs older code: ask its chat to bring main in.` A booking over 30 minutes old adds `It may be stuck: tell its chat.` All end `Do not loop or poll: every ask waits by itself.`
- **While it waits** (the first line `take` and `book` print): `WAIT — <job> waits for <who>, up to 5 minutes. In the foreground? Stop it and start it in the background.`
- **A small job in the foreground beside a live hold (the guard):** `LOCK GUARD (D4430): another chat's check has the PC (<who>, since HH:MM). Run this again in the background, or with a limit of 6 minutes or more: it waits its turn by itself, up to 5 minutes, then says where to go.`
- **No write access to the lock:** `Cannot take the PC lock from this sandbox. Run its test files one at a time (each is a small job), or list the command in your report for the host.`

## 3. The numbers

| Figure | What | Why |
|---|---|---|
| 5 min | every wait for the PC | D4430 |
| 2 s | a waiting heavy ask's look (was 30 s) | 88 of 117 gaps between holds last night were under 30 s [R]; the line, not luck, now sets the order |
| 10 s | "waiting right now" | five missed looks |
| 3 s | the lock seen free before a waiting ask takes it [C] | three looks of a waiting small job |
| 30 s | the least time left worth closing the PC for [C] | small jobs' median length is 12 s |
| 15 min | a place in line kept | the figure a silent booking already lapses at |
| 5 min old | a booked walk not worth waiting for | of 1,144 passed walks and browser tests in 7 days, 90 in 100 ended within 1.4 min and 99 in 100 within 3.8 [P: `design/read-history.mjs`, read-only] |
| 60 s, 120 s | a dead walk's; a dead browser or unit test file's place | a browser leaves with its pipe [A]; D4234's measured minute, doubled [A] |
| 60 s | a browser's close | a close takes seconds |
| 45 min | the backstop | twice the longest passed walk in 7 days (21 min; 1 of 1,144 passed 15), three times D4370's line |
| 6 min | the Bash limit a waiting small job needs | 5 and a margin |
| 10 s | a wait worth a line in the record | small jobs' median length is 12 s [P] |

`PC_WAIT_MS` shortens the 5 minutes for tests, and is read only when `RAPTOR_GATE_LOCK` names a disposable lock. A model of W1 to W6 on the Fable reader's case (a 12-minute walk, then a check that can only run here, small jobs every 90 s, walks every 2 min): the first plan's rule shut the PC to new work for 9.0 minutes of the check's wait, plan 2's for 4.5 and sent nothing away; the check started 3.5 minutes later (`design/turn-model.mjs`; a model, not the code).

## 4. Files and functions

| File | What changes |
|---|---|
| `raptor-port/scripts/pc-door.mjs` (new; node's own modules and `ci/tests-form.mjs` only) | `ROUTES`, `door`, `insideDoor`, `booksItself`, `scriptNeedsLock`, `say`, `note`, `readNotes`; the line: `joinLine`, `touchLine`, `leaveLine`, `waitingNow`, `aheadOf`; moved whole from the guard: `launches`, `opensBrowser`, `files`, `VALUED` |
| `scripts/gatelock.mjs` | `tryTake` writes `why:` (above `waiting: drain`, which `handOver` needs last); `take` on the checks lock: W1 to W6, W8, options `why`, `what`, `waitMs`; `exec`: its four cases, `--why`, `--chat`, "who" skips their values, exit 75; `run --why`; `status`; `report`; `ELSEWHERE`'s words; usage; the no-access words in `tryTake` |
| `scripts/pc-places.mjs` | `createPC({ door })`; `admission` (W4); `book` (W1, `waited`, `inside`); `PcBusy`; `startJob` (W7, D5); `update` (D1), tickets get `v: 2`, `mark`; `acceptChild` (D2); `monitor` (D4); `prebookWalk` and the one try (D3); `browserRequest` says whether files were named (none, default settings: all browser tests; else chosen files); `startHeavy(kind, pc, facts)`; `requireExclusive(command, kind)`; `drain(until)`; `record` adds the branch |
| `scripts/pc-browser.mjs` | D3 (its catches already rethrow an `InvalidBooking`; a test pins that for a give-up) |
| `scripts/pc-record.mjs` | `setup`: the file list first, then the door, outside and inside a hold; its own "Several test files…" line goes |
| `vite.config.ts` | `buildStart` rethrows `busy` |
| `probes/run.cjs`, `probes/adapted/run-all.cjs`, `probes/perf-port.cjs`, `scripts/ci/probes-gate.mjs`, `scripts/tracker/smoke.mjs` | one word each: their kind, to `requireExclusive` |
| `scripts/ci/tests-send.mjs` (line 188) | words: "send again, or run the files one at a time" |
| `.claude/hooks/push-guard.mjs` | §2.2 |
| `.github/workflows/deploy.yml` (the "PC bookings and push guard" step) | `scripts/pc-door.test.mjs` added after the two names there (`R2 M7 PR build…` pins how the line starts); the held copies beside `scripts/ci/checks-passed.mjs` changed with it if that step is in one [C] |

`docsize-selftest.mjs` is not touched (another test reads its source); it is known by name.

## 5. The build, in order (each fault first shown by a failing test)

0. **The shared pieces.** `pc-door.mjs` gets the three moved functions; the guard imports them. Proof: the guard's tests unchanged and green. Review: no (a move).
1. **The door** (§2.1). Tests first. In `scripts/pc-door.test.mjs`: every kind with no reason, each typed reason, an unknown word, a folder with no git, with no `origin/main`, with no sender; "books for itself" for each tool and each thing that stops it (`--config`, a folder option, another checkout, a quote, a pipe). In `pc-fixes.test.mjs`: three unit files in a tiny repo that has an `origin/main` are refused, nothing runs, the send line holds vitest's own three files; a folder filter the same; inside a `no-route` hold refused, inside `--why windows` run, in a folder with no git run as `copy`; `exec` with one unit file never makes the lock folder; `exec` inside its own hold runs at once; `--why banana` exits 2 with no lock. With `CI` set: each runner's setup, `requireExclusive` and the preload do nothing, and `exec` with one or several unit files still takes the lock; `CI=1 npx vitest run a b` as one string too [C]. `requireExclusive` outside a hold exits 1 for every answer of the door [C]. **Review after: yes**: every later step rests on it, and a wrong refusal stops every chat.
2. **The guard** (§2.2). Tests first in `push-guard.test.mjs`: each new shape refused with the PC free and held; a script naming only vitest and a build passes, an ordinary script passes; the send line appears with the PC free; a small job beside a hold passes in the background and with a 6-minute limit, is refused in the foreground; the hold's age comes from `started:`. Review: no; the final reads cover it.
3. **Waiting** (§2.3). Tests first: the Fable reader's case (a booked 12-minute walk, then a heavy ask: the lock folder never appears; a small job asked meanwhile waits while the ask waits and is granted within 2 s of its leaving); two asks keep their order across a give-up; an away ask blocks nobody; **two overlapping asks and one small job: the small job runs between them [C]**; two helpers asking the same command at once keep two places [C]; an ask whose process is gone blocks nobody at once [C]; a dead small job's place: the lock is not taken [C]; `take`, and `book` for each job type, give up at the limit with the first words, `exec` with 75; time on a busy record is not counted; W6's cases leave at once (the 12-minute walk of the case above has no known length, or W6 answers first); a build's give-up through each of the three catch sites is an error, never "uncounted"; 'Fix2 2 paused writer bounds…' stands. **Review after: yes**: the lock's safety.
4. **Dead and stuck** (§2.4). Tests first: the jam's own, with no real browser: a launch whose wait outlasts its test's limit leaves no browser open and no place booked, once pre-booked and once by the one try; a `v: 2` walk ticket with a dead owner is there at 59 s and gone at 61, a browser test file's at 119 and 121; a unit test file's as a browser test file's [C]; kept 15 minutes: no `v`, a build, an install, `children`, a live number (these pass before the change too: guards, not failing-first); a number reused after the stamp stays dropped; 'R5 edge a stopped parent…' gains a look at 61 s; a helper is refused when `children` cannot be written; a close that never returns, its stand-in holding a live child program, rejects at 60 s, no pass is recorded and the booking is no longer refreshed [C]; a 45-minute booking ends itself. Review: no; §6 proves the figures.
5. **The record** (§2.5). Tests first: each event's line; an `ask` without `end`; `report --json` from a fixture shaped like the night answers the three questions and counts older-code holds; `--morning` twice; `status`. Review: no.
6. **The guides**, with their own two readers (Astra, then a fresh Opus: D1761, D3468): `shipping-steps.md` §The checks (also "One `node --test` file…", and "Before such a merge": the unit tests that read documents go by the sender or one file at a time); `.claude/rules/shipping.md` §The checks; `AGENTS.md` 52 to 54; `codex-guide.md`'s sandbox lines; `gates-and-deploy.md` 228, 247, 444; `how-we-work-when-needed.md` 107; `file-map.md`; the overnight guide's morning report (one line: `report --morning`); `gatelock.mjs`'s header; the old `exec` line in the comments of four break scripts under `scripts/handpass/`.
7. **The PC check** (§6), then the build's blind reads at high risk, his look at one summary, his "merge live".

**Fixtures.** The door is always on, whatever the lock, and no environment setting turns it off. It reaches the runners through the object they already take: `createPC({ door })`, the real one by default. Today's tests call the runners' setup in this checkout's own folder (by grep: 13 `setupBrowser(` and 2 `setupUnits(` in `pc-fixes.test.mjs`, one test in `pc-record.test.ts`), where the real door's answer would hang on that machine's git; their `pc` helper passes a stand-in that allows. That is a fixture-only change, listed. Tests of the door pass the real one and a tiny repo with an `origin/main`. **Tests expected to change, each by D4430 and each named in the closing report (D4303):** 'R2 M7 guard lets the booking tests run' (it expected the two files together to be allowed; now together they need `exec`, each alone still passes); 'D4370 a refusal while another chat holds the PC…' (a small job in the background now passes; GitHub is named with the PC free too); 'D4370 the PC status says…' (words); any test that waits out two hours in `book` or `take`; `tests-send.test.mjs` where it pins line 188. **And [C], in `pc-fixes.test.mjs`:** 'D4020 old lock closes admission first…' and 'S12 a killed waiting launcher…' (they expect the lock while a walk is booked: W3 leaves it free, the small job still held back by the line); 'a heavy command losing its lock while waiting…', 'S7 same chat is not the heavy command', 'Fix2 12 waiting holder…' and 'R5 edge a delayed handover…' (their stand-in PC gains the reading of bookings `take` now makes; what they expect stays); 'P6 F5 run stops at a gate…', 'Blind 2 interrupt must not start another gate' and 'passes the holder to every run child…' in `src/pc-record.test.ts` (they start `gatelock.mjs run` as a program of its own: `--why windows` is added, what they expect stays); in the guard's, 'a walk holds no lock…' and 'the lock: a full run needs explicit membership…' (the refusal's new words). 'P7 G1…' stays as it is, by W2's rule for a process that is gone. **Stop rule:** any other test that goes red is brought to the planner before it is touched.

**As built, where it goes past or beside the text above (chat 542, 23 Dec 26):**
- **Step 1's read** (one fresh Opus, high: sound with fixes, `D:/raptor-work/542/read-step1.md`), all nine findings reproduced as failing tests and fixed. New by it: a found reason `cloud` (`CLAUDE_CODE_REMOTE` set: D4430 is about his PC); a kind `break tests`, whose GitHub way is `breaks.yml`, asked once by `handpass/breaks.mjs` before it breaks anything; `exec --in <folder>`, so a printed line works from any folder and in either shell; inside a hold the refusal names the command that was given the PC; vitest and Playwright end a refusal with 2 and a give-up with 75, their own lines and stack left out; an interrupted small job gets two seconds to hand its place back.
- **Step 2:** the shell reader moved whole to `pc-door.mjs`; a one-line bash function (`run() { node --test … }`) and `bash -c` inside a script are read too. Tried read-only on 1,047 script files of the chats' job folders: 46 need the PC, none wrongly. A script that runs its files one by one through a variable is asked for the lock as well (it cannot be told from one that runs them side by side). The `refused` line waits for step 5.
- **Step 3** (tests: `scripts/pc-line.test.mjs`): a heavy ask's first look at the bookings goes through the writer (W8, 'Fix2 2…' stands); its later looks every two seconds do not, so they never keep the record busy nor end a good wait on a moment's contention; the 30 seconds of W3 count only while a small job is running, so a PC with nothing on it is taken to the last second; W6's first case (the holder's usual finish past the limit) ends a walk's, a browser test's and a small job's wait at once too.
- **Step 3's read** (one fresh Opus, high: sound with fixes, no redesign; no way found to run two heavy checks together or one beside a live booking; `D:/raptor-work/545/read-step3.md`), all eight findings reproduced as failing tests and fixed. What now differs from §2.3: **W3**, the 3 seconds are left after every release, whoever asks next (a file `freed` in the record folder), so one chat's checks run back to back no longer shut small jobs out (a chat's own next check starts 3 seconds later); **W5**, a kept place is claimed by an exclusive create, not by the rename alone (two helpers shared it in 39 of 40 rounds); **W6**, an ask also leaves at once for a walk past its usual length and over five minutes old, for a live small job over five minutes old (its lock would have shut the PC for nothing), and for any place that frees too late whatever else is booked beside it. Also: a browser run that holds the PC waits five minutes, not two hours, for a quiet processor; a record folder that refuses writing twice gives the no-access words; the limit is kept on a clock nobody can set back (not in `book` or `drain`: rare, left); an ask that has waited says how long. Four behaviours no test watched have one now, each shown to fail with its behaviour taken out (`D:/raptor-work/545/mutants.mjs`).
- **Fixtures changed with it, what they expect unchanged:** 'registers one unit job at the root across both projects…' (`pc-record.test.ts`: its checks follow each other in one program, so the 3 seconds between two are set to none) and 'direct Chromium launches share the declared group…' (the fixed processor reading; it ran out of time on a busy PC).
- **For the closing report (D4303):** step 3 also changed the 'deadline' case of the lock's fault tests from two hours to four minutes, which the plan's list does not name.
- **Step 4 (chat 545; tests: `scripts/pc-dead.test.mjs`, 19 of 26 red before it, the other 7 guards):** a waiting heavy ask also writes a dead booking's end and gives its place back, since nobody else may be looking; a dead walk is reported as ended with the moment it frees, never as stuck, so the ask waits its minute; the exact `WALK_BROWSERS` figure counts every browser asked for in the same turn; the close's 60-second timer keeps no program alive by itself. The one node test file the static read takes as opening a browser today is `ci/desktop-only.test.mjs`.
- **Booking tests changed by step 4, beyond the plan's list (D4303):** 'Fix4 4 only the owner renews even when a child opens near expiry' and 'Child waits for a local place and reuses it without changing the group' expected the owner's booking unchanged; they now expect it unchanged but for `children: true`, which D2 writes. "a browser of another folder's Playwright is counted once" gained the fixed processor reading (a fixture; it expects the same).
- **Step 5 (chat 545; tests: `scripts/pc-report.test.mjs`, 15, all red before it):** the summary is a file of its own, `pc-report.mjs`; a booking dropped at 15 minutes is written too, its reason "15 minutes with no sign of life"; an ask's line carries its process number, so one still running is never counted as stopped; the guard's own refusal of a check GitHub cannot run is written with no way, and not counted as sent away.
- **Step 6 (chat 547):** the guides, as listed, and beyond the list: the guard's line in `.claude/rules/shipping.md`, `walk-scripts.md` (places after an exit) and `gates-and-deploy.md`'s two-hour waits, speed-check line and first trap. The four break scripts' comments were left: the `exec` line each gives still works as written, since the door finds `no-route` for them by itself.

## 6. The PC check (his PC, one at a time; a disposable lock and record except the last; real browsers only in 3)

1. **The door.** Three unit files in this checkout: refused; the printed line, pasted with the chat's number, comes back PASSED from GitHub. One unit file and a build through `exec`: no lock appears, each books a small place, both run beside a stand-in walk.
2. **Waiting.** With real processes: an ask beside a booked walk takes no lock; it gives up at the shortened limit with 75; its second ask stands ahead of a later one; a small job in the background waits and then runs.
3. **Dead.** A real Chromium walk and a real WebKit walk, the owner alone killed (`taskkill /F /PID`, no `/T`): no browser program left at 60 s, the place back in about a minute. One Playwright file, its runner alone killed: no worker left at 120 s. One unit test file, vitest alone killed: the same [C]. A walk with a helper program keeps its place 15 minutes. A kind that fails leaves D1's table before go-live.
4. **Chat 528's jam**, with the main folder's preload by its `file:///` address: a `*.test.mjs` with a 12-second limit while the PC is held 72 seconds: booked before the first test, the test passes, no browser left. The same file with its launch hidden: fails at once, no browser.
5. **Chat 536's jam.** A stand-in whose close never returns, holding a live program: rejected at 60 s, the booking no longer refreshed, the place back 15 minutes after its last beat [C].
6. **The summary** from a copy of the night's lock history and a day of lines, read for plain words.
7. **Last, on the real lock:** `status`, one small job through `exec`, `report`.

## 7. Changeover

- New code reads old locks and bookings as today. Older code ignores everything new: `line/`, `door.jsonl`, the `why:` line, `v`, `deadAt`, `children` [R: old writers re-save whole tickets and read owner lines by name].
- **A chat on older code** still takes the lock when it is free and waits up to two hours holding it, and its walks do not see the line. All on the safe side: a new ask may be overtaken, and a wait behind an old hold ends at 5 minutes saying "it runs older code". The summary counts old holds. It ends as each chat brings `main` in.
- **The main folder's copy** (`C:/Users/User/projects/Raptor/raptor-port/scripts/`), which older checkouts name by file address for the preload: the host brings the main folder level with `main` at go-live, before the message below. Check 4 of §6 uses that address.
- **At go-live, one line to every running chat (D4401):** heavy checks GitHub can run are refused on the PC; what must run here goes through `exec`, with `--why` when GitHub could run it; every wait ends at 5 minutes, so run it in the background and never loop; bring `main` in; the morning report calls `report --morning`.
- **When the repo goes private (D3904)** the full check returns to his PC: the "pull request's run" rows of `ROUTES` are switched off in that one table. Noted on [PC-DOOR].

## 8. Left out, and why

- **GitHub ways for one browser file, chosen browser files and `node --test` files** (fix 4; chat 536's item). Until then they hold the PC as `no-route`, and the summary says for how long.
- **A `github-failed` reason and its receipt.** After NO RESULT a chat sends again, or runs the files one at a time as small jobs. One reason fewer, no new file, nothing taken on a chat's word.
- **Freeing a dead small job early:** unproved (D1). Cost: a killed build can hold a heavy ask up to 15 minutes; the give-up says when it frees. The way in, if the summary shows it matters: `main` writes its programs' numbers on its ticket and the rule needs all of them gone.
- **A stuck small job** (a hung install): nothing can stop one from outside safely. `status`, every give-up and the summary name it.
- **Reading scripts inside `exec`**, and a script that calls another script (D4021's known gap, unchanged). Such a hold shows in the summary as "only small jobs ran".
- **A refusal of wait loops, a `running:` line, any sorting by text:** each patched a cause that is now removed. **A limit on how long one hold may last:** the summary will show whether one is needed.
- **Turn-taking between overlapping heavy asks and waiting small jobs,** and letting small jobs run while a check waits for a walk (the other choice of D4186): the record now counts those waits; each would be one condition in `admission`.
- **Housekeeping:** `door.jsonl` grows by well under 1 MB a day; `report --morning` moves it aside past 10 MB.

## 9. Every finding of both reads (F: `read-fable.md`, O: `read-opus.md`)

| Finding | Result | How |
|---|---|---|
| F1a older small-job records dropped at 60 s | Taken | D1 touches only `v: 2` tickets; never `light/*.json`, never a small job |
| F1b a small job's programs outlive its owner | Taken (its second way) | small jobs keep 15 minutes; §8 gives the way in |
| F1c a walk's helper still has a browser; `uncertain` is written too late | Taken | D2: `children`, written while healthy, before the first answer |
| F1d Playwright's workers run on about a minute | Taken | 120 s for one browser test file |
| F1 a version and the dead time on the ticket; sticky; reuse | Taken | `v: 2`; `deadAt` on the ticket, stamped once |
| F1 the browsers' exit unproved; the clash with R3 | Taken | §6 check 3, with a fallback per kind; the narrowing named in §10 |
| F2 the 5-minute drain shuts the PC for nothing; a PC-only check gets no turn | Another way | W2 to W6. Its first way is W6. Its second (a longer wait in the background) is not taken: every wait ends at 5 minutes |
| F2 small jobs get through only by the 30-second poll | Taken [C] | the 3 seconds of W3, and W4 holding small jobs only while a walk is waited for |
| F3a a small job through `exec` can escape the count | Taken | "books for itself": this checkout's `raptor-port`, no folder or settings option, `CI` not set [C] |
| F3b a give-up can become "run uncounted" | Taken | W7, three places, B7 kept |
| F3c no sort for one browser file, a walk script, an install | Another way | nothing is sorted: what books for itself runs with no lock |
| F3d a nested `exec` waits on its own ancestor | Taken | `exec`'s first case |
| F4 "under `node --test`" undefined; the variable is inherited | Another way | D3 goes by the entry file's name [P]; no variable is read |
| F4 one try against D4188; a busy processor; the words | Taken | D3 says both; D4188's narrowing named in §10 |
| F4 the limit inside `book`'s loop, not raced round it | Taken | W1 |
| F4 a pre-booked file that hangs; a 20-minute end is door-made | Another way | no 20-minute rule; D5 at 45 minutes for every booking of browsers, the limit named |
| F5 the main folder's copy; old `exec` at two hours | Taken | §7 |
| F5 the lock's history would mix two lengths | Another way | no `running:` line; the run's length is the launcher's own, in `door.jsonl` |
| F6 the sorter reads another shell; pipes and `&&` pass | Another way | only "books for itself" reads text, characters alike in both shells (no `%`, no `\`) [C]; a hidden check meets the door inside the hold |
| F7 "who" takes `--why`'s value | Taken | `exec` skips `--why`'s and `--chat`'s values |
| F7 exit 75 not promised by `run` or a runner | Taken | the first words are the signal |
| F7 a busy record needs its own outcome | Taken | W8 |
| F7 one line at the end; small jobs' waits unrecorded; setting values saved | Taken | `ask` and `end`; `waited` from `book`; values cut |
| F7 environment switches on the real PC | Taken | no `RAPTOR_PC_WHY`; `PC_WAIT_MS` only on a disposable lock |
| F7 the guard's "N min" is the beat's age | Taken | §2.2 (4), `status` |
| F7 a loop refusal misses script files and Monitor, must spare the merge lock | Another way | no loop refusal; its cause is removed |
| F7 the Bash tool's 2-minute limit | Taken | §2.2 (3); every printed line says "in the background" |
| F7 a stuck live booking that is not a `node --test` one | Taken for browsers | D5; a stuck small job is said in §8 |
| F7 claim the morning after printing | Taken | §2.5 |
| F its five corrections of "Today" | Taken | stated here as they are |
| F simpler 1: `exec` books the small job itself | Not taken | `exec` books nothing: the command's own runner books, one path with or without `exec`, and `book` records the wait once |
| F simpler 2, 3, 4: no `RAPTOR_PC_WHY`; the runner sorts itself; `children` | Taken | §2.1, D2 |
| O-S1 walking round by dropping `exec` | Taken | §2.2 (1). And nothing is gained by it: what GitHub cannot run is asked no reason; what it can meets the door in its runner |
| O-S2 `no-route` is an open pass | Another way | never typed; inside a `no-route` hold each runner asks the door |
| O-S3 a mixed script has no true reason | Another way | it needs no `exec` and no lock: the guard passes it, each part books itself. Under `exec` it holds, and the summary says "only small jobs ran". A true D4032 run types the reason of its heaviest part |
| O-S4 a give-up keeps no turn | Taken | the place kept (15 minutes, not 30); no lock for a wait that cannot succeed; a 2-second look; the message says when; a third give-up goes to the closing report |
| O-M1 a reader's copy has no way out | Taken | `copy`, found by the door; "the checkout" is the folder the command runs in |
| O-M2 the printed GitHub line often fails | Taken | §2.6: the chat's number the one blank, cleaned paths, split at 10 minutes, a dropped filter said |
| O-M3 a folder filter sorts wrongly and loops | Another way | vitest counts its own files and the refusal lists them; no reason passes through the environment |
| O-M4 one browser file and an install have no row | Taken | "books for itself" |
| O-M5 the small job's refusal teaches loops | Taken | §2.2 (3); `status` says do not poll |
| O-M6 the record cannot answer his three questions | Taken | §2.5: the guard's `refused` lines, every job's waits, the chat's number where given, "should have gone elsewhere", older-code holds |
| O-M7 reasons taken on the chat's word | Another way | `github-failed` dropped; the three typed reasons are listed with their command for him to see |
| O-M8 guides and messages left out | Taken | step 6 and §4 |
| O-M9 Codex is told what it cannot do | Taken | the sandbox line in every door message; the lock's no-access words; `door.jsonl` and `line/` in the record folder |
| O-M10 the notes-only merge check | Taken | step 6: by the sender, or one file at a time |
| O small: the morning caller; a private repo; no pull request; one test needing a quiet PC | Taken | §2.5; §7; §2.6; `--why` always takes the lock |
| O small: tell him the size of the gain | Taken | §10 |
| O simpler: the door checks facts; a "books itself" sort | First taken | the second is answered at O-S3 |

## 10. For the owner, and for the host's records

**Nothing here changes what he was promised, but five limits must be said [C: 4 and 5 from the check of D4430's words].** Five things to tell him in plain words before "merge live"; I recommend each as designed.
1. A check that can only run on his PC is sent away after 5 minutes like everything else, but keeps its place for 15 minutes: asking again, it goes ahead of every full check that asked later. Walks and small jobs that started meanwhile finish first [C].
2. A walk or browser test that has held its place for 45 minutes is ended as failed, so that a stuck one cannot block the PC; the longest good walk in the last week took 21 minutes.
3. The size of the gain: on last night's figures between a fifth and a third of the time the PC was held leaves it at once (66 of 345 minutes by the door's own rows, up to 47 more where a script hid unit test files) [R: the Opus reader's count]. About half, the database limits test's own files, stays until GitHub has a way to run them (fix 4), and the morning summary will show it.
4. A small job or a full check that hangs while its program is still running is not ended, only named in the status, the messages and the summary. And where GitHub has no way to run a check, the PC runs it and records that by itself, asking the chat for no reason. A chat can also type one of the three reasons for a check GitHub could run, and the PC takes its word; the summary lists each one with its command.
5. The morning summary comes with an overnight run's report and whenever he asks; a morning with neither brings none by itself.

**For the host** (readings on D4430's row to restate, narrowings to mark; rule words by Opus, checked by a fresh Opus): a dead place returns after 1 minute for a walk's own browsers, 2 for one browser or unit test file, 15 otherwise; there is no "GitHub failed" reason (send again, or one file at a time); the door finds two reasons itself and a chat types three; the 20-minute reading becomes point 2; inside a test file a launch with no booking fails at once, on a busy record too (narrows D4188 there); D1 narrows the ownership plan's R3 (D4030) for those three kinds; D4186 is narrowed only by the 5 minutes and by an ask that has left the line. `shipping.md`'s line on the guard ("a build while another chat holds it") changes with the build: only a build in the foreground with a short limit is refused.
