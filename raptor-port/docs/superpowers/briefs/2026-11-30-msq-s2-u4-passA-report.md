# U4 Pass A: the model

**Model:** Opus 5.5. **Worktree:** D:/wt/a225-u4, branch `claude/msq-s2-u4-225`, on top of `79b4d216e`. Nothing committed, staged or pushed; no lock taken; no full suite and no build run.

## Status
Done. The model now gives the page one ordered list of groups, the "Nobody matches." answer and the two rules. 23 new model tests: all 23 failed on the old code, all pass now. The 8 other test files that import the model or sit next to it are green unchanged. The type check and the code check are clean.

## Changes, file by file
- **`raptor-port/src/ui/usersfilter-model.ts`** (the only app file touched):
  - `usersView(unit, iso, query, f, page = {})` takes an optional fifth argument, `UsersPage = { waiting?, folds?, held? }`:
    - `waiting`: the number of requests, which the page passes from `waitingHere()`, so the model stays pure;
    - `folds`: his fold choices;
    - `held`: the open row's group.
    - Every existing caller passes four arguments and is unchanged.
  - `UsersView` gains three fields beside `groups`; `groups` itself is not reshaped:
    - `order: PageGroup[]` — Waiting, People, Archived, then U5's three places (Outgoing, Incoming, "From other squadrons"), then `sqn:<unit>` per fold in the one order. Each group carries `{ key, onPage, rows, shows, open, count }`.
    - `nobody` — a search is typed and no group but Waiting has a matching row.
    - `rules: { a, b }` — A while Waiting shows; B only where a squadron fold shows and People, Archived or one of U5's places shows too.
  - `shows`, as you decided:
    - with no search, every group on the page shows;
    - while searching, a group shows only with a matching row, except Waiting, which shows while anyone is waiting (D3092).
  - `drawnCase` is not built. The search alone decides.
  - **Archived**, as today (your answer 2): `onPage = archivedAll > 0`, ticks applied; `count = archivedAll`.
  - **Matching** (R5): `rows` are the existing search-and-tick rows, read whatever the fold state. No second match anywhere.
  - **Counts are whole:** people `l.count`, folds `count`, archived `archivedAll`, Waiting the number passed in. U5's three are always empty and not on the page.
  - **New exports:**
    - `GroupKey`, `PageGroup`, `UsersPage`;
    - `FoldChoices { tap; q }`, the same shape as the page's `Folds`;
    - `ARCHIVED = 'archived'`, the Archived fold's key in `FoldChoices`, beside the squadron ids;
    - `NO_CHOICES`;
    - `foldIsOpen(at, matched, fo, searching, held)`: the held group, else (while searching) his press during the search, else a match or his tap; else his tap. It is U3's `foldOpen` rule, applied to the Archived fold too (R3a).
  - A private `pageOrder(...)` works the list out from what `usersView` has already read: no second walk of the people, no second match.
- **`raptor-port/src/ui/msq-s2-u4-model.test.ts`** (new): 23 tests, jsdom, `withThird()`. I checked every search string against every callsign, sign-in and request on 142, 149 and 150 first. The 149 men come from `state/demoseed.ts` DEMO_149_PEOPLE; 150 holds only Mako.
- `userslist-model.ts`: not touched; R5 did not need it.

## Checks
- **Red first:** the 23 new tests against the old model gave `Tests 23 failed (23)`.
  - Every failure was the missing field: `order`, `rules` or `nobody` undefined, so "Cannot read properties of undefined" or "expected undefined to deeply equal …".
  - No setup assertion failed.
  - **None passed on the old code.**
- **Green:** `npx vitest run src/ui/msq-s2-u4-model.test.ts` gave `Tests 23 passed (23)`.
- **Importers and neighbours, one call** — `msq-s2-u4-model`, `msq-s2-u3-model`, `msq-s2-lists`, `msq-s2-rejudge10`, `state/edit-rights-readers` (the files that import the model), plus `msq-users-filter`, `onedoor-users`, `msq-s2-u3-page` and `userslist-model`:
  - `Test Files 9 passed (9)`, `Tests 170 passed (170)`.
  - vitest also printed its usual "ESM syntax in a file loaded as CommonJS (vite.config.ts …)" notes. These come from the config loader and fail nothing.
- **`npx tsc -b`** (from raptor-port/): exit 0, no output.
- **`npm run lint:changed -- --base HEAD --include-untracked`:** "Code check: no new finding (2 changed files read against HEAD)."
- `git status`: the model file modified, the test file new. Nothing else.

## The tests (each named, each seen failing first)
- **The order:**
  1. Kestrel's page with no search: the keys in order; U5's places and an empty Archived not on the page; U5's places always empty.
  2. Mako with Plan of 149: 150 before 142.
  3. The order never changes with a search or a tick.
