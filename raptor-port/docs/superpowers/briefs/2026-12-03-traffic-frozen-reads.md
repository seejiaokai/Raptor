# [TRAFFIC-FROZEN] — the four blind code reads of 3289fc22e (chat 240, 3 Dec 26), whole

Brief: the export's READ-BRIEF-traffic-frozen.md (D:/tfr240), the same words for Astra, the fresh Opus and the fresh Fable; the security reader its own prompt (D1411). Each read blind, none seeing the walk or another reader.

## astra

Read an exported copy of commit 3289fc22e (branch claude/traffic-frozen-239), D:/tfr240.

The changed Traffic path appears correct by source inspection. I found one adjacent failure in the requested frozen-window audit: day details opened from a saved-plan preview describes the working copy. I also found a weak closing assertion in the new tests.

This is a read-only code report. I ran neither the app nor tests, changed no files, and read no other reader’s report or this round’s walk results. The removed handoff block and scenario files were not sought. No handoff was supplied after compaction.

The change warrants **FULL** checking because it touches the issued record, a shared window and who may edit. This report supplies the code-reading part only.

**1. Adjacent finding — P2: a saved plan’s day details describes another plan**

This is outside the changed Traffic path, but inside the brief’s explicit request to inspect other windows opened from frozen faces. It affects newly created plans.

**Setup and action**

1. On an unpublished day, create Plan A with one flying wave.
2. Create Plan B, add a second flying wave, and leave B as the working copy.
3. Open View-only Sched and select Plan A from that day’s plan picker.
4. Confirm the schedule shows A’s one wave.
5. Press the day’s name or date to open day details.

**Expected:** the tasking figures describe the plan displayed.

**Code-predicted observation:** day details reports two waves and derives its tasking and warnings from working Plan B. Traffic opened from the same preview correctly reads Plan A. The two windows therefore answer about different copies of the day.

**Cause:** [Modals.tsx](D:/tfr240/raptor-port/src/ui/Modals.tsx:49) handles the issued face and an Edit Schedule preview of a published version. It excludes saved plans from that second branch. On View-only Sched’s saved-plan preview, neither branch applies; `dayDisplaysOfficial` is false and `draw()` reads live `DAYS`. The day-details opener carries only the day number.

**Exact fix**

1. Add a regression through the real View-only plan picker and day-details opener using the two-plan setup above.
2. In DayPop, resolve the displayed copy using the same cases as the day renderers:
   - View-only, published and “as issued”: current issued version.
   - View-only, published and “Working draft”: live.
   - View-only, unpublished with a valid saved-plan selection: that saved plan.
   - Edit Schedule with a valid preview: that preview.
   - Otherwise: live.
3. Build both the title and body inside `withChipWorld` for the resolved version. Preserve the existing published-version warning handling; saved plans must not inherit the working day’s warnings.
4. Check the callback’s `ok` result. An unresolved version must not fall through to live content under a frozen interpretation.
5. Assert A’s wave count, aircraft count and absence of B-only warnings. Also assert opening and closing the panel changes neither plan nor history.

The host must reproduce this before counting it as a confirmed runtime finding. Whether D3141 itself extends to saved plans remains an owner reading; the concrete mismatch above is independently observable between a displayed plan and its details.

**2. Verification gap — the new disappearance test does not require closure**

In [frozen-traffic.test.tsx](D:/tfr240/raptor-port/src/ui/frozen-traffic.test.tsx), T6 asserts that the conjunction of “issued text is present” and “window is open” is false.

That passes if the window remains open but falls back to `UNPUBLISHED LINE`—precisely a dangerous failure this check should reject. It also passes if the window remains open with an empty list.

**Exact fix**

1. Before unpublishing, assert the window is open and lists the issued line.
2. After unpublishing, assert `AIRKEY === null`.
3. Independently assert the Traffic window is hidden.
4. Assert no visible Traffic content contains the unpublished line.
5. Add the same checks for Undo removing the displayed publication.

The implementation currently returns no waves when its version disappears, so I did not find the fallback defect itself.

The tests also depend on earlier tests’ state: T2–T6 inherit the publication and traffic created by T1. Give each case its own fixture, or express the sequence as one explicitly ordered scenario. In particular, an isolated T5 must create its own published Original.

**Coverage, starting with the specialised surfaces**

| Surface or object | Visible sign and working gesture | Source-reading result |
|---|---|---|
| View-only saved-plan preview | Plan banner; Traffic beside each ordinary wave opens that plan’s read-only list | Version reaches the window. No Traffic defect found; day-details mismatch above. |
| Edit Schedule saved-plan preview | Renderer supports a read-only plan and versioned Traffic button | No ordinary production opener found. The plans menu switches plans directly; entering Edit Schedule clears carried draft previews. Already recorded as `[PLAN-BANNER-DOOR]`. Do not count a direct state-setting test as a walked door. |
| Scheduler Board, older published version | Changed Traffic appears as a marked word, not a button | Correctly has no Traffic-opening gesture. No missing version argument here. |
| Scheduler Board, saved-plan preview | Read-only renderer, with no Traffic button | Supported render state; ordinary plan-preview opener absent as above. |
| Scheduler Board, OIL Earn | No Traffic button | Intentional separate mode. No accidental editing door found. |
| Desktop next-week preview | Inert day preview; pressing it loads that week | Separate renderer emits no Traffic button. No current-week Traffic address leaks into it. |
| View-only issued day | Traffic button and applicable issued amendment mark; read-only list | Carries the issued version. Working changes and live wave positions are not used. |
| View-only published day, Working draft | Explicit “Working draft — not issued” banner; read-only Traffic list | Carries no frozen version and reads live traffic. Correct. |
| View-only unpublished current plan | Draft face; read-only Traffic list | Reads live traffic. Correct. |
| Edit Schedule working day | Traffic button; typing, removal, Add row and Done for the authorised editor | Keeps the live path. No change found to its edit logging or amendment path. |
| Scheduler Board working day | Same Traffic editing window | Live button intentionally carries no version. |
| Standalone SC/AVALON/BB waves | No Traffic button | Excluded by both builders. No missing frozen call site found. |
| Empty ordinary wave / empty booking list | Traffic button; empty-list message | Does not need a formation or an existing traffic array to open. |
| CSV and PDF report builders | No Traffic window or Traffic-list field | Separate reporting paths; this change adds no consumer there. |

The production day-building paths checked were EditWeek, its idle warm rendering, ViewWeek and SchedBoard’s snapshot rendering. I also searched production Traffic-button emitters: the week builder and Board builder are the two relevant emitters.

**Readers, writers and downstream effects**

- **Version selection:** the week button carries `PVV` only for a frozen version. The click handler forwards it unchanged.
- **Working-draft distinction:** View-only’s Working draft is a preview in ordinary language, but its code path calls the live day builder without the snapshot wrapper. It passes no version. `daySnapOf(di, 'live')` would return null; the new attribute condition also explicitly excludes `'live'`.
- **Wave identity:** opening records the wave’s identity from the selected wave list. `airGo` searches only that same list. `reKeyAir` changes the position without clearing the version. I found no route that searches the live day after a frozen wave fails to resolve.
- **Typing:** checks editability before changing traffic.
- **Blur:** reaches `airEdit`, which checks editability before marking or saving.
- **Remove row and Add row:** each checks editability before mutation.
- **Done:** closes the window; frozen windows do not display it.
- **Close, Escape and outside press:** close the window. A frozen list has no typing to commit.
- **Logging, pending marks and persistence:** live edits retain the existing `markEdit` and `afterSchedMutate` path. Frozen reads bypass those writes intentionally. I found no new write caused merely by opening the list.
- **Text handling:** traffic text remains escaped in both presentations; the title is React-rendered. No new text-injection path found.

