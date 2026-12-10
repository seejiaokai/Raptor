I read an exported copy of `5254ed037`, blind.

**Changes are required.** I found three defects: one can overwrite earned leave, and two can discard work for an action that subsequently stops. These are source findings, **not reproduced test failures**. I changed no files and ran no tests. I did not seek the deliberately removed material.

**1. High priority — switching award editors can restore an old amount and overwrite earned leave.**

Location: [DayList.tsx:180](D:/raptor-work/325/rc5/raptor-port/src/leavewar/ui/DayList.tsx:180), particularly the saved callback at line 191 and the write at line 500.

The second award’s Edit button captures that award’s displayed values **before** asking about the first editor. After Discard, it opens those captured values without rereading the award. Saving then writes the amount as well as the words, even if only the words were edited.

Exact fresh-data proof input:

1. On 3 January 2026, give one person two awards: A, **1 day**, “Exercise recovery”, given by “OC Ops”; B, **1 day**, “Standby”, given by “CO”.
2. Edit A. Change Reason to “Recovery, typed” and Given by to “Typed giver”. Assert both changes before proceeding.
3. Press B’s Edit. Assert the discard card is standing and A’s editor remains open.
4. While it stands, apply a valid incoming update to B: **5 days**, “Updated standby”, “CO”. Keep the same viewer, squadron and permission. Assert the live award now contains five days.
5. Answer Discard.
6. Change only B’s Reason to “Checked reason”, then Save.

Expected: B opens with five days and its updated reason; saving the reason preserves five days.

The observation disproving correctness is B opening with one day and “Standby”, then Save reducing the live award from five days to one. The code follows that path: the displayed award is a snapshot, and the writer accepts the submitted amount.

Fix, in order:

1. Retain the target award’s identity and originating context across the question, rather than its displayed values.
2. After the answer, resolve that award again from the current person/day records and check that editing it is still allowed.
3. If it is unavailable or no longer editable, preserve A’s editor and typing.
4. Otherwise initialise B’s fields **and changed-field baseline** from the newly read award.
5. Add the proof above, a target-removal case, and the ordinary unchanged-target control.

This affects newly created awards; it is not a problem confined to old demo data.

**2. Medium priority — Move closes the award editor before discovering that the move is no longer allowed.**

Locations: [DayList.tsx:204](D:/raptor-work/325/rc5/raptor-port/src/leavewar/ui/DayList.tsx:204), [Matrix.tsx:4420](D:/raptor-work/325/rc5/raptor-port/src/leavewar/ui/Matrix.tsx:4420), and the later rejection at [Matrix.tsx:797](D:/raptor-work/325/rc5/raptor-port/src/leavewar/ui/Matrix.tsx:797).

The local day-list helper asks about typing but has no action-validity check. Its delayed Move callback flushes the line and closes the list. Only afterwards does the grid discover that there is nothing the viewer may move.

Exact fresh-data proof input:

1. On 3 January 2026, create an award of three days and an approved local-leave record for the same person.
2. Open the award editor. Change Reason to “Recovery, typed” and Given by to “Typed giver”.
3. Press Move on the approved leave line. Assert the discard card and both typed values.
4. While the card stands, change the current Leave War role from admin to member, without changing viewer or squadron.
5. Assert that the card remains and the selected leave record is no longer returned as movable.
6. Answer Discard.

Expected: the list and award editor stay open with both values intact; no move begins and no award is written.

The disproving observation is the list closing and the typing disappearing, followed by “That record changed or is no longer there — nothing to move.”

Fix, in order:

1. Give the day-list helper a required check for whether its particular action can still proceed.
2. Run it before asking and immediately after the answer.
3. For Move, reread the exact selected record through the current movable-record rules **before** flushing words or calling the parent’s Move action.
4. If invalid, retain the list and editor unchanged.
5. Retain the valid path’s line-word flush, and test both rejection and a successful pickup **and landing** of the exact record.

The existing Move test at [msq-guard-discard-lw.test.tsx:710](D:/raptor-work/325/rc5/raptor-port/src/ui/msq-guard-discard-lw.test.tsx:710) checks that the question and list disappear and stored awards remain unchanged. It does not prove that Move actually picked anything up.

**3. Medium priority — a bell target can disappear while Tracker asks, yet Save or Discard still acts on the chart.**

Locations: [belltap.ts:95](D:/raptor-work/325/rc5/raptor-port/src/state/belltap.ts:95), [core.js:145](D:/raptor-work/325/rc5/raptor-port/src/tracker/app/core.js:145), and [topstate.ts:232](D:/raptor-work/325/rc5/raptor-port/src/ui/topstate.ts:232).