- **On the page, shown, counts:**
  4. "ranger": People on the page, not shown, count whole; 142 shows Ranger with its whole count; 150 not shown; Waiting not shown.
  5. No search: Waiting, People and both folds shown.
  6. Every group's count is the same with and without a search ("ranger", "zzqq", "osprey", "merlin"; Merlin archived).
- **Folds:**
  7. F4: 142 folded by his press during the search still shows, `open` false, `nobody` false.
  8. A match opens 142; his tap on 150 is kept, and decides once the search is cleared.
  9. Decision 3 as narrowed: held 142 with "osprey" is hidden (`shows` false) but `open` true; cleared, it shows and is open.
- **Nobody and Waiting:**
  10. "zzqq": nobody, nothing shown.
  11. Two requests (through the app's own "Request access") and "zzqq": nobody, only Waiting shown, count 2, rules A only (D3092).
  12. Two requests and "osprey": Waiting and People, People holding Osprey.
  13. Personnel ticked, no search: not nobody; People shown with no rows (D3094, second half).
- **Archived (D3093):**
  14. Merlin archived: "zzqq" no Archived, nobody; "osprey" People only; "merlin" Archived alone, open, not nobody.
  15. R3a: his choice with no search survives a non-matching search; a matching search opens it; clearing goes back to his choice.
  16. His press during a matching search folds it, and it still shows.
  17. WSOs ticked: Archived not on the page (today's rule); its count is 1 with no tick.
- **Tick plus search (D3094):**
  18. Pilots ticked and "ranger": only 142 shows.
- **One matcher (R5):**
  19. Positive control: Saber sets Ranger's sign-in to zebra.quagga@mail. "zebra" finds him on 142's page. On 149's page as Kestrel nothing shows, and the whole `order` equals "zzqq"'s.
  20. "ad2" (Hunter's sign-in) on 149's page, with no tick and with Pilots ticked: People and 142 hidden, and `order`, `line`, `shown`, `of` all equal "zzqq"'s. "hunter" finds him on People and under 142.
- **Rules:**
  21. No search: A and B. "hunter": B only. "ranger": none. "osprey": none. "zzqq": none.
  22. Requests waiting and "ranger": A only, never A then B.
  23. Merlin archived: "merlin" gives none; no search gives A and B.

## What Pass B must know
1. **Pass the page's state in:** `usersView(unit, today, q, filt, { waiting: waitingHere().length, folds, held: heldPlace })`.
   - Key `FoldChoices` like today's `Folds` (squadron ids), with the Archived fold's two layers under `ARCHIVED` in the same `tap`/`q`. That replaces `archOpen`, and fixes A5.
   - Then switch UsersPanel's `foldOpen` (l.1914) and `archOpenNow` (l.2123) to read the model's `open`. **Until then the open rule exists twice:** the model's `foldIsOpen`, and the page's `foldOpen`. Pass B removes the page's copy.
2. **One formula for the Archived fold's open state:** `stillListed`'s copy (`seen.at.arch ?? (!!seen.at.q && v.archived.length > 0)`, l.1481) must read the same place (your answer 2). The two layers also go through PageAt/ListAt `arch`, `hisOwnAsBefore` and `landWrites` (your answer 5). A landing on an archived man sets `tap.archived = true`.
3. **Draw from `order`:** a group is drawn only where `shows`, its contents only where `open`.
   - `#accArchived` is drawn where `archived.shows`, no longer on `archivedAll > 0` alone.
   - The page-level `#accNoMatch` where `nobody`. Today's in-list line only with no search and People empty (`!q && people.rows.length === 0`). Never two `#accNoMatch`.
   - Rule A where `rules.a`; rule B (new markup, j6) where `rules.b`. The Add form's own rule stays.
   - People's heading, its Showing line and column heads only where `people.shows`.
   - Waiting's heading and list only where `waiting.shows`.
   - The rule list already includes U5's places, so U5 adds nothing there.
4. **`held` covers squadron folds only.** Pass a squadron id (`heldPlace`); People's place `''` and an archived row's null hold nothing open, as today.
5. **Page tests that will turn red, already approved:**
   - u3-page l.177, l.198, l.296, l.311 (new scenario: a search matching another 142 man) and l.328;
   - the u3-page describe "decision 3 … whatever the search does", to be renamed;
   - `onedoor-users` "outlaw": no "Nobody matches."; Casper in the Archived fold. Its comment cites D3092–D3095 and says his answers reversed the brief's "unchanged (F2)".
   - None turned red in Pass A, because the page does not read `order` yet.
6. **The `line` field is unchanged.** u3-model l.160 ("0 of 0") stays green. The page hides the line by `people.shows` (D3094).

## Doubts
- **Archived press during a search with no match.** While searching, `open` for the Archived fold also follows his no-search tap when there is no match. That can only matter while it is hidden, so nothing visible changes. I kept U3's one rule for every fold rather than add a second rule for the Archived fold.
- **Rule B and U5.** Rule B counts U5's three places as "above" — always false in U4. That makes it ready for U5 without a change; say if you want it limited to People and Archived only.

## Rulings
None this pass.
