GPT-6 (Codex) — read an exported copy of `2519b89ce`, reviewing fix `78a3b098c` through `the-fix.diff`.

**I would not approve the fix yet. Four findings remain, including one that can erase another open preview’s saved work.** No files were changed.

1. **[P1] A temporarily missing page can erase an open preview’s saved data.**

   In Safari or Chromium, save work in preview 5. A notes-only revision removes its page; then an app revision starts rebuilding it. While that build is pending, open preview 1. Its cleanup receives an ordinary “not found” answer for preview 5 and removes preview 5’s records and requests deletion of its documents.

   The redirect fix works, but an unredirected missing page still does not establish that the pull request is closed. The workflow itself creates this missing-page state for open pull requests.

   Cause: [dataspace.ts:119](/D:/rr/294-astra/raptor-port/src/storage/dataspace.ts:119) treats that answer as permission to delete; [dataspace-boot.ts:22](/D:/rr/294-astra/raptor-port/src/storage/dataspace-boot.ts:22) checks only the page’s availability.

   **Exact fix:** require a successful, authoritative check that the corresponding pull request is closed before permitting deletion. Preserve data when it is open, being republished, or its status cannot be established. A page response alone must not authorise deletion.

   **Reproduced in the focused test:** the saved value disappeared and the documents database was selected for deletion. Browser reproduction: **NOT RUN**.

2. **[P2] Closing a preview now fails before removing its page.**

   The fix adds a local dependency to the publishing script, but the closing job downloads only the publishing script. Once this reaches main, closing or merging a pull request starts a job that cannot load its dependency. Its preview remains served, so browser cleanup also continues treating its data as live.

   Cause: the new import at [pages-publish.mjs:28](/D:/rr/294-astra/raptor-port/scripts/pages-publish.mjs:28), absent from the closing job’s download list at [pages.yml:226](/D:/rr/294-astra/.github/workflows/pages.yml:226).

   **Exact fix:** include `/raptor-port/scripts/ci/` in that job’s sparse checkout, as the new main-link job already does. Test loading the publisher from the closing job’s actual file selection.

   **Reproduced:** the dependency-coverage test fails. Hosted closing workflow: **NOT RUN**. This affects both browsers equally.

3. **[P2] Notes changed and then restored can still strand a checked app build.**

   Let app commit A’s checks run. Merge a notes-only change B, then a notes-only change C restoring those notes. A passes while C is main’s tip. Comparing A with C correctly produces an ahead comparison with no changed files.

   The new decision rejects that empty list. Neither notes-only merge starts another check, so the main link can remain on the app build before A indefinitely.

   Cause: [pages-publish.mjs:133](/D:/rr/294-astra/raptor-port/scripts/pages-publish.mjs:133) passes the empty comparison to a helper that deliberately rejects empty input. The new test explicitly expects this rejection.

   **Exact fix:** distinguish a valid comparison showing identical contents from missing comparison data. Accept the former—or verify equal tree identifiers—while continuing to reject missing or malformed answers.

   **Reproduced:** the decision returns “do not publish” for this case. Hosted merge sequence: **NOT RUN**. The stale main link affects both browsers.

4. **[P2] An older successful re-run can displace the newest publisher, then publish nothing.**

   Concrete order:

   - A main-link publishing job is running.
   - Newest commit B passes; B’s publishing job waits.
   - An older commit X’s re-run finishes successfully and queues another publishing job.
   - GitHub replaces pending B with X. This happens even with `cancel-in-progress: false`; that setting protects the running job, not the pending one. [GitHub concurrency documentation](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)
   - X’s job sees app changes between X and B and declines publication, assuming B’s own job will publish it. That job has already been cancelled.

   Cause: [pages.yml:77](/D:/rr/294-astra/.github/workflows/pages.yml:77) looks up the newest successful check only for a manual rebuild. A completion event keeps its potentially stale commit.

   **Exact fix:** resolve the newest eligible successful main check when every publishing job actually starts, including completion-triggered jobs, then apply the ancestry/content decision. Do not depend on a pending publisher surviving.

   **Reproduced:** the actual workflow decision, executed with mocked GitHub answers, declines to publish an already-successful current tip. The equivalent manual invocation publishes it. Real GitHub queue sequence: **NOT RUN**.

The remaining checks found no demonstrated crossing of saved values between links. The focused controls preserved the main link, the current preview, neighbouring preview numbers and non-preview names. Redirects, server errors and offline failures preserved data. Cleanup is scheduled separately from startup, so its network wait does not block startup.

The preview guard now checks for separation-code text rather than the build setting alone. I found no concrete bypass in this snapshot, but did not build and run the production bundle. The first-import test pins source order only. No new shell-expression injection or fork write permission was introduced by these changed lines.

Three existing focused tests passed. The four regression checks below failed. The changed guard tests mostly inspect workflow text; they do not exercise its downloaded file set or pending-job replacement.

