# Walker brief — the re-walk of the Leave War's Undo row landing, fix rounds 1–4 (chat 376, 13 Dec 26)

You are a Sonnet walker (his D3362). Read `raptor-port/docs/walk-scripts.md` whole first — it is how a walk script is
written and the traps each has cost. Repo `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6`, branch
`claude/msq-s1-guard-340`, its build in `raptor-port/dist/` (build it with `npm run build` from `raptor-port/` only if
`dist/index.html` is older than the branch's last commit). Serve it with `npx vite preview --port {{PORT}}` (your own
port — never 4173) and stop it by its port when done. Drive a real browser by a Playwright script of your own, kept in
`D:/raptor-work/376-fix/walks/{{WHO}}/` with its pictures — nothing written into the repo. Your size:
**{{SIZE}}**. Sign in as `ad` / `a` (Saber, admin) unless a step says otherwise. Change no repo file.

**The rule being checked** (his D672 / D670): Undo and Redo leave the screen where it is when what they change is in
view; they move only when it is out of view, and a moved row rests wholly on screen, clear of the top bar, the pinned
date row, the passing note at the foot, the slim Approvals bar and (phone) the day panel. And (his D3413, the guard
rail): an Undo never loses or mislays typed work in an open form without asking first.

**For each step: a picture right after the press and one settled (about 1 s), the scroll position (`scrollY`) and the
period shown, before and after, and PASS / FAIL with one line why.** Report in your final message, a table of steps.

## Steps

W1 — a man near the bottom of the roster: approve his leave on a day in view, scroll to the top, open Inputs, press Undo:
   the Leave War comes forward, his row wholly on screen, clear of the passing note ("Undid: …") at the foot. Redo the same.
W2 — the same man, his row already wholly on screen (just under the pinned date row; just above the foot): Undo moves
   nothing (`scrollY` equal).
W3 — (phone only) open the day panel on a day; Undo a change to a man whose row would sit behind the panel: his row lands
   above the panel. (desktop only) drag the day window to the foot-right, his row on screen beside it, his changed cell
   clear of it: Undo moves nothing.
W4 — fold his group, press Undo of his change: nothing jumps, then or 4 s later when you unfold the group.
W5 — make an OIL award dated in the 2026 period; pick the next period in the Period picker; Undo: the 2026 period comes
   forward and his row is shown. Then the same with Balances open: Balances stays, the period under it does not change.
W6 — place a bid on a January day of the next period; pick back the 2026 period; drag the Required row over two July
   days, type 4, tick "From … on"; press Undo: the period stays 2026, the panel still holds 4 for July; nothing asked.
   Then the same with a bid window open on a July day holding typed remarks: the words survive.
W7 — Calendar (⚙ → Calendar): set "every Thursday is night"; look at a later month on the war where Thursdays show; Undo
   and Redo: the grid does not jump to the rule's first day; the period does not change. A single day's class set and
   undone on the war: the grid goes to that day only when it is out of view.
W8 — the plain-user round (§7.0a of `raptor-port/docs/bug-check-order.md`): on the Leave War, place, move and delete a
   bid, approve one, give an award, each followed by Undo and Redo; every control that opens or closes pressed; the
   Inputs list and calendar checked to show the same as the war after each.
W9 — the keys: Ctrl+Z / Ctrl+Shift+Z on the war do what Undo / Redo do (if the driven browser does not pass the chord,
   say so; do not count it a FAIL).
