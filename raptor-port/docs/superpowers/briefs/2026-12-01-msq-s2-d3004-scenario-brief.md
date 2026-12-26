# D3004–D3007 — the walk's scenarios: brief for each designer (chat 227, 1 Dec 26)

You design the WALK SCENARIOS for a WALK-tier bug check. Two designers do this, each blind to the other (D2443): do not
open any file named `*d3004-scenarios*` and do not look for another designer's list. You are not the builder and you
are not reading the code for bugs: you are asking **what a person could do on this page that the build may get wrong,
and what the walk must press to find out** — what is missing, not whether the code is right.

**First line of your answer: the model you run on** (name and id), then what you read. Write your list to the file your
prompt names; keep it to at most 14 scenarios, the most likely to find a fault first.

## What changed (two small changes on Admin → Users, branch `claude/msq-s2-d3004-227`)

1. **His D3004 and D3006 — a gap.** When a typed search matches nobody, the page's own "Nobody matches." stood 12px under
   the top row (search · Filter · "+ Add a person"). It now stands 18px under it — the gap "Waiting for access" has
   there — 22px to its words on a desktop (as the drawing s2-07), about 23 on a phone (not s2-07's 29: that phone page
   was drawn with an unbuilt row of jump buttons). Only where it stands straight under the top row: not the
   "Nobody matches." under Waiting's rule, not under the open Add form, not People's own line under its column heads.
2. **His D3005 and D3007 — a bell tap and the Filter's ticks.** A bell line about a man (a posting out's line, a Plan
   line…) is tapped; Admin → Users opens and rings his row (the plain blue ring). Before: if the Filter's ticks hid him,
   the tap cleared the search but left the ticks, and nothing was ringed or in sight. Now: when the ticks (with no search)
   would hide him, every tick is let go, so he shows ringed; ticks that leave him on the page stay. "Edit on 142 →"
   already cleared every tick and is unchanged.

Read, whole: the full rows of D3004, D3005, D3006, D3007 and the rulings they cite (`grep -h '^| D3005 |'
.claude/decisions-full/*.md`, and so on — D1691, D2647, D3092–D3095); the People & accounts page
`.claude/rules/decisions/people-accounts.md` (the Admin → Users across squadrons part); the change itself
(`git diff ab5cc3390..claude/msq-s2-d3004-227 -- raptor-port/src raptor-port/e2e` — `src/ui/UsersPanel.tsx`'s `landWrites`,
`src/ui/postout.css`) to learn every path a landing takes; U4's evidence sheet
`raptor-port/docs/handpass/2026-12-01-msq-s2-u4.md` §15 (lead 1 there is what this fixes) and the walk report
`raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u4-walk-p-report.md` §U34 (how a bell line was or was not made in
the demo — a scenario that needs a line says how it is made through the app's own controls); the test world
`raptor-port/src/test-support/msq-world.ts` (`withThird()`): who exists; the lessons list in
`raptor-port/docs/bug-check-checklist.md` §"The lessons of §7.11". For the FORM of a list only:
`raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u4-scenarios.md`.

**The cast** (check each first): Saber (master admin, home 142; `ad`/`a`), Hunter (142's admin, Plan of 149, View of 150;
`ad2`/`a2`), Ranger (142's member; `us`/`us`), Kestrel (149's own admin; `ad9`/`a9`), Osprey (149's member; `us9`/`us9`),
Mako (150's own admin; `mako`/`x`). Sizes: desktop 1536 wide at 125%, and phone 402 wide by touch (WebKit).

**Each scenario:** who is signed in, the set-up made through the app's own controls, the presses, and the EXPECTED line
for each — what the person sees; the ruling it checks; the lessons it covers. Think about: several ticks of different
groups; a tick plus a typed search; a man under another squadron's fold, under the Archived fold, on People; his row open
with typing in it; a landing that should NOT clear a tick; the ring and scrolling into view on a phone; a second tap; the
Filter button's lit count afterwards and Undo of nothing; the gap with Waiting shown, with the Add form open, with a tick
on, at both sizes; anything a plain admin would do next.

**Not a finding** (D56): a problem that lives only in data already stored, where the code is correct going forward. A road
that needs code typed into the browser's developer tools is not one either (D2955).
