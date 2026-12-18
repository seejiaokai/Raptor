Opus 5.5 (claude-opus-5-5), fresh blind reader — read 33e8c601f (diff e2ce6a71e..33e8c601f; HEAD c13e7b235 has no change to these files)

# [PAGES-FOLLOWS-MAIN] third narrow re-read — report

Scope: `git diff e2ce6a71e 33e8c601f -- .github raptor-port/scripts/pages-publish.mjs raptor-port/scripts/pages-publish.test.mjs raptor-port/src`, plus the whole of the four changed source files for context. Rulings read: D3353, D3355, D3356 full rows.

Ran: `node --test scripts/pages-publish.test.mjs` — 16/16 pass. `npx vitest run src/storage/dataspace.test.ts` — 22/22 pass. Two throwaway tests written under the scratchpad (below), both fail today as described.

**Findings: 3, all Low.** No High or Medium. Each fix in the two commits closes the fault it names; none of the three below is a regression the fixes opened — they are gaps the fixes' own comments claim closed.

---

## F1 (Low) — the 8-second give-up counts only the page's active time; a suspended phone tab can still act on a stale "closed" answer

**Concrete failure (iPhone, Safari):**
1. Pull request 5 is closed; `pr/5/closed.txt` reads "pull request closed". His phone still holds `space:pr-5:` data.
2. He opens the preview of pull request 1. Four seconds later its clean-up asks for `pr/5/closed.txt`.
3. Before the answer is handled, he switches to another app or another Safari tab. iOS suspends the page; the response is held by the network side.
4. Meanwhile pull request 5 is reopened and rebuilt (a few minutes of CI). He opens its preview and saves new work under `space:pr-5:`.
5. He returns to pull request 1's tab. The held "closed" answer is delivered; `AbortSignal.timeout(8000)` has not fired, because (MDN, AbortSignal.timeout) its timer "counts active time rather than elapsed time" and is paused while the document is suspended / in the back-forward cache — and even where it does count wall time, on resume the timer and the completed fetch are both ready and their order is not guaranteed.
6. `pruneClosedSpaces` removes every `space:pr-5:` key and its documents drawer — the new work saved after the reopen.

**Cause:** `raptor-port/src/storage/dataspace-boot.ts` line 24 relies on `AbortSignal.timeout(8000)` alone; `raptor-port/src/storage/dataspace.ts` lines 152–165 act on whatever `exists` returns, whenever it returns. The comment on boot line 23 ("so no answer is ever acted on late") overclaims.

Chromium on the PC: a normal background tab keeps running and the bound holds; a frozen/discarded tab (Memory Saver, tab freezing) is the same shape as Safari. Older Safari without `AbortSignal.timeout` (before iOS 16): `exists` throws, caught → null → nothing removed — safe, the clean-up simply never runs there.

A given-up check does remove nothing: an abort rejects `fetch` or `r.text()` → caught in `pruneClosedSpaces` → `null` → `return`. Confirmed by reading.

**Fix:** bound the answer by wall-clock time where it is used, not only by the abort signal. In `dataspace-boot.ts`:
```ts
const exists = async (other: string): Promise<boolean | null> => {
  const asked = Date.now()
  const r = await fetch(new URL('../' + other.slice('pr-'.length) + '/closed.txt', base), { cache: 'no-store', signal: AbortSignal.timeout(8000) })
  const answer = closedAnswer(r, r.ok && !r.redirected ? await r.text() : null)
  return Date.now() - asked > 8000 ? null : answer   // a late answer — the tab slept — is "could not tell"
}
```
(Or pass `now` into `pruneClosedSpaces` and check there, so it is unit-testable without the boot module.) Keep the signal too: it frees the connection.

