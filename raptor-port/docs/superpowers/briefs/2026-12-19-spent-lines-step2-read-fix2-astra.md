**Two findings. One medium and one low.**

| Line | Verdict | Reason |
|---|---|---|
| L1 · Tracker | **Fixed** | D1942’s condition is restored. D1943, D1944 and D1947 confirm the three subsequent approvals. |
| L2 · Amendment tags | **Fixed** | The tags are plain labels today. Opening a version by pressing its tag is agreed and remains in the open [SEL-JUMP] job. |
| L3 · Flight conflicts | **Fixed but broke something else** | The timing cases match the app. The wording presents implementation choices as rulings. |
| L4 · Permissions | **Still broken** | The Quals check is now a requirement, but the permissions comparison still reads as a guarantee. |

### Medium — L4

“A test fails if app and table differ” overstates what the existing test catches. For example, changing the permissions table’s note to allow members to change their own callsign would escape that comparison. It checks the permission letters and named gaps, but skips that note.

**Exact fix** — Replace the two test sentences with:

> Require a test that fails if the app and table disagree. On Quals, test each column to check that a member can edit only his own row.

### Low — L3

D2058 requires the times that explain the conflict. It does not prescribe the whole-period exception or what to display for two overlapping flights. The app implements both, and its tests explicitly describe the latter as a choice made during the build. The new wording gives those choices the standing of a ruling.

**Exact fix** — Start the line with:

> A flight conflict must show the times that explain it. Step and dekit follow the Logic settings [D2058]. Today the app shows…

Keep the verified cases and example, describing them as current behaviour.

No other findings. No live instruction was lost from the four replaced lines.

Read-only review completed. No files changed, no tests run, nothing committed.

Rulings: None.