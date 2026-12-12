U6's planner's report (a fresh Fable 5.2, 2 Dec 26)

**Model:** Fable 5.2 (checked first).

**The brief:** `D:/wt/a232-u6/raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md` — revision 1, not yet red-teamed. Its eight orchestrator decisions are proposed, for you to confirm before Pass A.

**Passes and size** (about 18 hours of building, plus about 7 for the check):
- **Pass 0** (2 h, no code): read U5 as built and measure in a real browser, then stop and report.
- **Pass A** (2 h): the model, additive in `ui/usersfilter-model.ts` — the jumps of a view, the phone's three looks from measured widths, the lit jump, what a press does to a fold.
- **Pass B** (5.5 h): the desktop — Admin's column drawn from the `CATS` list and made to stay put, the list under "Users", the press, the run, the white heading, the lit jump following the scroll.
- **Pass C** (7 h): the phone — the row of jumps, the pinned rows and their leak check at every zoom, the drawing check's spec.
- **Pass D** (1.5 h): the records.
- **Tier proposed: WALK.** No roles, saved data, published record or OIL change; a jump shows only a count its own heading already shows that viewer. With it: the drawing check, the film compared, the "nothing pinned leaks" check on WebKit, the plain-user round.
- **Readers:** Astra, a fresh blind Opus and a fresh blind Fable (D2224). No security reader, with the reason written. Scenarios by Astra and a fresh blind Fable, each blind to the other.

**Open questions for him** (two; each built to its interim meanwhile, pinned by name). Pictures are in `D:/wt/a232-u6/raptor-port/docs/mock/2026-12-02-msq-s2-u6-questions/`, drawn on this branch's running build as Hunter on 142.

- **A — on a desktop, does the search stay in reach while he scrolls a long list?**
  - Recommended: the top row (search, Filter, "+ Add a person") stays under the top bar, as the phone's search already does. It costs a band about 60px high.
  - Other choice: as approved, it scrolls away. This is the interim.
  - Pictures: `q1-rec-d-crop.png`, `q1-alt-d-crop.png`, `q1-ctx-p.png` (the phone, for comparison), and the wholes `q1-rec-d.png`, `q1-alt-d.png`.
  - The nav designer named this choice in his report as "his choice, not drawn"; I found no record of it being put to him.
- **B — which jump is lit when he has scrolled by hand to the page's very end?** On 142 four groups are on screen there, and "the one in view lit" does not say which.
  - Recommended: the lit jump steps on through the last groups, the last one lit at the very end.
  - Other choice: always the group at the top of the list, so "People 59" stays lit at the foot. This is the interim.
  - Pictures: `q2-rec-d-crop.png`, `q2-alt-d-crop.png`, `q2-rec-p.png`, `q2-alt-p.png`.

The planner's drafts of both cards are in the brief; a fresh Fable has not yet read their words (D2441).

Everything else about the jumps I found already decided: 375px, a two-figure count and a missing group (D2730 Q2), the film, the empty block's 0, "Nobody matches.", the white heading, "Others", and the phone's second row.

**Readings of mine, built as written and named at his look** (marked "the host's reading" in the brief, not cards):
- The list under "Users" stands only while Users is the Admin page open; every drawing of another Admin page shows the entry without it.
- A left column taller than the screen scrolls inside itself.
- The run is the browser's own smooth scroll, not timed by hand to the film's 0.6 s.
- A jump that opens a folded group counts as his own press of that heading.
- The keys stay on the jump after a press.

**What I could not settle:**
- The two cards' numbers on the questions page: the coordinator's (U5 used 56–61).
- How the Admin card's clipping is lifted so the phone's rows can stay put with nothing leaking: Pass 0 measures it on WebKit at each zoom.
- Whether the left column with a fifth entry ("Display") fits his screen at 125%: my estimate puts it within a few pixels; Pass 0 measures it.
- The white heading's exact colour and the list's exact measures: Pass 0 reads them off the approved drawings for the drawing check.
- The run's real time on each engine: Pass C measures and reports it.
- Whether a portal from the Users page into the left column (decision 2) holds with every panel mounted: Pass 0 confirms it or says what forbids it.
- Finding 3 I settled by rule rather than with the bell section, which has not started: U6 draws the column from the list and adds no "Display" entry (that stays BL2's).

**Also to know:**
- The Users entry is one button today and cannot hold buttons. Decision 3 makes it a card holding its button and the list, with every existing reader of `button.adm-cat` kept working (six test files and the walk kits).
- The build ran under the checks lock, released the moment it ended. The preview server on 4756 is stopped.
- `raptor-port/.tmp/` in that worktree is untracked scratch (the staged worlds) and is not committed.
- `HANDOFF.md` and `src` are untouched. `npm run docsize` passes.

**Commit:** `c70ad0d32` — "U6 plan (S2): the jumps on Admin - Users - the build brief (passes 0, A-D, tier WALK), two questions for him drawn on the running app…", pushed alone to `origin/claude/msq-s2-u6-232` (a new branch on GitHub).