The bell supplies a check that the destination squadron remains permitted. That is necessary but insufficient: the bell’s target must still support the requested action. Target existence is checked when the bell action resumes, **after** Tracker has saved or discarded.

D3368 explicitly requires a bell line whose input has disappeared to keep the current page, squadron and open work, mark the line read, and say “That input is gone”.

Exact fresh-data proof input:

1. Use Hunter (an admin with Plan access to 149), currently viewing 142.
2. Make an unsaved Tracker chart change named `RC5-BELL-GONE`.
3. Create an input for Osprey (a member of 149), dated 15 July 2026, with a live input-remark notice addressed to Hunter.
4. Press that notice. Assert Tracker asks about switching to 149 and the chart remains dirty.
5. Apply an incoming deletion of that input. Keep the viewer, current squadron and access to 149 unchanged.
6. Answer **Discard them**. Repeat separately with **Save them**.

Expected: remain on 142; no input editor opens; the chart change remains unsaved and intact; the deleted-input notice is handled as D3368 requires.

The disproving observation is the chart change being discarded—or saved—before the resumed bell action discovers that the input is gone.

Fix, in order:

1. Let the bell caller supply a side-effect-free check of the complete pending action: current audience, target existence and any pending request it needs.
2. Pass that check through the bell entry helper to Tracker, combined with the existing squadron-permission check.
3. Judge it before either chart Save or Discard acts.
4. Handle an invalidated target without writing or dropping chart edits; retain the required read-mark and deleted-input message.
5. Test both answers with a deleted target, plus a valid-target control. Cover the corresponding pending-OIL and access-request routes.

The existing “answered by someone else while the question is up” bell test checks that nothing opens. It also needs to assert that the unsaved chart remains intact.

**Promise-led coverage inventory**

The inventory began with work that can be lost, including specialised local editors, rather than treating the five newly listed helpers as the boundary.

| Objects and production location | Visible sign and working gestures | Readers, writers and consequences checked |
|---|---|---|
| Leave War day-list award editor | Edit on the same/another award; another line’s Move; list close, Escape and outside press. At two changed controls, the card belongs to the pressed control. | Changed-field count, live awards, award writer, line-word flush, exact-record Move and landing. Findings 1–2. |
| Other Leave War forms | New period; Required name/panel; Manning numbers; bids; Selected days; counters; events and preset-add fields; OIL award/credit controls; exact open dates. Local close routes and competing actions must count each form separately. | Form baselines, sheet registration, local/shared closers, period validation and creation, selected period, live permissions, award and bidding consumers. |
| Input editors | Floating input window and schedule input form; leaving after one changed control asks. Save, Cancel and the four question sheets retain their own rules. | Input draft reader/writer, save state, medical/document/upchit consequences, OIL question and undo interception. |
| Calendar and settings | Calendar “Every weekday”, holiday and import forms; Inputs/SANS settings and default-window form. Selected import/file counts even without two typed controls. | Separate form reports, import selection, calendar writes, close/replace routes and named-squadron rights. |
| Admin forms | Current/archived user rows, Give access, Add a person, squadron creation, move/place rows, Old clutter and Edit History. Row replacement, folds and leaving must follow their particular rules. | Row reports, live account/squadron permissions, page removal, account changes and Undo/Redo consequences. |
| Help and Quals | Report-a-problem draft is protected when leaving its page/signing out, but survives a squadron pick. New qualification has one control and cannot qualify merely by typing more letters. | Page-specific loss rules and separate changed-control counts. |
| Tracker | Edit details, event editor and flex settings count separately; unsaved chart edits use Tracker’s own Save/Discard/Stay question. | Window reports, chart dirty state, permission bridge, persistence/reload and destination entry. Finding 3. |
| Global leaving actions | Page tabs/menu entries; squadron header/menu; member-view badge/menu/Input chip; sign-out in bar/menu; bell lines and lit access/OIL buttons; OIL-list actions; Help, Welcome, Quals/Calendar entry actions; Undo/Redo landings. | Form selection, save refusal/wait, all closing-helper callers, latest action validity, destination selection and notification handling. |
| Question renderers and overlays | Discard card, shared question card, Tracker question and four Input sheets; stacked windows, menus and bell list. Mouse/touch/key activation; Escape, outside press, repeated press and Keep editing. | Card anchoring, focus restoration, cancellation, undo blocking and cleanup. Rendering geometry and native caret behaviour remain unverified here. |

Excluded from the two-control count: self-saving line words, day notes and balances; search/filter fields; menus and selections; read-only lists; and independent one-control forms whose counts must not be added together. Cancel, Save and Done retain their explicit quiet paths.

