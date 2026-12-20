# Card L10 and the two L9 updates — a fresh Fable's read (4 Dec 26, D2441)

Read: the draft, the six pictures, the page, `charge.ts` whole, `eventdefs.ts` (what a non-working day is), `codes.ts`,
the Legend in `Chrome.tsx`, the full rows D3205–D3210, D3212, D1161, D2441, D21, the open readings, the design guide's
head, §1b and lessons 20, 23, 25, 39, 53.

## Verdict

- **The counting is right.** Every kind with a counter counts weekdays only today; OIL is in that group; the pilots'
  rule is 15 or more, LL and OL only, days in a row on the calendar, broken by a half day, another kind or a gap. D3207
  moves EL, MAT, NPM and ADL to every day.
- **One thing reads as true today and is not.** The L10 example says Ranger's EL costs 4. Today it counts 2: EL only
  counts every day once the L3 answer (D3207) is built. The example needs "once your L3 answer is built".
- **"Working days only" hides a fact.** An Off day is not a working day to a person, but the app counts leave on it
  (`eventdefs.ts isNonWorkingDay`: only a weekend or a public holiday is free; his 3 Sep rule names only those two;
  D21 left leave charging untouched). The line should say weekends and public holidays, and say the Off day.
- **"Costs nothing" does not fit a kind on trust.** With no balance typed (D3205, D3200) nothing is deducted; the day is
  only left out of Days taken. "Counted" is true for both and matches the heading.
- **The pilots' line is too clipped.** "15 days or more in a row: every day" can be read as 15 working days, and it
  leaves out the two things a pilot plans by: a half day or another kind breaks the run.
- **A's layout is right** (boxes, grouped, the exception last, LL and OL boxes kept on it: lesson 25). The heading is
  his own words; keep it.
- **B is described a little unfairly:** its one merit is missing. One clause added.
- **"Not asked now" does not earn its place.** Cut it.
- **The two L9 updates are right;** each made a little plainer.
- **The page's "Look at now" is out of date:** L8, L5, L6 and L7 are answered (D3209, D3213, D3212, D3211).
- Ranger is a pilot in the demo (front seat). Fri 11, Sat 12, Sun 13, Mon 14 Dec 26 are those weekdays; no holiday
  among them in the code's rule. EL 4 under D3207, LL 2: correct.

## App words (the Legend)

Heading: `How days are counted` — keep.

**Group 1 (LL OL OIL CCL FCL PL CL MRL SPL)**
- Old: `Working days only: a weekend or public holiday costs nothing` (10 words)
- New: `Weekends and public holidays are not counted. An Off day is.` (11 words, one longer)
- Why: "working days" invites "an Off day is free", which is false in the app. "Counted" is true whether or not the
  kind's balance is tracked. Two short sentences, no colon needed.
- **Added fact, checked:** "An Off day is" — `eventdefs.ts` ("leave on it still charges"), read by `charge.ts`. If the
  host would rather not add it, the fallback is `Weekends and public holidays are not counted`.

**Group 2 (EL MAT NPM ADL)**
- Old: `Every day, weekends and public holidays too` (7 words)
- New: `Every day is counted, weekends and public holidays too` (9 words, two longer)
- Why: a sentence with its verb, the pair of group 1's line.

**Pilots (LL OL boxes kept)**
- Old: `A pilot's run of LL or OL, 15 days or more in a row: every day` (15 words)
- New: `Pilots only: LL or OL on 15 or more days in a row, weekends included, is counted every day. A half day or another kind of leave breaks the run.` (29 words, longer)
- Why: "Pilots only" first, so nobody else reads on. "Weekends included" says the 15 are calendar days. The second
  sentence is his own rule (3 Sep and 19 Sep 26, quoted at the head of `charge.ts`) and is what a pilot acts on.
- Short fallback if the Legend must stay tight: `Pilots only: LL or OL on 15 or more days in a row, weekends included, is counted every day.`
- Not said, and fine to leave out: a day with no leave on it also breaks the run (the weekend must carry LL or OL too).
  "In a row" covers it.

**B's words**
- ` · working days` and ` · every day`: keep. Short tags; they cannot carry the Off day fact, which is one more
  reason for A.
- Foot line: the same new pilots' sentence as A. Its picture shows an LL box only; draw LL and OL, as A does.

Both pictures need redrawing with the new words (`draw-l10.mjs` WORDS), phone and desktop.

## Card L10

**Look at now**
- Old: `How should the Leave War's Legend show how each leave counts its days? Recommend A: a short section of its own, the kinds grouped.`
- New: `How should the Leave War's Legend say which leave counts weekends and holidays? Recommend A: one short section, the kinds grouped.`

**Title**
- Old: `How should the Leave War's Legend show how each leave counts its days?`
- New: `How should the Leave War's Legend say which leave counts weekends and holidays?`
- Why: "how … how" twice; the new one is his own question.

