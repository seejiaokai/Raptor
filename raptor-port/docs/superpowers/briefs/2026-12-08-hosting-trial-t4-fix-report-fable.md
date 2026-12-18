Model: Fable 5.2 (claude-fable-5-2) — the fresh builder of the T4 fix. Branch `claude/m365-hosting-trial-264`, on top of 660a6e213. Nothing committed, pushed or stashed; `pa`, `codex`, installs and the network were not run (the tests fake all four).

# T4 fix — builder's report (hosting trial, the publishing script)

Status: READY FOR INDEPENDENT REVIEW

## Files changed (these three only)

- `raptor-port/scripts/pa-publish-lib.mjs` — the checks, rewritten to the twelve points; head comment restated.
- `raptor-port/scripts/pa-publish.mjs` — the script: `main` is now async; new order of a send; head comment restated.
- `raptor-port/scripts/pa-publish.test.mjs` — 55 tests (22 before). Each test's name ends with the fix it holds, e.g. "(fix 3)".

`.claude/skill-observations/log.md` shows as changed in the working folder; that is not mine (I did not open or write it).

## How the fail-then-pass evidence was taken

I wrote the lib first by mistake, before the tests. To still get an honest "fails first", I took the two script files as committed (660a6e213, read out of git into the scratch folder, nothing changed in the project), put the NEW test file beside them and ran it: **44 fail, 11 pass**. The same test file against the new code: **55 pass, 0 fail**. The fake tool answers plain values, so the old (not async) `main` ran for real against the new tests; most failures are true assertion failures, and those for functions that did not exist yet (`checkAuthWords`, `checkDiscovery`, `mask`, `buildEnv`, `pickTool`, `runCommand`…) fail as "not a function".

Then, on a copy, I removed 37 safeguards one at a time and re-ran the tests: **all 37 were caught** (list at the end).

Evidence files (scratch): `…/scratchpad/fixer/red.txt` (old code, new tests), `…/fixer/green.txt`, `…/fixer/mut.txt`, `…/fixer/mutate.mjs`.

## Per point

1. **The account check, shape-free** — `checkAuth` rewritten, `checkAuthWords` new (lib).
   - a. A notice line before the JSON is read past (from the first `{` or `[`, once); a line after it still refuses. Test "a notice line before the JSON…" (fix 1a): red → green.
   - b. E-mail-shaped text is swept from keys as well as values. Test "a second account named only by a KEY" (fix 1b): red → green.
   - c. Every id in keys and values, bare or inside a longer text, must be the tenant's or the admin's own; message "the answer names an account or tenant the private file does not — nothing sent". Test "an id that is not the test tenant's or the test admin's, wherever it sits" (fix 1c) — nested tenant, `tid`, `realm`, `homeAccountId`, `authority`, `issuer`, `Default-<id>`, an id in a key, an id of Microsoft's own: red → green.
   - d. A `false` (or the text "false") under an active / current / selected / default / signed-in key refuses. Test (fix 1d): red → green.
   - e. Any list of more than one entry; any object under an account / user / identity key path with more than one object in it. Test (fix 1e, fix 12) uses cases only this rule refuses: red → green.
   - f. `pa auth status` in words is asked too; both must pass. Tests "the account in words…" (fix 1f) and "every step: the wrong account, in either answer" : red → green.
