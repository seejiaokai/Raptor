# S2 step U5 — Pass A report: the model, additive

**Builder: Opus 5.5 (model id claude-opus-5-5), checked at the start of this pass.** Worktree `D:/wt/a232-u5`, branch
`claude/msq-s2-u5-232`, on `7d7abfa08`. Nothing staged, committed, pushed or built; no lock taken; no browser test, no
full unit suite. Read first, whole: the brief (the orchestrator's C1–C8, §2, §3, §4, §5 Pass A, §7 Pass A, §8), Pass 0's
report with the orchestrator's answers (§6 — D1 to D9, which win), the People & accounts page's Admin → Users and
"Outgoing and Incoming" lines, and the full rows of D3081, D3082, D3083 and D3086.

Names: Kestrel (149's admin), Hunter (142's admin, Plan of 149, View of 150), Saber (master admin, home 142), Ranger
(142's member, View of 149 and of 150), Osprey (149's member), Mako (150's own admin); 149's Merlin, Harrier, Condor
(pilots), Falcon, Heron, Raven, Shrike, Gannet (WSOs), none with a sign-in.

## Status

**Done.** The model answers the block ("From other squadrons" with its "View only"), Outgoing and Incoming, their
counts, rows, `shows` and `open`, and People's own pieces — on fields of their own on `UsersView`, carried through
`withPage` (Pass 0's D1). **The page's output is unchanged:** `order`, `nobody`, `rules`, `groups` (People's rows, own ∪
Plan holders), `folds`, `people`, `shown` / `of` / `line` and `cats` are exactly as U4 built them; `UsersPanel.tsx` is
not touched and reads none of the new fields. Every existing test green with none changed (Checks, below).

## Changes, file by file

- **`src/leavewar/sync.ts`** (decision 2; the orchestrator told the other chat editing it) — two additions beside
  `postingPendingTag` and that function reworded from them; nothing else in the file touched:
  - `postingRecordOf(id)` (not exported) — the posting record `postingPendingTag` read inline before (the loaded war's,
    or his home's stored war through `foreignHome`), moved into a helper so the tag and the reader read one record.
  - `postingAheadOf(id): PostingAhead | null` (exported, read only) — `{ dir: 'in' | 'out', date, outcome }`: a post-in
    ahead ('in', read first as the tag reads it), or a posting out whose day is ahead ('out', the date the tag shows —
    his first day away); `outcome` 'overseas' / 'sans' / 'delete', or null where none was chosen (D303). null when
    nothing is still to come — a posting whose day has come (run, or held on it, D306) is not "to come".
  - `postingPendingTag` — its "posting in …" and "posting out … · Overseas Sqn / · SANS / · auto delete" now worded from
    `postingAheadOf`; the "posted out …" branches unchanged. **Its words unchanged** — pinned by the three Leave War
    posting test files (green, unchanged) and by the new file's reader test.
- **`src/ui/userslist-model.ts`**
  - `matcherOf(query)` — `listOf`'s matcher lifted out unchanged, so the block reads the very same matcher (R5).
  - `blockOf(unit, iso, query): UsersBlock` — `named` (every master admin — read from his account's mark, Pass 0 item 9
    — and every account holding Plan, the grant row's 'admin') and `viewOnly` (every account, not a master's, holding
    View): each a live man (listable, not archived, not on the page's roster) whose home that day the app can read and
    is another squadron (D6); matched by callsign only (`bySignIn = false`); A to Z. A suspended holder stays (D2311).
  - The head comment names `blockOf`. `listOf`, `usersListOf`, `foldsOf` and `hasUsersRow` unchanged in behaviour.
- **`src/ui/usersfilter-model.ts`**
  - `GroupKey` gains `'viewonly'`; `PageGroup` gains an optional `parent` ("View only" is `'others'`'s).
  - Fold keys `OUTGOING`, `INCOMING`, `OTHERS`, `VIEW_ONLY` ('outgoing', 'incoming', 'others', 'viewonly' — never a
    squadron's id, which is 'u…').
  - `foldIsOpen` gains a last argument, the fold's default (`open0`, false unless given — every existing call reads as
    before), read with `??` so every tap he makes is kept; and the parent rule: a row held in "View only" holds the
    block open too (`FOLD_PARENT`, one entry).
  - `placesOf` — the four groups' answers from their lists, the page's folds and held row; read by `usersView` and again
    by `withPage`.
  - `usersView` gains `outgoing`, `incoming`, `others`, `viewOnly` (each a `PageGroup`), and `own` and `alone` (each a
    `PeopleList`: rows, count, shown, of, line). `withPage` lays the page's state over the four groups as it does over
    `order`.

No new source file. One new test file: `src/ui/msq-s2-u5-model.test.ts` (Pass D adds it to `docs/file-map.md`).

## What each new field answers (what Pass B1 and Pass C read)

| Field | `onPage` | `rows` (search + ticks) | `shows` | `open` (no choice) | `count` (whole) |
|---|---|---|---|---|---|
| `outgoing` | anyone with a posting out ahead | his own men, matched by callsign or sign-in; by date, soonest first, A to Z within a date (D3083) | on the page, and with a search a match | open | no search, no tick |
| `incoming` | anyone with a post-in ahead | as Outgoing | as Outgoing | open | as Outgoing |
| `others` (the block) | always (N13 e) | its named rows, callsign only, A to Z | with a search: a named OR a "View only" match | open; a "View only" match opens it too | named + View only |
| `viewOnly` (`parent: 'others'`) | anyone holds View | callsign only, A to Z | on the page, and with a search a match | closed | View holders |

- Under a tick with no search, a group the tick empties still `shows` with `rows` empty — Pass C (and B1 for the block)
  draws its heading, its whole count and "Nobody matches." in a class of its own (his D3085).
- `own` — Pass B1's People: the page's own men (movers included) with the Plan holders out; a Plan holder whose home
  cannot be read stays (D6). `count` = today's "People · n"; "Showing n of m" over these alone, `of` search-narrowed (D8).
- `alone` — Pass C's People (his D3081): `own` less every man in Outgoing or Incoming; `count` = People less them (D7 —
  `listOf`'s count and `foldsOf` untouched); its "Showing n of m" likewise.

## The choices I made

- **"View only" and the block (decision 5): the model derives the parent.** `held` stays one key; `held === VIEW_ONLY`
  holds the block open too (`FOLD_PARENT` in `foldIsOpen`). A row held under the block's named rows holds only the block.
- **One fold rule.** The four folds use `foldIsOpen` with a default each — open for Outgoing, Incoming and the block,
  closed for "View only" — so his D3086 (a folded heading opens on a match while searching, folds back on clearing),
  his press during a search winning over the match, and the held fold never folding all come from the one rule.
- **The block's count lives on `others.count`** (named + View only, as the heading reads); `withPage` recovers the named
  count as `others.count − viewOnly.count`.
- **Where the dedup and People-alone live.** People alone: in `usersView` (`own`, `alone`) — functions of the view the
  page does not yet read. **The R6 dedup ("shown once while searching") is left to Pass B2**: it depends on the page's
  open row (D3084's `openPlace` fall-back), and the block's matched rows (`others.rows`, `viewOnly.rows`) are already the
  set a fold leaves out. `nobody` and `rules` over the new groups are left to the pass that enters each in `order` (B1
  the block and "View only"; C Outgoing and Incoming) — entering it there is what joins them (Pass 0 item 6).
- **A suspended master admin** stays named, as a suspended Plan or View holder stays (D2311 names View and Plan; the
  master admin is my reading by the same rule — named here for the readers).
- **The posting reader's today** is the tag's own (`effectiveToday()`), so group and tag never disagree; Pass 0 item 15
  found it the same reading as the page's `todayIso()`.

## Tests — every new test seen failing first

`src/ui/msq-s2-u5-model.test.ts`, jsdom, `withThird()`, clock Wed 15 Jul 26 09:00. Search strings checked against every
callsign and sign-in on 142, 149 and 150 (the file's head lists them; "her" was avoided — it matches 142's Basher).
Postings made through the app's own doors (`postOut`, `archivePerson` + `restoreArchivedPerson`, `addRosterPerson`).

**Before the code: 34 failed, 1 passed** — each failure the missing reader or field (every setup through the doors went
through, checked by running the file before any code); the one passing was the pin. **After: 35 passed.**

- "From other squadrons" — who stands in it: Kestrel on 149 (Hunter, Saber named; Ranger in View only; 3); Mako on 150
  (Saber; Hunter, Ranger; 3); Saber on 142 (empty, on the page, 0); Mako given Plan (Hunter, Mako, Saber); Ranger's View
  ended (View only off the page, 2); a View holder archived; deleted; moved to 149 from tomorrow (149's own that day);
  suspended (stays — D2311); a Plan holder whose home cannot be read (not in the block, on People — D6).
- The one matcher (R5, D2730 Q9): "hun", "ad2", "rang"; "us" (two sign-ins) finds nobody in the block; "zzqq".
- The one posting reader (decision 2): five postings' direction, date and outcome, and the tag's words unchanged.
- Outgoing and Incoming: Harrier, Raven, Shrike, Merlin by date and Heron, counts 4 and 1 (D3083); A to Z within a date;
  a man added through "+ Add a person" with a post-in ahead in Incoming (O9); nobody → neither on the page; only the
  squadron's own (C5 — Hunter posting out of 142 is in 142's Outgoing, never 149's); the last admin held on his date
  past midnight leaves Outgoing (D306); a search by callsign and by sign-in (Osprey's "us9"); a tick narrows, counts
  whole, a group emptied by a tick still shows (D3085).
- The day passing (O10, A5, O9): four men posted out from tomorrow with each outcome and Heron coming tomorrow — in
  their groups today; past midnight both groups off the page, Harrier, Shrike and Heron People's.
- The folds: defaults; folded by his tap, count kept, kept folded across a search that does not match; opens on a match
  and folds back on clearing (D3086); a "View only" match opens the block he folded; his press during a search wins; the
  held fold never folds; a row held in View only holds the block too; `withPage` carries it all.
- Counts whole with and without a search and a tick, every new group.
- People's own pieces: `own` (Plan holders out, "Showing 5 of 10" under Pilots) and `alone` (People · 5, "Showing 3 of 5"
  under Pilots — D3081, D8).
- **pin: the page's output unchanged by Pass A** — with five postings set, with and without "hun": People's rows own ∪
  Plan holders (Hunter and the movers on it), the folds not deduplicated, U5's places empty in `order`, `nobody` and
  `rules` as U4's.

No test is named "held for" or "changes at"; each cites its ruling or the brief's R-number.

## Checks

All from `D:/wt/a232-u5/raptor-port`, after the last code change.

| Command | Result |
|---|---|
| `npx vitest run src/ui/msq-s2-u5-model.test.ts` (before the code) | 34 failed, 1 passed (the pin) |
| `npx vitest run src/ui/msq-s2-u5-model.test.ts` (after) | 35 passed |
| `npx vitest run src/ui/msq-s2- src/state/msq-s2-`: every `msq-s2-*` file, U3, U4, rejudge and the new one | 65 files, 1,426 passed, 1 skipped (the skip is `msq-s2-page.test.tsx`'s own and was there before) |
| `npx vitest run src/ui/msq-guard- src/ui/msq-users-filter src/ui/userslist-model src/ui/msq-users-row src/ui/onedoor-users src/ui/accounts-ui src/ui/admin.test src/ui/msq-bell-tap src/ui/msq-bell-show src/ui/postout-landing src/ui/msq-sqn-menu src/state/edit-rights-readers src/engine/roster-readers src/leavewar/onedoor.test src/leavewar/msq-fix2-posting-tag src/leavewar/msq-war-a1-a7`: every guard file (`msq-guard-open` whole, not only its `-t` set), the §8 list and the three Leave War posting files | 30 files, 1,067 passed, 7 to-do (the files' own) |
| `npx tsc -b` | clean, exit 0 |
| `npm run lint:changed -- --base HEAD --include-untracked` | "no new finding (5 changed files read against HEAD)" |

**No existing test changed.** Not run, as §8 and the orchestrator's limits require: the full unit suite, the build and
any browser test.

## Open items

- None blocking. For Pass B1 / C (below).
- Not touched: `UsersPanel.tsx`, `postout.css`, any existing test, `msq-world.ts`, the guard's files.

## What Pass B1 must know

- Read `v.others`, `v.viewOnly`, `v.own`; enter `'others'` and `'viewonly'` in `pageOrder`'s `order` (in place of
  `none('others')`, "View only" after the block), which joins them to `nobody` and `rules` — and re-point u4-model's "the
  order …" and "no search: every group on the page shows …" by name (D1). `placesOf` already answers both; moving its
  answers into `order` is one line each.
- Fold keys for `FoldChoices` and `held`: `OTHERS`, `VIEW_ONLY` (and `OUTGOING`, `INCOMING` for Pass C) — the four
  carry `data-group="<key>"`, never `data-fold` (D4). Pressing them writes `tap[key]` / `q[key]` as `pressFold` does; the
  default is read only where no choice is written, so writing `false` folds an open-by-default heading.
- Handing `held: VIEW_ONLY` opens the block too; `held: OTHERS` for a named row. Decision 4's place keys for the open row
  (UsersPanel's `''` / `'#'` / squadron ids) are the page's — choose them so the fold key can be read from the place.
- People in B1 is `v.own` (rows, count, the Showing line) — the Plan holders out, the movers still in until Pass C.
- `others.rows` are the named rows only; "View only"'s are `viewOnly.rows`. For R6 (B2), the set a home fold leaves out
  while searching is `others.rows ∪ viewOnly.rows`.
- `PageGroup.parent` marks "View only" as the block's: U6 never draws a jump for it.

## What Pass C must know

- `v.outgoing`, `v.incoming` (by date, A to Z within a date — D3083), `v.alone` for People (D3081, D7, D8); enter both in
  `order` before `'others'` (Outgoing first — N13 h).
- Outgoing and Incoming hold the page's own men only, through `postingAheadOf` — the tag's own reader, so a row's tag
  and its group always agree. Past midnight the posting pass runs on the store's next notify; the model then reads the
  man out of his group (tested).

## Ten-line summary

1. Pass A built on Opus 5.5 in `D:/wt/a232-u5`; nothing committed, built or locked; the page itself unchanged.
2. One posting reader added beside the tag in the Leave War file; the tag now worded from it, its words unchanged.
3. The block is read from Plan and View grants and from the master admin's mark; homeless Plan holders stay on People.
4. Outgoing and Incoming hold the squadron's own men only, by date, soonest first, A to Z within a date (D3083).
5. Counts are whole; rows take the search and the ticks; a tick that empties a group leaves it showing (D3085).
6. One fold rule with a default per fold: three open, "View only" closed; a folded heading opens on a match (D3086).
7. A row held in "View only" holds the block open too — the model derives the parent; `held` stays one key.
8. People's own pieces are ready for B1 (Plan holders out) and C (movers out too, D3081); "Showing" counts People only.
9. 35 new tests, 34 seen failing first plus one pin; every listed existing file green, none changed.
10. B1 enters the block in the page's order and draws it; R6 (shown once) is left to B2; Outgoing and Incoming to C.
