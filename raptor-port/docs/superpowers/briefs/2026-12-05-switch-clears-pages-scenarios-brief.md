# Scenario design brief — every other page's filter and search clear at a change of squadron (his D3316–D3318)

**This copy is an export:** this branch's own `HANDOFF.md` block has been taken out on purpose, and no designer's,
walker's or reader's report of this round is in it. Do not look for them.

You are one of TWO independent scenario designers for this change's walk (his D2443: GPT-6 Astra and a fresh, blind
Fable, each blind to the other; the host combines the two lists). You are NOT the builder and you are not reviewing
whether the code is wrong: you are hunting for what is MISSING — the cases, surfaces, routes, orders and states a walk
of the running app must drive so that a wrong or absent behaviour cannot hide.

**Read-only.** Change no file, build nothing, run no browser and no test suite (another chat holds the machine's
checks). You may read any file in this copy and run read-only commands (grep, git log in this copy). Read nothing
outside this copy folder. If, after a compaction of your own context, a handoff block is pasted into your conversation,
do not read it, and say that it happened in your report.

## The promise (from the full rows — `grep -h '^| D3316 |' .claude/decisions-full/*.md`, and D3317, D3318)

- **D3316** (5 Dec 26, "B2 … each sqn is separated"): every page's filter and search clear when the squadron in view
  changes, as Admin → Users' do (D3315); each squadron is separate, so its pages open whole.
