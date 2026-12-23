# Walker's brief — Admin → Display: a colour slid and not saved, at the doors (his D3360, D3363) — chat 344's night, 11 Dec 26

You are a Sonnet 5.5 walker (his D3362). You drive the RUNNING app in a scripted real browser and report what the
screen shows; you do not read code for bugs, you do not build, you do not change any file of the app. The host (an Opus
helper of chat 344) opens your pictures and reproduces every finding before it counts.

## Read first
- `D:/raptor-work/chats/guard-323/raptor-port/docs/walk-scripts.md` §3 to §7 (how walk scripts are written; the traps).
- The walk library you build on, never edit: `raptor-port/scripts/handpass/c299/c299-a-lib.mjs` (it re-exports
  `c299-lib.mjs` — read both heads: settings `--dist`, `--out`, `--only`; `profile`, `win`, `signIn` (`ad` = Saber, the
  master admin; `ad2` = Hunter), `display`, `dspOpen`, `dspSet`, `dspState`, `dspSave`, `dspReset`, `snap`, `realBell`,
  `pick`, `pickedNum`, `bellOpen`, `bellRead`, `lineTap`, `undo`, `redo`, `undoTitle`, `newSquadron`, `setAccess`,
  `shot`, `row`, `check`, `finish`). The last re-walk on it, as a model: `raptor-port/scripts/handpass/c310/c310-rewalk.mjs`.
- The host's route probe (it passed on this build — your recipe for the first steps): raptor-port/scripts/handpass/c344/c344-host-probe.mjs (results: D:/raptor-work/344/bell/walk/b/host/host-probe/run-log.txt).

## The build and your folders
- The frozen build: `D:/raptor-work/344/bell/dist-fix1` — pass `--dist D:/raptor-work/344/bell/dist-fix1` (served inside the test browser; no server, no port).
- Your scripts: `raptor-port/scripts/handpass/c344/c344-b-*.mjs` (new files, your prefix `c344-b-`; prove the names free
  first). Write each script with the file tool, run it from `raptor-port/` with `node scripts/handpass/c344/<file> --dist
  D:/raptor-work/344/bell/dist-fix1 --out D:/raptor-work/344/bell/walk/b/<lot>`; never pass a script inline to the shell; a rewrite and its run never in
  one step; each script prints its version line first.
- Pictures and results: only under `D:/raptor-work/344/bell/walk/b/` (never inside the project — his D3374).
- Sizes: desktop Chromium 1536×864 (`DESK`) and his iPhone's 402×874 in WebKit with touch (`PHONE`); a picture right
  after each press and one settled (the library does both).

