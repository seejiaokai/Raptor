I read an exported copy of `7bdca8e0d`, blind.

**Back to the builder: two high-priority findings and one minor finding.** These are source-confirmed paths, not executed reproductions. I changed no files, ran no tests, and used no other reader’s report. The exact proof inputs for the host are below.

**Coverage, starting with the specialised surfaces**

| Surface and qualifying work | Production controls and expected protection | Writers, readers and downstream effects checked |
|---|---|---|
| Leave War day list: an award editor beside other awards, leave, bids and replacement notices | Another award’s **Edit…**, the open award’s **Edit…**, **Move**, another entry’s **Delete**, **OK, seen**, close, Escape and outside press. Ask before replacing qualifying typing; keep the editor when an unrelated entry disappears. | `DayList` → sheet question → fresh award/permission readers → `Matrix`; award save, record deletion and move selection through the Leave War store. |
| Leave War forms: bid, Selected days, Required panel, new period, counter, manning figures, required-row name, event and presets add row, award editors, credit bar and exact-days calendar | Their own exits; Period picker; clash link; Approvals’ **+N pending**; new-period **Create**; schedule’s **Create the period**. One question names the affected forms before they close. | Sheet counts and closers; period selection/creation; grid remount; current record and role checks; OIL ledger and approved-leave writers. |
| Four question sheets, including openings outside the Input window | OIL question in Input, Inputs-row revision and OIL wait; upchit summary in Input and both medical-move branches; medical clash in Input and medical move; document question in Input: **nine mounting sites**. Undo/redo must not alter underlying typing; normal undo must return after dismissal. | Each component now installs its own keyboard/history-undo protection. Checked registration and cleanup, alongside the Input window’s remaining protection. |
| Tracker | Edit details, Edit poke-ball and flex settings count separately. Unsaved chart edits have their separate Save/Discard/Stay question. Both questions must precede destructive action. | Form-count bridge, question bridge, session cleanup, current-action check, chart save/discard and subsequent navigation. |
| Other registered forms | Input window in both shapes; Inputs/SANS settings; Every-weekday, holiday and imported holiday sheet; Users’ whole/short/archived rows, Give access and Add a person; new squadron, squadron/place rows; new qualification; Default window; Old clutter; Edit history; Help report. | Counts, actual visibility, page-loss classification, individual closers and page/squadron entry. Input retains its separate one-change threshold; imported content has its explicit count treatment. |
| Shared doors | Squadron menu and drawer; role badge, drawer switch and Input chip; page tabs/drawer; bell lines, access request, pending OIL and OIL-list card; Undo/Redo; Logout; replacement, fold, close, Escape and outside press. | Question → answer carried forward → current validity → closing → save wait → entry/page change → opening/read mark/toast. Findings 1 and 2 break this ordering. |

I also checked the exclusions: search, self-saving boxes, show-only windows, modes, ordinary Save/Cancel/Done, and forms retained across a page change. Help is retained at a pure squadron change but lost when its page is left.

The action orders considered included zero/one/two changed boxes, two forms with one box each, hidden retained forms, Keep/Discard, both Tracker answers, intervening deletion or permission change, pending/refused saves, and both directions of the member-view switch. Roles included home admin, foreign Plan, View-only landing, member’s own bid and an admin demoted while a question stands. Mouse, touch and keyboard wiring was read; their rendered behaviour was not exercised.

**1. P1 — A Plan notification can still discard or save chart edits after its target disappears**

Exact place: [topstate.ts:254](D:/raptor-work/325/rc6/raptor-port/src/ui/topstate.ts:254), supported by its separate checks at lines 175–180, 198–207 and 240.

The initial press checks whether a Plan notification still has a Users row to open. The new check passed into the Tracker question omits that condition: `lineOpensNothing()` does not handle `sqplan`. The notification can remain live for its recipient after its subject is archived.

Consequently, the Tracker accepts the action as valid and saves or discards the chart at [core.js:145](D:/raptor-work/325/rc6/raptor-port/src/tracker/app/core.js:145). Only afterwards does the repeated bell action discover that there is nothing to open.

