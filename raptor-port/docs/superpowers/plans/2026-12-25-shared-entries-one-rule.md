# An entry shared by two squadrons: the one rule, checked (chat 593, 25 Dec 26)

For D4566, [MULTI-SQN-DESIGN] (with borrowing) and [UNDO-DAY-ROW-LOST]. A fresh Opus checked the rule against his rulings; a fresh Fable then checked that report and holds with it, but for two points:
- that overseas duties and courses follow the person is a reading: a shared one is not ruled;
- the note's words ("… is not back on Friday's programme. Press → Ground …") go to him later, with their picture.

Nothing here is his word unless a ruling is named beside it. His words of the day: `raptor-port/docs/superpowers/briefs/2026-12-25-shared-meetings-his-answers.md`.

## The check, as it came

**Verdict: right for entries SHARED by several people, wrong as worded. Put the corrected rule to him, not the five lines.**

**The rule I would write**
"An entry for one person is theirs and goes with them when they move. An entry shared by several people, or for ALL AVAIL, belongs to the squadron it was filed on, and stays so whoever moves or is taken out. Leave, medicals, overseas duties, courses, Attach and SANS availability follow each person."

**(a) Rulings against it**
- **One-man entries:** the lines catch them, but his rulings send them with the man.
  - D2160: he carries his inputs.
  - D2262: his example, Ranger's one-man Training 15–17 Jul, becomes 149's by the day.
  - D4512: the Physio appointment.
  - D2904: "this input is 149's".
- **Line 1, "another squadron's admin cannot change it":** D2149 (his "yes to q4") lets the home scheduler take his own man off. Today he was told 149's admin "still can't touch" it. Correct that to him.
- **Line 1, also missing:** whoever filed it may change or delete it (D4239), and anyone may take himself out.
- **Line 3:** D2332 (his "Yes") also counts a man 142 has planned that day. So 142's ALL AVAIL is 142's people plus anyone 142 planned, never the rest of 149.
- **"For good":** closing a detachment still clears its later days (D2160).

| Line | Standing |
|---|---|
| Stays where filed | Ruled (D2243, D2265, D4514) |
| 1 | His "yes" today; the D2149 exception is his too |
| 2 | Follows; tell him, since question 3 told him the opposite |
| 3 | Follows from D2097 (a lean) and D2332; tell him, drop question 2 |
| 4 | Ruled for borrowed men (D2098, D2149, D2160) |
| 5 | → Ground is his "yes"; Undo and loading follow |

**(b) Cases**

| Case | Result |
|---|---|
| Master admin with 149 on screen | 149's. His own one-man entry stays in his primary squadron (D2197). Right |
| Filed by a member | His squadron's. Right |
| Named men only, all moved | Stays 142's with nobody of 142 in it. Right only if the transfer sheet lists it for 142 to delete |
| One-man appointment or personal entry | Follows him, day by day |
| Overseas duty, course | Must show him away on 149's days. Who manages a shared one is not ruled: ask at the move step |
| Several days across the move | Shared: 142's throughout, he is borrowed. One-man: each day its squadron's |
| Filer moves | Entry stays. Whether he may still change it for all is not ruled; I recommend no, only take himself out |
| Filer deleted | Stays. Right |
| Detachment | Its own schedule's; my reading |
| Squadrons at different places | A man cannot stay on it (D2092); the transfer sheet must list it |
| No squadron saved | Demo data (D56) |

**(c) What is still wanted now**
Only the Undo note. It stands alone: I carried just its parts onto the guard branch, about 40 lines in five files, and ran it on GitHub.
- **Passed:** a 142 meeting deleted or moved, a box signed, Undo twice. The note shows, → Ground puts the row back, nothing is left to go out, older Undos work. It stays quiet in the five cases where it should.
- **One failure, my own guess:** I expected an older Undo to be refused without the button. It went through in that shape.
- **Source:** the note's part of commit 9b535e6b22, the export of `standsFor` (not its use in the working-out), and bbb392a380.
- **It needs the guard branch's Undo notes,** so it cannot go on `main` first. Its words still need his yes (question 3, note 3 only).
- **Leave out the rest.** The ALL AVAIL commits and the "To go out" naming rest on the named-men idea. The save-check part (a row may name whoever its meeting names) is worth reusing later. The leak of 149's words goes away, as the meeting never becomes 149's.

