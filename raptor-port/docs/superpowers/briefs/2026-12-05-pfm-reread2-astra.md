GPT-6 (Codex) — I read an exported copy of a3ef82bf3, reviewing fix e2ce6a71e through the-fix.diff.

**Do not approve the cleanup yet.** I found two ways it can erase a reopened preview’s saved work, and one way an open preview’s build can falsely identify itself as closed. The main-link fixes passed the focused checks I ran.

No files changed. No other reader’s report was opened. Browser and live GitHub reproductions are **NOT RUN**; the results below distinguish those from the code and shell reproductions I executed.

**1. P1 — A delayed cleanup deletes work saved after a preview reopens.**

On Windows Chromium or iPhone Safari:

1. This browser holds saved data for previews 1, 5 and 9.
2. Preview 5 closes.
3. Opening `/Raptor/pr/1/` starts cleanup. Preview 5’s closing note answers promptly; preview 9’s request remains pending.
4. Preview 5 reopens, rebuilds successfully and removes its closing note. Open `/Raptor/pr/5/` and save new work.
5. Preview 9’s request finishes. Preview 1 now deletes preview 5’s **current** records, including the new work, and requests deletion of its document database.

**Cause:** [dataspace.ts:150](D:/rr/294b-astra/raptor-port/src/storage/dataspace.ts:150) waits for every answer together. It then enumerates the keys that exist **at deletion time**, without checking whether the preview reopened or its data changed. The closing answer has no expiry or lifecycle identity.

**Executed:** Using the actual module with in-memory storage, the preservation assertion failed. Both the replacement record and a newly added record disappeared; deletion of `space:pr-5:raptor-docs` was requested. Main-link and cleanup-preview records survived.

**Fix:** Snapshot the candidate preview’s activity revision and data before asking. Every boot and save, including document writes, must advance that revision. Before deleting, acquire a lock shared with those writers and skip the **whole preview** if its revision or data changed. Process answers independently with a timeout, rather than retaining an early closing answer behind an unrelated request. A bare closing note must also be checked against the current lifecycle; a timestamp alone does not establish that a request remains closed.

Complete regression test, to add to `dataspace.test.ts` using its existing imports and helper. **This Vitest form is NOT RUN; its equivalent against the actual module failed in memory.**

```ts
it('preserves work saved after a closing answer but before cleanup', async () => {
  const real = fakeStorage()
  real.setItem('raptor:x', 'MAIN')
  real.setItem('space:pr-1:x', 'OWN')
  real.setItem('space:pr-5:x', 'OLD')
  real.setItem('space:pr-9:x', 'OTHER')

  let release!: (value: boolean | null) => void
  const slow = new Promise<boolean | null>(r => { release = r })
  let answered!: () => void
  const seen = new Promise<void>(r => { answered = r })
  const deleted: string[] = []
  const idb = {
    databases: async () => [{ name: 'space:pr-5:raptor-docs' }],
    deleteDatabase: (name: string) => { deleted.push(name); return {} },
  } as unknown as IDBFactory

  const cleaning = pruneClosedSpaces('pr-1', real, idb, async space => {
    if (space === 'pr-5') {
      answered()
      return closedAnswer({ ok: true, status: 200 }, CLOSED_NOTE)
    }
    return slow
  })

  await seen
  // PR 5 has reopened and rebuilt; its closing note is now gone.
  real.setItem('space:pr-5:x', 'NEW AFTER REOPEN')
  real.setItem('space:pr-5:new', 'NEW RECORD')
  release(null)
  await cleaning

  expect(real.getItem('space:pr-5:x')).toBe('NEW AFTER REOPEN')
  expect(real.getItem('space:pr-5:new')).toBe('NEW RECORD')
  expect(deleted).toEqual([])
  expect(real.getItem('raptor:x')).toBe('MAIN')
  expect(real.getItem('space:pr-1:x')).toBe('OWN')
})
```

**2. P1 — Re-running an obsolete job can recreate a false closing note, or remove a genuine one.**

Two complete reproduction cases:

| Case | Steps | Required result | Current result |
|---|---|---|---|
| Reopened preview wrongly closed | Close a disposable PR; reopen it; wait for its preview to rebuild; save fresh work; re-run its **old closing workflow**; open another preview in the same browser. | Re-run does nothing; reopened preview and saved work survive. | Old job replaces the reopened build with a closing note. Another preview treats it as closed and deletes its data. |
| Closed preview loses its note | Let an open PR become notes-only; close it and wait for its closing note; re-run the **old notes-only workflow**. | Closing note remains. | Old job executes `--remove`, deleting the note. Later cleanups cannot identify this closed preview. |

