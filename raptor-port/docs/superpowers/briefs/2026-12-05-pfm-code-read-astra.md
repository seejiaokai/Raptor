GPT-6 Astra — I read an exported copy of commit 23245e6ac.

**Verdict: changes needed.** I found four issues. Four local regression cases failed as described below; the live GitHub deployment test is **NOT RUN**. The host must reproduce the findings before accepting them.

I read the brief first and did not open handoff blocks, handpass material or another reader’s report. No files were changed, committed or pushed.

**1. P1 — Updating the publishing branch does not deploy the website**

**Failure:** After a successful publish, the main link can still show its previous build, a new preview can remain unavailable, and a removed preview can remain served. This affects both iPhone Safari and Windows Chromium.

**Cause:** [pages.yml:100](D:/rr/293-astra/.github/workflows/pages.yml:100), with the same pattern in the preview and removal jobs, supplies `github.token` to [pages-publish.mjs:99](D:/rr/293-astra/raptor-port/scripts/pages-publish.mjs:99). The script pushes `gh-pages` but requests no Pages build or deployment. The older deployment job is disabled.

GitHub explicitly documents that pushes made with `GITHUB_TOKEN` do not trigger a Pages build. A successful branch push therefore does not establish that the website changed. [GitHub’s publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#troubleshooting-publishing-from-a-branch).

**Exact fix:** Retain the existing branch publisher, give the publishing jobs `pages: write`, and explicitly request a Pages build after each successful publish or removal:

```bash
GH_TOKEN="$TOKEN" gh api --method POST "repos/$REPO/pages/builds"
```

Request it on an unchanged retry too: an earlier push may have succeeded while its deployment request failed. Wait for the resulting Pages build and verify the served build before reporting publication. [GitHub’s build-request API](https://docs.github.com/en/rest/pages/pages#request-a-github-pages-build).

**Test — NOT RUN: requires an actual GitHub publish.**

After a workflow publishes a distinctly changed build, supply its resulting `gh-pages` commit and the slot. This complete, read-only test compares the served page with that commit for up to ten minutes. Run from a shell with authenticated `gh` and Node:

```javascript
// pages-served-test.mjs
// node pages-served-test.mjs OWNER/REPO PAGES_COMMIT main SITE_BASE_URL
// node pages-served-test.mjs OWNER/REPO PAGES_COMMIT pr-7 SITE_BASE_URL
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'

const [repo, sha, slot, site] = process.argv.slice(2)
assert.ok(repo && sha && slot && site, 'Supply repository, commit, slot and site URL')
assert.match(sha, /^[a-f0-9]{40}$/i)
assert.match(slot, /^(main|pr-[1-9][0-9]*)$/)

const path = slot === 'main'
  ? 'index.html'
  : `pr/${slot.slice(3)}/index.html`

const result = JSON.parse(execFileSync(
  'gh',
  ['api', `repos/${repo}/contents/${path}?ref=${sha}`],
  { encoding: 'utf8' },
))
assert.equal(result.encoding, 'base64')
const expected = Buffer.from(result.content, 'base64').toString('utf8')
const url = new URL(path, site.endsWith('/') ? site : `${site}/`)

let matched = false
let last = 'No response'
const deadline = Date.now() + 600_000
while (Date.now() < deadline) {
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    })
    const body = await response.text()
    if (response.ok && body === expected) {
      matched = true
      break
    }
    last = `Status ${response.status}; page differs from published commit`
  } catch (error) {
    last = String(error)
  }
  await delay(10_000)
}
assert.ok(matched, `Published branch never reached ${url}: ${last}`)
```

**2. P1 — Cleanup can erase another preview without establishing that it closed**

**Failure:** Save work in preview 7, then open preview 1 while preview 7’s page returns a temporary or redirected “not found” response. Four seconds later, preview 1 removes preview 7’s records and requests deletion of its documents database. This applies to Safari and Chromium.

A concrete lifecycle is closing and reopening a pull request: it is open again while its replacement preview is still building. The website’s absence is not evidence that the pull request remains closed.

**Cause:** [dataspace-boot.ts:16](D:/rr/293-astra/raptor-port/src/storage/dataspace-boot.ts:16) treats every final 404 as definite closure. Fetch follows redirects, and the response’s destination is not checked. [dataspace.ts:141](D:/rr/293-astra/raptor-port/src/storage/dataspace.ts:141) then deletes that space’s records and documents.

**Exact fix:** Stop using page availability as deletion authority. Query the corresponding pull request’s state and delete only after a successful, validated response identifies that request as closed. Preserve data on redirects, missing responses, malformed answers, rate limits and every other uncertainty. Retain the existing protections for the main link, the current preview and non-PR names.

**Tests — RUN, both FAIL.** These execute the actual initializer and cleanup in memory. Both responses deleted the other preview’s record and requested its database deletion; the main and current preview records remained intact.

Run the complete test below from the repository root using Node 24:

```javascript
// cleanup-regression.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import vm from 'node:vm'

const source = readFileSync('raptor-port/src/storage/dataspace.ts', 'utf8')
const js = stripTypeScriptTypes(source, { mode: 'transform' })
const ds = await import(
  'data:text/javascript;base64,' + Buffer.from(js).toString('base64')
)
const boot = stripTypeScriptTypes(
  readFileSync('raptor-port/src/storage/dataspace-boot.ts', 'utf8')
    .replace(/^import .* from '\.\/dataspace'\r?\n/m, '')
    .replaceAll('import.meta.env', 'ENV'),
  { mode: 'transform' },
)

function storage(entries = []) {
  const values = new Map(entries)
  return {
    get length() { return values.size },
    key: i => [...values.keys()][i] ?? null,
    getItem: k => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, String(v)),
    removeItem: k => values.delete(k),
    clear: () => values.clear(),
  }
}

for (const redirected of [false, true]) {
  test(`an unverified ${redirected ? 'redirected ' : ''}404 preserves another preview`, async () => {
    const real = storage([
      ['raptor:settings/rules', 'MAIN'],
      ['space:pr-1:raptor:a', 'OWN'],
      ['space:pr-7:raptor:a', 'SAVED'],
    ])
    const deleted = []
    const globals = {
      localStorage: real,
      sessionStorage: storage(),
      indexedDB: {
        databases: async () => [{ name: 'space:pr-7:raptor-docs' }],
        deleteDatabase: name => deleted.push(name),
      },
      addEventListener() {},
    }
    let timer
    let pending

    vm.runInNewContext(boot, {
      ENV: { VITE_DATA_SPACE: 'pr-1', BASE_URL: '/Raptor/pr/1/' },
      location: { href: 'https://seejiaokai.github.io/Raptor/pr/1/' },
      URL,
      installDataSpace: space => ds.installDataSpace(space, globals),
      pruneClosedSpaces: (...args) => {
        pending = ds.pruneClosedSpaces(...args)
        return pending
      },
      setTimeout: fn => { timer = fn },
      fetch: async () => ({
        ok: false,
        status: 404,
        redirected,
        url: redirected
          ? 'https://example.invalid/missing'
          : 'https://seejiaokai.github.io/Raptor/pr/7/index.html',
      }),
    })

    timer()
    await pending

    assert.equal(real.getItem('raptor:settings/rules'), 'MAIN')
    assert.equal(real.getItem('space:pr-1:raptor:a'), 'OWN')
    assert.deepEqual(
      { record: real.getItem('space:pr-7:raptor:a'), deleted },
      { record: 'SAVED', deleted: [] },
    )
  })
}
```

**3. P1 — A manual rebuild can publish a commit whose checks failed**

**Failure:** The newest main commit builds successfully but fails a unit or browser check. Start “GitHub link and previews” manually. The workflow selects that commit and permits publication without consulting its checks. Both browsers would receive the unchecked build once issue 1 is corrected.

**Cause:** [pages.yml:42](D:/rr/293-astra/.github/workflows/pages.yml:42) admits `workflow_dispatch` unconditionally. Its `SHA` is empty, so the check at line 65 accepts the current tip. The subsequent build is not the full check suite.

**Exact fix:** Make manual rebuilds use the same successful-check requirement as automatic publication. Resolve the exact main commit, require a completed successful check run for it, and refuse publication while its checks are missing, pending, failed or cancelled. Recheck the selected commit before publishing.

**Test — RUN, FAIL:** the actual workflow condition and selection script returned permission to publish despite the failed-check fixture. The complete test is included with finding 4 below.

**4. P1 — A notes-only merge can strand an already-checked app change**

**Failure:**

1. Merge app change A.
2. Before A’s publication selection runs, merge notes-only change B.
3. A’s checks finish successfully.
4. A’s publication is skipped because B is now main.
5. B starts no replacement check run, so the app change remains unpublished until another qualifying change or manual intervention.

Both browsers continue seeing the older main site.

**Cause:** [pages.yml:65](D:/rr/293-astra/.github/workflows/pages.yml:65) rejects A whenever the tip differs. But [deploy.yml:90](D:/rr/293-astra/.github/workflows/deploy.yml:90) excludes notes-only pushes, while the publishing workflow has no push trigger to recover this case.

**Exact fix:** Ensure every main push reaches a publication decision. One straightforward implementation is to run the checks workflow on every main push, classify notes-only changes inside it, and require successful checks covering the latest app-changing ancestor before permitting a notes-only tip to publish. Do not simply discard A while assuming B will produce an event.

**Tests for findings 3 and 4 — RUN, both FAIL.**

These use the actual workflow condition and Bash selection script. Only the output-file redirection is replaced, keeping the test read-only. GitHub responses are fixtures; no network or publishing command runs.

```javascript
// main-publication-regression.mjs
// Run from the repository root with Node and Bash installed.
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import vm from 'node:vm'
import { notesOnly } from './raptor-port/scripts/ci/checks-passed.mjs'

const yaml = readFileSync('.github/workflows/pages.yml', 'utf8')
  .replaceAll('\r\n', '\n')
const job = yaml.split('  main-link:\n')[1].split('\n  preview:')[0]
const condition = job.match(
  /    if: >-\n([\s\S]*?)\n    runs-on:/,
)[1].trim()
const guard = job.match(
  /        run: \|\n([\s\S]*?)(?=\n      -)/,
)[1]
  .replace(/^          /gm, '')
  .replaceAll('>> "$GITHUB_OUTPUT"', '>&1')

function allowed(event) {
  return vm.runInNewContext(condition, {
    github: {
      event_name: event,
      event: {
        workflow_run: {
          conclusion: 'success',
          event: 'push',
          head_branch: 'main',
        },
      },
    },
  })
}

function runGuard(sha, tip) {
  const mock = `
gh() {
  case "$*" in
    *"/commits/main"*)
      printf '%s\\n' "$TIP"
      ;;
    *)
      printf '%s\\n' '{"workflow_runs":[{"head_sha":"'"$TIP"'","event":"push","status":"completed","conclusion":"failure"}]}'
      ;;
  esac
}
`
  const bash = process.platform === 'win32'
    ? 'C:/Program Files/Git/usr/bin/bash.exe'
    : 'bash'
  const result = spawnSync(bash, ['-c', mock + guard], {
    encoding: 'utf8',
    env: {
      ...process.env,
      SHA: sha,
      TIP: tip,
      TOKEN: 'fixture',
      REPO: 'fixture/repo',
    },
  })
  assert.equal(result.status, 0, result.stderr)
  return /^go=true$/m.test(result.stdout)
}

test('manual rebuild refuses main whose checks failed', () => {
  assert.equal(
    allowed('workflow_dispatch') && runGuard('', 'b'.repeat(40)),
    false,
  )
})

test('a later notes-only merge does not strand a green app change', () => {
  assert.equal(notesOnly(['README.md']), true)

  const checks = readFileSync('.github/workflows/deploy.yml', 'utf8')
  assert.match(checks, /paths-ignore:[\s\S]*?'\*\*\.md'/)
  assert.doesNotMatch(yaml, /^  push:/m)

  const willPublish = allowed('workflow_run')
    && runGuard('a'.repeat(40), 'b'.repeat(40))

  assert.equal(
    willPublish,
    true,
    'Green A has the app change; notes-only B starts no replacement run',
  )
})
```