For a frozen window, the shared editability test requires `AIRVER == null` and therefore refuses all its write routes. Read-only is enforced in handlers as well as by withholding controls.

**Roles and neighbouring windows**

- **Scheduler/admin:** live editing remains on Edit Schedule and its Board; issued Traffic stays read-only.
- **Member:** View-only Traffic stays a plain list, including the expressly selected Working draft.
- **Guest, pending access or signed out:** no schedule surface is offered by the current access flow. A real sign-out resets popup state.
- **ALL AVAIL:** I checked the opener’s version information, `withChipWorld` reader and version guard before changing who earns OIL. No corresponding live-copy write hole found.
- **Input window:** frozen rows withhold the editing opener. I found no frozen input label that opens the live input editor through the inspected paths.
- **Stores:** frozen week and Board renderers show store text without the editing configuration button or removable chips. No corresponding write door found.
- **Warnings:** published-version previews use their version’s warning handling; selection uses the displayed warning bundle. No Traffic-related regression found.
- **Day details:** ordinary issued and older published-version handling exists; saved-plan handling is the exception reported above.

**Readings of the promise**

| Reading | Assessment |
|---|---|
| Issued Traffic must show the version displayed and refuse edits, including for an admin | **Supported.** Directly covered by D3141 and D1647. |
| An older published-version Traffic list must read that version and refuse edits | **Supported** as the recorded reading of D3141. |
| Saved plans fall within D3141’s “every frozen view” extension | **The owner’s to decide.** The implementation supports them; View-only’s read-only requirement already applies independently. |
| Edit Schedule’s older-version Traffic should remain a button rather than a marked word | **The owner’s to decide**, as the brief and backlog say. D3014’s full row specifically names the Board’s word-only treatment; it does not establish a universal ban on the week’s button. |
| An open issued window follows a newly published amendment automatically | **The owner’s to decide.** The code keeps the version captured when opened while it still resolves. |
| A displayed version disappearing closes the window | **The owner’s to decide** as product behaviour. This is the implementation’s chosen behaviour; it safely avoids falling back to unpublished traffic. |
| A saved plan becoming the working plan invalidates its open Traffic preview | **The owner’s to decide.** Unlike ALL AVAIL’s preview pruning, Traffic checks whether the saved blob resolves, not whether that plan has become selected. |

An additional distinction matters: the stored version identifier is re-resolved on each repaint. It is not a private copy of the traffic taken at opening. Consequently, removal closes the window, but replacing content under a still-resolving identifier makes the window follow that content.

**Ranked scenarios for the host**

These are reproduction instructions and failure observations, not claims of executed checks.

1. **Saved-plan details mismatch.** Use finding 1’s one-wave/two-wave setup. Open the saved plan, then Traffic and day details. Traffic must show A; details must describe A. Two waves or B-only warnings in details disproves consistency.

2. **Issued wave displaced in the working copy.** Publish two waves with distinctive labels and traffic. Insert, reorder and delete waves in the working copy. As a member, open each issued Traffic button. Any inserted traffic, wrong title, missing issued list or editing control disproves correctness.

3. **Original versus successive amendments.** Publish Original, AL1 and AL2 with different traffic. Leave a fourth unpublished value. Open Original and AL1 from Edit Schedule, and current issued AL2 from View-only. Each must show its own value. The fourth value on any issued face is a failure.

4. **Saved-plan Traffic through its actual door.** On an unpublished day, leave B live and select A on View-only. Open Traffic. Expect A’s list and no editing controls. Then select the current plan and expect its live list. Passing `'live'` as an unresolved frozen version, or reading B while A is shown, is a failure.

5. **Every frozen write route.** Open an issued list as an admin. Check typing boxes, removal, Add row and Done are absent. In a unit test, exercise stale input/blur/delete events against the frozen state and compare live traffic, snapshot traffic, history and pending marks before and after. Any mutation is a failure.

6. **Undo/Redo with a live window open.** Add and edit traffic, then Undo and Redo through the exposed bar. Undo a wave insertion/removal before the open wave. Expect the window to follow its wave, refresh its list and keep correct subsequent edit history. Another wave’s list or a wrong “before” value is a failure.

7. **Undo/Redo with a frozen window open.** Undo a working-copy traffic change or structural change. The frozen list must remain unchanged while its version exists. Undo the publication itself: under the implemented policy, assert closure explicitly. Redo must not silently reopen an editable window.

8. **New publication while an issued window remains open.** Arrange a controlled same-session update while the window is open. Record that the underlying issued day advances while the window keeps its opening version. This tests the unresolved follow-versus-stay choice; do not mark either policy approved without the owner’s answer.

9. **Unpublish and saved-plan deletion.** Remove the exact version the window reads. Expect closure under the implemented policy, never live fallback. Separately remove a newer amendment while the window reads an older surviving version: it should retain that older list.

10. **Navigation and session changes.** With Traffic open, change week, page, Board day, leave the Board, and sign out. Ordinary bar controls close it first; page/week/session resets clear its identity and version. Reopening must use the new surface’s context.

11. **Another browser tab’s save.** I found no automatic browser-storage update listener supplying live cross-tab schedule updates in this export. Do not treat a manually issued notification as proof of that integration. If the host supplies a controlled incoming-state replacement, repeat scenarios 8–9; a reload should start with popup state closed.

12. **Phone, desktop and keyboard.** Repeat opening and closing from the week and Board; press Undo/Redo above the window; then Escape. Check actual hit targets, focus return, long traffic lines and empty lists. Those physical behaviours cannot be established by this read.

**Tidiness note — changed lines only, filed here and not fixed**

- **Duplication:** no new duplicated Traffic resolver needing consolidation found. `airWaves` gives opening and later reads one source.
- **Names:** `AIRVER` and `airWaves` accurately describe their use.
- **Comments:** the new comment associating saved-plan read-only behaviour with D3141 should explicitly call that coverage the builder’s reading. Also distinguish supported Edit Schedule plan-preview rendering from a production door: that door is presently absent.

**Disposition:** no confirmed defect found in the changed Traffic path by static inspection. Reproduce the adjacent day-details finding, strengthen the disappearance test, and retain the unresolved product readings in the host’s report.

Walk: NOT DONE — the brief prohibits running the app.  
Tests: read, not run.  
Files changed: none. No commit or push.  
Rulings: none this session.
## opus

Read an exported copy of commit 3289fc22e (branch claude/traffic-frozen-239), D:/tfr240.

Fresh, blind Opus code read of [TRAFFIC-FROZEN] (his D3141). No handoff block was pasted into this chat; none was read. No other reader's report and no walk result were seen. No file in D:/tfr240 was changed. No unit test was run: `raptor-port/node_modules` is absent, so each claim below that needs a run names the test to write.

