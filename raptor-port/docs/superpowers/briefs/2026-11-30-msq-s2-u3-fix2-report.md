Model: Fable 5.2 (claude-fable-5-2). Worked only in `D:/wt/a223-u3`. Nothing committed, pushed, built or locked; no full suite; no record file touched. `npx tsc -b` from `raptor-port`: exit 0, after all changes.

## Result
Both faults fixed, each red first. 16 test files run one at a time after the fixes, all green (list at the end). One point for the host under R2-2: Cancel and Save by a press are NOT changed — the page gives the keys back for Escape only, on every row (see below).

## R2-1 (MEDIUM) — a put-away row whose man was GIVEN Plan came back open
- **Cause, as found:** as the four readers said. `stillListed` in `src/ui/UsersPanel.tsx` asked the People standing one way only (`!(seen.at.people && !onPeople(v, pid))` — "was on People, is not now"). A row put away while its man was off People passed when he came onto it.
- **Changed (`UsersPanel.tsx`):** that clause is now `&& seen.at.people === onPeople(v, pid)`; the comment over `PageAt` now says "changed, either way — he has left People, or come onto it". Nothing else. `listedNow` (the press-time guard) was already two-way.
- **Tests failing, then passing:** all four proofs copied to `src/ui/` and run on round 1 as built — `zz-fable-1` (reopened, View picked, Save wrote View, no note), `zz-opus-1`, `zz-security-2-f1`, `zz-astra-1` (the Undo road) — each 1 of 1 failed; after the fix each passed.
- **Lasting test:** `src/ui/msq-s2-rejudge10.test.tsx`, §60 at U3, straight after round 1's "a man GIVEN Plan unseen" case: "a man GIVEN Plan while his row is put away…" (Fable's proof shape: Kestrel, Hunter holding nothing of 149, View picked under "▾ 142", put away by search, Saber gives Plan, search cleared → closed, Plan stands, no note, Hunter drawn on People and under 142). Run against round 1's `UsersPanel.tsx`: that one test failed, 26 passed; with the fix 27/27.

## R2-2 (LOW) — Escape where the group stood open only for the open row left the keys on nothing / on the People copy
- **Cause, as found:** as Fable and Astra said. When the row closes, `foldOpen` no longer holds the group open, so it folds in the same draw; `escRowAt` then finds no row in that group and falls back to any copy of the man (Hunter's People row) or to nothing (Ranger → the page body). `useEscRow` could only hand `keysBack` a row's `.acc-tap`.
- **Built — Astra's shape (the group still folds; nothing he sees changes):**
  - `src/ui/sheetfocus.ts useEscRow`: a fifth, optional argument `back?: (key) => HTMLElement | null` — the return-target resolver. Left out, exactly as before (`row(k)`'s `.acc-tap`). `keysBack` itself already took a resolver and is untouched. The one other caller, `SquadronsPanel.tsx`, is unchanged.
  - `src/ui/UsersPanel.tsx`: new `escBackAt(key)`, passed as `back`. For a row under a squadron's heading: that exact row's button if still drawn, otherwise that fold's heading (`[data-testid="acc-folds"] [data-fold="<unit>"]`); no cross-copy fallback there. For a row on People or in the Archived fold (which stay drawn when closed): its own button via `escRowAt`, as before. `escRowAt` (used to locate the open row for Escape) is untouched. No fold state is written — R4's rules stand.
- **Tests failing, then passing:** `zz-fable-2` (2 of 2 failed: both roads "nowhere (the page body)"), `zz-astra-2` (2 of 2 failed: Hunter → his People button, Ranger → body); after the fix all 4 passed.
- **Lasting tests:** `src/ui/msq-s2-u3-page.test.tsx`, new describe "fix round 2, R2-2" straight after round 1's E, 4 tests: the search road for Hunter and for Ranger (closed, 142 folded, row not drawn, keys on the 142 heading; then a further search typed and cleared leaves 142 folded — R4); the regrouping road (Hunter opened on People, Plan taken, carried under 142, Escape → 142 heading); and a pin (142 also tapped open by him: Escape leaves it open, keys on that row, not the heading). Run against round 1's two source files: the 3 non-pin tests failed, 25 passed; with the fix 28/28. One import added (`notify`).
- **Cancel and a row's own Save — what the page already does, named:** nothing. I probed it (a throwaway test, deleted): a press on Cancel, or on Save, leaves the keys on the page body in every case — a row on People, a row under a heading he tapped open, and the open-only-for-the-row case alike. The page gives the keys back only on Escape (`useEscRow` marks a close only when Escape made it). So Cancel and Save do land "the same way" everywhere — on nothing — and this round does not change that. I did not build a keys-back for Cancel/Save: it would be a new behaviour on every row of Admin → Users (and the same hook serves Admin → Squadrons), not part of this case. Filed below as lead 1.

## Files changed
- `raptor-port/src/ui/UsersPanel.tsx` (`stillListed` clause; `PageAt` comment; new `escBackAt`; `useEscRow` call and its comment)
- `raptor-port/src/ui/sheetfocus.ts` (`useEscRow`'s optional `back`, its comment)
- `raptor-port/src/ui/msq-s2-rejudge10.test.tsx` (+1 test)
- `raptor-port/src/ui/msq-s2-u3-page.test.tsx` (+4 tests, one import)

All `zz-` files are deleted from `src/ui/`. Left behind, untracked, in `raptor-port/.tmp/`: my `fix2-*` logs and two `.keep` copies (safe to delete).

## What a person will now see differently
- **R2-1:** a short row he put away by a search, whose man was given Plan meanwhile, comes back closed (before: open with the old pick). No note, as the mirror case.
- **R2-2:** nothing to the eye. A keyboard user who presses Escape on a row under a heading that folds back with it now has the keys on that heading (before: nowhere, or on the man's People row).
- No new words.

## Tests run after the fixes, one file at a time, all green
`msq-s2-rejudge10` 27, `msq-s2-rejudge5` 83, `msq-s2-rejudge9` 15, `msq-s2-u3-model` 20, `msq-s2-u3-page` 28, `msq-s2-u3-edit` 14; every test file naming `useEscRow`, `keysBack` or `sheetfocus`: `escwindows` 24, `msq-guard-rollcall` 49, `msq-sqnlist-escape-over-input` 4, `oilkeysback` 6; extra, the Users/Squadrons test files that press Escape: `msq-s2-d2826` 58, `msq-s2-row` 15, `msq-squadrons-panel` 17, `msq-users-filter` 19; the two source-text scans `engine/inputs-readers` 7 and `state/perms-scan` 2.

## Leads, unfixed
1. **Cancel and Save by a press leave the keys on the page body, on every row of Admin → Users** (People rows included; older than U3). The brief's R2-2 wording lists Cancel and Save beside Escape; only Escape has ever given the keys back. If wanted, it is a job of its own: it changes every row, likely Admin → Squadrons too, and a mouse press on Cancel would then move focus to the row's button — worth a look in a real browser for a focus ring before deciding.
2. **Not checked in a running browser:** both fixes are proved in the test page only. Whether the 142 heading shows the keyboard ring after Escape is the walk's to see.
3. Round 1's leads 1–3 (the wrapped short-row line's 3px, whole rows' wide gaps, the stale comment in `msq-s2-rejudge10` over "control, re-pointed at U3") are untouched.
4. `zz-security-1-f1` in the proofs folder is not named by this brief; I did not run it.