**Failing test (RUN — fails today; it pins the clean-up having no wall-clock bound of its own, which is what the fix should add if it is put in `pruneClosedSpaces`):** `C:\Users\User\AppData\Local\Temp\claude\s\852653662772\scratchpad\opus-reread3\late-answer.test.ts`
```ts
import { describe, it, expect, vi } from 'vitest'
import { pruneClosedSpaces } from '<raptor-port>/src/storage/dataspace'
function fakeStorage(): Storage { const m = new Map<string, string>(); return { get length() { return m.size }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, String(v)) }, removeItem: (k: string) => { m.delete(k) }, clear: () => m.clear() } as Storage }
describe('F1', () => {
  it('a "closed" answer that arrives minutes after it was asked removes nothing', async () => {
    vi.useFakeTimers()
    const real = fakeStorage()
    real.setItem('space:pr-5:x', 'OLD')
    let answer!: (v: boolean | null) => void
    const cleaning = pruneClosedSpaces('pr-1', real, null, () => new Promise(r => { answer = r }))
    await Promise.resolve()
    vi.setSystemTime(Date.now() + 10 * 60 * 1000)          // the tab slept; PR 5 reopened; new work saved
    real.setItem('space:pr-5:x', 'NEW AFTER REOPEN')
    answer(false)                                          // the stale "closed" delivered on wake
    await cleaning
    vi.useRealTimers()
    expect(real.getItem('space:pr-5:x')).toBe('NEW AFTER REOPEN')   // FAILS today: removed
  })
})
```
Run: from `raptor-port/`, `npx vitest run --config <scratchpad>/opus-reread3/vitest.config.mjs --root <scratchpad>/opus-reread3`. Result today: 1 failed (the key is null). If the fix goes in `dataspace-boot.ts` instead, the host would need a small seam (e.g. export a `makeExists(fetch, now)`) to test it the same way.

---

## F2 (Low) — an open pull request can keep its closing note: the note is taken down only by a "reopened" run, and a push right after reopening cancels that run

**Concrete failure:**
1. Pull request 5 closed → `pr/5/closed.txt` written.
2. He (or a chat) reopens it and pushes within the next ~10–20 seconds (e.g. a fix that was waiting).
3. The push's `synchronize` run joins concurrency group `ghlink-pr-5` with `cancel-in-progress: true` and cancels the `reopened` run before it reaches "Take the closing note down" (that step comes after checkout and "What changed").
4. The `synchronize` run has no note step (`if: github.event.action == 'reopened'`). Its build fails (a type error, a failing build — the publish step is then skipped).
5. Result: pull request 5 is open, and `pr/5/closed.txt` still says closed — until a later push builds. The run is red, but nothing says the note is still there. Every other preview opened meanwhile removes pull request 5's saved data (the data saved before the close — the preview page itself has no app until a build lands, so no newer data is at risk). The step's own comment ("or for good, if the build fails") is true only when the reopen run itself reaches the step.

Also the same shape: a reopened run whose live-state check sees a push that already landed ("not at this push any more") exits the note step without removing the note, leaving it to the push's run — same gap if that build fails.

**Cause:** `.github/workflows/pages.yml` line 180 (`- if: github.event.action == 'reopened'`), lines 180–193.

**Fix:** run the note take-down on every non-closing preview run, and make it remove ONLY the note (so a live preview is not taken down while it rebuilds, and an unchanged branch makes no push — `publishOnce` already returns 'unchanged' when the tree is the same):
- `pages-publish.mjs`: add an `--unclose` mode — `applySlot` with `unclose: true` does `rmSync(join(work, dir, 'closed.txt'), { force: true })` and, if the folder is then empty, removes it; refused for the main slot.
- `pages.yml`: drop the `if: github.event.action == 'reopened'` from the step, keep its live check (`open $SHA`), and call `--unclose` instead of `--remove`.

