# Round 3's sentences — the walkers' brief (the FULL check's walk, chat 214, 29 Nov 26)

Three Opus walkers, A, B and C, each in its own browser world, on ONE frozen build. This file is the shared part; each
walker's prompt names its own scenarios. Written by the host, who opens your pictures and reproduces every finding.

## What you are checking

Branch `claude/round3-words-212` (pull request 867) changes WORDS the app shows — the ✕ hover and the note after hiding
a warning, who-may-change refusals on inputs, "Overlap" for four brief checks, the OIL Earn hint, the Leave War OIL card's
source line, the Logic page's input line. Your job: drive the real build, as each person would, and say what each
screen SAYS — PASS / FAIL against the EXPECTED sentence below, or RECORD exactly what it says. You are not reading code
for bugs. You may read `raptor-port/src` only to find a selector; any control you name must be proved on screen first.

## Read first

`raptor-port/docs/walk-scripts.md` §3 to §7, whole. They are rules, each one learned from a walk that reported something
untrue. The scenario designs, with their set-ups: `raptor-port/docs/superpowers/briefs/2026-11-29-round3-words-scenarios-fable.md`
(F-numbers) and `…-scenarios-astra.md` (A-numbers); the combined list is §3 of
`raptor-port/docs/handpass/2026-11-29-round3-words.md` (W-numbers — your prompt names yours).

## The machine and its traps

- Windows, Git Bash. Work from `C:/Users/User/projects/Raptor-readings/raptor-port` (run every command there by full path:
  `cd C:/Users/User/projects/Raptor-readings/raptor-port && node scripts/handpass/<file>`).
- Write every script with the file-writing tool, as UTF-8, into `raptor-port/scripts/handpass/`, named
  `r3w-<your letter, lower case>-<word>.mjs` (e.g. `r3w-a-hide.mjs`). Never pass a script inline to the shell (backslashes
  and apostrophes are lost). Never write a script and run it in the same command. Each script prints a version line first.
- Every run sets `WALK_DIR` and `R3W_OUT` in the same command:
  `WALK_DIR=C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/98260e2a-9aca-4ce4-be97-5dab691f7b16/scratchpad/dist-b652b4d25 R3W_OUT=$PWD/docs/img/handpass/2026-11-29-round3-words/<LETTER>/run-<n> node scripts/handpass/r3w-<x>-….mjs`
  A new `run-<n>` for every attempt — `freshOut()` empties the folder it is given. Your final run is the one you cite.
- The driver is `scripts/handpass/r3w-lib.mjs` (`open`, `go`, `pic`, `check`, `record`, `summary`; `PHONE` 390×844,
  `DESK` 1440×900). It serves the frozen build INSIDE the browser — there is no server and no port. It pins the Leave
  War's "today" far back before sign-in. Its passing recipe is `scripts/handpass/r3w-probe.mjs`: sign in, `go(page,
  'editsched')`, each day's warning list opened by clicking `[data-daywarn="<day>"]` inside `#eWeek .day[data-day="<day>"]`,
  the lines `.witem[data-wix]`, the ✕ `button.witem-mute` and its `title`. Copy that route; prove every other route on
  screen before relying on it. You may copy `r3w-lib.mjs` into your own `r3w-<x>-lib.mjs` and extend it; do not edit
  the shared one.
- Phone: `open({ vp: PHONE, phone: true })`. A tap on a phone gets a picture within about 100ms of the lift, pointer left
  where it pressed, as well as the settled picture (walk-scripts §5). WebKit: `open({ engine: 'webkit', … })`.
- **Never** build, run `npm`, run Playwright test files, edit anything under `raptor-port/src`, commit, push, or run any
  git command that writes. Write nothing outside your scripts (`r3w-<x>-*`), your picture folder and your report file.
  Do not touch the other walkers' files.
- Stop and report NOT WALKED (with why, and a picture of the failed try) after three failed attempts at one gesture.

## The world

- Sign-ins (`open({ who })` handles `ad` and `us`; others by `#luser`/`#lpass`): `ad` / `a` = **Saber**, an admin (the
  master admin); `us` / `us` = **Ranger**, a member (person id `bane`); `outlaw` and `hex` = members **Outlaw** and **Hex**
  (their demo accounts take any password — `scripts/handpass/acc-walk2.mjs` signs in as `outlaw` / `x`; prove it once).
  Other people (Ace, a filer who leaves) have no account until an admin makes one in Admin → Users — say how you did it.
