# "N new" as A by detail — the build plan (for Astra; his D4073, D4070)

Read `design.md` beside this first; section numbers below (§) are its. Branch `claude/draft-count-handover-360`, pull
request 965. Run everything from `raptor-port/`. House rules: `raptor-port/CLAUDE.md`, `.claude/rules/raptor-executor.md`
— red first, never weaken an assertion, `src/engine/` diffs are the behaviour change and nothing else, comments say why.
The checks after the build (gates, walk, reads) are the host's.

**Rulings to name in tests and comments:** D4073 (the count), D4049 (the line's own day; a signature until seen; the
exact detail), D4047 (the button), D3954–D3957, D3466, D3462, D109, D113, D736, D3956, D3958, D172, D338.

**Readings the build must not settle silently** (design §10): if any step forces a choice among them, stop and report
BLOCKED with the case. Q2 (§3.7) is built both ways behind one switch.

---

## Step 0 — bring `main` in (first, before any code)

`main` is 14 commits ahead and pull request 965 conflicts with it; `main` holds D4046, D4070–D4072 and the rulings page
this job cites. Merge `origin/main` into the branch, settle the conflicts (expect the rulings files, `HANDOFF.md`,
`OUTSTANDING.md`; the app files only if `main` touched `changesmodel.ts`, `editlog.ts`, `board.ts`), renumber nothing
of `main`'s. Push, and confirm the pull request shows real checks, not only Vercel ticks (a conflicting pull request
runs none). Record the 7 browser tests already red on this branch (the handoff block lists them) so they are not
mistaken for this build's.

## Step 1 — the audit test for changes that write no line (red first) — gap 5

New file `src/ui/draft-count-nolines.test.tsx`. For each control below: set up the demo week through the app's own
doors (as `draft-count-fix4.test.tsx` does — never by writing the data directly), press the control through its real
handler, and assert the history gained at least one line whose `step` is the command just made (`elogStepId`).

Controls, each its own `it(...)`, titled with D4073:
- red box: a flying line's jet (`data-lflag`), a programme item (`data-pflag`), a duty row (`data-drflag`), a sim row
  (`data-srflag`), a typed ground row (`data-grflag`);
- "Info only": a programme item (`data-pinfo`), a typed ground row (`data-grinfo`);
- ▲ and ▼ on a programme row, a ground row, a duty row, a sim row, a formation (`data-mvup` / `data-mvdn`);
- a drag through `ui/rowdrag.ts`'s drop path for a row and for a wave (call the function the drop calls — `applyMove`
  with the two addresses, wrapped as the handler wraps it);
- ⇅ Auto sort for each kind: `w`, `d`, `s`, `g`, `p` (`data-sortsec`);
- a calendar note moved from one day to another: assert a line touches the day it **left**.

Then the sweep for the unnamed: one `it.each` over every other `data-` branch of `boardMbtn`, `boardChange`,
`boardArmClick` and the week's handlers in `interactions.ts` that changes a day (add/remove rows, cancel, stores, MAIN /
SPARE, Flies, in-time add/remove, traffic, wave kind, OIL blanket / item / person, plan create / switch, day template,
version load, sign, clear, publish, unpublish, hide a warning, note public). These should pass today; one that fails is
a new finding — add it to step 2 and tell the host. Expected red today: the eleven rows W1–W11 of §5.

## Step 2 — the writers

### 2a. `src/ui/board.ts` — flags and "Info only" (W1–W7)

