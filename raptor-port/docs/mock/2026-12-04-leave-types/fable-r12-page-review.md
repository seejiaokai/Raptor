# Round 12 — the questions page, a fresh Fable's review (8 Dec 26)

I did not write the page, its words or its pictures. Nothing was edited; this file is the only one written.

## What I read

- `questions.html`, whole (cards Q4a, Q4b, Q4c, Q4d, Q4f, Q4g, Q4h, Q6, Q9, Q11, and Q4e shown).
- Every picture the page names, opened one by one: all 37 `img/r12-*.png` files in its `<img>` tags, each against its
  caption, its alt text and the card's words.
- `words-r12.json`, `fable-r12-words.md`, `draft-r12-words.md`, `captions-r12a.md`, `-r12b.md`, `-r12c.md`, whole.
- The plan §0, §4, §6, §8.
- The full rows of D2439, D2920, D3121, D3263, D2164, D3037, D3040, D3203, D3205–D3210, D3212, D3214, D3227, D3229,
  D3230, D3257, D3264, D3414–D3417, D716, D717, D1667 (the first 1,500–2,500 letters of each, which hold the ruling).
- In the built copy (`D:\raptor-work\311\app\raptor-port\src`): `canSpare`, `canWork`, `inputRuleText`, the `work`
  flags of `INPUT_META` (`engine/inputs.ts`); the three standby checks and the no-times loop, `WCODE`
  (`engine/validate.ts`); the Logic page's `spare` row (`ui/logic-html.ts`); the head of `leavewar/engine/charge.ts` and
  its one-charge-per-half note; the Add / Save button (`ui/InputWindow.tsx`); the closed day's pending note
  (`leavewar/ui/ClosedNoteSheet.tsx`); the typed balance's history line (`state/changelines.ts`); the empty-box words
  (`BalancesPage.tsx`).

## What I did not do

- The design guide (`design-practices.md`) was not read: only its headings, and a search for a rule on pronouns (none).
  The earlier Fable read §1, §1a, §1b and §9 for the words; I judged the page, not the app's wording, against D2164.
- D1222, D853, D1237, D2140, D541, D850 were taken from their lines on the general rulings page, not their full rows.
- Nothing was run: the page was not opened in a browser, on a phone or a desktop. Wraps on the page itself, the zoom
  and the reply line were read in the code only.
- The bell's built shape (Q4g's "Today") was taken from the earlier Fable's read of the register, not checked again.
- That a 1-hour EL counts 0.5 (Q9) is the plan's statement; I did not trace it through the day view's code.
- One r12 picture is on disk and not on the page, `r12-p-Q4e-A0.png` (the iPhone "before" of Q4f); it was not opened.

## What holds (checked, no finding)

- Every quoted app wording on the page matches `words-r12.json` letter for letter, where the JSON has a key.
- Every picture carries the right tag (Will build / Not built / Today, Before, The day); every marked number sits on
  the thing its caption names; no mark covers the words it points at, bar finding 14.
- Q4a's marks 1 to 4 match the card's list (Medical, Duty & other commitments, Meeting, overseas duty).
- True in the code: one standby rule read for SC SPARE and every AVALON and BB seat and desk; ATT B fails it on a seat
  and passes on a desk; only ATT B prints the "no flying" sentence; overseas leave reads "Overseas + planned" on a
  standby seat and "On leave + planned" on a flight; an emptied balance box is refused today; "CCL balance 3 → 5" is
  today's shape; a shared half is charged once, to the leave covering more of it; a member's pending bid on a closed
  day keeps its remarks box, Document and Delete.
- Every date's weekday is right (Tue 14 Jul 26, Fri 11, Sat 12, Mon 14, Wed 16, Thu 17 Dec 26, Thu 29 Jan 26, Mon 19
  Jan 26, Mon 4 Jan and Fri 23 Apr 27, Tue 10 Feb 26).
- Every card has its number in sight, a "When", a recommended build and one box a choice.

## Findings

### Must fix

**1. Q9 — "Today" says something that is not true today.**
The card's Today line ends "so the EL would count nothing, though alone it counts half a day." Today an EL on a
Saturday counts nothing even alone: weekends are free for every kind until his 4 Dec rule is built. He would read that
the app already counts a weekend EL, and that the fault is live now.
Fix, the Today line word for word:
"**Today:** when two leaves share a half day, the app counts that half once, for the leave covering more of it: here
the CCL. Today no leave counts a Saturday, so nothing shows. Once EL counts every day (your 4 Dec rule, not built
yet), this rule would still give the morning to the CCL, which costs nothing on a Saturday. The EL would count
nothing, though alone it would count half a day."

