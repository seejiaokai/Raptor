# [LW-RETURN-KEEPS-SEARCH] — the scenario designers' brief (chat 353, 11 Dec 26)

The same brief goes to GPT-6 Astra and to a fresh, blind Fable, each blind to the other (his D2443; the bug-check order
§4). Neither of you built the change. You design SCENARIOS for a walk of the running app — what a person does, step by
step, and what the screen must then show — not a review of the code. Ask what is missing: which ways in and out, which
states, which orders would a walk miss. Read only; change no file.

## The change (branch `claude/lw-return-search-353`, commit 3f810ff49, on top of the multi-squadron batch)

- His D3605 and D3606 (11 Dec 26): within one squadron, a man who leaves the Leave War from its Balances tab and comes
  back finds it as he left it — on Balances, in its Balances / Days taken view, his words still in "Find a person". A
  change of squadron still empties the search and keeps the page and its view (D3318). The agent's reading, in D3606's
  row: leaving from Grid still reopens on Grid, as today.
- Before: leaving the Leave War put Balances down, so every return landed on the Grid with Balances' view and search
  reset (since M5a, Oct 26).
- The code: `raptor-port/src/leavewar/LeaveWarPage.tsx` (the page's activation effect and its cleanup — the cleanup no
  longer calls `setBalancesUp(false)`; on a return with Balances up the grid is told it is off screen and the window
  scrolls to its top), `raptor-port/src/leavewar/ui/lwnav.ts` (the page-in-the-grid-card's-place state: Grid,
  Approvals, Balances). Unchanged but relevant: `raptor-port/src/leavewar/ui/BalancesPage.tsx` (its view, search and
  the squadron-change clear, D3316/D3318), `raptor-port/src/leavewar/ui/Chrome.tsx` (the tab row),
  `raptor-port/src/leavewar/sync.ts` `openWarAt` (the bell's Leave War line: closes Balances and opens the grid on a
  day), `raptor-port/src/leavewar/ui/Matrix.tsx` (Settings' Rearrange and an event's Move put Balances down),
  `raptor-port/src/ui/Shell.tsx` (the Leave War stays mounted and is hidden on a page switch).
- Tests added: `raptor-port/src/leavewar/ui/balances.test.tsx` ("coming back to the Leave War keeps Balances as he left
  it"), `raptor-port/src/ui/msq-switch-clears-pages.test.tsx` (the squadron changed on another page).

## Read before designing

- The Leave War's rulings page, `.claude/rules/decisions/leave-war.md` — §Balances and leave grades, §Not built yet
  (the D3606 line), §Approvals and decisions (Approvals' visit ends when he leaves, D1421) — and the full rows
  `grep -h '^| D3605 \|^| D3606 \|^| D3318 \|^| D3316 \|^| D3317 \|^| D1421 \|^| D1483 \|^| D1503 \|^| D1506 ' .claude/decisions-full/*.md`.
- People & accounts' page, `.claude/rules/decisions/people-accounts.md` (the squadron picker, a View holder's pick,
  the member-view switch, sign-in), and the design page `.claude/rules/decisions/design.md`.
- The job's backlog item: `OUTSTANDING.md` `### [LW-RETURN-KEEPS-SEARCH]`. It has no plan of its own and no `Look only`
  rows. The earlier job whose look found it: `raptor-port/docs/handpass/2026-12-05-switch-clears-pages.md` §17.
- The bug-check order's lessons, `raptor-port/docs/bug-check-checklist.md` §The lessons of §7.11 — at least 10 (a page
  hidden and shown again), 12 (every page a window opens from), 29 (today moves at midnight), 30 (phone taps pictured).

## What to hand back, in your final message

1. A numbered list of scenarios, each: who is signed in (an admin such as Saber, or a member such as Ranger), the
   device (desktop or iPhone width), the steps in the app's own words, and EXPECTED: what the screen shows after the
   last step. Include both halves of every rule: what must now be kept, and what must still be cleared or reset.
2. The ways out of the Leave War and back in that the walk must cover (other pages, the bell, the squadron picker, the
   member-view switch, sign-out, a reload), each from Grid, Approvals and Balances.
3. Anything the change could break elsewhere: the OIL tracker opened from Balances, Settings and Rearrange over
   Balances, the pinned rows, a phone's folded search box, Days taken's period, the grid's landing.
4. Any place where the rulings do not say what should happen — name it as a question for him, with the case; do not
   decide it.

Not a finding: a problem that lives only in data already stored (D56). Keep it to what a walk should do; at most 25
scenarios, most important first.
