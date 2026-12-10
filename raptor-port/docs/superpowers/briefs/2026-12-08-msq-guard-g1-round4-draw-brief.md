# G1 round four — draw the presses still undrawn, and three new questions (chat 323, the night of 8 Dec 26)

**You are a fresh Opus drawing helper.** Nothing under `raptor-port/src` changes. You work only in your own copy,
`D:/raptor-work/323/draw4` (a detached worktree of `claude/msq-s1-guard-6ae5e1` at 86108b676 — G1-1, G1-2a and G1-3's
Logout built). Use `git -C D:/raptor-work/323/draw4 …`; never `cd ..` out of it; never commit, push, stash or switch.
Its `raptor-port/node_modules`: if missing, make a JUNCTION to `C:/Users/User/projects/Raptor/raptor-port/node_modules`
(PowerShell `New-Item -ItemType Junction`) after checking the two `package-lock.json` files are the same; never delete
through it, never `npm ci`. Another builder is working in `D:/raptor-work/chats/guard-323` — never touch that folder.

## Read first

- Round three, whole: `raptor-port/docs/mock/2026-12-08-g1-round3/` — its `README.md` (how the card is drawn and placed,
  the sizes, the run), `draw.cjs` (copy it and extend it — never edit round three's), `facts.json`; its page
  `page/index.html` — the cards' look and shape, and card 154's part 3, "Coming later", which this round draws.
- The G1-3 brief `raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-3-brief.md` — its roll-call table (rows 5, 6,
  8, 9, 10) and "Waits for his answer"; the G1-3 report (`…-g1-3-report.md`, §F7 and §F9's two presses); the Fable check
  of G1-3b (`…-g1-3b-brief-fable-check.md`, "For him" 2 and 3).
- His rulings, full rows (`grep -h '^| D3442 |' .claude/decisions-full/*.md`, the same for D3349, D3413, D3436, D3364,
  D2821, D3438, D1625, D1222, D3121, D2439, D2920, D3365): the People & accounts page's guard-rail lines
  (`.claude/rules/decisions/people-accounts.md`, "Discard what you typed?"). **D3438: every card quotes the ruling of his
  that already covers it, or names exactly what is still open; a card whose only other choice is an exception to his
  own rule is a line he may object to, not a question.**
- `.claude/rules/plain-language.md` (cards are for a non-technical owner: the app's own names, no code words).

## What to draw (desktop 1536 × 864 at 2×, his iPhone 402 × 874 WebKit at 3×, as round three)

Each with "Add a person" half typed (Bandit, BK) on Admin → Users unless said, signed in as Saber (admin), the card
placed by round three's copy of the card's placing, outlined magenta and tagged **New**, a `-crop` twin cut to what it is
about. Every staging step a press of the real control. Read each fact off the running app before its picture; a fact you
could not press is said so ("read from the code, not pressed").

1. **Row 5 — a bell line of his own squadron that changes page** (the card hangs right under the line, inside the bell's
   list, which stays open under it): one line of each kind that exists on this build and changes page from Admin — a
   SANS reminder, a Leave War line, an input line, a posting or Plan line about another man of 142. Desktop and phone
   for one of them; desktop alone for the rest.
2. **Row 6 — a bell line about another man of 142 while Admin → Users is shown**, Ace's row open with two boxes
   changed: the card under the line, its grey line "Ace" (his D3349's narrowing of D2821, D3413 139 A).
3. **Row 8 — the welcome card's "Check my quals"** (find what shows it; if it cannot be staged with a two-box form open,
   say so and why, and draw nothing).
4. **Row 9 — the Calendar's "Add a leave period for …"** with "Add a person" half typed on Admin → Users and the Calendar
   floating over it: the card under the button. Also, drawn beside it as a fact: the holiday form alone → no card, the
   Calendar still open (no card drawn).
5. **Row 10 — Quals' "+ Add person"**: check whether any form on Quals can hold two boxes typed (G1-1 counts Quals' new
   qualification as one box). If none can, draw nothing and say so: it would never ask.
6. **The Input window's "Back to the admin view" chip** (find it: the member view with the Input window open): the card
   under the chip, the Input window changed, at one change (D3413 141 A).
7. **Three real questions for his next round** (each a card of its own, a picture of today's fact above the choices,
   each choice its own box with its own picture — D3121; say when it happens in real life first — D2439):
   - (Q1) "Add a holiday" half typed in the Calendar, then "Every Monday" opened over it: today the holiday's typing is
     dropped with no word (check it by pressing). Choices: A — "Every Monday" asks "Discard what you typed?" first
     (the card under "Every Monday", grey line "Add a holiday"); B — as today. Recommended: A (the same as his rule
     everywhere else, D3349).
   - (Q2) The Inputs page's "Default window" (admins only: "Weeks ahead", "run to that week's Sunday"), changed, not
     saved, then another page pressed: today lost with no word. A — it counts as a form (two boxes: the page tab asks
     first); B — as today. Recommended: A.
   - (Q3) Admin → Data's two clear forms ("Clear old clutter…", "Clear edit history…") — a period picked and its dates,
     then another page pressed: today lost with no word. A — they count; B — as today, since only picks are lost.
     Recommended: the agent's honest lean with its reason (read D3364 and D3442's line on what counts first: a pick
     counts on the OIL credit bar).
   For each question, first check his rulings (D3349, D3364, D3413, D3442) for one that already covers it — if one
   does, it is not a question but a line under "Already your rule", quoting it (D3438).

## The cards — Opus drafts (you), a fresh Fable checks later (not you)

Draft the cards for a questions page in round three's shape — but do **not** publish anything. Numbers: next free card
on the page is **156** (round three used 145–154; 155 is the bell chat's, its message of 8 Dec 26). Parts: (1) "Already your rule — nothing to do": items 1, 2, 4, 6
(and 3, 5 if drawn), each a picture and one line, its ruling quoted in plain words; (2) the questions Q1–Q3, each with
its recommendation. Plain words only: the app's names, named people with their roles in brackets ("Saber (admin)"), no
ruling numbers or code words in the card text (D2164). Write them as a page source in
`raptor-port/docs/mock/2026-12-08-g1-round4/page/index.html` (a copy of round three's page shape, with only round
four's cards), the pictures beside it in `raptor-port/docs/mock/2026-12-08-g1-round4/` (both twins) and copied into
`page/img/`, a `README.md` as round three's, `facts.json`, `measures.json`, and your `draw.cjs`.

## Builds, ports and the lock

Build your own bundle (`npx vite build --outDir dist-g1draw4` or as round three's README does) **holding the checks
lock**: `node scripts/gatelock.mjs take "323 draw4 — round four build"` from `raptor-port/` (if another chat or the
builder holds it, wait and retry every few minutes; never build alongside), release it the moment the build ends,
pass or fail. Serving the built bundle and drawing need no lock. Pick a port no one uses (check it is free first;
e.g. 4296). Logs and raw pictures go to `D:/raptor-work/323/draw4-out/`, never into the project (his D3374).

## Report

Your final reply (also written to `D:/raptor-work/323/round4-draw-report.md`): what was drawn, each picture's name and
one line; each fact read and how (pressed or read from the code); what could not be staged and why; the drafted cards'
numbers and one line each; anything that looked like a fault on the way (say what you pressed and what happened —
nothing fixed). Size: about 3–4 h.