- **D3317** ("Keep it clearing"): a filter or search is never kept per squadron — 149 → 142 → 149 opens 149 whole.
- **D3318** ("ok use fables way"): a change of squadron changes only whose data a page shows — **the page in use and its
  tab stay** (Quals' Pilots / WSOs / Personnel / All, the Leave War's Balances / Days taken, Inputs' List / Calendar),
  never reset to the first tab, never remembered per squadron; **a page that did not itself change squadron keeps its
  filter**; a tab with nobody in it in the other squadron shows a plain line ("No WSOs in 149"), never a blank table; a
  tab that squadron lacks falls back to the first. As drawn (questions A–E yes): **A** Inputs — Person, Type and the
  search cleared and the dates reset to the new squadron's own look-ahead; **B** Quals' filter box; **C** Logic's search
  and its All / Warnings / Advisories / Notes / Fired this week filter back to All; **D** Leave War → Balances' "Find a
  person"; **E** the schedule pages' search box, words and all. **F** Balances / Days taken stays. **G** Quals' seat
  switch stays ("tab kept"). The phone's "Filters N" count clears with them; a switch while Quals or Logic is mid-edit is
  "checked before the build".
- Admin → Users (D3315, D3319) is built and was checked on its own: in scope here only as one of the pages a person
  moves between, never re-walked whole.

## Since this brief was written (11 Dec 26, chat 344's helper)

The change now sits on the multi-squadron batch (brought in at `3795ae026`): the guard rail's last steps are in — a pick,
a bell line or the view switch with typing not saved in a form asks "Discard what you typed?" first (Keep editing /
Discard), more than one box changed asks too, and a filter or search box is never such a form (his D3349, D3364, D3413;
`src/ui/discard.ts`, `src/ui/guard.ts`); the bell section and Admin → Display are in (D3360, D3363, D3602). Design your
scenarios against the code as it is in this copy, the card included: a pick answered Keep editing changes no squadron,
so nothing should clear; answered Discard, the pick goes through and the page clears.

## Where to read (all inside this copy)

- The job item: `OUTSTANDING.md`, `[USERS-SWITCH-CLEARS-FILTER]`. Its plan, with the inventory of what each page held:
  `raptor-port/docs/superpowers/plans/2026-12-05-switch-clears-every-filter.md`.
- The drawing of record: `raptor-port/docs/mock/2026-12-05-switch-clears-pages/` — `index.html` (the page put to him,
  questions A–G, pictures 1–26 named in it; the PNGs are not in this copy — read the captions), `d2-draw.mjs` and
  `d2-lib.mjs` (how each "proposed" state was reached by the page's own controls — useful for drivable setups).
- Look-only rows for this item: `grep -h 'Look only: \[USERS-SWITCH' .claude/decisions-full/*.md` — none found
  (5 Dec 26); say so if you find otherwise.
- The area pages: `.claude/rules/decisions/people-accounts.md` §Many squadrons (the bullet citing D3316),
  `inputs.md`, `scheduler.md` (Logic, the week), `leave-war.md` (Balances), `design.md`.
- The code changed (search `D3316`): `raptor-port/src/ui/squadronchange.ts` (new), `raptor-port/src/ui/InputsPage.tsx`,
  `raptor-port/src/ui/QualsPage.tsx` (also `qualsGrpRow`, the empty-tab line), `raptor-port/src/ui/LogicPage.tsx`,
  `raptor-port/src/leavewar/ui/BalancesPage.tsx`, `raptor-port/src/ui/Shell.tsx` (the three week boxes). Which squadron
  each page shows: `pageUnit` in `raptor-port/src/state/perms.ts` ('schedule' = the pick; 'own' = the pick only for a
  master admin or a Plan holder in the admin view); entries to a squadron: `enterSquadron` (`src/state/store.ts`),
  `pickSquadron` (`src/state/pick.ts`); the guard rail's table of what a pick closes or refuses: `src/ui/guard.ts`.
  Its test: `raptor-port/src/ui/msq-switch-clears-pages.test.tsx`. The demo world's people and sign-ins:
  `raptor-port/src/test-support/msq-world.ts` and the demo seed it names.
- How walks are written (so your setups are drivable): `raptor-port/docs/walk-scripts.md` §3–§5; the bug-check order's
  lessons, `raptor-port/docs/bug-check-checklist.md` "The lessons of §7.11" (one line each).

## Readings to rule on — say what the BUILD makes each cover, and give a scenario on each side of any case that falls
between the words (marked "a reading — shown to him")

1. "the squadron in view" / "the squadron it shows": each page is keyed on the squadron IT shows (Logic and the week on
   the pick; Inputs, Quals and the Leave War on `pageUnit('own')` / the war's world). So a View holder's pick, and the
   member-view switch, may change one and not the other. Which pages clear in each?
2. "every change": the picker (desktop menu and the phone's ☰), a bell line bringing another squadron, "Edit on 142 →",
   his own move at midnight, an Undo that moves the squadron, the member-view switch, a sign-out and sign-in.
3. "opens whole" / "as a fresh page": which other states of each page should go with the filter — Inputs' open Filters
   panel on a phone, its dates calendar, its "Default window" editor (the build shuts all three); Inputs' sort; the
   Leave War's open "Find a person" box on a phone; Logic's open Filter menu; Quals' sort, zoom, scroll.
4. "a tab that squadron lacks falls back to the first" — does any page have such a tab today?

## The finder's brief — use it verbatim

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

## What is NOT a finding — read before you write a scenario

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

Also not in scope: a scheduler who is not an admin (D785 — every scheduler is an admin); Admin → Users' own six details
(D3319, walked 5 Dec 26).

## What to produce

A ranked list of scenarios, each with:
- **ID** (your own prefix: Astra `A1…`, Fable `F1…`), **priority** MUST / SHOULD / COULD, and **why it could fail**.
- **Who and where**: the sign-in (Saber, a master admin; Hunter, a Plan holder of 149; Ranger, a View holder; a member;
  others you find), phone (WebKit 402×874, touch) and/or desktop (Chromium 1536×864, the window at 125%).
- **Setup, by presses only** — every state made through the app's own controls; no stored data planted. Name the people
  of the demo world you rely on.
- **Action** — the press.
- **EXPECTED** — what the person should SEE, with its **source**: a ruling number, "as on the build today" for a case
  that must not change, or "RECORD exactly what it says" where no ruling settles it.
- **The observation that would disprove correctness** (a box's value, a button's words or pressed state, the dates
  button's words, the rows listed, the "No WSOs in …" line).

Cover, at least: each page (Inputs List and Calendar, Quals, Logic, Balances, Edit Schedule / View-only Sched / the
Scheduler Board's search) × each route; what must NOT clear (the tabs, Days taken, a page whose squadron did not change,
a re-draw on one squadron); the orders (filter set then pick and back; two picks quickly; a pick made while ANOTHER page
is showing, then that page opened; a pick with the phone's keys up in a search box; a pick with a menu or panel open);
each role; the phone's ☰ route and the desktop's; the first frame after the pick (no frame of the new squadron
narrowed); a squadron with nobody in a seat (the "No … in 150" line — a new squadron made with "+ New squadron" has
nobody); and the **plain-user round** (the order's §7.0a): each page's everyday tasks done start to finish, every
control that opens or closes something pressed, every other place that should show the result looked at. Go through
the §7.11 lessons and name, for each, the scenario that covers it or why it cannot apply.

End with **explicit negatives** ("I checked X and found no gap") and the list of any open reading you found.

Write your whole list as your final message, and also into the file named in your prompt, adding to it as you confirm
each scenario, so a stopped run keeps what it found.
