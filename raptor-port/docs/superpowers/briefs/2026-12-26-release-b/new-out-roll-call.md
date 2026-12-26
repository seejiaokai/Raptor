# "New" out: every place, what stays, the order of work (a fresh Opus, high, 26 Dec 26, word for word)

**The host's notes.** Read, not run: each line is checked against the code before it is acted on. Its §5 says his yes keeps the better "pending" off until its own job: written before his "B", which switches it on in this same release (D4585, D4207). Its order: `new-out-roll-call-order.md`. Its FIND 1 (a wrong line in `data-schema.md`) is mended in its step 6.

---

**Ran:** searches, git reads and the two pictures. No test, build or browser, so nothing below is proven by a run. Nothing changed. Paths are under `raptor-port/`; `cm` = `src/ui/changesmodel.ts`, `CW` = `src/ui/ChangesWindow.tsx`, `quals.css` = `src/ui/scheduler/20-changes-quals.css`.

## 1. Where a person meets "new"

| Place | File:line | Verdict |
|---|---|---|
| Headings: "N new" (Edit Schedule, Board, View-only) | `html.ts` 1997-1998, 1910-1915 | Goes. A draft, or a published day with nothing waiting, shows the History clock |
| Gold dot in "N pending", and its hover "See what is new to you" | `html.ts` 1990-1995 | Goes. Hover keeps its other wording |
| Issued face, older version, next-week preview | `html.ts` 2014; `peek.ts` | Stay; never showed it |
| Top clock number, hover | `Shell.tsx` 317, 384, 455-459, 535 | Goes, with `clockNew` in both dependency lists. Hover: "Changes this week, and who made them" |
| ⓘ panel "N new" | `html.ts` 2993-2994, 3015; `08-windows-tools.css` 494-498 | Goes. A draft shows no count |
| First tab | `changesopen.ts` 26-34; `interactions.ts` 1149; `SchedBoard.tsx` 801 | "N pending" → To go out; every other door → All changes |
| "New to you" tab | `CW` 220-223, 331-333 | Goes. On a draft "All changes" is a lone tab, full width, as way A drew it. Keep it: its number is there and the keys land on it |
| Day-picker dots and hover | `CW` 344-347 | Goes |
| NEW tags, line dots, `fresh` class | `CW` 88, 95, 382, 404 | Goes |
| Empty words, Mark button | `CW` 371-372, 418-425 | Goes. "Tap a change…" foot and D4561 stay |
| OG tag and hover | `publish.ts` 1494; `hooks.ts` 153-157; `cm` 1166-1195 | Goes |
| Styles | `quals.css` 49-50, 67, 76, 94-97, 130-135, 138, 141-151 (number only), 153-160, `[data-og]` in 166 | Go. The rest of 166 stays for amendment tags |
| History bubble, its dots, phone hint "Tap a gold dot" | `histbubble.ts`; `CW` 328 | Stay: who changed it, not "new" |
| "To go out" | `pendlist.ts` | Stays |
| Logic, Help, bell, print | – | Nothing to do. Help's NEW is bug reports; the bell has its own read record |
| Guide route `changes` | `docs/find-your-way.md` 272 | The trap line goes; steps still work |
| IT flow guide | `scripts/itflow/content.mjs` 779, 802, 815; picture `r1-chip` | Three sentences and one picture go stale |

**`way-A.patch` left:**
- the Mark foot, empty words, NEW and dot branches, hovers, styles and the `'new'` tab type (`view.ts` 589);
- `doorTab` still asking;
- the whole count still working out zeros on every change.

## 2. Must not go

| Kept | Shared with "new" |
|---|---|
| "N pending" and its switched-off better count | No function of `cm` is used by the seven engine files. Both use `canonical.ts placeOf`/`isList`, `rowids.ts`, `slots.ts`: leave those |
| All changes, and its two views | `linesFor`, `linesOf`, `byItem`, `byWho`, `entriesOf` stay, without `fresh`/`on`. `histKind` stays; only `NEVER_NEW` goes |
| Cancelled rows under their own name (D4572) | `isCx`, `cxWords` (`cm`), also used by `histbubble.ts` |
| A moved input's lines on its present day | `editlog.ts` 153-182 |
| History clock on a day | `chgDayHasLines`, `weekRows`, `newsKey` (drop only `SEEN_VER` and `me()`) |
| Landing | `changesjump.ts`, `changeland.ts` |
| Who changed a setting | Separate; nothing shared |

**Goes with "new":** `cm` 438-568 (the old plain net count: no screen draws it, only tests call it) and 570-1135 except `newsKey`.

One line leaves "All changes" for that day: `linesFor` also lists a line only because it is new (input of a man since posted away; `changes-doors` 330).

## 3. Saved data

| Data | Other readers | Recommendation |
|---|---|---|
| `seen:<pid>` marks | None on screen; permission, storage and Undo lists name it | **Stop writing; leave `state/changes.ts` and its gate asleep.** No button means nothing true to save, and this release then touches no permission or storage rule. Size: a comment. Its tests stay (`changes.test.ts`, `elog-rows`, `units-sqn-fixread`, both `people-settings-wire`). When "new" returns, start everyone afresh; never read old marks |
| `seenFrom` on an account | None but "new" | **Keep writing.** One field; says where a new account starts. Size: nothing |
| `pl` | `histclass.ts` 96-98, `editlog.ts` 164, `isCx` | **Keep, all kinds.** Inputs and cancels need it now. The rest (`row:`, `note:`, `hide`, `sign:`, `wave`) has no reader left but cannot be filled in later |
| `pv` | `cxWords` | **Keep.** Same reason |
| `step`, `rv`, `steps`, `wdate` | `editlog.ts`, `histclass.ts`, `changelines.ts`, `changesjump.ts` | **Keep** |

