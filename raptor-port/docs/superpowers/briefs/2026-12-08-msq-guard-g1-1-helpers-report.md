# G1-1 — the two helpers' reports, kept whole (chat 321, 8 Dec 26; his D3423)

Each helper built in its own copy, red first; the coordinator cherry-picked each commit onto `claude/msq-s1-guard-6ae5e1` and re-ran the tests here. Their branches were named `-317` before this chat took the number 321.

---

# G1-1 helper A — the bid window and the drag window (chat 317)

- Branch: `claude/msq-g1-sheets-a-317` (cut from f00e5a623), commit **b8fc65430**, local only, not pushed.
- Worktree: `C:\Users\User\projects\Raptor\.claude\worktrees\agent-a520c97358c73b2e8` (node_modules is a junction to the main folder's).
- Files changed: `raptor-port/src/leavewar/ui/BidPicker.tsx`, `raptor-port/src/leavewar/ui/SelectSheet.tsx`, new `raptor-port/src/leavewar/ui/g1-sheet-count-a.test.tsx`. Nothing else touched.

## BidPicker (`bid-picker`) — counts
Opened values captured once with `useState(() => …)` right after the seeded states, so each matches its seed exactly.
- New bid's Remarks, till, Document: three boxes, counted **only while the box shows the new bid's draft** (`!held && !leaveRow`), as the survey says. A picked file is a box AND sets `always: true` (Q-B2).
- Duration (`portion`) against its opening half (`onlyPortion ?? heldLeave… ?? dayLeave.portion ?? 'full'`).
- The range: compared as `span`, not `range` — "Pick a range" seeds `{date, date}`, which the window itself treats as the one day (D1332), so that counts 0 until a second day is tapped.
- "All n days" / the day (`pick`) against its opening (`run ? 'all' : 'day'`).
- Grant OIL: reason, given by, and the amount as ONE box (`[oilPick, oilOther]`), each against the values prefilled from `credit` (an award on the day opens at 0).
- Post out: outcome ('overseas') and date (the day). Post in: date (the day).
- Not counted, on purpose: a held bid's words (`heldEdit`, saved by `closeKeeping`→`flushWords`), the approved leave's words (`LeaveWords`, saved by `leaveFlush`), the Approve-what-I-enter switch (remembered on the device), and opening a panel (Grant OIL / Post out / Post in) — not a box.
- **Record:** only on a held bid: `{ coll: 'lw.cell', id: '<warId>:<personId>:<date>' }`, warId from `warHolding(state.wars, date).period.id`. Read from `store.ts`: `setRequestWords` writes via `putList(personId, date, …)` into the war holding the date (`listAt`/`putList`, ~l.3374–3411), and `lwDecompose` (~l.1518) names each populated address `{ collection: 'lw.cell', id: `${warId}:${pid}:${date}` }`. Note setRequestWords writes the whole run of the bid (every day of it, each its own `lw.cell` record); the record named is the tapped day's. A new bid has no record.

## SelectSheet (`select-sheet`) — counts
- Words (Remarks, till, Document — Document also `always`): counted only for a one-man drag whose days hold nothing `keepWords` can put them on — no bid (any state) and no leave approved on the war. A small helper `wordsKeptOn(cells)` inside the file asks exactly that (`recordsAt … kind === 'request'` or `leaveInputsAt … row.lw`). Over several men the box is not drawn, so nothing counts.
- Duration ('full').
- Grant OIL: reason, given by, amount as one box. The amount is compared with what the app picked as the panel opened (FO·1 for a whole day, HO·0.5 for AM/PM) — that needed one new state `oilAt`, set in `openOil`.
- Post out: outcome ('overseas') and date (`sel.from`); Post in: date (`sel.from`).
- Not counted: words kept on bids/war leave (Q-G), the Approve switch. **No record** (it acts on the cells dragged).

## Failing first
Run against the unchanged sheets: **19 of 19 failed** — each because the sheet handed the guard no count at all (`warSheetCounts()` returned `[]`; e.g. "expected [] to deeply equal [ 0 ]", "expected [] to have a length of 1 but got 0"). Saved: `C:\Users\User\AppData\Local\Temp\claude\s\029082674861\scratchpad\g1-helper-a-red.txt` (first 17) and `…\g1-helper-a-red2.txt` (all 19, the two approved-leave cases added later and run against the restored old sheets too).
Test names: bid window — opens at 0 / words 1 / Duration 2 / put back; till tick; file picked always; range picked (one-day seed 0); "All n days" vs the day; Grant OIL reason/giver/amount (pick + other one box); Grant OIL prefilled from an award 0 until changed; Post out outcome + date 2; Post in date 1; held bid's words kept + record; new bid no record. Drag window — opens at 0 / words / Duration / put back; file always; words over a bid kept; Grant OIL auto pick 0, then one box each; Post out / Post in; no record. Wired: approved leave's words kept in both windows.

## Final results (each file run on its own)
- `g1-sheet-count-a.test.tsx` 19/19 passed; `g1-sheet-count.test.tsx` 6/6.
- The sheets' existing files, all green: awardclear 13, bidding 23, bidwindow-dayline 11, bidwords 14, docchip-open 5, draggrantoil 5, dragremarks 5, dragwords 12, isodates 11, leavebuttons 10, movestandard-synced 3, movestandard 23, msq-s4-posting 16, msq-s4-reads 21, nightwalk 6, oilhalf 11, onedoor-sheets 8, po 19, postout-date-delete 17, raptorsheet 11, round2 21, round3 51, selectsheet 25, halfwords 11, m4page 33, otherunavail 34 — 0 failed.
- ESLint is not set up in raptor-port (no eslint.config); instead `tsc -p tsconfig.app.json --noEmit` (cache file in the scratchpad, not the shared node_modules): exit 0, 0 errors.

## The builder's readings (not settled by his rulings)
1. The range counts by what the window acts on (`span`): "Pick a range" with only the tapped day is not a box.
2. Opening a panel (Grant OIL, Post out, Post in) is not a box; only what is typed or picked in it.
3. The bid window's new-bid words count only while the box shows them (survey's wording). Words typed for a new bid and then hidden by switching the Duration onto a held bid's half are still in the window's state and would be lost at a door, but are not counted.
4. The drag window's words count as kept wherever one of the man's days holds any bid or war-approved leave — even if only some days do (they land on those). Edge: for a member, a refused bid on a day closed for him is passed over by `setRemarksOn`, so words over only such a bid would be lost yet read as kept.
5. Remarks compared as typed (not trimmed), as the other built sheets compare their boxes: a lone space counts.
6. The bid window's record names only a held bid (the instruction). The approved leave's row edits an Inputs record too (`setLeaveRemarks` → its input); left out, since those words are kept — the coordinator may want `inputs/<iid>` there for G1-4.

## Found, not G1-1's job (not fixed)
- The approved-leave test could not open the window through the full grid in the wired set-up (wired store + projected people: no `cell-dusk-2026-02-11` drawn); it renders the window directly with `leaveInputAt`. Probably a test-set-up matter (projected people's ids/months), not an app fault — not investigated.
- None of the four sheets finished earlier (ManningSheet, ReqNameForm, ReqPanel, WarSheet) carries a `record`, though the survey's Record column names one for ManningSheet (`ruleId`) and ReqNameForm (seat).