Roles considered were admin, master, member, member view, home/other squadron, and Plan/View access. Relevant changes while waiting were permission loss, viewer/squadron change, target removal/update, another person completing an action, concurrent period creation, save completion/failure and a second press.

**Remaining scenarios, ranked after the specialised findings**

| Scenario and exact action | Expected result; observation that would disprove it |
|---|---|
| Required panel: change its number and mode; choose another period; answer Keep, then repeat with Discard. Repeat with only the number changed. | Two controls ask at the picker and name the panel; Keep preserves both; Discard switches; one control switches quietly. Wrong anchor/title, lost Keep values or a one-control question disproves it. |
| Create: request dates overlapping an existing period; separately create an overlap while the discard question stands. Repeat from the schedule offer and New period. | Existing invalidity is explained before asking; newly invalid creation preserves typing and creates nothing. A closed panel or duplicate period disproves it. |
| Tracker squadron/member-view change: revoke the relevant permission while its question stands; exercise Save and Discard. | No chart write/drop and no forbidden switch. With permission retained, Save must really save and continue. Either destructive rejection or valid Save acting as Stay disproves it. |
| Input sheets: prepare real native undo and redo history, then raise each of OIL, medical clash, document and upchit sheets. Press Ctrl/Cmd+Z, Y and Shift+Z; dismiss and repeat. | History does nothing behind each question and works again afterwards. Changed underlying text, or keys remaining blocked after dismissal, disproves it. |

These should run through desktop and phone production controls. Synthetic events alone cannot establish touch geometry, native text history or caret behaviour.

**Explicit negatives and the eight claims**

- **Shared Leave War checks:** I checked their before-question and after-answer placement and found no defect in that placement. The local day-list helper remains outside that protection.
- **Create:** I checked blank name, reversed dates, overlap, lost permission and concurrent overlap against the writer’s validation and found no mismatch in the examined creation paths.
- **Tracker rights:** I checked the ordinary squadron pick and member-view rechecks and found no defect in their placement. Valid Save still reaches persistence and requires a successful result with no remaining dirty chart.
- **Roll-call:** it inventories calls to its five named helpers, but cannot establish complete coverage or correct predicates. The day-list helper escapes it; the bell’s incomplete predicate satisfies it.
- **Back to Approvals:** I checked its admin-only rendering condition and found no defect.
- **Second award Edit / Move:** their ordinary asking paths are present, but findings 1 and 2 prevent accepting the full claims.
- **Input undo:** all four sheet states arm the shared interception; the handler covers Ctrl/Meta Z and Y, including Shift+Z, and removes listeners on cleanup. I found no source defect there; native-browser proof is still owed.
- **Required picker:** the added tests cover two separate controls, Keep, Discard and the one-control case.

I found no wrong-squadron or wrong-person write in the examined paths. Finding 1 overwrites the correct award with stale values. I did not count the open readings concerning grid dragging, credit-bar release or deferred iPhone caret behaviour as defects. Nor did I count the expressly permitted failed-save-after-closing case.

**Test assessment and host handoff**

The new tests generally assert useful premises, especially the standing question, changed controls and revoked rights. The gaps are changing targets during the wait and proving the complete downstream action.

The new roll-call checks the presence of the word `still` and a written reason; it does not test whether the predicate covers the complete action. The schedule creation test uses a synthetic offer button, so it does not prove that the production offer is visibly reachable.

The desktop OIL undo test prepares redo by pressing Undo **after the question is already standing**, where Undo is now blocked. Consequently, unchanged text after Redo may merely demonstrate an empty redo history. Prepare and assert both histories before opening the question, then verify release afterwards.

The permission-reader count changes correspond to added checks; I found no evidence that those assertions were loosened to conceal a failure. I cannot verify any claimed failing-first run or passing result from this export.

For the host, add the exact proof inputs above under these proposed test names:

- `RC5-AWARD-REFRESH` and `RC5-MOVE-REVOKED` in the existing Leave War discard test.
- `RC5-BELL-GONE`, separately for Save and Discard, in the existing bell-after-question test.

Run each file separately from `raptor-port`:

```text
npx vitest run src/ui/msq-guard-discard-lw.test.tsx --maxWorkers=2 -t "RC5-"
npx vitest run src/tracker/msq-bell-recheck-after-ask.test.tsx --maxWorkers=2 -t "RC5-BELL-GONE"
```

These proposed tests do not yet exist; the commands are host instructions, not reported results.

**Tidiness note — filed here, not fixed**

1. Can every delayed action, including local helpers, require one explicit latest-validity check?
2. Can pending actions retain identities and reread current values instead of retaining record snapshots?
3. Can the coverage checks enforce that contract and its deliberate exceptions beyond matching helper names and words?

Rulings: none this session.

