# Round 6 — cards L11 and L12, a fresh Fable's read (4 Dec 26, D2441)

Read: `draft-r6-words.md`; the five pictures (r6-p-L11-A, -B, r6-p-L12-A, -B, r5-p-L9-named); `questions.html` whole;
`draw-round6.mjs`; `fable-l9-words.md`, `fable-l10-words.md`; the full rows D3227, D3214, D3212, D3210, D3207, D716,
D1370, and D3200, D3205, D3211 beside them; `INPUT_META`, `canSpare` (`engine/inputs.ts`); `COMMIT_CODE`, `warCounts`
(`leavewar/absences.ts`); the `wide` / `w4` classes (`MatrixRows.tsx`, `matrix.css`); the head of `charge.ts`;
`isNonWorkingDay` (`eventdefs.ts`); `daysTaken` (`leaveyear.ts`); the demo holidays (`leavewar/engine/seed.ts`).

Not done: nothing run in a browser; `design-practices.md` was not opened this time (I worked from the rule file's
short form of §1, §1a, §1b and the two earlier reads' voice) — the host should count that part of the brief as not
done; no cold read by a second reader.

## Verdict

- **L11 is unfair to B as drafted, and has one false sentence.** "Three letters, like every other leave code" is
  wrong: LL, OL, PL, EL and CL are two. And A's cost leaves out that OTL is itself one letter from OTH (D3227's own
  row says "one letter from OTH and OIL"); only B is charged with being near OTH. Both are near OTH. Fixed below.
- **L11's "When" states a guess as fact** ("rarely"), the same slip the L9 read caught, and it has no worked example
  with a person in it.
- **L12 is true** (2 days and 4 days are right; no demo holiday on those dates). Its costs are abstract; each should
  give the number he would see. It does not say where the count shows or who reads it.
- **Each card hides a third choice.** L11: a code near neither OIL nor OTH. L12: the person filing says how it
  counts. Both named below with their cost; neither added to the cards. L12's is the serious one.
- The pictures match the words. Three small picture points below.

## Facts checked on the code

Right:
- Every leave code is 2 or 3 letters: LL, OL, OIL, CCL, PL, FCL, EL, CL (`INPUT_META`). OTL and OTHL are both free.
- Four-letter grid codes exist and print a step smaller: ATCH, PERS, APPT (and the medical ATTB, ATTC) — 7.5 against
  8.5 for three letters. Note a three-letter code is already a step smaller than a two-letter one, so OTHL is two
  steps under LL.
- OTH is the grid's code for an Other commitment, outlined white, and that look is built.
- An Other commitment is not counted as leave: Days taken has no column for it. But under Unavailable it does count
  the person out on the grid's manning rows. "Does not count as leave" is true; "is not leave" is plainer.
- Working days: weekends and public holidays free, an Off day counted. One rule, read by the charging.
- Fri 11 – Mon 14 Dec 2026 are Fri, Sat, Sun, Mon. The demo's holidays are 1 Jan, 17–18 Feb, 9 Aug and 25 Dec: none
  on those four days. The draft's "assumed" can now read "checked". So 2 and 4 are right.
- The typed name shows when the grid's box is opened, on the day's card, in the approval line and on the schedule's
  Unavailable list (D3227). The code shows in the grid's box, the Legend and the lit More button (the L9 picture).

Wrong or loose in the draft:
1. "Three letters, like every other leave code." False: five of the eight are two letters.
2. A's cost names OIL and OL but not OTH. OTL is one letter from OTH too.
3. "A word list or an export." I found no export of the Leave War and no "word list". The places a code is read as
   plain words with no colour are the change history and the bell (D3211 names both). Use those.
4. "Other leave blue." He calls this colour purple (D3212: "the blue he calls purple"). Name it by its neighbours.
5. "Rarely" — a guess, not measured.
6. "Harder to read on a phone" for OTHL: fair, but it is the same size ATCH already prints at; say that, so the cost
   is not overstated.

