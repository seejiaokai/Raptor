# Round 13 — the "?" card as a chart: a fresh Fable's design read (8 Dec 26)

His question: *"what if we redesign Q4a window which explains most of these in words into like a chart like with ticks
and remarks? Is it neater and easier to understand on the rules of the app?"*

## For him — the answer in plain words

**When this matters.** Someone filing an input taps the "?" beside Type to see what a code means. A scheduler opens the
same card to check whether a man on, say, MAT can still be put on standby. Both look up one code and want one answer.
It is opened now and then, not all day.

**Short answer: yes, but only for the one thing that really differs. Recommended: a combination (picture C).**

What I found when I filled the chart in from the app's own rules:

- Almost every type gives the same answer to three of the four questions. Planned to fly: a red warning for every
  type. Planned on a sim, a ground row or a duty: a red warning for every type except ATT B. Planned on SC MAIN: a red
  warning for every type except Meeting, which is only amber.
- The one thing that changes from type to type is **standing by** (SC SPARE, AVALON or BB). That is also what your
  rounds 4, 5 and 12 have all been about.

So a full chart of four columns (picture A) is about 120 marks, some 90 of them red crosses, to say three things. It
is honest and it lines up neatly, but it reads as a wall of red, and the eye has to hunt for the few marks that differ.
On your iPhone it fits without sideways scrolling, but only with small three-line headings, and Apple's wider letters
leave little room.

