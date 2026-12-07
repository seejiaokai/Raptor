# Walker's brief — [BANNER-OLD-FINDS] (chat 271, 4 Dec 26) — FULL tier walk

You are the WALKER. You drive the running app with real controls, take pictures, and write what you saw. You do not read
the code for bugs, and you do not fix anything. Work only in `C:/Users/User/projects/Raptor-bof271` (branch
`claude/banner-old-finds-271`); write only the files named under "What you write".

## What changed (the build you walk is this branch's head)

- **L1 — the keys after Load / Keep editing.** On a day's look at an issued version with unpublished edits, a KEYBOARD
  press (Enter or Space) of "Load onto working copy" arms it and now puts the keys on **"Keep editing"** (the design
  guide §2: "A dangerous question: the keyboard starts on the SAFE answer"); a keyboard press of Keep editing puts them
  back on "Load onto working copy"; each on the surface pressed (Edit Schedule's week, or the Scheduler Board's side
  column — the week stays in the page behind the open board). Mouse and finger presses are left as before. A held Enter
  never loads.
- **L5 — the plans rename window** (plans menu's pencil, on the week's day head and the board's plans selector): a press
  on any of its buttons (Done, ✕, a plan tab, Select, Delete plan) no longer moves the keys out of the name box; each
  saves the typed name itself as its press ends, then does its own work. One press of Done always closes. Name rules
  unchanged (empty / duplicate refused with a toast; Escape drops a half-typed name; 24 letters at most).
- **L8 — a window over the board's banner.** The ALL AVAIL and changes windows, where the APP placed them, now follow
  the board's banner when it only changes size (the side column's grip, by drag or keys) and when the Live Checks box
  scrolls it back. A window he dragged keeps his place; one only resized keeps his size and left edge; the phone's
  bottom panel is untouched.

## The scenarios

Two designers wrote lists blind to each other: `docs/superpowers/briefs/2026-12-04-bof271-scenarios-astra.md` and
`…-scenarios-fable.md`. Walk the union of their must-walk scenarios (Fable's "M", Astra's "★"), merging duplicates, with
the host's changes below. Then the plain-user round (Fable §3). Name each scenario by both designers' numbers.

**The host's changes to their EXPECTED lines:**
- Wherever a scenario expects the keys "on the confirm" after arming by keys, expect them on **Keep editing** (above). The
  confirm is reached by Shift+Tab from there. Fable's K5 (held Enter): expected "never loads".
- Fable H4 / K1 / K9 (where the keys go after the look closes): RECORD exactly.
- Fable W9 / H3 (banner scrolled back under a window): now EXPECTED clear (the fix covers it).
- Astra 10: ✕ and a press on the dark surround save a valid typed name (as before the fix); Escape drops it.
- Fable K14 (Unpublish's own armed confirm): RECORD once only.
- Saved-plan look banners on the edit surfaces exist only by the test bridge — label any such step "bridge".

**Already carried by a browser test** (`e2e/banner-old-finds.spec.ts`, green on this build, Chromium only): L8 at
1536×864 for both windows, grip by keys and by drag, plain and armed, and the Live Checks scroll-back; L1 Enter, Space,
Shift+Tab, a held Enter and a mouse press, on the week and the board; L5 one press of Done / ✕ / the other tab with a
name that re-wraps the tabs, desktop by mouse and a 402 phone by touch. Do not repeat those exact cases; walk what they
do not reach — WebKit and a real touch on the phone, a real PC window at 125% scaling, Select and Delete after a rename,
Undo steps, refusals, the note growing, the shrinking direction, two days, the board-and-week orders, navigation, the
dragged / resized-only / reopened windows, both windows together, the phone panel, a short screen, close and reopen.

## How

- Build: `npm run build` in `raptor-port` only if `dist` is older than the branch head (check `git log -1` against the
  `dist` time); then serve `dist` yourself on port 4272 (`npx vite preview --port 4272 --strictPort`, in the
  background, from `raptor-port`), and stop it when you finish. Check port 4272 is free first.
- Before writing a script: `raptor-port/docs/walk-scripts.md` (read it). Earlier scripts you may borrow from:
  `scripts/handpass/brw1-*.mjs`, `brw2-*.mjs` (their sign-in, fixture and measuring helpers).
- PC: Chromium started with `--force-device-scale-factor=1.25` and a 1536×864 window (no screen size emulated, his
  display at 125%). Phone: WebKit, 402×874, touch, `isMobile`.
- Make the fixture through the app's own controls where it can be (publish a day, amend it, add a plan by "+ Alt
  Plan"); where it cannot, say "bridge" and why.
- For every deciding press: a picture right after the press (phone: within about 100 ms of the lift) and the settled
  one. Record what holds the keys (`document.activeElement`), and boxes measured where the scenario says so.
- Watch the console and page errors throughout; list them.
- The checks lock: a single walk script on an already-served build needs none; do not run the test suites.

## What you write

- the script: `raptor-port/scripts/handpass/bof271-walk.mjs` (and a lib file if you need one), written so a re-run is
  the re-walk (each step asserts the right behaviour; output folder by an environment variable);
- the pictures: `raptor-port/docs/img/handpass/2026-12-04-banner-old-finds/walk/`;
- the report: `raptor-port/docs/handpass/2026-12-04-banner-old-finds-walk.md` — one table row per scenario (both
  designers' numbers, size, PASS / FAIL / RECORDED, what you saw in plain words, the pictures); then "Leads seen in
  passing"; then errors, what you could not reach and why, and how long it took.

Do not commit. Do not open `HANDOFF.md`. End your answer with the report's path and a five-line summary: how many
scenarios, how many FAIL, the worst one, what you could not reach.
