# The second redesign, amended: grouped and slow tests to GitHub ([SMALL-TESTS-TO-GITHUB], his D4851; Astra alone, by D4870's step 3)

31 Dec 26, chat 682. **ACCEPTED by the checking Opus, with nine conditions the build must meet** (`../briefs/2026-12-31-tests-to-github-checkers-list.md`, at its foot: they win where the words differ). It
replaces `2026-12-31-tests-to-github-redesign-2.md`. Its order: `D:/raptor-work/682/design/astra-2.brief.md`. The answer, whole, below; first the files.

Files it changes: `.claude/hooks/push-guard.mjs`, `raptor-port/scripts/pc-door.mjs`, `raptor-port/scripts/pc-record.mjs`, `raptor-port/scripts/pc-report.mjs`,
`raptor-port/scripts/ci/tests-send.mjs`, `raptor-port/scripts/ci/walk-send.mjs`, `raptor-port/scripts/gatelock.mjs`, `raptor-port/src/ui/msq-bell-oil-own-sqn-discard.test.tsx`,
`raptor-port/src/testing/unit-times.ts`.
Two of them come from the fix rounds before this design, three lines each: `walk-send.mjs` pushes by the one line of words that keeps this PC's tags at home (`toGitHub`), and
`gatelock.mjs` says in three of its messages that a slow test file goes to GitHub too.

# Amended design — [SMALL-TESTS-TO-GITHUB]

My first design wrongly refused ordinary readers' working files. The existing tests and the export recipe establish that those files must be allowed, individually named and left behind. The amendment below preserves that behaviour.

The common cause remains reliance on incomplete evidence. The guard guesses where a command runs, Git's grouped listing misses files, and the guard cannot reliably know which settings reach a child.

## 1. Who decides whether to send

### A. The shell guard decides only whether the run will be counted

**Decision:** `countsItself`, called by `lockVerdict` and shared with `booksItself` for unit runs.

`unitNeed` sends several complete names through the same booking check as partial names. Remove its `held('unit files', …)` branch and its reliance on `MOVES` for publication. Keep the full-suite rule.

Before allowing a potentially multiple-file run without a lock, require positive evidence of the project's booking setup. The effective working directory must be the project's `raptor-port`, with its normal configuration registering the booking setup and that setup present. Checking for the package's `pc` command alone is insufficient.

Apply this even with the PC free, before any early return. Preserve CI, custom-configuration and conflicting-hold protections.

Accept plain invocations and an unequivocal successful directory change followed by the invocation. Carry uncertainty across conditional branches, functions, pipelines, background commands and unrecognised launchers. An uncertain invocation gets instructions to run plainly from the intended project or use `exec`. The guard never prints a chosen-test send.

### B. Vitest decides which project and files were selected

**Decision:** new `unitTarget`, called by `pc-record.setup`. Pass its result through `askSlow`, `startHeavy`, `enterHold`, `startLightJob` and `turn` to `door` and `say.gaveUp`.

Use the actual resolved specifications, including Vitest's selected paths for changed and related runs. Require the configuration root to equal the Git root's project folder. Check the effective test directory, every project root, every resolved file and explicitly supplied outside paths.

Use native real paths, converting Git Bash drive notation on Windows first. Compare directory boundaries, respecting Windows drive spelling and Linux case. A checkout reached through a junction is legitimate. A file escaping that checkout is ineligible.

Only then derive relative test names. Remove suffix stripping from routing, raw-filter fallback as evidence, and the production `PC_DOOR_FROM` override. Inject test dependencies instead.

Missing or inconsistent evidence withholds publication. A single short outside file remains a light job. Several ineligible files use the existing exclusive booking with the recorded reason that GitHub cannot take that run.

`door` remains the sole routing decision. Timeout messages consume the same eligibility facts. Preserve the routing table, slow threshold, private-file exclusion, filters, four one-file words, genuine holds, cloud handling and send splitting. Never offer a send for a listing.

### C. Break children

**Decision:** `breakRun`, reading the actual child's environment at setup. `door` honours it for every chosen-test route, including holds and timeouts.

A nonempty mark keeps one file light and several files under their own exclusive booking, in either checkout kind. An empty or absent mark has no effect. Explain that the temporary broken version must run locally.

Delete the copy-only restriction. Keep the existing break scripts, restoration and dedicated GitHub break workflow. No new parent authorisation.

## 2. Exactly what a copy may contain

**Decision:** replace `place` with `copyPlace`, called only by `copySnapshot`. Give it the path, public-tree membership, disk state, ignore answers and index marks.

Keep the existing fresh public-ancestry check, genuine history, separate index and neutral commit. Verify the recorded host and exported commit against the request.

### Inventory

