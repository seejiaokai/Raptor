# Break log — group G2 (helper, chat A279)

Scratch copy: `D:/raptor-work/a279/s2/raptor-port`. Each break was run by
`C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/g2-breaks.mjs`: baseline run of the named test
(`npx vitest run <file> -t "<title part>"`), ONE change applied, same run, the file's original bytes written back, same
run again. Raw output of every run: `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/g2-out.txt`.
Files broken: `src/engine/mission-role.ts` (MR-src), `src/ui/mission-role-offer.ts` (OFFER-src),
`src/state/mission-roles.ts` (ROLES-src), `src/engine/insights.ts` (INS-src). No test file was touched.
Whole-file baselines before any break: mission-role.test.ts 21 passed; insights-mission-mix.test.ts 4; mission-role-offer.test.tsx 25;
mission-role-interim-fixes.test.tsx 12; mission-roles.test.ts 20.

Restore check: `cd /d/raptor-work/a279/s2 && tar -df ../base.tar 2>&1 | grep -v node_modules | head` printed only
"Mode differs" / "Uid differs" / "Gid differs" lines (21,810 lines in all, every file of the export, Windows
extraction metadata), plus "Mod time differs" for exactly the four broken source files. Filtering those out leaves
nothing: no "Contents differ", "Size differs" or missing file. The copy's contents are byte for byte the export.

---

### 533.1 — exact DS counts red
Change MR-src line 92 (`if (['DS', 'RED', 'RED AIR']…`): inserted before it `if (mission === 'DS') return { context, role: 'blue', conditional: false }`.
Test: MR · "D518 D525 D531 — pinned context v1, cue without guessing" › "%s is exact automatic Red…" · line 8.
1 baseline: passed, 6 tests (-t "is exact automatic Red"). 2 broken: failed — "DS is exact…" only; mission-role.test.ts:8, expected role "red", received "blue". 3 restored: passed, 6.

### 533.2 — exact RED counts red
Same place, inserted `if (mission === 'RED') return { … role: 'blue' … }`. Same test.
1 passed, 6. 2 failed — "RED is exact…" only; :8, expected "red" received "blue". 3 passed, 6.

### 533.3 — exact RED AIR counts red
Inserted `if (mission === 'RED AIR') return { … role: 'blue' … }`. Same test.
1 passed, 6. 2 failed — RED AIR, REDAIR, RED-AIR, " red  air " (4); :8, expected "red" received "blue". 3 passed, 6.

### 533.3b — the same break, Insights count
Same change. Test: MIX · "D512 D516 D517 D523 D531 — one same traversal…" › "a person in both seats counts twice; a crew-empty aircraft still counts as a sortie" · line 30.
1 passed, 1. 2 failed — insights-mission-mix.test.ts:30, expected roleMix blue 2 / red 1, received blue 3 / red 0. 3 passed, 1.

### 533.4 — no question for the exact three
MR-src line 92: `conditional: false` → `conditional: true` (role still red). Test as 533.1.
1 passed, 6. 2 failed — all 6; :8, expected conditional false, received true. 3 passed, 6.

### 533.5 — DS in remarks asks
MR-src line 39: `if (cue.test(clause)) clauses.add(clause)` → `if (cue.test(clause) && !/(^|[^A-Z])DS(?=$|[^A-Z])/.test(clause)) clauses.add(clause)`.
Test: OFF · "a real week Remarks commit saves first, asks once, and answers only the formation annotation" · line 41.
1 passed, 1. 2 failed — mission-role-offer.test.tsx:41, expected length 1, received 0. 3 passed, 1.

### 533.6 — RED in remarks asks
MR-src line 39: same, with `RED` in place of `DS`.
Test: INT · "F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off" · line 89.
1 passed, 1. 2 failed — mission-role-interim-fixes.test.tsx:89, expected length 1, received 0. 3 passed, 1.

### 533.7 — a mission containing DS/red asks
MR-src line 93: `const conditional = cue.test(mission) || clauses.length > 0` → `const conditional = clauses.length > 0`.
Test: MR › "%s is unresolved without an explicit answer" · line 11.
1 passed, 6. 2 failed — all 6 (DS-2, DS2, RED AIR 2, REDAIR2, RED-AIR2, ACM/DS); :11, expected role null / conditional true, received "blue" / false. 3 passed, 6.

### 533.8 — never resolved by guessing
MR-src line 95: `let role: MissionSide | null = null` → `= 'blue'`. Same test.
1 passed, 6. 2 failed — all 6; :11, expected role null, received "blue". 3 passed, 6.

### 533.9 — Insights counts unanswered as unresolved
INS-src line 58: `mix[role||'unresolved']++` → `mix[role||'blue']++`.
Test: MIX › "a conditional role affects the whole formation; cancelled aircraft cue context but never count" · line 37.
1 passed, 1. 2 failed — insights-mission-mix.test.ts:37, expected blue 0 / unresolved 1, received blue 1 / unresolved 0. 3 passed, 1.

