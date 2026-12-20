# Chat 464 - fresh Opus blind read of the D4229 change (high)

Blind read of the D4229 change to `.claude/rules/record-decisions.md` (thinking: high). I only read files and changed nothing. I read the diff, the whole rule section in its new state, DECISIONS.md's head (including "What counts" and "A reading"), bug-check.md, how-we-work.md §Records, and the D4228 and D4229 full rows.

**1. Does it say what his note meant, no more and no less?** Mostly yes.
- The line "a one-off choice about the scope of a single job goes on its evidence sheet without a ruling number" matches the offer he said yes to.
  - "From now on" adds words but no meaning.
- The narrowing ("covers only an answer that decides how much of that job's own work or check to do… An answer that accepts a known fault… remains a ruling") goes beyond his words. It is marked "The agent's reading:", which is correct.
- Small gap: the reading marker opens one run-on paragraph. "Leave existing rulings unchanged" and the recording steps ("Record his exact words… on the job's evidence sheet… If the sheet does not yet exist, keep that line in the job's backlog item or HANDOFF.md") are also the agent's own additions, as the full row says ("The rest is the agent's reading"). In the rule file, a reader could take them as his words. They should sit clearly inside the reading.

**2. Does it contradict another rule?** Nothing contradicts it outright. One placement clash:
- The new text is indented under the "What does not:" bullet, which ends "they die with the task and belong nowhere". The very next line then says this kind of answer must be recorded at once on an evidence sheet. The two read against each other. It should be its own bullet.
- bug-check.md ("a skipped check he agreed to is a decision; a skipped check he never heard about…"): no clash. His words and what was left out are still recorded, and he still chose.
- how-we-work §Records and DECISIONS.md "What counts": no clash. DECISIONS.md's list never named answers to questions.
- DECISIONS.md "A reading" is about readings a person would see in the app, so it does not apply to this rule about how agents record.
- Side note: the evidence sheet is only laid down for WALK and FULL (checklist step 4). For a job that never gets a sheet, the line stays in the backlog item or the HANDOFF block. That block is removed once the work merges, so the backlog item is the only durable place left.

**3. Does it drop a safeguard?** Yes, one.
- DECISIONS.md and how-we-work §Records treat a one-off permission as a ruling that is marked SPENT and archived.
- The reading's list of exceptions does not name one-off permissions or one-off exceptions to a standing rule. "Changes who may do what" reads as the app's permissions. "Changes how agents work" reads as lasting changes.
- So an agent could now file answers like these as "how much of that job's own work or check to do", with no ruling number:
  - "skip Astra's read on this job"
  - "merge this one without the walk"
  - "Sonnet may build this fix"
- Those answers set aside his standing rulings for one job, which is exactly what the SPENT mechanism exists to track.
- The other exceptions it lists (accepted faults, behaviour, lasting effect) are well covered.

**4. Does it add bulk not needed where it sits?** A little. "From now on" can go. The fallback sentence (backlog item or HANDOFF) could be shorter. Otherwise each line earns its place in an always-loaded file.

**CHANGE NEEDED**, smallest change:
- In the exception list, after "changes how agents work", add "grants a one-off permission or sets aside a standing rule or ruling for this job".
- Move the new text out of the "What does not:" bullet into its own bullet, so the reading marker clearly covers everything after it.
- Optionally, drop "From now on".