**2. Q4d — choice B's cost is unfair, and leaves out his own ruling.**
B's cost says "the Leave War's own doors would still need words to refuse an empty name." On the Leave War he already
ruled the opposite pattern (7 Dec): the "Place" button cannot be pressed while the name box is empty, with no note. So
B is the Leave War's way, and A is a second way of saying the same thing. The card hides that, and "doors" is the
plan's word, not his.
Fix, B's two lines word for word:
"No note: Save can't be pressed until a name is typed."
"The same as the Leave War's Place button, which can't be pressed while the name box is empty (your answer of 7 Dec).
But a Save that can't be pressed does not say why."
And add to A's cost: "The Inputs page would say it in words where the Leave War says it by a button that can't be
pressed."

**3. Q4d — "greyed" (twice) is a word he asked not to be given.**
His 17 Nov correction named "greyed" as jargon; a button that cannot be pressed is to be described so. Fixed by
finding 2's words. Check the look-at-now line too (it is clean).

**4. Q4d — the card reads as two decisions, and A's line names a thing that is not at stake.**
The heading is "the empty title box, and saving with no name"; A is "An empty box saying 'Which leave? (needed)' (2),
and a 'Blocked:' note…". The empty box's words are already ruled (7 Dec) and are the same under B. Only the note is
asked.
Fix: heading and look-at-now line "Other leave on the Inputs page: saving with no name". A's line: "A 'Blocked:' note
if it is saved without a name (3)." Add to the build paragraph, after (2): "These words are yours of 7 Dec and stay
under either choice."

**5. Q4d — "When" and the picture disagree with the app: a new input's button reads "Add", not "Save".**
The When says Ranger "files an Other leave … and presses Save". In the app a new input's button is "Add"; "Save" and
"Delete" show only on an input that already exists, which is what picture A1 shows (Save, Delete, a remark already
there). The earlier Fable cut ", then save" from the note for this very reason.
Fix, the When word for word: "**When:** a few times a year. Ranger opens his leave of Tue 14 Jul on the Inputs page,
changes its Type to Other leave and presses Save before typing which leave it is. A new Other leave is the same, its
button reading Add."

**6. Q4d — the build paragraph's numbers (1), (2), (3) point at a picture four pictures further down.**
The paragraph says "Type reads OTL (1) … (2) … (3)". The first picture under it is A2, whose (1) is the typed name,
then A3 and A4, each with its own (1). A1, the picture the numbers belong to, is last, inside A's box. He will match
(1) to the wrong picture.
Fix: put A1 first, straight under the build paragraph, then A2, A3, A4 in that order. A's box then reads "Pictures A1
to A4 above" (or keeps a second copy of A1). No redraw.

**7. Q4g — the picture puts Echo's maternity line on Ranger's bell.**
The When says Saber approves "Ranger's Study leave … and Echo's maternity leave". The picture is one bell with both
lines, each headed "Your leave", and the alt text calls it "Ranger's bell". It reads as Ranger on maternity leave.
Fix, cheapest: caption "A, iPhone: Other leave (1), maternity leave (2). Two people's lines drawn on one bell to show
them together; in the app (2) is on Echo's bell." Alt text: drop "Ranger's". Better: redraw as two small bells.

**8. Q4g — A's cost gives "(OTL)" a benefit that belongs to the name, and that B has too.**
"'(OTL)' ties it to the box on the grid, and keeps OTL apart from OIL, which is one letter away." It is the name in
front that stops OTL being read as OIL; under B there is no OTL on the line at all, so B is at least as safe.
Fix, A's cost word for word: "The name says what it is; '(OTL)' ties it to the box on the grid. With the name in
front, OTL is not mistaken for OIL."

**9. Q4c — "a man on MAT" for maternity leave.**
The heading and the look-at-now line read "The schedule's warning for a man on MAT, NPM or ADL planned on standby".
Fix both: "The schedule's warning for someone on MAT, NPM or ADL planned on standby".

**10. Q6 — the after pictures still read "Ranger · 14 Dec → 16 Dec" at the top, and nothing says why.**
The card says the leave is shortened to Mon 14 and Tue 15; the calendar and "till 15 Dec" agree; the window's heading
does not. The picture notes know why (the heading shows the saved dates until Save is pressed); the page does not say.
Fix: add to the caption of A's phone picture and of B's: "The heading still shows the saved dates until Save is
pressed, as today." Or redraw the three with the heading "14 Dec → 15 Dec".

### Could fix

**11. Q4b — the ATT B line is on the page and in a picture, but not in `words-r12.json`.**
The page's words match the earlier Fable's note and the picture. Add a key (`q4a.attb`) so the builder has one source.

**12. Q4a — the Duty & other commitments line (2) changed more than the card says.**
The card says each line names the three duties "in the words you approved for leave". Line (2) also turns "— a real
commitment, not academics" into ", because it is a real commitment, not academics". The picture shows it; the words do
not. Add: "Line (2) also loses its dash: '…this is a Warning, because it is a real commitment, not academics'."

**13. Q4a — choice A's box has no picture of its own line, B's has.**
He compares B's close crop with a whole card. A crop of A's overseas duty line, the same size as B's, inside A's box
would let him compare like with like (a redraw of one crop). Also say under the A pictures: "ATT B's line is drawn as
built; Q4b changes it."

