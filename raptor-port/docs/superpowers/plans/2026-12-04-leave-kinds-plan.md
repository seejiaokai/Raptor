# Build plan — new kinds of leave across the whole app ([LW-LEAVE-KINDS])

Written 4 Dec 26 by Opus (chat 254), from the six rounds of questions he answered on 4 Dec 26 (D3200–D3214, D3227,
D3229, D3230). **By his D3231: Opus drafts; a fresh Fable revises this plan and decides its high-risk steps (how days
are counted, balances, what a published schedule shows); then Astra and a fresh Opus read it blind, as its red team.**
A plan only: no source file changed. Code read on `claude/lw-leave-types-246-7dcc8b`, which carries no app change from
`main` of 4 Dec 26. Paths are relative to `raptor-port/` unless they start with `.claude/`. The code map behind §2 and §3
was made by a read-only helper and spot-checked by the host (charge.ts's loop, validate.ts's "Overseas" words,
`titledKind`, `LVE_CON_TYPES`, `LW_FOR_INPUT`).

**Revised 4 Dec 26 by a fresh Fable (D3231), who did not write the draft:** the high-risk steps are decided in §4.4–§4.7,
§4.8 and the new §4.11 (what a published schedule shows), each checked against the code first-hand; every change and
what could not be checked is listed in §10a. Still owed: the blind reads by Astra and a fresh Opus (§10b).

**Brought up to date for the build 8 Dec 26 (chat 320):** every §8 question is answered (rounds 7–12); Opus folded the
answers and round 12's words into §0, §1, §3–§7 (each change in §10c), and a fresh Fable folded §10b rows 1–5 and 8 into
§4–§5 and checked the new high-risk sections §4.12–§4.13 (§10d). The plan now waits for the multi-squadron work (§9).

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
   ADL and Other leave. A day holding one of them lights More with its code ("MAT ▾"). A kind tracked for that person
   shows its figure at its row's right and on the lit button ("EL 3 ▾"); a kind on trust shows its code and name only.
3. **Other leave:** its name is typed in a box of its own and is required ("Study leave"). The name is its title wherever
   a leave's name shows, with "Other leave" small beside it. Its code on the grid is OTL. Picking it in More places
   nothing yet: the keys go into the name box, and a "Place" button at the box's right (or Enter, or Done on the iPhone)
   places it. It keeps its name when its days change, losing its remarks and Document as every leave does; a member
   may rename his own pending one after bidding closes, as he may change its remarks. It has no balance box: its days
   show in Days taken only, and it stays out of "All leave taken", as all the new kinds do.
4. **How days are counted:** CCL, FCL, PL, CL, MRL and SPL count working days, as LL does. EL, MAT, NPM, ADL and Other
   leave count every day, weekends and public holidays too. EL changes from today, and EL already taken is counted the
   new way as well, because the app works these figures out each time and stores none: an EL of Fri to Mon that showed
   2 days taken will show 4. A typed EL balance does not move for leave that was already approved when the figure was
   typed. A person whose Other leave should not count a weekend files around it. LL, OL and OIL are not touched, nor
   the pilots' 15-day rule. Where two leaves share a weekend half, the every-day kind is charged first, so an EL beside
   a longer CCL on a Saturday morning still counts its half.
5. **On trust:** every kind but LVE (LL and OL) is on trust. A box nobody has typed is a plain empty box: no amber edge,
   no below-zero question. Typing a figure in a person's box starts tracking that kind for him; clearing the box stops
   it, and Undo brings the figure back. Today an emptied box is refused, so clearing is new. The LVE box can never be
   cleared. Whoever may type a figure may clear it: an admin, or a member on his own row while the Balances are unlocked.
   A member locks the figures he typed with "Lock typed balances" on the Balances page and in his person window; each
   figure counts the moment he leaves its box; nothing locks while carried forward is empty; once locked, only an admin
   changes or clears it (D3264, card E1 A, 7 Dec 26). A figure an admin types in his box is locked for him at once
   ("Typed by Saber. Only an admin can change it."); a wrong locked figure the admin simply types right; Undo takes
   back his own lock. The admin may unlock one person (a new member) from his window or the padlock on his row, and
   unlocks everyone by turning "Lock for members" off, which opens every kind for every member; nothing opens by itself
   on 1 January. Only a figure typed in TALON tracks CCL, FCL, PL, EL or CL: an older stored figure counts as on trust.
   On a phone the carried-forward heading reads "INCL. CARRIED". The five new kinds are five more columns after CL, on
   a phone too.
5a. **A grade changed during the year:** the difference is added to (or taken off) his Official bal at once — Junior to
   Senior pilot adds 3 — and the change history says "Official bal 24 → 27 (+3 with grade)"; a first grade, a grade's
   "+ days" changed or a grade deleted wait for the next 1 January. A typed Official bal's history line reads
   "Official bal 32.5 → 33".
6. **Standby:** MAT, NPM and ADL close a person to everything, an SC SPARE, AVALON or BB included, as overseas leave
   does. MRL, SPL and Other leave still let him stand by, as local leave does.
6a. **On a published day** nothing new happens: one of these leaves filed, changed or deleted over a published day reads
   pending there, the four sign-offs fall, and the published schedule keeps what it showed until the next amendment,
   as every leave does today. A maternity leave of many weeks does that on every published day it covers. Renaming an
   Other leave ("Study leave" to "Exam leave") counts as a change too. Counting days and typing or clearing a balance
   never touch the schedule.
7. **Words:** the "?" card beside an input's Type becomes a chart — one sentence on top for what every type shares, then
   each kind with one Stand by column of ticks and crosses, a short line only where a row differs; the Leave group
   keeps its two blocks. The Leave War's Legend gets a "How days are counted" section. Every sentence is built as you
   approved it in round 12 (§6).

