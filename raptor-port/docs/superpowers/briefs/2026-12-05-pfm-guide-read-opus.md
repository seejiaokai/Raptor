Opus 5.5 (claude-opus-5-5), a fresh, blind reader. I read commit 2a45a0a4b, the exported copy at D:/rr/293-gopus, against GUIDE-CHANGES.patch.

**Verdict:** most of the change says what D3353, D3355 and D3356 mean. These are kept: the "merge live" gate, the merge lock, waiting for `main`'s run, never pushing while checks run, and never pushing `gh-pages` by hand. I found one contradiction between two changed lines, one safeguard that is weaker than before, one wrong pointer, one reading not marked as a reading, and several lines elsewhere that the change has made stale. Each finding gives the file, its words, what is wrong, and the replacement words.

## Q1: does each change say what his rulings mean?

**1a. `.claude/rules/decisions/how-we-work.md`, the Vercel plan line:** "Vercel is on the free plan now, its Pro month over; he spends nothing on it beyond the plan he has [D1794, D3356]"
- "its Pro month over" is a reason he never gave. His words were "It's free".
- D3356's full row marks "he still spends nothing on Vercel beyond the plan he has" as **the agent's reading**. This line states it as his rule.
- Replace with: "Vercel is on the free plan now [D3356]; he spends nothing on it beyond that plan (the agent's reading) [D1794, D3356]; a notes-only push is to skip its build, [VERCEL-SKIP-NOTES] [D2032]."

**1b. The catch-up duty reads as something that can be done today, in three files.** The wording is "brought up to date once its limit allows":
- `shipping.md`, the "Done" bullet;
- `shipping-steps.md`, the "Done" chain;
- `gates-and-deploy.md`, the free-plan bullet.

D3356 says that **how** the chat does this is open. The backlog item [VERCEL-CATCH-UP] says the chat has no Vercel sign-in and needs a one-time step from him first. Read as written, a chat may improvise a way to do it. The one way the deploy notes already rule out is pushing to `main` to nudge Vercel.
- In `shipping.md`, replace "the report saying Vercel is behind, brought up to date once its limit allows, no Promote asked of him" with: "the report saying Vercel is behind; the chat brings it up to date once its limit allows, by the way [VERCEL-CATCH-UP] sets — open until built, nothing pushed to `main` for it meanwhile — no Promote asked of him".
- Make the same change in the steps file's "Done" chain and the deploy notes' free-plan bullet.

## Q2: contradictions, and lines the change made stale

**2a. A contradiction between two changed lines (the main one).**
- `how-we-work.md`, previews line: "done meanwhile once `main`'s run is green (the agent's reading)".
- `shipping.md` and `shipping-steps.md`: "done once the GitHub link shows the merge (the agent's reading)".

These are two different moments of "done". The GitHub link is rebuilt only after `main`'s run, so it comes later.
- In `how-we-work.md`, replace with: "done meanwhile once the GitHub link shows the merge (the agent's reading)".
- On that same line, add [VERCEL-CATCH-UP] beside "[PAGES-FOLLOWS-MAIN], [VERCEL-NOT-CHASED]". The other two files cite it, and [VERCEL-NOT-CHASED]'s name alone now reads against "brought up to date".

**2b. A wrong pointer in `how-we-work.md`, the public-repo line:** "Vercel the live app beside it (the line below)". The line directly below is the SWiFT kit line. The previews line is three lines further down.
- Replace "(the line below)" with "(the line on links below)".

**2c. `.claude/rules/shipping.md`, unchanged:** "Vercel is his surface, never your drive target … the preview is not a gate".
- Vercel is no longer the surface he looks at; the GitHub links are.
- "the preview" is now ambiguous: the local preview, or the GitHub preview link.
- The steps file was rewritten ("Vercel is never your drive target … the GitHub links are public, so you can open them too"); the short form was not.
- Replace with: "Vercel is never your drive target: it sits behind his sign-in. Your surface is the local build and preview, the same bundle; the GitHub links are public, so you may open them too. The preview link is not a gate — correctness rides the gates."

**2d. `raptor-port/docs/shipping-steps.md`, "Push" bullet:** "(a notes-only push takes it down)". This is wrong.
- The workflow compares GitHub's trial merge with `main`, so it judges the whole pull request's change, not the last push.
- `gates-and-deploy.md` says this correctly: "its change becomes notes only".
- The closing records are pushed just before his look, so a chat reading the steps would expect the link to vanish at the moment it is about to send it.
- Replace with: "(a pull request whose whole change is notes only has none)".

