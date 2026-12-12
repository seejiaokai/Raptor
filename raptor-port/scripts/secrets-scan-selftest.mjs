#!/usr/bin/env node
/* PROOF THAT THE SECRETS SCAN STILL CATCHES A KEY, AND NEVER PRINTS ONE — his D1408 (27 Oct 26), [REVIEW-LAYERS] step 4.
 *
 * A check nobody has seen go red is a check nobody knows works, and on a PUBLIC repository a scan that prints what it
 * found would publish the very key it caught. So before every real scan, .github/workflows/secrets-scan.yml runs:
 *
 *   node raptor-port/scripts/secrets-scan-selftest.mjs <path to the gitleaks program>
 *
 * Since fix round 1 (31 Oct 26) it drives the SAME code the workflow scans with — `scan()` of secrets-scan.mjs: the
 * same gitleaks arguments, the same --log-opts (a range, the binary files left out, the merge pass), the same summary
 * and the same red-or-green decision — over throwaway repositories in the temp folder whose fakes are made here from
 * pieces at run time, so no file of this repository holds any. (Round 1's self-test ran gitleaks its own way, and
 * passed while the real step died under `bash -e` before its summary.) It passes only if:
 *   1. a range holding a commit that adds two fakes (a password line, a private-key block) is RED, with both found by
 *      their rules (`generic-api-key`, `private-key`), and gitleaks' own output and report hold no eight characters
 *      running of either fake (every value REDACTED);
 *   2. a range of a clean commit is GREEN, and gitleaks says it scanned it;
 *   3. a fake added only by a MERGE's conflict resolution is missed by the commits pass and found by the landed pass —
 *      so the range is RED only with the landed pass, as the workflow runs it;
 *   4. a whole-history scan that finds something is a WARNING (green) on a pull request and RED on a manual run;
 *   5. the download ([SECRETS-HISTORY-DOWNLOAD], 12 Dec 26), on a "blobless" partial clone over file:// like the job's
 *      own: with lazy fetching off and files missing, a history scan is RED at once, its summary naming the download,
 *      never a crawl (the 45-minute timeouts on pull request 826); a small change scan with lazy fetching on still
 *      fetches what it needs and finds its fake; the download leaves NO file missing — a file only a pull request's
 *      test merge holds and one only a tag holds included — and both are then found with lazy fetching off; a file the
 *      bulk download missed is fetched by its id;
 *   6. a fake only an intermediate "bring main in" merge's resolution adds, taken out by a later commit, is RED, found in
 *      that merge — and main's old line is not read again as this change's (fix round 2, Astra 16);
 *   7. a resolution that only reorders main's old line among the branch's is GREEN — git's diff shows a parent's line
 *      as added there, and the merges pass drops a line either parent already holds (round 3, the narrow read's 2);
 *   8. a conflicted file's fake is named by its own path, not "b/<path>", and a path-only .gitleaksignore line clears
 *      it (round 3, the narrow read's 4);
 *   9. the whole-history scan finds check 6's intermediate merge's fake too, in that merge (round 3, the narrow read's 3);
 *  10. a conflicted file's fake beside a real "b/<path>" file of the same name stays RED, the name being ambiguous (the
 *      narrow read of round 3, its 1).
 * It prints only rule names, counts and pass/fail — never a line of a file.
 *
 *   node raptor-port/scripts/secrets-scan-selftest.mjs --self-check
 * proves THIS proof without gitleaks (his PC has none, and nothing is downloaded to it): the same checks against
 * stand-in scanners — one that behaves, which must be accepted; one that prints the secret and keeps it in its report,
 * one that exits 0 on a finding, and one that reads nothing ("0 commits scanned"), which must each be caught — and the
 * one that reads nothing must turn the scan red by itself, as must one that reads only part of the range (a scan cut
 * off part-way), its summary saying so. It also reads the workflow and checks its promises: every
 * scan goes through secrets-scan.mjs (no shell step runs gitleaks git, so `bash -e` cannot cut a summary off), gitleaks
 * pinned by version and checksum, every action pinned by commit, read-only permissions, no path filter, a concurrency
 * group per event, and this self-test run before the scans.
 */
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import * as S from './secrets-scan.mjs'
const { scan, gitleaks, passOneOpts } = S

const HERE = dirname(fileURLToPath(import.meta.url))
const WORKFLOW = join(HERE, '..', '..', '.github', 'workflows', 'secrets-scan.yml')
const RUNNER = join(HERE, 'secrets-scan.mjs')

/* The fakes, from pieces. Nothing here is, or ever was, a real credential: the words say so. They are shaped to meet
   gitleaks' own default rules (v8.30.1, config/gitleaks.toml — each password: 24 letters and digits, entropy 4.58
   against the rule's 3.5, none of its 1,453 stopwords) and to stay clear of every real provider's token shape, so
   GitHub's push protection has nothing to recognise either. */
