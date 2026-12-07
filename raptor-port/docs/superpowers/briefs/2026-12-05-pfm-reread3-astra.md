GPT-6 (Codex; exact variant not exposed) — I read an exported copy of c13e7b235.

The fixes are not complete. I found two workflow gaps and a timeout gap reproduced with a suspended-clock model. No files changed; no other reader’s report was opened.

**F1 — An older re-run can cancel the only run that would update the preview.**

Cause: [pages.yml:231](/D:/rr/294c-astra/.github/workflows/pages.yml:231), combined with the shared cancellation group at lines 154–156 and 254–256.

Concrete sequence, affecting both browsers at `/Raptor/pr/5/`:

1. Preview A is published.
2. Push B starts its preview build.
3. Re-run A while B is building.
4. A cancels B, then reads “open B” and exits successfully without publishing.
5. The preview remains A until another event or manual intervention.

The skip appears in the summary, but it does not disclose that this run cancelled the update it relies on. GitHub documents both the cancellation behaviour and retention of the original event’s revision on re-runs. [Concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency), [re-runs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs).

**Exact fix:** queue both preview jobs without cancelling or replacing existing work: `cancel-in-progress: false` and `queue: max`, retaining the live-state checks. Merely changing cancellation to `false` still permits replacement of a pending job.

**Evidence:** the actual stale publishing step returned success with no publish call. The cancellation sequence was modelled from the workflow settings; **NOT RUN against live GitHub scheduling**.

**F2 — A cancelled reopen can leave an open preview marked closed indefinitely.**

Cause: [pages.yml:180](/D:/rr/294c-astra/.github/workflows/pages.yml:180) restricts early removal to `reopened`; line 191 also requires that event’s original revision.

Concrete sequence:

1. PR 5 closes, leaving `pr/5/closed.txt`.
2. It reopens at A.
3. Before its early clean-up runs, push B cancels that run.
4. B’s `synchronize` run skips early clean-up.
5. Installation or building B fails, so final publishing never removes the note.
6. Opening another preview in Safari or Chromium reads the surviving note and deletes PR 5’s saved data, although PR 5 is open.

This affects newly saved work too, so the demo-data exclusion does not apply.

**Exact fix:** reconcile the closing note before installation/building on **every open-preview event**. Check current open state independently of the event’s revision. Add a marker-only operation that removes `closed.txt` without removing an existing preview; run that operation even when a subsequent build fails.

**Evidence:** the workflow-condition model fails the preservation assertion below. **NOT RUN end-to-end on GitHub or either browser.**

**F3 — Eight seconds of active time does not prevent an old answer being accepted after suspension.**

Cause: [dataspace-boot.ts:24](/D:/rr/294c-astra/raptor-port/src/storage/dataspace-boot.ts:24).

