# The notes' trim of 28 Dec 26 (chat 618): the eleven readers' reports, whole

Each a fresh Opus, one part each, nobody reading another's. Line numbers are those of `HANDOFF.md` and `OUTSTANDING.md` at `c3ad677f02`. What was done with them: `2026-12-28-notes-trim-618.md`. Models' claims: only what that page says was checked was checked again.

## handoff-1

**Part: handoff-1 (blocks to be archived). Report by the lean helper, chat 618.**

I read every line of the part, lines 1 to 719, which are lines 23 to 758 of the real file. I skipped none. The part stops in the middle of the last block (chat 266's line, F37), so its tail is in another part. I changed no file. I checked with grep, sed, git log and git fetch only.

#### LEFTOVERS (5)

**1. Line 173: the two-weekly scorecard is overdue.**
- **Words:** "Scorecard 2 … the next is due 26 Dec 26".
- **Still open:** there is no scorecard 3 on any branch (`git log --all -- '*scorecard-3*'` is empty; `raptor-port/docs/superpowers/plans/` holds only 1 and 2). Today is 28 Dec.
- **Searched:**
  - `OUTSTANDING.md` has only [REVIEW-LAYERS] (about line 3063), which still says "the next is due 14 Nov 26".
  - The due date stands only at the foot of `plans/2026-12-19-scorecard-2.md` (line 24), which adds "Nothing prompts for it, which is how three were missed."
  - The duty itself is in `how-we-work-when-needed.md:246` (D1409).
- **File in [REVIEW-LAYERS]:** "Scorecard 3 was due 26 Dec 26 and is not made: `node raptor-port/scripts/scorecard.mjs --end 2026-12-26 --list`, each figure beside scorecard 2's (`raptor-port/docs/superpowers/plans/2026-12-19-scorecard-2.md`). Then one every two weeks (D1409). The 'next is due 14 Nov' above is spent."

**2. Line 55: what the design for boxes left open at an Undo must still take.**
- **Words:** "its `restoresSince` must give each step's values before AND after (`redesign 5`, what it refuses), with Astra's two tests in `D:/raptor-work/515/reads/tests3/`".
- **Still open:** `restoresSince` is not in `raptor-port/src`. `plans/2026-12-22-undo-boxes-design.md` line 13 still gives only "direction, changes and `detail`".
- **Searched:**
  - The need is written in `plans/2026-12-22-msq-faults-486-fix-design-5.md` line 45, but no backlog item points there.
  - The two tests, "two undos and redo" and "drag is not undo", exist only on D: (`proof.test.tsx`, lines 37 and 45). Fix design 5 only names them, as "Not now". **This is an only copy of something still needed.**
  - The other half of line 55 (take D4451 and D4452 first) is already in [INPUT-SEVEN-ANSWERS].
- **File in [UNDO-BOXES-FOLLOW]:** "Before building, the design must also change its §1 and §2: `restoresSince` hands back, for every record each step wrote, its value before and after, and the input window follows those, not the mark alone (`raptor-port/docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-5.md`, '`restoresSince(mark)`, for the next job'). Its two tests, 'two undos and redo' and 'drag is not undo', are only in `D:/raptor-work/515/reads/tests3/proof.test.tsx`: keep that folder, or copy the file into the project."

**3. Line 149: a question never put to him.**
- **Words:** "Open for him, not asked: no admin's bell line for a member's late input (chat 452)".
- **Still open:** `notifications-register.md` has no such line, built or proposed. Its input lines, B1 to B11, go to the input's people or its filer. I read the register, not the whole sending code.
- **Searched:** the only trace is one table cell in `raptor-port/docs/handpass/2026-12-16-lookback-fable-441.md:205` ("Reading for him … no ruling asks for one"). Nothing in `OUTSTANDING.md` or its archive.
- **File in [NOTIFY-REGISTER]:** "For him, never asked: a member files an input late on a published day. The day shows LATE and the four names clear, but no admin's bell says so. Should the squadron's admins get a bell line? (Seen in the walk of 16 Dec 26, `raptor-port/docs/handpass/2026-12-16-lookback-fable-441.md`, A22.)"
- No recommendation is on file. His D1208 struck the admins' line for new leave requests as flooding, so weigh that before asking.

**4. Lines 57 and 60: tests that now expect the opposite, to be told to him.**
- **Words:** "To say in the closing report: tests turned round …".
- **Still open:** I found no record that he was told. I could not see the chats themselves, so **not proven either way**. The duty stands (D4503, `how-we-work.md:166`).
- **Searched:** `OUTSTANDING.md`, `raptor-port/docs/handpass/2026-12-27-msq-full-check.md`, and `D:/raptor-work/603`, `614` and `617`. `614/cloud.md:78` shows a later, separate set of 14 being put to him on 27 Dec. These are not that set.
- **More of the same:** the handoff's real lines 1100, 1101 and 1106 (chats 550 and 530) hold more, in another part. Join the lists.
- **Do:** ask chat 617, or read its closing report. If he was not told, file in [MSQ-LATER-LIST]: "Tell him in plain words the tests that now expect the opposite, each with his decision (D4503). From the faults branch:
  - one by his 3C (`msq-oil-list-announces-now`)
  - two by D4442 (`oil-list-picks`, `msq-oil-list-follows-holiday`)
  - six by D4359 (five in `msq-input-window-people`, one in `msq-guard-discard-undo-inplace`)
  - those of D4356 and D4357 (`groupeditor`, `batch2`, `windowreads`, `msq-oil-day-travels`)
  - four by D3164 in `posting-already-sans`, since changed again by D4439
  - one by D4419 (`msq-input-hidden-parts`)."

**5. Lines 130 and 140: two small promises, half filed.**
- **(a) Reminder (line 140):** "Remind him about 4 Jan 27 that the doubled usage ends (D4365)".
  - It stands in D4365's full row (its reading 6) and in `how-we-work-when-needed.md:212` (recheck the cost). The backlog has only "a look at the Claude cost after 4 Jan 27" in [MODEL-MIX-SCORE].
  - **Add there:** "On 4 Jan 27 also remind him the doubled usage has ended, and ask whether walks go back to Sonnet (D4365); the date ends nothing by itself."
- **(b) iPhone check (line 130):** "Not checked on a real iPhone: the two-finger pinch and the double tap on a ✕."
  - It stands only in `raptor-port/docs/handpass/2026-12-23-quals-pinned-x.md:66` ("His look"). He has said "merge live" to that job since, so it is very low.
  - **If kept, add to [QUALS-EDIT-SMALL-FINDS]:** "Not tried on a real iPhone: a double tap on a pinned heading's ✕, and the two-finger pinch."

#### Homes that must not leave with the trim
These facts from my part live only in an item another reader may call finished:
- **[USERS-SWITCH-CLEARS-FILTER]** (the census lists it as finished), its last paragraph, about lines 1602 to 1606:
  - the new-input form's calendar opening on July 2026 (to check)
  - View-only Sched showing Edit Schedule's lit pucks (to check)
  - Quals' and Logic's edit mode carried over a change nobody pressed
- **[MSQ-S3-BELL]:**
  - the starting colours so that no two look alike (D3323). `state/sqncolour.ts` still has three drawn colours, the rest stepped.
  - a one-squadron bell's home number (D3326; the census says not built, I did not check)
  - the keys going to the page after a slide is dropped
  - the phone's squadron list staying open after a tap at the foot
  - the iPhone looks at the Display sliders

#### Looked open, but settled
- 25–28 (the "N new" plan): plan §9 and §11, [DRAFT-COUNT-HANDOVER], [DB-STEP].
- 32 (D4438's small-redraw sentence): taken out, in D4438's row and the page's line 71.
- 34 (checker count on 8 Jan, late reads): [ASK-GATE].
- 35 (all limits): D4623 is on this branch.
- 41 (`D:/r500-design`, `D:/r517-d2`): [COPY-CLEANUP-STEPS]. Both folders are still there, and their condition (pull request 1021 live) is now met.
- 49, 51, 55 (input window finds, races, seven answers, undo boxes): their items stand.
- 53, 129 (SANS withdrawn, nothing lit): built, `outcomewords.ts outcomeOffered`, D4439, with its tests.
- 54 (D4455 reading) and 149 (D4251, D4252, D4254 readings): each marked READING, OPEN in its full row.
- 55 (chat 488's (e), (f), (g)): join steps, not faults. They stand in real line 1115, another part's to judge.
- 56 (`oilWords`): built, `changelines.ts:112–123`. Both named tests are on the branch.
- 61 (slow rulings step): [DOCSIZE-LONG-BRANCH]. Limit raises around a merge: `gates-and-deploy.md:432`.
- 73, 75 (moving the rest, Astra's later reads): [HOW-WE-WORK-MOVE-REST], [ASTRA-LATE-READS].
- 74 (which cloud set-up): the cloud walks how-to, step 2, now has the chat ask which account's set-up it is.
- 81, 84 (guard gaps, the race): [PC-DOOR-GUARD-GAPS].
- 85 (copies of typed commands): the three I looked for under `555` are gone, and nothing showed for `568/fable3/diff-*`.
- 88 (the test red only on his PC): in the PC places step 4 briefs.
- 89 (the pattern trap): a comment in `pc-door.mjs` above `launches`.
- 108 (words for his personal file): D4551 was replaced by D4597, and his personal instructions file no longer speaks of a Fable redesign.
- 109 (slips with no note): [INTIME-WALK-SMALL-FINDS] 14. The unsteady test: its 7.
- 117 (held copies): `file-map.md:2083`, [DOCS-GUARD-LEFTOVERS].
- 118–120 (all named items): present, or archived as done.
- 128 (cyan line in the colour table): [LW-NIGHT1223-OLDER] 11.
- 139 (scoring five walks, WAIT line's hint): D4424, [CLOUD-WALKS-2].
- 147 (six builds, R6-3): [UNDO-REFRESH-ANSWERS], [C389-MSQ-FAULTS].
- 150, 185 (Q3 and Q4): answered, D4242 and D4243.
- 157–165 (test guard): dropped, archived. The lasting rule is D4503.
- 169 (office computer figures): [APP-SPEED].
- 172 (one Escape closes only the top one): `msq-escape-over-lw.test.tsx` holds it for the Tracker's question over the bell and a window. [HELD-KEY-MOVES] (4) may be cured by the same work; not checked further. The squadron list over the bell was not checked.
- 181, 205, 218 (look-back fixes): [ASTRA-LOOK-BACK-FAULTS], [C389-MSQ-FAULTS].
- 192–196 (three branches): all in, archived.
- 216 (runner stays): D4140, [REPO-PRIVATE]. 216–217 (split tests): [TEST-DIET].
- 219 (seven walks): `briefs/2026-12-23-look-back-walks-prompt.md`, in the project.
- 240 (week change keeps typed words; new person asked): D3604, D3349.
- 284 (D3321's older rulings): replaced or narrowed. 288 ("Blocked:" over "Admin"): seen at a refused pick, and picks are no longer refused (D2825).
- 309 (Q1, R1, R2): Q1 is D3602; R1 and R2 are as-built readings in the item.
- 353 (joining, later bell steps): built and live.
- 381–383 (two squadrons on one slot): `msq-s3-slot-clash.test.ts`, [MSQ-S3-BELL].
- 391–457 (26 parked questions):
  - bell, sign-in, test switch: D3326 to D3331, D3359, D3360, D3363
  - Tracker press questions: [MSQ-NIGHT-153-OPEN]
  - desktop Show row: [BELL-SHOW-ROW-HIDES]
  - number of a new squadron: [NEW-SQN-NUMBER-TEXT]
  - about thirty small points: the five "-LEADS" items (U2L, U3, U4, U5, D2826)
- 461, 473, 486 (picker clears filters, reading R-A, three points): built or answered, D3293, D3292, D3314.
- 550–556, 577–630 (re-walk, reads, five answers): done, D3286 to D3291.
- 618 (chat-title line): D3351, [RULES-PAGES-TIGHTEN].

#### Rulings I looked up myself
D1208 (in the register), D2825 (in the backlog), D3314, D3321, D3363, D3602, D4140, D4241 to D4243, D4251, D4252, D4254, D4365, D4438, D4455, D4503, D4551.

#### Checked, and only assumed
- **Checked by me:** each item name exists where I say; the code lines named; no scorecard 3 on any branch; the D: files named.
- **Assumed:** the items' own words that a thing is "built" where I name no code line. I pressed nothing on screen and ran no test.

FIND 1 | NOT THE APP | the two-weekly scorecard, due 26 Dec 26 and not made; [REVIEW-LAYERS] in `OUTSTANDING.md` still says 14 Nov
FIND 2 | NOT THE APP | `raptor-port/docs/superpowers/plans/2026-12-22-undo-boxes-design.md` lacks the before-and-after values; two needed tests stand only in `D:/raptor-work/515/reads/tests3/proof.test.tsx`
FIND 3 | NOT THE APP | `HANDOFF.md` lines 57 and 60, the tests turned round on the faults branch: no record found that he was told
HIS TO DECIDE: should the squadron's admins get a bell line when a member files an input late on a published day? Never asked; today there is only the LATE mark and the cleared names.

## handoff-2

REPORT: handoff-2 (HANDOFF.md lines 759 to 1012)

Result: 4 leftovers. Three are small, one is a check still owed. Everything else in the part is settled or filed.

#### LEFTOVERS

**1. Line 1010 region of S2's own promise: four "Plan of 149 ended" cases never pressed (line 948, step (d); also line 983)**
- **Words:** "the walk folds into the batch's FULL check (D485)".
- **What was owed:** `raptor-port/docs/handpass/2026-11-30-msq-s2-u2l.md` §7 lists cases (a) to (h). Its §18 says "Walk: NOT DONE here".
- **What was pressed:** the full check of 27 Dec pressed the archived line (a) and the overseas line run at once (first half of b). See `D:/raptor-work/614/walks/W7/.../report.md`, scenarios 9 and 39.
- **What I found no press of:**
  - the second half of (b): SANS changed to Overseas Sqn on the same date
  - (c): the line with no name after a midnight posting. Scenario 26 ran a midnight posting, but of Osprey, not of a man holding Plan of 149.
  - (d): "deleted"
  - (e): "made a master admin". W7 did make Hunter a master admin, but no report shows Kestrel's line.
  - (g): the Undo after the line was read
  - (h): two men posted out in one midnight run (D2990)
- **Proof limits:** I searched all twelve walk reports and step logs, the text files in the 614-s* folders, `614/astra`, `614/host` and 617, and the evidence sheets of 5, 11, 20 and 26 Dec. That is a text search. I opened no pictures, so one could still show a case.
- **Not a known fault:** `src/state/msq-s2-u2l-lines.test.ts` and `msq-s2-u2l-tap.test.tsx` exist, and the last read of four was clean. I did not match each case to a test.
- **Searched:** OUTSTANDING.md, walk-ledger.md, the 27 Dec sheet, for "U2L" and "D2990". Filed nowhere as owed.
- **File in [MSQ-S2-U2L-LEADS], as 5:** "Its walk was left to the one full check, which pressed only 'archived' and 'posted out overseas' run at once. No press found of: SANS changed to Overseas Sqn the same day; the midnight run's line with no name; 'deleted'; 'made a master admin'; the Undo after it was read; two men posted out in one midnight run (D2990). The cases are §7 of `raptor-port/docs/handpass/2026-11-30-msq-s2-u2l.md`; press them with the bell's next job."

**2. Lines 952 and 958: a note names a button that reads otherwise**
- **Words:** "W1 (D2962's 'press Add person again' while the button reads 'Add person and sign-in')".
- **Still true:** `src/ui/useraccess-model.ts:89` has the note. `src/ui/UsersPanel.tsx:3177` has the button, whose words change once a sign-in is typed.
- **Searched:** OUTSTANDING.md, the People & accounts page, ui-contracts.md. It stands only in the evidence sheet ("for his look, as before") and in Fable's report. I found no answer from him.
- **File in [MSQ-S2-D2826-LEADS], as 8:** "With a sign-in typed, D2962's note says 'press Add person again' but the button reads 'Add person and sign-in'. Fable's words for him: 'It is a new day, so Post in now shows today. Check it, then press Add person and sign-in again.' Seen only in the second after midnight, before the page redraws. His to decide; words only."

**3. Line 950 (again at 957): the note beside the Refresh card**
- **Words:** "will show at the same moment as D2826's note — keep the note readable beside it".
- **Still open:** no "Your access has changed" in `src`, so the card is not built. [UNDO-REFRESH-ANSWERS] says D4250, D4251 and D4253 are to build.
- **Searched:** that item, [MSQ-PICK-GUARD], people-accounts.md, plans, briefs, mock. The item holds the note's new words and D2960's question, but not that both show at once. Only HANDOFF.md and the D2826 sheet (flag C) say it.
- **File in [UNDO-REFRESH-ANSWERS], point 4:** "At his own move the Refresh card, which shades the whole app, shows at the same moment as the note that a half-typed 'Add a person' was closed. Draw and walk both together: the note must stay readable. Not reachable until a man can be moved."

**4. Line 872: two readings of the builder's, never recorded**
- **Words:** "a jump pressed from another Admin page wins over scrolling to an open row … (F64, D3169 over D3098); the 'Users' entry keeps a typed search".
- **Still as built (first one):** `src/ui/msq-s2-u6c-cards.test.tsx:359` holds it. The People & accounts page (line 129) says without exception that a cleared search scrolls to an open row.
- **Second one:** it rests on the 4 Dec evidence sheet ("SHOW HIM, F67"). I did not check it in the code.
- **Searched:** OUTSTANDING.md, both rulings folders, ui-contracts.md, and `ask-gate near`. No ruling, and neither is marked as open.
- **File in [MSQ-S2-U6-CARDS] or [MSQ-S2-U6-LEADS]:** "Two builder's readings told to him on 5 Dec, never answered: a jump pressed on another Admin page goes to its group and not to a row left open with typing (D3169 over D3098), the row staying open; and pressing 'Users' itself keeps a typed search."
- The third reading on that line (a man posted out as SANS still counts) is filed: [MSQ-S2-U6-LEADS] 7(c).

#### A CAUTION FOR THE ITEMS' MOVE
- **[ASKCARD-TAP-OUTSIDE], if archived:** what only his iPhone can show, two fingers and a swipe with a card up, stands only in `raptor-port/docs/handpass/2026-12-05-msq-s2-u6d.md` §13.
- **Stale words in OUTSTANDING.md:**
  - Line 327: "his look on the reading R2 still to come". Answered by D3289.
  - Line 325 lists [MSQ-S2-FILTER-CLIPPED] as "fix first". It was fixed and archived 1 Dec.
  - Line 330: "the browser tests unrun". They were run (its own point 1).

#### LOOKED OPEN, BUT SETTLED
**Question cards**
- 759, 760, 762, 847, R1, F37, second finger, A38i: D3286, D3287, D3288, D3292, D3314.
- 765 to 768, evidence sheet and tidiness notes: sheet exists; notes filed in [ASKCARD-TAP-OUTSIDE].
- 813 to 828, faults O-A, O-C, Astra 3: the reshape; `askcard-reshape*.test.tsx`; the sheet's §14.
- 829 to 843, the never-walked cases: `gaps-cards.mjs` run whole on `212d2c777`.
- 870, card 89 (his finger on the Delete card): a press off the card now presses nothing (D3225, D3286). The card's own words over SANS were pressed in the iPhone browser's engine, nothing picked.

**Admin → Users**
- 848, R2: D3289.
- 875, D3305 and D3225: built.
- 885, the U6 cards and the posting guard: built, checked.
- 896, cards 75 to 83: D3164, D3166 to D3170, D3222.
- 899, D3101's two readings: D3167, D3168.
- 909, cards 62 to 69: D3097 to D3104, built.
- 917, cards 56 to 61: D3081 to D3086, built. The clipped Filter panel: fixed, archived.
- 922, Q1 and Q2: D3004 to D3007. The other looks there: Hunter's place ended with U5; the rest are written as built in ui-contracts.md or the U4 sheet §15.
- 926, the long-name fault: `e2e/cslong-users-fit.spec.ts`.
- 931, "R9 has no new test": covered by `msq-s2-rejudge8.test.tsx:398`.
- 940, U3's looks: [MSQ-S2-U3-LEADS] 9 and 11.
- 940, U2L's readings: D2808's row, marked READING, OPEN.

**Add a person**
- 948, the four U2L faults: three fixed or ruled (D2990); the fourth in [BELL-WORDS-CLEAR].
- 949, 952, leads 6 and 7: filed there.
- 952, D2826 against D2243: the sheet's flag E, both narrowed by D4251.
- 963, D2961's reading with no callsign: marked READING, OPEN in its row.

**Who gives Plan and makes admins**
- 970, 979, question 2: D2952, [SIGNIN-ADMIN-TOLD].
- 969, 981, roads needing typed code: [DB-SECURITY-ROLES], [GATE-APP-ACTOR-DOORS]; briefs 12 and 13 are kept.
- 983, 1011, U2's own walk: the 27 Dec walk plan orders it (its line 528). I read the order, not its result.
- 998, the SANS live check: done, line 969.
- 1000, a move line refused, then a Delete the same day: stated in `leavewar/sync.ts` above `MV_REFUSED`. No man can be moved today.
- 1001, the last road: D2911.
- 1002, clashing numbers: renumbered.
- 1006, a queued move line on an offline device: D2908's full row.
- 1007: [U2-UNDO-SIGNIN-WORDS].

**Records**
- 892, clash marks in the rulings files: none now.
- 917, the self-starting night: archived, home in how-we-work-when-needed.md.
- 931, tightening the rulings pages: closed; its remains are filed.
- 951, [ROW-STALE-PICK-UNDER-RAISE]: filed.
- 969, 996, only-copy folders: the one side-notes folder I checked is gone, and so are D:/wt, D:/rr and D:/cx. Filed items still point to proofs in side notes (for example [LW-UNDO-POSTOUT-MASTER-WORDS]); I did not check those.

#### WHAT I READ
Every line of the part, 759 to 1012. None skipped. I spot-checked ten commits named in it: all are in this branch. I changed no file. I ran no build, test or browser. One of my own searches ran too long; I stopped it and ran it again narrower.

Rulings I looked up myself: D2806, D2808, D2908, D2911, D2961, D2962, D2990, D3098, D3101, D3167, D3168, D3169, D3222, D3225, D3286, D3289, D3305, D3314, D3319, D4250, D4251.

FIND 1 | NOT THE APP | the walk owed in `raptor-port/docs/handpass/2026-11-30-msq-s2-u2l.md` §7, not found in the 27 Dec full check
FIND 2 | NO PRESSES KNOWN | "Add person and sign-in" pressed in the second after midnight, before the page redraws; read in the code only
FIND 3 | NOT TODAY man-moved | D4251: ruled, not built
FIND 4 | NOT THE APP | OUTSTANDING.md lines 325, 327 and 330, stale words
HIS TO DECIDE: with a sign-in typed, should the new-day note name the button as it then reads, "Add person and sign-in"?
HIS TO DECIDE: a jump pressed on another Admin page goes to its group, not to a row left open with typing. Told to him 5 Dec, never answered.

## handoff-3

### Report on handoff-3: lines 1013 to 1022 (a tail), 1023 to 1029, 1039 to 1126

I read all 104 lines of the part, skipped none. I changed nothing and only searched and read. Nothing was pressed in the app and no test was run. I did open a few files under `D:/raptor-work/` that these lines name.

#### LEFTOVERS (still open, or needed, and not properly filed)

**L1. Lines 1103 and 1104: Refuse drops files past 20. Now live.**
- Words: "the put-back in `sync.ts` that drops files past 20"; "MUST NOT GO LIVE YET: the put-back in `leavewar/sync.ts` … still drops files past 20".
- Still open: `raptor-port/src/leavewar/sync.ts:1063` still has `rowDocIds(row).slice(0, MAX_REQ_DOCS)`. The one-day window reaches it through `state/store.ts:4373` and `:4772`, and I saw no check before it. Only the drag window stops first (`ui/wordskeeper.ts:175`; `bothhalves.test.ts:174`, whose comment says "its build is another branch's").
- Not new with this build: the line was on `main` before it (`99ffad7742`).
- Ruled by D4338, whose row says "Today a tap's Refuse still drops the files past 20 without a word: to be built".
- Searched: "past 20", "20 files", "21 files", "25 files", "D4338", "MAX_REQ_DOCS" in both backlog files, the full check and the census. It is there only as half a phrase deep inside [DOC-ONE-BUTTON] ("files past 20 are cut silently at a put-back"). The full check and [MSQ-LATER-LIST] do not name it.
- File in [MSQ-LATER-LIST], beside D1 and D2, because it loses what a person attached:
  > "An approved leave holding more than 20 files (added on the Inputs page) loses every file past the 20th, with no word, when an admin presses Refuse, or sends it back to pending, from the one-day window. His D4338: every file stays. Where: `leavewar/sync.ts` `doorDecideApproved`, the `slice(0, MAX_REQ_DOCS)`; older than the multi-squadron build; read, not pressed. The drag window's stop for this case, and the 'today' test in `bothhalves.test.ts`, turn with it; chat 530's own cases for it were kept out of the suite."

**L2. Line 1049: a built branch the backlog calls unbuilt.**
- Words: "BUILT, WAITING UNTIL AFTER THIS BUILD IS LIVE: `claude/lw-foot-bars-603` (`2a67c3de75`…)".
- Still open: that commit is on origin and not in HEAD (`git log HEAD..origin/claude/lw-foot-bars-603` gives one commit). The backlog says "not built" at [LW-SLIMBAR-HIDES-MOVE] and "To be built with…" at [LW-SILENT-DROPS]. Searched "lw-foot-bars", "foot bars", "Move bar", "D4621", "D4622": the branch is named nowhere outside HANDOFF.
- File in [LW-SLIMBAR-HIDES-MOVE], with a pointer in [LW-SILENT-DROPS]:
  > "BUILT 27 Dec 26 on `claude/lw-foot-bars-603` (`2a67c3de75`, pushed, no pull request): the Move bar beside or above 'Back to Approvals' (D4621), and Done on 'Edit presets' adding what was typed (D4622). Its tests are `e2e/movebar-leavewar.spec.ts` and `eventsheet-done-adds.test.tsx`. Owed: `main` in, its walk, one Astra code read, the evidence sheet, his look, its own 'merge live'."

**L3. Line 1060: a page of four questions, unanswered.**
- Words: "Put to him later, not now: 'Who takes over?' ([LAST-ADMIN-GUARD]), four questions, recommended 1A, 2B, 3A, 4A: https://claude.ai/artifact/Vk9zjo7RqiA8Jm57CA2oGU".
- Still open: the only other record is `briefs/2026-12-26-undo-students-takeover-answers.md:46`, "Four questions, not answered yet". The item [LAST-ADMIN-GUARD] names neither the page nor that file. Searched "Who takes over", "Vk9zjo".
- File in [LAST-ADMIN-GUARD]:
  > "Drawn 26 Dec 26 (chat 599), not answered: four questions with pictures, https://claude.ai/artifact/Vk9zjo7RqiA8Jm57CA2oGU, recommended 1A, 2B, 3A, 4A. Put to him when this job is taken up. A cleared page needs the page check again first."

**L4. Lines 1114, 1119, 1120: a man on a day he is not with us.**
- Words: "the SANS cards and 'N SANS offering' on a day a man is not with us; a man dragged or typed onto such a day (the plan §7). To file when the build closes: the plan's host decisions 2, 10 and 13."
- Still open:
  - The crew lists and sign-off boxes now go by the day he joins (`crew-with-us.test.ts`).
  - The SANS count does not: `src/ui/html.ts`, `sansOffering`, asks the roster and "archived" only, never `withUsOn`.
  - I found no check in the drag, typing or save code for a man planned before he joins or after he leaves. That was by search, not proved.
- Searched "SANS offering", "SANS cards", "not joined", "post-in", "typed name", "Lark". [FABLE-READ-FAULTS] (r) lists only "Not checked: … the SANS availability panel".
- File in [FABLE-READ-FAULTS] (r):
  > "Crew lists and sign-off boxes are done and live (D4280, D4281). Left: the SANS cards, 'N SANS offering' and the SANS calendar's counts on a day he is not with us, both before he joins and after he leaves. A question for him, never put (`plans/2026-12-20-msq-faults-486-plan.md` §7): a man joining Friday, dragged or typed onto Thursday. A, he lands, as today, and nothing says so; B, the app refuses, its words drawn first (recommended)."
- Decision 10 (a man who leaves and comes back around a SANS posting) needs a moved man, so it can go in one clause with the Transfer step. Decision 13 is settled, see below.

**L5. Lines 1106, 1079 (e), 1126: rule pages that now say untrue things.**
- Words: "Rulings pages: the round's lines still say 'Not built'; put right together once the round is read".
- Still open: 35 lines in `.claude/rules/decisions/*.md` match both round 15 (or [LW-UNDO-LANDING-GAPS]) and "not built" or "not live". Most are in `leave-war.md`, with some in `people-accounts.md`, `scheduler.md` and `design.md`.
- Checked against code and tests, these are built: D4006, D4091 (month chip), D4093, D4096, D4273, D4512, D4514, D4417, D4436. `ui-contracts.md:1434` also says "built on round 15's branch, not live". Some of the 35 are still truly unbuilt (D4410, D4480), so each needs a look.
- Searched "still say", "not built" in the backlog: [SPENT-LINES-CLEANUP] covers older lines and does not name these.
- File in [SPENT-LINES-CLEANUP], or a new item [MSQ-LIVE-RULE-LINES]:
  > "Since the multi-squadron build went live on 28 Dec 26, about 35 rule lines, and `ui-contracts.md` line 1434, still say 'not built' or 'built on round 15's branch, not live' of what is live. Each is held against the code and corrected. They describe the app wrongly, so they go first."

**L6. Lines 1072, 1084, 1098: tests turned round with no ruling, gone live, not asked.**
- Words: "a page picked in ☰ gives the keys back to ☰, with no ruling naming it, so D4503 wants his yes"; "'a man taken out of a leave' … now no button … no ruling of his names it"; "whether an OIL Yes changed from a full to a half day clears the sign-offs (as built, no; D4303)".
- Still open: all three stand so in the code (`drawer-keys.test.tsx`; `history-readers.test.ts:193`; `oilsign.test.tsx`, "the same Yes saved again leaves the names"). D4503 says to ask before going live. His look page of 27 Dec does not mention them.
- Searched the backlog, the evidence sheets, chat 614's look page and the state notes of chats 599, 603 and 614.
- File as a new item [TURNED-TESTS-ASK]:
  > "Three existing tests now expect the opposite of before with no ruling naming it, live since 28 Dec 26. Ask his yes, recommended as built for each: (1) a page picked in the ☰ menu gives the keyboard back to ☰ (before: not); (2) in 'Changes', the line of a man taken out of a shared leave opens nothing (before: it led to the leave); (3) an OIL Yes that stays Yes but is saved at another amount leaves the sign-off names (D2869 says a changed answer clears them; the example he was given was No to Yes)."

**L7. Line 1112: the walk list's questions for him.**
- Words: "Questions for him, for his next round, with pictures: the list's Part D (a), 25 of them".
- Still open in part: the list is `briefs/2026-12-20-lw-round15-the-walk.md`, Part D (a). No backlog item points to it.
- Answered or filed since: 1 (D4332), 3 ([LW-DRAG-WINDOW-LEFTOVERS] 4), 5 ([R15-LAST-WALKS-FINDS]), 6 (D4331), 16 and 17 (D4115), 24 (D4419).
- I found no home for 2, 4, 7 to 15, 18 to 23 and 25. Some may have been overtaken; I did not trace each.
- File in [LW-DRAG-LISTS-LEAVE], since those windows are drawn again there:
  > "Before the new windows are drawn: `briefs/2026-12-20-lw-round15-the-walk.md`, Part D (a), holds small readings never put to him, nearly all recommended as built. Hold each against today's rulings first (1, 3, 5, 6, 16, 17 and 24 are done), and put only what is left. Examples: Move then Cancel keeps the typed words; both halves moved together make one 'Changes' line."

**L8. Lines 1104, 1105, 1125: guide work half filed (low).**
- Words: "one changed line of `design-practices.md` owes its reads"; "the lessons, plan of 20 Dec §9".
- [SIDE-COPY-GUIDES] says only "the lessons of round 15" and does not say where they are. Lesson 63 of the bug-check order covers the plan's kinds 1 and 2. I found no lesson for kinds 3 to 7. The owed design-guide reads are filed nowhere.
- File in [SIDE-COPY-GUIDES]:
  > "The lessons are in `plans/2026-12-20-lw-round15-after-the-reads-plan.md` §9; kinds 1 and 2 are written (lesson 63), kinds 3 to 7 not. In the same two reads: the lesson of 23 Dec 26 in `design-practices.md` that an asking button keeps its size (`db8989b38b`)."

#### Looked open, but settled

- 1013, bell lines of a move told once: built, `state/acctlines.ts` `moveTold`.
- 1015, the read of four on U2 round 3: overtaken by later rounds and by the full check of 27 Dec. Leads are in [MSQ-S2-U1-READS-LEFT] and [MSQ-S2-U2L-LEADS].
- 1016, 1021: every named item has its entry; [UNDO-RECEIPT-REPLACED] is archived, mended as A3 of the full check.
- 1018 to 1020, "Add a person" at midnight, the four "Plan ended" lines, the folded squadrons: built (`msq-s2-d2826.test.tsx`, `msq-s2-u2l-*.test.*`, "Edit on 142 →" in `UsersPanel.tsx`). U7 and U8 are [MSQ-S2-U7].
- 1023, reads owed: [NO-ASTRA-LIST], and Astra twice in the full check.
- 1042 to 1048, the full check and what stays for later: the evidence sheet and [MSQ-LATER-LIST]; shown on his look page.
- 1046, 1047: `deploy.yml`, long parts first; [MAIN-REPEAT-RUN].
- 1051, unsteady `monthline-leavewar`: [LW-TESTS-SETTLE-SWEEP].
- 1056 to 1059: the drawings and the Tracker pieces are in their own items; the Undo is built and live.
- 1061, a posting run with nobody signed in: named in [ARCHIVE-SEATS-EMPTY] and in the tries plan (M3).
- 1064, Undo straight after a Redo taking something else: settled by reading, since a new change now ends Redo there (`undo/timeline.ts`, `lastFirst`; D4590). **The 26 Dec paragraph on it in [UNDO-LIST-MOVES-ON] looks spent.**
- 1064, [SEED-UNDO-DROPS-ACCOUNT]: cured and live, can close. The new test files are in the file map.
- 1067: [ASK-GATE], live.
- 1068, the third quick tap and "Open his 24 Jul": cured (round 15 sheet, chats 596 and 599; `AskCard.tsx` `eatAnswerTwin`).
- 1071, 1080: [UNDO-DAY-ROW-LOST], [UNDO-LIST-MOVES-ON]. The unfinished commit `235d56326f` still exists on this PC.
- 1073, the pending mark and `OWN_FIELDS`: the pull request 965 join is in.
- 1082, all four "to file" lines: [UNDO-LIST-MOVES-ON], [UNDO-DAY-ROW-LOST] (a) and (b), [R15-LAST-WALKS-FINDS] 27 and 28.
- 1084, "should Opus do every redesign": D4597.
- 1091, 1095, question 4 of five: D4510, [LW-REFUSED-KEEPS-HOURS]; the stop until then is built.
- 1098, who reads a refusal's reason: D4417; he was told everyone who opens that squadron's "Changes" reads it. "Grades…" and Traffic's Enter are in [R15-LAST-WALKS-FINDS], next round of questions. The silent refusal of an OIL answer is in [UNDO-REFRESH-ANSWERS].
- 1099, LL to OL then Undo: D4511.
- 1100, 1101, 1104: the Save page is D4480 to D4484; the document button's width is in [LW-DRAG-LISTS-LEAVE]; the two Escape changes had his "Both as recommended".
- 1102, 1110, 1111, the phone landing about 0.6 px under the names: the December cases are cured in `matrix.css` (`b27181909a`) and the test stands. That the November case had the same cause is my assumption; later full runs were green.
- 1105, 1106: Logout is D4182 and D4331; [QCARD-REDESIGN] is archived; side copies are D4333.
- 1109: the wider readings of D4279 and D4330 stand open in the rows of D4279 and D4339; "Give FO" is [LW-GIVE-ASKS-FIRST].
- 1111, "✕ and Escape in turn": D4339.
- 1113: who answers a two-squadron day is [MSQ-OIL-TWO-SQUADRONS]; findings rows 19 and 26 went into the redesign (`msq-holiday-lines.test.ts`). Row 11, a sign-off brought back by Redo after a posting, looks unreachable now that a new change ends Redo (by reading).
- 1114, decision 13: the bell tap over an open duty window is tested (`msq-oil-bell-over-window.test.tsx`); the list's foot is in `ui-contracts.md`; the emptied list is [OIL-LIST-EMPTIED-HOLD].
- 1120, what a master admin is for: kept in the answers brief that [LAST-ADMIN-GUARD] says to read first.
- 1122: [REDUCE-MOTION-SIDEWAYS] is filed.
- 1125: F1 to F3 are [LW-DRAG-WINDOW-LEFTOVERS].
- 1126: [LW-DAYLIST-WORDS-REFUSED], [ASTRA-LOOK-BACK-FAULTS], D4275.

Treated as history: opening lines, ports, who to message, chat numbers, copies and spare branches to delete, page limits raised, and the note that Chrome 122 on his PC wants its update.

#### Rulings I looked up myself
D2328, D2869, D4279, D4338, D4339, D4417, D4503, D4511, D4590, D4597.

#### Not checked
- Nothing was pressed on screen. L1 and L4 are read in the code only.
- The 35 rule lines of L5 were counted by search; only the nine rulings named were checked against code or tests.

FIND 1 | TODAY | Saber (admin), Ranger's approved leave having been given more than 20 files on the Inputs page ; Leave War ; tap that day, press Refuse: the files past the 20th go with no word (read, not pressed) | D4338: ruled, not built
FIND 2 | TODAY | Saber (admin) ; Edit Schedule, a man whose joining date is Friday ; open Friday's crew list, drag him onto a Thursday flight: he lands and nothing says he has not joined (read, not pressed)
FIND 3 | TODAY | Saber (admin) ; Edit Schedule, a SANS man posted out from a set date who has filed availability after it ; open that later day: he is still counted in "N SANS offering" (read, not pressed) | D2328: ruled, not built
FIND 4 | NOT THE APP | about 35 lines in `.claude/rules/decisions/*.md`, and `raptor-port/docs/ui-contracts.md` line 1434, say "not built" or "not live" of what is live
FIND 5 | NOT THE APP | `drawer-keys.test.tsx`, `history-readers.test.ts` and `oilsign.test.tsx` were turned round with no ruling and went live unasked | D4503: breaks it
HIS TO DECIDE: may a man be dragged or typed onto a day before he joins or after he leaves (recommended: refuse, with words drawn first)
HIS TO DECIDE: his yes or no to the three turned tests of L6, as built
HIS TO DECIDE: the four "Who takes over?" questions, when that job is taken up

## handoff-4

REPORT: handoff-4.txt (HANDOFF.md lines 1127 to 1186), leftovers check, 28 Dec 26

I read all 60 lines whole and skipped none. I changed no file. I used only grep, sed, git log and git show. No app was run, so "still open" below means read in the code on `claude/msq-after-617`, not pressed.

#### LEFTOVERS: still open or still needed, and not filed in the backlog

**1. Lines 1129 and 1130: "Give access tells a Plan holder to change a 149 admin's sign-in, which D2998 / D2806 forbid"**
- **Still open:** yes. `raptor-port/src/ui/UsersPanel.tsx:218` (`rosterMatch`) still says "change the sign-in on X's row — that answers this request" to everybody. Lines 1160 to 1168 (`nameOff`) grey that very box for a Plan holder.
- **Searched:** OUTSTANDING.md, its archive, the rule pages and the full rows, for "Give access", "already has an account", "picked here", "answers this request", "rosterMatch", D2998 and "chat 452". It stands only in the sheet `raptor-port/docs/handpass/2026-12-16-lookback-fable-441.md` (find 6), marked "handed to chat 450". [U2-UNDO-SIGNIN-WORDS] covers only the Undo's words.
- **File as a new item, [GIVE-ACCESS-NOTE-149-ADMIN], beside [U2-UNDO-SIGNIN-WORDS]:** "Admin → Users, Give access: when a request's callsign is that of a 149 admin, the note tells a man who only holds Plan of 149 to change the sign-in on that admin's row, where the box is greyed for him (D2998, D2806). The note should name who can. Words only. Failing test: `raptor-port/docs/superpowers/briefs/2026-12-16-lookback-fable-452-proofs/astra2-accounts.test.tsx.txt`, 'D2998 Give access directs a Plan holder…'."

**2. Lines 1182 and 1186: "B4 (the full-screen OIL tracker on a phone covers Undo — put the Undo / Redo pair on its bar?)"**
- **Still open:** yes, never answered. `leavewar/ui/bidpicker.css` line 842 pins the tracker to all four edges on a phone, and `OilTracker.tsx` has no Undo of its own.
- **Searched:** "tracker" with Undo, cover, top bar, own bar and full screen, in the backlog, rule pages and full rows. [LW-UNDO-LANDING-GAPS] has a different tracker point (the period switching unseen behind it).
- **File in [LW-UNDO-LANDING-GAPS], beside "the full-screen OIL tracker", or in a new item [OIL-TRACKER-NO-UNDO] if that item is archived:** "On a phone the full-screen OIL tracker covers the top bar, so Undo and Redo cannot be reached while it is open. A question for him, never put: show the Undo / Redo pair on the tracker's own bar (recommended), or leave it. A drawing first (D1625). Report: `D:/raptor-work/388-fix/report11.md`, B4."

**3. Lines 1132, 1133, 1134, 1136 and 1137: "the drawing differences side by side", owed at his look**
- **Still open:** the two spacing causes are unchanged in `bidpicker.css`:
  - line 2096, gap 2px, with line 2145, margin-top 4px, makes 6px where the drawing has 3px;
  - line 2147, the paperclip button is 30 tall where the drawing has 28.
- `PlacedLine.tsx` has nothing in it that keeps "Refused" and "Saber" together. I did not measure the missing 6px in the two-person window, because that needs a browser.
- **Searched:** "24 differences", "quiet line", "paperclip", "refused-note", "side by side". They stand only in the evidence sheet (`raptor-port/docs/handpass/2026-12-15-lw-round15-landing.md`, §The drawing check). I found no record that he was shown them.
- **File in [COMBINED-INPUT-ROWS] "For the day window's build", or a small item [LW-REFUSED-NOTE-PIXELS]:** "The refused bid's note in the Leave War's bid window differs from his approved drawing (D4118) by a few pixels: the quiet line sits 3px too low, its paperclip is 2px too tall, the two-person window misses 6px under the refused line, and on a phone 'Refused' and 'Saber' break onto two lines. Build to the drawing, or show him side by side (D1426). Pictures: `D:/raptor-work/434/drawcheck/run2/`, the only copy I found."

**4. Lines 1132 and 1133: "A2-1's papers join vs D1346", for his look**
- **Still open:** as a question. `leavewar/sync.ts` lines 819 to 829 join two approved neighbours only when their files are the same. The Leave War page's line 102 still says a join keeps the kept leave's document. I found no record that he was told: the handoff says it was accepted "on the host's word, not his".
- **Searched:** D1346, "different documents", "files differ", "papers" in the backlog, full rows and later handoffs. It is only question 15 of the walk list in leftover 5.
- **File in [LW-DRAG-LISTS-LEAVE], questions with the drawing:** "Two approved leaves side by side now stay two leaves when their files differ, so no file spreads to days it was not given for. D1346 says a join keeps the kept leave's document. To confirm with him; recommended, as built."

**5. Lines 1128, 1130 to 1134 and 1136: "the combined list's (a)", "the scenario list's questions (a)"**
- These were merged into `raptor-port/docs/superpowers/briefs/2026-12-20-lw-round15-the-walk.md`, Part D (a), 25 questions. No backlog line points to it; only HANDOFF lines 1111 and 1112 do, and they may be archived too.
- **By my reading, these have a home or an answer:**
  - 1: [LW-GIVE-ASKS-FIRST], D4332.
  - 3: [LW-DRAG-WINDOW-LEFTOVERS] 4, D4480.
  - 5: the emptied remark, in [R15-LAST-WALKS-FINDS].
  - 6: his "Q4 A" of 21 Dec.
  - 16 and 20: only for the new day window, [COMBINED-INPUT-ROWS] point 4.
  - 24: D4419.
- **No answer found for the rest, by a quick search only:** 2, 4, 7 to 15, 17 to 19, 21 to 23 and 25. Several may be spent.
- **File in [R15-LAST-WALKS-FINDS], "Next round of questions for him":** "The round 15 walk list holds 25 small questions with a recommendation each: `raptor-port/docs/superpowers/briefs/2026-12-20-lw-round15-the-walk.md`, Part D (a). Questions 1, 3, 5, 6, 16, 20 and 24 are answered or filed. Check the rest against the live app and D4410 to D4413 and D4480 before putting any to him."

**6. Line 1139: "L1 … L2 … both to file in OUTSTANDING.md"**
- **Still open:** not checked by a run. The code still has the shape: `sync.ts leaveReplacements` line 4141 still counts a medical as already covering the hours. The reader said no door reaches either one.
- **Searched:** "both orders", "medical over", `saveBatchX`, "nested". They stand only in the evidence sheet (lines 989 to 992), itself marked "to file".
- **File in [LW-DRAG-WINDOW-LEFTOVERS] or [MSQ-LATER-LIST], low:** "Two small faults no press reaches today (a fresh Opus, 16 Dec 26, proved by test): one save that changes a man's leave and files a medical over its new hours is refused in both orders; and a leave rule's refusal inside another window's save shows amber, not the grey 'Blocked:' note (D1669). Report: `D:/raptor-work/417/reads/opus-B2.md`."

**7. Line 1164: "Seen by the picture walk, not filed: the blue outline on a phone … cuts across '1 day'"**
- **Still open:** not checked, because it needs a screen. The phone line still wears the ring (`ApprovalsPage.tsx:675`, `approvals.css:238`). The list was rebuilt since, two days later.
- **Searched:** "outline", "cuts across", "ring". Filed nowhere.
- **File in [R15-LAST-WALKS-FINDS] 33, low:** "On a phone the blue outline round a request on Approvals after an Undo may cut across the words '1 day' (seen 14 Dec 26, before the list was rebuilt). One look."

**8. Line 1186: "the RECORDs from chat 378's re-walk … to name at his look"**
- The sideways phone landing is filed (F5 in [LW-UNDO-LANDING-GAPS]). The other three are not: Redo of a publish pressed from the Leave War, Undo of an Official bal just typed, and a placed bid widening its day column.
- **Still open:** not checked. The line says only "RECORD", never what was wrong.
- **File, low, in [R15-LAST-WALKS-FINDS] 33:** "Three things a walk of 13 Dec 26 noted without calling them faults, never shown to him: Redo of a publish pressed on the Leave War; Undo of an Official bal just typed; a placed bid widening its day's column. Look once, then drop or file."

**A records gap met on the way**
- `.claude/rules/decisions/leave-war.md` still says "Not built — [LW-UNDO-LANDING-GAPS]" on about 20 lines.
- Some of it is live. I checked three: the pending-only Approvals list (D4036), a new leave replacing the refused bid (D4069), and Delete's question (D4272). Some is not (D4480).
- I found nothing filed for this. The notes at OUTSTANDING.md 2612 and 3154 cover other pages' rows only.
- **Suggested text:** "The Leave War page's lines marked 'Not built — [LW-UNDO-LANDING-GAPS]' are to be checked one by one against the live code and the spent marks taken off." That edits a rule page, so it is not a job for me.

#### LOOKED OPEN, BUT SETTLED
- **1127, the Refresh card:** filed, [UNDO-REFRESH-ANSWERS] and [MSQ-PICK-GUARD].
- **1127 and 1128, Q3 and Q4 of the page:** answered, D4242 and D4243.
- **1127 and 1129, [LW-DRAG-UNDO-DROPS-WORDS]:** its own item; the census calls it finished.
- **1128, Delete beside a leave filed on Inputs:** cured, commit `01f609683c`; `store.ts` `clearCells` and `warLeavesAt` now take the approved half.
- **1128 and 1130, D4115 and an emptied box:** D4115's open reading stands in its row; the emptied box is in [R15-LAST-WALKS-FINDS].
- **1129 and 1130, "Osprey is back" on the wrong squadron's Quals:** built 27 Dec, `ui/QualsPage.tsx` about line 1277.
- **1129 and 1130, D4215, D4217, D4218, D4219 and D4221:** each its own item.
- **1130, the till turned off and on:** settled by the build (walk list, "Not asked").
- **1130 and 1131, D4006's Redo reading:** stands in D4006's row as not yet told to him.
- **1131, a Quals edit of initials, flight or remarks leaves no history line:** still true in the code (`changelines.ts:1053`), but filed inside [MSQ-FABLE-REVIEW]. If that item is archived, this fact must be kept out of it.
- **1131, D2847 unbuilt:** filed (OUTSTANDING.md 2482, 3509, 3511).
- **1131, W22a:** cured; OUTSTANDING.md 1910.
- **1131, the Quals drag test that failed once under load:** to be filed only if it recurs; no recurrence found.
- **1132, A1-2 and A1-3 (a file left stored with nothing pointing to it):** the nightly sweep in `data-model.md` line 1797, and [DOC-ONE-BUTTON].
- **1132 to 1134, words typed beside a refused bid, A1-5, and a refused bid's remark being editable:** taken over by D4332, D4410 to D4413, D4480 and [COMBINED-INPUT-ROWS] point 4.
- **1132, D1263's reading:** the evidence sheet says the plan's §6 records it as told him; I did not open the plan for it.
- **1133, 1134, 1137 and 1138, sign-out points, the held sign-in and the A/B/C question:** cured or accepted, D4182 and D4183, evidence sheet.
- **1134, the five stale-tab shapes:** cannot be met today. The need is met by the version check in `data-model.md` (§9 and line 1666).
- **1134, try E3:** filed in D4183's row for [DB-LIMITS-TEST].
- **1135, walk gaps:** each carried by a test, or overtaken by D4242; the later walks are in the sheet.
- **1136, D4151 used twice:** replaced; named in OUTSTANDING.md 81.
- **1136, [DOC-WARNING-WORDS] and [TEST-DIET]:** their own items.
- **1139, [D4127-WORDS-RIPPLE]:** overtaken by D4345, filed as ready to archive.
- **1140, the install guard:** live by the handoff's own words, D4121; not checked further.
- **1140 and 1141, the group-edit fault and fixes B1 and B2:** built, by the evidence sheet.
- **1142, one man's name above the manning line for several people:** meant so; `SelectSheet.tsx` lines 164 to 177 name the man of the worst day.
- **1150, [DOCSIZE-LONG-BRANCH]:** its own item.
- **1156, [LW-SLIMBAR-HIDES-MOVE]:** its own item, D4621.
- **1156, Blade's leave of 16 to 18 Feb showing "1 day":** most likely right. 17 and 18 Feb 2026 are treated apart in `leavewar/engine/seed.ts:76`, the Chinese New Year dates. Read, not run.
- **1157, 1161 and 1178, reads of rule lines owed:** the D4036 read is saved (`…d4036-lines-read.md`), D4062 was rewritten by Astra (line 1146), D4277 is spent.
- **1164, "Couldn't change that" on a refused bid:** the reason is now said, `store.ts` 4403 to 4407.
- **1164, the note over the list's last line:** the phone page has 96px of room at its foot (`approvals.css:145`). Read only.
- **1167 to 1170, round 14's eight faults, the slim bar's Back and the balance after Refuse:** overtaken by D4036 and D4094; decided lines no longer stay on the list.
- **1177, the slow test at its 20-second limit:** filed, OUTSTANDING.md 5344.
- **1182, [C389-MSQ-FAULTS]:** its own item.
- **1127 to 1140, scratch copies on D:** I checked the nine copies `r435b`, `r435c`, `r447b`, `r447c`, `r450old`, `r453b`, `r453c`, `r458a` and `r458c`; all are gone. The only folder I found worth keeping is the one in leftover 3.

#### Rulings I looked up myself
D1263, D1346, D2998, D4006, D4013, D4062, D4115, D4118, D4120, D4182, D4183, D4242, D4275, D4332, D4338, D4410 to D4413, D4480.

FIND 1 | TODAY | first, at the sign-in page, somebody asks for access to 149 with the callsign Kestrel; then Hunter (142's admin, holding Plan of 149) ; on Admin → Users with 149 picked ; Give access on that request, read the note, Cancel, open Kestrel's row: the box it sends him to is greyed (read in the code, not pressed today) | D2998: breaks it
FIND 2 | TODAY | Saber (master admin), phone ; on the Leave War ; open the OIL tracker, look for Undo: the tracker covers it (read in the code)
FIND 3 | TODAY | Ranger (member) ; on the Leave War ; open the day of his refused LL that has a remark and a file: the quiet line and paperclip are a few pixels off the drawing (style sheet read, not measured) | D4118: breaks it
FIND 4 | TODAY | Saber (master admin) ; on Quals ; change a man's initials or flight, then open "Changes": no line for it (read in the code; already filed inside [MSQ-FABLE-REVIEW]) | D338: breaks it
FIND 5 | NO PRESSES KNOWN | one save that changes a man's leave and files a medical over its new hours is refused in both orders; proved by a reader's test on 16 Dec 26, no door reaches it
FIND 6 | NO PRESSES KNOWN | a leave rule's refusal inside another window's save shows amber, not grey "Blocked:"; proved by a reader's test on 16 Dec 26, no door reaches it
FIND 7 | NO PRESSES KNOWN | the blue outline across "1 day" on a phone's Approvals; seen 14 Dec 26 before the list was rebuilt, not looked at since
FIND 8 | NOT THE APP | `.claude/rules/decisions/leave-war.md`, about 20 lines marked "Not built — [LW-UNDO-LANDING-GAPS]", some of them live
HIS TO DECIDE: on a phone, should the full-screen OIL tracker carry Undo and Redo on its own bar? (recommended yes, drawn first)
HIS TO DECIDE: two approved leaves side by side stay apart when their files differ: keep it so? (recommended yes)

## handoff-5

**Report: handoff-5 (HANDOFF.md lines 1187-1346)**

I read every line of the part, 160 lines, and skipped none. I changed no file, and ran only searches, git reads and three pull-request look-ups. Nothing was pressed or run in the app.

#### LEFTOVERS (4)

**1. Lines 1195 and 1205: the Leave War's reference document was never updated.**
- Words: "`ui-contracts.md`'s Undo landing line ... not yet rewritten for the row landing".
- Still open, in `raptor-port/docs/ui-contracts.md`:
  - Line 9022 on (§Undo and Redo leave the screen where it is) tells of the day's column only. It says nothing of the man's row, of Approvals switching period, or of "Discard what you typed?" before an Undo into another period. D4005, D4006 and D4013 are not named with Undo anywhere in the file.
  - Line 13632 on (§The Leave War's Approvals, "Deciding") still says a decided line "stays where it is until he leaves Approvals", its lit button sending it back to pending. Line 13789 still speaks of "its lit lines".
- The code does otherwise. `ApprovalsPage.tsx` line 12 says only waiting requests are listed. Tests: `m4page.test.tsx` line 847, `m4list.test.tsx` line 345, `msq-guard-discard-warswitch.test.tsx` from line 772, `e2e/leavewar.spec.ts` lines 4837 and 5180-5232.
- Searched: the backlog, `feature-impact.md`, `undo-contract.md`, `file-map.md`. The backlog has only a passing mention (its line 991, a "knock-on"), inside [LW-UNDO-LANDING-GAPS]. It goes if that item is archived as built.
- File in a new item, **[LW-UNDO-DOCS-BEHIND]**: "`ui-contracts.md` still describes the old Approvals page (a decided line stays lit until he leaves) and an Undo that looks only at the day's column. Rewrite both parts to the live app: a decided line leaves at once; an Undo brings the man's row into view, and on Approvals switches to the request's period; 'Discard what you typed?' comes first when a form holds typed work. On the Leave War rulings page, lines 118, 385 and 386 still say 'not built'; correct them too."
- I checked that tests name each of these rulings. I did not check every clause of the three page lines.

**2. Lines 1205, 1263, 1268, 1269 and 1271: the guard rail's readings and iPhone looks have no full pointer in the backlog.**
- Words: "his readings with pictures when he says (D994) — the sheet §11, his look §17"; "his iPhone look at KR's fixes".
- Still open: the ruling rows of D642, D2176, D3413 (two marks), D3442 and D3613 still carry "READING, OPEN ... not asked". D1626 was marked the same way by chat 340, but my search did not print its mark.
- [G1-FIX8] "Left" (2) names only four marks and fix 8's readings. It does not name:
  - in the G1 sheet's §11, the coordinator's own readings, C-C06, Opus F4b, and the builders' readings of fix rounds 2 to 7;
  - in its §17, the checks only his iPhone can make;
  - the KR sheet's §17, three items.
- Searched: the backlog for both sheets, "§17", FX1, FX2, "look owed"; and the briefs for a later answer. I found none. I did not check whether later rulings, such as D4480, have since settled some of them.
- Add to **[G1-FIX8]**, "Left": "Still never put to him: all of §11 and §17 of `raptor-port/docs/handpass/2026-12-09-msq-guard-g1/README.md`, and §17 of `raptor-port/docs/handpass/2026-12-06-msq-s1-kr/README.md`. They include checks only his iPhone can make: a double tap on Discard, the keyboard after Keep editing, shake to undo with the card up, a tap on a door while a box has the keys, and the ☰ menu after a refused pick. First strike what later rulings settled."

**3. Line 1205 (W14, W15): an Undo for a man whose row is not drawn.**
- Words: "folded group, W15 SANS off: no move, fold kept ... **a question for him**".
- Still as built: `Matrix.tsx` line 3841 returns when his group is folded; `cellring.ts` line 62 says "a row never drawn — his group folded, SANS off the war — moves nothing". The rulings searched do not settle it.
- [LW-UNDO-LANDING-GAPS] lists the sister readings (X8, X9, the foot, F4) but not this one. It stands only in the sheet `2026-12-12-lw-undo-row.md`, lines 105-106 and "Readings for his look".
- Add to **[LW-UNDO-LANDING-GAPS]**, with its other readings: "Undo of a change to a man whose group is folded, or a SANS man while SANS is off the grid: nothing unfolds and the page does not go to him; only the passing note tells him. As built; his call, with a picture. (Astra would unfold, Fable would not.)"

**4. Line 1269: the drawing check of the "Discard what you typed?" card.**
- Words: "the drawing check (no part list for the card)".
- Still open: no file under `raptor-port/scripts/drawcheck/` names the card. The G1 sheet's §16 box is unticked, "owed". The final full check's drawing check covered the Undo notes only.
- Searched: every "drawing check" and "drawcheck" line in the backlog. None is about this card.
- Add to **[G1-FIX8]**, "Left" (or [CHECKS-TIDY], which is held): "The 'Discard what you typed?' card has approved drawings (`docs/mock/2026-12-05-g1-discard-card/` to `2026-12-09-g1-round5/`) but no part list in `scripts/drawcheck/specs/`, so the built card was never measured against them. Write one, or record that it is not needed."

#### WARNING FOR THE ITEMS READERS (not leftovers of my lines)

- **[USERS-SWITCH-CLEARS-FILTER]** is on the census's "finished, to archive" list, but its last paragraph is the only home I found for several open notes. If it goes, move these first:
  - Quals' and Logic's edit mode carried over a change nobody pressed.
  - The People & accounts page line "its six details kept" against the later card (that line, 111, is still there).
  - Two sightings not reproduced.
  - Five bodies of code answering one question.
- **[LW-RETURN-KEEPS-SEARCH]** has stale words: "The D672 row fix ... started, not built", "Found, not fixed (pre-existing, his D672)" and "Next: the join into the batch". The row fix is built and tested, and the join is done.
  - Still noted there as not fixed: the phone box taking the cursor after the phone is turned (`BalancesPage.tsx` line 737 still opens that way), and the OIL tracker left up over the grid (`showWarGrid` in `sync.ts` still does not shut it).
- **[LW-UNDO-LANDING-GAPS]** has stale words: F1 to F3 "not fixed", and D4005, D4006, D4013 and D4036 "to build". All have tests on this branch.
- **[GH-PAGES-PREVIEW-DOCS]** is partly done: `gates-and-deploy.md` line 328 now tells how the links work. The head of `.github/workflows/deploy.yml`, line 5, still says that site is gone.

#### LOOKED OPEN, BUT SETTLED

- 1194, 1199, 1200 (Astra's F1-F3, Q1, Q2): built, tests as above. F4 and F5 are filed in [LW-UNDO-LANDING-GAPS].
- 1195, 1243 (the bell's home number, eight colours, Show row, OIL card drawing, card under a pop-up by keys): filed in [MSQ-S3-BELL], [BELL-SHOW-ROW-HIDES], [G1-OIL-CARD-DRAWING], [G1-CARD-UNDER-POPUP-KEYS].
- 1196, 1209 (the flash test that misses its timing): filed in the backlog, lines 2275 and 2545.
- 1205 (W16, an Undo on Approvals): ruled by D4006, built.
- 1205 (W18, desktop, the first Undo press only closes the window): filed, backlog line 805.
- 1209, 1215, 1233, 1247 (D3608's citation): in `shipping.md` and the when-needed guide.
- 1215 (Logout's question): ruled and tested; the Users steps are built.
- 1199, 1211, 1215 (the "talon" move): [GITHUB-SHRINK].
- 1223 (records worth his call) and 1230 (his questions): answered by D3610 to D3612, or dropped with reasons in the sheet's "Chat 359" part.
- 1228, 1229 (Ranger still listed, squadron 150's period, place down the page, dimmed first frame): not faults, or demo data; the same sheet, "Chat 357".
- 1229 (Help's report asks nothing): it asks now, walked in that sheet (WD4).
- 1235: [SQN-PLACE-MANAGE], its ruling recorded and answered.
- 1242: all answered (D3604 to D3608).
- 1244: [CARD-OLDER-PLACING], [MSQ-S3-BELL], [D3603-SKILL-LINE], and the warning above.
- 1253: (a) how the seats are filled was restated on How we work and its guide; (b) [COORD-LINES-SHORTENED]; (c) spent with the batch.
- 1266: pull requests 922, 880 and 840 are merged and 884 is closed. 848 is still open, records only, its job filed as [SEL-JUMP].
- 1268, 1269 (the latent security note and the walk's other finds): [G1-FIX8], [G1-OLDER-DROPS], [AWARD-EDIT-STALE-DAYS], [LW-SELDAYS-AFTER-HOME], [HOLIDAY-FORM-AFTER-UNDO], [TRACKER-QUESTION-UNDO-KEYS].
- 1271: [KR-Q1-HELD], [LW-EVENTS-NOTE-UNDER]. For the reads owed on the early guard steps, I assume later whole reads and the full check cover them; I did not trace each one.
- 1279, 1281, 1285, 1287, 1290, 1292: each named item is in the backlog or its archive. Not found under its name: [UNDO-LANDING-HALF-APPLIED], which line 1292 itself says is closed.
- 1284, 1291 (compact Balances): [LW-BALANCES-COMPACT].
- 1286 to 1288, 1326, 1333, 1342 (what goes with a man who moves, "Ask 142 to post him to 149"): [XFER] and backlog line 1678.
- 1292 (a band that greys nothing): the bands for a pick and the view switch were ruled out by D2403 and D2405. I did not check the general band on screen.
- 1292 ("trap": a clash stops GitHub's checks): `gates-and-deploy.md` line 313.
- 1218 (a raised limit goes in its own notes commit): `gates-and-deploy.md` line 433.
- 1313 ("group B's twelve go to him"): answered; People & accounts page line 241.
- 1313 (whether the full check waits for later builds): spent, the one full check ran 27 Dec.
- 1338 (jump bar), 1339 (the four new questions) and 1346 (squadron order): ruled by D2651, D2652 and D2730 or later.
- 1345 (the last fold read by no one): later whole reads of that step are listed in [NO-ASTRA-LIST].
- Folders on D:, node_modules links, ports, chat numbers, page versions, uncommitted old pictures (1321) and opening lines: history. No line says a D: folder holds the only copy of something still needed.

**Rulings I looked up myself:** D642, D2176, D2323, D2389, D2636, D2834, D2908, D2909, D3003, D3413, D3442, D3613, D4005, D4006, D4013, D4036.

**Not checked:** `npm run readings` (line 1252, "111 unrecorded"), because the order allows searches only.

FIND 1 | NOT THE APP | raptor-port/docs/ui-contracts.md lines 9022, 13632 and 13789; .claude/rules/decisions/leave-war.md lines 118, 385 and 386 ("not built", though tests hold it)
FIND 2 | NOT THE APP | OUTSTANDING.md [G1-FIX8] "Left": does not point to the guard sheet's §11 and §17 or the KR sheet's §17
FIND 3 | NOT THE APP | raptor-port/scripts/drawcheck/specs/: no part list for the "Discard what you typed?" card
FIND 4 | NOT THE APP | OUTSTANDING.md: stale words in [LW-RETURN-KEEPS-SEARCH] and [LW-UNDO-LANDING-GAPS]
HIS TO DECIDE: when an Undo changes a man whose group is folded, or a SANS man while SANS is off the grid, should the Leave War open the group and go to him, or stay still as now?

## handoff-6

REPORT: part handoff-6 (lines 1347 to 1463 of HANDOFF.md). No file changed. All proof is from reading code, git and records; I pressed nothing.

Result: 5 small leftovers. None loses work or shows a wrong record. The rest is built, ruled or filed.

#### LEFTOVERS

**1. Line 1364: two bell questions told to him and never asked**
- Quoted: "four misses at the foot" of version 4 of the questions page.
- They are named in `raptor-port/docs/superpowers/briefs/2026-11-25-msq-q2-fable-review-report.md` §5, items 1 and 2. The page itself said "Found in this review, not yet questions". Build 1's plan says "Owed to him" (§14) and "still to be put to you as questions" (§8.5).
- Still so in the code:
  - (a) `src/ui/topstate.ts` `bellTap`, lines 151 to 153, opens a waiting OIL question before the bell's list. It never asks whether that squadron is switched off under Show.
  - (b) `src/state/noticeseen.ts` `markAllNoticesRead`, line 164, marks every shown line read, whichever squadron it belongs to.
- Both were pressed on 25 Nov (`…/2026-11-25-msq-separate-views-press-p6.md`, A7 and A8).
- Searched: OUTSTANDING, OUTSTANDING-ARCHIVE, the rules pages, decisions-full, and the ruling finder. No ruling or item covers either. D769, which I looked up, rules that a tap goes straight to an OIL question. It does not speak of the list being out of reach.
- To file in [MSQ-LATER-LIST], as a new line under "His to decide":
  "Two bell questions, told on the 25 Nov page and never asked. (a) While an OIL question of his own waits, every tap on the bell opens it, so the bell's list and its Show buttons cannot be reached until he answers, even with that squadron switched off under Show (D769 sends the tap there). (b) 'Mark all read' with 149 picked also marks the shown 142 lines read. Pressed 25 Nov 26, `…-separate-views-press-p6.md` A7, A8."

**2. Lines 1418 and 1421: the Tracker press plan's true state**
- Quoted: "three rounds of blind reads DONE, the cap reached" and "plus the drawn line's end (a still click no longer attaches; 4px before it counts as a drag — the agent's reading, his to overturn), each DRAWN first".
- The job is filed in [MSQ-NIGHT-153-OPEN], but that item stops at "a third and last round going", "about 27 hours" and "his three questions". The fourth point stands only in the plan (§3.5; §6 risk 10; W17).
- Still open: not built, by the item's own line of 28 Dec and D23/D24 on [MSQ-LATER-LIST]. I did not re-read the drag code myself.
- To file in [MSQ-NIGHT-153-OPEN]:
  "The press plan's third and last read is done and folded in (its §10); no fourth round. About 29 hours to build and 5½ to walk, an estimate. Next: Q1 to Q3 (§3.5) and a fourth point, each drawn on the Tracker first: a still click on a drawn line's end no longer attaches it, and it must move 4px to count as a drag (the agent's reading). Four older Tracker tests' pretend mouse moves gain 'button held': a technical call, to name to him."

**3. Line 1459: a safety hardening from the security read**
- Quoted: "an unreadable pick leans on maybeReenter — a hardening".
- Still open: `src/state/perms.ts` `viewOnlyPick`, line 435, answers "not view only" when the squadron in view cannot be read at all. Safety then rests on the app sending him home first. The reader said it does, so this is not a fault. It needs a right taken away while he is signed in, which nobody can meet today.
- Its only home is `…/briefs/2026-11-23-msq-view-only-read-security.md`, lines 21 and 22. It is not in the backlog.
- To file in [LAPSED-SESSION-DOORS]:
  "Hardening, not a fault: `perms.ts viewOnlyPick` answers false when the squadron in view cannot be read, and safety rests on `store.ts maybeReenter` sending him home first. Treat an unreadable pick as offering View-only Sched and Help only."

**4. Line 1421: the file map still owes one test**
- Quoted: "`raptor-port/docs/file-map.md` still owes the three test files and `escListTop`".
- Two of the three are now in. `src/ui/msq-sqnlist-escape-over-input.test.tsx` exists and is not named there (0 matches). `escListTop` has left the code, so nothing is owed for it.
- To do: add that one test beside `msq-escape-over-lw.test.tsx` (file-map line 1777), or file it in [CHECKS-TIDY].

**5. Line 1440: automatic chat numbers**
- Quoted: "Not this night, for him at his PC while awake: automatic chat numbers (one shared counter on his PC, each new chat's title numbered by a hook; to be tested in the desktop app first…)".
- Not built: no such hook in the settings, the hooks folder or the scripts. The handoff guide still numbers by hand ("a chat number in it is a hint"). No ruling or item found. The block does not say whether the idea was his.
- To file, new item [CHAT-NUMBERS-AUTO], low, or drop it on your call:
  "Chat numbers given by one shared counter on his PC through a hook, instead of each chat checking by hand. To be tried in the desktop app while he is awake; a hook and a guide change. Never put to him as a question that I could find."

**Keep if [MSQ-PICK-GUARD] is archived.** These are filed only there:
- Line 1897: the Undo of "+ New squadron" with that squadron picked runs no wait and no Tracker question.
- Line 1888: on a phone, Logout cannot be reached while a window covers the bar. This is accepted under D4182, by the People & accounts page's group B line.

#### LOOKED OPEN, BUT SETTLED
- Group B, B1 to B12, and the promised reminder: given and answered. People & accounts page line 241; [UNDO-REFRESH-ANSWERS].
- Logout asking nothing under "Not saved": still so in `ui/logout.ts`. Counted as settled under D4182 (same line 241), and recorded in [SAVEFAIL-SAVED-NOTE].
- Refresh card, and the failed-switch panel's words (q10): not built (no "Your access has changed" in the code). Filed in [UNDO-REFRESH-ANSWERS] 4 and [MSQ-NIGHT-153-OPEN].
- Undo words of a role change (q1, q2, q7; D2402): not built, filed in [MSQ-LATER-LIST].
- The number's two flashes (D2620): not built, filed there as D9.
- Tracker bar cutting its red words (B2): filed in [MSQ-NIGHT-153-OPEN].
- A bell line marked read on Stay (q12): built the other way. Stay now changes nothing (`state/belltap.ts`).
- 142's OIL list and the bell's OIL line changing 142 under a 149 bar (F1, F2): closed, by the item's line of 27 Dec.
- Right lowered while another tab stays open (q9): nobody can meet it today. The database step has it (OUTSTANDING 3759).
- "Store whose write throws is reported saved": filed as (5) of [MSQ-NIGHT-153-OPEN]. Line 1421 says no real browser failure reaches it.
- Tap on ☰ over Place a bid only closes the bid: the app's ordinary "a click outside closes it". `docs/handpass/2026-12-06-msq-s1-kr/README.md` line 46 and `walk-wf.md` line 7.
- Edit mode kept in Quals and Logic after a pick: the pick now ends it (D2627 A4, `state/pick.ts`).
- Undo of "+ New squadron": done by D4249 and built.
- Squadron list behind the Calendar window (F4): fix 9 of the night's list, passed its re-walk (line 1437).
- "Discard" leaving dropped edits drawn: built (`core.js` line 6306). [TRK-LEAVEFLOW-DISCARD] can be archived.
- Bug reports lost at Logout: now saved (`state/reports.ts`).
- Questions (a) to (p): D2381, D2395, D2396, D2400; `specs/2026-11-23-msq-b1-questions-b-to-p.md`.
- Rounds 5 and 6, NQ1 to NQ3, N14: the plan's §8.4 and §8.5. N14 is [MSQ-SAVE-GIVEUP-DB].
- Medical inputs seen by a View holder: D2387.
- "All squadrons" tick: removed (D2654 E8).
- `isAdmin()` in the SANS files: a listed judgement in `state/edit-rights-readers.test.ts`.
- Bell says every change, undone changes told, other counts (D2600, D2601, D2603): OUTSTANDING 4859.
- Postings on Admin → Users and "It's him" (D2634, D2633): [XFER].
- [CODE-CHECK-FILE-LIMIT]: done (`doctor.config.json` leaves the walk scripts out).
- Place for "guard rail first" in the method (D2404): [GUARD-RAIL-FIRST].
- Leftover scripts in `C:\Users\User\projects\Raptor-msq`: that folder is gone, so nothing can be saved. [MSQ-PICK-GUARD]'s mention of `fix162-held-partial.patch` there is dead.
- The seven old chats offered for archiving: overtaken by D4431.
- Serif letters on Balances, the OIL tracker covering the top bar: noted as "not faults" at the time. Not checked further.

#### WHAT I READ
- Every line of my part, 1347 to 1463. None skipped.
- Checked by me: the code, git and file places named above.
- Assumed: past walks and presses, as their reports state them. "Built" for D2401, D2621, D2625, D2637 and the saved bug reports rests on finding them in the code, not on trying them.
- Rulings I looked up myself, whole or in part: D769, D2592, D2594, D2626, D2636, D3413, D4182, D4183. I saw the opening of about 30 more that the part names.

FIND 1 | NOT THE APP | OUTSTANDING.md, [MSQ-NIGHT-153-OPEN]: the Tracker press plan's state is out of date and its fourth point is missing
FIND 2 | NOT THE APP | raptor-port/docs/file-map.md: one test file not listed
FIND 3 | NOT TODAY others-change (the hardening in `perms.ts viewOnlyPick`; not a fault)
HIS TO DECIDE: while an OIL question of his own waits, a tap on the bell always opens it, so the bell's list and its Show buttons cannot be reached; and "Mark all read" on 149 also marks the shown 142 lines read. Keep both, or change them? Told to him on 25 Nov 26, never asked.

## items-1

### Report: part items-1 (38 backlog items)

I read every line of the part (1 to 478). The last item, [MSQ-S3-BELL], runs past its end, so I read the rest of it in `OUTSTANDING.md` too. I read code, tests, git and notes only. I ran no test, pressed nothing and changed no file. The app code on the branch is the same as `origin/main` (no difference in `src`). None of my items is on the held list.

**Result: FINISHED 8, PART 13, OPEN 17.**

#### Verdicts, in the part's order

Paths start at `raptor-port/` unless they start with `.claude`.

1. **GUIDE-GATE: OPEN.** No workflow or script holds "Guide: none"; nothing compares new controls with `routes.mjs`. The build it was to be tried on is live.

2. **TRACKER-ATTEMPT-MARKER: OPEN** (waits for the database step). Accepted by him for the web build.
   - The need already has a home: `docs/data-model.md` §Attempt is one row per attempt, with `recordedBy` and `recordedAt`.
   - You could close it once that paragraph also says today's saved stamp names only the last marker.

3. **SIGNOUT-JOIN-UNPROVEN: FINISHED.** U1, U2 and U3 were cured in `be57a034eb` (live). U4 and U5 are held as built.
   - Homes: `src/ui/signout-join.test.tsx`, `src/ui/logout-cells.test.ts` (C4, U4's unknown name), `docs/file-map.md` line 148.
   - U4 was "maybe his question". I found no answer of his, only the tests holding it as built.
   - The Approvals tests' "lost discrimination" line: not traced. The item itself says it was done.

4. **D4127-WORDS-RIPPLE: FINISHED** (ruled out). D4127 was replaced by D4345: a fresh Opus reviews the app's words.
   - Homes: `.claude/rules/decisions/how-we-work.md` line 70, `.claude/rules/ui-design.md` line 46, `docs/design-practices.md` line 100, `docs/bug-check-order.md` line 240.
   - The two old Fable sentences left (`bug-check-order.md` 273, `guide-full.md` 268) stand in text marked as history.

5. **ASK-TWICE-AMBER: OPEN.** No code names D4416, and the old words stand ("Really delete?" in `CounterForm.tsx` 574 and `OilTracker.tsx` 744; "Tap again to delete" in `UsersPanel.tsx` 1417).
   - Its drawing source is still only in `D:/raptor-work/530/ask-buttons/`. I found no copy in `docs/mock/`. Keep that folder.

6. **SIDE-COPY-GUIDES: PART.** Both guide lines now say a whole copy, never a link (`codex-guide.md` 48, `walk-scripts.md` 485).
   - Open: the archive sentence in `.claude/skills/session-handoff/SKILL.md` (about line 104) never asks whether another copy links INTO that folder. The ready script for a reader's copy also stays open.
   - STALE: "Two working guides still say to link"; the "What" paragraph's first sentence.

7. **LW-RETURN-KEEPS-SEARCH: PART.** The return to Balances is built and live (`src/leavewar/ui/balances.test.tsx` 501 on). The Undo that brings a man's row into view is built (`undoland.test.ts`).
   - Open 1: on a phone the "Find a person" box may take the keys after turning the phone. `openedByPress` is never cleared (`BalancesPage.tsx` 526, 739).
   - Open 2: an OIL tracker left up covers the grid when an Undo lands there. `sync.ts` 5355 `showWarGrid` does not close it.
   - STALE: "To do: build red first on a branch"; "Next: the join into the batch"; "started, not built"; "its FULL check in progress".

8. **LW-SLIMBAR-HIDES-MOVE: OPEN.** Approved as drawn (D4621), not built: `approvals.css` layer 70 over `matrix.css`; no code names D4621.
   - STALE: "live after it": the build it waited for is live, so it can start.

9. **LW-DRAG-UNDO-DROPS-WORDS: FINISHED.** Undo and Redo use a second count (`state/guard.ts` 264 `warSheetLostAtRestore`). "Open for bidding" is built (`sheetask.ts` 116), and so is the close that waits.
   - Homes: `src/leavewar/ui/dragpress.test.tsx` (test T-B7, about line 683: door count 0, Undo count 3 for remark, till and file), `dragblocked.test.tsx`, `.claude/rules/decisions/leave-war.md` (D4240, D4276).
   - The evidence sheet asked for its two-box case to be run before archiving. T-B7 covers that case; I did not run it.

10. **UNDO-LIST-MOVES-ON: OPEN, begun.** The branch `claude/593-undo2` still exists, on his PC only. Keep it.
    - Still so in `src/undo/timeline.ts`: "undo that first" (1047), "yet" (997), the wrong "you changed this somewhere else" (896), and an archive that stops the list (994).
    - The small cures taken out wait for the database step.
    - STALE: "D4590 comes first … once it is built" (built and live). "Undo pressed straight after a Redo" looks cured (`undo-redo-ends.test.ts`). `stepStuck` is gone from the code.

11. **REDO-OVER-NEWER-WORK: FINISHED.** Faults 1 to 3 are held by name in `src/state/undo-redo-ends.test.ts` (54 to 63), fault 4 in `undo-empty-save-first.test.ts`. The full check is done.
    - Homes: those tests and `docs/undo-contract.md` line 351.
    - STALE: "not live. The full check is still owed."

12. **R15-LAST-WALKS-FINDS: PART.** Done: 8, 25 and the drag-window half of 4. Point 4's one-day window uses the same words function, so it is probably cured too.
    - Confirmed still open in the code: 1, 2, 9, 11 (by the shape only), 12, 13, 15, 16, 17, 20, 27 (`daysNamed`), 34 (the date box's keys).
    - Not re-checked, so they stay: 3, 5, 6, 7, 10, 14, 18, 19, 21 to 24, 26, 28 to 33, the untraced walk leads and the questions for him.
    - Point 8's leftover is open: `docs/walk-scripts.md` 121 still warns for WebKit only.
    - Its failing tests are only in `D:/raptor-work/564/walks/`. Seven of the nine I searched are nowhere in git; the other two names matched only older, unrelated work. **Keep that folder.**
    - STALE: point 25 "BUILT … not live".

13. **LW-DRAG-WINDOW-LEFTOVERS: PART.** Point 6 is done in the one-day window (the damaged week is named, `BidPicker.tsx` 418 to 464); the old words are gone.
    - Open: 3 (`timeline.ts` 960) and 5 (`Matrix.tsx` 94, 97). Part of 1 is done (same days dragged again); not proved for other days or the Events row.
    - Not checked: 2, 7, 8. Point 4 is settled by D4480, not built.

14. **LW-GIVE-ASKS-FIRST: OPEN.** No code names D4332. Its wait, "after round 15", is over.

15. **LW-DRAG-LISTS-LEAVE: OPEN.** "Approve", "Refuse" and "Delete" carry no number (`SelectSheet.tsx` 738 to 748). No code names D4412, D4413, D4415, D4480 or D4483. D4410 appears only in smaller refusal work.
    - The wait "after we merge live the multi sqn job" is over. The "Refuse" double-press guard it calls "built in the multi-squadron guard" is live.

16. **LW-DAYLIST-WORDS-REFUSED: OPEN.** The old sentence stands (`ReqWords.tsx` 184). The multi-squadron part of its wait is over; the new day window is not built.

17. **LW-REFUSAL-NOTE-PLACE: OPEN.** I found no change aimed at it since 23 Dec (`ui/toast.ts`). Not pressed.

18. **R15-QUESTIONS-13-15: FINISHED.** All three are answered.
    - 13 is D4480: not built, home is the rule page `leave-war.md`.
    - 14 is D4436: built, `src/ui/traffic-escape.test.tsx`.
    - 15 is D4437: built, `src/ui/warningwindow.test.tsx`, `src/leavewar/ui/sheet-warning.test.tsx`, `design.md` line 73.
    - STALE: "OPEN, his answers"; "being drawn".

19. **LW-MONTH-JUMP-IPHONE: OPEN.** One look on his phone.

20. **BELL-POSTING-HELD-STAYS: OPEN.** The line is written once and its words are fixed (`state/notices.ts` 1096, 1352). Nothing takes it back when the posting later runs.

21. **LW-UNDO-LANDING-GAPS: PART.** Most of it is history now. Built and live: D4005, D4006, D4013, D4036, D4242, D4271 to D4276, D4417, D4419, D4432 to D4437, D4443, D4510 (the stop), D4511, D4512, D4514, D4518, D4565, and F3 of the walk trial.
    - Open 1: the one-day window still closes as if it had worked when a save is refused (`BidPicker.tsx`, end of `write`: `setCell` false, then `onClose()`).
    - Open 2: his call, unasked as far as I found: X8, X9, a weekday rule off screen, several days in one step, the row under the "Undid" note, and F4.
    - Not checked: whether F1, F2 and F5 of the walk trial were fixed. No test I found names them. Treat as open.
    - The bell's way of pairing records is also in [HIST-SMALL-GAPS] 7.
    - STALE: "not live" and "not yet walked or read" throughout; "PLANNED, not built" (22 Dec redesign); "still to build in fix round 4"; "Still to build: stage 2 … stage 3"; "D4414 is built": **replaced by D4433**; "Escape's redesign is being built"; "THE PLAN TO BUILD NOW".

22. **LW-REFUSED-KEEPS-HOURS: OPEN.** A request in the saved record still has no hours (`warrecs.ts` 39).
    - STALE: "built on `claude/msq-guard-496`, not live"; "after round 15 is live". Both are now so.

23. **LW-R15-INPUTS-ESC-TAB: FINISHED.** (a) `InputWindow.tsx` 306 `useQuestion`; (b) `InputsPage.tsx` 466 `useStands`.
    - Home: `src/ui/escpairs.test.tsx` 369 to 408 holds both.

24. **G1-FIX8: PART.** Built, walked and live.
    - Open: his unasked readings. Two are still marked "READING, OPEN, not asked", in the full rows of D3442 (Help's Category after Send) and D3613 (the event window's "Other…"). The filed code notes no code reaches stay too.
    - STALE: the heading's "the walk owed" (its own text says DONE); "To do: Fable builds it".

25. **G1-OLDER-DROPS: OPEN.** (1) still so: the Month tab takes the Holidays part off the page (`DaysWindow.tsx` 328). (2) and (3) not re-checked, except that Admin's Users and Squadrons parts are now brought back into view.

26. **CARD-OLDER-PLACING: PART.** The second tap is now eaten for every question card and every window with a shade (`AskCard.tsx` 199, `sheetfocus.ts` 402). That should cure "Delete this input?", the document sheet and the upchit and medical sheets; not pressed.
    - Open: (1) the Tracker card's stand-in (`ui/trackerdiscard.ts`), (2) the 1 px stand-in and the ±1 tolerance (`e2e/msq-guard-discard-leavewar.spec.ts`), and Save, Cancel and Delete in the input window where it has no shade.

27. **INPUT-WINDOW-READ7-LOW: OPEN.** `perms.ts` 614 `mayMovePlace` is unchanged. Needs a moved man or another person's change.

28. **G1-CARD-UNDER-POPUP-KEYS: OPEN, probably cured.** Since `1aa1c5735c` (23 Dec) the newest thing is drawn in front (`ui/layers.ts`), and Tab cannot leave a pop-up with a shade (`sheetfocus.ts` 69 on). The full check listed it as known and did not walk it. No test has this very case. One keyboard press would settle it.

29. **G1-OIL-CARD-DRAWING: OPEN.** `OilDayList.tsx` 257 still passes `asks: 'undrawn'`.

30. **AWARD-EDIT-STALE-DAYS: OPEN.** `OilTracker.tsx` 570 `saveEdit` still sends every box. Needs another person's change.

31. **LW-SELDAYS-AFTER-HOME: FINISHED.** The panel closes when the war becomes another squadron's (`Matrix.tsx` 701 to 708, `8c013f576e`).
    - Homes: that code comment, `docs/handpass/2026-12-27-msq-full-check.md` A1, `src/leavewar/ui/event-move-pick.test.tsx` (the same line, for an event's move).
    - No test names this exact case.

32. **HOLIDAY-FORM-AFTER-UNDO: OPEN.** `HolidaysPanel.tsx` does not follow an Undo. D4360 now rules it, so it belongs with [UNDO-BOXES-FOLLOW]. That item's list names only the holidays "Saved: …" line, not this form.
    - STALE: "a small fix for his look".

33. **TRACKER-LOOSE-LINE-STUB: OPEN.** Not looked at by anyone since; needs a screen.

34. **TRACKER-QUESTION-UNDO-KEYS: OPEN.** Still unchecked. The Tracker's box stops the chart's own Undo (`core.js` 3646 on), not the browser's undo in a text box. No Tracker file uses the app's key block.

35. **RO-LINE-ADMIN-UNTRUE: OPEN.** The sentence stands. The census puts it on the later list.

36. **SQN-MOVE-WAITING: OPEN.** `SquadronsPanel.tsx` has only the general line about tomorrow. Its wait is over.

37. **MSQ-B1-CENSUS: FINISHED** once this trim is done. Every "before" step is done and the build is live. The "Merlin" line is mended (`placedline.ts` `byName`).
    - Homes: `docs/superpowers/briefs/2026-12-26-msq-census-603.md`, `docs/handpass/2026-12-27-msq-full-check.md` (D).
    - The unsteady "flashes, once" test is filed elsewhere in the backlog (lines 2275 and 2545).

38. **MSQ-S3-BELL: PART.** BL0 to BL5 and D3329, D3339, D3360, D3363, D3401 and D3443 are built and live.
    - Open: **D3326**, the home number on a one-squadron bell. `state/belltap.ts` 172 to 174 says "NOT YET BUILT". This item is its only home as work to do.
    - Open too: his iPhone look at the colour sliders, the database notes (two squadrons on one starting slot; a Redo that loses the right), and two small filed finds (keys after a dropped slide; the squadron list on a phone).
    - STALE: the heading's "BL2–BL5 left" and "not yet in the batch"; "Left: BL2 and BL5"; "Still his, not answered: 107" (answered, D3360 and D3359).

#### Rulings I looked up myself
D4127, D4345, D4414, D4432 to D4437, D1626, D3413, D3442, D3613.

#### Checked and assumed
- Checked myself: everything given above with a file and line.
- Assumed: a test that exists passes. A walk or full check happened as its sheet says.

#### Finds
All of these are already in the backlog, except FIND 1, which is new.

FIND 1 | NOT THE APP | five rule-page lines still say "not live" or "not built" of live work: `.claude/rules/decisions/how-we-work.md` 194, `leave-war.md` 118 (D4006, built) and 166, `people-accounts.md` 244 and 277; `design.md` 73 (D4437) the same
FIND 2 | NOT THE APP | `.claude/skills/session-handoff/SKILL.md` about 104: never asks whether another copy links into the folder | D4333: ruled, not built
FIND 3 | NOT THE APP | `raptor-port/docs/walk-scripts.md` 121 warns for WebKit only, not Chromium
FIND 4 | TODAY | Ranger, then Saber ; Leave War ; Ranger places leave with a document, Saber approves it and opens the document: "Placed by Saber for Ranger"
FIND 5 | TODAY | Saber on a phone ; Approvals, then the grid ; tap a request's dates, Move, tap a day: Confirm lies under the slim bar | D4621: ruled, not built
FIND 6 | TODAY | Saber ; Admin → Users, then a day's OIL list ; type two boxes in "Add a person", open the list, press an input's card: the form goes, nothing asked
FIND 7 | TODAY | Saber on a narrow screen ; Calendar, Holidays ; read a sheet in, press Month: the sheet is dropped, nothing asked
FIND 8 | TODAY | Saber ; Admin → Users ; change Outlaw's sign-in name, give Ranger View of 149, archive Ranger, press Undo again and again: never reaches the older change
FIND 9 | TODAY | Saber ; Leave War ; leave the OIL tracker up, go to another page, Undo a dated grid change: the day lands hidden under the tracker
FIND 10 | TODAY | Hunter with only one squadron on under Show ; the bell ; open it: a named man wears no home number | D3326: ruled, not built
FIND 11 | TODAY | Saber ; Admin → Squadrons ; move 142 to East base, open its row: no sign of the move that waits
FIND 12 | TODAY | Hunter, who only views 149 ; 149's View-only Sched ; open Osprey's input: "Only Osprey or an admin can change this."
FIND 13 | NO PRESSES KNOWN | the one-day window closes as if it worked when the last save step is refused; shown only by a planted refusal
FIND 14 | NO PRESSES KNOWN | "Posting out could not run" stays unread after the posting has run; needs a posting that fails first
FIND 15 | NOT TODAY others-change (an award's old days written back)
FIND 16 | NOT TODAY man-moved ("Goes to" offered to a moved admin on his own input)
HIS TO DECIDE: where an Undo should land for a Required figure or event row scrolled out of sight, an event moved by dragging, a weekday rule off screen, and several days in one step.

## items-2

PART items-2 (OUTSTANDING.md lines 1197 to 1766): every line read, none skipped. I changed no file.

My part starts inside [MSQ-S3-BELL] and ends inside [MSQ-S2-D2826-LEADS]. I read the start of the first and the end of the second in OUTSTANDING.md, so both verdicts are for the whole item.

HOW CHECKED
- I read the code on this branch. No app file differs from `2dc7bd4d8d`.
- I ran no tests and pressed nothing. The PC guard refused a run of ten test files here and offered a push to GitHub, which my order forbids. Where I name a test, I saw that it exists. That it passes rests on the handoff's line that `main`'s own run was green.
- The section branches are all in this branch (msq-s2-u5, u6c, u6d, msq-s3-bell-next, msq-b1-rest-282, squadron-switch-filter-clear, msq-older-599).

THREE THINGS TO ACT ON
1. **Do not archive [MSQ-S3-BELL] whole.** It holds the only backlog lines for two rulings not built: D3326 (a named man wears his home number on a one-squadron bell) and the colours half of D3323 (eight starting colours, none alike). [MSQ-LATER-LIST] D9 says "all filed" but names neither. [BELL-SHOW-ROW-HIDES] holds only the Show-row half of D3323.
2. **The census of 26 Dec calls eight items of my part finished.** I agree on five. [ASKCARD-TAP-OUTSIDE], [USERS-SWITCH-CLEARS-FILTER] and [USERS-JUDGE-THREE-COPIES] each hold one small leftover; file the sentence given below and each can go.
3. **Three more are finished that the census does not name:** [ACCT-TOLD-OTHER-LINES], [ROW-STALE-PICK-UNDER-RAISE], [GH-PAGES-PREVIEW-DOCS].

FINISHED (9)
- **NEW-SQN-NUMBER-TEXT**: `validUnitNum` in `state/units-model.ts` takes letters and digits, five at most. Homes: `data-model.md`, the People & accounts rule page, `sqn-number-five.test.ts`, `msq-fix-sqn-number.test.tsx`. Its two leftovers are already filed: the space before a number ([MSQ-LATER-LIST] D22) and renaming ([SQN-PLACE-MANAGE]).
- **PLAN-PRESS-SILENT**: for a Plan holder the Plan button is greyed, with its reason beside it (`useraccess-model.ts` 183–191, `UserAccess.tsx`). Homes: `msq-s2-u2-row.test.tsx` (V8, V9), the rule page. The walker's exact case (150's first admin) was not pressed again.
- **ACCT-TOLD-OTHER-LINES**: `perms.ts` about 4838 refuses an `account.told` command that carries any line but an account or squadron-Plan line. Homes: `msq-s2-u2fix-told.test.ts`, `data-model.md`. STALE WORDS: "the rest unchecked".
- **SIGNIN-ADMIN-TOLD**: built for a man on the roster and for a brand-new man. The three parked points are answered (D3327, D3328). Homes: `msq-signin-admin-told.test.ts`, `data-model.md`, the rule page.
- **SAVEFAIL-SWITCH-SIGNIN**: built (`storage/boot.ts armSaveFail`). Homes: `savefail-signin.test.tsx`, `savefail-arm.test.ts`, `ui-contracts.md`.
- **GH-PAGES-PREVIEW-DOCS**: the head of `deploy.yml`, `gates-and-deploy.md` (from line 328) and `shipping.md` (lines 12, 41, 88) now say how GitHub links and previews work. The old "no GitHub Pages site" bullet is marked superseded. Homes: those files.
- **ROW-STALE-PICK-UNDER-RAISE**: his D3101 answers the question, and it is built: Save stops with the note whenever the man's access changed while the row was open (`UsersPanel.tsx`, the short row's `save`). Homes: `msq-s2-u6-d3101.test.tsx`, `ui-contracts.md`, the rule page. That test has no case of exactly "None picked, then View raised to Plan"; the code compares the whole access. The old outside proof S3 is in no repo file.
- **MSQ-S2-U6-CARDS**: all built. Reading R2 is answered by D3289, N1 and N2 are done. Homes: `msq-s2-u6c-cards.test.tsx`, `ui-contracts.md`, the sheets `2026-12-04-msq-s2-u6c.md` and `2026-12-05-msq-s2-u6d.md`. STALE WORDS: "TO BUILD", "Still open, his look: the reading R2".
- **PO-NEED-OUTCOME**: built, with the exception of D4439 (`outcomewords.ts outcomeOffered`). Homes: `po-need-outcome.test.tsx`, `ui-contracts.md`, `data-model.md`. STALE WORDS: "Left: the FULL check" (done, sheet u6c).

PART
- **MSQ-S3-BELL**: BL0 to BL5, D3359, D3360 with D3363, D3401 and D3443 are built and joined.
  - Still open: D3326 (`belltap.ts` line 174 says "NOT YET BUILT"); D3331 (picking a squadron's starting colour); the colours half of D3323 (`sqncolour.ts` still steps hues by formula, unchanged since 5 Dec).
  - Three small filed notes, not checked again: the keys go to the page after a door drops a slide; the phone's squadron list stayed open after a tap at the screen's foot; two installers of one closer.
  - His iPhone's look at the slider is owed.
  - STALE WORDS: "not yet in the batch; BL2–BL5 left", "Left: the join into the batch", "Waiting on his answer", "D3360 waits".
- **ASKCARD-TAP-OUTSIDE**: built and answered (D3225, D3286–D3292).
  - Leftover to file: "With 'Delete this input?' up in an opened day, the Delete key on an upchit's line may move the card to that line; read in `InputsCal.tsx` line 913, never seen on screen."
  - The tidiness notes stand in the two `u6d-r4-read` reports and the press-off plan.
  - STALE WORDS: "yes — to build", "OPEN, a question for him", "LEFT: his look with the batch".
- **NO-SCREEN-READER-SWEEP**: `design-practices.md` is already put right (lines 164, 439). Still open: `.claude/rules/ui-design.md` line 57, "a screen reader is told in words". The walk and brief kits were not swept. It is one job with [NO-SCREEN-READER-GUIDE], which asks the same.
- **MSQ-S2-U1-READS-LEFT**: (c), (d) and (f) are done; the short row carries no account id (`UsersPanel.tsx` 1205). Open: (a) `addAccount` still says whose sign-in it is before asking whose man he is; (b) the "moves squadron tomorrow" words; (e) his question about an archived man and a move. STALE WORDS: "not yet live" in (f).
- **USERS-JUDGE-THREE-COPIES**: the rule now has one body (`otherAtPress`) and the write arms are one. Open, tidiness only: the loop round it still stands twice, in `closedAtPress` and `afterWrite`. STALE WORDS: "written three times".
- **USERS-SWITCH-CLEARS-FILTER**: all pages built, checked and answered (D3315–D3319, D3604–D3607).
  - Leftover to file: "On Inputs, Add with no date was seen to do nothing visible, and View-only Sched to show Edit Schedule's lit pucks with its own box empty; neither was reproduced. Five bodies answer 'did this page's squadron change' (tidiness)."
  - The calendar opening on July 2026 looks like the demo week, already in [SHARED-OPENS-DEMO-WEEK]. Edit mode kept across his own midnight move is not possible today.
  - The evidence sheet `2026-12-05-switch-clears-pages.md` §15 points back to this item, so the leftover must stand somewhere.
  - STALE WORDS: "TO BUILD", "Left: his look", "Then the join into the batch".
- **MSQ-S2-U6-LEADS**: points 2 and 4 are answered. Open: his iPhone's looks (3), the squeezed search box at page zoom 150–200% (5), point 6 unmeasured, the small list in 7. STALE WORDS: "Owed beside these: U6's WALK check … and the four reads" (the sheet `2026-12-03-msq-s2-u6.md` stands, and point 7 is what those rounds left).
- **MSQ-S2-U5-LEADS**: questions 5, 6 and 7 are answered and built (D3097–D3101), point 14 is in `walk-scripts.md`, and leaving with typed words now asks (D3349). Open: 2 (Transfer step), 5 and 13 (tidiness), 8, 9, 11, 12, 15, 16; I did not check these again except that `PressAt.listed` is still unused. STALE WORDS: "The step's FULL check … is owed", "not yet live", "U6's WALK check and four reads are owed".
- **MSQ-S2-U4-LEADS**: 1 and 8 are done; 3 and 7 are mostly met (Escape asks first over two or more boxes, D3492). Open: 2, 4 (`approveRequest` can still answer "That did not save"), 5, 6, 9, 10.
- **MSQ-S2-U3-LEADS**: 3 changed with U5 and 7 is left by choice. The rest is open; I saw 9 (`noSignInWords`) and 17 ("or an admin can change this", also [RO-LINE-ADMIN-UNTRUE]) unchanged in the code.
- **MSQ-S2-D2826-LEADS**: 3 and 5(b) are settled. The rest is open; 1, 6 and 7(b) need another person's change, so not today.
- **GATE-APP-ACTOR-DOORS**: the gate now judges a signed-in person's "other device" and "seed" labels (`judgedElsewhere`, item 4). Open: both doors (`command/actor.ts` still gives the app's own actor with nobody signed in; `commitProjection` is still exported) and items 1, 2, 3 and 5. For the security review before the database step.

OPEN
- **BELL-SHOW-ROW-HIDES**: `02-shell.css` 251 still hides the scroll bar, nothing answers a mouse wheel, no drawing found. STALE WORDS: "sliding … older than that night's work" stays true; none untrue.
- **BELL-ESC-KEYS**: closing the list hands the keys to nothing (`closeBellList`; the bell's list asks for no give-back). Read, not pressed.
- **SQN-PLACE-MANAGE**: no way to delete or rename in `SquadronsPanel.tsx` or `units.ts`.
- **MSQ-LATER-LIST** (held): spot-checked D22, D12, C10 and the role-change words; all still so. STALE WORDS: "He sees this list before his 'merge live'" (the merge is done); its index line says 22 entries, it has 25 and more; D9 "all filed" misses D3323's colours and D3326.
- **LIVE-CHECK-EMPTY-LIST**: `live-check.mjs` line 88 still reads an empty list as notes alone.
- **MSQ-S2-U7**: the old words are still in `UsersPanel.tsx` 231, and there is no `e2e/msq-s2-users.spec.ts`.
- **DELETE-TODAY-WORDS**: `outcomewords.ts` still says "On <day> the app deletes him automatically" for any date.
- **SAVEFAIL-SAVED-NOTE**: Users' Save, Give sign-in and Help's "Report sent" still speak before the save's outcome is known.
- **PUBLISH-UNDO-EMPTIES-SIGNS**: not pressed by me; I looked for a ruling and found none, as the census did. [MSQ-LATER-LIST] D3 agrees with it.
- **OIL-FOOT-HYPHEN-BREAK**: a plain hyphen in `OilDayList.tsx` 148, nothing keeping the word whole.
- **ASK-WALK-HOLLOW-LW**: `ask-walk.mjs` line 220 still reads `window.__lw`.
- **ROW-NOTE-OPEN-AGAIN**: the words are as built; not today.
- **LAPSED-SESSION-DOORS**: `sessionLapsed` is asked only in `UsersPanel.tsx`; database step.
- **U2-WORDS-TWO-QUESTIONS**: three questions waiting for him.
- **U2-UNDO-SIGNIN-WORDS**: `undo-wire.ts` 1180 uses only the "make an admin" words; not today.
- **LW-UNDO-POSTOUT-MASTER-WORDS**: `undoPostOutProblem` never asks the master-admin question, so "That did not save" stands. STALE WORDS: "words only, after U2" (U2 is live).
- **USERS-PANEL-SPLIT**: the three disable comments are still there; tidiness audit.
- **KR-Q1-HELD**: held, not to be put until a button reaches it.
- **MSQ-S2-NO-HOME-ROW**: pinned as built in `msq-s2-rejudge.test.tsx` 453; database step.

Rulings I looked up myself: D2310, D2620, D2642, D2832, D2839, D2952, D3071, D3101, D3162, D3225, D3226, D3289, D3293, D3304, D3305, D3315 to D3319, D3323, D3326 to D3328, D3330, D3331, D3341, D3401, D3443, D4439, D4594, D4636, D4637.

Assumed, not checked: small leads in the U3 to U6 lists beyond those named; that he has given his look on the batch, taken from his "merge live".

All faults below are already filed; these are the ones I confirmed in the code.
FIND 1 | TODAY | Kestrel (149's admin), only 149 switched on under Show ; the bell ; open the bell with a line naming Hunter of 142: no home number after his name | D3326: ruled, not built
FIND 2 | TODAY | Saber (master admin) ; Admin → Squadrons ; press "+ New squadron" until there are eight, then open the bell with all switched on: some starting colours look alike | D3323: ruled, not built
FIND 3 | TODAY | Saber ; Admin → Squadrons ; press "+ New squadron": no choice of its starting colour | D3331: ruled, not built
FIND 4 | TODAY | Hunter, keyboard only ; any page ; Enter on the bell, Tab to a Show button, Escape: the keys are on nothing
FIND 5 | TODAY | Saber ; Leave War, a man's Post out sheet ; date today, press Delete: the card says the app deletes him automatically on that day, and its Delete deletes him at once
FIND 6 | TODAY | Saber, the app opened with ?savefail ; Admin → Users ; change a man's access, press Save: "Saved" shows under "Not saved"
FIND 7 | TODAY | Saber makes Hunter a master admin and Ranger an admin, posts Hunter overseas from today, signs out; Ranger signs in ; Leave War, Hunter's posting ; press "Undo post out": "That did not save", with no reason
FIND 8 | NOT THE APP | raptor-port/scripts/live-check.mjs, line 88
FIND 9 | NOT THE APP | raptor-port/scripts/handpass/ask-walk.mjs, line 220
FIND 10 | NOT THE APP | OUTSTANDING.md, [MSQ-LATER-LIST] D9 says "all filed" but leaves out D3326 and D3323's colours

## items-3

REPORT: records check of part items-3 (chat 618's order). I read all 462 lines and changed no file.

I used grep, sed and git log only. Nothing was pressed and no test was run. "Built" means I found the code and a named test for it; I did not see the test pass. Paths are under `D:/raptor-work/chats/Raptor/jovial-newton-52c100/`; `src/`, `e2e/`, `scripts/` and `docs/` mean the ones in `raptor-port/`.

**FINISHED: 9**
MSQ-VIEWONLY-TRK-ASK, MSQ-TRK-FOLLOWS-PICK, TRK-LEAVEFLOW-DISCARD, ROLE-BOX-CUT-IPHONE, LW-EVENTS-NOTE-UNDER, MULTI-SQN-VIEW-ONLY-TABS, LW-NEW-SQN-EMPTY, CHECKS-SMALL-515, INPUT-UNDO-FOLLOWS.

LW-EVENTS-NOTE-UNDER and CHECKS-SMALL-515 are not on the 26 Dec census's finished list; I found them here.

#### Every item, in the order of the part

**0. MSQ-S2-D2826-LEADS** (its lead lines 3 to 7 only; its heading and leads 1 and 2 are not in my part): **OPEN.**
- Still true in the code:
  - The straight apostrophes in the refusals "Only 149's own admins or a master admin can…": `src/state/accounts.ts` 567, 573, 581.
  - "Your own account — another admin can change it" as the row's title: `src/ui/UsersPanel.tsx` 1209.
  - The door's "Only an admin can add someone": `src/state/roster-add.ts` 162.
  - "It is a new day, so Post in now shows today…": `src/ui/useraccess-model.ts` 89.
  - The hint "blank if he won't use the app": `UsersPanel.tsx` 3163.
- Lead 3 and lead 5(b) ask for nothing. The other small looks were not checked.

**1. TRACKER-PINCH-LISTENER-LEAK: OPEN.** `src/tracker/app/core.js` `enablePinchZoom` still adds three window listeners that nothing removes.
- STALE WORDS: "about lines 4238, 4329, 4330". They are now 4350, 4441 and 4442.

**2. MIDNIGHT-UNDO-REFUSED: OPEN**, a question for him. No ruling found; the midnight run's writes still block an Undo (`src/undo/timeline.ts` 895 to 935).
- By the code, a refusal caused by the app itself reads "The app changed this after your action — it can't be undone now." The item quotes "Something else changed this…". Not pressed, so check which he meets before drawing it.

**3. LW-BALANCES-COMPACT: OPEN.** His page rule still says "compact in height, as draw[n]". I found no commit doing it.
- STALE WORDS: "built with [LW-POSTIN-BALANCE]". That went live on 27 Nov without it. The "Official bal" name and the one line are both built (`src/leavewar/ui/BalancesPage.tsx` 375, 791).

**4. MSQ-SAVE-GIVEUP-DB: OPEN**, for the database step. `src/state/doorwait.ts` line 7 says the give-up is filed there.

**5. MSQ-VIEWONLY-TRK-ASK: FINISHED.**
- The question before a pick of a squadron he only views: `src/tracker/app/core.js` 145; `src/tracker/msq-trk-pick-ask.test.tsx` 182 to 239.
- The member-view words: `src/state/typing-hold.ts` 73, `src/state/store.ts` heldWindowBand; `src/leavewar/msq-warfix-held-window-words.test.tsx` (I did not open that test).
- Homes: those tests, `docs/ui-contracts.md` (about 236 to 259), the People and accounts page.
- Its index line also names D2396 and D2400. I saw part of those built (`src/state/acctlines.ts`, `src/undo/describe.ts` 395). The fuller Undo words of D2402 are open and filed in MSQ-LATER-LIST.

**6. MSQ-TRK-FOLLOWS-PICK: FINISHED.** `src/tracker/msq-trk-follows-pick.test.tsx`: the follow, each squadron's own memory, saves and Undo, both bands gone. Homes: that test, `docs/ui-contracts.md` (about 236), the People and accounts page line 215.

**7. MSQ-TOPBAR-LIST-KEYS: PART.** Both key faults are built (`src/ui/SquadronMenu.tsx` 32 to 64; `src/ui/msq-sqn-menu.test.tsx` 145, 166). Still open: the tidiness notes. The ☰ list still repeats the top bar list's handling, and the squadron line still wears `drawer-acct` (`src/ui/Drawer.tsx` 208 to 210, 274). The other notes were not checked.

**8. TRK-LEAVEFLOW-DISCARD: FINISHED.** `src/tracker/app/core.js` `leaveFlowEdits` reloads the chart. Homes: `msq-trk-pick-ask.test.tsx` 268 to 271 and the comment above the function.

**9. GUARD-RAIL-FIRST: OPEN.** The rule stands on the general page (`how-we-work.md` line 148), but its place in the method is not written: nothing in `docs/bug-check-order.md` §5 or the checklist's step 18.

**10. ARCHIVE-SEATS-EMPTY: OPEN.** Nothing built. The old test "every puck stays" stands (`src/leavewar/onedoor.test.ts` 80).
- "Place: after the Undo work" is now met.

**11. POSTOUT-SAVE-REMINDER: OPEN.** Nothing in the code.

**12. UNDO-REFRESH-ANSWERS: PART.**
- Built and live: 1, the crew lists by posting date (`src/engine/roster.ts` crewOf, `src/ui/palette-html.ts`, `src/ui/crew-with-us.test.ts`); 2, the grey arrows' words, on a phone and on the Tracker too (`src/ui/topstate.ts` 558, `src/ui/undo-grey-tap.test.tsx`, `src/state/msq-undo-by-squadron.test.ts`); 3, "+ New squadron" undone only where it was added.
- Open: 3's sentence about another person's work; 4, the Refresh card (not in the code), with its question about a half-typed "Add a person"; 5, "Not given" is still drawn (`BidPicker.tsx` 1392, 1399, 1537, 1541; `DayList.tsx` 559, 564); 6, the short note after Post out (the Leave War page says "Not built").
- STALE WORDS:
  - "not live, the full check owed": live, and the check is done.
  - "being built by chat 486": built.
  - "Blade… is still offered in Friday's crew list": cured by the code.
  - "BUILT on claude/msq-guard-496, not live, and STOPPED… the design read again, then the build, the readers and a walk": built and live.
  - "It can take a file off" (Undo of a 142 leave with 149 on screen): settled, `msq-undo-by-squadron.test.ts`.
  - "to be told to him" (the loosely fitting notes): told on the look page, says MSQ-LATER-LIST.

**13. MSQ-PICK-GUARD: PART.** Most of it is built: the pick, the view switch, the bell and Undo doors, "Discard what you typed?", Logout's question, the Display page, the bug reports, Plan given by a squadron's own admins, his 159 A to 161 and 157 A.
- Still open:
  - (a) The squadron number's two flashes at a change (D2620; nothing in the code). MSQ-LATER-LIST D9 calls it "filed", and this item is the only place that holds it.
  - (b) The Refresh card: also in UNDO-REFRESH-ANSWERS 4.
  - (c) A question he never answered, held nowhere else: an open Input window carried to another page becomes a full-screen dialog over the bell, the page links and Logout. Is that meant? Not pressed again.
  - (d) The Undo of adding a squadron does not ask about unsaved chart edits there. The item names it; I did not check it.
  - (e) Small: the header of `src/ui/guardnote.ts` still says "No door calls the seam yet"; the entry checker cannot see show-only windows; KR-5 part B and K12's browser list were not checked.
- Not leftovers: "It's him" is filed beside backlog line 3515; the SANS bell line, says the census, in FABLE-READ-FAULTS (u)(2); the demo course on another Tracker is demo data.
- STALE WORDS: "NOT built" (159 A, 160 A, 161, 157 A); "Logout asks nothing… is not built"; "The branch's code check is red"; "Next: his answers…, then Build 1"; "put to him as card 151"; "cured on claude/msq-guard-496, not live"; every "Left:", "then the join" and "tell chat 299" line.
- If the item is cut down, (a), (c) and (d) must go into the short text.

**14. MSQ-NIGHT-153-OPEN: PART.**
- Closed: (1); (2); (4) Escape with the squadron list open (`src/ui/escorder-pages.test.tsx`) and the keys going to the Tracker's question (`src/tracker/msq-trk-ask-keys.test.tsx`).
- Open:
  - (3): D23 and D24 on MSQ-LATER-LIST; F2 and F4, the line handle's press outliving a Discard, not pressed.
  - (5): a storage write that throws. The save layer still swallows it (`src/command/commit.ts` 411); whether it is then shown as saved was not checked.
  - At the database step: a Tracker tap while a chart is saving.
  - For him: the Tracker bar's words still sit in a narrow slot that cuts them (`src/tracker/tracker.css` 451, 858). Questions q3, q5, q9, q10 and q12: no answer found.
- STALE WORDS: "To fix… before 'merge live'"; "(4) and (5) not looked at again" ((4) is settled, above).

**15. ROLE-BOX-CUT-IPHONE: FINISHED.** The choices read Member, Admin, Master admin (`src/ui/UserAccess.tsx` 34 to 36). The fit test he asked for exists. Homes: `e2e/users-fit.spec.ts`, `docs/ui-contracts.md` 7894, `docs/file-map.md`.

**16. LW-EVENTS-NOTE-UNDER: FINISHED.** Cured 23 Dec by the one list of layers (commit `1aa1c5735c`, `src/ui/layers.ts`). Home: `src/ui/msq-guard-discard-undo-war.test.tsx` 296 to 318: days picked, the events window open, an event deleted, "the note over the window", its Undo pressed.
- The test reads layer numbers in a simulated page. The picture the item asked for was not found.

**17. LW-SILENT-DROPS: PART.** (1) and (3) ask now: the item's own presses of 27 Dec; `src/ui/msq-guard-discard-lw.test.tsx`. Open: (2), Done adds the half-typed preset (D4622), and the quiet look of "Reset to standard". Neither is in the code.
- STALE WORDS: "each is how the app behaves today" and "nothing built before his answer".
- "After the multi-squadron build" is now met.

**18. COORD-LINES-SHORTENED: PART.** Most detail is restated in `docs/how-we-work-when-needed.md` 285 to 289 and the general page 184 and 185. Still missing: a coordinator gives him the line to paste and the next chat number (D3270); nothing else it would execute starts before his go (D2733); "which chat, what clashes, wait, go first or run alongside" (D3352), which its full row places at the head of `HANDOFF.md`.
- **Keep that head in the trim.**
- STALE WORDS: "Four lines on the batch's page still state a coordinator…". They now read with D3351 beside them.

**19. UNIT-TESTS-UNSTEADY-596: PART.** 2 and 3 are cured and live. Open: 1, the "L14" Last Flown test, still reads the real clock (`src/tracker/leftovers.test.tsx` 1382 to 1399).
- STALE WORDS: "not live", twice.

**20. TRK-BACKUP-HIDDEN-CHART: OPEN.** The import still refuses in the same words (`src/tracker/app/fileTransfer.js` 21, 104).

**21. TRK-GONE-EMPTY-CHART: OPEN**, ruled and not built. `leaveRunningCoursesNow` still asks only for an event to do.

**22. TRK-GONE-OLD-BACKUP: OPEN**, ruled and drawn. Nothing in the Tracker's code compares the file's date with the delete.

**23. TRK-CALLSIGN-REUSED: OPEN**, ruled and drawn. The refusal stands (`core.js` 5911), and the crew order still saves by its list (6370).

**24. MULTI-SQN-VIEW-ONLY-TABS: FINISHED.** Homes: `src/ui/msq-view-only-menu.test.tsx`, `src/ui/rolestable.ts` 37 and 38, the People and accounts page 250 to 253.
- `docs/ui-contracts.md` 7944 still says "its View column to change… backlog item MULTI-SQN-VIEW-ONLY-TABS". That is untrue now; mend the clause when the item goes.

**25. HIST-SMALL-GAPS: OPEN.** `docs/engine-rules.md` 4937 lists 1, 2, 3, 5 and 6 as "Not built". No sign of 4, 7 or 8 being done; those three not checked in the code.
- STALE WORDS: "built on round 15's branch". Live.

**26. LW-NEW-SQN-EMPTY: FINISHED.** Homes: `src/leavewar/msq-new-sqn-second-visit.test.tsx`, `e2e/leavewar.spec.ts` 7733, the sheet `docs/handpass/2026-12-20-msq-faults-486.md` (163 to 170: cause, fix, re-walk; 331: break test).
- Its "Left: the four blind reads" was done: seven readers on 22 Dec, `docs/superpowers/briefs/2026-12-22-msq-faults-486-read1-findings.md`.

**27. MASTER-ROW-GREYED: OPEN.** `UsersPanel.tsx` `rowLocks` greys only the Role box; the approved sentence is nowhere in the code.
- "With the guard batch (pull request 826)" is spent. The drawings are only on D: (`D:/raptor-work/452/qpage/img/`, there today). The same is true of items 29 and 30.

**28. DATA-CLEAR-NAMES-SQN: OPEN.** `src/ui/AdminPage.tsx` 165, 461 still name no squadron. "With the guard batch" is spent.

**29. LW-PH-EVENT-WARNS: OPEN.** The Leave War's event sheet never asks for the warning.

**30. OWN-ROW-PHONE-LINE: OPEN.** The row is still simply dead to a tap (`UsersPanel.tsx` 1208, 1209).

**31. HOLIDAY-WARNING-WORDS: OPEN.** The old words stand (`src/ui/oilday.ts` 102, 103).
- "If he answers A to question P3" is spent: he did (item 29).

**32. UNDO-DAY-ROW-LOST: OPEN.** `claude/undo-row-stuck-570` is not merged, and the note it may give is not in the code.
- His answers and the plan are in the project. The designs, the reads and the probe test are only in `D:/raptor-work/570/`, there today: keep that folder.

**33. MSQ-MOVE-TOLD: OPEN**, for the Transfer step. Only `state/units.ts` defines the move, and no screen calls it. The probe for its point 9 is only in `D:/raptor-work/569/readers/`.

**34. MSQ-OIL-TWO-SQUADRONS: OPEN**, for the Transfer step and his two answers.

**35. RUN-400-STOPS: OPEN.** Both stand: `src/leavewar/sync.ts` 1630, `src/leavewar/sansunfiled.ts` 87.
- There is a third, not in the item: `sync.ts` 2133, the check that a bell line owed is there. Read only.

**36. CHECKS-SMALL-515: FINISHED.** (1) A dead light place now comes back in one or two minutes (`scripts/pc-places.mjs` 24 to 31, 23 Dec). Home: `scripts/pc-dead.test.mjs`. Builds and installs keep the 15 minutes on purpose, the reason written there. (2) Eight groups, live. Home: `.github/workflows/deploy.yml` 400, 411.
- The slow test file itself was never sped up (581 seconds in `src/testing/unit-times.ts` 1292). The item asked for one or the other.
- STALE WORDS: "not live".

**37. HOL-LINE-SECOND-NAME: OPEN.** The test still expects the first name alone (`src/leavewar/msq-holiday-lines.test.ts` 42).

**38. UNDO-NAMES-PART: OPEN**, his "File it for later".

**39. INPUT-UNDO-FOLLOWS: FINISHED.** Homes: `src/ui/msq-input-window-undo.test.tsx`, `src/ui/undofollow.ts`, `docs/ui-contracts.md` 12967 and 13151, `docs/file-map.md` 1707, 1708. Walked 23 Dec (the faults sheet, from line 220). What he ruled later is in INPUT-SEVEN-ANSWERS.

**40. INPUT-RACES-DB: OPEN**, for the database step. For (4), the exception is still there (`src/ui/InputWindow.tsx` 1107, 1108).

**41. INPUT-WALK-SMALL-FINDS: OPEN.** (2) and (5) seen in the code. No cure found for the others by subject; not pressed.

**42. HOLIDAY-SAVE-REFUSED-QUIET: OPEN.** `src/leavewar/state/store.ts` 5171 still answers "done" whatever the save did.

**43. INPUT-SEVEN-ANSWERS: OPEN.** The list still says "OIL?" (`src/ui/InputsPage.tsx` 1070). (a) and (c) seen as not built, (c) marked so at `InputWindow.tsx` 501. (b), (d) and (e): no trace of their rulings in the code. "After the branch is live" is now met.

**44. UNDO-BOXES-FOLLOW: OPEN.** The standing test in `src/state/cannot-happen-today.test.ts` still shows the fault. "Once the multi-squadron faults are live" is now met. Its probes in `D:/raptor-work/599/reports/c/` are there.

**45. UNDO-SMALL-ONES: OPEN**, after item 44.

**46. INPUT-CHOICE-POPUP: OPEN**, for the database step.

**47. OIL-LIST-SECOND: OPEN**, ruled and not built. A second list still replaces the first (`src/ui/pops.ts` 205). "After the multi-squadron faults are live" is now met. Its drawings and review are only in `D:/raptor-work/515/`, there today.

**48. LW-FILE-OTHER-SQN-OIL: OPEN**, not today. The code is as described (`src/leavewar/sync.ts` askFiledOil).

**49. C389-MSQ-FAULTS (held): PART.** Open by its own chat 599 paragraph: R5-4 (with item 44), R6-1 and R6-2 (with the Transfer step), one database-step condition, and six small leads. I saw R6-6's test (`src/leavewar/restored-gap-bids.test.tsx`) and commit `495593a72d` (R3-5) in the branch. The rest I took from the item.
- STALE WORDS: "still fail: R3-4, R3-6… R6-6, R6-7", overtaken by chat 599; "To do: after [LW-UNDO-LANDING-GAPS] closes", spent for what is cured.

**50. LAST-ADMIN-GUARD: OPEN.** "Who takes over?" is nowhere in the code; the old wait stands (`src/leavewar/sync.ts` 3222).
- STALE WORDS: "After: chats 485 and 486 have joined". Met.
- The ruled mend C10 in MSQ-LATER-LIST names the same file, `src/state/lastadmin.ts`.

**51. DOCSIZE-LONG-BRANCH: OPEN.** `scripts/docsize.mjs` still reads every commit since the base (about 684 to 698).
- STALE WORDS: "about line 572" and "near line 838" have moved.

#### Rulings looked up
D3270, D2733, D3351, D3352 and D4431, in their full rows, for item 18.

**Assumed, not checked:** that tests named here pass, and that pictures and drawings are as described.

FINDS
FIND 1 | NOT THE APP | `raptor-port/docs/ui-contracts.md` line 7944 still says the roles table's View column is "to change"; it has changed
FIND 2 | NOT THE APP | `raptor-port/src/ui/guardnote.ts`, its header comment says no door calls it yet; the item already says it must be put right
FIND 3 | NO PRESSES KNOWN | read only: a third count stops at 400 days, `raptor-port/src/leavewar/sync.ts` line 2133; belongs in [RUN-400-STOPS]
HIS TO DECIDE: an open Input window carried to another page turns into a full-screen dialog over the bell, the page links and Logout: is that meant? It is only in the notes of [MSQ-PICK-GUARD], and I found no answer.

## older-1

REPORT: part older-1 (36 items), checked on `claude/msq-after-617` at c3ad677f02.

I read all 258 lines of the part, none skipped. I changed no file and ran no test. "Built" means I saw the code or the test file in place, or git shows the commit is in this branch. It does not mean I pressed it.

**Totals: 6 FINISHED (items 3, 11, 23, 26, 28, 29), 15 PART, 15 OPEN.**

#### Verdicts, in the part's order

1. **ASTRA-LOOK-BACK: PART.** The seven code reads are done; the walks are not started (I found no sheet).
   - Still open: the seven walks, which also sit in [ASTRA-LOOK-BACK-FAULTS] (4), and the reads owed on [NO-ASTRA-LIST].
   - STALE WORDS: "Two things to put to him first… not yet asked". (1) is answered: no live walk goes to GitHub, and one over about 15 minutes goes to Claude's cloud (D4008, D4424). My reading is that (2) falls with it, as the walk rules were rewritten with D4424.
   - STALE WORDS: "beside two Sonnet walkers". Now a fresh Opus walks and signs off, with a second Opus at medium and high risk (D4342, D4365).

2. **SQN-MOVE-INPUT-SILENT (held): OPEN.** `engine/publish.ts dayFilingFingerprint` still lists only `inputsOnFirstDay(UNIT)`. Out of reach today.
   - STALE WORDS: "for the multi-squadron branch". That branch is live.

3. **BOARD-INPUT-POPUP-ASKS (held): FINISHED.** `ui/InputWindow.tsx askClose` asks for ✕, Escape and the grey surround.
   - Homes: `src/ui/msq-guard-discard-popup.test.tsx`; D3442 on the design and People & accounts pages.
   - STALE WORDS: "OPEN until that is live". It is live. [INPUT-WIN-SCHED-ASKS] (index line 95) says it closes with this one.

4. **SIGN-OFF-SMALL-SEEN (held): OPEN.** Checked in the code: (1) the 32-bit fingerprint `fp` stands; (7) `undo-wire.ts inputDayOf` still takes the first day. The others were not checked, so OPEN.
   - STALE WORDS: "For the multi-squadron branch: (6)". Now live code, still out of reach.

5. **QCARD-BIG-BUTTONS (held): OPEN.** No D4346 anywhere in `src`; `AskCard.tsx` and `27-ask-card.css` still carry D3614, for the Discard card alone.
   - STALE WORDS: "the multi-squadron branches hold his earlier pick… When they meet main". They have met.

6. **PHONE-SMALL-FINDS: OPEN.** All three are still in the code: two `drawer-row`s with no gap rule between them, `.ml-figs` overflow hidden, typed ↶ ↷.
   - STALE WORDS: "(1) once multi-squadron is live: its branches rework the same menu". Point (1) can be built now.

7. **SANS-EDGE-OVER-FOOT: OPEN.** The foot is still z-index 2 (`25-inputs-calendar.css:516`) and `.puck.san::after` still stands. Never checked on `main`.

8. **GITHUB-SHRINK: OPEN.** The switch is not done. `github-backup-2026-12-06.git`, `rehearsal-talon.git` and `keep/talon` are all on D; keep all three.
   - STALE WORDS: "waits for the multi-squadron batch to be merged live", "after 826 is merged live". Done. It now waits for a quiet moment, every chat's work merged or carried over, and his go.

9. **COPY-CLEANUP-STEPS: PART.** The guard hook and the delete steps are live.
   - Still open: the weekly sweep and its report; helpers' own worktrees; the folders for the next list. Of those, 303, 308, `353/rc5-astra`, `353/build-2f5a9b3`, `355/build-ecd5627`, `358/look` and 583 are still on D (the other `353/` copies not looked at).
   - STALE WORDS: "live on his merge live". It is live.
   - STALE WORDS: "D:/r500-design, D:/r517-d2 … once pull request 1021 is live". The work is live, so both can go on the next list.
   - STALE WORDS: "launch.json still holds lwsmall-237". The entry is gone.

10. **BELL-KEYS-INTO-LIST: OPEN.** `BellList` never takes the keyboard. The `topstate.ts` head comment ("Nothing in it changed") is still there. I found no test that would notice `main.tsx` ceasing to load `ui/escape` first (a quick search only).
    - STALE WORDS: "[BELL-ESC-KEYS] of the multi-squadron branches' backlog". It is in this backlog (line 1343).

11. **TRAFFIC-PERM-MSQ5: FINISHED.** `Modals.tsx airEditable` asks `canEditSched()`, which is `maySchedEditPage()` (`state/auth.ts:44`).
    - Homes: `src/ui/msq-traffic-viewonly.test.tsx`, `docs/file-map.md`.

12. **LW-LEAVE-KINDS: OPEN.** No MAT, NPM, ADL or OTL in `src`.
    - STALE WORDS: "The plan waits for the multi-squadron work", "built once the multi-squadron work is complete". The squadrons part is live; whether the later batches count is not mine to say. The two readings before step 4a are due whenever the build starts.

13. **LW-NIGHT1223-OLDER: OPEN.** In the code: 4 (`Matrix.tsx:4937` hides the tracker, never clears it), 5 (`PersonWindow.tsx:278` offers the figure with no row check), 8 (`postOut` and `postOutProblem` do not ask whether the callsign is taken; `undoPostOutProblem` does), 10 (`SelectSheet.tsx` never asks `warBand`), 11 (no month line found in `design-practices.md`). The screen points were not checked.
    - STALE WORDS in 10: "the multi-squadron branches change that file". Live now.

14. **DOC-WARNING-WORDS: PART.** A, B and C are built and live, and the full check is done (`docs/handpass/2026-12-11-draft-count-and-doc-words.md`).
    - Still open: one line only, chat 590's (Logout after the warning: the page reloads about 4 seconds later and wipes a name already typed). TALON's Logout is absent from the Power Apps build (`Drawer.tsx:164`), so it looks like D4182's "accept, do not fix", but nobody has marked it so. Once marked, the item is FINISHED (homes: that sheet, `docwarning-words.test.tsx`, the Inputs page).
    - STALE WORDS: "Left: one FULL check", "Place: the hosting trial's branch". That branch is merged.

15. **MAIN-REPEAT-RUN (held): OPEN.** Nothing of it in the workflows. His go is recorded.
    - STALE WORDS: "made once the multi-squadron build is live". Due now.

16. **TEST-DIET: PART.** Live: fast searches, the two slow tests, nine repeats removed, the completeness guard, long parts first.
    - Still open: `msq-guard-open` (658 s in `unit-times.ts`); the side-by-side PC script and lock folder, for a private date; 16 Dec's low points (a) and (c), both seen in the code, and (b) and (d), not checked; the title "LL with the PO tag" (`step4-leavewar.spec.ts:477`).
    - STALE WORDS: "pull request not yet merged", "[997] waiting for his merge live", "[flash test] not live", "to build with the first fixes". All live.
    - STALE WORDS: "`fable4()` keeps a 'hunter' branch". It no longer takes one.

17. **ASTRA-LOOK-BACK-FAULTS (held): PART.** Live: R2-1's signature half and one half of the note-history fault. The last recorded run (23 Dec) has R1-5, R1-6 and R1-7 cured; the briefs page says R2-10 is cured on the day count's branch.
    - Still open: the rest of OIL, the published record and accounts, his two parked questions, and the walks. I found no build of the three plans.
    - STALE WORDS: "on `claude/msq-faults-486`". Live code now.
    - STALE WORDS: "(5) once pull request 965 is live". Live 27 Dec, so striking the reads is due.

18. **CHECKS-TIDY (held): OPEN.** Seen: `perf-port.cjs:72`, the address list written three times, "about 6 minutes" in both shipping files.
    - STALE WORDS: "Once the multi-squadron batch is live, not before". Due now.

19. **SECRETS-HISTORY-DOWNLOAD: PART.** The fix is live, its trap in `gates-and-deploy.md`.
    - Still open: read the next whole-history runs, then cut the 45-minute limit.
    - STALE WORDS: "fix on chat 364's branch". Merged. The item never says the scan is switched off (D3988), so the rest waits for [SECRETS-SCAN-OFF].

20. **DOCS-GUARD-LEFTOVERS: PART.** (1) to (4) are live (`deploy.yml:202` lists `docs-guard.yml`).
    - Still open: (5), (6), the two guide sentences, (b) to (e), and the check when the project goes private.
    - STALE WORDS: "Watch, pull request 826 … 8-minute limit". Merged; the limit is 15 (D4519).
    - STALE WORDS: "`deploy.yml` gains one line… waits for his merge live". In.

21. **VERCEL-NOT-CHASED: PART.** The handoff skill already says GitHub preview.
    - Still open: rewriting the old Vercel recovery steps in `gates-and-deploy.md`, marked history there, with [VERCEL-CATCH-UP].
    - STALE WORDS: "Left: … the session-handoff skill's Vercel preview link". Done.

22. **SANS-ANSWERS-ROUND3: PART.** (a), (b), (d) are settled; (e) is [SANS-SIM-NAMES].
    - Still open: (c), ruled and not built. `ui/board-html.ts:574` still draws an empty cell for BRIEF and DEBRIEF. Also the tidiness note.
    - STALE WORDS: "not built until he answers". He answered as recommended on 28 Nov (D2901).

23. **ACCOUNT-STATUS-TOLD: FINISHED.** Every kind of change is written (`state/acctlines.ts`, `state/notices.ts`), the brand-new man included (D3328).
    - Homes: `leavewar/msq-acct-lines.test.ts`; `notifications-register.md` row B14; the People & accounts page.

24. **MSQ-FABLE-REVIEW: PART.** The sign-in table, the first reads and the screen check are done.
    - Still open: (i) a Quals edit of initials, flight or remarks leaves no history line (`changelines.ts PERSON_FIELDS` still lacks them); I found it in no other item. (ii) The refreshed ranking of what Fable has not read, his call. (iii) Fable's six shape notes on the Leave War, S1 to S6, in the 21 Nov brief and, by my search, in no item; `lwUndo` and `lwRedo` are still exported.
    - Settled: a master admin's live controls (D4217, [MASTER-ROW-GREYED]).

25. **MSQ-FIXREAD17-OPEN: PART, one line short of finished.** By the 5 Dec census, 30 of the 35 are fixed. K2 and K3 are now closed too, held by `state/msq-k2-k3-memory.test.ts`. His questions are answered (D2243). The Havoc lead is, by my reading, answered by D4242 (`leavewar/deleteposting-restore.test.ts`). The Tracker half is under the Refresh card (lines 1929 and 1848).
    - Still open: A3 only; I found no other home for it. Text to file in **[DB-STEP]**: "People made on a shared store before its first boot belong to no squadron. The first boot must give each one a squadron." C10 is a measure I found no later record of; drop it or add it there.
    - STALE WORDS: the heading "not yet fixed"; "K2, K3 → the database step"; "B7 unbuilt". All closed.

26. **MSQ-PLAN-AUDIT: FINISHED.** R8 and R12 are answered and built (D2245, D2246, narrowed by D2806 and D2816). The kept-back points are named in [MULTI-SQN-DESIGN].
    - Homes: the reshape plan §19 and §19b, the sheet `2026-11-20-msq-plan-audit.md`, `reshape-c5-sign-boxes.test.ts`.
    - STALE WORDS: "Left: R8… R12 put to him".

27. **MSQ-FIXREAD10-LEFT: PART.** Done: (4), (5), (6), (8) and the calendar half of (3).
    - Still open: (1) lines dated minutes ahead, for the database step; (2) the gate does not check whether a war line says approved or refused (`leavewar/sync.ts:2047` says so); (3) the phone test "the pinned dates row follows…", for which I found no later fix; (7) a remote edit and Undo, database step; (9) whether Balances shows a deleted man's OIL. The page's people list has no check for a deleted man, so (9) still needs a look.

28. **SEED-UNDO-DROPS-ACCOUNT: FINISHED.**
    - Homes: `undo-wire.ts asRead`, `msq-undo-first-write.test.ts`, `msq-undo-one-question.test.ts`, `undo-contract.md` (about line 361).
    - STALE WORDS: "not live", "whichever way he chooses". Live, and chosen (D4590).

29. **MSQ-FIXREAD4-OPEN: FINISHED.** The read it calls owed was done on 19 Nov: fix read 5 covered claims 1 to 4 and `44426c5c0`. The fix commits I checked are in.
    - Homes: the sheet `2026-11-18-multi-sqn-b1.md` (Fix read 4 and 5), the `multi-sqn-fixread4-*` tests, D2218.
    - STALE WORDS: "a fresh read owed".

30. **QUALS-SANS-ASK: OPEN.** I found no D4421 build around `WIRED` in `QualsPage.tsx`; the source still says six are wired. It goes with [ASK-TWICE-AMBER], whose index line says not built.
    - STALE WORDS: "on `claude/msq-guard-496` until it is live". Live.

31. **DATECAL-GLIDE-TEST-FLAKE: OPEN.** Step 2 is not built: `DateCal.tsx` still settles after 110 ms and counts from the row in the band.
    - STALE WORDS: "waits for the Escape redesign". Live, so it can start.
    - STALE WORDS: "A fix already waits: pull request 802… open", in the item and the index line. It merged on 20 Nov.

32. **DB-SECURITY-ROLES (held): OPEN.** The database step.

33. **CODE-APPS-RESEARCH: PART.** The Power Apps build already moves the zoom script to its own file and shows documents another way (`powerapps/vite-plugin.ts`, `ui/DocViewer.tsx`).
    - Still open: his documents choice (I found no ruling); the Retry's page list (`pagedownload.ts` still fetches it); the change counter and half-save repair; one place for field names; the alerts question; folding the rest into the move plan.
    - STALE WORDS: "Nothing in it is built", "the hosting trial itself still waits for his word (D1682)". It started 3 Dec (D3076).

34. **MULTI-SQN-DESIGN: PART.** The squadrons foundation is live.
    - Still open: detachments; borrowing and shared waves (D4566's turned tests with it); Transfer to Sqn; the "Generated" time label; the two D2205 notes (the save not yet sent, not checked; and `docPick mine()`, unchanged in `docs.ts`); Undo of a formation two squadrons may change.
    - STALE WORDS: "D2205 (…unbuilt)". Built (`ui/signin-hold.test.tsx`).
    - STALE WORDS: "P4 — two questions for him then". Answered (D2310, D2311).
    - STALE WORDS: "red team next", "batch 1 is built only after his look", "The build last, at the database step". All past.

35. **HOW-WE-WORK-MOVE-REST: OPEN.** By a rough match on line openings, 15 of the 18 lines I compared are still on the page; the other three were reworded or have gone. `shipping.md:38` still cites D1930.
    - STALE WORDS: "waiting for the multi-squadron branch", "[D6] once pull request 1022 is closed". Both branches' work is live, so nothing I found still blocks the job. The line counts need taking again.

36. **WHEN-NEEDED-GUIDE-SIZE: PART.** Ways (1) and (2) are done.
    - Still open: the platform section's history (waits for [DB-LIMITS-TEST]), way (3), which is his to call, and the listed low points.
    - STALE WORDS: "It stood at about 75,000 bytes … three sections held 11,000 to 18,000 each". The guide is now 90,314 bytes and has been re-divided.

#### Where I differ from the 26 December census
It lists [MSQ-FIXREAD17-OPEN] as finished. I hold it back only for A3's missing home. On the others of mine it names, I agree.

#### Also seen
The Leave War rules page, line 179 (D4242), still says "Built on round 15's branch, not live". Its build commit is in this branch. Changing it is a rule's words, so not this job.

#### What I took on trust
- Test results as their sheets record them, and the 23 Dec run of the look-back tests.
- Screen faults I could not read in code, including the Tab fault in item 5.
- That GitHub's settings are as the notes say.

Rulings I looked up or met myself: D3988, D2901, D4242, D4182, D4183, D3469, D3953, D4008, D4424, D4365, D4342, D2245, D2246, D2310, D2311, D4612, D4613.

The finds below come from reading the code or the item, not from pressing the app. All are already in the backlog.

FIND 1 | TODAY | anyone signed in ; Inputs, a date calendar ; press the month and year title, then hold the down arrow on the year list: years can be lost (measured 23 Dec, code unchanged)
FIND 2 | TODAY | an admin ; Quals ; press Edit quals, then ✕ on SANS once: it goes at one press | D4421: ruled, not built
FIND 3 | TODAY | an admin ; Scheduler Board ; put men on an AMT row, then rename it BRIEF: they vanish from the row | D2901: ruled, not built
FIND 4 | TODAY | an admin ; Quals ; change a man's initials or flight, then open the change history: no line | D338: breaks it
FIND 5 | TODAY | an admin ; Scheduler Board on Friday ; change the start time of a Wednesday to Friday input, then press Undo: the board jumps to Wednesday | D672: breaks it
FIND 6 | NO PRESSES KNOWN | the browser's document store must fail first; then Logout, a name typed at sign-in, and a reload a few seconds later wipes it (seen by a walker 25 Dec; the web build only)
FIND 7 | TODAY | an admin ; Leave War ; open the window of a person with no row on the grid, then press his OIL figure: the window closes and nothing opens
FIND 8 | TODAY | an admin on a phone ; the ☰ menu ; open the menu: "Switch to the member view" and Logout touch
FIND 9 | NOT TODAY man-moved
FIND 10 | NOT TODAY man-moved
FIND 11 | NO PRESSES KNOWN | a hand-made command: a Leave War bell line saying approved where it was refused is not checked by the gate
FIND 12 | NO PRESSES KNOWN | changing a posting that has run, after his callsign was taken: read in the code only
FIND 13 | NOT THE APP | the stale words listed above in `OUTSTANDING.md`, and "not live" in `.claude/rules/decisions/leave-war.md` line 179

(FIND 9 is SQN-MOVE-INPUT-SILENT; FIND 10 is LW-NIGHT1223-OLDER, point 10.)

## older-2

### Report: older-2.txt, chat 618's records check

I read all 631 lines of the part. That is 19 items. I changed no file, and ran no test, build or browser. Every verdict below rests on reading the code, git or the records on this branch, unless I say otherwise.

**Totals: FINISHED 0. PART 13. OPEN 6 (one of them held). Nothing in this part can leave whole.** The biggest cuts are inside [FABLE-READ-FAULTS] and [UI-SLEEK-PASS], where whole paragraphs are spent.

#### One line for each item, in order

**1. [HOW-WE-WORK-LEFTOVERS]: PART**
- Built: point (3). D3422, D2999 and D3070 are marked spent in `DECISIONS-ARCHIVE.md` (lines 909, 739, 906).
- Open: point (1). All four product rules still stand under "App-wide product rules (to move to their area pages)" (`how-we-work.md` 192 to 196), and moving them is his word.
- Open: point (2), the two smaller moves. I did not find them done.
- STALE WORDS:
  - "once [RULES-PAGES-TIGHTEN] closes": it has closed (`OUTSTANDING-ARCHIVE.md` 9086).
  - "the OIL and the People & accounts pages had 8 and 25 bytes of room": both now stand exactly at their limits, 23,158 and 66,857.

**2. [SPENT-LINES-CLEANUP]: PART**
- Built: steps 1 and 2 are live (pull requests 1003 and 1013).
- Open, (a): the 13 skipped lines. I checked four. D1938 is still cited on the Scheduler page (line 91) and the Leave War page (31), and D662 on the Inputs page (234), though both rulings are archived as spent. The general page's "A converted rulings page" line also still stands. I did not check the other nine.
- Open, (b):
  - Scheduler line 213 still says "live 27 Nov 26 … Fable reading after 30 Nov".
  - Scheduler line 160 is the one that quotes the old take-back sentence.
  - The full rows D2390, D2391, D2394, D2560, D2564, D2565 and D2578 still say "not built". D2388 (`decisions-full/inputs.md` 29) says it too, though built, and the item does not name it.
- Open, (c): the comment above `daySansSeats` (`engine/avail.ts` 99 to 100) still says "unless the row flies". The code is right.
- STALE WORDS: "each re-checked … once the branch changing it merges", and the list of open branches. The multi-squadron batch, `draft-count-handover-360` and `pc-places-book-391` are all merged, so **the job is unblocked now**.

**3. [PLAN-AHEAD-ACTIVE]: OPEN**
- Not built. `people-accounts.md` 103 still says "until [PLAN-AHEAD-ACTIVE] makes it their main door".

**4. [PO-SECOND-POSTING]: OPEN**
- Not built. `people-accounts.md` 166 says "today the second replaces the first at once", and `store.ts` `postOuts` still holds one record a person.
- STALE WORDS: "Today, on the live app too" and "once the multi-squadron batch is on `main`". It is on `main` now, so **this item's turn has come**.

**5. [RECALL]: OPEN**
- A later feature, on his word. I did not check the Quals ✕ line. Archiving moved to Admin → Users (`people-accounts.md` 136).
- STALE WORDS:
  - "Quals ✕ … `QualsPage.tsx` archives with no question today": that page no longer archives.
  - "`[POST-OUT-OUTCOMES]` builds the overseas return": built and archived.

**6. [XFER]: PART (the milestone itself is open)**
- Built: the groundwork.
  - Pending and closed upchits follow the move (`state/inputsqn.ts`, `ui/MedicalView.tsx` 201 to 206).
  - The "leave across his move" refusal (`ui/inputedit.tsx` 176).
  - The way C posting sheets, with Post out and Post in on Admin → Users.
- Open:
  - No screen moves a man (`cannot-happen-today.md`, `man-moved`). "Transfer to Sqn" is left off the sheet on purpose (`OutcomeChips.tsx`).
  - The two sentences of D2904, the squadron's name on the Outgoing tag (D3304), the Tracker course that goes with him (D2842), borrowing, communities and the split by aircraft type.
- STALE WORDS: "an upchit closed before the move stays on the old tab (today it moves)": it stays now. I did not check "unapproved leave … (today stranded)".

**7. [USER-GUIDE]: PART**
- Built: the F-16 guide, live.
- Open: the main guide, the F-16 schedulers' answers, and **one correction that is now due**. The guide still says "Filing nothing raises nothing." (`docs/squadron-guide/logic.json` 463), while the app says "or with nothing filed" (`ui/logic-html.ts` 195).
- STALE WORDS: "Stale once pull request 850 is live" and "Rebuild … after 850 merges". It has merged.

**8. [APP-SPEED]: PART**
- Built: step 1, the hidden timing readout, live (pull request 840, then 1019's figure fixes).
- Open: his figures from the slow office computer, steps 2 and 3, the readout's removal (4), and the waiting ideas.

**9. [REPO-TIDY]: PART**
- Built: (1) as first done.
- Open:
  - (2) moving the walk pictures out, his choice, now tied to [GITHUB-SHRINK].
  - (3) `C:\dw1106`, `C:\db1106` and `C:\da1106` are still on disk (57, 67 and 3 MB), each link to be removed first.
  - `Raptor-ui4` and `Raptor-ui4b` are still in the projects folder.
  - The copies have grown back: 136 working copies are listed today.
- Not checked: whether the archive pass of batch 1's finished items was ever done.
- STALE WORDS:
  - "`D:\Raptor-edge`", "`D:\rsp-cc`" and "`D:\rsp-cc-hook.log`": gone. Only the empty `C:\d` is left.
  - The three folders "kept on purpose" are gone.
  - "Raptor-tj … removed": a folder of that name stands there again.
- **See "Lost?" below about the iPhone guide.**

**10. [FEATURE-WISHLIST]: PART**
- Built: the Insights items, the Inputs calendar, Tab order, the stylesheet split, the Tracker file split, [INP-TILL-STALE] and [WORKSPAN-NEGATIVE], all archived.
- Open: the Tracker expansion, the detachment modes, the progress graph (held by D774), caps and ops limits (paused), and what is left of the workflow pass.
- STALE WORDS:
  - "the multi-squadron build last": it is live.
  - The D495 "Original order" list, the D567 "Cancelled priority" and the D585 "Historical pause" are all spent history.
  - "Codex plans and builds … until the reset (Monday 5 Oct)": spent.

**11. [CAPS-OPS-LIMITS]: OPEN**
- Nothing in the code. Paused by D2186 until he calls for it. Its design and questions stay.
- STALE WORDS: "after the multi-squadron design". That work is done, but the pause still stands.

**12. [UI-SLEEK-PASS]: PART**
- Built: word rounds 1 to 4. From round 4's walk, points (1) and (4) are also fixed, by pull request 843:
  - (1) The note's box breaks a long word (`ui/toast.ts` 367).
  - (4) The Board's Ground Programme row no longer lags (`ui/dayswap.ts swapKidsAround`, `board-heldpanel.test.tsx`). Home: `docs/handpass/2026-11-25-r4-walk-faults.md`.
- Open:
  - The bell saying every change (D2600): `notices.ts firstTwo` still writes "and N more changes".
  - The other counts (D2603), and D2601's phone alert.
  - Point (2)'s bell wordings.
  - Point (3)'s small-letter "leave war" lines (`WarSheet.tsx` 24 and 27, `Matrix.tsx` 865, `interactions.ts` 2067).
  - The design record `DESIGN.md`, which does not exist, and the seven style rules.
- STALE WORDS:
  - "(1) **Found, not fixed**" and "(4) **Found, not fixed**": both are fixed.
  - "Agree the order first with … (pull request 825) and … (pull request 826)": both have merged.
  - "`[ALL-AVAIL-AS-MEMBER]` merges": done.

**13. [NO-ASTRA-LIST]: OPEN (held)**
- Each row is his to call or drop, so it stays.
- STALE WORDS:
  - The 22 Dec row, "a fresh Fable's read … OWED, not dropped": **that read was done.** It is the Fable seat of the full check, `D:/raptor-work/614/reads/3.md`, "may be struck off, less the five files skimmed". The five: Matrix, InputsCal, FloatWindow (with `floatwin`), winorder and blockedwords. That report stands only on D:, and the project's own sheet does not mention it.
  - The three approved builds, "waiting for his "merge live"": merged.
  - The drawing check wording, "not yet in the guides": it is in (`bug-check-order.md` 819 and 999, `walk-scripts.md` §10).
  - "out of allowance until 27 Dec 26": passed.

**14. [MSQ-MIDNIGHT-CLOCK]: OPEN**
- Built: only its side finds of 23 Dec, the box put down at midnight (`ui/pagemove.ts`, stated in `ui-contracts.md` 1225 to 1233).
- Open: the full list of windows, points (a) to (d), and the clock. `state/units.ts` 55 still reads the device's own date. It all waits on a moved man, a detachment or the database step.
- No stale words found.

**15. [BELL-WORDS-CLEAR]: OPEN**
- `notices.ts` 1355 to 1369 still writes "taken back", and `scheduler.md` 594 says "built today: struck". All his answers are given.
- STALE WORDS: "A job of its own, after the SANS one". The SANS one is live, so **it is ready to be drawn and built**.

**16. [R3W-CHECK-LEFT]: PART**
- Built: Q1, Q2 and Q5 (D2947 to D2949).
- Open:
  - (2) Scheduler line 219 still says ""overlap" replaces "misses" everywhere".
  - (2) The database step's S2 and S4.
  - (3) The walkers' older leads, never reproduced. I checked only one: the ALL AVAIL count's words are unchanged.
  - (4) His one question on who a refusal names. Point (a) stands (`inputedit.tsx` 176), and (b) stands (`signedOut`, 2389 to 2394, leaves out a man with no sign-in).
- STALE WORDS: "(1) at his look of pull request 867": merged. (4)(a) needs a moved man, so it cannot be met today.

**17. [FABLE-READ-FAULTS]: PART**
- Settled, and can be cut:

| Part | Why it is settled |
|---|---|
| Seven of the eight faults, with OIL F2 | Live, pull request 820 |
| (b), (e) | D2313, pull request 824 |
| (c) | Ruled |
| (f) | Fixed |
| (i), (o), (p) | Pull request 825 |
| (k) | D2341: the line is gone |
| (n) | `sync.ts withUsOn(UNIT)` reads that squadron's own postings; `with-us-one-posting.test.ts` |
| (u)(3), (u)(4) | `perms.ts` 5380; `people-settings-commit.ts` 475 and 499 |
| (v) | D2394, D2420 |
| (w)(2) | D2391; its two tests now pass as ordinary tests |
| (x) | All built, though the rulings' rows still say "not built" (item 2) |

- Still open:
  - (a) LATE for a man added from the schedule. Not checked.
  - (d) Switching plans and a rejected row. Not checked.
  - (g) Readers on today's SANS tick: the Inputs calendar's opened day (`InputsCal.tsx` 1203 to 1209, 1376), the people picker (`PeoplePick.tsx` 30 to 33) and the Leave War's Available rows (`availrows.ts` 146).
  - (h) `pendlist.ts qualsLine` still takes the newest line whatever its direction.
  - (j) A question for him: no answer found.
  - (l) `sanPo` is still not held by the save check.
  - (m) and (s) Both still run as known failures (`allavail-sans-posted.test.ts` 371, `fable-r4b.test.ts` 125).
  - (q) The count chip in a front seat. Not checked, and no test found.
  - (r) The crew lists, ALL AVAIL and the sign-off boxes are done (`crewOf`, `crew-with-us.test.ts`). The SANS availability count (`html.ts` 1096) and the Inputs calendar's list still use the plain roster.
  - (t) The old comments still stand (`perms.ts` 1470, 1495, 1503).
  - (u)(1) An admin can still erase most bell lines of his own man, a hand-made command.
  - (u)(2) `sansunfiled.ts` 181.
  - (w)(1) The speed measurement.
  - Leave War F2 waits for the database step (D2315).
- STALE WORDS: "pull request 825, not merged", "His look and "merge live" owed", "OWED: the walk …", "OWED: the bug check (FULL)", "waiting for his look", and (x) "TO BUILD". All of these are done and live.

**18. [MSQ-S4-WALK-OLDER]: PART**
- Settled: (c), a tap outside with the card up closes the card only (his D3225, `askcard-off-card.test.tsx`).
- Open:
  - (a) Room kept for the longest line (D2809). Not built: `bidpicker.css .po-line` keeps no height.
  - (b) A master admin still gets "Delete Saber?" (`BidPicker.tsx` 1340 opens the card without asking).
  - (d) Mixed focus rings. Not checked.
  - (e) "Cancel" against "Close" still differs (`BidPicker.tsx` 974 against 1680 and 1796). The rest of (e) not checked.
  - (f) `PostOutSheet` still takes a `date` it does not use, and old walk scripts still press the removed buttons.
- STALE WORDS:
  - "D2809 (recorded on the batch branch)" and "the same on `main`": both live now.
  - "two dead rules at the top of `ui/postout.css`": I did not find which two.

**19. [CHECKS-NOT-RULES]: OPEN**
- None of the checks (1), (a), (b), (c) or (d) exists in `scripts/` or `.claude/hooks/`. The test guard is dropped (D4503).
- STALE WORDS:
  - "report-only while pull request 826 is open" and "optional on `main` while 826 is open (D3003)": it has merged.
  - "build after the 21 Dec allowance reset": passed, so (c) and (d) are free to start. The rest still wait for [GITHUB-SHRINK].

#### Lost?
[REPO-TIDY] says the uncommitted iPhone guide pictures and `iphone-guide.mjs` were first copied whole to `D:\Raptor-leftovers-2026-11-22`, and that whether he still wants the guide "stays his question". That folder is no longer at the top of D:. The working copy they came from is gone, and git holds no such script on any branch. I did not search the rest of the disk or the recycle bin.

#### New loose end, filed nowhere I could find
From Fable's owed read (`D:/raptor-work/614/reads/3.md`), marked "later, read not tested". On the Leave War, a block Delete over a day whose approved leave is kept counts that day as "left", though the bids under it were removed. Suggested home: the Leave War's small fixes.

#### Checked, and only assumed
- **Checked in code or git:** everything above with a file and line, and the merges of 820, 824, 825, 826, 835, 840, 841, 843, 850, 852, 858, 867, 965, 1003 and 1013.
- **Assumed:** that tests now written as ordinary tests pass. I did not run them.
- **Rulings I looked up myself:** D2313, D2327, D2328, D2388, D2390, D2391, D2394, D2560, D2564, D2565, D2578, D2809, D2947, D2948, D2949, D3225 and D3304.

#### Finds
All of these are already filed in the items above, but for 9 and 13. None was pressed by me.

FIND 1 | TODAY | Saber (admin) ; Inputs, then the man's own bell ; change three or more things of a man's input in one save, sign out, sign in as him, open the bell: it reads "and 1 more change" | D2600: ruled, not built
FIND 2 | TODAY | Saber, then the man, then Saber, then the man ; Leave War, then the bell ; approve a bid, the man reads his bell, Saber puts it back, the man's bell reads struck and "taken back" | D2437: ruled, not built
FIND 3 | TODAY | Saber ; Leave War, posting sheet on a phone ; open Post out, pick Delete: the choices move under the finger | D2809: ruled, not built
FIND 4 | TODAY | Saber (master admin) ; Leave War, his own day ; Post out, Delete, press "Post out": "Delete Saber?" still comes up, though the sheet says he can't be deleted
FIND 5 | TODAY | an admin ; Leave War ; post a man out again when his SANS posting has already taken effect: the first posting is lost at once | D4420: ruled, not built
FIND 6 | TODAY | an admin ; Quals, then Leave War ; take a man's SANS tick off, then look at a past day he was SANS on: the Available row counts him (read in code)
FIND 7 | TODAY | an admin ; Leave War, Quals, Admin → Users ; post a man out as SANS, once it has run untick SANS, archive him days later: he drops out of ALL AVAIL for the days between (test kept as a known failure) | D327: breaks it
FIND 8 | TODAY | an admin ; Quals, then Leave War ; tick a man SANS, the same day post him out as SANS from an earlier date: the days between do not count as SANS (test kept as a known failure)
FIND 9 | NO PRESSES KNOWN | block Delete on the Leave War counting a day as "left" though its bids went; read by Fable, not tested
FIND 10 | NO PRESSES KNOWN | an admin's hand-made command can erase a bell line of his own man; waits for the security review
FIND 11 | NOT THE APP | `raptor-port/docs/squadron-guide/logic.json` 463, with the guide's page and PDF: the SANS line is untrue since pull request 850
FIND 12 | NOT THE APP | `raptor-port/src/engine/avail.ts` 99 to 100 and `raptor-port/src/state/perms.ts` 1470, 1495, 1503: comments that no longer match the code
FIND 13 | NOT THE APP | the full rows D2388, D2390, D2391, D2394, D2560, D2564, D2565 and D2578 say "not built" of what is built (D2388 is the one not yet named in the backlog)
HIS TO DECIDE: whether he still wants the iPhone guide of 29 Oct, as the only copy named in the notes is no longer where they say.
