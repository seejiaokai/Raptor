# U4 Pass 0: what U3 built, read against the U4 brief

**Model check:** Opus 5.5 (claude-opus-5-5), as required.
**Worktree:** D:/wt/a225-u4, branch `claude/msq-s2-u4-225`, HEAD `3428ea02c`, clean. Nothing changed, nothing built, no lock taken, nothing committed.
**Files read:** the brief in full; the full rows D2992–D2998 and D2907; the "While a search is typed" line on the People & accounts page (line 94); `ui/usersfilter-model.ts` and `ui/userslist-model.ts` in full; `ui/UsersPanel.tsx` from the open-row machinery to the page's return (l.255–300, 1316–1625, 1884–2334); `test-support/msq-world.ts` in full; `ui/msq-s2-u3-page.test.tsx` l.1–340; the U3 model test's R4; the rejudge4 and rejudge5 pins; `onedoor-users`' search tests; the drawings' REPORT.md; drawing `j6-d-A-149-crop`.

---

## A. Renumbered rulings (D2590 → D2996, D2906 → D2997, D2907 → D2998)

- **One place only:** §2 "Read first", the grep line (brief l.288) `grep … D(…|2825|2907|322)`. In the batch's old numbering D2907 was his "greyed sign-in box" ruling, which is now **D2998**. On this branch D2907 is main's Vercel ruling ("wait for READY"), so the grep as written returns the wrong row. Read it as **D2998**.
- The brief never cites D2590 or D2906.
- **Also out of date:** brief l.18 and l.290 say "D2611 has no full row on this branch". Since main came in, it does: `grep -h '^| D2611 |'` returns it. Read the full row now, not only §21's head.

## B. His answers D2992–D2995 (all four "A"): what they change in the brief

**In one line: the drawn case is now just "a search is typed".**
- D2992 removes "nobody waiting" from the condition.
- D2993 removes "no archived man".
- D2994 removes "no tick".
- D2995 removes "Add form closed".

So every "outside the drawn case, while a search is typed" branch is empty. The only state outside the drawn case is "no search typed".

Places in the brief that no longer hold:
1. **The head's "How 'as today' is kept in code" (l.107–111)** and **R3's second bullet (l.358–360)**: there is no held case left. Outside a search the page is today's. While searching, every group, Waiting included, follows the rules below.
2. **Pass A's `drawnCase` (l.468–470)** and the test "each of its five conditions turned off alone makes drawnCase false" (l.554–555) are obsolete.
   - The model no longer needs the Add form flag.
   - It does need the **number of waiting requests** passed in. `usersView(unit, iso, query, f)` is pure and knows nothing of requests: they come from `state/accounts.ts waitingHere()`, which reads the session and the page's squadron.
   - Either keep `drawnCase` as "searching", or drop it. The orchestrator decides.
3. **Pass A's `shows` (l.463–464)** becomes:
   - `waiting`: shown when no search is typed, or when anyone is waiting (D2992: never filtered, requests in full).
   - `people`: shown when no search is typed, or it has a matching row.
   - `archived`: on the page, and (no search, or an archived man matches) (D2993).
   - `sqn:*`: on the page, and (no search, or a match).
4. **`nobody`** is "a search is typed, and no searched group has a matching row". Waiting still never counts.
   - With requests waiting, the page-level "Nobody matches." stands **under Waiting's rule** (D2992; drawing `q1-rec-*-nobody` keeps the rule between the requests and the line).
   - With the Add form open, it stands under the form (D2995; the drawing keeps the form's own rule).
5. **R3a's last sentence (l.375–376)**: "Whether the fold is drawn at all while searching is Q2's — held as today" is replaced by D2993. While searching, the Archived fold is drawn only when an archived man matches, open on him. By R3/F4, a press during that search folds it and it stays drawn, folded; this matches the Fable R7 pin.
6. **R4 (l.378–382)**: the in-list "Nobody matches." under People's column heads survives **only with no search typed** (ticks emptying People; D2994's second half, Q3 (b)).
   - While searching, People's heading, its "Showing n of m · Clear" line and the in-list line all go when People has no match, ticks or not.
   - "Filter · n" stays lit; it is in the top row, which never changes.
