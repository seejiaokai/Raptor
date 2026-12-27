**I read an exported copy of `bacebeaf4`, blind.**

**Verdict: changes required.** I found one remaining defect: deleting the person while “Edit on 142 →” waits can still discard unrelated typing or unsaved chart edits, then land where that person has no row.

I did not retrieve the blanked material or read another reader’s report. I changed no files. The test runner failed during startup because the read-only sandbox denied its temporary-directory creation; **no tests ran**. Findings below distinguish code conclusions from proofs the host must run.

**Finding 1 — High: “Edit on 142 →” does not recheck whether the person still exists**

Exact places:

- [UsersPanel.tsx:1082](/D:/raptor-work/332/rc9/raptor-port/src/ui/UsersPanel.tsx:1082): `mayEditOn` checks the admin’s authority and the person’s home, but not whether the person is deleted.
- [UsersPanel.tsx:1108](/D:/raptor-work/332/rc9/raptor-port/src/ui/UsersPanel.tsx:1108): the new waiting check relies on that incomplete predicate.
- [UsersPanel.tsx:1101](/D:/raptor-work/332/rc9/raptor-port/src/ui/UsersPanel.tsx:1101): the final landing repeats it.

A deletion marks the person deleted and archived; it does not erase their home history. Therefore `homeOn(pid, todayIso())` can still return 142 after deletion. Meanwhile, [userslist-model.ts:31](/D:/raptor-work/332/rc9/raptor-port/src/ui/userslist-model.ts:31) excludes deleted people from every list.

The initial press judges the row properly through `askAgain`. The waiting continuation does not repeat the existence check. The pick correctly calls its supplied predicate before closing work, including inside the Tracker’s question, but the predicate answers true.

The discard card does not rescue this case: it names “Add a person”, which remains open. Removing the short row that held the pressed link does not invalidate that card.

**Exact host proof — form loss**

Use the three-squadron fixture and helpers in `msq-guard-fix8-stands.test.tsx`.

1. Sign in as Hunter, pick `u149`, and open Admin → Users.
2. Open “Add a person”; enter callsign `Bandit` and initials `BK`.
3. Open Ranger’s short row under 142. Press `#accEdEditOn`.
4. Assert the card names “Add a person”, `UNIT === 'u149'`, `CURPAGE === 'admin'`, and both typed values remain.
5. Simulate an incoming deletion while keeping Hunter signed in and Ranger’s home history unchanged:

   ```ts
   await doing(() => {
     Object.assign(PEOPLE[PID.ranger], {
       deleted: true,
       deletedFrom: todayIso(),
       archived: true,
       archivedBy: 'del',
     })
   })
   ```

6. Assert Ranger is deleted, `homeOn(PID.ranger, todayIso()) === 'u142'`, and the discard card still stands.
7. Press `discard-go`.

**Expected:** stay on 149’s Admin page; `Bandit` and `BK` remain; no person is added; no row opens; no second card.

**Code-predicted failure:** 142 is picked and “Add a person” disappears, although Ranger has no row there. This is a conclusion from the code, not an executed reproduction.

**Exact companion proof — chart loss**

Use the existing Tracker variant: Hunter on 149, `chartEdit()`, then Admin → Users and Ranger’s “Edit on 142 →”. Once the Tracker asks “Save them before switching to 142?”, apply the same deletion and press `#dlgAlt`, “Discard them”.

**Expected:** `UNIT === 'u149'` and `C.sylDirty === true`. Any move to 142 or clearing of the unsaved chart disproves correctness.

**Fix instructions**

1. Extend the shared target predicate to require a current person record that is neither deleted nor special, as well as the existing authority and captured-home checks.
2. Use that predicate at the initial destination check, every waiting check, and the final landing. Retain the captured signed-in identity check.
3. Add both deletion proofs above, plus deletion during the existing save-wait fixture.
4. Keep the live-person, moved-person and withdrawn-right controls. Preserve supported archived-row behaviour; do not substitute a blanket rejection of archived people.
5. Run the new proofs against the unfixed and fixed production code in separate host-controlled copies.