**Failing test (RUN — fails today):** `C:\Users\User\AppData\Local\Temp\claude\s\852653662772\scratchpad\opus-reread3\note-on-every-push.test.mjs`
```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const repo = '<checkout>'
test('every non-closing preview run takes a closing note down before it installs and builds', () => {
  const yml = readFileSync(repo + '/.github/workflows/pages.yml', 'utf8').replace(/\r\n/g, '\n')
  const preview = yml.slice(yml.indexOf('\n  preview:'), yml.indexOf('\n  remove-preview:'))
  const early = preview.slice(0, preview.indexOf('npm ci'))
  const at = early.indexOf('closing note taken down')
  assert.ok(at >= 0, 'a note step exists before the build')
  const step = early.slice(early.lastIndexOf('      - ', at), at)
  assert.doesNotMatch(step, /if: github\.event\.action == 'reopened'/, 'the note step must not run on reopen only')
})
```
Result today: fails with "the note step must not run on reopen only". (A behavioural companion, NOT RUN: `runStep('Take the closing note down', { PR: '5', SHA: S, LIVE: 'open ' + S })` with a world whose `pr/5/` holds a build and no note must make no push / leave `pr/5/index.html`; with only `closed.txt` it must leave no `pr/5/closed.txt`.)

---

## F3 (Low) — the live-state check compares the pull request's head only, not the trial merge: a re-run of an older run can put a build of older `main` back over a newer one

**Concrete failure:**
1. Pull request 5 at head S. Run X (synchronize S) builds GitHub's trial merge of S into `main` at M1, publishes.
2. The pull request is closed and reopened without a push. Run Y (reopened, head S) builds the trial merge with `main` at M2 (newer: say an app merge landed) and publishes.
3. Someone presses "Re-run" on run X. A re-run keeps X's original event and `github.sha` (the M1 trial merge). The publish step's check reads `open S` = `open $SHA` → passes → publishes the M1 build over Y's M2 build.
4. The preview now shows pull request 5 against older `main`, with nothing to tell — the run is green — until the next push.

Rare (needs a manual re-run of an older run with an unchanged head), and the pull request's own change is still the one shown; what goes backwards is the `main` underneath it.

**Cause:** `.github/workflows/pages.yml` lines 230–231 (and the same check at 190–191): the gate is `.state + " " + .head.sha`; the run's identity (its trial-merge commit / run id) is not compared with what is already published.

**Fix:** stamp each preview folder with the run that built it and refuse to publish over a newer one. A re-run keeps its `github.run_id` (only `run_attempt` grows), and run ids only grow, so: pass `--run-id "$RUN_ID"` (`RUN_ID: ${{ github.run_id }}` in env) to `pages-publish.mjs`; `applySlot` reads `pr/<n>/.run-id` if present and throws (or `publishOnce` returns 'unchanged') when it is greater than this run's id; it writes `.run-id` with the build. Equal id (re-run of the newest run) still publishes.

**Failing test (NOT RUN — needs the fix's `runId` option to exist):**
```js
test('a re-run of an older run never publishes over a newer run\'s build', () => {
  const w = world()
  try {
    publish({ remote: w.remote, slot: 'pr-5', dist: w.build('new', { 'index.html': 'M2' }), runId: 200, sleep: noSleep })
    publish({ remote: w.remote, slot: 'pr-5', dist: w.build('old', { 'index.html': 'M1' }), runId: 100, sleep: noSleep })
    assert.equal(w.read('pr/5/index.html'), 'M2')
  } finally { w.done() }
})
```

---

## The five questions, answered

1. **Clean-up removing the wrong data / acting late.** The main link's keys carry no `space:` name and the `PR_SPACE` pattern needs `space:pr-<n>:`; its own space is excluded (`m[1] !== own`); an open preview's data goes only if `pr/<n>/closed.txt` serves the exact note with status 200 and no redirect — the new `checkDist` refusal stops a build from shipping that file, and only the closing job writes it. Each answer is now acted on as it arrives (the new test fails on the old `Promise.all`-then-act code — not hollow). Deletion per space is synchronous after its answer, so two answers cannot interleave. Late: see F1 (suspension). The 8-second give-up works in Chromium (103+) and Safari (16+); a given-up check removes nothing; on Safari before 16 the clean-up never removes anything.
   *Could not confirm (not counted):* whether GitHub Pages' CDN can serve a cached `closed.txt` for a few minutes after a reopen takes it down (Pages sends `max-age=600`; `cache: 'no-store'` only bypasses the browser's cache and adds `Cache-Control: no-cache` to the request, which a CDN may ignore). If it can, a preview opened shortly after a reopen could read the old note. Cheap hardening either way: add a cache-busting query (`closed.txt?t=${Date.now()}`) — Pages ignores the query and the CDN keys on it.

