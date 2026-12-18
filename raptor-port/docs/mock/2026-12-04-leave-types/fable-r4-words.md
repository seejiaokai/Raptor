# Round 4 words (cards L4–L7): a fresh Fable's read

Read: the four cards in `questions.html`, all ten `r4-*.png` pictures, `fable-leave-kinds.md` §4 items 6–8 and §5's Grid colour row, the Leave War page's lines for D3200–D3207 and the colour line, the full rows D3200–D3207, `npm run readings`, and the standby rule in `src/engine/inputs.ts` and `validate.ts`. No file changed but this one.

## Verdict

The cards are close. Each is one decision, the pictures match their captions, and no ruling number or programmer word is on the page. Nine things need a change before he reads it; three of them matter:

1. **L5 states a reading as fact.** "The official form stops a wrong kind" is not something he said. His words (4 Dec) were that the official form tells a person if he has *taken too much*. That it also checks who may take which kind is assumed.
2. **L7 never says why anyone would hide a kind, gives A no cost, and its "When" says adoption leave while both pictures show MAT.** It also leaves out his own standing rule that members see the full change history, a medical change included, for transparency, which is the strongest ground for A.
3. **L4's reason for A does not cover SPL.** "Caring for a new child" is just as true of a parent on SPL, so the reason given argues against the card's own split. The real reason (SPL follows PL) is missing. "Will not be called in" is also a guess written as fact; that is the thing he is being asked.

## Findings

### L4 — SC SPARE

- **One decision, "When" plain.** Yes. Pictures match: today (1) the leave line, (2) overseas leave; A marks MAT, NPM, ADL as 1 and MRL, SPL as 2; B marks all five.
- **Today's facts hold.** Checked in the engine: every leave but OL may stand an SC SPARE, and the note in the code calls it his rule (10 Aug 26). No warning is raised for a person on such leave on a SPARE, so B's "without a word" is true.
- **F1. A guess as fact.** "…and will not be called in." Nobody has told us that. Say it as the recommendation's expectation.
- **F2. The reason does not explain SPL** (see the SPL note). Add the one sentence that does.
- **F3. "Out of reach" is the wrong picture for a mother at home.** The card's A says MAT is "out of reach, like overseas leave", and picture A prints the app's overseas words under MAT. She is at home; she is just not to be planned. The card should say "cannot stand a SPARE", and tell him the app's line for these kinds will be worded for his look in the build. Otherwise an "A" reads as approval of "out of reach" under maternity leave.
- **F4. "Four weeks of maternity leave".** He knows the real length is far longer. The figure is only what the demo drawing holds (28 days in L6). In L4 the number does no work; drop it. In L6 it describes the drawn bar, so keep it there but call it the drawn example.
- **B's cost is fair**, with one honest addition: nothing in B makes the scheduler do it; the app only stops warning. One clause.

### L5 — who may pick each kind

- **One decision, "When" plain.** Yes. Pictures match: six rows open in A; MAT and NPM greyed in B with PL still lit for Saber; the new box in Anvil's row reads "Not set".
- **F5. The reading named above.** Two sentences rest on it: Today's "the official leave form is the check" and A's "The official form stops a wrong kind, as it does for PL today." Reword both to what is known (the leave is applied for on the official form) and mark the rest as assumed, so his "A" also confirms it.
- **F6. B's rule is incomplete, unchecked.** B restricts MAT, NPM and PL and leaves ADL and SPL open. Whether adoption leave is for one parent only under his policy is not known here (the policy's figures are kept out of the project). Say B covers the three and that he would name any other.
- **F7. B's cost assumes a design.** "A person not yet set … is stopped" is only true if "Not set" greys the rows. The drawing does not show what a "Not set" person sees. Keep the certain cost (set wrong) and state the other as the choice it is.

### L6 — colour

- **One decision.** Yes. Pictures match. The Legend's line really reads "Other leave: CCL, FCL, PL, CL, EL".
- **F8. His word for this colour is "purple".** On 4 Dec he wrote "all the leaves in purple currently" about exactly these kinds. The card says "blue" throughout, and then names "the course purple" as something else. He may not know which colour is meant. Tie the two words together once.
- **F9. "When" has no "how often", and B is drawn weaker than it need be.** B's "never pink" is a limit, not a cost, and reads oddly in a cost line. B also has a real gain the card does not state: a weeks-long absence stands out at a glance. And B gives the deeper colour to all five, MRL's few days included, where the earlier note's idea was a second shade for the weeks-long kinds. Give B its gain in one clause; the recommendation still stands on the crowded grid.

### L7 — who sees the kind

- **One decision.** Yes, but see the verdict.
- **F10. "When" and pictures disagree** (adoption leave in the words, MAT in both pictures). Use maternity in the example and name adoption and no-pay maternity as the kinds a person may want kept quiet. That also gives the question its reason.
- **F11. A has no cost.** Its cost is the whole point: the whole squadron reads that a person is on adoption or no-pay maternity leave.
- **F12. His transparency rule is missing.** He ruled that members see the full change history, a medical change in full, so that nothing is hidden. B would cut across that for these five kinds. Say so in plain words; it is his rule, not a reading.
- **F13. B's cost list.** "the code could slip through" reads two ways (the short code, or program code). Say "the kind". "Approvals" is an admins' page, so it is the weakest example; the change history and the Inputs calendar are the places everyone reads. Also true and worth a clause: a four-week bar with no letters still tells people something.

### Whole page