This concerns fresh actions and fresh unsaved work, so the demo-data exclusion does not remove it.

**Coverage of objects, surfaces and doors**

I traced the callers independently of the roll-call tests. The following identifies the visible controls and what they protect; it is a source review, not a browser pass.

| Object and renderer | Visible control and required behaviour |
|---|---|
| Another squadron’s person, Users short row | “Edit on 142 →”; asks for other qualifying work it would close, then opens that person’s destination row. Finding 1 applies. |
| Calendar gaps and waiting holiday form | Both “Add a period…” buttons; card at the button when the page change would lose qualifying work. The retained holiday form is not named merely because the page changes. |
| Access request, lit bell | Card at the bell; continuation remains bound to the original request ID and squadron. |
| Pending OIL question, lit bell | Card at the bell; continuation remains bound to the original input and the signed-in person’s pending question. |
| Bug reports, lit bell | Card at the bell; Help and its toast follow the answer, with the press identified as `bell`. |
| OIL list’s input card | Opens the input through the squadron/page helpers. Its same-squadron page change still carries the explicit `undrawn` exception discussed below. |
| Bell lines: input, posting, Plan, holiday, SANS reminder and Leave War | Their line handlers carry the pending press through entry/page checks; an obsolete target is judged before unrelated work closes. |
| Page tabs and `?` page links | Ask for qualifying forms the page change loses. The menu’s answer handling preserves the required menu/focus behaviour in code. |
| Squadron lists: top bar and `?` menu | Pick the squadron itself; current readability is the relevant target check. No separate person/request check is needed. |
| Role badge, menu role switch and Input-window role chip | Use the role-switch door and its current-authority check. |
| Welcome-back card and Quals “+ Add person” | Use the page door and defer their destination actions until it proceeds. |
| Leave War clash links, closed-note link and Edit Schedule’s period creation | Follow their existing page/sheet routes. I found no qualifying page form silently lost through a wrongly classified “must not” row here. |
| Logout and Undo/Redo landings | Carry their earlier answers through the subsequent page step. Sign-in starts a fresh session; application-driven re-entry is separately identified. |

The qualifying form inventory includes:

- Users’ whole and archived rows, Give access and Add a person.
- New squadron, squadron move and place rows.
- New qualification, Inputs’ Default window, Admin’s Old clutter and Edit history forms, and Help’s report.
- Both Input-window renderings, with their **one-change** threshold.
- Inputs/SANS settings; holiday, Every-weekday and holiday-import forms.
- Leave War forms, including nested editors.
- Tracker forms, separately from the Tracker’s unsaved-chart question.

Two changed boxes normally qualify; imported sheets/files have their explicit always-ask rule. Retained windows, self-saving controls, searches, question-only surfaces and display-only windows require different treatment. The shared guard’s count, close and page-loss decisions preserve those distinctions in the reviewed paths.

I also traced the downstream effects: page/squadron changes, Admin row intents, request visibility, notification reads and toasts, Input-window/OIL-question opening, new-period requests, Tracker save/discard decisions and deferred saves.

**What the four fixes establish in code**

- **Edit-on:** the move-to-another-squadron and withdrawn-authority cases now reach the pick’s checks before closing work. The deleted-person case remains incomplete.
- **Access requests:** the request is selected once. Retry calls retain its ID, squadron and signed-in person. I found no continuation that substitutes the next waiting request.
- **OIL bell tap:** retry calls retain the original input ID and verify that its question remains pending for the same person. I found no continuation through the whole bell that could choose another alert.
- **Calendar:** `openNewPeriod` supplies the check for both callers, combines it with any caller check, and uses Create’s own validation. The delayed page change stops when the dates become covered or authority is lost.
- **Bug-report tap:** it now names the bell door and supplies its identity/alert check, making it visible to the test checker.

I checked these changed paths for a new OIL award, wrong-person write or wrong-squadron write and found none. The Calendar’s already-requested holiday save remains a separate existing action; opening a new-period window does not itself create a period.

**Known exception, not a new eighth-round defect**

