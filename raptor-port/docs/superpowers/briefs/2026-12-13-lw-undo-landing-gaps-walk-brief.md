# Walker brief — fix round 5 of the Leave War's Undo landing: D3993, D3994, F1–F3 (chat 378, 13 Dec 26)

You are a Sonnet walker (his D3362). Read `raptor-port/docs/walk-scripts.md` whole first — how a walk script is written
and the traps each has cost. Repo `D:/raptor-work/chats/Raptor/objective-hopper-cf647f`, branch
`claude/msq-s1-guard-340`; its build is in `raptor-port/dist/` — the host built it from the round's code; do NOT rebuild.
Serve it with `npx vite preview --port {{PORT}}` from `raptor-port/` (your own port — never 4173) and stop it by its
port when done. **The host holds the PC's checks lock for you: never call `gatelock.mjs`, never touch
`C:\Users\User\.raptor-gates-lock`.** Drive a real browser by Playwright scripts of your own (the repo's browser
fallback, `playwright.config.ts`), kept with every picture in `D:/raptor-work/378-fix/walks/{{WHO}}/` — nothing written
into the repo; change no repo file. Your size: **{{SIZE}}**. Sign in as `ad` / `a` (`#luser`, `#lpass`,
`#loginForm button[type=submit]`; wait for `#vWeek .day`) unless a step says otherwise. Undo is `#undoBtn`, Redo
`#redoBtn`. Press real controls with the mouse or a tap — a DOM `.click()` on a control a person could not reach
(under a window, a backdrop) does not count. Set-up may use the page's own controls or the test bridge.

## What changed (and the rules)
- **His D3993:** an Undo or Redo of a Leave War change in another period, pressed while a Leave War form holds typed
  work, asks "Discard what you typed?" first, as the View box does: Keep editing undoes nothing, Discard switches the
  period and shows the change. Counted as the View box counts: two changed boxes ask, one closes quietly (D3349,
  D3613). A step in the period in view: nothing new — a form that stays open is not asked about (D3413).
- **His D3994:** on Approvals, an Undo of a decision whose request lies in a period not in view switches Approvals to
  that period and shows the request as it now stands, Approvals staying the tab in front; "Discard what you typed?"
  first only where a typed form is open over Approvals. Balances: nothing moves.
- **Fixed:** F1 (phone: an Undo of a bid in another period landed in the wrong month), F2 (Manning folded: a Required
  figure's Undo from the other period landed on January), F3 (desktop 125%: a row flush with the foot strip jumped 66 px).
- **Always (D672):** Undo and Redo leave the screen where it is when the change is in view; they move only when it is
  out of view, and a moved row or line rests wholly on screen, clear of the top bar, the pinned dates and names, the
  "Undid: …" note, the slim Approvals bar and (phone) the day panel. A day brought into view wears the cyan ring (D1449).

## The steps
**Your list is W1–W27 in the evidence sheet**, `raptor-port/docs/handpass/2026-12-13-lw-undo-landing-gaps.md`
§The scenarios — each with its sources and expected result; "RECORD" means report exactly what the screen shows, no
PASS/FAIL. The full lists behind them (more detail per case): `D:/raptor-work/378-fix/scenarios-fable.md` (F numbers)
and `…/scenarios-opus.md` (O numbers). Walk them in order at your size; a step marked for the other size only, skip and
say so. **Every question case: first the View box control run** (the same form state, press the View box, note ask or
quiet, press Keep editing), then the Undo.

**For each step:** a picture right after the press (phone: within about 100 ms) and one settled (about 1 s); the
period in View, the lit month, the corner year, `scrollY` and the grid's `scrollLeft`, before and after; the form's
state; the "Undid / Redid" note. Open the deciding pictures yourself and judge them by eye as well as by numbers; say
in your report whether you could view them.

## Report — your final message
A table: step, what you pressed, expected, what happened (the figures above), PASS / FAIL / RECORD, the deciding
pictures' full paths. Then each FAIL with its steps from a fresh sign-in, what the screen did and the rule it breaks.
Then every RECORD with what you saw. Then what you could not do and why. Console errors, page errors and 4xx responses seen.
