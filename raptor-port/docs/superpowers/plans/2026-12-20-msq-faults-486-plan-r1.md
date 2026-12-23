<!-- Chat 486: design and build plan by a fresh Fable, 20 Dec 26, as handed back; the host's decisions follow at the end -->

# Design and build plan: R1-2, R3-1, R3-5, R6-4 and the crew lists (D4247)

No file changed, nothing committed, no server or browser. I ran four of the five tests, one file at a time, and all four are red as described below. I did not run R1-2.

Your addition is followed:
- **Lines 550–710 of `leavewar/sync.ts`:** nothing is planned there. My edits sit at about 908–933, 1481–1515, 2194–2356 and 4630–4640.
- **Chat 485's files:** none needs a change. The plan only reads `getState`, `windowFor` and `worldUnit` from `leavewar/state/store.ts`, through imports `sync.ts` already has.
- **D4242:** no shared helper with "has the Delete run", and no change to when a Delete posting refuses leave.

## 1. Causes

| Piece | Verdict | Where |
|---|---|---|
| R1-2 | As reported (read, not run) | `leavewar/sync.ts askFiledOil` calls `setOilList` with no `unit`. `ui/OilDayList.tsx listUnit` then takes the reader's first live holiday line with exactly those dates, so `NOTICES` order decides. `ui/oilday.ts saveOilDay` writes to that squadron. |
| R3-1 | Corrected in one point | `oilPendingFor`'s `filedByHim` already asks `mayEditInput(row)`, but `state/perms.ts mayChangeInput` passes any admin in force whatever the squadron. `bellOn`, the shell's bell and `bellTap` all read that list. `oilTap` then gets "cannot enter 149" and opens the window where he is, the road meant for a moved man's own input (D2621). `oilTap` needs no change once the list is right. |
| R3-5 | As reported | `state/notices.ts holidayLineOn(pid, iso)` matches any live holiday line of his by date alone, and `bellTap` drops every question on that date. |
| R6-4 | As reported, one correction | `engine/avail.ts availByWave` is not itself at fault: it reads `rosterShown`, which reads `engine/faceattrs.ts rosterIds`. `rosterIds`, `ui/palette-html.ts rosOn` and the own-people half of `engine/publish.ts signPeople` all read home on the day plus today's archived flag, never a post-in date. |
| D4247 | Checked | The same three readers never read a posting date. A posting set ahead, or held, changes nothing in them until it runs. |

What the runs showed:
- **R3-1:** lit, pending, question and window are all true on 142 in both cases. The moved-man half passes.
- **R3-5:** only the last assertion fails; the second tap, with a 142 line, already opens the list.
- **R6-4:** 12 failures, all on 16 Jul (three men × CUR CK, Available all day, both crew lists). 17 Jul and ALL AVAIL pass.
- **R6-3:** fails only on the held-state assertions D4247 overturned (pilots 4 not 5; 3 not 4). After the posting runs, the count is the same as while held.

## 2. The design

**One body for "is he with us on this day".** A new `withUsOn(unit, iso)` in `leavewar/sync.ts` returns a per-man test. It is the membership part of `availableFor`, moved whole:
- gone from his delete date;
- an archived man with no war row is gone from his archive date;
- otherwise read from his saved posting laid the one way (`windowFor(posting, true)`): post-in date, earlier stints, posting-out date;
- a SANS posting, run or still ahead, closes no window;
- the SANS-flown-before-archive stretch (`sanPo`) still counts.

It does not ask home (the roster walk did), ground crew, "SANS only when planned", inputs or busy hours. Those stay in `availableFor`.

**How it reaches the engine.** `engine/roster.ts` gets `setWithUs(fn)` and `crewOf(unit, iso)`, which is `rosterOf` cut by the installed test; placeholders are always kept. `wireLeaveWarSync` installs it beside `setSansAhead`. With nothing installed, `crewOf` equals `rosterOf`, so engine-only tests and the reference harness are unchanged. Three readers switch from `rosterOf` to `crewOf`: `rosOn`, `rosterIds`, `signPeople`'s own-people line.

**Speed.** The factory is called once per list. Each man costs one map look-up and one small window check. The map of war rows is kept by the identity of `getState().people`. No roster walk sits inside the walk.

**When the loaded war is not the schedule's squadron (n).** The body reads that squadron's stored postings (`storedPostings(unit)`) and never the loaded war's rows. Home comes from the roster walk, so a moved man's old stints cannot drop him. "Has a war row" for an archived man is read as "his stored posting has an end date", which is `setPeople`'s keep rule.

