# Walk scenarios for chat A282's two jobs (5 Dec 26) — the brief for a scenario designer

**You design what a person will DO in the running app to find what is wrong or missing — you do not review code for
style and you do not run the app. You are one of two designers working blind to each other; you have seen no builder's
report and no reader's. You are reading an exported copy of one commit (its handoff block and the builders' reports
were taken out on purpose). Change no file.**

## What was built

Read `READ-BRIEF.md` at the copy's top — its section "What was built" (the rulings quoted from their full rows, the
files) and its list of readings (a)–(i), which are the host's and builders' own, never the owner's rulings. Read
`READ-DIFF.patch` for what changed, and the code it touches to learn what the app really draws and when. For Job B
also read the owner's approved page, `raptor-port/scripts/handpass/n191/page/body-s3.html` (what he saw: the bell with
two and three squadrons, the numbers, the colours), and
`raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md` §"BL1 exactly". Open the rulings yourself
(`grep -h '^| D2624 |' .claude/decisions-full/*.md`, shell grep; the area pages
`.claude/rules/decisions/people-accounts.md` and `design.md`); search by subject for a later ruling that changes one.
How a walk is scripted here, and its traps: `raptor-port/docs/walk-scripts.md` (read its head and §7).

## What to hand back — a list of scenarios, for these surfaces

**Job A.** (1) Admin → Users: "Give sign-in" on a man with none, Role = Admin; "Waiting for access" approved and
linked to a man of the roster as an admin — then THAT man's bell (sign in as him), on a desktop and a phone; the
Undo and Redo of each; the member twin; a brand-new man ("+ Add a person" with a sign-in as an admin). (2) The
`?savefail` address: a browser that has never opened the app (a fresh profile) and one that has; the sign-in card; the
"Not saved" band and Retry after a change; the access pass's "Not sent yet"; signing out and in again; and the same
address WITHOUT the switch — nothing may differ from today.
**Job B.** The bell — its list, its Show row, the unread dot and count, "↓ N more", Mark all read, a tap on a line —
for: a master admin with one, two and three squadrons switched on under Show; an admin holding Plan of another
squadron (home not the lowest number: the Show row's order); an admin of one squadron only; a member; each KIND of
line the app can put on a bell (find them in the code: posting lines, access requests, Plan lines naming a man of
another squadron, his own account's lines, OIL and input lines, bug reports, …), read and unread; a squadron picked
at the top bar (nothing may change meaning at a pick); a new squadron made on Admin → Squadrons (its starting colour;
do the others' colours stay?), an Undo and Redo of making it; a reload; a second browser signed in as another admin
(the same colours on every screen). Phone (402 wide, an iPhone's letters) and desktop (1536), each beside the approved
drawings named in the step-0 read.

**For each scenario:** a number; the surface; who is signed in and how the world is made THROUGH THE APP'S OWN
CONTROLS (the demo data has the squadron(s) the seed gives — check `src` for what exists at first boot and say what
must be made by hand: a second and third squadron, their admins, Plan given); the presses, in order; **EXPECTED, with
its source named** — a ruling's words (quote them), a contract line, "as today" (say which control run proves today),
or two places of the app that must agree. An expectation that rests on one of the readings (a)–(i), or that you cannot
source, is written **"RECORD exactly what it shows"** with a case on each side of the reading, marked "the reading's
case — shown to him". Never invent an expected count, refusal or wording. Mark each scenario MUST (a fault there harms
a person or breaks a ruling) or SHOULD.

**Cover, and say which scenario covers each (or why it cannot apply):** every state × every reading the bell shows
(a table); a press's result and what is out of sight after it; every page the bell can be opened from; a line moved
into sight under "↓ N more"; a list measured — do the names start in one column on every line, phone and desktop,
each kind of row; zoom 125% on a desktop; the clock moved past midnight with the bell open (a line's "own day"); a
gesture as a person sees it; every line of words read as its reader — does it tell that person what is theirs;
what a press opens proved on screen before anything in it is pressed; what only his real iPhone can show (name it as
a look for him). And a **plain-user round**: the everyday tasks of the bell and of Admin → Users' sign-in rows start
to finish, every control that opens or closes pressed, every other place that shows the result looked at.
**Break tests:** one per wired surface — the input a careless or hurried person gives (double press, press during a
save, back and forward, two tabs).

**Not wanted:** anything about a door refusing for an open window (his D2825 dropped those; the old refusing code is
another section's to remove); a scheduler who is not an admin (D785); a fault that lives only in data already stored
(D56 — the stored world is demo data, cleared before the database step).

At most about 45 scenarios, the MUSTs first. End with: the three scenarios you think most likely to FAIL, and why.
