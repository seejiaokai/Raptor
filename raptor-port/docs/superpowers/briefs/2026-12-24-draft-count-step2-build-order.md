# Work order: [DRAFT-COUNT-HANDOVER] step 2, "pending" able to read the unit function, behind the switch (chat 581, 24 Dec 26; a fresh Opus, effort high)

You BUILD, tests first. The hosting chat checks and commits. HIGH RISK (the published record's count). Commit nothing, push no branch, switch no branch, install nothing. `HANDOFF.md`, `OUTSTANDING.md`, rulings, designs and plans are not yours. Start no other agents; stop only what you started.
Folder: `D:/raptor-work/chats/Raptor/vibrant-franklin-f667bf`. Scratch: `D:/raptor-work/581/build/`. Do not open `D:/raptor-work/573/`.

**The one thing that must hold: with the switch OFF, as it ships, nothing a person sees, nothing stored and nothing a signature binds to changes by one byte.**

## Read first
1. `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/build-plan.md`: "Rules for every step", "The order of work", and Step 2 with its two notes at the foot. NOT step 2b, which is a later build: the printed day stays ONE `warn:` entry here.
2. `design.md` beside it: §2 whole, §4 to §4.1, §7, §8.
3. `raptor-port/docs/superpowers/briefs/2026-12-22-draft-count-step1-matching-design-chosen.md` §6.
4. The rulings, by the shell: `for d in D4165 D4166 D4207 D4308 D4309 D109 D113 D114 D178 D189 D948 D4532; do grep -h "^| $d |" .claude/decisions-full/*.md DECISIONS-ARCHIVE.md; done`. A later ruling wins.
5. `src/engine/units.ts`, `publish.ts` (from `alCount` to `itemCounts`; `dayDiscardCount`; `alIssue`; `retiredEntry`), `canonical.ts` from "THE COUNTING UNIT", `inputs.ts` `inpDetailKey` and `frozenInputMatch`, `ui/pendlist.ts`, and `state/inputcount.test.ts`.

The matching of in-time and traffic lines is FROZEN (D4532): `listmatch.ts` and the line half of `units.ts` (`waveLines`, `formationsNamed`) are not touched.

## The shape (the host's; say so if the code proves one of these wrong, and stop that part)
1. **The switch.** One small new file, `src/engine/unitswitch.ts`: OFF unless the build was made with `VITE_UNITS_V2=1`, read once, safe where there is no `import.meta.env`; and one setter for tests, which nothing outside a test may call (a test holds that). The counting body is its only reader, with `alIssue` for the stamp. The settings of the shipped builds do not name it (a test holds that).
2. **Off.** `dayPendingItemsIn` keeps today's body whole, as a frozen function of its own. Move it; do not edit it.
3. **On.** A second body groups through `unitsOf`. Its items are still `PendItem`s, each carrying its `unit`, with `jump`, `keys`, `val`, `inp`, `was`, `now`, `people` filled wherever today's readers use them (`inputIdOf`, `pendingInputIds`, `inputsLeftSaid`, `boardland`, the Unavailable row's mark). Every reader in design §8 takes them without asking which body made them.
4. **An input** (design §2.2a "The input row", §2.2b):
   - Filed, taken off the programme, arriving on the day or leaving it: 1, its ground row's add or remove with it (D114). Where it stays on the day and its filing moves, its time and words ride that 1, and each person put in or taken out counts apart, as today.
   - Otherwise its changed times 1, its changed words and marks 1, and its people.
   - **Its people are ONE place, under the input's id, on both days, row or no row.** Its `g:` cells are never handed in as well. They go through the SAME pairing as every other place, so there is one pairing body: a replacement 1 (D4166), a move from a jet or another input 1 (D109), a swap 2. The one-person early return is not in this body. Who is on it is compared, not the order they joined.
   - What its landing writes on its own ground row (words, times, place) is the input's change and never a second one. An order line of the Ground Programme that survives step 1's rule is never folded into an input: `groundOrderMovedOnlyBy` is not used here.
5. **The day's OIL line, the Logic-values line, the warnings entry and each hidden warning** stay as today, the folding of the OIL line into the input that explains it included.
6. **Never 0 beside a change.** The list is empty exactly when `dayDelta` is. A stored entry no unit says gets a line of its own, never silence.
7. **`inpDetailKey` does not change by one byte** (its fingerprint is in the stored comparison and in what a signature binds to). Beside it, `inpWhenKey` (start, end, all day, half, the printed last day, "till") and `inpWhatKey` (type, title, to, the typed remark, cancel and its reason, Info only, the SANS offer). Two inputs have the same detail key less the person exactly when both parts are the same. Watch the remark that has its date typed into it and prints the same (D948).
8. **"Discard N edits"** reads the same body as the day head in each state.
9. **An amendment issued with the switch on** stores the new number, its split and `uv: 2`; with it off, exactly today's record and no `uv` key at all. The stamp survives a save and reload, an Unpublish and its Undo (`retiredEntry`, `state/weekrows.ts`, `schema.ts`). Nothing recomputes an issued amendment.
10. **The split by kind** (`itemCounts`): a row, wave or jet order counts under reorders; anything of an input under inputs; added and removed as today; the rest under changes, a list's people in a new order included, as today.
11. **The lines of "To go out", on.** One line for each unit, in the list's existing parts and words: the place, every changed box old then new, both names of a replacement, who and when, the tap. No new part, colour or mark. The approved pictures are `flight-out`, `replace`, `wave` and `order` in `D:/raptor-work/493/page/img/r14/`: follow their words. Their pixel check is step 5's.