**(d) When**
- **Build it with borrowing, not the move.** The agreed order is borrowing (batch 3), then moving (batch 4), and borrowing makes the first mixed meeting. So "cannot add until borrowing" is also only a stopgap.
- **Save nothing now.** Until then every named man's squadron is the filing squadron, so one fill-in as that step ships gets it right. Saving it today would touch the save check, the take-out rule and the history: high risk, no gain.
- **Then:** the squadron is written when an entry is filed shared or first becomes shared, and never recalculated. One place answers "whose is it".

**(e) The case against**
- **Strongest:** two entries that look alike, each naming only Osprey, can belong to different squadrons because of their past. 142 can also be left holding a meeting with none of its people. The window must say whose it is, and the transfer sheet must list them.
- **By the men named (as built):** ownership flips silently; this caused the faults.
- **By the filer:** he rejected it (D2243).
- **By kind alone:** fails on his one-man Training example.
- Nothing simpler survives.

**Do now**
1. Withdraw questions 2 and 3's notes 1 and 2.
2. Tell him the corrected rule and the D2149 correction.
3. Ask only note 3's words.
4. File the rest with borrowing.

**Not checked:** type check, build, any screen. "No screen can mix squadrons today" is from the backlog; I did not press it.

Files, in `D:/raptor-work/593/onerule/`: `note-alone.patch`, `note-alone.test.ts`, `send.txt`. My scratch copy is removed. High thinking was ordered; I cannot confirm the level from here.

## The Undo note alone, for one squadron's own meeting (tried on GitHub on the guard's branch, not built)

````diff
diff --git a/raptor-port/src/engine/overlay.ts b/raptor-port/src/engine/overlay.ts
index 1888eabf1c..4eb822b1c8 100644
--- a/raptor-port/src/engine/overlay.ts
+++ b/raptor-port/src/engine/overlay.ts
@@ -21,7 +21,7 @@ import { whoArr } from './slots'
 import { dayIso } from './verid'
 import { UNIT } from './unitview'
 import { unitOf } from '../storage/unitid'
-import { goesOnProg, INPUTS, inputOnDay, inputAtIso, inpId, inpLabel, isPersonal, inputCoversDate, dateOrd, idsOf, leadOf, onlyNamed, remarksShown } from './inputs'
+import { goesOnProg, INPUTS, inputBelongs, inputOnDay, inputAtIso, inpId, inpLabel, isPersonal, inputCoversDate, dateOrd, idsOf, leadOf, onlyNamed, remarksShown } from './inputs'
 import { hhmm } from './time'
 import { inputProtected } from './quarantine'
 import { rowElsewhere } from './weekstash'
