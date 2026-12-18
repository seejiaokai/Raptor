# Blind read, round 2 — the fixes only (Inputs page's old chains, batch 3)

Reader: a fresh Opus (Opus 5.5), blind. Read only `D:\raptor-work\330\read2\`: BRIEF.md, fix.patch, before-fix/, after-fix/, archived-rows.md, other-rows.md.

Lengths measured on the after-fix rows: D617's new first bold sentence 341 characters, D646's 257, D1396's first 347 and second 320; none holds a "|".

## Per point

1. **D617 first sentence and the page line "Each date shows…": CLOSED.**
   D617's bold now says "as a pilots / WSOs pair, how many more are still needed to fly and, under it, for each of F, O and A a pilots / WSOs pair of the SANS committed to it". That matches D581's mark by D617: "each of F, O and A shows two counts — pilots / WSOs — and above them the pilots / WSOs still needed". The page line now reads "shows two things, each as pilots / WSOs … how many SANS have committed to each of F, O and A", which carries the same thing. Nothing is added: "committed" was already the wording before the fix. The order (still-needed above, F/O/A under) agrees with D581's mark and with reading (1), pilots first.

2. **D646: CLOSED.**
   The fold still always states the cut-off as set, changing with the setting. "And nothing more" now sits on the cut-off line only: "its cut-off line states the rule as set and nothing more — no worked example …, no 'later than that is marked late'". That is D628's mark by D646 and D646's own words. Reading (1) (the fold cut to five lines) stays a reading and is not promoted. Page line 181 was already scoped to the line and is consistent.

3. **D1396 first and second sentences, and the page line "On a phone the month…": CLOSED.**
   - "Except while expanded" and "only while expanded does the month grow" are gone.
   - The first bold now carries D664's mark on D653: "it has no height limit and no scroll of its own, never a short box scrolled inside the page". It is said of both calendars ("the SANS and the Inputs calendar's alike"), which covers the mark's "on the SANS calendar too".
   - The second bold keeps D1386's mark ("while it is expanded … the month grows past the screen's height and the page scrolls down"), but no longer as the only case.
   - No sentence promotes a reading. "A six-week month" and "a short screen" stay only inside the copied readings of D653 (2) and D664 (3).
   - Nothing contradicts the copied readings. D653's reading 2 ("the month scrolls instead") is copied unchanged, and D664's reading 3, also copied, narrows it to the whole page scrolling. That agrees with the new "no scroll of its own".
   - Page line 120 ("has no height limit and no scroll of its own … expanded, the Inputs month grows past the screen (below)") says the same, and no longer implies the month grows past the screen only when expanded.

4. **The page line "The design vet's five changes stand": CLOSED.**
   "Or it is for several people" is added. That is D729's V2 word for word in substance, and D1841's own bold sentence already says it. Nothing else on the line changed.

5. **The page line "The remarks box holds only what a person types": CLOSED.**
   It now says every screen prints "till <date>" "unless its tick is off (next line), as it is by default for a one-day duty or other commitment". That is D953: off by default for those, depending on the tick, not never. The next line (the tick: on by default except a one-day duty or other commitment, either way at the person's choice) is unchanged and agrees with it.

6. **The copies into carriers' background: CLOSED.**
   I checked each quote against its leaving row in archived-rows.md, character for character:
   - D569's "Private images stay local; no unseen mockup/code approval or live authority." is in D617, its source named.
   - D620's reading (4), about his reference pictures being another squadron's app, is in D630.
   - D647's reading (5) ("Day settings" opens Days on that month …) is in D649.
   - D960's "It narrows D629 for the Medical card only (the List, the editor's foot and the document viewer keep the full line)." is in D977.

   The notes beside the quotes are true to the live rows. D675 renames the window "Calendar" and the button "Calendar…". D729's V2, now restated in D1841, and D724 narrow the desktop Inputs list's small print to "By Saber" where someone else filed it or it is for several people. The input's own window still keeps the full who, date and time. The D649 note says the button "is now" "Calendar…". D675 says the SANS and Inputs calendars' settings take that name "when those are built", so this is accurate only if those settings are built. It is a dated note about the screen, not a rule, so it is not a finding.

## Findings

On the six points: none. Each fix closes its point and adds nothing beyond his rulings.

One concrete point outside the six, about scope:

- **fix.patch also carries a change to `.claude/launch.json`.** It adds a preview entry "lwsmall-237" for another folder (Raptor-lwsmall, port 4237). It has nothing to do with this records fix; it looks like an unrelated working-tree change swept into the diff. If it rides in the fix's commit, it puts a settings file into a records change. Per shipping.md, a pull request carrying `.claude/launch.json` cannot go live as notes only, and the change belongs to another job anyway. **Fix:** leave `.claude/launch.json` out of this commit and commit only the two records files (`.claude/decisions-full/inputs.md` and `.claude/rules/decisions/inputs.md`).

Overall: 1 finding