## Card L11 (old is the draft, new is exact)

**Look at now**
- Old: `Other leave's short code on the grid: OTL or OTHL? Recommended: A, OTL.`
- New: `L11` What short code does Other leave show on the grid? Recommend **A**: OTL.

**When**
- Old: `every time Other leave is filed — rarely, for a leave the app has no kind for (study leave, say). The code is what the grid's small box shows for every day of it; the typed name shows when the box is opened, on the day's card, in the approval line and on the Unavailable list.`
- New: `Cinch (member) is on study leave on Tue 8 and Wed 9 Dec, filed as Other leave. Anyone looking at the Leave War grid reads its code in his two boxes. The name he typed, "Study leave", shows once a box is opened. I don't know how often Other leave will be filed. My guess: rarely.`
- Why: a person and dates, as his card shape asks, and they are the ones the picture draws (Cinch's two marked boxes).
  The guess said as a guess. The dash gone. The four places the name shows cut to the one he needs here.

**Today**
- Old: `nothing; last round's drawing used OTL.` Caption: `Last round's drawing: the leave button lit OTL, the name typed below.`
- New: `Not built. Last round's drawing used OTL.` Caption: `Last round's drawing: the More button reads OTL, the name typed under it (2).`
- Why: the picture's mark is a "2" with no "1"; the caption has to own it. The lit button is the More button.

**A — OTL (recommended)**
- Old: `Three letters, like every other leave code. In the grid's small box it reads as easily as CCL or MRL (1).`
- New: `Three letters, as OIL, CCL and MRL are. In the grid's box it prints at their size (1).`
- Why: fact 1.
- Cost, old: `it is one letter from OIL and OL. On the grid, colour tells them apart: OIL is green, OL orange, Other leave blue. Where a code is printed without its colour, a word list or an export, OTL and OIL are easier to mix up.`
- Cost, new: `It is one letter from OIL, from OL and from OTH, the code of an Other commitment. On the grid their looks tell them apart: OIL is green, OL orange, OTH an outline, Other leave the colour CCL wears. In the change history and the bell a code is plain words, and there OTL and OIL are easier to mix up.`
- Caption: keep `A on an iPhone: OTL (1) beside OIL, OL and an Other commitment (OTH).` and add `Mon 7 – Fri 11 Dec.` (the
  crop shows no dates).

**B — OTHL**
- Old: `Four letters: "OTH" as the app already writes "Other", then L for leave. Hard to mix up with OIL.`
- New: `Four letters: OTH, as the app already writes "Other", then L for leave. Hard to mix up with OIL or OL.`
- Cost, old: `four letters print a step smaller in the grid's box, as ATCH does, so it is harder to read on a phone (1). It is also one letter from OTH, the code of an Other commitment, which means something different: OTH does not count as leave.`
- Cost, new: `Four letters print a step smaller in the grid's box, the size ATCH prints at today (1). And it is OTH with one letter added, so it sits closer still to an Other commitment, which is not leave.`
- Why: with OTH now in A's cost, B's reads as a matter of degree, which is the truth. "Harder to read" is his to
  judge from the picture; the words give him the yardstick (ATCH).
- Caption: keep.

Said back in three lines: "Other leave needs a grid code. OTL: normal size, but near OIL in plain words. OTHL: clear
of OIL, smaller, nearer OTH." It passes.

**Is two choices honest?** Not quite. Both codes start "OT" and both sit one letter from OTH. The plain third choice
is a code near neither OIL nor OTH — one that does not begin with O. I do not propose letters; that is his or the
host's. Its cost: it would not read as "Other" at a glance, and it is one more code for people to learn. A cheap way
to be honest without a third box: one line under the boxes, `Or name another code.` The host decides.

## Card L12 (old is the draft, new is exact)

**Look at now**
- Old: `How Other leave counts its days: working days or every day? Recommended: A, working days.`
- New: `L12` Does Other leave count weekends and public holidays? Recommend **A**: no, working days only.
- Why: L10's own question in his words ("which leave counts weekends and holidays").

**When**
- Old: `once Other leave is filed, the app counts its days for the person's days taken. Example: Ranger takes study leave from Fri 11 to Mon 14 Dec.`
- New: `Ranger (member) takes study leave from Fri 11 to Mon 14 Dec, filed as Other leave. The app counts its days, and that count is what an admin reads as his days taken.`
- Why: role in brackets as on the other cards; who reads the figure (D3200: "the admin sees how many days each
  person has taken").

**Today**
- Old: `nothing; it joins one group in the Legend's "How days are counted", which you approved last round (L10).`
- New: `Not built. Whichever you pick, Other leave joins that group in the Legend's "How days are counted", which you approved last round (L10).`

**A — working days (recommended)**
- Old: `Weekends and public holidays are not counted, as for LL and most leave. Ranger's study leave counts 2 days: Friday and Monday. OTL goes in the Legend's first group (1).`
- New: `Weekends and public holidays are not counted, as for LL and most leave. Ranger's study leave counts 2 days, Friday and Monday. OTL joins the Legend's first group (1).`
- Cost, old: `if a leave of this kind really counts every day, its weekends are not counted.`
- Cost, new: `A leave that officially counts every day would show too few: Ranger's 2 where it should be 4.`

**B — every day**
- Old: `Weekends and public holidays are counted too, as for EL and MAT. Ranger's study leave counts 4 days. OTL goes in the second group (1).`
- New: `Weekends and public holidays are counted too, as you ruled for EL, MAT, NPM and ADL. Ranger's study leave counts 4 days. OTL joins the second group (1).`
- Why: EL counting every day is his ruling (D3207), not yet the built app; "as for EL" reads as today's fact.
- Cost, old: `most leave counts working days, so a leave that does would be over-counted.`
- Cost, new: `Most leave counts working days. One that does would show too many: Ranger's 4 where it should be 2.`

**Note under the card:** keep, as `Drawn with OTL. Whichever code you pick in L11 takes its place.`

**Captions:** keep both.

Said back in three lines: "Other leave must count days one way. A: working days, wrong for a leave that counts every
day. B: every day, wrong for the rest." It passes — and it shows the gap below.

**Is two choices honest?** No. Both costs say the same thing: one rule will be wrong for some leave, because "Other
leave" is by design the kinds nobody planned for, and his own ten kinds split six to four. The obvious third choice:
**the person filing says how it counts** — a tick in the bid window beside the name, "Count weekends and public
holidays". Its cost, for the host to weigh:
- one more control in the bid window, for a leave filed rarely, and one more thing a member can get wrong;
- the member sets his own count (the leave is on trust already, and an admin can change it);
- one code on the grid would then count two ways, so the box cannot tell anyone which, and the Legend's section he
  just approved cannot put OTL in either group — it needs a third line;
- a bigger build: how a kind counts was to be one setting per kind (the agent's reading in D3207's row); this makes
  it a setting per leave filed.
A middle form with the same honesty and less cost: A stands as the rule, and an admin can switch one filed leave to
"every day". Either way the card as drafted should at least say in A's cost that the fix for a wrong count is an
admin's hand, or that there is none.

## Pictures

- L11 A and B: three boxes are marked but one "1". Fine; the caption's "(1)" covers it. No dates show in the crop, so
  the caption carries the week (above).
- L11 draws only whole-day boxes. A half-day box prints smaller again for every code of three or more letters. OTHL in
  a half box was not drawn and I did not measure it.
- The More button reading "OTHL ▾" in the bid window was not drawn. It probably fits; not checked.

## The page

- Heading `New leave kinds: round 6`: right. The sub-line under it still lists only the five new kinds; fine.
- "Answered" line: add L9 and L10 without the highlight, as the draft says. The reply line returns as
  `L11 A · L12 A` by itself once the cards carry their radio buttons.
- The "Look at now" paragraph ("Nothing to answer now. Next round…") must go when the two cards are added.

## Readings these cards would settle without asking

- That Other leave's count is only ever a Days taken figure. Whether an admin may type a balance for Other leave, as
  he may for any kind on trust (D3200, L2 A), is not asked. Mixed kinds under one balance would mean little; the
  host may want to say "no balance" as its reading when recording the answer.
- That the pilots' 15-day run is broken by Other leave, as by every kind but LL and OL. True of the code's rule; not
  on the card and need not be.

## Could not check

- Where the count would show: Days taken has fixed columns today and none for Other leave. No picture shows Ranger's
  "2" or "4". The card rests on words alone for the one number he judges by.
- What prints beside the typed name where "the kind small beside it" stands (D3227): the code or the words "Other
  leave". If it is the words, A's cost about plain-word places is smaller than stated.
- Whether OTHL stays readable on his iPhone's wider letters. The picture is Windows-drawn at iPhone size.
- How often Other leave will be filed.

## Choice C (second read)

Read: `r6-middle.html` (C's three paragraphs and caption, the tick's label, "Or name another code."), `img/r6-p-L12-C.png`.
Nothing run in a browser.

**Verdict:** C's facts and cost match my notes. Three changes, one knock-on outside C, two things not drawn.

**C, first paragraph**
- Old: `The person filing says. Under the name box, one tick: "Count weekends and public holidays" (1). Left unticked, it counts working days; ticked, every day. Ranger's study leave counts 2 or 4, as ticked.`
- New: `The person filing decides, leave by leave. Under the name box, one tick: "Count weekends and public holidays" (1). Unticked, it counts working days. Ticked, every day. Ranger's study leave counts 2 unticked, 4 ticked.`
- Why: "says" alone does not say what; two short sentences for the semicolon; each number tied to its state.

**C, cost**
- Old: `One more thing to fill in, and to get wrong, for a leave filed rarely. One code would count two ways, so the grid's box can't tell anyone which, and the Legend needs a third line for OTL instead of a place in a group. A bigger build: how a leave counts becomes a choice on each leave filed, not one rule for the kind.`
- New: `One more thing to fill in, and to get wrong. The person on leave sets his own count. One code would count two ways, so the grid's box can't tell anyone which, and the Legend needs a third line for OTL instead of a place in a group. A bigger build: how a leave counts becomes a choice on each leave filed, not one rule for the kind.`
- Why: "for a leave filed rarely" is the guess stated as fact again (the When line already gives it as a guess). The
  missing cost from my notes is that the member sets his own count; it is the one he would weigh most.

**C, caption**
- Old: `C on an iPhone: the tick under the name (1).`
- New: `C on an iPhone: the tick under the name (1). Drawn on Saber's one-day leave.`
- Why: the words' example is Ranger, Fri 11 – Mon 14 Dec; the picture is Saber, Wed 9 Dec. Unsaid, it reads as a
  mismatch.

**The tick's label (app words):** `Count weekends and public holidays` — keep. It starts with its verb and uses the
Legend's own words. It fits one line in the picture; not measured on his iPhone's wider letters.

**"Or name another code."** — keep as it is.

**Knock-on, outside C's words:** the card's Today line, `Whichever you pick, Other leave joins that group in the
Legend…`, is no longer true with C on the card. New: `Not built. Under A or B, Other leave joins that group in the
Legend's "How days are counted", which you approved last round (L10).`

**Not drawn, for the host:** (1) the Legend's third line under C — its words are app words nobody has written;
(2) where anyone later reads which way a filed leave was ticked. Also unsaid: the same tick would be needed in the
input window on the Inputs page, the other place Other leave is filed (D3227); and whether an admin may change a
member's tick is not decided — if C is picked that is the next question, not a reading to take.
