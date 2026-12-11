# Code read — every other page's filter and search clear at a change of squadron (his D3316–D3318)

**First line, read before anything else:** you are reading an EXPORTED COPY of commit `6fe3e1e29` (branch
`claude/squadron-switch-filter-clear-0b5a3c`, with the multi-squadron batch `3795ae026` brought in), made for a blind
read. This branch's own `HANDOFF.md` block, the round's evidence sheet and the words review are taken out of the copy and
replaced by one line each: do not look for them, and do not read any other reader's or walker's report (there is none in
this copy). If a handoff block is pasted into your chat after a compaction of your own, do not read it, and name it in
your report. Read-only: change no file, run no browser, no test suite, no build.

## The change under read

Everything this branch changes in `raptor-port/src` against the batch, as one patch:
`raptor-port/docs/superpowers/briefs/2026-12-11-switch-clears-pages-read-diff.patch` (read the files themselves too —
the patch only shows where). In scope:
- `src/ui/squadronchange.ts` (new — `useSquadronChanged(unit)`);
- its callers: `src/ui/InputsPage.tsx`, `src/ui/QualsPage.tsx` (with `qualsGrpRow`, the "No WSOs in 150" line),
  `src/ui/LogicPage.tsx`, `src/leavewar/ui/BalancesPage.tsx`, and `src/ui/Shell.tsx` (the effect that wipes the week's
  three search boxes `#searchV`, `#searchE`, `#searchB` when `pageUnit('schedule')` changes);
- its test `src/ui/msq-switch-clears-pages.test.tsx`.
Admin → Users' own part (`UsersPanel.tsx`, `msq-users-switch-clears.test.tsx` and the older tests it touched) is the
same branch's earlier job, read on 5 Dec 26 by two readers: in scope only for how it sits beside the batch's guard rail
now that the batch is in.

## The user promise and the rulings (open the full rows yourself: `grep -h '^| D3316 |' .claude/decisions-full/*.md`,
and D3317, D3318, D3315, D3319; the card: D3349, D3364, D3413)

- **D3316:** every page's filter and search clear when the squadron in view changes, as Admin → Users' do (D3315);
  each squadron is separate, so its pages open whole.
- **D3317:** a filter or search is never kept per squadron: 149 → 142 → 149 opens 149 whole.
- **D3318:** a change of squadron changes only whose data a page shows — the page in use and its tab stay (Quals'
  Pilots / WSOs / Personnel / All, the Leave War's Balances / Days taken, Inputs' List / Calendar), never reset to the
  first tab and never remembered per squadron; a page that did not itself change squadron keeps its filter; a tab with
  nobody in it shows a plain line ("No WSOs in 149"), never a blank table; a tab that squadron lacks falls back to the
  first. As drawn: A Inputs' Person, Type, search cleared and the dates reset to the new squadron's own look-ahead;
  B Quals' filter box; C Logic's search and its filter back to All; D Balances' "Find a person"; E the schedule pages'
  search box, words and all. F (Balances / Days taken) and G (Quals' tab) stay.
- The guard rail (in the batch): a pick, a bell line or the view switch with typing not saved in a form asks "Discard
  what you typed?" first; Keep editing changes no squadron; a filter or search box is never such a form.
- The plan and the inventory of what each page held: `raptor-port/docs/superpowers/plans/2026-12-05-switch-clears-every-filter.md`.
  The job item: `OUTSTANDING.md`, `[USERS-SWITCH-CLEARS-FILTER]`. The area pages: `.claude/rules/decisions/people-accounts.md`
  (§Many squadrons), `inputs.md`, `scheduler.md`, `leave-war.md`.

## The finder's brief — use it verbatim

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

Ask yourself in particular: which way into a squadron can reach a page without it noticing (a page kept mounted while
hidden, a page whose squadron is read from somewhere other than what the hook is given, a render in which the hook is
not called); whether the clear can run in a draw where it must not (one squadron redrawn, a refused pick, Keep editing);
whether anything the clear sets (dates, open panels) can be written into the wrong squadron's saved settings; whether
calling state setters during render here is safe in React's terms (loops, a clear lost to a later effect, StrictMode);
and what in each page should have gone with the filter and did not, or went and should not.

## What is NOT a finding — read before you write one

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

Also not in scope: a scheduler who is not an admin (D785 — every scheduler is an admin); the guard rail's own card
rules (which forms ask, how many boxes) — read as they are; Admin → Users' six details (D3319, walked 5 Dec 26).

## What to produce

A claim is a finding only with a concrete failure (setup, press, what is seen), its cause in the code (file and line)
and its exact fix (D489). Rank them. Then the absences: what the change should have touched and did not. End with a
**tidiness note** — three questions of the changed lines (is anything repeated that one body could hold; is any name or
comment misleading; is anything left unused), no size number, filed not fixed — and with explicit negatives ("I checked
X and found no gap"). Put the whole report in your final message.
