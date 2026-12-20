# Round 13, card C1 — the words check by a different fresh Fable (8 Dec 26, D2441)

Scope: card C1 only (`questions.html`, `id="c1"`) and the words drawn in its chart pictures. I did not write the
chart or the card. Nothing on the page or in the pictures was edited.

**Letters.** The card calls the choices A (one Stand by column, recommended), B (full chart), C (round 12's
sentences). The designer's notes (`fable-r13-chart.md`) and the picture files use the older letters (C = the card's A,
A = the card's B). This file uses the card's letters. The notes' "For him" part must not be shown to him as it stands.

## What I read

- The card (lines 91–117), the "Look at now" list, and cards Q4a and Q4b beside it.
- `fable-r13-chart.md`, whole.
- The five pictures, opened: `r13-p-chart-C.png`, `r13-d-chart-C.png` (A), `r13-p-chart.png`, `r13-d-chart.png` (B),
  `r12-p-Q4a-today.png` (today). Sizes read from the files, and `r12-p-Q4a-A.png`'s and `r12-d-Q4a-A.png`'s.
- The writing guide, `raptor-port/docs/design-practices.md`: head, §1, §1a, §1b whole; §9 searched for the lessons on
  words, columns, marks and reasons (15, 53, 63, 64, 97, 100, 102), not read line by line.
