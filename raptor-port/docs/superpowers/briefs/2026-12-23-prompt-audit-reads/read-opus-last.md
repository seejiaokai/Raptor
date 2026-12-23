Two faults; the other changed lines are sound against the rulings and the table.

**1. Contradicts the table** (subagent guide, section 2, "No" bullet)
- Quoted: "A test still failing in a finished report is a finding: `fix due` in **4. The fix loop**."
- Case: an unmarked task's fix comes back DONE with its test still failing. The last mark is `fix sent`, so the table says `Fable due`; this line says `fix due`, a second patch. The same happens when the failing test shows a fault an earlier task already fixed (first-mark rule 2).
- Replace with: "A test still failing in a finished report is a finding: **4. The fix loop** sets its mark."

**2. His ruling labelled as a reading** (both files)
- Quoted: "never max (the agent's reading of D4227)".
- Case: "never max" and starting a repeated fault at high are his own words in D4227. Only the list of cases for extra is the agent's reading. As written, an agent may treat his limit as changeable.
- Subagent guide, replace "or the fault has come back again, never max (the agent's reading of D4227)" with: "or the fault has come back again (these cases for extra are the agent's reading), never max (D4227)".
- Debugging guide: make the same replacement, keeping the colon that follows.

Not counted as a fault: the flowchart has no branch for a failing test on an unmarked task, but sections 2 and 5 both stop it completing.

PASS WITH FIXES