Run this complete reproduction from the copy’s root in PowerShell, using Node 24 and Git Bash. It writes no files:

```powershell
@'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mainLinkGo } from './raptor-port/scripts/pages-publish.mjs';

const yaml = readFileSync('.github/workflows/pages.yml', 'utf8')
  .replaceAll('\r\n', '\n');
const code = stripTypeScriptTypes(
  readFileSync('raptor-port/src/storage/dataspace.ts', 'utf8'),
  { mode: 'transform' }
);
const { pruneClosedSpaces, servedAnswer } = await import(
  'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
);

function storage() {
  const m = new Map();
  return {
    get length() { return m.size },
    key(i) { return [...m.keys()][i] ?? null },
    getItem(k) { return m.get(k) ?? null },
    setItem(k, v) { m.set(k, String(v)) },
    removeItem(k) { m.delete(k) },
    clear() { m.clear() },
  };
}

test('F1: an open preview awaiting republication keeps its saved data', async () => {
  const s = storage();
  const key = 'space:pr-5:raptor:settings/rules';
  s.setItem(key, 'SAVED');
  const deleted = [];
  const idb = {
    databases: async () => [{ name: 'space:pr-5:raptor-docs' }],
    deleteDatabase: name => deleted.push(name),
  };
  // PR 5 is open. Notes-only removed its page; an app revision is building.
  await pruneClosedSpaces('pr-1', s, idb, async () =>
    servedAnswer({ ok: false, status: 404, redirected: false }));
  assert.deepEqual(
    { saved: s.getItem(key), deleted },
    { saved: 'SAVED', deleted: [] }
  );
});

test('F2: the close job includes the publisher local imports', () => {
  const job = yaml.slice(yaml.indexOf('\n  remove-preview:'));
  const sparse = /sparse-checkout: \|\n([\s\S]*?)(?=\n      -)/.exec(job)[1]
    .split('\n').map(s => s.trim());
  const publisher = readFileSync('raptor-port/scripts/pages-publish.mjs', 'utf8');
  for (const [, relative] of publisher.matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)) {
    const path = '/raptor-port/scripts/' + relative;
    assert.ok(sparse.some(p =>
      p === '/*' || p === path || (p.endsWith('/') && path.startsWith(p))
    ), 'Close-job checkout is missing ' + path);
  }
});

test('F3: notes changed then restored do not strand the checked app', () => {
  const a = 'a'.repeat(40), c = 'c'.repeat(40);
  assert.deepEqual(mainLinkGo({
    runSha: a,
    tipSha: c,
    compare: { status: 'ahead', ahead_by: 2, total_commits: 2, files: [] },
  }), { go: true, sha: c });
});

test('F4: a late old-success event publishes the current successful main', () => {
  const start = yaml.indexOf('        run: |', yaml.indexOf('        id: newest'));
  const end = yaml.indexOf('\n      - if:', start);
  // Preserve the decision; capture its output instead of writing a file.
  const step = yaml.slice(start, end).split('\n').slice(1)
    .map(s => s.slice(10)).join('\n')
    .replace(' >> "$GITHUB_OUTPUT"', '');
  const mock = `gh() {
    case "$2" in
      repos/test/commits/main) printf '%s\\n' "$MOCK_TIP" ;;
      repos/test/actions/workflows/deploy.yml/runs*) printf '%s\\n' "$MOCK_PASSED" ;;
      repos/test/compare/*) printf '%s\\n' "$MOCK_COMPARE" ;;
      *) return 2 ;;
    esac
  }
`;
  const tip = '2'.repeat(40);
  const bash = process.platform === 'win32'
    ? 'C:/Program Files/Git/bin/bash.exe' : 'bash';
  const r = spawnSync(bash, ['--noprofile', '--norc'], {
    input: mock + step,
    encoding: 'utf8',
    env: {
      ...process.env, REPO: 'test', TOKEN: '', SHA: '1'.repeat(40),
      MOCK_TIP: tip, MOCK_PASSED: tip,
      MOCK_COMPARE: JSON.stringify({
        status: 'ahead',
        files: [{ filename: 'raptor-port/src/main.tsx' }],
      }),
    },
  });
  assert.equal(r.status, 0, r.stderr || r.error?.message);
  assert.match(r.stdout, new RegExp('go=true\\nsha=' + tip));
});
'@ | node --input-type=module
```

Walk: **NOT DONE**—this was the independent, read-only re-read. Full suites and production-browser checks were not run. Rulings: none this session.

Tidiness note, for the host to file: the changed deployment comment says previews wait for checks, while the preview workflow explicitly builds before checks finish. Correct that contradiction. The new boot comment also embeds previous readers’ conclusions; retain the load-order requirement and its testable reason instead. No other unnecessary duplication identified in the changed executable lines.

