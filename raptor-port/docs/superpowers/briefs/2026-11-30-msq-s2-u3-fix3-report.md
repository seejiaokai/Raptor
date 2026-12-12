Model: Fable 5.2 (claude-fable-5-2). Worked only in `D:/wt/a223-u3`. Nothing committed, pushed, built or locked; no full suite; `dist`, the servers, the main folder, `HANDOFF.md` and every record file untouched. `npx tsc -b` from `raptor-port`: exit 0, after all changes.

## Result
R3-1 fixed, red first. 16 test files run one at a time after the fix, all green.

## The cause, as found
As Fable's read said. `escBackAt` in `raptor-port/src/ui/UsersPanel.tsx`: for a row opened on People it only asked `escRowAt` (People's list, then any open row, then any row of his). With Hunter off People and "▸ 142" folded, all three miss and `useEscRow` hands `keysBack` nothing, so the keys fall to the page body. The heading fallback existed only for a row opened under a squadron's heading, and only for that one squadron.

## What I changed (one function, plus its comment)
`escBackAt` now reads the man from the key and uses `under(u)` = his row's button in that squadron's fold where drawn, else that fold's heading:
- Archived-fold row: unchanged.
- People row: his People button; gone → `under(his home today)`. The old "any row of his" step no longer comes before the heading.
- Squadron row: `under(that squadron) ?? under(his home today)`.
- Last resort, in order: (1) any row of his the page still draws; (2) the Archived fold's button `#accArchToggle`, only when he is archived AND of the page's own squadron; (3) the search box `#accFind`.
No fold state is written; nothing is opened to keep the keys (R4 stands). `sheetfocus.ts` is untouched.

## My last-resort choice, and why
Both, by case — not one or the other:
- **The Archived fold's button for the page's own man now archived.** His row now lives in that fold, so its button is to him what "▸ 142" is to Hunter — the heading over his row. Same rule as the main fix. The fold is not opened for him.
- **The search box for everything else** (Fable's reading kept). The Archived fold holds the page's own squadron's men only (U3's rule), so for another squadron's archived man that button would point at a fold he is not in; and for a deleted man there is nothing of his left. The search box is always drawn and is where a keyboard user would go next to find anyone.
- Step (1), "any row of his still drawn", is my addition before those two: it is reached only when no heading of his is drawn, so it cannot bring back round 2's "his other copy on People" fault. It covers his row in an already-open Archived fold, and a man posted into the page's squadron unseen whose old heading went. That second case is by reading only, not run.

## Tests failing, then passing
- Proof `zz-fable-1-f2` copied to `src/ui/`: on round 2 as built 1 failed, 3 passed (keys "nowhere (the page body)"); after the fix 4 of 4. The `zz-` file is deleted.
- Lasting tests in `src/ui/msq-s2-u3-page.test.tsx`, a new block "fix round 3, R3-1" straight after round 2's R2-2 block, 4 tests:
  1. Kestrel opens Hunter on People, Plan gone with nothing redrawn, Escape → closed, Hunter off People, 142 still folded, keys on the 142 heading.
  2. pin: the same with 142 open by his tap → keys on Hunter's row under 142.
  3. last resort, the search box: Kestrel opens Osprey (149's member) on People; Osprey archived then deleted with nothing redrawn; Escape → no row of his anywhere, keys in the search box.
  4. last resort, the Archived fold's button: the same with Osprey archived only → off People, the fold not opened, keys on its button.
- Run against round 2's `UsersPanel.tsx` (put back for one run, then restored): tests 1, 3 and 4 failed, 29 passed. With the fix: 32 of 32.
- Not reached in a test: the brief's own example of the last resort (another squadron's only man gone unseen, so its heading went). In the test world 150's only man is Mako, its last admin, and the app refuses to archive him ("Mako is 150's last admin…"). That road ends at the search box by the same code line test 3 proves.

## Run after the fix, one file at a time, all green
`msq-s2-u3-page` 32, `msq-s2-u3-model` 20, `msq-s2-u3-edit` 14, `msq-s2-rejudge10` 27, `msq-s2-rejudge5` 83, `msq-s2-rejudge9` 15; every test file naming `useEscRow`, `keysBack` or `sheetfocus` (re-searched, the same four as round 2): `escwindows` 24, `msq-guard-rollcall` 49, `msq-sqnlist-escape-over-input` 4, `oilkeysback` 6; round 2's extras: `msq-s2-d2826` 58, `msq-s2-row` 15, `msq-squadrons-panel` 17, `msq-users-filter` 19; the two scans `engine/inputs-readers` 7, `state/perms-scan` 2.

## Files changed
- `D:/wt/a223-u3/raptor-port/src/ui/UsersPanel.tsx` (`escBackAt` and its comment)
- `D:/wt/a223-u3/raptor-port/src/ui/msq-s2-u3-page.test.tsx` (+4 tests, no new import)
Left behind, untracked, in `raptor-port/.tmp/`: my `fix3-*` logs, scripts and one `.keep` copy of the fixed file (safe to delete).

## What a person will now see differently
Nothing to the eye, no new words. A keyboard user who presses Escape on a row whose man has left that spot unseen now has the keyboard ring on the "▸ 142" heading (or his row under it if open) instead of nowhere; in the rare no-heading cases, on "▸ Archived" or the search box.

## Leads, unfixed
1. Not checked in a running browser: proved in the test page only. Whether the ring shows on the heading, on "▸ Archived" and in the search box after Escape is the walk's to see. A ring landing in the search box also puts a typing cursor there — worth a glance on a phone, where it may raise the keyboard (Escape is a hardware-keyboard press, so I judge it unlikely to matter).
2. An Archived-fold row whose man is restored unseen while open: path unchanged this round (it still finds any row of his); not probed.
3. Round 2's leads stand untouched (Cancel and Save by a press give the keys back nowhere, on every row; round 1's three).