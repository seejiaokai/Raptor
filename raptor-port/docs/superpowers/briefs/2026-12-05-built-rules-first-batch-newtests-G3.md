# New tests — group G3 (copy s3), chat A279, 5 Dec 26

Copy: `D:/raptor-work/a279/s3/raptor-port`. Breaks made with a literal one-occurrence replacer (`../rep.mjs`), each undone the same way.

### 541.1 — An answer counts in Insights at once on a day not yet published (exact figures)
- File: `src/state/mission-roles.test.ts` · title "D530 — an answer counts in Insights at once on a day not yet published: his one sortie moves from waiting to red, nothing else done" · assertion line 220 `expect(crewMix(),'the answer counts at once: exactly one red sortie, none waiting').toEqual({blue:0,red:1,unresolved:0,standby:0})`
- Result 1: passed, 1 test.
- Break A (too few): `src/engine/insights.ts` line 58 `mix[role||'unresolved']++` → `mix['unresolved']++` · failed at mission-roles.test.ts:220, expected red 1, received red 0.
- Break B (too many): same line → `mix[role||'unresolved']+=role?2:1` · failed at :220, expected red 1, received red 2.
- Result 3: passed, 1 test.

### 541.3 — An answer on a published day needs no amendment: nothing waits on the day
- File: `src/state/mission-roles.test.ts` · title "D530 — an answer on a published day leaves nothing waiting to go out on the day, and its four sign-offs exactly as they were" · assertion line 231 `expect(dayShownPendCount(0),'the answer needs no amendment: nothing is waiting to go out on the day').toBe(0)`
- Result 1: passed, 1 test.
- Break: `src/state/mission-roles.ts` setMissionRole, before `return commit({type:'insights.role.set'` added `;(t.formation as any).to='23:59'` (the answer writes into the programme) · failed at :231, expected 0, received 1.
  (A first attempt that wrote inside the command's apply was refused by the command layer — the answer itself failed, at the set-up line 229; discarded.)
- Result 3: passed, 1 test.

### 541.4 — An answer on a published day leaves the day's sign-offs untouched
- Same test · assertion line 232 `expect(JSON.stringify(signOf(0)),'the day’s four sign-offs are exactly as they were').toBe(signs)`
- Note: publishing clears the four sign-offs, so the case has the four sign again after it goes out (set-up line asserts four present) — otherwise "untouched" would compare four blanks.
- Result 1: passed, 1 test.
- Break: same place, `;if(SCHED.sign?.[t.di])SCHED.sign[t.di].appr=''` · failed at :232, expected `{"cur":"ignite","sked":"bane","plan":"stiff","appr":"pump"}`, received `…"appr":""}`.
  (First attempt before the re-signing set-up: not caught — the sign-offs were blank; the test was fixed, then re-proved.)
- Result 3: passed, 1 test.

### 541.5b — A Mission wording change on a published day does not move Insights until its amendment goes out
- File: `src/state/mission-roles.test.ts` · title "D530 — a Mission wording change on a published day does not move Insights until its amendment goes out, even once the new wording is answered" · assertion line 243 `expect(crewMix(),'the Mission change waits for its amendment: Insights still counts the published day').toEqual(before)`
- Result 1: passed, 1 test.
- Break: `src/engine/validate.ts` issuedWorld `return {days:ISS_DAYS||DAYS,` → `return {days:DAYS,` (Insights reads the working copy) · failed at :243, expected {blue 0, red 1}, received {blue 1, red 0}.
- Result 3: passed, 1 test.

### 543.3 — BB standing by is not flying load
- File: `src/engine/rulesfirst-2-standby.test.ts` · title "D516 — BB standing by is not flying load: a seated BB row with nothing typed counts no sortie and no formation" · assertion line 361 `expect([I.sorties, I.forms], 'BB standing by is not flying load').toEqual([0, 0])`
- Result 1: passed, 1 test.
- Break: `src/engine/insights.ts` line 46 `filter((a:any)=>saFlies(w,f,a)&&saSeated(a))` → `filter((a:any)=>(saFlies(w,f,a)||w.kind==='bb')&&saSeated(a))` · failed at :361, expected [0,0], received [1,1]. (A count of zero has no "too few".)
- Result 3: passed, 1 test.

### 543.4b — A standby line with B typed flies
- Same file · title "D1043 D1044 — an SC line with only its B typed flies: both seated rows count, the SPARE included, as one formation" · assertion line 368 `expect([I.sorties, I.forms], 'B typed: the line flies — two sorties, one formation').toEqual([2, 1])`
- Result 1: passed, 1 test.
- Break A (B ignored): `src/engine/waves.ts` line 42 saTyped `parseHM(f.br)!=null||parseHM(f.rl)!=null` → `parseHM(f.rl)!=null` · failed at :368, expected [2,1], received [0,0].
- Break B (SPARE left out): waves.ts saFlies `return saTyped(f)||!!(a&&a.fly);` → `return (saTyped(f)&&!(a&&a.spare))||!!(a&&a.fly);` · failed at :368, received [1,1].
- Result 3: passed, 1 test.

### 543.4c — A standby row ticked "Flies" by hand counts, that row only
- Same file · title "D1043 — a standby row ticked "Flies" by hand counts, that row only: one sortie, one formation, the unticked MAIN beside it none" · assertion line 374 `expect([I.sorties, I.forms], 'the ticked row counts, and only it').toEqual([1, 1])`
- Result 1: passed, 1 test.
- Break A (too few — the tick ignored): waves.ts saFlies → `return saTyped(f);` · failed at :374, expected [1,1], received [0,0].
- Break B (too many — the tick lights the whole shift): → `return saTyped(f)||(f.aircraft||[]).some((x:any)=>x.fly);` · failed at :374, received [2,1].
- Result 3: passed, 1 test.

### 542.4b — The same figures with the Scheduler Board open and on the pages with no schedule (Inputs, Logic)
- File: `src/ui/insights-published.test.tsx` · title "D478 — with changes waiting on published Tuesday, every figure is the published one with the Board open and on Inputs and Logic" · assertions: line 242 (Board open, `setBoardDay(TUE)`) and line 246 (each of `inputs`, `logic`, its own message naming the page) — `toEqual(before)` on every figure of the window.
- Result 1: passed, 1 test.
- Note: the engine never reads the page, so each break had to teach it to — one logical break each: `src/engine/validate.ts` gains `import * as VW from '../state/view'` after its third import, and issuedWorld `return {days:ISS_DAYS||DAYS,` → `return {days:(<cond>?DAYS:ISS_DAYS||DAYS),`.
- Break 1, cond `VW.SBDAY!=null` · failed at :242, expected sorties 32 / forms 16, received 30 / 15.
- Break 2, cond `VW.CURPAGE==='inputs'` · failed at :246 "on inputs: …", same figures.
- Break 3, cond `VW.CURPAGE==='logic'` · failed at :246 "on logic: …", same figures.
- Result 3 (both lines restored): passed, 1 test.
- Unit-level only: Insights is one engine body read by the window on every page (the Board's Insights button opens the same window — OF "MIX16"); no browser case.

### 541.6b — A Mission wording change on a published day still waits for its amendment (reads "1 pending")
- File: `src/ui/insights-leftovers.test.tsx` · title "D530 — a Mission wording change on a published day waits for its amendment: the day’s chip reads 1 pending" · assertion line 179 `expect(chip(0)?.textContent,'the Mission change waits to go out: the day reads 1 pending').toBe('1 pending')` (the chip's space is a non-breaking one, html.ts `${nd}&nbsp;pending`). Route: the week's Mission box typed and left (focusout), on Monday published with a cue (the file's `publishedWithCue`).
- Result 1: passed, 1 test. (A first draft compared with a plain space and failed on the untouched app at the space only — the test was corrected, not the app.)
- Break A (too few — a Mission change not counted): `src/engine/canonical.ts` canonicalUnits, after `if (isPersonAddr(e.addr)) { personEntries.push(e); return }` added `if (/msn/.test(String(e.addr))) return` · failed at :179, expected "1 pending", received undefined (no chip).
- Break B (too many): same place, `if (/msn/.test(String(e.addr))) out.push({ kind: e.kind, addr: '', jump: [], keys: [], entry: e })` · failed at :179, received "2 pending".
- Result 3: passed, 1 test.

## Line 537 — the endings of an open question (file `src/ui/mission-role-interim-fixes.test.tsx`, "IF")

How the app ends a question, as found: several independent guards each end it (the re-check `sameQuestion` — wording,
face, sign-in, view, week, generation, tracking; the reset on a week or sign-in change; and a question can only be drawn
under its formation's anchor). One guard broken alone leaves the claim TRUE, so where needed the break is one logical
change made at two or three places, said so below. Each such break was applied whole, run, then undone whole.

### 537.4 — The formation's own Mission wording changing ends its open question
- Title "D535 — the formation’s own Mission wording changing ends its open question" · assertion line 311 `expect(document.querySelector('.mission-role-question'),'the Mission wording changed: the open question has ended').toBeNull()`
- Route: cue typed in Remarks, answered Blue (ACM); Mission typed BFM → his own edit asks (the open question); Mission typed back to ACM, whose answer is remembered — nothing new to ask, so anything left on screen is the old question.
- Result 1: passed, 1 test.
- Break, attempt 1 (not caught — logged, then re-broken): `src/state/mission-roles.ts` sameQuestion, `&& t.id===now.id` removed — the role-revision check still ended it.
- Break (one logical: the re-check ignores which wording): sameQuestion, `&& t.id===now.id` removed AND `&& t.roleRevision===now.roleRevision` removed · failed at :311, expected null, received the question section.
- Result 3: passed, 1 test.
- (First draft used Mission → exactly DS; no break short of making exact DS ask could fail it, so the route was changed to the one above.)

### 537.6 — The formation going ends its open question (an OPEN question, the real delete route)
- Title "D535 — the formation going ends its open question: its last line removed on the Scheduler Board" · assertion line 320 `expect(document.querySelector('.mission-role-question'),'the formation gone, its question went with it').toBeNull()`
- Route: Board opened on Monday (formation cut to one aircraft as set-up), cue typed in the Board's Remarks (change), question open; the Board's ✕ on that line (`[data-ldel="0.0.0.0"]`) removes the formation with its last line.
- Result 1: passed, 1 test.
- Breaks not caught (the question has nothing to hang under once its formation is gone): reconcileAsking `if(!fresh||!field){dropAsking(open);continue}` → `{continue}` — the repaint takes the node away.
- Break caught (the question outlives its formation and is drawn under what is left): `src/ui/mission-role-offer.ts` reconcileAsking, that line → `if(!fresh||!field){if(!placeOf(open.target)){const a=document.querySelector('#sbBoard .sb-area[data-role-formation],#eWeek .form[data-role-formation]');if(a&&!open.node.isConnected)a.after(open.node);continue}dropAsking(open);continue}` · failed at :320, received the question section.
- Result 3: passed, 1 test.

### 537.7 — Moving to another week ends it
- Title "D535 — moving to another week ends an open question, and coming back does not bring it back" · assertions line 332 (another week: none) and line 334 `expect(document.querySelectorAll('[data-role-ui]'),'back on its week, the question has not come back').toHaveLength(0)`
- Route: the edit bar's week buttons (`#weekSegE [data-wk]`) — another week, then home. The case snapshots and restores the in-memory week stash (`snapshotStash` / `restoreStash`), else the next case lands on this one's saved edits (found: four later cases failed at their set-up before this was added).
- Result 1: passed, 1 test.
- Break attempt (not caught): the re-check ignores navigation (reconcileAsking's `sameQuestion(open.target)` → `(x=>x&&x.id===open.target.id?x:null)(roleTarget(open.target.di,open.target.formationRid))`) plus `clearAsking` a no-op — the question was still dropped on the other week, where its formation is not.
- Break caught (one logical: the question is remembered across navigation and drawn again when its formation is back): those two plus reconcileAsking `if(!fresh||!field){dropAsking(open);continue}` → `if(!fresh||!field){open.node.remove();continue}` · failed at :334, expected length 0, got 1.
- Line 332 (on the other week) not separately broken: the formation is not on that week, so nothing can be drawn there; the anchor-fallback break of 537.6 did not reach it either (the week change empties the list first).
- Result 3: passed, 1 test.

### 537.8 — Moving to another version ends it, both directions
- Title "D535 — moving to another version ends an open question: the working copy’s question goes when a published version is looked at, and the published version’s goes on the way back" · assertions line 352 (working → published) and line 362 (published → working).
- Route: Monday published with a cue (the working words the same as the published, so only the version differs); on the Scheduler Board (the week draws no Remarks door for a published version): Choose on the working Remarks → question; the caret leaves the box (jsdom's click does not move focus; the Board holds its repaint while the caret is in a box); the Board's plans selector → the published row (`[data-planpv]`); then Choose on the published version's read-only Remarks door → question; plans selector → back to the working copy (`[data-plangolive]`).
- Result 1: passed, 1 test.
- Break 1 (the three-place break of 537.7) · failed at :352, received the question section.
- Break 2 (only a question asked on the published version survives the move): reconcileAsking `const fresh=…?sameQuestion(open.target):null` → `…?(open.target.origin!=='working'?(x=>x&&x.id===open.target.id?x:null)(roleTarget(open.target.di,open.target.formationRid)):sameQuestion(open.target)):null` · failed at :362, received the question section.
- Result 3: passed, 1 test.

### 537.9 — A change of sign-in ends it
- Title "D535 — a change of sign-in ends an open question: signed out and in again, Edit Schedule shows none" · assertion line 371 `expect(document.querySelectorAll('[data-role-ui]'),'a new sign-in: the question has ended').toHaveLength(0)`
- Route: `resetSession(null)` then `resetSession({admin})` — the one path the sign-out button and the sign-in screen both call (logout.ts, Login.tsx, App.tsx) — then Edit Schedule.
- Result 1: passed, 1 test.
- Break: the three-place break of 537.7 · failed at :371, got 1.
- Result 3: passed, 1 test.

### 537.10 — On the Scheduler Board, moving to another day ends it
- Title "D535 D599 — on the Scheduler Board, moving to another day ends an open question, and coming back does not bring it back" · assertions line 379 (Tuesday: none) and line 382 `…'back on its day, the question has not come back').toHaveLength(0)`
- Route: the Board's own Next day / Previous day buttons (`#sbNextDay`, `#sbPrevDay`) — jsdom drives them (React click handlers, `boardDayStep`); no browser needed.
- Result 1: passed, 1 test.
- Break: the three-place break of 537.7 · failed at :382, got 1. Line 379 not separately broken (Monday's formation is not on Tuesday's Board).
- Result 3: passed, 1 test.

### 537 (b) — An Undo ends an open question, and so does a Redo (D535's row)
- Title "D535 — an Undo ends an open question, and so does a Redo" · assertions line 399 (Undo) and line 404 (Redo).
- Route: the app's one Undo wired as boot.ts does (`_resetTimeline(); installGlobalUndo()`, reset again in `finally`); cue set, another formation's take-off typed, the question opened by Choose (no edit), the top bar's `#undoBtn` takes back the take-off — the cue untouched; Choose again, `#redoBtn`.
- Result 1: passed, 1 test.
- Break 1: `src/state/undo-wire.ts` postRestore, `invalidateRoleTargets()` removed · failed at :399, received the question.
- Break 2: same line → `if (dir === 'undo') invalidateRoleTargets()` · failed at :404 (the Redo), received the question.
- Result 3: passed, 1 test.

### 537 (c) — A structural move or replacement of the formation ends it (D535's row)
- Route used: a REPLACEMENT — a day template (made from Tuesday) applied over Monday through `pickDayTpl` (the Templates menu's own call, as F3 above uses). Title "D535 — a structural replacement ends an open question: a day template applied over the day" · assertion line 415 `…'the day replaced: the question has ended').toBeNull()`
- Result 1: passed, 1 test.
- Break: the anchor-fallback break of 537.6 · failed at :415, received the question. (Breaking the drop alone is not caught — nothing to draw under.)
- Result 3: passed, 1 test.
- A MOVE was tried first: the Board's Auto sort (`[data-sortsec="w.0.0"]`) with the formation's take-off set last in its wave. **DISAGREEMENT** — see the foot of this log. The case was taken out of the file (it fails on the untouched app).

### 537 (a) — Tracking turned Off removes every open question (existing assertions, IF lines 91 and 189)
- No new test. Break (one logical: the question ignores tracking): `src/state/mission-roles.ts` sameQuestion `return now && missionTracking() && canEditSched()` → `return now && canEditSched()`, and `&& t.trackingEpoch===missionTrackingEpoch()` removed; `src/ui/html.ts` the week's formation anchor drawn whatever tracking (`${HOOKS.missionRoleEnabled()?` → `${true?`).
  (The first two alone were not caught: with tracking Off the week draws no anchor, so no question can be drawn.)
- "F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off" failed at IF:91, expected null, received the question.
- "D598 — Later on one question, or its own wording changing, removes that one only" failed at IF:189 'tracking Off ends every open question', got 1.
- Restored: both passed.

## 598.7 / line 538 — one gesture never opens several questions (file `src/ui/mission-role-offer.test.tsx`, "OF")
- Title "D523 D529 D598 — one gesture that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role"
- Route: a wave template with two lines, ALPHA and BRAVO, Mission DS2 (each needs an answer), applied from the Board's + Wave menu (`[data-wvadd="0"]` then `[data-wmtpl]`) — one gesture. Assertions: line 195 `expect(document.querySelectorAll('.mission-role-question'),'one gesture, several formations needing answers: no question opens by itself').toHaveLength(0)`; line 200, for each formation's Remarks selected (focusin), the buttons offered `toEqual([`Mission role for <cs> · Choose mission role`])`.
- Result 1: passed, 1 test.
- Break 1 (one logical: the gesture asks for every formation it leaves needing an answer): `src/ui/mission-role-offer.ts` structural, `[data-wmtpl]` added to its selector AND `if(changedIdentities===1&&changed.length===1){…show(t,true,field)}` → `for(const t of changed){…show(t,true,field)}` · failed at :195, received the questions.
- Break 2 (no button): the focus handler `if(t&&el)show(t,false,el);else clearOffered()` → `clearOffered()` · failed at :200 "ALPHA’s Remarks offers its button", received [].
- Break 3 (wrong word): the button's `'Choose'` → `'Pick'` · failed at :200, received "… · Pick mission role".
- Result 3: passed, 1 test.
- Note: the only gestures the app's one-gesture check watches (line delete, + aircraft, + Line, a wave kind) each change one formation; the wave template is the real gesture that makes several at once, and it sits outside that check — it asks for none by design (MIX5 holds the one-formation form).

## DISAGREEMENT

**537 (c), a structural MOVE.** D535's row: "Tracking turned Off, Undo/Redo and a structural move, delete or replacement
still remove it"; the code's own note (mission-role-offer.ts `placeOf`) says the same. On the untouched app, a question
open on Monday's first formation (Board), then the Board's **Auto sort** of that wave (the formation's take-off set to
23:00, so the sort moves it from first to second place): the question **stays on screen under the moved formation**, and
pressing Red **is accepted and recorded** (probe output: `[1, "red", 0]` — one question still open after two further
settles, the answer saved as red, none left after). Wave after the sort: `rs130720260xe:13:40:2, rs130720260xb:23:00:1`.
The draft test (taken out of the file):
`it('D535 — a structural move of the formation ends its open question: the Board’s Auto sort moves it below a formation that takes off earlier', …)`
— set-up `f.to='23:00';f.ld='23:50';f.aircraft.splice(1)`, `boardCue('DS FOR EAGLE')`, `click('#sbBoard [data-sortsec="w.0.0"]')`,
then `expect(document.querySelector('.mission-role-question'),'the formation moved: its question has ended').toBeNull()` — failed, received the question section.
Not chased to its cause (tests only); a likely reading: the sort does not count as a change that makes the question's
re-check run, or the re-check sees the same place. The host decides whether Auto sort is a "structural move" in D535's sense.