Walk the copy's filenames independently, without following links. Combine these with the public commit's names and Git's changed/deleted comparison against the separate index. Let Git perform its normal line-ending conversion. Avoid reading every file's contents through JavaScript.

Prune Git's administrative folder, the three existing picture trees and recognised output **directories** before descending, including linked dependency directories.

Recognised outputs at the existing root or project locations are `node_modules`, `.vite`, `dist`, `dist-<name>`, `test-results`, `results`, `playwright-report` and `probes/out`. Accept the two configured `.local/*.tsbuildinfo` outputs. A generated directory exemption cannot conceal a changed public input.

Remove both grouped ignored-file listings and the unrestricted `MADE` prefix match.

### Classification, in this order

1. **Unchanged public content:** retain the public version. Its absence from the copy's index or an ignore match alone means nothing.
2. **Protected inputs:** refuse changed, missing or new ignore and attribute files, workflows, hooks, protected documents, and project inputs outside eligible code. At both project and repository roots, reserve every `.env*`, `package.json` and `vercel.json` before considering notes. Match conservatively across Windows casing.
3. **Privacy:** refuse every differing path hidden by either Git, or marked assume-unchanged or skip-worktree in the copy's index. Include deletions. Refuse ambiguous casing and internal links.
4. **Code:** send eligible additions, edits and deletions under `src` and `scripts`. Refuse differences in scripts omitted by GitHub's sparse checkout, except its four explicitly restored files.
5. **Reader material:** leave behind and name each visible new root patch (`.diff`, `.patch`), report or note (`.md`, `report.txt`, `*.report.txt`), and each visible file beneath a new top-level `probe/` directory. Keep the existing `notesOnly` document exceptions, including new documentation notes, withheld handoff and backlog material, archive and planning documents, and recipe-omitted pictures. Protected inputs and privacy vetoes take precedence. Never exempt arbitrary Markdown inside executable source or public assets.
6. **Everything else:** refuse by full relative name and give the local alternative.

Thus `fixes.diff`, `change.diff`, `DESIGN.md`, `report.md`, `probe/p.mjs`, `probe/x.ts` and `raptor-port/docs/new.md` all permit publication of the eligible code. None joins it.

### Git's answers

**Decision:** new `hiddenPaths`, called by `copySnapshot` for differing paths only.

Batch literal names through `git check-ignore --no-index -v -n -z --stdin` separately in the copy's own Git context and the host's isolated Git context against the verified public rules.

Require one complete response per requested name. Accept exits 0 and 1. Empty patterns and genuine negations mean visible. Reject malformed output, warnings and other exits.

Resolve each effective exclusions file, including worktree/common Git settings and configured global locations. Verify existing lists are readable regular files. Missing optional defaults are harmless. A configured directory or inaccessible list stops publication.

Keep the existing second link check around staging. No reconstruction from separately captured bytes.

## 3. Ordinary checkouts, commands and results

**`snapshot`** retains its existing index-based procedure. Share a component-by-component `checkLinks` with `copySnapshot`, before and after staging, rooted at the canonical checkout. No ordinary-checkout disk walk or copy classification. Existing walk scripts, ignore edits, private local settings, logs and loose notes retain today's treatment.

**`sendFrom`** requires an explicit compatible-sender marker for new copies. Retain `--copy` and `--commit` unchanged for older callers. The sender enforces privacy independently. An older host requires updating or local execution.

**`say.send` and `say.oneHere`** share `safe` and `say.go`. Resolve the copy absolutely in `readCommand`, before any failure. Validate both host and copy paths. Unsafe names receive literal instructions without a pasteable command. Both shells stop on a failed directory change.

**`send`** accumulates publication evidence. `main` finalises both the spoken answer and record after cleanup. Successful publication, a matching remote commit or confirmed deletion of the exact leased branch means yes. A refused deletion establishes nothing. A negative lookup cannot override later positive evidence. Unresolved attempts remain unknown. Keep NO RESULT independent.

**`leftOf`** trusts explicit `left`, then legacy `pushed:true`, then PASSED/FAILED as yes and WRONG COMMAND as no. Remaining legacy answers are unknown.

**IX:** rename only `msq-bell-oil-own-sqn.test.tsx` to `msq-bell-oil-own-sqn-discard.test.tsx`. Preserve its contents, update the file map and let the timing generator refresh normally. Keep `seal`'s collision refusal. Add a permanent case-insensitive substring collision test across actual test paths. No selector or Vitest configuration change.

## 4. Permanent tests

Write the failing cases first. Each numbered row below is a separate test or parameterised family.

