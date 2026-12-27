Model: Opus 5.5 (claude-opus-5-5)

SECURITY READER — U4 (Admin → Users: one search over every group, the page's order, "People" not folding, "Nobody matches." alone). Fresh and blind: I worked only in D:/cx/u4r-sec, never opened another folder under D:/cx or D:/wt or the main project folder, and saw no other reader's report and no walk. No handoff block was pasted into me.

Before judging I read: the brief; READ-U4.patch whole; how-we-work-when-needed.md §The platform and the database; data-model.md §11 with its note of 8 Nov 26; and the full rows for D2647, D2730 (Q9), D2955, D2956, D3092 and D3093.

## Findings

None. Following D2955, I counted only roads someone can take with the app's own controls.

## Proof tests (both pass, so both are negatives)

Both files are in my exported copy only and were run one at a time from D:/cx/u4r-sec/raptor-port.

### 1. D:/cx/u4r-sec/raptor-port/src/ui/zz-secreader-proof-1.test.tsx (page level, drawn markup)

**What it does:**
- It renders Admin → Users as each viewer on each page that viewer reaches:
  - Saber on 142, 149 and 150
  - Hunter on 142 and on 149 (his Plan)
  - Kestrel on 149
  - Mako on 150
- It types a nonsense search ("zzqqxx") and records everything drawn under the top row, as markup.
- It then types every fragment (2 or more letters) of the sign-in of each man **not** on that page's roster that day. A fragment is skipped if any callsign anywhere, or any sign-in of the page's own men, contains it.
- After each fragment it requires the markup to be byte-identical to the nonsense search. That covers every heading, count, rule, fold, fold state, "Nobody matches.", the Showing line, Waiting and Archived.

**Fragments tried (logged during the run):**
- On 142: "ad9", "d9", "us9", "s9"
- On 149: "ad2", "d2" (Hunter, who stands on 149's People as a Plan holder and in 142's fold)
- On 150: "ad2", "d2", "ad9", "d9", "us", "us9", "s9"

**Second variant:** Kestrel archives Merlin and Osprey of 149 through the row's own door, and requests wait on 149 (Newface) and 142 (Blaze).

**Output:** `Test Files 1 passed (1) · Tests 2 passed (2)` — no leaks in either variant.

The logged page states also showed:
- 150's page never draws 149's or 142's requests.
- 142's and 150's pages never show 149's archived men or an Archived fold for them.

### 2. D:/cx/u4r-sec/raptor-port/src/ui/zz-secreader-proof-2.test.ts (model level, every page state)

**What it does:**
- On 142, 149 and 150 it compares the model's whole answer for every off-roster sign-in fragment, single letters included, against the nonsense search. The answer compared is: `order` (keys, shows, open, rows, count), `nobody`, `rules`, `line`, `shown`, `of`, `people`, `archived`, `archivedAll` and `cats`.
- It does this across every combination of:
  - 8 Filter states: none, each Seat tick, each Role tick
  - 4 fold-choice sets: none, every tap open, every press shut, every press open — the Archived fold included
  - every held place: none, People, each other squadron
  - waiting 0 and 2
- It runs this in the world as set, and again with the archived men and requests from proof 1.

**Output:** `Test Files 1 passed (1) · Tests 2 passed (2)`.

## Explicit negatives (looked at, found sound)

**One matcher, nothing beside it**
- Every new visible decision reads only the matcher's rows: `shows`, `open`, page-level `nobody`, rules A and B, People's heading, and the filtered folds list (usersfilter-model.ts `pageOrder` and `foldIsOpen`, UsersPanel's `grp`/`isOpen`/`peopleEmpty`).
- Those rows come from `usersListOf`/`foldsOf`, which match by sign-in only for men on the page's own roster that day (own and archived). Plan holders (`planners`) and fold rows go by callsign only (userslist-model.ts `listOf`, `matches(pid, false)`).
- No second count, flag or test exists.

**Query-independent parts**
- Fold `count`, `archivedAll` and the CAT chips (`everyone` uses `foldsOf(unit, iso, '')` while searching) do not depend on what is typed.
- Waiting's `shows` (`!searching || waiting > 0`) depends only on whether a search is typed, never on what it says.
- Waiting's count (`waitingHere().length`) is the same list the Waiting component draws: `requestsFor(signedInAdmin())` filtered to `pageUnit('own')`. So another squadron's request is never shown or counted.

**Archived fold**
- It holds only the page's own squadron's archived men (`rosterOf(unit)` filtered to archived).
- Its new `shows` is `archivedAll > 0`, and while searching it also needs a matching archived row — never another squadron's.

**Open row and held group**
- `held` changes only `open`, never `shows`, so a held group cannot appear on a typed fragment.
- `heldPlace` is worked out from a search-free view (and from `rowPlace`, which comes from the same matcher).
- An archived open row's place is null, so the ARCHIVED key is never "held".

**Page, checks, landings and open-work judge read the same groups**
- `rowInView` and `archOpenIn` in `stillListed`, `listedWithoutSearch`, `foundNow` and `landFold` all go through `usersView` and its matcher.
- `arch0.open` can be true while `arch0.shows` is false, but only when `v.archived` is empty. So `rowInView` cannot place a row in a hidden Archived fold.
- A fold whose rows include a man always shows.

**Landings**
- `landingSearch` writes only '' or the man's callsign.
- A landing on another squadron's archived man only sets the page's own Archived fold choice. It reveals nothing of him (the same as before U4).

**Actions the screen did not offer**
- None: a hidden group draws no rows, so there is no Save, Restore or Delete in it.
- `pressArch` acts only on the drawn Archived button.
- Admin → Users is not offered on a View-only pick (perms.ts `VIEW_ONLY_PAGES` = viewsched and help), so a View holder reaches none of this.

**Duplicate "Nobody matches."**
- The two lines can never stand together: `peopleEmpty` needs People shown, and page-level `nobody` needs a search with no matching row, which hides People.

## Note, not a U4 finding (U3's, reported only for the record)

On another squadron's page, a Role tick ("Member", "Admin") applies to that squadron's fold rows, as U3 built it (`keeps` → `rolesOf` on fold rows). With the app's own Filter, an admin can therefore learn whether a man of another squadron has a sign-in, and of what kind (not its text), even though his short row wears no badge. U4 adds nothing to this: the fold's appearing or vanishing under a search plus a tick follows the same rows. It may be worth a line in the database step's access design, or a question for him, if that knowledge is meant to be hidden. The rule against searching his sign-in (D2730 Q9) is kept.

## What I could not check

- I did not walk the running app in a browser; everything was checked at the model level and in rendered markup in jsdom.
- I did not check combinations with the Add form open (D3095) or with a bell or "Edit on 142 →" landing in flight during a probe. Neither feeds the matcher or a group's `shows`.
- I did not look at the Give access link picker or the Add form's own callsign messages: U4 did not change them.
- U5's three groups and U6's jumps are unbuilt (always empty, not on the page).
- I covered only the three-squadron test world's accounts; sign-ins in other seeded worlds were not swept.