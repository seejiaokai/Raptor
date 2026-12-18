# Fresh Fable — the read and adjustment of the three guide lines of [CHECKS-ON-GITHUB] fix round 2 (D3473) — chat 370, 12 Dec 26

A fresh Fable helper read the three changes of commit a752f913c against the code and rulings, once, and adjusted two (walk-scripts.md §9's two bullets, shipping-steps.md's bullet); the bug-check order's clause unchanged. Saved word for word from its hand-back by script. Both of its claims about the code were checked by the host before use (`gh run view` does not print the table, `--log` does; a `find` not exactly once is SKIPPED).

---

Fresh Fable read (D3473) of the three guide changes in commit a752f913c. Nothing edited, staged or committed. Checked against `raptor-port/scripts/handpass/breaks.mjs`, `raptor-port/scripts/ci/breaks-plan.mjs`, `raptor-port/scripts/ci/probes-gate.mjs`, `.github/workflows/breaks.yml`, `walk-trial.yml`, `deploy.yml`, the full rows of D3500, D1797, D3970, and one real past run of the break job (48959994378, read only).

## 1. `raptor-port/docs/walk-scripts.md` §9 — the two new bullets

ADJUSTED:

```
- **`breaks.mjs` runs the list's guard tests unbroken first, and counts a break CAUGHT only from vitest's own report:**
  a failed assertion in a test that passed unbroken. A timeout, a file that did not load or ran no test, or guards
  already failing unbroken is ERROR, never CAUGHT; a break whose `find` is not in its file exactly once, or whose file
  is gone, is SKIPPED. Any break not CAUGHT ends the run red (exit 1), on his PC as on GitHub ([CHECKS-ON-GITHUB],
  D3500).
- **A unit list can run on GitHub's machines instead, split across up to eight** — the branch pushed with the list and
  the code it breaks: `gh workflow run breaks.yml --ref <branch> -f list=scripts/handpass/breaks/<list>.json
  [-f only=1,4,7] [-f machines=4]`. Read the run's summary — on the run's page, or printed in its `report` job's log
  (`gh run view <id> --log`): one table, every break's result and machine, red unless every break is CAUGHT and every
  machine reported; each machine's results: `gh run download <id>`. Nothing broken leaves a machine. Browser and walk
  lists stay on his PC for now ([BREAKS-BROWSER-ON-GITHUB]).
```

What changed and why:
- First bullet, SKIPPED: the draft named only "file is gone". The code (`hitsOf` and the loop in breaks.mjs) also skips a break whose `find` is found zero times or more than once — the commoner case as code moves — so the draft understated it. Everything else in that bullet is true of `verdictOf` and of the exit code.
- Second bullet, how to read the result: `gh run view <id>` does not show the summary table. I ran it on a real break run: it lists only the jobs, the annotations and the downloads. The table is on the run's web page and is also printed in the `report` job's log, which `gh run view <id> --log` does show (confirmed on the same run). The rest of the bullet matches the workflow: up to eight machines, the start command, the read-only token, browser and walk lists refused.

## 2. `raptor-port/docs/bug-check-order.md` §8 item 4 — the added clause

UNCHANGED — true and as short as it can be (a unit list may run on GitHub, split across machines; a pointer to the walk-scripts section, which carries the detail), and it contradicts nothing in §8. One note on form only: the line it sits on now runs well past the file's usual width because the old sentence continues on it; rewrap if the file is kept to a width.

## 3. `raptor-port/docs/shipping-steps.md` §The checks — the new bullet

ADJUSTED:

```
- GitHub's run holds the six adapted browser probes and the speed check too, as steps of its Tracker job
  (`scripts/ci/probes-gate.mjs`; either failing turns that job red) — no longer only on his PC, by hand. The break
  tests (`breaks.yml`) and the walk trial (`walk-trial.yml`) are started by hand, never by a push (D3500); walks stay
  on his PC (D1797, D3970).
```

What changed and why:
- "that run" became "GitHub's run": the bullet just above is about downloads, so "that run" had nothing near to point at.
- "whenever the full check runs" is dropped: the probes are steps of the Tracker job and run whenever it does, so the phrase added words and no fact.
- Added the script's name and that a failure of either turns the Tracker job red — the one thing a reader facing a red Tracker job needs, and it is what `probes-gate.mjs` and the step do.
- "no longer on his PC by hand" became "no longer only on his PC, by hand": the PC job in deploy.yml still runs the same gate once the project is private, and the script can still be run on his PC, so "no longer on his PC" said more than the code does.
- The hand-started jobs and the rulings are right: both workflows start only by hand, D3500 put walks behind a trial, D3970 answered it (no walk moves for now), D1797 stands.

## Facts found false in the code itself (not in the wording)

1. `.github/workflows/breaks.yml`, header: "then read the run's summary (`gh run view <id>`)" — that command does not print the summary table (checked on run 48959994378). It should say the run's page, or `gh run view <id> --log` for the `report` job's printed table. The draft bullet copied this.
2. `raptor-port/scripts/ci/breaks-plan.mjs`, header usage line: `report <plan.json> <results dir>` leaves out the third argument (the list) that the workflow passes and `main` reads; the usage message at the foot of the file has it. Small, comment only.
3. Not in the three changes, but in the same section of shipping-steps.md and in `.claude/rules/shipping.md`: GitHub's run is given as "about 6 minutes". deploy.yml's own note on the probes step puts the Tracker job at about 8.3 minutes with them, and that run's longest leg at 7.7. The "about 6 minutes" figure looks out of date; worth re-measuring on this branch's next green run and correcting, as its own change.
