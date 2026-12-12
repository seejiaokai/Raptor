# S2 step U5 — Pass 0 report: U4 as built, read against the brief

**Builder: Opus 5.5 (model id claude-opus-5-5), checked at the start of this pass.** Read only, on
`claude/msq-s2-users-685735` at `382f3f62f` in the worktree `D:/wt/s232-s2`. No source or test file changed; nothing
staged, committed, built or locked; no test run (none was needed — every claim below is read from the code, with its
place). The brief read is `2026-12-01-msq-s2-u5-brief.md` with the orchestrator's confirmation (C1–C8) on top; the People
& accounts page's Admin → Users lines and D3081's full row were opened before reporting.

Names: Kestrel (149's admin), Hunter (142's admin, Plan of 149, View of 150), Saber (master admin, home 142), Ranger
(142's member, View of 149 and 150), Osprey (149's member), Mako (150's own admin). Each fact checked in
`src/test-support/msq-world.ts withThird()` (l.181–235: Hunter's Plan of 149 given by Saber, Ranger's View of 149 by
Kestrel, Hunter's and Ranger's View of 150 by Mako, all on 14 Jul; clock back to Wed 15 Jul 09:00). The 149 men are
`state/demoseed.ts DEMO_149_PEOPLE` l.285–290 (Merlin, Harrier, Condor pilots; Falcon, Heron, Raven, Shrike, Gannet WSOs;
Ranger, Saber and Hunter are pilots, CAT IP — `engine/people.ts` l.52, 53, 57).

---

## 1. Where the brief no longer fits (or where its "today" needs a correction)

### The model (`ui/usersfilter-model.ts`, `ui/userslist-model.ts`)

1. **`order` is pinned empty by a U4 test, so Pass A cannot fill it and keep "every test unchanged" (§8, decision 3).**
   `pageOrder` l.127–150 gives `outgoing`, `incoming`, `others` as `none()` (l.141), in the right place (after Archived,
   before the squadron folds — R1 holds). But `ui/msq-s2-u4-model.test.ts` "the order …" (l.66–76) asserts all three
   `onPage: false`, `rows: []`, `count: 0` ("U5's places: always empty in U4"), and "no search: every group on the page
   shows …" (l.102–104) pins the shown list without `others`. Filling `order` in Pass A turns both red. Also `rules.b`
   (l.148) counts any non-fold group that shows, so an `others` that shows changes the page's rule B on 149 (e.g. "ranger"
   typed: today `['top','fold:u142']`, `msq-s2-page.test.tsx` l.123–124) — a page change in Pass A. → decision D1.
2. **`withPage` (l.154–157) rebuilds `order` from five named fields of the view only** (`groups[0].rows`, `people`,
   `archived`, `archivedAll`, `folds`). Any new group's lists must be carried on `UsersView` itself, or the page's
   second pass (UsersPanel l.2187) drops them.
3. **`foldIsOpen` (l.124–125) has one default — closed** (`!!fo.tap[at]` with no search). Decision 5's "three start
   open" needs a per-fold default (`fo.tap[at] ?? default`); `pressFold` and `pressArch` always write an explicit
   boolean (UsersPanel l.2265, l.2277), so a default read with `??` keeps every existing tap.
4. **`UsersPage.held` is one string** (l.123: a squadron id, `ARCHIVED`, or none) and `foldIsOpen` compares `at ===
   held`. The nested "View only" needs the block held too (R7, R9): either `held` becomes a list, or the model derives
   the block from a held "View only". Both fit the code; the builder's choice (decision 5).
5. **The Archived fold's two layers** are the folds' own under the key `ARCHIVED` (l.117, l.140); its hold is the page's
   `archOver` / `archHeld` (UsersPanel l.2056–2059, l.2185–2187, l.2217–2218), handed to the model as `held: ARCHIVED`.
   `pressArch` (l.2262–2266) lets the hold go and folds over the row (held and counted — U4's P3). Untouched by U5, as
   the brief says (A2).
6. **`nobody` (l.146) and `rules` (l.148–149) read every group in `order`** but Waiting. Any group entered in `order`
   joins them at once — so "joined in the pass that draws it" means "entered in `order` in the pass that draws it".
7. **The "today" lines of the brief's §1 are right**, with three small corrections: `landFold` is UsersPanel l.2113–2116
   (not beside `landWrites`, l.1390–1404); `PersonRow` ends near l.1037 (not 1054); and the Showing line's "of" is the
   search-narrowed `own ∪ planners` (item 3 of §3 below), not the whole list.

### Who stands in the block (read in the store)

8. **149's page (Kestrel):** Plan — Hunter (an `admin` grant of `u149`, `withThird()` l.225); View — Ranger (l.226);
   master admin of another squadron — Saber. Named Hunter, Saber; "View only" Ranger; count 3. **150's page (Mako):**
   named Saber; "View only" Hunter, Ranger (l.227–228); count 3. Mako himself is 150's own (moved there from 14 Jul,
   l.217). **142's page (Saber):** nobody holds a grant of `u142`; no master admin's home is elsewhere → empty. All as
   the brief says.
