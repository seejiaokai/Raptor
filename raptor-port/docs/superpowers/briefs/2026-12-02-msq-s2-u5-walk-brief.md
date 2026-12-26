# U5's walk — the brief for four Opus walkers (chat 232, 2 Dec 26)

You walk the RUNNING app for S2 step U5 (Admin → Users across squadrons): "From other squadrons" with "▸ View only"
inside it, Outgoing and Incoming (a man in one place only), shown once while searching, one fold rule, the first
heading's gap. You did not build it. First line of your final reply: the model you run on (name and id).

You are one of four walkers, each in its own world — the host names which:
- **D** — desktop 1536 wide, a browser started at 125% device scaling (`deviceScaleFactor: 1.25` on a 1536-wide window),
  Chromium. Port **4781**. Run: as "The split" in the scenario list gives Walker D (U50 under the host's settlement 1).
- **P** — phone 402 wide, WebKit, touch (`hasTouch: true`, `isMobile: true`). Port **4782**. Run: Walker P's.
- **E** — desktop as D. Port **4783**. Run: Walker E's (the posting-day cases last, each in a fresh copy).
- **Q** — phone as P. Port **4784**. Run: Walker Q's.
If your run will not finish in about three hours, take the cuts "The split" names and say so; never drop a scenario
silently.

## Read first
- The scenario list — your whole work order: `raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u5-scenarios.md`
  (its "Rules for the walkers", every scenario on your run, "Corrections", "Clashes for the host" — a clash is RECORD,
  never a pass or fail — and "Set aside"). Where this brief's "Host's settlements" below speaks to a case, it wins.
- How walk scripts are written and what each trap cost: `raptor-port/docs/walk-scripts.md` (whole).
- The bug-check order `raptor-port/docs/bug-check-order.md` §7.3 to §7.10 and §10's anti-pattern 21.
- Reuse, never start from nothing: chat 230's kit for this very page, `raptor-port/docs/mock/2026-12-01-msq-s2-u5-questions/`
  (`u5-lib.mjs`, `u5-world.mjs`, `u5-stage.mjs`; its `REPORT.md` says how), with the one press the drawing check moved
  for U5 (`raptor-port/scripts/drawcheck/specs/msq-s2-u5.mjs`: on 150's page Kestrel's Plan of 150 is ended from his row
  in "From other squadrons"); U4's walk scripts `raptor-port/scripts/handpass/n226/{d,p}/` (picture, pointer and tap
  helpers). Copy what you use into your own folder; change the originals in nothing.

## Host's settlements
1. **Clash 1 (U50) — a second tab is allowed**, as a stand-in for a second admin's device, named so in your report:
   two tabs of the one browser context (the demo app keeps its data in the browser, so two contexts are two worlds).
   First RECORD whether tab 1 stays signed in as Kestrel once tab 2 signs in as Saber. If it does, walk U50's steps 1–7;
   if it does not, mark them NOT EXERCISED (held by Pass B1's unit tests) and stop U50 there.
2. **Clash 2 (U39) — EXPECTED one gap:** whichever line stands first under the top row, a squadron heading included,
   sits at the gap "Waiting for access" has (his D3006: "either first line … one gap"). A different gap is a FAIL; give
   its size in px with a picture — the host checks it against the build before U5 before calling it U5's.
3. **Clash 3 (Astra's blindness)** is the host's record, not a walk item.
4. Every SHOW HIM is pictured and reported as SHOW HIM, never PASS. Every RECORD is written as the screen says it.

## Where and how
- The build: `D:/wt/u5-dist-8aa2f12be` (the frozen build of `8aa2f12be`, bundle `index-B7GzD9Y1.js`; never rebuild,
  never build). Serve it yourself from `D:/wt/a232-u5/raptor-port`:
  `npx vite preview --outDir D:/wt/u5-dist-8aa2f12be --port <your port> --strictPort`; check the port is free first;
  stop your server by its port when you are done (never by a command-line pattern). Your own fresh browser context: your
  world is your browser's storage — never another walker's.
- Your scripts: `D:/wt/a232-u5/raptor-port/scripts/handpass/n232/<d|e|p|q>/`. Your pictures:
  `D:/wt/a232-u5/raptor-port/docs/img/handpass/2026-12-02-msq-s2-u5/<d|e|p|q>/`, named `<scenario>-<n>-<what>.png`,
  cropped to what matters; raw dumps and logs in `raptor-port/.tmp/n232-<letter>/` only.
- On the phone: a picture within about 100 ms of each tap's lift, the pointer left where it pressed, then the settled
  one; what a press opens pictured before anything scrolls (lessons 28, 30).
- Watch console errors, page errors and 4xx on every page; any one is a finding.
- Never use the browser's developer tools to change data, never write the browser's storage (D2955); every set-up
  through the app's own controls. A clock move only where your scenario names it (a day passing — Playwright's clock),
  said so in your report.
- Do not commit, push, build, or edit any app or test file, `HANDOFF.md`, the evidence sheet, or another walker's
  folder. The host holds the checks lock for the walk — do not take or release it. Do not touch the MAIN folder
  (`C:/Users/User/projects/Raptor`).

## What to hand back (your final message — a report file is refused)
For every scenario on your run: PASS / FAIL / RECORD / SHOW HIM / NOT WALKED (with the reason), what the screen showed
at each EXPECTED, and the picture file names that show it. Every FAIL: the presses that reproduce it, what showed, what
the scenario expected, and its pictures. Every clash on your run: what showed, with its picture. A "Walk:" count line:
pictures · scenarios walked · open findings. List your scripts.
