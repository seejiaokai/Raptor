**All 64 breaks that can matter today now turn a test red.** The first run of 66 left 28 green. I wrote tests for 26. The other two lines decide nothing today and are off the list.

**Runs**
- GitHub 52160949038: 38 of 66 caught.
- GitHub 52164801570, with the new tests: 63 of 64. It ends red on #3, where my first test was wrong.
- #3's test replaced; #1–3 rerun on his PC: 3 of 3. The full list was not rerun after that; only that one test file changed.
- `npm run build` passes.

**Commit:** `8865039b07`, tip of `claude/breaks-623-oil`, four commits on `b8a7d94167`, pushed to that spare branch only. The tests are in `eef6b97039` and the tip; the other two hold the list (`scripts/handpass/breaks/lookback-oil.json`). No app code or existing test changed; only import lines in two test files.

Test files: **H** `oilholidaycrowd`, **S** `oilseatrow`, **D** `deletedaward`, **G** `dragoildeleted`, **N** `oilleftnote-css` (new).

| Break (list numbers) | App file | Red in |
|---|---|---|
| Day's own mark; empty day (1, 2) | oilev.ts | H |
| Crowd last in the mark (3) | oilev.ts | GREEN → H |
| every/some; SPARE alone (4, 5) | oilev.ts | S |
| Cancelled row; own row; empty address (6–8) | oilmode.ts | S |
| `deletedOn`, `deletedSince`, calendar notes (9–12) | people.ts, plan.ts | D, plan, caldrag |
| Hand-over (13) | sync.ts | D, G |
| Tracker door (17, 18, 20) | store.ts | GREEN → D |
| Award's edit (21, 22) | store.ts | GREEN → D |
| One-day door (23) | store.ts | D |
| Barred days out before other checks (27) | store.ts | GREEN → D |
| Day order (15, 30) | store.ts | GREEN → D |
| Other store lines (14, 16, 19, 24–26, 28, 29) | store.ts | D, G |
| Save check: call, both stores, correction, saved rows, delete's day (31–33, 35, 38, 40) | perms.ts | D |
| Save check: other pools, unchanged entry, same command, memory (34, 36, 37, 39) | perms.ts | GREEN → D |
| Undo/Redo (41–45) | person-delete.ts | GREEN → D |
| Undo/Redo, earlier day (46) | person-delete.ts | D |
| Drag window (47–50) | SelectSheet.tsx | G |
| One-day window (51, 52) | BidPicker.tsx | GREEN → G |
| Its "Blocked:" look (61) | OilAmount.tsx | GREEN → G |
| Note drawn, Undo, words, step (53, 56, 57, 59) | Matrix, OilLeftNote, oilleftsay | G |
| Note: period, page left, phone (54, 55, 58) | Matrix, OilLeftNote | GREEN → G |
| Phone rule (60) | approvals.css | GREEN → N |
| Words (62, 64) | oilleft.ts | D, G |
| Three names (63) | oilleft.ts | GREEN → D |

**Lines that decide nothing today**
- `updateLedgerEntry` judging the day an award ends on: an earlier line already refuses any date change. The plan's §8 says the first D test holds this; it does not. The D3021 Move needs its own test.
- The hidden-person name in `oilLeftOut`: by reading, no door reaches it.

**Limits**
- The one-day window tests hand the store a delete day, because the app cannot reach that state.
- N pins the CSS text, not the look.
- Not run: any browser test, the code check, the document check.
- `docs/file-map.md` needs lines for the list and N.

**App fault, older than this job:** Undo sticks behind a deleted person's step. It is already filed (OUTSTANDING.md line 762, item 10). I saw it through the app's own functions, not on screen.

FIND 1 | TODAY | Hunter (142's admin) ; Leave War, then Admin → Users ; Grant OIL to one person, Grant OIL to Ranger (142's member) for tomorrow, Delete account on Ranger, then Undo twice: refused each time, and the first grant can no longer be undone
FIND 2 | NOT THE APP | `deletedaward.test.ts`, "an award given before the delete and undone never comes back by Redo": it stays green without the Redo check, because a delete by hand ends every Redo; the new midnight test covers it
FIND 3 | NOT THE APP | `docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md` §8, the D3021 claim above
