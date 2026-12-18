Blind Fable read of f5ac617ea — [WALK-PICS-TO-D]

**Blindness, stated first.** Two slips, both by a search that printed more than I meant: I saw the plan's table "The reads of 7 Dec 26" (the talon plan's findings, one cell naming a walk-change point: copy cited drawings to `kept/`), and the one "Reads, 7 Dec 26" sentence of the backlog item (a summary of what the fix round changed). I opened no report, brief or `HANDOFF.md`. Findings below were worked from the diff and my own runs; weigh 1–7 knowing that.

**Proof.** "Proven" = run in throwaway repos built by the self-test's own `makeRepo` (private copy in my scratchpad, `...\scratchpad\fable-read\`). Fixes 1 and 4 were applied to a private copy of `docsize.mjs`; the project's 11 walk-picture cases still hold on it. The full self-test on the fixed copy had not finished when I closed — not claimed. Nothing in the repo was changed.

---

**1. should-fix (the largest) — `docsize.mjs` `walkPictures()`: a branch that has not brought `main` in keeps saving walks, and GitHub's run passes it.** PROVEN.
Failure: rule on `main` 7 Dec; a branch cut earlier walks on 9 Dec the old way (its own guides still say commit, its `.gitignore` has no rule, plain `git add -A`); GitHub's merge-with-main run: check PASSES, the picture is in the merged tree. This is exactly what talon step 0.4 fears, and it survives the talon switch (old branches keep their old `.gitignore`).
Cause: `if (!ruled(c)) continue` — "ruled" is read only from the commit's own `.gitignore`.
Fix (proven: the case then FAILS; older-branch-before-the-rule cases still pass) — replace the `ruled`/loop head with:
```js
const ruled = c => ignoresWalkPics(tryGit('show', `${c}:.gitignore`))
/* when the rule reached the base's own line: a commit made after that is under the rule whatever its own .gitignore says */
const since = ruled(BASE) ? Number(splitLines(tryGit('log', '--first-parent', '-m', '--format=%ct', `-S${WALK_RULE}`, BASE, '--', '.gitignore') || '').filter(Boolean).pop() ?? Infinity) : Infinity
for (const line of splitLines(need('rev-list', '--full-history', '--timestamp', head, `^${BASE}`, '--', WALK_DIR)).filter(Boolean)) {
  const [when, c] = line.split(' ')
  if (!ruled(c) && Number(when) <= since) continue
```
Consequence to handle with it: the multi-squadron batch (pull request 826) and its section chats must bring `main` in before their next walk after this goes live, or that walk fails and must be re-made. Add to `walk-scripts.md` §5's last sentence: "Every open branch brings `main` in before its next walk once this is live; the chat that merges it tells the open chats." If the code fix is not wanted, that sentence plus the message is the minimum.

**2. should-fix — `.claude/skills/overnight/SKILL.md` (not edited), the helper's brief line:** "raw captures and dumps kept outside the checkout (the commit holds a short summary and the pictures, …)". Read from the text.
Failure: an overnight helper is briefed that its commit holds the pictures — against D3374; with the check it is then stopped after committing.
Fix: "(the commit holds a short summary and, of a walk's pictures, only the few that decided something, copied to `raptor-port/docs/handpass/kept/<date>-<job>/` — the rest stay in the chat's folder on D, his D3374; …".

**3. should-fix — `bug-check-order.md` §9, "The owner checks five things", item 2 (not edited):** "Open the pictures. Can he see the everything-day…". Read from the text.
Failure: the sheet now links only the pictures that decided something (a fault, a fix's proof, what he approved); the everything-day pictures are on D, gone two weeks after merge, and not reachable from his phone. His own check 2 can no longer be done from the sheet — a safeguard quietly dropped.
Fix: either (a) item 2 reads "Open the kept pictures the sheet links, and the sheet's line naming the walk's folder on D and its picture count; one kept picture shows the everything-day", and §9's first paragraph adds "one picture of the everything-day is kept with them (the agent's reading — put to him)"; or (b) put to him as a question. Not the builder's to settle silently.