9. **Why Saber is not among `planners` today:** `planners` (userslist-model l.47–49) keeps accounts whose *grant row*
   reads `level === 'admin'` (`grantOfOn`). A master admin holds no grant row — the seed's grants are `[]`
   (`state/units.ts` l.~44) and `withThird()` gives Saber none; his mark (`accounts.ts isMasterAccount` l.486,
   `units-model.ts levelFrom` l.~357: "a master is admin everywhere") does it. So the block's master admins must be read
   from the account's `master` mark (live man, home that day not the page's) — a third reader beside the two grant
   reads. The View holders read the same grant row with `level === 'view'` (as `holdsHereOf`, useraccess-model l.55–60).
   `planners` checks `listable` and `!archived` but not `on`, so a suspended holder stays (D2311) — keep that in the new
   readers.
10. **`hasUsersRow` needs no change** (userslist-model l.76–80): every block man is a live man of another squadron, so
    he stands in his home's fold and has a row. One exception exists already: a Plan holder whose home the app cannot
    read (the units' demo fallback off) is in no fold and has his row only through `planners` — see D6.

### The posting tag, the day, and who is in Outgoing / Incoming

11. **The tag is the same whoever looks.** `postingPendingTag` (`leavewar/sync.ts` l.3086–3112) reads the man's own
    squadron's war: the loaded war where it is his home's, else his home's stored war (`foreignHome` l.3606–3610 —
    `homeOn(id, effectiveToday())` against `worldUnit()`). The loaded war follows the signed-in person's home (Kestrel
    149, Hunter and Saber 142 — `leavewar/msq-fix2-posting-tag.test.ts` pins Kestrel against Saber), so Kestrel, Hunter
    and Saber see the same tag. For a 149 man posted out through the door (`postOut` l.4322; `OUTCOME_WORD` l.3853):
    overseas "posting out 4 Jan · Overseas Sqn", SANS "posting out 11 Jan · SANS", Delete "posting out 18 Jan · auto
    delete", none "posting out 20 Jul"; a restored man with a later post-in "posting in 14 Dec". "Posting in" is tested
    first (l.3098), so a man with both reads "posting in". On or after the date: none → "posted out 20 Jul"; SANS, once
    run → "posted out … · SANS"; overseas/Delete held on the date (D306, a stored week) → no tag (the held note speaks,
    `postingHeldNote` l.3113) — none of these is Outgoing (R4 holds).
12. **A restored man with a post-in ahead is in `own`.** Restore un-archives him and leaves his home as it was, so
    `rosterOf` keeps him (`engine/roster.ts` l.89–92) and `listOf` puts him in `own` (l.43, l.51). The browser test
    `e2e/onedoor.spec.ts` (l.53–60) shows it today: Rocky restored with post-in 19 Oct is on `#accList`.
13. **A man added through "+ Add a person" with a post-in ahead is in `own` too, wearing "posting in <date>".** His
    home row is written from *today* whatever the post-in (`state/units.ts putNewHome` l.~214–220, `from: todayIso()`);
    the war's window starts at the post-in (`msq-guard-g.test.tsx` G6 l.301–330: Nova's stint `from` 20 Jul); the tag
    is pinned by `leavewar/onedoor.test.ts` 4.1 (l.295–302: "posting in 1 Aug").
14. **A squadron move (`moveMan`) makes no tag.** The war's projected person has `from`/`to` null; a move is carried as
    `home` stints (`leavewar/state/raptorRoster.ts projectPeople` l.51–102, `laidHome`), which the tag never reads. So a
    man moving to another squadron tomorrow is not Outgoing in U5 — the Transfer step's, as the brief says.
15. **`effectiveToday()` and `todayIso()` are the same reading** — both the viewer's local date from `new Date()`
    (`leavewar/engine/period.ts localToday` l.187–191; `state/person-delete.ts` l.79; `state/units.ts todayIso` l.53–56).
    At 09:00 both give 2026-07-15; after `pastMidnight()` (00:00:01 next day) both give 2026-07-16.
