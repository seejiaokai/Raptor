# [PC-PLACES] step 2 — the evidence sheet (chat 385, 13 Dec 26)

**The change:** the walk lateness timer (`scripts/handpass/walk-late.mjs`), ports given out per walk
(`gatelock.mjs port`, 4600–4649), builds and unit runs counting themselves in his PC's shared record
(`scripts/pc-record.mjs`); counting only — the checks lock unchanged (D228 until step 4, D3994). Built by Astra (the
Model B trial), branch `claude/pc-places-step2-385`, pull request 973. The plan:
`docs/superpowers/plans/2026-12-13-pc-places-plan.md`; the reads: `docs/superpowers/briefs/2026-12-13-pc-places-step2-reads.md`.

**The tier: NONE for the app, a tool run for the tooling.** The eight questions, each NO: no money or OIL, no
published record, no saved app data (the record is the PC's, outside the app), no shared drawer, no new control or
mode, no new screen, no roles, no warning list — the change touches no file under `src/` but a test. What it can break
is every chat's build, unit run and walk on his PC, so its proof is those tools run for real, beside the gates and the
three blind code reads (medium risk: a fresh Opus, a fresh Fable in Astra's seat, the extra fresh Astra of his D4003).

**The roll-call — every place the change is drawn on, each a row:**

| Place | Has it | Proof |
|---|---|---|
| `npm run build` | counted (Vite's part; `tsc -b` is not) | a history line each run, no ticket left (host runs, 818 ms and 943 ms; Astra's 1,362 ms through `--add-dir`) |
| a unit test file (`npx vitest run <file>`) | counted as "unit file" | a history line, 5.1 s (host run) |
| the full unit suite, the gate set (`gatelock.mjs run`/`exec`) | counted, `lockOwn` marks the lock's own work | tests in `pc-record.test.ts` |
| `npm ci` / `npm install` | must not: npm runs the project's preinstall after the install, so it would measure nothing (GitHub's log) | the two scripts removed; a test refuses them |
| GitHub's runs (`CI` set) | must not register | tests; GitHub's run green on 643e244a2 |
| the traffic walk's driver | its port from `WALK_PORT`/`HP_URL`, its pictures from `HP_SHOTS`, the timer | the tool runs below |
| `lib.mjs`, `trk-lib.mjs` | the timer; `WALK_PORT` accepted, their old ports kept as fallback | tests (no walk of theirs this round — filed) |
| GitHub's walk job (`walk-trial.yml`, `walk-send.mjs`) | unchanged route; the send prints late pictures | `walk-send.test.mjs`, `walk-trial.test.mjs`, `desktop-only.test.mjs` |
| `gatelock.mjs status` and its readers | `free` unchanged; light work and ports listed when present | the host's runs; `push-guard.test.mjs` |

**The tool runs on his PC (the host):**
- Round 1 (13 Dec 26, about 04:40 UTC): port 4400 given (the old range), the build served there, the traffic walk's
  group 1 at desktop size — exit 0; its log word for word the second walk trial's baseline (times aside); 68 pictures,
  68 lateness lines, 4 marked late (worst 299 ms) — another chat's browser test run had taken the lock during the walk;
  with no port set the driver stopped with its message.
- Round 2, after both fix rounds (about 05:55 UTC): port 4600 given, the same group — exit 0; the log word for word the
  baseline; 68 pictures, 68 lines, 0 late (the driver's clock at most 26 ms; the page's own clock up to 324 ms on a quiet
  PC, which is why "late" is judged on the driver's clock until step 3 measures it); `WALK_PORT=4600` with a left-over
  `HP_URL` on 4196 refused with "HP_URL uses port 4196 but WALK_PORT is 4600"; one picture opened by the host (the
  Traffic window over the week, as the step expects). The port released and the server stopped by its port each time.
- Pictures in `D:/raptor-work/385-pcplaces2/walks/` (D3374), none kept: no picture decided anything the logs did not.

**The gates:** GitHub's run on 643e244a2 green (it was red on de6ea6ad5: four new tests needed files the unit job never
downloaded — fixed); the last commit's run is read before his look. On his PC: `pc-record.test.ts` 29/29, the gatelock
tests 54/54, the four `node --test` files 155/155, `tsc -b` and `npm run build`, docsize.

Walk: tool runs (no app surface touched) — the traffic walk's group 1 at desktop size, twice, on a given port; logs word
for word the baseline; the timer 68/68 lines; 0 faults by the runs, the reads' findings fixed in two rounds.
