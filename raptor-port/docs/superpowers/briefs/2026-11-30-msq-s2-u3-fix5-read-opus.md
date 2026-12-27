Model: Opus 5.5 (claude-opus-5-5), the fresh blind Opus reader of the read of four on U3 fix round 5.

Result: no hole found. No claim survives.

**What round 5 changes.** It adds one guard to the function that chooses where the keyboard goes after Escape closes a row on Admin → Users (`escBackAt`, raptor-port/src/ui/UsersPanel.tsx around lines 1950–1962). Step 2, "where he stands today", is now taken only for a man who is live today — not archived, not deleted, and still in the people list. An archived or deleted man drops through to step 3 (any row of his still drawn), then step 4 (the Archived fold's button, only for a man that fold holds), then the search box.

**Why the guard matches the lists.** I checked it against the rule the page uses to draw each group (`listOf` and `foldsOf`, raptor-port/src/ui/userslist-model.ts). A group holds only men on that squadron's roster today who are not placeholders, not deleted and not archived. So "live" here is exactly the set a group can hold, and step 2 can no longer name a heading whose list does not hold him.

The guard also covers a case the brief did not name. A man who has vanished from the people list entirely used to send step 2 to the demo's fallback home (142, from `homeOn`). Now nothing is named and the keys fall to the search box.

**Tests run, one file at a time:**
- raptor-port/src/ui/msq-s2-u3-page.test.tsx, whole: 37 of 37 passed. That includes round 5's two new tests and the round 3 and round 4 tests on the same function, so the live-man road of step 2 still works.

**My probe** (a negative, written to show where the keys land, not to fail): raptor-port/src/ui/zz-opus-1.test.tsx, which passed 2 of 2.
- **Set-up:** Kestrel (149's admin) opens 142's heading by his tap, then opens a 142 man's short row there, the keys in the row. Saber (master admin) archives that man — or archives and deletes him — with nothing redrawn. Then Kestrel presses Escape.
- **What happens:** the row closes, no row of his is left, and the keys land on the 142 heading, still open by Kestrel's tap.
- **Why this is not a finding:** this is step 1, "his place", working as written. The heading over the list he was working in comes before anything else. It is the same choice round 4 (R4-1) made for the Archived fold: its button keeps the keys over other men when the man is deleted unseen. The heading opens nothing he could not already see. Round 5's guard is about step 2, where the man no longer stands, and leaves this alone. That is consistent, not a gap.

**Explicit negatives:**
1. **A man live today** (a lost Plan, or moved to another squadron): step 2 is unchanged. He goes to his row under his home's heading, or to that heading (round 3's tests pass).
2. **A man whose home today is the page's own squadron:** the page has no group for its own squadron, so step 2 finds nothing and he falls to step 3 or 4, as before.
3. **Step 3 for an archived or deleted man of another squadron:** on the redraw he is on no list — Plan holders exclude the archived, groups exclude archived and deleted, and the Archived fold holds only the page's own men. The keys therefore go to the search box, never to some other copy of him.
4. **Step 4:** still only for an archived, not deleted man of the page's own squadron. Round 5 does not touch it.
5. **One exit:** every road still ends on the search box, which the page always draws.
6. **Nothing new to see or reach:** no words change, no fold is opened, and the Escape listener and the timing of when the keys move are unchanged. Nothing in round 5 lets an admin see or reach more of another squadron's men or their sign-ins.

Findings: none.
