# [AL-LOOK] his answers' build — the walker's brief (WALK tier; chat 232, 1 Dec 26)

You are an Opus WALKER in the bug check of four small changes on top of the [AL-LOOK] build (the new amendment look).
The owner is non-technical. You walk the RUNNING app and report what you see, with pictures and measured facts. You do
NOT fix code, do NOT read the code to find bugs (read it only to find a selector or a route), do NOT commit, push or edit
anything under `raptor-port/src`, `.claude/`, `HANDOFF.md`, `OUTSTANDING.md` or any rulings file. The host opens your
deciding pictures and reproduces every finding before it counts.

## The four changes (what you are checking)
1. **D3063** — a WAITING late request (an input filed after its day was published, not yet out in an amendment): on Edit
   Schedule its name's words are in the amendment's colour with the DOTTED line under them, as View-only Sched's working
   copy already drew them.
2. **D3060** — on the Scheduler Board, once a late request's amendment is OLDER (a later amendment has gone out), the
   request's pill colours its words in that older amendment's colour, NO line, the pill keeping its own ground and edge.
   While it waits, or while its amendment is the newest, the pill keeps its own colours with the line under its words
   (D2981, D3013).
3. **D3065** — an emptied time box (a take-off, landing, start or end deleted on a published day) keeps its missing-time
   outline (grey while drafting, red once a sign-off or publish was refused — D2853), and the amendment's line under its
   dash inside it is 1.5px thick; nothing grows.
4. **D3066 (with D3064)** — a screen reader is told which amendment changed a puck or emptied a place. Every marked seat
   and emptied place carries visually hidden words: a man's puck changed in the newest or an older amendment —
   "<callsign>, changed in AL2"; waiting — "<callsign>, changed, waiting to go out as AL3"; an emptied place — "Empty,
   changed in AL2" (never naming the man taken off). Only the mark drawn is spoken. The corner number is drawn but silent
   to a screen reader (its style's empty alternative text), so nothing is said twice. Pages: Edit Schedule, View-only Sched
   (working draft, issued face, a look back by the eye), the board (working and a look back). No mark → no words (an
   untouched seat, a draft day, a saved plan, the OIL view). Known and expected: the read-only board's "— FCP empty —" box
   reads "FCP empty, Empty, changed in AL1" — report how it sounds, it is a reading for him, not a fault.

## Your world
- Checkout: `C:\Users\User\projects\Raptor` (branch `claude/al-look-build-229`). Run every script from
  `C:\Users\User\projects\Raptor\raptor-port\`. Absolute paths; never `cd ..`; never touch another worktree.
- The build: one frozen production build, already served by the host at **http://localhost:4839/** (Chromium and WebKit
  both reach it). Never start or stop a server; never run `npm run build`, a browser test, or anything that builds.
- Sign-ins: `ad` / `a` (admin, a scheduler — D785), `us` / `us` (member Ranger). Boxes `#luser`, `#lpass`,
  `#loginForm button[type=submit]`; `#vWeek .day` / `#eWeek .day` is "the week is up".
- Sizes: D = desktop 1536×864 Chromium; P = his iPhone's size 402×874 WebKit with touch (a phone DRAG made in Chromium at
  402×874 with touch — say so). The demo week: Mon 13 Jul 2026 is day 0; the driver sets the clock to 15 Jul 09:00.
- The driver: `raptor-port/scripts/handpass/alw-lib.mjs` (proved last night: `world`, `signIn`, `go`, `publishDay`,
  `publishAL`, `unpublish`, `put`, `putAny`, `takeOff`, `typeKey`, `typeSel`, `openBoard`, `closeBoard`, `marks`,
  `keyLine`, `pic`, `tapPic`, `check`, `saveResults`). Its use is shown in
  `raptor-port/docs/mock/2026-12-01-al-look-readings/busy.mjs` (a published Wednesday with AL1, AL2 out and AL3 waiting,
  each with changes and emptied places, made through the app's own controls) — start from it. Read
  `raptor-port/docs/walk-scripts.md` §3–§7 first. Write your scripts as `raptor-port/scripts/handpass/alw-r2-*.mjs` with
  the file tool (never inline in the shell), run with `ALW_URL=http://localhost:4839/
  ALW_OUT=C:/Users/User/projects/Raptor/raptor-port/docs/img/handpass/2026-12-01-al-look/r2 ALW_TAG=r2 node …`.
- Every state through the app's own controls (typing in a box, arming a seat and pressing a man, the app's own way of
  taking a man off, the input window / Inputs page for a late request). A `window.*` helper only where walk-scripts.md
  allows it, and said so.
