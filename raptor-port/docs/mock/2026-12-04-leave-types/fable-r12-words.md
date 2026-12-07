# Round 12 — the build's words, a fresh Fable's read (8 Dec 26, D2441)

Final words: `words-r12.json` beside this file. I did not write the draft.

## What I read

- `draft-r12-words.md` and `words-r12-draft.json`, whole.
- The plan's §0, §4 and §6.
- The design guide's head, §0, §1, §1a, §1b and §9, whole.
- The full rows of D3203, D3205–D3210, D3212, D3214, D3227, D3229, D3230, D3257, D3264, D3414, D3416, D3037, D3040, D716,
  D717, D1667, D1699, D2441, D850, D836, D834. `npm run readings` (8 open, none touching these words).
- `fable-l9-words.md` and `fable-r11-words.md` whole.
- In the built copy (`D:\raptor-work\311\app\raptor-port\src`): `INPUT_META`, `canSpare`, `inputRuleText`,
  `shiftHardInput` (`engine/inputs.ts`); the three standby checks and `WCODE` (`engine/validate.ts`); `TypeLegend.tsx`;
  the Logic page's `spare` row and its neighbours (`ui/logic-html.ts`); the Legend's colour lines
  (`leavewar/ui/Chrome.tsx`); the Balances page's group heading and empty-box words (`BalancesPage.tsx`); the typed
  balance's history and Undo lines (`state/changelines.ts`, `undo/describe.ts`); the title box and the Add / Save
  button (`ui/InputWindow.tsx`); the refusal family (`ui/inputedit.tsx`, `state/timeguard.ts`); the Type list
  (`typeOptions`); the bell's rows R1, P10, P12 (`notifications-register.md`).

## What I did not do

- Nothing was run in a browser, so nothing is measured. The lines to measure on his iPhone are listed at the end.
- No cold read by a second reader (guide §1a test 9). The lines that carry a reason or an instruction still owe one:
  the commitments line, the refusal, the Logic line.
- `fable-l10-words.md` and `fable-r6-words.md` were skimmed, not read whole.
- I did not check whether plan §8 Q6 is answered; both forms of its amber line are given.
- The bell's builder code was not opened; its shape is taken from the register's rows.

## Verdict, section by section

