Red-team report on the plan to move the scheduler page's "Not built yet" lines into their jobs' notes (D3397). I read it blind and changed nothing.

**F1 — Group B's claim "None is built on `main`" is wrong. Several of its lines are built in part, including who-may-do-what rules. (Questions 2 and 5)**
- **Line 263:** "on the date he joins as a member, his access, admin rights and Scheduler tick in the old squadron end, its lines keep him" is built and held by tests.
  - The moves are made through `home.set` / `moveMan`.
  - `corelines-sign-tick.test.ts` names D2160 and D2162. Its comment cites "scheduler.md §Not built yet".
  - Also `corelines-sched-day.test.ts`, `corelines-bell-moved-admin.test.ts`, and `perms.ts` rule 7a.
- **Line 264:** refusing a move that leaves a squadron with no admin is built (`lastadmin.ts`, `lastadmin.test.ts`, `multi-sqn-fixread3-postlock.test.ts`).
- **Line 265:** "whose man he is reads from his stints by date" is built (`units-model.ts stintsIn`).
- **Line 273 (D2097) and line 212 (D2332):** the reading "each squadron's ALL AVAIL counts its own people" is built (`reshape-c3-allavail-stamp.test.ts` names D2097).
- **People & accounts line 103** says Transfer to Sqn runs "by fixed rules (below)". Those rules are stated only in scheduler lines 263 and 265. Moving them leaves a builder on Admin → Users or the Leave War's posting with no loaded statement of a built permission rule.
- **The document check cannot catch this.** D2160, D2184 and D2195 stay cited on the group D lines, so they count as stated while the content leaves.
- **Change:** move lines 263, 264, 265, 273 and 212 to group D, or split them, with their built parts staying. Add a step 3a before any line moves: list every ruling a moved line cites that a test on `main` names. Each one stays, or the plan says why not. Brief the readers on content, not numbers.

**F2 — The "Not built: [ITEM]" mark leaks on half-built work. (Question 3)**
- It falls back only once the item leaves the backlog. [MULTI-SQN-DESIGN] stays open across batches 2–4, so a line built in batch 2 stays off every page for months. That is the opposite of D3393.
- The archive refusal is real, but it comes from the document check, not from the archive script. Archiving an item runs the check's inventory and puts the files back if it fails. So the check catches every route, including deleting an item by hand.
- §3's "backlog-archive.mjs about line 605" is the `--rulings` message, not the archive path.
- **Change:** in `pageDebts`, a "Not built" ruling that any test names is a debt now: "built — state it on the page, or hold it under D3380". The same test finder look-only uses would flag it, because D3243 has every build end with a test naming its ruling. It follows that D2160, D2184, D2195 and D2194 (named by 25, 16, 6 and 5 tests) can never take the mark. Add a self-test case for this.
- **Is a new mark needed at all?** Yes. Look-only would mislabel rules as looks, and pointer lines would game the word count. The plan reasons this correctly.

**F3 — Question B is framed unevenly. (Question 1)**
- D3243's own worked example of a line that must stay is an unbuilt-work permission line: "a member may still change the files on his approved leave".
- D3397, the newest ruling, repeats the stay-list in the order it leaves standing: "who may do what, what is saved, OIL and the published record staying on the pages".
- So option A is not a reading of unclear wording. It changes D3243.
- **Change:** the question card shows D3243's example and D3397's parenthesis. It says A needs a new ruling that restates D3243 in full (D3244). It drops "recommended" from A, or argues it against that example.

**F4 — Group A's sharing-and-locking lines (276–280) shape write code today.**
- `drafts.ts`, `oilev.ts`, `persist.ts`, `overlay.ts` and a test are all built so that a save writes only the days it changed, ready for the one-editor day.
- The pointer line keeps "one editor a day". Keep that, and add "a save writes only the days it changed".
- If question B is answered "B", these lines stay anyway.

**F5 — Order with the open branches. (Question 4)** The plan's answer is right in substance; four gaps.
- The guard and bell branches carry the batch's identical scheduler-page changes, about 25 lines in groups B and D. Group A and E lines are untouched there, so step 3 from `main` does not clash.
- **State the order:** the mark live on `main` → the batch brings `main` in (D3003) → group B moves on the batch → the section chats get it only by bringing the batch in, never from `main`.
- **Prefer "after the batch merges, re-sorted by F1's step 3a".** Batches 2–4 will turn group B lines into built ones.
- **The backlog size limit (`OUTSTANDING.md` in `docsize.mjs`) will clash.** The branches add 564–632 backlog lines with raises of their own. Settle the figure at the merge rather than as a fixed "about 70".
- **D201:** the test comment in `corelines-sign-tick.test.ts` cites "§Not built yet", and §3's file list misses it.

**F6 — Figures (spot-checked eight):**
- **Correct:** the section is 24,243 bytes, 78 bullets; the page is 139,010 bytes; every item named exists; [PLAN-AHEAD-ACTIVE] is missing; [CHGWIN-ESCAPE] is archived; the batch plan's line 11 is right.
- **Stale:** the how-we-work page is 43,596 bytes against a limit of 43,600 since D3423, not "43,530 exactly". There are 4 bytes of room, so the conclusion stands.
- **Close:** the plan says 97 rows' homes name the section; 99 mentions were found. The backlog is 3,648 lines, not 3,649.
- **Wrong:** "None is built on main" (F1).