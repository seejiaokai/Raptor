# Fresh, blind Opus read of the working-guide line (`.claude/skills/session-handoff/SKILL.md`, the Gates line) — chat 369, 12 Dec 26

Reader: a fresh Opus helper, blind to Astra's read; read the exported copy of commit c369246e6 (`D:\raptor-work\369\rc`), brief `READ-GUIDE-BRIEF.md` there. Saved word for word from its hand-back.

Blind read of the Gates line in `.claude/skills/session-handoff/SKILL.md` (lines 261-265 of the export at commit c369246e6). I read only the files the brief names, in `D:\raptor-work\369\rc`, and changed nothing.

**One recommended rewording.** It fixes the two small faults under Q1 and trims the bulk under Q4:

`` `npm run probes:adapted` · `npm run perf` — <the same> (in GitHub's run, D3500 — its step "Adapted probes and speed check"; a UI or validation change whose run did not reach that step green is Unfinished, not a footnote).``

---

**Q1. Does it say what D3500 meant, and is every fact true of the workflow? Two small findings.**

What D3500 meant is carried. The full row says the two checks that ran only on his PC move to GitHub's machines: "the two PC-only checks (the adapted browser probes, the speed check)". The new line says exactly that: they are in GitHub's run.

These facts check out in `.github/workflows/deploy.yml`:
- The job `tracker`, shown as "tracker (smoke)" (lines 671-672), has a step named exactly "Adapted probes and speed check" (line 750). It runs `node scripts/ci/probes-gate.mjs --port 4173`.
- The step runs with `if: ${{ !cancelled() }}`, so it runs even when the smoke fails.
- The job runs only when code changed (`needs.changes.outputs.code == 'true'`). A notes-only pull request skips it, but such a change is never a UI or validation change, so the line is still right.

- **Finding 1a: "its tracker job's step" will stop being true once the project is private.** After the handover to his IT side (D3904), the owner's runs go to the PC job, `pc`, shown as "all gates (your PC)" (lines 215-221). The tracker job's `if:` (674-679) then skips it. The same step name exists in the PC job (line 286, `--port 4274`). So a writer following "its tracker job's step" would find that job skipped. The error is on the safe side (the change gets marked Unfinished, nothing slips through), but it is still wrong. Naming only the step makes it true in both jobs, and is shorter.
- **Finding 1b: "since 12 Dec 26" may mislead, mildly.** The step only exists in runs of commits that contain this workflow change, and that reaches `main` only on his "merge live". If the merge lands after 12 Dec, the date is wrong. A reader could then take a run from that gap, on a branch without the step, as covering the checks. The guard clause softens this, because a run with no such step "did not reach that step green", so the change is still Unfinished. The date tells the reader nothing they can act on, and could be false, so drop it. D3500 already dates the change.
- **Replacement for both:** change "(in GitHub's run since 12 Dec 26, D3500 — its tracker job's step "Adapted probes and speed check"; …" to "(in GitHub's run, D3500 — its step "Adapted probes and speed check"; …".

**Q2. Does it contradict another guide or ruling? No.**
- `.claude/rules/shipping.md` §The checks, line 90-91: GitHub's run "is a job's full check; on his PC run only the tests of what you change and the build the walk drives". The new line fits this. The old line ("not in CI") did not.
- `raptor-port/CLAUDE.md` line 87: "all seven gates in CI, none PC-only (D3500)". This agrees.
- `raptor-port/docs/guide-full.md` §Future development and DevOps (lines 471-480): "the adapted probes and the speed check, now one step of the Tracker smoke's job, run whenever code changes (D3500)". This agrees.
- `raptor-port/docs/gates-and-deploy.md` lines 502-508: "GitHub runs the same command as a step of the `tracker (smoke)` job … a red probe or speed check is a red `tracker`, which fails a code change's verdict". This agrees.
- Outside this change, not a finding against it: `raptor-port/CLAUDE.md` §Build & verify, lines 111-114, still says UI-visible work "also needs" `probes:adapted` and `perf` "against that same preview" (run on his PC). That does not contradict the new line, since GitHub's run meets the need. But it does not say GitHub's run is enough. Whoever owns that page may want to align it.

**Q3. Does it drop a safeguard the old line held? No.**
- The writer must still report both checks. The template keeps "`npm run probes:adapted` · `npm run perf` — <the same>". "<the same>" points back to the PC clause: "each check run: the run that made it and its count … or red / not run; never a bare 'green'".
- A change shipped without the checks is still caught, and more is now caught. "A UI or validation change whose run did not reach that step green is Unfinished" covers all of these:
  - no run at all (no pull request, or a branch based on another branch, starts no checks — `shipping.md` line 91-92);
  - a run without the step (a branch from before this change);
  - a run where the step was red.
- The old line caught only "shipped without them". Since 12 Dec the speed check can also turn red (`gates-and-deploy.md` lines 497-501), so a green step is real evidence.
- "Whose run" is tied to the right run by the same line's opening, "GitHub's run on the last pushed commit" (line 261). A writer is unlikely to use an earlier commit's run.

**Q4. Does it add bulk? Yes, a little.** The bracket grew from about 16 words to about 30, and from one line to about two and a half. Two pieces are cuttable: "since 12 Dec 26" (possibly false, nothing to act on) and "tracker job's" (false once the project is private). The recommended wording at the top drops both and keeps the step's exact name, the ruling number and the Unfinished guard.