7. **§1 "Not ruled — held" (l.252–253)**, **§1 V37 "held as written" (l.250–251)**, **§6's first bullet (l.518)**, **§9's "held" pins** and the **head's "Waits for him" preamble (l.103–105)**: all superseded.
   - No test named "— held for his question n (U4)" should be written.
   - The answered behaviour is built and tested failing first. The head's Q4 line already says so.
8. **§7, Pass B's "Held cases" block (l.587–598)** becomes tests of the answered behaviour:
   - **Q1**: two requests and "zzqq": Waiting and both requests whole, rule A, then the page-level "Nobody matches." alone. No People heading, no column heads, no folds. With Osprey's callsign: the requests, rule A, "People · n", his row.
   - **Q2**: an archived 149 man and "zzqq": "Nobody matches." alone, no Archived line. Osprey's callsign: People with his row, no Archived line. The archived man's callsign: no People heading, "▾ Archived · 1" alone, open on him.
     **`onedoor-users`' "outlaw" test changes:** today it expects `#accNoMatch` *and* Casper in the Archived fold. After D2993 People hides, the Archived fold holds a match, so `nobody` is false and no "Nobody matches." appears anywhere. The brief's "unchanged (F2)" (l.592–593) is reversed; the head's Q2 line already says the test "changes with it". Re-point it by name.
   - **Q3 (a)**: Pilots ticked and Ranger's callsign: no People heading, no Showing line, no in-list line, Waiting's empty line hidden, "▸ 150" hidden, "▾ 142" open on Ranger, "Filter · 1" lit. **(b)**: Personnel ticked, no search, as today. 149 has pilots, so Pilots cannot empty People (REPORT.md).
   - **Q4**: the form open and typed, "zzqq": the form untouched, then "Nobody matches." alone. Cleared, the typing is still there.
9. **§7 Pass A, "Nobody:" (l.551–553)**: "two requests waiting + zzqq: drawnCase false, waiting shown, People held as today" becomes "nobody true, waiting shown, People not shown".
   **"R5 on People" (l.561–563)**: "the same with a Seat tick on (held case: People drawn as today…)" becomes "People hidden there too, equal to zzqq with that tick".
10. **Decision 5's drawing check (l.191–194)**: "Each held piece's drawing joins it once he answers" now applies. Add `q1-rec-{d,p}-{nobody,osprey}`, `q2-recA-{d,p}-{osprey,merlin,nobody}`, `q3-rec-{d,p}-a` and `q4-rec-{d,p}-{nobody,osprey}` (in `docs/mock/2026-11-30-msq-s2-u4-questions/`) to the drawing check.
11. **Pass C (l.504–507)**: the contract lines record D2992–D2995, not "four held cases named as held", and the Archived line records D2993.
    - The home is already written: People & accounts page line 94 cites D2992–D2995.
    - Build 1's plan V37 was narrowed in the same change (commit `176bbed18`).
