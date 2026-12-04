# Build plan — new kinds of leave across the whole app ([LW-LEAVE-KINDS])

Written 4 Dec 26 by Opus (chat 254), from the six rounds of questions he answered on 4 Dec 26 (D3200–D3214, D3227,
D3229, D3230). **By his D3231: Opus drafts; a fresh Fable revises this plan and decides its high-risk steps (how days
are counted, balances, what a published schedule shows); then Astra and a fresh Opus read it blind, as its red team.**
A plan only: no source file changed. Code read on `claude/lw-leave-types-246-7dcc8b`, which carries no app change from
`main` of 4 Dec 26. Paths are relative to `raptor-port/` unless they start with `.claude/`. The code map behind §2 and §3
was made by a read-only helper and spot-checked by the host (charge.ts's loop, validate.ts's "Overseas" words,
`titledKind`, `LVE_CON_TYPES`, `LW_FOR_INPUT`).

**When it is built (D3202, D3027):** after the multi-squadron work is live, with or after the Leave War's new day window
(`2026-11-28-lw-day-window-plan.md`). Before the first step, this plan is re-read against what those two changed (§9).

---

## 0. In plain words (for the owner — no file names)

**What gets built**

1. **Six new kinds of leave:** marriage (MRL), maternity (MAT), no-pay maternity (NPM), shared parental (SPL), adoption
   (ADL) and Other leave (OTL), everywhere a leave shows: the Leave War's grid, windows, Legend, Balances, Days taken
   and person window; the Inputs page, its calendar and an input's window; the schedule's Unavailable list, crew list
   and warnings; the bell and the change history. Everyone sees the code, as for every kind.
2. **The leave buttons:** LL, OL, OIL, CCL / FCL, PL, CL and "More ▾". More opens a small menu of EL, MRL, MAT, NPM, SPL,
   ADL and Other leave. A day holding one of them lights More with its code ("MAT ▾").
3. **Other leave:** its name is typed in a box of its own and is required ("Study leave"). The name is its title wherever
   a leave's name shows, with "Other leave" small beside it. Its code on the grid is OTL.
4. **How days are counted:** CCL, FCL, PL, CL, MRL and SPL count working days, as LL does. EL, MAT, NPM, ADL and Other
   leave count every day, weekends and public holidays too. EL changes from today. A person whose Other leave should not
   count a weekend files around it.
5. **On trust:** every kind but LVE (LL and OL) is on trust. A box nobody has typed is a plain empty box: no amber edge,
   no below-zero question. Typing a figure in a person's box starts tracking that kind for him; clearing the box stops
   it. Today an emptied box is refused, so clearing is new.
6. **Standby:** MAT, NPM and ADL close a person to everything, an SC SPARE, AVALON or BB included, as overseas leave
   does. MRL, SPL and Other leave still let him stand by, as local leave does.
7. **Words:** the "?" card beside an input's Type lists the leave in two blocks: the kinds that may still stand by, then
   the ones that cannot. The Leave War's Legend gets a "How days are counted" section. Every new or changed sentence is
   drafted by Opus, adjusted by a fresh Fable, drawn and shown to you before it is built.

**How risky it is.** High: it changes how leave days are counted, what a balance shows, and who may be planned on a
standby duty, and a leave filed on a published day still changes that day. So the rules are built first, each with a
test that fails before the change, and only then the screens. It gets a full bug check: a walk on a phone and a desktop,
Astra, a fresh Opus, a fresh Fable, and a security read (clearing a balance is a new kind of write).

**How it ships.** One branch, one pull request, merged on your "merge live". The on-trust change for CCL, FCL, PL, EL and
CL rides with it (D3205 says it is built with the new kinds).

**Questions that will come to you before the build** (§8, each with an example, a picture and a recommendation): whether
the new kinds join "All leave taken" (LVE TOT); whether Other leave may have a balance typed at all; the Balances page's
layout with six more columns on a phone; and the new words, drawn.

---

## 1. The rulings this builds (each read in full before its step)

