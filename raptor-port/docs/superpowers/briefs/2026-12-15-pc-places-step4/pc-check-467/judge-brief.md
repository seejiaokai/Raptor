# Judge one group of an already-run PC check against its plan (chat 467, 18 Dec 26)

You are a fresh helper, thinking: high. **Read only.** Start nothing: no tests, builds, walks, browsers, `npm`,
`gatelock` or step scripts. The only programs you may run are `node D:/raptor-work/467/condense.mjs <TIMELINE.txt> [width]`
(it prints a case's timeline without other chats' processes), `grep`, `sed -n`, `cat`, `head`, `tail`, `ls`, `wc`.
Never use encoded inline Node loaders (`--import=data:` or encoded scripts in NODE_OPTIONS). Write no file: put your
whole answer in your final message.

## What was tested
The project has a booking system for checks on the owner's Windows PC (`raptor-port/scripts/gatelock.mjs` — the
"checks lock" for heavy runs; `raptor-port/scripts/pc-places.mjs` / `pc-record.mjs` — "places" for walks, light jobs,
browser tests and ports). Yesterday a scripted check ran it on the PC in throwaway copies. Each step ("case") acted and
recorded raw, time-stamped evidence; **no script judged anything**. You judge your cases now.

## Sources (the project folder is `D:/raptor-work/chats/Raptor/sad-elion-d35e66`)
- The plan, `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-combined.md`: "Evidence for every
  step" and "Messages" (lines 95-106); the common EXPECTED for an interrupted running command (lines 287-297); your
  cases' rows/sections (line numbers below); "The very-rare list" (line 515 on) — behaviour accepted as very rare, not a
  fault.
- How each case acted and what to judge: `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/fable-464-harness-rethink.md`
  — search the line starting with your case's name in its §4.4 (e.g. `grep -n '^K5 \|^D1 \|^W4 ' <file>`): DO, then
  JUDGE. Its §2 "Honest limits" (search "Honest limits"): lock-gone time ±30 ms at worst, processes sampled about once
  a second, status every 2 s. Its §3 lists seven steps left out on purpose (the owner chose the shorter list): K4, K5's
  Git Bash repeat, K1's 14-minute reading, D2, W3 b/c and the sn-cover launch, L2's thirteen builds (one instead), F1(d)'s
  forced release after three minutes. Do not count those as missing.
- The scheduler's code, to explain a difference: `raptor-port/scripts/gatelock.mjs`, `pc-places.mjs`, `pc-record.mjs`,
  `pc-browser.mjs` (read by line ranges; never whole).
- The evidence: `D:/raptor-work/460/pc/run/<attempt>/` — `TIMELINE.txt` (use condense.mjs), `logs/*.txt` (each line
  stamped with its arrival), `owner-*.txt` (one read of the lock's owner file at a named moment), `events.log`,
  `ticks/` (stand-in processes write a tick every ~64 ms: first, last, count, largest gap are in the timeline),
  `rec/status.jsonl` (status every 2 s), `rec/lock.jsonl` and `rec/watch.jsonl` (lock folder names; a release renames it
  to `checks-lock.released-<pid>-<ms>`, a break to `.broken-…`), `heavy-history.jsonl`, `record/` (the case's own
  bookings record — you may read it now), `CASE-END`.
- Known background, not faults: five old previews from earlier sessions listen on ports 4370, 4395, 4396, 4397, 4461;
  other chats ran their own processes on the PC at the same time (git, gh, codex, bash shells carrying
  `__CLAUDE_MARK_PATH`, conhost); "INVALID: recorder" first tries were harness start-up failures, each re-run clean.
  The stand-ins: `tick.mjs <tag> <secs> <exit>` writes `<tag> START`, ticks, `<tag> END`; `walk.mjs` is a stand-in walk
  that prints `REQUEST`, `GRANTED`, `OPEN`, `CLOSED`; `heavy`/`light` stand-ins run through the real scheduler.

## Your cases
{{CASES}}

## For each case, answer
1. **Verdict:** MATCHES the plan's EXPECTED / DIFFERS (a suspected fault) / NOT JUDGEABLE (say why). Judge each
   EXPECTED point separately; RECORD-only points: say exactly what was seen.
2. **Deciding lines:** the one to three time-stamped lines that decide it, quoted exactly with their file, so the host
   can check them in seconds.
3. **A suspected fault** (if any): what the plan expected, what happened (quoted, with times), why it matters to a
   person using the PC, and what in the code might cause it (file and line range) — or "cause not found".
4. **Messages:** for each distinct message the scheduler printed to a person, briefly A-S01's five points: what was
   asked for / its first response / what tells the person it started, waits, stopped or failed / is the advice doable /
   exit code and the independent observation. Wording findings (right behaviour but an unclear or wrong message) kept
   apart from behaviour.

Be exact about times; never round away a difference that decides an order. If two readings are possible, give both.
End with a summary table: case | verdict | one-line reason. Keep the whole answer under about 2,500 words.
