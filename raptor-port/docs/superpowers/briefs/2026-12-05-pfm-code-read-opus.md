Opus 5.5 (claude-opus-5-5), fresh blind read of commit 23245e6ac (exported copy D:/rr/293-opus). I changed no file in the copy. My scratch files are D:/rr/293-opus-scratch/graph.mjs (the import-graph walk) and D:/rr/293-opus-scratch/pages-main-link-notes.test.mjs (Finding 1's test, which I ran).

## Summary

I found two problems, both in the publishing workflow. The data separation itself held on every path I traced: no store, key, database, tab-storage note or event crosses between links.

- **Finding 1 (I ran its test and it fails).** If a code merge is followed by a notes-only merge before the code merge's checks finish, the main GitHub link stays on the older build. It catches up only at the next code merge.
- **Finding 2 (test not run).** The workflow's check that a preview "keeps its own saved data" does not actually test for the separation code. A preview without it would still be published.

## Finding 1: a notes-only merge leaves the main GitHub link behind

**What goes wrong.** Merge code PR A into `main`. "Deploy to GitHub Pages" starts for A (about 6 minutes). While it runs, a notes-only PR B merges. That is common, because notes-only PRs merge by themselves.
- B's push starts no run of that workflow, because deploy.yml's push trigger ignores notes-only paths (`.github/workflows/deploy.yml:87-97`).
- A's run finishes green and starts pages.yml's main-link job. Its "newest" step reads main's tip, sees B ≠ A, logs "this run's … is older — not published (main's own run publishes it)" and stops (`.github/workflows/pages.yml`, step "Only main's newest commit is published", the `if [ -n "$SHA" ] && [ "$SHA" != "$tip" ]` branch).
- B never gets a run of its own, so nothing publishes A.
- Result: https://seejiaokai.github.io/Raptor/ keeps showing the build from before A until some later code merge. On the main link the owner sees the merged change missing even though "merge live" went through.

**Cause.** The newest-commit guard assumes every commit on `main` gets its own "Deploy to GitHub Pages" run. Notes-only pushes never do.

**Fix.** When SHA ≠ tip, publish anyway if every file changed between SHA and tip is a note. For example, in the "newest" step:
```bash
tip=$(GH_TOKEN="$TOKEN" gh api "repos/$REPO/commits/main" -q .sha)
if [ -n "$SHA" ] && [ "$SHA" != "$tip" ]; then
  files=$(GH_TOKEN="$TOKEN" gh api "repos/$REPO/compare/$SHA...$tip" -q 'select(.status=="ahead") | .files[].filename')
  # the same notes list as deploy.yml's paths-ignore (checks-passed.mjs NOTES_ONLY), inlined or read after checkout
  if [ -n "$files" ] && printf '%s\n' "$files" | node -e '…notesOnly(stdin)…'; then
    echo "go=true" >> "$GITHUB_OUTPUT"; echo "sha=$tip" >> "$GITHUB_OUTPUT"   # same app as SHA
  else
    echo "go=false" >> "$GITHUB_OUTPUT"
  fi
else …
```
checks-passed.mjs isn't checked out yet at that step. Either inline the patterns or move the checkout ahead of this step.

The ghlink-main concurrency group already makes publishes happen one after another, so publishing the tip cannot put an older build back.

**Failing test (RUN: 2 pass, 1 fail; the failure is this finding).** It is in the scratch file named above and runs with `node --test` and bash. The failing case prints: `actual: 'go=false' … main is now at bbbbbbbbb; this run's aaaaaaaaa is older — not published`.
```js
import test from 'node:test'; import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, writeFileSync, chmodSync, rmSync } from 'node:fs'
import { join } from 'node:path'; import { tmpdir } from 'node:os'; import { spawnSync } from 'node:child_process'
const ROOT = process.env.REPO_ROOT || '.'
const yml = readFileSync(join(ROOT, '.github/workflows/pages.yml'), 'utf8')
function newestStep() {
  const at = yml.indexOf("name: Only main's newest commit is published"); assert.ok(at > 0)
  const rest = yml.slice(at), run = rest.indexOf('run: |')
  const lines = rest.slice(run + 'run: |'.length).split('\n').slice(1), indent = lines[0].match(/^ */)[0].length, body = []
  for (const l of lines) { if (l.trim() && l.match(/^ */)[0].length < indent) break; body.push(l.slice(indent)) }
  return body.join('\n')
}
function runNewest({ sha, tip, files }) {
  const dir = mkdtempSync(join(tmpdir(), 'pages-newest-'))
  try {
    const gh = join(dir, 'gh')
    writeFileSync(gh, ['#!/usr/bin/env bash', 'case "$2" in', '  */commits/main) echo "$FAKE_TIP" ;;',
      '  */compare/*) printf "%s\\n" "$FAKE_FILES" ;;', '  *) echo "unexpected gh call: $*" >&2; exit 3 ;;', 'esac'].join('\n'))
    chmodSync(gh, 0o755)
    const out = join(dir, 'out'); writeFileSync(out, '')
    const r = spawnSync('bash', ['-c', newestStep()], { cwd: ROOT, encoding: 'utf8', env: { ...process.env,
      PATH: dir + ':' + process.env.PATH, TOKEN: 't', REPO: 'o/r', SHA: sha, GITHUB_OUTPUT: out, FAKE_TIP: tip, FAKE_FILES: files.join('\n') } })
    return { log: r.stdout + r.stderr, outputs: readFileSync(out, 'utf8') }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}
const A = 'a'.repeat(40), B = 'b'.repeat(40)
test('main at the checked commit publishes it', () => assert.match(runNewest({ sha: A, tip: A, files: [] }).outputs, /go=true/))
test('a code merge followed by a notes-only merge is still published', () => {
  const r = runNewest({ sha: A, tip: B, files: ['HANDOFF.md', '.claude/rules/decisions/how-we-work.md'] })
  assert.match(r.outputs, /go=true/, 'the main link was left on the build before the code merge: ' + r.log)
})
test('a newer CODE commit on main still wins', () =>
  assert.match(runNewest({ sha: A, tip: B, files: ['raptor-port/src/main.tsx'] }).outputs, /go=false/))
```

## Finding 2: the preview check does not test for the separation code

**What goes wrong.** Suppose a pull request's trial merge has lost `import './storage/dataspace-boot'` from main.tsx, for example through a merge resolution or a refactor. Its preview build has no separation, yet the workflow's check `grep -q "VITE_DATA_SPACE:\`pr-$PR\`" dist/assets/index-*.js` still passes. The preview is published and runs on the main link's saved data on the owner's phone. This is exactly what Fable's scenario 18 says the check prevents.

**Cause.** The key-and-value form `VITE_DATA_SPACE:` only appears where Vite writes out the whole `import.meta.env` object.
- dataspace-boot reads one member (`import.meta.env.VITE_DATA_SPACE`), which Vite replaces with the bare value, not the key-and-value pair.
- The whole object is written into the entry chunk because main.tsx uses it whole (`bootPolicyFrom(import.meta.env as any)`, main.tsx line 40). `storage/boot.ts:91` (`env = import.meta.env as any`) does the same.
- Vite puts every `VITE_*` variable from the environment into that object, whether or not the separation code is present.
- So the check proves the variable was set, not that the separation code was built in. The guard is at pages.yml, the "Build the preview, with saved data of its own" step. pages-publish.test.mjs (around line 125) only checks that the guard's text is present.

**Fix.** Check for a string that only the separation code carries, in the entry chunk that index.html loads:
```bash
entry=$(grep -o 'assets/index-[^"]*\.js' dist/index.html | head -1)
grep -q 'would not let the' "dist/$entry" && grep -q "pr-$PR" "dist/$entry" \
  || { echo "this build does not keep its own saved data — not published"; exit 1; }
```
- `would not let the` is the error text in `replace()` (dataspace.ts). It is bundled only when `installDataSpace` can actually run.
- Update the test's assertion to match.

**Failing test (NOT RUN: needs `npm ci` and a build; run from `raptor-port/`):**
```js
import test from 'node:test'; import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'; import { readFileSync, writeFileSync } from 'node:fs'
test('the preview guard refuses a build whose main.tsx no longer installs the separation', () => {
  const main = readFileSync('src/main.tsx', 'utf8')
  try {
    writeFileSync('src/main.tsx', main.replace("import './storage/dataspace-boot'\n", ''))
    execSync('npm run build -- --base /Raptor/pr/1/', { env: { ...process.env, VITE_DATA_SPACE: 'pr-1' }, stdio: 'inherit' })
    const yml = readFileSync('../.github/workflows/pages.yml', 'utf8')
    const guard = yml.match(/# never publish a preview[^\n]*\n\s*(grep[\s\S]*?exit 1; \})/)[1].replace(/\$PR/g, '1')
    let refused = false
    try { execSync(guard, { shell: 'bash' }) } catch { refused = true }
    assert.equal(refused, true, "the guard passed a preview that runs on the main link's saved data")
  } finally { writeFileSync('src/main.tsx', main) }
})
```
Prediction: today the check exits 0, so `refused` is false and the test fails.

## The six questions

1. **Can data cross between links? No path found.**
   - The browser's stores are touched only in a short list of files: Leave War view preferences (BidBits, bidhelpers, Matrix), the Tracker (`core.js` view preferences and its durable-copy read), the panel width (`ui/board.ts`), InputsCal, the reopen note after a failed page download (`ui/pagedownload.ts`, tab storage), the documents drawer (`storage/docstore.ts`, indexedDB), and `chooseBackend` / `BrowserBackend`.
   - Each one uses the bare global name at call time, so each goes through the separated view.
   - The Leave War and Tracker records go through the whiteboard's doors (`boot.ts:106-127`), and `chooseBackend` → `BrowserBackend` gets the view.
   - Nothing uses workers, `caches`, cookies, BroadcastChannel, service workers, `navigator.storage`, `Storage.prototype`, or `localStorage[k]` / `Object.keys` / `for…in` / `JSON.stringify` on a store.
   - The only `storage` listener is the cache-forgetting one.
2. **Can the main link's data change? No.**
   - On the main build `space` is `''` and nothing is installed. dataspace.ts has no top-level side effects.
   - On a preview every write goes through the view. The clean-up only removes keys that start with `space:pr-<n>:` other than its own, and the main app never writes a `space:` key.
3. **The closed-preview clean-up is correct.**
   - It removes data only on a definite 404, never for its own space or for a name that is not `pr-<n>`.
   - A redirect is followed. A cross-origin hop fails CORS and is treated as "could not tell".
   - A server error, an offline phone or a thrown check all count as "could not tell".
   - Mid-republish is safe: each publish replaces the gh-pages tree in one commit, so the preview's index.html never disappears.
   - Two residual cases, not findings, demo data only:
     - GitHub's CDN could still serve a cached 404 for a preview that was taken down as notes-only and then republished within minutes.
     - A preview loaded from the browser cache after the whole site went private would see every other preview as 404.
   - It runs 4 seconds after start, asks about all other previews at once, and every rejection is caught. It cannot slow or break the start.
4. **The workflow:** Finding 1 and Finding 2. Everything else checked out:
   - Each publish touches only its own slot. The main link cannot be removed, and a build holding a `pr/` folder is refused.
   - Two publishes at once: the lease plus a fresh fetch on retry means neither loses the other's files.
   - A late re-run of an older check cannot move the main link back.
   - Fork pull requests are excluded.
   - No `${{ }}` reaches a `run:` line except the PR number (an integer) and API commit hashes. Branch names and titles are never used.
   - A pull request from the same repo can edit pages-publish.mjs, which then runs with the write token. That is within the trust of people who can push branches here.
   - Not a finding: running the main-link job by hand publishes main's tip without checking that its checks passed. Worth one line in the steps.
5. **Vercel:** `main` matches its own true rule and deploys. Every other branch matches only `**: false` and gets no deployment. The ignore script skips any other branch name before it reads git. Correct.
6. **The separated store:** length, key(i) and clear() cover only the space's own keys.
   - The cached key list is rebuilt after its own writes, when the real store's size changes (the clean-up, or another tab), and when a `storage` event fires.
   - The one stale case: another tab of the same link removes one key and adds another, and the event has not arrived yet. The next read can list a removed key, which then reads back as null. The app's loops skip nulls, so this is harmless.
   - Nothing in the app relies on property access, iteration, `instanceof Storage` or `e.storageArea`. I searched for each and found none.

## The host's extra question: shared chunks evaluated before the separation

**There is no such code today.** How I checked:
- I wrote an import-graph walk from main.tsx (D:/rr/293-opus-scratch/graph.mjs). It finds 339 statically imported modules. 228 of them are also reachable from a lazy page (TrackerPage, LeaveWarPage, board.ts, board-html, palette-html, drag, pan, html, wavetpl).
- The store-touching files inside that shared set are `engine/hooks.ts`, `leavewar/state/storage.ts`, `leavewar/state/store.ts`, `state/store.ts`, `tracker/storage.js` and `ui/board.ts`. Each one is safe at load:
  - hooks.ts, leavewar/state/store.ts and state/store.ts mention the stores only in comments. HOOKS' store starts as `impl: null` until `boot.ts:85`, and the Leave War store starts as `memoryBackend()` (store.ts:420).
  - `leavewar/state/storage.ts` touches the store only inside functions.
  - `tracker/storage.js` starts on an in-memory target.
  - `ui/board.ts:652-653` are arrow functions called only from `wireSideGrip`.
- Entry-only files (`boot.ts`, `browser.ts` with its default parameter evaluated at call time, `docstore.ts`, `InputsCal.tsx`, `pagedownload.ts`) also touch the store only inside functions.
- No module keeps a reference to the real store taken at load.
- **The one landmine:** `tracker/app/core.js:833` reads `ocuLocal:barHidden` at load (`export let barHidden = prefGet('barHidden') === '1'`). It is safe only because core.js is reached through the lazy TrackerPage alone (no static chain from main.tsx). If anything in main.tsx's static graph ever imports it, a preview would read the main link's "hide the bar" choice before the separation is installed.
- Caveat: my parser is regex-based. A real build's chunk report would confirm the shared set.

**The structural fix as worded would not help in a Vite build.** As far as I remember Vite's HTML build step, every `<script type="module" src>` in index.html becomes an `import` in one generated entry module. Two module tags would end up as one entry chunk, with the same shared-chunk ordering as today. Please verify: after building, if dist/index.html shows a single module script tag, the two were merged. Sound alternatives:
- (a) Rolldown's `output.strictExecutionOrder: true` (under `build.rolldownOptions`). It keeps import order across chunks, at the cost of wrapper code and some start time.
- (b) A classic (non-module, non-defer) script injected before the module script, for example a small Vite plugin that bundles dataspace-boot as one standalone file. Classic scripts run during parsing, before any module.
- (c) The cheapest guard: keep the code as it is, and add a jsdom test that puts recording getters on `window.localStorage`, `sessionStorage` and `indexedDB`, imports every non-boot module main.tsx imports, and fails on any access during import.

I recommend (c) now, and (a) or (b) if the order must be guaranteed rather than tested. The comments in dataspace-boot.ts ("ES modules run in import order") and in dataspace.ts ("before any other module runs") are not true of the bundle and should say why it is safe anyway.

## Tidiness note (filed, not fixed)

- **Not needed:**
  - `pruneClosedSpaces` scans the whole real store again for each removed preview. The first pass could collect each preview's keys.
  - In vercel-ignore.mjs, `main()` repeats the branch check that `decide()` already makes.
- **Said twice:**
  - Two patterns for one idea: `SPACE_NAME` and `PR_SPACE`.
  - The `GIT_CONFIG_*` token export is pasted into three pages.yml steps.
- **Harder to read than it must be:**
  - The order claims in the two dataspace comments (see above).
  - The guard's comment in pages.yml says it catches dataspace-boot being missing, which it does not (Finding 2).