| Case | Required result |
|---|---|
| 1 / I | Every conditional, pipeline, background, function and PowerShell example produces no guard send. |
| 2 | Joined, abbreviated and PowerShell directory launchers produce no guard send. |
| 3 | Nested Bash, direct Node and redirect-before-root produce none. |
| 4 | Mixed local and foreign filenames never produce a send. |
| 5 | Foreign directory suppresses slow, grouped and timeout offers. |
| 6 | Plain directory change, copy and own absolute paths retain correct runner offers. |
| 9 / II | Shallow, deep, mixed and hidden private files are named and refused. |
| 10 | Installed package ignore and attribute files cause no refusal. |
| 11 | Negated rules, ordinary tracked files and unmatched names remain eligible. |
| 12 | Real export with 162 omitted index entries sends unchanged. |
| 13 | Removed-from-index hidden edit and deletion both stop publication. |
| 14 | Each hidden-edit index mark stops publication. |
| 15 | Both roots' settings and disguised environment notes stop publication. |
| 16 | `dist-setup.ts` refuses. `dist-mine/` passes. |
| 17 | Logs and reports under the app refuse. Reader artifacts pass and are individually listed. |
| 18 | Internal junction refuses. Checkout junction passes. |
| 19 / III | All five marked shell forms run locally with correct bookings. |
| 20 | All emptied, removed and unexported forms retain normal routing. |
| 22 / IV | Unsafe host and copy names never produce executable instructions. |
| V | Relative copy returns absolutely in both shells. |
| 23 / VI | Both lost-push sequences followed by confirmed deletion say and record yes. |
| VII | Mixed legacy records classify true, false and missing evidence correctly. |
| VIII | Eligible timeout positively offers publication. Each exclusion independently suppresses it. |
| 24 / IX | Original `.ts` alone runs exactly once through both fallback words and polluter search. |

**Additional acceptance tests for the eight conditions**

- C1. Root, source subfolder, older checkout and CI refuse uncounted groups, including partial names.
- C2. Drive aliases, Git Bash paths, junctions and outside short files behave correctly.
- C3. Real recipe after installation, build and tests passes, including linked dependencies.
- C4. Directory exclusions, unreadable lists, truncated answers and negations are distinguished.
- C5. Ordinary checkout retains all listed freedoms with automatic line-ending conversion.
- C6. Marked groups self-book in both folders. Reverse the old own-checkout send expectation.
- C7. Actual Vitest with both project configurations confirms one reported file through the printed return.
- C8. Confirmed, stale and unanswered cleanup produce matching final words and records.

Also test mixed sender versions, link swaps during staging and a stand-in remote containing no private bytes.

## 5. Evidence and limits

I independently confirmed the 162 omitted entries, ignore negation behaviour and the sole overlap among 1,695 test paths. The proposed rename leaves zero overlaps in that inventory. My directory-exclusion probe failed explicitly, unlike the checker's silent result. The proposed check covers both.

The other reproduced failures rely on the checker's supplied evidence and my source inspection. Future arbitrary test reads and concurrent filesystem changes remain risks. Retain pre-publication privacy review.

**Rulings:** None this session.  
**Walk:** NOT DONE — design only.  
**Not checked:** Real Vitest is absent from this export. C7 remains a required build acceptance test. Linux, installation and live publication remain unverified. No files changed.

# As built (31 Dec 26, Opus, chat 682)

The nine conditions are met, each by a test named "build …", "trial …" or "redesign …". Where the build had to choose:
- **The guard (`uncountedFor`).** What ended each typed step is read (`parse`'s `by`), and a folder step is followed only while the steps after it are tied to it: by an unbroken chain of
  `&&` where it stands on an arm, by its block, by the background list it is in. A folder held in a name (`cd "$D"`) counts as unknown, for part names too now. The booking is shown by the folder's
  own `vite.config.ts` naming `pc-record.mjs`, with no `vitest.config.*` beside it.
- **The door.** A folder with a character a shell reads gets words with the folder's name, never a line. A marked group takes the PC with the reason `breaks`, "a break list's own run" in the summary.
- **A copy** must name this checkout (`raptor.host`) and the commit it is sent on (`raptor.commit`); the recipe writes both. A missing picture is passed over first, before the privacy question, for nothing of it is
  sent or lost. A repository inside the copy is refused. A configured ignore list that is missing, a folder or unreadable gives NO RESULT, not a refusal.
- **A chat's own send** looks for links in every changed and new file it stages, before and after; a link in a file it does not touch is not looked for.
- **Not built, as the design says:** a general reader of shells, a file selector, any change to the queue.

**Tried for real:** a send from this checkout (93 tests, 105 s); from a copy made by the recipe, installed, built and tested in, with a patch, two reports and a probe at its top: the dry run took 10 s, a file its own git
leaves out in a new folder stopped it by name, the send passed (20 tests, 44 s), a marked run of two files ran there; the search for a polluting test ran both of the once-twin files.