**Decision for you:** because `availableFor` reads the same body, its answer in this case changes from wrong to right. That is the posting half of R6-5. It cannot be held back without a second answer. Where the loaded war is the schedule's, `availableFor`'s result is unchanged.

**The bell.**
- R3-1: `filedByHim` also requires that the commit gate's own who-rule would accept his answer (`inputWhoProblemNow(row, row with that day answered)`). His own one-man input is not asked this, so a moved man keeps his question.
- R3-5: a holiday line diverts the tap only when that line's own list holds the input (`oilOpenOn(span.a, span.b, span.u)` includes it).

**R1-2.** `askFiledOil` names the war the filing was made on. Optionally, `listUnit` stops guessing from notices.

**Rejected alternative:** putting the post-in and posting cut inside `rosterOf`. One line, and every list would follow. But about thirty readers ask `rosterOf` other questions: Quals and Admin → Users (his place stays, D4247; access before post-in, D308), the filing pickers, the Medical tab, the gate. The Leave War's own roster is also built on homes, so it would feed itself.

## 3. Build plan, in order

Each task starts from its test, red, in its permanent home (section 5). Only Task 4 gets a mid-build review (D4054, D4082): it is an OIL-bearing move the rest depends on.

**Task 1 — R1-2** (`leavewar/sync.ts`, `ui/OilDayList.tsx`, `ui/topstate.ts`)
- 1a. In `askFiledOil`, take `const unit = WORLD_DOOR ? worldUnit() : pageUnit('own')` before the deferred effect and pass `unit` to `setOilList`. Leave the `open` computation as it is. Do not touch the `from`/`to` arguments on line 908: that is R1-6, another chat's.
- 1b. Recommended, yours to skip: `listUnit` returns `o.unit`, else the page's own squadron; the notice loop goes. No app opener relies on it once 1a and 1c are in.
- 1c. In `openNotice`, the fallback span hands `unit: hol.u ?? n.u`.
- 1d. A source-reading test: every `setOilList({` outside tests carries `unit`.

**Task 2 — R3-5** (`state/notices.ts`, `ui/topstate.ts`)
- `holidayLineOn(pid, iso, holds?)`: a line counts only where `holds` is absent or `holds(span)` is true. It keeps looking past a line that fails.
- `bellTap` passes `s => oilOpenOn(s.a, s.b, s.u || null).some(o => o.iid === h.iid)`.

**Task 3 — R3-1** (`leavewar/sync.ts oilPendingFor`)
- After a row's pending day is found, for a row that is not his own one-man input, skip it unless `inputWhoProblemNow(row, { ...row, oil: { ...row.oil, [hit.iso]: 0 } })` is null.
- Ask it last, so it costs nothing unless he has an unanswered input filed for others.
- Fix the stale note in `state/inputsqn.ts` (N9) saying no bell road opens such an input.

**Task 4 — the body, no behaviour change** (`leavewar/sync.ts`) — review after
- First write a characterisation test, green before the move: `availableFor` over a table of worlds (see section 5).
- Add `withUsOn` as in section 2, plus a one-line `sansPostingAhead(posting, iso)` used by both it and `availableFor`.
- `availableFor` keeps its ground-crew skip, SANS-planned check, inputs and busy checks, and replaces its two membership blocks with `if (!ours(id)) continue`.
- Every existing crowd test passes unchanged: `allavail-sans-posted`, `d2328-read`, `d2328-astra`, `d2328-r4b`, `onedoor`, `sans-from-date`, `sans-ahead`, `sans-unfiled`, `sans-planned-r5`, and the engine's `oil*` files.

**Task 5 — the hook** (`engine/roster.ts`, `leavewar/sync.ts wireLeaveWarSync`)
- `setWithUs` and `crewOf` as in section 2, installed with `setWithUs(withUsOn)`.
- Test: nothing installed gives `rosterOf`; installed, it is cut; placeholders are kept.

**Task 6 — R6-4 and D4247** (`ui/palette-html.ts`, `engine/faceattrs.ts`, `engine/publish.ts`)
- `rosOn`, `rosterIds` and `signPeople`'s first line read `crewOf(UNIT, iso)`. Engine diffs are that one token and the import, nothing tidied.
- Unchanged: the `keep` line, `SIGN_MORE`, the `!archived` filters, `slotBar`.
- Update the comments in `engine/avail.ts` and `engine/validate.ts`; no code change there.