In each of the seven branches, write the line before `afterSchedMutate()`:
`logAction(di, \`${keyLabelHead} · red box\`, { key: <the same key markEdit is given>, from: 'off'|'on', to: 'on'|'off', pl: 'flag' })`
and for info `… · information only`, `from/to: 'no'|'yes'`, `pl: 'info'`. `logAction` stores `at.key` as given — pass
the row-anchored form (`ridKey(key, DAYS)`), as the note's "view-only" line's reader expects. `keyLabelHead` is
`keyLabel(key)` without its last " · field" part (the row's name). One small helper `logMark(di, key, what, on)` beside
`logRow`, so an eighth flag cannot forget it. The typed-ground-row branches only: a row that came from an input already
writes the input's own "red box" / "information only" line (`changelines.ts` ~217) — do not double it (the audit test
asserts exactly one line for an input's row).

Check while there: a keyed line with `from`/`to` shows in that cell's History bubble and lights its gold dot
(`elogFor`, `elogKeySet`). That is wanted. Confirm the bubble's words read sensibly ("red box: off → on").

### 2b. `src/ui/board.ts`, `src/ui/rowdrag.ts` — row order (W8–W10)

One helper `logOrder(di, listId, text)` → `logAction(di, text, { pl: 'order:' + listId })`, called where `applyMove`
returned true (`board.ts` ~1005, `rowdrag.ts` ~302) and where a section's Auto sort changed something (`board.ts`
~1046, the `changed` branch), before `afterSchedMutate()`.
- `listId`: from the move address — a wave's lines: the wave's `rid`; a duty block's rows: the block's `rid`; the day's
  waves `waves`; `ground`; `prog`; `sims.<kind>`; `notes`; a wave's in-time lines `intimes:<wave rid>`. Read the
  address grammar in `engine/reorder.ts applyMove`; mint ids first with `ensureRowIds(DAYS)` as `logRow` does.
- Words (draft — the host has them reviewed, D2441): move → "`<section or wave name>` · order changed"; Auto sort →
  "`<section name>` sorted". A section drag that changes display only ("Set default order?") writes nothing — it is not
  a change to the day.
- `engine/reorder.ts` itself is not touched.

### 2c. `src/ui/board.ts`, `src/ui/interactions.ts` — the wholesale mark (§5.4)

Add `{ pl: 'whole:plan' }` to the plan switch (`board.ts` ~1927) and "Plan … created" (~2027); `{ pl: 'whole:tpl' }`
to "Day template … applied" (~1868); `{ pl: 'whole:ver' }` to the version load (`interactions.ts` ~1880). No words
change. `logAction` already stores `pl`.

### 2d. `src/state/changelines.ts`

- The times line (~189): add `pv: [timesRaw(b), timesRaw(a)]`, `timesRaw(x) = [x.str ?? '', x.end ?? '', <the all-day
  / AM / PM mark as stored>].join('|')` — read how `timeWords` decides all day / half day and use the same stored
  fields. Red-first: `inputs` test that a start-only change stores a `pv` whose first parts differ and second agree.
- `noteLines` "moved" (~525): add `wdate: String(b.date || '')`.

### 2e. `src/engine/editlog.ts` — the saved sign-off boxes come out; the window's line set

- Remove `boxes` from `ELogRow`; the block in `push` (~551–555) that fills it; the lines in `elogLoad` (~274–276) that
  read it; then the `SCHED`, `SIGN_ROLES`, `signShown` imports if nothing else in the file uses them (check
  `weekDates` is still used). A stored line that still carries `boxes` is demo data (D56): simply not read.
- `elogRowsForDates(days)` becomes `ELOG.rows.filter(r => days.some(d => rowTouches(r, d)))`. Delete `elogInputDays`
  and `inputDetail` and their imports in `changesmodel.ts` (and `inputsOnDay`, `inputSpanIso` if now unused). An
  Undo's line already carries the days its step touched; confirm with the two-day Undo test (step 4, T-U6) that it is
  listed on both days without the old steps look-up — if a case needs it, keep only that part and say so.
- Update the header comment for `pl` (the new values `flag`, `info`, `order:…`, `whole:…`) and `pv` (its one reader).

Step 1's tests go green here.

## Step 3 — the count: a new module, red first