| Section | Verdict |
|---|---|
| Q4a | Three lines true and kept. The commitments line changed (the draft's colon hid a "because"). Overseas duty's B form changed so A and B differ in one thing only. One gap found on ATT B's line, not reworded. |
| Q4b | Kept as drafted. True to the code's shape. |
| Q4c | The refusal changed: "then save" is wrong on a new input (its button reads "Add") and at the approval door. Two facts for the builder. |
| Q4d | Kept. The group's name stays "Other leave"; the draft's "More leave" would be untrue. One line to tell him. |
| Q4e | Kept: "cleared". No note, no hover. |
| Q4f | Kept in the built shape, the name then the code in brackets. One reading to tell him. One open fact for the builder. |
| Q4g | Changed: the draft's line is false for ATT B once AVALON and BB are named. One sentence added. Row name "Standing by" kept. |
| Q6 | Kept. Under B every Other leave change asks a second tap; that belongs on Q6's card. |

## Q4a — the "?" card's other groups

Checked on the code: one rule decides standby (on the island, and not medical), read for the SC SPARE, for every AVALON
and BB seat and desk with times, and for the same places with no times. HL, OML and ATT C fail it everywhere. Overseas
duty fails it everywhere. A local commitment passes it. ATT B fails it for the SC SPARE and every AVALON and BB seat,
and passes for the AVALON or BB desk only.

**Medical** — kept.
- Draft and new: `cannot be planned, and cannot stand by on SC SPARE, AVALON or BB`
- True for HL, OML and ATT C. ATT B prints its own line, as today.

**Any other local kind (Meeting)** — kept.
- Draft and new: `cannot be planned, but may still stand by on SC SPARE, AVALON or BB`

**A real commitment** — changed.
- Today: `cannot be planned, but may still stand an SC SPARE; across an SC MAIN shift this is a Warning — a real commitment, not academics` (23 words)
- Draft: `cannot be planned, but may still stand by on SC SPARE, AVALON or BB. Across an SC MAIN shift it is a Warning: a real commitment, not academics`
- New: `cannot be planned, but may still stand by on SC SPARE, AVALON or BB; across an SC MAIN shift this is a Warning, because it is a real commitment, not academics` (30 words, **longer**)
- Why:
  - The second half gives the reason for the Warning, so the join is "because". The guide bars a colon where "because"
    is meant (§1b test 2); the draft only traded the dash for a colon.
  - "because it is" is added. Known to be true from the code's own note on these kinds (the man is committed elsewhere
    while the shift may launch him), and it matches the card's ATT B line, which already reads "…is a Warning, because
    it may require him to fly".
  - The semicolon and the lowercase stay. This is the group's line on a card where every line is a lowercase phrase with
    no full stop, and its nearest relative (ATT B's line, built, not reworded here) uses the same semicolon. A capital
    and a full stop in the middle would make it the one line on the card shaped as two sentences. The semicolon is a
    choice, named here as the guide asks.
  - "this" is today's word and stays; "it" could be read as the standby.
- If the builder would rather have two sentences, the form is in the JSON as `commitTwoSentences`. Mine is the first.

**Overseas duty** — his to choose (D3209 named it). B changed.
- Today: `out of reach — cannot be planned for anything, an SC SPARE included`
- A (recommended, kept): `cannot be planned, and cannot stand by on SC SPARE, AVALON or BB`
- B, draft: `out of reach: cannot be planned for anything, standby on SC SPARE, AVALON or BB included`
- B, new: `out of reach: cannot be planned, and cannot stand by on SC SPARE, AVALON or BB`
- Why: the question to him is one thing, whether "out of reach" stays for overseas duty as it went for overseas leave.
  The draft's B also kept "for anything" and turned "stand by" into the noun "standby", so A and B differed in three
  ways. Now B is A with "out of reach:" in front. A colon is right there: "out of reach" is a name for what follows.
  "for anything" is cut in both: every other line on the card says "cannot be planned" for the same fact.
- Why A is still my recommendation: with A the card has only two sentences for standby, one for "may" and one for
  "cannot", and "overseas duty" already says where he is.

**For the builder and for him to see, not reworded: ATT B's line.**
`no flying — may still stand a duty, sit a sim or take a ground slot; an SC MAIN shift is a Warning, because it may require him to fly`
- Once every other line names the three standby duties, this is the only line that is silent on them. ATT B cannot
  stand an SC SPARE or an AVALON or BB seat. The line does not say so today either, so this is an old gap, but it will
  show more.
- It is also the last line on the card with a dash.
- It is a built wording outside this job's list. If he wants it closed, a form that is true to the code:
  `no flying, and cannot stand by on SC SPARE or an AVALON or BB seat; may still stand a duty, sit a sim or take a ground slot; an SC MAIN shift is a Warning, because it may require him to fly`.
  Put to him with its picture, never changed quietly.

## Q4b — the schedule's warning for MAT, NPM and ADL on standby

Kept as drafted.
- `MAT + planned: SC AM SPARE 07:00–13:00` · `NPM + planned: …` · `ADL + planned: …`
- With a remark: `MAT + planned: SC AM SPARE 07:00–13:00. Reason: <remark>`
- The desk: `MAT + planned: AVALON DUTY 19:00–07:00`
- A row with no times (the draft left this form out; the code has it): `MAT + planned: AVALON NIGHT MAIN (no times yet)`
- On a flying line, unchanged: `On leave + planned: VL BFM (T/O 13:00)`

Why kept: the lead of this family says why he cannot be there ("Overseas", "Downchit"). For these three the reason is
the kind itself, and everyone sees the code. It is the same pattern overseas leave has today: "On leave + planned" on a
flight, "Overseas + planned" on a standby seat. I weighed "On leave + planned: SC AM SPARE 07:00–13:00 (MAT)", the
medical lines' shape. It is true, but a scheduler knows most leave may stand by, so that lead would make him hunt for
the reason at the far end of the line.

Overseas leave's line is not touched, as the plan requires.

## Q4c — Other leave on the Inputs page, the day's card and the schedule's row

**The name box's faint words** — kept, his D3416: `Which leave? (needed)`

**The refusal** — changed.
- Draft: `Blocked: Other leave needs its name. Type which leave it is, then save.`
- New: `Blocked: Other leave needs its name. Type which leave it is.`
- Why: on a new input the button reads "Add", not "Save", and the plan gives the same refusal to the approval door and
  the Leave War's bid doors, where nothing is called "save". Cut: ", then save". No fact is lost: after typing, the
  person presses the button he pressed. The shape is his family's (D2854: "Blocked: 3 items are missing a time… Type
  the missing time, then sign.").
- It is the window's own refusal, said before anything is sent, so it does not take the standard ending "Nothing was
  saved."

**The day's card and the schedule's row** — kept: `Study leave` with `Other leave` small under it (D717 as built).

**Two facts for the builder.**
1. The draft says the Type list's row shows the code and the name "Other leave". Today the Type list prints only the
   code for every kind ("LL", "CCL"). So the row reads `OTL`, as every kind does. The name shows on the "?" card, where
   every name is lowercase: `OTL other leave` (the plan's §4.2 already names it so). In More ▾ it is "Other leave".
2. Today the title box fills itself with the kind's own name when no title is typed. For Other leave it must stand
   empty with the faint words, or the box would read "OTL" as if a name were typed. And for the small kind under the
   title, the built code prints the kind's key, which here is "OTL"; "Other leave" needs the name, not the key.

## Q4d — the Leave War's Legend

Kept: `Other leave: CCL, FCL, PL, CL, EL, MRL, MAT, NPM, SPL, ADL, OTL`

The clash, settled: the group keeps its name.
- "Other leave" for this group is his ruled wording (D3212: the Legend's "Other leave" line adds the codes; D3415: the
  Balances page's "Other leave" group). A wording he has ruled stays.
- It is built in two places, the Legend and the Balances page's heading "OTHER LEAVE". A rename would have to change
  both.
- The draft's other name, "More leave", would be untrue: CCL, FCL, PL and CL are in the list and are not in the More
  menu.
- Read either way the line is true. OTL is one of the other leaves, and it wears their colour. Nobody acts wrongly on
  it.
- The order is right: the buttons' order, then the More menu's order.

One line to tell him on the card, not a choice: "Other leave" is now both this colour group's name and the name of the
kind OTL. On the Balances page the heading OTHER LEAVE stands over CCL to ADL and there is no OTL box (his D3257).
If he wants a different group name it is his to give; I found no word in the app that fits.

"How days are counted": approved (D3214, D3230), not reworded.

## Q4e — the Balances page: clearing a box

**The history line** — kept: `CCL balance 5 → cleared`. The Undo button's own line reads the same.
- "Cleared" is his card's word for it (D3206: "clearing the box stops it"), and the box is empty afterwards.
- "No longer tracked": "tracked" is on no screen of the app (searched the Leave War's screens), so the history would be
  the one place a person meets the word.
- It cannot be mistaken for a figure: a balance typed to nothing reads "5 → 0".

**No note and no hover** — agreed. The figure going is the feedback (D850), and the same figure going from his button,
Approvals and My leave is what clearing means (D3206). An empty box on a kind on trust says nothing (D3205).

**The LVE box emptied** — today's words stay ("Type a figure").

## Q4f — bell lines naming the new kinds

Kept in the built shape, title ***Your leave***.
- `Fri 11 – Mon 14 Dec · Study leave (OTL) approved · Saber`
- `Mon 4 Jan – Fri 23 Apr · MAT approved · Saber`
- `Fri 11 Dec · Study leave (OTL) bid moved to Thu 17 Dec · Saber`
- `Tue 10 Feb · LL bid changed to Study leave (OTL) · Saber`
- `Tue 10 Feb · Study leave (OTL) bid changed to LL · Saber`

The plan's §6 sentence ("Your Study leave (OTL) on … is approved.") is not used: the draft is right that the bell's
leave lines are built in the other shape, and a family speaks alike.

The shape for the name, settled: the name, then the code in brackets.
- The name is what he typed and what he calls it. D3227 puts it where the leave's name stands.
- The code stays because a tap opens the grid, where his box reads OTL, and because D3229 warned that OTL and OIL are
  easy to mix up in plain words. The name in front removes that risk; the code after it ties the line to the grid.
- Brackets that say what the word before them is are allowed by the guide.

**Reading to tell him (not asked yet):** in the bell an Other leave reads as its name with "(OTL)" after it. The other
way: the name alone, `Fri 11 – Mon 14 Dec · Study leave approved · Saber`. Shorter, but it no longer says which box on
the grid it is. Both forms are in the JSON.

**An open fact for the builder, not words:** if an admin renames a member's pending Other leave ("Study leave" to
"Exam leave"), is the member told? The register's rows cover a bid moved, deleted or changed to another kind. A rename
is none of those. If a line is wanted, its shape would be `… · Study leave (OTL) bid renamed Exam leave · Saber`, and
that is a new line to draw and put to him.

## Q4g — the Logic page's standby line

**The ATT B claim is not true once AVALON and BB are named.** Today's line speaks of the SC SPARE only, and for the SC
SPARE it is right: ATT B may not. But ATT B may still take an AVALON or BB desk (checked in both loops, with times and
without). The draft's line says ATT B "may not" stand by on AVALON or BB at all.

- Today: `A man on local leave may still stand SC SPARE. Overseas leave or duty (OL, OD) or a medical code (HL, OML, ATT C, ATT B) may not: that is a warning. A row that flies has no such allowance.` (36 words)
- Draft: `A man on leave may still stand by on SC SPARE, AVALON or BB. Overseas leave (OL), MAT, NPM, ADL, overseas duty (OD) or a medical code (HL, OML, ATT C, ATT B) may not: that is a warning. A row that flies has no such allowance.`
- New: `A man on leave may still stand by on SC SPARE, AVALON or BB. Overseas leave or duty (OL, OD), MAT, NPM, ADL or a medical code (HL, OML, ATT C, ATT B) may not: that is a warning. ATT B may still take an AVALON or BB desk. A row that flies has no such allowance.` (53 words, **longer**)
- Why:
  - Added: "ATT B may still take an AVALON or BB desk." Known from the code. "Desk" is the Logic page's own word for it.
  - "Overseas leave or duty (OL, OD)" is today's phrase, kept whole; the three new codes go in after it. The draft split
    it in two and mixed spelt names with bare codes.
  - "local" goes, rightly: in the app "local leave" is LL's own name, and the kinds that may stand by are many more.
  - "may not: that is a warning" is today's and stays.

**The row's name** — `Standing by`, kept from the draft. The line under it names the three duties, so the name need not.

**Not added, for the builder to know:** a local commitment (a meeting, a course) may stand by too. Today's line does
not say so and I added nothing; it is true in the code if he ever wants it said.

## Q6's amber line

Kept. Under A (the name stays): `…removes its remarks and Document.`, no new words. Under B:
`…removes its name, remarks and Document.`, and by D3040 its shorter forms: `…removes its name.`,
`…removes its name and remarks.`, `…removes its name and Document.`

Two facts for Q6's card:
- Under B an Other leave always has something to lose, its name, so every change of its days asks a second tap. Under A
  a change with no remark or Document stays one tap.
- Under either answer, changing an Other leave into another kind drops the name by itself (the plan's §4.7).
  **Reading to tell him:** under A the amber line does not name the name in that case, because the name box goes with
  the kind and he sees it go. The other way: the line says "removes its name" there too.

## Readings named

1. The bell shows an Other leave as its name with "(OTL)" after it (Q4f). Not asked.
2. Under Q6 A, a change of kind away from Other leave drops the name with no amber line of its own (Q6). Not asked.

`npm run readings` lists 8 open readings; none is touched by these words. Its warnings name D3227, D3210, D3208,
D3207, D3206, D3205, D3203 and D3414 as rows that speak of a reading with no open mark; that is the host's to tidy.

## For him to choose

1. **Q4a, overseas duty's line.** A (recommended): `cannot be planned, and cannot stand by on SC SPARE, AVALON or BB`.
   B: `out of reach: cannot be planned, and cannot stand by on SC SPARE, AVALON or BB`.
2. **Q6**, as already planned (A the name stays, B it goes), with the second-tap fact above on its card.

Told to him, not asked: the Legend's group and the kind OTL share the name "Other leave" (Q4d); the two readings above;
ATT B's silent line on the "?" card (Q4a), with its picture if he wants it closed.

## To measure on his iPhone (about 402px, Apple's wider letters)

- Q4a: the commitments group's line, the longest on the card (how many lines it takes, and where it breaks); B's
  "out of reach" line if he picks it.
- Q4c: the refusal in the grey note; a 40-letter name in the title box beside its pencil, on the day's card and on the
  schedule's Unavailable row with "Other leave" under it.
- Q4d: the Legend's line with eleven codes beside its box. It will wrap; see that it breaks after a comma and never
  inside a code.
- Q4f: the bell line with the longest name, `Fri 11 – Mon 14 Dec · Professional development study leave (OTL) approved · Saber`,
  and the long MAT range.
- Q4b needs none: each new line is shorter than overseas leave's.
- Q4g is prose on the Logic page and wraps freely.