16. **The day passing runs the posting itself on the page's next draw.** `pastMidnight()` fires the window's focus; the
    posting clock (`sync.ts installPostingClock` l.4398–4423) sees a new day and calls the Raptor side's notify; the
    Raptor subscriber then runs the posting pass (`runPoArchive` = `runPoOutcomes`, l.4499 and l.3674). So past midnight
    an overseas man is archived (leaves Outgoing for Archived), a Delete man is deleted, a SANS or no-outcome man stays
    on the roster as "posted out …" (back to People). Only a page that redraws on the store's version sees it
    (`useVersion`, as the tests' `Live` wrappers do).
17. **Test world has no postings.** `useMsqWorld()` starts the war from the seed with an empty `postOuts`
    (`leavewar/state/store.ts` l.478; the world never calls `installDemoWorld`), so Outgoing and Incoming are empty on
    every page until a test posts someone. (On the running demo, 142's Torch reads "posted out 13 Jan" — not Outgoing.)

### The open row's places (UsersPanel)

18. **Every reader of the places**, and what each does with a man who stands in the block:
    - `PEOPLE_AT = ''` (l.1939); `ARCH_AT = '#'` (l.1955); `openAt` state (l.2055); a landing that opens a row sets
      `openAt = PEOPLE_AT` (l.2119).
    - `openPlace` (l.1945–1950): the pressed place while it holds him, else People, else the first fold holding him,
      else null. It knows no block — today a Plan holder resolves to People.
    - `rowPlace` (l.2163) and `heldPlace` (l.2171 — the place with no search and no tick, for the fold the model holds).
    - `rowInView` (l.1927–1929): People, the Archived fold when open, or any fold. No block.
    - `onPeople` (l.1507) and `rowOnPeople` (l.2201).
    - `row()` (l.2295–2300): `open` = `rowPlace === at`; **`bare={at !== PEOPLE_AT}`** — every place but People hides
      the grey number. The block's rows must wear it (R2, N4), so Pass B must narrow `bare` to the squadron folds.
    - `ringAt` (l.2292): People where he is on People, else the first fold holding him.
    - `toggle` (l.2240–2257): closes when pressed where open; `place = archived ? null : at`; `people =
      onPeople(view, pid)`; `setSeen(…)` (l.2256).
    - Escape: `useEscRow` key `${rowPlace ?? ARCH_AT}|${pid}` (l.2289); `escRowAt` (l.1956–1963) maps any key but `''`
      and `'#'` to `[data-testid="acc-folds"] .acc-list[data-unit=key]`; `escBackAt` (l.1985–1999) maps them to a
      fold's row and heading. New keys need their own list and heading selectors, must never equal a squadron id,
      `''` or `'#'`, and must hold no `|`.
    - `pressFold` (l.2270–2278): E9h when `heldPlace === f.unit` — for the block over a "View only" row the held place
      will be the "View only" key, so the block's press must test the pair.
19. **Every reader of PageAt's and ListAt's `people`** (types l.1504–1505):
    - `stillListed` (l.1516–1522): `seen.at.people === onPeople(v, pid)` — a put-away row whose People standing changed
      either way closes silently.
    - `useOpenWorkJudged` (l.1564–): re-holds the picture when `was.people !== j.now.people` (l.1593) and takes the list
      afresh with `people: j.now.people` (l.1594); the call hands `people: rowOnPeople` (l.2222).
    - `listedNow` (l.2202–2205): refuses a press where `onPeople(v, pid) !== rowOnPeople` (the store at the press
      against the draw) or `openPlace(v, pid, openAt) !== rowPlace`.
    - `toggle`'s `setSeen` (l.2255–2256); `pressPaths`' `still` (l.2226) → `otherAtPress`.
    Pinned by `msq-s2-rejudge10.test.tsx` §60 (l.93–270), "§60, at U3" (l.272–381 — the People/fold pairs and the two
    "given Plan" cases) and §61 (l.383–457); and by `msq-s2-rejudge5.test.tsx` §33 (l.898–962). Every one of them
    presses the Plan holder's copy on People — they are all in list B1 below.
20. **What `openPlace` does today with a block man R6 takes out of his home fold while his row is open there** (his
    question 59, answered D3084): the pressed place (`'u142'`) no longer holds him, he is on no People and no fold, so
    `openPlace` returns null; `heldPlace` falls back to `'u142'` (the no-search view), the model holds 142 open, but it
    has no matching row so it does not show; `drawn` is false — the row is held out of sight. That is the *other*
    answer, the one he did not pick. D3084 needs `openPlace` to fall back to the block (named, else "View only") before
    the folds, while the pressed place does not hold him — then the search cleared, the pressed place holds him again
    and the row is back under "▾ 142". Because the search is his own act, `hisOwnAsBefore` is false and nothing reads
    the move as "left the list" (l.1583).
21. **R8a will flip two pins, whatever its fact is made of** — see D5. Once a View holder found by a search stands in
    "View only" (R6), a View taken or given unseen moves him between "View only" and his home fold; `listedNow` already
    refuses a press whose place changed with nothing redrawn (l.2204). So:
    - `msq-s2-rejudge9.test.tsx` §51 "Astra 2 — a View pressed after an unseen removal is kept and saved" (l.285, both
      strict modes) becomes "refused with the note, nothing written";
    - `msq-s2-rejudge2.test.tsx` §9 "Save reads the line he holds once more, for a press with no redraw … Save sends
      nothing" (l.739) gains the note (nothing written either way);
    - to check under the same rule: §9 l.769 (Saber gives Mako View under an untouched row) and l.783 (two master
      admins, Hunter lowered to View).
22. **The landing** (`landWrites` l.1390–1404, `useRingLanding` l.1405–1422, `landFold` l.2113–2116, `ringAt` l.2292):
    `landFold` opens his home fold wherever he is not on People, and the ring goes to People, else that fold. After
    Plan holders leave People every block man lands in his home fold — R9 needs `landFold` to answer the block (and
    "View only") first and set both no-search choices. D3005/D3007's tick rule reads `rowInView` with no search
    (`listedWithoutSearch` l.2106–2107); a block man is also in his home fold with no search, so it keeps working.
23. **U4's "C3" is not a test.** It is the walk's clash C3 in `docs/handpass/2026-12-01-msq-s2-u4.md` §3 (l.47: "the
    given-Plan landing rings Mako on People while the Plan stands"). Nothing to re-point by that name; the landing tests
    that change are in list B2 (`msq-s2-d3005.test.tsx` l.60, `msq-s2-rejudge8.test.tsx` the "bell landing for Ranger"
    case). `msq-s2-u2-tap` (l.44) and `msq-s2-u2fix-tap` (l.113) read the first row of the man on the page, so a ring on
    the block's row (above the folds) still passes them.

### Hooks and the look

24. **`data-fold` is read page-wide by tests.** `msq-s2-page.test.tsx` `parts()` (l.73–77) maps every `[data-fold]` to
    `fold:<key>`; `msq-s2-rejudge8.test.tsx` counts every `[data-fold]` (l.461, l.478); `msq-s2-rejudge.test.tsx` presses
    every closed `[data-fold]` (l.406). The brief gives "View only" a `data-fold` of its own key (§5 Pass B). → D4.
25. **The tests' `LISTS` selector** (`:is([data-testid="acc-groups"], [data-testid="acc-folds"])`, in eleven rejudge /
    row / asis files) is how most tests find a man "wherever he is". A block drawn outside both containers is invisible
    to it; drawn inside one of them it would make People's or the folds' selectors lie. → D3.
26. **KR has not landed:** no `useGuardOpen`, `closingForDoor` or `closeWarAll` anywhere in `src`.
27. **The headings' look.** Today's pieces: `.od-head` (flex, `margin:0 0 10px`, postout.css l.42–43) holds
    "People · n"; `.od-arch` (`margin-top:12px`, button 12px, list 8px under — l.126–128) is the squadron folds' and
    Archived's pill; `.adm-sub` is `10.5px`, `.14em`, upper case, weight 800, `margin:0 0 10px`
    (`ui/scheduler/15-admin-help.css` l.51 — U6's file). **`.adm-sub.od-grphead` (postout.css l.100–101) is dead CSS** —
    no TSX uses `od-grphead` since the master admin's per-squadron headings went with the Squadron tick (U3). The drawn
    heading (chat 230's REPORT §"The one drawing": an `h4.adm-sub` holding a plain fold button, the mark 12px wide with
    6px after it, min-height 28, the group 24px under what is above it, the heading 2px above its list, 0 when folded)
    matches none of them: new selectors, as §5 says.
28. **"People · n" first under the top row stands about 12px from the top row's foot, not 18** (CSS reading, to be
    measured by the host). It stands first only while a search is typed with nobody waiting (with no search Waiting
    always shows — usersfilter-model l.138). The next sibling of `.od-top` is then `div.od-head` (nothing is drawn in
    between, UsersPanel l.2380–2384); `.od-top` has `margin-bottom:12px`, `.od-head` none, and the 18px rules exist only
    for `#accWaitHead` and `#accNoMatch` (postout.css l.67, l.71). So D3004's "one gap … whichever line it is" is not
    met for People today; Pass B adds `.od-top + .od-head` (and the new headings) at 18px and names it.

---

## 2. Tests to re-point

Found by reading every test file that draws or reads Admin → Users (92 files; the scripts that listed the candidates are
in the session's scratchpad). Each test named below was read. Lists B2 and B3 go beyond what the brief asked for — they
are where Pass B's own rules change today's pins; the builder runs each file once before Pass B to confirm the list.

### B1 — Pass B: a Plan holder (Hunter, or Mako given Plan) read or pressed on 149's People, or counted with it

- `ui/msq-s2-asis.test.tsx` — "pin: "Plans 149" in the filter on 149's page finds its Plan holder, Hunter (D2400)"
  (l.277: reads People's rows).
- `ui/msq-users-filter.test.tsx` — ""Plans 149" on 149's list finds its Plan holders (R-O4) …" (l.138: rows `[Hunter]`
  and "Showing 1 of count+1").
- `ui/msq-s2-u3-model.test.ts` — "decision 1: Hunter … stays on 149's People and stands under 142 too" (l.63);
  "Hunter's … sign-in "ad2" on 149's page finds him neither on People nor under 142; "hunt", his callsign, finds him in
  both" (l.141 — also B2).
- `ui/msq-s2-u4-model.test.ts` — "Hunter's sign-in "ad2" on 149's page …; his callsign finds him on People and under
  142" (l.209, its last line l.217 — also B2); "no search: A and B; Hunter's callsign (People and 142): B only; …"
  (l.232 — also B2).
- `ui/msq-s2-page.test.tsx` — "Kestrel: Hunter's callsign (People and 142) — B only; …" (l.118, the "hunter" line —
  also B2).
- `ui/msq-s2-u3-page.test.tsx` — V14 "Kestrel ticks Pilots: …; the line counts 149's list" (l.212: "of" = own +
  planners); "a regrouping by no act of his: Saber gives Mako Plan of 149 and opens his row on People …" (l.256);
  "Kestrel opens Hunter on People, then presses his row under 142 …" (l.273); "Kestrel on 149's page: no short row …
  holds a sign-in's account id …" (l.288: `ownRow(Hunter)`); "a row opened on People and hidden by the search holds no
  group open — Kestrel opens Hunter on People …" (l.344); "Kestrel opens Hunter's row under 142, … not on his People
  row" (l.382); "pin: opened on People with 142 open too, Escape gives the keys back to his People row" (l.395);
  "Kestrel opens Hunter on People; Hunter's Plan of 149 is taken, the open row carried under "▾ 142" …" (l.438);
  "Kestrel opens Hunter on People, the keys on Cancel; Hunter's Plan of 149 goes with nothing redrawn …" (l.476); "pin:
  the same with 142 open by his tap …" (l.490); "Kestrel opens Hunter (142's admin, Plan of 149) on People …; Saber …
  has him ${gone} …" (l.605, both cases); "Kestrel on 149's page, wider than a phone: Hunter's "· admin" and Saber's …
  show under 142 and on People …" (l.629).
- `ui/msq-s2-row.test.tsx` — "his own row on 149's list: short, … wearing "you", never opened" (l.159); "Kestrel (149's
  admin): Ranger found by search, …; Hunter listed as a Plan holder, …" (l.182 — also B2).
- `ui/msq-s2-rejudge.test.tsx` — "A2 Saber, no search at all: … listed there as a Plan holder, he is never the whole
  row" (l.151); "C1 on 150's page his row is the whole row …" and "C2 Mako … presses Suspend on that row …" (l.425,
  l.435 — only if the homeless Plan holder leaves People: D6).
- `ui/msq-s2-rejudge3.test.tsx` — "Saber gives Mako Plan of 149, opens his row from the list, then presses Undo …"
  (l.549); "the same by another master admin, … Hunter is carried under 142 …" (l.575); "every draw run twice (React's
  strict mode): the first case …" (l.599).
- `ui/msq-s2-rejudge4.test.tsx` — "Astra 1: Saber on 149's page, Hunter's short row open on People with View picked
  …" (l.707, both modes); "pin: Saber on 149's page opens Hunter (listed only for his Plan, no search) …" (l.1125, both
  modes); "pin: Saber on 149 gives Mako Plan, opens his row from the list, presses the top bar's Undo …" (l.1191, both
  modes).
- `ui/msq-s2-rejudge5.test.tsx` §33 (its set-up `saberOpensMako` presses Mako on People, l.899–913) — "pin, re-pointed
  at U3: on the page when his own Undo takes the Plan away …" (l.922); "hidden by his own search first; …" (l.930);
  "the same, put away by leaving Admin → Users …" (l.943); "…so no Save is left to press …" (l.954).
- `ui/msq-s2-rejudge10.test.tsx` — §60's set-up `saberOnHuntersShortRow` (l.96–112) for "security proof 2" (l.114),
  "control, re-pointed at U3 …" (l.128) and "pin, re-pointed at U3 …" (l.141); "as built until U3, now refused: Saber
  FINDS Hunter by search …" (l.217 — also B2); "Astra 1: Save after an unseen loss of the Plan that listed Hunter is
  refused" (l.233, both modes); "§60, at U3": "control: Hunter's row opened on People, his Plan taken unseen …" (l.300),
  "a man GIVEN Plan while his row is put away …" (l.331 — expects him back on People), "control (rejudge5 §33): Mako's
  row pressed on People …" (l.375); §61 "opus2 proof 1 …" (l.386) and "Astra 2 …" (l.410, both modes). Their fold
  twins (l.303, l.309, l.378) still read "under 142/150" and stand — the brief wants every pair re-pointed "pressed in
  the block and under ▾ 142".
- Browser tests: none read a Plan holder on 149's People (`e2e/users-fit.spec.ts` opens Hunter on Saber's own 142).