- The built code, `D:\raptor-work\311\app\raptor-port\src\engine\`: `inputs.ts` `INPUT_META`, `canSpare`,
  `inputRuleText`, `canWork`, `shiftHardInput`; `validate.ts` the flying loop, the non-flying loop, the rows with no
  times, the AVALON / BB loop, the SC SPARE loop; `avail.ts` lines 428–522 (what a placing refuses).
- Rulings, full rows: D3208, D3209, D3210, D1667, D836, D834, D2439, D3121, D3263, D2164, D2441; the Leave War page's
  lines for the new kinds' names and codes (D3204, D3227).

## What holds (no change)

- **Every tick, cross and amber mark is true to the code**, cell by cell, in A and in B: leave that is `local` may
  stand by; OL, the medical group and OD may not; ATT B is let through on a sim, ground or duty row and on an AVALON or
  BB desk, and is red on SC MAIN and on a standby seat; Meeting is amber on SC MAIN and red elsewhere; Upchit and SANS
  Availability raise nothing. The six new kinds' cells follow D3208 and D3210 (not in the code yet, as the notes say).
- **"A red warning" is the right word** where the approved words said "cannot be planned". The code places the person
  and adds a red line (`add('hard', …)`); leave is never a reason a placing is refused. It also fits his own ruling
  that red means "a change kept that clashes" and "Blocked:" means a refusal (D1667). It replaces words he approved
  (D3209), so it is his to accept; the card says so.
- **"Stand by"** as the column heading: the verb he approved ("may still stand by on SC SPARE, AVALON or BB"), and a
  tick or cross under it needs no key. The key in B and "amber advisory" are the app's own words.
- **The kinds' names and codes** match the rulings (MRL marriage, MAT maternity, NPM no-pay maternity, SPL shared
  parental, ADL adoption, OTL other leave). "Type" follows the card's own title.
- SANS Availability's remark is the built sentence with its dash made a full stop. Good.
- The card has its "When", today's picture above the boxes, a recommended build, Will build / Not built tags, one
  decision, a box per choice with its own pictures inside, and its tag in sight.

## Findings

### Words drawn in the chart

**W1 — must fix. The top sentence (A).** Drawn: "Planned to fly, on a sim, a ground or duty row, or on SC MAIN: a red
warning for every type below, unless its row says otherwise."
- It has no verb, and the colon stands where "gets" or "so" is meant (§1b tests 1, 2 and 4: prose has its subject and
  verb; never a colon in place of the link).
- "Row" means two things in one sentence: a ground or duty row on the schedule, then the type's row on this card.
- It does not say where the warning shows, which is all a member filing leave learns from it.
- The list is right to name SC MAIN (it is a standby shift that is not in the Stand by column), so the list stays.

New words: **"Anyone on a type below gets a red warning on the schedule if planned to fly, on a sim, on a ground or
duty row, or on SC MAIN, unless the line under the type says otherwise."**
Longer: 33 words against 26 (D836: marked "longer"). Added, and how each is known: "Anyone on a type … gets" (the
warning is raised on the person's seat, `markRing`); "on the schedule" (the warning list and the puck's ring); "the
line under the type" (all four exceptions, ATT B, Upchit, Meeting, SANS Availability, are lines under the name).
Not covered by the list, left out on purpose: a Common Programme row with a named person is red too; "ground row" is
close enough and the sentence is long already.

**W2 — must fix. ATT B's remark (A).** Drawn: "May still stand a duty, sit a sim or take a ground slot, and an AVALON
or BB desk."
- Today's card ends "an SC MAIN shift is a Warning, because it may require him to fly". A drops it, and the card's cost
  counts only two reasons leaving. ATT B is the one row where a reader is most likely to take "stand a duty" to cover SC
  MAIN, so the fact should stay on the row (B keeps it).
- "…take a ground slot, and an AVALON or BB desk" does not parse as one list.

New words: **"May still stand a duty, sit a sim, or take a ground slot or an AVALON or BB desk. Not SC MAIN, because it
may require him to fly."** ("because" and "may require him to fly" are the built words.) With this, the card's "two
reasons leave" stays true.
B's remark ("May still take an AVALON or BB desk. SC MAIN may require him to fly.") is fine as drawn.

**W3 — must fix. Upchit's remark (A and B).** Drawn: "Not an absence. Records the date he is fit to fly again. Needs
the medical document." Built: "closes a medical-down period — records the date he is fit to fly again; needs the medical
document attached". "Closes a medical-down period" is a fact (the save trims the downchit to end on the upchit's date)
and it was cut without being shown as a cut (§1a tests 2 and 8). "Attached" went too.
New words: **"Not an absence. Closes a medical-down period: records the date he is fit to fly again. Needs the medical
document attached."** (In B the small "not an absence" stays in the marks' place and the line under reads from
"Closes…".) "Not an absence" is added and true: the checks leave an Upchit out.

**W4 — could fix. Meeting's remark (A and B).** Drawn: "On SC MAIN only an amber advisory." No verb.
New words: **"On SC MAIN this is only an amber advisory."**

**W5 — could fix. The small line under the first "STAND BY" (A).** It wraps as "SC SPARE, AVALON," then "BB" alone, on
the iPhone and the desktop. Use his approved words and break them evenly: **"SC SPARE," / "AVALON or BB"**, or widen
the column so they sit on one line.

**W6 — could fix. B's key.** "red warning if planned" says "if planned" on one mark only, though all three are about
being planned. New words: **"If planned:  ✓ no warning   ✗ red warning   ⚠ amber advisory"**. Only if he picks B.

**W7 — could fix, or name it on the card. The medical names' dashes.** The chart draws "medically down, cannot report
to work", "medically down, no flying, may still work" and "medically up, fit to fly again" where the app has a dash.
That is his dash ruling applied (D834), but these names are built words and show wherever the kind is named, so the
change should be said on the card (C4 below) or the names drawn as built.

**W8 — a fact for the builder, not a wording.** Two edges neither chart says, both rare: a standby line that flies
makes a Meeting inside it red, not amber (D1996); and I could not settle from the code read whether ATT B on an SC
desk (as against an AVALON or BB desk) is let through. Neither changes a word now; the build's tests should pin both.

**"He" and "him".** The remarks keep the built "he" and "him" (Upchit, SANS Availability, ATT B). The card's own text
says "someone", rightly, now that MAT is on it. The built words are the whole-app words pass's, not this card's.

### The card's own text

**C1 — must fix. A false "only".** The card says "(the only placing it refuses is the same person twice on one
row)". The app refuses others too: an ALL or ALL AVAIL puck on a flying seat, for one (D33; `avail.ts` calls the
same-person rule "the second hard refusal"). New words, the bracket gone: **"…the app never stops a scheduler placing
someone on leave: it places them and warns in red."**

**C2 — must fix. A's box shows no cost.** Its cost line is two benefits; the costs sit only in the build box above.
Each box should be fair alone. Also "stand by by running". New cost line: **"Run your eye down one column to see who
can stand by. It costs the two Leave sentences you approved on 4 Dec and two of the card's reasons, and 'cannot be
planned' becomes 'a red warning'."**

**C3 — must fix. Two figures.** "A little shorter than round 12's card": measured, A is 1838 against 1890 tall on the
iPhone picture and 1814 against 1836 on the desktop, so true, but it is about 240 taller than today's card (1600).
Say both: **"A little shorter than round 12's card, a little longer than today's."** And B's "about 120 marks, some 90
of them red crosses": counted on the picture, 112 marks, 91 crosses. New words: **"about 110 marks, some 90 of them
red crosses"**.

**C4 — must fix if W2 and W3 are not taken; else could.** "Two reasons leave the card" is short by one (ATT B's
"because it may require him to fly") and by Upchit's "closes a medical-down period". With W2 and W3 redrawn it is
true as written. Either way add one clause for W7: **"Three medical names lose their dash for a comma."**

**C5 — could fix. "Three of the four questions"** arrives before the four are named. New opening: **"What Fable found
when it filled the chart in from the app's own rules. The card answers four things for each type: planned to fly; on
a sim, a ground row or a duty; on SC MAIN; standing by. The first three get the same answer for almost every type: …"**

**C6 — could fix. Q4a and Q4b beside choice C.** The link works: C says "then answer Q4a and Q4b", both cards open
"Only if you choose C in C1", and the "Look at now" list says "Only if C1 is C". Two rough edges: the same picture
(`r12-p-Q4a-A.png`) is tagged "Not built" in C1 and "Will build" in Q4a, and both cards still show a "Recommended
build" as if certain. New line on both cards: **"Only if you choose C in C1. If you choose A or B there, skip this
card: nothing on it is built."**

**C7 — the last line.** "…a different fresh Fable checked them before this page went to you…" is true once W1–W3 are
redrawn and C1–C3 are in. Until then it is not.

## Redraws needed (`draw-round13.mjs`)

- **A, both pictures** (`r13-p-chart-C.png`, `r13-d-chart-C.png`; shape `lean`): the top sentence (W1); ATT B's
  remark (W2); Upchit's remark (W3). If taken: Meeting's remark (W4), the small standby line (W5). Check the longer
  top sentence and ATT B's remark still fit his iPhone's width with no sideways scroll, and re-measure the height for
  C3's "a little shorter".
- **B, both pictures** (`r13-p-chart.png`, `r13-d-chart.png`; shape `grid`): Upchit's line (W3). If taken: Meeting's
  remark (W4), the key (W6).
- The card's quoted top sentence and ATT B remark in the build box change with W1 and W2.

## Verdict

The chart's marks are all true to the code and "a red warning" is the right word; three drawn wordings (the top
sentence, ATT B's and Upchit's remarks) and three lines of the card (the false "only", A's missing cost, two figures)
must change before it goes to him.
