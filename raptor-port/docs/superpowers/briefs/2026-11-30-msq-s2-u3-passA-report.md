I ran on Opus 5.5 (claude-opus-5-5) in D:\wt\a223-u3 on branch a223-u3 (7d9eba921). Nothing committed, staged, pushed or built, and no lock taken. Full report: C:\Users\User\AppData\Local\Temp\claude\37df10f156419f1e\cd53959f-c776-4b83-969a-b216af400349\scratchpad\u3\pass-A-report.md

## Status
Pass A is done: every new and re-pointed test was seen failing first, then passing. Stopping before Pass B as asked.

The page does not draw the folded groups yet, so 17 UI test files that reach another squadron's man through the search now fail. That is expected; Pass B re-points them.

## What the model now does
- **The groups:** one group per other squadron, live men only, with its words: "142 · 38 people" / "150 · 1 person".
  - No group for a squadron with nobody live (decision 4).
  - The groups come in the one order: his home first, then by number.
  - A Plan holder stays on People and also stands in his home squadron's group, so each count matches its rows (decision 1).
- **The search:** another squadron's man is matched by callsign only (Q9), on People and in every group.
- **The Squadron tick:** gone from the filter, its count and its panel. "Showing n of m" counts the page's own list only.
- **Archived fold:** the page's own squadron's men only (R6).
- **CAT choices:** built from everyone the filter governs, the groups' men included (decision 14).
- **A row for a live man elsewhere:** the app now says a live man in one of the page's groups has a row there (R8). Archived and deleted men still have none.
- **addHomeChoices:** removed, with its row in the edit-rights inventory test and its mention in docs/data-schema.md.

## Files changed
- `src/ui/userslist-model.ts`: one shared body; new `foldsOf`; the flat list of search finds (`found`) retired.
- `src/ui/usersfilter-model.ts`: no `sqn`; `filterCount(f)` takes one argument; `usersView` loses `master` and gains `folds`; `addHomeChoices` gone.
- `src/ui/UsersFilter.tsx`: Squadron chips and the `master` prop gone.
- `src/ui/UsersPanel.tsx`: call sites only (the `master` argument dropped). Also `useUsersFilter` replaced by `useState(NO_FILTER)`. This moved forward from Pass B because removing `sqn` would make it throw.
- `docs/data-schema.md`, line 185.
- Tests:
  - new: `src/ui/msq-s2-u3-model.test.ts`;
  - re-pointed: `userslist-model.test.ts`, `msq-s2-lists.test.tsx`, `state/edit-rights-readers.test.ts` (one row removed), `msq-s2-rejudge10.test.tsx` (line 235).

## Seen failing first
| File | Before | After |
|---|---|---|
| `msq-s2-u3-model` | 16 failed, 3 pins passed | 19 passed |
| `userslist-model` | 3 failed | 7 passed |
| `msq-s2-lists` | 3 failed | 11 passed |
| `edit-rights-readers` | 1 failed | 4 passed |

Each failure was for the intended reason: no `folds` yet, a man found by his sign-in, the old filter keys, the CATs offered, or the row answer. The report lists each test with the message it printed.

## Runs (one file at a time)
Green:
- **Section 2 state files:** all 39, plus `edit-rights-readers` and `roster-readers` — 665 passed.
- **Guard files:** every one green, including `msq-guard-rollcall` 49, and `msq-guard-open` 12 with the brief's filter.
- **Other UI files:**
  - `msq-s2-d2826` 58, `msq-s2-rejudge11` 11, `msq-s2-u2-tap` 4, `msq-s2-u2fix2-postsheet` 5, `msq-s2-u2fix4-signin-box` 9
  - `onedoor-users` 22, `accounts-ui` 21, `admin` 5, `postout-landing` 4, `msq-sqn-menu` 13
- **Type check:** `tsc -p tsconfig.app.json --noEmit` exit 0.
- **Code check:** `lint:changed` found nothing new.
- **Line endings:** every touched file is still LF.

Red now, all for Pass B (failed / total):
- `msq-s2-asis` 3/24, `-rejudge` 12/23 (pins B1 and B2 among them), `-rejudge10` 5/21, `-rejudge2` 22/52, `-rejudge3` 18/39, `-rejudge4` 13/110
- `-rejudge5` 14/83, `-rejudge6` 10/21, `-rejudge7` 2/14, `-rejudge8` 3/32, `-rejudge9` 3/15
- `-row` 14/15, `-u2-row` 2/20, `-u2fix-tap` 4/5, `-u2l-tap` 1/4
- `msq-users-filter` 7/24, `msq-users-row` 2/7

There are three causes:
- A man of another squadron reached through the search is not drawn, because the folds are not drawn yet. Checked on `msq-s2-asis`: the row comes back empty.
- Some tests still press the Squadron tick.
- U2 fix 7's and U2L's "opens nothing" setups now find a row for Mako and Hunter, which decision 11 and Q4 turn into "opens his fold".

## Where the brief no longer fits
1. **Hunter's callsign is "Hunter"**, not "prow" (`prowler` is his person's id). I built the Q9 case with "hunt".
2. **"Less the men the page already lists" (§5) is not built:** decision 1 puts the Plan holder in both places.
3. **`useUsersFilter` went in Pass A**, not Pass B, for the reason above.
4. **The group heading field stays in the model, always empty.** Pass B can drop it when it redraws the groups.
5. **A group counts as "matched" only if a match survives the ticks**, so a group whose matches are all hidden is never drawn open and empty. This is my reading.
6. **The brief's UsersPanel line numbers are out of date.** The file is now 2,080 lines after D2826 and U2L. The decision-10 re-read is owed before Pass B.
7. **Four comments left stale for Pass B, where the brief puts them:**
   - `kindOf`'s comment;
   - the mention of B1 and B2 near line 1188;
   - "a master admin's Squadron ticks group the list";
   - the add-form comment naming `addHomeChoices`, which is already gone.

## Questions
None blocking. In Pass B I'll point the UI test helpers at both the page's own group and the folds. I'll stop before `msq-guard-rollcall.test.ts`, which is Pass C's edit.