### 533.10 — "DS FOR" remarks not taken as red
MR-src line 95: `= null` → `= clauses.some(c => c.startsWith('DS FOR')) ? 'red' : null`.
Test: MR · "D530 — strict separate answer identity…" › "refuses malformed, unsupported, differently-bound and out-of-week records without mutating them" · line 51.
1 passed, 1. 2 failed — mission-role.test.ts:51, expected null, received "red". 3 passed, 1.

### 533.11 — "DS FROM" remarks not taken as blue
MR-src line 95: `= null` → `= clauses.some(c => c.startsWith('DS FROM')) ? 'blue' : null`.
Test: MR › "pins collision-free tuple identity and reads only its matching record" · line 44.
1 passed, 1. 2 failed — :44, expected null, received "blue". 3 passed, 1.

### 534.1 — his Remarks edit asks by itself
OFFER-src line 222: `if(!el||!missionTracking()…` → `if(!el||fieldKey(el).startsWith('fr:')||!missionTracking()…`.
Test: OFF · "a real week Remarks commit saves first…" · line 41.
1 passed, 1. 2 failed — :41, expected length 1, received 0. 3 passed, 1.

### 534.2 — his Mission edit asks by itself (ATTEMPT — not proved)
OFFER-src line 222: `if(!el||` → `if(!el||/\.msn$/.test(fieldKey(el))||`.
Test: INT · "ROLE-BLANK-CALLSIGN — a line with no callsign is called "Line"…".
1 passed, 1. 2 failed — but by a CRASH: TypeError "Cannot read properties of null (reading 'querySelector')" at mission-role-interim-fixes.test.tsx:201 — the test assumes the question exists and never asserts it. 3 passed, 1.
Verdict: NOT proved → 534.2 stays NOT HELD.

### 534.3 — a cue changed to another cue asks again
OFFER-src line 227: added to the condition `&&!((globalThis as any).__a||=new Set()).has(after.formationRid)` and `(globalThis as any).__a.add(after.formationRid);` in its body (ask once per formation only).
Test: OFF · "changing an unanswered cue to another cue asks again, while a noncue/timing edit does not" · line 65.
1 passed, 1. 2 failed — :65, expected length 1, received 0. 3 passed, 1.

### 534.4 — a timing edit never asks
OFFER-src line 221–222: inserted a branch in the edit handler that, for a `ff:<d>.<w>.<f>.to` box, opens the formation's question when it is conditional and unanswered (new code; no existing line asks on a time edit, so the break has to add one). Same test, line 69.
1 passed, 1. 2 failed — :69, expected null, received the `<section>` question. 3 passed, 1.

### 534.5 — passing through an unchanged box never asks
OFFER-src line 227: removed `after.id!==before.id&&` from the condition.
Test: OFF · "unchanged tabbing, enabling and Later never save an answer or reopen the automatic question" · line 55.
1 passed, 1. 2 failed — :55, expected null, received the question. 3 passed, 1.

### 534.6 — tracking Off then On never asks
OFFER-src line 237 (`const schedule=…`): after a repaint, if the tracking setting's epoch has moved and tracking is on, open the first unanswered conditional formation's question (new code).
Same test, line 57.
1 passed, 1. 2 failed — :57, expected null, received the question. 3 passed, 1.

### 534.7 — a wave template never asks
OFFER-src line 240: `closest('[data-ldel],[data-lac],[data-gline],[data-wmkind]')` → adds `,[data-wmtpl]`.
Test: OFF · "MIX5 applying a wave template never asks, including one unresolved resulting formation" · line 108.
1 passed, 1. 2 failed — :108, expected length 0, received 1. 3 passed, 1.

### 534.9 — the button shows while Remarks is edited
OFFER-src line 218: `if(t&&el)show(t,false,el);else clearOffered()` → `clearOffered()`.
Test: OFF · "MIX6 unchanged blur then immediate Remarks refocus retains its manual Choose after queued work" · line 95.
1 passed, 1. 2 failed — :95, expected length 1, received 0. 3 passed, 1.

### 534.10 — the word "Choose mission role" (two breaks)
OFFER-src line 144: `'Choose'` → (a) `'Pick'`, (b) `''`.
Test: INT · "W9 — with one formation's question open, another formation's Remarks still offers Choose / Change…" · line 129.
(a) 1 passed, 1. 2 failed — :129, expected "Choose mission role", received "Pick mission role". 3 passed, 1.
(b) 1 passed, 1. 2 failed — :129, expected "Choose mission role", received " mission role". 3 passed, 1.

### 535.1 — with an answer, the button shows (assertion RE-NAMED)
OFFER-src line 131: inserted `if(!question&&readRole(t.id))return clearOffered()` (no button once answered).
Test: INT · "ROLE-BUTTON-AFTER-ANSWER — after Later or an answer…".
1 passed, 1. 2 failed — at mission-role-interim-fixes.test.tsx:231 (not 232 as first named): expected "Change mission role", received undefined. 3 passed, 1.
Verdict: proved, with the assertion re-named to line 231 (which fails on a missing button as well as a wrong word).