`AbortSignal.timeout(8000)` correctly aborts a request when its timer fires. However, its timer follows active-document timing; suspension can pause it. There is no elapsed-time check after reading the response. [DOM timeout definition](https://dom.spec.whatwg.org/#dom-abortsignal-timeout), [HTML timer rules](https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#run-steps-after-a-timeout).

Concrete failure model: PR 1 starts reading PR 5’s closing note, its document is suspended, PR 5 reopens and saves new work, then the old response finishes after restoration. The unexpired active-time signal permits deletion.

**Exact fix:** retain request cancellation, but also record an elapsed-time deadline before fetching and return “could not tell” when that deadline has passed after reading the body. Invalidating outstanding checks on page suspension provides an additional safeguard.

**Evidence:** the actual callback and clean-up code deleted newly saved work when the model advanced elapsed time by 60 seconds while pausing the signal. **NOT RUN with real Safari/WebKit or Chromium suspension**; that browser confirmation remains necessary.

The new test at [dataspace.test.ts:272](/D:/rr/294c-astra/raptor-port/src/storage/dataspace.test.ts:272) is hollow as timeout evidence: changing `signal: AbortSignal.timeout(8000)` to `unused: AbortSignal.timeout(8000)` leaves it passing. I verified that mutation in memory. Replace the text search with behavioural checks for a hanging response body, abort rejection, and an answer delivered after suspension.

**Complete failing reproductions**

Run this from the exported copy’s root using Node 24 and Git Bash. It writes no files. **RUN: all three assertions failed as described.** F1–F2 model scheduling/step selection; F3 models suspended timer behaviour. They do not replace the end-to-end checks marked NOT RUN above.

```bash
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';

const yml = readFileSync('.github/workflows/pages.yml', 'utf8')
  .replace(/\r\n/g, '\n');
const preview = yml.slice(
  yml.indexOf('\n  preview:'), yml.indexOf('\n  remove-preview:'));
const A = 'a'.repeat(40), B = 'b'.repeat(40);
let failures = 0;

async function check(name, body) {
  try {
    await body();
    console.log('PASS:', name);
  } catch (e) {
    failures++;
    console.log('FAIL:', name, e.message);
  }
}

function runStep(name, live, sha) {
  const at = yml.indexOf('name: ' + name + '\n');
  assert.ok(at >= 0);
  const from = yml.indexOf('        run: |\n', at)
    + '        run: |\n'.length;
  const rest = yml.slice(from);
  const stop = rest.search(/\n {6}- |\n {2}[a-z-]+:\n/);
  const body = (stop < 0 ? rest : rest.slice(0, stop))
    .split('\n').map(l => l.replace(/^ {10}/, '')).join('\n');
  const stubs =
    'gh() { printf "%s\\n" "$LIVE"; }\n' +
    'node() { printf "PUBLISH %s\\n" "$*"; }\n';

  return execFileSync('bash', ['--noprofile', '--norc', '-s'], {
    input: stubs + body,
    encoding: 'utf8',
    env: {
      ...process.env, TOKEN: 'x', REPO: 'o/r', PR: '5',
      SHA: sha, CODE: 'true', LIVE: live,
      GITHUB_STEP_SUMMARY: '/dev/null'
    }
  });
}

await check('F1: stale rerun must not strand B', () => {
  // B is running when the old A job enters this concurrency group.
  const cancelsB = /cancel-in-progress:\s*true/.test(preview);
  const calls = runStep(
    'Publish under pr/<number>/ (or take it down when the change is notes only)',
    'open ' + B, A);
  const recoveryPublishesB = calls.includes('at ' + B.slice(0, 9));
  assert.ok(!cancelsB || recoveryPublishesB,
    'B is cancelled; A succeeds without publishing or scheduling B');
});

await check('F2: synchronize must clear the leftover closing note', () => {
  // Reopen A was cancelled before cleanup. Synchronize B will fail
  // installation, so only its pre-installation cleanup can help.
  const step = preview.split(/\n {6}- /)
    .find(s => s.includes('name: Take the closing note down'));
  assert.ok(step);
  const condition = /^if: (.+)/.exec(step)?.[1];
  const runsOnSynchronize = !condition || condition === 'true' ||
    condition === "github.event.action == 'synchronize'";
  const calls = runsOnSynchronize
    ? runStep('Take the closing note down', 'open ' + B, B) : '';
  assert.match(calls, /--remove\b|--unclose\b/,
    'the open PR retains closed.txt when installation fails');
});

const source = stripTypeScriptTypes(
  readFileSync('raptor-port/src/storage/dataspace.ts', 'utf8'),
  { mode: 'transform' });
const { pruneClosedSpaces, closedAnswer } = await import(
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const boot = readFileSync(
  'raptor-port/src/storage/dataspace-boot.ts', 'utf8');

await check('F3: an old response must preserve reopened work', async () => {
  const match = boot.match(/const exists = (async[\s\S]*?\n  })\n/);
  assert.ok(match);
  const callback = stripTypeScriptTypes(
    'const exists = ' + match[1], { mode: 'transform' })
    + '\nreturn exists;';

  let now = 0, release;
  const body = new Promise(resolve => { release = resolve; });
  // Elapsed time advances while the document's timeout is paused.
  const signal = new AbortController().signal;
  const exists = new Function(
    'base', 'closedAnswer', 'fetch', 'AbortSignal', 'Date', callback)(
    new URL('https://seejiaokai.github.io/Raptor/pr/1/'),
    closedAnswer,
    async () => ({
      ok: true, status: 200, redirected: false, text: () => body
    }),
    { timeout: () => signal },
    { now: () => now }
  );

  const data = new Map([['space:pr-5:x', 'OLD']]);
  const storage = {
    get length() { return data.size; },
    key(i) { return [...data.keys()][i] ?? null; },
    removeItem(k) { data.delete(k); }
  };

  const cleaning = pruneClosedSpaces('pr-1', storage, null, exists);
  await Promise.resolve();
  now = 60000;
  data.set('space:pr-5:x', 'NEW AFTER REOPEN');
  release('pull request closed');
  await cleaning;
  assert.equal(data.get('space:pr-5:x'), 'NEW AFTER REOPEN');
});

process.exitCode = failures ? 1 : 0;
NODE
```

The remaining review results:

- **Immediate deletion and isolation:** the targeted execution passed. A slow sibling no longer delays an answered sibling; main and own-preview keys remained untouched.
- **Main-link decision:** seven selected existing tests passed. Failed tree lookups were rejected; matching valid tree IDs were accepted. I found no additional defect in the changed main-link decision.
- **Publishing:** the reserved `closed.txt` guard is correctly placed before publishing. I found no new cross-folder loss or `${{ }}` shell-injection path in the changed lines. The temporary-repository publishing tests were **NOT RUN** under the read-only restriction.
- **Permissions:** the lookups have sufficient permissions. `actions: read` matches the workflow-list endpoint. The added `pull-requests: read` is redundant for this particular lookup because GitHub also accepts `contents: read`, already covered by `contents: write`. [Workflow-run permissions](https://docs.github.com/en/rest/actions/workflow-runs#list-workflow-runs-for-a-workflow), [pull-request permissions](https://docs.github.com/en/rest/pulls/pulls#get-a-pull-request).
- **Walk:** NOT DONE — this was the narrow read-only review. No live deployment or real-browser safety claim.
- **Rulings:** none this session.

Tidiness note, filed here only: the main-step test repeats machinery now available in `runStep`; the three live-PR lookups repeat the same shell code; historical reader attribution in several comments obscures the lasting reason for the checks. None was changed.

