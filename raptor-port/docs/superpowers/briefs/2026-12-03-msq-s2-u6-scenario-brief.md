# U6 — the walk's scenarios: the brief for each designer (chat 235's night, 3 Dec 26)

You design the WALK SCENARIOS for U6's bug check. Two designers do this, each blind to the other (D2443): GPT-6 Astra
and a fresh Fable (a fresh, blind Opus in the seat of either that cannot run — D2444). Do not open any file named
`*u6-scenarios*` and do not look for another designer's list. You are not the builder and you are not reading the code
for bugs: you are asking **what a person could do on these screens that the build may get wrong and that its own tests
would not catch — what is missing — and what the walk must press to find out.** Not whether the code is right. Change
no file of the repo.

**First line of your answer: the model you run on** (name and id), then what you read and what you did not open. If a
handoff block is pasted into you after a compaction of your own, do not read it, and say so.

**Where you work:** your own exported copy of the walked commit, read-only for the repo — Astra `D:/cx/u6s-astra`, the
other designer `D:/cx/u6s-fable` (the host makes each by the Codex guide's recipe, "Reading a commit that is not the
branch head", with `HANDOFF.md`'s U6 block, the evidence sheet `docs/handpass/2026-12-03-msq-s2-u6.md` and the walk's
and readers' briefs taken out). **Your list goes to one file, outside the copy:** Astra's final reply is saved by its
run to `D:/cx/u6s-out-astra/scenarios.md` (its `-o` file — a read-only run writes nothing else); the other designer
writes its list with its file tool to `D:/cx/u6s-out-fable/scenarios.md`, and its final reply is one line naming that
file. Never open the other folder.

## What U6 is

S2 step U6 on Admin → Users (branch `claude/msq-s2-u6-232`): **the jumps** — on a desktop a list of the page's groups
(People, Outgoing, Incoming, "From other squadrons") under "Users" in Admin's left column, which now stays put and
keeps the list on every Admin page (his D3104); on a phone a row of four jump buttons under the search ("Others" the
fourth), choosing among four looks by measuring (his D3126: two rows of two, then one to a row, past "no counts"); a
press runs the page to its heading, holds its jump lit, then turns the heading white for a second; the lit jump
follows the screen, stepping on through the last groups at the page's end (his D3103). **What stays put:** on a phone
the search row and the row of jumps; on a desktop the search, Filter and "+ Add a person" (his D3102); one stopping
pad on the page's root, read by every scroll onto the page and by the keys' lift. **His answered leads, built in the
same step:** the Plan line's words (D3097), a cleared search bringing the open row into view (D3098), "People · 0"
with nothing under it but its two column heads (D3099, D3127), counts "as of today" on Admin → Squadrons and on another
squadron's folded heading, a man arriving tagged in the fold (D3100, D3128), and a Save on a person's row refused with
the "changed while it was open" note whenever his access changed since the row opened (D3101 — a fault fixed red
first). The change: `git diff 532e7a9b8..<the walked commit> -- raptor-port/src` (in your copy, `READ-U6.patch` at its
root if it has no history).

## Read, whole

- The build brief `raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md` — **its head first ("His
  answers", 2 and 3 Dec — they win over every "interim" below them)**, then §1 Why, §3 The rule (R1–R11), §4 the words,
  and "For the readers" (its list of cases to name is a floor, not your list).
- Pass 0's report `…/briefs/2026-12-03-msq-s2-u6-pass0-report.md` — §1, §3, §4 and **§8, the coordinator's answers,
  which govern the build**.
- The build report `…/briefs/2026-12-03-msq-s2-u6-build-report.md` — every pass's Changes, Readings, Open items and
  "Evidence kept apart".
- `OUTSTANDING.md` `[MSQ-S2-U6-LEADS]` (the readings by pass, the drawing check's 12 differences, his iPhone look) and
  `[MSQ-S2-U5-LEADS]`.
- The full rows of every ruling a scenario rests on — the shell's grep, the rows are long:
  `grep -h -E '^\| D(2651|2652|2730|3081|3084|3085|3086|3097|3098|3099|3100|3101|3102|3103|3104|3124|3125|3126|3127|3128|1518|1519|1873|2056|687|926|991|3006|2821|2825|1557|1281) \|' .claude/decisions-full/*.md`.
- The People & accounts page `.claude/rules/decisions/people-accounts.md` (the Admin → Users lines) and the screen-design
  page `.claude/rules/decisions/design.md` (nothing pinned leaks; the top bar through the spring; one mark, one look; a
  page's controls one row).
- Because U6 draws a page's counts outside the panel that holds them and touches what one admin's Save may keep of
  another's change (D2956), read before designing anything about it: `raptor-port/docs/how-we-work-when-needed.md` §The
  platform and the database, and `raptor-port/docs/data-model.md` §11 with its note of 8 Nov 26.
- The approved drawings in `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/` — `s2-02-d-column`,
  `s2-03-*-jump.mp4` and their `-reached` stills, `j6-d-A-*`, `j6-p-*`, `s2-06*`, `s2-07*`, `s2-08*`, `s2-09*`, `s2-10*`,
  `s2-11-p-375-*`, `s2-34-*-lands` — their look, never their example numbers; his answered cards
  `raptor-port/docs/mock/2026-12-02-msq-s2-u6-questions/` (`q1-*`, `q2-*`, `q3-*`, `REPORT.md`) and
  `raptor-port/docs/mock/2026-12-03-msq-s2-u6-cards/` (`c70-*`, `c71-*`, `c72-*`, `CARDS.md`).
- The code that changed (above): `src/ui/UsersJumps.tsx` (new), `src/ui/AdminPage.tsx`, `src/ui/UsersPanel.tsx`,
  `src/ui/UsersFilter.tsx`, `src/ui/usersfilter-model.ts`, `src/ui/squadrons-model.ts`, `src/ui/useraccess-model.ts`,
  `src/ui/kbscroll.ts`, `src/ui/postout.css`, `src/ui/scheduler/15-admin-help.css` — to learn every state, listener and
  path the screens have, so the scenarios reach each one.
- The test world `raptor-port/src/test-support/msq-world.ts` (`withThird()`): who exists, their sign-ins.
- How a scenario list is shaped here: `raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u5-scenarios.md` (U5's
  combined list — its FORM and world-building steps only; U6's cases are yours to find). The lessons a walk must cover:
  `raptor-port/docs/bug-check-checklist.md` §"The lessons of §7.11" (their full text: `docs/bug-check-order.md` §7.11).

## The cast and the starting worlds (check each in the kit and the world first)

Saber (master admin, home 142; sign-in `ad`), Hunter (142's admin, Plan of 149, View of 150; `ad2`), Ranger (142's
member, View of 149 and 150; `us`), Kestrel (149's own admin; `ad9`), Osprey (149's member; `us9`), Mako (150's own
admin and its only man; `mako`). Every world is made by the app's own presses, saved, and laid into a fresh browser
before the app's first script:
- **`world`** — `raptor-port/docs/mock/2026-12-02-msq-s2-u6-questions/u6-world.mjs`: 150 made with Kestrel its first
  admin, Mako added as 150's admin, Kestrel's Plan of 150 ended, Hunter given Plan of 149 and View of 150, Ranger View of
  149 and 150.
- **`jump142`** — `…/u6-stage.mjs` on top of it (Hunter signed in): Cinch posted out through the Leave War's posting
  sheet (Overseas Sqn, 4 Jan 27), Basher archived and restored with a post-in of 14 Dec 26, Kestrel given View of 142.
  142's page then reads "People · 59", "▾ Outgoing · 1", "▾ Incoming · 1", "▾ From other squadrons · 1" (Kestrel under
  "▸ View only").
- **`cards`** — `raptor-port/docs/mock/2026-12-03-msq-s2-u6-cards/c-stage2.mjs` on top of `jump142`: Heron (149)
  archived and restored by Kestrel with a post-in of 14 Dec 26 (149 has a man arriving: "149 · 9 people" on 142's
  fold); Mako posts himself out on the Leave War (Overseas Sqn, 4 Jan 27) — 150's "People · 0" with nothing searched.
- Today in the worlds is the real date (3–4 Dec 26); the day passing is the test browser's clock moved with the page
  left open — name it so, a stand-in, never a person's road.
A scenario that needs something else makes it through the app's own controls and says how; a search string is
checked against every callsign, sign-in and request on 142, 149 and 150 first.

## The sizes

- **His PC:** Chromium *started* at 125% (`--force-device-scale-factor=1.25`, no screen size emulated), window 1536×730;
  also started at 150% and 200% (the second takes the phone's layout), zoomed out to 67%, a 2560-wide window, short
  windows (the column taller than the room), the narrowest desktop just above 821px and a mid width of 1024.
- **His iPhone:** WebKit 402×874 at 3x, touch; its page zoom 125%, 150%, 200% (drawn as a smaller window at a higher
  density — a stand-in for Safari's zoom); on its side 874×402 (the desktop's layout).
- **The shortest phone:** WebKit 375×667 at 2x, at 100–200%.
- Every scenario names its size or sizes; the plain-user round runs at his PC's and his iPhone's.

## The readings the builders took — to test, not to re-litigate

Each is walked as built and marked **SHOW HIM** (never PASS); where it is open, a case on each side, each marked "the
reading's case — shown to him" (lesson 32): the hold's exact end, one stopping line, the white after rest, the keys
moved only after a press by the keys, a folded group opened as his own press of the heading, the column scrolling inside
itself where taller than the room, the pinned Filter panel scrolling inside itself (the brief's R3, R5, R6, R7, R8,
R10); Pass A's to Pass E's named readings (`[MSQ-S2-U6-LEADS]` item 1 — among them a grey jump in the keys' reach, a
wheel during the run ending the hold even at the page's end, a landing's scroll as its own run, the counts all or none in
each look, the row drawn only while Users is on his screen, the Filter panel capped on a desktop too, the incoming tag
only in his squadron's fold, "People · 0" keeping its heads for a squadron with no man at all, a cleared search meaning
nothing but spaces left); D3101's three (a Save refused whenever his access changed since the row opened — a pick made
after a change he saw included, and a Save with nothing picked; "his access" all of it; his own Undo counts); and the
open reading on D2730 (one press finding several pieces of open work changed — `npm run readings`). Ask also: what does
the build make each ruled word cover that no reading names?

## Limits — what is not a finding

- **D56:** a problem only in data already stored, where the code is right going forward.
- **D2955:** a road that needs code typed into the browser's developer tools, or a write straight into its storage.
  What a person can do with the app's own controls stays a case. People take turns in one tab, signing out and in;
  two tabs never sync until a reload, so two admins at once cannot be walked — say which scenario needs it.
- **D785:** a scheduler is always an admin — no scheduler who is not one.
- **D3162:** nothing for a screen reader — no spoken names or words are checked anywhere.
- **D2956:** who may do what is the app's own roles; the database refuses nobody.
- Not built here, so not scenarios: the guard rail's step KR (D2825 — anything it would change is RECORD); the Transfer
  step (U7); U8's browser tests; a "Display" entry in the column; the bell section's pages.
- A builder's reading is SHOW HIM; an EXPECTED that rests on no ruling, contract line (`docs/ui-contracts.md` "The
  jumps, Admin's left column and the pinned rows"), drawing or "as on the build before U6" is written "RECORD exactly
  what it says".

## What to hand back

A numbered list (Astra: A01, A02, …; the other designer: F01, F02, …). Each scenario:
**Title** · **Signed in** (who, which world) · **Size** · **Set-up** (through the app) · **Presses → EXPECTED** (each
press and exactly what the screen must show, in the app's words — which jump is lit or grey, where the page stops and
what stands at the stopping line, what is pinned and what shows behind it, each heading and count, what an open row
holds, the picture to take) · **Checks** (the rulings and brief rules it tests) · **Lessons** (the §7.11 numbers it
covers). No ruling numbers inside an EXPECTED line.

Cover at least: the plain-user round on Admin → Users and on each other Admin page, every control that opens or closes
something pressed, every other place that should show the result looked at (D1557); the cases the build brief's "For
the readers" names; each of his answered leads as a person meets it; every place the jumps' state can be wrong after a
draw with no scroll (a fold, a search, a tick, a row opened, the Add form, an Undo, the day passing, a squadron picked);
every way the pinned parts can show the list behind, beside or above them; every road onto the page's root pad (the
run, a landing, the Add form, Tab, a cleared search, the keys' lift) and every page where the pad must be gone; what
the list in the column, its counts and the fold's tag can tell an admin of one squadron about another squadron's man
beyond what that page's own heading already shows him. End with a short list: each §7.11 lesson → the scenario that
covers it, or why it cannot apply. Write plainly.
