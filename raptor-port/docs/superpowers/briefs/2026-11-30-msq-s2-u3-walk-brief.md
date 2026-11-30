# U3's walk — the brief for two Opus walkers (chat 223, 30 Nov 26)

You walk the RUNNING app for S2 step U3 (Admin → Users across squadrons): the other squadrons folded at the page's foot,
the Squadron ticks gone, callsign-only search across squadrons, "Edit on 142 →", the Archived fold kept to the page's own
men. You are walker **D** (desktop 1536, a browser started at 125% device scaling — `deviceScaleFactor: 1.25` on a
1536-wide window) or walker **P** (phone 402 wide, touch, `hasTouch: true`); the host names which. You did not build it.

## Read first
- The scenario list — your whole work order: `raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u3-scenarios.md`
  (its "Rules for both walkers", your run order, every scenario your letter is on, and "What could not be settled").
- How walk scripts are written and what each trap cost: `raptor-port/docs/walk-scripts.md` (whole).
- The bug-check order `raptor-port/docs/bug-check-order.md` §7.3 to §7.10 and §10's anti-pattern 21.
- The last walk of this page — the D2826 walk's scripts `raptor-port/scripts/handpass/n218/{a,b,c}/` (in the MAIN folder
  `C:/Users/User/projects/Raptor`), copy their sign-in, world set-up (three squadrons, Mako as 150's own admin), picture and
  pointer helpers into your own folder rather than starting from nothing. Its sheet:
  `raptor-port/docs/handpass/2026-11-29-msq-s2-d2826.md` (main folder) §6–§7.

## Where and how
- The build: `D:/wt/a223-u3/raptor-port/dist` (the host built it). Serve it yourself:
  `cd D:/wt/a223-u3/raptor-port && npx vite preview --port <P> --strictPort` — walker D port **4746**, walker P **4747**;
  check the port is free first; stop your server by its port when done (never by a command-line pattern).
- Your scripts: `D:/wt/a223-u3/raptor-port/scripts/handpass/n223/<d|p>/`. Your pictures:
  `D:/wt/a223-u3/raptor-port/docs/img/handpass/2026-11-30-msq-s2-u3/<d|p>/`, named `<scenario>-<n>-<what>.png`, cropped to
  what matters; raw dumps and logs in `raptor-port/.tmp/` only.
- Watch console errors, page errors and 4xx on every page; any one is a finding.
- Never use the browser's developer tools to change data (D2955); every set-up through the app's own controls.
- Do not commit, push, build or edit any app or test file. Do not touch the MAIN folder except to read and copy scripts.

## What to hand back (your final message — a report file is refused)
For every scenario on your run: PASS / FAIL / RECORD / NOT WALKED (with the reason), what the screen showed at each
EXPECTED, and the picture file names that show it. Every FAIL: the presses that reproduce it, what showed, what the
scenario expected, and its pictures. A "Walk:" count line: pictures · scenarios walked · open findings.