**Task 7 — the other-squadron case** — its test (section 5), if you accept R6-5's half closing here.

**Task 8 — records**
- `docs/engine-rules.md`, `ui-contracts.md`, `feature-impact.md` (the seam: crew list, free all day, CUR CK and ALL AVAIL on one body), `file-map.md`.
- The backlog: (r), item 1 of [UNDO-REFRESH-ANSWERS], the four faults, R6-5's note.
- The "(not built)" wording on the People & accounts page is Astra's to rewrite (D4037).

**What each reader of `rosterIds` does, before and after:**

| Reader | Before | After |
|---|---|---|
| Working copy, "Available crew" and the day panel's free all day | Counts a man before his post-in date and after a posting date not yet run | Leaves him out on those days |
| `snap.ros`, frozen at publishing | Stored once; drawn on the published face; never compared | Versions already published keep their list. A day published after this build freezes the corrected one. Nothing reads pending either way. |
| `validate.ts issuedRoster` (about line 2131, Insights) | Published days use `snap.ros`; draft days use `rosterIds` | Published days unchanged; draft days follow the corrected list |

## 4. Roll-calls

### A. Openers of the OIL list

| Opener | Names its squadron | List and Save | Undo and Redo |
|---|---|---|---|
| `askFiledOil` (Leave War filing, several inputs) | MISSING | Follow the guess — the fault | Follow whatever was saved; right once named (the test presses both) |
| `tellHoliday` (holiday saved) | Has it (`first.unit`) | Has it, one prop to `saveOilDay` | Has it: the records are that squadron's inputs |
| `openNotice` holiday line | Has it (`span.u`). MISSING in its fallback, believed unreachable because a dead line stops the tap. | Has it | Has it |
| `ui/oilsign.ts` (first sign-off press) | Has it (`UNIT`, checked by `adminOfList`) | Has it (`holdSave`) | Has it |
| `ui/oilputback.ts` (version loaded back, put-back, switch plan) | Has it (`UNIT`) | Has it | Has it |
| The single question (`setOilAsk`) | Must not, because it is the input's own window and its squadron is the input's | Not the list | Not the list |

### B. The bell's OIL readers, by who is looking

The readers are `Shell.tsx` (lights), `bellOn` (lights), `bellTap` (opens), and `oilTap`'s re-check after a wait (resumes). All four read `oilPendingFor`, so they move together.

| Who | His own one-man input | An input he filed for others | Holiday divert (`holidayLineOn`) |
|---|---|---|---|
| Right kept (Plan held) | Has it | Has it: asked, its squadron entered first | MISSING: any line on the date diverts → Task 2 |
| Plan withdrawn | Has it | MISSING: lights and opens on 142 → Task 3 | Has it: 149's lines already left his bell |
| Plan cut to View | Has it | MISSING → Task 3 | Has it |
| Moved man | Must stay asked (D2621); has it, untouched | MISSING for his old squadron's shared filing → Task 3 | Has it: old lines left |
| Master admin | Has it | Has it: admin everywhere | MISSING, same as right kept → Task 2 |
| Admin in the member view | Has it | MISSING for another squadron's (asked whenever the members' switch is on); after Task 3 only his own squadron's | Must not divert: no holiday line is live in that view; has it |

Other ways the bell lights or a question opens:
- Unread lines and holiday lines: has it (`noticeLive` and its right check).
- An input's line told to him as filer: has it.
- Access requests and bug reports: must not change, a different matter.
- The Inputs List's "OIL?" button: has it, the page's own list.
- The OIL list's card: has it, the list's gate.
- A sign-off press: has it.

### C. Places that answer "is he ours on this day"

