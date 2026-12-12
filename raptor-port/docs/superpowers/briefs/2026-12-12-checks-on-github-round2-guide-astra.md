# Astra (GPT-6.3 Astra, high) — blind read of the guide change of [CHECKS-ON-GITHUB] fix round 2 — chat 370, 12 Dec 26

Read the exported copy of commit 2b6e77f37 (this job's handoff block and reports taken out), blind to the fresh Opus read; brief: the copy's READ-GUIDE-BRIEF.md (kept beside this as `2026-12-12-checks-on-github-round2-guide-brief.md`). Run: `codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s read-only`. Saved word for word from its `-o` file. All four findings checked by the host against the code and taken (with the fresh Opus read's, in one round).

---

Read-only review of the exported copy at `2b6e77f37`.

### 1. Walk scripts §9 — Three findings

**1. What counts as a catch**

Exact words: “a failed assertion in a test that passed unbroken.”

`raptor-port/scripts/ci/breaks-plan.mjs` checks whether Vitest reports a failed test whose name passed unbroken. It does not establish that an assertion failed. An exception during setup can qualify. The distinction matters because the bug-check order §8.4 still requires failure at the intended assertion.

**Corrected wording:** “a test reported as failed, other than by timeout, whose name passed unbroken. Check that it failed at the assertion that matters.”

**2. A timeout does not always make the result ERROR**

Exact words: “A timeout, a file that did not load or ran no test, or guards already failing unbroken is ERROR, never CAUGHT”.

`raptor-port/scripts/ci/breaks-plan.mjs` rejects a run that times out and a run whose only failures are timeouts. A qualifying failure alongside an individual test timeout still earns CAUGHT. `breaks-plan.test.mjs` explicitly tests this case.

**Corrected wording:** “A run that times out, failures caused only by timeouts, a test file that did not load or ran no test, or guards already failing unbroken mean ERROR.”

**3. The summary cannot always show every break**

Exact words: “one table, every break's result and machine”.

`raptor-port/scripts/ci/breaks-plan.mjs` builds the table from returned results. If a machine sends nothing, its breaks have no rows. The missing report appears separately under “What is wrong”. A reader relying on the table alone could overlook incomplete evidence.

**Corrected wording:** “one table of returned results by break and machine. Read ‘What is wrong’ for missing results or failed machines.”

The start command, machine limit, download instructions, skipped-break handling and red exit are accurate. The existing safeguards remain intact.

### 2. Bug-check order §8.4 — PASS

The clause correctly permits unit lists to run across GitHub’s machines and directs readers to the start and summary instructions. It preserves the existing proof requirements, browser distinction and checks for misleading results. No unnecessary bulk.

### 3. Shipping steps §The checks — One finding

**4. Both checks share one step**

Exact words: “as steps of its Tracker job”.

`.github/workflows/deploy.yml` runs both through one step named “Adapted probes and speed check”. `raptor-port/scripts/ci/probes-gate.mjs` returns one combined result. A reader looking for separate steps would not find them.

**Corrected wording:** “GitHub’s Tracker job runs the six adapted browser probes and the speed check together in one step (`scripts/ci/probes-gate.mjs`). Either failing turns that job red.”

The manual-start distinction and the instruction to keep walks on his PC agree with D3500, D1797 and D3970. No safeguard was dropped.

**Read:** The three changed passages and surrounding sections, the named runners and workflows, the relevant verdict tests, the shipping rules and the full cited rulings. No files changed or tests run.

Rulings: none this session.