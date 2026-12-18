# Brief — the browser cases of the Insights rules: prove the held ones, write and prove the missing ones (chat A279, 5 Dec 26)

You are a fresh Opus builder. You write BROWSER TESTS ONLY (Playwright). No app file changes are kept. Do not open
`HANDOFF.md`. Read this whole brief before the first command.

## What this job is

The owner ruled (D3306, D3307) that a built rule written out on a rulings page may leave the page once tests are
PROVED to hold every claim it makes. Helpers have listed the claims of the scheduler page's Insights lines; a few are
about how something LOOKS or where it SITS, which only a test that measures what the browser draws can hold. You do
two things: (A) prove the claims an existing browser test is said to hold, by breaking the app and watching the named
assertion fail; (B) write the missing browser cases and prove each the same way. The rules are built already: a new
case must PASS the moment it is written.

## Paths and the machine

- The claim lists (read the rows named below, not the whole files):
  `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/sort-G1.md` (lines 532, 538 and D558),
  `…/sort-G2.md` (line 536), `…/sort-G3.md` (line 537).
- The repository (READ ONLY, for a ruling's full row: `grep -h '^| D562 |' .claude/decisions-full/*.md`, the shell's
  grep): `C:/Users/User/projects/Raptor/.claude/worktrees/rules-pages-tighten-274-c678d7`.
- YOUR scratch copy — the only place you edit or build: `D:/raptor-work/a279/s4/raptor-port` (Git Bash:
  `/d/raptor-work/a279/s4/raptor-port`). An exported folder, no link to the repository. First restore it:
  `cd /d/raptor-work/a279/s4 && tar -xf ../base.tar`. Its `node_modules` is a link to the installed packages: never
  delete, move or reinstall it; never `npm ci`; never `npx playwright install`.
- Your log: `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/browser-proofs.md` (Write tool; save
  after every case).
- **Your port is 4391** — `E2E_PORT=4391` on every Playwright command. Check it is free first
  (PowerShell: `Get-NetTCPConnection -LocalPort 4391 -ErrorAction SilentlyContinue`). Other chats' previews hold
  4173, 4180 and others: never touch a server you did not start; stop your own BY ITS PORT
  (`Get-NetTCPConnection -LocalPort 4391 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`), never by a
  command-line pattern.
- **Build and serve yourself**, so each run tests the copy as it stands: `npx vite build > ../build.txt 2>&1; echo
  exit $?` (plain `vite build`: a break need not typecheck; for the BASELINE and the final run use `npm run build`,
  which typechecks too), then serve in the background: `npx vite preview --port 4391 --strictPort` (a background
  Bash call started with `cd "D:/raptor-work/a279/s4/raptor-port" && …` — a background command starts in another
  folder unless it moves there by the full path). Playwright reuses a server already on the port; with none there it
  would build and serve by itself — do not rely on that, a stale `dist` is the trap. After every app edit: stop the
  server by port, build, serve, then run.
- Run ONE spec file, one title at a time:
  `cd /d/raptor-work/a279/s4/raptor-port && E2E_PORT=4391 npx playwright test e2e/insights.spec.ts -g "<part of the title>" --project=raptor --workers=2 > ../pw.txt 2>&1; echo exit $?`
  and read the tail of `pw.txt`. Check the number of tests run is what you expect (a `-g` that matches nothing is
  not a pass). No full browser suite, no other spec files, no unit suite.
- **The checks lock.** One build-and-browser run at a time on this PC. The host has arranged your turn; you take
  the lock yourself and keep it alive:
  `node "C:/Users/User/projects/Raptor/.claude/worktrees/rules-pages-tighten-274-c678d7/raptor-port/scripts/gatelock.mjs" take "claude/built-rules-first-batch-274 — A279 browser proofs, scratch copy s4"`
  — go on only once it prints `gatelock: taken`; if it says the lock is held, STOP and report that (do not wait in a
  loop, do not run alongside). Run `… gatelock.mjs beat` before every build (a lock taken by hand goes stale without
  it). **Release it the moment you finish or are stopped, pass or fail:** `… gatelock.mjs release`, and say in your
  final message that you did.
- How these tests are written here: `e2e/app.ts` (the `login` and `go` helpers), `e2e/insights.spec.ts` (156 lines
  — read it whole; your new cases go at its END), the D562 case of `e2e/geometry.spec.ts` (search `D562 Insights
  cross`; read only that case and the helpers it uses). Sign-in is `ad` / `a` through `login(page)`.
  A slow machine is handled by waiting on what the test needs (`expect(locator).toBeVisible()`, `expect.poll`), never
  a fixed sleep (the owner's standing rule).

## Part A — prove the browser-held claims (break the app, the named assertion must fail)

| Claim | The test said to hold it |
|---|---|
| 532.1 after the Week Insights window is scrolled its close cross is still on screen, inside the window | `e2e/geometry.spec.ts` · "D562 Insights cross owns its hit target after modal scroll at 390 / 1440" · `expect(r.y).toBeGreaterThanOrEqual(r.boxTop);expect(r.bottom).toBeLessThan(700)` |
| 532.2 a tap on it lands on it and it closes the window | same · `expect(r.own).toBe(true)`; `await expect(page.locator('#insightModal')).toBeHidden()` |
| 558.4 on a phone the ellipsis button sits before search on the same row | `e2e/insights.spec.ts` · "D558 MENU01 geometry and actual menu hits at <width>" · `expect(measure.search.x).toBeGreaterThanOrEqual(measure.m.right)` |
| 558.9 at exactly 820 wide the ellipsis button is there | same, width 820 · `await expect(more).toBeVisible()` |
| 558.13 a desktop keeps its direct Insights button | same, a width above 820 · `await expect(page.locator('#insightBtn')).toBeVisible()` |

For each: baseline (passes on the untouched build) → break the APP so this one claim is false and as little else as
possible (the style sheet or the component — say which) → rebuild, serve, run: it must FAIL at the named assertion
(file, line, expected / received), not by a timeout elsewhere → undo, rebuild, it passes. One break a run. For a
breakpoint number (820): two breaks, one each side. Log each: the claim · the change (file, line, before → after) ·
the test, title, assertion · the three results. If the named assertion does not fail, the claim is NOT HELD by that
test: say so and write the missing case in Part B.

The first group's helper doubted that the D562 test scrolls at all (it sets `scrollTop=500` and never checks the
window moved). Find out: on the untouched build, at 390 and 1440, what is `scrollTop` after the test sets it? Log
the numbers. If it is 0 at either size, 532.1 and 532.2 are not held by it at that size.