### C1 — Pass C: a man with a posting out set, or a post-in ahead, read on a People list or counted with it

- **Unit tests: none.** Every test that posts a man out does it with today's date and the overseas outcome (he is
  archived at once — `msq-s2-u2l-tap.test.tsx` l.68), or reads the tag through `postingPendingTag` alone
  (`leavewar/onedoor.test.ts`, `leavewar/msq-fix2-posting-tag.test.ts`, `leavewar/msq-war-a1-a7.test.ts`). The adds
  with a post-in ahead (`msq-guard-g.test.tsx` G3, G6 — Nova, 20 Jul) and the one Restore with a later post-in
  (`msq-s2-rejudge6.test.tsx` "after midnight, his Restore goes through on the date and callsign he chose", l.422 —
  Osprey from 20 Jul on 16 Jul) read the store and the open editor, never People. People's count and "Showing n of m"
  are only ever computed in a world with no posting.
- **One browser test:** `e2e/onedoor.spec.ts` "[ONE-DOOR] desktop / phone: Archive → away on the war → Restore from a
  later post-in → his welcome back → his own Quals row" (l.35, both views): after Restore with post-in 19 Oct on a
  27 Sep clock it expects `#accList [data-person="rocky"]` (l.60) and his Sign-in dot. Under D3081 Rocky stands only
  under Incoming. → D9.

