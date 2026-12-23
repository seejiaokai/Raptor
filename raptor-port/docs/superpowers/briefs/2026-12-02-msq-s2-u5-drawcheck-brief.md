# U5 — the drawing check: brief for one fresh Opus helper (chat 232, 2 Dec 26)

You run the drawing check (his D1494, D1495) for S2 step U5 on Admin → Users. You did not build U5. First line of your
final reply: the model you run on (name and id).

## What to compare
The build of `claude/msq-s2-u5-232` at `8aa2f12be`, frozen at `D:/wt/u5-dist-8aa2f12be` (bundle `index-B7GzD9Y1.js`) —
never rebuild it, never build at all. Against:
1. **His answered drawings** (C6 of the U5 brief), drawn on the running app by chat 230:
   `raptor-port/docs/mock/2026-12-01-msq-s2-u5-questions/` — `q57-rec1-{d,p}`, `q59-rec-{d,p}`, `q59-rec2-{d,p}`,
   `q60-rec1-{d,p}`, `q61-rec1-{d,p}`. Read that folder's `REPORT.md` whole first ("How it was made", "The one drawing",
   "Drawn on the running app", "Redraw under D3081"); its kit (`u5-lib.mjs`, `u5-world.mjs`, `u5-stage.mjs`,
   `u5-draw*.mjs`) made the worlds by presses and drew each picture. Where the kit replays, record its drawings into a
   part list as U4's did; where it cannot, say why and check by eye, side by side.
2. **The older drawings** decision 9 of the brief names, by eye where no replayable script exists:
   `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/` `s2-23-{d,p}` (the Outgoing and Incoming headings and
   rows ONLY — its People list is set aside by D3081), `s2-08`, `s2-09` (its page half), `s2-13`, `s2-14`, `s2-37`,
   `s2-06` (the first heading under the top row at the gap "Waiting for access" has — D3004, D3006), `s2-34-{d,p}-lands`,
   and `j6-d-A-149`, `j6-p-149`, `j6-d-A-142`, `j6-p-142`, `j6-d-A-fold`, `j6-p-fold` for the page's order and the
   headings' look only (not the left column's jumps — U6's — nor a man from another squadron under Incoming, which is
   the Transfer step's, C5).
3. Not checked in U5 (C5): `q56t-rec-*` (Viper from 142).

Read the U5 brief's head sections first (`raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u5-brief.md`:
"Red team folded", "Drawn on the running app", "Waits for him", "Orchestrator's decisions" with C1–C8) and the full rows
of D3081–D3086, D3004, D3006 (`grep -h '^| D3081 |' .claude/decisions-full/*.md` in the shell). How the check is done:
`raptor-port/docs/walk-scripts.md` §10, whole, and U4's spec `raptor-port/scripts/drawcheck/specs/msq-s2-u4.mjs` with
its report `raptor-port/docs/img/handpass/2026-12-01-msq-s2-u4/drawcheck/report.md` — copy their shape.

## How
- Desktop 1536 wide at 125% (a browser started at 1.25 device scaling) and phone 402 wide (WebKit, touch) — both.
- Every difference over about 2px in place, size, colour or text alignment is listed with a marked picture beside the
  approved one; each named intended (a ruling or the brief says so — cite it), or a difference for the host.
- The build's worlds are made by presses on the build under check (the kit's own presses), never by typing into the
  browser's storage or the developer tools.
- Serve the frozen build yourself on port **4771** (check it is free first):
  `cd D:/wt/a232-u5/raptor-port && npx vite preview --outDir D:/wt/u5-dist-8aa2f12be --port 4771 --strictPort`;
  stop it by its port when done. The checks lock is held by the host for this — do not take or release it.

## Where things go
- Spec: `raptor-port/scripts/drawcheck/specs/msq-s2-u5.mjs`; records of his drawings:
  `raptor-port/docs/mock/2026-12-01-msq-s2-u5-questions/drawcheck/`; the check's report and pictures:
  `raptor-port/docs/img/handpass/2026-12-02-msq-s2-u5/drawcheck/report.md` (+ `drawcheck-eye/` for the by-eye sheets).
  Scratch only in `D:/wt/a232-u5/raptor-port/.tmp/u5-dc/` (make it).
- Do not commit, push, build, or edit any app or test file, `HANDOFF.md`, the evidence sheet, or any file outside the
  three places above. Do not touch the MAIN folder (`C:/Users/User/projects/Raptor`).

## What to hand back
Your final message: the model line; each drawing → MATCH / DIFFERS (each difference, its size, intended with its
source, or for the host) / NOT CHECKED (why); the files you wrote; how long it took.