2. **The private file must not vouch for itself** — `parsePrivate` requires `.onmicrosoft.com` (and a plain domain, since it goes into an address), refuses a name given twice, reports a bad line by number only; `checkDiscovery`, `discoveryUrl`, `signinDomain` new; `deps.discover(domain)` injected, the real one `fetch` with a 20-second limit. Tests: three private-file tests (fix 2), "discovery: …" and "every step: Microsoft's discovery names another tenant, or does not answer → STOPPED… the tool not even asked": all red → green.
3. **The build folder** — `childEnv` sets `PA_CLI_APP_BUILD_PATH`; `checkConfig` requires a build-path value and that every one is `dist-powerapps`; after the build every file of `dist-powerapps/` is searched for the five private values (and `index.html` must be there); the build runs with `buildEnv` (private names and `VITE_` names removed). Tests "the build folder…", "the tool's settings…", "the build's settings…", "the build search…", "push: the build runs without…", "push: a private value raw in the fresh build…" (fix 3): red → green.
4. **The environment, path-aware** — `walk` yields the key path. Test "the environment is read by its whole key path" (fix 4): red → green.
5. **The header** — `show…header` must be true / "true"; `hide…header` must be false / "false" or absent. Test (fix 5, fix 12), including the texts "false" and "False", `0`, `null`, `hideHeader: true`: red → green.
6. **A clean tree; git read on every path** — before a send git must list nothing ("commit first: only committed work is published"); after every send — worked, failed, timed out — it is read again and any line is FAILED, paths named, "do not commit them"; after `init` the new ignored files under `raptor-port/` are listed, names only. Tests "git: work not committed…", "git: unreadable before / after", "git: a send that leaves a file…" (every step), "git: a send that FAILS is still checked…", "init: the ignored files…" (fix 6): red → green.
7. **The account checked again after every send; the order** — clean tree → config → (push: build search) → discovery → account (JSON, then words) → the send → account again (both) → git. The send's words are built inside the send from the fresh read. Tests: the three "all well: the whole order" tests assert the full sequence of events exactly; "the account is asked again after every send…"; "the private file is read afresh…" (fix 7): red → green.
8. **A time limit that stops the tool itself** — `runCommand` (exported) uses `spawn`, standard input closed; on the limit `killTree` runs `taskkill /pid … /T /F` (Windows) or signals the detached group; the result carries `timedOut`; the script says "the tool was stopped after N minutes — it may have sent part; check before running again" and still runs the after-send checks. Tests "a send stopped at its time limit…" and "the real run: at its time limit the program ITSELF is stopped…" (a real child process that would write a marker file 1.5 s later; the marker must never appear) (fix 8): red → green. (On the old code the second fails for want of the function; the reader's own `orphan.mjs` had already shown the old behaviour. With `killTree` switched off the test goes red — mutation "kill tree off".)
9. **Which `pa` runs** — `where pa` / `command -v pa` once, from `raptor-port/`; any answer inside the project (links resolved) refuses; `pickTool` picks the program, refuses a bare name and a path holding `" % ! ^ & | < >`; the full quoted path is run every time; path and version printed "(to be recorded)"; no comparison, and the head says so. Tests: three "which pa…" tests (fix 9): red → green.
10. **The entry point; loud lines** — `main` runs when the two real paths are equal; every run ends `DONE — …`, `STOPPED — …` or `FAILED — …`; an unexpected error inside `main` also ends loudly (STOPPED before a send, FAILED once one has started). Tests "started through a linked folder…" (a real junction to a copy of the two files, no private file → `STOPPED`, exit 1; on the old code: no output, exit 0) and "every run ends with one loud line…" (fix 10): red → green.
11. **What is printed** — everything `say` prints passes through `mask`; the tool's error words are masked before they are cut to length; push's closing line says the address goes to him in the chat only, never into a record, a commit or a document. Tests "the mask…" and "nothing private is printed…" (fix 11): red → green.
12. **Tests that hold their names** — "in any shape the tool may answer" renamed to "in each made-up shape tried here"; the order of init, push, share and check asserted in full; every question to the tool asserted to run with the cleaned settings; the private file read afresh; push's config check after the build (a build that rewrites the config → nothing sent); the more-than-one rule on cases only it refuses; the git failure's words and the failed-send path; the header as the text "false"; the discovery refusal. The made-up domain is `contoso.onmicrosoft.com`.

## Chosen differently, or not done — and why

- **Probe cases that do not fit the spec, so not brought in:** "one account, two tokens listed → passes" (astra-seat G, fable F11) — the spec's 1e refuses any list of more than one entry, so it is asserted as REFUSED, on purpose, until the first real answer is pinned. "the send is pinned by `PA_CLI_ACCOUNT`" (astra-seat L) — the spec says not to rely on it. "`AZURE_*` settings removed" (astra-seat N) — not in the spec; left.
- **Not in the spec, left out, worth the reader's eye:** an answer such as `{ accounts: [], hint: "…--account <admin>" }` with no `signedIn: false` still passes the JSON check; the words check (1f) refuses it, so a send is stopped — but only by that second answer.
- **Stricter than the spec's letter, all failing closed:** the text "false" counts as false in 1d; `_`, `-` and spaces are ignored in a state key (`logged_in`); any `*` anywhere in the words answer refuses; the words answer must hold the sign-in name exactly once; a build-path key also matches `build: { path }`; the discovery `issuer` must start with Microsoft's sign-in address.
- **Added because the spec's order needed it:** push checks the clean tree and the config once BEFORE the build as well (so a refusal costs no build), then again inside the send; `check` runs the clean-tree and discovery checks too, so it predicts what a send would do.
- **The masked address:** because point 11 masks every line of the tool, the address printed after a push shows `<test environment>` in place of the id. The closing line says so. He fills that part in from his private file, or opens the app from the maker site.
- **The version line prints the tool's full path**, as point 9 asks. That path holds his Windows user name — console only, but one for the host to keep out of records.
- **The clean-tree rule bites at once:** these three files must be committed before any `check`, `init`, `push` or `share` will run.
- **Expected at his first real run (by design, not a fault):** the checks fail closed on shapes nobody has seen. An id of Microsoft's own in the status answer, a two-entry list, a config whose build folder has another key name, or a words answer worded differently will refuse; each is then pinned by a test with made-up values.
- **Not run on Linux:** the junction test and the real time-limit test passed on this PC (Windows). GitHub's run is Linux — there the link is a plain symlink and the kill is by process group; written for both, seen on one.
- Not touched: `HANDOFF.md`, the rulings, `.claude/`, git, `file-map.md`, the example file, `private-files.test.ts`. If `docs/file-map.md` describes these files, its line may want the host's update.

## Checks

| Command | From | Result |
|---|---|---|
| `node --test raptor-port/scripts/pa-publish.test.mjs` | the working folder | PASS — 55 of 55 |
| `npx vitest run src/powerapps/private-files.test.ts` | `raptor-port/` | PASS — 3 of 3 |
| `npm run lint:changed` | `raptor-port/` | PASS — "no new finding" |
| full test suite, any build | — | NOT RUN (as instructed) |

## The 37 safeguards removed one at a time — every one turned a test red

keys not swept · more-than-one rule off · id sweep off · false-state rule off · notice line not read past · onmicrosoft rule off · name-twice rule off · environment by nearest key only · build folder not required · build folder not checked · hide-header rule off · header text "false" accepted · tool's build-path setting unset · words: star rule off · discovery: another tenant accepted · account check after the send off · push's config re-check off · build search off · share's config check off · build with inherited settings · discovery skipped · words answer skipped · entry point as before · kill-tree off · mask off · clean tree in the send off · clean tree before the build off · git after the send off · tool run with inherited settings · inside-the-project check off · bare `pa` · send's words from the first read · private file not re-read · ignored listing off · timed-out read as a plain failure · `check` without discovery · init's file not checked after.

Open items: none blocking. Readings: none met — every choice above is technical; nothing here reads his words anew.
