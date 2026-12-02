# U4 — the walk's scenarios: brief for each designer (chat 226, 1 Dec 26)

You design the WALK SCENARIOS for U4's FULL bug check. Two designers do this, each blind to the other (D2443): do not
open any file named `*u4-scenarios*` and do not look for another designer's list. You are not the builder and you are
not reading the code for bugs: you are asking **what a person could do on this page that the build may get wrong, and
what the walk must press to find out** — what is missing, not whether the code is right.

**First line of your answer: the model you run on** (name and id), then what you read.

## What U4 is

Admin → Users, across squadrons: the one search box now hides every group with no match, the page's order is fixed,
"People" is a plain heading that never folds, and when nothing matches the page shows "Nobody matches." alone. Built on
branch `claude/msq-s2-u4-225` (this folder). Read, whole:
- the build brief `raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u4-brief.md` — its head sections first
  ("Red team folded", "Drawn on the running app", "Waits for him", "Orchestrator's decisions"); they override the body;
- the builder's reports `…/2026-11-30-msq-s2-u4-pass0-report.md`, `…-passA-report.md`, `…-passB-report.md`;
- his four answers that settled the held questions — the full rows of D3092, D3093, D3094, D3095
  (`grep -h '^| D3092 |' .claude/decisions-full/*.md`, and so on); each names its drawing in
  `raptor-port/docs/mock/2026-11-30-msq-s2-u4-questions/` (open the `*-rec*` pictures; `REPORT.md` there);
- the People & accounts rulings page `.claude/rules/decisions/people-accounts.md` — the Admin → Users across squadrons
  part, the "While a search is typed" line, and every ruling it cites that a scenario rests on (open its full row);
- the drawings decision 5 names: `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/` `s2-06*`, `s2-07*`,
  `s2-10*`, `j6-d-A-149*`, `j6-d-A-142*`, `j6-p-*` — use their look, never their example numbers;
- the code that changed: `git diff 3428ea02c..912195acf -- raptor-port/src` (the page `src/ui/UsersPanel.tsx`, the model
  `src/ui/usersfilter-model.ts`) — to learn every state and path the page has, so the scenarios reach each one;
- the test world `raptor-port/src/test-support/msq-world.ts` (`withThird()`): who exists, their sign-ins.
- Because this touches what one admin sees of another squadron's men (D2956), read before you design anything about
  it: `raptor-port/docs/how-we-work-when-needed.md` §The platform and the database, and
  `raptor-port/docs/data-model.md` §11 with its note of 8 Nov 26.
- How a scenario list is shaped here: `raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u3-scenarios.md` (U3's
  combined list — for its FORM only; U4's cases are yours to find). The lessons a walk must cover:
  `raptor-port/docs/bug-check-checklist.md` §"The lessons of §7.11".

**The cast** (check each in the world first): Saber (master admin, home 142; `ad`), Hunter (142's admin, Plan of 149,
View of 150; `ad2`), Ranger (142's member, View of 149 and 150; `us`), Kestrel (149's own admin; `ad9`), Osprey (149's
member; `us9`), Mako (150's own admin; `mako`). A search string is checked against every callsign, sign-in and request
on 142, 149 and 150 first ("us" matches Ranger's and Osprey's sign-ins; "ad" Saber's and Kestrel's). The world has no
archived man and no waiting request by default: a scenario that needs one makes it through the app's own controls
(archive a man; a request by signing up), and says how.

## Limits

- Ordinary app controls only: no browser developer tools, no typing into storage (D2955), no clock changes. People
  take turns in one tab, signing out and in.
- Step KR (D2825) is not built: anything KR would change is RECORD — write what the screen shows, not pass/fail.
- U5 and U6 are not built: no Outgoing / Incoming / "From other squadrons" blocks, no "shown once while searching",
  no jumps. Do not write scenarios for them.
- A fault only in data already stored is not a finding (D56). No scheduler who is not an admin (D785).
- A decision marked as the orchestrator's or the agent's reading is checked as built and shown to him — say so.

## What to hand back — your final reply, nothing else

A numbered list (Astra: A01, A02, …; Fable: F01, F02, …). Each scenario:
**Title** · **Signed in** (who, and desktop 1536 wide at 125% / phone 402 wide touch / both) · **Set-up** (through the
app) · **Presses → EXPECTED** (each press and exactly what the screen must show, in the app's words; heading counts,
which groups show, which fold is open, where "Nobody matches." stands, what the Add form holds) · **Checks** (the
rulings and brief rules it tests) · **Lessons** (the §7.11 numbers it covers).

Cover at least: the plain-user round of Admin → Users (every everyday task end to end, every control that opens or
closes pressed — D1557); every combination of the drawn case's conditions (search typed or not; a Filter tick on or
not; someone waiting or not; an archived man matching, not matching, or none; the Add form open or shut; a fold he
pressed during the search; an open row he is editing when the search hides its group; clearing back to the page as
he left it); each squadron's admin and each kind of holder (Plan, View, member) on 142's, 149's and 150's page; what a
search can reveal about another squadron's men by a heading appearing or vanishing (callsign only off the page's own
roster); the landings that clear the search (the bell's ring, "Edit on 142 →", the Plan-line fold landing); every
picture the drawing check must compare. End with a short list: each §7.11 lesson → the scenario that covers it, or why
it cannot apply. Write plainly; no ruling numbers inside an EXPECTED line.