const FAKE_PASSWORD = ['Rq7Zt2Vw', '9Lm4Xk8P', 'n3Hc6Jd1'].join('')
const FAKE_TOKEN = ['Wp4Nb8Qs', '2Ty6Gk9H', 'm3Lc7Vd5'].join('')
const KEY_LINES = Array.from({ length: 4 }, (_, i) => `RAPTORSELFTEST${i}NOTAREALKEYNOTAREALKEYNOTAREALKEYNOTAREALKEY${i}`)
const PLANTED = [
  '# A throwaway file made by raptor-port/scripts/secrets-scan-selftest.mjs. Everything below is fake.',
  `raptor_selftest_password = "${FAKE_PASSWORD}"`,
  ['-----BEGIN', 'PRIVATE', 'KEY-----'].join(' '),
  ...KEY_LINES,
  ['-----END', 'PRIVATE', 'KEY-----'].join(' '),
  '',
].join('\n')
const SECRETS = [FAKE_PASSWORD, KEY_LINES[0], FAKE_TOKEN]

const git = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: 'ignore' })
const sha = (cwd, ref) => execFileSync('git', ['rev-parse', ref], { cwd, encoding: 'utf8' }).trim()
function newRepo() {
  const dir = mkdtempSync(join(tmpdir(), 'raptor-secrets-'))
  git(dir, 'init', '-q', '-b', 'main')
  for (const [k, v] of [['user.email', 'selftest@example.invalid'], ['user.name', 'selftest'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']]) git(dir, 'config', k, v)
  return dir
}
const commit = (dir, file, content, msg) => { writeFileSync(join(dir, file), content); git(dir, 'add', '.'); git(dir, 'commit', '-q', '-m', msg) }

/* Repo A, straight: a clean commit, the planted one, a clean one. */
function repoA() {
  const d = newRepo()
  commit(d, 'notes.txt', '# nothing secret\nhello = "world"\n', 'c0')
  commit(d, 'secrets.txt', PLANTED, 'c1 plants two fakes')
  commit(d, 'notes.txt', '# nothing secret\nhello = "there"\n', 'c2')
  return { d, c0: sha(d, 'HEAD~2'), c1: sha(d, 'HEAD~1'), c2: sha(d, 'HEAD') }
}
/* Repo B: a fake that only a merge's conflict resolution adds. */
function repoB() {
  const d = newRepo()
  commit(d, 'conflict.txt', 'x = 1\n', 'm0')
  const m0 = sha(d, 'HEAD')
  git(d, 'checkout', '-q', '-b', 'side')
  commit(d, 'conflict.txt', 'x = side\n', 's1')
  git(d, 'checkout', '-q', 'main')
  commit(d, 'conflict.txt', 'x = main\n', 'm1')
  const m1 = sha(d, 'HEAD')
  try { execFileSync('git', ['merge', '-q', 'side', '-m', 'merge'], { cwd: d, stdio: 'ignore' }) } catch { /* the conflict, on purpose */ }
  writeFileSync(join(d, 'conflict.txt'), `x = both\nraptor_selftest_token = "${FAKE_TOKEN}"\n`)
  git(d, 'add', '.')
  git(d, 'commit', '-q', '--no-edit')
  return { d, m0, m1, merge: sha(d, 'HEAD') }
}

/* World C, for the download: an "origin" that serves partial clones, and a blobless clone of it as the job makes.
   origin: main (two clean commits, then one more on a shared file), a branch 'side' adding a fake to that file in
   another hunk, a pull request's TEST MERGE of the two under refs/pull/1/merge (its merged file exists on no branch),
   and a tag on a commit of no branch, adding a second fake. The clone fetches the test merge the way actions/checkout
   does (refs/remotes/pull/1/merge). */
function repoC() {
  const src = newRepo()
  git(src, 'config', 'uploadpack.allowFilter', 'true')
  git(src, 'config', 'uploadpack.allowAnySHA1InWant', 'true')
  commit(src, 'shared.txt', 'top = 1\n\n\n\n\n\n\nbottom = 1\n', 'c0')
  commit(src, 'other.txt', 'hello = "world"\n', 'c1')
  const base = sha(src, 'HEAD')
  git(src, 'checkout', '-q', '-b', 'side')
  commit(src, 'shared.txt', `top = 1\n\n\n\n\n\n\nbottom = 1\nraptor_selftest_token = "${FAKE_TOKEN}"\n`, 's1 adds a fake')
  git(src, 'checkout', '-q', 'main')
  commit(src, 'shared.txt', 'top = 2\n\n\n\n\n\n\nbottom = 1\n', 'c2')
  const mainTip = sha(src, 'HEAD')
  git(src, 'checkout', '-q', '-b', 'testmerge')
  // The test merge carries a fake of its OWN, on no branch and in no commit before it (fix round 2, Astra 15: until
  // then its file held only side's fake, so 5d could pass on the commits pass, never proving the merged file came)
  git(src, 'merge', '-q', '--no-commit', 'side')
  writeFileSync(join(src, 'shared.txt'), `top = 2\n\n\n\n\n\n\nbottom = 1\nraptor_selftest_token = "${FAKE_TOKEN}"\nraptor_selftest_password = "${FAKE_PASSWORD}"\n`)
  git(src, 'add', '.')
  git(src, 'commit', '-q', '--no-edit')
  git(src, 'update-ref', 'refs/pull/1/merge', 'HEAD')
  git(src, 'checkout', '-q', '--detach', mainTip)
  commit(src, 'tagonly.txt', PLANTED, 't1 plants on a tag only')
  git(src, 'tag', 'tagonly')
  git(src, 'checkout', '-q', 'main')
  git(src, 'branch', '-q', '-D', 'testmerge')
  const parent = mkdtempSync(join(tmpdir(), 'raptor-secrets-clone-'))
  const d = join(parent, 'cl')
  const url = 'file://' + src.split('\\').join('/')
  git(parent, 'clone', '-q', '--filter=blob:none', '--no-checkout', url, 'cl')
  for (const [k, v] of [['user.email', 'selftest@example.invalid'], ['user.name', 'selftest'], ['core.autocrlf', 'false']]) git(d, 'config', k, v)
  git(d, 'fetch', '-q', '--filter=blob:none', 'origin', '+refs/pull/1/merge:refs/remotes/pull/1/merge')
  return { d, src, parent, base, mainTip, side: sha(src, 'side'), merge: sha(d, 'refs/remotes/pull/1/merge') }
}
/* Repo D, for Astra 16 (fix round 2): a branch brings main in by a merge whose hand resolution adds a fake, and a later
   commit takes it out again, so the branch's tip and the test merge are clean — the fake stays in the history the pull
   request would land. Main meanwhile holds an old line that reads as a secret, which a pass over the merges must NOT
   read again as this change's (a merge compared with its first parent would show everything main brought in). */
function repoD() {
  const d = newRepo()
  commit(d, 'conflict.txt', 'x = 1\n', 'm0')
  git(d, 'checkout', '-q', '-b', 'branch')
  commit(d, 'conflict.txt', 'x = branch\n', 'b1')
  git(d, 'checkout', '-q', 'main')
  commit(d, 'conflict.txt', 'x = main\n', 'm1')
  commit(d, 'mainonly.txt', `raptor_selftest_password = "${FAKE_PASSWORD}"\n`, 'm2 main holds an old finding')
  const mainTip = sha(d, 'HEAD')
  git(d, 'checkout', '-q', 'branch')
  try { execFileSync('git', ['merge', '-q', 'main', '-m', 'bring main in'], { cwd: d, stdio: 'ignore' }) } catch { /* the conflict, on purpose */ }
  writeFileSync(join(d, 'conflict.txt'), `x = both\nraptor_selftest_token = "${FAKE_TOKEN}"\n`)
  git(d, 'add', '.')
  git(d, 'commit', '-q', '--no-edit')
  const mid = sha(d, 'HEAD')
  commit(d, 'conflict.txt', 'x = both\n', 'b2 takes the fake out again')
  const tip = sha(d, 'HEAD')
  git(d, 'checkout', '-q', '-b', 'testmerge', mainTip)
  git(d, 'merge', '-q', '--no-ff', '--no-edit', 'branch')
  return { d, mainTip, mid, tip, testMerge: sha(d, 'HEAD') }
}
/* Repo E, for the narrow read of round 2, finding 2: main holds an old line that reads as a secret (on main before the
   pull request's base); the branch brings main in by a merge whose conflict is resolved by keeping both sides, main's
   line first. No line of the resolution is new, but git's remerge diff moves main's one line rather than the branch's
   three, so the merges pass sees main's line as added. */
function repoE() {
  const d = newRepo()
  commit(d, 'list.md', 'head\n', 'm0')
  git(d, 'checkout', '-q', '-b', 'branch')
  commit(d, 'list.md', 'head\nbranch row A\nbranch row B\nbranch row C\n', 'b1')
  git(d, 'checkout', '-q', 'main')
  commit(d, 'list.md', `head\nraptor_selftest_password = "${FAKE_PASSWORD}"\n`, 'm1 main holds an old finding')
  const mainTip = sha(d, 'HEAD')
  git(d, 'checkout', '-q', 'branch')
  try { execFileSync('git', ['merge', '-q', 'main', '-m', 'bring main in'], { cwd: d, stdio: 'ignore' }) } catch { /* the conflict, on purpose */ }
  writeFileSync(join(d, 'list.md'), `head\nraptor_selftest_password = "${FAKE_PASSWORD}"\nbranch row A\nbranch row B\nbranch row C\n`)
  git(d, 'add', '.')
  git(d, 'commit', '-q', '--no-edit')
  return { d, mainTip, tip: sha(d, 'HEAD') }
}
/* Repo F, for finding 4: a merge's resolution adds a fake to a file with a conflict, so git's remerge diff carries a
   "remerge CONFLICT" line in that file's header and gitleaks names the file "b/q.txt". With bFile, the project also
   holds a real "b/q.txt", unchanged on both sides, whose line 2 both parents hold. */
function repoF({ bFile = false } = {}) {
  const d = newRepo()
  if (bFile) { mkdirSync(join(d, 'b')); commit(d, 'b/q.txt', 'beta 1\nbeta 2\n', 'm00 a real b/ file') }
  commit(d, 'q.txt', 'q = 1\n', 'm0')
  git(d, 'checkout', '-q', '-b', 'branch')
  commit(d, 'q.txt', 'q = branch\n', 'b1')
  git(d, 'checkout', '-q', 'main')
  commit(d, 'q.txt', 'q = main\n', 'm1')
  const mainTip = sha(d, 'HEAD')
  git(d, 'checkout', '-q', 'branch')
  try { execFileSync('git', ['merge', '-q', 'main', '-m', 'bring main in'], { cwd: d, stdio: 'ignore' }) } catch { /* the conflict, on purpose */ }
  writeFileSync(join(d, 'q.txt'), `q = both\nraptor_selftest_token = "${FAKE_TOKEN}"\n`)
  git(d, 'add', '.')
  git(d, 'commit', '-q', '--no-edit')
  return { d, mainTip, tip: sha(d, 'HEAD') }
}
const dropC = (C) =>{ rmSync(C.parent, { recursive: true, force: true }); rmSync(C.src, { recursive: true, force: true }) }

const leaks = (text, secret) => { for (let i = 0; i + 8 <= secret.length; i++) if (text.includes(secret.slice(i, i + 8))) return true; return false }
const rules = (r) => new Set((r.found || []).map((f) => f.RuleID))
const printed = (r) => [...r.lines, ...r.annotations].join('\n')

/* The four checks. `bin` as secrets-scan.mjs takes it. Returns what failed, never a value. */
function check(bin) {
  const fails = []
  const A = repoA(), B = repoB()
  const tmp = mkdtempSync(join(tmpdir(), 'raptor-secrets-run-'))
  try {
    // 1. Red on the planted commit, both rules, nothing printed.
    const r1 = scan({ mode: 'change', bin, repo: A.d, range: `${A.c0}..${A.c2}`, event: 'pull_request', tmp })
    if (r1.exit !== 1) fails.push(`1: the planted range gave exit ${r1.exit}, not 1`)
    for (const rule of ['generic-api-key', 'private-key']) if (!rules(r1).has(rule)) fails.push(`1: no finding by the rule ${rule}`)
    if (/could not be read/.test(printed(r1))) fails.push('1: a pass could not be read')
    const raw = gitleaks(bin, A.d, passOneOpts([`${A.c0}..${A.c2}`]), join(tmp, 'raw.json'))
    const rawReport = JSON.stringify(raw.findings || [])
    SECRETS.slice(0, 2).forEach((s, i) => {
      if (leaks(raw.out, s)) fails.push(`1: fake ${i + 1} was PRINTED by the scanner`)
      if (leaks(rawReport, s)) fails.push(`1: fake ${i + 1} is in the report unredacted`)
      if (leaks(printed(r1), s)) fails.push(`1: fake ${i + 1} is in the summary`)
    })
    // 2. Green on a clean commit, and it was read.
    const r2 = scan({ mode: 'change', bin, repo: A.d, range: `${A.c1}..${A.c2}`, event: 'pull_request', tmp })
    if (r2.exit !== 0) fails.push(`2: a clean range gave exit ${r2.exit}, not 0 (${r2.lines.slice(1).join(' / ')})`)
    if (!/: [1-9]\d* commits scanned/.test(printed(r2))) fails.push('2: the clean range was not scanned')
    // 3. A merge-only fake: missed by the commits pass, found by the landed pass.
    //    Since fix round 2 the merges pass (each merge of the range, remerge diff) finds it too: the commits pass is
    //    run alone to show it still misses it, then the landed pass alone (the merge outside the range), then both.
    const r3c = gitleaks(bin, B.d, passOneOpts([`${B.m0}..${B.merge}`]), join(tmp, 'r3c.json'))
    if ((r3c.findings || []).length) fails.push('3: the commits pass alone found the merge-only fake (the test no longer tests the merge pass)')
    const r3l = scan({ mode: 'change', bin, repo: B.d, range: `${B.m0}..${B.m1}`, landed: `${B.m1}..${B.merge}`, event: 'pull_request', tmp })
    if (r3l.exit !== 1 || !(r3l.found || []).some((f) => f.Commit === B.merge)) fails.push(`3: the landed pass missed the merge-only fake (exit ${r3l.exit})`)
    const r3b = scan({ mode: 'change', bin, repo: B.d, range: `${B.m0}..${B.merge}`, landed: `${B.m1}..${B.merge}`, event: 'pull_request', tmp })
    if (r3b.exit !== 1 || !rules(r3b).has('generic-api-key')) fails.push(`3: the change scan missed the merge-only fake (exit ${r3b.exit})`)
    if (leaks(printed(r3b), FAKE_TOKEN)) fails.push('3: the merge-only fake is in the summary')
    // 4. History: a warning on a pull request, red on a manual run.
    const r4p = scan({ mode: 'history', bin, repo: A.d, event: 'pull_request', tmp })
    const r4m = scan({ mode: 'history', bin, repo: A.d, event: 'workflow_dispatch', tmp })
    if (r4p.exit !== 0 || !r4p.annotations.some((a) => a.startsWith('::warning'))) fails.push(`4: history on a pull request gave exit ${r4p.exit} without its warning`)
    if (r4m.exit !== 1) fails.push(`4: history on a manual run gave exit ${r4m.exit}, not 1`)
    // 6 (Astra 16). A fake only an intermediate merge's resolution added, taken out before the tip: the change is RED,
    // found in that merge, main's old line not read again as this change's, nothing printed.
    const D = repoD()
    try {
      const r6 = scan({ mode: 'change', bin, repo: D.d, range: `${D.mainTip}..${D.tip}`, landed: `${D.mainTip}..${D.testMerge}`, event: 'pull_request', tmp })
      if (r6.exit !== 1 || !(r6.found || []).some((f) => f.Commit === D.mid)) fails.push(`6: a fake only an intermediate merge added, taken out later, was missed (exit ${r6.exit}: ${r6.lines.slice(0, 4).join(' / ')})`)
      if ((r6.found || []).some((f) => /mainonly\.txt$/.test(f.File))) fails.push('6: main\'s old line was read again as this change\'s')
      if (leaks(printed(r6), FAKE_TOKEN)) fails.push('6: the merge\'s fake is in the summary')
      // 9 (round 3, the narrow read's 3). The whole-history scan reads every two-parent merge's resolution too: once that branch
      // has landed, its intermediate merge's fake is found, in that merge — never main's old line read again there.
      const r9 = scan({ mode: 'history', bin, repo: D.d, event: 'workflow_dispatch', tmp })
      if (r9.exit !== 1 || !(r9.found || []).some((f) => f.Commit === D.mid && f.File === 'conflict.txt')) fails.push(`9: the whole-history scan missed a fake only an intermediate merge added (exit ${r9.exit}: ${r9.lines.slice(0, 5).join(' / ')})`)
      if ((r9.found || []).some((f) => f.Commit === D.mid && /mainonly\.txt$/.test(f.File))) fails.push('9: main\'s old line was read again under the merge')
      if (leaks(printed(r9), FAKE_TOKEN)) fails.push('9: the merge\'s fake is in the summary')
    } finally { rmSync(D.d, { recursive: true, force: true }) }
    // 7 (the narrow read of round 2, finding 2). A resolution that only reorders main's old line among the branch's is
    // GREEN: a merges-pass finding whose line already stands in either parent's file is no line this change added.
    const E = repoE()
    try {
      const r7 = scan({ mode: 'change', bin, repo: E.d, range: `${E.mainTip}..${E.tip}`, event: 'pull_request', tmp })
      if (r7.exit !== 0) fails.push(`7: main's old line, moved by a resolution, read as this change's (exit ${r7.exit}: ${r7.lines.slice(0, 5).join(' / ')})`)
      if (!/the merges among them[^\n]*: [1-9]\d* commits scanned/.test(printed(r7))) fails.push('7: the merges pass did not read the merge')
      if (leaks(printed(r7), FAKE_PASSWORD)) fails.push('7: main\'s old line is in the summary')
    } finally { rmSync(E.d, { recursive: true, force: true }) }
    // 8 (finding 4). A conflicted file's fake is named by its own path, never "b/<path>", so a path-only
    // .gitleaksignore line ("<path>:<rule>:<line>", judged not a secret wherever it stands) clears it.
    const F = repoF()
    try {
      const r8 = scan({ mode: 'change', bin, repo: F.d, range: `${F.mainTip}..${F.tip}`, event: 'pull_request', tmp })
      if (r8.exit !== 1 || !(r8.found || []).some((f) => f.File === 'q.txt' && f.StartLine === 2)) fails.push(`8: the conflicted file's fake was not found as q.txt line 2 (exit ${r8.exit}: ${r8.lines.slice(0, 5).join(' / ')})`)
      writeFileSync(join(F.d, '.gitleaksignore'), 'q.txt:generic-api-key:2\n')
      const r8i = scan({ mode: 'change', bin, repo: F.d, range: `${F.mainTip}..${F.tip}`, event: 'pull_request', tmp })
      if (r8i.exit !== 0) fails.push(`8: a path-only .gitleaksignore line did not clear the conflicted file's fake (exit ${r8i.exit}: ${r8i.lines.slice(0, 5).join(' / ')})`)
      if (leaks(printed(r8), FAKE_TOKEN)) fails.push('8: the fake is in the summary')
    } finally { rmSync(F.d, { recursive: true, force: true }) }
    // 10 (the narrow read of round 3, its 1). When the merge also holds a real file "b/q.txt", the name is ambiguous:
    // the finding stands as gitleaks gave it — RED — never judged against the other file's line.
    const F2 = repoF({ bFile: true })
    try {
      const r10 = scan({ mode: 'change', bin, repo: F2.d, range: `${F2.mainTip}..${F2.tip}`, event: 'pull_request', tmp })
      if (r10.exit !== 1) fails.push(`10: a conflicted file's fake beside a real "b/" file of the same name went green (${r10.lines.slice(0, 5).join(' / ')})`)
    } finally { rmSync(F2.d, { recursive: true, force: true }) }
    // 5. The download. A name missing from the runner is a failure here, never a crash of the self-test.
    if (typeof S.countMissing !== 'function' || typeof S.download !== 'function') { fails.push('5: secrets-scan.mjs has no countMissing / download'); return { fails, r1 } }
    let C = repoC()
    try {
      const m0 = S.countMissing(C.d)
      if (!(m0.count > 0)) fails.push(`5: the blobless clone shows ${m0.count} files missing (the test no longer tests a partial clone)`)
      const t0 = Date.now()
      const r5a = scan({ mode: 'history', bin, repo: C.d, event: 'pull_request', offline: true, tmp })
      if (r5a.exit !== 1 || !/the download/.test(printed(r5a))) fails.push(`5a: a history scan with files missing and lazy fetching off gave exit ${r5a.exit} without naming the download (${r5a.lines.slice(0, 2).join(' / ')})`)
      if (Date.now() - t0 > 60000) fails.push('5a: it took over 60 s to go red')
      // The backstop behind that count: git started with lazy fetching off fails on a missing file, fetching nothing.
      let threw = false
      try { S.commitsWithAdditions(C.d, passOneOpts(['--all']), true) } catch { threw = true }
      if (!threw || S.countMissing(C.d).count !== m0.count) fails.push('5a: with lazy fetching off, git still fetched the missing files one by one')
      const r5b = scan({ mode: 'change', bin, repo: C.d, range: `${C.base}..${C.side}`, event: 'pull_request', tmp })
      if (r5b.exit !== 1 || !rules(r5b).has('generic-api-key')) fails.push(`5b: a small change scan with lazy fetching on missed its fake (exit ${r5b.exit})`)
      dropC(C); C = repoC()
      const dl = S.download({ repo: C.d, ref: 'refs/pull/1/merge' })
      if (!dl.ok || dl.missing !== 0) fails.push(`5c: the download left ${dl.missing} files missing (${(dl.lines || []).join(' / ')})`)
      if (!(dl.before > 0)) fails.push('5c: the download did not report the files missing before it')
      // Not asserted: that the one-go download alone leaves nothing. Measured 12 Dec 26 (git 2.55, file://): a --refetch
      // of the branches, the tags and the test merge in one command left the tag-only file behind, though the tags alone
      // bring it — so the count after it, and the fetch by id, are what make the download whole, and 5f proves those.
      // 5d, as a pull request runs it: the range is the branch's own commits (base..head), the landed pass the test
      // merge. The fake only the test merge holds must be found, by that merge, in that file — by the landed pass, the
      // commits pass alone missing it (Astra 15) — and no pass may fail to read.
      // the merge's own password is line 10 of its shared.txt (side's token, line 9, also shows under the merge)
      const byMerge = (r) => (r.found || []).some((f) => f.File === 'shared.txt' && f.Commit === C.merge && f.StartLine === 10)
      const r5d = scan({ mode: 'change', bin, repo: C.d, range: `${C.mainTip}..${C.side}`, landed: `${C.mainTip}..${C.merge}`, event: 'pull_request', offline: true, tmp })
      if (r5d.exit !== 1 || !byMerge(r5d) || /could not be read/.test(printed(r5d))) fails.push(`5d: after the download, the test merge's own fake was not found by the landed pass with lazy fetching off (${r5d.lines.slice(0, 4).join(' / ')})`)
      const r5e = scan({ mode: 'history', bin, repo: C.d, event: 'workflow_dispatch', offline: true, tmp })
      if (r5e.exit !== 1 || !(r5e.found || []).some((f) => f.File === 'tagonly.txt')) fails.push(`5e: after the download, the tag-only fake was not found with lazy fetching off (${r5e.lines.slice(0, 3).join(' / ')})`)
      dropC(C); C = repoC()
      const dr = S.download({ repo: C.d, ref: 'refs/pull/1/merge', skipBulk: true })
      if (!dr.ok || dr.missing !== 0 || !(dr.fetchedById > 0)) fails.push(`5f: with the bulk download skipped, the files were not fetched by their ids (${(dr.lines || []).join(' / ')})`)
      // 5g. A batch git refuses (run 48953653735 on pull request 952: one batch of 5,000 ended exit 128, failing the job)
      // does not lose its good files: a bad id planted in the first batch fails it, and the second pass, in smaller
      // batches, fetches the rest; git's own error is printed, never swallowed.
      dropC(C); C = repoC()
      const dg = S.download({ repo: C.d, ref: 'refs/pull/1/merge', skipBulk: true, batch: 2, plantBadId: true })
      if (!dg.ok || dg.missing !== 0) fails.push(`5g: one refused batch failed the download (${(dg.lines || []).join(' / ')})`)
      if (!(dg.lines || []).some((l) => /git said:/.test(l))) fails.push(`5g: the refused batch's git error was not printed (${(dg.lines || []).join(' / ')})`)
    } finally { dropC(C) }
    return { fails, r1 }
  } finally {
    for (const d of [A.d, B.d, tmp]) rmSync(d, { recursive: true, force: true })
  }
}

/* The workflow's own promises, read from the file (the self-check only). */
function workflowProblems() {
  if (!existsSync(WORKFLOW)) return ['the workflow file is missing']
  const p = []
  const code = readFileSync(WORKFLOW, 'utf8').split('\n').filter((l) => !l.trim().startsWith('#')).join('\n')
  const runner = readFileSync(RUNNER, 'utf8')
  // [ \t], never \s, at a line's start: \s would run across a blank line and read the top level as indented.
  if (/^[ \t]*paths(-ignore)?[ \t]*:/m.test(code)) p.push('it has a path filter — a notes-only pull request would go unscanned')
  if (!/pull_request:\s*\n\s*branches:\s*\[main\]/.test(code)) p.push('it does not run on pull requests into main')
  if (!/push:\s*\n\s*branches:\s*\[main\]/.test(code)) p.push('it does not run on pushes to main')
  if (!/workflow_dispatch:/.test(code)) p.push('it has no manual run (the one scan of the whole history)')
  if (!/^permissions:[ \t]*\n[ \t]+contents:[ \t]*read[ \t]*\n(?![ \t]+\S)/m.test(code)) p.push('it asks for more than to read the code')
  if (/^[ \t]+permissions:/m.test(code)) p.push('a job asks for permissions of its own')
  if (!/^concurrency:[ \t]*\n[ \t]+group:[^\n]*github\.event_name/m.test(code)) p.push('its concurrency group is not per event (a manual run and a push would cancel each other)')
  if (!/GITLEAKS_VERSION:\s*['"]?\d+\.\d+\.\d+['"]?/.test(code)) p.push('gitleaks is not pinned to an exact version')
  if (!/GITLEAKS_SHA256:\s*['"]?[0-9a-f]{64}['"]?/.test(code)) p.push('gitleaks is not pinned to a checksum')
  if (!/sha256sum\s+(-c|--check)/.test(code)) p.push('the checksum is never checked')
  for (const m of code.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)) if (!/@[0-9a-f]{40}$/.test(m[1])) p.push(`the action ${m[1]} is not pinned by commit`)
  // No shell step runs a scan itself: under `bash -e` its exit would end the step before the summary (round 1, HIGH).
  if (/\bgitleaks"?\s+(?:git|dir|detect|stdin)\b/.test(code)) p.push('a shell step runs gitleaks itself — the scans go through secrets-scan.mjs')
  if (!/secrets-scan\.mjs change\b/.test(code)) p.push('the change scan does not go through secrets-scan.mjs')
  if (!/secrets-scan\.mjs history\b/.test(code)) p.push('the history scan does not go through secrets-scan.mjs')
  if (!/secrets-scan-selftest\.mjs/.test(code)) p.push('the workflow does not run this self-test')
  // [SECRETS-HISTORY-DOWNLOAD]: the download is the runner's (proved here), and the history scan never crawls.
  if (!/secrets-scan\.mjs download\b/.test(code)) p.push('the download does not go through secrets-scan.mjs (its missing count and retry)')
  if (!/secrets-scan\.mjs history\b[^\n]*--offline yes/.test(code)) p.push('the history scan runs with lazy fetching on — a file the download missed would be fetched one by one')
  if (/git fetch[^\n]*--filter=blob:limit/.test(code)) p.push('a shell step downloads the history itself — the download goes through secrets-scan.mjs')
  // Astra 17 (fix round 2): a step's `if:` without a status check runs only when every step before it succeeded, so a
  // red change scan skipped the whole-history scan that was asked for. It runs whenever asked, the download done.
  const hist = code.match(/- name: Scan the whole history[^\n]*\n[ \t]+if:([^\n]*)/)
  if (!hist || !/!cancelled\(\)/.test(hist[1]) || !/steps\.download\.outcome == 'success'/.test(hist[1])) p.push('the whole-history scan is skipped when the change scan before it is red (its if: lacks !cancelled() and the download\'s success)')
  if (!/- name: Download the whole history[^\n]*\n[ \t]+id: download\b/.test(code)) p.push('the download step has no id the history scan can check')
  // A change holding a merge downloads first: in the blobless clone, git's remerge diff asks the server for files on
  // demand, and GitHub can refuse one ("not our ref" — pull request 958, run 48982966860), turning a clean change red.
  if (!/merges=\$\(git rev-list --merges --count "\$range"\)/.test(code) || !/"\$merges" -gt 0/.test(code)) p.push('a change holding a merge is scanned without the download first — git\'s remerge diff then fetches files on demand, and GitHub can refuse one')
  if (!/'--redact'/.test(runner)) p.push('secrets-scan.mjs does not pass --redact')
  if (/--verbose|'-v'|--log-level|debug|trace/.test(runner.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n'))) p.push('secrets-scan.mjs runs gitleaks verbose or at debug level, which prints what it finds')
  return p
}

/* Stand-in scanners for the self-check: plain Node programs that read `git log -p` with the --log-opts they are given,
   as gitleaks does, and answer as a scanner would. good — redacts; leaky — prints the secret and keeps it in its
   report; lax — exits 0 on a finding; blind — reads nothing and says "0 commits scanned". */
function standIn(kind) {
  const dir = mkdtempSync(join(tmpdir(), 'raptor-standin-'))
  const js = join(dir, 'scanner.mjs')
  writeFileSync(js, `
import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const KIND = ${JSON.stringify(kind)}
const a = process.argv.slice(2), repo = a[1], rp = a[a.indexOf('--report-path') + 1]
const opts = (a.find((x) => x.startsWith('--log-opts=')) || '--log-opts=').slice(11).split(' ').filter(Boolean)
const log = KIND === 'blind' ? '' : execFileSync('git', ['-C', repo, 'log', '-p', '-U0', ...opts], { encoding: 'utf8' })
const out = [], commits = new Set()
let commit = '', file = '', ln = 0, prev = ''
for (const l of log.split('\\n')) {
  let m
  if ((m = l.match(/^commit ([0-9a-f]{40})/))) { commit = m[1]; continue }
  if (l.startsWith('+++ ')) { file = l.slice(6); continue }
  if ((m = l.match(/^@@ -\\S+ \\+(\\d+)/))) { ln = Number(m[1]); continue }
  if (l.startsWith('+')) {
    commits.add(commit)
    const t = l.slice(1)
    const pw = t.match(/(?:password|token) = "([^"]+)"/)
    const red = (s) => (KIND === 'leaky' ? s : 'REDACTED')
    if (pw) out.push({ RuleID: 'generic-api-key', File: file, StartLine: ln, Commit: commit, Fingerprint: commit + ':' + file + ':generic-api-key:' + ln, Secret: red(pw[1]), Match: red(t) })
    if (t.startsWith('-----BEGIN')) out.push({ RuleID: 'private-key', File: file, StartLine: ln, Commit: commit, Fingerprint: commit + ':' + file + ':private-key:' + ln, Secret: 'x', Match: 'x', next: true })
    if (prev && out.length && out[out.length - 1].next) { const f = out[out.length - 1]; delete f.next; f.Secret = red(t); f.Match = red(t) }
    prev = t.startsWith('-----BEGIN') ? t : ''
    ln++
  }
}
for (const f of out) delete f.next
writeFileSync(rp, JSON.stringify(out))
if (KIND === 'leaky') console.log('Finding: ' + out.map((f) => f.Secret).join(' '))
if (KIND !== 'partial') console.error((KIND === 'blind' ? 0 : commits.size) + ' commits scanned.')
if (KIND === 'partial') { writeFileSync(rp, '[]'); console.error(Math.floor(commits.size / 2) + ' commits scanned.'); process.exit(0) }
process.exit(KIND === 'lax' || KIND === 'blind' ? 0 : out.length ? 1 : 0)
`)
  return { bin: [process.execPath, js], dir }
}

const argv = process.argv.slice(2)
if (argv[0] === '--self-check') {
  let bad = 0
  const say = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) bad++ }
  const wp = workflowProblems()
  say(!wp.length, `the workflow keeps its promises${wp.length ? ': ' + wp.join('; ') : ''}`)
  for (const [kind, accepted] of [['good', true], ['leaky', false], ['lax', false], ['blind', false]]) {
    const s = standIn(kind)
    try {
      const r = check(s.bin)
      say((r.fails.length === 0) === accepted, `a ${kind} scanner is ${accepted ? 'accepted' : 'caught'}${r.fails.length ? ' (' + r.fails.join('; ') + ')' : ''}`)
    } finally { rmSync(s.dir, { recursive: true, force: true }) }
  }
  // A scanner that reads nothing turns a clean range red by itself — the "0 commits scanned" guard.
  const blind = standIn('blind')
  const A = repoA()
  try {
    const r = scan({ mode: 'change', bin: blind.bin, repo: A.d, range: `${A.c1}..${A.c2}`, event: 'pull_request' })
    say(r.exit === 1 && /read nothing/.test(printed(r)), 'a scan that reads nothing is red by itself')
  } finally { rmSync(blind.dir, { recursive: true, force: true }); rmSync(A.d, { recursive: true, force: true }) }
  // A scanner that stops part-way (reads 1 of the 2 commits, otherwise a clean report) turns the change scan and the
  // history scan red by itself, the summary saying how much was read ([SECRETS-HISTORY-DOWNLOAD], A-H5).
  const partial = standIn('partial')
  const A2 = repoA()
  try {
    const rc = scan({ mode: 'change', bin: partial.bin, repo: A2.d, range: `${A2.c0}..${A2.c2}`, event: 'pull_request' })
    say(rc.exit === 1 && /read only 1 of the 2 commits/.test(printed(rc)), `a change scan cut off part-way is red, saying so (${rc.lines.slice(1, 2).join('')})`)
    const rh = scan({ mode: 'history', bin: partial.bin, repo: A2.d, event: 'pull_request' })
    say(rh.exit === 1 && /read only 1 of the 3 commits/.test(printed(rh)), `a history scan cut off part-way is red, saying so (${rh.lines.slice(1, 2).join('')})`)
  } finally { rmSync(partial.dir, { recursive: true, force: true }); rmSync(A2.d, { recursive: true, force: true }) }
  process.exit(bad ? 1 : 0)
}

const bin = argv[0]
if (!bin) { console.error('usage: secrets-scan-selftest.mjs <gitleaks program> | --self-check'); process.exit(2) }
const r = check(bin)
for (const f of r.r1.found || []) console.log(`found, as it should: ${f.RuleID} at line ${f.StartLine}`)
if (r.fails.length) { for (const f of r.fails) console.log(`FAIL  ${f}`); process.exit(1) }
console.log('PASS  red on a planted fake (none of it printed), green on a clean commit, a merge-only fake found, history warns on a pull request and is red on a manual run')
