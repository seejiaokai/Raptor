# Work order — Astra, a WALK (not a build): the Leave War's Undo row landing, the hard parts (chat 376, 13 Dec 26)

GPT-6.3 Astra. His one-off D3992: you walk the running app where a Sonnet walker is most likely to miss a fault, to see
whether a stronger model catches anything. **You change NO repo file and commit nothing.** You built this job's fix
rounds 1–4 (`1299c61f2` … `1a477df46`, branch `claude/msq-s1-guard-340`), so walk as a doubter: try to break it.

## How
- Read `raptor-port/docs/walk-scripts.md` whole first (how a walk script is written, the traps each cost).
- The build is current in `raptor-port/dist/` (built from round 4's code; `main` brought in since touched only the
  board, the drafts window and the OIL day list) — do NOT rebuild. Serve it: `npx vite preview --port 4391` from
  `raptor-port/` (stop it by its port at the end). **The host holds the PC's checks lock for you: never call
  `gatelock.mjs`, never touch `C:\Users\User\.raptor-gates-lock`.**
- Drive a real browser with Playwright scripts of your own (the repo's browser fallback, `playwright.config.ts`), kept,
  with every picture, under `%TEMP%/raptor376-astrawalk/` — nothing in the repo. Two sizes: desktop 1536×864 with
  deviceScaleFactor 1.25 (his PC at 125%), phone 402×874 isMobile + hasTouch (his iPhone). Sign in `ad` / `a`
  (`#luser`, `#lpass`, `#loginForm button[type=submit]`; wait for `#vWeek .day`). Press real controls — Undo is
  `#undoBtn`, Redo `#redoBtn` — never a script click a person could not make (a DOM `.click()` on a control under an
  open window does not count: use the mouse or a tap). Set-up may use the page's test bridge.
- **Look at your pictures.** For each step take one right after the press and one settled (~1 s); open the deciding
  ones with your image viewer and judge them by eye as well as by numbers. Say in your report whether you could view
  images; if you could not, say so plainly.

## The rules being checked (his words in the full rows: `grep -h '^| D672 \|^| D670 \|^| D3413 \|^| D3349 \|^| D3613 ' .claude/decisions-full/*.md`)
- D672 / D670: Undo and Redo leave the screen where it is when the change is in view; move only when it is out of view;
  a row counts as in view only when WHOLLY on screen; a moved row rests clear of the top bar, the pinned date row, the
  "Undid: …" note at the foot, the slim Approvals bar and (phone) the day panel.
- D3413 with D3349 / D3613: no press loses or mislays typed work in an open form without asking first; forms are
  counted one by one, the question asked from two boxes changed (one box closes quietly, as ruled).
- Round 4's protection: an Undo / Redo of a change in ANOTHER period does not switch the period while a Leave War form
  holds typed work, nor while Balances or Approvals is up (pressed on the Leave War); from another page the change's
  period comes forward.

## The hard parts — walk each at both sizes where it applies
A1 — **every kind of open form across two periods:** with JAN–DEC 27 created (or the next period) and a bid / holiday /
   award / event placed in it, back on 2026, open each form in turn holding TWO boxes typed — the Required panel, a
   bid window (a code picked + remarks), the day list's award edit, a counter form (⚙ → ＋ Counter), the event sheet, the
   rename form, Open for bidding, New period — and press Undo, then Redo. Each: period unchanged, the form still open
   with its words, nothing asked; then with ONE box typed (closes as ruled, or stays — say which).
A2 — **fast and mixed sequences:** five Undos in quick succession across a mix of steps (a bid in 2027, an award in
   2026, a holiday, a weekday rule from Calendar, a Required figure), then five Redos; then the same with the period
   picker switched between presses; and once pressed from Inputs, once from Edit Schedule. Each settled screen: the
   right period, the right row wholly in view or nothing moved, no stray jump seconds later (watch 5 s after the last).
A3 — **the row search racing the screen:** Undo of a change to a man far down, then within the next second: fold his
   group / unfold it; turn "+ SANS" on or off in ⚙; pinch-zoom (phone) to 0.4 and 1.4 of normal; turn the phone
   sideways and back (402×874 ↔ 874×402); change page and come back. Nothing may jump after the fact; when he is
   shown, his row wholly in view.
A4 — **rows at the edges:** a changed row exactly under the pinned date row, exactly above the foot, half under the
   slim Approvals bar (after a tap on a request's dates), half under the desktop's foot scroll strip; at zoom 0.4 and
   1.4 on the phone; a desktop day window dragged to the foot-LEFT over the names. Undo: a row wholly in view never
   moves (measure 0 px); a row partly hidden lands wholly in view.
A5 — **steps naming several people or days:** a group leave over three men (the first man's row is the one shown —
   check the row and the day agree); a drag over several days for two men approved at once; a weekday rule and a
   day's class set in one go on several days. Undo / Redo on the war and from Inputs: say what lands where, and
   whether the row and day shown belong together.
A6 — anything else you judge a Sonnet walker would miss here. Say why you chose it.

## Report — your last message
A table: step, size, what you pressed, what the rule expects, what happened (scrollY, period, the form's state, before
and after), PASS / FAIL / AS-RULED / UNSURE, and the deciding pictures' full paths. Then each FAIL as a finding: the
steps to reproduce from a fresh sign-in, what the screen did, the rule it breaks, your guess at the cause (file and
function) — no fix. Then: what you could not walk and why; whether you viewed your pictures; minutes taken.
