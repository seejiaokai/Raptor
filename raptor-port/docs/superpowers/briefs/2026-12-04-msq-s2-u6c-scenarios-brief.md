# S2 card answers + the posting guard — the walk's scenario brief (chat 242, 4 Dec 26)

**For a scenario designer (Astra, or a fresh Fable), each blind to the other.** Do not read `HANDOFF.md`, any other
designer's or reader's report, or any builder report. You are asked **what the walk must try that a builder would not
think of** — scenarios a person would meet, not whether the code is wrong. Return a numbered list.

## The change (FULL check — postings are saved records and decide who counts as present)

1. **[PO-NEED-OUTCOME] — his D3164 (replacing D303).** "A man cannot be posted out with no choice picked: every Post
   out sheet always has one lit — it opens on Overseas Sqn, and tapping the lit one does not switch it off — and the app
   refuses a posting with none behind the scenes." Doors: the Leave War's one-day sheet (⋯ → Post out), the drag
   window's Post out, and an existing posting's Post out sheet (tap a posted-out day). Admin → Users has no Post out of
   its own yet. Postings already stored with no choice are practice data (D56) — not a finding. Built in commit
   `afbc75438` (`src/leavewar/ui/OutcomeChips.tsx`, `src/leavewar/sync.ts postOutProblem`, `src/leavewar/ui/BidPicker.tsx
   PostOutSheet`). New sentence on refusal: "Pick Overseas Sqn, Delete or SANS first." (ground crew: "Pick Overseas Sqn
   or Delete first.") — shown only where a stored no-choice posting is changed.
2. **[MSQ-S2-U6-CARDS] on Admin → Users** (being built on `claude/msq-s2-u6c-242-cards`):
   - D3166: another squadron's folded list at the foot of Admin → Users, opened, is laid out as its own page — People ·
     n, then Outgoing · n over men leaving on a date to come ("posting out <date>"), then Incoming · n over men joining
     ("posting in <date>"); a list with nobody leaving or joining stays one list. The fold's heading counts as of today
     (D3128): "149 · 9 people" opens on People · 8, Outgoing · 1 (Harrier, "posting out 16 Jul"), Incoming · 1 (Heron,
     "posting in 14 Dec"). Drawings `docs/mock/2026-12-03-msq-s2-u6-cards2/c84-a-d.png`, `c84-a-p.png`.
   - D3169: on Admin's other pages the four jumps under "Users" in Admin's left column can always be pressed; a search
     left typed in Users never greys them; a press opens Users at that group with the search cleared
     (`c82-other-d.png`).
   - D3222: after picking another squadron the lit jump follows what is in view; the builder looks at opening the picked
     squadron's Users at its top; a row opened half under the pinned search row slides so his name shows, PC and phone
     (`c81-other-d.png`).
   - D3167, D3168, D3170: as built, nothing to build.

## Read
- His rulings: `grep -h '^| D3164 |' .claude/decisions-full/*.md` (and D3222, D3166–D3170, D3128, D3081–D3086,
  D3101–D3104, D1709, D1102, D1626–D1628); the People & accounts page `.claude/rules/decisions/people-accounts.md`
  §Admin → Users — the one door and §Posting out; the Leave War page `.claude/rules/decisions/leave-war.md` (posting
  sheets).
- The bug-check order `raptor-port/docs/bug-check-order.md` §2a (what a walk must cover for this kind of work), §7.0,
  §7.11 (the lessons — name which apply), and `raptor-port/docs/walk-ledger.md`.
- The code: the files named above, `src/ui/UsersPanel.tsx`, `src/ui/UsersJumps.tsx`.

## What is not a finding (D56)
A problem that lives only in data already stored, where the code is already right going forward — e.g. a posting saved
before today with no choice. A scheduler who is not an admin is out of scope (D785).

## Return
A numbered list of scenarios: each with who (role, squadron — consider 142, 149, 150 and a man with rights in several,
D2630), the device (his PC at 1536 wide, 125% scaling; his iPhone, 402 wide), the steps by pressing controls, what the
person should see (EXPECTED, with the ruling it rests on), and which lesson of §7.11 it covers. Include break tests
(orders, states, quick repeated taps, Undo/Redo around a posting, a stored no-choice posting met on each sheet, a ground
crewman, a Delete armed then another chip, a search typed then each jump on each other Admin page, a squadron picked
while Users is scrolled). Mark any scenario that needs a second device or a date past midnight. Write the list to the
report file named in your prompt.
