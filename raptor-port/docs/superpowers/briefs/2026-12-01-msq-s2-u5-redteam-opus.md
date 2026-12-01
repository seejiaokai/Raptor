Opus 5.5 (claude-opus-5-5)

# U5 brief, revision 1 — red team (fresh, blind Opus)

Read on `claude/msq-s2-d3004-227` (HEAD 87b71011a; code as at 657ebbc24). Read: the brief whole; Build 1's plan §21.2 (U5 row, Step 0 block, the rounds after U1), §19.12, §19.1, §11 risks 34–37; the full rows D2641, D2643, D2647, D2650, D2652, D2654, D2625, D2311, D2730, D303, D322, D2992–D2995, D3004–D3007; `ui/userslist-model.ts`, `ui/usersfilter-model.ts` whole; `ui/UsersPanel.tsx` (PersonRow, ShortSub, shownOf, landWrites / useRingLanding / landFold / listedWithoutSearch, PageAt / ListAt / stillListed / onPeople, rowInView, openPlace, escRowAt / escBackAt, the page's state, toggle / pressArch / pressFold, the return); `ui/useraccess-model.ts`; `leavewar/sync.ts` postingPendingTag, postingHeldNote, foreignHome, storedPostings; `engine/roster.ts rosterOf`; `state/person-delete.ts effectiveToday`; `test-support/msq-world.ts` (withThird, pastMidnight); `state/demoseed.ts DEMO_149_PEOPLE`; `ui/postout.css` (the D3004/D3006 gap); OUTSTANDING `[MSQ-S2-U3-LEADS]`, `[MSQ-S2-U4-LEADS]`; the section page `body-s2.html` (Q5–Q7, groups 1, 5); the drawings j6-d-A-149, j6-d-A-fold, s2-06-d, s2-08-d, s2-13-d, s2-14-d, s2-23-d, s2-34-d-lands, s2-37-d.

