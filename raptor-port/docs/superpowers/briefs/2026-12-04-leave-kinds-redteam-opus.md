# Red-team read of the leave-kinds plan — a fresh, blind Opus, 4 Dec 26

Read blind to Astra's read, on the branch head (commit a2350d460), read only; same brief as Astra's (in that file). Saved by chat 254.

# Red-team read of the leave-kinds build plan — fresh, blind Opus (4 Dec 26)

Plan read: `raptor-port/docs/superpowers/plans/2026-12-04-leave-kinds-plan.md` (whole). Rulings read in full: D3200–D3214,
D3227, D3229, D3230, D3231, D716, D717, D2746, D1489, D3037. Area files: `.claude/rules/seams/leave-war.md` (whole),
`.claude/rules/decisions/leave-war.md` (the lines on balances, the bid windows and the new kinds). Code read first-hand on
`claude/lw-leave-types-246-7dcc8b`: `leavewar/engine/charge.ts` (whole), `dayview.ts` (whole), `leaveyear.ts` (whole),
`codes.ts` (whole), `counters.ts` (the counters, `takenOf`, LVE TOT, `FIGURES`), `leavewar/engine/warrecs.ts` (the request
record, `requestWords`, `readRecBody`), `leavewar/sync.ts` (`refreshAbsences`, `doorApprove`, `doorFile`, `sliceInput`,
`doorDecideApproved`), `leavewar/absences.ts` (`warCodeOf`, `absenceSignature`, `inputRowFor`), `leavewar/approvals.ts`
(`ownDays`, `figuresOf`), `leavewar/state/store.ts` (`setCell`'s re-type, `reqRunKey`, `setRequestWords`, the move,
`balanceAfterFill`, `balanceProblem`, `setTypedBalance`, `readOpenings`), `state/perms.ts` (`TYPED_KINDS`, `onlyChangesWords`,
the `inputs`, `lw.cell` and `lw.balance` gate branches, `inputBreach`'s checks), `state/changelines.ts` (`balanceLines`),
`engine/inputs.ts` (`INPUT_META`, `canSpare`, `inputRuleText`, `titledKind`, `titleOf`, `inpLabel`, `inpKindTag`,
`offWord`, `inpDetailKey`), `engine/validate.ts` (the standby warnings), `engine/schema.ts`, `ui/inputedit.tsx`
(`commitInputEdit`), `ui/inputscal-model.ts`, `leavewar/ui/PersonWindow.tsx`, `myleave.ts`, `personleave.ts`, and a search
of every non-test file naming FCL, CCL, 'EL', `BAL_KINDS`, `notTyped`, `LEAVE_TYPES`, `chargedDays`, `.charges`, `titledKind`,
`reqRunKey`, `requestWords(`. Nothing was run.

D56 applied throughout: nothing below rests only on stored demo data.

---

## Findings, most serious first

### F1 — HIGH. Other leave's name has no single path on the war: seven places list a bid's fields by hand, and two of them silently change a saved record (§2 "Added by Fable", §4.7, §5 step 5)

**The plan says** (§2, §4.7): a bid's words "already ride the war's request record … `requestWords` … carried into the
Input on approval and back on a put-back", so the name "rides `requestWords` … No new path is built."

**The code says otherwise.** `requestWords` (`leavewar/engine/warrecs.ts` ~77) is used only by the re-typed bid
(`store.ts` `setCell` ~3636) and a move (`store.ts` ~6399). Every other place names `remarks`, `till`, `docIds` one by one:

1. **`readRecBody`** (`warrecs.ts` ~346) is a whitelist reader: it copies `remarks`, `till`, `docIds`, the stamps — and
   nothing else. A request's `title` is dropped on every reload. *Failure:* Ranger bids Other leave "Study leave" Wed–Fri
   on the war; the app is reloaded; the three requests now carry no name. The approval door (which §4.7 makes refuse a
   nameless Other leave) then refuses them, or — if it does not — files an Other leave Input with no name. The in-memory
   tests the plan lists all pass, because nothing in them reloads.
2. **`doorApprove`'s runs** (`sync.ts` ~730): consecutive requests join one run, one Input, when code, remarks, till and
   documents match — not the name. *Failure:* Mon–Tue "Study leave", Wed "Exam leave", all OTL, approved together → one
   Input Mon–Wed named "Study leave"; "Exam leave" is lost.
3. **The approval that EXTENDS a leave** (`sync.ts` ~777, `same()`): approving next to an already approved Input of the same
   type, half, remark body and till joins it. The name is not compared. *Failure:* "Study leave" Mon–Tue approved last week;
   today "Exam leave" Wed is approved → Wed is merged into the "Study leave" Input; the saved record is now "Study leave"
   Mon–Wed and the Exam leave name is gone. This is a change to a saved record the plan neither names nor tests.
4. **`reqRunKey`** (`store.ts` ~3667) — the run key behind Approvals' lines (`approvals.ts linesOfWar`), the person window's
   lines, the grid's joined bar (`matrixrowparts.ts` ~219, `MatrixRows.tsx` ~267) and `setRequestWords`. Without the name in
   it, two adjacent Other leaves with different names show as one Approvals line and one joined bar, under one name.
5. **Renaming a bid has no door.** `setRequestWords` (`lw.reqmeta`, `store.ts` ~3669) is the command that changes a bid's
   words across its run; its patch carries no title. And re-picking Other leave on a day already holding an Other leave
   bid hits `setCell`'s early return ("re-typing the same bid keeps whatever decision it carries" — same code, nothing
   written), so a new name typed there is silently dropped.