**How risky it is.** High: it changes how leave days are counted, what a balance shows, and who may be planned on a
standby duty, and a leave filed on a published day still changes that day. So the rules are built first, each with a
test that fails before the change, and only then the screens. It gets a full bug check: a walk on a phone and a desktop,
Astra, a fresh Opus, a fresh Fable, and a security read (clearing a balance is a new kind of write, and the member's
own lock, the unlock of one person and the grade's days change who may change a figure).

**How it ships.** One branch, one pull request, merged on your "merge live". The on-trust change for CCL, FCL, PL, EL and
CL rides with it (D3205 says it is built with the new kinds).

**Every question is answered** (§8, rounds 7–12, 4–8 Dec 26); nothing waits on you before the build. What they were:
whether
the new kinds join "All leave taken" (LVE TOT); whether Other leave may have a balance typed at all; the Balances page's
layout with six more columns on a phone; the new words, drawn; how an Other leave is placed on the Leave War once its
name is typed (the drawing shows the name box but nothing to press); whether an Other leave keeps its name when its
days are changed; whether a tracked kind shows its figure in the More menu; whether a balance carried over from before
TALON keeps a kind tracked; whether an every-day leave still counts beside a longer free leave on a weekend; whether a
member may clear his own balance box; and whether a member may rename his pending Other leave after bidding closes.

---

## 1. The rulings this builds (each read in full before its step)

| Ruling | What it says | Step |
|---|---|---|
| D3201, D3204 | MRL, MAT, NPM, SPL, ADL join the whole app as leave, codes clashing with nothing; FCL, CL, PL stay | 2, 4–7 |
| D3227, D3229, D716/D717 narrowed | Other leave: last row of More ▾, its name typed in a box of its own and required, its title; one code, OTL; "Other leave" small beside the name | 2, 3, 5 |
| D3203 | the leave block: 7 buttons + More ▾ (EL and the new kinds, fixed order, coloured code); lit with the code; every window that draws the buttons | 6 |
| D3200, D3205, D3206 | on trust: untyped non-LVE box plain, no amber; tracking starts by typing a figure per person; clearing stops it; who may type as today (D1489) | 4 |
| D3207, D3230 | working days: CCL, FCL, PL, CL, MRL, SPL; every day: EL, MAT, NPM, ADL, OTL, in Days taken and a tracked balance; a pilot's 15-day LL/OL run untouched | 3 |
| D3208, D3210 | MAT, NPM, ADL close standby (SC SPARE, AVALON, BB); MRL, SPL, OTL may stand by | 2 |
| D3209, narrowed by D3418 | the "?" card a chart: one top sentence, one Stand by column of ticks and crosses, a line only where a row differs; the Leave group keeps its two blocks and order, without their sentences; the other groups' sentences not built | 7 |
| D3211 | everyone sees the code; no permissions change | — (walked) |
| D3212 | one other-leave colour (CCL's); the Legend's "Other leave" line adds the codes | 6 |
| D3213 | every kind open to everyone; nothing new stored about a person | — |
| D3214, D3230 | the Legend's "How days are counted" section, OTL in the every-day group | 6 |
| D3202, D3027 | built after the multi-squadron work, with or after the new day window | §9 |
| D2441, D1625, D541 | words by Opus then a fresh Fable; anything new a person sees drawn and shown first | 6, §7 |
| D3037 | a changed leave starts clean of its remarks and Document — applies to the new kinds as to all leave | walked |
| **Added 8 Dec 26 (chat 320) — §8's answers** | | |
| D3256 | the new kinds, OTL too, stay out of "All leave taken"; no figure column of their own | 2 (a test) |
| D3257 | no OTL balance box; its days in Days taken only; nobody can track OTL | 2, 4, 6 |
| D3258 | CCL, FCL, PL, EL, CL tracked only by a figure typed in TALON; LVE keeps its old openings as typed | 4 |
| D3259 | the phone's carried-forward heading "INCL. CARRIED" | 6 |
| D3260, D3262, D3264–D3268, D3410–D3412 | the member's "Lock typed balances"; an admin-typed figure locked for him; the admin's unlock of one person (window, row padlock); the switch off opens every lock; nothing opens on 1 Jan; Undo of his lock | 4a (§4.12) |
| D3269, D3412, D4237 | a person's grade changed during the year moves his Official bal at once by the difference; its history line | 4b (§4.13) |
| D3414 | a typed Official bal's history line "Official bal 32.5 → 33" | 4 |
| D3415 | MRL, MAT, NPM, SPL, ADL five more Balances columns after CL, phone and desktop alike | 6 |
| D3416 | OTL placed by a "Place" button at its name box (Enter / Done the same) | 5, 6 |
| D3417 | a tracked kind's figure on its More ▾ row and on the lit More | 6 |
| D3419 | round 12's words, as drawn (look only — each held by a test naming D3419) | 8 (§6) |
| D3424 | OTL keeps its name when its days change; remarks and Document go | 5 |
| D3425 | on a weekend or holiday half, the every-day kind charged first | 3 |
| D3426 | a member may rename his own pending OTL after bidding closes | 5 |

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

**Added by Fable's revision — read first-hand on the code, 4 Dec 26:**

- **A day's charges are a list, one entry per leave record, each with its own code** (`dayview.ts` `Charge`, built ~340–351;
  `charge.ts` `Taken.type`). So a weekend day holding two kinds can be charged kind by kind. A half is charged once, to the
  leave covering more of it. `annualFull` (what continues a pilot's run) is true only where every leave on the day is LL or
  OL, so a run day never holds another kind's charge.
- **Every figure reads the one function:** `chargedDays` is read by `counters.ts` (the figure columns, LVE TOT),
  `leaveyear.ts` (balances, Pending, War bal, Days taken, the what-if behind the below-zero question), `approvals.ts`
  (~122–140, how many days a request is) and `oiltracker.ts` (OIL only). Nothing counts leave days another way.
- **A typed figure's snapshot is kept before any weekend rule** (`leaveyear.ts snapshotOf` ~151: "before any weekend or
  holiday rule"), and both sides of "typed − net" are charged by today's rule. So changing how EL counts never moves a
  typed EL figure for leave already approved when it was typed.
- **An every-day kind needs no holiday list:** `nonWorking` is asked only to excuse a day; a kind that is never excused
  never asks it, so a date no period covers, or a holiday added later, cannot change its count.
- **Each leave kind has its own counter name** (`codes.ts` `CounterName`, `LEAVE_TYPES[].counter`; `dayview.ts` charges only
  a code that has one). The six new kinds need six new counter names; `counters.ts` `LABEL` (~50–58), `lw.opening` and the
  ledger are keyed by it.
- **`notTyped` also reads an old bare-number opening as typed** (`leaveyear.ts` ~368: `!typed && !old opening`), and the
  openings are still stored rows (`lw.opening`, `store.ts` ~951–979). Deleting the `bal:` row alone would leave such a
  kind "typed".
- **The member's commit gate lets any delete of his own balance row through** (`perms.ts` ~3659: `if (c.op === 'delete')
  break`, before the replay check) — meant for Undo, but a forward delete passes too, LVE's included.
- **A bid's own words already ride the war's request record:** `engine/warrecs.ts` `RequestRec` holds `remarks`, `till`,
  `docIds`, "carried into the Input on approval and back on a put-back" (`requestWords` ~77). `Contrib` carries no title;
  nothing in `absences.ts` reads an input's title.
- **A hidden warning is remembered by its words** (`engine/warnhide.ts hideKey`: day, rule, the men named, the words; only a
  clash between two items reads the items instead — D2018). The standby warning's words are part of that key.
- **The standby warning's lead** is one expression, three times (`validate.ts` 1092, 1122, 1456):
  `dn ? 'Downchit' : 'Overseas'`, under the rule code `LEAVE_FLY`.
- **`titleOf` stores nothing where the typed title equals the kind's key** (`inputs.ts` ~962) and returns '' for a kind
  `titledKind` does not hold; a change of kind away from a titled one drops the title by itself.
- **No leave CSV import or export was found** under `src/leavewar` (only a comment in `codes.ts` and the holiday sheet).
- **The approved drawing of Other leave's name box** (`docs/mock/2026-12-04-leave-types/img/r5-p-L9-named.png`) shows the
  box under the leave block, More reading "OTL ▾", and no control that places the leave.

---

## 3. Roll-call — every place a leave kind is drawn or decided

Each place: **has it** (works by itself once the catalogue grows), **must not** (with the reason), or **MISSING** (this
plan builds it). The walk checks every row (§7).

| Place | New kinds | OTL's name | Counting | On trust | Standby |
|---|---|---|---|---|---|
| Inputs page — Type list (`InputWindow` `typeFilter`, `inputedit` `typeOptions`) | MISSING (catalogue) | MISSING: name box, required | — | — | — |
| Inputs calendar bar, card square, small-calendar dot (`inputscal-model` `COLOUR`) | MISSING (map) | MISSING (title on the card) | — | — | — |
| Inputs list row | has it (derived) | has it once `titledKind` holds OTL | — | — | — |
| "?" card (`TypeLegend`, `inputRuleText`) | MISSING: the chart (D3418 — top sentence, Stand by column, Leave in two blocks) | OTL in the first block | — | — | MISSING: ticks and crosses |
| Logic page type table and "Standing SC SPARE" line | has it / MISSING (the line renamed "Standing by", its new sentence — D3419) | — | — | — | MISSING |
| Schedule — Unavailable row, Board row (`html.ts`, `board-html.ts`) | has it | MISSING: the kind tag prints the key "OTL"; it must read "Other leave" (§10b row 7) | — | — | — |
| Crew list reason (`avail.ts`) | has it | MISSING: as the row above (§10b row 7) | — | — | has it via `canSpare` |
| Warnings: leave + planned; standby (`validate.ts`) | has it / MISSING words ("MAT + planned: …", NPM and ADL alike — D3419; OL's line unchanged) | — | — | — | MISSING words |
| Late mark; published day reads pending (D178, D189) | has it (leave) | — | — | — | — |
| OIL: never earns, never asked (D804) | has it (grp leave) | — | — | — | — |
| Leave War grid box, half box, joined bar (`kindOf`, `KIND`) | MISSING (colour map) | MISSING: the box's tap shows the name (Contrib carries no title) | — | — | — |
| Leave buttons — one-day window, drag window, the day window's cards | MISSING (7 + More ▾) | MISSING (name box under the block) | — | MISSING: no amber "–" on a kind on trust | — |
| Legend: "Other leave" line, glossary, "How days are counted" | MISSING | — | MISSING (section) | — | — |
| Balances page boxes | MISSING (five columns after CL, phone alike — D3415; "INCL. CARRIED" on a phone — D3259) | must not: no OTL box (D3257) | — | MISSING: no amber; clear = stop; the member's lock and the row padlock (§4.12) | — |
| Days taken columns | MISSING (six) | — | MISSING (per-kind counting) | — | — |
| Person window: boxes, leave list (`PersonWindow` `OTHER`, `personleave` `LIST_KINDS`) | MISSING (literals) | MISSING (list line shows the name) | — | MISSING | — |
| Approvals line, LVE BAL column | has it (line) / MISSING (no amber for non-LVE) | MISSING (name) | — | MISSING | — |
| Below-zero question (`belowzero.ts`) | has it | — | — | MISSING: never on a kind on trust | — |
| Figure columns, LVE TOT (`counters.ts`) | must not (D3256: out of "All leave taken", no column of their own) | — | — | — | — |
| Bell lines, change history, delete list | has it (code) / MISSING (OTL's name; "balance cleared" line) | MISSING | — | MISSING (clear line) | — |
| Pilot's 15-day run broken by another kind | has it (any non-LL/OL breaks it) | — | — | — | — |
| Post out / in, transfer between squadrons (D2136, D2163) | re-read after multi-squadron (§9) | carried with the input | — | typed balances carried | — |
| Demo data (`seed.ts`, `demoworld.ts`) | optional: one of each new kind for the walk | one OTL | — | — | — |
| **Added by Fable's revision** | | | | | |
| My leave (`ui/myleave.ts`), the figure helpers (`ui/balancefigs.ts`) | has it (derived) — check | MISSING (the name on his own leave's line) | — | MISSING: reads `notTyped` today; no amber for a kind on trust | — |
| The grid's figures beside a name (`ui/matrixrowparts.ts`) | must not: LL and OL only | — | must not: LL / OL days, untouched | check it shows LVE only; LVE's amber stays | — |
| Approvals — how many days a request is (`approvals.ts` ~122–140) | has it | — | has it (reads `chargedDays`); its comment and a test updated: a MAT request across a weekend counts it | — | — |
| The OIL tracker (`engine/oiltracker.ts`) | must not: it reads OIL's charges only | — | must not change — a test pins OIL taken on a weekend still costs nothing | — | — |
| LL, OL, OIL and the pilot's run | must not | — | must not change — the existing tests stay green untouched | — | — |
| The day window's "only one kind of leave a day" line and its swap by a second tap (D2897) | MISSING if built first (§9) | MISSING: a swap INTO Other leave needs its name before it lands (§8 Q5) | — | — | — |
| The drag window over several people or days | MISSING (block) | MISSING: one name for the whole block | — | MISSING | — |
| A group leave (one input, several people) | has it | one name for everyone in it | per person, as today | — | per person |
| Publishing a weekend or holiday day over an undecided bid (`sync.ts publishFlagsBids`) | has it (any bid) — one test with a new kind | — | — | — | — |
| The published day: pending line, sign-offs, the issued face, the print and export | has it (§4.11) | has it: a rename is an input change (§4.11) | must not | must not | has it (§4.11) |
| A locked or protected week (`sync.ts inputProtected`, `inputedit.tsx protectedInput`) | has it at each existing door | every door that writes the name asks the same | — | — | — |
| The Inputs list's type filter and families (`TYPE_GROUPS`, `TYPE_FAMILY_LABEL`), the board's "+ Add" type list | has it (derived) — check each | — | — | — | — |
| Document asked (`needsDoc`), the late mark, D3037's "starts clean" line | has it (leave) | MISSING: the name stays when the days change, remarks and Document go (D3424) | — | — | — |
| Deleting a person's list of what went (D337) | has it (code) | MISSING (name) | — | has it: his typed rows go with him as today | — |
| Stored openings and the OIL ledger (`lw.opening`, keyed by counter) | must not: no opening is ever written for a new counter | — | — | an old opening of CCL–CL no longer counts as typed (§4.5) | — |
| The browser tests' saved rows (`leavewar/ui/__rows__/*.html`, `e2e/leavewar.spec.ts`), `probe-bridge.ts` | re-made on purpose where the leave block changes; the bridge gains the clear | — | — | — | — |
| Insights, the Tracker, Quals, the SANS calendar's need, manning and the Available rows | must not / has it: all leave counts a person away, by `removesAvailability`, untouched | — | — | — | — |
| **Added 8 Dec 26 (chat 320) — §8's answers** | | | | | |
| The member's "Lock typed balances" — Balances page bar, his person window, its question, a locked figure's tap tag (§4.12) | MISSING | — | — | MISSING (a figure on trust has nothing to lock) | — |
| The admin's padlock on every row (only while "Lock for members" is on) and "Unlock for Ranger" in his window (§4.12) | MISSING | — | — | — | — |
| "Lock for members" turned off: every member's own lock and admin-typed lock opens (§4.12) | MISSING (today the switch only opens the boxes) | — | — | — | — |
| A grade changed during the year: the Official bal box, War bal, the history line (§4.13) | MISSING (built the D1490 way today) | — | — | — | — |
| The change history's balance lines: "Official bal …" for LVE, "CCL balance 5 → cleared" for a clear (D3414, D3419) | MISSING | — | — | MISSING | — |
| The More ▾ rows' figures and the lit "EL 3 ▾" (D3417) | MISSING | MISSING: OTL's row code and name only | — | MISSING: a kind on trust shows no figure | — |

---

## 4. Technical calls (made here, told to him in plain words)

Each call marked **DECIDED (Fable, D3231)** was made in the revision after reading the code; the reason is beside it.

1. **One row per kind on each side, pinned to each other.** There are two catalogues, and both stay: the schedule's
   `INPUT_META` (the engine, which decides standby) and the Leave War's `LEAVE_TYPES` (code, name, counter, colour family).
   The war's row gains, per kind, `countsEveryDay` and `inMore` (the More ▾ order); the engine's row carries `local`. A test
   compares the two (same codes, and each kind's name) so they cannot drift. No screen lists kinds by hand: the literals the
   map found (`PersonWindow` `OTHER`, `personleave` `LIST_KINDS`, `perms.ts` `TYPED_KINDS`, `schema.ts` `INPUT_TYPES`,
   `leaveyear.ts` `BAL_KINDS` / `KIND_COUNTER` / `KIND_CODE` / `DAYS_TAKEN_COLS`, `counters.ts` `LABEL`, `probe-bridge`
   `lwTypeBalance`) are derived where the file allows, else extended and pinned by a test against the catalogue.
   `LVE_CON_TYPES` stays a literal on purpose (his grouping), and no new kind joins it (D3256). Each new kind gets a
   counter name of its own (`mrl`, `mat`, `npm`, `spl`, `adl`, `otl`), so Days taken counts each; no opening is ever
   written for one. **The typed kinds (`BalKind`, `BAL_KINDS`, `TYPED_KINDS`) gain MRL, MAT, NPM, SPL and ADL only — never
   OTL (D3257)**: the store's `balanceProblem` and the gate refuse a typed OTL figure as they refuse OIL, and a test pins it.
2. **OTL's key is `'OTL'`** in `INPUT_META` (name "other leave", `local:true`), so the Inputs type and the war's code are one
   string and `warCodeOf`, `INPUT_TYPE_FOR` need nothing. Where the Type list shows a kind's name, it shows "Other leave".
   `isOther` stays `/^Other$/` (the commitment), so OTL never reads as an Other commitment.
3. **New kinds are appended** after the existing leave and medical kinds in the stored catalogue (tests pin their places);
   the Type list and More ▾ show them in the drawn order.
4. **Counting per kind — DECIDED (Fable, D3231).** One change, in `chargedDays` only, so every figure follows (§2):
   - On a day that is not part of a pilot's run, a weekend or holiday keeps the charges whose kind has `countsEveryDay` and
     drops the rest; the date is kept only if a charge is left. On a working day nothing changes.
   - The run logic is not touched at all. A run day holds only LL / OL charges (`annualFull`), so it can never hold an
     every-day kind; an every-day kind on a day breaks the run exactly as "any other leave type" does today.
   - EL, MAT, NPM, ADL and OTL have `countsEveryDay: true`; LL, OL, OIL, CCL, FCL, PL, CL, MRL and SPL false. The flag is
     read by the charging and by nothing else; the Legend's section reads the same flag for its groups.
   - A day mixing kinds is charged kind by kind: AM CCL and PM EL on a Saturday charges EL 0.5 and CCL nothing. A half day
     of an every-day kind on a Saturday is 0.5 (D3207's reading, told to him).
   - **Two leaves in one half (his D3425, §8 Q9 A — replacing the draft's "the longer leave pays" here):** each half is
     still charged once. On a working day nothing changes: the leave covering more of the half pays. On a weekend or
     holiday half that is not a run day, a leave of an every-day kind is weighed first, so it pays though a working-days
     kind beside it covers more of the half; two every-day kinds in one half: the one covering more pays, as today. So
     CCL 08:00–11:00 and EL 11:00–12:00 on Sat 12 Dec charge EL 0.5 and CCL nothing.
     **Where it is built — DECIDED (Fable, D3231, 8 Dec 26; it replaces chat 320's "weekend or holiday" flag passed
     into `dayView` — §10d).** That flag cannot be supplied: `dayView` has twelve callers outside the tests
     (`approvals.ts` twice, `charge.ts`, `counters.ts`, `leaveyear.ts` three times, `seed.ts`, `inputgate.ts`,
     `merge.ts`, `store.ts`), most hold no holiday list, and the views are built once and charged later under whatever
     holidays then stand. So `dayView` stays a function of the day's records alone, and the weekend list is worked out
     where the weekend is known:
     - `dayview.ts` exports its charging as one function of the payers (the two halves, `payerFor`, the second-half
       rule of D3031's reading — today ~340–368). `dayView` calls it with every payer, as today; `charges` is unchanged.
     - `chargedDays` (`charge.ts`), on a date that is `nonWorking` and not charged as a run day, calls the same function
       again with only that day's payers whose kind has `countsEveryDay` (the view's own records), and uses that list.
       A day holding no every-day kind is dropped, as today. A working day and a run day read `charges`, as today.
     - This is his rule exactly: among every-day kinds alone the every-day kind pays first, each half once, the longer
       of two every-day kinds paying. It also settles the second-half rule on such a day: an every-day leave on a
       weekend counts what it would count with the working-days leaves not there — CCL 06:00–10:00 beside EL
       10:00–14:00 on a Saturday charges EL 0.5, not 1. **That last point is Fable's reading of D3425 beside D3031's
       reading: told to him, with the Saturday example, in step 3's report.**
     - **The snapshot follows the same rule.** `snapshotOf` (`leaveyear.ts` ~151) reads `dayView(approved).charges`,
       the working-day list. Left alone, an EL approved on a shared Saturday half before its figure was typed would be
       missing from the snapshot, and the typed figure would move by 0.5. So for an every-day kind, on a date that is
       non-working when the figure is typed, the snapshot reads the every-day list; the store's `snapshotNow` and the
       gate's rebuild (`LW_BAL.sameSnap`) ask the same `nonWorking` test `chargedDays` asks. Known and accepted: a
       weekday made a public holiday (or unmade) after typing, holding a shared half of two kinds, may move that one
       typed figure by 0.5; written in `engine-rules.md` at step 9.
     - Tests: the Saturday example; the same two on a Monday (CCL pays); two every-day kinds sharing a Saturday half
       (charged once, to the longer); the 06:00–14:00 pair; a pilot's run day unchanged; a typed EL figure not moved by
       the Saturday pair approved before it was typed.
   - An every-day kind never asks whether the day is a holiday, so a date no period covers, another squadron's holiday
     list, or a holiday added after approval cannot move its count. A working-days kind still re-reads as today.
   - **EL changes for the past as well as the future** — the figures are worked out, never stored. Days taken for a past
     period, and a tracked EL balance for EL approved after its figure was typed, are recounted. EL already approved when
     the figure was typed does not move it (the snapshot, §2). Told to him in §0; nothing is migrated (D56).
   - Not built: any tick per leave (D3230 turned it down), any link to a person's duty roster (D3207).

   The head comment's 3 Sep 26 rule is restated with D3207 and D3230; `leaveyear.ts daysTaken`'s "weekends free" comment and
   `approvals.ts`'s too.
5. **On trust — DECIDED (Fable, D3231).** `notTyped` keeps meaning "nothing typed". A new `tracked`, worked out once in
   `leaveyear.ts` beside it, is what every reader asks:
   - LVE: always tracked. Its amber "never typed" look, its dash on the button and its waiting below-zero question stay
     exactly as D2746 built them (an old opening still counts as typed for LVE).
   - Every other kind: tracked only while a typed row stands for that person and kind. An old bare-number opening of
     CCL, FCL, PL, EL or CL no longer counts as typed. Reason: otherwise clearing the box could never put such a kind back
     on trust (§2). It sets aside, for these five kinds only, the agent's own reading under D2746 ("a man with an opening
     figure from the old system counts as typed"); the openings are demo data (D56). Named in §10a. **The host (chat
     254): a reading is his to settle.** Settled 4 Dec 26 by his D3258, as above: only a figure typed in TALON tracks
     these five kinds; LVE keeps its old openings as typed.
   - **Other leave is never tracked** (D3257): it has no box anywhere, so `tracked` is false for it always; its days show
     in Days taken only.
   - A kind on trust: a plain empty box, no amber edge, no dash and no figure on its button or its More ▾ row, no
     below-zero question, no figure in Approvals' balance column, in My leave or the person window. Its days still show in
     Days taken (the admin's view, D3200).
   - A tracked kind: everything as a typed CCL shows today.

   The figures underneath are still worked out for an untracked kind and simply not shown, so typing a figure moves
   nothing else. Readers to change (each asks `tracked`, none works it out itself): `BalancesPage`, `balancefigs`,
   `PersonWindow`, `approvals`, `myleave`, `BidPicker`, `SelectSheet`, `LeaveButtons`, `belowzero` (`BalanceAfter` gains
   the flag from the store's `balanceAfterFill`).
6. **Clearing a box stops tracking — DECIDED (Fable, D3231): safe, on these conditions.**
   - **The command.** `clearTypedBalance(pid, kind)`: one named command, one Undo, deleting the one `bal:<pid>:<kind>` row.
     It asks the same refusals as typing (`balanceProblem`'s role, own row, lock and "a man of this war" tests) and refuses
     LVE. The Balances box and the person window call it when a tracked non-LVE box is emptied; an emptied box of a kind
     already on trust does nothing; an emptied LVE box is refused with today's words.
   - **Undo and Redo.** Undo puts the row back whole, with its older day and snapshot, as the timeline already vouches
     for a balance row; the figure then reads as if never cleared. Clear then type again takes a fresh snapshot, as any
     typing does. Both tested.
   - **The gate (the security point).** In `perms.ts` a member's forward delete of a balance row is allowed only for a
     kind that is not LVE, on his own row, while he may type (§4.12: the switch off, or the admin has unlocked him), and
     only for a figure that is open to him — not one he locked, not one an admin typed (D3264, D3267); a delete of LVE
     passes only as a vouched Undo or Redo (the replay check moves above the delete branch). Today any delete passes
     (§2); this closes it. An admin is not gated, as today. The same "open to him" test is the one typing asks (§4.12).
   - **History.** `changelines.ts` writes a line for a forward delete — "CCL balance 5 → cleared" (D3419) — and keeps
     the Undo's own line for a replayed one, told apart by the command's origin, never by a caller's note (M5a's security
     read, finding 2). The line's "from" reads `tracked`, not `notTyped` (§10b row 12). LVE's typed lines read "Official
     bal 32.5 → 33" (D3414); other kinds' and the carried-forward line keep their words.
   - **A member's view (§8 Q10, answered by D3264 and D3267).** He may clear a figure he typed and has not locked, while
     he may type, as he may change it; never a figure he locked with "Lock typed balances", never one an admin typed;
     the admin sees the line in the history. Clearing his own box only switches off his own below-zero question, which
     typing a large figure already does.
   - **What he sees when it clears (D3419, Q4f A):** the box goes plain, no note, no hover; the small pending tag stays
     on its corner if one was there (the host's reading, named on the card).

   The permissions table (`data-model.md` §11) gains the clear beside the type; the security read covers it (D1411).
7. **OTL's name — DECIDED (Fable, D3231): one home at a time, on the seam's existing path. Restated 8 Dec 26 by a
   fresh Fable with the red team's rows 1–5 and 8 folded in, each read on the code first (§10d); a builder needs only
   this section and step 5.**

   **Where the name lives**
   - **While it is a bid** the leave is the war's own record and no Input exists, so the name sits on the request record
     (`warrecs.ts RequestRec`) as `title`, beside `remarks`, `till` and `docIds`. **Once approved, or filed on the Inputs
     page,** the Input's `title` is the only home (the seam rule: an absence is one record, the Input). The war keeps no
     copy and re-reads it.
   - **`Contrib` gains an optional `title`**, filled from the request record and, for an absence, from the Input
     (`absences.ts contribsOfInput`), for OTL only. Other kinds' contributions are not given one in this job.
   - Stored-field change: `data-schema.md` §World 2 (the request's `title`) and `data-model.md`, in the same change (D473).

   **One normaliser, one refusal**
   - `titledKind` (`inputs.ts` 956) holds OTL, so `titleOf` normalises its name as any title: trimmed, inner white space
     collapsed, 40 letters (`TITLE_MAX`). The war's side normalises a request's name with the same function
     (`titleOf('OTL', …)`), and a request of any other kind carries no `title` at all.
   - **One new predicate, `otlNameProblem(type, title)`, in `inputs.ts` beside `titleOf`:** for OTL it answers "needs its
     name" where the normalised name is empty, or is "OTL" or "Other leave" in any case. (`titleOf` by itself drops only
     a title equal to the kind's key, "OTL"; "Other leave" is the predicate's to catch — checked on the code.) For any
     other kind it answers nothing. Every door asks it and none words the rule itself; its words are §6 row 6.
   - **The doors that ask it:** the Inputs window and the List form (`reqrow.ts`), the shared save (`inputedit.tsx`,
     a new input and an edited one), the war's bid doors (Place in the one-day window, the drag window, a swap's second
     tap, the day window's card if built), the request's words door (`setRequestWords`, below), the closed-day door
     (D3426) and the approval door (`sync.ts approveWhy` — a nameless Other leave bid is skipped with the reason).

   **It survives a reload (§10b row 1 — confirmed on the code)**
   - `readRecBody` (`warrecs.ts` ~348) copies `remarks`, `till`, `docIds` and the stamps and nothing else, so a `title`
     would be dropped at the first reload, and the bid would then be a nameless Other leave. It gains the title: read
     only on a request whose code is OTL, normalised by `titleOf`, dropped where the predicate says "no name" or the
     code is another kind. Built in the same change that registers OTL, never after.
   - `requestWords` (`warrecs.ts` 77) gains `title`, so the two rebuilds that call it carry the name (`store.ts` ~3636,
     ~6399). It is called in only those two places: step 5 starts by listing every place a request record is built or
     copied (`kind: 'request'` in `store.ts`, `sync.ts`, `merge.ts`) and gives each the name where the rebuilt request
     is still OTL, and no name where it is not.

   **Two names never join into one leave (§10b row 2 — confirmed on the code)**
   - What makes days one run of a bid is `reqRunKey` (`store.ts` 3667: kind, state, remarks, till, documents). It gains
     the normalised name. Approvals' grouping (`approvals.ts` ~75), the words door's run and the "till" line read it, so
     they follow.
   - `doorApprove` (`sync.ts` ~705) builds its runs with a test of its own (~730: person, war, code, remarks, till,
     documents, next day). It gains the name, and `inputRowFor` is handed the run's name so the Input is titled.
   - The join to a neighbouring approved leave (`same`, ~777) compares the two Inputs' normalised names, so "Study
     leave" approved beside an approved "Exam leave" stays two leaves; equal names join as today, and a day approved
     between two different names joins neither.
   - Any other place that joins neighbouring days of one kind into one bar or one line (the grid's joined bar, My
     leave, the person window's list) is found by search at step 5 and compares the name for OTL.
   - `leaveKey` (`absences.ts` ~316, "what makes a leave the same leave: everything but its remarks, documents") is
     **not** given the name: a rename is a change of words, as D3426 treats it, not a different leave.

   **Renaming, and the name coming back (§10b row 3 — confirmed: today there is no way)**
   - **A bid's name is changed at the name box,** as its remarks are at the remarks box: `setRequestWords` and its
     patch (`store.ts` ~3669) gain `title`, written across the bid's whole run in one command, one Undo. An empty name
     is refused with the predicate's words and the old name stays. The same door serves the closed day (D3426).
   - **Placing Other leave again over his own Other leave bid** with another name renames that bid (today a same-code
     place is ignored); with the same name it does nothing.
   - **A put-back** (an approval taken back to a bid) copies the Input's `title` onto the request it rebuilds, as it
     copies who placed it; a put-back then a reload keeps the name (the test of row 1).
   - **A rename on the Inputs page reaches the war at once (§10b row 5 — confirmed):** `absenceSignature`
     (`absences.ts` 322) leaves the title out, so the war's index would not rebuild and the old name would stay on the
     grid until something else changed. It gains the normalised name for OTL only; other kinds' signatures are unchanged.

   **A change of kind (§10b row 8 — confirmed, and wider than reported)**
   - `titleOf` and the two places that carry a title across a change of kind look only at the kind changed **to**: the
     window's Type handler clears the title only when the new kind takes none (`InputWindow.tsx` ~977), and the save
     falls back to the record's old title (`inputedit.tsx` ~1498, ~2365). So an Other leave "Study leave" changed to a
     Course would become a course called "Study leave" — and, the other way, a Course titled "Staff course" changed to
     Other leave would become a leave named "Staff course" without anyone typing its name.
   - **Decided: a change of kind into or out of OTL starts with an empty name box, both ways.** The window clears the
     box, and the save takes only what was typed after the change, never the record's old title. Into OTL the name is
     then needed before the save; out of OTL the name is gone, to any kind, a kind that takes a title too. Undo brings
     the whole record back, its name with it. A change between two commitment kinds keeps its title, as today.
   - On the war a bid retyped away from OTL loses its `title` (the rule above: only an OTL request carries one), and a
     bid retyped to OTL goes through Place.

   **The member's commit gate (§10b row 4 — confirmed: the earlier text here, "the shared save and so the member's
   commit gate", was wrong)**
   - The gate does not run the save. For a member's input it asks `inputBreach` (`perms.ts` ~1053, called at ~1650
     and ~3548), which checks whose input it is and the scheduler's marks, never its content; for a member's war day
     (`lw.cell`, ~3619) it checks whose row, who placed the bid and whether the day is open. So a forged member command
     could store an Other leave with no name, or a name of 5,000 letters.
   - **Decided: the gate asks the predicate itself, in both branches, on a forward write.** In `inputBreach`, after
     its `if (replayed || !f) return null`: an input left as OTL must carry a name that is already normal (equal to
     `titleOf` of itself) and passes `otlNameProblem`. In the `lw.cell` branch: every request the command leaves on the
     cell whose code is OTL the same, and a request of another kind must carry no `title`. A vouched Undo or Redo is
     not asked, as for every other check there (it writes back images it took).
   - **The closed day (D3426).** `onlyChangesWords` (`perms.ts` ~902) lets a member change only `remarks`, `till` and
     `docIds` of his own pending request on a closed day. It gains `title`, so the rename passes there; the predicate
     above still refuses an empty or over-long one, and a code, a state or a record added is still refused.
   - An admin's command is not gated (as today); the store's doors refuse a nameless Other leave for him too.
   - `data-model.md` §11 gains the rule in the same change (D200); the security read covers both branches (D1411).

   **The name is a person's typed text:** escaped at every builder that prints it (the grid box's tap, the day list,
   Approvals, the person window, My leave, the bell, the history, the schedule's rows). The security read checks each.

   **His rulings on it (written by chat 320 from the full rows; unchanged)**
   - **How it is placed (his D3416, §8 Q5 A).** Picking Other leave in More ▾ places nothing: More lights "OTL ▾", the
     keys go into the name box (placeholder "Which leave? (needed)"), and a "Place" button at the box's right, greyed
     while the box is empty (or holds only spaces, "OTL" or "Other leave"), places it; Enter on a desktop or Done on the
     iPhone keyboard does the same; closing the window first places nothing. After Place the window carries on as after
     any leave button. The same for a member on his own row, in the drag window (one name for the whole block) and on a
     swap's second tap (D2897). Place is one more door of the "needs its name" refusal.
   - **The name and a change of days (his D3424, §8 Q6 A).** A change of days, half or hours — on the grid, the day
     window or the Inputs page — keeps the name; the remarks and Document go as for every leave (D3037), the amber line
     reading as any leave's ("…removes its remarks and Document."), one tap where nothing is lost. Changed into another
     kind, it drops its name by itself, the amber line not naming it (the host's reading on the card). So every door
     that rebuilds a leave for a change of days carries `title` across; the D3037 build ([LEAVE-CHANGE-STARTS-CLEAN], not
     built) must not clear it.
   - **A rename after bidding closes (his D3426, §8 Q11 A).** A member may rename his own pending Other leave after
     bidding closes, as he may change its remarks then (`ClosedNoteSheet`, checked 8 Dec 26): the name box stays his,
     saved when he leaves it; nothing about who is away changes; no bell line; an admin sees it in the history. The
     closed-day door is one more door of the "needs its name" refusal and of the gate's request-command check (§10b
     row 4).
   - **Its words (D3419, Q4d A).** Saved with no name, at any door: "Blocked: Other leave needs its name. Type which
     leave it is." In the Inputs window the title box stands empty with "Which leave? (needed)", never filled with the
     kind's own name (today the box fills itself with the kind's name when no title is typed — not for OTL); the Type
     list's row reads "OTL", as every kind's reads its code; the "?" chart reads "OTL other leave"; More ▾ reads "Other
     leave". The kind small under the name reads "Other leave", never the key (§10b row 7).
8. **The schedule's standby warning — DECIDED (Fable, D3231).** MAT, NPM and ADL must not read "Overseas + planned". The
   lead names the kind for those three — "MAT + planned: SC AM SPARE 07:00–13:00", "NPM + planned: …", "ADL + planned: …"
   (D3419, Q4c A; §6) — the rest of the line built as today's. **Overseas leave's own line stays letter for letter**, and so does
   every other warning: a hidden warning is remembered by its words (§2), so rewording OL's line would bring back every
   warning a scheduler had hidden for it, on published days too. A test pins OL's sentence byte for byte. The rule code
   (`LEAVE_FLY`) and the Logic page's check name do not change.
9. **The More ▾ menu on a phone** rises above the window's top and must not be cut by it (D3203's build note); it reuses
   the ⋯ menu's look (`MoreButton`), rows 38 tall (design D1706). **Its figures (his D3417, §8 Q7 A):** a
   kind tracked for that person shows, at its row's right, the same figure its leave button would show that day, read
   from the one place the buttons read it (`tracked` and the store's figure, §4.5); a kind on trust, and OTL always,
   shows its code and name only; a day holding one lights More with its code and figure ("EL 3 ▾"), or its code alone
   on trust ("MAT ▾").
10. **CSV import and export of the war:** none was found on this branch (§2). Step 1 re-checks after the day window and
    the multi-squadron work; if one exists then, it accepts the six codes and a round trip is tested.
11. **What a published schedule shows — DECIDED (Fable, D3231): nothing new is built; the existing rule is proved for
    the new kinds.** The new kinds are leave (`grp:'leave'`), so each existing door already treats them as leave.
    - **Filed, changed, moved or deleted over a published day:** an input change, so the day reads pending, its four
      sign-offs fall, and the issued face, the print and View-only Sched keep what went out until the next amendment
      (D178, D179, D189). From the war it waits for the next amendment the same way. One pending line a day.
    - **A leave of many weeks** makes every published day it covers pending at once, a published weekend duty day too.
      That is the rule working, not a fault; the walk shows it on three published days.
    - **Renaming an Other leave** is an edit of the input, so each published day it covers reads pending and the issued
      face keeps the old name until the amendment. A test proves both halves; if the issued face is found to redraw a
      title from the live input, that is a fault to fix in this job (to verify at step 5; not checked in this revision).
    - **Standby:** only the six new kinds get a standby flag, so no input that exists today changes how a published day
      is judged. A leave retyped LL → MAT on a published day where he stands an SC SPARE: the working copy raises the red
      line and the day reads pending; the published face stays frozen (D179). Walked.
    - **An undecided bid of a new kind under a weekend day that is then published** is kept and the day flagged, as any
      bid (`publishFlagsBids`). One test with a new kind.
    - **Counting, typing a balance and clearing one** write nothing the schedule reads. A test proves a clear and a
      recount leave every published day with nothing pending.
    - **A locked or protected week** refuses the new kinds at the doors that refuse leave today; any door this job adds
      (the name on a bid, the name on approval) asks the same test.
    - **OIL:** leave never earns and is never asked (D804), by `grp:'leave'`; a person on MAT is out of an ALL AVAIL crowd.
      One test each.

**Added 8 Dec 26 (chat 320), from §8's answers. Opus drafted §4.12–§4.14 from the full rows and the code as read;
§4.12 and §4.13 are high risk (who may change a figure; a figure the app works out), so a fresh Fable checked them
(§10d) — where §10d and these differ, §10d wins.**

12. **The balances lock — the member's own lock, the admin's unlock of one person, the switch (his D3260, D3262,
    D3264–D3268, D3410–D3412).** Today (`ui-contracts.md` §Lock for members, `store.ts balanceProblem` ~5576): one switch,
    "Lock for members" (`lw.config.balLock`, command `lw.balLock`), an admin's only; while on, a member's boxes go; the
    gate repeats it at the commit. What is built:
    - **One flag on a typed figure, `locked`,** beside `amount`, `cf`, `day`, `by`, `snap` (`TypedBal`): set on every
      figure a member's "Lock typed balances" locks, and on every figure an admin types in a member's box (D3267 — the
      admin's own row excepted); cleared on every row of every member when "Lock for members" is turned off (D3411,
      D3412: every kind, LVE and admin-typed figures too, no question, no figure changing). The tag on a locked figure
      reads from `by`: "Locked. Only an admin can change it." for his own, "Typed by Saber. Only an admin can change it."
      for an admin's (the latest admin to type it).
    - **The admin's unlock of one person (D3260, D3262):** while the switch is on, a set of unlocked people in
      `lw.config` beside `balLock`; set by "Unlock for Ranger" in his window or the padlock on his row (only an admin
      sees either, only while the switch is on — D3262's readings, now his); one press, no question, Undo takes it back.
      It ends when he presses his own "Lock typed balances" (U2), and turning the switch off and on again empties the set
      (U3). Other members see nothing of it; he sees "Unlocked for you by admin" (`words-r8c.json`). An unlocked person may
      retype a figure he had locked (D3266's point under A), so the unlock opens his own locked figures.
    - **OPEN — a reading, to put to him before step 4a (checked 8 Dec 26 by a fresh Fable, §10d; not decided here):
      does the admin's unlock of one person also open a figure an admin typed for him?** The drawings do not settle it:
      `img/r8c-d-U1`–`U3`, `r8c-p-U1`–`U3` and `r8d-d-R1`, `R2`, `r8d-p-R1` were drawn on 5 Dec, before card E4 (7 Dec)
      made an admin-typed figure a locked one, and show nothing of who typed a figure (six of the nine opened: U1 and U3
      on a desktop, U2 on a phone, R1 on both, R2 on a desktop; the other three are the same screens at the other size); `words-r8c.json` and
      `words-r8d.json` have no line for it. The rows pull two ways: D3412 adds to D3267 that an admin-typed figure "stays
      locked for the member until the switch is next turned off", which read alone says the unlock of one person does
      not open it; the refinement he answered "as fable says" (`fable-r10-refine.md`, its last list) recommends the
      opposite — "the same should hold for the unlock of one person … the two unlocks should not differ" — but names
      that line as the writer's own, "not asked of him", and D3412's row does not carry it.
      *Worked example:* "Lock for members" is on. Saber, an admin, typed 5 in Ranger's CCL last month. Today Saber
      presses "Unlock for Ranger" so Ranger can fix his own figures. May Ranger now change that 5?
      *Recommendation:* yes — the unlock opens every figure on his row, as the switch-off does, so the two unlocks work
      alike and an admin can hand one box back to one member without opening everyone's; an admin who wants a figure
      kept simply does not unlock him, or types it again after. *The other answer:* no — it stays the admin's until the
      switch is next turned off. **Step 4a does not start until he answers; the answer changes one line of the
      predicate below and one test.**
    - **Who may type or clear a member's box — one predicate, asked by the box, the store and the gate alike:** an admin
      always; the member only on his own row, only while he may type (the switch off, or he is in the unlocked set), and
      only a figure not `locked` — or, while he is in the unlocked set, a locked figure whose `by` is himself (and, if he
      answers the open reading yes, any locked figure on his row). `balanceProblem` gains it with its words ("Locked by
      admin" as today; a locked figure's tap tag as above); `perms.ts` repeats it for `lw.balance` and for the clear
      (§4.6). One function in `leaveyear.ts` beside `readTypedBalShape`, given the row as it stood, the switch and
      whether he is unlocked; the box, `balanceProblem` and the gate's probe (`LW_BAL`) all call it, none works it out.
    - **His "Lock typed balances" (D3264, words `words-r8d.json`):** on the Balances page bar ("Lock balances" on a phone
      if it does not fit) and in his person window; lit while any figure he typed is not yet locked; a figure counts the
      moment he leaves its box. Pressed while LVE's carried forward is empty, nothing locks and the tag "Nothing locked
      yet. Type carried forward, or 0 if none." shows. Otherwise the question "Lock LVE 24 (incl. 0 carried) and CCL 5?"
      names only what this press locks, "Only an admin can change them after.", buttons "Lock" and "Don't lock". One
      command, a member's own pid only, only figures he typed; Undo takes it back like any change of his (D3268: one
      press opens them, a second takes back his last typed figure; refused, naming who, where an admin has since changed
      that figure, as all Undo — D148).
    - **Carried forward stays empty until typed (D3264's reading A1):** today `setTypedBalance` writes `cf ?? 0`; the
      LVE row keeps `cf` absent until he types it (0 included), the box amber after Official bal while absent, never
      filled with 0 by itself. A stored-shape change: `data-schema.md`, `data-model.md` (D473). Every reader of `cf`
      treats absent as 0 for the sums (the figure itself does not move) — to list at step 4a.
    - **Nothing opens by itself on 1 January (D3265, D3410):** no January line, no "Unlock for 2027" (card E2b not built);
      the admin unlocks everyone by turning the switch off.
    - **A wrong locked figure (D3266):** the admin types the right one; it stays locked for him; no "Ask an admin" button
      or bell line.
    - **The switch's Undo (D3412):** Undo of a switch-off puts the switch and every lock back; refused, naming who, only
      where another admin changed a lock since.
    - **Gate and security:** three new or widened commands — the member's lock (own pid, own typed figures), the admin's
      unlock or lock of one person (admin only), the switch-off clearing every `locked` (admin only, the existing command
      widened) — each a `perms.ts` case, `data-model.md` §11 gaining each row, a security read (D1411).

    **How it is built — checked on the code and corrected by a fresh Fable (D3231, 8 Dec 26; §10d). Where a bullet
    above and this block differ, this block wins.**
    - **The `locked` flag is right, but the typed row has one exact shape today.** `readTypedBalShape` (`leaveyear.ts`
      ~195) refuses a row holding any field but `amount`, `cf`, `day`, `by`, `snap`, and the store and the gate both
      read rows through it. It gains `locked`, accepted only as `true` (absent otherwise), on every typed kind.
    - **A lock is not a typing.** The member's gate (`perms.ts` ~3648–3664) passes a forward write of his row only if
      it is typed by him, today, with the snapshot of now. A lock press written as a typing would be refused, or would
      re-date the figure and move it. So the lock is its own change: the row byte for byte as it stood, plus `locked`.
      The gate gains that one case — *before* is a row on his own line, not locked; *after* is the same row with
      `locked: true` — whoever typed it. Nothing else of a member's may set `locked`, and none may take it off, except
      his vouched Undo or Redo (below). A member's typing or clearing never writes `locked`.
    - **Set when someone else types it.** `setTypedBalance` writes `locked: true` whenever the typist is not the person
      himself — simpler than "an admin, his own row excepted", and the same thing, since only an admin can type in
      another's box. Typed over a figure the member had locked, it stays locked and `by` becomes the admin (D3266,
      D3267). The tag reads `by`: himself, "Locked. Only an admin can change it."; anyone else, "Typed by Saber. …".
    - **The unlocked people are one stored row each, never a list in the switch's row.** Chat 320 put the set in
      `lw.config` beside `balLock`, but his own "Lock typed balances" must end his unlock (U2), and `lw.config` is an
      admin's record at the gate (~3686): a member's command touching it is refused whole. So: one row per unlocked
      person, id the person (a small collection of its own, `lw.balopen`, or keyed rows as `rows.ts` keeps the
      switch's — the builder's choice, written in `data-schema.md`). An admin writes or deletes any; a member's command
      may only delete his own, and only in his lock command; he never writes one, except by his vouched Undo.
    - **The gate judges by what stood before the command.** "Open to him" is asked of the row's *before* image and of
      the switch and his unlock row as stored before the command, never of what the command leaves, so one forged
      command cannot unlock and type together. A member's command that also changes the switch is refused already.
    - **The order of the gate's checks for `lw.balance`:** another's row; no Leave War; a kind not typed; then a vouched
      Undo or Redo of his own (passes — it writes back images, and it opens nothing the switch closes); then the
      lock-only change (passes); then "open to him" for a type or a clear; then the typing's own checks as today; a
      clear as §4.6. Today the switch is asked before the Undo check; it moves into "open to him".
    - **His lock command** locks, in one command and one Undo: every figure on his row that is typed, open to him and
      not locked, and deletes his unlock row if he has one. **A reading, told to him with step 4a's report:** this
      includes a figure an admin typed that a switch-off has since opened — it is on his row and open to him, D3412 says
      his button is lit after a switch-off, and otherwise he could lock it only by typing it again. The question names
      exactly these figures. While the switch is on and he is not unlocked nothing on his row is open to him, so the
      button is not lit (a reading, the same report).
    - **Carried forward empty.** `cf` is already optional in the stored shape; only `setTypedBalance`'s `cf ?? 0`
      changes. `KindFigures` gains one flag, "carried forward not typed", worked out in `personFigures`; the Balances
      box, the person window, the lock's question and the tag read the flag, none reads `typed.cf` itself. The sums
      already read an absent `cf` as 0 (`runYears`). **A reading, to put to him with the open reading above:** an admin
      types Ranger's Official bal and leaves carried forward empty — the row is locked for Ranger, so he cannot type
      the carried figure, and by D3264's words nothing of his would ever lock. *Recommendation:* "nothing locks while
      carried forward is empty" applies only while the LVE box is his to type; where it is locked for him, his press
      locks the rest and the admin types the carried figure.
    - **The switch-off** (`store.ts` ~5705, `lw.balLock`) in one command: the switch, `locked` taken off every row of
      this war's people, every unlock row deleted — so off and on again leaves nobody unlocked (U3). No amount, day,
      typist or snapshot changes. Its Undo is the timeline's ordinary restore of those rows; it is refused, naming who,
      where one of them has changed since (D148), which is D3412's "another admin changed a lock since".
    - **The admin's unlock of one person** writes or deletes that one row; it never touches `locked` on his figures.
    - **Undo of his own lock (D3268)** writes back the rows as they stood: `locked` off, his unlock row back if the
      press deleted it. It passes the gate only as a vouched replay; where an admin has since typed one of those
      figures, or unlocked or locked him again, the timeline refuses it, naming who.
    - **Multi-squadron (§9):** the switch, the unlock rows and the switch-off's sweep are this war's own; re-check
      against the squadrons build that a man of another war's row is never swept.
    - **Tests added to step 4a:** a row with `locked` loads, one with `locked: false` or any other extra field does
      not; a lock leaves `day`, `by`, `snap` and the figure untouched; at the gate, a member's command that sets
      `locked` and changes the amount, takes `locked` off, writes his own unlock row, or deletes another's — each
      refused; his unlock row deleted outside a lock command refused; one forged command that deletes a lock and types
      refused; the lock-only change passes with the switch off, and while he is unlocked; his Undo of a lock passes and
      is refused after an admin typed that figure; a figure typed by an admin in an admin's own row not locked; the
      "carried forward not typed" flag for an absent `cf` and not for 0.
13. **A grade changed during the year (his D3269, narrowing D1490; D3412; D4237).** Today (`ui-contracts.md` §Grades,
    `setGradeDays`, `lw.grade`): a person's grade counts from the next 1 January. What is built:
    - Changing a person's grade moves his Official bal at once by the difference between the two grades' days for this
      year: Junior pilot (+33) to Senior pilot (+36) adds 3; lowered, takes it off. The app keeps, per person, the grade
      days his year's figure already holds, so a wrong tap to "No grade" and on to Senior still gives the difference from
      Junior, and a change and change back the same day lands where it started (D3412).
    - A first grade given during the year adds nothing until the next 1 January; a grade's "+ days" changed in the
      Grades window, or a grade deleted, changes nothing until then (D3412; D1490 stands for those).
    - The difference reaches a figure the member locked (a lock stops typing, never the app's own sums); War bal moves
      with it; carried forward does not; the box shows the Leave War's figure flash, no note, no bell line (D4237 as drawn).
    - History: under the grade line, "Official bal 24 → 27 (+3 with grade)", lowered "Official bal 27 → 24 (−3 with
      grade)"; no such line where nothing moved — a first grade, or an Official bal never typed (D4237).
    - Undo of a grade change takes the grade and its days back together, one command, its one "Undo — …" line as today.
    - **Where the days land — DECIDED (Fable, D3231, 8 Dec 26; §10d): an adjustment kept beside the typed figure, on
      the LVE typed row itself, as one new field. `amount`, `cf`, `day`, `by`, `snap` and `locked` are never touched.**
      - *Today* (`leaveyear.ts runYears` ~250, `gradeDaysOn` ~222): a typed LVE figure is whole for the year it was
        typed in; each later 1 January adds the days of the grade he held just before it. Nothing moves in between.
      - *Why not "the grade's days read per person"* (working the difference out from the grade history each time): the
        grade history and the typed row are both dated by the day only, so a grade changed and a figure typed on the
        same day cannot be put in order, and the app could not tell "typed 24, then made Senior" (27) from "made
        Senior, then typed 27" (27, not 30). A figure typed after a grade change is already whole and must not be moved
        again (the refinement he approved, D3412).
      - *Why on the row, not a record of its own:* typing Official bal writes the whole row afresh, so the adjustment
        goes with the figure it adjusted, by itself and in the right order — no member's command has to clear an
        admin's record. Undo of the grade change puts the row back as one of the command's images, and the timeline
        refuses it, naming who, where someone has typed that figure since (D148), which is the rule the refinement asks.
      - *The field:* `gadj`, on an LVE row only: for each year it holds, the days moved so far (`n`, a half or whole,
        either sign) and the grade days that year's figure now holds (`held`). `readTypedBalShape` accepts it in that
        one shape. Only the person-grade command (`setPersonGrade`, `lw.grade`, an admin's) writes it; a member's
        forward write of his row must carry none, and his lock-only change (§4.12) must leave it as it stood.
      - *The command,* when an admin changes a person's grade and he has a typed LVE row: `held` is the row's own for
        this year if it has one; else, for a figure typed in an earlier year, what this 1 January added
        (`gradeDaysOn`); else the days of the grade he had when the figure was typed (read before the command's own
        change); none if he had no grade. The new grade's days are those counting for this year — the grade's last
        "+ days" dated before this 1 January, or its first where the grade is newer than that (a reading of "the days
        that count for this year"; told to him). Then: to a grade, with something held — `n` moves by new less held,
        `held` becomes the new; to a grade, with nothing held (a first grade) — nothing moves, `held` becomes the new,
        so a second change the same year gives the difference (Fable's reading of the approved refinement's "the grade he
        was last moved to"; told to him with step 4b's report); to "No grade" — nothing moves and `held` stays, so a
        wrong tap put right lands where it started. A grade's "+ days" changed and a grade deleted write nothing.
      - *The sum:* `runYears` adds a year's `n` to that year's own leave (never to carried forward), for App bal and
        War bal alike; left unused it carries into the next year as any leave does. A later 1 January adds the grade's
        days as today, and that year starts with no `held` of its own.
      - *No typed LVE row* (never typed, or only an old opening): nothing is written and nothing moves; no history
        line. The figure typed later is whole. Old openings are demo data (D56).
      - *The history line's figures* are the Official bal the store shows before and after the command, written by the
        command, never by the caller.
      - *Known and accepted:* a figure retyped while he stands at "No grade" by a wrong tap has nothing held, so the
        tap put right adds nothing; the retyped figure is whole, and the admin types it right.
      - Stored-shape change: `data-schema.md`, `data-model.md` (D473); the gate is unchanged for an admin and refuses a
        member's `gadj`; the security read covers it (D1411).
14. **The "?" card as a chart (his D3418, narrowing D3209).** `TypeLegend.tsx` draws one top sentence, then per group a
    header with one column, "Stand by" (under it, in the first group only, "SC SPARE, AVALON, BB"), and per kind its code,
    its name, a tick or a cross, and a short line only where the row differs (ATT B, Meeting, Upchit, SANS
    Availability); the Leave group keeps its two blocks and order with a small gap, no block sentences; Upchit and SANS
    Availability carry no mark. The marks are derived, never hand-written: Stand by from `canSpare` (§2), with ATT B's
    cross and Meeting's tick as the drawing has them, a test comparing each mark to the engine's own rule. The card's
    group sentences (`groupRule`) and the round-12 sentences of D3209 are not built; the Logic page no longer reads the
    card's sentence (checked 8 Dec 26), so the card changes alone. Words: §6.

---

## 5. The build, in ordered steps (one branch; tests before code; the original app's 728 checks stay green)

Model per step (his D2255 by risk; D3231): **H** = high risk — Opus builds, a fresh Fable decides or checks the step
before it is committed; **M** = medium — Opus. Every step: a test that fails before the change, then the change, then the
affected test files; the full suite once per step group.

1. **Re-read and level (before anything).** §9. Bring `main` in. Re-check every line of §2 against the code as it now is.
2. **The catalogue (H) — the five kinds; Other leave waits for step 5.** MRL, MAT, NPM, SPL and ADL in `INPUT_META` (MAT,
   NPM, ADL `local:false`; MRL, SPL `local:true`), `schema.ts`, the war's `LEAVE_TYPES` with `countsEveryDay` and `inMore`,
   `KIND`, `CounterName`, `LABEL`, `BalKind` / `BAL_KINDS` / `KIND_COUNTER` / `KIND_CODE`, the derived-or-pinned literals
   (§4.1). OTL is left out until its name rule exists, so the branch never holds an Other leave that could be saved with
   no name (Fable). Tests: each kind's standby (`canSpare` false for MAT, NPM, ADL, OL; true for MRL, SPL); its colour
   family; its place in More ▾; the two catalogues and every literal agree; the published-day tests of §4.11 that need
   only the catalogue (pending on a published day; a bid under a published weekend day; never earns OIL); "All leave
   taken" unchanged by a MAT of many weeks (D3256); a typed figure refused for OTL as for OIL, at the store and the gate
   (D3257). The person window's own colour map `KIND` (`PersonWindow.tsx` ~48) and its `OTHER` list derived or extended
   in the same change, so the window cannot crash on a new kind; a render test opens it for a person holding every new
   kind with no balance typed (§10b row 6).
3. **Counting (H — decided, §4.4).** `chargedDays` per kind; EL changes. Tests, each failing first: Fri 11 – Mon 14 Dec
   2026 as CCL / MRL / SPL = 2, as EL / MAT / NPM / ADL = 4; a public holiday inside each; a holiday added after approval
   moves the CCL count and not the MAT count; a MAT across dates no period covers; a half day on a Saturday = 0.5; AM CCL
   + PM EL on a Saturday = 0.5, all of it EL's; CCL 08:00–11:00 and EL 11:00–12:00 on Sat 12 Dec charge EL 0.5 and CCL
   nothing, the same pair on a Monday charging CCL, two every-day kinds sharing a Saturday half charged once (D3425,
   §4.4); CCL 06:00–10:00 beside EL 10:00–14:00 on a Saturday charging EL 0.5; a typed EL figure not moved by a shared
   Saturday half approved before it was typed (the snapshot reads the every-day list, §4.4); `dayView`'s own `charges`
   unchanged for every caller; a medical cutting a MAT day on a Saturday — the "sick cuts leave" message reads the per-kind rule, not its own
   count beside `chargedDays` (§10b row 11); a pilot's
   15-day LL run broken by a MAT day, and a 15-day run with no other kind still charged every day; LL, OL and OIL on a
   weekend unchanged for a WSO; a tracked MAT balance going down by 4 for the first example, its Pending tag the same; a
   typed EL figure not moved by EL approved before it was typed, moved by EL approved after; a MAT day before his
   post-in date not counted; the Approvals line's day count; Days taken's new columns, a past period's EL included.
4. **On trust and clear-to-stop (H — decided, §4.5, §4.6).** `tracked`, the store command, the permission gate, the
   history line. Tests: an untyped CCL / MRL box plain, an untyped LVE amber; a CCL with only an old opening on trust, an
   LVE with only an old opening still typed; no below-zero question on a kind on trust, the question on a tracked one; no
   figure or dash on a kind on trust's button; type → tracked, clear → on trust, Undo and Redo of each, the figure after
   Undo equal to the figure before the clear; clear then type again; a member clearing a figure he typed and has not
   locked while he may type, refused for a figure he locked, for one an admin typed, while "Lock for members" is on and
   he is not unlocked, and on another's row (D3264, D3267); LVE refuses an empty box at the store; at the gate a member's
   forward delete of his LVE row refused, his Undo of a first LVE typing still allowed, a forged forward delete of a
   locked or admin-typed figure refused; the history's clear line "CCL balance 5 → cleared", apart from an Undo's, its
   "from" read from `tracked` (§10b row 12); LVE's typed line "Official bal 32.5 → 33", CCL's "CCL balance 3 → 4"
   unchanged (D3414); the cleared box plain, no note, its pending tag kept (D3419); nothing pending on any published day
   after a clear. **Tested together with step 4a, which this step's member rules read.**
4a. **The balances lock (H — §4.12; a permissions change).** The `locked` flag, the unlocked set, the one "open to him"
   predicate at the box, the store and the gate; the member's "Lock typed balances" and its question; the admin's
   "Unlock / Lock for Ranger" and the row padlock; the switch-off clearing every lock; carried forward kept empty until
   typed. A fresh Fable checks the step before it is committed. Tests, each failing first: a member locks LVE and CCL,
   both read plain, a tap shows "Locked. Only an admin can change it."; pressed with carried forward empty, nothing locks
   and the tag shows; the question names only what this press locks; an admin types 5 in his CCL, it is locked for him
   at once with "Typed by Saber. …", his lock button not lit for it; a wrong locked figure typed right by an admin stays
   locked; Undo takes back his lock, a second Undo his last figure, refused naming the admin where one changed it since;
   the admin unlocks Ranger alone while the switch is on — Ranger may retype his locked figures, Drifter may not; Ranger's
   own lock ends the unlock; switch off and on empties the unlocked set; switch off opens every member's every kind, LVE
   and admin-typed figures too, no figure moving, Undo putting every lock back; the padlock and "Unlock for Ranger" shown
   to an admin only, only while the switch is on; nothing opens on 1 January; at the gate, forged member commands — a
   lock of another's figures, an unlock of himself, a type or clear of a locked figure — each refused; the D3260 reading
   left open in §4.12, and the carried-forward reading beside it, answered before the step starts; the tests listed at
   the foot of §4.12.
4b. **A grade changed during the year (H — §4.13; a figure the app works out).** Tests, each failing first: Junior to
   Senior pilot on 10 Mar adds 3 to Official bal at once, War bal with it, carried forward unmoved; Senior to Junior
   takes 3 off; a first grade adds nothing until 1 January; a grade's "+ days" changed, or a grade deleted, changes nothing
   until then; Junior → No grade → Senior the same day adds 3, and back to Junior lands where it started; the history line
   "Official bal 24 → 27 (+3 with grade)" and "Official bal 27 → 24 (−3 with grade)", none for a first grade or a never-
   typed Official bal; a locked figure still moves; Undo takes the grade and its days back together, its one line; the
   typed row's snapshot untouched (§2). Each test names D3269, D3412 or D4237. From §4.13's decision: the grade
   command leaves `amount`, `cf`, `day`, `by`, `snap` and `locked` byte for byte; typed 24 then made Senior the same day
   reads 27, made Senior then typed 27 the same day reads 27; a figure typed in an earlier year and rolled over moves by
   the difference from what 1 January added; the days left unused carry into next year and carried forward this year
   does not move; a first grade then a second the same year adds the difference; a man moved to a grade made this year
   gets its first days; no typed LVE row, nothing written; Undo refused, naming who, after the figure was typed again;
   at the gate a member's row carrying `gadj` refused, his lock leaving it as it stood.
5. **OTL and its name (H — a stored field; decided, §4.7).** OTL's catalogue rows (`local:true`, `countsEveryDay`), then:
   `titledKind` holds OTL; the one "needs its name" refusal at every door of §4.7; the request record's `title` and
   `requestWords`; the approval door and the put-back; `Contrib`'s title; the Place door (D3416); the name carried across
   a change of days (D3424); the member's rename on a closed day (D3426); the kind tag (`inpKindTag`, `inputs.ts` 994)
   reading "Other leave" for OTL, never its key — tested on the Unavailable row, the Board row and the crew list (§10b
   row 7).
   **From §4.7 (the red team's rows 1–5 and 8, folded 8 Dec 26), in this order, each with its failing test first:**
   (a) list every place a request record is built or copied; (b) `otlNameProblem` and `titledKind`; (c) `readRecBody`,
   `requestWords`, `reqRunKey`, `setRequestWords` take the name — in the same commit that registers OTL; (d)
   `doorApprove`'s run test, `inputRowFor`, the `same` join, the put-back; (e) `absenceSignature`; (f) the change of
   kind, both ways; (g) the gate's two branches and `onlyChangesWords`. Their tests:
   - *Reload:* a named bid, saved and loaded again, keeps its name; approved, the Input is titled; put back and loaded
     again, the bid keeps it; Undo and Redo of each; a stored request of another kind carrying a `title` loads without it.
   - *Two names:* Mon 14 "Study leave" and Tue 15 "Exam leave" approved together make two leaves; approved one after
     the other, two; "Study leave" Mon 14 and Wed 16 with "Exam leave" Tue 15 approved between them joins neither; two
     days of the same name still join into one; Approvals lists the two names as two lines; a remark typed on one name's
     run does not reach the other's.
   - *Rename:* a bid's name changed at the name box changes its whole run in one Undo; Place with a new name over his
     own Other leave bid renames it, with the same name does nothing; an emptied name is refused and the old one stays.
   - *The Inputs page to the war:* an approved "Study leave" renamed "Exam leave" on the Inputs page shows the new name
     on the war's box and day list with no reload; a remarks-only edit still rebuilds nothing.
   - *Change of kind:* "Study leave" changed to Course saves a course with no title, and to LL a leave with none; a
     Course titled "Staff course" changed to Other leave shows an empty name box and is refused until a name is typed;
     Undo of each brings the old kind and its name back; Course to Training keeps its title.
   - *The gate, forged member commands:* an Other leave input and an Other leave bid each with no name, with spaces
     only, with "OTL", with "other leave", with 5,000 letters and with a name not normalised — each refused; a valid
     name passes; a bid of LL carrying a `title` refused; on a closed day his pending Other leave's name changed passes,
     the same command also changing its code or state refused; his vouched Undo of a rename passes.
   Tests: OTL counts every day and may stand by; no save without a name at each door, a forged member command included
   (the refusal "Blocked: Other leave needs its name. Type which leave it is.", D3419); "OTL", "other leave" and spaces
   count as no name; Place greyed while the box is empty, Place, Enter and Done each placing it, closing first placing
   nothing, the same in the drag window and on a swap's second tap; Ranger's "Study leave" Mon 14 – Wed 16 Dec shortened
   to Mon 14 – Tue 15 keeps its name and loses its remark and Document, on the grid, the day window and the Inputs page,
   changed to LL drops the name; Ranger renames his pending "Study leave" to "Exam leave" on a closed day, saved on
   leaving the box, nothing about who is away changing, no bell line, the history line written; the name reaches the Input on approval and
   returns to the bid on a put-back; a rename on the Inputs page shows on the war; a change of kind away drops it; a name
   holding markup prints as typed letters everywhere; the bell and the history name it; a rename over a published day
   reads pending and the issued face keeps the old name (§4.11).
6. **The war's screens (M).** The leave block 7 + More ▾ (all three windows, and the day window's cards if built); More lit
   with the code, and a tracked kind's figure on its row and the lit button (D3417, §4.9); the name box under the block
   for OTL with its "Place" button (D3416); the Legend's "Other leave" line and "How days are counted" section; the
   grid's colours; Balances — MRL, MAT, NPM, SPL and ADL five more columns after CL, no OTL column, the group heading
   still "Other leave", desktop and phone alike, the phone's pinch fitting the whole row (D3415), the phone's
   carried-forward heading "INCL. CARRIED" on two lines (D3259), the lock's controls (§4.12); Days taken with the five
   and OTL; the person window, My leave, Approvals. Tests per screen; the drawing check against the approved drawings at
   his iPhone's and a desktop's size (D1494) — the round 7, 8d, 10, 11 and 12 pictures named in §6.
7. **The Inputs pages and the schedule (M; the warning's words H — decided, §4.8).** Type list, calendar colours, the "?"
   card as a chart (D3418, §4.14), the Logic page's "Standing by" line (D3419), the schedule's standby warning words.
   Tests: each chart mark equal to the engine's own rule for its kind; the top sentence and each row's line as §6; no
   block sentence drawn; the Logic line as §6; the warning reads "MAT + planned: SC AM SPARE 07:00–13:00" (NPM, ADL
   alike), not "Overseas"; overseas leave's own warning sentence byte for byte as today, and a warning hidden for it
   before the change still hidden after; the drawing check against `img/r13-p-chart-C.png`.
8. **Words in — every sentence of §6 as he approved it (D3419, look only).** Each wording is held by a test naming
   D3419 (or its own ruling, where §6 names one), so the build is finished only when every row of §6 has its test (the
   look-only rule, D3241, D3243).
9. **Documents and the table list, same change** (D473, D140): `engine-rules.md` (input types, counting, standby),
   `ui-contracts.md` (leave block, Balances, Legend, §Lock for members, §Grades — their "NOT BUILT" lines made built),
   `data-schema.md`, `data-model.md` (catalogue, typed kinds, the OTL name field, the clear, the `locked` flag, the
   unlocked set, carried forward absent until typed, the grade days kept per person; §11 the new commands),
   `feature-impact.md`, `word-list.md` ("Lock typed balances", "Place", "Stand by"), `file-map.md`, the notifications
   register (the new bell wording), the Leave War's rulings page (each ruling marked built).

---

## 6. The words, as he approved them (nothing owed; each held by a test at step 8)

Every sentence below was drafted by Opus, adjusted by a fresh Fable (D2441), drawn on the real app and approved by him;
none is reworded at the build. Round 12's are look only (D3419): their source is
`docs/mock/2026-12-04-leave-types/words-r12.json` — **its keys run one letter behind the cards** (`q4b` is card Q4c …
`q4g` card Q4h), and so do the pictures `img/r12-*-Q4b` … `Q4g`. The test for each names its ruling. The draft list this
section replaced (8 Dec 26) is in git, at commit 66406bcf2.

| # | Where | The words | Ruling, source |
|---|---|---|---|
| 1 | The "?" card's top sentence | "Anyone on a type below gets a red warning on the schedule if planned to fly, on a sim, on a ground or duty row, or on SC MAIN, unless the line under the type says otherwise." | D3418; `draw-round13.mjs` (shape `lean`), `img/r13-p-chart-C.png` |
| 2 | The chart's column | "Stand by", under it in the first group only "SC SPARE, AVALON, BB"; a tick or a cross per kind; Upchit and SANS Availability no mark | D3418 |
| 3 | The chart's row lines (only where a row differs) | ATT B: "May still stand a duty, sit a sim, or take a ground slot or an AVALON or BB desk. Not SC MAIN, because it may require him to fly." · Meeting: "On SC MAIN this is only an amber advisory." · Upchit: "Not an absence. Closes a medical-down period: records the date he is fit to fly again. Needs the medical document attached." · SANS Availability: "Not an absence. The boxes ticked say which events he is available for, and when." | D3418; `draw-round13.mjs` `RM` |
| 4 | The chart's kinds | each code then its lower-case name as today ("OTL other leave", "MRL marriage leave", "MAT maternity leave", "NPM no-pay maternity leave", "SPL shared parental leave", "ADL adoption leave"); Leave in two blocks — LL, OIL, CCL, PL, FCL, EL, CL, MRL, SPL, OTL; then OL, MAT, NPM, ADL | D3418, D3209, D3210 |
| 5 | The schedule's standby warning, MAT / NPM / ADL | "MAT + planned: SC AM SPARE 07:00–13:00" (with a reason: "… Reason: baby due 6 Jan"; AVALON: "MAT + planned: AVALON DUTY 19:00–07:00"; no times: "MAT + planned: AVALON NIGHT MAIN (no times yet)"); NPM and ADL alike; overseas leave's own line and the flying line ("On leave + planned: VL BFM (T/O 13:00)") letter for letter as today | D3419 (Q4c A); `words-r12.json` `q4b` |
| 6 | Other leave, the Inputs window | Type list row "OTL"; title box empty with "Which leave? (needed)"; saved with no name, at every door: "Blocked: Other leave needs its name. Type which leave it is." | D3419 (Q4d A), D3416; `q4c` |
| 7 | Other leave, the war | name box placeholder "Which leave? (needed)"; its button "Place"; More ▾ row "Other leave" | D3416; `words-r11.json` |
| 8 | The kind beside an Other leave's name (the day's card, the schedule's row, the crew list) | "Study leave" with "Other leave" small under or beside it, never "OTL" | D717, D3227; `q4c` `kind` |
| 9 | The Legend's colour line | "Other leave: CCL, FCL, PL, CL, EL, MRL, MAT, NPM, SPL, ADL, OTL" | D3212, D3419 (Q4e, shown); `q4d` |
| 10 | The Legend's "How days are counted" | "Weekends and public holidays are not counted. An Off day is." (CCL, FCL, PL, CL, MRL, SPL — and LL, OL, OIL); "Every day is counted, weekends and public holidays too" (EL, MAT, NPM, ADL, OTL); last, "Pilots only: LL or OL on 15 or more days in a row, weekends included, is counted every day. A half day or another kind of leave breaks the run." The first line's wrap keeps "An Off day is." together | D3214, D3230; `fable-l10-words.md` |
| 11 | The bell, Other leave | "Fri 11 – Mon 14 Dec · Study leave (OTL) approved · Saber"; moved "Fri 11 Dec · Study leave (OTL) bid moved to Thu 17 Dec · Saber"; changed "Tue 10 Feb · LL bid changed to Study leave (OTL) · Saber" and back; a long name as typed; the other kinds by code ("Mon 4 Jan – Fri 23 Apr · MAT approved · Saber") | D3419 (Q4g A); `q4f` |
| 12 | The Logic page's line, renamed "Standing by" | "A man on leave may still stand by on SC SPARE, AVALON or BB. Overseas leave or duty (OL, OD), MAT, NPM, ADL or a medical code (HL, OML, ATT C, ATT B) may not: that is a warning. ATT B may still take an AVALON or BB desk. A row that flies has no such allowance." | D3419 (Q4h A); `q4g` |
| 13 | The change history, a cleared box | "CCL balance 5 → cleared"; the box goes plain, no note, no hover | D3419 (Q4f A); `q4e` |
| 14 | The change history, a typed Official bal | "Official bal 32.5 → 33" (other kinds keep "CCL balance 3 → 4"; the carried-forward line unchanged) | D3414; `words-r10.json` `typed` |
| 15 | The change history, a grade changed during the year | under the grade line, "Official bal 24 → 27 (+3 with grade)"; lowered "Official bal 27 → 24 (−3 with grade)"; none where nothing moved | D4237; `words-r10.json` `line` |
| 16 | The amber line when an Other leave's days change | as any leave's: "…removes its remarks and Document."; changed to another kind, the name not named | D3424, D3037; `q6` `amberA` |
| 17 | The member's lock | button "Lock typed balances" ("Lock balances" on a phone if it does not fit); with carried forward empty "Nothing locked yet. Type carried forward, or 0 if none."; question "Lock LVE 24 (incl. 0 carried) and CCL 5?", "Only an admin can change them after.", buttons "Lock" / "Don't lock"; a locked figure's tag "Locked. Only an admin can change it." | D3261, D3264; `words-r8d.json` |
| 18 | An admin's figure in a member's box | tag "Typed by Saber. Only an admin can change it." | D3267; `words-r9.json` `byAdmin` |
| 19 | The admin's unlock of one person | "Unlock for Ranger" / "Lock for Ranger" (his window, the row padlock's label); the member sees "Unlocked for you by admin" | D3260, D3262, D3264; `words-r8c.json`, `words-r8d.json` |
| 20 | The phone's Balances heading | "INCL. CARRIED" on two lines (the desktop's "INCL. CARRIED FWD" and the person window's "incl. … carried fwd" unchanged) | D3259 |

**Not built, though drawn in some round:** the card's two block sentences and the other groups' sentences (D3209's,
narrowed by D3418 — `q4a` in `words-r12.json`); overseas duty's "out of reach"; round 8's "Save and lock" words
(`words-r8.json`); card E2b's January line, "Unlock for 2027" and its question (`words-r9b.json`, D3410); round 9's
"Ask an admin", its bell line, "Type your 2027 …" and its Undo refusal (`words-r9.json` — D3266, D3268 chose the other
way); "Official bal +3" (D3412's words, narrowed by D4237); the Q6 B amber lines that name the name.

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
  **Added by Fable:** a MAT of three weeks laid over three published days, a published weekend duty day among them (each
  reads pending, the sign-offs fall, the issued face unchanged, clears on the amendment); an Other leave renamed over a
  published day; a leave retyped LL → MAT on a published day where he stands an SC SPARE; a warning hidden for an
  overseas-leave man on standby before the build still hidden after it; an EL of Fri–Mon taken in a past period, its
  Days taken before and after; a typed EL figure with EL approved before and after the typing; a box emptied by a slip
  and brought back by Undo, the figure the same; a box cleared for a person who had an old opening; a member trying to
  empty his LVE box; an Other leave swapped in over another leave by the second tap; an Other leave dragged over several
  people; a name of 40 letters on a phone's grid tap, card and bell; a group leave of a new kind.
  **Added 8 Dec 26 (chat 320), from §8's answers:** an Other leave placed by Place, by Enter and by Done, and a window
  closed before Place; an Other leave shortened on the grid, the day window and the Inputs page (name kept, remarks and
  Document gone); a member renaming his pending Other leave on a closed day; More ▾ with a tracked EL ("EL 3 ▾") and a
  kind on trust; the Balances page's five new columns and "INCL. CARRIED" on his iPhone, pinched to the whole row; the
  member locking his figures (with carried forward empty, then typed), an admin typing in his box, the admin unlocking
  him alone by the row padlock and by his window, his own lock ending it, the switch off and on, Undo of each; a grade
  changed Junior to Senior pilot mid-year and back, its history lines; an EL beside a longer CCL on a Saturday morning;
  the "?" chart on a phone and a desktop.
- **Gates:** GitHub's run green; `npm run rulecheck` names each ruling.
- **Code reads:** Astra and a fresh, blind Opus (D790), a fresh Fable (high risk), and a security read (D1411) of the
  clear, the tightened delete at the member's gate, the member's lock, the admin's unlock of one person, the switch-off
  clearing every lock, the grade's days, and the Other leave's typed name wherever it is printed or saved;
  every claim written as a failing test before it counts. Each reader's brief carries the D56 exclusion: a figure that
  differs only for leave already stored in the demo data is not a finding.
- **Then** fixes, re-walk what they touched, the evidence sheet with its `Walk:` line, his look, "merge live".

---

## 8. Questions for him (put before the build, each with a worked example, a picture and a recommendation)

**All answered, 4–8 Dec 26 (rounds 7–12). Each answer is folded into §0, §3–§7 (chat 320, §10c); the record of each
question below is kept as it was asked, for the history.**

**Answered 4 Dec 26 (round 7, relayed by chat 267):** Q1 A — the new kinds stay out of "All leave taken" (D3256); Q2 A —
no Other leave balance box, Days taken only (D3257); Q8 A — for CCL, FCL, PL, EL and CL only a figure typed in TALON
tracks the kind, LVE keeps its old openings as typed, as §4.5 proposed (D3258). Q10 is set aside by his own idea, a
member's "Save and lock" (card Q12 on the round's page), not yet answered. Redrawn 5 Dec 26 as card E1 on his
ideas: figures kept as typed, carried forward amber until typed, a lock button he presses — "Lock typed balances" (D3261)
— and the admin unlocking one person (D3260); the phone heading "INCL. CARRIED" (D3259). E1 answered A on 7 Dec 26, with
the unlock of one person and the padlock on every row as drawn (D3264); round 9 puts what it leaves open. E2, 7 Dec 26: on 1 January nothing he locked opens by itself, an admin opens it (D3265); how is put to him. E3 A: a wrong locked figure the admin types right, nothing new (D3266). E4 A: an admin's figure is locked for the member at once (D3267). E5 A: Undo takes back his own lock (D3268). E2b, 7 Dec 26: no January line; the admin unlocks every member at once whenever he chooses by turning "Lock for members" off, which clears every member's own lock (D3410, D3411), every kind, LVE and admin-typed figures too, no question (D3412); a person's grade changed during the year adds the difference to his Official bal at once (D3269). **Rounds 10–11, 7 Dec 26, "All as recommended" (chat 311):** G1 A, the grade change's history line "Official bal 24 → 27 (+3 with grade)", none where nothing moved (D4237, narrowing D3412's words); G2 A, a typed figure's history line "Official bal 32.5 → 33" (D3414); Q3 A, Q5 A and Q7 A below (D3415, D3416, D3417).

- **Q1 — Do the new kinds join "All leave taken" (LVE TOT)?** Today it is LL + OL + OIL + CCL + FCL + CL + PL, his own
  grouping; EL is not in it. Example: a MAT of many weeks would put one person's LVE TOT far above everyone else's year of LL and OL (no
  policy figure is written here — D3201).
  Recommendation: no, as EL — the figure compares the leave people bid for; a figure column of their own is not added
  either.
- **Q2 — May an admin type a balance for Other leave?** Other leave mixes kinds nobody planned for, so one balance across
  them means little. Recommendation: no balance box for OTL; its days show in Days taken only. (A fresh Fable named this a
  reading D3200 and D3206 would otherwise settle.)
- **Q3 — answered A, 7 Dec 26 (D3415): five more columns after CL, desktop and phone alike, the phone's pinch fitting the whole row.** **Q3 — The Balances page with six more columns.** Drawn on his iPhone and a desktop before building (D1625): today's
  "Other leave" group widens from 5 to 11 (10 if Q2 is "no"). Recommendation drawn with it.
- **Q4 — answered 8 Dec 26 (round 12, "All as recommended", chat 315): the "?" card a chart, one Stand by column (his idea, card C1 A — D3418, narrowing D3209); the other words as drawn, `raptor-port/docs/mock/2026-12-04-leave-types/words-r12.json` (D3419, look only).** **Q4 — The words of §6**, drawn, in one round.

**Added by Fable's revision (each his to answer; none is decided in §4):**

- **Q5 — answered A, 7 Dec 26 (D3416): a "Place" button at the name box's right, greyed while empty; Enter or Done the same.** **Q5 — How is an Other leave placed on the Leave War once its name is typed?** When it happens: an admin or a member
  taps a day, opens More ▾ and picks Other leave, a few times a year. Every other leave button places the leave at one
  tap; Other leave cannot, because its name is required, and the approved drawing shows the name box with nothing to
  press. Example: Saber (admin) taps Wed 9 Dec on Ranger's row, picks Other leave, types "Study leave". Recommendation: the
  pick places nothing and puts the keys in the name box; Enter (the phone keyboard's Done) or a small "Place" button at
  the box's right places it; closing the window first places nothing. The same on a swap by the second tap (D2897) and
  in the drag window. Drawn on his iPhone and a desktop first (D1625).
- **Q6 — answered A, 8 Dec 26 (D3424): the name stays; remarks and Document go.** **Q6 — Does an Other leave keep its name when its days are changed?** His D3037 says any change to a leave removes its
  remarks and Document. The name is typed in a box of its own and is the leave's title (D3227), so whether it goes too is
  a reading. Example: Ranger's "Study leave", Mon to Wed, is shortened to Mon and Tue. Recommendation: the name stays
  (without it the leave could not be saved at all), the remarks and Document go as for every leave; a change to another
  kind drops the name, since only Other leave has one.
- **Q7 — answered A, 7 Dec 26 (D3417): yes, at the row's right and on the lit More ("EL 3 ▾"); a kind on trust code and name only.** **Q7 — Does a tracked kind show its figure in its More ▾ row?** D3203 left this open. Example: an admin has typed 5 for
  Ranger's EL; he opens More ▾. Recommendation: yes, the figure at the row's right as a leave button shows it, and on
  the lit "EL ▾" button; a kind on trust shows its code and name only. Drawn with Q5.

**Added by the host after Fable's revision (chat 254):**

- **Q8 — Does a balance carried over from before TALON keep a kind tracked?** When it happens: once, when the squadron
  moves onto TALON and an admin enters each person's opening figures. Today an opening entered that way counts as typed
  (the agent's reading under D2746, written "not checked with him"), so the kind is tracked. Example: Ranger's CCL opening of 6 is
  entered at the move; with the new rule, is his CCL tracked (a figure, the below-zero question) or on trust until an admin
  types a figure? Recommendation (Fable's, §4.5): for CCL, FCL, PL, EL and CL only a figure typed in TALON tracks the kind,
  so clearing the box can always put it back on trust; LVE keeps today's rule. Today's openings are demo data (D56).

**Added from the red team (§10b; each his to answer):**

- **Q9 — answered A, 8 Dec 26 (D3425): the every-day kind is charged first on a weekend half.** **Q9 — An every-day leave beside a free working-days leave on a weekend.** When it happens: rarely, two leaves on one
  Saturday. Example: Ranger has CCL 08:00–11:00 and EL 11:00–12:00 on Sat 12 Dec. Alone the EL counts half a day; with the
  CCL beside it, today's one-payer-per-half rule lets the longer CCL take the morning and the weekend rule then frees it,
  so the EL counts nothing. Recommendation: the EL still counts its half (every-day kinds are weighed first for a weekend
  half, one charge per half kept) — D3207 says "every day they are on". (Astra 3, Opus F7.)
- **Q10 — May a member clear his own balance box, putting that kind back on trust?** Example: an admin typed 5 for Ranger's
  CCL so it is tracked; Ranger, while the Balances are unlocked, empties the box. D3206 names the admin; a member may type
  his own figure today (D1489). Recommendation: no — clearing is an admin's, since it undoes an admin's choice to track
  and hides the figure from Approvals; a member may still type a figure. (Opus F4.)
  **Part answered by E1 A (D3264, 7 Dec 26):** a figure he locked only an admin changes or clears; one he typed and has
  not locked he may change or clear while unlocked. Q10's own example, a figure an admin typed: **answered by E4 A (D3267, 7 Dec
  26)** — locked for him at once; he never clears it.
- **Q11 — answered A, 8 Dec 26 (D3426): yes, as he may change its remarks.** **Q11 — May a member rename his pending Other leave after bidding has closed?** Example: Ranger's Other leave "Study
  leave" is pending, bidding closed; he wants "Exam leave". Recommendation: yes, as he may change its remarks then — the
  name is words, not days; an admin sees the change in the history. (Opus F1.7.)

**Told to him, not asked (in §0):** EL already taken is recounted the new way; whoever may type a figure may clear it (a
member never a figure he has locked — D3264);
the LVE box is never cleared; a rename of an Other leave over a published day reads pending.

---

## 9. Before the build starts — what may have changed under this plan

- **The multi-squadron work:** transfers carry a person's leave, typed balances and inputs (D2136, D2163) — check the new
  kinds and the OTL name ride it; each squadron's holiday list (D2195) is what `nonWorking` reads for counting.
- **The new day window** (`2026-11-28-lw-day-window-plan.md`): its leave cards draw "the eight leave buttons"; by D3203
  they draw this block. If the day window is built first, step 6 changes its cards too; if after, its plan reads "this
  block". Its swap of kind by a second tap (D2897) must offer the More ▾ kinds.
- **[LEAVE-CHANGE-STARTS-CLEAN] (D3037):** a changed leave of a new kind loses its remarks and Document as every leave does.
- Bring `main` in and re-run §2's checks before step 2.
- **Added by Fable:** re-check the four facts the decisions of §4 stand on, since the two builds ahead touch them — that
  every figure still reads `chargedDays` and nothing counts leave days beside it (§4.4); that a typed figure's snapshot
  is still kept before any weekend rule (§4.4); that a bid's remarks and Document still ride `requestWords` and the
  replaced-bid notice still exists or is gone (D2957 — §4.7); that a hidden warning is still remembered by its words
  (§4.8). If any has changed, the decision resting on it goes back to a fresh Fable before its step.
- The day window gives a member Move, Delete and swap on his own approved leave: each of those doors must ask the "needs
  its name" refusal and keep the name across a change of days, dropping it only on a change of kind (D3424).
- **Added 18 Dec 26 (chat 472, bringing this plan to `main`):** who builds, reads and walks is not this plan's to say.
  Its model and reader lines (§0, §5's H / M marks, §7) were written 4–8 Dec 26 and predate the rulings that now
  govern them; at build time follow the general rulings page, §Models and readers, as it then stands.

---

## 10. The plan's own reads

- Fable's revision (D3231): §10a, added by Fable.
- Red team: Astra and a fresh Opus, each blind (§10b), every finding checked against the code and the rulings, what was
  done with each written here.

## 10a. Fable's revision (4 Dec 26)

A fresh Fable, who did not write the draft, read the plan, the full rows of the rulings in §1 (with D716, D717, D1489,
D2746, D3027, D3037), the Leave War's seam file, the earlier design read and the day-window plan's §0 and §2, then the
code first-hand: `charge.ts` whole; `dayview.ts` (the charges and `annualFull`); `leaveyear.ts` (the kinds, the snapshot,
`typedOrStart`, `notTyped`, Days taken); `codes.ts` (the kinds and colours); `warrecs.ts` (the request record);
`store.ts` (`balanceProblem`, `setTypedBalance`); `perms.ts` (the balance gate); `changelines.ts` (the balance lines);
`inputs.ts` (`INPUT_META`, `canSpare`, `inputRuleText`, `titledKind`, `titleOf`); `validate.ts` (the three standby
warnings); `belowzero.ts`, `LeaveButtons.tsx`; and a search of every file naming FCL, CCL or EL.

**Every change, one line each**

1. Header: says the plan is revised and where the decisions sit — so the red team knows what was decided, not drafted.
2. §0 point 4: says EL already taken is recounted, with the Fri–Mon example, and that LL, OL, OIL and the pilots' rule
   are untouched — he would otherwise meet changed past figures unwarned.
3. §0 point 5: says Undo brings a cleared figure back, the LVE box is never cleared, and who may clear — the draft left
   all three unsaid.
4. §0 point 6a, new: what a published day shows — D3231 names it as a high-risk step and the draft's §0 gave it half a line.
5. §0 questions list: three questions added (Q5–Q7).
6. §2: thirteen facts added, each read on the code — the draft's §2 did not hold the facts its own §4 rested on.
7. §3: seventeen roll-call rows added — My leave, the figure helpers, the grid's own figures, Approvals' day count, the
   OIL tracker, the day window's swap, the drag window, a group leave, publishing over a bid, the published day, a locked
   week, the type filter, D3037's line, a person's delete list, the old openings, the tests' saved rows, and the pages
   that must not change. The FCL search found no screen the draft's table missed beyond these.
8. §4.1: two catalogues named and pinned to each other, not "one"; six new counter names — the engine's table and the
   war's are separate files, and a leave is charged only through a counter name.
9. §4.4 decided: the one change in `chargedDays`, kind by kind, the run logic untouched. Checked: a mixed weekend day
   really is charged per kind (a list per date, each with its code); the pilots' run never meets an every-day kind (a
   run day holds only LL / OL; an EL of 15 days is not a run today and is simply every-day after).
10. §4.4: the shared-half edge named and kept; every-day kinds need no holiday list; the snapshot keeps a typed EL figure
    still — three things the draft did not examine.
11. §4.5 decided: `tracked` for a kind other than LVE is "a typed row stands", an old opening no longer counting — the
    draft's rule could not be cleared for a person with an old opening. **This sets aside, for CCL, FCL, PL, EL and CL,
    the agent's reading under D2746 that an old opening counts as typed; it is not a ruling of his, and LVE keeps it.**
12. §4.5: the full list of readers of `notTyped` (the draft missed My leave, the figure helpers and the drag window).
13. §4.6 decided: clearing is safe for Undo, the history, permissions and a member’s view on the conditions written there; the
    member's gate is tightened so a forward delete of an LVE row is refused — today any delete of his own row passes.
14. §4.7 decided: the name sits on the war's request record only while the leave is a bid, on the path remarks and the
    Document already take; once an Input exists its title is the one home. The draft said this loosely and added "a new
    optional field" without naming the existing path, the put-back, the escaping or the empty-name cases.
15. §4.8 decided: overseas leave's warning sentence is not reworded — a hidden warning is remembered by its words, so the
    draft's "names the kind's code" for every kind would have un-hidden warnings on published days.
16. §4.10: says no leave CSV was found, in place of an open note.
17. §4.11, new, decided: what a published schedule shows — nothing new built, the existing rule proved for the new kinds,
    with the long leave, the rename, the retype on standby, the bid under a published weekend and the locked week named.
18. §5 step 2: Other leave leaves the first catalogue step and enters with its name rule in step 5 — so no nameless
    Other leave can exist on the branch between steps.
19. §5 steps 3, 4, 5, 7: the tests each decision needs, written out.
20. §6: OL's line kept; three wordings added (the cleared-balance history line, the kind beside the name, D3037's line).
21. §7: thirteen walk scenarios added; the security read widened to the gate and the typed name; the D56 exclusion put in
    the readers' brief.
22. §8: Q5 (how an Other leave is placed — the drawing shows nothing to press), Q6 (the name and D3037), Q7 (a tracked
    figure in the More ▾ row, left open by D3203) — each his, so asked, not decided.
23. §9: the four facts to re-check after the two builds ahead, and the day window's new member doors.

**Not changed, and why:** the six codes, the block, the colour, the two counting groups, the standby split and the build
order after multi-squadron are his rulings as written (D3201–D3214, D3227, D3229, D3230, D3202). Q1–Q4 stand as drafted.
No official leave figure is written anywhere in the plan (D3201).

**Could not check**

- The running app: nothing was run or walked; every fact here is from reading the code.
- Whether a published day's issued face draws an input's title from what was issued or from the live input (§4.11's
  rename line) — left as a test at step 5.
- `matrixrowparts.ts`, `myleave.ts`, `balancefigs.ts`, `approvals.ts`' balance column and `BidPicker.tsx` /
  `SelectSheet.tsx` were found by search as readers of `notTyped`, not read line by line.
- `PersonWindow.tsx`, `BalancesPage.tsx`, `Chrome.tsx`, `TypeLegend.tsx`, `notices.ts`, `inputscal-model.ts` and the
  draft's line numbers for them: taken from the draft, spot-checked only where a search touched them.
- The multi-squadron branches and the day window's build: this branch holds neither, so §9 stands in for them.
- The drawings other than `r5-p-L9-named.png` were not opened.

## 10b. The red team (4 Dec 26) — Astra and a fresh Opus, each blind

Both read the revised plan at commit a2350d460 with one brief, read only. Their reports, whole:
`docs/superpowers/briefs/2026-12-04-leave-kinds-redteam-astra.md` (6 findings) and
`…-redteam-opus.md` (9 findings). The host (chat 254) checked each against the code; "confirmed" below means read
first-hand by the host. **Where this section and §2–§5 differ, this section wins until a fresh Fable folds it into
those sections (owed before step 5 — D3231: the name path is a high-risk decision).**

| # | Finding (who) | Verdict | What the plan now says |
|---|---|---|---|
| 1 | Other leave's name is dropped on reload: `readRecBody` (`warrecs.ts` ~346) copies remarks, till, docIds, stamps — not a title (Astra 2, Opus F1.1) | confirmed | Step 5 adds title decoding to `readRecBody` (trimmed, ≤ `TITLE_MAX`) in the same change that registers OTL; test: named bid → save → reload → name kept → approve → Input titled; put-back then reload; Undo/Redo. |
| 2 | Two differently named Other leaves join into one, keeping the first name: `reqRunKey` (`store.ts` ~3667), the run in `doorApprove` and its `same` join to a neighbouring approved Input (`sync.ts` ~705) ignore the title (Astra 1, Opus F1.2–1.4) | taken (both readers, same cause) | Step 5: all three comparisons, and Approvals' grouping and the grid's joined bar, compare the normalised title for OTL; same-name joining kept. Tests: different names approved together, separately, and a day bridging two; the walk adds adjacent different names. |
| 3 | No way to rename a bid; picking Other leave again with a new name is ignored; a taken-back approval does not carry the name back (Opus F1.5–1.6) | taken | Step 5: the name box edits the request's title (a words change, as remarks); the put-back door copies the Input's title to the request. Q11 asks whether a member may rename after closing. |
| 4 | "Needs its name" never reaches the member's commit gate: `inputBreach` (`perms.ts` ~1053/~3545) and the `lw.cell` branch check ownership, not content; `commitNewInput` is a separate path (Astra 5, Opus F2) | taken | §4.7's "and so the member's commit gate" is wrong. Step 5: one predicate `otlNameProblem(type, title)` asked by create, edit, the Input-command branch and the request-command branch of `perms.ts`, and approval; vouched Undo/Redo unchanged. Tests: forged member commands with no name, spaces only, "OTL", "Other leave", 5,000 letters, a valid name. Security read covers it. |
| 5 | A rename on the Inputs page does not reach the war: `absenceSignature` (`absences.ts` 322) leaves out the title (Opus F3) | confirmed | Step 5 adds the title (for OTL) to the signature; test: rename on Inputs → the war's box and day list show the new name without a reload. |
| 6 | The person window's own colour map `KIND` (`PersonWindow.tsx` ~48) has no fallback; adding a kind to `OTHER` crashes the window (Astra 4, Opus F5) | confirmed | Step 2 derives or extends both `OTHER` and that `KIND` in the same change; a render test opens the window for a person with every new kind, no balances typed. |
| 7 | "Other leave" beside the name prints "OTL": `inpKindTag` (`inputs.ts` 994) returns the type key (Opus F6) | confirmed | Roll-call rows for the Unavailable row, Board row and crew list become MISSING; step 5 makes the kind tag read the kind's name for OTL ("Study leave · Other leave"), D717. |
| 8 | Changing away from OTL keeps its name when the new kind takes a title (Course, Duty): `titleOf` and the type-change handler look only at the destination (Astra 6) | taken | Step 5: leaving OTL drops the name, to any kind, Undo bringing it back; commitment-to-commitment titles unchanged. §8 Q6's reason reworded: Other leave is the only *leave* that has a name. |
| 9 | The weekend shared-half edge: an every-day kind beside a longer free working-days kind costs nothing (Astra 3, Opus F7) | his to answer | Now §8 Q9; §4.4's test that pinned the edge waits on his answer. |
| 10 | A member clearing his box is the owner's call, not "told" (Opus F4) | his to answer | Now §8 Q10; §0 point 5 and §4.6 follow his answer; until then step 4 builds the admin's clear only. |
| 11 | "Sick cuts leave" works its cost out beside `chargedDays` (Opus F8) | taken | §2's "every figure reads the one function" corrected; step 3 makes that message read the per-kind rule; test with a MAT day cut by a medical on a Saturday. |
| 12 | The balance history line's "from" still reads `notTyped` (Opus F9) | taken | Step 4: the line's "from" reads `tracked`. |

Not a finding under D56 in either read: nothing above rests only on stored demo data. Readers owed: none — Astra and the
fresh Opus both read (D1770); Fable's fold-in of rows 1–5 and 8 is owed before step 5.

**Folded 8 Dec 26 (chat 320):** rows 6, 7, 11 and 12 by Opus into §3, §4 and §5 (steps 2, 3, 4, 5); rows 9 and 10, his
answers D3425 and D3264 / D3267, into §4.4, §4.6 and steps 3, 4. Rows 1–5 and 8 by a fresh Fable (§10d). Where this
table and §2–§5 now differ, §2–§5 win.

**Rows 1–5 and 8 folded 8 Dec 26 by a fresh Fable (§10d),** each read on the code first: row 1 → §4.7 "It survives a
reload"; row 2 → "Two names never join into one leave"; row 3 → "Renaming, and the name coming back"; row 4 → "The
member's commit gate"; row 5 → the last point of "Renaming"; row 8 → "A change of kind" (found wider than reported:
it holds into OTL as well as out of it); their tests in step 5. All twelve rows are now folded; nothing in this table
is still owed.

## 10c. Chat 320's fold of §8's answers (Opus, 8 Dec 26)

Every change, one line each; the rulings read in their full rows first.

1. Header: says the plan is brought up to date and where the fold sits.
2. §0: points 2, 3, 4 and 5 state the answers (More's figures, Place, the name kept, the rename after closing, no OTL
   box, out of "All leave taken", the weekend half, the lock in full, older figures on trust, the phone heading, five
   columns); new point 5a, a grade changed during the year; point 7 the chart; the questions paragraph says all are
   answered; the risk paragraph names the lock and the grade's days for the security read.
3. §1: D3209's row narrowed by D3418; fifteen rows added for D3256–D3269, D3410–D3412, D3414–D3419, D4237, D3424–D3426.
4. §3: six rows changed (the "?" chart, the Logic line, the standby words, Balances, LVE TOT, D3037's line), two by
   §10b row 7 (the kind tag), six added (the member's lock, the row padlock, the switch-off, the grade, the history
   words, More's figures).
5. §4.1: OTL never a typed kind (D3257); no new kind in "All leave taken" (D3256).
6. §4.4: the shared-half point rewritten as D3425 states it, with where it is built — `dayView` picks the payer and does
   not know the date, so it gains a "weekend or holiday" flag from its caller (read first-hand); a check left for step 3.
7. §4.5: Q8 settled by D3258; OTL never tracked.
8. §4.6: the gate and a member's clear follow D3264 and D3267 (never a locked or admin-typed figure, only while he may
   type); the history words "→ cleared" and "Official bal"; what the box shows after a clear.
9. §4.7: Place (D3416), the name across a change of days (D3424), the rename after closing (D3426), the words (D3419).
10. §4.8: the MAT, NPM, ADL lead's words. §4.9: More's figures (D3417).
11. §4.12 new, the balances lock; §4.13 new, a grade changed during the year; §4.14 new, the "?" chart — drafted from
    the full rows and `ui-contracts.md`, `store.ts balanceProblem` / `setTypedBalance` read first-hand. **One reading
    left open in §4.12** (whether the admin's unlock of one person also opens a figure an admin typed for him) — to check
    against card E1's drawings at step 4a, else put to him.
12. §5: steps 2–8 carry the answers' tests; new steps 4a (the lock) and 4b (the grade); step 8 makes every §6 row a test.
13. §6: replaced by the approved words, twenty rows, each with its ruling and source, and what was drawn but not built.
14. §7: the walk's new scenarios; the security read widened to the lock and the grade.
15. §8: a line saying every question is answered and folded. §9: D3424's answer for the day window's doors.

**Not changed:** the six codes, the block, the colour, the counting groups, the standby split, the build order (D3202).

**Could not check:** the running app (nothing was run); the drawings of cards E1 and Q4 were not reopened — their words
come from the approved `words-*.json` files and the full rows.

## 10d. Fable's fold of §10b rows 1–5 and 8, and its check of §4.4, §4.12, §4.13 (8 Dec 26)

A fresh Fable, who wrote none of this plan (D3231). Read first: §0, §2, §4, §5, §6, §10b, §10c; both red-team
reports' findings as the table states them; the full rows of D3260–D3269, D3410–D3412, D4237 and D3425; the Leave War page's
lock and grade lines through those rows. Then the code first-hand: `warrecs.ts` (`RequestRec`, `requestWords`,
`readRecBody`); `store.ts` (`reqRunKey`, `setRequestWords`, `setRemarksOn`, `balanceProblem`, `setTypedBalance`, the
switch); `sync.ts` (`doorApprove` whole, its `same` join); `perms.ts` (`onlyChangesWords`, `inputBreach`, the member's
`inputs`, `lw.cell` and `lw.balance` branches, the admin-only list); `absences.ts` (`leaveKey`, `absenceSignature`,
`inputRowFor`); `inputs.ts` (`titledKind`, `titleOf`, `inpLabel`, `inpKindTag`) and every reader of the two title
helpers; `dayview.ts` (`payerFor`, `dayView`, the second-half rule) and every caller of `dayView`; `charge.ts`
(`chargedDays`); `leaveyear.ts` (`snapshotOf`, `readTypedBalShape`, `typedOrStart`, `gradeDaysOn`, `runYears`,
`personFigures`); `ui-contracts.md` §Lock for members. Nothing was run.

**Every change, one line each**

1. §4.7 restructured under headings (where the name lives; one normaliser, one refusal; reload; two names; renaming;
   change of kind; the gate; his rulings), so it reads alone. Chat 320's bullets for D3416, D3424, D3426 and D3419 are
   unchanged, under "His rulings on it".
2. §4.7, row 1 (confirmed): `readRecBody` gains the title, for an OTL request only, normalised, in the commit that
   registers OTL; `requestWords` gains it. Added: `requestWords` is called in only two places, so step 5 starts by
   listing every place a request is built or copied.
3. §4.7, row 2 (confirmed): `reqRunKey`, `doorApprove`'s own run test and the `same` join compare the name;
   `inputRowFor` is handed it. Added: `leaveKey` is deliberately not given the name — a rename is a change of words.
4. §4.7, row 3 (confirmed): `setRequestWords` and its patch gain `title`, run-wide, one Undo; Place over his own Other
   leave bid with a new name renames it; the put-back copies the Input's title to the request.
5. §4.7, row 5 (confirmed): `absenceSignature` gains the name for OTL only.
6. §4.7, row 8 (confirmed, and wider): the fault holds both ways — a Course titled "Staff course" changed to Other
   leave would become a leave of that name with nobody typing it. Decided: a change of kind into or out of OTL starts
   with an empty name box; the save never falls back to the record's old title across that change.
7. §4.7, row 4 (confirmed): the sentence "the shared save and so the member's commit gate" is removed as wrong. The
   gate asks `otlNameProblem` itself in `inputBreach` and in the `lw.cell` branch, requires an already-normal name
   (so 5,000 letters is refused) and no `title` on a request of another kind; `onlyChangesWords` gains `title` so
   D3426's closed-day rename passes — without it the gate would refuse the rename his ruling allows.
8. §4.7: corrected a small claim — `titleOf` drops only a title equal to the key "OTL"; "Other leave" is caught by
   the new predicate, not by `titleOf`.
9. §5 step 5: the build order (a)–(g) and six groups of tests for rows 1–5 and 8.
10. §4.4 shared half: chat 320's "weekend or holiday" flag passed into `dayView` replaced (item A below).
11. §5 step 3: three tests added (the 06:00–14:00 pair, the snapshot, `charges` unchanged for every caller).
12. §4.12: the open reading written out with its sources, a worked example and a recommendation, still open (item C).
13. §4.12: the predicate's bullet names the one line the open reading changes, and its one home in `leaveyear.ts`.
14. §4.12: a new block, "How it is built — checked on the code and corrected" (item B below), with step 4a's added tests.
15. §4.13: the last bullet replaced by the decision — where the grade's days land (item D below).
16. §5 steps 4a and 4b: point at the new tests; 4a also waits on the carried-forward reading.
17. §10b: a note under the table — rows 1–5 and 8 folded, where each went; all twelve rows now folded.

**What was wrong in the host's sections, and what changed**

- **A. §4.4 — the flag into `dayView` cannot be built as written.** `dayView` has twelve callers outside the tests;
  most hold no holiday list, and the views are built once and charged later. Decided instead: `dayView` is untouched;
  its charging becomes one exported function; `chargedDays`, which already knows the date, runs it again over the
  every-day kinds alone on a non-working, non-run day. Same result for his Saturday example, no caller changed.
  **Also found:** the snapshot (`snapshotOf`) reads the working-day list, so a typed EL figure would have moved by 0.5
  for a shared Saturday half approved before typing; it now reads the every-day list on a date non-working at typing.
  One residue named and accepted (a holiday made or unmade later on such a day).
- **B. §4.12 — five corrections.** (1) The typed row has one exact stored shape that refuses any new field; it must
  be widened for `locked`. (2) A lock cannot be written as a typing: the gate would refuse it or re-date the figure;
  the lock is its own change, the row byte for byte plus the flag. (3) The unlocked set cannot live in `lw.config`
  beside the switch: the member's own lock must end his unlock, and that record is admin-only at the gate — one row
  per unlocked person, a member deleting only his own, only in his lock command. (4) The gate must judge "open to
  him" by what stood before the command, and the Undo check must come before it. (5) `locked` is set whenever the
  typist is not the person, which is the same as chat 320's rule and simpler. The switch-off, the admin's unlock,
  Undo of each and carried forward kept absent were checked and stand, with their mechanics written out.
- **C. §4.12's open reading — not settled by the drawings or the rows; left open, not decided.** Card E1's pictures
  (`r8c-*`, `r8d-*`: six of the nine opened, the words files of both read) were drawn two days before an admin-typed figure became a
  locked one and show none. D3412's row says such a figure "stays locked … until the switch is next turned off"; the
  refinement he approved recommends the unlock of one person opens it too, but names that as the writer's own, not
  asked of him. Put to him before step 4a, with the example and the recommendation (yes, the two unlocks alike).
- **D. §4.13 — decided: an adjustment on the LVE typed row itself (`gadj`), amount and snapshot never touched.**
  Reading the days per person from the grade history fails: both are dated by the day only, so "typed, then made
  Senior" and "made Senior, then typed" on one day cannot be told apart. On the row, a fresh typing drops the
  adjustment by itself, and Undo's refusal after a retype comes from the timeline as it stands.

**Readings named, for the host to put or tell (none decided here as his)**

1. *To put before step 4a:* does the unlock of one person open an admin-typed figure (item C).
2. *To put with it:* an admin types a member's Official bal and leaves carried forward empty — may the member still
   lock his other figures? Recommended yes; by D3264's words alone he never could.
3. *To tell, step 4a's report:* his lock also locks an admin-typed figure a switch-off has opened; the button is not
   lit while the switch is on and he is not unlocked.
4. *To tell, step 3's report:* an every-day leave on a weekend counts as if the working-days leaves were not there
   (CCL 06:00–10:00 beside EL 10:00–14:00 on a Saturday: EL 0.5).
5. *To tell, step 4b's report:* a first grade then a second the same year adds the difference; a grade made this
   year counts its first days for this year.

**Could not check**

- The running app; no test was run. Every fact is from reading the code on this branch, which holds neither the
  multi-squadron build nor the day window (§9 stands in).
- The put-back door's own lines in `sync.ts` (where the request is rebuilt from the Input) and the other places a
  request record is built: named for step 5's first task, not read line by line.
- The grid's joined bar, My leave's and the person window's lists: whether each joins neighbouring days by a test of
  its own — left to step 5's search.
- `InputWindow.tsx` ~977 and `inputedit.tsx` ~1498, ~2365: read as the search printed them, not in their full handlers.
- How `rows.ts` would store one row per unlocked person; `store.ts setPersonGrade`'s body beyond its first lines.
- `ui-contracts.md` §Grades and the Leave War rulings page were read through the full rows and the contract's lock
  section, not line by line.
- Whether he was shown the refinement's last list (the line on the unlock of one person) when he answered "as fable
  says": the row does not say, which is why item C stays open.