**When**
- Old: `Ranger (pilot) books EL from Fri 11 to Mon 14 Dec. All four days come off, the weekend included, though his LL over a weekend costs only the weekdays. He opens the Leave War's Legend to find out why.`
- New: `Once your L3 answer is built, Ranger (member, a pilot) takes EL from Fri 11 to Mon 14 Dec. It counts 4 days, the weekend included. The same days as LL would count 2. He opens the Legend to see why. I don't know how often it is opened. My guess: now and then.`
- Why: today EL counts 2, so the old words stated a future fact as today's. "Counts" not "come off": an EL nobody
  typed a balance for is on trust. Roles in brackets as on the other cards; how often, as every card says (D2439).

**Today**
- Old: `no screen says how a leave counts its days; a member sees only the days left. The Legend lists each kind and its colour (1), nothing more.`
- New: `No screen says how a leave counts its days. The Legend names each kind and its colour (1), nothing more.`
- Why: "only the days left" is not quite so (Days taken shows too) and is not needed. "No screen": I searched the
  Leave War's screens and found none; the Logic page and Help were not read line by line.
- Caption: keep `Today: the Legend names each kind (1), not how it counts.`

**A (recommended)**
- Old: `A section of its own, "How days are counted" (1), under the figure beside each name: the kinds grouped by how they count, each group its coloured boxes and one line, the pilots' 15-day rule last. Cost: one more section in a long Legend, kept true whenever a kind's counting changes (Other leave's, still to rule, joins it).`
- New: `A section of its own, "How days are counted" (1). The kinds are grouped by how they count, each group its coloured boxes and one line, the pilots' 15-day rule last. It also says an Off day is counted, as it is today.`
- New cost: `One more section in an already long Legend. LL and OL show twice: in the first group and in the pilots' line.`
- Why: "under the figure beside each name" and "kept true whenever…" are the builder's concerns. The Off day clause
  goes only if the Off day sentence is drawn.
- Caption: keep `A on an iPhone (1). The same on a desktop.`

**B**
- Old: `Each kind's own line in the Legend's Leave list says "working days" or "every day" (1), and the pilots' rule is a line at its foot. Cost: the words repeat thirteen times, and the four every-day kinds are spread through the list, so finding them means reading every line.`
- New: `Each kind's line in the Legend's Leave list ends "working days" or "every day" (1), so the answer sits beside the kind's name. The pilots' rule is a line at the list's foot.`
- New cost: `The same words run down thirteen lines, and the four every-day kinds are spread through the list, so finding them means reading every line.`
- Caption: keep.

**Not asked now**
- Old: `the "?" card on the Inputs page could say the same; put to you with the build.`
- New: delete the line. It is an idea, not something he needs to choose A or B, and it promises another question.
  If the host wants it kept, it belongs in the backlog item, not on the card.

Said back in three lines: "Members can't see which leave counts weekends. A: one short section in the Legend, kinds
grouped. B: two words after every kind's name." It passes.

## L9 updates

1. A's text
   - Old: `He picks it and types what it is, "Study leave" (2).`
   - Draft: `He picks it and types what it is, "Study leave", in a box of its own (2); Remarks stays free.`
   - New: `He picks it and types what it is, "Study leave", in its own box (2), not in Remarks.`
   - Why: answers his "This goes to remarks?" in his words; no semicolon. The picture agrees: the name box is its own
     row, Remarks above it empty.
2. A's last sentence
   - Old: `Its code, how it counts and whether he can still stand by are yours to rule next round, each with its picture.`
   - Draft: `Its code and how it counts are yours to rule next round. You've said it may still stand by.`
   - New: `You've already said it may still stand by on SC SPARE, AVALON or BB. Its code and how it counts are yours to rule next round.`
   - Why: what is settled first, then what is left; the three duties named as D3210 and the L8 card name them.
   - The cost paragraph's "one standby rule" stays true. The "Look at now" line stays.

## Anything else

- **Take the answered cards off the page.** L8 (D3209), L5 (D3213), L6 (D3212) and L7 (D3211) are answered. "Look at
  now" should hold L10 and L9 only, the answers joining the "Answered:" line, and the reply line reading
  `L10 A · L9 A`. His standing ask is a short page.
- **L6's answer points here.** D3212 says how a kind counts is shown in words, card L10. Nothing to change; it is why
  no colour is offered on this card.
- **Other leave** is rightly drawn in neither group: its counting is not ruled.
- **No open reading is settled by these words.** The Off day sentence is the one new fact; it is the code's and his
  3 Sep rule's, not a reading, but it has never been put on a screen, so it is named in A's text above.
- **Not checked:** whether a pending bid counts toward a pilot's 15 days. The words do not claim either way.
