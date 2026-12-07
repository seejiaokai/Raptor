# Round 12 — the build's words (plan §6), Opus's draft for a fresh Fable to adjust (chat 315, 8 Dec 26)

Every line below is new or changed app wording for the new leave kinds ([LW-LEAVE-KINDS]). Opus drafts, a different
fresh Fable adjusts (D2441); the adjusted words go to `words-r12.json` and are drawn on the real app, then put to him as
cards Q4a–Q4g on the questions page. Where a line rests on a reading, it is named.

Today's words were read on `main` (45a3f6246) in the drawing copy — quoted exactly.

## Q4a — the "?" card beside an input's Type: the other groups (§6.1)

Approved already, not to be reworded: the Leave group's two block lines (D3209, Fable's `fable-l9-words.md`):
- `cannot be planned, but may still stand by on SC SPARE, AVALON or BB`
- `cannot be planned, and cannot stand by on SC SPARE, AVALON or BB`

The same source (`inputRuleText`, `engine/inputs.ts`) writes the other groups' lines. Today:
- medical (not ATT B): `cannot be planned, and cannot stand an SC SPARE`
- a commitment that is a real commitment (`shiftHardInput`): `cannot be planned, but may still stand an SC SPARE; across an SC MAIN shift this is a Warning — a real commitment, not academics`
- any other local kind: `cannot be planned, but may still stand an SC SPARE`
- overseas duty (OD, not local): `out of reach — cannot be planned for anything, an SC SPARE included`
- ATT B and courses (`work`): `no flying — may still stand a duty, sit a sim or take a ground slot; an SC MAIN shift is a Warning, because it may require him to fly` — names no standby kind; left alone.

