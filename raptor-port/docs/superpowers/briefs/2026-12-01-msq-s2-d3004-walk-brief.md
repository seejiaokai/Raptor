# D3004–D3007's walk — the brief for two Opus walkers (chat 227, 1 Dec 26)

You walk the RUNNING app for two small changes on Admin → Users (his D3004–D3007): "Nobody matches." straight under the
top row now stands at the gap "Waiting for access" has (18px to its box); and a bell tap landing on a man the Filter's
ticks hide now lets go of every tick, so he shows ringed. You did not build it. First line of your final reply: the
model you run on (name and id).

You are one of two walkers, each in its own world — the host names which:
- **D** — desktop 1536 wide, a browser started at 125% device scaling (`deviceScaleFactor: 1.25`), Chromium. Port **4761**.
- **P** — phone 402 wide, WebKit, touch (`hasTouch: true`, `isMobile: true`). Port **4762**.
Both run the whole combined list, Fable's walking order first ("most likely to go wrong"); S14 is P's, S13 is D's.

## Read first
- Your work order: `raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-d3004-scenarios.md` (the combined list — what
  is folded and added), then the two lists it combines, `…-d3004-scenarios-fable.md` (the spine: its "For the walker",
  its line-making routes, S1–S14) and `…-d3004-scenarios-astra.md` (A1 and A9 added; the folded cases' extra checks).
- How walk scripts are written and what each trap cost: `raptor-port/docs/walk-scripts.md` (whole).
- The bug-check order `raptor-port/docs/bug-check-order.md` §7.3 to §7.10 and §10's anti-pattern 21.
- Reuse, never start from nothing: chat 226's U4 walk scripts `raptor-port/scripts/handpass/n226/{d,p}/` and chat 224's
  kit `raptor-port/docs/mock/2026-11-30-msq-s2-u4-questions/` (`u4-lib.mjs`, `u4-world.mjs`, `u4-stage.mjs` — sign-in,
  the three-squadron world with Mako as 150's admin, made by presses; `REPORT.md` says how). U4's walk report
  `…/briefs/2026-12-01-msq-s2-u4-walk-p-report.md` §U34 says which bell lines the demo would and would not make. Copy
  what you use into your own folder; change the originals in nothing.

## Where and how
- The build: `C:/Users/User/projects/Raptor/.claude/worktrees/chat-227-s2-continuation-6b0a35/raptor-port/dist` (built by
  the host from the branch `claude/msq-s2-d3004-227`; do not rebuild it). Serve it yourself from that `raptor-port` folder:
  `npx vite preview --port <your port> --strictPort`; check the port is free first; stop your server by its port when
  done (never by a command-line pattern). Your own fresh browser context: your world is your browser's storage.
- Your scripts: `raptor-port/scripts/handpass/n227/<d|p>/`. Your pictures:
  `raptor-port/docs/img/handpass/2026-12-01-msq-s2-d3004/<d|p>/`, named `<scenario>-<n>-<what>.png`, cropped to what
  matters; raw dumps and logs in `raptor-port/.tmp/n227-<letter>/` only.
- On the phone: a picture within about 100 ms of each tap's lift, then the settled one; what a press opens pictured
  before anything scrolls (lessons 28, 30). A gap is measured with the elements' boxes in the page, never by eye.
- Watch console errors, page errors and 4xx on every page; any one is a finding.
- Never use the browser's developer tools to change data, never write the browser's storage (D2955); every set-up
  through the app's own controls. No clock change. A bell line the app will not make by its routes: NOT WALKED, with
  the route tried — never a stand-in case.
- Do not commit, push, build, or edit any app or test file, `HANDOFF.md`, or the other walker's folder. The host holds
  the checks lock — do not take or release it. Do not touch the main folder (`C:/Users/User/projects/Raptor`).

## What to hand back
Write your whole report to `C:/Users/User/AppData/Local/Temp/claude/290a6293395f7e7e/42acd901-a81a-44e2-b7b9-06a16f473dae/scratchpad/walk-<d|p>.md`
and reply with only its summary (counts and every FAIL in one line each). For every scenario: PASS / FAIL / RECORD / NOT
WALKED (with the reason), what the screen showed at each EXPECTED, and the picture names. Every FAIL: the presses that
reproduce it, what showed, what was expected, its pictures. A "Walk:" count line: pictures · scenarios walked · open
findings. List your scripts.
