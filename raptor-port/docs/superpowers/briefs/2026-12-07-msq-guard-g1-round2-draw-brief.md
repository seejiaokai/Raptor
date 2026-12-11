# G1 round two — check the facts on the running app, then draw the pictures (chat 308, 7 Dec 26)

You are a fresh Opus helper. **Draw on the real app, don't build anything:** no file under `raptor-port/src` changes. You
work in `D:/raptor-work/chats/Raptor/heuristic-agnesi-a3e048` on the branch `claude/msq-s1-guard-6ae5e1` (it is
already checked out there). Don't commit, push or switch branches. `raptor-port/node_modules` is a JUNCTION to the main
folder's: never delete through it.

## The background (read these first)
- His ruling D3349 and its answers D3613 (`grep -h '^| D3349 |' .claude/decisions-full/*.md`, the same for D3613, D2592, D2821, D1622).
  In short: when an open form with two or more boxes filled or changed would be lost, one question comes first,
  "Discard what you typed?" (Discard · Keep typing), the form's name on the card's lighter second line. It isn't built yet.
  On this branch today (KR-4 built) every door goes through and closes what is open silently.
- The plan, `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §3 (the table of rows: what each
  close loses and keeps), §16.1 (the questions, Q-C … Q-J and "Round two gains"), §16.2, §16.3.
- Round one's drawing: `raptor-port/docs/mock/2026-12-05-g1-discard-card/README.md`, `draw.cjs` (sign-in, devices, the
  marks, the drawn card cloned from the app's `.askcard`, placed by a copy of `ui/AskCard.tsx`'s rule). Start from that
  script. **The card's look is now look A, "Panel" (his D3614):** the menus' dark surface and edge, buttons unchanged.
  Read `ui/AskCard.tsx` and the menu's CSS to clone it, and name what you used.
- How to write a walk script, and its traps: `raptor-port/docs/walk-scripts.md` (read §1–§5).

## Set-up
From `raptor-port/`: `npm run build -- --outDir dist-g1r2` (the checks lock isn't needed for one build; if
`node scripts/gatelock.mjs status` shows it held, wait). Serve: `npx vite preview --outDir dist-g1r2 --port 4295
--strictPort` (in the background). Sign in as `ad` / `a` (Saber, a master admin, sees 142 and 149). Sizes as round one:
his iPhone 402 × 874 WebKit touch 3×; desktop 1536 × 864 Chromium 2×.

Put the script and pictures in `raptor-port/docs/mock/2026-12-07-g1-round2/` (`draw.cjs`, `README.md`, `measures.json`,
`run.log`, each picture with a `-crop` twin cut to what the card is about). Read every staged value back off the screen
before a picture. A picture shows only what its card is about; mark the subject with round one's magenta outline. A drawn
part is outlined magenta and tagged **New**; everything else is the real app.

## Part 1 — the facts, pressed on the running app (write them first, in README §Facts)
For each, press the controls as a person would (never set state by script), say what happened, and give one picture
where it matters. Say plainly where the app differed from what is written here.
- **F1 (Q-C) — two counted forms open at once.** Find a pair that can really be open together and that one press would
  lose together. Try the Input window opened on the Inputs page with the Calendar window (its holiday form) open beside
  it; then try the Input window and Admin → Users' "Add a person" (does the Input window survive a page change?). Report
  every pair you can reach, with the presses.
- **F2 (Q-E) — Log out.** Where is Log out on a desktop and on his phone; press it with "Add a person" typed (two boxes):
  what happens today (lost silently?).
- **F3 (Q-F) — opening another row in its place.** Admin → Users: open a person's row, change two boxes, then open
  another person's row: what happens to the first? Admin → Squadrons: "+ New squadron" with a name typed and a place
  picked, then open 149's row: the same question.
- **F4 (Q-H) — Undo.** Add a person (Bandit) and save; open his Users row; change two boxes; press Undo in the top bar
  (taking back adding Bandit): what happens to the open row? Also: on the Tracker, with "Edit details" open and changed,
  does the Tracker page's own Undo close it?
- **F5 (Q-J) — the Inputs page's own tabs and month.** On the Inputs calendar open a day, start a new note (words and a
  type), then press the Medical tab and, separately, the next month: what closes, what is kept (§3 says a note's words
  are kept on blur)? With the Input window open, does a tab or month change close it?
- **F6 — ✕ and Escape.** For "Add a person", "New leave war", the Tracker's "Edit details", a Users row: with two boxes
  filled, what do ✕ (where there is one), Escape and Cancel do today? And the Input window's ✕ with ONE change (it asks:
  "Close it and lose them?" — confirm, and the words of its buttons).
- **F7 (Q-I) — the Tracker's question.** Move two events on a Tracker chart without saving, open "Edit details" and
  change two boxes, then pick 149: what comes, in what order?

## Part 2 — the pictures (the cards they serve, in the order drawn)
Desktop unless said; a phone picture where the card names his phone. Each one picture per card at most, unless named.
1. **Undo (Q-H):** Bandit's Users row open, two boxes changed; the drawn card hanging from the top bar's Undo button
   ("Discard what you typed?", second line the row's name as the app heads it). Desktop.
2. **Log out (Q-E):** "Add a person" typed (two boxes); the drawn card hanging from Log out. His phone (Log out where the
   phone has it), and a desktop one.
3. **Another row (Q-F):** a Users row with two boxes changed, the drawn card hanging from the other person's row pressed.
   Desktop.
4. **✕ and Escape:** "New leave war" filled (name and dates) on his phone; the drawn card hanging from its ✕.
5. **The Input window's own question (today):** its ✕ pressed with one change: the real "Close it and lose them?" card.
   Phone, crop to the window's head.
6. **Keep typing, the form out of sight (L5), his phone:** "Add a person" typed, the people list scrolled down until the
   form is off the screen, 149 picked, the card (round one's `04d` state, in look A). Then two results, each drawn: **A**
   the page scrolled back so the form is in view, the caret's box outlined (Initials), the menu closed; **B** the page
   left where it was, the menu closed, the form still off screen.
7. **Two cards side by side (W4):** the Input window's real "Close it and lose them?" (Discard and close · Keep editing),
   and the drawn "Discard what you typed?" (Discard · Keep typing) at the 149 pick. Crops only.
No picture for F1 or F7 unless the facts surprise you; say so.

## When you finish
Write the README (Facts first, then the picture table as round one's, then "Where the app differed", then the measures),
and a 15-line summary into `D:/raptor-work/chats/Raptor/heuristic-agnesi-a3e048/raptor-port/docs/mock/2026-12-07-g1-round2/SUMMARY.md`.
Stop the preview by its port (`Get-NetTCPConnection -LocalPort 4295` → `Stop-Process`, never by a command-line
pattern), delete `dist-g1r2`, and report in your final message: each fact in one line, each picture's file name, anything
you could not reach. Watch console errors, page errors and 4xx responses; report any.