- **What a screen reader hears**: read it two ways and report both — (a) Playwright's accessibility snapshot of the
  seat or place (`await locator.ariaSnapshot()` on the seat, the row and the whole day, in Chromium and WebKit), and (b)
  the accessible name/text a reader would walk, in order, for a dense day; note any word said twice, said for an
  unmarked seat, or missing for a marked one. Say plainly that a real VoiceOver on his iPhone is still owed.

## What to report — write it to `C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/792aa67b-e223-4cb4-87ed-9776986d2d1b/scratchpad/walk-r2.md`
- For each scenario: its id, PASS / FAIL / BLOCKED, what you saw in plain words, the measured facts (computed colours,
  line thickness, box sizes before and after, the spoken text), and the picture file(s) that show it.
- Every picture you save you OPEN and look at before it counts. Crop to what matters.
- The plain-user round (below) and the errors seen (console errors, page errors, 4xx).
- Then reply only "written".

## The plain-user round (bug-check order §7.0a)
As a scheduler on a phone and on a desktop: publish a day, change a few things (a man swapped, a man taken off, a time
deleted, a late request filed by Ranger), publish the amendment, change more and leave it waiting; at each step look at
Edit Schedule, View-only Sched, the board and a look back by the eye, and press every control that opens or closes
something on the way (the board, the eye and its way out, the changes window, the input window). Nothing new should be
visible on screen; layout should not move (measure a marked day's height and a seat's box against an unmarked twin).

## The scenarios — the two blind lists, combined by the host
Each id's full text (state, steps, EXPECTED, why it could fail) is in its designer's file — read the ones in your group:
Fable's `F1–F27` in `raptor-port/docs/superpowers/briefs/2026-12-01-al-look-answers-scenarios-fable.md` (and its
closing "Things I could not settle" — five points, each to be answered by the walk), Astra's `A01–A27` in
`…-scenarios-astra.md`. Where two ids share a line they are one scenario: walk it once, meeting both EXPECTED lines.
Starred (★ / TOP 8) first.

**Walker A — what a screen reader is told, and nothing else picking up the words**
- S1 F1★ + A01★ — a crowded day read top to bottom (Edit Schedule, then View-only, then the board).
- S2 F2★ — the same day reached by the Tab key (does a puck that takes the keys announce its amendment words?).
- S3 F3★ + A04 + A05★ + A06★ + A07 — every kind of emptied place on the pages that can be filled.
- S4 F4 + F5 + A03★ — View-only's two faces, a look back on the week and on the board (the version viewed is spoken).
- S5 F6 + A10 + A11 + A12 + A13 — no mark, no words: draft day and OG, a saved plan, the next-week peek, the OIL view.
- S6 F7 + F8 + A08 — the corner number not read twice, in Chromium and WebKit; beside the ALL AVAIL count and OG.
- S7 F9★ + A09 — words follow the mark through a change, Undo, Redo, a refill and a put-back.
- S8 F12 + A02 — AL7+ and two-digit numbers, then an older dot.
- S9 F13 — a member reading View-only Sched.
- S10 F10★ + A20★ + A21 + A22 + A24 — nothing else picks up the hidden words: search, highlights, drag and tap-to-place,
  copying, the crew list, tooltips, the changes window.
- S11 F11 + A25 + A26 — not a pixel moves: dense day, corners, redraws; leave, reload, return.
- S12 A23 — print and export the result (the words must not appear on paper or in the export).

**Walker B — the late request's colours, the emptied time, and the plain-user round**
- R1 F14★ + A14★ — a waiting request on both week pages (and F's point 3: hover adds a solid underline?).
- R2 F15 — the same request on a Ground Programme row, and cancelled.
- R3 F16★ + A15★ — waiting, then out, then older, on the week and the board together (look back included).
- R4 F17 — the older pill for every kind of request; colours that nearly match (an older AL4 leave pill).
- R5 F18 — a look back at the amendment that carried the request.
- R6 F19 + A16 + A17 — a shared request across days at different amendments; edited, moved and restored after it went out.
- R7 F20 — the board's OIL view, a rejected request and a deleted one.
- R8 F21 — the late request and the screen reader (is its mark spoken at all?).
- T1 F22 + A18★ — empty a time on a published day: grey, then red, the line 1.5px, nothing grows; phone and desktop.
- T2 F23★ + A19 — an emptied time already gone out, then falling under the missing-time rule.
- T3 F24 + F25 — the same on the board and on View-only's working draft; does the emptied time speak?
- P1 F26 + A27 — the plain-user round (above), every door pressed.
- F27 (his own screen and his own phone's reader) is not walked: it is his iPhone look, carried to his look card.