**Exact host proof input:**

1. Use `withThird()` and the real notification setup already used by `msq-s2-u2-tap.test.tsx`: Saber makes Ranger an admin; Kestrel grants Ranger Plan of 149. Select the resulting **stored** `sqplan` notification addressed to Hunter about Ranger.
2. As Hunter, remain on 142 and create an unsaved chart edit named `RC6-PLAN-GONE`. Press the actual notification line.
3. Assert the Tracker question names 149, the chart is dirty, the notification is unread, and `lineOpens(n, 'entered')` is initially `'admin'`.
4. While the question stands, apply Saber’s `archivePerson(PID.ranger)` using the existing save/restore-session helper, without resetting Hunter’s session. Assert success, the question remains, Hunter retains Plan of 149, `noticeLive(n)` remains true, and `lineOpens(n, 'entered')` is now null.
5. In separate fresh cases, answer `C.dlgClose('__alt__')` and `C.dlgClose(true)`.

**Required result:** remain on 142; chart contents, dirty state and persisted chart remain unchanged; notification is marked read without opening Admin.

**Observation that disproves correctness:** Discard removes the chart edit, or Save persists it, although the notification opens nothing. That is the path the current source takes.

**Fix instructions:**

1. Put the Plan-row condition into the shared, side-effect-free whole-action validity check.
2. Use that same check both before entry and after the Tracker answer, before chart mutation.
3. Preserve the separate handling for notifications that deliberately open no page; null from `lineOpens()` alone is not a universal invalidity test.
4. Retain the gone-target handling that marks this notification read without navigation.
5. Add both proof cases, plus live-target and Stay controls. Assert actual chart contents and storage, not only the dirty flag.

**2. P1 — A same-squadron bell action can discard a Help report after its input is deleted**

Exact place: [store.ts:318](D:/raptor-work/325/rc6/raptor-port/src/state/store.ts:318), particularly the retry at line 320 and page change at line 326. The validity check is supplied by [topstate.ts:361](D:/raptor-work/325/rc6/raptor-port/src/ui/topstate.ts:361).

`openInputOnPage()` now supplies a current-input check in `opts.still`. However, the same-squadron page branch never evaluates it. After Discard, it repeats `setPage()`, leaves Help and destroys its local draft. The callback then finds the input missing and returns. This is too late to preserve the report, and it skips the original bell action’s read-mark and “That input is gone” handling.

**Exact host proof input:**

1. Extend `msq-guard-discard-samesqn.test.tsx`, using its existing `app('hunter')`, `of('u142')`, `inputLine()` and `tapLine()` fixtures.
2. Set `const inp = of('u142')` and create the stored line with `inputLine(PID.hunter, 'u142', inp)`.
3. Open Help. Set `#bugCat` to `BUG_CATS[1]` and `#bugText` to `KEEP THIS REPORT`.
4. Tap that notification. Assert the discard card names **Report a problem**, Help remains shown, and both fields retain their values.
5. While the card stands, remove precisely `inp` from `INPUTS`, notify and settle, as the existing incoming-deletion test does. Assert the card still stands.
6. Press `discard-go`.

**Required result:** Help and both values remain; no Input window opens; the stored notification becomes read; exactly one “That input is gone” toast appears.

**Observation that disproves correctness:** the page becomes Inputs, the report disappears, no input opens, and the notification’s read/toast handling is skipped. The current source follows that sequence.

**Fix instructions:**

1. Evaluate the pending action’s validity before the page branch changes the page or unmounts any form, including after its discard wait.
2. Give a rejected deferred action a way to repeat its original bell handling without navigating. Merely returning from the post-navigation callback cannot fix this.
3. Carry that behaviour through the other page-door waits and landings.
4. Correct the roll-call’s “must not” justification for this page retry: repeating `setPage()` does not repeat the whole bell action.
5. Add this case, a live-input control, Keep editing, and ordinary Inputs-tab navigation.

**3. P3 — New period shows a refusal after “Keep editing”**

