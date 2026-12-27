# Scenario design brief — Admin → Users: every change of the squadron in view clears the Filter's ticks and the search (his D3315)

You are one of TWO independent scenario designers for this change's walk (his D2443: GPT-6 Astra and a fresh, blind
Fable, each blind to the other; the host combines the two lists). You are NOT the builder and you are not reviewing
whether the code is wrong: you are hunting for what is MISSING — the cases, surfaces, routes, orders and states a walk
of the running app must drive so that a wrong or absent behaviour cannot hide.

**Read-only.** Change no file in this copy, build nothing, run no browser and no test suite (another chat holds the
machine's checks). You may read any file in this copy and run read-only commands (grep, git log in this copy). Write
nothing but your one output (where to, at the foot).

**Blindness.** You work in an exported copy of the branch's commit `6ebc77c51` (`claude/squadron-switch-filter-clear-0b5a3c`).
This branch's own handoff block has been taken out of `HANDOFF.md` on purpose; do not look for it or for any other
designer's or reader's report. Read nothing outside this copy folder (`D:/wt/a278-check/copy`) — in particular nothing
else under `D:/wt/a278-check/`. If, after a compaction of your own context, a handoff block is pasted into your
conversation, do not read it, and name that it happened in your report.

## The promise (copied from the full row — `grep -h '^| D3315 |' .claude/decisions-full/*.md`)

His D3315 (5 Dec 26, "A1"): **"On Admin → Users every change of the squadron in view clears the Filter's ticks and the
search box, so the squadron opens with its whole list: the squadron picker, a bell line or "Edit on 142 →" bringing
another squadron, his own move at midnight, and a pick made while another Admin card shows."** It states D3293 whole
(his "A": "it's a new page"). **Within one squadron nothing changes**, as the page put it under both choices: the jump
buttons inside one squadron — People, Outgoing, Incoming, "From other squadrons" — and a bell line about a man of the
squadron in view stay as ruled (D3305, D3289; D3007). Before the build, the seat, CAT and role ticks and the search
carried over a pick (the builder's choice at D2654, never his ruling).

The question as he was asked it, with its example: Saber on 142's Users with WSOs ticked taps a bell line about Raven,
a 149 WSO. Under A1 (his answer) every change of squadron clears them — the squadron menu, a bell line, "Edit on 142 →",
a change he did not make himself (his own move at midnight), and a pick made while another Admin card is showing
(Squadrons, say), so Users opens whole when he comes back to it.

His D3316 (same message, "B2") — every OTHER page's filter and search clear too, each page drawn for him first — is NOT
built and NOT in this walk; name any scenario of it only as "out of scope, D3316" if you think of one (one line each).

## Where to read (all inside this copy)

- The job item: `OUTSTANDING.md`, `### [USERS-SWITCH-CLEARS-FILTER]`.
- The drawing of record: `raptor-port/docs/mock/2026-12-04-users-switch-clears/` — `index.html` (the page put to him;
  pictures 1–3 desktop, 4–6 phone; pictures 3 and 6, `d3-149-proposed.png` and `p3-149-proposed.png`, are what he
  approved: 149's list whole after the pick), and `sw-draw.mjs` (the drawing script; `SW_AFTER=1` checks the built pick).
- Look-only rows for this item: `grep -h 'Look only: \[USERS-SWITCH' .claude/decisions-full/*.md` — there are none
  (checked 5 Dec 26); say so if you find otherwise.
- The area's rulings page: `.claude/rules/decisions/people-accounts.md` — §Admin → Users — the one door (lines with
  "filter", "search", "jump", "bell"), §Many squadrons. The screen rulings: `.claude/rules/decisions/design.md`. Full
  rows: `grep -h '^| D<n> |' .claude/decisions-full/*.md` (shell grep; a full row is one long line).
- Rulings to open in full: D3315, D3316, D3293 (replaced by D3315), D3007, D3005, D3305, D3289, D3169, D3222, D3103,
  D2654, D2652 (its N5: "Edit on 142 →"), D3084, D3085, D3086, D3092, D3093, D3094, D3095, D3098, D2647, D2650, D2651,
  D1691.
- The code changed: `raptor-port/src/ui/UsersPanel.tsx` (search `D3315`: `listUnit`, `moved`, `findIn`, `filtIn`); the
  squadron in view is `pageUnit('own')` in `raptor-port/src/state/perms.ts`; entries to a squadron:
  `enterSquadron` in `raptor-port/src/state/store.ts`, `pickSquadron` in `raptor-port/src/state/pick.ts`; the Admin
  page `raptor-port/src/ui/AdminPage.tsx` and `raptor-port/src/ui/adminopen.ts` ("Edit on 142 →", a bell line's landing).
  Its tests: `raptor-port/src/ui/msq-users-switch-clears.test.tsx`, case (j) of `raptor-port/src/ui/msq-users-filter.test.tsx`.
  The demo world's people and sign-ins: `raptor-port/src/test-support/msq-world.ts` and the demo seed it names.
- How walks are written (so your setups are drivable): `raptor-port/docs/walk-scripts.md` §3–§5; the bug-check order's
  lessons, `raptor-port/docs/bug-check-checklist.md` "The lessons of §7.11" (one line each).

## Open readings to rule on (from `npm run readings`, 5 Dec 26)

No reading is marked open on D3315 or D3316. D3305's "agent's reading" (which ticks a jump lets go) was answered by
D3289. Rule each of the following ruled words — what does the BUILD make it cover, and does any case fall between
the words (supported / contradicted / the owner's to decide)? Give a scenario on each side of any case that falls
between:
1. "the squadron in view" — the Users list's squadron (`pageUnit('own')`) or the schedule's squadron (the top bar's)?
   They differ for a person who may view another squadron's schedule but not run its Users page.
2. "every change" — including a change the person did not make by picking: the member-view switch (an admin looking
   at the app as a member and back), a sign-out and sign-in, Undo, a posting that moves the signed-in man's own home,
   the clock crossing midnight with the page open.
3. "within one squadron nothing changes" — which presses and landings count as within one squadron.
4. "opens with its whole list" — what else of the page should be as on a fresh open: folds, the Archived fold, an open
   row, an open "+ Add a person" form, the lit jump, the scroll position, the Showing line, "Nobody matches.".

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

Also not in scope: a scheduler who is not an admin (D785 — every scheduler is an admin); the other pages of D3316.

## What to produce

A ranked list of scenarios, each with:
- **ID** (your own prefix: Astra `A1…`, Fable `F1…`), **priority** MUST / SHOULD / COULD, and **why it could fail**
  (the missing line or state it hunts).
- **Who and where**: the sign-in (a master admin; an admin with Plan of another squadron; a View holder; others you
  find in the demo world), phone (WebKit 402×874, touch) and/or desktop (Chromium 1536×864).
- **Setup, by presses only** — every state made through the app's own controls (ticks, typing, picks, bell taps,
  opening rows, Admin cards); no stored data planted. Name the people of the demo world you rely on.
- **Action** — the press.
- **EXPECTED** — what the person should SEE, with its **source**: a ruling number, a contract line, "as on the
  build today" for a within-one-squadron case, or "RECORD exactly what it says" where no ruling settles it. A case
  that falls between the words of a ruling is written RECORD, marked "a reading — shown to him".
- **The observation that would disprove correctness** (what a walker measures: the Filter button's words and lit
  state, the search box's value, the Showing line, the rows listed, a ring, the lit jump, the scroll).

Cover, at least: each of the five routes the ruling names; each "within one squadron" route that must NOT clear; the
orders (tick then type, type then tick, a pick and back, two picks quickly, a pick with a row open, a pick with the add
form open, a pick with the Filter panel itself open, a pick with the search box focused and the phone's keys up); each
role; the phone's own route to the picker (the ☰ menu) and the desktop's; what a person sees in the first frame after
the pick (no frame of the new squadron narrowed); and the **plain-user round** (the order's §7.0a): the area's everyday
tasks done start to finish — tick, type, open a row, change something and save it, undo, pick another squadron, come
back — pressing every control that opens or closes something (the Filter panel, the ☰ menu, the bell, a row, the add
form; each one's own close, ✕, Escape, a tap outside), then every other place that should show the result looked at.
Go through the §7.11 lessons (the checklist's list) and name, for each, the scenario that covers it or why it cannot
apply here.

End with **explicit negatives** ("I checked X and found no gap"), and the list of any open reading you found.

Write your whole list as your final message, and as you confirm each scenario, state it in your output as you go, so a
stopped run keeps what it found.