### B2 — Pass B (R6, "shown once while searching"): a block member found by his callsign, read or pressed under his home fold

R6 takes every block man — the Plan holders, the View holders and the other squadron's master admins — out of his home
fold's matching rows while a search is typed. These tests type a callsign of Ranger, Hunter, Saber or (holding a right)
Mako on 149's or 150's page and then read or press him under "▸ 142"/"▸ 150" or through `LISTS`:
- `msq-s2-page.test.tsx` — l.118, l.130 ("two requests waiting and Ranger's callsign …"), l.151 (V35 "Ranger's callsign
  on 149's page …"), l.159 ("he presses "▾ 142" during the search …"), l.240 (D3094 (a)), l.316 ("control: a squadron
  fold the search opened on his open row …"), l.391 ("control for A and A2 …").
- `msq-s2-u4-model.test.ts` — l.92, l.115, l.120, l.191, l.209, l.232, l.240.
- `msq-s2-u3-model.test.ts` — l.123 ("… "ranger" opens 142's group on him"), l.141, l.160 ("… Ranger under 142").
- `msq-s2-u3-page.test.tsx` — l.180, l.191, l.245, l.305, l.324 ("… types "Saber" — another 142 man — and folds 142"),
  l.416 (both, hunter and ranger), l.451.
- `msq-s2-u3-edit.test.tsx` — "decision 12 — Hunter, a CAT ticked and "rang" typed, opens Ranger's short row …" (l.119).
- `msq-s2-row.test.tsx` — l.131, l.168 (Saber found by Hunter), l.182, l.206 (Mako on 150 finds Ranger).
- `msq-s2-u2-row.test.tsx` — "Kestrel … finds Ranger (a 142 admin) on 149's page …" (l.110).
- `msq-s2-asis.test.tsx` — l.124, l.162 (Mako on 150), l.171.
- `msq-s2-rejudge.test.tsx` — "A4 Hunter …: nothing on 149's page suspends a 142 man …" (l.191).
- `msq-s2-rejudge2.test.tsx` — l.455; §9 l.653 (Mako regrouped into "View only" while "Mako" is typed — its `sub()`
  reads `LISTS`), l.680, l.695, l.713, l.725, l.783 (Hunter found by "Hunter").
- `msq-s2-rejudge3.test.tsx` — "pin: one stale row left for another … Kestrel presses Ranger's row" (l.701, "r" typed);
  "pin: a bell line's landing ring on another squadron's man opens nothing" (l.692).
- `msq-s2-rejudge4.test.tsx` — l.774, l.821, l.858.
- `msq-s2-rejudge5.test.tsx` — l.288 (Hunter on 149 by his Plan), l.647, l.873, l.973.
- `msq-s2-rejudge6.test.tsx` — §35's set-up for l.225, and l.242; §36 l.271 (both modes), l.294.
- `msq-s2-rejudge8.test.tsx` — "Kestrel finds Ranger, picks None, then searches "Osprey" …; a bell landing for Ranger
  brings his row into view, open, no note" (l.~396 — also R9).
- `msq-s2-rejudge9.test.tsx` — §51 l.285 (both modes — also D5), l.320.
- `msq-s2-rejudge10.test.tsx` — l.217; §62 "opus2 proof 2: Kestrel presses %s …" (l.462, both).
- `msq-s2-d3005.test.tsx` — "Ranger under "▾ 142" on 149's page, the other seat ticked: the tap clears the tick — 142
  open on him, ringed" (l.60: R9 rings him in "View only"; its assertion `ringed: [Ranger]` still holds, its name does
  not).
