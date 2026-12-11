# G1 round five — draw the ways out of an Admin row, and two smaller cases (chat 325, 9 Dec 26)

**You are a fresh Opus drawing helper.** Nothing under `raptor-port/src` changes. You work only in your own copy,
`D:/raptor-work/325/draw5` (a detached worktree of `claude/msq-s1-guard-6ae5e1` at `ae43d8de7` — G1-1 to G1-4, G1-6b and
three parts of G1-6c built). Use `git -C D:/raptor-work/325/draw5 …`; never `cd ..` out of it; never commit, push, stash
or switch. Its `raptor-port/node_modules`: make a JUNCTION to `C:/Users/User/projects/Raptor/raptor-port/node_modules`
(PowerShell `New-Item -ItemType Junction`) after checking the two `package-lock.json` files are the same; never delete
through it, never `npm ci`. Builders work at the same time in `D:/raptor-work/chats/guard-323`, `D:/raptor-work/325/g16a`
and `D:/raptor-work/325/g15` — never touch those folders. Build with `npm run build` under the checks lock
(`node scripts/gatelock.mjs take "guard-325 — round five drawing build"` from `raptor-port/`; release the moment it ends;
held → wait) into its own folder (`dist-g1draw5`), and serve it on a port you checked is free. Outputs: the pictures and
the page in `D:/raptor-work/325/draw5/raptor-port/docs/mock/2026-12-09-g1-round5/` (the coordinator copies them into the
project); your logs and fact pictures in `D:/raptor-work/325/draw5-out/`.

## Read first
- Round four, whole: `raptor-port/docs/mock/2026-12-08-g1-round4/` — `README.md` (how the card is drawn and placed, the
  sizes, the run), `draw.cjs` (copy it into round five's folder and extend it — never edit round four's), `facts.json`,
  and the page `page/index.html` (the cards' look and shape: the top box "What to look at now", each card's When /
  Example / Today / choices with a picture each / Said back; fixed at 402 wide: `.top>b` only is a block).
- G1-5's brief and its Fable check: `D:/raptor-work/325/2026-12-08-msq-guard-g1-5-brief.md` (its §11 "For him", U8, S5,
  E9h, row E) and `D:/raptor-work/325/2026-12-08-msq-guard-g1-5-brief-fable-check.md` (its part 4 "Row E", F5, F6).
- His rulings, full rows (`grep -h '^| D3436 |' .claude/decisions-full/*.md`, the same for D3349, D3613, D3413, D3442,
  D3446, D3438, D1625, D1626, D1222, D3121, D2439, D2920, D3614, D3293): the People & accounts page's
  "Discard what you typed?" lines. **D3438: every card quotes the ruling of his that already covers it, or names exactly
  what is still open; a card whose only other choice is an exception to his own rule is a line he may object to, not a
  question.**
- `.claude/rules/plain-language.md` and his memory of how a card is shaped: one named example with the people's roles in
  brackets, what he sees, ONE decision, one-line choices, sayable back in three lines; every question first says when it
  happens in real life and how often (D2439); its number on it (D2920).

## What to draw (desktop 1536 × 864 at 2×, his iPhone 402 × 874 WebKit at 3×, as round four)
Signed in as Saber (admin) unless said; the card placed by round four's copy of the card's placing unless the case says
otherwise, outlined magenta and tagged **New**; each picture with a `-crop` twin cut to what it is about; a **Today**
picture (grey tag) beside each New one. Every staging step a press of the real control. Read each fact off the running
app before its picture; a fact you could not press is said so ("read from the code, not pressed").

1. **Card 159 — Escape over an Admin row he has changed (G1-5's row E).** His rule already says Escape asks (D3413 140 A:
   "at ✕ and Escape, never Cancel"); what is open is only WHERE the card stands, because a row is not a window. Today
   (pressed): Escape folds the row (or "Add a person", or Give access, or a Squadrons row) and empties it, nothing said.
   Draw, desktop and phone, for an open Users row (Ace (pilot): sign-in and role changed) and for "Add a person"
   (Bandit, BK): **A — the card at the open form's own top right corner, inside it** (as D3436 152 A puts it for a
   window with no ✕; the coordinator's recommendation); **B — the card under the box he was typing in when he pressed
   Escape.** Check each card stands on top (the point at the middle of Keep editing is Keep editing) and does not cover
   the box he typed. Decide with the D3438 rule whether this is a question or a "say if you object" line, and say why on
   the page's notes for the coordinator (not on the card).
2. **Card 160 — the row's own heading pressed again.** Today (pressed): with Ace's row open and two boxes changed,
   pressing Ace's own name at the row's head folds the row shut and his changes are gone, nothing said; the same for a
   squadron's row on Admin → Squadrons pressed again, and for the Users section's heading folding over an open row.
   No answer of his names this press. Choices: **A — ask first, the card right under what was pressed (recommended:
   it is a way out like ✕ and Escape)**; **B — fold quietly as today.** Draw A at Ace's heading, desktop and phone.
3. **Card 161 — Keep editing when the search hides the row he was typing in (G1-5's F6).** When: an admin has Ace's row
   open and changed, types another man's callsign in the Users search box to find him, and presses that man's row — the
   card asks (G1-5 builds this). Today he answers Keep editing: the card goes, but the search still shows only the other
   man, so Ace's row — the work he chose to keep — is out of sight. His D3442 reading 1/142 A: Keep editing brings the
   form back into view. Choices: **A — Keep editing clears the search, so Ace's row shows with the cursor in his box
   (recommended: his rule brings the form back)**; **B — the search stays as typed; Ace's row stays hidden until he
   clears it.** Mind D3293 (an open reading about which searches clear at a squadron pick) — name it on the card only if
   it changes the answer. The card is not built yet: draw A by staging what A would show, and say "drawn, not pressed".
4. **A line under card 159, "say if you object": the Calendar asked for again at another month.** Today (pressed): with
   the Calendar open on May and "Add a holiday" half typed (or a holiday sheet read in), pressing "Calendar…" on the
   Inputs calendar's settings window (it asks for the Calendar at another month) rebuilds the Calendar and the typing is
   gone, no question. The coordinator's reading: nothing is lost and nothing asks — the Calendar simply moves to the month
   asked for, the half-typed form kept as it was. Draw today's loss (Today) and, as "drawn, not pressed", the form kept.

## The page
Write `page/index.html` for round five in round four's shape: the top box "What to look at now" listing 159, 160, 161
each in one line with its recommendation and a link to its pictures; then each card; numbers on each card in sight;
pictures inside the box of the choice they show (D3121), each cropped to what it is about, its plain name above it;
tap-to-zoom with a Close button. Render it yourself at 402 × 874 (WebKit) and at a desktop width before you finish, and
fix anything that breaks, runs off the side, or puts bold words on lines of their own. A README in round four's shape
(the pictures table, facts read, "Not drawn, and why").

## Return
A short report: each card, whether you made it a question or a line and why, any fact you could not press, and the
paths. Write it also to `D:/raptor-work/325/2026-12-09-msq-guard-g1-round5-draw-report.md`.