Draft:
- medical: `cannot be planned, and cannot stand by on SC SPARE, AVALON or BB` (block 2's line word for word)
- real commitment: `cannot be planned, but may still stand by on SC SPARE, AVALON or BB. Across an SC MAIN shift it is a Warning: a real commitment, not academics`
- any other local kind: `cannot be planned, but may still stand by on SC SPARE, AVALON or BB` (block 1's line)
- overseas duty — **his to choose (D3209 named it):** A (recommended) `cannot be planned, and cannot stand by on SC SPARE, AVALON or BB` — "out of reach" goes, as it went for overseas leave; B `out of reach: cannot be planned for anything, standby on SC SPARE, AVALON or BB included`.
- Note for Fable: the real-commitment line had a dash joining two thoughts (§1b); the draft makes it two sentences. Check it fits the card's style (every line a lowercase phrase with no full stop).

## Q4b — the schedule's warning for MAT, NPM, ADL on standby (§6.2, plan §4.8)

Today, overseas leave on a standby seat: `Overseas + planned: SC AM SPARE 07:00–13:00` (and `… Reason: <remark>` after it).
Overseas leave's line stays letter for letter (§4.8: a hidden warning is remembered by its words).

Draft: the lead names the kind — `MAT + planned: SC AM SPARE 07:00–13:00` · `NPM + planned: …` · `ADL + planned: …`;
on an AVALON or BB row `MAT + planned: AVALON DUTY 19:00–07:00`; with a remark `… Reason: <remark>` as today.
On a flying line the new kinds read as every leave does: `On leave + planned: VL BFM (T/O 13:00)` — unchanged.

## Q4c — Other leave on the Inputs page, the day's card and the schedule's row (§6.3, §6.8)

- The Type list's row: `OTL` led as every kind is, its name `Other leave` (plan §4.2).
- The title box, empty: `Which leave? (needed)` — the war's name box's words (D3416 keeps them); today the box shows the kind's name as its placeholder.
- Saved with no name — a refusal (the design page's look: the grey note, "Blocked:" bold — D1667): `Blocked: Other leave needs its name. Type which leave it is, then save.`
- The day's card and the schedule's Unavailable row: the name as the title, the kind small beside or under it as D717 builds for a titled commitment: `Study leave` · `Other leave`. Not new words — drawn so he sees them.

## Q4d — the Leave War's Legend (§6.4)

Today: `Other leave: CCL, FCL, PL, CL, EL` (the colour group's line).
Draft: `Other leave: CCL, FCL, PL, CL, EL, MRL, MAT, NPM, SPL, ADL, OTL`.
**A clash for Fable to weigh:** "Other leave" is the name of this colour group on the Legend AND the name of the new kind
OTL. "Other leave: …, OTL" reads as if OTL were the group. Options: keep (the group line was always "Other leave"); or
rename the group's label, e.g. `More leave: CCL, FCL, PL, CL, EL, MRL, MAT, NPM, SPL, ADL, OTL` (the More ▾ button's word),
which is a change to a built word he has seen. Opus's lean: keep "Other leave" for the group, since everywhere else in the
app it is the colour's name, and OTL's own line reads "OTL — Other leave" in the How days are counted section. Fable decides.
"How days are counted": approved (D3214, D3230) — OTL in the every-day group; drawn, not reworded.

## Q4e — the Balances page: clearing a box (§6.5, §6.8)

- History line for a cleared figure (a forward delete). Today a typed figure reads `CCL balance 5 → 6`, a first typing
  `CCL balance → 6`. Draft: `CCL balance 5 → cleared`. Fable's earlier draft in the plan: `CCL balance 5 → no longer tracked`.
  Opus's reason for "cleared": it is what the person did, and the box is empty after it; "tracked" is the plan's word, not
  one the app shows anywhere. Fable decides.
- The empty box on a kind on trust: no hover, no label (D3205: a plain empty box; D850: the box going empty is the
  feedback). Recommendation: none.
- The LVE box emptied: today's refusal words stay (`BalancesPage.tsx`).

## Q4f — bell lines naming the new kinds (§6.6)

The §6 draft ("Your Study leave (OTL) on Fri 11 – Mon 14 Dec is approved.") does not match the bell as built. The built
line (R1, `notifications-register.md`): title ***Your leave***, then `Mon 19 – Wed 21 Jan · LL approved · Saber`.
Draft in the built shape:
- Other leave: `Fri 11 – Mon 14 Dec · Study leave (OTL) approved · Saber`
- a long maternity leave: `Mon 4 Jan – Fri 23 Apr · MAT approved · Saber`
- its kin, same shape: `… · Study leave (OTL) bid moved to Thu 17 Dec · Saber`, `… · LL bid changed to Study leave (OTL) · Saber`
Reading (named): the name stands where the code stands today, with the code after it in brackets, so the bell keeps saying
which kind it is (D3227 "the name shown where the leave's name stands"); the other kinds keep the bare code.

## Q4g — the Logic page's "Standing SC SPARE" line (§6.7)

Today: name `Standing SC SPARE`; line `A man on local leave may still stand SC SPARE. Overseas leave or duty (OL, OD) or a medical code (HL, OML, ATT C, ATT B) may not: that is a warning. A row that flies has no such allowance.`
Draft: name `Standing by` ; line `A man on leave may still stand by on SC SPARE, AVALON or BB. Overseas leave (OL), MAT, NPM, ADL, overseas duty (OD) or a medical code (HL, OML, ATT C, ATT B) may not: that is a warning. A row that flies has no such allowance.`
For Fable to check against the code: ATT B — Fable's earlier read (`fable-l9-words.md`) found ATT B may still man an AVALON or
BB desk; the built line lists ATT B among those that may not stand SC SPARE. Naming AVALON and BB would make that claim
wider than the code. Keep every fact true.

## Q6's amber line (§6.8, once Q6 is answered)

D3037 and D3040's line, as drawn for the day window: names only what the leave has. Under Q6 A (the name stays) an Other
leave's change reads as any leave's: `…removes its remarks and Document.`; under B: `…removes its name, remarks and Document.`
No new words under A.
