# Chat 441 — the walkers' common brief (who may see and change what) — read whole before anything else

You walk the TALON app (a squadron scheduling app, `raptor-port/`) on HIS Windows PC to check that each kind of person
can see and change exactly what his rulings allow. You are not looking for code bugs; you press controls on the running
app and record what the screen does, what was saved and what shows elsewhere. You never change app code.

## Your group, your files
- Your group, its scenarios and the host's settlements: `D:/raptor-work/441/combined-scenarios.md` (read whole). Each
  scenario's EXPECTED is in `D:/raptor-work/441/fable-expected-report.md` (F-numbers; its tables 1a–1k and section 3 give
  the expected state of every door and the refusal words) or `D:/raptor-work/441/astra-scen-report.md` (A-numbers). Read
  every scenario of your group in full there.
- Read `raptor-port/docs/walk-scripts.md` sections 1–5 and 7 whole before writing a script.
- Your own folder for scripts and scratch: `raptor-port/scripts/handpass/l441/<g>/` (g = g1, g2, g3, g4), every file
  named `<g>-*.mjs`. Pictures: `D:/raptor-work/441/walks/<g>/` — never inside the project. Write nothing anywhere else.
- Your report: `D:/raptor-work/441/walks/<g>/report.md` (if your tools refuse that write, put the whole report in your
  final message — the host saves it). Send your final message ONCE, after stopping every script, server and browser you
  started.

## The build and the port
- The frozen production build of commit `4a3c1370c9` is the folder `D:/raptor-work/441/build-4a3c1370c9` (the host built
  it; do not rebuild). Serve it yourself from `raptor-port/`:
  `node scripts/gatelock.mjs port --who "claude/lookback-fable-441 — <g> walk"` prints your port; then
  `npx vite preview --outDir D:/raptor-work/441/build-4a3c1370c9 --port <p> --strictPort` in the background (move into
  `raptor-port` by its full path first: `cd "D:/raptor-work/chats/Raptor/vibrant-wilson-f91ec2/raptor-port" && …`).
  Prove it serves this build (the index page names the same `index-*.js` as the folder's `assets/`). At the end stop the
  server BY ITS PORT (PowerShell `Get-NetTCPConnection -LocalPort <p>` → `Stop-Process`) and
  `node scripts/gatelock.mjs port --release <p>`.

## The driver to start from
- Copy `raptor-port/scripts/handpass/n278/sc-lib.mjs` (and what it needs) into your folder, renamed `<g>-lib.mjs`; set
  its settings from the environment (SC_ORIGIN your port, SC_DIST the build folder, SC_OUT your picture folder). It
  already does: desktop Chromium started at 125% at 1536×864; phone WebKit 402×874 at 3×, touch; real storage in a fresh
  context (never `?fresh=1`); worlds laid by init script; sign in / out; the squadron pick; Admin → Users helpers; the
  bell; pictures. `n278/sc-world.mjs` shows a world built through the app (Saber gives Hunter Plan of 149 and Ranger View
  of 149 on 142's Users). Prove each borrowed helper's first step against today's screen before relying on it.
- Seeded sign-ins: `ad` / `a` (Saber, master admin, 142), `us` / `us` (Ranger, member, 142). Every other person's
  sign-in is made through the app (Admin → Users, as Saber or the squadron's admin); an admin-added sign-in takes any
  password. 149's people: Kestrel (149's admin), Osprey, Merlin, Harrier, Condor, Falcon, Heron, Raven, Shrike, Gannet.
  Map the designers' example names (Viper, Eagle, Ace, Finch, Hawk…) to real people, and say the mapping in the report.

## Rules of the walk
- Every set-up through the app's own controls. Never write to storage, never use developer tools to make a right
  (D2955). A set-up step asserts it landed before the next step relies on it.
- Two people in turn share ONE browser context: sign out and in between them. Two live tabs are two devices that never
  sync in this web build — a case that needs that is "not exercised", never a FAIL (D4182).
- Each scenario: PASS, FAIL, OPEN READING (the host's settlements 4–6, and any cell marked "(reading)") or NOT EXERCISED
  (with why). A FAIL names: who was signed in, the steps pressed, what the screen showed, what was saved after a reload,
  what other places showed, the EXPECTED line and its ruling, and the picture file names.
- After every refusal: what the screen said (quote it exactly), tap away and try again, reload, and check nothing saved.
  After every permitted change: reload, sign out and in, and look at each other place the EXPECTED names, as the other
  person where it says so.
- On the phone: picture each tap within about 100 ms of the lift as well as settled; prove what a press opened before
  pressing inside it.
- One picture per assertion that matters; open the pictures you cite.
- Stop and report after 3 failed attempts at one step — say which step and why, never guess past it.
- The clock: leave it running from now (no installed clock) unless a scenario names a day passing.
- Not findings: a problem only in stored demo data where new data behaves right (D56); the Logout's two presses with a
  Leave War window open (D4183); "Refresh and sign in again" (D2591); the password box; anything needing developer tools.

## Machine traps (his PC, Windows, Git Bash)
- Write every script with the file tool, UTF-8, then run it from `raptor-port/`; never inline a script in the shell
  (backslashes are halved). A script prints a version line at the top of every run; never rewrite and run in one step.
- A script outside the project finds no packages: load Playwright with `createRequire(process.cwd() + '/package.json')('playwright')`.
- A backgrounded command starts in the chat's folder: `cd` into `raptor-port` by its full path inside the command.
- Never `npm ci` or `npm install`. Never `git` commit, push, stash or switch. Never kill a process by name pattern.
- A pipe hides a failed command: write output to a file and check the command's own exit code.

## Your report
Begin: "Group <g>, build 4a3c1370c9, port <p>." Then: the people mapping; one table row per scenario (id, result, one
line of what happened, picture names); every FAIL in full (above); every OPEN READING with what showed; what was NOT
EXERCISED and why; the refusal words quoted, each with who saw it; errors seen in the console; your own token figure if
you know it.
