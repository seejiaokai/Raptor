<!-- Head (copied from the run command and log): GPT-6 Astra (codex exec -m gpt-6-astra, reasoning high, sandbox read-only), on the exported copy D:/rr/a300-read of commit f3fd5255c (handoff, this round's briefs and evidence folder each replaced by one line), brief read-brief.md; started 04:00 MPST 6 Dec 26, report written 04:15; blind to the walk, the builder reports, the scenario lists and the other two readers. The run log is kept outside the repo. -->

**GPT-6 Astra — blind code review**

I read the exported copy at `D:/rr/a300-read`, identified by the brief as commit `f3fd5255c`, and reviewed `kr.patch` against the current source and applicable rulings. I did not read the excluded reports or search outside this folder.

**One confirmed source finding.** No files changed. I could not run tests: the dependency directory points outside the permitted folder, and this session cannot write a scratch test. The browser reproduction below remains owed; this is not a rendered-screen pass.

**1. P2 — The Calendar can cover the Tracker’s question and its answers**

**Setup and presses**

1. Use an administrator whose home is 142, with Plan of 149 and View of 150.
2. On 142’s Tracker, enter **Edit chart layout**, move a ball, and leave the chart changes unsaved.
3. Go to Inputs, open its settings, and open **Calendar…**.
4. Return to the Tracker. The Calendar legitimately stays open across that page change.
5. On a desktop, drag the Calendar across the middle of the screen, leaving the top bar accessible.
6. Pick 149, or press the name badge to enter the member view.

**Expected:** The Tracker’s Save / Discard / Stay question appears above the Calendar. Nothing closes before the answer. Stay leaves both the chart edits and the Calendar intact.

**Failure established by the source:** The question is underneath the Calendar. Where the Calendar overlaps its buttons, clicks reach the Calendar instead. The requested change waits for a question whose answers are covered; even the focused Stay button can be hidden.

Moving or closing the Calendar provides a workaround. That does not satisfy the promised question-before-closing interaction.

**Cause and evidence**

- [TrackerPage.tsx:69](D:/rr/a300-read/raptor-port/src/tracker/TrackerPage.tsx:69) raises the question above Raptor’s windows only when the Tracker is **not** the active page.
- [TrackerPage.tsx:88](D:/rr/a300-read/raptor-port/src/tracker/TrackerPage.tsx:88) handles the active-page case by focusing Stay, without raising the question.
- [Modals.jsx:201](D:/rr/a300-read/raptor-port/src/tracker/components/Modals.jsx:201) places the question’s shade and box at layers 100 and 101.
- [22-float-windows.css:10](D:/rr/a300-read/raptor-port/src/ui/scheduler/22-float-windows.css:10) places floating windows at 410, or 411 when brought forward.
- [tracker.css:872](D:/rr/a300-read/raptor-port/src/tracker/tracker.css:872) supplies layer 700 for the inactive-page question only.
- [DaysWindow.tsx:100](D:/rr/a300-read/raptor-port/src/ui/DaysWindow.tsx:100) does not close the Calendar merely because another page becomes active. This also follows D1623.

KR’s newly permitted combination exposes the gap: an open Calendar no longer refuses the door, while the correctly ordered Tracker question comes **before** the Calendar’s closer.

My earlier progress message used Inputs settings as the example. That example was incorrect because settings closes on a page change. The reproduction above uses the Calendar.

**Exact fix instructions**

1. Give the **squadron/view-switch question** one overlay host outside the Tracker page’s stacking context, shared by its active-page and inactive-page cases.
2. Render only that question and its shade there, above the existing floating windows. Preserve its present appearance and wording; do not raise the entire Tracker page.
3. Update the question’s background-locking code for that host. The existing helper only locks children of the Tracker root; retained Raptor windows must not intercept the question’s interaction.
4. Preserve the current ordering: ask first; Stay closes nothing; Save or Discard returns to the door’s rechecks and only then closes old work.
5. Keep focus on Stay initially, retain keyboard containment, and restore focus to a surviving control when the question ends.
6. Add the browser regression below before changing the implementation, then repeat it after the fix.

**Exact host proof**

Use a **1280 × 900 desktop**, the three-squadron rights arrangement above, a newly changed chart, and a Calendar positioned over the question’s button row. Reach all states through normal controls.

For each of `#dlgCancel`, `#dlgAlt`, and `#dlgOk`, assert that:

```js
const r = button.getBoundingClientRect();
const hit = document.elementFromPoint(
  r.left + r.width / 2,
  r.top + r.height / 2
);
return button === hit || button.contains(hit);
```

This should fail before the fix wherever the Calendar covers the button. Do not use forced clicks.

Then check separately:

- **Stay:** same squadron and view; chart changes retained; Calendar still open.
- **Discard:** old Calendar closes; the requested squadron or view appears.
- **Save succeeds:** chart saves before the requested change.
- **Save fails:** the change stops.
- Repeat with the Tracker inactive, to protect the case already raised correctly.
- Repeat the active case for the member-view switch and a cross-squadron bell line.

A jsdom visibility assertion would not establish this failure: the missing proof is which element actually receives the press.

**Explicit negatives and coverage**

The following is source-trace coverage, not a claim that these combinations passed in a browser.

| Surface or object | Visible location and gesture checked | Result |
|---|---|---|
| Tracker’s specialised windows | Edit details, event editor, reorder, copy, syllabus, flex settings, Show All, lull picker/copy, ordinary prompts and queued prompts | I found no additional missing closer. Job cancellation precedes cancelling its prompts. The unsaved-chart question remains separate. |
| Tracker’s viewing overlays | Event detail bubble, marking window, Down days and Failures, including retained content behind another tab | I found no additional missing closing route. The Calendar/question layering fault above remains. |
| Leave War sheets | Bid picker, held-bid remarks, closed note, selected days, day-list remarks, leave remarks, counters, events/presets, grades, manning, OIL settings, bidding dates, person window, required figures, selections, settings and period forms | I checked the common sheet registration, topmost-first closing loop and keep-on-close writers. I found no path in the traced closing sequence that swaps the war before those writers finish. |
| Calendar and related windows | Calendar, Every weekday, holiday form, held holiday and holiday-import preview; Inputs and SANS settings | I found no missing closing registration. The held holiday drops through the Calendar’s close. Calendar remaining open across an ordinary page change is intentional. |
| Input editing | Floating and modal Input windows; their medical, OIL, document, upchit, deletion and replacement questions; day notes and their people picker | I found no additional draft carried through a completed squadron door. The input editor’s local questions reset when its input closes. |
| Schedule tools | Duty, wave and day templates; Plans and name editing; cancellation reason; Sort all | I found no wrong-squadron write in the traced blur-before-entry sequence. See the misleading Undo comment below. |
| Admin | Normal and archived Users rows, Give access, Add a person, New squadron, squadron move and place editing | I found no additional retained editor after a completed door. The callers use their silent closes rather than their save actions. |
| Modes and viewing windows | Logic and Quals editing; new qualification; ALL AVAIL; expanded/folded Changes; Insights; SANS day; Leave War day panel | I found no additional missing close or mode-ending call within this review’s scope. |
| Existing top-bar popups | Traffic, day details, date jump and document viewer | I checked their separate top-bar closing behaviour. I found no additional KR call-site omission. |

The door census included these production controls:

| Door | Visible gesture and destination checked | Result |
|---|---|---|
| Squadron picker | Top-bar list and phone menu; 142, Plan-held 149 and View-only 150 | Both reach the shared pick path. No remaining open-work refusal found. |
| Admin’s edit link | **Edit on 142 →** in Users | It waits for the pick and checks the resulting squadron and permission before opening the full row. No opening behind a refused pick found. |
| View switch | Name badge and phone menu, both directions | Both reach the guarded switch path. No additional missing close found; the Tracker overlay finding applies. |
| Bell lines | Input, access/Users, posting/rights and plan destinations | Destination opening and associated effects are deferred until the door completes. I found no newly opened destination window then immediately closed by the old-work closer. |
| Lit bell and OIL tap | Access-request destination and the person’s outstanding OIL input | I checked the separate branches, including the OIL input’s squadron lookup. No additional missing entry call found. |
| SANS reminder | Bell reminder into the relevant SANS page/month | The landing callback carries the destination changes. No early destination mutation found. |
| Holiday line | Bell line opening the consolidated OIL list | The list opens after the own-squadron landing. No new list closed by the preceding closing pass found. |
| Own-squadron page door | Page navigation and the specialised Admin, Input and Leave War openers | I checked deferred opening, ring/focus requests and restoration while waiting. No additional lost callback found. |
| OIL list card | Press a card to open its Input window | The card carries the list exemption through both entry and page opening. That exemption is a planner’s reading, discussed below. |
| Undo and Redo | Top-bar actions and the shared engine used by the other controls | I found no additional open-work refusal in the changed hook. I did not count the expressly deferred row-21 ordering limits or the unreachable row-13 setup as findings. |

For writers and downstream readers, I traced the old-squadron blur saves, Leave War close/unmount saves, the save queue’s settling/refused state, entry and role changes, page landing callbacks, Tracker rebinding, bell read/open effects, and destination editor creation. I found no confirmed new write into the arriving squadron.

I also checked these meaningful orders:

- “Not saved” already present before a press.
- A save queued or in flight, succeeding or failing.
- Tracker Stay, Save and Discard, including a refused chart save.
- A save started by blur or closing, succeeding or failing.
- A second press or key while a door waits.
- Replacing a standing Tracker question and allowing its previous completion to settle.
- A same-squadron/no-op press, an unavailable destination and a permission change before completion.
- Automatic moves and rights changes, separately from deliberate navigation.

The traced roles were master admin, own-squadron admin with Plan of another squadron and View of a third, ordinary member, and both directions of member simulation. I did not treat a route available only through test setters as a production failure.

**Readings ruled**

| Reading | Assessment |
|---|---|
| A successful Undo/Redo retains its normal “Undid…” bubble after closing work | **The owner’s to decide.** D1582 supports naming the successful action; D2825’s “no note” could mean no *closing* note. The current implementation is a defensible reading, not an expressly settled requirement. |
| A failure caused by closing leaves the old page and squadron, with windows closed | **The owner’s to decide.** D2838 supports stopping the squadron change. It does not expressly choose between the old page and the requested page on the old squadron. I found no basis to report the current choice as a defect. |
| A window’s own close keeps its auto-saved words | **Supported** for the stated keep-on-close cases by D2838 and D3613. This does not permit saving an ordinary unfinished Save-button form. |
| An invalid blur-save value drops silently | **A planner’s reading.** It avoids turning a rejected value into a navigation refusal; the code should not be described as implementing a separately approved invalid-value rule. |
| An ordinary Tracker job prompt is cancelled before asking about chart edits, even if the person later chooses Stay | **The owner’s to decide.** This distinguishes the unfinished job from chart edits. The code makes that distinction deliberately. |
| A new door replaces a standing Tracker question by answering the old one Stay | **A planner’s reading.** I found coherent sequencing, rather than an overlapping-question defect, in the traced path. |
| A save started by closing must finish before entry | **Supported** by D2838. |
| The phone menu closes even when “Not saved” refuses the pick | **A planner’s reading.** Closing navigation chrome is distinct from discarding the person’s work, but that distinction is not an additional owner ruling. |
| The OIL list stays open when its own card opens an input | **The owner’s to decide.** The explicit exemption implements the plan’s R10; D2825’s general “what is open closes” does not itself state that exception. |

One plan qualification matters: its statement that the retained OIL list “re-keys to the squadron entered” is not universally true. A list carrying an explicit squadron retains that squadron through `listUnit`. I have **not** promoted that discrepancy to a confirmed new user failure: the list’s day-based ownership and a carried input’s ownership need a specific reachable case before that claim is made.

The silent “Not saved” endings for the OIL card, Redo and an unnamed door are already filed under **KR-Q1-HELD**. I have not silently treated missing approved wording as a newly settled requirement.

**Tidiness — filed, not fixed**

- **Duplication:** The final close/save-wait/enter sequence appears both in the common helper and in specialised bell/page paths. There is a consolidation opportunity, but page restoration and retained callbacks must remain explicit; a mechanical replacement would be unsafe.
- **Newly unread code:** I found no additional clearly unread production addition in the changed lines. I excluded the expressly deferred KR-5 cleanup.
- **Untrue comment:** [topstate.ts:309](D:/rr/a300-read/raptor-port/src/ui/topstate.ts:309) says blur creates a change of its own but Undo takes back the originally intended step, “never” those words. The implementation runs Undo after blur, and the D14 test explicitly expects the newly created template-time step to be undone first. Correct the comment to describe that actual order; this note does not request a behaviour change.

Rulings: none this session.