**2e. `raptor-port/CLAUDE.md`, Security line, unchanged:** "the sign-in is not security (the lock is Vercel's, D59), so nothing sensitive goes in the demo data". The GitHub links are public web addresses with no lock at all. The conclusion still stands, but the stated fact is now false.
- Replace with: "the sign-in is not security (the GitHub links are public, D3356; only the Vercel app sits behind his sign-in), so nothing sensitive goes in the demo data".

**2f. `raptor-port/docs/gates-and-deploy.md` §Vercel's daily build limit, unchanged:**
- "A merge is live only when the Production deployment for its own commit is Ready: check it, never assume."
- The next bullet's recovery: an empty commit on a spare branch, then "he presses Promote to Production".

With Vercel building `main` only, a spare branch builds nothing, and D3356 says no Promote is asked of him. The backlog files this as left for [VERCEL-CATCH-UP], but it is a live instruction a chat could follow today. Prefix the first sentence and the recovery bullet with:
- "SUPERSEDED 5 Dec 26 (D3355, D3356): Vercel builds `main` only, so a spare branch builds nothing, and no Promote is asked of him; a refused live build is done once the GitHub link shows the merge and brought up to date by [VERCEL-CATCH-UP]."

**2g. The same file, "Vercel can miss a merge", unchanged.** It sends him to find "the row that shows THAT branch and THAT commit … Promote to Production". Branch builds no longer exist, so steps (1) and (2) cannot be done; only (3), "Create Deployment from `main`", still can.
- Add at its head: "Since D3355 no branch has a Vercel build: only step (3) applies, and under D3356 that too waits for [VERCEL-CATCH-UP]."

**2h. The same file, notes-only skip bullet:** "the branch's preview link keeps serving the last build". There are no Vercel branch previews now.
- Replace with: "`main`'s live app keeps serving the last build, which holds the same app".

**2i. Stale lines outside the listed files:**
- `.claude/skills/session-handoff/SKILL.md`, line 29: "hand him the Vercel preview link". This should be "hand him the job's GitHub preview link". A skill change needs his word and its own read, so file it rather than editing it here.
- `raptor-port/docs/performance.md`, line 339: "verified on the owner's iPhone against the Vercel preview". Replace with "against the job's GitHub preview link".
- `raptor-port/CLAUDE.md`, line 126: "overtaken by D59 (Pages gone) … D143 ('done' = live on Vercel)". This now misdescribes today. Append: "(GitHub Pages back since D3356: `docs/gates-and-deploy.md`, 'The GitHub links')".
- For the code read, not this one: the header comment of `.github/workflows/deploy.yml` still says "the live app is Vercel's, which builds every push by itself".

## Q3: safeguards

**3a. Checking that the link serves the pushed build is weaker than before.** The old steps waited for "its Vercel preview is Ready" for the branch's head commit. The new steps check the link's bundle "equal to the summary's", but never say the summary must name the **pushed** commit.
- A pull request that clashes with `main` gets no new run at all, because GitHub runs nothing for it. Its link keeps serving an older push. A chat comparing the link against the last summary would see them match and send an old build.
- In "Where the link is", replace "Before sending it, check the link serves that bundle" with: "Before sending it, check the run's summary names the pushed head commit — a pull request that clashes with `main` gets no new run, so bring `main` in and push first — then that the link serves that bundle".
- Add one trap line to the deploy notes' "GitHub links" bullet: "a pull request that clashes with `main` gets no new preview; its link keeps the last good push".

**3b. Everything else is kept.** The "merge live" gate, the merge lock and the level check, waiting for `main`'s run (now before the GitHub link is rebuilt), never pushing while checks run, D2907's wait for READY when Vercel does build, and "a later build whose commit holds the merge counts" are all still there. "A chat never pushes `gh-pages` by hand" is now stated in the steps and the deploy notes.

## Q4: bulk

- **`shipping.md`:** "a Vercel link only when he asks" is said twice, in the loop bullet and in the phone-look bullet. Shorten the second to: "His look on his phone is on the GitHub links, a job's preview then the main link; Vercel sits behind his sign-in, never given to the agent (D143, D3356)."
- **`how-we-work.md`:** the public-repo line's new sentence repeats the previews line two lines below it. If D343 and D59 must stay cited, keep only "[D343, D59 — narrowed by D3356: the line on links below]"; otherwise the 2b fix is enough.
- **`gates-and-deploy.md`:** the new bullet's detail on how a preview clears other previews' saved data ("a few seconds after it starts, removes the saved data of previews GitHub answers 'not found' for") is already in `data-schema.md`. It can go from the deploy notes, leaving "each preview keeps its own saved data (`data-schema.md`)".

## What I did not do

- I opened `.github/workflows/pages.yml` and `deploy.yml` only to settle 2d and 3a (which change the workflow judges, what runs on a clash). I did not review the code.
- I did not open HANDOFF.md's blocks or any report file, and I changed no file.

Rulings: none this session.