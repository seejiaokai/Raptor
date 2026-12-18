# Walker's brief — [BANNER-OLD-FINDS] re-walk of the fixes (chat 271, 4 Dec 26)

You are the WALKER. You drive the running app with real controls, take pictures, and write what you saw. You do not read
the code for bugs and you do not fix anything. Work only in `C:/Users/User/projects/Raptor-bof271` (branch
`claude/banner-old-finds-271`, its head); write only the files named under "What you write". Do not read any file named
`*read*`, `*READ*`, the handoff file or the evidence sheet.

## What changed since the first walk (walk only these)

1. **D3295 — the cyan keyboard ring on the look banner.** On a day's look at an issued version (Edit Schedule's week, and
   the Scheduler Board's side column), Back, "Load onto working copy", the armed "Discard N edits & load — confirm" and
   "Keep editing" show the app's cyan ring when the KEYS reach them (Tab, Shift+Tab, or the keys moved there after a
   keyboard press) — never after a mouse click.
2. **D3296 — the phone's week stops clear of the AIRCREW tab.** On a phone (Edit Schedule's week, a day per screen,
   swiped across), the week now leaves a little room after Sunday, so Sunday comes to rest with none of its boxes or
   buttons under the AIRCREW tab parked at the right edge. No day may be narrower than another.
3. **D3297 — View-only Sched's day drop-down keeps the keys.** On View-only Sched (desktop), each day's drop-down
   (working copy / the issued versions): pick a choice BY KEYS and the keys stay on that drop-down, with the cyan ring,
   so the next arrow press works without Tab again.
4. **The rename window's refusal note (a code reader's finding, fixed).** In the plans window (a day's plans menu → the
   pencil beside a plan), type a name the app refuses — empty, or the other plan's name — and then press **Select** or
   **Delete plan** once: the note at the foot of the screen must now say the refusal ("A plan needs a name" / "Another
   plan on this day already has that name") together with the switch note ("Monday is now …") or the delete note
   ("… plan deleted"). Before the fix only the second was said. A good new name then Select: the name saved and the plan
   made the live day; Undo once takes back the switch, Undo again the name.
5. **W6, already re-walked** — not again.

## Scenarios (walk each; name them R1…)

- **R1 (D3296, phone, WebKit 402×874, touch, isMobile):** Edit Schedule, swipe day by day from Monday to Sunday with real
  touch swipes; at rest on Sunday a picture, and measure the left edge of the AIRCREW tab against the right edge of every
  box or button of Sunday in view; Monday's and Sunday's widths. Then swipe on past Sunday (next week, if the app goes
  on) and back to Sunday: the same measures. Then reach Sunday by the calendar jump (the week's calendar button, the
  Sunday date): the same.
- **R2 (D3296, a phone on its side, WebKit 874×402):** once, Sunday at rest — record only.
- **R3 (D3295, PC):** Chromium started with `--force-device-scale-factor=1.25`, a 1536×864 window. Monday published, an
  unpublished edit on it, its look at the issued version open on the week. Tab until the keys reach Back: picture, ring
  colour (computed outline). Then Load: picture. Enter on Load (it arms; the keys go to Keep editing): picture, ring.
  Shift+Tab to the confirm: picture, ring. Then press Keep editing with the MOUSE and Load with the MOUSE: no ring after
  either (picture). Then the same on the Scheduler Board's side column banner (open the board on Monday).
- **R4 (D3297, PC as R3):** View-only Sched, a day with an issued version. Tab to that day's drop-down, ArrowDown to the
  next choice: where are the keys, is the ring there (picture); ArrowUp back; once more with Alt+ArrowDown, a choice and
  Enter. Then a pick with the mouse: record where the keys are and whether a ring shows.
- **R5 (the refusal note, PC as R3 and phone as R1 by touch):** two plans on Monday (the plans menu's "+ Alt Plan"); open
  the pencil of the plan that is NOT live. (a) Clear the name, press Select once: picture of the note within about
  300 ms and settled; is the plan live, its name unchanged. (b) Fresh: type the live plan's name, press Delete plan once:
  the note; the plan gone. (c) Fresh: type a good new name ("Charlie"), Select once: the note, name and live plan; Done;
  Undo once, Undo again, Redo twice — the state after each.
- **Plain-user round (short):** on the phone, open and close the plans window by its ✕ and by Done; open a day's look
  and go Back; on the PC, the board opened and closed with a look up. Pictures of each end state; anything odd recorded.

## How

- Build only if `raptor-port/dist` is older than the branch head (`git log -1 --format=%cI` against `dist`'s time); to
  build, take the checks lock: `node scripts/gatelock.mjs exec "banner-old-finds-271 — rewalk build" -- npm run build`
  from `raptor-port`. Serve `dist` yourself on port 4272 (`npx vite preview --port 4272 --strictPort`, backgrounded, from
  `raptor-port`; check the port is free first) and stop it when you finish.
- Read `raptor-port/docs/walk-scripts.md` before writing a script. Borrow from `scripts/handpass/bof271-lib.mjs` and
  `bof271-walk.mjs` (sign-in, fixtures, the look, the board, pictures, `foc` for what holds the keys). Put your script at
  `scripts/handpass/bof271-rewalk.mjs`.
- Make the fixture through the app's own controls where it can be; where it cannot, say "bridge" and why.
- For each deciding press: a picture right after it and the settled one, cropped to what matters. Record
  `document.activeElement` and the measured boxes. Watch the console and page errors; list them.

## What you write

- Pictures under `raptor-port/docs/img/handpass/2026-12-04-banner-old-finds/rewalk/` (a folder per scenario).
- Your report at `raptor-port/docs/handpass/2026-12-04-banner-old-finds-rewalk.md`: per scenario — PASS / FAIL / RECORD /
  BLOCKED, what you did, what you saw (numbers), its pictures by path. A short list of anything odd at the end. Do not
  commit; the host commits.