New file `src/ui/changescount.ts` (ordinary TS, 2-space, no semicolons). It imports only: `ELOG`, `rowTouches`,
`weekDates`, `isPersonKey`, `posOf`, `posCmp`, type `ELogRow` (engine/editlog); `rowIdsOfKey` (engine/rowids);
`placeOf`, `isList` (engine/canonical); `isNewToMe`, `SEEN_VER` (state/changes); `me` (state/perms); `CURWEEK`
(engine/waves). **No import of `DAYS`, `INPUTS`, `SCHED`, `slots`, `publish`, `validate`, `warnhide`, the store's
version** — a test asserts the import list (read the file's text), so a later edit cannot bring a live read back
(D4073).

Functions, in the order to write them:

1. `addrOf(r): { addrs: string[]; chain: string[]; input?: { iid: string; kind: 'self' | 'field' | 'man' }; settle:
   string[]; whole?: boolean; publish?: boolean; sign?: boolean; row?: string[] }` — §2's table, top to bottom, first
   match wins; the last branch returns `addrs: ['line:' + r.lineId]`. Cached in a `WeakMap<ELogRow, …>`.
   - The publish / withdraw test: move `isPublishLine` / `withdrawVer` here from `changesmodel.ts` unchanged.
   - Times: read `pv` (2d); unreadable → both `:s` and `:e`.
   - A person key: `const pl = placeOf(r.key)`; `isList(pl)` → row 7, else row 6. **Check each list kind really
     shuffles** (programme crowd, a duty desk's extras, a ground row's extras, a sim's passengers) and that a fixed
     kind never does (take the holder off a desk that has extras: does an extra move into the holder's place with no
     line?). If a "fixed" place shuffles, it is a list for this purpose — report it.
2. `pairMoves(rows)` — do **not** re-implement: export the pairing from `changesmodel.ts` (`linesOf` already returns
   `CLine`s with `rows` of length 2 for a move) and have both read one body, so the window's "one line" and the
   count's "one detail" cannot drift.
3. `stepsState(rows, isNew)` — §3.5: for every step id named by an `rv` line, its events in order; per day, what you
   knew and what stands; returns, per day, the set of lines in E, plus the leftover Undo/Redo lines that count alone.
   The publish exception is here.
4. `countDay(day, E, mine)`:
   - S = row ids of `row` lines in E; fold by chain (§3.3);
   - inputs (§3.4);
   - signatures and the publish (§3.7) behind `export const SIGN_FOLDS_INTO_PUBLISH = true`;
   - union-find over addresses (§3.2); list replacements are two units;
   - settle (§3.6): a map settle key → your latest standing line's position; the wall = positions of `whole` lines on
     the day; a group counts unless every unseen line in it is settled;
   - returns the number, and the lines behind each group (for the OG tag and for tests).
5. `countWeek()` — the same over the lines touching any day of the loaded week, addresses prefixed with the line's own
   `date` where the address is not already unique across days (a key carries its day index, not its week — prefix
   every `k:` / `m:` / `sign:` / `ver` / `order:` address with `r.date`; an input's and a row's ids are unique).
6. The memo: `${ELOG.next}|${ELOG.rows.length}|${SEEN_VER}|${CURWEEK}|${me() || ''}`; a test's own `isNew` bypasses it.
7. Exports with **today's names and shapes**, so no caller changes: `chgDayNew(di)`, `dayFresh()`, `weekNew(isNew?)`,
   and the OG map for `HOOKS.newToMe`.

Tests: new file `src/ui/draft-count-by-detail.test.tsx`. Each drives the app's real doors with two signed-in people
(Hex makes, Saber looks; the pattern of `draft-count-fix4.test.tsx`), asserts `chgDayNew`, then presses the window's
real "Mark all as seen" (`markSeen` with the tab's own lines) and asserts nothing is left. **Write them all before the
module; run them red; note in the commit which fail on today's code and with what number.**

| Test | Gap / ruling | Steps | Expect | Today's code (expected) |
|---|---|---|---|---|
| T-U1 | gap 1 — D4073, D3466 | Hex moves a man; Saber marks seen; Hex Undo | 1; clears | 0 — red |
| T-U2 | gap 1 | …Saber marks the Undo seen; Hex Redo | 1; clears | 0 — red |
| T-U3 | D3462 | change + Undo, both unseen | nothing; both lines listed NEW; button enabled; clears | green |
| T-U4 | reading 1 | seen change; Undo + Redo unseen | nothing | check |
| T-U5 | gap 6, reading 2 | Saber saw four signatures; Hex publishes, Undo | 1 | 0 — red |
| T-U6 | reading 3 | an Undo over Mon and Thu; Saber marks Monday's window | Mon nothing, Thu still counts; Thu's press clears | differs — record |
| T-U7 | §3.5 | seen step with two details, undone | 2 | 0 — red |
| T-C1 | gap 2 — D736 | Hex takes Bane off a crowd, then Ace who moved up | 2 | 1 — red |
| T-C2 | gap 2 — D3955 | Hex takes Bane off place 2; Saber adds Viper who lands there | 1 | 0 — red |
| T-C3 | D3466 | Hex takes Bane off; Saber puts Bane back herself | nothing | check |
| T-S1 | gap 3 — D4049 | Hex changes a meeting's start; Saber only its end | 1 | 0 — red |
| T-S2 | D3955 | Hex changes a start; Saber types her own there | nothing; Hex's line still NEW in the tab | check |
| T-S3 | gap 3 | …then Saber presses Undo on her own | 1 | check |
| T-S4 | gap 3 | Hex adds a row and types on it; Saber changes one of its boxes | 1 (the new row) | check |
| T-S5 | gap 3 — Astra's plan case | Hex changes Fri's start on Plan B; Saber switches to A, changes it, switches back | Hex's change still counts | red |
| T-N1 | gap 4 | each of: plan switched in, version loaded, day template, Sort all, "Sign-offs cleared", a calendar note, an OIL switch, a Leave War decision line | 1 each, never 0; clears | mixed — record |
| T-L1…L4 | gap 5 | a red box; "Info only"; a row dragged; Auto sort — by Hex | 1 each | 0 — red (no line) |
| T-P1 | gap 6 — Q2 A | Hex signs four and publishes | 1; with the switch off, 5 | record |
| T-P2 | D3957 | Hex publishes; Saber had seen the signatures | 1 | check |
| T-P3 | D4049 | Hex signs CUR CK and clears it | 1 | check |
| T-P4 | D4073 | four signed, then "Sign-offs cleared" | 5 | record |
| T-M1 | gap 7 — D109 | a move | 1 (the window lists it under two items) | check |
| T-M2 | D4073 | a move dragged back by hand | 1 | 0 — red (by D4048 it was nothing) |
| T-M3 | D109 | a move, then another man into the place left | 2 | check |
| T-M4 | D109 | a swap across two cockpit seats | 2 | check |
| T-M5 | D113 | a man off a seat, another on | 1 | check |
| T-I1 | D3956 | a meeting re-timed and re-worded | 1 | check |
| T-I2 | D736 | …and a man added | 2 | check |
| T-I3 | D736 | a meeting filed for four | 1 | check |
| T-D1 | gap 11 — D4049 | Hex adds a remark to a Tue meeting; Saber moves it to Thu | Tue 1, Thu 0; **Tue's tab lists Hex's line and Thu's does not**; Tue's press clears | window red |
| T-D2 | measured | a new line with four details | 1 | check |
| T-D3 | measured | an existing line's start + pilot + remark | 3 | check |
| T-D4 | D4073 | a start typed and typed back | 1 | 0 — red |
| T-D5 | D4073 | a row added then deleted | 1 | 0 — red |
| T-K1 | D4073 | the module's import list holds no live-schedule module | pass | n/a |
| T-K2 | D4073, D4047 | a seeded run of 300 random edits by Hex through the real doors: after "Mark all as seen" on each day, every day reads nothing | pass | n/a |
| T-K3 | §9 | 2,000 lines: one cold count under 15 ms in the runner; a second read does no work (spy on `addrOf`) | pass | n/a |
| T-K4 | gap 8 | the oldest unseen line pushed out by 2,000 newer ones: the count and the window both lose it — pinned as the known limit, named in the test's title | pass | pass |
| T-X1 | D3466 | every row of T-U…T-D once more with a **member** looking | same numbers | check |

"check" = run it on today's code first and write down what it says; a test that is green before the build still stays,
because the old count is about to be deleted.

## Step 4 — switch the readers, delete the old count

In `src/ui/changesmodel.ts`:
- `chgDayNew`, `dayFresh`, `weekNew`, and the OG map behind `HOOKS.newToMe` now come from `changescount.ts` (re-export
  them, so `html.ts`, `Shell.tsx`, `ChangesWindow.tsx` import as before).
- `HOOKS.newToMe`: fixed seat — as today (`og.get(ridKey(key))`, the cell's man equals the puck's); a list place —
  look up `placeOf(ridKey(key)) + '|' + slotVal(key)`. An input's row: keep today's way of finding the row for a
  counted input (the ground row whose `src` is the input) — that code places a tag and is outside the count; move it
  beside `HOOKS.newToMe`, fed by the counted groups of kind input. Still no tag on a published day or in a look at a
  version.
- Delete: `undoneSteps`, `signLine`, `netRows`'s callers in the new-count path, the block from "N NEW — WHAT YOU LAST
  KNEW…" to `freshOf` (the types `Place`, `Op`, `NewPlace`; `verPush`, `verPop`, `signedName`, `liveCell`, `owners`,
  `spanContains`, `newPlaces`, `placeOn`, `membership`, `unitsOf`, `freshOf`), `FRESH` / `freshMemo`, `storedBoxes`,
  `sameAll`, `SHOWN`, `shownBoxes`, and every import only they used (`slotVal` stays for the tag; `txtGet`, `txtRef`,
  `rowPlaces`, `storesText`, `notePub`, `waveValue`, `workingWarn`, `hideKey`, `readHidePlace`, `warningOwner`,
  `signShown`, `SIGN_ROLES`, `SCHED`, `getVersion`, `isCommitting`, `labelToTitle` — remove each only once the build
  says it is unused).
- `chgDayHasLines`: the same `rowTouches` test, memo on the new key.
- Rewrite the file's header and the two long comment blocks to say what is true now; the old story is in the commits.

**The plain net count** (`netRows`, `netAll`, `dayCounts().all`, `chgDayCounts`): nothing on screen reads it (D3501).
Recommended: delete it and its tests in this step. **This is the host's call — ask before deleting;** if held, leave
`netRows` / `netAll` / `chgDayCounts` exactly as they are and only re-point `fresh`.

`ChangesWindow.tsx`: no change to the list or the button. The tab's number stays `fresh.length` (D3958) until he
answers Q1; if he picks A it becomes `dayFresh()[day]` (the week: `weekNew()`), one line — do not build it ahead.

`histbubble.ts`: read how it gathers an input's lines for a day; if it uses the "days the input covers now" rule, bring
it to the line's own dates (D4049 names the bubble) with a test; if it reads by key only, say so and leave it.

## Step 5 — the existing tests

Run each file; for every assertion that changes, the commit message names the ruling. Never edit a number to pass —
each change below traces to D4073 replacing D4048, or to D3501.

| File | What happens |
|---|---|
| `draft-count-fresh.test.tsx` (707 lines), `draft-count-fix2/3/4.test.tsx` | Written for "what you last knew against what stands". Keep every scenario; re-derive each expected number from the design. Those asserting "put back by hand → nothing" become 1 (D4073 over D3461 / D3462 / D4048). Those built on the saved `boxes` or on reading a sign-off box as it shows now lose that set-up: a signature counts until marked (D4049). Those that only pin the old machinery (owners, places, `pv` netting) with no number a person sees are deleted, each named in the commit with its reason. |
| `draft-count-after-undo.test.tsx` | Its `all` (plain net count) assertions go with the plain count if the host agrees; its `fresh` assertions: change + Undo unseen stays nothing; add the seen-then-undone case (T-U1). The one-Undo-over-two-days test changes to T-U6's expectation — reading 3, named. |
| `draft-count-memo-cost.test.tsx`, `draft-count-memo-shown.test.tsx` | The memo no longer reads the sign-off boxes or the store's version: replace with T-K3; delete the "boxes as shown" test, naming D4073. |
| `draft-count-surfaces.test.tsx` | Heading, ⓘ panel, picker dots, clock all read one number — keep; numbers re-derived. |
| `changesmodel.test.ts`, `changes-fresh.test.ts` | Lines, items, groups, pairing: unchanged, must stay green. Any test of "an input's detail lines appear on the day it covers now" flips to T-D1 (D4049). |
| `e2e/changeswin.spec.ts` and the 7 browser tests red since chat 378 | Re-run after the build; fix those this build causes or cures; report the rest with evidence. |
| `reqdoor.test.tsx` and any test asserting an exact number of history lines after a flag, a row move or a sort | Now one more line — update, naming D4073 ("give every confirmed omission a line"). |

`npm run rulecheck`: add register lines for D4073's rules so each test above is named by its ruling.

## Step 6 — documents, in the same change

- `docs/ui-contracts.md` §The one changes window: the count's rule (design §1), the address table (§2) in short, what
  each surface shows (§6), the known limits (§7.1, §8); remove the "known state against now" description.
- `docs/engine-rules.md` (history): the new lines (red box, information only, order changed, sorted), the `whole:`
  mark, the note's moved line on both days.
- `docs/data-schema.md` and `docs/data-model.md` (the EditLog entity): `boxes` removed; `pl`'s values; `pv`'s one
  reader; a note for the database step — the count's input is "every line after the person's bookmark for the loaded
  days", and the order is the store's running number (§8.1, §8.2).
- `docs/file-map.md`: `src/ui/changescount.ts`, the two new test files, any test file deleted.
- `docs/feature-impact.md`: the changes window / day heading row — every control that changes a day must write a line
  (the audit test's name), and a new kind of line needs an address in `addrOf` or it counts once by itself.
- `docs/held-by-tests.md` / the scheduler page: nothing leaves the page in this build; the host records which of
  D4073's lines a test now holds whole.
- `OUTSTANDING.md` [DRAFT-COUNT-HANDOVER]: built state; Q1 and Q2 open; filed: the OIL switch lines' address (reads 2
  for off-and-on), the plan a line belongs to (Astra's point), the 2,000 limit and the clocks for the database step.
- `npm run docsize` before ending the turn.

## Order, and what "done" is for the builder

0 main in → 1 audit test red → 2 writers (audit green) → 3 count tests red, then the module → 4 switch and delete → 5
old tests → 6 documents. Commit at each step; push only when the pull request's checks are not running.

While iterating run only the touched test files; then `npm run build` (the type check — `tsc --noEmit` is hollow here)
and `npm run lint:changed`. The full gates are GitHub's run on the pull request.

Finish with the executor's footer (Status / Changes / Checks / Open items / Readings). Under **Readings** list each of
design §10's ten that the build touched, and anything found that the design did not foresee — especially: a list place
that does not shuffle or a fixed one that does (step 3.1); a control the audit sweep caught (step 1); a case where the
Undo's line does not reach a day its step changed (step 2e).

## What is not in this build

- The tab's number (Q1) — one line, after his answer.
- An address for the OIL switch lines, the Leave War's record ids, a calendar note's id — each would turn a "2" into a
  "1"; D4073 accepts "counts once" for them. Filed.
- Which saved plan a line belongs to.
- Anything for the 2,000 limit or two clocks.
- The heading's look, the History button, "To sign / To publish" — built already on this branch, untouched.
