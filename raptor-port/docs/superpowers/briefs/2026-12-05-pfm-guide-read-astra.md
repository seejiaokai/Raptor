GPT-6 Astra — I read an exported copy of commit 2a45a0a4b.

**Six findings. Changes are needed before this guide change is approved.** I used the supplied patch, read the relevant rulings and guides, and checked the backlog. I read no handoff blocks or other reports and changed no files.

1. **The completion rule allows reporting success before the GitHub link updates.**

   [.claude/rules/decisions/how-we-work.md:83](/D:/rr/293-gastra/.claude/rules/decisions/how-we-work.md:83) says: “done meanwhile once `main`’s run is green”.

   The shipping rule and steps require the GitHub link to show the merge. Passing checks alone does not establish that; publication or the cached page may still be behind.

   Replace that phrase with:

   > done meanwhile once `main`’s run is green and the main GitHub link serves a build containing the merge (the agent’s reading)

2. **The deploy notes still instruct the owner to use the superseded Vercel recovery procedure.**

   [raptor-port/docs/gates-and-deploy.md:731](/D:/rr/293-gastra/raptor-port/docs/gates-and-deploy.md:731) says “A merge the limit refused is not retried”, then describes an empty commit on another branch and says “he presses Promote to Production”.

   D3355 stops those branch builds; D3356 requires background catch-up. The backlog acknowledges this stale procedure, but postponing its rewrite leaves an active instruction that contradicts the new guide.

   Preserve the old bullet as history, prefixed with these exact words:

   > **Historical recovery procedure — superseded by D3355 and D3356; do not follow it.** Vercel builds `main` only. After a daily-limit refusal, follow the shipping steps: confirm the merge on the main GitHub link and report that Vercel is behind. Background catch-up is filed as [VERCEL-CATCH-UP]; until built, the next successful `main` build catches Vercel up. No spare branch build or Promote is asked of him.

   In the preceding bullet, replace “A merge is live only when the Production deployment for its own commit is Ready: check it, never assume.” with:

   > Check whether Vercel’s Production deployment contains the merge; the shipping steps define completion, including the daily-limit exception.

3. **A notes-only push is confused with a notes-only pull request.**

   [raptor-port/docs/shipping-steps.md:12](/D:/rr/293-gastra/raptor-port/docs/shipping-steps.md:12) says “a notes-only push takes it down”.

   The deploy notes instead say the preview is removed when the pull request’s entire change becomes notes only. Adding closing records to an app-changing pull request does not make that whole change notes only. The current wording wrongly tells the next agent that this routine push removes the preview.

   Replace the first two sentences of that bullet with:

   > Push a branch freely; ask before `main`. A branch push changes nothing official. Once its pull request is open, a push rebuilds that pull request’s GitHub preview while the pull request’s whole change includes app changes; the preview is taken down if the whole change becomes notes only.

4. **Cross-preview data deletion is presented as part of the owner’s ruling.**

   [raptor-port/docs/gates-and-deploy.md:252](/D:/rr/293-gastra/raptor-port/docs/gates-and-deploy.md:252) says a preview “removes the saved data of previews GitHub answers ‘not found’ for”.

   D3356 expressly says a preview never reads or changes another preview’s saved data. The new paragraph introduces an exception without identifying it as an agent-added choice. This finding concerns what the guide authorizes; I have not reviewed the cleanup code.

   Replace the saved-data sentence with:

   > Each preview keeps its own saved data in the browser and never reads or changes the main link’s saved data or another preview’s (D3356). The described cleanup of other previews’ saved data is an agent-added exception that conflicts with this rule; it is not an approved part of D3356.

   The separate code read must resolve that discrepancy; changing the guide alone does not settle it.

5. **The project guide still implies that Vercel protects access to the app.**

   [raptor-port/CLAUDE.md:86](/D:/rr/293-gastra/raptor-port/CLAUDE.md:86) says “the lock is Vercel’s, D59”. Its linked full wording also says the app sits behind Vercel’s sign-in.

   The new shipping steps explicitly make the GitHub links public. The old security explanation now suggests protection those links do not have.

   Replace the short-form clause with:

   > the app’s sign-in is not security, and the GitHub links are public (D3356), so nothing sensitive goes in the demo data

   In [raptor-port/docs/guide-full.md:465](/D:/rr/293-gastra/raptor-port/docs/guide-full.md:465), replace the passage beginning “And never present the prototype auth as security” through the paragraph’s end with:

   > Never present the prototype sign-in as security. The GitHub links are public (D3356); Vercel’s sign-in protects only its own site. Until the database, accounts live in one browser and the app’s sign-in only stands for Microsoft’s. Anything genuinely sensitive stays out of the demo data.

6. **The spending restriction loses its explicit attribution as a reading.**

   [.claude/rules/decisions/how-we-work.md:82](/D:/rr/293-gastra/.claude/rules/decisions/how-we-work.md:82) says “he spends nothing on it beyond the plan he has”.

   D3356 explicitly labels carrying that restriction onto the free plan as the agent’s reading. The changed page presents it directly as his rule.

   Replace that clause with:

   > he spends nothing on it beyond the plan he has (the agent’s reading)

The explicit “merge live” gate, merge lock, waiting for `main`’s checks, prohibition on pushing during checks, served-build check before sending a link, and prohibition on hand-pushing `gh-pages` remain stated. I found no separate actionable bulk issue.

Checks: document review only; no tests or app walk run.  
Rulings: none this session.