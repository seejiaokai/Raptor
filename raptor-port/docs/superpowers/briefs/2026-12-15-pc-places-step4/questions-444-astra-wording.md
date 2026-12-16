# [PC-PLACES] step 4 — the two questions after the fix read round, in Astra's wording (chat 444, 16 Dec 26). The host's draft: D:/raptor-work/444/questions-draft.md.

For you to know **(no decision needed)**

If a browser check ends while one of its own steps is still running, it will now be marked as failed and run again. Previously, trying to ignore the “browser closed” message this causes created four ways for a faulty check to pass. Checks that close their browser in the usual way already followed this rule. We expect very few checks to be affected. Your PC check will show how many.

## 1. Should we close a loophole that lets two heavy checks run together?

This never happens in normal use. A chat would have to deliberately break the rules by typing the number of another chat’s running heavy check in one of several unusual ways.

**Example** — Chat A (a builder) runs the full set of tests on your PC. Chat B (another builder) types an instruction using Chat A’s number. The booking system blocks the usual ways of writing it but misses this one. Both checks run together.

The tests could run slowly or wrongly report a failure, meaning they need to be repeated. Neither the app nor its data can be affected.

The planner says blocking more ways of writing the instruction won’t close the loophole. A chat could always hide the instruction in a file and run it from there. The full fix would give each heavy check a secret number known only to its own instructions. That would take about 2–3 hours of work on the shared booking system, plus one review.

- [ ] **A — Recommended by the planner and the host.** Accept this as the seventh very rare problem and put the secret-number fix on the list for later.
- [ ] **B —** Build the secret-number fix before your PC check (about 2–3 hours, plus one review).

## 2. Should Astra take one more look at the preview booking fix?

This decision comes now, before your PC check. Your rule for this step allows one round of review, which is complete. Your PC check comes next and tests the fixes.

One of the three fixes (about 25 new lines) stops a chat from giving up its reserved preview address, or another chat from taking it, while a browser check is still using it. A mistake here could mean the check takes pictures of the wrong version of the app.

**Example** — Chat A (running a browser check) opens a browser, then starts its preview of the app at the address it reserved. Halfway through, Chat A gives up the address and Chat B (another chat) books it. Today, the next browser Chat A opens could show Chat B’s version of the app. With the fix, Chat A can’t give up the address until its check ends.

- [ ] **A — Recommended by the planner and the host.** Skip the extra review. Your PC check includes a step that tries exactly this.
- [ ] **B —** Have a fresh Astra review just this fix before your PC check (about 15 minutes).
## His answers, word for word (saved at once, D4172)

- 16 Dec 26, to chat 444: *"why 2 no B first? its cheap\n1A"* — question 1: **A**. Question 2: not answered yet; he asked why not B.
- 16 Dec 26, to chat 444, after being told B is cheap and the one fix where a mistake is silent (setting D4184 aside for that fix only): *"2 B"* — question 2: **B**.