**4. should-fix — `docsize.mjs`: blocks moving or restoring OLD pictures that carry no new bytes.** PROVEN (as built: FAILS; with the fix: PASSES, and a re-drawn old picture still FAILS).
Failure: after the rule, `git mv` of an old walk folder, or reverting a commit that deleted old pictures by mistake, fails "walk picture(s) saved into the project", and the message tells the chat to rewrite history.
Cause: `--no-renames --diff-filter=AMT` counts a path, not bytes.
Fix: before `try {` add
```js
let baseBlobs = null
const atBase = id => BASE ? (baseBlobs ??= new Set(splitLines(need('ls-tree', '-r', '--format=%(objectname)', BASE, '--', WALK_DIR)))).has(id) : false
```
and in the two loops: `if (!bad.has(p) && !atBase(need('rev-parse', `${c}:${p}`).trim()))` and `… !atBase(need('rev-parse', `:${p}`).trim())`.

**5. should-fix — `raptor-port/e2e/leavewar.spec.ts`, test "D1444 on a phone deciding a month's only request…" (not edited):** two `page.screenshot({ path: 'docs/img/handpass/2026-10-27-lw-m4/d1444/f1-decided-*.png' })`. Read from the code; both files are tracked.
Failure: every local run of the Leave War browser tests re-draws two tracked old pictures; `git add -A` stages them and the check fails — after a commit, with the costly cure. §5 names "a test … that writes there" but leaves the trap standing for every chat.
Fix: `async ({ page }, testInfo) =>` and `path: testInfo.outputPath('f1-decided-pressed.png')` / `…('f1-decided-settled.png')`; or file it as a job and name the test in §5.

**6. note — the check goes silent if its marker line is tidied away.** Failure PROVEN (line 1 removed as a duplicate of the any-case line; a forced-in picture then PASSES). Fix read from code, not run — first line inside `try`:
```js
if (BASE && ignoresWalkPics(tryGit('show', `${BASE}:.gitignore`)) && !ignoresWalkPics(tryGit('show', ':.gitignore') ?? tryGit('show', 'HEAD:.gitignore')))
  return ['the walk-pictures line left .gitignore — put back exactly: ' + WALK_RULE]
```

**7. note — `walk-scripts.md` §10, the drawing check's `--out docs/img/handpass/<date>-<screen>/drawcheck/<run>`.** Every run "after every change" now lands in a folder saved for good; and any walk written under a folder named `drawcheck` passes with a plain add (PROVEN, five pictures). D3374 names approved drawings and the few deciding pictures, not every run's output. Today's size is small (198 files in 14 folders), so a note. Fix text: "…the records (`drawcheck-records`) and the run whose report goes to him are saved under `<date>-<screen>/drawcheck/<run>`; in-between runs take `--out` on D."

**8. note — endings neither `.gitignore` nor the check names** (`.zip` Playwright traces, `.pdf` print pictures, `.bmp`, `.avif`) pass with a plain add: PROVEN. Measured in the project today: 4 zips 3.9 MB, 66 PDFs under 3 MB — no bulk now. No fix needed unless traces become a habit; then add `zip` to both lists and the talon rule together.

**9. note — `walk-scripts.md` §5 gives "what he approved" two homes:** `kept/<date>-<job>/` ("a fault, a fix's proof, what he approved") and "any picture of the built app put to him to approve goes under `docs/mock/`". Fix: in the kept list say "what he approved on the built app after the walk"; or drop "what he approved" from kept and leave it to `docs/mock/`.

---

**By question**
1. Says what D3374 means: findings 3, 7, 9. Otherwise no findings — two weeks past merge live, the sweep, proof of a walk, the phone tap and D2290's narrowing are each stated as ruled.
2. Contradictions elsewhere: findings 2, 3, 5. Skills, agents, rule files, `handpass/README.md`, the checklist and the codex guide: no other passage tells a walker to save pictures into the project. Some 400 old walk scripts still default into old walk folders — covered by §5's old-folder sentence; data of old walks, not a finding.
3. Safeguards and bulk: finding 3 (his sixty-second check), 7 (bulk). The lean-copy commit guard, the phone-tap picture and the drawing check's records: no findings.
4. The check: fails wrongly — 4 (and 5's trap); passes wrongly — 1, 6, 7, 8. Pull request 826 as it stands, its merge run, upper-case endings, a local run with no `origin/main`, a branch bringing `main` in by merge: no findings (read from code and the project's own cases; output buffer is 64 MB, enough for the batch's lists).
5. Pictures to keep landing where talon drops or `.gitignore` hides: no new finding from this change — `kept/` and `docs/mock/` are outside the filter, and the drawing check's default and record folders are exempt in all three places alike.