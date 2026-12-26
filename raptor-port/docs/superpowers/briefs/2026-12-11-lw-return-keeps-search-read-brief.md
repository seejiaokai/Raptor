# Code read — the Leave War comes back on Balances as he left it (his D3605, D3606) — [LW-RETURN-KEEPS-SEARCH]

**First line, read before anything else:** you are reading an EXPORTED COPY of commit `d05a5b86b` (branch
`claude/lw-return-search-353`, on top of the multi-squadron batch's guard rail branch), made for a blind read. This
branch's `HANDOFF.md`, the round's evidence sheet, its scenario lists and every walk report are taken out of the copy
and replaced by one line each: do not look for them, and do not read any other reader's or walker's report (there is
none in this copy). If a handoff block is pasted into your chat after a compaction of your own, do not read it, and name
it in your report. Read-only: change no file, run no browser, no test suite, no build.

## The change under read

Everything this branch changes in `raptor-port/src` against the batch, as one patch:
`raptor-port/docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-read-diff.patch` (read the files themselves too
— the patch only shows where). In scope:
- `src/leavewar/LeaveWarPage.tsx` — the page's enter / leave effect: the cleanup no longer puts the Balances page down
  (`setBalancesUp(false)` removed); a return onto Balances keeps the grid off screen (`setLwOnScreen(!onBal)`) and the
  window at its top;
- `src/leavewar/ui/lwnav.ts` — the state of which page stands in the grid card's place (comment only);
- `src/leavewar/ui/BalancesPage.tsx` — not changed, but it now stays mounted, hidden, while he is on another page: its
  search, its view, its figure boxes (`FigBox`, the save on Enter, on losing the keyboard and on leaving the screen,
  with its squadron check), its grade list (`GradePick`), the Grades window and its red tags all live across a trip
  away instead of being torn down;
- every other writer and reader of that state: `src/leavewar/ui/Chrome.tsx` (the tab row and the member guard),
  `src/leavewar/ui/Matrix.tsx` (the focus jump guarded by `lwPage()`, the person window's leave line, Rearrange, an
  event's Move), `src/leavewar/sync.ts` (`openWarAt`, the bell's Leave War line), `src/ui/Shell.tsx` (the war's page kept
  alive while away — `lwEver`, `.doze`), `src/ui/squadronchange.ts` (`useSquadronChanged`);
- the tests: `src/leavewar/ui/balances.test.tsx`, `src/ui/msq-switch-clears-pages.test.tsx`.

## The user promise and the rulings (open the full rows yourself: `grep -h '^| D3606 |' .claude/decisions-full/*.md`,
and D3605, D3318, D3317, D1503, D1506, D1421, D1242)

- **D3605:** Balances' search is kept within one squadron, never across a change of squadron.
- **D3606:** left from Balances, the Leave War reopens on Balances where he left it — its Balances / Days taken view and
  the words in "Find a person". (The agent's reading in the row, not his ruling: left from Grid or Approvals, the Grid,
  as before.)
- **D3318 / D3317:** a change of squadron empties a page's filter and search and keeps the page and its view; nothing is
  kept per squadron (149 → 142 → 149 opens 149 whole).
- **D1503 / D1506:** the OIL tracker opened from Balances or Approvals closes back onto that page as he left it.
- **D1421:** Approvals' visit (its lit decided lines) ends when he leaves Approvals.
- The page: `.claude/rules/decisions/leave-war.md` (§Balances and leave grades, §Not built yet's D3606 line, §OIL on
  the war); the job item: `OUTSTANDING.md`, `[LW-RETURN-KEEPS-SEARCH]`.

## The finder's brief — use it verbatim

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

Ask yourself in particular: what the removed cleanup used to do besides putting the page down (a save, a close, a
reset), and whether each still happens, now happens later, or no longer happens — above all a figure typed in a balance
box and not entered when he leaves, and whether it can now be saved late, twice, under another squadron, by another
person (sign-out keeps the module alive?), or not at all; what a hidden, still-mounted Balances page can still do while
he is elsewhere (listeners on the document or window, keys, timers, a re-render on every store change — its cost on
other pages); every way back onto the Leave War (the tab, the bell, a jump from another page, the new-period offer, the
clash note, a reload, a sign-in) and whether each lands on the right page with the grid measured rightly; and whether
anything that read "Balances is down after leaving" as a fact (a landing, a ring, a scroll restore, the first-visit
landing) now runs wrongly.

## What is NOT a finding — read before you write one
- A problem that lives only in data already stored, where the code is already correct going forward (D56): the whole
  store is demo data, cleared before the database step.
- A scheduler who is not an admin (D785): a scheduler is always an admin.
- What the rulings leave open (a place in the list kept, a half-typed figure saved or dropped, Balances pressed again
  after Grid within one visit, sign-out and reload) — name each as a question with its two outcomes, never as a fault.
- Style, naming or tidiness — the last section only.

## What to hand back
Every finding with: a concrete failure (setup, action, what shows), its cause (file and line), its exact fix, and how a
test would prove it red first. Then the questions the rulings leave open. Then a tidiness note: three questions of the
changed lines, filed not fixed. Read-only throughout.