| Place | Today | The rulings' words | Here |
|---|---|---|---|
| Crew list, nothing picked (Pilots, WSOs) | Home that day, not archived today | D2328 "before his post-in date he is not ours"; D4247 "the crew lists" | MISSING → change |
| Crew list, a seat picked | Same list, then `slotBar` reasons | Same | MISSING → same change; `slotBar` untouched |
| SANS Avail section | Home that day, SANS that day | D2328 names a SANS man; D283 | MISSING → same change; a man posted out as SANS stays |
| Personnel band | Home that day | D2328 "a man" | MISSING → same change |
| Placeholders row | Always | — | Must not, because a placeholder is nobody's |
| Free-crew strip and day panel "free all day" | `rosterIds` | R6-4; D4247 "counts people" | MISSING → change; a published face keeps `snap.ros` |
| Day panel "Aircrew tasked", "Leave / downchit" | Men named on rows; away inputs | — | Must not, because they count who is named or away, not who is ours |
| CUR CK | Home that day, not archived | D2245 "the squadron's own people of that day" | MISSING → change |
| The other three boxes | Own people, then Plan holders and master admins | D2245 | Own-people half MISSING → change. The rest and a given signature must not change. |
| Highlight chips, search | Light pucks already drawn | D2327: the SANS chip goes by today | Must not, because they answer nothing about a day |
| ALL AVAIL and "Who's available" | `availableFor`, frozen once published | D327, D2328, D2329 | Has it; it is the body |
| Leave War counts | The war's own rows | D4247 "stays as built" | Has it by its own reader, in chat 485's files; held to the body by the re-pointed test |
| SANS availability panel and "N SANS offering" | Filed, SANS that day, home | D2328 | MISSING for a SANS man before post-in; not changed here. Hiding a filing needs its telling (D2341). Yours to file. |
| "+ Pucks" and "+ Note" on the Inputs calendar | Today's roster | — | Not the same question; (g), yours |
| `slotBar` | Never asks | D1625 | Must not, because any reason is new words |
| Drops (`ui/drag.ts`) | Refuses only another squadron's man, in generic words | D2243 Q2 | MISSING; not changed → section 7 |
| Typed names | Callsign index; no day asked | — | MISSING; not changed → section 7 |
| Save check (`perms.ts` 7a) | Another squadron's man only | — | Not changed; goes with section 7 |
| Quals, Admin → Users | Home today | D4247 "his sign-in and place on Quals stay"; D308 | Must not |
| Filing pickers, Medical tab, SANS calendar, SANS reminder, Tracker | Home on their own day | — | Different questions; listed for you, none changed |

## 5. Tests

**Permanent homes.** All stay in the same test project they were proven red in; titles keep their rulings.
- R1-2 → `src/ui/msq-oil-list-filed-sqn.test.tsx`
- R3-1 and R3-5 → `src/ui/msq-bell-oil-own-sqn.test.ts`
- R6-4 and the re-pointed R6-3 → `src/ui/crew-with-us.test.ts`

**R6-3 re-pointed.** New title: "D4247 (narrowing D306), D2328 — a held last-admin posting takes him off every list that plans or counts people from its date; his sign-in and Quals place wait". While held it expects:
- sign-in works; he is on Quals' roster and not archived;
- pilots are `before − 1`; ALL AVAIL leaves him out;
- no puck in either crew list for today or later, and one on Tue 14 Jul;
- not in CUR CK or free all day.

After another admin can sign in, it keeps its present assertions. Both outcomes stay.

**Further cases worth a test:**
- His own case: joins ahead, offered on the join day and on a day in the following week.
- A posting set ahead (Overseas, Delete, and one with no outcome): by the day; then "Undo post out"; then the date moved.
- A restored man: listed in his first stint, out in the gap, in from post-in.
- An archived man: on no crew list on any day, while ALL AVAIL keeps him before the archive (D327). Pin the difference so nobody "aligns" it.
- Ground crew with a post-in ahead.
- The "+ SANS" switch changes none of the four places.
- A signature by a man since posted out stays shown and offered; a published day gains no pending count and its issued "free all day" is unchanged.
- Agreement: on an empty day, every unarchived aircrew man who is not SANS is in `crewOf` exactly when he is in `availableFor`.
- The other-squadron case: 142's war loaded with 149's schedule in view matches what 149's own admin sees.
- A count of roster walks per paint.
- Bell: Plan taken while a "Discard what you typed?" card stands, then Discard opens nothing; made a member; master admin mark taken off; a moved filer; the member view; an ALL AVAIL input's filer; both squadrons' lines at once.
- R1-2 extras: a member's single filing still opens his own question; one shared war (no world door).

**Characterisation table for Task 4:** the demo world (Torch posted out in January); each day of two weeks; "+ SANS" on and off; after an archive, a delete, a restore, a SANS posting run and ahead, and a move.

**Existing tests whose expectation changes:**
- `src/lookback/R6-3.test.ts`: allowed by D4247.
- `src/leavewar/msq-holidays-own-sqn.test.tsx`, "the list the bell's tap opens (its dates only…)": only if 1b is taken. Re-point it through `openNotice`, same result. Allowed by D2195 and D2622; it pinned a build detail, not a ruling.
- Browser and probe counts on the demo world: not identified one by one. Allowed by D2328 and D4247; demo data, D56 and D163.