2. **Preview left wrong for good.** Close vs. a running build: the shared concurrency group cancels the build; the closing run's live check then sees `closed`. Close/reopen races: each run re-reads the live state, so whichever runs last acts on the truth. Re-runs of old runs: blocked by the head check — except F3 (older trial merge). Failed lookup: `live=$(...)` under `set -e` fails the step → red run, nothing changed (the tests pin it). Push refused: `publish` re-fetches up to five times; a close in that window cancels the run and the closing run runs after. Gaps: F2 (open with a note, after a cancelled reopen run + failed build); a red closing run leaves a closed pull request with no note until re-run — red and visible, so acceptable. The only green-but-stale exits are the "not at this push any more" / "open again" exits, and each is followed by the run for the newer state (except F3).

3. **Permissions.** `pull-requests: read` covers `GET /repos/{r}/pulls/{n}`; `actions: read` covers the workflow-runs list; compare / commits / git/commits are covered by `contents`. Both additions are read-only; nothing gains more than it needs. (Unchanged and out of scope: the preview job holds `contents: write` while it runs the pull request's own `npm ci`/build; the token is not given to those steps and `persist-credentials: false`; only same-repo pull requests get previews.)

4. **Main link.** The `2>/dev/null) || rt=''` change and the `TREE_ID` test each close the "two failed lookups look equal" fault on their own (belt and braces); so the new bash test fails only when both are removed (each alone is enough) — fine, not hollow. No path left to publish an unchecked app change, go backwards (tip is monotonic, runs serialised) or stay behind beyond "until the next merge whose checks pass" (as designed).

5. **Injection / races / hollow tests.** No `${{ }}` inside any `run:` line in the changed steps (values come through `env:`). Concurrent writers to `gh-pages` still go through the leased push with retry. New tests: the two-sided GH_ERR test, the bash main-step test, the per-step live-state test, the `closed.txt` refusal test and the act-as-it-comes test each fail with their fix taken out. The reopen-order test and the timeout test are source-text matches: they fail if the fix is removed, but would also pass if the step were present yet never effective (F2) or if the timeout signal were created and not passed to `fetch`.

---

## Tidiness note (D489 — filed, not fixed)

- The three live-state lookups (`live=$(gh api …pulls/$PR -q …)` + the `if … exit 0`) are the same two lines three times in `pages.yml`; one small script (`pages-publish.mjs --pr-live <n> <sha> open|closed`) would hold them once and be testable directly.
- "Take the closing note down" exiting 0 on "not at this push any more" lets the job go on to install and build for nothing (the publish step re-checks); harmless, but the reason to keep going is not obvious.
- `dataspace-boot.ts` line 23's comment ("no answer is ever acted on late") overclaims (F1); `pruneClosedSpaces`' comment now carries review history ("Astra's second re-read, chat 294") inside a statement of behaviour — the history belongs in the commit.
- The timeout test (`toMatch(/AbortSignal\.timeout…/)`) checks words, not that a hung check yields "could not tell".
- `pages-publish.test.mjs`: the first bash test re-implements the step-extraction and stand-in `gh` that `runStep` provides just below it; `runStep` computes the same `indexOf` twice in one expression.
