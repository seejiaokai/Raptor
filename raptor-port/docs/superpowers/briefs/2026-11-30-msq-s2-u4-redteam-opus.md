# U4 plan red team — fresh Opus reader (blind to the other reader)

**Model: Opus 5.5 (claude-opus-5-5), checked.** Read only; no repo file changed. Read on branch `a223-s2`, main checkout.

What I read: the U4 brief, all of it; Build 1's plan §19.12, §21.2 (Step 0, "What can start now", "After U1's reads / fourth
round"), and §21's head rules (l.~3268–3282); U3's brief, all of it (decisions 1–14, R1–R8, open points); the People &
accounts page (lines 84–93, 160–163); the full rows D2629, D2635, D2647, D2650, D2652, D2654, D2730, D2739, D1625, D2443,
D1557. D2611 has no full row on this branch (the plan says so too, l.1848), so I read it from the plan's own statements of it.
Code: `ui/usersfilter-model.ts`, `ui/userslist-model.ts` (whole); `ui/UsersPanel.tsx` (`Waiting`, `PageAt`…`stillListed`,
`useOpenWorkJudged`, the panel body and its return); `onedoor-users.test.tsx` l.94–113. Pictures: `j6-d-A-149-crop`,
`s2-06-d-search`, `s2-07-d-nobody`, `s2-10-d-waiting`; the draw report's rows 2.1–2.21; the section page's text.

---

## Findings

### F1. The brief builds readings he never answered. The plan's own rule forbids that — MUST FIX
**What.** The brief puts open points 2–6 to "the orchestrator", "each the agent's reading until decided (D2611)". It builds the
recommended answers and says they will be "named at his look" (open point 2: "Named at his look either way"; the closing list
"Placements not drawn, to be named at his look").

**Why it is wrong.** §21's head, which binds every section step, says: *"A '(reading)' or an open code in the text of your step
holds that piece: it is put to him as its own question and answered, or the piece is left out and the step says so. **Being
told is not his answer** (D2611, lesson 32)."* §21.2's U5 row says the same ("each answered, or that piece left out (D2611)").
D2730 covers only what was on the section page ("every screen and every open question as recommended"). Open points 2, 3 and 4
were not on that page:
- s2-06 and s2-07 were drawn in a world with nobody waiting and nobody archived;
- the section page's order line never mentions Archived.

Of these, 2, 3 and the Showing-line half of 4 change what he sees. Under D2739 they go on the one questions page, each with
pictures and a recommendation, or they are left out. This is the lapse D2567 ([READINGS-LAPSE-FIX], lesson 32) was raised to
close.

**Change.** Rewrite the head's "Orchestrator's decisions" so it splits the two kinds:
- **His (the one questions page, D2739; built only once answered, otherwise left out and said):**
  - open point 2, with requests waiting: whether Waiting is filtered, and where "Nobody matches." stands under requests;
  - open point 3, the Archived fold while searching;
  - open point 4's Showing line hiding with People;
  - plus F4 and F5 below.
- **The orchestrator's (technical):** open points 1, 5, 6 and 8.

For each of his, state what "left out" means in code: today's behaviour, kept and pinned. Then delete "named at his look
either way" from open point 2.

### F2. Open point 3 contradicts the plan's own pin — MUST FIX (and it is his)
**What.** The brief recommends hiding the Archived fold while searching unless an archived man matches, and re-points
`onedoor-users` to fit.

**Why.** §19.12's V37 pins: *"the Archived fold **and the Waiting list as today**."* Today the Archived fold is drawn whenever any
archived man exists, search or not. The brief's own "Pins (V37's share)" drops that clause without saying so. The drawings
cannot settle it either, because 149's drawn world has no archived man (`j6-d-A-149` shows no Archived fold). Whichever answer
he picks, one look is undrawn:
- hidden: the Archived fold standing alone while searching;
- as today: "▸ Archived · N" beside a page-level "Nobody matches.".

**Change.**
- Name the clash with V37 in open point 3.
- Make it a question for him (F1), with both looks drawn.
- Until he answers, build V37 as written, so the Archived fold is today's and `onedoor-users` stays unchanged.
- Say in §6 that V37's Archived clause is held.

### F3. `nobody` contradicts the brief's own Waiting test — MUST FIX
**What.** Pass A defines `nobody` as "a search is typed and no group shows". The model's group list contains `waiting`, and open
point 2 keeps Waiting shown while requests exist. So with two requests waiting and "zzqq" typed, a group does show, `nobody` is
false, and no "Nobody matches." is drawn. But the Pass B test expects *"'Waiting for access' and its two requests still shown,
'Nobody matches.' under them."* A builder following the model passes the model test and fails the page test, or "fixes" the
page by inventing a second rule.

