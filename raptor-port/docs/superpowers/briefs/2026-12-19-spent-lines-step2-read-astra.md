Codex, assigned GPT-6.3 Astra at high effort (runtime settings unverified). I did not open the excluded briefs, the other reader’s report, this branch’s handoff block, commit-message bodies or anything outside my copy of chat 477.

**Chat 477 — Changes needed. Two medium and three low findings.**

### Medium

1. **People & accounts — two different permissions checks have become one.** The rewritten rule says a test per column catches disagreements with the permissions table. D200 requires two separate checks. A future builder could check the table and miss a member being allowed to change someone else’s Quals.
   
   **Fix:** “A test fails when the app and the permissions table disagree. On Quals, test each column separately for what a member may change on his own row and another’s.”

2. **Leave War — two leaves crossing noon can cost a whole day.** The revised wording can lead a builder to count 06:00–10:00 and 10:00–14:00 as two morning leaves costing half a day together. The app and its test charge a whole day. D3031 records that interpretation as still open. D3045 settled the separate case of two short leaves wholly within one morning.
   
   **Fix:** “Two set-hours leaves wholly within the same half cost 0.5 together. Where their hours together cross noon and exceed six hours, the app charges a whole day (the agent’s reading, still open).”

### Low

3. **Scheduler — the requirement to keep every warning short has weakened.** D2048 expressly keeps that requirement after D2070 changes “Clash” to “Conflict”. Liking five shortened examples and using a short label would still allow a long explanation after it.
   
   **Fix:** Restore “Keep every warning short and concise, in the squadron’s own words.”

4. **Scheduler — a conflict spanning the step and the flight.** The new wording says an overlap in flight shows take-off and landing. The existing test for an 11:30–12:30 meeting against a 12:00–13:00 flight shows step and take-off. A reviewer following the page could report the correct warning as wrong.
   
   **Fix:** Add “An item starting in the step and running into the flight shows the step and take-off, as built.”

5. **Scheduler — “strict checks off” describes the build incorrectly.** The build runs strict checking across the app, including the engine. D1537 preserves the original engine’s existing exceptions. A builder could mistakenly switch off checking for the entire engine.
   
   **Fix:** “Keep the original rules engine word for word, including its existing exceptions to strict checking. The original app’s 728 tests protect it.”

### Other checks

All six newly archived rulings are preserved whole apart from their retirement notes. None remains cited on a loaded page. D1972 was already archived.

I found no further concrete failure in the amendment rewrite, the remaining changed pages or the deliberately skipped lines.

**Walk:** None. Read-only document review against the exported source and tests. I did not run tests or independently verify deployments. No files changed, no commits, no helpers.

**Rulings:** None this session.