Every "today" the brief states with a line number was checked and is right (listOf l.47–52, foldsOf l.65–70, foldIsOpen l.124–125, pageOrder l.141 `none()`, usersView l.180/l.205, ShortSub l.784–797, PersonRow l.990–1054, landWrites l.1390–1403, openPlace l.1945–1950, escRowAt/escBackAt l.1956–1999, the page's draw, postingPendingTag l.3086–3112, foreignHome l.3606, effectiveToday). The findings below are what is missing or wrong around them.

---

## 1. HIGH — Pass A removes the Plan holders from People, though decision 3 says they leave only in Pass B, with the block; Pass A cannot land alone

**The brief says.** Decision 3: "Plan holders leave People in Pass B, in one commit with the block … so no state is ever drawn with Hunter in neither or both." But §5 Pass A: "`usersView`: People's rows are the squadron's own alone (`own`)"; and §7 Pass A's tests: "People: Kestrel on 149 — no man of another squadron in People's rows (V31)".

**What is true.** The page draws People straight from the model: `UsersPanel` `view.groups.map(g => … g.rows.map(pid => row(pid)))` (the return), `groups: [{ unit, rows }]` in `usersView`. Pass A's model change is therefore a page change. After Pass A alone: Hunter is gone from 149's People with no block drawn (the block is Pass B); and while "Hun" is typed — R6 (Pass A) takes Hunter out of 142's fold, so 142 hides, while `nobody` (Pass A counts `others`) is false because the undrawn block holds a match — **the page under the top row is blank, with no "Nobody matches."**. Every U3/U4 page test that reads Hunter on 149's People goes red, and their re-points are written in Pass B.

**If built as written.** The orchestrator's commit after Pass A leaves the suite red and the app showing a blank page for a search; "each pass ending in a stop" is not a landable stop.

**Change.** Either (a) Pass A keeps `groups[0].rows` = `own ∪ planners` and adds the new lists only to `order` (outgoing / incoming / others / View only), with `nobody` and R6's fold-dedup switched on only in Pass B's commit; or (b) say plainly that Pass A and Pass B are one commit (built in two steps, committed once), and move the "People: no man of another squadron" test and every re-point into that one commit.

## 2. HIGH — the guard "does the screen still show his Plan" (PageAt / ListAt `people`, `listedNow`) goes dead once nobody of another squadron is on People; a Save from his home-fold copy can then give or overwrite access after an unseen change

**The brief says.** R8 and decision 4 move the open row's places to the block, "View only", Outgoing, Incoming; Pass 0 asks the builder to list "every reader of … `rowOnPeople` and `onPeople`, and what each does with a man who stands in the block"; Pass B re-points the Hunter-on-People tests "to the block". Nothing says what the `people` fact becomes.

**What is true.** `UsersPanel.tsx` PageAt / ListAt carry `people` (U3's fix round 1 — "held here as the one fact a Plan gives the page — he is on People — whichever of his two rows was pressed"); `listedNow` refuses a press when `onPeople(v, pid) !== rowOnPeople`; `stillListed` closes a put-away row when `seen.at.people !== onPeople(v, pid)`. The `place` test does NOT cover the copy under "▾ 142": "opened under his home's heading the row's place never moves, so the place alone let that copy's Save through" (the comment above `rowOnPeople`). Pinned today by `msq-s2-rejudge10.test.tsx` ("control: Hunter's row opened on People, his Plan taken unseen, Save — refused …", and the rejudge5 §33 control) and the fifth round's case (Save GAVE View to a man who held nothing). After R3, `onPeople` is false for every man of another squadron on every draw, so `people` is constant and both guards are void.

**If built as written.** Kestrel opens Hunter's copy under "▾ 142" and picks View (to lower his Plan); Saber ends the Plan unseen; Kestrel presses Save: `openPlace` still says "142", `people` false = false — not refused — and Save **gives** Hunter View of 149. The reverse (Plan given unseen, Kestrel's pick lowers it) likewise. A re-point "to the block" of the rejudge10 tests would test the block copy (which `place` does catch) and lose the home-fold case.

**Change.** Add to R8 / decision 4: the `people` fact becomes **where the block holds him — named, "View only", or not at all** (one value read from the model's `others`), held in PageAt and ListAt and compared in `listedNow` and `stillListed` exactly as `people` is today; a block man's home-fold copy and block copy both carry it. Add to §7 Pass B: the rejudge10 and rejudge5 §33 cases re-pointed **twice** — pressed in the block and pressed under "▾ 142" — for Plan taken, Plan lowered to View, Plan given and View given unseen, each refused with the Q13 note; and name them in Pass 0's list.

## 3. MEDIUM-HIGH — "shown once while searching" always meets Q4's case, and the brief leaves what the row does meanwhile undefined

**The brief says.** R6 is built in Pass A/B; "His open row while searching: Q4"; Q4 "Blocks: that one case of Pass B (its test written and skipped); the rest of 'shown once' is built."

**What is true.** R6 takes the block man out of his home fold's rows while a search is typed. `openPlace` (l.1945) then finds the place "142" no longer holds him and falls back (People, then a fold, else null) — so the moment R6 is built, a row opened under "▾ 142" and searched for is either carried into the block (Q4's recommended answer, built without his word) or held out of sight (Q4's other answer, also built without his word): there is no third, "skipped" behaviour. `heldPlace` keeps 142's fold open but `shows` hides it with no matching row, so the row disappears; whether `drawn` stays true depends on whether `rowInView` counts the block — which decides whether the row closes silently or holds.

**If built as written.** The builder must pick one of his two answers to make R6 work at all, and a skipped test hides which.

**Change.** State the interim: until Q4 is answered, the row stays held out of sight under its place, as a row his own search hides is today (Q4's other answer — today's look, nothing new he has not seen), with the test of it written as a pin named "— changes at his question Q4 (U5)"; and say how `rowInView` / `drawn` treat it (held, not closed). Or hold R6 itself until Q4 is answered.

## 4. MEDIUM — "View only" sits inside the block: holding, landing and E9h need two folds, the model's `held` holds one

**The brief says.** R8: "a Plan lowered to View moves it into 'View only' (held open there)"; R9: "'View only' opened for him if he is under it"; decision 4 gives each place one key; R7's fold rule — "the fold holding his open row is never folded by the search".

**What is true.** `pageOrder`'s `held` is a single key (`foldIsOpen(at, …) = at === held || …`, l.124–125); `landWrites` sets `tap` for one fold (`landFold` returns one unit). A row in "View only" is visible only if both "View only" **and** "From other squadrons" are open. The block is open by default but folds by his tap (D2650).

**If built as written.** Kestrel folds "▾ From other squadrons", then a bell line about Ranger lands (R9): "View only" is set open inside a folded block — nothing ringed in sight. Or Hunter's Plan is lowered under his open block row while Kestrel has the block folded: the row is "held open" in View only inside a closed heading — out of sight, and his press on the block heading is the only way back, which by E9h then drops it.

**Change.** In R7–R9: holding a row in "View only" holds the block too; a landing in "View only" opens both (both written to `tap`); E9h on the block heading closes a row held in "View only" (already said) — and a test each: block folded by tap + landing on a View-only man; block folded + Plan lowered under an open row.

## 5. MEDIUM — Q2's interim order (A to Z) departs from the approved drawing, and calls D322 "his standing rule, not a reading" for a group D322 never ruled on

**The brief says.** Q2: "Until answered: A to Z (D322 — his standing rule, not a reading), the difference from `s2-23` named at his look (D1424)."

**What is true.** D322 (27 Sep 26) is the one-door roster list: "lists every person on the roster, one row each, A to Z". Outgoing did not exist. D2730 (26 Nov 26, later): "Section 2 … is built as its page drew it, every screen"; the Step 0 block lists Outgoing and Incoming (`s2-23`, `j6-*`) as "seen … and so no longer owed"; `s2-23-d-outcomes` draws Raven 4 Jan, Shrike 11 Jan, Merlin 18 Jan — by date, not A to Z (Merlin, Raven, Shrike). D1424: a departure from an approved drawing is made "only on purpose, for a better design".

**If built as written.** U5 ships an order he approved the opposite of, by applying a 27 Sep ruling to a group it never covered (D90: the later ruling wins) — a reading stated as his rule.

**Change.** Interim = the drawn order (soonest date first, A to Z within a date), pinned "— held for his question Q2 (U5)"; reword Q2 as "the drawing lists them by date; every other list is A to Z — keep the drawing?", recommended keep; strike "his standing rule, not a reading".

## 6. MEDIUM-LOW — D3004/D3006's "one gap for the page's first line, whichever line it is" is not carried to the three new headings

**The brief says.** §2 lists D3004's CSS `.od-top + #accNoMatch`; nothing says what gap a heading has when it is the first line under the top row.

**What is true.** D3004's row: "One gap for the page's first line, whichever line it is"; D3006: 18px from the top row's foot to its box. `postout.css` sets 18 only for `#accWaitHead` and `#accNoMatch`. With U5, a search typed and nobody waiting makes "▾ From other squadrons" (or Outgoing, Incoming) the first line under the top row — exactly `s2-06`.

**If built as written.** The block's heading stands at the top row's own 12px on `s2-06`'s screen; the drawing check finds it, a fix round follows.

**Change.** R7: each of the three headings, where it follows the top row, stands at D3006's 18px (one rule, `.od-top + …`), measured on `s2-06-{d,p}` by the drawing check; and name whether "People · n" (first under the top row while searching today, at 12) is held to the same rule or left — a pointer, for the orchestrator.

## 7. LOW — Q7 is a standing rule, and a backlog question D994 says is not put unasked

**The brief says.** Q7 asks whether a pressed heading should stay under the finger; "Until answered: as every fold today."

**What is true.** `raptor-port/CLAUDE.md` §Standing UI rules: "A control the user TAPS REPEATEDLY must not move under them (owner, 2 Sep 26)"; the lead it comes from (`[MSQ-S2-U3-LEADS]` 1) is a backlog lead, and D994: the backlog's questions are not put until he says. U5 adds three foldable headings and a fold at the page's foot, where the 225px jump was measured.

**Change.** Treat it as his standing rule: either build it in U5 for the four new folds (and say so), or file it against `[MSQ-S2-U3-LEADS]` 1 for U6 / a job of its own — not a question on this page.

## 8. LOW — Q6 is settled by the page's one fold rule; holding it blocks Pass A for nothing

**The brief says.** Q6 asks whether a hand-folded Outgoing / Incoming / block opens on a match; "Blocks: Pass A's fold rule for these three only."

**What is true.** D2647's reading, ruled with it: "a match inside 'View only' or a folded squadron opens that fold for it … clearing the box puts everything back"; U4 applied the same two-layer rule to the Archived fold without a question (R3a, A5); decision 5 itself says "one fold rule … never a second rule". The brief's own recommendation is "one rule for every fold on the page".

**Change.** Strike Q6 (or move it to "Checked and not a question", citing D2647's reading and U4's R3a); build the one rule for the three.

## 9. LOW — V34 is not carried whole: Incoming's day is never tested; Pass 0 checks only the restored man, not the man added ahead

**The brief says.** V34 (Pass C): "past midnight on Raven's day — gone from Outgoing"; Pass 0: "whether a restored man with a post-in ahead is in `own`".

**What is true.** §19.12 V34: "on the day: gone from **both**". R4 says "an Incoming man whose day has come is simply People's" — untested. Step 0 Q5 fills Incoming from a restore **and** an add with a post-in ahead.

**Change.** V34 adds: Heron (post-in tomorrow) past midnight — gone from Incoming, still on People, its tag gone; Pass 0 also checks a man added through "+ Add a person" with a post-in ahead is in `own` and wears "posting in …".

## 10. LOW — `pastMidnight()` reaches only tomorrow; the brief's test dates cannot reach their day

**The brief says.** Pass A: Raven from 4 Jan, Shrike 11 Jan, Merlin 18 Jan, Harrier 20 Jul, Heron 14 Dec, then "past midnight on a posting's day (`pastMidnight()`)"; V34 "past midnight on Raven's day".

**What is true.** `msq-world.ts pastMidnight()` sets the clock to the next day 00:00:01 only; the world's today is mid-July (withThird: Mon 13 / Tue 14 Jul).

**Change.** The day-passing tests post their man from **tomorrow** (one each: no outcome, overseas, Delete, SANS, post-in); the far dates stay only for the order and face tests.

## 11. LOW — Q5's recommended look would put a second `#accNoMatch` on the page

**The brief says.** Q5 recommended: under an emptied heading, "the page's own 'Nobody matches.'"; §4: "'Nobody matches.' today's (`#accNoMatch`) — under a heading only on Q5's answer".

**What is true.** `#accNoMatch` is an id, used today twice in mutually exclusive branches (page-level and People's own — "so there is never a second"); D3004's CSS `.od-top + #accNoMatch` and many tests select it. A tick emptying People and Outgoing together draws two.

**Change.** If Q5 is answered yes, the heading's line takes its own id (or a class), the page's `#accNoMatch` left as it is; say so in §4.

## 12. LOW — Q5's worked example is wrong for the cast it uses

**The brief says.** Q5: "Kestrel ticks 'Pilots'; the three men posting out are all WSOs" — the three of Q2: Raven, Shrike, Merlin.

**What is true.** `DEMO_149_PEOPLE`: Merlin is FCP (a pilot); Raven and Shrike RCP. D2140: what is put to him is checked, "no fact stated unchecked".

**Change.** Use Raven and Shrike only (two WSOs), or tick "WSOs" with Merlin and Harrier posting out.

## 13. LOW — the questions' numbers Q1–Q7 collide with D2730's Q1–Q13, which the brief cites on every page

**The brief says.** "held for his question Q5 (U5)" beside "D2730 Q5", "Q6", "Q7" in the same paragraphs (R4, R6, R8, §1).

**What is true.** D2920: every question shows its number, and the chat names it by that number; the one questions page has its own running numbers (Step 0: chat 200 took 10–12, then 13–15 …).

**Change.** Take the one questions page's next free numbers (or letters) for the seven, and use them in the test names.

## 14. LOW — the drawing check against `j6-*` will report the Transfer step's pieces as differences

**The brief says.** Decision 8 checks `j6-d-A-149`, `j6-p-149`, `j6-d-A-142`, `j6-p-142`, `j6-d-A-fold`, `j6-p-fold`; "The left column's jumps in these pictures are U6's: not checked."

**What is true.** `j6-d-A-149` also draws Cinch (142) in Incoming with a grey number, Raven's tag "· to 150" and Osprey with an ADMIN badge — none buildable now (Transfer step, §6) or true of the world (Osprey a member).

**Change.** Name those exclusions beside the jumps' (or check the groups' look against `s2-23` and `s2-13/14` only, `j6` for the order and the heading look).

## 15. LOW — a man in People and Incoming while searching is not stated

**The brief says.** R6: "A man of the squadron's own leaving stands in People **and** in Outgoing (Q7)."

**What is true.** D2730 Q7 is about a leaving man (Outgoing). Incoming is covered by D2647's own ruled reading, "a man in two groups shows in both" — N13 d replaced it only for the View / Plan pair.

**Change.** R6 adds "an Incoming man likewise in People and Incoming (D2647's reading)", and a Pass C test ("Her" — Heron in both).

---

Checked and found sound (no finding): the block's members and the security reader's brief (callsign-only matching through `listOf(…, false)`; every block man holds a grant, so the Role ticks reveal nothing new about a sign-in — U4 lead 6 stays a fold matter); "shown once" and the counts whole; the Outgoing face from `s2-23`; "From other squadrons" always on the page (N13 e); "View only" folded by default (N3 c); the posting tag's precedence and "posted out …" / a held posting not in Outgoing; D3005/D3007's tick rule — `listedWithoutSearch` reads every list a block man stands in, his home fold included, so `ticksHide` is unchanged by the block; KR not built; V32 whole carried.
