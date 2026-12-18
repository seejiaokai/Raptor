Opus 5.5 (claude-opus-5-5), fresh blind reader — commit read: e2ce6a71e (`git diff e2ce6a71e~1 e2ce6a71e -- .github raptor-port/scripts raptor-port/src`), on branch claude/al-traffic-lines-268

# [PAGES-FOLLOWS-MAIN] — second narrow re-read, the fix commit e2ce6a71e

Read: the brief, the full rows D3353/D3355/D3356, the fix diff, and in whole the files it touches as they now stand
(`.github/workflows/pages.yml`, `raptor-port/scripts/pages-publish.mjs`, `raptor-port/scripts/ci/checks-passed.mjs`,
`raptor-port/src/storage/dataspace.ts` from the clean-up down, `dataspace-boot.ts`). Not opened: HANDOFF blocks,
handpass/, img/handpass/, any report, any other pfm brief.

Ran: `node --test scripts/pages-publish.test.mjs` — 11/11 pass; `npx vitest run src/storage/dataspace.test.ts` — 20/20
pass. Ran one read-only `gh api` lookup of a missing commit to confirm how `gh` behaves on an error with `-q` (below).
Throwaway tests: `C:\Users\User\AppData\Local\Temp\claude\s\852653662772\scratchpad\opus-reread2\reread2.test.mjs` —
RUN, all three fail on e2ce6a71e as described.

## Findings: 2

### F1 — MEDIUM — the main link publishes an app change whose checks did not pass when both tree lookups fail

**Failure.** Main is at T, an app merge whose own checks are still running (or failed); the checked commit C is older.
A main-link run for C (a late re-run of C's check, a hand rebuild, or the run of the merge just before T) compares C…T:
GitHub's comparison answers (status `ahead`, T's app files listed), but the two `git/commits` lookups that follow both
fail the same way — a rate limit, a secondary rate limit, a 5xx, any answer GitHub gives as a JSON error. The step
writes `go=true`, `sha=T`, and the main GitHub link (https://seejiaokai.github.io/Raptor/) is rebuilt from T — an app
change whose checks have not passed. If T's checks then fail, no later run replaces it (a failed check starts no
main-link run), so the link shows code that failed its checks until the next app merge that passes.