- No dash joins two thoughts, no "we", no action written as a person. "Look at now" lines agree with the cards (L4's line there already says "cannot", the wording F3 asks for).

## Exact changes

**L4-1** (F4)
- Old: `Piston (pilot) is two weeks into four weeks of maternity leave.`
- New: `Piston (pilot) is two weeks into her maternity leave.`

**L4-2** (F1, F2, F3)
- Old: `MAT, NPM and ADL are out of reach, like overseas leave (1). MRL and SPL may still stand a SPARE, like local leave and paternity leave (2). Someone weeks into maternity or adoption leave is caring for a new child and will not be called in.`
- New: `MAT, NPM and ADL cannot stand a SPARE, as overseas leave cannot (1). MRL and SPL still may, as local leave and paternity leave do (2). Maternity and adoption leave run for weeks on end, and I would not expect you to call that person in. SPL follows PL because both are a parent's leave taken in shorter blocks. If you would rather SPL went with MAT, reply "A, SPL with MAT".`

**L4-3** (F3) caption under picture A
- Old: `A: out of reach (1), may stand a SPARE (2).`
- New: `A: cannot stand a SPARE (1), still may (2). The line under MAT, NPM and ADL borrows overseas leave's words here; its own words come to you before the build.`

**L4-4** (fairness)
- Old: `The app would let Saber put Piston on a SPARE in the middle of her maternity leave without a word.`
- New: `The app would let Saber put Piston on a SPARE in the middle of her maternity leave without a word. Nothing makes him do it; the app just would not warn.`

**L5-1** (F5)
- Old: `PL (paternity leave) is open to everyone; the official leave form is the check.`
- New: `PL (paternity leave) is open to everyone. The leave itself is still applied for on the official form.`

**L5-2** (F5)
- Old: `Every kind is open to everyone (1). The official form stops a wrong kind, as it does for PL today.`
- New: `Every kind is open to everyone (1). I am assuming the official form turns down a kind a person cannot take, as it would for PL today. If it does not, say so.`

**L5-3** (F5) the "Look at now" line
- Old: `Recommend <b>A</b>: everyone, the official form is the check.`
- New: `Recommend <b>A</b>: everyone, as PL is today.`

**L5-4** (F6)
- Old: `MAT and NPM only for women, PL only for men. A man sees MAT and NPM greyed (1).`
- New: `MAT and NPM only for women, PL only for men; you would name any other kind to limit. A man sees MAT and NPM greyed (1).`

**L5-5** (F7)
- Old: `A new personal fact kept on everyone and carried into the database. A person not yet set, or set wrong, is stopped from taking a real leave.`
- New: `A new personal fact kept on everyone and carried into the database. A person set wrong is stopped from taking a real leave until an admin corrects it, and until everyone is set the check does nothing for those left blank.`

**L6-1** (F9)
- Old: `anyone opening the grid in March sees Piston's four weeks of maternity leave, Mon 2 – Sun 29 Mar, with Ranger's CCL, PL and CL in the row below.`
- New: `every time anyone opens the grid in March they see Piston's maternity leave, drawn here as four weeks, Mon 2 – Sun 29 Mar, with Ranger's CCL, PL and CL in the row below.`

**L6-2** (F8)
- Old: `CCL, FCL, PL, CL and EL share one blue, "Other leave" in the Legend; the letters tell them apart (1).`
- New: `CCL, FCL, PL, CL and EL share one blue, the colour you called purple, "Other leave" in the Legend. The letters tell them apart (1).`

**L6-3** (F9)
- Old: `MRL, MAT, NPM, SPL and ADL take a deeper blue of their own (1), with a Legend line of its own.`
- New: `MRL, MAT, NPM, SPL and ADL take a deeper blue of their own (1), with a Legend line of its own. A long absence then stands out at a glance. It could also be only the weeks-long kinds; say which.`

**L6-4** (F9)
- Old: `One more colour to tell apart on a phone, never pink, and kept apart from the course purple and the overseas-duty grey.`
- New: `One more colour to tell apart on a phone. It cannot be pink and has to stay clear of the course purple and the overseas-duty grey, so there is little room left for it.`

**L7-1** (F10)
- Old: `Piston (pilot) takes adoption leave. Ranger (member) opens the Leave War grid and reads the code in Piston's row; the schedule's Unavailable list shows it too.`
- New: `Piston (pilot) takes maternity leave. Ranger (member) opens the Leave War grid and reads MAT in Piston's row, and the schedule's Unavailable list shows it too. It happens every time anyone looks at a day she is away. Adoption or no-pay maternity leave is something a person may want kept quiet.`

**L7-2** (F11, F12)
- Old: `Leave it as built: everyone sees the code (1), as with CL and PL today. One rule for every kind of leave.`
- New: `Leave it as built: everyone sees the code (1), as with CL and PL today. One rule for every kind of leave, and it fits your rule that members see every change in full, a medical one included. The cost: the whole squadron can read that a person is on adoption or no-pay maternity leave.`

**L7-3** (F13)
- Old: `Every place that shows a leave (the grid, the schedule, the crew list, Approvals, the bell) has to check who is looking. Each one is a place the code could slip through.`
- New: `Every place that shows a leave (the grid, the schedule, the crew list, the Inputs calendar, the change history, the bell) has to check who is looking. Each one is a place the kind could slip through, and a four-week box with no letters still tells people something.`

## SPL note

The split in A is sound and consistent, on one ground: **SPL follows PL**. PL may stand a SPARE today, both are a parent's leave around a birth, and his L3 answer already put SPL with PL and MRL (working days) and MAT, NPM, ADL together (every day). A's line falls on the same side for all five, so the two answers tell one story. The card just never says this; change L4-2 adds it.

The case for SPL with MAT is real and he should see it: SPL can also run for weeks, and it may be the mother's own leave taken straight after maternity. Under A she would go from "cannot stand a SPARE" to "may" on the day her leave changes name, with nothing else changed. The earlier design note leaned that way (SPL closed with MAT). It is his call; the one-line reply "A, SPL with MAT" in change L4-2 lets him make it without a new card.