12. **New consequence for R1's rules (F9 again):** D2992 puts Waiting with requests above a page that otherwise collapses.
    - With requests waiting and only a fold matching, rule B's condition (l.348, "something other than the top row (and the Add form) stands above it") draws a rule directly under rule A. That is two rules in a row, which R1 itself forbids.
    - The F9 note the brief dropped as "held as today" (l.65–66) is now needed. **Suggested:** rule B is drawn when at least one fold is drawn **and People or the Archived fold is drawn**.
    - This holds for every case: no search (People is always there); Waiting plus folds (rule A already separates them); form plus folds (the form's own rule separates them).
13. **"Exactly two rules, no others" (l.346)** leaves out a third rule that exists: the Add form's own `<hr className="adm-sep" />` (UsersPanel l.2273), which the q4 drawings keep.
    - The `zzqq` test "no `hr.adm-sep`" (l.580–581) holds only with the form closed.
    - Rule B is not built today; see C.11.

## C. Pass 0's list: where the brief no longer fits the code

### 1. Where the folds stand and how their state is held
- `UsersPanel.tsx`:
  - `type Folds = { tap; q }` and `NO_FOLDS` (l.1896–1897).
  - State `const [folds, setFolds] = useState<Folds>(NO_FOLDS)` (l.2018).
  - `tap` holds his taps, kept while the page is mounted. `q` holds his presses during the current search.
  - The folds are drawn inside `data-testid="acc-folds"`, after `#accArchived` (l.2316–2328). Each heading is `button[data-fold=<unit>]` with `aria-expanded`, and its list is `.acc-list[data-unit=<unit>]`.
- **They are always drawn, search or not**: `view.folds.map` draws every fold the model returns. A fold with no match is drawn closed, or drawn open on nothing (see 3). Hiding them is U4's work. This matches the brief's "after U3" (l.270–271).
- The model leaves out a squadron with nobody live: `usersView`, `live = fl.filter(x => x.count > 0)`, `usersfilter-model.ts` l.107. That is U3's decision 4, so `onPage` for `sqn:*` is "in `view.folds`".
- **The real key for 150 is not `u150`.** `withThird()` makes 150 through `addUnit`, which takes `newId('u')` (`state/units.ts` ~l.246). Tests use `third.u150`. Read the brief's `sqn:u150` (l.544–547, 571, 577) as `sqn:${third.u150}`.

### 2. How a search opens a fold, and how his press during a search folds it
- `foldOpen(f, fo, searching, rowPlace)`, l.1914–1915. It returns `f.unit === rowPlace || (searching ? (fo.q[unit] ?? (f.matched || !!fo.tap[unit])) : !!fo.tap[unit])`.
  - A match opens the fold (the model's `matched`).
  - His press during the search wins until the search changes.
  - With no search, his tap decides.
- `pressFold(f)`, l.2190–2198:
  - While searching it writes `q[unit] = !open`.
  - When the fold holds the open row (`over`), it first closes the row (E9h) and also writes `tap[unit] = false`, so the fold stays folded after clearing.
  - With no search it writes `tap`.
- The search box's `onChange` (l.2233–2237) does `setFind`, **`setArchOpen(null)`**, and clears `folds.q`.
  - So A5 is still present: clearing a search closes an Archived fold he had opened. R3a's fix is still needed.
- **The Archived fold:** state `archOpen: boolean | null` (l.2015), shown open as `archOpenNow = archOpen ?? (!!q && archShown.length > 0)` (l.2123). The press is `setArchOpen(!archOpenNow)` (l.2297).
  - It is drawn when `view.archivedAll > 0` (l.2295), whether or not a search is typed. D2993 changes this.

### 3. How U3's decision 3 was built: on screen, not only fold state
- It is built as **both**: fold state forced open, and drawn on screen.
  - `heldPlace = rowPlace ?? (editing ? openPlace(usersView(unit, today, '', NO_FILTER), editing, openAt) : null)` (l.2131): the group of the open row, worked out with no search and no tick even when the search hides the man.
  - `isOpen = f => foldOpen(f, folds, !!q, heldPlace)` (l.2132), and `foldOpen`'s first test `f.unit === rowPlace` (l.1915).
  - Because every fold is drawn (C.1), the group holding the open row **stays on screen, open, "on nobody"**, while his search hides both its man and every other row in it. Comment l.2126–2130.
- U3 pins it: `msq-s2-u3-page.test.tsx`, describe "fix round 1, C" (l.295–336), test "…he types 'Osprey': the row is still held, '▾ 142' still open — on nobody…" (l.296), which expects `open: 'true', drawn: false`.
- **What the orchestrator's decision 3 narrows:**
  - `shows` for a group must come from its matching rows only, never from `heldPlace`.
  - `open` keeps `heldPlace`, so the group is "never folded by the search" and comes back open when the search is cleared.
  - People has no fold state; when it holds the hidden open row it simply hides.
- **Consequence for U3's tests** (re-point by name; each throws on a null `[data-fold]` once the fold hides):
  - u3-page l.296 (above): 142 is no longer drawn; `held` stays true; cleared, the row is back as today.
  - u3-page l.311, "Kestrel opens 142, opens Ranger's row, picks None, types 'Osprey' and folds 142…": **it presses the heading of a group that U4 hides.**
    - The E9h case "fold a group over a held row its search hides" is still reachable, but only with a search that matches *another* 142 man and not Ranger.
    - So re-point it to such a string (check it against every callsign, sign-in and request first, F11) rather than drop it.
    - **This is the one U3 pin whose scenario must change, not only its expectation.**
  - u3-page l.328 ("pin: a row opened on People and hidden by the search holds no group open… 142 stays folded"): 142 is now not drawn at all. Re-point to "142 not drawn". The intent, that nothing holds 142 open, is kept.

### 4. How "one opened row a page" tracks where a man is opened
- State `openAt` (l.2019; `PEOPLE_AT = ''` or a squadron id). `toggle(pid, at)` sets it (l.2174–2186).
- A landing's `openFor` sets it to `PEOPLE_AT` (l.2079).
- `openPlace(v, pid, at)` (l.1905–1910) gives `rowPlace` (l.2125): his place where it still holds him, else People, else his group, else null.
- `row(pid, at)` draws the editor only where `editing === pid && rowPlace === at` (l.2215–2220).
- Also held: `SeenAt.place` and `.people` (PageAt and ListAt, l.1467–1471). `rowOnPeople` (l.2141). `listedNow`'s place and People check (l.2142–2145). `stillListed`'s place and People check (l.1478–1484).
- Escape's keys: `escRowAt` and `escBackAt` (l.1919–1962), keyed `place|pid`.
  - `escBackAt` lists candidates and returns the first one drawn, ending at `#accFind`. So a heading hidden by the search simply falls through. It never returns nothing.

### 5. `usersView`: the folds' whole counts and any `matched` flag (R5)
- `UsersFold = { unit, head, count, rows, matched }` (`usersfilter-model.ts` l.88).
  - `count` is the squadron's whole live count (ticks and search not applied).
  - `rows` has the search (callsign only) and the ticks applied.
  - **`matched: searching && r.length > 0`** (l.111) is worked out **from the same rows** (`r = kept(x.rows)`), not from a second match. So R5 holds as built, but the flag exists.
  - Pass A's `shows` should read the rows, or this flag, and nothing else. U3's model tests read `matched` (u3-model l.130–133), so keeping it costs nothing.
- `people: l.count` (l.126) is the page's own live men, whole. Plan holders are left out, so "People · 10" over 11 rows (lead 3).
- **`archivedAll` is NOT whole, unlike the brief's claim** (l.265; Pass A l.466 "whole count … from the same body as today"). It is `kept(all.archived).length` (l.125): no search, but **ticks applied**.
  - The page draws `#accArchived` only when it is above 0 (l.2295).
  - So today a tick that hides every archived man removes the Archived fold even with no search.
  - The brief's `onPage` for `archived` ("when the page's squadron has an archived man", l.460) is therefore not today's draw rule.
  - **Orchestrator to choose:** keep today's (`onPage` = an archived man passing the ticks; count tick-filtered) or the brief's. Recommended: today's, as no new look is drawn.
- The page's own list has no flag: `nobody` today is `!view.groups.some(g => g.rows.length)` (UsersPanel l.2221), People only.
- `line` is "Showing n of m". `of = before.length` is **search-filtered** (l.104, 128), so it reads "of 0" while searching. That is lead 3 of `[MSQ-S2-U3-LEADS]`, outside U4.
  - If Pass A turns `line` to null when People does not show, u3-model l.160 ("…'ranger' typed, Pilots ticked — 0 of 0…") breaks. Better to let the page hide the line by `shows` and leave `line` as it is.

### 6. `found` and `addHomeChoices`
- **Both gone.** `userslist-model.ts` l.15–16: "The search's flat list of such men (`found`) is retired".
- `addHomeChoices` exists only in two test comments: `state/edit-rights-readers.test.ts` l.91 and `ui/msq-s2-lists.test.tsx` l.85.
- The names `found` and `foundNow` that remain in UsersPanel are the landing's helpers (`landingSearch`, `LandWrites.found`, l.1361–1371, 2069), not the model field.

### 7. Every check of "is this row on the page", and what each reads (R7)
- **`rowInView(v, pid, archOpen)`** (l.1889–1891): `v.groups` rows, or (`archOpen` and `v.archived`), or **any fold's rows, whatever its fold state**.
  - That is safe because the open row's group is forced open. A group hidden by search has no matching rows, so its men are absent anyway. **No change is needed for U4's hiding.**
  - Pass A must keep a hidden group's rows empty, as it does: hiding means no match.
- **`drawn`** (l.2152): `shown && rowInView(view, editing, archOpenNow)`. It feeds PageAt, `useNoteAsPageGoes`, `PressAt.rowOnScreen` and `useEscRow`.
- **`listedNow(pid)`** (l.2142–2145): a fresh `usersView(pageUnit('own'), todayIso(), q, filt)`, then `rowInView(…, archOpenNow)`. For the open row it also checks place and People standing. Editors and `askAgain` use it as `listed`.
- **`stillListed(pid, seen, …)`** (l.1478–1484): `usersView` at `seen.at.q`/`filt`, with the Archived fold read as **`seen.at.arch ?? (!!seen.at.q && v.archived.length > 0)`**. That is a second copy of `archOpenNow`'s formula. It also checks place and People.
- **`listedWithoutSearch`** (l.2066–2067): `usersView('', filt)`; an archived man is taken as fold open.
- **`foundNow`** (l.2069–2070): `usersView(q, filt)`; an archived man is taken as fold open.
- **`landFold`** (l.2073–2076): `usersView('', filt)`.
- **`heldPlace`** (l.2131): no search, no tick.
- **`ringAt`** (l.2212) and the landing's scroll (l.1389–1393) read the drawn DOM rows (height > 0).
- **The judge's "left the list by no act of his"** (`useOpenWorkJudged` l.1545): `was.drawn && !now.drawn && hisOwnAsBefore(was, now)`.
  - `hisOwnAsBefore` (l.1472–1474) compares `shown, q, filt, arch, fold` (identity) and `wrote`.
  - A change of the search is his own act, so a group hiding by his search never says the note. R7's "no note at that moment" holds already.
- **What Pass B must carry (A5 and R3a):** the Archived fold's two layers must join **PageAt/ListAt `arch`**, `hisOwnAsBefore`, `stillListed`'s copied formula, `drawn`/`listedNow` (via `archOpenNow`), and the landing's `setArchOpen` (`landWrites` l.1374, which today writes `true`/`null`; R3a says a landing sets the no-search choice).
  - If the search-time layer is left out of PageAt, a press on "▾ Archived" during a search over an open archived row would look like "not his own act". The row would close with the note it must not say.
- **The guard's reports** (`useRowReports`/`rowWork`, l.1071–1085; `useGuardWork('giveaccess')` l.2167; `useGuardWork('addperson')` l.2086) read the held work, never the drawn rows. A row hidden with its group still counts. R7's "before KR, as today" holds.
- **R9 is imprecise as written** ("all clear the search first"). `useRingLanding`/`landWrites` (l.1361–1377) clear the search for every landing except a landing on **the man whose row is open** while only the search lists him: then the search is **kept** (`foundNow`) or **set to his callsign**.
  - Either way his own group matches, so it shows. No group is hidden over the ringed row, so R9's goal holds.
  - "Edit on 142 →" (`r.open`) clears both the search and the ticks.

### 8. Has KR landed? No.
- `ui/guard.ts useGuardWork(id, on, say?)` (l.327) takes no closer. There is no `useGuardOpen`, `closingForDoor` or `closeWarAll` anywhere in `src`.
- UsersPanel still reports `useGuardWork('userrow'|'archrow', …)` from `rowWork`, which counts only a **changed** row; an opened, unchanged row returns null (l.1071–1078). `useGuardSection('users', …)` is still there (l.2090).
- The branches `claude/a211-s1-kr-dd0560` and `claude/a215-s1-kr-85c1ef` hold only main merges and are already in HEAD. No KR work exists anywhere.
- The closers KR will call already exist and are silent when called bare: `closeRow`, `closeGive` (pressPaths l.1777–1784) and `shutAdd` (l.2097), as pinned in `msq-s2-d2826.test.tsx`.
- **So:** no rejudge pin is changed by KR. rejudge4 l.799, rejudge5 l.632 and l.647 (the brief's "l.~628, l.~643"), rejudge5 l.922 and rejudge3 §14 (l.534–) stand as they are.
  - These use "zzzz", "zzzz-nobody" and "Osprey" as hiding searches. Under U4 these become page-level "nobody" cases, but nothing they assert reads People's heading or the in-list line, so they should stay green.
- The §7 "after KR has landed only" test is written and skipped, with its reason.
- One pin is already marked for KR: u3-edit l.154 "…refused as a pick… — changes at KR (D2825)". It is not U4's.

### 9. Does the world have an archived man or a waiting request by default? No, on all three pages.
- **Archived:** no listable person is archived in `engine/people.ts`; only the placeholders `all` and `allavail`, which are `special` and on no list. `withThird()` archives nobody.
  - U3's tests archive Merlin with `archivePerson('mer9')` as Kestrel.
  - `onedoor-users` sets `P('casper').archived = true` directly (Casper's callsign is "Outlaw", sign-in `outlaw`).
- **Requests:** the requests are read from storage only (`state/accounts.ts`, the load ~l.332–356). The memory store is emptied every test, so none are waiting on 142, 149 or 150.
  - Tests make one with `signInAs('newface@mail', 'x'); requestAccess({...}, 'u149')`, as rejudge5 §34 and u3-page l.139–140 do.
- So with no setup, every search on 142's, 149's and 150's pages is in the drawn case, which is now every search anyway (B).

### 10. U3's tests that pin the search
- `ui/msq-s2-u3-page.test.tsx`:
  - V13 "Kestrel opens 150, then types 'Ranger': 142 opens on Ranger, 150 stays as he left it…" (l.177). **Turns red:** it asserts "▾ 150" is drawn and open with no match during the search (l.183–184). Under U4 150 hides; the "cleared → still open" half stays.
  - V13 "a press on a heading the search opened folds it until the search changes" (l.189). Should hold.
  - V13 "a 142 man's sign-in typed on 149's page opens nothing: Hunter's 'ad2'" (l.198). **Turns red:** it asserts `[data-fold="u142"]` is drawn closed. Under U4 it is not drawn, and the page shows "Nobody matches." alone.
  - "decision 3 — …stays drawn open, whatever the search does" (l.237), its two tests (l.238, l.249). These clear the search before asserting; they should hold. **The describe's title states the un-narrowed rule;** rename it with the narrowing.
  - "fix round 1, C" (l.295): the three tests at l.296, l.311 and l.328. All turn red; see C.3.
  - V12 l.130 types an archived 142 man's callsign and asserts his row is nowhere. It holds.
- `ui/msq-s2-u3-model.test.ts`:
  - R4 (l.122–152): "zebra.quagga", "osp" / "us9", "ad2" / "hunt", "ad2 on 142". Model only; it should hold.
  - R3 l.160 "…'ranger' typed, Pilots ticked — 0 of 0…": holds if `line` is left as it is (C.5).
  - Note for §7 R5's positive control: U3 already sets Ranger's sign-in with `updateAccount(ACCT.ranger, { name: 'zebra.quagga@mail' })` as Saber (u3-model l.123–125). That is the door the brief asks for.
- `ui/msq-s2-u3-edit.test.tsx`: l.119 (decision 12, the search and tick let go on "Edit on 142 →"). It should hold.
- Other files likely to need re-pointing:
  - `onedoor-users` "outlaw" (B.8).
  - `msq-s2-asis` l.248–251 (`#admNoWaiting` with no search) holds.
  - Only `onedoor-users` reads `#accNoMatch`; only `msq-s2-asis` and `rejudge5` §34 read `#admNoWaiting`, both with no search.
  - `e2e/boardside.spec.ts` l.320 and l.329–332 use `#accFind` for its look and focus ring only, typing nothing. It is unaffected and outside the brief's list.

### 11. Anything else that would make Pass A go wrong
1. **Rule B does not exist today.** The page has no rule between the Archived fold and `acc-folds` (l.2295–2328; there is no `.adm-sep` and no CSS border on `acc-folds`).
   - The brief's "Today" (l.256–262) does not say so, and R1 lists rule B as if built.
   - It is drawn (`j6-d-A-149-crop` shows a line above "▸ 142 · 60 people"; `j6-d-A-fold-crop`), so D1625 is met. But it is **new markup that U4 adds**, and U3's own drawing check (`s2-21`, `u6-*-folded`) passed without it.
   - Put `s2-21-*-master-foot` and `u6-*-folded` beside `j6` in the drawing check, and name the difference if those drawings show no rule. Take the condition from B.12.
2. **The Waiting heading has no hook:** it is a bare `<h4 className="adm-sub">Waiting for access</h4>` (l.2276), with rule A the bare `<hr className="adm-sep" />` at l.2278. `#admWaiting` and `#admNoWaiting` belong to the `Waiting` component (l.261–294).
   - The gap fix needs a new id or class on the heading. Pass B already plans this, and it is not a rename.
3. **`#accList` is the in-list "Nobody matches." container today** (l.2285: `#accList` wrapping `<Cols />` and `#accNoMatch`).
   - The page-level `#accNoMatch` must not sit inside `#accList` with its column heads (F7), and there must not be two elements with id `accNoMatch`.
   - With no search and ticks emptying People, today's in-list version stays (D2994).
4. **`view.groups` is a one-element array** (`[{ unit, rows }]`, l.122), and the page draws `#accList` only on index 0.
   - Pass A's ordered group list is a new field beside it. `groups` is read by `onPeople`, `rowInView`, `openPlace`, `landFold`, `ringAt` and the U3 tests. **Do not reshape `groups`; add the new list beside it.**
5. **The Archived press opens the row with `toggle(pid, PEOPLE_AT)`** (l.2305), and an archived row's `place` is null (l.2182). R3a's state must not disturb `rowPlace === null` for archived rows.
6. **The ticks' CAT chips** read `searching ? foldsOf(unit, iso, '') : fl` (l.118). Pass A must keep that, so a search never changes which CATs are offered.
7. **The cast:** Hunter's callsign in the world is **"Hunter"** (`engine/people.ts` l.57, person `prowler`), not "Prow" (brief l.217, after U3's brief). Sign-ins:
   - Saber `ad`, Hunter `ad2`, Ranger `us`, Kestrel `ad9`, Osprey `us9`, Mako `mako`.
   - Casper `outlaw`, callsign "Outlaw" (accounts SEED l.218).
   - Merlin `mer9`, no sign-in.
8. **The top row and the Add form** (l.2228–2275) are the core's and stay untouched. The form's own rule (l.2273) is the third rule noted in B.13.

## D. Summary for the orchestrator (decisions wanted before Pass A)
1. **Drawn case = "a search is typed"** (D2992–D2995). Drop or keep `drawnCase`. The model takes a waiting-request count in place of the form flag.
2. **Archived `onPage` and count:** today's tick-filtered `archivedAll > 0`, or the brief's whole definition? Recommended: today's.
3. **Rule B's condition:** a fold is drawn and People or the Archived fold is drawn. This avoids rule A followed by rule B when Waiting has requests.
4. **Re-points:**
   - u3-page l.177, l.198 and l.296 / l.311 / l.328. **l.311's scenario changes:** a search that matches another 142 man.
   - `onedoor-users` "outlaw" (D2993).
   - Rename the u3-page "decision 3" describe.
5. **The Archived fold's two layers** go through PageAt/ListAt `arch`, `hisOwnAsBefore`, `stillListed`'s copied formula and `landWrites`.
6. **KR has not landed**; every rejudge pin is as before.
7. **The brief's text:**
   - Its §2 grep's D2907 is now D2998.
   - D2611 now has a full row.
   - 150's key is `third.u150`.
   - Hunter's callsign is "Hunter".
   - Rule B is new markup.
