**Reader:** Opus 5.5, fresh and blind, thinking set to high by the host. I read commit 6a703bfb42 on claude/nice-cray-32d5b4 against origin/main. I changed no file and did not open Astra's report.

## Findings, most serious first

**1. Medium. A rules-diet step may now wait until the chat's close instead of merging as its own job. This is a meaning change at the point where D3430 and D3603 met.**
- **Files:** `.claude/rules/shipping.md` and `raptor-port/docs/shipping-steps.md`, the first "Nothing reaches `main`" bullet.
- **Exact words:**
  - "A chat's notes go with its job's next merge on his "merge live". Merge notes alone only once at a notes-only chat's close or at once if he asks."
  - "A rules-diet step that only rewrites or shortens his rulings counts as notes once its blind reads find no meaning changed."
- **What changed:** D3603's full row (still live, unmarked) says "during the trial of 8–15 Dec 26 a diet step is its chat's own job (D3430)". So under the trial each diet step merged by itself once green and read clean. It did not wait for the chat's close. That reading was tied to the trial's dates. D4230 makes the trial permanent but does not carry the reading over, and its row does not mention D3603. The new wording now reads naturally the other way: a diet step "counts as notes", a chat doing only diet steps is a notes-only chat, and so all its steps merge once, at its close. The consequence is one large merge at the end, and later steps building on earlier steps that are not yet live. D3244 asks that nothing still required be lost, and this reading is not in D4230 or in either shipping text.
- **Fix:** add one clause to D4230's rule and to both shipping texts: "a rules-diet step is its chat's own job: it merges by itself once green and read clean, without waiting for the chat's close (D3603)". Also rewrite D3603's "during the trial of 8–15 Dec 26" as standing. If the host thinks the other reading is meant, put it to him; do not settle it silently.

**2. Low. The updater ban is now wider than the rule it comes from.**
- **File:** `.claude/rules/decisions/how-we-work.md`, the §Order of work line.
- **Exact words:** "Never run a tool's own updater." (The old line said "an update never runs the tool's own updater".)
- **What changed:** the source rule in `how-we-work-when-needed.md` (D623, D625) is limited to "Guides and the tools that run by themselves". As a sentence on its own, the new line reads as a ban on any tool's updater, for example Claude Code's or npm's.
- **Fix:** "When updating an outside skill, guide or self-running tool, never run its own updater."

**3. Low. A warning story in the gates guide was deleted instead of moved.**
- **File:** `raptor-port/docs/gates-and-deploy.md`, the passage near line 695.
- **What was removed:** "(corrected 17 Sep 26; the old wording said "merges immediately", the same stale exemption that got a fix merged without him on 9 Sep …)".
- **What is kept:** the rule itself, "Skipping the gates gives no permission to merge."
- **What is lost:** the reason behind it. The 9 Sep story of a fix merged without him now survives only in an old rules-diet account in the briefs folder, which nobody reads at that point. The rule "moved whole, never deleted" (D138, D141) was not followed.
- **Fix:** move the removed sentence whole to `raptor-port/docs/archive/` and leave a one-line pointer. Or keep one clause: "a stale exemption once got a fix merged without him (9 Sep 26)".

**4. Low. The D4233 line on the general page adds a reason he was not given.**
- **File:** `.claude/rules/decisions/how-we-work.md` §Records.
- **Exact words:** "It removes nothing because a line may still protect something."
- **What changed:** what was put to him, and D4233's row, say only "it deletes nothing by itself". The reason is the agent's own and is not marked as a reading. It does not narrow the rule.
- **Fix:** drop "because a line may still protect something", or mark it as the agent's reading.

**5. Low. The when-needed guide can be read as putting the handoff trim on his "merge live". This also answers question 5.**
- **File:** `raptor-port/docs/how-we-work-when-needed.md` §The rules diet, the second D4232 line.
- **Exact words:** "General page, shipping and project guide before area pages, each step on his "merge live". … A parallel chat keeps active chats' blocks and archives merged ones whole…"
- **What changed:** D4232's row says the handoff trim follows the ordinary notes rules (D4230). The guide line does not say so, and "each step on his merge live" sits just before the trim.
- **Fix:** add "The handoff trim follows the ordinary notes rules (D4230)."
- **On D3603 left unmarked (question 5):** nothing is hidden from a chat outside the clean-up. For them D3603 and the D1738/D1739 reader rules stand as written, which is correct. The clean-up chat and its successor are different. Their loaded lines say the opposite of this round's rule: D3603's line says a diet step "goes live without his merge live", and the reader line names the fresh Opus. They reach the exception only through the new pointer line and the [SPENT-LINES-CLEANUP] backlog item, and both of those do say it.
- **Optional fix:** make the pointer itself say "its steps wait for his "merge live"; a fresh Fable takes the Opus seat". The page has 38 bytes of room left, so this needs a D3601 limit raise, named in the report.

## Checked and found whole
- **D2043 → D4231:** the ban on installing or adopting Vercel's agent-browser survives on the general page, in the when-needed guide and in the archived backlog item. Only the trial's scheduling, timing and report were dropped.
- **D885:** the `/reload-skills` line now matches D885's own ruling, which is a line in the note handed back after compaction. That hook runs after every compaction and its test pins the line. Only the retry trial was dropped. D885's row is marked NARROWED.
- **D3430 → D4230:**
  - the end-of-week report is spent;
  - "the notes rule stands for everything else" and "notes he asks to go live at once still do" are both kept;
  - the readings now carried in D4230: the merge once at a notes-only chat's close is now his rule, and the wait till morning on unattended runs is kept;
  - the remaining requirements were one-time steps of the trial: the message to the live chats and the wording riding with [RULES-PAGES-TIGHTEN].
- **D1407:** the notes-only exception is whole apart from D4230's timing. The file list check, a green run, `npm run rulecheck` and the unit tests that read documents on his PC, the secrets-scan note, the report, and the list of what counts as notes are all still in shipping-steps. D1407's row has the D4230 mark.
- **Shipping rules:** nothing disappeared from the short form. Still there:
  - checking the file list;
  - the four merge steps (their own bullet, unchanged);
  - telling him what a diet step rewrote or shortened;
  - unattended notes waiting till morning;
  - "auto merge live";
  - working guides and the unscoped rule files needing "merge live".
  No permission was widened beyond D4230. "Merge alone … at once if he asks" still sits under "check the file list, merge once green".
- **Handoff guide:** it keeps `npm run rulecheck` and the unit tests that read documents before merging notes alone. The merge lock is kept through "follow the four merge steps", the first of which takes the lock. Its own line "working guides still need merge live" is now a pointer to the shipping rules, which load in every chat, so nothing is lost. The release bullet is consistent.
- **Gates guide line ~336:** a pointer only, and nothing is lost there.
- **Other checks:**
  - No always-loaded file, working guide or skill still cites D3430 or D2043, or says "on trial" or "15 Dec 26".
  - The general page's size limit went up by 500 bytes to 54,500, and the page now holds 54,462 bytes, so the raise was not made ahead of need.

No other findings.
