# Brief — design the walk scenarios for [BANNER-OLD-FINDS] (chat 271, 4 Dec 26)

You are a SCENARIO DESIGNER, not a code reviewer, and you change no file. Another designer gets this same brief; you are
blind to each other — read no file named `SCEN-271-*`, and if a handoff block is pasted into you after a compaction of
your own, do not read it and say so in your report.

Read-only copy of the project at `main` (no pictures): the folder you are started in. The app lives in `raptor-port/`.

## What is being changed (the promise — the code is not written yet)

Three older faults of the Scheduler's "look" banner and its neighbours, found by the walk of 4 Dec 26
(`raptor-port/docs/handpass/2026-12-04-banner-row-W1.md`, `…-W2.md`; the job item: `OUTSTANDING.md`
`[BANNER-OLD-FINDS]`). The "look banner" is the bar shown when a scheduler looks at an issued version (or a saved plan)
of one day — on Edit Schedule's week (each day's column) and on the Scheduler Board (the board's side column, `#sbWarn`).
For an issued version it carries "← Back to live copy" and "Load onto working copy"; when the day has unpublished edits
the first press of Load ARMS it ("Discard N edits & load — confirm" + "Keep editing"), a second press loads.

- **L1 — the keyboard's place.** Today, Enter (or Space) on "Load onto working copy" arms it, but the banner is redrawn
  and the keyboard focus drops to the page: nothing focused; the next Tab lands on "← Back to live copy", whose Enter
  closes the look. "Keep editing" the same. The fix (the host's plan): a KEYBOARD press of Load that arms it puts the
  keys on the armed confirm button; a keyboard press of Keep editing puts them back on "Load onto working copy" — each
  on the SAME surface that was pressed (the week's banner or the board's), the same day. A mouse or finger press leaves
  focus where the browser puts it (the app's precedent for a redraw after a keyboard press: the standalone-jet chip).
  Source: the design guide `raptor-port/docs/design-practices.md` §2 (the keyboard returns to the control that opened a
  thing) — the host's reading for this case.
- **L5 — the plans rename window's Done.** Opened from the plans menu's pencil (Edit Schedule's day head, the board's
  plans selector). Typing a new name and pressing Done once sometimes leaves the window open: the name is committed as
  the press starts (the box loses focus), the plan tabs above re-wrap (one row ↔ two), the window changes height, Done
  moves from under the finger, and the press lands on the window's foot (2 of 12 on a desktop, 4 of 12 on a 402-wide
  phone). The fix: one press of Done always closes it with the new name saved; and the same for every other control in
  that window that a press could move (the plan tabs, Select, Delete plan, ✕) — what was under the finger stays under
  it. The name rules are unchanged: an empty or duplicate name is refused with its toast; Escape drops a half-typed
  name; a rename is one undo step.
- **L8 — a window left over the board's banner.** On the board, narrowing the side column (its grip — by drag, or by
  keys such as Home) makes the banner taller (its words wrap to more rows), but an open ALL AVAIL window or changes
  window that the APP placed (not one he dragged) stays where it was, so it can sit over the banner's lower words or its
  buttons. Today the window is placed again only when the banner appears, is armed or goes, the browser resizes, or the
  board scrolls. The fix: also place it again whenever the banner's SIZE changes (and keep watching a banner that is
  replaced; stop when the window closes). Kept as today: a window he dragged by its bar keeps his place; one he only
  resized keeps his size and left edge with the app's top; the phone's bottom panel is untouched (rulings D1106, D1523,
  `[AVAILWIN-PREVIEW-BAR]`; the code's own account is the long comment above `BOARD_BAR` in `raptor-port/src/ui/floatwin.ts`).

Not built in this job (put to him as questions instead): where the board's banner sits (inside the Live Checks scroll
box), the cyan focus ring on the banner's buttons and View-only's day drop-down, the phone's AIRCREW tab over the right
end of Edit Schedule's rows, and View-only's day drop-down losing the keys after a keyboard pick. Do not design
scenarios for those, but DO say if any scenario of yours would be changed by them.

## Rulings and pages to read

`.claude/rules/decisions/scheduler.md`, `.claude/rules/decisions/design.md`, `raptor-port/docs/design-practices.md` §2;
the full rows by number with the shell, e.g. `grep -h '^| D3271 |' .claude/decisions-full/*.md` — D3271, D3272, D3228,
D3224, D1106, D1523, D1646, D1771, D2112. The bug-check order's §7.11 lessons
(`raptor-port/docs/bug-check-order.md`, and its one-line list at the foot of `raptor-port/docs/bug-check-checklist.md`)
— say which apply to each scenario. Earlier walk scripts you may borrow from: `raptor-port/scripts/handpass/brw1-*.mjs`,
`brw2-*.mjs`; the browser tests `raptor-port/e2e/lookbanner.spec.ts`, `availwin.spec.ts`, `changeswin.spec.ts`,
`boardside.spec.ts`, `look-keys.spec.ts`, `keys-windows.spec.ts`.

## Your job — verbatim, the finder wording

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

For each scenario: the surface (Edit Schedule week / Scheduler Board / its windows), the size (his PC: a browser window
1536×864 at 125% scaling; his iPhone: 402×874, WebKit), the setup made through the app's own controls where it can be,
the exact presses (keyboard, mouse, touch — at a person's ordinary speed), the EXPECTED line with its SOURCE (a ruling,
a contract line, "as on main today", or two surfaces that must agree — one with no source is written "RECORD exactly
what it shows"), and the observation that would disprove it (a picture, a measured box, what holds the focus). Include
the "left as it is today" halves (a mouse press; a window he dragged; the phone panel; the name rules) so a fix that
breaks them is caught. Give explicit negatives ("I checked X and found nothing to add"). Rank by likely harm; keep it
to what one walk can hold (about 15–30 scenarios), marking the must-walk ones.

## Write your report

Write it whole to the file the host's prompt names, and end your answer with that file's path. Plain Markdown.