Use disposable previews under `/Raptor/pr/<number>/`, in Chromium and Safari. **Live workflow/browser tests: NOT RUN.**

GitHub permits old runs to be re-run and retains their original event references; this is an ordinary supported operation. [GitHub’s re-run documentation](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)

**Cause:** [pages.yml:255](D:/rr/294b-astra/.github/workflows/pages.yml:255) writes the closing note based on the historical event. The notes-only removal at [pages.yml:214](D:/rr/294b-astra/.github/workflows/pages.yml:214) has the corresponding problem. Neither checks the PR’s current state. The shared concurrency group prevents simultaneous jobs; it does not make an obsolete event current.

**Executed:** I ran both actual shell bodies with a mocked GitHub answer and an intercepted publisher. The closing body still invoked `--close` when the PR was now open; the notes-only body still invoked `--remove` when it was now closed. Running the actual file-placement function against an in-memory filesystem confirmed the resulting marker changes.

**Fix:** Immediately before a preview mutation, fetch the PR’s current state. Permit `--close` only while it is closed; permit publishing or notes-only removal only while it is open and the event’s head matches its current head. Failed lookups must leave files untouched. Revalidate when retrying a refused push, and reject obsolete lifecycle operations rather than retrying them over newer state.

Complete failing shell test, run from the copy’s root through Node’s module-mode stdin. **Executed: failed both cases.** It intercepts publication and writes no repository files.

```js
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'

const y = readFileSync('.github/workflows/pages.yml', 'utf8')
  .replaceAll('\r\n', '\n')

function body(name) {
  const start = y.indexOf('      - name: ' + name)
  assert.ok(start >= 0)
  const rest = y.slice(start)
  const end = rest.slice(1).search(/\n      - |\n  [a-z-]+:/)
  const step = end < 0 ? rest : rest.slice(0, end + 1)
  return step.split('        run: |\n')[1].split('\n')
    .map(line => line.replace(/^          /, '')).join('\n')
}

const mocks = `gh() {
  case "$*" in
    *'-q .state'*) printf '%s' "$LIVE_STATE";;
    *'-q .head.sha'*) printf '%s' "$LIVE_SHA";;
    *) printf '{"state":"%s","head":{"sha":"%s"}}' "$LIVE_STATE" "$LIVE_SHA";;
  esac
}
node() { printf 'MUTATION %s\\n' "$*"; }
`

const failures = []
for (const [name, state] of [
  ['Remove pr/<number>/', 'open'],
  ['Publish under pr/<number>/ (or take it down when the change is notes only)',
    'closed'],
]) {
  const r = spawnSync(
    'C:/Program Files/Git/usr/bin/bash.exe',
    ['--noprofile', '--norc', '-s'],
    {
      input: mocks + body(name),
      encoding: 'utf8',
      env: {
        ...process.env, TOKEN: 'fake', REPO: 'test', PR: '5',
        SHA: 'a'.repeat(40), LIVE_SHA: 'b'.repeat(40),
        LIVE_STATE: state, CODE: 'false',
        GITHUB_STEP_SUMMARY: '/dev/null',
      },
    },
  )
  assert.equal(r.status, 0, r.stderr)
  if (/MUTATION .*--(?:close|remove)/.test(r.stdout)) failures.push(name)
}
assert.deepEqual(failures, [], 'obsolete events must not mutate previews')
```

**3. P2 — An open build can publish the supposedly reserved closing note.**

A never-closed PR can contain `raptor-port/public/closed.txt` with `pull request closed`. Its preview build can then contain both the app and that file. Opening another preview in the same browser makes the cleanup accept the file as closure evidence and delete the open preview’s saved data.

This requires the crafted build artifact specified in question 1; I found no such file in the supplied build inputs.

**Cause:** [pages-publish.mjs:61](D:/rr/294b-astra/raptor-port/scripts/pages-publish.mjs:61) copies the complete build into the preview folder without reserving `closed.txt`. [dataspace.ts:125](D:/rr/294b-astra/raptor-port/src/storage/dataspace.ts:125) cannot distinguish those bytes from the closing job’s bytes.

