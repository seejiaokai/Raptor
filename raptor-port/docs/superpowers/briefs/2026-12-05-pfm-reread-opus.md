Model: Claude Opus 5.5 (fresh, blind reader) — read commit 78a3b098c (`git diff 78a3b098c~1 78a3b098c -- .github raptor-port/scripts raptor-port/src`), on branch claude/al-traffic-lines-268

# [PAGES-FOLLOWS-MAIN] narrow re-read of the fix commit — report

Read: the brief; the rulings D3353, D3355, D3356 (full rows); the commit's diff; `pages.yml` and `deploy.yml` whole at the
commit (triggers, concurrency, `changes` job); `pages-publish.mjs`; `ci/checks-passed.mjs`; `dataspace.ts`,
`dataspace-boot.ts`, `dataspace.test.ts`; `main.tsx` head. No later commit on the branch touches these files.

Ran: `node --test scripts/pages-publish.test.mjs` — 7/7 pass. `npx vitest run src/storage/dataspace.test.ts` — 19/19 pass.
The `--main-go` command by hand with sample comparisons (works: prints `go=`/`sha=` lines, reasons on stderr, a
`{"message":"Not Found"}` answer gives `go=false`). Three throwaway tests, all failing on the commit as expected:
`C:\Users\User\AppData\Local\Temp\claude\s\852653662772\scratchpad\opus-reread\reread.test.mjs`
(`node --test reread.test.mjs`). I also read (did not build) an existing `raptor-port/dist` in the checkout — a pr-5
preview build — to check fix 3's guard and fix 5's claim against real output.

## Findings: 3 (1 High, 2 Low)

### F1 — HIGH — the closing job can no longer run: a closed pull request's preview is never taken down

- **Failure.** Once this commit is on `main`, close or merge any pull request (e.g. PR 910 itself): the
  `take this pull request's preview down` job fails at once with `ERR_MODULE_NOT_FOUND`, and
  `https://seejiaokai.github.io/Raptor/pr/<n>/` stays up for good. Every later close fails the same way. Knock-on: the
  clean-up of closed previews' data (`pruneClosedSpaces`) removes data only on a 404 for the closed preview's page, so
  that preview's data also stays on his iPhone and PC for good — the very storage-filling problem (each link ~205,000
  characters of ~5.2 million; the main link unable to save after ~22 previews, per `dataspace.ts`'s own comment) that
  the clean-up exists to stop. A merged pull request's preview also keeps showing pre-merge code at a live link.
- **Cause.** `raptor-port/scripts/pages-publish.mjs` line 28 (new in this commit) adds a static
  `import { notesOnly } from './ci/checks-passed.mjs'`. Node resolves every static import before running anything,
  for every mode, `--remove` included. The `remove-preview` job in `.github/workflows/pages.yml` (lines 220–227) checks
  out `main` sparsely with ONLY `/raptor-port/scripts/pages-publish.mjs` — `ci/` is not laid down. (The `main-link`
  job's new first checkout, lines 59–66, did add `/raptor-port/scripts/ci/`; the closing job was missed. The preview
  job does a full checkout, so it is fine.) Reproduced: copying only the sparse list's file into an empty folder and
  running the job's command stops with `ERR_MODULE_NOT_FOUND` for `scripts/ci/checks-passed.mjs`.
- **Fix.** Add `/raptor-port/scripts/ci/` to the `remove-preview` job's `sparse-checkout` list (pages.yml line ~227),
  as the `main-link` job has. Optionally, belt and braces: in `pages-publish.mjs` load `notesOnly` lazily inside the
  `--main-go` branch (`const { notesOnly } = await import('./ci/checks-passed.mjs')`, passing it to `mainLinkGo`), so
  the publish/remove modes never depend on `ci/`. Add a test to `pages-publish.test.mjs` that every relative import of
  `pages-publish.mjs` is inside the sparse list of each job that runs it (the test below).
- **Failing test (RUN — fails on 78a3b098c):**