[OilDayList.tsx:159](/D:/raptor-work/332/rc9/raptor-port/src/ui/OilDayList.tsx:159) still passes `asks: 'undrawn'`. The roll-call explicitly retains this as row 22, and [msq-guard-pagedoor.test.tsx:532](/D:/raptor-work/332/rc9/raptor-port/src/ui/msq-guard-pagedoor.test.tsx:532) expects its quiet page change over a typed Add-person form.

Consequently, the universal “no qualifying form is lost silently” promise is not yet fully implemented. I have not promoted this explicitly deferred drawing/build item into a new regression.

I also checked the Admin section-fold exception: D3492 expressly keeps a heading folded over an open row quiet. That is **not** a finding.

**Tests and evidence still owed**

The twelve new behavioural cases have useful premises and positive controls. They cover the moved-person form/Tracker cases, access-request replacement, OIL-question replacement, both Calendar buttons and the bug-report door identity. The added unread assertions strengthen the older bell-line tests.

I cannot verify the “failed first, passed afterwards” claims from this read. Controls should pass on both versions; each regression must fail because of its intended behavioural assertion, not setup or runner failure.

The two repointed older tests are justified:

- **Calendar page-door test:** replacing already-covered August 2026 with uncovered August 2031 repairs an impossible visible-button premise. It now asserts the uncovered year and retains the expected successful destination. D3446 is named in the surrounding test.
- **Edit-on save-wait test:** changing “pick 142 but open nothing” to “stay on 149” strengthens protection after authority is withdrawn. Its amendment comment names the earlier finding, but not the governing ruling. Add the ruling reference when filing the fix; this is traceability work, not a reason to restore the old expectation.

The roll-call checks are useful coverage alarms, not semantic proofs. For example, [msq-guard-rollcall.test.ts:980](/D:/raptor-work/332/rc9/raptor-port/src/ui/msq-guard-rollcall.test.ts:980) recognizes a function call inside `still`; it cannot establish that the called function checks the right facts. Leaving the call text unchanged while weakening `mayEditOn` would evade that structural check. Finding 1 demonstrates the practical limit.

Run the following host proofs in priority order:

| Priority | Exact input/action | Expected result; observation that disproves it |
|---|---|---|
| 1 | Deletion cases specified above, including pending save | Draft/chart retained on 149. Any discard or destination change fails. |
| 2 | Existing two-request fixture; remove newest 149 request during a pending save or Tracker question, leaving older 142 request | Stay with original work; no access toast or replacement request. Any retargeting fails. |
| 3 | Existing two-duty OIL fixture, 18 and 19 July 2026; remove the originally selected input during the same waits | Original page/chart retained; no Input window or OIL question. Opening the second input fails. |
| 4 | Calendar Q1 2031 fixture; cover 1 April–31 December while each button’s card stands | Add-person fields retained; no new-period request. Repeat with dates still free: Leave War and its new-period window must open. |
| 5 | Each preceding fixture, unchanged target, then Keep editing or Tracker Stay | No navigation or draft change. Repeat Discard with a live target: exactly the original target opens. |
| 6 | One changed box; Cancel; successful Save; search; self-saving control; retained window | No additional discard question where the ruling excludes it. A question or unintended loss fails. |

Run the five changed test files individually with `npx.cmd vitest run <file> --maxWorkers=2`; do not treat this report as a test pass.

Real-browser proof remains owed for desktop mouse, phone touch and keyboard activation. Repeat the specialised controls above, including Escape/outside dismissal of the question, and verify the actual answer button is on top and clickable. The reviewed event wiring and jsdom tests cannot establish phone layering, hit targets or focus restoration.

**Tidiness — filed here for the host, not fixed**

1. Can the two pick checks share one decision body while preserving when `gone` runs?
2. Can the Edit-on predicate explicitly describe destination-row eligibility, so a home-history check is not mistaken for an existence check?
3. Can the new source-text assertions be paired with targeted behavioural mutation checks, so unchanged call text cannot conceal a weakened predicate?

**Rulings: none.**