### 535.2 — the word "Change mission role" (two breaks)
OFFER-src line 144: `'Change'` → (a) `'Alter'`, (b) `''`. Same test, line 231.
(a) 1 passed, 1. 2 failed — :231, expected "Change mission role", received "Alter mission role". 3 passed, 1.
(b) 1 passed, 1. 2 failed — :231, expected "Change mission role", received " mission role". 3 passed, 1.

### 535.4 — a new answer replaces the chosen one
ROLES-src line 134: `if (readRole(t.id)?.side===side) return` → `if (readRole(t.id)) return`.
Test: ROLES · "D525/D530 answer/correction history names actor, date and sides…" · line 163.
1 passed, 1. 2 failed — mission-roles.test.ts:163, expected 2 history lines, received 1. 3 passed, 1.

### 535.6 — exact missions: no override by a stored answer
MR-src line 92: `role: 'red'` → `role: ((read?.(context)?.answer as any)?.side || 'red')`.
Test as 533.1, line 8.
1 passed, 6. 2 failed — all 6; :8, expected "red", received "blue". 3 passed, 6.

### 535.7 — exact missions: no button / question
MR-src line 92: `conditional: false` → `conditional: true` (as 533.4, run again for this claim).
(a) Test MR line 8: 1 passed, 6. 2 failed — all 6; :8, expected conditional false, received true. 3 passed, 6.
(b) Test OFF · "MIX6 R1 an open question saves dirty exact-DS Mission and retires the conditional offer" (week and Board) · line 178: 1 passed, 2. 2 failed — both; mission-role-offer.test.tsx:178, expected null, received a role target. 3 passed, 2.

### 536.3 — Blue removes the question's space
OFFER-src line 166: on an accepted answer, for side 'blue' the question is taken off the open list but its node kept, emptied (`node.replaceChildren()`), instead of removed.
Test: INT · "D598 — a cue typed on a second formation opens its question BESIDE the first one's…" · line 172.
1 passed, 1. 2 failed — :172, expected length 0, received 1 (the empty `<section>`). 3 passed, 1.

### 536.4 — Red removes the question's space
Same change for side 'red'. Test: OFF · "a real week Remarks commit saves first…" · line 46.
1 passed, 1. 2 failed — :46, expected length 0, received 1. 3 passed, 1.

### 540.1 — a crew change keeps the answer
MR-src line 36 (the aircraft loop in the wording reader): added `if (typeof (a as any)?.p === 'string' && (a as any).p) clauses.add(normalize('DS ' + (a as any).p))` — the front-seat person becomes part of the answer's wording.
Test: ROLES · "MIX3 MIX4 MIX5 unrelated own text/crew/stores/reorder and cancellation keep the applicable answer…" · line 209.
1 passed, 1. 2 failed — mission-roles.test.ts:209, the formation's answer id differs from the original. 3 passed, 1.

### 540.2 — a timing change keeps the answer
MR-src line 35: added `if ((f as any)?.to) clauses.add(normalize('DS ' + String((f as any).to)))` — the take-off time becomes part of the wording.
Test: MR › "sorts unique cue clauses deterministically; includes cancelled aircraft wording and ignores crew/times" · line 28.
1 passed, 1. 2 failed — :28, expected '[1,"ACM",["DS FOR VL","RED FROM RU"]]', received one with "DS 15:00" added. 3 passed, 1.

### 540.3 — a mission change ends the answer (ATTEMPT — not proved)
MR-src line 91: `context = JSON.stringify([1, mission, clauses])` → `JSON.stringify([1, '', clauses])` (the answer no longer depends on the mission).
Test: ROLES · "same side makes no envelope; stale context and a forged member intent refuse…" · line 59.
1 passed, 1. 2 PASSED, 1 — line 59's refusal comes from the question being out of date (the answer written in between moved its revision), not from the mission change. 3 passed, 1.
Verdict: NOT proved → 540.3 re-sorted NOT HELD.

### 540.4 — a DS / red wording change ends the answer
MR-src line 97: removed `&& found.answer.context===context`.
Test: MR › "pins collision-free tuple identity and reads only its matching record" · line 44.
1 passed, 1. 2 failed — :44, expected null, received "red". 3 passed, 1.

### 540.5 — non-DS/red remarks wording keeps the answer
MR-src line 39: `if (cue.test(clause)) clauses.add(clause)` → `if (cue.test(clause) || clause) clauses.add(clause)`. (Collateral, said so: this also makes any non-empty remark ask — 533's rule — but the named test reads only the wording.)
Test: MR › "pins house separators and preserves a slash, comma and undelimited number" · line 17.
1 passed, 1. 2 failed — :17, expected '[1,"ACM",["DS FOR VL"]]', received one with "BRIEF 30 PRIOR". 3 passed, 1.

### 540.6 — a timing edit never asks again
Same change as 534.4, run again for this claim. Test: OFF line 69.
1 passed, 1. 2 failed — :69, expected null, received the question. 3 passed, 1.