@@ -291,6 +291,7 @@ export function landingRequests(unit: string): any[] {
 /* may a row for request `r` stand on a day dated `dt`: the request is an activity (a meeting, an appointment — isPersonal),
    covers the day, and is not filed under Unavailable. A request taken off ('r') still qualifies: its row stands as it is. */
 export const rowMayStand = (r: any, dt: any): boolean => !!r && (isPersonal(r.type) || goesOnProg(r)) && r.acc !== 'u' && inputCoversDate(r, dt)
+export const standsFor = (r: any, dt: any, unit: string): boolean => rowMayStand(r, dt) && inputBelongs(r, unit, inputAtIso(dt))
 /* is this row its request's row, for "one request, one row": every row with `src` whose request can stand on its day —
    never a DEAD one (its request gone, or a `kept` row on a day its request cannot stand on: D363 keeps it on the day the
    version had it, but it is not the request's row). A read-only request's rows are left exactly as they are. */
diff --git a/raptor-port/src/state/edit-rights-readers.test.ts b/raptor-port/src/state/edit-rights-readers.test.ts
index 62778dfeb8..c47fb50547 100644
--- a/raptor-port/src/state/edit-rights-readers.test.ts
+++ b/raptor-port/src/state/edit-rights-readers.test.ts
@@ -35,7 +35,7 @@ const INVENTORY: Record<string, { n: Partial<Record<keyof typeof Q, number>>; ki
   'state/view.ts': { n: { canEditSched: 4 }, kind: ['schedule'], why: `${SCHED}: the LATE mark from the board, a warning muted, a note made public, a slot armed` },
   'state/store.ts': { n: { canEditSched: 3, isAdmin: 10, maySchedEditPage: 1 }, kind: ['schedule', 'role'], why: `${SCHED} (a section moved or reordered, edit mode itself); the landing (D8: Edit Schedule left for View-only Sched where maySchedEditPage fails, an admin only); isAdmin — the role in force set on the Leave War and the member-view switch, a question about the person; two more since the guard rail's K5 (27 Nov 26): the switch's door reads which way it goes before it asks the guard, and again after the Tracker's question, to drop the press if the role moved meanwhile — the same question about the person; one more since KR-3 (6 Dec 26): the switch asks it again once the closing is done (closeThenSwitch), the same drop for a role that moved while what was open closed; one more since G1-fix4 item 3 (9 Dec 26): the same test handed to the Tracker's question as its still, judged before Save or Discard acts, so a role moved while it stood drops no chart edits` },
   /* (U2: "the master's press" — pressedByMaster — is gone; who may put Plan back is accounts.ts mayGivePlanNow, the one rule) */
-  'state/undo-wire.ts': { n: { canEditSched: 2, isAdmin: 3 }, kind: ['schedule', 'role'], why: 'which page an Undo lands on (Edit Schedule only where he edits the schedule in view); isAdmin with the account\'s own level in the step\'s squadron (stepStuck, a restore\'s admin) — the role beside a squadron already named' },
+  'state/undo-wire.ts': { n: { canEditSched: 3, isAdmin: 3 }, kind: ['schedule', 'role'], why: 'which page an Undo lands on (Edit Schedule only where he edits the schedule in view), and whether its note tells him of the button that puts a row back, which only he who edits the schedule in view can press (rowsNotBack); isAdmin with the account\'s own level in the step\'s squadron (stepStuck, a restore\'s admin) — the role beside a squadron already named' },
   'ui/AdminPage.tsx': { n: { canEditSched: 7, isAdmin: 1 }, kind: ['schedule', 'role'], why: 'Admin → Squadron config follows the schedule in view (D2317): its section and wave defaults, its three template doors (one door body), and whether the panel is greyed under "This is 149\'s set-up. Only an admin of 149 can change it."; Admin → Data\'s clears; isAdmin — which Admin tabs show' },
   'ui/AvailWindow.tsx': { n: { canEditSched: 1 }, kind: ['schedule'], why: `${SCHED}: switching a man off earning in the ALL AVAIL window` },
   'ui/ChangesWindow.tsx': { n: { canEditSched: 1 }, kind: ['schedule'], why: `${SCHED}: the changes window's member form for anyone who may not edit it` },
diff --git a/raptor-port/src/state/holderbase.ts b/raptor-port/src/state/holderbase.ts
index a3efd594a7..d8a18e34e8 100644
--- a/raptor-port/src/state/holderbase.ts
+++ b/raptor-port/src/state/holderbase.ts
@@ -21,16 +21,16 @@
    The week's copy in memory written on the way out (store.ts weekStashSnap) is this base, so a return to the week, and
    every cross-week read of it, starts from what its holder committed — as a reload does. */
 import { DAYS } from '../engine/data'
-import { INPUTS, goesOnProg } from '../engine/inputs'
+import { INPUTS, goesOnProg, inputSpanIso } from '../engine/inputs'
 import { UNIT } from '../engine/unitview'
 import { CURWEEK } from '../engine/waves'
 import { SCHED, dayApproved, dayCurVer, daySnapOf, protectedWeek } from '../engine/publish'
 import { keyDay } from '../engine/keys'
 import { posKey, ensureRowIds, rowsOf } from '../engine/rowids'
-import { viewOfWeek, standingRow, standsOn, requestRowFields, landingRequests } from '../engine/overlay'
+import { viewOfWeek, standingRow, standsOn, requestRowFields, landingRequests, issuedRowOf, standsFor } from '../engine/overlay'
 import { rebaseDayPending } from '../engine/drafts'
 import { inputProtected } from '../engine/quarantine'
-import { isPreservedWeek } from '../engine/weekstash'
+import { isPreservedWeek, rowElsewhere } from '../engine/weekstash'
 import { PEOPLE, whoId } from '../engine/people'
 import { HOOKS } from '../engine/hooks'
 import { armedRowKey, disarmSlot } from './view'
@@ -248,6 +248,22 @@ export function rederive(opts: { absorb?: Iterable<number>; live?: boolean } = {
   return changed
 }
 
+/** A REQUEST IS BACK ON THE PUBLISHED DAY THAT WENT OUT WITH IT, AND ITS ROW IS NOT — both, or null. A published day never lands such a
+ *  request again by itself (overlay.ts landRequests, D98), so only a press puts the row back: said by the Undo that brings the
+ *  request back after the day was saved without its row (state/undo-wire.ts). `was`: the request before that step (null: gone). Only where
+ *  the step brought it back to that day: it could not stand there before, or it has left another day, where its one row stood. Else its row
+ *  is off by somebody's own press — a plan that never held it is open, or the button itself has just been undone — and he is not told to
+ *  press it again */
+export function rowNotBack(id: string, was: any): { r: any; day: any } | null {
+  const r = (INPUTS as any[]).find((x: any) => x && String(x.iid || '') === id)
+  if (!baseActive() || !r || r.acc || inputProtected(r) || !goesOnProg(r)) return null
+  if (DAYS.some((d: any) => standsOn(d, id, r)) || rowElsewhere(id, r) !== null) return null
+  const then = was ? inputSpanIso(was) : null, now = inputSpanIso(r), left = !!then && !!now && (then[0] < now[0] || then[1] > now[1])
+  const day = DAYS.find((d: any, di: number) => { const ver = dayApproved(di) ? dayCurVer(di) : null
+    return ver != null && standsFor(r, d.dt, UNIT) && (left || !standsFor(was, d.dt, UNIT)) && !!issuedRowOf(daySnapOf(di, ver), id) })
+  return day ? { r, day } : null
+}
+
 /** the days of the loaded week a command's changes name — its days / sched.book / sched.mutes records (the row writer's own
  *  rule, state/persist.ts scheduleRows) */
 export function daysNamed(changes: readonly Change[]): Set<number> {
diff --git a/raptor-port/src/state/undo-wire.ts b/raptor-port/src/state/undo-wire.ts
index 05f80b59db..11a7d43345 100644
--- a/raptor-port/src/state/undo-wire.ts
+++ b/raptor-port/src/state/undo-wire.ts
@@ -58,7 +58,8 @@ import { askApprStep, lwPage } from '../leavewar/ui/lwnav'
 import { addedLeaveHours, barsWrite, isLeaveCode, isSickCode, notation, overlaps, recContribs, requestWin, warHolding, winsOf, type Contrib, type RequestRec, type Win } from '../leavewar/engine'
 import { dm, onMedical, typeLabel } from '../leavewar/inputgate'
 import { inputDates, warCodeOf, warCounts, type InputRead } from '../leavewar/absences'
-import { DATES, inputCoversDate, isSansAvail, namedOf } from '../engine/inputs'
+import { DATES, inpLabel, inputCoversDate, isSansAvail, namedOf, placeholderOf } from '../engine/inputs'
+import { rowNotBack } from './holderbase'
 import { UNIT_ROW_PREFIXES, GRANT_PFX, UNIT_PFX, UNITPLACE_PFX, PLACE_PFX } from './units-model'
 import { noticeDay, noticeLeftBell, isAcctNotice, isPlanLine, NOTICES, type Notice } from './notices'
 import { tellMovesFirst, linesMoved } from './acctlines'
@@ -1170,6 +1171,19 @@ let NOTE = { mark: -1, head: '', says: new Set<string>() }
 const noteNow = () => (NOTE.mark === restoreMark() ? NOTE : (NOTE = { mark: restoreMark(), head: '', says: new Set() }))
 const noteWords = (n: typeof NOTE): string => (n.says.size ? `${n.head}${/[.!?]$/.test(n.head) ? '' : '.'} ${[...n.says].join(' ')}` : n.head)
 export function sayUndone(text: string): void { const n = noteNow(); n.head = text; toast(noteWords(n), '') }
+/* THE REQUEST IS BACK AND ITS ROW IS NOT (state/holderbase.ts rowNotBack): said in the note of the Undo or Redo that brought it back, naming
+   the request, the button that puts its row back by the name it wears (ui/html.ts accCtl), and the page that button is on (he may have
+   pressed Undo on another) — to one who can press it. `was`: each request as it stood just before this Undo or Redo. */
+function rowsNotBack(entry: UndoEntry, dir: 'undo' | 'redo'): string {
+  if (!canEditSched()) return ''
+  const was = new Map<string, unknown>()
+  for (const c of entry.forward) if (c.collection === 'inputs' && (dir === 'undo' || !was.has(String(c.id)))) was.set(String(c.id), (dir === 'undo' ? c.after : c.before) ?? null)
+  const off = [...was].map(([id, x]) => rowNotBack(id, x)).filter(x => !!x)
+  if (!off.length) return ''
+  if (off.length > 1) return `${off.length} rows are not back on the programme: ${off.map(x => inpLabel(x!.r)).join(', ')}. Put each back under Personal Inputs on Edit Schedule.`
+  const { r, day } = off[0]!, press = !placeholderOf(r) ? '→ Ground' : /^Other$/i.test(String(r.type)) ? '→ Common' : 'Accept'
+  return `${inpLabel(r)} is not back on ${day.dow}'s programme. Press ${press} under Personal Inputs on Edit Schedule to put it back.`
+}
 export function undoNoteReplaced(says: readonly string[]): void {
   const n = noteNow(), up = !!n.head && toastShowing()?.msg === noteWords(n)
   if (n.head && !up) return
@@ -1201,7 +1215,7 @@ export function installGlobalUndo(): void {
   setUndoHooks({
     loadContext,
     snapView,
-    showBubble: sayUndone,
+    showBubble: (text, entry, dir) => { const off = entry && dir ? rowsNotBack(entry, dir) : ''; if (off) noteNow().says.add(off); sayUndone(text) },
     /* the change history's line for an undo or a redo, on every day it touched ([DRAFT-PENDING], Astra DP-04) */
     reversed: (entry, dir, restore) => {
       logReversed(entry as any, dir)
diff --git a/raptor-port/src/undo/timeline.ts b/raptor-port/src/undo/timeline.ts
index 5f204c9c7c..19327e36e3 100644
--- a/raptor-port/src/undo/timeline.ts
+++ b/raptor-port/src/undo/timeline.ts
@@ -49,7 +49,7 @@ export interface UndoHooks {
   /* A landing that drops open work waits for the restore's final check and lands on success only. */
   snapView?(entry: UndoEntry, dir: 'undo' | 'redo'): void | PendingLanding
   /* pop the undo/redo bubble (§8.2). */
-  showBubble?(text: string): void
+  showBubble?(text: string, entry?: UndoEntry, dir?: 'undo' | 'redo'): void
   /* B1 — carry a seen mark (`type`, its change `seen`) onto an image of the same record an older step will restore:
      return the image with the seen state on, or the same object when nothing changes (carrySeen) */
   seenOverlay?(type: string, seen: Change, image: unknown): unknown
@@ -1297,7 +1297,7 @@ export function globalUndo(onlyStep?: number): UndoResult {
   entry.beside = hooks.beside?.(entry.forward)
   landing?.land()
   bumpUndo()
-  if (hooks.showBubble) hooks.showBubble(bubbleText(entry, 'undo') + (passedInelig ? ` — the later ${notUndoneWhat(passedInelig)} stays; it isn’t undone here.` : ''))
+  if (hooks.showBubble) hooks.showBubble(bubbleText(entry, 'undo') + (passedInelig ? ` — the later ${notUndoneWhat(passedInelig)} stays; it isn’t undone here.` : ''), entry, 'undo')
   return { ok: true, entry }
 }
 
@@ -1332,7 +1332,7 @@ export function globalRedo(): UndoResult {
   entry.beside = hooks.beside?.(entry.forward)
   landing?.land()
   bumpUndo()
-  if (hooks.showBubble) hooks.showBubble(bubbleText(entry, 'redo'))
+  if (hooks.showBubble) hooks.showBubble(bubbleText(entry, 'redo'), entry, 'redo')
   return { ok: true, entry }
 }
 
````

### Its test

````ts
// @vitest-environment jsdom
/* Trial (chat 593): the Undo's note alone, with nothing of the two-squadron cure, for 142's own meeting (Hunter and Ranger). */
import { afterEach, expect } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { stashClear } from '../engine/weekstash'
import { curDraftId, dayDrafts, draftDup } from '../engine/drafts'
import { SCHED_TYPES, commitSchedVoid } from '../state/sched-commit'
import { writeInputs } from '../state/store'
import { switchDraft } from '../ui/board'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { A, B, THU, FRI, inp, start, meeting, lay, publish, item, signBox, list, undoN, redoN, oks } from './kit9'
import { it, note, order, pressAccept, re, report, MIX } from './d11kit'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })
const SAY = "Sync own is not back on Friday's programme. Press → Ground under Personal Inputs on Edit Schedule to put it back."
const setUp = (pub = true) => { start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI); HOOKS.editMode = () => true }

for (const how of ['deleted', 'moved to Thursday']) it(`${how}, a box signed, Undo twice: said; the button puts the row back, nothing left to go out, the older step still undoes`, () => {
  setUp(); item(FRI, 'NEW'); const was = order(FRI), l0 = list(FRI)
  if (how === 'deleted') removeInput(inp('own')); else writeInputs(() => re('own', 'Jul 16'))
  signBox(FRI); expect(undoN(2)).toEqual(oks(2)); const n = note(); report(n, order(FRI), list(FRI))
  expect(order(FRI)).toBe('BRIEF TAIL NEW'); expect(n).toContain(SAY)
  const said = pressAccept(FRI, 'own'); report(said, order(FRI), list(FRI)); expect(order(FRI)).toBe(was); expect(list(FRI)).toEqual(l0)
  expect(undoN(2)).toEqual(oks(2))
})
it('WITHOUT the button: is the older Undo still refused, note or no note?', () => {
  setUp(); item(FRI, 'NEW'); removeInput(inp('own')); signBox(FRI); expect(undoN(2)).toEqual(oks(2)); const u = undoN(1); report(u, note()); expect(u).toEqual(['REFUSED conflict'])
})
it('day not published: the row comes back by itself, nothing said', () => {
  setUp(false); removeInput(inp('own')); signBox(FRI); expect(undoN(2)).toEqual(oks(2)); report(order(FRI), note()); expect(order(FRI)).toContain('own'); expect(note()).not.toMatch(/not back/)
})
it('no press between: the row comes back, nothing said', () => {
  setUp(); removeInput(inp('own')); expect(undoN(1)).toEqual(['ok']); expect(order(FRI)).toBe('BRIEF own TAIL'); expect(note()).not.toMatch(/not back/)
})
it('the button pressed, then that press undone: not told to press it again', () => {
  setUp(); removeInput(inp('own')); signBox(FRI); undoN(2); pressAccept(FRI, 'own'); undoN(1); expect(note()).not.toMatch(/not back/)
})
it('a Redo of the delete says nothing', () => {
  setUp(); removeInput(inp('own')); signBox(FRI); undoN(2); expect(redoN(1)).toEqual(['ok']); report(note()); expect(note()).not.toMatch(/not back/)
})
it('a plan that never held the row is open; a new title undone: no word of a row', () => {
  start(); lay(FRI, ['BRIEF', 'TAIL']); HOOKS.editMode = () => true; commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) }); const live = curDraftId(FRI), o = dayDrafts(FRI).find((x: any) => x.id !== live)!
  meeting('own'); signBox(FRI); publish(FRI); switchDraft(FRI, o.id); expect(order(FRI)).toBe('BRIEF TAIL')
  commitInput(inp('own'), { ...draftOf(inp('own')), title: 'Named' } as any, [A, B]); undoN(1); expect(note()).not.toMatch(/not back/)
})
it('a meeting that also names a 149 man, the rest of the cure left out: what the button does', () => {
  start(); meeting('mix', MIX); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI); HOOKS.editMode = () => true
  removeInput(inp('mix')); signBox(FRI); undoN(2); const n = note(), s = pressAccept(FRI, 'mix'); report(n, s, order(FRI)); expect([/not back/.test(n), order(FRI)]).toEqual([true, 'BRIEF TAIL'])
})
void THU
````