Exact place: [WarSheet.tsx:81](D:/raptor-work/325/rc6/raptor-port/src/leavewar/ui/WarSheet.tsx:81), with the ambiguous result produced by [sheetask.ts:110](D:/raptor-work/325/rc6/raptor-port/src/leavewar/ui/sheetask.ts:110).

The helper returns `false` both for Keep editing and for Discard whose action has become invalid. The caller then calls `create()` whenever an overlap exists, including after Keep editing. No period is written, but a new refusal sentence appears despite the instruction to change and say nothing.

**Exact host proof input:**

Clone the new-period test at `msq-guard-discard-warswitch.test.tsx:718`:

1. Run `typedPanel()`—AM and `Family trip`—then open New period for `2028-01-01` through `2028-12-31`.
2. Press Create; assert the card stands and `war-problem` is absent.
3. While it stands, successfully call `createWar('2028', '2028-01-01', '2028-12-31')`, notify and settle.
4. Press **`discard-stay`**, instead of the existing test’s `discard-go`.

**Required result:** no new refusal sentence or toast; both windows retain their values; the displayed period stays `y2026`; the answering press writes nothing.

**Observation that disproves correctness:** “already covered by…” appears after Keep editing.

**Fix instructions:**

1. Distinguish cancellation from an accepted Discard whose validity check fails.
2. Use a separate refusal callback or distinct result, following the existing `askWarSwitch` pattern.
3. Display the refusal only for the refused Discard.
4. Cover Keep editing, Escape and outside cancellation, alongside the existing Discard case. The schedule’s Keep-editing test does not cover this window.

**Explicit negatives and assessment of the nine claims**

- I checked the second-award refresh and found no stale amount/reason reuse in that opening path. Its new test meaningfully checks the refreshed two-day amount through Save.
- I checked the day-list Edit/fold/Move checks and found no new permission bypass. Move correctly retains the member’s right to move their own bid.
- I checked list retention after another entry’s Delete and OK, seen. I found no new competing single-entry window or intentional retention over an empty day; closing/reopening resets the held-list choice.
- I checked the Period picker and Approvals target-existence checks and found no further defect in those two paths.
- I checked the changed war-switch patterns. They again pin each relevant `differs` expression.
- I checked the added view-switch tests. They cover Save toward member view and both answers returning toward admin view.
- I checked all nine mounts of the four question components. Each now owns the undo-blocking hook, with cleanup. Native browser undo, event ordering and touch behaviour still need browser evidence.
- I found no wrong-squadron, wrong-person or wrong-OIL write in the reviewed award/move paths.
- I found no older behavioural assertion weakened in this patch. I cannot verify any “seen failing first” claim from source alone.
- D2176, D3413 and D642’s named OPEN readings are not findings in this report.

Claims 4 and 9 remain incomplete because of findings 3 and 1; finding 2 exposes the adjacent page-door route.

The new deleted-input bell test says “line read” but uses an unstored notification and explicitly cannot inspect its read mark. Its dirty-flag assertion also does not prove chart contents are unchanged. The added Move test establishes the banner, not the final landing of the correct leave record.

**Host verification**

After adding the exact cases above, run these individually from `raptor-port`, one at a time:

```text
npx vitest run src/tracker/msq-bell-recheck-after-ask.test.tsx --maxWorkers=2
npx vitest run src/ui/msq-guard-discard-samesqn.test.tsx --maxWorkers=2
npx vitest run src/ui/msq-guard-discard-warswitch.test.tsx --maxWorkers=2
npx vitest run src/ui/msq-guard-discard-lw.test.tsx --maxWorkers=2
```

For the browser check, type `KEEP THIS REMARK` in the Input window and exercise all nine question openings with Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z; verify underlying text stays intact and undo works again after dismissal. Also complete a day-list Move onto its destination and inspect the source record, destination record and unchanged neighbouring OIL award.

**Tidiness questions—filed here, not fixed**

1. Can the roll-call check that validity is *used before mutation*, rather than accepting a function name or matching text elsewhere in the file?
2. Can the bell proof fixtures consistently store real notifications and compare chart contents/storage, so their assertions support their titles?
3. Can the changed helpers state their current contract briefly, with the accumulated review history kept in the review record?

Rulings: none this session.