**Executed:** The actual file-placement function, using an in-memory filesystem, published the open app and closing note together. The assertion that an open build must not publish closure evidence failed.

**Fix:** Reject a build containing root-level `closed.txt` before changing any published files. Reserve this name for `--close`, with a regression test at the public publisher entry point.

Add this complete test to `pages-publish.test.mjs`, using its existing `world` helper. **Filesystem integration form: NOT RUN.**

```js
test('an open preview cannot publish the reserved closing note', () => {
  const w = world()
  try {
    const good = w.build('good', { 'index.html': 'OPEN PREVIEW' })
    publish({ remote: w.remote, slot: 'pr-5', dist: good, sleep: noSleep })

    const bad = w.build('bad', {
      'index.html': 'OPEN PREVIEW',
      'closed.txt': CLOSED_NOTE + '\n',
    })
    assert.throws(() => publish({
      remote: w.remote, slot: 'pr-5', dist: bad, sleep: noSleep,
    }), /closed\.txt|reserved/i)
    assert.equal(w.read('pr/5/index.html'), 'OPEN PREVIEW')
    assert.ok(!w.files().includes('pr/5/closed.txt'))
  } finally {
    w.done()
  }
})
```

**Question 5 — The fallback test has a demonstrated coverage hole.**

The test at [pages-publish.test.mjs:245](D:/rr/294b-astra/raptor-port/scripts/pages-publish.test.mjs:245) checks for text, not execution. Replacing:

```bash
then out=$(decide "$best"); fi
```

with:

```bash
then :; fi
```

leaves all its assertions passing, although the surviving older run no longer publishes the newer checked commit.

**Executed:** All three existing assertions passed against that in-memory mutation. Executing the mutated shell body returned `go=false` in the older-run/newer-checked-tip scenario; the actual body returned `go=true`.

**Fix:** Execute the extracted shell step with mocked GitHub responses and assert both `go=true` and the newer SHA. Keep failure cases for unavailable comparison, unavailable successful-run lookup, and an unchecked newer app change. The added rename and equal-tree assertions do exercise their respective fixes; this criticism is specifically about the fallback wiring test.

**Answers to the remaining questions and limits**

- **Main link and cleanup preview:** I found no deletion route to their correctly named stores. The prefix checks exclude the main link, and the cleanup excludes its own preview.
- **Missing pages, ordinary 404 pages, redirects and errors:** These now preserve data. A normal mid-republish absence also preserves it. The open-preview/notes-only fault described in the brief is closed.
- **Old answers:** `no-store` avoids the browser HTTP cache; it does not prove that a response reflects the PR’s current lifecycle. An old closing response remains indistinguishable from a current one. I did not reproduce stale GitHub Pages delivery or a service-worker interception, and found no service-worker registration in the searched app source. [Fetch cache-mode specification](https://fetch.spec.whatwg.org/#concept-request-cache-mode)
- **Startup:** Cleanup is delayed and not awaited by startup. I found no new startup-blocking path. However, one unfinished request holds up all cleanup, and the eventual synchronous deletion can run after the person starts working.
- **Marker preservation:** A normal reopen rebuild removes the old note. Main publishing preserves `pr/`; another preview changes only its own folder. Finding 2 concerns obsolete operations on the **same** preview.
- **Closing job imports:** The additional checkout includes the current imported helper. The focused import-coverage test passed.
- **Main-link decision:** Eight focused shell scenarios passed: fallback to the checked tip, manual rebuild, refusal of unchecked later code, rename detection, equal-tree acceptance, and three lookup-failure cases. I found no new unchecked-publication or rollback path. Failed required lookups stop or refuse publication rather than authorize it.
- **Injection and permissions:** No new direct `${{ }}` interpolation into shell code and no new permission grant appeared in this fix. The existing push lease protects different previews from overwriting each other; it does not solve finding 2.
- **Checks run:** Six selected existing publisher tests passed. The normal filesystem publication tests, Vitest suite, production build, Safari/Chromium walks and live deployment checks were not run.

**Tidiness note, filed here only:** The cleanup still uses the name `exists` although it now answers whether a PR closed, and an existing test still says “not found.” The closing-note text is duplicated, but the agreement test makes that duplication deliberate. No further removal is recommended.

Rulings: none this session.