D4163's saved copy needs a new record; none of these is that copy.

## 4. Tests

**Go whole:** `new-to-you.kinds.test.tsx`, `new-to-you.random.test.tsx`, `new-to-you.model.ts`, `changes-fresh.test.ts`, `draft-count-memo-shown.test.tsx`.

**`putback-marks.test.tsx` stays whole:** it tests waiting marks (D98), nothing of "new". Losing the kinds file should ease its time-out; only GitHub's run proves it. Do not raise its limit.

**Rescue before deleting:**
- `draft-count-fresh`: 168 and 205 (a line's saved place), 254, 267 and 580 (pending half), 928, 940, 1036-1083 (Auto sort's one line), 1084-1160 except 1111 (cancelled rows).
- `draft-count-fix2`: 241, 259. `fix3`: 136. `fix4`: 116-153 (list half).
- `draft-count-after-undo`: 49, 119 (list half).

| Reversed | Before → after | Followed |
|---|---|---|
| `changes-doors` 144, 154, 248 | dotted "N pending" opens New to you → To go out | D4290, D4292 |
| `changes-doors` 186, 219, 291, 296 | New to you → All changes | D4290 |
| `draft-heading-count` 80, `surfaces` 83 | "1 new", no clock → clock, no number | D3501 |
| `surfaces` 115, `dpfixes` 99, `fresh` 557 | panel "N new" → no count | D3960 |
| `dpfixes` 75, `surfaces` 169 | OG worn → none (`dpfixes` 87 goes) | D172 |
| `surfaces` 150 | gold dot on Friday → none | D170 |
| `changes-view` 463-676 | New to you's lists → gone; keep the "All changes" halves | D4192, D4296, D4195 |
| `e2e/changeswin` 61, 126, 157 | as above; 288 goes | D170, D4290 |

**Also change:**
- `changes-view` 287, 392, 682, 697; `draft-heading-count` 121, 141, 161-180.
- `changesmodel.test` 337-408, 466, 602-655; `titleturn` 114; `draft-count-memo-cost`; `histbubble.test` 319.
- `rulewho` 340, `multi-sqn-job2-elogundo` 96, `multi-sqn-elogundo-long` 116: they use the old count as proof, so check the Undo line's squadron and steps instead.
- `e2e/og-tag-count`: keep the amendment kinds. `changeswin` 562: OG part only.

## 5. Rulings and documents

- **`scheduler.md`, about "new":** 511-512, 519-521, 524-536, 551, 553-562, 564-565, 567-570.
- **`scheduler.md`, both numbers (keep the "pending" half):** 522-523, 537-544, 550. Leave 552 (D3465, the need).
- **D4207** says dropping "new" switches the better "pending" on; his 26 Dec yes keeps it off until its own job. State which stands.
- **`ui-contracts.md`:** 1275-1289, 1303, 1310, 1324-1326, 1346, 1358-1363, 1389-1403, 1413-1458, 1492.
- **`data-schema.md`:** 158, 541-574, 597-602, 684. **`data-model.md`:** 682-687, 702-703, 994, 1734.
- **Others:** `word-list.md` 58, 60; `feature-impact.md` 149; `file-map.md` 1029, 1101, 1104-1106; `undo-contract.md` 392; `design-practices.md` 671; `engine-rules.md` 4771; `walk-scripts.md` 92.

## 6. Order of work

| Step | Failing test first |
|---|---|
| 0. Move the rescued cases to files of their own | None: green before and after |
| 1. Doors (`doorTab`) | Someone else's unseen change: "N pending" opens To go out, every clock All changes |
| 2. Headings, ⓘ, top clock, styles | Same world: a clock on the draft, no `.dnew`, `.dnewdot`, `.chgnum`, `.dip-chg` |
| 3. Window: tab, dots, NEW, Mark, tab type | A draft has one tab, a published day two; the words "new to you" nowhere |
| 4. OG: hook, `alAttr`, styles | Someone else's puck on a draft carries no tag |
| 5. Delete the count; `linesFor` plain; delete tests | A source scan: no app file but `state/changes.ts` calls `markSeen` or `isNewToMe` |
| 6. Rulings, documents, guide | The document check, the guide's route test |

**Three likeliest ways it goes wrong unseen**
1. **`pl`, `pv` or the input-day listing is cut as "new's own".** Cancelled rows fall back under "The day", a moved meeting's remark leaves its day, and documents and LATE marks show under "Affects schedule".
2. **Tests stay green while checking nothing, or vanish with the count.** Checks that filter on `fresh` and expect none pass for ever. Tabs picked by position (`changes-view`, `changes-doors`, `changeswin` 359) press the wrong one: the second tab becomes To go out, or does not exist. The Auto sort and cancel checks disappear unless rescued.
3. **A half removal, as in way A.** Numbers read nothing while a hover, an empty tab or the Mark button survives on a page nobody opened. Walk Edit Schedule, Board and View-only, as admin and member, on phone and PC, with someone else's changes unseen.

FIND 1 | NOT THE APP | `raptor-port/docs/data-schema.md` 561 says nothing a person reads is made from `pl`/`pv`; a cancelled row's words are (`cm cxWords`) | D4572: means it so
FIND 2 | NOT THE APP | `raptor-port/docs/mock/2026-12-26-number-out/way-A.patch` leaves the parts of "new" listed in section 1