**Other answers to the brief**

| Question | Result of this read |
|---|---|
| Ordinary storage separation | The initializer runs before the app’s other imports. The scheduler, Leave War, Tracker, preferences, reopen note and documents use the replaced stores. I found no earlier captured store or additional worker, cookie, cache or broadcast storage path. |
| Main data | With no space configured, the initializer installs nothing. I found no direct preview write to unprefixed main keys. Browser storage capacity remains shared. |
| Cleanup and startup | Unknown responses and thrown requests preserve data; the current space and non-PR names are excluded. Cleanup is deferred and not awaited by startup. Finding 2 prevents approving its deletion rule. |
| Concurrent publishing | Slot validation and retrying a refused force-with-lease push preserve unrelated slots by inspection. The filesystem/concurrency tests were **NOT RUN** because they create repositories and files. |
| Forks and shell injection | Fork previews and removals are excluded. Branch names and titles are not interpolated into shell commands. Same-repository preview code does run in a write-permission job; this is not an isolation boundary against someone allowed to edit that code. |
| Preview bundle check | It requires the expected environment-value text. That establishes the marker’s presence, not independently that the storage initializer executed. A negative production-build test with that import removed remains **NOT RUN**. |
| Vercel | The configuration permits `main` and disables other branch names, with the ignore script as a second check. Vercel documents that any matching true rule permits deployment. [Vercel configuration documentation](https://vercel.com/docs/project-configuration/git-configuration). |
| Storage semantics | Integer indexing, counting, clearing and cache invalidation cover the app’s observed usage. The wrapper is not a complete native `Storage` replacement for property enumeration or bracket access, but I found no production caller relying on those forms. |

**Checks:** Six existing read-only tests passed: two publishing-policy tests and four Vercel tests. Additional in-memory probes passed for prefix separation, session storage, cache invalidation, clear, IndexedDB names and empty-space startup. The four regression cases above failed.

**Walk: NOT DONE** — this was the requested blind code read. Browser runs, the full suites, production builds and live publishing were **NOT RUN**; the export has no installed dependencies and the sandbox is read-only.

**Rulings:** none this session.

**Tidiness note — filed here, not fixed:** Nothing in the core prefix wrapper is clearly unnecessary. The publishing explanation is repeated across the workflow and script, and the introductory storage comment says a space is never cleared despite the cleanup below it. The long historical comments make those two current behaviours harder to distinguish than necessary.