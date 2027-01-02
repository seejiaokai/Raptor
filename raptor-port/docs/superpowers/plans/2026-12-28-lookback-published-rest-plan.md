# The published record's look-back fixes: what is left, and how it is built (chat 620, 28 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B2 of `../briefs/2026-12-22-look-back-fix-briefs.md` (on `claude/lookback-notes-569`). It cuts
`2026-12-24-lookback-published-fix-plan.md` (the old plan, same branch) to what `main` at `2dc7bd4d8d` still does wrong, and plans R2-7 and
R2-9, which no plan covered. **He has given his go for this job** (28 Dec 26). High risk (the published record): FULL check. Branch
`claude/lookback-published`, off `main`. Nothing goes live without his "merge live".

## 1. What was run on this base (28 Dec 26, single test files on his PC)

| Fault | On `main` | Here |
|---|---|---|
| R2-1, R2-4, R2-8, R2-10, R2-11 | cured (chat 615's run of the 42) | no step; the old plan's §1, §4, §5 are dropped |
| R2-5, R2-6, their own tests | pass | no step; the old plan's §2 is built by the pending count's lookup (`ui/pendlist.ts historyFor`) |
| R2-5b, B and E | **fail**: "To go out" names Saber where Hunter deleted or rejected the man's own part | step 1 |
| a day note deleted or dragged, then Undo | **fail**: the bubble puts one note's lines on another | step 2 |
| R2-3 | **fails**: no line for the red box, Info only, a new order | step 3 |
| R2-7 | **fails**: Stores put back still reads "1 pending", and the names stay fallen | step 4 |
| R2-9 | **fails**: a changed brief lead makes a day with an empty flying line pending | step 5 |

**The three cases never run in "who made this change":** a saved plan and an older version already have tests on `main`
(`ui/pendwho.test.tsx`: "a plan switched back to", "the published version loaded back"). A day template: a published day refuses one (D96), so it
cannot name anybody there. **An EOD version is not built anywhere in the app** (searched `src`), so nobody can meet it today.
"Another week, a note dragged" failed only in the scratch file's full run: the test before it left its week in the stash. Run alone it
passes.

## 2. Step 1: a man's own part deleted or rejected by another (R2-5b)
**Cause.** `personEdit` explains "Hex taken out" by the shared input's own people line, which is Saber's: he cut Hex out. The part Hunter
deleted is another input, whose id the item no longer carries.
**The lines hold what is needed.** The cut writes, in one step: `inp:<shared>:people` (Hex out) and `inp:<part>` `['','1']` with `sub` Hex. A delete
writes `inp:<part>` `['1','']`; a reject `inp:<part>:filed` `['','r']`; a move off the day takes the part's day away.
**Fix.** In `personEdit`, for a man off an input with no part standing (`it.own` absent): from the line that took him out, find the part made
for him in that same step: **of the kind and title the shared input had on that line** (the rule of `changesjump.ts partsNow`: it keeps out the sick
leave that did the cutting) **and filed onto THIS day**. If the step that took the part off the day also filed another piece of the same kind for him on this
day, follow that piece, and so on through each later split (`partsNow` already walks this way). **Where a part was made for him, stands no more, and no line
says who took it, nobody is named** (Astra, find 2): a Delete posting that runs by itself removes his part and writes no line, and Saber, who only gave him the part, must not
be named for his going. No new history line is added for it. Read only this day's facts (day, filed, people), never `record`, which is set whatever the day. Of the facts that say that part is off the day (deleted, moved off, rejected, he taken out of it) take the
**earliest that still stands**: that act took him off; a later one (a rejected part then deleted) changed nothing on the day. It wins over the cut.
Rulings: D99, D119, D4585 ("names whoever made the change that stands").
**Tests** (`ui/pendwho.test.tsx`, new block): B and E as saved; moved off the day; rejected by Hunter then deleted by Ranger: Hunter; rejected, put
back, deleted: the deleter; Undo of the delete: Saber's cut again, "his own now"; Redo; reload; two men cut out, one part deleted; the control F; an ATT C
that cut him out of a shared LL, then deleted by Hunter: still Saber's; a posting-out trim, whose piece is on earlier days; a part Mon to Fri split by an ATT C on
Wednesday, its Thu–Fri piece deleted by Ranger: Thursday's line is Ranger's. **From chat 621:** its
build lets a member who filed the input delete or change it again after a scheduler has added people (D4239), and keeps the filer (`by`) when a member takes the
filer out (D4492). So the lookup reads neither `by` nor who may act, and one test has a member delete the part: the member is named.

## 3. Step 2: a day note's lines after an Undo
**Cause.** A note's line is stored by its place on the day (`dn:4.1`). A delete or a drag renumbers the stored lines (`elogRemap`); an Undo puts the
note back and renumbers nothing. A template or another plan replaces the notes and renumbers nothing either.
**Fix, at the root.** Every line of a note already keeps the note's lasting id (`pl: note:<rid>`). The place is worked out when it is read, by one
function in `engine/editlog.ts` (`lineKey`): on the loaded week's day of that date, where that note stands now; nowhere if it is gone. Its readers:
`elogFor`, `elogAllFor`, `elogKeySet`, `elogGroups`, the changes window (`linesOf`, `entryOf`, `itemOf`) (`words`, `entriesOf` too), its tap (`changesjump.ts jumpOf`) and the phone's
"Tap a gold dot" hint (`ChangesWindow.tsx anyDots`, which asks for a key and would promise a dot that is not there: it asks the dots' own set). `elogRemap` leaves such a line
alone, so the saved history is no longer rewritten. A line with no `pl` (kept before 12 Dec 26, demo data) is renumbered as today.
**Beware:** a deleted note's line keeps its stored key, where today it is blanked. It must still be listed, not pressable, and wear no dot; every
reader that asks only "is there a key" is checked (`histclass.ts` stamps as the line is written, so it does not move).
**Tests** (new `ui/notelines.test.tsx`, from chat 592's file): delete and Undo, drag and Undo, Redo, reload after each; three writers; the other week
alone; a template applied and a plan switched on a draft day; the controls.

## 4. Step 3: the red box, Info only and a new order (R2-3)
**The words are his already, not put to him again** (D4135, D4078; `../briefs/2026-12-15-c406-by-detail/design-v2/words/final.md`): "VL BFM · #2 · red box off → on",
"Ground · SODB · information only no → yes", "AM · order changed". Auto sort's line is built (D4571).
- **Marks** (`lflag`, `pflag`, `drflag`, `srflag`, `grflag`, `pinfo`, `grinfo`; an input's own row has its line already). Changed from the old plan: since
  D4572 a cancel carries its row's key and stands under the row's own name in the changes window, a press going to the row. A mark does the same:
  key, `pl` `mark:flag:<row key>` or `mark:info:<row key>`, `pv`. Without it the line would stand under "The day". One test, `isMark`,
  beside `isCx` in every place that asks it: `itemOf` (or a jet's red box is tagged "#2 remarks"), `entryOf`, the bubble's `nameOf` and `chgHTML`, the story's
  filter. The window's red-box and Info-only lines are in the drawing too: he has been shown only a cancel under its row's name.
- **Orders**: every mover (arrows, a row drag, a section's Auto sort, Sort all) asks one helper for the day's lists before and after, and the lists
  that differ **as drawn** are named: `pl` `order:<kind>[.<parent row ids>]`, the order unit's own address (`units.ts listOrders`), never its words, which two lists
  can share ("VL BFM" twice on a day) and a rename changes; several joined by `|`. `pv` is one pair of strings, each a JSON list of the lists' row ids in `pl`'s
  order. The words are for `lbl` alone. No line where nothing moved. In-time lines dragged keep their own line; moved by Auto sort or Sort all they write none,
  so they are among the lists compared there, or an Auto sort that moves them alone would lose the line it has today (`ui/changes-kept.test.tsx`). Lists: a wave's name (its lines), a line's name (its jets), "Flying waves", "Duties" (whole blocks, moved by Sort all), "Duty block · …", "Sim · OFT", "Programme", "Ground", "Day notes".
  They stand under "The day", as Auto sorted's does.
- **"To go out" then names them:** a mark by its own fact (`boxEdit` compares the red box and Info only apart from the name and the CX); a new order **pair by
  pair**, as `peopleOrderEdit` does: of the rows on both the issued day and today, for each pair standing the other way round now, the newest line, not undone, that turned that
  pair from the issued order to today's; the newest of those is named. (The whole list compared would name Hunter, who only dragged a line of his own to
  the top, for Saber's swap.) For Ground, pairs the times alone explain are left out (`groundReordered`). An order that came with a switched plan is the
  switcher's, by `resolve`'s rule. Sort all credits each list it moved.
- **Both are written before `afterSchedMutate`,** so the edit and its line are one saved group and one Undo.
- **New on screen, so drawn for him first:** the History dot and bubble on the row's box saying "red box off → on". Until he has seen it, the bubble and dots
  leave mark lines out. Recommended: yes, as a cancel does.

**Tests** (new `ui/marklines.test.tsx`): R2-3 unweakened; seven marks on and off; every mover by arrow and drag, a note among them; a move back;
an Auto sort that moves nothing; Sort all one line; an input's own row one line; Saber renames, Hunter red-boxes: Hunter, and after his Undo
Saber; Undo, Redo, reload; the stamp ("Affects schedule").

## 5. Step 4: Stores put back (R2-7)
**Cause.** A store ticked and unticked leaves `{tk2:false}` where the day went out with nothing. `engine/restore.ts dayKeys` compares the raw record.
**Fix.** `dayKeys` compares what the jet carries: the ticked stores by key, each `true`, in the keys' own A to Z (never the
squadron's list order: the four names bind to this text, so moving a store up the list would drop them), and the typed bombs where there are any. Still a JSON object, `{}` for an
empty jet, never no key: `boxEdit` and `valueWords` read it and issued amendments keep it. Nothing
stored changes, so issued days compare right at once. A store since taken off the squadron's list still counts: the jet keeps it.
Rulings: D98, D103. **Tests** (new `engine/storesback.test.ts`): R2-7 unweakened; ticked in another order; bombs typed and cleared; a real change still 1; the
amendment's stored difference; loading the issued version back; Undo; reload; the Stores
list re-ordered with a signed amendment waiting: the names stand.
**Riding along (its fault is on `main`, one line):** `valueWords` says a store by its hidden key, "Stores → tk2", where the chip says "2 TKS": it takes `storesText`.

## 6. Step 5: a brief lead with no flight to move (R2-9)
**Cause.** `faceRuleValsCompared` asks only for a flying line with no brief typed. With no take-off none is printed (`minus` gives '').
**Fix.** It asks for a take-off that reads as a time too, as `faceparts.ts` does when it names the flights. The same function serves the
pending count, the four names, the checks (`validate.ts`) and the week's (`weekctx.ts`), so they stay in step.
It also cures [DRAFT-COUNT-PREEXISTING] (24): a typed brief beside an empty flight.
**And the four names must not lose what they hold today (Astra, find 7; seen in the code by the host).** They are bound to the waiting comparison
(`pendingKey`), so today's too-wide test is what clears them here: a day goes out with an empty flying line; take-off and landing are typed, B left blank; the four sign;
the setting changes; the brief on screen moves. Narrowed alone, step 5 would let those names stand. So `currentBindNow` also binds the setting where something waits, the
working copy prints a suggested brief and the issued day printed none; `signBoundOk` compares it; no other day's binding changes. It also cures the same
hole `main` has where the day went out with every brief typed and a line with a blank B is added. Tests: both, the setting put back brings the names back, reload.
Rulings: D103, D186, D2005, D4205. **Tests** (new `engine/briefleadblank.test.ts`): R2-9 unweakened; "TBD" as take-off (a case for the
engine alone: no time box takes it, so no walk step tries it); one line with a take-off beside one without; a
standby line; a take-off typed after the lead changed.

## 7. Order, files, holders
Steps 4 and 5 first (small, apart), then 1, 2, 3. One commit each, its test seen failing first.
Files: `engine/restore.ts`, `engine/publish.ts` (`faceRuleValsCompared` alone), `ui/pendlist.ts`, `engine/editlog.ts`, `ui/changesmodel.ts`, `ui/changesjump.ts`,
`ui/histbubble.ts`, `ui/board.ts`, `ui/rowdrag.ts`, a new `ui/rowlines.ts`. Chat 618 changes none of them; chats 619 (OIL) and 621 (accounts) were asked on 28 Dec. New tests go in new
files: chat 618's faster checks may split the longest ones (`histjump`, `changes-doors`, `putback-marks`, `intimesplit`, `intimehide`).

## 8. The check: FULL
- **Readers of this plan:** Astra and a fresh, blind Opus, once (D4340). **Of the code:** two Astras and an Opus (D4341): the build is off `main`, not the
  multi-squadron batch.
- **Roll-call:** every place that shows "N pending", the four names, "To go out", "All changes", the bubble, the dots; every door of a mark, a mover, a note, a store.
- **Walk:** scenarios by Astra and a fresh Opus; two fresh Opus walkers (D4342, D4365), phone and desktop. **First estimate:** 25 to 30 steps a device, about 40
  minutes each, so to Claude's cloud (D4424).
- **Contracts to correct:** `docs/ui-contracts.md`, `docs/feature-impact.md`, `docs/data-schema.md` and `docs/data-model.md` (the new places on a history line),
  `docs/file-map.md`; the scheduler page's line "A dragged row … have no history line".
- `HANDOFF.md` and `OUTSTANDING.md` wait for chat 618's word that its trim is live.

## 9. Where it stands (rewritten as it goes)
**The Opus read is in the plan (28 Dec 26):** nine finds, all taken: `D:/raptor-work/620/plan-opus-report.md`. It called the design sound. Astra's read is owed its answer here.
**Astra's read is in too:** seven finds, `D:/raptor-work/620/plan-astra-report.md`; five are the Opus's own (whose part, the pairs, the missing sorts, the marks' words, the
phone hint), two are new and in §2 and §6 above. It said "the design needs changing before building", of steps 1, 3 and 5; the host reads that as this round's corrections, each now made,
not a design to be redrawn by a Fable (D4340), since the Opus called the same design sound and every find has a stated cure. Not taken: storing new links between a man's parts
(its find 1), because the history's own step, kind and title already tie them, as `partsNow` does. **The plan's one round is closed: build.**
**Built:** step 4 (Stores), 28 Dec 26: `engine/restore.ts dayKeys`, `ui/pendlist.ts valueWords`; `engine/storesback.test.ts`, 6 tests, 4 of them seen failing before the fix or its words. **Step 5** (the brief setting): `publish.ts faceRuleValsCompared`, `briefBind` and the binding's `bl`;
`engine/briefleadblank.test.ts`, 8 tests, 4 seen failing on the old code. **Step 1:** `pendlist.ts partGone`; `ui/pendpart.test.tsx`, 11 tests, 9 seen failing. **Step 2:**
`editlog.ts lineKey`; `ui/notelines.test.tsx`, 7 tests, all seen failing. All committed.
**Two old tests changed with their reason (D4503), to be said in the closing report:** `ui/pendprint.test.tsx` had "1 waiting" for a changed setting on a day whose flights have no take-off; it is
nothing now (D98, D4205), and the two safeguards stand on the one state that still reaches them (rows kept with no ids). `ui/unitswitch-words.test.tsx` held a made-up store with a number.
**The picture is not "new on screen" after all:** the drawing's maker found the dot and the bubble on his 16 Dec questions page, under D4135 (`4-agreed-16-dec.webp`). So step 3 is built with them now. One
departure, named to him at his look with both pictures: the bubble's heading is the row's name and each line says what changed ("red box off → on"), as a cancelled row's does, because one row can have
several changes; the 16 Dec drawing had "RED BOX" in the heading. The page `docs/mock/2026-12-28-mark-lines/` is what the build is checked beside; it needs its fresh Opus (D4599) only if it is put to him.

**Step 3 as it is to be written (read off the code, 28 Dec, nothing of it written yet):**
- `ui/rowlines.ts`: `rowName(key)` (today's `board.ts cxName`, moved), `logMark(key, 'flag' | 'info', on)`: `logAction(keyDay(key), rowName(key) + 'red box' or 'information only', { key: ridKey(key), pl: 'mark:flag:' or 'mark:info:' + ridKey(key),
  pv: ['', '1'] or ['1', ''], from: 'off', to: 'on' })` (Info only: 'no', 'yes'), so every reader draws words, from and to. Seven callers in `board.ts boardMbtn`, before `afterSchedMutate`: `lflag` (`fr:`), `pflag`, `pinfo` (`ap:….prog`), `drflag` (`dr:….role`),
  `srflag` (`sr:….label`), `grflag`, `grinfo` (`gr:….prog`, a row of an input aside).
- `changesmodel.ts`: `isMark` beside `isCx`; `itemOf` files it as the row's, `detail` "red box" / "information only" (a jet of two: "#2 red box"); `histbubble.ts`: `nameOf` drops the mark's words, `chgHTML` says "red box <b>off</b> → <b>on</b>".
- `rowlines.ts orderOf(di, { intimes })` (every list: address, words, the row ids as drawn, Ground by `groundOrder` less `onCommon` rows) and `logOrder(di, before)`: one line for the lists that differ; Auto sort and Sort all keep their words and carry the same `pl` and `pv`.
  Callers: the arrows (`board.ts` data-mvup/mvdn), `rowdrag.ts` after `applyMove`, `sortsec`, `sortAllCommit`; before `afterSchedMutate`. An in-time line's own drag keeps its own line.
- `pendlist.ts`: `historyFor.board` keeps `mark:` as facts and `order:` lines in a list; `boxEdit` compares the red box and Info only by their own places in each box (`engine/restore.ts dayKeys` has them); the order item (`u.aspect === 'order'`, address `mov:<di>.<kind>[.<parents>]`) goes to a new `rowOrderEdit`, pair by pair.