**Change.** Define it as: `nobody` = a search is typed and no **searched** group (people, archived, U5's three, the folds)
shows. Waiting never counts toward it. Add a model test: requests waiting + "zzqq" → `nobody` true, `waiting` shown.

### F4. "Has a match" read from the rows it *draws* hides a heading he has just folded — MUST FIX
**What.** R5 says a group's "has a match" is computed "from the very rows it draws". Pass A says "every 'shows' reads the group's
own drawn rows". A folded fold draws no rows. If he presses "▾ 142" during a search (U3: "a press on a heading the search
opened folds it until the search changes"), the heading would then vanish from under his finger. The same goes for the
Archived fold folded by his tap during a search, which the Fable R7 pin (`onedoor-users` l.104–113) protects only for Archived.

**Change.**
- Reword R5 and Pass A: "shows" reads the group's own rows (search and ticks applied), the very list it draws when open,
  whatever its fold state. Still one matcher, and still no count or flag kept apart.
- Add a test: Kestrel types Ranger's callsign on 149's page, presses "▾ 142" (it folds), and "▸ 142 · N people" is still drawn;
  clearing the search brings 142 back as he left it.

### F5. Two placements the drawings don't show, missing from the open points — SHOULD FIX (his, per F1)
1. **"+ Add a person" open while searching.**
   - R1 keeps the form and its own rule under the top row.
   - R4 says "Nobody matches." sits under the top row with "no rule".
   - s2-07 draws neither with the form open.
   - The V35 test ("no `hr.adm-sep` after the top row") fails when the form is open, because the form's own rule follows it.
   - Name it as an open point.
   - Write V35's cases with the form closed.
   - Add one case with the form open, built as drawn once drawn.
2. **Ticks alone, with no search.**
   - R3/R4 keep today's "Nobody matches." inside People when ticks hide every People row.
   - After U3, an opened fold below can hold rows that pass the same ticks (U3 V14).
   - The page would then read "Nobody matches." above a fold full of matches. Those words would be false, and the case is
     undrawn.
   - Make it an open point; the fix is likely People's in-list line asking People's rows only.
   - Add a test: Seat tick "Pilots", no 149 pilot left, "▾ 142" open holding pilots.

### F6. The model can't tell "not on the page" from "hidden by the search". U6 needs both — SHOULD FIX
**What.** The brief says U4's group list is "the one answer… U6's jumps read". It gives each group one "whether it shows". But
§19.12's jumps tell the two apart:
- "a jump whose group a search hides goes grey where it stands";
- "a jump whose group is not on the page is not drawn" (an empty Outgoing or Incoming with no search, N13 e);
- "From other squadrons" is shown when empty with no search, with its own line (N13 e). So "no rows → not shown" cannot be the
  general rule.

**Change.** Each group carries:
- `onPage`: would it show with no search — per key; `others` is always on the page from U5;
- `shows`: `onPage` and not hidden by the search;
- `count`: whole, for every group, shown or hidden. U6's grey jump still shows its heading's count, as s2-07's grey jumps do.

Add model tests: an empty `outgoing` is not `onPage`; Ranger's callsign typed on 149 → `people.onPage` true, `shows` false,
`count` whole.

### F7. A hidden group's leftover container could still draw the column heads — SHOULD FIX
**What.** Pass B allows "a hidden group may leave its container in place, empty". People's container today draws `<Cols />`
(the SIGN-IN / ROSTER heads) inside `#accList`. An empty container with its heads would put two stray column labels on
s2-06 / s2-07's otherwise clean page.

**Change.** "A kept container draws nothing visible: no heading, no `Cols`, no rule, no 'Nobody matches.'" Add an assertion to
V35's "zzqq" and Ranger cases: no `.acc-cols` (or whatever `Cols` renders) on the page.

### F8. The 6px Waiting gap fix moves more than Waiting — SHOULD FIX
**What.** The gap is between `.od-top` and the Waiting heading, which takes `.adm-sub`'s look from U6's `15-admin-help.css`. A fix
in `postout.css` on `.od-top` also moves:
- the Add a person form under the top row — the core's K2a look, drawn and approved;
- whatever stands first under the top row when Waiting is hidden: s2-06's block heading, s2-07's "Nobody matches.".

**Change.** Scope the rule to the Waiting heading's own place: a selector naming that heading only, for example a class or id
on it. Add the Add-form place (core's drawing) to decision 8's drawing check, beside s2-06, s2-07 and s2-10.

### F9. "A rule only between two shown groups" reads as one rule between every pair — SHOULD FIX
**What.** R1 lists exactly two rules: after Waiting, and "the page's rule" above the folds. Then it says "Rules are drawn only
**between** two groups that show". A builder could read that as a rule between People and Archived, or between Archived and
U5's groups. The drawings have none there (`j6-d-A-149`).

**Change.** "There are two rules, no others:
- rule A, under Waiting, drawn when Waiting shows and any group below it shows;
- rule B, above the folds, drawn when any fold shows and any group above it except Waiting shows. (Reading to confirm against
  the drawing: when only Waiting and folds show, rule A alone.)"

Test each combination, not only "no rule twice".

### F10. The security reader is required here, not "recommended" — SHOULD FIX
**What.** Open point 7 makes the security reader a recommendation. §21.2 names it on U1, U2 and U5 only.

**Why.** D1411: "a security read… on any change to sign-in, permissions **or what one person sees of another**". U4 changes what
149's admin learns about 142's men through a search: which headings appear and vanish, and R5 itself calls that an oracle.

**Change.** Decision 7 reads "the security reader (D1411 — required)". Put it in the readers line, and tell the coordinator
that §21.2's readers list gains U4.

### F11. The R5 page test has no proof the sign-in was really set — SHOULD FIX
**What.** V35: "Ranger's sign-in name (set by Saber's door) on 149's page: 'Nobody matches.', no 142 heading." If Saber's door
refuses (Ranger already holds a sign-in) or the name never lands, the test still passes: a string matching nobody hides
everything anyway. The model test has its positive half ("the same string on 142's page finds him"); the page test does not.

**Change.**
- In the same page test, first show Ranger's sign-in found on 142's own page (as Saber or Hunter), then on 149's page show
  "Nobody matches.".
- Choose a string that matches no callsign, sign-in or request on 149 or 150. The seeded "us"-style names are substrings of
  others: Osprey's "us9" would match "us".
- Say how the name is set by a control Saber can press, and check it in the world first.

### F12. The twins named in §19.12 are cut down to Kestrel — SHOULD FIX
**What.** §19.12's twins are "Kestrel · Hunter · Saber · Mako; 149's page · 150's · his own 142". V35's U4 share tests the search
as Kestrel on 149 only, and R6 as Hunter only.

**Missing:**
- Mako (150's own admin, given Plan of 149) typed on 149's page: on People once, no "▸ 150" if he was its only match. This is
  the dedup in the second order (150 first).
- Saber (master admin) searching on 150's page: 142 and 149 folds.
- Hunter's own row: R6 on his own callsign, where his row is "you" and never opens.

**Change.** Add these three cases.

### F13. R6's open-place input must reach every model call, or say why it need not — NOTE
**What.**
- R6 makes the rows depend on "the open row's place", passed in by the page.
- `listedNow`, `stillListed`, `listedWithoutSearch` and `foundNow` call the model with their own inputs, so without that place
  a call could put Hunter in People rather than his fold.
- Today `rowInView` asks "in any group", so the answer agrees.
- U3 makes `rowInView` honour a folded group. If U3 makes it place-aware ("one opened row a page"), the dedup's input must be
  passed the same way at all five call sites.

**Change.** Pass A: every model call is given the same open place, or a test proves `rowInView` answers the same with and
without it.

### F14. Open point 1 changes the plan's step split. Say who records it — NOTE
**What.** Moving the three folding headings and V32 to U5 changes §21.2's U4 and U5 rows. The builder may not touch the plan
(§6).

**Change.** Open point 1's (A) adds: "the orchestrator records the move in §21.2 and tells the coordinator; U5's brief takes V32
whole".

### F15. Under KR (D2825) a pick silently drops a row hidden with its group — NOTE
**What.** R7/R8 keep a hidden group's open row held and counted. Under KR, a pick goes through and drops what is open, with no
note. So a change he can no longer see, because his own search hid its group, is lost at a pick without a word. That is
today's behaviour for a row hidden by his search, now reachable for whole groups.

**Change.** Name it for S1 in open point 9, beside "nothing changes in the guard". No change to U4.

---

## The open points: right answer, and whose

| # | Recommended answer right? | Whose |
|---|---|---|
| 1 | Yes, (A). Record it in the plan and with the coordinator (F14) | Orchestrator (sequencing) |
| 2 | Today's behaviour is the safe default; the empty Waiting hiding while searching is drawn (s2-06/07). With requests: undrawn, and "Nobody matches." under requests is undrawn. F3's `nobody` bug must be fixed whatever the answer | **His** (F1) |
| 3 | No: it breaks V37's "as today" pin (F2) | **His** (F1, F2) |
| 4 | Rules: builder, to the drawings (F9). Showing line hiding with People: a visible change, undrawn | Rules: builder. Showing line: **his** |
| 5 | Yes. An interim state that U5 replaces before the batch goes live; draw report 2.6's approved reading | Orchestrator |
| 6 | Yes. Matches the rejudge4/5 pins and U3 decision 3 read as fold state | Orchestrator / builder |
| 7 | Required by D1411, not optional (F10) | Not a choice |
| 8 | Yes, by D1494. Add the Add-form place (F8) | Orchestrator |

**Missed:** F3 (`nobody` and Waiting); F4 (shows from drawn rows); F5.1 (the Add form open while searching); F5.2 (ticks-only
"Nobody matches." above a fold with matches); F6 (on the page vs hidden, for U6); F7 (the empty container's column heads).

## Anything he will see that no drawing shows (D1625)
- "Nobody matches." under a Waiting that holds requests (open point 2).
- The Archived fold alone while searching, or beside a page-level "Nobody matches." (open point 3, F2).
- The Showing line gone with People (open point 4).
- "Nobody matches." and the groups under an open Add a person form (F5.1).
- "Nobody matches." inside People while an open fold below holds tick matches (F5.2).
- Stray column heads if a hidden container is left drawn (F7). Must not happen at all.

## Where it breaks on U3 / U5 / U6 / the guard rail
- **U3:** R5's "drawn rows" against U3's fold pressed during a search (F4); the dedup's open-place input against U3's
  place-aware `rowInView` (F13). Pass 0's list should add "how `rowInView` and the four model call sites learn a fold and a
  place".
- **U5:**
  - `others` must be on the page while empty, so "no rows → hidden" cannot be the general rule (F6);
  - the dedup source moves from People's `planners` to `others`, so write R6 against "the upper group's foreign men" so that
    U5 swaps the source, not the rule;
  - Q7: the dedup never removes the page's own man, pinned once Outgoing exists.
- **U6:** the jumps need `onPage`, `shows` and `count` for every group (F6).
- **Guard rail (KR):** F15. The leave-guard is otherwise unaffected: reports come from held work (R8 holds).

## A road where the search, a fold or a count shows what his rulings hide
No hole found by the app's own controls, if R5 holds:
- the hide and "Nobody matches." read only the rows of the one matcher (callsign only for another squadron's man);
- counts are whole and do not depend on the search;
- the Archived fold is the page's own men only (U3 R6);
- Waiting holds only the page's squadron's requests (`waitingHere`);
- the dedup reads Plan rights, not sign-ins.

F4's rewording keeps R5 intact: it still reads the matched rows, never a second match. F11 makes the test actually prove it.

## Tests
- **A case it must pin and does not:**
  - F3: requests + "zzqq" → `nobody` true;
  - F4: a fold folded during a search stays drawn;
  - F5.1: the form open while searching;
  - F5.2: a tick-only false "Nobody matches.";
  - F6: `onPage` / `shows` / `count` for hidden and absent groups;
  - F7: no column heads on a hidden page;
  - F9: each rule combination;
  - F12: Mako's dedup, Saber on 150, Hunter's own "you" row;
  - R7: no Q13 note at the moment the group hides, as well as on clearing.
- **A test that would pass while the app is wrong:**
  - V35's R5 case without the positive control (F11);
  - "no rule twice, none at the top", which passes with a rule wrongly drawn between People and Archived (F9);
  - V35's "zzqq" case, which passes with column heads left on the page (F7).

---

## Weights
- F1 — readings built without his answer, against §21's rule (D2611, lesson 32): **must fix**
- F2 — open point 3 breaks V37's "Archived fold as today" pin: **must fix**
- F3 — `nobody` contradicts the Waiting test: **must fix**
- F4 — "shows" from drawn rows hides a heading he has just folded: **must fix**
- F5 — two undrawn placements missing from the open points (form open; tick-only "Nobody matches."): **should fix**
- F6 — the model can't tell "not on the page" from "hidden" for U6: **should fix**
- F7 — an empty kept container could draw column heads: **should fix**
- F8 — the Waiting gap fix also moves the Add form and the first group: **should fix**
- F9 — "a rule between two shown groups" is ambiguous; the test is too weak: **should fix**
- F10 — the security reader is required by D1411: **should fix**
- F11 — the R5 page test has no positive control: **should fix**
- F12 — the twins cut to Kestrel (Mako, Saber on 150, Hunter's own row): **should fix**
- F13 — the open-place input at every model call: **note**
- F14 — the step-split move needs recording by the orchestrator: **note**
- F15 — under KR a pick silently drops a row hidden with its group: **note**
