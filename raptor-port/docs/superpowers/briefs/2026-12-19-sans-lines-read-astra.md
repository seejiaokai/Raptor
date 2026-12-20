Chat 478 — Codex (GPT‑6), assigned the Astra seat at high effort. I read the exported copy and opened none of the excluded files or the other reader’s report.

**CHANGE NEEDED — two medium findings and three low.**

### Medium

1. **Line 107 makes an open question sound settled.** “Within the same stretch of SANS” adds a condition D2560 never gave. An admin removes Ranger’s SANS tick and later restores it. The app lights his previously read reminder again. The backlog explicitly leaves that behaviour for your decision under [SANS-WORDS-LEFTOVERS], point 13. A future chat could treat it as approved and close that question.
   
   **Fix** — Remove “Within the same stretch of SANS”. Keep the returning-man behaviour in B13 as the app’s current behaviour.

2. **Line 106 narrows when a posting change is announced.** “Affects a reminder he has read” could lead a builder to suppress the notice when the reminder itself stays unchanged. The tests cover a man already ticked SANS whose future posting moves. His reminder can stay the same, yet he still gets the change notice. D2391 requires that distinction.
   
   **Fix** — Replace “affects a reminder he has read” with “he has read the reminder still showing”. Keep B13’s exception for removing a tick while a future posting stands.

### Low

3. **Line 107 describes the demo-week gap too narrowly.** A week opened and then left unsaved can disappear from the reminder again. A builder could wrongly retain every previously opened week.
   
   **Fix** — “Leave the demo-week gap. The reminder sees the week on screen and saved weeks only.”

4. **Line 108 loses the explicit filing exemption.** The old line said a flying BB or AVALON needs nothing filed. Excluding it from the reminder alone could leave a future builder asking for availability elsewhere. D2576 and D2578 expressly waive filing.
   
   **Fix** — “SC MAIN, SC SPARE, BB and AVALON need no SANS availability and never count, even when they fly.”

5. **Line 109 asks for the standby note to be drawn again.** D2584 already approved that drawing. A future chat could repeat the approval round unnecessarily.
   
   **Fix** — Replace “Draw them for him first” with “Draw the bell line for him first. Build the approved crew-list note with it.”

**The remaining checks passed.** B13’s correction matches the app, including cancelled seats and flying standby exclusions. The scheduler notification agrees with B1s and its approved wording. Both outstanding notifications remain unbuilt.

**Walk:** None required. I inspected the source and tests without running them. No files changed, no commits and no helpers started.

**Rulings:** none this session.