## Part B — write and prove the missing cases

All new cases go at the END of `e2e/insights.spec.ts`, under one marker comment:
`/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */`
Do not change `e2e/geometry.spec.ts` at all (another branch is editing that file). Do not change an existing case.
A title starts with the ruling number(s) and says the claim in plain words; one claim, one named assertion with a
message; phone (390 wide, `isMobile`, `hasTouch`) AND desktop (1440) wherever the claim is about both, as the file's
own loops do. Measure what the browser draws: `getBoundingClientRect`, `elementFromPoint`, `scrollTop` — never a
class name or a style rule's text. Blue/red tracking is off by default: switch it on through the Logic page as the
file's existing cases do.

1. **532.3 + 532.4 (D562)** — with the Week Insights window really scrolled (make it tall: tracking on, Show all
   pressed, a short viewport; assert `scrollTop` is above 0 after scrolling, with a message), its close cross stays AT
   THE TOP of the window: its offset from the window's top edge equals what it was before the scroll (within 1px) and
   it lies inside the window's title bar; a tap at its centre lands on it; pressing it closes the window. Phone and
   desktop. (This also re-holds 532.1 and 532.2 tightly, in a file no other branch edits.)
2. **536.1 (D520, D529)** — the blue/red question sits BELOW its formation's area strip: after typing a DS cue in a
   formation's Remarks and leaving the box (as "D512/D515/D524/D532 …" in this file does on the Board), the
   question's top is at or below the bottom of that formation's area strip (find the strip's element in the app —
   `src/ui/board.ts` / the week builder; name the selector you used and why it is the area strip), within the
   formation's own width, and above the next formation. On the Scheduler Board AND on Edit Schedule's week; phone
   and desktop.
3. **536.2 (D520)** — with the question open, that formation's Remarks box is still in sight: inside the viewport
   (scroll it into view first only if the page would do so by itself), not overlapped by the question's rectangle,
   and `elementFromPoint` at the Remarks box's centre is the Remarks box (or inside it). Same four places.
4. **537.11 (D599)** — on Edit Schedule's week an open question waits on its day: open a question on Monday's
   formation; move the week to another day the way a person does (the desktop day arrow; on a phone the swipe or the
   day strip — read `e2e/weekswipe.spec.ts` for how this file's neighbours drive it) and back; the question is still
   there, under Monday's formation, and still answers (press Red: it goes, and Insights counts it red if cheap).
5. **537.10 (D535, D599)** — on the Scheduler Board, moving to another day ends an open question: open one on
   Monday's Board, press the Board's next-day control, come back: no question; the Remarks still offers "Choose
   mission role" when focused. (A unit-test writer may also be attempting this; write the browser case regardless.)

Prove each new case exactly as in Part A (passes when written; break; fails at the named assertion; undo; passes),
and log it. For a "stays where it was" claim make the break move it (e.g. un-stick the title bar so the cross
scrolls away). **If a case you believe is right FAILS on the untouched build, stop on that case:** do not bend the
test, do not touch the app; log exactly what the browser showed against what the page line says, with a screenshot
saved beside your log (`page.screenshot`), as a DISAGREEMENT for the host. A case still flaky after three honest
attempts at steadying it is dropped: say so, and its claim stays on the rulings page.

## Finishing

- Untouched app, `npm run build`, serve, then run the WHOLE `e2e/insights.spec.ts` once with `--project=raptor`:
  all pass. Run it a second time: all pass again (a flake check). Log both durations, and the file's duration
  BEFORE your cases (run the untouched file first thing, in Part A's baseline) — the owner is told what the new
  tests add to the checks.
- Stop your server by its port. Restore the app: `cd /d/raptor-work/a279/s4 && tar -df ../base.tar 2>&1 | grep -v -E 'Mode|Uid|Gid|Mod time' | grep -v -E 'node_modules|dist|test-results|playwright-report'`
  must list only `e2e/insights.spec.ts`. Paste what it printed.
- Release the lock. Leave `e2e/insights.spec.ts` in the scratch copy — the host copies it into the repository.

## Your final message (short)

Part A: a table — claim · proved / not held · the break in a few words. The `scrollTop` numbers. Part B: a table —
claim · title · assertion (line) · proved. Every DISAGREEMENT, every dropped case and why, the durations (the file
before and after), minutes spent, the restore check's output, and "lock released".
