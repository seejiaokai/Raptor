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
- The host's route probe (it passed on this build — your recipe for the first steps): raptor-port/scripts/handpass/c344/c344-host-probe.mjs (results: D:/raptor-work/344/bell/walk/a/host/host-probe/run-log.txt).

## The build and your folders
- The frozen build: `D:/raptor-work/344/bell/dist-fix1` — pass `--dist D:/raptor-work/344/bell/dist-fix1` (served inside the test browser; no server, no port).
- Your scripts: `raptor-port/scripts/handpass/c344/c344-a-*.mjs` (new files, your prefix `c344-a-`; prove the names free
  first). Write each script with the file tool, run it from `raptor-port/` with `node scripts/handpass/c344/<file> --dist
  D:/raptor-work/344/bell/dist-fix1 --out D:/raptor-work/344/bell/walk/a/<lot>`; never pass a script inline to the shell; a rewrite and its run never in
  one step; each script prints its version line first.
- Pictures and results: only under `D:/raptor-work/344/bell/walk/a/` (never inside the project — his D3374).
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
You are walker A. Walk only your own list below; the other walker has the rest, in its own world.

# D3360 + D3363 — the walk's scenarios, combined (chat 344's night helper, 11 Dec 26)

Sources: Astra's 25 (`A-S<n>`) and a fresh blind Fable's 25 (`F-S<n>`), each blind to the other; the bell block's re-walk
C34, C44, C45, C46 (BL2's sheet, `docs/handpass/2026-12-05-msq-s3-bl2.md`). The build walked: `74a13bc99` (the round-1 fixes
of the three code reads on top of `11834c722`). D = desktop Chromium 1536×864; P = his iPhone's 402×874, WebKit, touch.
"Dropped" = 149's row no longer open, its box, swatch and the preview's 149 on the colour last saved, Save not lit, no
passing note, no "Discard what you typed?" card. Saber = `ad`/`a` (142's master admin); Hunter = `ad2`/`a2` (142's admin;
give him Plan of 149 first, as `c310-rewalk.mjs` v45 does).

## Walker A — the doors (W1–W8)
- **W1 — the pick (C45; A-S11, A-S12, F-S10).** D: Saber, 142 in view, Display, open 149, slide Colour, no Save; the top
  bar's squadron button → 149. EXPECTED (D3360): the pick goes through (149 in the button), Display still shown, dropped,
  149 gold. Again with 149 saved green first: dropped to green. P: the same through the ☰ menu's squadron list, picking
  150; 149 dropped, 150 not given the slide.
- **W2 — the view switch (C44; A-S13, A-S14, F-S12).** D: slide 149, the name badge → the member view; open the bell there
  (149 in its saved colour, never the slid one); badge back; Admin → Display. EXPECTED (D3363): no note, no question; row
  closed, 149 as saved. P: the ☰ menu's switch line and "Back to the admin view".
- **W3 — a bell line of another squadron, and one that opens another page (C46; F-S13, F-S14, A-S10).** D: Saber's bell,
  149 switched on under Show (D2198); slide 149 on Display; press a 149 line (a posting line of 149). EXPECTED: goes
  through to 149 and its page, the line read, no note; back on Display 149 as saved. D and P: slide 149, press a 142
  posting line (opens Admin → Users at the man): line read; back on Display, dropped.
- **W4 — his own account's line, which opens nothing (F-S1; A-S5 second half).** D and P: slide 149, open the bell, press
  his own account's line ("… Plan of 149 …" kind). EXPECTED (D3363, the build's reading): he stays on Display, the line
  read, dropped, no note. Picture it — it goes to him beside W5.
- **W5 — a line whose input is gone (A-S5, F-S15; the code reads' clash).** D: as Saber file an input through "+ Input"
  (it makes a bell line for its admins — or use any line that names an input), delete it, then slide 149 and press that
  line. EXPECTED (his D3368, later than D3363 — followed until he answers): he stays on Display, the line read, "That input
  is gone" said, the slide KEPT (149 still open on the slid colour). If no such line can be made through the app, NOT WALKED
  with the screen that stopped it.
- **W6 — Undo and Redo that keep Display (C34; A-S1, A-S2, F-S5).** D: Admin → Squadrons "+ New squadron" 151 with its
  first admin, Save; Display, slide 149; the top bar's Undo. EXPECTED (D3363): "Undid: …" said (D3368); RECORD where it
  lands (the host's probe: Admin → Squadrons); back on Display, dropped. Then try Astra's A-S1 step as the one to Undo —
  Squadron config → Default arrangement, one Section order arrow — and RECORD whether any Undo keeps Display on screen;
  where one does, EXPECTED dropped there. Slide again, Redo: the same. P: the same with the phone's Undo and Redo.
- **W7 — an Undo that leaves Display (A-S15, F-S9).** D: make a day note on the schedule (or any schedule change), go to
  Display, slide 149, Undo. RECORD where it lands; EXPECTED either way: back on Display, 149 closed and as saved.
- **W8 — Undo takes away the very squadron that is open and slid (F-S4).** D: make 151, Display, open 151, slide, Undo.
  EXPECTED: no error, no blank page, 151 gone from Display and the preview; Redo: 151 back, closed, on its starting colour.



## Rules of the walk
- Each scenario: PASS / FAIL against its EXPECTED line, or RECORD where it says so; one settled picture per assertion
  that matters, the picture right after the press kept too. Stop a scenario after 3 failed attempts at one gesture and
  report it NOT WALKED with why. A FAIL is first re-run once from a fresh profile before it is reported.
- Every lot ends with the library's `finish()` (console errors and page errors counted).
- Report ONCE, after stopping every script and browser you started, as your final message: a table — id, device,
  verdict, what the screen showed (in the app's words), the picture paths that decide it — then what you could not walk
  and why, and every trap you met in the library. Never paste raw logs.