6. **The closed-day rule at the gate** (`perms.ts onlyChangesWords` ~902): on a day closed for bidding a member may change
   only `remarks`, `till`, `docIds` of his pending bid (D1150). A rename of his pending Other leave there is refused — or, if
   the build adds `title` to the list, allowed. Which one is a product choice (is a leave's name "words" he may change after
   the dates lock, as D1150 says of remarks?) — his, not decided anywhere in the plan.
7. **The put-back** (`doorDecideApproved`, `sync.ts` ~990) builds the request field by field from the Input (`remarks`,
   `till`, `docIds`, stamps) — not through `requestWords`. The name does not come back unless added there too.

**Fix to the plan.** Replace §4.7's "rides `requestWords` … No new path is built" with the list above, each a named change
and a test that fails first:
- `readRecBody` reads `title` (string, `titleOf('OTL', …)`, ≤ 40) — test: an OTL bid survives a reload round trip through
  the stored rows with its name.
- `doorApprove`'s run test and `same()` compare the name (`titleOf(type, title)`) — tests: two adjacent OTL bids with
  different names approve as two Inputs; an OTL approved next to an approved OTL of another name stays its own Input.
- `reqRunKey` includes the name — tests: two Approvals lines, two joined bars.
- `ReqWordsPatch` / `setRequestWords` carry `title` (the rename door for a bid), and `setCell`'s same-code early return is
  not taken when an OTL name differs — tests: rename a pending OTL bid; re-pick OTL with a new name.
- `doorDecideApproved` carries `title` back — test: approve, put back, approve again, name kept throughout.
- Put §F1.6 to him as a question in §8 (Q9 below), and make `onlyChangesWords` follow his answer, with a test.
- Add `requestWords` to the §9 "re-check" list only as one of these places, not as the path.

### F2 — HIGH. The "needs its name" refusal does not reach the member's commit gate, as §4.7 claims (§4.7, §5 step 5, §7)

**The plan says** (§4.7): every door asks one predicate, including "the shared save (`commitInputEdit`) and so the member's
commit gate", and step 5's test "no save without a name at each door, a forged member command included".

**The code:** `commitInputEdit` (`ui/inputedit.tsx` ~1331) is a screen-side save; the commit gate's `inputs` branch
(`perms.ts` ~3545, `inputBreach`) checks only ownership, the scheduler's marks, who placed and who filed — no content
rule at all (it does not even ask `needsDoc`). The `lw.cell` branch (~3620) checks the row's owner, stamps and the closed
day — not a request's content. *Failure:* a member's hand-made command writes an `OTL` Input with no `title`, or an `OTL`
request record with no name or with 5,000 letters of name; both pass the gate and are saved. The nameless OTL then shows
as "OTL" everywhere and approval refuses it, leaving a stuck bid; an over-long name reaches every printed place.

**Fix to the plan.** In §4.7 strike "and so the member's commit gate"; add: "`perms.ts` asks the one predicate itself —
in `inputBreach` for a forward write of an OTL Input, and in the `lw.cell` branch for every OTL request record a forward
write puts — the name present after `titleOf` and at most 40 letters; a vouched Undo / Redo exempt as elsewhere." Step 5's
tests name both forged commands (an Input, a war request), each refused at the gate, and an admin's command too if the
admin is meant to be held to it (the gate does not check admins today — say which).

### F3 — MEDIUM. A rename on the Inputs page does not reach the war: the absence index ignores the name (§4.7 "the war … re-reads it", §5 step 5)

`refreshAbsences` (`sync.ts` ~239) rebuilds a man's absences only when `absenceSignature` (`absences.ts` ~322) changes, and
the signature is iid, type, dates, halves, hours, `lw`, moved marks, `acc`, `lwU` — not the title (nor the remarks). With
§4.7's plan to put the name on `Contrib` (filled in `absences.ts` from the Input), a rename changes nothing the signature
reads, so the war keeps the old `Contrib`. *Failure:* "Study leave" renamed "Exam leave" on the Inputs page; the war's box
tap, the day's card and Approvals still say "Study leave" until some other change to that man's inputs.