```js
// node --test (in pages-publish.test.mjs, or standalone with REPO set to the checkout)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, mkdirSync, copyFileSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'

const REPO = 'C:/Users/User/projects/Raptor/.claude/worktrees/chat-259-rules-homes-84e25b'
const yml = readFileSync(join(REPO, '.github/workflows/pages.yml'), 'utf8')
function sparseOf(job) {
  const at = yml.indexOf('\n  ' + job + ':\n')
  assert.ok(at >= 0, 'job ' + job + ' not found')
  const rest = yml.slice(at + 1)
  const next = rest.slice(3).search(/\n  [a-z-]+:\n/)
  const body = next < 0 ? rest : rest.slice(0, next + 3)
  const m = /sparse-checkout: \|\n((?:\s{12}\S.*\n)+)/.exec(body)
  assert.ok(m, 'no sparse checkout in ' + job)
  return m[1].split('\n').map(s => s.trim()).filter(Boolean)
}

test('the closing job checks out every file pages-publish.mjs imports', () => {
  const sparse = sparseOf('remove-preview')
  const src = readFileSync(join(REPO, 'raptor-port/scripts/pages-publish.mjs'), 'utf8')
  const rel = [...src.matchAll(/^import [^'"]*['"](\.\/[^'"]+)['"]/gm)].map(m => 'raptor-port/scripts/' + m[1].slice(2))
  for (const f of rel)
    assert.ok(sparse.some(p => ('/' + f).startsWith(p.replace(/\/$/, '/')) || '/' + f === p),
      `remove-preview's sparse checkout (${sparse.join(', ')}) leaves out ${f}`)
})

