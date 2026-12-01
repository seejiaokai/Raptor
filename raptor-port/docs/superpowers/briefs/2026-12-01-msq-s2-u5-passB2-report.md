# S2 step U5, Pass B2 — the builder's report

Built by **Opus 5.5 (claude-opus-5-5)**, on `claude/msq-s2-u5-232`, worktree `D:/wt/a232-u5`, over Pass B1 (`1588cc5ec`).
Nothing committed, staged or pushed; no build, no browser test, no full unit suite, no lock taken (the brief's limits).
No file on the brief's "the builder stops before editing" list was touched.

## Status

Built: "shown once while searching" (R6, his D2652 N13 d) and his D3084 (his question 59, answer A).
- While a search is typed, a man in "From other squadrons" — its named rows or "View only" — leaves his home squadron
  fold's matching rows. A search finds him once, in the block. That fold hides when he was its only match; its count stays
  whole.
- A Plan or View holder's row opened under his squadron's fold follows him into the block while the search is typed, his
  unsaved pick still there. It is open again under his fold once the search is cleared. No note, nothing closed, the guard
  counting it throughout.

Every new test was seen failing first. Every existing test that broke was re-pointed by name, its reason written beside
it. The check list, tsc and lint are green (§Checks).

**One finding about the code.** D3084 needed no page code. Pass 0 item 20 and B1's "What B2 must know" were right:
`openPlace` already looks at the block before the folds. Once the model leaves the block man out of his fold while
searching, the pressed place no longer holds him, and the row falls to the block. Clearing the search gives the fold back
to him, and the row returns to where he pressed it. The pressed place is never rewritten. The tests prove each step.

## Changes, file by file

- **`src/ui/usersfilter-model.ts`** — the only behaviour change.
  - `usersView` now works out the block and Outgoing/Incoming (`placesOf`) *before* the squadron folds, then drops from
    each fold's rows the block's own rows (`others.rows ∪ viewOnly.rows`) — only while a search is typed.
  - The fold's `rows` and `matched` come after that drop, so `shows`, `open`, `nobody` and the rules read it. The
    `count` is unchanged (whole).
  - The block's rows themselves are untouched. R8a's block fact (`blockAt`) compares exactly what it compared before
    (B1's warning) — pinned by a test.
  - `all` (the no-search list) moved up with the posting reader; no logic change there. Comments on `UsersFold.rows` and
    above the drop say why, citing D2652 N13 d, R6, R5, R8a and D3084.
- **`src/ui/UsersPanel.tsx`** — comments only: `openPlace`'s comment now says the search takes the open row down the
  same fallback road (D3084), the pressed place never rewritten, and the search being his own act (PageAt's `q`), so the
  judge never reads the move as "left the list".
- **Tests**:
  - new tests in `msq-s2-u5-model.test.ts` and `msq-s2-u5-page.test.tsx`;
  - re-points in `msq-s2-u5-model`, `msq-s2-u4-model`, `msq-s2-u3-model`, `msq-s2-page`, `msq-s2-u3-page`,
    `msq-s2-u3-edit`;
  - the rename in `msq-s2-d3005`.
- A throwaway probe test (the world's every callsign, sign-in and request on 142, 149 and 150) was written, run, and
  deleted. It is not in the tree.

## Checks

From `D:/wt/a232-u5/raptor-port`:

| Command | Result |
|---|---|
| `npx vitest run src/ui/msq-s2- src/state/msq-s2- src/ui/msq-guard- src/ui/msq-users- src/ui/userslist-model src/ui/onedoor-users src/ui/msq-bell- src/ui/postout-landing src/ui/accounts-ui src/ui/admin src/ui/msq-sqn-menu src/state/edit-rights-readers src/engine/roster-readers` | 94 files passed — 2528 passed, 1 skipped, 7 todo |
| `npx vitest run src/ui/msq-guard-open.test.tsx -t "userrow\|archrow\|giveaccess\|addperson"` | 12 passed (178 skipped by the filter) |
| `npx tsc -b` | clean (exit 0) |
| `npm run lint:changed -- --base HEAD --include-untracked` | "no new finding" (10 changed files read) |

- Right after the model change, before any re-point: 24 failures in 5 files (`msq-s2-page`, `msq-s2-u3-edit`,
  `msq-s2-u3-model`, `msq-s2-u3-page`, `msq-s2-u4-model`).
- Separately, 2 failures in `msq-s2-u5-model` itself (B1's pins).
- Each one was read and re-pointed by name (below).
- The total, 2536, is unchanged from B1's run: one `it.each` case gone (below), one new Escape test added.

## Every test seen failing first

Search strings were checked first against every callsign, sign-in and request on 142, 149 and 150, by a probe test of
the world:
- "nt" is Hunter (142's admin), Trident and Saint (142's own) alone;
- "ger" is Ranger (142's member) and Ledger (142's own);
- "outlaw" and "outla" are Outlaw's callsign alone on 149's page (142's member, no right in 149; his sign-in "outlaw" is
  matched only on 142's page);
- "hun", "rang", "sab" and "mako" are one man each;
- no request is seeded.

**`msq-s2-u5-model.test.ts`, "Pass B2 — shown once while searching"** — 9 red on B1's model:
- "hun": Hunter in the block alone, 142 not shown, its count whole, not "Nobody matches.";
- "nt": 142 shown on Saint and Trident alone;
- "rang": Ranger in "View only" alone, the block open, 142 and 150 not shown;
- "ger": 142 on Ledger alone;
- "sab": Saber (master admin) in the block alone;
- Mako (150's own admin) given Plan of 149: "mako" in the block, 150 hidden (F12);
- Mako on 150: "hun" puts Hunter in "View only" alone;
- the rules: "hun" gives no B, "nt" gives B;
- `withPage` keeps the deduplicated rows.

Four pins there passed on B1, as pins should:
- no search: both places (N4);
- a tick with no search is not a search;
- the block's rows are unchanged by the drop (what R8a reads);
- on 142's own page Hunter stays on People.

**`msq-s2-u5-page.test.tsx`, "Pass B2 — shown once while searching" and "Pass B2 — his D3084"** — 10 red, 1 pin green:
- "hun": no "▸ 142" on the page;
- "nt": "▾ 142" on Saint and Trident, Hunter not under it;
- "rang": "View only" open, no 142; cleared, "View only" closed again and 142 folded;
- **D3084**: Hunter opened under "▾ 142", View picked, "hun" typed:
  - his row open in the block with his grey "142", View still picked, counted, no note;
  - cleared: open again under "▾ 142", View picked, his block row closed, nothing written;
- the same with "nt", 142 still drawn on its own men;
- Ranger opened under "▾ 142", None picked, "rang" typed: his row open in "View only", the block and "View only" open on
  it; cleared: back under 142, "View only" closed as he left it;
- his Save in the block after following: View written, no note;
- R8a on the followed row: Hunter's Plan taken unseen by Saber, Save refused, nothing written, the note;
- E9h: the block's heading pressed over the followed row closes it as Cancel does;
- Escape on the followed row: the keys on his row in the block, nothing saved, no note.

How the red was seen:
- Eight of the ten were seen red on B1's model directly. Three of those first passed because they did not check that the
  row had moved; the premise "his Save is in the block" was added to two, and every new page test was then seen red
  together.
- The Escape test was written after the code. Like B1's bell test, it was run against HEAD's `usersfilter-model.ts`, put
  back for one run with the whole B2 page set: **all ten red, the pin green**. The file was then restored and checked
  byte for byte (`cmp`).

## Every re-point, by name and why

Each carries "(re-pointed at U5 B2 — R6)" or the like in its name or a comment beside it, with the reason.

**Choosing a stand-in.** Where a test is about *a squadron fold found by the search* (and not about Ranger or Hunter
themselves), the man found is now **Outlaw** (142's member, pilot, CAT C, with a sign-in, no right in 149). R6 shows
Ranger and Hunter in the block alone while searching, so they can no longer stand for "a man under ▸ 142". Outlaw holds
nothing of 149, so a test that picked None on Ranger (lowering his View) picks View on Outlaw — still a change. Where the
test is about the block man himself, the new result is asserted.

- **`msq-s2-u5-model.test.ts`** (B1's own pins):
  - "pin, re-pointed in Pass B1: … the folds deduplicated while searching (re-pointed at U5 B2 — R6)…" — "hun": 142's
    rows `[]`, the rules `{a:false,b:false}`, shown `['others']`.
  - '"Nobody matches." reads the block: … "rang" … 142 not (R6, re-pointed at U5 B2), so no rule B'.
- **`msq-s2-u4-model.test.ts`**:
  - "Outlaw's callsign on 149's page … 142 shows Outlaw" (was Ranger's — R6).
  - "Outlaw's callsign …, 142 folded by his press during this search" (was Ranger — R6).
  - 'a search opens the fold that holds a match ("outlaw" …)' (was "ranger" — R6).
  - "Pilots ticked and Ranger's callsign: … "View only" shows Ranger, 142 not (re-pointed at U5 B2 — R6)" — the result
    re-asserted for Ranger.
  - 'Hunter's sign-in "ad2" …; his callsign finds him in the block alone (… R6)'.
  - "no search: A and B; Hunter's callsign (the block alone …): none; Ranger's ("View only" alone): none; …".
  - The header lists "outlaw" among the checked strings.
- **`msq-s2-u3-model.test.ts`**:
  - 'Ranger … "zebra" … finds him nowhere; "ranger" finds him in "View only" alone (… R6)' — the sign-in half kept.
  - 'Hunter's … "ad2" …; "hunt" … finds him in the block alone (… R6)'.
  - '"Showing n of m" … 0 of 0, Ranger in "View only" (… R6)' — the "Showing" half kept.
- **`msq-s2-page.test.tsx`**:
  - The two rules. Hunter's callsign now gives the block alone, no rule; Ranger's gives the block and "View only", no
    rule. **"nt" added** to keep the block-over-142 rule B case on the page. Mako, Osprey and "zzqq" are unchanged.
  - V35 "Outlaw's callsign on 149's page …" and 'he presses "▾ 142" during the search ("outlaw" …)' (were Ranger — R6).
  - "D2994 (a): Pilots ticked and Ranger's callsign — … "View only" open on Ranger, no 142 (… R6)".
  - "control: a squadron fold the search opened on his open row (Outlaw …)" and "control for A and A2 … (Outlaw …;
    "outla" his alone too)" — the helper `openRanger` is renamed `openOutlaw`.
- **`msq-s2-u3-page.test.tsx`**:
  - V13 'Kestrel opens 150, then types "Outlaw" …' and 'a press on a heading the search opened folds it … ("Outlaw" …)'.
  - Decision 3 "Kestrel finds Outlaw …, opens his row under the opened 142 and picks View; …". The comment points to the
    D3084 tests for the Ranger/Hunter case.
  - Fix round 1 C: 'Kestrel finds "Outlaw" …, … picks View; he types "Osprey" …' and 'Kestrel opens 142, opens Ranger's
    row, picks None, types "Outlaw" — another 142 man (… R6) …'. Saber, a master admin, is in the block alone now; Ranger
    stays the open row here, since "Outlaw" never matches him.
  - Fix round 2 R2-2: the `it.each` over `['hunter','ranger']` is now one case, `['outlaw','casper']`. **One case
    fewer:** the road the Hunter case walked — finding him by search and pressing his row under the "▾ 142" the search
    opened — no longer exists for any man with a right in 149. His row with a search typed is D3084's, and the new
    Escape test there covers Hunter. Named here because the file's count drops from 37 to 36.
  - 'pin: 142 opened by his own tap as well — the search ("outlaw" …)'.
- **`msq-s2-u3-edit.test.tsx`** — 'decision 12 — Hunter, a CAT ticked and "rang" typed, opens Ranger's short row in "View
  only" (… R6) and presses it'. A premise was added: not under 142 while searching. "Edit on 142 →" is on the block's
  short row (R2), and the landing lets go of the tick and the search as before.
- **Renamed, assertion kept — `msq-s2-d3005.test.tsx` l.60**: now 'Ranger (142's member, View of 149) on 149's page, the
  other seat ticked: the tap clears the tick — "View only" open on him, ringed (renamed at U5 B2 — R9)'. The header's
  cast line says the same.
- **`msq-s2-u5-page.test.tsx`** — the first-line test's premise text for "hun" is reworded to say "in the block (shown
  once …)". Its assertion was unchanged and already true.

**Pass 0's list B2 entries that needed no change** (each read, still green on B2):
- `msq-s2-row` l.134, l.185, l.361;
- `msq-s2-u2-row` l.113, l.131;
- `msq-s2-asis` (its search tests);
- `msq-s2-rejudge` l.191;
- `rejudge2` §9;
- `rejudge3` l.454, l.523;
- `rejudge4` l.804, l.826, l.875;
- `rejudge5` l.552–1027;
- `rejudge6` l.228;
- `rejudge8` l.368, l.398;
- `rejudge9` §51;
- `rejudge10` l.223, l.343.

Why they need nothing: B1 widened their row hunts to take in the block, their names do not place the man under 142, or
their search matches nobody (rejudge10 l.343's "zzzz"). The u4-model tests that type "ranger" only for the order, the
counts and `withPage`'s equality stand unchanged.

## Pins flipped

- **D5's pins** (rejudge9 §51 "Astra 2", rejudge2 §9 l.739) were flipped in B1, with the line-press fix. B2 does not
  move them; both are green.
- **B1's two model pins** in `msq-s2-u5-model.test.ts` (above) flip with R6, as B1's own comment said they would.
- No pin of U3 or U4 flipped beyond the re-points named. Where a pin's subject was Ranger under 142 while searching, it
  was re-pointed to Outlaw, so what it promises is unchanged.
- **A refused press always says the note (one rule):** unchanged. The new R8a test on the followed row gives note 1.

## What a person sees differently (drawings `q59-rec-*`, `q59-rec2-*`, `s2-06` in `raptor-port/docs/mock/2026-12-01-msq-s2-u5-questions/`)

- **Kestrel (149's admin) types "Hun"**:
  - He sees "From other squadrons" with Hunter (142's admin) alone.
  - "▸ 142" is no longer on the page.
  - As drawn in `s2-06` / `q59-rec`, the block stands first under the top row at 18px (B1's rule).
- **"Rang"**: "View only" opens on Ranger (142's member) alone; no "▸ 142".
- **A search that also finds 142's own men** ("nt"): "▾ 142" opens on them, never on Hunter.
- **His open row follows him** (`q59-rec`):
  - Kestrel opens "▸ 142", opens Hunter's row, picks View without saving, then types "Hun". Hunter's row is open in the
    block, wearing the grey "142", with View still picked, Save and Cancel.
  - Cleared (`q59-rec2`): it is open again under "▾ 142" with View picked.
  - Nothing is said, and nothing is closed or saved.
  - The drawing's heading reads "· 4" for a man the test world lacks; the world gives "· 3".
- **Rules and "Nobody matches."** follow what shows: "Hun" alone draws no rule B, because no fold shows.

## What Pass C must know

- The drop is in `usersView`, right after `placesOf`. It reads `places.others.rows` and `places.viewOnly.rows` only.
  - Outgoing and Incoming are the squadron's own men and never in a fold of the page, so they need no drop.
  - R6's "a man of the squadron's own leaving stands in People and in Outgoing" (D2730 Q7) is Pass C's to keep. Nothing
    in B2 touches People's rows.
- `placesOf` is now computed before the folds. Its inputs (`all`, `ahead`, `moving`, `byDate`) sit above the folds;
  Pass C's `alone` and People's count read them as before.
- `openPlace`'s fallback is People → the block → "View only" → a squadron's fold. Pass C adds `out` / `in`. Decide where
  they go in that order (R8: "a man of the squadron's own standing in People and Outgoing is ringed in People"); the
  block keys `'others'` / `'viewonly'` must stay ahead of the folds for D3084.
- **The stand-in "a 142 man found under ▸ 142" is now Outlaw** (`casper`) in the U3/U4 files. If Pass C posts anyone
  out in those files, keep Outlaw at home.

## Open items

1. The R2-2 `it.each` lost its Hunter case (above), for the orchestrator's look. A Hunter row with a search typed is
   covered by the D3084 Escape test.
2. Not built and not asked: a block man's row opened in the block, then a search that matches only his *fold* copy. That
   cannot happen — the one matcher reads both copies by callsign, so the block always matches where the fold does.
3. The browser tests owed from B1 (`e2e/users-fit.spec.ts`, three, desktop and phone) are still the orchestrator's to
   run. B2 adds none and changes none.

## Ten-line summary

1. Built by Opus 5.5 (claude-opus-5-5); nothing committed, no build, no browser test, no lock, no "stop first" file touched.
2. R6: while a search is typed, a man in "From other squadrons" leaves his home fold's rows — found once, in the block.
3. One model change (`usersView`): `placesOf` first, then each fold drops `others.rows ∪ viewOnly.rows`; counts whole.
4. His D3084 needed no page code: `openPlace`'s block-before-folds fallback carries the open row; clearing brings it back.
5. Proven: pick kept, counted, no note; Save there writes; R8a refuses with the note; E9h and Escape behave as Cancel.
6. The block's own rows are untouched, so R8a's block fact compares the same thing (pinned).
7. New tests: 13 model (9 red first, 4 pins) and 11 page (10 red first, 1 pin); the Escape one red on HEAD's model, restored.
8. 26 failures re-pointed by name in 6 files; Outlaw (142's member, no right in 149) stands in for "a man under ▸ 142".
9. d3005 l.60 renamed, assertion kept; R2-2's `it.each` lost its now-impossible Hunter case (named for a look).
10. Checks: the named list 94 files, 2528 passed; the guard filter 12; tsc clean; lint no new finding.
