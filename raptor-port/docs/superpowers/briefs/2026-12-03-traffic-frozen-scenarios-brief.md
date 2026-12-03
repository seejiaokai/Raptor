# [TRAFFIC-FROZEN] — scenario design brief (one round; the same words for each designer, 3 Dec 26, chat 239)

You design the scenarios for the bug check of one fix. You build nothing and change no file except your own report.
Another designer gets these same words; neither sees the other's list. The builder (Opus, chat 239) designs none.

## The fault and the fix
- **The fault, on `main` today:** on a published day, the Traffic window — opened by the "Traffic" button beside each
  wave's name — reads the LIVE working copy, whatever version the page shows. So on View-only Sched's "as issued"
  view a member reads traffic lines a scheduler has typed for the next amendment but not yet published; and when a wave
  has been added before it in the working copy, the button for issued "WAVE 1" opens another wave's traffic. Code:
  `raptor-port/src/ui/html.ts` (the `data-air` button, near `airbtn`), `src/ui/interactions.ts` (the click →
  `setAirKey`), `src/ui/pops.ts setAirKey`, `src/ui/Modals.tsx airGo`, `airEditable`.
- **His ruling, D3141 (3 Dec 26):** on a published day the Traffic window opened from the issued day, or from any look
  at an older version, shows that version's traffic, read only, never the working copy's unpublished lines; fixed on
  its own, ahead of [SEL-JUMP]. Read its full row: `grep -h '^| D3141 |' .claude/decisions-full/*.md`; and D1647 (the
  window on View-only is the plain read-only list for everyone, an admin included; traffic edited on Edit Schedule and
  the Scheduler Board only), D3014 and D2976 (changed Traffic is marked; the board's look at an older version shows
  the word, not a button).
- **One reading open, his to answer — design for BOTH:** on Edit Schedule, an admin looking at an older version (the
  plans selector's look at a published version): (A, recommended) the Traffic window opens read only, the same plain
  list as View-only's — no typing boxes, no ✕, no "Add row", no "Done"; (B) the plain word "Traffic", no button, as
  the Scheduler Board's look already shows.
- **What stays live:** the working draft on View-only ("Working draft — not issued"), Edit Schedule's working copy, the
  Scheduler Board's live day — the window there reads and (for an admin on Edit Schedule and the board) edits the
  working copy, as today.
- The fix's plan is step 1 of `raptor-port/docs/superpowers/plans/2026-12-03-sel-jump-plan.md` on the branch
  `claude/sel-jump-239` (`git show origin/claude/sel-jump-239:raptor-port/docs/superpowers/plans/2026-12-03-sel-jump-plan.md`),
  its §2 row "Traffic button and its window", and its note that an input's own window and the stores popup may have
  the same shape (check whether a frozen face draws their openers).

## Read first
`.claude/rules/bug-check.md`; `raptor-port/docs/bug-check-checklist.md` and the sections of
`raptor-port/docs/bug-check-order.md` it names for scenario design (§4, §7.0, §7.0a, §7.11's lessons); the area page
`.claude/rules/decisions/scheduler.md` (View-only Sched; publishing, amendments and signing; the amendment-look
lines); `.claude/rules/decisions/people-accounts.md` (who may see what); `raptor-port/docs/walk-scripts.md` §the
brief's shape. Seeded accounts: `ad`/`a` (admin), `us`/`us` (member, Ranger).

## What to hand back
Scenarios a walker runs in the real app (and tests a builder writes), each: **who** (member / admin / which page and
device — his iPhone 402 wide, his PC 1536 at 125%), **the state made through the app's own controls** (publish a day,
change traffic on the working copy, add a wave before it, publish again, look back, unpublish…), **the press**, and
an **EXPECTED** line in the app's words — what the window lists, whether it can be typed in, what the page behind it
shows. Cover: every page and view that draws the button (issued, working draft, a look back, Edit Schedule live and
its look, the Scheduler Board live and its look), the reading's A and B, a wave added, moved or deleted between
versions, a day at the Original vs ALn, traffic emptied in the working copy, the window left open while the version
changes underneath (unpublish, publish, undo, another tab), the window's ways out, the top bar over it (D1645), and
the plain-user round (D1557). Then the same question for any other window a frozen face opens that reads the live day
(an input's own window, the stores popup, the ALL AVAIL count) — say which you found and how you found it. Rank by
consequence. Not findings: a problem only in data already stored (D56); a scheduler who is not an admin (D785);
screen-reader work (D3071).

Write your whole list to the report path you were given; under 120 lines.