Files read: `ui/pops.ts` (AIRKEY/AIRRID/AIRVER, airWaves, setAirKey, the resets), `ui/Modals.tsx` (DayPop, airGo, airEditable, airEdit, AirPop), `ui/html.ts` (withDaySnap, withChipWorld, dayPreviewHTML, dayIssuedHTML, viewDayHTML, the wave head's Traffic button, the plan banner), `ui/interactions.ts` (the data-air click), `ui/board.ts` (boardHTMLBody's Traffic, switchDraft), `ui/SchedBoard.tsx` (the board's look), `ui/EditWeek.tsx` (the week's look), `engine/publish.ts` (daySnapIn/daySnapOf, dayCurVerIn, dayVersions), `engine/drafts.ts` (draftSelect, curDraftId, the stowed-blob rule), `state/view.ts` (DPREV and its resets, setDayPreview, prunePreviews, dayDisplaysOfficial, the ALL AVAIL window's close), `state/history.ts` (Undo carries the plans and the selected plan), `state/store.ts` (week and squadron change), `ui/sheetfocus.ts` (the Traffic window holds no keys), and the test `ui/frozen-traffic.test.tsx`.

---

## 1. The map: every place, door and route

### Who draws a Traffic button, and what version it now carries

| Face | Builder | Button? | Version on the button | The window reads | Right? |
|---|---|---|---|---|---|
| View-only Sched, a published day, the issued face | viewDayHTML → dayIssuedHTML → withDaySnap(dayCurVer) | yes | the current issued version | that issued version, read only | yes (D3141) |
| View-only Sched, a published day, "Working draft — not issued" (VWORK) | viewDayHTML → dayHTML, live | yes | none | live working copy, read only (D1647) | yes — the face itself is the live working draft |
| View-only Sched, an unpublished day | viewDayHTML → dayHTML under official warnings, live | yes | none | live working copy, read only | yes — no issued version exists |
| View-only Sched, an unpublished day carrying a saved-plan look from Edit Schedule (DPREV survives a page change — its reset scopes are session and week only) | viewDayHTML → withDaySnap('d:<id>') | yes | 'd:<id>' | that plan's stored copy, read only | consistent with the face; an unlisted case (§3) |
| View-only Sched, a protected (unreadable / older) week | dayUnsupportedHTML | no | — | — | yes |
| Edit Schedule, working copy | EditWeek → dayHTML(di, ed, true) | yes | none | live, editable for an admin | yes (unchanged) |
| Edit Schedule, a look at an issued version | EditWeek → dayPreviewHTML → withDaySnap(verId) | yes | the verId | that version, read only even for an admin | yes (the agent's reading of D3141) |
| Edit Schedule, a look at a saved plan | EditWeek → dayPreviewHTML → withDaySnap('d:<id>') | yes | 'd:<id>' | that plan's stored copy, read only | reading (1); see finding 1 for when the stored copy goes stale |
| Scheduler Board, live, admin on Edit Schedule | boardHTML(di) | yes | none | live, editable | yes |
| Scheduler Board, a look (issued or plan) | withDaySnap → boardHTML(di, true) → mvRO | no — the word "Traffic" only where it changed, marked | — | — | yes (D3014) |
| Scheduler Board, read-only or OIL mode | mvRO | no — word only | — | — | yes |

I checked for other builders of a Traffic door (`grep data-air|airbtn` across `src`): only `html.ts` and `board.ts` draw one, and only `interactions.ts` opens the window (`setAirKey`); nothing else calls `setAirKey` except the resets. The day builder `dayHTML` is called only from EditWeek, dayPreviewHTML, dayIssuedHTML and viewDayHTML; the board builder only from SchedBoard. Export/print read the issued snapshot and draw no button. No missing call site found among the faces.

`PVV!=='live'`: `withDaySnap` never sets PV for 'live' (daySnapOf('live') is null), so that guard never matters (tidiness note).

### Every write route of the window, with a version

- Typing (`onInput`): refused — `airEditable()` is false when AIRVER is set, and the read-only markup draws no typing box anyway.
- Leaving a box (`onBlur` → `airEdit`): refused at `airEdit`'s first line.
- ✕ (`data-airdel`): not drawn; the handler is refused too.
- Add row: not drawn (the footer is admin-only); the handler is refused too.
- Done: not drawn; only ✕ / Escape / a press on the shade, which only close.
- Undo / Redo with the window up (D1645): they change the live day, never the stored version, so the window's list does not move — correct for a frozen face. The `TRWAS` refresh on repaint only copies the version's list into a local; nothing writes it back while AIRVER is set.
- Opening (`setAirKey`): reads only; `AIRRID` is taken from the same stored version the button was drawn from. The open effect reads `g.traffic` into a local, never writes it.
I checked these and found nothing.

### reKeyAir and the id match, with a version
With AIRVER set, `airWaves` returns the stored version's own wave list, which nothing can change, and `AIRRID` came from that same list. So `ws[gi].rid === AIRRID` always holds and `reKeyAir` never runs; it cannot land on a live wave. If the version stops resolving (an unpublish, an Undo of the publish), `airWaves` returns null and the window closes. I checked this and found nothing — except the case where the version still resolves but no longer means what the window shows (finding 1).

### What the changed path no longer runs
For a live face, `airWaves` reads `DAYS[di].waves` exactly as the old code read the live day; `airEditable` adds only `AIRVER == null`. For a version, it no longer runs `markEdit`, `afterSchedMutate` or the edit log — intended. Nothing else dropped.

### Every state × event while the window is open

| Event | Live face (no version) | Frozen face (version) |
|---|---|---|
| Week change | closes (AIRKEY_NAV, 'week') | closes |
| Page change | closes (AIRKEY_NAV, 'page'; and the bar's other controls close it first) | closes |
| Sign-out / session | closes (POPS reset; AIRVER has its own entry) | closes |
| Squadron change (midnight posting move) | `switchUnit` → `enterWeek` → resetViewState('week') → closes | closes |
| Another tab's save | the app has no live cross-tab update (no storage/BroadcastChannel listener), so nothing changes under the window | same |
| A publish | only on Edit Schedule, from the day head under the veil (a press there closes it); Redo of a publish keeps an issued look's version resolvable and on screen | consistent |
| An unpublish / Undo of a publish | — | the version stops resolving → closes (T6) |
| Undo / Redo of a plan switch | live list follows the wave by its id (unchanged) | **stays open on a stale stored copy — finding 1** |
| A press by the keys behind the window on "← Back to live copy", "Switch to this plan" or "Load onto working copy" (the window holds no keys — sheetfocus.ts useEscWindow only) | unchanged behaviour | **stays open on the version while the face beneath is now live — finding 1** |

### Other windows a frozen face opens
- ALL AVAIL: the count chip carries its version; `withChipWorld` replays it; the window closes when its version goes or a plan becomes the live one (`prunePreviews`). Nothing found.
- Day details (ⓘ): the issued face and an issued look read that version (`issuedFaceVer`, `lv`). **A saved-plan look reads the live day** — the comment says on purpose ("A plan's look keeps today's behaviour"); admin only; no write. Not a finding of this change, but it bears on reading (1) — §3.
- An input's window, the SANS cards, stores, a warning: their doors are drawn only when `ed` (false on every frozen face) or are gated on PV; nothing found.

---

## 2. Findings, ranked

### Finding 1 (medium, admin only, Edit Schedule) — a saved-plan look's Traffic window outlives the look and shows the plan's stale stored copy over the live day

**What goes wrong.** The window holds the version of the button pressed for as long as it is open, and never checks that the face beneath still shows that version. For an issued version that is harmless: the record never changes, and when it goes the window closes. For a saved plan it is not: the stored copy of a plan is only kept up to date while the plan is parked. While a plan is the live one, the live day *is* that plan and its stored copy is left as it was when it was last parked (engine/drafts.ts: "The live DAYS[di] IS the working copy of the SELECTED draft"; draftSelect stows only the outgoing plan). The rest of the app already knows this: `prunePreviews` drops a look at a plan that has become the live one, and the ALL AVAIL window closes for the same reason ("bring the plan out, and the version … is now the working copy — so the window closes"). The Traffic window has no such check.

**Route A — Undo of a plan switch (proved by reading, needs a run):**
1. Edit Schedule, an admin, an unpublished day with two plans, A and B; A is the live plan.
2. Open wave 1's Traffic and type "A-NEW" (A's stored copy does not have it — A is live).
3. Switch to B (the plans menu). A's live day, with "A-NEW", is stowed into A's stored copy. One Undo step.
4. Preview plan A (the plans menu). Press wave 1's Traffic: the window lists "A-NEW", read only. Correct.
5. Press Undo in the top bar (it stays pressable over the window, D1645). The switch is undone: the plans list and the selected plan come back as before step 3 (state/history.ts carries `SCHED.drafts` and `SCHED.curDraft`), so A is live again and A's stored copy is the one from before step 2 — without "A-NEW". `prunePreviews` drops the look; the page shows A live, with "A-NEW", editable.
6. **Seen:** the window stays open, still read only, now listing A's *old* stored traffic — without "A-NEW" — over the live A that has it. Same title "Traffic · WAVE 1", no sign that it is anything but the live list. He cannot type into it either, though he is on the live working copy.

**Route B — a press by the keys behind the window (needs a run to prove the keys reach it):** on Edit Schedule with a look at plan B or at an issued AL1 and its Traffic window open, Tab onto the look's banner ("← Back to live copy", "Switch to this plan" or "Load onto working copy") and press Enter. The window keeps no keys (Modals.tsx uses `useEscWindow` only), and a key press is not a press on the shade, so nothing closes it. The face beneath becomes the live working copy; the window goes on listing the version's traffic, read only, under the same title. After any later edit to the live Traffic, the window and the page disagree.

**Cause.** `ui/pops.ts airWaves` checks only that the version still resolves (`daySnapOf(di, AIRVER)`). It does not check that the face on screen still shows that version, nor that a 'd:' version is not now the live plan.

**Fix — step by step (the general fix, recommended; it also settles open reading (3) the way the app's other windows already go):**
1. In `raptor-port/src/ui/html.ts`, beside `issuedFaceVer`, add one exported function that answers "which version does the face of day `di` show on this page right now, or null for a live face", mirroring the renderers' own choices:
   ```ts
   export function faceVerNow(di:any){di=+di
     if(protectedWeek())return null
     if(CURPAGE==='viewsched'){
       if(dayApproved(di))return VWORK.has(di)?null:dayCurVer(di)
       const v=DPREV.get(di); return isDraftVer(v)&&daySnapOf(di,v)?v:null }
     const v=DPREV.get(di)
     if(v==null||!daySnapOf(di,v))return null
     if(isDraftVer(v)&&v==='d:'+curDraftId(di))return null
     return v }
   ```
   (check the imports html.ts already has: `VWORK`, `DPREV`, `CURPAGE`, `isDraftVer`, `curDraftId`; add any missing from `../state/view` and `../engine/drafts`.)
2. In `raptor-port/src/ui/Modals.tsx` `airGo`, right after `const [di, gi] = …`, add:
   `if (String(faceVerNow(+di!) ?? '') !== String(AIRVER ?? '')) return null`
   (import `faceVerNow` from `./html`, which Modals.tsx already imports from). A null from `airGo` already closes the window through the existing `useLayoutEffect`. This closes the window whenever the face it was opened from stops showing its version — the plan made live by an Undo or Redo, a look left by the keys — and, the other way, a live window whose face has turned into a look.
3. Leave `pops.ts airWaves` as it is (it still returns null for a version that no longer resolves).
4. Optional tidiness, same change: have `state/view.ts prunePreviews` and its ALL AVAIL close use the same "a 'd:' version that is now the live plan" test as step 1, so the rule is stated once.

Minimal alternative, if the owner rules reading (3) differently and only the stale-plan case is to be fixed: in `pops.ts airWaves`, before `daySnapOf`, add `const cd = curDraftId(di); if (cd != null && AIRVER === 'd:' + cd) return null` (import `curDraftId` from `../engine/drafts`). This fixes Route A only, not Route B.

**Test that fails before the fix (T7, in `ui/frozen-traffic.test.tsx`, through the real App):**
- Pick a never-published day of the seed week (assert `!dayApproved(di)`); as an admin on Edit Schedule, make two plans (`draftDup(di)`, or the plans menu's "+ Alt Plan"); note the live plan's id X and the other Y.
- Through the window on `#eWeek [data-air="<di>|<gi>"]`, type "X-NEW" onto the live plan X (the file's `typeLine` helper); close it.
- Switch to Y (`switchDraft(di, Y)` from `ui/board.ts`, which makes the Undo step).
- `setDayPreview(di, 'd:' + X)`; open the Traffic window from the week; expect `listed()` to be `['X-NEW']` and `editable()` false.
- Press the top bar's Undo (or call the app's own Undo routine) once.
- Expect `curDraftId(di) === X` and `DPREV.has(di) === false` (the setup is right), then **expect `airOpen()` to be false**. Today it stays true, listing X's older stored line.
- Route B as T8: with the look and window open, dispatch a click on `[data-golive="<di>"]` (what Enter on it does), then expect `airOpen()` false.

### Finding 2 (low, test only) — T6 does not pin what its name says

**What goes wrong.** T6 is titled "the version gone while the window is open: the window closes", but asserts
`expect(listed().includes('ISSUED LINE') && airOpen() && SCHED).toBeFalsy()`. That passes if the window stays open showing the working copy's "UNPUBLISHED LINE" — exactly the regression a later change could bring in (for example, `airWaves` falling back to the live day when the version stops resolving, which would show a member's former issued face the working copy's unpublished lines).

**Cause.** The assertion is a conjunction with a stray `SCHED` (always truthy) instead of a direct check that the window closed.

**Fix — step by step.** In `raptor-port/src/ui/frozen-traffic.test.tsx` T6, replace that `expect` with:
`expect(airOpen(), 'the window closed with its version').toBe(false)`
and keep, as a second line, `expect(listed(), 'nothing listed').toEqual([])`. Check it fails if `airWaves` is changed to return the live day's waves when `daySnapOf` is null.

---

## 3. The open readings, and what the code makes each ruled word mean

**(1) The saved-plan look counted as a frozen face, read only — supported, with one gap for him.** The look's own banner already says "Viewing plan … — read-only. Switch to it to make it your working copy", and before this change a line typed into the window there landed on the *live* plan, not the plan on screen — so read only is the only answer that matches what the face says. The gap: on the same plan look, the day details window (ⓘ) still reads the live day, on purpose ("A plan's look keeps today's behaviour", Modals.tsx DayPop). So one face now opens two windows that read two different plans. Whether day details should follow the plan too is the owner's to decide; if yes, in DayPop add `const pl = CURPAGE === 'editsched' && DPREV.has(di) && isDraftVer(DPREV.get(di)) ? DPREV.get(di) : null` and draw through `withChipWorld(di, pl, false, draw)` when it is set. The same holds for the plan look carried onto View-only Sched (below).

**(2) Edit Schedule's look opening a read-only list against D3014 — not contradicted by its words; the owner's to decide for consistency.** D3014's full row is about the Scheduler Board in a look back (its question 4.5 named "the board in a look back"); it says nothing about the Edit Schedule week. But the two surfaces of one look now differ: on the board's look there is no way to read the traffic at all (the word appears only where it changed, and is not a button); on the week's look the button opens the read-only list. D754 asks for the same everywhere — either the board's word becomes a button that opens the same read-only list, or the week's look draws the word only. His call.

**(3) What the open window does when its version changes or vanishes — not ruled; the code today:**
- the version vanishes (an unpublish, an Undo of the publish) → the window closes (built, T6);
- a saved plan's version becomes the live plan (Undo / Redo of a switch) → the window stays open on a stale copy (finding 1, Route A);
- the face leaves the version by the keys ("← Back to live copy", Switch, Load) → the window stays open on the version over a live face (finding 1, Route B);
- a newer version is issued under a View-only window → cannot happen in this app: View-only has no publish or Undo, and there is no live cross-tab update.
Recommendation: close the window whenever its face stops showing its version (finding 1's fix) — the rule the ALL AVAIL window already follows (Fable S5).

**What the code makes each ruled word cover:**
- "The issued schedule" = View-only Sched's issued face of a published day only (dayIssuedHTML). Not the "Working draft — not issued" peek of a published day (live, by design), and not print/export (no Traffic door).
- "A look back" = any DPREV look, which the code does not divide: an issued version **and** a saved plan, on Edit Schedule and on the board, **and** — a case nobody listed — a saved-plan look set on Edit Schedule and carried over to View-only Sched on an unpublished day (DPREV survives a page change; only the week and the session clear it). There the button carries 'd:<id>' and the window lists the plan, read only — consistent with what that face draws.
- "Read only" = no typing box, ✕, Add row or Done, and every write route of the window refused. It does not stop Undo and Redo from changing the live day under a read-only window (D1645, intended).
- A rule the code adds that no ruling states: **the window is pinned to the version of the button pressed, for as long as it is open, and never follows the face** — the root of finding 1.

---

## 4. Explicit negatives (checked, nothing found)
- Every face that draws a Traffic button: each frozen one carries its version and each live one none (table in §1). The board's look draws no button.
- `daySnapOf` returns the stored objects themselves (no copy); no route of the window writes into them with a version set.
- `reKeyAir` cannot move a version window onto a live wave.
- A member's path (View-only Sched, issued face): no Undo, no publish, no cross-tab update; week, page, sign-out and squadron change all close the window. D3141's promise is kept for him.
- D1647 still holds: on View-only Sched `airEditable` is false for everyone (page check unchanged).
- The amendment mark on the button (`alAttr('tr:…')`) is unchanged and drawn inside the face's own version.
- The resets: AIRVER has its POPS_RESET entry and is cleared with AIRKEY by the one setter.
- Squadron change: `switchUnit` runs `enterWeek`, which clears the 'week' scope, so the window closes.

---

## 5. Tidiness note (filed, not fixed — the changed lines only)
- `html.ts` wave head: the `PVV!=='live'` guard never matters — `withDaySnap` never draws under PV with 'live'. Harmless, but it suggests a case that does not exist.
- The test "is this version still shown / not now the live plan" now lives in three places in spirit (`prunePreviews`, the ALL AVAIL close, `airWaves`), with `airWaves` holding only half of it — one helper should hold it (finding 1, step 4).
- `pops.ts` comment on AIRVER lists the frozen faces as "View-only Sched's issued day, a look at an older version or a saved plan on Edit Schedule"; it misses the saved-plan look carried onto View-only Sched, which also passes a version.
- `frozen-traffic.test.tsx` T6: the `&& SCHED` term in its assertion is meaningless (finding 2).
- No misleading names found; the Modals.tsx comment on `airEditable` is true.

## fable

Read an exported copy of commit 3289fc22e (branch claude/traffic-frozen-239), D:/tfr240.

# [TRAFFIC-FROZEN] — code read (fresh, blind; Fable)

Read only. No file in D:/tfr240 changed. No tests run (no node_modules there). No handoff block was pasted or read.
Opened: the brief; `ui/pops.ts` (head, registry, AIRKEY_NAV); `ui/Modals.tsx` (DayPop, airGo, airEditable, airEdit,
AirPop whole); `ui/html.ts` (PV/PVV/PVQ/OFW, withDaySnap, withVersionFlags, issuedFaceVer, dayPreviewHTML,
dayIssuedHTML, viewDayHTML, viewVerSelHTML, the wave head with the Traffic button); `ui/interactions.ts` (the
`[data-air]` route, the two "turn to the working draft" jumps); `ui/board.ts` (mvRO, the Traffic drawer);
`ui/SchedBoard.tsx` (the look branch); `ui/EditWeek.tsx` (editDayStrings); `engine/publish.ts` (daySnapIn, daySnapOf,
dayCurVerIn); `state/view.ts` (displayedBundle, dayDisplaysOfficial, prunePreviews, the page-change prune);
`ui/sheetfocus.ts` (useEscWindow); `ui/barfree.ts`; the head of `ui/frozen-traffic.test.tsx`; the full rows of D3141,
D3014, D2976, D1647.

## 1. What the code makes each ruled word cover

- **"the issued schedule" (D3141)** = any day drawn inside `withDaySnap` with a version that resolves (`PV` true):
  View-only's issued face (`dayIssuedHTML`, PVV = the day's current issued version), Edit Schedule's look at any
  published version and at a saved plan (`dayPreviewHTML`), and View-only's look at a saved plan on a never-published
  day (`viewDayHTML`'s last branch). Each draws `data-airver`.
- **Not covered, and live by design:** View-only's "Working draft — not issued" choice (`VWORK` → plain `dayHTML`, no
  PV, no version): the window there reads the live working copy, read only (D1647). Any member can pick that choice
  (`viewVerSelHTML` has no role gate), so a member can still read unpublished traffic there — as he reads the whole
  unpublished day there. That is the face's standing rule (15 Aug 26), not this change; named so nobody takes D3141 to
  cover it.
- **"a look back"** on the Scheduler Board = `boardHTML(di, true)` → `mvRO` → the word "Traffic", marked, no button
  (D3014 as written). On Edit Schedule's week a look back draws a **button** that opens the version's read-only list.
- **"read only"** = `airEditable()` false: the plain list is drawn, no boxes, ✕, Add row or Done, and every write
  route (typing, blur→`airEdit`, ✕, Add row) asks `airEditable()` again before writing.

## 2. Roll-call — every door, and what it carries

| Face that draws a Traffic control | Drawn by | Version passed | Window |
|---|---|---|---|
| View-only, published day, "as issued" | `dayIssuedHTML` → `withDaySnap` | current issued version | that version, read only — has it |
| View-only, published day, "Working draft" | `dayHTML` (no PV) | none | live, read only (D1647) — must not carry one, it is the live face |
| View-only, never-published day | `dayHTML` under `withOfficialWarn` (no PV) | none | live, read only — nothing issued exists |
| View-only, never-published day, saved-plan look | `withDaySnap(di,'d:…')` | `d:<id>` | the plan's own list, read only — has it |
| View-only, protected / unreadable week | `dayUnsupportedHTML` | no button | — |
| Edit Schedule, working copy | `dayHTML(di, ed, true)` | none | live, editable for an admin — correct |
| Edit Schedule, look at a published version | `dayPreviewHTML` | that version | read only — has it |
| Edit Schedule, look at a saved plan | `dayPreviewHTML` | `d:<id>` | the plan's list, read only — has it (reading 1) |
| Edit Schedule, look whose version no longer resolves | falls back to live `dayHTML` (PV false) | none | live — correct, the face is live |
| Scheduler Board, live, admin | `board.ts` button | none | live, editable — correct |
| Scheduler Board, look back / read-only / OIL view | the word, or nothing | no button | — (D3014) |

No blank cell. `data-air` is drawn in exactly two places (`html.ts` wave head, `board.ts` wave head) and read in
exactly one (`interactions.ts`); `setAirKey` has no other production caller.

## 3. Findings — 1

### F1 (needs a run to prove; low–medium) — the window does not follow the face; the keys can change the face under it

**The concrete failure (a), the one that matters.** Admin, Edit Schedule, a published day with at least one older
version, working copy on screen.
1. Click a wave's **Traffic**. The editing window opens (live, typing boxes). The keys are on the Traffic button behind
   the grey (the window does not hold the keys — `sheetfocus.ts useEscWindow`: "a window that does not hold the keys").
2. Shift+Tab back to the day's plan selector ("Live working copy ▾"), Enter. The plan menu opens; arrow to an issued
   version (say "Original"), Enter.
3. The day behind the grey is now drawn as the look at the Original ("Viewing the issued Original — read-only").
   **The Traffic window is still up, still with its typing boxes, ✕, Add row and Done.** A line typed lands on the live
   working copy, marked for the next amendment, while the day on screen says it is the Original, read only.
   Expected by D3141's reading: no editable Traffic window over a look at a version.
   Disproving observation: after step 2 the window has closed, or shows the plain list.

**(b), the mirror, harmless but stale.** Open the window from a look (Edit Schedule) or from View-only's "as issued"
face; with the keys reach "← Back to live copy" / the "Working draft — not issued" choice. The face turns live; the
window still lists the version's lines, read only, with nothing in its title saying which version.

**(c) a saved plan's look.** Looking at plan B, Traffic open, Undo in the top bar restores plan B as the selected plan:
`prunePreviews` drops the look (and closes the ALL AVAIL window for exactly this case), but the Traffic window stays,
reading the stowed copy of plan B, read only, over a day that is now the live, editable plan B.

**Cause.** `AIRVER` is fixed when the button is pressed (`pops.ts setAirKey`) and never compared with what the face
shows afterwards; `airWaves` closes the window only when the version stops resolving. `DayPop` (same file) works out
the face's version afresh on every repaint (`issuedFaceVer`, `DPREV`), and `prunePreviews` closes `AVAILWIN` when its
version is gone or has become the working copy — the Traffic window has neither. The only things that close it are a
press on the grey, a bar control, Escape, a page or week change, and an unresolvable version; none hears a control
behind the grey worked by the keys. Route (a) existed before this change (the live window over a look); this change
closed the door (the button) but not this side route.

**I could not run it.** The step most likely to disprove it is step 2 (whether the keys really reach and work the plan
menu with the grey up). The unit test below proves the state itself without the keys.

**The test to write first** (in `ui/frozen-traffic.test.tsx`, after T6; it should fail today):
```
it('T7 — the face turned to a look under an open editing window: the window closes', async () => {
  await asAdmin(); await goPage('editsched')
  const orig = SCHED.orig[MON].id                       // Monday published in beforeEach, as T5
  await openAir('eWeek', gi)
  expect(editable()).toBe(true)
  await act(async () => { setDayPreview(MON, orig); notify() })   // what the plan menu's item does
  expect(airOpen(), 'no editing window over a look at a version').toBe(false)
})
it('T8 — the face turned live under a version\'s window: the window closes', async () => {
  await asAdmin(); await goPage('editsched')
  await act(async () => { setDayPreview(MON, SCHED.orig[MON].id); notify() })
  await openAir('eWeek', gi)
  await act(async () => { setDayPreview(MON, null); notify() })
  expect(airOpen()).toBe(false)
})
```
(and the View-only twin of T8: open from "as issued", then `toggleViewWork(MON, true); notify()`.)

**Fix, step by step.**
1. `ui/Modals.tsx`: add to the imports `dayApproved` from `../engine/publish` and `daySnapOf` (same module) if not
   already there; `issuedFaceVer` from `./html`; `DPREV`, `isDraftVer` are already used by `DayPop` in this file.
2. Above `airGo`, add one function — the version the day's face shows now, null for a live face:
   ```
   function airFaceVer(di: number): string | null {
     if (CURPAGE === 'viewsched') {
       const f = issuedFaceVer(di); if (f != null) return String(f)          // "as issued"
       const v = DPREV.get(di)                                              // a plan's look, never-published day only
       return !dayApproved(di) && isDraftVer(v) && daySnapOf(di, v) ? String(v) : null
     }
     if (CURPAGE === 'editsched') { const v = DPREV.get(di); return v != null && daySnapOf(di, v) ? String(v) : null }
     return null
   }
   ```
   It mirrors `viewDayHTML` and `editDayStrings` branch for branch (View-only ignores an Edit-page look on a published
   day; a look whose version no longer resolves is the live face).
3. In `airGo`, straight after `const [di, gi] = String(AIRKEY).split('|')`, add:
   `if (AIRVER !== airFaceVer(+di!)) return null`
   `AirPop`'s existing layout effect (`if (AIRKEY != null && !airGo()) setAirKey(null)`) then closes the window, as
   it does for a wave an undo took away. Nothing else changes; `airEditable`, `airWaves` and `setAirKey` stay.
4. Run `frozen-traffic.test.tsx` (T1–T6 must stay green: in each the face and the version agree when the button is
   pressed), `trafficwin.test.tsx`, `barfree.test.tsx`, `boardescape.test.tsx`, `editlog-writers.test.tsx` — the last
   three open the window with `setAirKey('di|gi')` directly; check each does so on a live face (Edit Schedule, no
   look), or the new line will close their window.
5. Walk it with the keys as in (a), steps 1–3, on the real app.

If he would rather the window **follow** the face than close (reading 3, his to decide), step 3 becomes "set `AIRVER`
to the face's version and look the wave up again by its hidden id"; closing is the smaller, safer step and matches what
the window already does when its wave or version goes.

## 4. The three open readings

1. **A saved plan's look counted as a frozen face, read only — supported by the code's own rules, his to confirm.**
   The look is drawn through the same swap as a published version, its banner already says "Viewing plan … —
   read-only", and before this change its Traffic button opened the editing window on the *live* day, not the plan —
   so read only is the only reading under which the window and the banner agree. Not ruled by D3141's words ("the
   issued schedule"); a plan was never issued.
2. **Edit Schedule's look at an older version opening a read-only list, against D3014 — not contradicted; his to
   decide.** D3014's row is about the Scheduler Board's look back ("in a look back the Scheduler Board shows the
   word … a word, not a button"); the board does that. The week's look drew a button before this change and still
   does; D3141's reading ("read only there too") presupposes a window there. Two faces of one look now differ — the
   board a word, the week a button — which is a consistency question for him, not a fault.
3. **The version changing or vanishing under the open window — partly built, the rest his.** Built: a version that no
   longer resolves (an unpublish, an Undo of the publish) closes the window; a week or page change closes it. Not
   built: a version that still exists but is no longer what the face shows (F1). I found no listener that applies
   another tab's save while the app is open (no `storage` event or `BroadcastChannel` in `src`), so "another tab's
   publish" reaches a window only at the next load, when no window is open.

## 5. Explicit negatives

- **Every frozen face carries its version; every live one carries none** — table in §2. `PV` is true only inside
  `withDaySnap` with a snapshot that resolved, so `data-airver` is never drawn on a live face and never missing on a
  frozen one. `dayIssuedHTML` cannot fall through to a live draw: `dayCurVer` returns only a version `daySnapIn`
  resolves.
- **View-only's working draft:** passes no version (it is not drawn under `PV`); `daySnapOf` is not asked. The
  `PVV!=='live'` term can never be true under `PV` (`daySnapOf(di,'live')` is null, so `withDaySnap` never sets `PV`
  for it) — see tidiness.
- **A stale button** (drawn frozen, pressed after its version went): `airWaves` returns null, the window never opens.
  It does not fall back to the live day. Found nothing.
- **Write routes with a version:** typing (`onInput`), blur (`airEdit`), ✕, Add row — each asks `airEditable()` before
  writing, and with a version the list is drawn without boxes, ✕ or the foot at all. Done is only drawn when editable.
  Undo / Redo with the window open change the live day; the window, reading the version, is untouched unless the undo
  removes the version (closes). Nothing writes into a snapshot's `traffic`. Found nothing.
- **`reKeyAir` / the id match with a version:** `airGo` searches the *version's* wave list only (`airWaves`), and
  `AIRRID` was taken from that same list, so the window cannot re-key onto a live wave. A version whose waves carry no
  id is read by place, and a snapshot's places do not move. Found nothing.
- **What the changed path no longer runs:** nothing I could find. `setAirKey`'s only added work is `AIRVER`; the live
  path reads `DAYS[di]` exactly as before; `TRWAS` is still refreshed on open and redraw (harmless with a version,
  since `airEdit` refuses).
- **The registry:** `AIRVER` is registered with the pops' session reset and cleared by `setAirKey(null)` on every
  close route (✕, the grey, Escape, a bar control, week/page change, sign-out). Found nothing.
- **Week change / wrong week:** `daySnapOf` checks the version's date against the week on screen; the window closes on
  a week change anyway. Found nothing.
- **Members on Edit Schedule / a non-admin scheduler:** the tab is hidden for a member; a scheduler who is not an
  admin is out of scope (D785).
- **Other windows a frozen face opens:** day details — reads the face's version afresh each repaint (`issuedFaceVer`,
  the look's version); ALL AVAIL — carries its version and is closed by `prunePreviews`; stores — plain chips, no
  menu, on a read-only face. Found nothing in those three. **Not covered:** an input's own window and a warning's
  tap from a frozen face — I read only the two jumps that turn View-only to its working draft (both say so in a
  toast) and did not trace the input window's reads.
- **Print and export:** draw no Traffic. Not affected.

## 6. Tidiness note (filed, not fixed) — the changed lines only

- `html.ts` wave head: `PVV!=='live'` can never matter under `PV` (above); `PV&&PVV!=null` says it all. A reader may
  take it to mean a 'live' look exists.
- `pops.ts`: three registry rows (`AIRKEY`, `AIRRID`, `AIRVER`) each call the same `setAirKey(null)`; one row named
  for the trio would say the same. The comment on `AIRVER` is true as written.
- `Modals.tsx airGo`: `const wsAll = airWaves(…); if (!wsAll) return null; const ws = wsAll as any[]` — the second
  name adds nothing; one `ws` would do.
- `Modals.tsx`: the comment over `airEditable` says an admin edits "on Edit Schedule and the Scheduler Board (which
  opens over it)" — true; the new sentence under it is true.
- Not of the changed lines, seen in passing: `dayIssuedHTML`'s `ok?dayHTML(di,false):dayHTML(di,false)` has two
  identical arms.

## security

Read an exported copy of commit 3289fc22e, D:/tfr240.

# Security read — [TRAFFIC-FROZEN] (the Traffic window opened from a frozen face)

Scope: (1) unpublished traffic reaching a member, or an admin on View-only Sched, through this window or any window a
frozen face opens; (2) any write from a read-only window, or a write to a version other than the working copy; (3)
whether the window's role checks are perms.ts's, at the drawing and at every write. Read-only; no file changed.

Files read: src/ui/pops.ts (AIRKEY / AIRRID / AIRVER, airWaves, setAirKey, the reset lists), src/ui/Modals.tsx (airGo,
airEditable, airEdit, AirPop, DayPop), src/ui/html.ts (withDaySnap, withChipWorld, issuedFaceVer, dayIssuedHTML,
viewDayHTML, viewVerSelHTML, viewDraftSelHTML, the wave builder's Traffic button, the stores and input openers),
src/ui/interactions.ts (the data-air click, the board-open gate, the ⓘ gate), src/ui/board.ts (the board's Traffic
button and its stoRO / mvRO gate), src/ui/availopen.ts (ALL AVAIL opening), src/engine/publish.ts (daySnapIn /
daySnapOf, dayCurVerIn, unpublishDay), src/state/perms.ts (isAdmin, mayEditSched, adminOfPage, maySchedEditPage),
src/state/auth.ts (canEditSched), src/ui/frozen-traffic.test.tsx (its test list).

## Findings: 0

No route found by which a member, or an admin on View-only Sched, sees unpublished traffic through this window, and no
route by which the window writes while read only or writes anywhere but the live working copy.

## Not counted — one hardening note and one latent note

### H1 (hardening, not a finding by the brief's test): the window trusts the button's attribute for its version

- Route: a member on View-only Sched, published day, issued face. In the browser's developer tools he deletes the
  Traffic button's `data-airver` attribute (or sets it to `d:<a plan's id>`) and presses it. `interactions.ts` passes
  `air.dataset.airver || null` straight to `setAirKey`; with it absent `AIRVER` is null and `airWaves` reads the live
  day, so the read-only list shows the working copy's unpublished lines; with `d:<id>` it shows a saved plan's lines.
- Why it is not counted: it needs the page edited by hand in developer tools, where the whole schedule — working copy,
  plans, issued versions — already sits readable in the page's memory and the browser's storage; the app has no
  server-side boundary yet (the brief: sign-in is not security here). It also follows the pattern the app already uses
  for ALL AVAIL, whose version comes from the chip's `data-oilver` (availopen.ts). Nothing is WRITTEN by it:
  `airEditable` is false on View-only (CURPAGE) whatever AIRVER holds.
- Fix, if wanted (defence in depth; brings the window into line with the ⓘ day-details window, which derives its
  version from page state, Modals.tsx DayPop):
  1. In `src/ui/pops.ts`, export a function `airFaceVer(di: number): string | null` that answers from page state, not
     the page's markup: `issuedFaceVer(di)` (html.ts) when non-null; else, when `CURPAGE === 'editsched' || CURPAGE ===
     'viewsched'`, `DPREV.has(di) ? String(DPREV.get(di)) : null` — but only if `daySnapOf(di, that)` resolves (a stale
     look draws the live day, so the window must read live too); else null. Import `issuedFaceVer` lazily or move the
     function to `src/ui/html.ts` beside `issuedFaceVer` to avoid a new import cycle (html.ts already imports pops.ts? —
     check; if so, put it in html.ts and call it from interactions.ts).
  2. In `src/ui/interactions.ts`, replace `setAirKey(air.dataset.air!, air.dataset.airver || null)` with
     `setAirKey(air.dataset.air!, airFaceVer(+air.dataset.air!.split('|')[0]))`, ignoring the attribute (keep the
     attribute on the button for tests and debugging, or drop it).
  3. Keep the board's live button reading live: the board draws a Traffic button only when not previewing (board.ts
     mvRO includes pv), and `issuedFaceVer` is null off View-only, and DPREV is only consulted on the two schedule pages
     — but add a check that the press came from inside `#sbBoard` and, if so, pass null, so a look selected on the
     week under an open board never turns the board's live window read only.
  4. Test, failing before the fix: on View-only, published day with an unpublished working-copy line, remove the
     button's `data-airver`, press it, expect the issued line and not the unpublished one; set it to `d:<plan id>`,
     expect the issued line.

### L1 (latent, pre-existing, not this change): the window asks `isAdmin()`, not the page-squadron question

- `airEditable()` = `isAdmin() && CURPAGE === 'editsched' && AIRVER == null` — `isAdmin` is perms.ts's, so the brief's
  test (3) is met. perms.ts also has `maySchedEditPage()` (an admin OF the squadron on the page), which today "gives
  the same answer as mayEditSched" and has no caller anywhere in src/ — it goes live with multi-squadron step 5. When it
  does, an admin who holds only View of another squadron would be refused the week's edit controls but this window's
  `isAdmin()` would still let him type traffic into that squadron's working copy. The `isAdmin()` term predates this
  change (D1647). Not a finding today; worth carrying to the step that switches the schedule pages onto
  `maySchedEditPage` — replace `isAdmin()` in `airEditable` with `maySchedEditPage(dayIso(CURWEEK, di))` there.

## Explicit negatives, area by area

### (1) Unpublished traffic reaching a member, or an admin on View-only

- Issued face, normal press: View-only draws a published day through `dayIssuedHTML` → `withDaySnap(di,
  dayCurVer(di))`, so `PV` is true and `PVV` is the current issued version while the wave builder runs; the button
  carries `data-airver` = that version (html.ts wave builder). `dayCurVerIn` returns a version only if `daySnapIn`
  resolves it under the same week key `withDaySnap` uses, so the `ok=false` branch (which would draw the live day with
  `PV` false and a button with no version) is unreachable from `dayIssuedHTML`; a day with no resolvable issue shows the
  unavailable notice, a protected week shows the notice for every day — neither draws a Traffic button. Negative.
- What the window reads: `airWaves` → `daySnapOf(di, AIRVER)` → the issued snapshot's `d.waves`; `airGo` re-resolves on
  every render and follows the wave by its hidden id inside that version's list only. A wave added in front on the
  working copy cannot shift the issued index (T2). Negative.
- A version string that is not a published version: `daySnapIn` accepts only `d:<id>` (a plan of that day, in
  `SCHED.drafts`) or a strictly valid version id that is this day's Original or one of this day's ALs in `SCHED.als`,
  matched on day, date and sequence, with the date checked against the week on screen. `'live'`, numbers, a malformed
  id, another day's or another week's id resolve to null → the window closes (layout effect). `'live'` is also never
  written as `data-airver` (excluded in the builder). Only the hand-edited `d:<id>` case reaches non-issued content —
  H1, not counted.
- A stale version: AIRVER is kept while the window is open; if the day is re-issued, the window keeps showing the older
  ISSUED version (published content, not the working copy). Unpublish (`unpublishDay` → `retireIssued`) takes the record
  out of `SCHED.als`/`orig`, so the id stops resolving and the window closes; retired records are not searched by
  `daySnapIn`. Negative.
- Undo / Redo: members have no Undo; View-only carries none. On Edit Schedule, Undo cannot change AIRVER (only
  `setAirKey` and the resets write it); it can only make the version stop resolving (window closes) or change a plan's
  contents (an admin's own plan, read only). Negative.
- Another tab: there is no cross-tab sync (no `storage` listener, no BroadcastChannel in src/); each tab draws from its
  own state, so a tab cannot change the version under another tab's open window. Negative.
- Page or week change: `AIRKEY_NAV` (scopes week, page) and the session reset close the window and clear AIRVER, so a
  live editable window from Edit Schedule cannot survive onto View-only, nor a View-only window onto Edit Schedule.
  Negative.
- The board: opens only for `canEditSched() && CURPAGE === 'editsched'` (interactions.ts); it draws a Traffic button
  only when not previewing and in edit mode (`mvRO = pv || !HOOKS.editMode() || oilm`); a look back shows the word, not a
  button. No board route on View-only. Negative.
- Other Traffic buttons: `data-air` is drawn only in html.ts's wave builder and board.ts; no phone-only or peek builder
  draws another. Negative.
- An admin on View-only: issued face → AIRVER set → read only (`airEditable` also false by CURPAGE); "Working draft —
  not issued" (VWORK) → live list, read only — that peek is offered to every viewer by his 15 Aug 26 design
  (viewVerSelHTML), so seeing working lines there is by design, not this change (T3). Negative.
- Keyboard focus behind the veil: the window holds no keys, so the View-only version picker could be changed by keys
  while a window is open. Opened from the working-draft peek then switched to issued: the window keeps the working
  lines he had just chosen to read (no new exposure). Opened from issued then switched: it keeps the issued lines.
  Negative.
- Other windows a frozen face opens:
  - ⓘ day details: version from page state (`issuedFaceVer`, or the Edit Schedule look via DPREV), replayed with
    `withChipWorld` — never the working copy beside the issued face. Negative.
  - ALL AVAIL: replays the chip's world (`withChipWorld(di, data-oilver, data-oilofw)`); the issued face's chips carry
    the issued version. Same attribute-trust shape as H1, devtools only. Negative.
  - An input's window: the issued face is drawn with `ed` false, so input labels and SANS cards draw as plain text with
    no `data-inpedit` (inpEditLabel, the SANS card's `ro`). Negative.
  - Stores: chips and the C button only when `ed`; the frozen face draws the on-chips as text. Negative.
  - Warnings / issue boxes: the frozen face reads the official flags (OFW + withOfficialWarn) — the issued version's
    stored warnings, not the working copy's. Negative.

### (2) Writes from a read-only window, or to a version other than the working copy

- Every write path checks `airEditable()` at the moment of writing: typing (`onInput`: returns unless editable),
  blur (`onBlur` → `airEdit`, which returns unless editable), ✕ on a row (checks before `splice`), Add row (checks
  before `push`), and `airEdit`'s `markEdit` / `afterSchedMutate`. Done, the head ✕, Escape and a press on the veil only
  close. No Enter or other key handler writes. Negative.
- With AIRVER set, the window's body is the plain list (`<div class="airview">`, no inputs, no ✕), the foot (Add row,
  Done) is not drawn, and `airEditable()` is false — so even a hand-added input or a scripted event finds the handler
  refusing. Negative.
- The snapshot object is a live reference into `SCHED.als[].snap` / `SCHED.orig` / `SCHED.drafts`; nothing in the
  window writes to `g` unless `airEditable()` (which requires AIRVER null, i.e. `g` is the live day's wave), and the
  opening effect reads `traffic` into a local without initialising it (the [ARCH-STACK] note). The issued record
  cannot be mutated through the window. Negative.
- Switching worlds mid-edit: AIRVER changes only by `setAirKey` from a Traffic press or a reset; a press on another
  face's button is under the veil and closes the window first (the blur write then lands, editable, on the live
  working copy the window was opened on — correct). Negative.
- The live editable case writes only `tr:<di>.<gi>` on the live working copy through `markEdit`, as before. Negative.

### (3) Role checks

- Drawing: `const admin = airEditable()` picks the typing list and the foot; `airEditable` = perms.ts `isAdmin()` +
  page + AIRVER. Writes: the same `airEditable()` at each of the four write handlers and in `airEdit`. One function,
  asked at the drawing and at every write. The Traffic button itself is drawn for everyone (reading is allowed); the
  "+ Reporting" button beside it is gated on `ed`. Other gates near it (`canEditSched` in auth.ts) delegate to perms.ts
  `mayEditSched`. Negative (see L1 for the dormant page-squadron question).

### Demo-data exclusion

Nothing above depends on data already stored; no finding was set aside under it.
