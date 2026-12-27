# U4's walk — the brief for four Opus walkers (chat 226, 1 Dec 26)

You walk the RUNNING app for S2 step U4 (Admin → Users across squadrons): the one search now hides every group with no
match, the page's order is fixed, "People" is a plain heading, and with no match "Nobody matches." stands alone. You
did not build it. First line of your final reply: the model you run on (name and id).

You are one of four walkers, each in its own world — the host names which:
- **D** — desktop 1536 wide, a browser started at 125% device scaling (`deviceScaleFactor: 1.25` on a 1536-wide window),
  Chromium. Port **4746**. Run: PU-D → U01–U16, U18–U25, U33–U38, U41, U42, U45, U46 → last, in a fresh copy of the base
  world: U14m, U39, U40 → U47 only if a natural midnight falls inside your run. (U17 is desktop only: walk it too.)
- **E** — desktop as D. Port **4748**. Run: PU-D → U26, U27, U28, U29, U30, U31, U32, U44.
- **P** — phone 402 wide, WebKit, touch (`hasTouch: true`, `isMobile: true`). Port **4747**. Run: PU-P → U01–U16,
  U18–U25, U33–U38, U41, U42, U43, U45, U46 → last, fresh world: U14m, U39 → U47 as D.
- **Q** — phone as P. Port **4749**. Run: PU-P → U26, U27, U28, U29, U30, U31, U32.

## Read first
- The scenario list — your whole work order: `raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u4-scenarios.md`
  (its "Rules for both walkers", every scenario on your run, "Corrections", "Clashes for the host" — a clash is RECORD,
  never a pass or fail — and "Set aside").
- How walk scripts are written and what each trap cost: `raptor-port/docs/walk-scripts.md` (whole).
- The bug-check order `raptor-port/docs/bug-check-order.md` §7.3 to §7.10 and §10's anti-pattern 21.
- Reuse, never start from nothing: chat 224's kit for this very page, `raptor-port/docs/mock/2026-11-30-msq-s2-u4-questions/`
  (`u4-lib.mjs`, `u4-world.mjs`, `u4-stage.mjs` — sign-in, the three-squadron world with Mako as 150's own admin, the
  waiting requests Nova and Blaze, Merlin archived — all made by presses; its `REPORT.md` says how), and U3's walk
  scripts `raptor-port/scripts/handpass/n223/{d,p}/` (picture, pointer and tap helpers). Copy what you use into your own
  folder; change the originals in nothing.

## Where and how
- The build: `D:/wt/a225-u4/raptor-port/dist` (built by the host from `cce35111a`; do not rebuild it). Serve it yourself:
  `cd D:/wt/a225-u4/raptor-port && npx vite preview --port <your port> --strictPort`; check the port is free first; stop
  your server by its port when you are done (never by a command-line pattern). Your own fresh browser context: your
  world is your browser's storage — never another walker's.
- Your scripts: `D:/wt/a225-u4/raptor-port/scripts/handpass/n226/<d|e|p|q>/`. Your pictures:
  `D:/wt/a225-u4/raptor-port/docs/img/handpass/2026-12-01-msq-s2-u4/<d|e|p|q>/`, named `<scenario>-<n>-<what>.png`,
  cropped to what matters; raw dumps and logs in `raptor-port/.tmp/n226-<letter>/` only.
- On the phone: a picture within about 100 ms of each tap's lift, the pointer left where it pressed, then the settled
  one; what a press opens pictured before anything scrolls (lessons 28, 30).
- Watch console errors, page errors and 4xx on every page; any one is a finding.
- Never use the browser's developer tools to change data, never write the browser's storage (D2955); every set-up
  through the app's own controls. No clock change.
- Do not commit, push, build, or edit any app or test file, `HANDOFF.md`, or another walker's folder. The host holds the
  checks lock for the walk — do not take or release it. Do not touch the MAIN folder.

## What to hand back (your final message — a report file is refused)
For every scenario on your run: PASS / FAIL / RECORD / NOT WALKED (with the reason), what the screen showed at each
EXPECTED, and the picture file names that show it. Every FAIL: the presses that reproduce it, what showed, what the
scenario expected, and its pictures. Every clash (C1–C4) on your run: what showed, with its picture. A "Walk:" count line:
pictures · scenarios walked · open findings. List your scripts.
