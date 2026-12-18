Read from an exported copy, commit 2474af6.

D1003 → D1005  
VERDICT: nothing lost

D1005 carries medical days counted since course start, entry of that date when each student is added, half-day medical counted as half a day, and removal of every student’s typed down-days box. D1004 still carries the exclusion of medical down days from landing currency. D1931 settles roster-only addition. D1003’s answered questions and description of the former implementation need not remain live.

D560 → D566  
VERDICT: loses or changes meaning

**Finding 1 — the privacy restriction has changed scope.** In `before/decisions-full-tracker.md:55`, D560 requires: “Retain the private reference locally, never publish it or copy student names, marks or dates into the repo.”

The replacement in `decisions-full/tracker.md:49` says the pictures “stay outside the repository” and “no student name, mark or date is copied from them.” Keeping a picture outside the repository does not carry the explicit requirement to retain it locally and never publish it elsewhere. Conversely, the copying prohibition now has no destination limit: the old restriction was copying those details **into the repository**, not all copying from the references. No other supplied live row carries the exact restriction for these Tracker references.

**Fix:** State that the private references are retained locally and never published, and that no student names, marks or dates from them enter the repository. Apply that wording consistently to the page.

Otherwise, the readability goal, rejection of the blocky wing, selected silhouette, palette, size and authored-content constraints survive in D566, D157 and D464. The collection hold and the absence of a selected shape were superseded by the recorded build authorization and selection; they are not continuing restrictions.

D564 → D566  
VERDICT: loses or changes meaning

Finding 1 also affects this pair because D566 expressly applies its rewritten privacy restriction to D564’s close-up. Counted once.

The remaining requirements survive: the blocky wing remains rejected; readability remains the goal; the chosen tapered shape replaces the superseded options question; ball/ring size, palette, fonts, charts, details and marking/hit behaviour remain constrained. D561 and D562 continue to carry the Logic and Insights requirements, and D566 preserves the batch’s scope. Nothing authorizes cancellation or redesign of that completed work.

D1790 → D1935  
VERDICT: nothing lost

D1935 preserves the trigger, the chart’s own smooth scroll, movement only as far as needed, placement under the tabs, persistence after Close, and phone/desktop scope. Its above-event placement at the chart’s end carries D1935’s existing correction rather than reviving the original option B.

D1861 remains live and explicitly preserves the short-screen exception: lift the event as high as possible, open underneath, scroll inside the window, keep the event visible and show grade buttons first. D984 retains normal landing behaviour; the page still distinguishes that landing from the slide when the marking window opens.

D1791 → D1935  
VERDICT: nothing lost

The replacement preserves clearing and closing Find together, lowering the keyboard, restoring the tabs, Escape equivalence, the exact hover words, and deliberate closure after a list pick. It carries the existing extension to strip mode through 1050 pixels, including narrow desktop windows, while leaving wider windows unchanged. D1127 remains live for the search control. No additional behaviour is introduced.

D121 → D1014  
VERDICT: loses or changes meaning

**Finding 2 — the general access equality survives, but the specific File operations and their conditions are not fully restated.** D121’s “What it means in practice” passage in `before/decisions-full-tracker.md:81` expressly gives a member:

- Import that replaces a chart after its question.
- Import of students and marks after its one confirmation.
- Export including student names and marks when ticked, with the warning retained.

D1014 in `decisions-full/tracker.md:27` retains equal authority, Import and Export access, the Export warning, the flex-only exception and unchanged roles elsewhere. It omits the specified Import confirmations and optional Export contents. Equal access alone does not preserve those operational conditions. No supplied live row restates them; D132 governs retention of marks during import, not these confirmations or Export options.

The omission also leaves `after/tracker-page.md:78` citing only D1014 for details that D1014 does not carry.

**Fix:** Add the omitted Import and Export details to D1014, retaining their recorded status as the practical meaning told to him. Keep the page’s existing details and its citation to the completed replacement.

The exception itself is correct: only changing flex figures and the on/off switch is reserved to admins. D1018 preserves a member’s read-only access to those settings. D121’s earlier statement that the Tracker never reads the login role cannot remain absolute after that explicit exception.

D1170 → D1171  
VERDICT: nothing lost

D1171 preserves every control matching dropdown height—30 on desktop, 26 on phone—nothing moving, and no bar-height increase except the existing narrow-desktop wrapping case. The approximately 1051–1200 width, permitted two-pixel increase from 87 to 89, and prohibition on moving the lines closer are retained. The unaffected widths remain recorded.

The page

The member-access line has the unsupported citation detail identified in Finding 2. The privacy line should be corrected with Finding 1. These are not additional findings.

The merged Look line retains the readability goal, selected wing geometry and rejection of the blocky wing. Its removed statement that the initial request alone approved no shape is historical after the explicit selection; the continuing size, palette and other constraints remain on the next line.

The other changed lines preserve their meaning and cite live replacements. Removing “option B” from the chart-end line eliminates an obsolete reference while retaining the corrected above-event behaviour. The design page’s removal of D1791 is safe because D1935 now carries its Find rule.

The two kept live

**D1005: keep live.** D1931 answers typed-student addition but does not carry the medical-counting rules, course-start boundary, half-day treatment, or the distinction between non-syllabus and syllabus dates affecting currency and flex.

**D1004: keep live.** D1005 answers how the non-syllabus currency date is supplied. It does not restate that landing currency counts elapsed days without medical deductions, or that down days feed no bar.

Overall: 2 findings