**14. Q4a — mark 4's box cuts through the bottom of "overseas duty".**
On both the iPhone and the desktop picture the dashed box's top edge runs through the words above it. Redraw the box
4px lower, or leave.

**15. Q4c — the Today line quotes a flight line the picture does not show.**
Text: "On leave + planned: VL BFM (T/O 13:00)". Picture: "Gambit — On leave + planned: VL ACM (T/O 10:35)". Use the
picture's line in the text.

**16. Q4c — no picture of today's fact, and A's cost leaves out one thing.**
Today's "Overseas + planned" line is not drawn because the demo week has none (the picture notes say so). Say it on
the card in one line, so its absence is not read as a miss. And add to A's cost: "Overseas leave's line leads with a
word, 'Overseas'; these three would lead with a code." That is the one way A is less regular than B.

**17. Q4f — the reading about the small "1" is stated inside the recommended build, with no way to say no.**
"(my reading)" appears here and in Q6. Say whose: "(the agent's reading, not your ruling: say if the tag should go
when the box is cleared)". In Q6: "(the agent's reading: say if the amber line should name the name there too)".

**18. Q4g — "fits on one line on the iPhone" is not what the picture shows.**
The bell line is two rows by design (the dates beside "Your leave", then "MAT approved · Saber"). Say "does not wrap
on the iPhone". The Today paragraph also holds a will-build fact and mark (2), whose picture is in A's box: move
"The new kinds keep this shape… (2)" into the build paragraph. A small picture of today's "LL approved" line above
the boxes would give the card its today picture.

**19. Q4g — "the longest name" in the alt text.**
"Professional development study leave" is 36 letters; the limit is 40. Say "a 36-letter name (the limit is 40)". And
"Its kin read the same" is an odd word: "The other lines of the same family read the same".

**20. Q6 — "name" on the card, "TITLE" in the picture.**
The Inputs window labels the box TITLE; the card says "name" throughout, Q4d says "title box". Say once in Q6's build
paragraph: "The name (the Title box on the Inputs page) stays (1)". Also say where else the answer applies: "The same
wherever a leave's days change: on the Leave War's grid and in its day window."

**21. Q11 — three small things.**
The Today line puts (1) after "or delete it"; the mark is on the remarks box: move (1) to after "its remarks". "Saved
as he leaves it" can be read two ways: "saved when he leaves the box, as the remarks are (the agent's reading)". A's
caption: add "drawn as an Other leave, with a remark", since today's picture is an LL with none.

**22. Q9 — "Still one charge per half."**
Plainer: "Each half day is still counted once."

**23. Q4b — "every line says whether that person can stand by" overclaims.**
Upchit's and SANS Availability's lines do not. "Every absence's line says whether that person can stand by."

**24. Q4e — two small things.**
In the first two Legend pictures the heading above is cut at the top edge ("THE COLOUR: WHAT KIND"); crop lower or
redraw. And the shared name is told, not asked, with no way out: add "Say if you want another name for the colour."

**25. Pronouns and "a man".**
Q11's heading and look-at-now line say "his pending Other leave" for any member: "their own pending Other leave".
The Logic line to be built (Q4h) opens "A man on leave may still stand by" and then lists MAT; it is today's phrase
and the page's own style, so it is his to keep, but worth one line on the card: "'A man on leave' is today's wording,
kept."

**26. The examples overlap.**
Ranger has a Study leave Fri 11 to Mon 14 Dec (Q4g), another Mon 14 to Wed 16 Dec (Q6), and a CCL and an EL on Sat 12
Dec (Q9), inside the first. No card is wrong by it; moving Q9 to another Saturday would stop a careful reader asking.

**27. Every choice opens already ticked A.**
The reply line reads "Q4a A · Q4b A · …" before he has read a card, so a copied reply cannot tell "chose A" from
"did not look". Open with none ticked (the line already shows "?" for an unanswered card), or keep if earlier rounds
did the same and he is used to it.

**28. Q4d — one kind, three ways of naming it.**
The Type box reads "OTL", the day's card and the schedule's row read "OTHER LEAVE" small, the bell reads "(OTL)".
Each is as the plan has it. One line on the card would save the question: "Small beside the name it reads 'Other
leave', not the code, as a titled duty shows its kind's name."

## Verdict

The page is sound in its facts about the code and the rulings, its pictures show what its cards say, and its words
match the adjusted words. It is not ready as it stands: ten things must change first. Three would mislead him on a
decision (1, Q9's "Today"; 2, Q4d's unfair cost that hides his own 7 Dec answer; 8, Q4g's cost). Four would make him
trip on a picture (5, 6, 7, 10). Three are wording he has ruled against or that is wrong on its face (3, 4, 9). All
ten are word or order changes; only finding 7 is better with a redraw. The eighteen "could fix" items are polish.
