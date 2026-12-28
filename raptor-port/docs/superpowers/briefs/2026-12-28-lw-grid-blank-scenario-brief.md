# Scenario design brief: the FULL check of the Leave War grid's two faults (chat 642, 28 Dec 26)

You are a **scenario designer**, blind: another designer gets this same brief and neither sees the other's list. You design the walk: what a
walker drives in the real, built app through its own controls, at a phone's width (402, touch; Chromium and Playwright's WebKit) and a desktop's
(1536, Chromium). Think at high effort. Read only: build, test and run nothing, write no file, start no helper. Your whole report is your final message.
**Do not open:** `HANDOFF.md`, anything in `raptor-port/docs/handpass/`, `docs/walk-ledger.md`, `docs/archive/`, anything under `D:/raptor-work/`, or any other
file whose name holds `grid-blank` with `scenario`, `walk` or `read`. In your first line quote this brief's title and its last sentence.

## The instruction (as written)

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> The whole stored world is DEMO DATA that will be CLEARED before the database step. Do not report a problem whose harm exists only in data already stored when the code is already correct going forward. If the app would do it again to NEW data, report it.

A scheduler is always an admin (D785). People: Saber (admin), Ranger (member); a guest is view-only. A thing nobody can do in the app today
(`raptor-port/docs/cannot-happen-today.md`) is no scenario.

## What changed (branch `claude/lw-approvals-phone-639` against `origin/main`; `git diff origin/main -- raptor-port/src`)

**1. The grid no longer goes blank after its own jump.** A phone draws a rolling window of months; a desktop draws the whole year, a month at a time. A jump to a
month not drawn yet draws that month and lands on it. The days showed, went blank and striped for up to 0.3 s, and came back. Now, once the days
of the place he jumped to have shown, they stay. A scroll event that reaches the grid while it is hidden is no longer read either: Approvals pressed in the moment a month
lands used to leave that month blank for an instant on the way back.

**2. A double tap on a window's way out opens nothing behind it, on a slow device too.** The second tap of a double tap, within 0.6 s of the close (0.45 s for "Show ›")
and close to the first, is swallowed. That time was kept by a timer of the page and judged by when the page heard the tap. It is now judged by when the browser says the
finger lifted. What must still get through, as before: a tap after that moment, on the same spot; a quick tap elsewhere on the grid; a month button; the top bar; any key; a tap after a
window closed by a key, a scroll or a tap on the grid itself.

**The promise's sources:** D1477 (the pressed month stays lit), D1177 (where the war and a picked period land), D672 (Undo and Redo move the screen only when the change is out of view), D1141 (a
line of My leave takes the grid there), D1142 (the bell's Leave War line), D1231 (a request's dates on Approvals, the "Back to Approvals" bar), D262 (the month buttons work while something is being moved),
D1984 and D1985 (two double taps left as they are, on purpose). Full rows, from the project's top folder, in the shell:
`grep -h '^| D1477 |' .claude/decisions-full/*.md`. The page: `.claude/rules/decisions/leave-war.md`. Contracts, under `raptor-port/docs/`: `ui-contracts.md` (§The Leave War grid draws a window of months; §The Leave War opens on
the war being bid on), `performance.md` (§C and §E), `feature-impact.md`. Where to click: `docs/find-your-way.md`, §The Leave War and OIL. No reading of his words is open.

**The host's list of what may be touched; say what it lacks.** Roads that move the grid to a day: a month button; a request's dates on Approvals; Undo and Redo; the way back
from Approvals, Balances and the OIL tab after another period was picked; the bell's Leave War line; a line of My leave; a clash's line; a day of the under-manned list; "Show" on the manning note; a period picked on the grid; a new period
created; the first visit; the Leave War left for another page and come back to. Windows whose closing arms the second-tap guard: the one-day and the drag windows, the person window, ⚙ Settings, the event window, the Events list, the Manning sheet, a
counter's window, the OIL tracker, the event box, the move banners, the Required rows' panel, rename form and number pad, the day panel, the under-manned list, Open for bidding, New period, the slim "Back to
Approvals" bar, the Calendar window.

**Not findings:** a second try at a ✕ 0.9 s after the first on a device ten times slower than his PC, where the window still shows (filed); the grid's stripes seen before the
place jumped to has first shown; the grid's look while his own finger flings it faster than it draws; the pinned dates blank on a hard pull past the page's foot on his iPhone (D1961).

## What to hand back

1. Every road, window, reader and overlay of the two, with what should be seen. Mark any the host's list lacks.
2. 18 to 26 ranked scenarios: **ID · fault 1 or 2 · setup (person, page, size, browser, made through the app's own controls) · action, each press with its timing ·
   EXPECTED with its source · what would disprove it, and how it is observed** (a blank of 0.05 to 0.3 s is never seen by one picture: say what is recorded). No source: write "RECORD exactly what it says". Cover: a month drawn and not drawn; the roster's
   groups folded and open; a jump that also changes which people's rows stand; January and December; two jumps one straight after the other; a jump, then another tab or page at once, and back; a jump while the year still fills; zoomed out; an entry being moved; a phone on its side;
   a slowed page; each hand's way of tapping twice; what must still get through; a member and a guest.
3. One **plain-user round**: an ordinary half hour on the Leave War for an admin on a phone and on a desktop, every control that opens or closes something pressed, then every other place that should show the result looked at.
4. For each lesson in `raptor-port/docs/bug-check-checklist.md`, "The lessons of §7.11", 1 to 33, and each of 34 to 62 in `raptor-port/docs/bug-check-order.md` §7.11, the scenario that carries it, or a few words why it cannot apply (group those that cannot).
5. Negatives: "I checked X and found nothing to design for, because…". And any suspected missing call site, with the file and the steps that would show it.

At most 3,000 words.