- Not affected though they search a member: every test whose page is 142 (Ranger and Hunter are 142's own there) —
  `msq-s2-rejudge5` l.272, l.365, l.490, l.632, l.724, l.735; `msq-s2-rejudge4` l.670; and the two-squadron files
  (`msq-users-row`, `msq-users-filter`) where Ranger and Hunter hold nothing of 149 (only Saber is in 149's block there —
  `msq-users-filter` l.178 types "a" but reads only People).

### B3 — Pass B: the page's order and rules with no search (the block always on 149's, 150's and 142's page)

- `msq-s2-page.test.tsx` V31 "kestrel / hunter on 149's page, an archived man there: …" (l.102, both) — the brief names
  it; and "Saber (master admin) on his own 142: …" (l.110) — 142 now draws the empty block ("Nobody from another
  squadron plans or views 142.").
- `msq-s2-u4-model.test.ts` "the order …" (l.66) and "no search: every group on the page shows …" (l.102) — in the pass
  that enters `others` in `order` (D1).

---

## 3. Answers to the orchestrator's added items

**Item 2 (C5) — can a U5 row be a block short row wearing a posting tag? No, as built.** A man whose home that day is
not the page's squadron is drawn with `ShortSub` (UsersPanel l.784–797; `PersonRow` picks it by `foreignHere`, l.1011,
which reads `otherSqnOf`, l.397–404), and `ShortSub` never calls `postingPendingTag` — its comment (l.781–783): "No
sign-in name, no posting tag, no held note: those are his own squadron's (D2625)". `postingPendingTag` itself *would*
answer for him (it reads his home's war through `foreignHome`), so a 142 Plan or View holder posting out of 142 has a
tag on 142's page and none in 149's block. Two conditions keep the answer "no" through U5: (a) the block's rows stay
`ShortSub` rows (R2 already says so); (b) the one posting reader fills Outgoing/Incoming from the page's own men only —
"every man whose row wears the tag" taken over every listed man would put Hunter, posting out of 142, under 149's
Outgoing. No rule is needed. One edge, as built: a Plan holder whose home the app cannot read is drawn whole
(`foreignHere` false) with `PersonSub` and could wear the loaded war's tag — the `[MSQ-S2-NO-HOME-ROW]` case, a store
with the demo fallback off (D6).

**Item 3 — the Filter's "Showing n of m".** Computed in `usersView` (`ui/usersfilter-model.ts` l.175–209): `before =
own ∪ planners` from the *searched* list (l.176, l.180), `rows = before` with the ticks (l.181); `shown: rows.length,
of: before.length` and `line: "Showing ${rows.length} of ${before.length}"` only while a tick is on (l.205–206). Drawn
as `ShowingLine` (`ui/UsersFilter.tsx` l.80–84, `#accShowing`, with Clear) under People's heading, only while People
shows (UsersPanel l.2380–2386). So today it counts the page's own men **and its Plan holders**, both narrowed by the
search, never the folds or the Archived men — "Showing 6 of 11" under "People · 10" is one Plan holder counted in
"of". `of` counts the search's matches, not the whole list.

---

## 4. For the orchestrator to decide before Pass A — each with a recommendation

- **D1. Pass A and the pinned empty places.** Recommended: Pass A computes the block, "View only", Outgoing and
  Incoming on fields of their own on `UsersView` (carried through `withPage`), leaving `order`, `nobody` and `rules` as
  U4 built them — so every test stays green unchanged. Pass B's commit enters `others` and "View only" in `order` and
  re-points u4-model l.66 and l.102 by name; Pass C enters Outgoing and Incoming.
- **D2. R6's reach.** R6 empties the home fold of every block man while searching — View holders and master admins, not
  only Plan holders — so Pass B re-points list B2 (about 45 tests) besides B1 (about 45). Recommended: build R6 as
  ruled (N13 d) and re-point both lists by name in Pass B's commit; add the estimate — Pass B grows by roughly 3–4 hours.
- **D3. Where the block sits in the markup.** Recommended: its own container with its own test id (e.g.
  `data-testid="acc-others"`), never inside `acc-groups` or `acc-folds`; the tests' `LISTS` helpers learn the new id
  where they mean "anywhere he stands". Nesting it inside either would make People's and the folds' selectors lie.
- **D4. `data-fold` on the new folds.** The brief gives "View only" a `data-fold` of its own; four tests read every
  `[data-fold]` (§1 item 24). Recommended: the four new folds carry an attribute of their own (e.g. `data-group`) and
  keep `[data-fold]` meaning "a squadron's fold", as every reader of it assumes; or keep the brief's word and re-point
  those four by name.
- **D5. R8a against two pins.** With R6, a View taken or given unseen moves the open row's place, and today's
  `listedNow` already refuses such a press — so rejudge9 §51 "Astra 2" (both modes) and rejudge2 §9 l.739 flip to
  "refused with the note, nothing written" whatever R8a holds. Recommended: accept the flip (the safe side, one rule for
  Plan and View), re-point both by name citing R8a and R6, and check rejudge2 l.769 and l.783 under the same rule.
- **D6. A Plan holder whose home cannot be read** (`msq-s2-rejudge.test.tsx` C1, C2 — `[MSQ-S2-NO-HOME-ROW]`, closes
  before the database step). Recommended: the block takes only men whose home is known and is not the page's; this man
  stays on People as built (he is drawn whole there), so C1 and C2 stand unchanged.
- **D7. People's count and the folds' count for a man leaving or arriving (Pass C).** `listOf`'s `count` feeds both
  "People · n" and every other page's "▸ 149 · n people" (`foldsOf`, l.65–69). Recommended: leave `listOf`'s `count`
  and `foldsOf` alone (on 142's page a 149 man posting out is still one of 149's live men, in "▸ 149", counted there)
  and work People's count — own on the roster less Outgoing and Incoming — in `usersView`.
- **D8. "Showing n of m" after U5.** Recommended: "of" stays the search-narrowed count (as today), of the page's own men
  only — Pass B drops the Plan holders, Pass C drops the men in Outgoing and Incoming (D3085's "Showing 5 of 8" was
  drawn with no search, so it fits either reading). Lead 3 of `[MSQ-S2-U3-LEADS]` marked as changed.
- **D9. The browser test D3081 breaks** (`e2e/onedoor.spec.ts`, both views). Recommended: re-point it in Pass C's
  commit by name (Rocky under Incoming, his Sign-in dot there), and have the host run that one browser file under the
  checks lock before the push — the builder may not run browser tests (§8), and GitHub's run of the pull request would
  otherwise turn red.

---

## 5. Ten-line summary

1. Read on `382f3f62f`; KR not built; nothing changed, nothing run.
2. The block per page is as the brief says (149: Hunter, Saber · View only Ranger · 3; 150: Saber · Hunter, Ranger · 3; 142: empty).
3. Saber is in no list today because a master admin holds no grant row — the block needs a third reader, his mark.
4. Tags are the same whoever looks; added and restored men with a later post-in are in `own`; a move makes no tag.
5. U4's model test pins `others` empty, so Pass A must keep `order` as built and hold U5's lists beside it (D1).
6. `openPlace` today gives his question 59's other answer; D3084 needs a block fall-back before the folds.
7. Re-points: about 45 Plan-holder tests for Pass B (B1), about 45 R6 search tests (B2), 4 order pins (B3).
8. Pass C's movers: no unit test reads one on People; one browser test does (`e2e/onedoor.spec.ts`, D9).
9. No U5 row can be a short row wearing a tag; "Showing n of m" counts own ∪ Plan holders, search-narrowed.
10. Nine decisions for the orchestrator, each with a recommendation (D1–D9); R8a with R6 flips two pins (D5).


---

## 6. The orchestrator's answers (chat 232, 1 Dec 26 — technical; they win over the brief where they differ)

- **D1 — yes.** Pass A puts the block (named rows, "View only"), Outgoing and Incoming on fields of their own on
  `UsersView`, carried through `withPage`; `order`, `nobody` and `rules` stay as U4 built them, so every existing test
  stays green unchanged. The pass that draws a group enters it in `order` (and so in `nobody` and `rules`) and re-points
  u4-model l.66 and l.102 by name.
- **D2 — build R6 as ruled (N13 d), and Pass B is split in two, each its own stop, report and commit:**
  - **Pass B1 — the block drawn, Plan holders leave People:** the block's container, "From other squadrons" and "View
    only" drawn, opened, folded, their places and keys, `bare` narrowed to the squadron folds (the block's rows wear the
    grey number), the guard's block fact (R8a), the Plan line's landing (D2730 Q4), E9h, one opened row a page,
    `landFold` / `ringAt` answering the block first (R9); `others` and "View only" entered in `order`; lists B1 and B3
    re-pointed by name. While a search is typed a block man may still show in his home fold too — R6 is B2's.
  - **Pass B2 — "shown once while searching" (R6, D3084):** a block man leaves his home fold's matching rows while a
    search is typed; `openPlace` falls back to the block (named, else "View only") before the folds while the pressed
    place does not hold him (his D3084); list B2 re-pointed by name; D5's pins.
  Each lands alone (no man in neither place at any commit). Before each, the orchestrator reads the weekly figure (D3002).
- **D3 — yes:** the block in a container of its own, `data-testid="acc-others"`, outside `acc-groups` and `acc-folds`;
  the tests' `LISTS` helpers learn the new id where they mean "wherever he stands" (each such change named).
  Outgoing and Incoming likewise get containers of their own in Pass C (`acc-outgoing`, `acc-incoming`).
- **D4 — yes:** the four new folds carry `data-group="<key>"`, never `data-fold`; `[data-fold]` keeps meaning a
  squadron's fold (and Archived, as today).
- **D5 — accept the flip.** With R6, a View taken or given unseen moves the open row's place, and today's `listedNow`
  already refuses a press whose place changed with nothing redrawn: rejudge9 §51 "Astra 2" (both modes) and rejudge2 §9
  l.739 become "refused with the note, nothing written" — the safe side, one rule for Plan and View, the note the app's
  own (`s2-36`). Re-point both by name citing R8a and R6; check rejudge2 l.769 and l.783 under the same rule and report.
  Named at his look.
- **D6 — yes:** the block takes only men whose home is known and is not the page's; the no-home Plan holder stays on
  People as built; rejudge C1 and C2 stand.
- **D7 — yes:** `listOf`'s count and `foldsOf` unchanged; People's count (own on the roster less Outgoing and
  Incoming) worked in `usersView`, in Pass C.
- **D8 — yes:** "Showing n of m" stays search-narrowed and counts People only — the page's own men; Pass B1 drops the
  Plan holders from it, Pass C the men in Outgoing and Incoming (his D3085's drawing, "Showing 5 of 8" under
  "People · 8"). Lead 3 of `[MSQ-S2-U3-LEADS]` marked changed in Pass D.
- **D9 — yes:** `e2e/onedoor.spec.ts` re-pointed in Pass C's commit by name (Rocky under Incoming, his Sign-in dot
  there); the host runs that one browser file under the checks lock before the push.
- **Other points:** `bare` (item 18) — B1, as above. The dead `.adm-sub.od-grphead` (item 27) — removed in B1 once a
  search of `src` shows no reader. "People · n" first under the top row at about 12px, not D3004's 18px (item 28) — the
  host measures it on the running app before B1; if it is 12px, B1 adds the 18px rule for it and the new headings, red
  first, named at his look as a fault fixed (D1426). `msq-s2-d3005` l.60's name — renamed in B2, its assertion kept.
  U4's "C3" — noted, nothing to re-point.
- **The order of passes now:** A → B1 → B2 → C → D, each ending in a stop and a report; the orchestrator commits each.