**Picture C, the one I would build:** one sentence at the top says what every type shares ("Planned to fly, on a sim,
a ground or duty row, or on SC MAIN: a red warning for every type below, unless its row says otherwise."). Then one
column of ticks and crosses, headed Stand by. A short remark sits only on the rows that differ: ATT B ("May still stand
a duty, sit a sim or take a ground slot, and an AVALON or BB desk.") and Meeting ("On SC MAIN only an amber
advisory."). Upchit and SANS Availability say "Not an absence" and carry no mark.

Why C is neater and easier than the sentences of round 12:
- You run your eye down one column and see at once who can stand by. No sentence to read, no "but may still" against
  "and cannot" to tell apart.
- The long line that was repeated in words on four groups is gone. The card is a little shorter than round 12's.
- ATT B's missing standby answer (card Q4b) is answered by its own cross, with no extra sentence.
- The names have more room, so fewer wrap on a phone.

What it costs:
1. **The layout you approved in round 5 changes.** The Leave group keeps its two blocks and their order (those who
   may stand by first, then OL, MAT, NPM, ADL), but the two sentences heading them go; a small gap and the ticks
   turning to crosses mark the split.
2. **Round 12's cards Q4a and Q4b fall away.** Their reworded sentences would not be built. One card replaces both.
3. **Two reasons leave the card:** "because it is a real commitment, not academics" (why a course or an appointment
   is red on SC MAIN) and overseas duty's "out of reach". The marks still show the rule; only the why goes.
4. **"Cannot be planned" becomes "a red warning".** The app does not stop a scheduler placing a man on leave; it
   places him and shows a red warning. The chart says that plainly. It is a change to words you approved, so it is
   yours to accept.
5. **A little more to build** than swapping sentences: a new layout for the card and drawn tick and cross marks, with
   tests. Small, low risk; it changes no rule.
6. The new top sentence and the remarks are my drafts. They go through the usual words check before they are built.

Not a cost after all: I was told the card and the Logic page share one sentence, so a chart would change both. I
checked: the Logic page no longer reads it. The card can change by itself. The Logic page's "Standing by" row (card
Q4g) stays as round 12 has it.

**The pictures** (each the whole card, on the real app):
- Today, as built: `img/r12-p-Q4a-today.png`. Round 12's reworded sentences: `img/r12-p-Q4a-A.png`.
- **C, recommended — will build:** `img/r13-p-chart-C.png` (iPhone), `img/r13-d-chart-C.png` (desktop).
- A, the full four-column chart — not built: `img/r13-p-chart.png` (iPhone), `img/r13-d-chart.png` (desktop).
- B, each rule drawn once as a strip on its block — not built: `img/r13-p-chart-B.png`. Tried and set aside: taller
  and boxier than today's card.

**Your choice:**
1. **C** (recommended): one sentence, one Stand by column, remarks on ATT B and Meeting.
2. **A**: the full chart, four columns.
3. **Round 12's sentences** as drawn, no chart.

## For the host

### The marks and the columns
- A tick: no warning. A cross: a red warning (`add('hard', …)`). The amber triangle: an advisory (`add('adv', …)`).
  Never colour alone: three shapes, in the app's own `--ok`, `--hard`, `--adv`. Drawn marks, no glow, no emoji.
- Nothing here is a refusal: "everything plants, warning after" (`engine/avail.ts`, the comment at about line 434).
- Columns of A: **Fly** (a flying seat) · **Sim, ground, duty** (a sim seat, a ground or programme row, a duty desk) ·
  **SC MAIN** (a standby shift that does not fly) · **Stand by** (SC SPARE, every AVALON and BB seat, and the AVALON
  and BB desk).
- Phone: both A and C fit 402 wide with no sideways scroll (lesson 41). A's mark columns are 37px each with stacked
  8.5px heads; C's one column is 74px. Drawn in Chromium on Windows: A's heads are the part to measure on his iPhone.
- On a desktop the card is as narrow as on a phone (about 400 wide inside the input's window), so one layout serves.

### Every cell, with the line that makes it true
Paths are `D:\raptor-work\311\app\raptor-port\src\engine\`. `inputs.ts`: `INPUT_META` 471–567, `canSpare` 591
(`local && grp !== 'med'`), `canWork` 641, `shiftHardInput` 646. `validate.ts`: the flying loop 1000–1019, the
non-flying events loop 1048–1076, rows with no times 1083–1098, AVALON / BB seats and desks 1110–1123, the SC SPARE
1443–1456.

| Kinds | Fly | Sim, ground, duty | SC MAIN | Stand by | Why |
|---|---|---|---|---|---|
| LL, OIL, CCL, PL, FCL, EL, CL | red | red | red | none | Fly: 1000–1019, every input on a flying seat is `hard` (`LEAVE_FLY`). Work and SC MAIN: 1069–1076 `hard`; `canWork` false so 1052 does not return; `isUnavail` true so the amber branch at 1055 is skipped. Stand by: `local:true`, `grp:'leave'` → `canSpare` true → returns at 1445, 1113, 1088. |
| MRL, SPL, OTL (new) | red | red | red | none | Not in the code yet. From the plan: leave kinds that may stand by (D3208, D3210), so as LL. |
| OL | red | red | red | red | As LL, but `local:false` → `canSpare` false → `hard` at 1454–1456 (SC SPARE), 1120–1122 (AVALON / BB), 1092 (no times). |
| MAT, NPM, ADL (new) | red | red | red | red | Not in the code yet. From the plan (D3208): closed to standby as OL is. The build needs a way to say "on the island but may not stand by", which `local` alone cannot. |
| HL, OML, ATT C | red | red | red | red | `grp:'med'`, `work:false`. Fly 1016 (`DNIF_FLY`); work and SC MAIN 1069–1076; `canSpare` false by `grp !== 'med'`. |
| ATT B | red | none | red | red; desk none | `work:true`. Fly 1016. Work: `if(canWork(inp.type)&&e.kind!=='shift')return` at 1052, and 1095 for rows with no times. SC MAIN: the same line lets a shift through to `hard`. Stand by: `canSpare` false (med). AVALON / BB desk: `if(sa.work&&canWork(inp.type))return` at 1114, and 1089. |
| Upchit | — | — | — | — | Not an absence: `inputFlags` (`inputs.ts` 1028) leaves it out of every check. |
| Training, CSE, Attach, Personal, Appointment, Duty, Event, Other | red | red | red | none | `grp:'act'`, `shiftHard:true`. Fly 1018 ("Conflict"). Work 1069–1076. SC MAIN: `shiftHardInput` true, so the amber branch at 1055 is skipped → `hard`. Stand by: `local:true`, not med → `canSpare` true. |
| Meeting | red | red | amber | none | No `shiftHard`. SC MAIN: 1055–1067, `add('adv','SHIFT_SOFT', … "Overlaps standby")`. Else as Training. |
| OD | red | red | red | red | `grp:'duty'`, `local:false`: `isUnavail` true → `hard` on a shift; `canSpare` false. |
| SANS Availability | — | — | — | — | Not an absence (`grp:'sans'`); its own availability checks are another matter (`sansGate`, `avail.ts`). |

### What I could not settle, or changed in the drawing
1. **"Cannot be planned" against "a red warning".** Today's card and D3209's approved words say "cannot be planned";
   the app plants and warns. The chart's key and C's top sentence say "red warning". A reading of mine, his to accept
   (cost 4 above).
2. **The one source.** `inputRuleText` is read only by `ui/TypeLegend.tsx` now (and two tests). `ui/logic-html.ts` has
   no type table since the Logic page's rewrite (D928); it has only the hand-written row `spare` at line 192, which
   card Q4g rewords. D3209's row and the scheduler page's line "what each leave or absence type costs is one sentence
   from one source" predate or overstate this; the comment above `inputRuleText` says "until the Logic page's rewrite".
   A chart would retire `inputRuleText`'s sentences (or keep it for the remarks only) and its guard test.
3. **The six new kinds' cells are from the plan, not the code.**
4. **A standby line that flies** (D1996; `!e.flies` at 1055): a Meeting inside it is red, not amber. Neither chart
   says so; today's card does not either.
5. **A commitment already landed on the Ground Programme with its own times** does not flag from the input
   (`inputFlags`, `acc==='g'` and not all day); its ground row carries the conflict. The cells hold either way.
6. **Words changed in the drawing, all drafts:** the built names' dashes became commas ("medically down, cannot report
   to work"); ATT B's, Meeting's, Upchit's and SANS Availability's remarks; the key; C's top sentence; "Stand by:
   SC SPARE, AVALON or BB." None has had its words check (D2441). "Type" in C's sentence follows the card's own title.
7. **Order.** Leave keeps D3209's two blocks. The Duty group keeps the Type list's order, so OD's cross sits among
   ticks; moving OD to the foot would make the column cleaner but leaves the list's order — not drawn.
8. **Column heads repeat on each group** so they never scroll out of sight; nothing is pinned. In C the small
   "SC SPARE, AVALON, BB" stands under the first head only.
9. **Rulings a build of C would touch:** D3209 (its two sentences replaced, its blocks and order kept), D3208 and
   D3210 (unchanged in meaning), round 12's Q4a and Q4b (withdrawn). A new look, so drawn first (D1625): done here.
10. The script: `draw-round13.mjs` beside this file (shapes `grid` = A, `B`, `lean` = C). Nothing in the app changed.