`canonicalDiff`, `dayDelta`, the signature binding and `canonicalUnits` are not changed. `ui/boardland.ts` goes on using `canonicalUnits` for where an Undo takes the view: it counts nothing.
Other chats are changing `signNames`, `signPeople`, `oilAnsBoundOk` (`publish.ts`), `inputsListed` and its neighbours (`inputs.ts`), `reporting.ts`, `restore.ts`, `validate.ts`, `ui/board.ts` and `ui/html.ts`. Leave all of them alone; if you must touch one, stop and say why.

## Tests first
Everything in the plan's Step 2 list. Mark each SAFEGUARD (passes before and after) or RED FIRST (fails before). As well:
- **Golden, off and on:** `dayDelta`, the signature's `pd` and the stored record of an issued amendment, on a fixed set of days. Save them from the code AS IT IS NOW, before you change anything.
- **Off, on many made-up days** (inputs, moves, filings, orders, OIL): the items are the same as the old body's, whole, not only their number.
- **On, on many made-up days:** the invariant of 6; the number counted by a second count written apart from the code; no person counted twice. Assert how many DIFFERENT days ran: an earlier job's random days were nearly all the same.
- **An input's people, each with a row and without:** put in; taken out; replaced, alone and with others staying; replaced and the start moved (2, D4166); dragged from a jet; dragged onto a jet; dragged to another input; swapped with a man on a jet (2); ALL AVAIL put in.
- **Through the doors in jsdom, with the setter:** the day head, the ⓘ panel, "To go out" tab and list, the Amendments panel, "Discard N edits", the publish message and the plan-switch message each read the same number for the plan's five cases.
- **The search test:** no reader reaches the old grouping but through the switch.
- **Twins** for "on" of the tests that hold the old unit, each naming its ruling. No existing expected value changes; if one would, STOP that part and show it. Never loosen, skip or remove a test.
- One Playwright script in your scratch folder, not in the project, for the host: a build made with `VITE_UNITS_V2=1`, the plan's five cases on the real screen. Write it; the host runs it.

## Checks
- **Tests go to GitHub, several files in one send:** from `raptor-port/`, in the background, `node scripts/ci/tests-send.mjs --chat 581 --files "src/engine/a.test.ts src/engine/b.test.ts"`. Change nothing until it prints `SNAPSHOT TAKEN`. The last line decides: PASSED, FAILED, WRONG COMMAND or NO RESULT. If the sends are full, try again about every 45 seconds. What is sent is public: nothing private.
- First send: the new tests on the code as it is now. The RED FIRST ones must fail and the SAFEGUARDS pass; keep the output.
- After the build, sends side by side, each holding tests that do not need each other: (a) your new tests with `units`, `units-match`, `units-count`, `units-wordings`, `listmatch`; (b) `pendunits`, `canonical`, `canonical.wire`, `cutinputsign`, `oilev`, `accept`, `schema`, `inputs-frozenmatch.wire` (all `src/engine/`); (c) `src/state/inputcount`, `p6c-requestonread`, `warnhide-published`, and every test of `weekrows`; (d) the `src/ui/` tests that read a count (grep `dayPendingItems`, `dayShownPendCount`, `dayDiscardCount`, `pendListHTML`).
- Meanwhile, on the PC by the project's usual route: `npm run build`, then `npm run lint:changed`.
- **Break it:** for each rule in "The shape" put one deliberate fault in a copy of your files and see a test fail. Name any that none catches.
- **Speed:** the time of one day's count, off and on, on a full day; the off time must be today's.
- A script of your own takes about a minute; run ones that do not depend on each other side by side, at most three at once. Never fewer days or checks to save time. No encoded or inline loaders. Write files that hold a backslash with the Write tool. Edits keep the project's line endings.

## Documents
`docs/engine-rules.md` "The pending count's unit" (both states, and that OFF is live); `docs/data-schema.md` and `docs/data-model.md` (`uv`); `docs/file-map.md` for a new file. Nothing else.

## Report (your last message; write no report file; at most about 900 words)
Status; files changed; how the new tests failed first; any existing expected value that would have changed; each reading you had to make, with its example; each break nothing caught; checks with counts and seconds; where you left this order and why; what you did not check.