**Fix to the plan.** §4.7: "`absenceSignature` includes `titleOf(type, title)`" (or: the war never copies the name onto
`Contrib` and reads it from the Input by iid where it prints it, as remarks are read through `leaveInputAt`). Step 5's
existing test "a rename on the Inputs page shows on the war" then has its cause named; check the grid's memo firewall
(`performance.md` §E) repaints the tapped box.

### F4 — MEDIUM. A member clearing his own box is the owner's call, not "told" (§0 point 5, §4.6, §8 "Told to him")

D3206 says **an admin** starts tracking by typing a figure and that clearing the box stops it; that a member may *type*
his own figure is recorded there as "the agent's reading, not checked with him". The plan extends the reading to clearing
and files it under "told to him, not asked". The consequence is not the one the plan states ("clearing his own box only
switches off his own below-zero question"): it also undoes an admin's decision to track that kind for him, and removes the
figure from Approvals' balance column, the person window and the Balances page that the admin reads when deciding his
bids. *Example:* the admin types Ranger's CCL as 3 to keep an eye on it; Ranger, while the Balances are unlocked, empties
the box; the admin's Approvals line for Ranger's next CCL bid now shows no balance.

**Fix to the plan.** Move it to §8 as a question with this example and a picture, recommendation and the alternative
(clearing admin-only; a member may type but not clear). Keep §4.6's gate as written for whichever he chooses; add the test
for the refused side.

### F5 — MEDIUM. The person window has a second hand-made kind list that crashes on a new kind; step 2 reaches it first (§3, §4.1, §5 steps 2 and 6)

`PersonWindow.tsx` ~48 holds `KIND`, a colour map keyed CCL, FCL, PL, EL, CL (and LVE, OIL, MED), read by `Kb` as
`const [h, ink, fill] = KIND[k]!` — a missing kind throws while drawing. §4.1 lists only `PersonWindow` `OTHER` among the
literals, and step 2 derives the literals "where the file allows". *Failure:* once `OTHER` comes from the catalogue in
step 2, opening any person window draws `Kb` for MRL, `KIND['MRL']` is undefined and the window fails to draw — until
step 6. Also not in §3's roll-call.

**Fix to the plan.** Add `PersonWindow` `KIND` to §4.1's list (derived from `codes.ts` `KIND` / the `--k-*` tokens, so the
new kinds take the other-leave colour), do it in step 2 with `OTHER`, and add a render test of the person window holding
each new kind.

### F6 — MEDIUM. "Other leave" small beside the name is not what the existing builders print; the roll-call marks them "has it" (§0 point 3, §3, §6.8)

The plan wants the kind beside the name to read "Other leave" ("Study leave · Other leave"). But `inpKindTag`
(`engine/inputs.ts` ~994) returns the input's **type key**, so for OTL it returns "OTL"; `offWord` (~761) gives "Study leave
— other leave (OTL)". §3 marks the Inputs list row, the schedule's Unavailable and Board rows and the crew list "has it once
`titledKind` holds OTL" — they will print "Study leave · OTL" and "Study leave — other leave (OTL)". The changes window and
the pending list read the same helpers.

**Fix to the plan.** In §3 mark those rows MISSING; in §4.7 say what `inpKindTag` and `offWord` return for OTL (once his
words are approved in §6), one change in `inputs.ts`; add a test per printed place.

### F7 — LOW–MEDIUM. The shared-half rule makes an every-day kind cost nothing on a weekend, against D3207's words — decided in the plan, not asked (§4.4 fifth bullet)

D3207: EL, MAT, NPM, ADL "count every day they are on". Two set-hours leaves in one half do not clash when their hours do
not overlap (`dayview.ts forbiddenPair` uses real hours), so a Saturday morning can hold CCL 08:00–10:00 and EL 10:30–11:00;
`payerFor` charges the half to the longer (CCL), and on a Saturday CCL is dropped — the EL costs nothing. The plan keeps
this and only names it in the evidence sheet. It changes a tracked EL balance against his rule.

**Fix to the plan.** Either fix it — on a non-working day a dropped working-days charge whose half also holds an every-day
leave passes the half to that leave (one rule in `chargedDays`, which knows the day; `dayView` would need to keep the
runner-up payer per half) — or put it to him in §8 with the example. A test either way.

### F8 — LOW. "Nothing counts leave days another way" is not quite true (§2 "Every figure reads the one function")

`leavewar/inputgate.ts` ~160 (`leaveCost`, sick cuts leave) sums `dayView(list).charges` with no weekend rule, to decide
whether the note says "that leave goes back to the balance". For the new every-day kinds this is right; for a working-days
kind on a weekend it already says "goes back" when nothing does. Not new harm, but §2's sentence is what §9 re-checks.
**Fix:** correct §2's sentence to name this reader, and add one test: a medical cutting a MAT across a Saturday says the
days go back.