| Ruling | What it says | Step |
|---|---|---|
| D3201, D3204 | MRL, MAT, NPM, SPL, ADL join the whole app as leave, codes clashing with nothing; FCL, CL, PL stay | 2, 4–7 |
| D3227, D3229, D716/D717 narrowed | Other leave: last row of More ▾, its name typed in a box of its own and required, its title; one code, OTL; "Other leave" small beside the name | 2, 3, 5 |
| D3203 | the leave block: 7 buttons + More ▾ (EL and the new kinds, fixed order, coloured code); lit with the code; every window that draws the buttons | 5 |
| D3200, D3205, D3206 | on trust: untyped non-LVE box plain, no amber; tracking starts by typing a figure per person; clearing stops it; who may type as today (D1489) | 4 |
| D3207, D3230 | working days: CCL, FCL, PL, CL, MRL, SPL; every day: EL, MAT, NPM, ADL, OTL, in Days taken and a tracked balance; a pilot's 15-day LL/OL run untouched | 3 |
| D3208, D3210 | MAT, NPM, ADL close standby (SC SPARE, AVALON, BB); MRL, SPL, OTL may stand by | 2 |
| D3209 | the "?" card's Leave group in two blocks, each rule once, naming the three standby duties; OL's "out of reach" goes; the card's other groups reworded the same way, drawn first | 6 |
| D3211 | everyone sees the code; no permissions change | — (walked) |
| D3212 | one other-leave colour (CCL's); the Legend's "Other leave" line adds the codes | 5 |
| D3213 | every kind open to everyone; nothing new stored about a person | — |
| D3214, D3230 | the Legend's "How days are counted" section, OTL in the every-day group | 5 |
| D3202, D3027 | built after the multi-squadron work, with or after the new day window | §9 |
| D2441, D1625, D541 | words by Opus then a fresh Fable; anything new a person sees drawn and shown first | 6, §7 |
| D3037 | a changed leave starts clean of its remarks and Document — applies to the new kinds as to all leave | walked |

---

## 2. What exists today (the facts the plan stands on)

- **The input kinds** are one catalogue, `INPUT_META` (`src/engine/inputs.ts` ~471). A leave kind is `grp:'leave'`;
  `local:false` is what refuses standby (`canSpare` = `local && grp!=='med'`, read three times in `engine/validate.ts`:
  ~1088, ~1113, ~1445). `LEAVE_TYPES`, `isLeave`, `INPUT_TYPES`, `TYPE_GROUPS` derive from it. `engine/schema.ts`
  ~174 lists the types as a literal, pinned by `schema.test.ts`.
- **A title** is taken only by `titledKind` = `grp act|duty` (`inputs.ts` 956), read by `titleOf`, `inpLabel`,
  `inpKindTag`, `offWord`; it is always optional today (`TITLE_MAX` 40).
- **The Leave War's kinds** are `LEAVE_TYPES` in `src/leavewar/engine/codes.ts` (~65–78, the eight), with the colour map
  `KIND` (~276) and the `CounterName` union (~26). `warCodeOf` (`leavewar/absences.ts` 130) upper-cases the input's
  type, remapping only ATT B / ATT C (`LW_FOR_INPUT`) and the commitments (`COMMIT_CODE`, Other → OTH).
- **Counting** is `chargedDays` (`leavewar/engine/charge.ts` ~184–241): a weekend or holiday charges nothing (`nonWorking`)
  unless a pilot's run of 15+ days of LL/OL; the run and the per-date list of charges are by date, not by kind. An Off
  day is counted (`eventdefs.ts isNonWorkingDay`). Days taken (`leaveyear.ts` `DAYS_TAKEN_COLS`, `daysTaken`) and the
  balances read its result.
- **Balances:** `leaveyear.ts` `BalKind` / `BAL_KINDS` (LVE + CCL, FCL, PL, EL, CL), `notTyped` per kind drives the amber
  edge on the Balances page (`BalancesPage.tsx`, `balances.css`), the person window (`PersonWindow.tsx`), Approvals'
  LVE BAL (`approvals.ts`), the leave button's amber "–" (`LeaveButtons.tsx` ~50) and skips the below-zero question
  (`belowzero.ts`). An emptied box is refused ("Type a figure", `BalancesPage.tsx` ~75/198); the store has
  `setTypedBalance` but no clear (`state/store.ts` ~5576–5617). The balance write's permission gate is `state/perms.ts`
  ~3648–3664 (`lw.balance`), whose `TYPED_KINDS` (~889) is a literal.
- **"All leave taken" (LVE TOT)** is the owner's own grouping, LL + OL + OIL + CCL + FCL + CL + PL, kept as a literal on
  purpose (`counters.ts` ~282–292); EL is not in it. The figure columns (`FIGURES`, ~440) have no EL column.
- **The leave buttons:** `LeaveButtons.tsx` maps all of `LEAVE_TYPES` into two rows of four; drawn by `BidPicker.tsx`
  (~992–1021) and the drag window `SelectSheet.tsx` (~486–516); the ⋯ menu's look is `BidBits.tsx` `MoreButton`.
- **The Legend:** `leavewar/ui/Chrome.tsx` — the "Other leave: CCL, FCL, PL, CL, EL" line (~579), the sections, the figures
  section (`legend-figures`, ~617), `CODE_GLOSSARY` (derived).
- **The "?" card:** `ui/TypeLegend.tsx` builds one block per type group with one shared rule (`groupRule`); the sentences
  come from `inputRuleText` (`inputs.ts` ~601), which the Logic page's type table also reads; the Logic page's "Standing
  SC SPARE" line is hand-written (`ui/logic-html.ts` ~192).
- **The schedule's standby warning** is worded `${dn?'Downchit':'Overseas'} + planned: …` (`validate.ts` 1092, 1122, 1456):
  every non-medical kind that cannot stand by is called "Overseas" — MAT, NPM and ADL would be mislabelled.
- **Colour:** `--k-care` (`ui/scheduler/00-foundation-login.css` ~50); the Inputs calendar's `COLOUR` map
  (`ui/inputscal-model.ts` ~140).
- **Bell and history:** `state/notices.ts` writes the input's type raw (~419–476); `codes.ts codeInWords` writes the war's
  sentences from the code; `state/changelines.ts` writes "<kind> balance a → b" (~536–544) and treats a balance row's
  delete as an Undo only (~523).

---

## 3. Roll-call — every place a leave kind is drawn or decided

Each place: **has it** (works by itself once the catalogue grows), **must not** (with the reason), or **MISSING** (this
plan builds it). The walk checks every row (§7).

| Place | New kinds | OTL's name | Counting | On trust | Standby |
|---|---|---|---|---|---|
| Inputs page — Type list (`InputWindow` `typeFilter`, `inputedit` `typeOptions`) | MISSING (catalogue) | MISSING: name box, required | — | — | — |
| Inputs calendar bar, card square, small-calendar dot (`inputscal-model` `COLOUR`) | MISSING (map) | MISSING (title on the card) | — | — | — |
| Inputs list row | has it (derived) | has it once `titledKind` holds OTL | — | — | — |
| "?" card (`TypeLegend`, `inputRuleText`) | MISSING (two blocks, D3209) | in the first block | — | — | MISSING: three duties named |
| Logic page type table and "Standing SC SPARE" line | has it / MISSING (hand-written line) | — | — | — | MISSING |
| Schedule — Unavailable row, Board row (`html.ts`, `board-html.ts`) | has it | has it once `titledKind` holds OTL | — | — | — |
| Crew list reason (`avail.ts`) | has it | has it ("Study leave — other leave") | — | — | has it via `canSpare` |
| Warnings: leave + planned; standby (`validate.ts`) | has it / MISSING words ("Overseas" wrong for MAT, NPM, ADL) | — | — | — | MISSING words |
| Late mark; published day reads pending (D178, D189) | has it (leave) | — | — | — | — |
| OIL: never earns, never asked (D804) | has it (grp leave) | — | — | — | — |
| Leave War grid box, half box, joined bar (`kindOf`, `KIND`) | MISSING (colour map) | MISSING: the box's tap shows the name (Contrib carries no title) | — | — | — |
| Leave buttons — one-day window, drag window, the day window's cards | MISSING (7 + More ▾) | MISSING (name box under the block) | — | MISSING: no amber "–" on a kind on trust | — |
| Legend: "Other leave" line, glossary, "How days are counted" | MISSING | — | MISSING (section) | — | — |
| Balances page boxes | MISSING (six columns; layout drawn first) | §8 Q2 | — | MISSING: no amber; clear = stop | — |
| Days taken columns | MISSING (six) | — | MISSING (per-kind counting) | — | — |
| Person window: boxes, leave list (`PersonWindow` `OTHER`, `personleave` `LIST_KINDS`) | MISSING (literals) | MISSING (list line shows the name) | — | MISSING | — |
| Approvals line, LVE BAL column | has it (line) / MISSING (no amber for non-LVE) | MISSING (name) | — | MISSING | — |
| Below-zero question (`belowzero.ts`) | has it | — | — | MISSING: never on a kind on trust | — |
| Figure columns, LVE TOT (`counters.ts`) | must not, until §8 Q1 is answered (EL's precedent: none) | — | — | — | — |
| Bell lines, change history, delete list | has it (code) / MISSING (OTL's name; "balance cleared" line) | MISSING | — | MISSING (clear line) | — |
| Pilot's 15-day run broken by another kind | has it (any non-LL/OL breaks it) | — | — | — | — |
| Post out / in, transfer between squadrons (D2136, D2163) | re-read after multi-squadron (§9) | carried with the input | — | typed balances carried | — |
| Demo data (`seed.ts`, `demoworld.ts`) | optional: one of each new kind for the walk | one OTL | — | — | — |

---

## 4. Technical calls (made here, told to him in plain words)

1. **One row per kind, read everywhere.** The Leave War's `LEAVE_TYPES` gains, per kind, `countsEveryDay` and `inMore`
   (the More ▾ order). The catalogue is the one source for code, name, colour family, standby and counting; no screen
   lists kinds by hand. The hand-written literals the map found (`PersonWindow` `OTHER`, `personleave` `LIST_KINDS`,
   `perms.ts` `TYPED_KINDS`, `schema.ts` `INPUT_TYPES`, `probe-bridge` `lwTypeBalance`) are derived where the file
   allows, else extended and pinned by a test that compares them with the catalogue. `LVE_CON_TYPES` stays a literal on
   purpose (his grouping).
2. **OTL's key is `'OTL'`** in `INPUT_META` (name "other leave", `local:true`), so the Inputs type and the war's code are one
   string and `warCodeOf`, `INPUT_TYPE_FOR` need nothing. Where the Type list shows a kind's name, it shows "Other leave".
   `isOther` stays `/^Other$/` (the commitment), so OTL never reads as an Other commitment.
3. **New kinds are appended** after the existing leave and medical kinds in the stored catalogue (tests pin their places);
   the Type list and More ▾ show them in the drawn order.
4. **Counting per kind.** `chargedDays` keeps its run logic for LL/OL and, on a weekend or holiday, keeps only the charges
   whose kind counts every day; a day mixing kinds (AM CCL, PM EL on a Saturday) charges 0.5. A half day of an every-day
   kind on a Saturday counts 0.5 (D3207's reading). The head comment's 3 Sep 26 rule is restated with D3207 and D3230.
5. **On trust is one flag with two meanings split:** `notTyped` keeps meaning "nothing typed"; a new `tracked` (= LVE, or a
   figure typed) decides every reader: the amber edge and amber "–" only where not tracked AND the kind is LVE; the
   below-zero question only where tracked. A kind on trust shows no figure on its button.
6. **Clearing a box stops tracking:** a new store command `clearTypedBalance(pid, kind)` — a delete of the `bal:` row,
   one named command, one Undo — allowed exactly where typing is (admin; the member on his own row while the Balances
   are unlocked, D1489). LVE's box still refuses an empty box. The change history gets a line of its own (words §6);
   `changelines.ts` stops treating every balance delete as an Undo. The permissions table (`data-model.md` §11) gains the
   clear beside the type; a security read covers it (D1411).
7. **OTL's name travels with the leave.** A bid placed on the war with OTL stores its name on the war's request record
   (a new optional field), the approval door writes it to the Input's title, and `Contrib` carries the title so the grid
   box's tap, the day list, Approvals, the person window's list, the bell and My leave show it. A name changed on the
   Inputs page is the Input's title — the one record (the seam rule). Stored-field change: `data-schema.md` §World 2 and
   `data-model.md` in the same change (D473).
8. **The schedule's standby warning** stops calling every non-medical kind "Overseas": it names the kind's code (words §6).
9. **The More ▾ menu on a phone** rises above the window's top and must not be cut by it (D3203's build note); it reuses
   the ⋯ menu's look (`MoreButton`), rows 38 tall (design D1706).
10. **CSV import and export of the war** accept the six codes; a round trip is tested. *(To check: whether a war CSV
    exists on `main` after the day window; the map did not list one.)*

---

## 5. The build, in ordered steps (one branch; tests before code; the original app's 728 checks stay green)

Model per step (his D2255 by risk; D3231): **H** = high risk — Opus builds, a fresh Fable decides or checks the step
before it is committed; **M** = medium — Opus. Every step: a test that fails before the change, then the change, then the
affected test files; the full suite once per step group.

1. **Re-read and level (before anything).** §9. Bring `main` in. Re-check every line of §2 against the code as it now is.
2. **The catalogue (H).** The six kinds in `INPUT_META` (MAT, NPM, ADL `local:false`; MRL, SPL, OTL `local:true`),
   `schema.ts`, the war's `LEAVE_TYPES` with `countsEveryDay` and `inMore`, `KIND`, `CounterName`, `LABEL`, `BalKind`
   / `BAL_KINDS` / `KIND_COUNTER` / `KIND_CODE`, the derived-or-pinned literals (§4.1). Tests: each kind's standby
   (`canSpare` false for MAT, NPM, ADL, OL; true for MRL, SPL, OTL), its colour family, its place in More ▾; the catalogue
   and every literal agree.
3. **Counting (H).** `chargedDays` per kind (§4.4); EL changes. Tests: Fri 11 – Mon 14 Dec 2026 as CCL = 2, as EL / MAT /
   OTL = 4; a public holiday inside each; a half day on a Saturday; AM CCL + PM EL on a Saturday = 0.5; a pilot's 15-day
   LL run broken by a MAT day; a tracked MAT balance going down by 4 for that example; Days taken's six new columns.
4. **On trust and clear-to-stop (H).** §4.5, §4.6, the store command, the permission gate, the history line. Tests: an
   untyped CCL / MRL box plain, an untyped LVE amber; no below-zero question on a kind on trust, the question on a tracked
   one; type → tracked, clear → on trust, Undo of each; a member clearing his own box while unlocked, refused while locked
   and on another's row; LVE refuses an empty box.
5. **OTL's name (H — a stored field).** §4.7: `titledKind` holds OTL; required at every save door (the Inputs window, the
   bid window, the drag window, the day window's card); the war's request field; the approval door; `Contrib`'s title.
   Tests: no save without a name (the refusal's words §6); the name reaches the Input on approval; a rename on the Inputs
   page shows on the war; the bell names it.
6. **The war's screens (M).** The leave block 7 + More ▾ (all three windows, and the day window's cards if built); More lit
   with the code; the name box under the block for OTL; the Legend's "Other leave" line and "How days are counted"
   section; the grid's colours; Balances (layout as he approves it, §8 Q3), Days taken, the person window, Approvals.
   Tests per screen; the drawing check against the approved drawings at his iPhone's and a desktop's size (D1494).
7. **The Inputs pages and the schedule (M).** Type list, calendar colours, the "?" card's two blocks and the other groups'
   lines (D3209), the Logic page's line, the schedule's standby warning words (§4.8). Tests: `inputRuleText` per kind; the
   warning names MAT, not "Overseas".
8. **Words in (after §6's round).** Every sentence as he approved it.
9. **Documents and the table list, same change** (D473, D140): `engine-rules.md` (input types, counting, standby),
   `ui-contracts.md` (leave block, Balances, Legend), `data-schema.md`, `data-model.md` (catalogue, typed kinds, the OTL
   name field, the clear), `feature-impact.md`, `word-list.md`, `file-map.md`, the notifications register (the new bell
   wording), the Leave War's rulings page (each ruling marked built).

---

## 6. Words owed before the build (Opus drafts, a different fresh Fable adjusts — D2441; drawn and put to him — D1625)

1. The "?" card: the Leave group's two block lines (approved as drawn, D3209) and the other groups' lines — Medical, Duty &
   other commitments, overseas duty — naming the three standby duties; overseas duty's "out of reach" his to see.
2. The schedule's standby warning for MAT, NPM, ADL (today "Overseas + planned: …").
3. Other leave: the name box's empty words (drawn "Which leave? (needed)"), the refusal when saved without a name, and its
   label in the Inputs window's Type list and title box.
4. The Legend: the "Other leave" line with eleven codes; the "How days are counted" lines (approved, D3214) with OTL.
5. The Balances page: the empty box's hover or label on a kind on trust, if any; clearing a box (the history line, and
   whether any note is raised — D850 says the box going empty is the feedback).
6. Bell lines naming OTL: "Your Study leave (OTL) on Fri 11 – Mon 14 Dec is approved." and its kin; read aloud with a long
   MAT range ("Your MAT on Mon 4 Jan – Fri 23 Apr is approved.").
7. The Logic page's "Standing SC SPARE" line.

---

## 7. The check — FULL (balances, the published schedule, a new write)

- **Roll-call** first: §3's table, re-checked on the build; no blank cells.
- **Walk scenarios** designed by Astra and a fresh Fable, each blind, combined by the host (D2443); Opus walks
  (D2256); phone and desktop; pictures. Must include: every new kind in a whole day, AM, PM, two on a day, a joined bar of
  many weeks — across a period's end, across 1 January, across a post-out date and a transfer; More ▾ open on a phone at
  the window's top; OTL with and without a name; OTL renamed on the Inputs page; Fri–Mon counted for each kind, with a
  public holiday inside; a pilot's 15-day run broken by MAT; a MAT man offered for SC SPARE, AVALON and BB (refused, the
  words), an MRL man accepted; a new kind filed late on a published day (pending, sign-offs fall, clears on the next
  amendment); typing a CCL figure then clearing it, as admin and as member (locked and unlocked), Undo and Redo; an
  untyped LVE still amber; Approvals; the bell for each; the plain-user round of the Leave War and the Inputs page (D1557).
- **Gates:** GitHub's run green; `npm run rulecheck` names each ruling.
- **Code reads:** Astra and a fresh, blind Opus (D790), a fresh Fable (high risk), and a security read of the clear
  (D1411); every claim written as a failing test before it counts.
- **Then** fixes, re-walk what they touched, the evidence sheet with its `Walk:` line, his look, "merge live".

---

## 8. Questions for him (put before the build, each with a worked example, a picture and a recommendation)

- **Q1 — Do the new kinds join "All leave taken" (LVE TOT)?** Today it is LL + OL + OIL + CCL + FCL + CL + PL, his own
  grouping; EL is not in it. Example: a MAT of many weeks would put one person's LVE TOT far above everyone else's year of LL and OL (no
  policy figure is written here — D3201).
  Recommendation: no, as EL — the figure compares the leave people bid for; a figure column of their own is not added
  either.
- **Q2 — May an admin type a balance for Other leave?** Other leave mixes kinds nobody planned for, so one balance across
  them means little. Recommendation: no balance box for OTL; its days show in Days taken only. (A fresh Fable named this a
  reading D3200 and D3206 would otherwise settle.)
- **Q3 — The Balances page with six more columns.** Drawn on his iPhone and a desktop before building (D1625): today's
  "Other leave" group widens from 5 to 11 (10 if Q2 is "no"). Recommendation drawn with it.
- **Q4 — The words of §6**, drawn, in one round.

---

## 9. Before the build starts — what may have changed under this plan

- **The multi-squadron work:** transfers carry a person's leave, typed balances and inputs (D2136, D2163) — check the new
  kinds and the OTL name ride it; each squadron's holiday list (D2195) is what `nonWorking` reads for counting.
- **The new day window** (`2026-11-28-lw-day-window-plan.md`): its leave cards draw "the eight leave buttons"; by D3203
  they draw this block. If the day window is built first, step 6 changes its cards too; if after, its plan reads "this
  block". Its swap of kind by a second tap (D2897) must offer the More ▾ kinds.
- **[LEAVE-CHANGE-STARTS-CLEAN] (D3037):** a changed leave of a new kind loses its remarks and Document as every leave does.
- Bring `main` in and re-run §2's checks before step 2.

---

## 10. The plan's own reads

- Fable's revision (D3231): §10a, added by Fable.
- Red team: Astra and a fresh Opus, each blind (§10b), every finding checked against the code and the rulings, what was
  done with each written here.