- The designers' names are stand-ins: "Ace" = the man an input is for, "Ranger" = a member who filed it for him,
  "Outlaw" = a member who is neither, "Saber" = an admin. Use the demo people that fit and say who you used.
- "The switch" = the admin setting that lets members file inputs for others.
- Make every fixture through the app's own controls (the bug-check order §7.7). Never sign in again on a world nobody
  has written to yet — make one write first. To change who is signed in, sign out and in within the same tab
  (walk-scripts §3), or reload.
- **Not a finding (his D56):** a problem living only in demo data already stored. **Not a finding (D785):** anything about
  a scheduler who is not an admin. A word you think reads badly is RECORD with a picture, not FAIL — only a sentence that
  differs from its EXPECTED line, or a place showing the old words, is a FAIL.

## The EXPECTED sentences (each checked by the host against his rulings)

- ✕ hover on a warning kept by its man and two items (a "Conflict" between two schedule items; an "Overlaps standby"
  line) — **D2946**: `Hide this warning. No flag. It remains hidden when the same man is on 2 items or timing changed. Else it comes back.`
- ✕ hover on every other warning — as before (D2946): `Hide this warning — it flags no puck and is not counted; it comes back if the situation changes`
- The note after pressing ✕, kept by two items — **D2856 F5, D2943**: `Warning hidden: no flag, not counted. It stays hidden while the same man is on the same two items, even if their times change.`
- The note, every other warning — as before (D2855 E10): `Warning hidden: no flag, not counted. It returns if the warning changes.`
- Flag again: the hover `Flag this again`, the note `Warning flagged again` (as before).
- A one-man input, to someone who may not change it — **D2856 F3, D2944**: the window's foot, a refused save and a refused
  move: `Only <man>, <filer> (who filed it) or an admin can change this.`; a refused delete (the Inputs calendar's Delete
  key included): `Only <man>, <filer> (who filed it) or an admin can delete this input.` The filer is named only while he
  may change it — the switch on, a kind he may file for others, his account on and he on the roster (not archived,
  suspended or posted out), and not himself an admin; otherwise `Only <man> or an admin can change this.` / `… delete this input.`
- An input of several people, or one for ALL AVAIL / ALL — unchanged: `Only <filer> — who filed it — or an admin can change this for everyone.`
  (`… delete this for everyone`, `… move this for everyone`); to that filer himself with the switch off, a line saying the
  switch is off (RECORD its words).
- The four brief checks — **D2615, D2855 F4**: headings `Overlap flight brief`, `Overlap flight debrief`, `Overlap sim brief`,
  `Overlap sim debrief`; the Legend `overlap flight brief` etc. under B and D; the chips still `B` and `D`; never "Misses"
  in a heading, a Legend, a chip's hover or the Logic page's names. The warning's own sentence after the heading still
  begins "Misses …" — that is ruled elsewhere: RECORD it with a picture, not FAIL.
- The OIL Earn hint — **D2856 F1, D2802**: unanswered `The OIL question for this <what> has not been answered yet, so by default nobody behind it earns. Tap an unlit puck to credit a man; tap a lit one to stop his credit.`;
  answered No `The OIL answer for this <what> is No, so by default nobody behind it earns. Tap an unlit puck to credit a man; tap a lit one to stop his credit.`
  The puck hovers and the count's hover: RECORD exactly (they are siblings for his look).
- The Leave War OIL card's "Where it came from" — **D2941**: `Worked out by the app from the published schedule.` /
  `Worked out by the app from an accepted duty input.` / `Awarded by hand by an admin.` The member's closed-day award card's
  own line: RECORD exactly.
- The Logic page, under "An input closes its hours" — **D2942**: `On the working copy, an input makes the man it is for busy for the hours it covers, from the moment it is filed. It stops once a scheduler rejects it, cancels it (CX) or marks it Info only. SANS availability and upchits never make anyone busy.`

## Your report

To `C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/98260e2a-9aca-4ce4-be97-5dab691f7b16/scratchpad/r3w-<x>-report.md`,
written once, after every browser you started is closed:
1. A table: W-number (and designer number), phone/desktop, what you did, what the screen said (the observed words,
   verbatim), PASS / FAIL / RECORD / NOT WALKED, the picture file(s) that show it.
2. Every console or page error seen, verbatim.
3. Who you signed in as, and how you made each fixture (the controls pressed).
4. Your final run's folder and its picture count; any earlier attempts named as such.
5. Anything you noticed outside your scenarios — one line each, marked "outside scope".
Then hand back a short summary (counts and each FAIL in one line). Your token count is your cost — no need to estimate it.
