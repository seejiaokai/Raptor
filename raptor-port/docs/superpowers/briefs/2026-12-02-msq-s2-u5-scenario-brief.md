# U5 — the walk's scenarios: brief for each designer (chat 232, 2 Dec 26)

You design the WALK SCENARIOS for U5's FULL bug check. Two designers do this, each blind to the other (D2443): do not
open any file named `*u5-scenarios*` and do not look for another designer's list. You are not the builder and you are
not reading the code for bugs: you are asking **what a person could do on this page that the build may get wrong, and
what the walk must press to find out** — what is missing, not whether the code is right. Change no file.

**First line of your answer: the model you run on** (name and id), then what you read and what you did not open.

## What U5 is

Admin → Users, across squadrons, step U5: Plan holders and other squadrons' master admins leave "People" for a new
block, **"From other squadrons"** (named rows), with View holders inside it under a fold **"▸ View only"**; two new
groups, **Outgoing** (the page's own men with a posting out set, until its date) and **Incoming** (the page's own men
with a post-in date ahead), each man standing in ONE place only, never in People too (his D3081); a man is **shown once
while searching**, in the place he stands; an open row follows its man into "From other squadrons" while a search is
typed (D3084); one fold rule for every heading (D3086); the first heading under the top row 18px below it (D3004).
Built on branch `claude/msq-s2-u5-232`, this folder, at commit `8aa2f12be`. Read, whole:
- the build brief `raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u5-brief.md` — its head sections first
  ("Red team folded", "Drawn on the running app", "Waits for him", "Orchestrator's decisions" with C1–C8); they override
  the body;
- the builder's reports `…/2026-12-01-msq-s2-u5-pass0-report.md` (its §6, the host's answers D1–D9, wins over the
  rest), `…-passA-report.md`, `…-passB1-report.md`, `…-passB2-report.md`, `…-passC-report.md`, `…-passD-report.md`;