## What is being checked
On Admin → Display, Saber (or Hunter) opens a squadron (149), slides its Colour (and/or Brightness), does NOT press Save,
then presses a door. His rulings: D3360 — the squadron pick goes through, the slide is dropped with no note and no
question, the squadron keeps the colour last saved; D3363 — the switch to or from the member view, a bell line, an Undo
and a Redo do the same. "Dropped" on screen: 149's row is no longer open (no sliders), its number box and swatch wear the
colour last saved, the preview's 149 likewise, Save is not lit, no passing note (the library's note recorder:
`notesMark` / `notesSince`), no "Discard what you typed?" card (`[data-testid="discard-card"]`). Only "Not saved" (a save
that failed — the app's `?savefail` switch, see `c310-rewalk.mjs` part v47 for the two-tab recipe) refuses a door, and a
refused door closes nothing: the slide stays.

## The scenarios
You are walker B. Walk only your own list below; the other walker has the rest, in its own world.

# D3360 + D3363 — the walk's scenarios, combined (chat 344's night helper, 11 Dec 26)

Sources: Astra's 25 (`A-S<n>`) and a fresh blind Fable's 25 (`F-S<n>`), each blind to the other; the bell block's re-walk
C34, C44, C45, C46 (BL2's sheet, `docs/handpass/2026-12-05-msq-s3-bl2.md`). The build walked: `74a13bc99` (the round-1 fixes
of the three code reads on top of `11834c722`). D = desktop Chromium 1536×864; P = his iPhone's 402×874, WebKit, touch.
"Dropped" = 149's row no longer open, its box, swatch and the preview's 149 on the colour last saved, Save not lit, no
passing note, no "Discard what you typed?" card. Saber = `ad`/`a` (142's master admin); Hunter = `ad2`/`a2` (142's admin;
give him Plan of 149 first, as `c310-rewalk.mjs` v45 does).

## Walker B — refusals, questions, near misses, the plain-user round (W9–W16)
- **W9 — "Not saved" (A-S6, A-S7, F-S2, F-S3).** D: the two-tab recipe of `c310-rewalk.mjs` part v47 (a second tab opened
  with `?savefail`, Display's own Save refused there, so "Not saved" stands); in that tab slide 149 again, then in turn:
  (i) the pick → EXPECTED refused, the Retry note, nothing closed (slide stays) (D2594); (ii) a 149 line (149 on under
  Show) → refused, the line unread, the list open, slide stays; (iii) his own account's line → read, no note, dropped
  (not refused — D2594 refuses only a line to another squadron); (iv) the top bar's Undo of a step that keeps Display →
  RECORD whether it is taken and whether the slide goes. Pictures of each.
- **W10 — "Discard what you typed?" over Display (A-S8, F-S22).** D: open the Calendar (a calendar's gear → "Calendar…"),
  go to Admin → Display with it up, start "Add a holiday" and change two boxes; slide 149; the pick. EXPECTED (D3349,
  D3413, D3360): the card names the holiday only, never Display; Keep editing → the holiday form AND the slide both as
  they stood, no pick; again, Discard → both gone, the pick through. If the Calendar cannot stand over Display, NOT WALKED.
- **W11 — the colour last SAVED (F-S6, A-S21, A-S Save/Reset follow-ups).** D: open 149, slide to green, Save (row stays
  open); slide on to red, no Save; Undo of a step that keeps Display (make 151 first). EXPECTED: 149 green — never gold,
  never red; the Save was no Undo step. Then reopen 149, slide, Save → the bell wears the new colour at once; Reset → gold
  at once (D3359).
- **W12 — near misses: no door pressed (F-S11, F-S16, A-S21; the reads' R1, R2).** D and P: slide 149, then (i) open the
  squadron list and tap outside it; (ii) open it and press Escape; (iii) pick the squadron already in view (142); (iv)
  open the bell and close it without a line; (v) press a Show button in the bell. RECORD each: does the slide stay? (No
  door went through, so it should — but RECORD, and picture (iii) and (iv) for his look.)
- **W13 — a squadron open but NOT slid (F-S17, A-S19).** D: open 149, touch no slider; the pick, the view switch, his
  own account's line, Undo, Redo (each from a fresh open). RECORD whether the row closes at each; no note anywhere.
- **W14 — Hunter, Plan of 149 (F-S20, A-S14).** P: Saber gives Hunter Plan of 149 (Admin → Users); sign in as Hunter;
  Display, slide 149, the ☰ menu's pick of 149. EXPECTED: goes through, no note; RECORD the page he lands on; back to
  142's Display: 149 on Hunter's saved colour; Saber's untouched.
- **W15 — the holiday's line and the lit bell's OIL question (A-S3, A-S4).** D: a holiday's "Inputs need an OIL answer"
  line of the squadron in view (make one through the Calendar's holiday); slide 149, press it. EXPECTED: the OIL list
  opens over the page, the line read, dropped. RECORD the lit bell's own OIL tap if one can be made.
- **W16 — the plain-user round (§7.0a; F-S25, A-S25).** P then D: ☰ → Admin → Display; open each squadron in turn; slide;
  leave by Escape, the row again, another row, another Admin page, Logout and sign-in, a reload; then by each of the five
  doors; after each, open the real bell and look at its numbers and Show buttons. EXPECTED: every way out drops the slide
  silently; the bell and the preview agree with the last save throughout; no console error.



## Rules of the walk
- Each scenario: PASS / FAIL against its EXPECTED line, or RECORD where it says so; one settled picture per assertion
  that matters, the picture right after the press kept too. Stop a scenario after 3 failed attempts at one gesture and
  report it NOT WALKED with why. A FAIL is first re-run once from a fresh profile before it is reported.
- Every lot ends with the library's `finish()` (console errors and page errors counted).
- Report ONCE, after stopping every script and browser you started, as your final message: a table — id, device,
  verdict, what the screen showed (in the app's words), the picture paths that decide it — then what you could not walk
  and why, and every trap you met in the library. Never paste raw logs.