## 6. Risks, what I did not check, readings

**Risks**
- The demo's Torch is posted out from mid-January with no outcome. He will leave the crew lists, free all day and fresh CUR CK choices on the demo weeks while still standing on programme lines. Correct by the rule, but the owner will see it on the preview, and puck counts in browser tests and the DOM ceilings may move by one.
- Task 4 moves OIL-bearing code. Equivalence rests on the characterisation test and the existing crowd tests.
- In the other-squadron case, "has a war row" is emulated from the stored posting, and the SANS-ahead reader still reads the loaded war. A squadron whose war was never opened on that browser has no stored postings, so the demo's Torch would read as ours there.
- A master admin who is a squadron's held last admin stays offered in the three scheduler boxes (via `SIGN_MORE`).
- Chat 485: if they change `windowFor`, `inSquadron` or the shape of `postOuts`, the body follows them.
- Task 3 runs the who-rule on the bell's draw for each unanswered input he filed for others; if the speed check objects, build the actor and rows once per call.

**Not checked**
- No browser: whether an open crew list repaints when a posting or post-in date is saved or undone; whether a puck can be dragged from one day's list onto another day's line.
- R1-2 not run. Whether `lit` in R3-1 turns false on Task 3 alone.
- `scheduler.md` and `leave-war.md` were read by section and by ruling number, not whole. The other pages, the seams file, all 25 full rows, the three backlog items and the three reports were read.
- `feature-impact.md`, `engine-rules.md` and `ui-contracts.md` not opened.
- The Leave War's count body and `enterSquadron`'s held-war road not read.

**Readings of his words I relied on (each a reading)**
- D4247's "crew lists" covers all four parts of the list on both pages. "Plans or counts people" is built here as R6-4's places only; refusal doors are left out (section 7).
- A posting with no outcome is a departure from its date for the crew lists, as it already is for ALL AVAIL.
- An archived man stays off the crew list on every day, as built.
- "His right to that input" (D2310, D2622, which speak of bell lines) is the save check's own rule.
- If Plan is given back, the question for an input he filed lights again; it is worked out, not a stored line.
- "A holiday notice covering the actual duty" (D2195, D769) means the line's own list holds that input.
- The filing's squadron is the war it was filed on.
- CUR CK does not offer a man before his post-in date, though his sign-in already works (D308).

## 7. One question only the owner can settle

Today is Wed 15 Jul. Lark joins on Fri 17 Jul. After this build, Thursday's crew list no longer shows Lark. The scheduler has Friday's list open and drags Lark's puck onto a Thursday flight, or types "Lark" into a Thursday ground row. What should happen?

- **A.** He lands on Thursday, as today. Nothing says he has not joined.
- **B.** The app refuses, as it already refuses a man who is another squadron's that day. It needs its own words, drawn first (D1625), and the save check must follow.

I recommend B as a follow-up job; this build leaves A. The same answer would cover a man dragged onto a day after his posting-out date.

Rulings: none made.

---

# The host's decisions on this plan (chat 486, 20 Dec 26)

Checked in the code by the host: `listUnit`'s notice loop, `openNotice`'s fallback span, `inputWhoProblemNow`, `windowFor`,
and the holiday test that 1b re-points.

1. **Task 1b: taken.** A list never guesses its squadron from a notice. The one test pinned to the guess is re-pointed through
   `openNotice`, same result.
2. **The posting half of R6-5 closes here (Task 7): accepted.** One answer to "is he with us on this day"; holding it back would
   need a second. [C389-MSQ-FAULTS] says so when built; R6-5's other parts stay open.
3. **SANS availability panel and "N SANS offering" before a post-in date:** filed, not built. Hiding a filing must tell him (D2341).
4. **Drops and typed names on a day he is not with us:** not built. It needs new words, drawn first (D1625). To put to him later.
5. **A held last admin who is a master admin, or holds Plan, in SKED CK, PLANNED BY, APPROVED BY (`SIGN_MORE`):** OPEN, put to him
   20 Dec 26 (D2245's "a master admin always" is the agent's reading; D4247 is newer). Until he answers, `SIGN_MORE` is untouched.
   The squadron's own-people half follows D4247 in this build.
6. **Whether a last admin keeps his sign-in at all:** he asked on 20 Dec 26; a fresh Fable's opinion is
   `raptor-port/docs/superpowers/briefs/2026-12-20-last-admin-posting-fable-view.md`. A job of its own if he changes D306 / D4247.
   Nothing in this build depends on it.