- his six answers that settled the held questions — the full rows of D3081, D3082, D3083, D3084, D3085, D3086
  (`grep -h '^| D3081 |' .claude/decisions-full/*.md`, and so on — use the shell's grep, the rows are long); their
  drawings are in `raptor-port/docs/mock/2026-12-01-msq-s2-u5-questions/` (open the `*-rec*` pictures, and `REPORT.md`
  there, its §Redraw under D3081 above all);
- the People & accounts rulings page `.claude/rules/decisions/people-accounts.md` — the Admin → Users across squadrons
  lines, and every ruling they cite that a scenario rests on (open its full row): D2625, D2629, D2641, D2643, D2647,
  D2650, D2652, D2730, D2806, D2816, D2825, D306 (the last admin) above all;
- the drawings the brief's decision 9 and C6 name, in `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/`:
  `s2-23*`, `s2-08*`, `s2-09*`, `s2-13*`, `s2-14*`, `s2-37*`, `s2-06*`, `s2-34*`, `j6-*` — use their look, never their
  example numbers;
- the code that changed: `git diff 7d7abfa08..8aa2f12be -- raptor-port/src` (the page `src/ui/UsersPanel.tsx`, the
  models `src/ui/usersfilter-model.ts` and `src/ui/userslist-model.ts`, the posting reader in `src/leavewar/sync.ts`,
  `src/ui/postout.css`) — to learn every state and path the page has, so the scenarios reach each one;
- the test world `raptor-port/src/test-support/msq-world.ts` (`withThird()`): who exists, their sign-ins;
- because this touches what one admin sees of another squadron's men (D2956), read before you design anything about it:
  `raptor-port/docs/how-we-work-when-needed.md` §The platform and the database, and `raptor-port/docs/data-model.md`
  §11 with its note of 8 Nov 26;
- how a scenario list is shaped here: `raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u4-scenarios.md` (U4's
  combined list — for its FORM and its world-building steps only; U5's cases are yours to find). The lessons a walk must
  cover: `raptor-port/docs/bug-check-checklist.md` §"The lessons of §7.11".

**The cast** (check each in the world first): Saber (master admin, home 142; `ad`), Hunter (142's admin, Plan of 149,
View of 150; `ad2`), Ranger (142's member, View of 149 and 150; `us`), Kestrel (149's own admin; `ad9`), Osprey (149's
member; `us9`), Mako (150's own admin; `mako`, made through the app as U4's list shows). A search string is checked
against every callsign, sign-in and request on 142, 149 and 150 first. The world has no archived man, no waiting
request, no posting out and no post-in date ahead by default: a scenario that needs one makes it through the app's own
controls (the Leave War's posting sheet for a posting out; "+ Add a person" with a date ahead, or whatever the app
offers, for a man arriving — find the real control in the code and say which), and says how.

## Limits

- Ordinary app controls only: no browser developer tools, no typing into storage (D2955 — a road that needs code typed
  into the developer tools is not a finding; what a person can do with the app's own controls is). People take turns
  in one tab, signing out and in.
- Who may do what is the app's own roles; the database refuses nobody (D2956).
- The day a posting lands needs a day to pass: the walk may move the test browser's clock (as an earlier walk did,
  "midnight by the page's clock") — name it so in the scenario, as a stand-in for a day passing, never as a person's
  road.
- Not built, so not scenarios: step KR (D2825) — anything KR would change is RECORD (write what the screen shows, not
  pass/fail); "Transfer to Sqn" (C5) — Outgoing and Incoming hold only the page's own men, and a man arriving from
  another squadron is not walked; U6's jumps.
- A fault only in data already stored is not a finding (D56). No scheduler who is not an admin (D785).
- A decision marked as the orchestrator's, the host's or the agent's reading is checked as built and shown to him — say
  so ("SHOW HIM"). Two changes the build made on purpose are SHOW HIM, not faults: a press made after another admin's
  unseen change to that man's access is refused with the app's note and writes nothing (it used to save in two cases);
  Escape from a row in the block goes to the block's heading.

## What to hand back — your final reply, nothing else

A numbered list (Astra: A01, A02, …; Fable: F01, F02, …). Each scenario:
**Title** · **Signed in** (who, and desktop 1536 wide at 125% / phone 402 wide touch / both) · **Set-up** (through the
app) · **Presses → EXPECTED** (each press and exactly what the screen must show, in the app's words; each heading and
its count, which groups show, which fold is open, where a man stands, where "Nobody matches." stands, what an open row
holds) · **Checks** (the rulings and brief rules it tests) · **Lessons** (the §7.11 numbers it covers). An EXPECTED
that rests on no ruling, contract line or drawing is written "RECORD exactly what it says".

Cover at least:
- the plain-user round of Admin → Users (every everyday task end to end, every control that opens or closes pressed —
  D1557), on each page;
- the block on each page (142, 149, 150) as each kind of viewer (Saber, Hunter, Kestrel, Mako; Ranger and Osprey where
  they can open the page at all); who is in it and who is not — a Plan holder, a View holder, another squadron's master
  admin, a man whose right ends;
- "View only" opened, searched, folded over an open row, the block folded over it;
- a Plan lowered (to View, to None) while his row is open — in the block, and under his home's fold; a Save after
  another admin's unseen change, from each copy of him;
- Outgoing's kinds of posting and Incoming; their order by date, soonest first, A to Z within a date; a man in neither
  People nor two places at once; People's count and the Filter's "Showing n of m" leaving them out; their rows opening
  with every control; Kestrel, the last admin, posting himself out (D306);
- the day a posting lands with a row open, and with the page left open;
- shown once while searching, with his row open under his home fold; D3084's open row going into the block and back
  with his unsaved pick; a Filter tick that empties Outgoing, Incoming or the block (D3085); a heading he folded opening
  on a match and folding again on clearing (D3086);
- the landings: a bell line's tap that lands in the block with both folds closed; "Edit on 142 →";
- the first heading's 18px gap under the top row, with and without a search, on each page, and every picture the
  drawing check must compare (C6);
- a phone tap near the page's foot (rows opening below the screen);
- what any of the block, "View only", their counts, "shown once", a group appearing or hiding, the ticks or a landing
  can tell an admin of one squadron about another squadron's man beyond his callsign, number, seat, CAT, role in words
  and his right on this page — his sign-in above all.
End with a short list: each §7.11 lesson → the scenario that covers it, or why it cannot apply. Write plainly; no
ruling numbers inside an EXPECTED line.