**Cause.** `.github/workflows/pages.yml` lines 85–86:
```
rt=$(GH_TOKEN="$TOKEN" gh api "repos/$REPO/git/commits/$1" -q .tree.sha || true)
tt=$(GH_TOKEN="$TOKEN" gh api "repos/$REPO/git/commits/$tip" -q .tree.sha || true)
```
On an error answer `gh` skips the `-q` filter and prints the error body to stdout (checked with gh 2.97.0: a missing
commit leaves `{"message":"Not Found","documentation_url":"…#get-a-commit-object","status":"404"}` in the variable,
exit 1, swallowed by `|| true`). Two failures of the same kind give the same text, so `runTree === tipTree`, both
non-empty, and `raptor-port/scripts/pages-publish.mjs` `mainLinkGo` (line 176) returns go before it ever reads the
comparison's files:
```
if (runTree && runTree === tipTree && compare && compare.status === 'ahead') return { go: true, sha: tipSha }
```
This is exactly "publishes on a failed lookup" (the brief's question 3).

**Fix (both, belt and braces).**
1. `pages-publish.mjs` `mainLinkGo`: take a tree id only when it is one —
   `const TREE = /^[0-9a-f]{40}([0-9a-f]{24})?$/` and
   `if (TREE.test(runTree) && runTree === tipTree && compare && compare.status === 'ahead') …`.
2. `pages.yml` lines 85–86: never let an error body into the variable —
   `rt=$(GH_TOKEN="$TOKEN" gh api "repos/$REPO/git/commits/$1" -q .tree.sha 2>/dev/null) || rt=''` (and the same for
   `tt`). (`cmp` on line 83 has the same shape but is harmless: an error body has no `status`, so it reads as "no".)

**Failing tests (RUN — both fail on e2ce6a71e).** The first is the unit form; the second drives pages.yml's own step
lines through bash with a fake `gh` that answers the comparison and fails both tree lookups as gh 2.97.0 does — it
writes `go=true\nsha=bbbb…` today.
```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdtempSync, chmodSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const REPO = 'C:/Users/User/projects/Raptor/.claude/worktrees/chat-259-rules-homes-84e25b'
const { mainLinkGo } = await import(pathToFileURL(join(REPO, 'raptor-port/scripts/pages-publish.mjs')).href)
const A = 'a'.repeat(40), B = 'b'.repeat(40)
const ERR = '{"message":"Not Found","documentation_url":"https://docs.github.com/rest/git/commits#get-a-commit-object","status":"404"}'

test('F1: two failed tree lookups never read as "the same contents"', () => {
  const appChange = { status: 'ahead', files: [{ filename: 'raptor-port/src/main.tsx' }] }
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: appChange, runTree: ERR, tipTree: ERR }).go, false)
})

test('F1 (through pages.yml\'s own lines): the step does not publish on failed tree lookups', () => {
  const yml = readFileSync(join(REPO, '.github/workflows/pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  const start = yml.indexOf('        run: |\n', yml.indexOf('id: newest')) + '        run: |\n'.length
  const end = yml.indexOf("      - if: steps.newest.outputs.go == 'true'")
  const body = yml.slice(start, end).split('\n').map(l => l.replace(/^ {10}/, '')).join('\n')
  const dir = mkdtempSync(join(tmpdir(), 'reread2-'))
  const gh = join(dir, 'gh')
  writeFileSync(gh, [
    '#!/usr/bin/env bash',
    'case "$2" in',
    `  */commits/main) echo ${B};;`,
    `  */compare/*) echo '{"status":"ahead","files":[{"filename":"raptor-port/src/main.tsx"}]}';;`,
    `  */git/commits/*) echo '${ERR}'; echo 'gh: Not Found (HTTP 404)' >&2; exit 1;;`,
    `  */actions/workflows/*) echo ${A};;`,
    'esac', ''].join('\n'))
  chmodSync(gh, 0o755)
  const out = join(dir, 'out.txt'); writeFileSync(out, '')
  const script = join(dir, 'step.sh'); writeFileSync(script, body)
  execFileSync('bash', [script], {
    cwd: REPO,
    env: { ...process.env, PATH: dir.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, d) => '/' + d.toLowerCase()) + ':' + process.env.PATH,
      TOKEN: 'x', REPO: 'o/r', SHA: A, GITHUB_OUTPUT: out },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  assert.doesNotMatch(readFileSync(out, 'utf8'), /go=true/)
})
```
Likelihood: low (the comparison must answer and both later lookups fail alike, within seconds). Consequence when it
happens: the main link — where he looks at what is live — shows an app change that has not passed, possibly for days.

### F2 — LOW — a reopened pull request keeps its closing note until its new build publishes, and for good if that build fails; another preview's clean-up then erases the reopened preview's saved data

**Failure.** On his iPhone (Safari) he has worked in preview 12 (`…/Raptor/pr/12/`). Pull request 12 is closed (the
closing job leaves `pr/12/closed.txt`), then reopened — say, closed by mistake. The preview job for `reopened` runs
`npm ci` and the build (several minutes) before its publish step replaces the note; if that build fails — any red build,
or the "does not keep its own saved data" check — the publish step never runs and the note stays while the pull
request is open. Any time in that window he opens another preview, e.g. 14; four seconds after it starts, its
clean-up reads `pr/12/closed.txt` → `pull request closed` → removes every `space:pr-12:` key and the
`space:pr-12:raptor-docs` drawer. Pull request 12 is open; its saved work is gone. (The brief's "one closed and reopened
and rebuilt": once rebuilt it is safe — `applySlot` empties `pr/12/` before copying, so the note never sits beside a
build; the gap is before or without the rebuild. If GitHub's page cache keeps serving the old note for a while after
the rebuild — not checked — the window is longer.)

**Cause.** `.github/workflows/pages.yml`, `preview` job (lines 157–217): on `reopened` nothing removes the note until
the publish step at line 209, which runs only after a successful install and build (lines 181–198); and on a reopen
whose change is code, nothing at all removes it if the build fails. `closedAnswer` (`dataspace.ts` 426–429) rightly
trusts the note — the note is what is stale.

**Fix.** In the `preview` job, a step right after "What changed" and before the install:
```yaml
      - if: github.event.action == 'reopened'
        name: Reopened - take the closing note down first
        env:
          TOKEN: ${{ github.token }}
          REPO: ${{ github.repository }}
        run: |
          set -euo pipefail
          export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0="http.https://github.com/.extraheader"
          export GIT_CONFIG_VALUE_0="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)"
          node raptor-port/scripts/pages-publish.mjs --slot "pr-$PR" --remove \
            --remote "https://github.com/$REPO.git" --message "Pull request $PR reopened: its closing note taken down"
```
(The `remove` path leaves nothing; a missing note reads as "could not tell", so nothing is erased.)

**Failing test (RUN — fails on e2ce6a71e).**
```js
test('F2: the preview job takes the closing note down first when a pull request reopens', () => {
  const yml = readFileSync(join(REPO, '.github/workflows/pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  const preview = yml.slice(yml.indexOf('\n  preview:'), yml.indexOf('\n  remove-preview:'))
  const early = preview.slice(0, preview.indexOf('npm ci'))
  assert.match(early, /reopened[\s\S]*pages-publish\.mjs --slot "pr-\$PR" --remove/,
    'nothing before the install and build removes pr/<n>/closed.txt on a reopen')
})
```
Likelihood: low (a close then reopen, data not yet pruned, another preview opened in the gap). Not excluded by D56: the
code going forward erases data it should keep.

## The brief's questions — what I checked and found sound

1. **The clean-up.** The main link's keys carry no `space:` name and are never matched; its own space is skipped;
   only `pr-<number>` names are touched. An open preview never closed, or taken down as notes-only, has no note → 404
   → "could not tell" → kept (the fault the commit set out to fix is closed). A preview mid-republish never holds a
   note: one parentless commit replaces the folder whole. Pages' own 404 page, a redirect, a 5xx, other words, a fetch
   or `text()` that throws: all "could not tell". No service worker in the app (searched src, vite config, public).
   `cache: 'no-store'` keeps the browser's own cache out. A crafted note is possible only through a pull request's
   own build (`public/closed.txt` in that pull request) — self-inflicted, from the repo's own writers. A closed one's
   note is written now (the job fetches `ci/` — fixed) and is never removed by a main-link or another preview's publish
   (`KEEP_AT_ROOT` keeps `pr`, each slot touches only its folder, the push is leased and retried). Start-up: unchanged
   in cost — 4 s delay, all asked at once, failures swallowed; a 404's body is not read.
2. **Note vs build.** Never side by side (`rmSync` before `cpSync`). A reopen's gap: F2. A notes-only take-down and the
   close share the `ghlink-pr-<n>` group with cancel-in-progress, so they do not run together. One residual, not filed
   as a finding because I could not show GitHub doing it: if a `synchronize` run for the same pull request were ever
   queued AFTER its `closed` run, a notes-only take-down would remove the note (the closed preview's data would then
   never be pruned) and a code one would publish a preview for a closed pull request (that last part is older than
   this commit). A cheap guard, if wanted: the preview job asks `gh api repos/$REPO/pulls/$PR -q .state` and stops when
   it is not `open`.
3. **The main link.** Never backwards: every "go" publishes main's tip, never an older commit. The re-ask uses the
   newest-created main push run whose latest attempt succeeded, and still requires only notes (or the same tree)
   between it and the tip — so an app change whose checks did not pass is never published, except through F1. Stays
   behind only while an app merge after the last checked commit has not passed (correct). The queue-replacement case
   (an older check's re-run replacing a waiting app merge's run) now publishes that merge. `set -e`: inside
   `$(decide …)` errexit is off (bash clears it in command substitutions), the failures inside are all `|| true`; the
   assignment's status is node's, which exits 0. A failed tip or best lookup stops the run red — no publish, which is
   the safe side. `printf | grep -qx` under pipefail cannot SIGPIPE here (a few bytes, written before grep reads).
   Renames: both names read (fixed). Tree-equal: sound in principle — F1 is only the error path.
4. **Injection / permissions / races.** No new `${{ }}` inside a `run:` line (the new values come through `env:` or a
   `with:` of a 40-hex sha node printed); no new write permission (the closing job already had `contents: write`); the
   publish is leased and retried, so no race loses another slot's files.
5. **Hollow tests.** Not hollow: the rename case, the tree case, the closing-note publish test, the "every job fetches
   what the publish step imports" test (it fails with `ci/` taken out of the closing job), the `closedAnswer` cases.
   Thin: the re-ask test and the close/notes-only test are text pins on pages.yml — they fail if the lines are deleted
   but not if the logic around them is wrong (e.g. the re-ask's answer discarded); and no test checks that pages.yml
   passes `RUN_TREE`/`TIP_TREE` to the script at all — the tree branch could be disconnected and every test would stay
   green. F1's second test above shows the shape of a behaviour test of the step (bash and a fake `gh`), which would
   cover both.

## Tidiness note (filed, not fixed — D489)

- `CLOSED_NOTE` is written twice (`dataspace.ts`, `pages-publish.mjs`), held together by a text test — acceptable,
  but one is a copy.
- `closedAnswer` now returns only `false` or `null`, yet `pruneClosedSpaces`'s comment and the `exists` name still
  speak of "true (open)"; the callback would read more plainly as `isClosed` returning true / null.
- `closedAnswer`: `!r.ok || r.status !== 200` — the first test is covered by the second; and `dataspace-boot.ts`
  repeats `r.ok && !r.redirected` to decide whether to read the body, a second copy of the same rule.
- The `decide()` block's comments (pages.yml 91–93) cite review rounds more than they explain; the step is harder to
  read than it needs to be.