test('with only the closing job\'s files, the take-down command starts', () => {
  const sparse = sparseOf('remove-preview')
  const dir = mkdtempSync(join(tmpdir(), 'rm-preview-'))
  try {
    for (const p of sparse) {
      const f = p.replace(/^\//, '')
      if (f.endsWith('/')) continue
      mkdirSync(join(dir, dirname(f)), { recursive: true })
      copyFileSync(join(REPO, f), join(dir, f))
    }
    const r = spawnSync(process.execPath, ['raptor-port/scripts/pages-publish.mjs', '--slot', 'pr-1', '--remove',
      '--remote', join(dir, 'no-such-remote.git'), '--message', 't'], { cwd: dir, encoding: 'utf8' })
    assert.doesNotMatch(r.stderr, /ERR_MODULE_NOT_FOUND/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
```
(The second test's copy loop skips folder entries; after the fix, add the folder's files too — or keep only the first
test, which is enough.)

### F2 — LOW — a code file renamed into a notes path counts as "notes only" for the main link

- **Failure.** App commit A's checks pass on `main`; the next merge M renames/moves an app file into a notes path (e.g.
  `raptor-port/src/x.ts` → `.claude/x.ts`, or to a `.md`) plus nothing else of the app. When A's main-link run (or a
  rebuild by hand) decides, GitHub's comparison lists M's file as `filename: .claude/x.ts` with
  `previous_filename: raptor-port/src/x.ts`; `mainLinkGo` reads only `filename`, calls it notes only and publishes M —
  an app change (a file removed from the app) that `main`'s own checks never passed. Checked by hand:
  `--main-go` on that comparison prints `go=true`.
- **Cause.** `pages-publish.mjs` `mainLinkGo`, the line `const files = ((compare && compare.files) || []).map(f => f.filename)`.
  This breaks the repo's own rule, stated in `deploy.yml`'s `changes` job: "a rename is listed by its old AND new name
  (a code file renamed to .md still counts as code)" — why both that job and the preview job use `--no-renames`.
- **Why only Low.** The pull request's own checks run on its trial merge with `--no-renames`, so the change was checked
  there before his "merge live"; and if the removed file is imported the main link's build fails and nothing is
  published. It matters only where `main`'s own run is the check that would have caught it.
- **Fix.** `const files = ((compare && compare.files) || []).flatMap(f => [f.filename, f.previous_filename].filter(Boolean))`.
- **Failing test (RUN — fails on 78a3b098c):**

```js
test('a code file renamed into a notes path is not notes only for the main link', () => {
  const A = 'a'.repeat(40), B = 'b'.repeat(40)
  const compare = { status: 'ahead', files: [{ filename: '.claude/x.ts', previous_filename: 'raptor-port/src/x.ts', status: 'renamed' }] }
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare }).go, false)
})
```

### F3 — LOW — a waiting main-link run can be replaced by an older commit's re-run, leaving the main link behind

- **Failure.** Steps: a main-link run R1 is building (a few minutes). App merge A's checks pass → A's main-link run
  waits behind R1 in group `ghlink-main`. Meanwhile someone re-runs an OLDER `main` push run (e.g. one that was cancelled
  or failed earlier) and it passes → its main-link run is queued in the same group. GitHub cancels the waiting run
  whenever a new one is queued in the group (only one may wait), so A's run is cancelled and replaced by the old one:
  `SHA` = old commit, tip = A, the comparison holds A's app files → `go=false`. Nothing publishes A: the main link stays
  on the build before A until the next app merge or a rebuild by hand. (The rebuild by hand — fix 2 — does recover it:
  the newest run that passed is A's.)
- **Cause.** `pages.yml` main-link step `newest` uses the triggering event's `head_sha` as the checked commit, and the
  job's concurrency (`ghlink-main`, `cancel-in-progress: false`) drops the waiting run regardless of which commit it
  was for. The comment at line 53 ("a newer merge's run waiting replaces an older one waiting") assumes the newcomer is
  always for a newer commit; a re-run, and a rebuild by hand, are not.
- **Fix.** Make every main-link run decide from the newest `main` push run that passed, not only the rebuild by hand:
  in the `newest` step, when `mainLinkGo` on the event's SHA says no, ask again with
  `gh api "repos/$REPO/actions/workflows/deploy.yml/runs?branch=main&event=push&status=success&per_page=1"`'s
  `head_sha` (or simply always use that, taking the event's SHA only if the list has not caught up). Then whichever run
  survives the queue publishes the best checked state, and the comment at line 53 becomes true.
- **Failing test (NOT RUN — workflow-level; the closest unit form, which documents the gap):**

```js
test('pages.yml: every main-link run falls back to the newest main commit whose checks passed', () => {
  const yml = readFileSync(new URL('../../.github/workflows/pages.yml', import.meta.url), 'utf8')
  const step = yml.slice(yml.indexOf('id: newest'), yml.indexOf("- if: steps.newest.outputs.go == 'true'"))
  // today the runs?…status=success lookup is made only when SHA is empty (a rebuild by hand)
  assert.doesNotMatch(step, /if \[ -z "\$SHA" \]; then\s+SHA=\$\(GH_TOKEN="\$TOKEN" gh api "repos\/\$REPO\/actions\/workflows\/deploy\.yml\/runs/)
})
```

## The five questions, answered

1. **Fixes 1 and 2 (main link).** Apart from F3, they hold in every order I traced. App then notes (notes merge during
   the app's checks): publishes the notes tip — fixed. Notes then app: the app's run has SHA = tip — publishes. Two app
   merges close together: `deploy.yml`'s `pages` group cancels the older main run; the newer publishes. A failed check:
   nothing; a later re-run that passes publishes the tip if only notes came after. A late re-run of an older check:
   `behind`/`diverged`/app files after it → nothing. App B then a revert of B then notes: the comparison is a tree
   diff, so only the notes show and the tip (same app as A) is published — correct. A cancelled run: nothing
   publishes; a re-run of it, or (after a later app merge) that merge's run, recovers. Rebuild by hand: the newest
   passed push run, then the same decision — never an unchecked app change (F2 aside). The link never goes backwards:
   every publish is of `main`'s tip read at decision time, and main-link runs are one at a time. An API failure on the
   comparison gives `go=false` (safe; recoverable by hand). Notes-only files are the same list as `deploy.yml`'s push
   `paths-ignore` (`NOTES_ONLY`, compared by an existing test).
2. **Fix 3 (preview guard).** Checked against a real pr-5 build in the checkout: `dist/index.html`'s first
   `assets/index-*.js` is the entry script (it comes before the modulepreload links); the entry holds the
   installer's message (`this browser would not let the … of this link be kept apart`, a string, kept by the
   minifier) and `pr-5`; no other bundle file holds the message. Without `dataspace-boot` imported, `installDataSpace`
   is tree-shaken and the message disappears → refused, as meant. I found no way for it to refuse a correct preview
   today. Weak spot (not a finding): the guard depends on the wording of an error message in `dataspace.ts` with no test
   tying the two; rewording it would refuse every preview (loudly). And `grep -q "pr-$PR"` is a substring test (`pr-1`
   is inside `pr-10`), harmless because the installer check carries the weight.
3. **Fix 4 (clean-up).** `servedAnswer`: only an un-redirected 404 is "gone"; redirects, 5xx, 429, offline (fetch
   throws → caught → null) are "could not tell"; `cache: 'no-store'` avoids a cached answer; the app registers no
   service worker that could forge one. It removes only keys and databases under `space:pr-<n>:` for another
   preview's number — never the main link's (no `space:` prefix), never its own, never a non-`pr-<number>` name; the
   prefix ends in `:`, so `pr-1` never takes `pr-12`'s keys. A sibling mid-republish stays served (one commit replaces
   its folder; Pages deploys atomically). It starts 4 s after load and every failure is swallowed, so it cannot slow
   or break the start. (A pull request turned notes-only, or closed and reopened, loses its preview's data — that is
   by design and the question is with him.) F1 is the clean-up's real gap: a closed preview's page is never removed,
   so its data is never removed.
4. **Workflow lines.** No new script injection: every `${{ }}` added is in `env:` or `with:`, never inside `run:`; the
   values are SHAs and numbers from GitHub. No new write permission: `main-link` already had `contents: write` and runs
   only on a `push` run of `main` or by hand; the new first checkout has `persist-credentials: false`, and runs code
   from `main` only. No new race: main-link runs are serialized, and `pages-publish.mjs`'s publish already retries
   when `gh-pages` moves (unchanged). The new step runs `node` before `setup-node` — the runner's own Node, enough for
   this script.
5. **Hollow tests.** None of the new tests passes with its fix removed (`mainLinkGo` missing, the yml strings, the
   `main.tsx` first-import pin, `servedAnswer`). Partly hollow: `servedAnswer`'s test proves the function, not that
   `dataspace-boot.ts` uses it; the yml tests prove text, not that each job can run — which is how F1 got through. The
   `--main-go` command line (stdin, output lines) has no test (I ran it by hand: it works).

## Fix 5 (main.tsx first import, the boot comment)

The pin test is sound (its pattern takes the first `import` line; moving the boot import down makes it fail). The
comment's claim holds in the build I read: the entry's shared imports (`store-…js` — the Leave War store — and the
others) touch the browser's store only inside functions, so they meet the replaced store. Not a finding, but nothing
guards it beyond a hand audit: a future shared file that reads, or keeps a reference to, `localStorage`/`indexedDB` at
its top level would quietly use the main link's data on a preview. A sturdier guard, for later: put `dataspace-boot`
in a chunk of its own (Vite `manualChunks`), so the entry imports it first and it runs before any shared file.

## Tidiness note (D489 — filed, not fixed)

- `mainLinkGo` builds `files` before checking `compare.status`; checking the status first reads straighter.
- The bottom of `pages-publish.mjs` repeats the "run directly" test in two branches; one `isMain` flag would say it once.
- The guard's phrase `'would not let the'` is a copy of an error message — a named marker (or a test asserting the
  phrase is in `dataspace.ts`) would make the link visible.
- `pages.yml` line 53's comment is inaccurate (see F3).
- `servedAnswer` could take the `Response` itself; fine as is.