### F9 — LOW. The history line's "from" still reads `notTyped`, which §4.5 keeps meaning "nothing typed" (§4.5, §6.8)

`setTypedBalance` (`store.ts` ~5611) writes the history's "from" unless `notTyped`. Under §4.5 a CCL with only an old opening
is on trust (`tracked` false) but `notTyped` false, so typing a figure writes "CCL balance 6 → 5" — a figure the screens
never showed. Today's openings are demo data (D56), but Q8 itself contemplates openings entered at the move to TALON, so it
is not only stored data. **Fix:** in §4.5's list of readers that ask `tracked`, add `setTypedBalance`'s note (no "from" for
a kind not tracked), with a test.

---

## By category

1. **A fact or decision the code contradicts:** F1 (the request path is not one path; `requestWords` is not used by
   approval or the put-back), F2 (`commitInputEdit` does not reach the gate), F3 (the war does not re-read a renamed Input),
   F8. Every other fact in §2 checked true: `chargedDays` as described, `annualFull` LL/OL only, charges per record with
   their own code, `snapshotOf` before any weekend rule and both sides recharged by today's rule, `notTyped` reading an old
   opening, the member's balance delete passing after the lock and kind tests, `titleOf` dropping a title equal to the key,
   the standby lead `dn ? 'Downchit' : 'Overseas'`, `inpDetailKey` carrying the title (so a rename does read pending on a
   published day — §4.11's rename line holds), `LVE_CON_TYPES` a literal.
2. **A place the roll-call misses:** `PersonWindow` `KIND` (F5); `reqRunKey` and its readers — Approvals' lines, the joined
   bar, `setRequestWords` (F1); `readRecBody`, `doorApprove`'s runs and extension, `doorDecideApproved`, `onlyChangesWords`
   (F1); `absenceSignature` (F3); `inpKindTag` / `offWord` wrongly marked "has it" (F6); `setTypedBalance`'s note (F9). The
   FCL / CCL / 'EL' search found no other screen or rule list beyond §3's rows (the drawing-check spec
   `scripts/drawcheck/specs/lw-bal-b.mjs` and `BalancesPage`'s fixed column span of 13 ride §3's Balances row).
3. **Unsafe order:** step 2 derives `PersonWindow`'s list before step 6 gives the new kinds a colour — the window crashes in
   between (F5). Step 5's approval door cannot be right until the run, extension and reader changes of F1 are in the same
   step; list them there. Nothing found that could save data wrongly between steps on users' devices: every step stays on
   the branch until his "merge live".
4. **Unnamed change to a saved record, balance, OIL, published schedule or permission:** F1.1 and F1.3 (a saved name lost,
   two leaves merged under one name), F2 (nameless or over-long name saved), F4 (a member un-tracking an admin's figure),
   F7 (a tracked EL balance not charged). OIL: none found — `oiltracker.ts` reads OIL's charges only and OIL keeps
   `countsEveryDay` false. Published schedule: none beyond §4.11; the rename-reads-pending line is confirmed by
   `inpDetailKey`.
5. **The owner's choice decided in the plan:** F4 (a member may clear); F1.6 (may a member rename his pending Other leave on
   a closed day — new question); F7 (the shared half on a weekend). Suggested Q9: "Ranger bid Other leave 'Study leave' for
   next week; bidding has closed. May he still change the name, as he may still change its remarks?" — recommendation: yes,
   as remarks (D1150), the admin seeing the change in the history.
6. **Missing tests or walk scenarios:** an OTL bid's name surviving a reload; two adjacent OTL bids of different names —
   Approvals lines, joined bar, approval; an OTL approved beside an approved OTL of another name; renaming a pending OTL bid
   (one-day window and day window), on an open and on a closed day as a member; re-picking OTL with a new name; approve →
   put back → approve with the name kept; the war's box tap after a rename on the Inputs page; forged member commands at the
   gate — an OTL Input with no name, an OTL war request with no name and with 41+ letters; the person window drawn with each
   new kind; the schedule row, Board row and crew list showing the agreed kind word beside an OTL name; a medical cutting a
   MAT across a Saturday; the history line when typing a figure over an old opening. For the walk (§7): an OTL bid placed,
   the app reloaded, then approved; two OTL bids of different names side by side on one man's row, approved together.

---

**Summary:** Nine findings; the two serious ones are that Other leave's name has no single path on the war (seven places list a bid's fields by hand, so the name is lost on reload and two differently named leaves merge into one on approval) and that the "needs its name" refusal never reaches the member's commit gate.
Also: a rename on the Inputs page does not reach the war, a member clearing his own box is the owner's call, the person window crashes on a new kind from step 2, and "Other leave" beside the name is printed as "OTL" by the existing builders.
