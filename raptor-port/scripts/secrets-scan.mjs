#!/usr/bin/env node
/* THE SECRETS SCAN'S ONE RUNNER — his D1408 (27 Oct 26), [REVIEW-LAYERS] step 4. Fix round 1 of 31 Oct 26.
 *
 * .github/workflows/secrets-scan.yml calls this, and the self-test (secrets-scan-selftest.mjs) imports it, so the
 * self-test runs the very code that scans, prints the summary and decides red or green — not a copy of it. (Round 1's
 * fault: the scan and its exit decision lived in the workflow's shell, which GitHub runs as `bash -e`; gitleaks' exit 1
 * ended the step before the summary or the warning, and the self-test, which ran gitleaks its own way, never saw it.)
 *
 *   node raptor-port/scripts/secrets-scan.mjs change  --bin <gitleaks> --range <a..b> [--landed <a..b>] [--event <e>] [--offline yes]
 *   node raptor-port/scripts/secrets-scan.mjs history --bin <gitleaks> [--event <e>] --offline yes
 *   node raptor-port/scripts/secrets-scan.mjs download   (every file of the history, proved by a count; red if any missing)
 *   node raptor-port/scripts/secrets-scan.mjs missing    (only the count of files the clone lacks)
 * --offline yes: lazy fetching off, after the download ([SECRETS-HISTORY-DOWNLOAD], below).
 *
 * WHAT EACH READS (every read: `gitleaks git … --redact`, the binary files left out by git's own pathspec):
 *   change  — pass 1: every commit of the range, each commit's own added lines (a key added and taken out again in the
 *             same pull request is still caught — it stays in the history). The merges pass: every merge of the range,
 *             what its resolution added against git's own automatic merge (`--diff-merges=remerge`, fix round 2 — see
 *             passMergesOpts). Pass 2, with --landed: what LANDED, each
 *             merge compared with its first parent (`-m --first-parent`) — the lines a merge adds that no commit of
 *             its own adds, i.e. a conflict resolution, which pass 1 never sees (git shows a merge no change without -m;
 *             `--cc` would show only those lines, but gitleaks' diff reader, go-gitdiff 0.9.1, reads only
 *             "diff --git" headers, so `-m` it is). On a pull request --landed is base..the merge GitHub tests (one
 *             commit: the pull request's whole net change); on a push, before..after on main.
 *   history — pass 1 over every commit of every branch (`--all`); the merges pass over every two-parent merge of
 *             every branch (round 3); pass 2 over main's line, each merge against main before it (merges only).
 *   Neither mode reads a merge of three or more branches' own hand edit: git's remerge diff shows nothing for one
 *   ([SECRETS-OCTOPUS-MERGE]; the project holds none, 12 Dec 26). A finding pass 2 repeats from pass 1 (the same lines, now under the merge) is
 *             listed once more, marked "as landed", with its own fingerprint.
 *
 * RED OR GREEN: change — any finding is red (the merge gate). history — a finding is red on a manual run, and on a pull
 * request or a push a warning only (it is old; the pull request did not add it). Red everywhere: gitleaks could not run,
 * wrote no report, READ NOTHING — no commit scanned while git shows added lines in that same read — or READ ONLY PART
 * (fewer commits scanned than git shows adding lines: a scan cut off part-way), or, with lazy fetching off, a file the
 * download missed.
 *
 * NEVER PRINTED: a value. gitleaks' report is redacted; the summary takes from it only the rule, file, line, commit and
 * fingerprint; gitleaks' own output is passed on only as its counts. The report stays in the runner's temp folder.
 */
import { spawnSync, execFileSync } from 'node:child_process'
import { readFileSync, existsSync, rmSync, appendFileSync, mkdtempSync, openSync, closeSync, readSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

// Binary files: gitleaks allow-lists most of these by path anyway, and git shows no text for the rest; leaving them out
// spares fetching the pictures. One token each, no spaces — gitleaks splits --log-opts on spaces.
const BINARY = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'ico', 'mp4', 'webm', 'mov', 'pdf', 'pptx', 'docx', 'xlsx', 'zip', 'woff', 'woff2', 'ttf', 'otf']
export const SKIP = BINARY.map((e) => `:(exclude,icase)*.${e}`)
// gitleaks' own default is `--full-history --all --diff-filter=tuxdb`; the same, with our range in place of --all.
export const passOneOpts = (range) => ['--full-history', '--diff-filter=tuxdb', ...range, '--', '.', ...SKIP]
// Merges only: pass 1 already reads every other commit's own lines.
export const passTwoOpts = (range) => ['-m', '--first-parent', '--merges', '--diff-filter=tuxdb', ...range, '--', '.', ...SKIP]
/* Every two-parent merge of a change's own range, each shown as git's remerge diff: what its resolution changed against
   git's own automatic merge of its parents (fix round 2, Astra 16). That diff is a text diff against the conflict-marked
   file, so a resolution that only reorders a conflict can show a PARENT's line as added; settleMerges, below, drops
   those. A merge of three or more branches shows nothing here ([SECRETS-OCTOPUS-MERGE]). A branch that brings main in
   by a merge resolved by hand, adding a key a later commit takes out again, was read by neither pass above: pass 1 shows
   a merge no change, and the landed pass sees only the clean end. Compared with its first parent instead, such a merge
   would show everything main brought, and main's old findings would read as this change's under new fingerprints.
   Proved with gitleaks 8.30.1 on his PC, 12 Dec 26 (the self-test's check 6). Needs git 2.36 or later. */
export const passMergesOpts = (range) => ['--diff-merges=remerge', '--merges', '--diff-filter=tuxdb', ...range, '--', '.', ...SKIP]

/* LAZY FETCHING OFF ([SECRETS-HISTORY-DOWNLOAD], 12 Dec 26). The job's clone is "blobless": it holds every commit but
   no file until git needs one, and then git fetches that one file over the network. On pull request 826 the one-go
   download of the history twice finished in under a second having fetched nothing, and the history scan then fetched
   every old file one at a time, past the job's 45 minutes. So once the download has run, every git this runner starts
   (gitleaks' own `git log -p` included — it inherits this) runs with GIT_NO_LAZY_FETCH=1 (git 2.45 and later): a file
   the download missed is an immediate error, named in the summary, never a crawl. */
const gitEnv = (offline) => (offline ? { ...process.env, GIT_NO_LAZY_FETCH: '1' } : process.env)

/* `bin` is the gitleaks program, or [program, ...first args] (the self-check's stand-ins run as `node scanner.mjs`). */
export function gitleaks(bin, repo, logOpts, reportPath, offline = false) {
  const [exe, ...pre] = Array.isArray(bin) ? bin : [bin]
  rmSync(reportPath, { force: true })
  const args = [...pre, 'git', repo, '--redact', '--no-banner', '--exit-code', '1', '--report-format', 'json', '--report-path', reportPath, `--log-opts=${logOpts.join(' ')}`]
  const r = spawnSync(exe, args, { encoding: 'utf8', maxBuffer: 1 << 28, env: gitEnv(offline) })
  const out = (r.stdout || '') + (r.stderr || '')
  let findings = null
  if (existsSync(reportPath)) { try { findings = JSON.parse(readFileSync(reportPath, 'utf8') || '[]') } catch { findings = null } }
  const m = out.match(/(\d+) commits scanned/)
  return { status: r.status, error: r.error ? (r.error.code || 'error') : null, findings, scanned: m ? Number(m[1]) : null, out }
}

/* How many commits of the same read add at least one text line — what gitleaks should have scanned (it counts only
   commits with additions). */
export function commitsWithAdditions(repo, logOpts, offline = false) {
  const raw = execFileSync('git', ['-C', repo, 'log', '--format=%x1e', '--numstat', ...logOpts], { encoding: 'utf8', maxBuffer: 1 << 28, env: gitEnv(offline), stdio: ['ignore', 'pipe', 'pipe'] })
  return raw.split('\x1e').filter((block) => block.split('\n').some((l) => /^[1-9]\d*\t/.test(l))).length
}

/* How many objects the refs reach that this clone does not hold: `git rev-list --objects --all --missing=print`, whose
   missing objects come as lines starting "?". Its output goes to a file and is read back in pieces (the whole history is
   hundreds of thousands of lines), and git's own exit must be 0 — a failed or cut-off count is an error, never 0. With
   `ids`, the missing ids are returned too (for the retry), never printed. */
export function countMissing(repo, { ids = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'secrets-missing-'))
  try {
    const file = join(dir, 'objects.txt')
    const fd = openSync(file, 'w')
    let r
    try { r = spawnSync('git', ['-C', repo, 'rev-list', '--objects', '--all', '--missing=print'], { stdio: ['ignore', fd, 'pipe'], env: gitEnv(true), encoding: 'utf8' }) } finally { closeSync(fd) }
    if (r.error || r.status !== 0) return { count: null, error: `git could not count the missing files (exit ${r.status ?? r.error?.code})` }
    let count = 0, carry = ''
    const list = []
    const rd = openSync(file, 'r'), buf = Buffer.alloc(1 << 20)
    try {
      for (let n; (n = readSync(rd, buf, 0, buf.length, null)) > 0;) {
        const parts = (carry + buf.toString('latin1', 0, n)).split('\n')
        carry = parts.pop()
        for (const l of parts) if (l.startsWith('?')) { count++; if (ids) list.push(l.slice(1).trim()) }
      }
      if (carry.startsWith('?')) { count++; if (ids) list.push(carry.slice(1).trim()) }
    } finally { closeSync(rd) }
    return ids ? { count, ids: list } : { count }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

/* THE DOWNLOAD ([SECRETS-HISTORY-DOWNLOAD]), run before a whole-history read and before the read of a big change.
   1. Every ref the clone holds, in one go: the branches, the tags and — when the job runs on something that is not a
      branch (a pull request: refs/pull/N/merge, the merge GitHub tests, whose auto-merged files exist on no branch) —
      that ref too, with --refetch (a normal fetch would say "I have these commits" and get no files) and --prune.
   2. The missing count, before and after, and each step's time, printed — so the next run proves or disproves what
      happened, never assumed.
   3. Anything still missing is fetched by its own id, in batches, the way git itself fetches one file it lacks.
   4. Still short: red with the count. Every network command is bounded by a time limit.
   `skipBulk` is the self-test's: it proves step 3 alone fetches what step 1 missed. */
export function download({ repo = '.', ref = '', skipBulk = false, timeoutMs = 20 * 60000, batch = 5000, plantBadId = false, log = () => {} } = {}) {
  const lines = []
  const say = (s) => { lines.push(s); log(s) }
  const secs = (t) => `${Math.round((Date.now() - t) / 100) / 10} s`
  const fail = (missing, why) => ({ ok: false, missing, before, fetchedById, lines: [...lines, why] })
  let fetchedById = 0
  let t = Date.now()
  const b = countMissing(repo)
  if (b.count === null) return { ok: false, missing: null, before: null, fetchedById, lines: [b.error] }
  const before = b.count
  say(`before the download: ${before} files missing (counted in ${secs(t)})`)
  /* A failed git fetch says why on its error output — a ref, an object id, a network message, never a file's contents —
     so its last lines are printed. Run 48953653735 (pull request 952, 12 Dec 26) failed the one-go download with exit 128
     and one batch by id likewise, and the reason was lost because this was not done. */
  const exitOf = (f) => f.status ?? f.error?.code ?? f.signal
  const gitSaid = (f) => { const tail = String(f.stderr || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(-3).join(' | '); if (tail) say(`  git said: ${tail.slice(0, 600)}`) }
  if (!skipBulk) {
    const specs = ['+refs/heads/*:refs/remotes/origin/*', '+refs/tags/*:refs/tags/*']
    if (ref && !ref.startsWith('refs/heads/')) specs.push(`+${ref}:refs/remotes/tested`)
    // Tried twice: the same run's one-go download failed outright (exit 128 at 134 s, nothing fetched), the failure seen
    // on pull request 826 too. Once more costs about two minutes; the fetch by id below is the slow net (11 minutes).
    for (let tryNo = 1; tryNo <= 2; tryNo++) {
      t = Date.now()
      const f = spawnSync('git', ['-C', repo, 'fetch', '--refetch', '--no-tags', '--prune', '--filter=blob:limit=1g', 'origin', ...specs], { encoding: 'utf8', timeout: timeoutMs, maxBuffer: 1 << 26 })
      say(`the download in one go${tryNo > 1 ? ', tried again' : ''}: exit ${exitOf(f)} in ${secs(t)}`)
      if (f.status === 0) break
      gitSaid(f)
    }
  }
  t = Date.now()
  let a = countMissing(repo, { ids: true })
  if (a.count === null) return fail(null, a.error)
  say(`after it: ${a.count} files missing (counted in ${secs(t)})`)
  if (a.count > 0) {
    /* Two passes by id: the second, in batches a tenth the size, fetches what a refused batch left — one bad batch of
       5,000 must not fail the job (run 48953653735). `plantBadId` is the self-test's: an id no server holds, put in the
       first batch, so git refuses that batch whole. */
    const byId = (ids, size, plant) => {
      for (let i = 0; i < ids.length; i += size) {
        const part = ids.slice(i, i + size)
        const ask = plant && i === 0 ? ['0'.repeat(40), ...part] : part
        const f = spawnSync('git', ['-C', repo, '-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'origin', '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--stdin'], { input: ask.join('\n') + '\n', encoding: 'utf8', timeout: timeoutMs, maxBuffer: 1 << 26 })
        if (f.status === 0) fetchedById += part.length
        else { say(`fetching ${part.length} files by their ids: exit ${exitOf(f)}`); gitSaid(f) }
      }
    }
    t = Date.now()
    byId(a.ids, batch, plantBadId)
    let c = countMissing(repo, { ids: true })
    if (c.count === null) return fail(null, c.error)
    say(`fetched by their ids: ${fetchedById} asked for in ${secs(t)}; ${c.count} still missing`)
    if (c.count > 0) {
      t = Date.now()
      byId(c.ids, Math.max(1, Math.floor(batch / 10)), false)
      c = countMissing(repo)
      if (c.count === null) return fail(null, c.error)
      say(`the second pass by id, in smaller batches: ${secs(t)}; ${c.count} still missing`)
    }
    if (c.count > 0) return fail(c.count, `the download left ${c.count} files missing — re-run the job`)
  }
  return { ok: true, missing: 0, before, fetchedById, lines }
}

/* THE MERGES PASS'S FINDINGS, SETTLED (the fresh Opus read of fix round 2, findings 2 and 4, 12 Dec 26).
   1. A file with a conflict comes back from gitleaks as "b/<path>": the remerge diff puts a "remerge CONFLICT" line in
      that file's header, and gitleaks' diff reader then keeps the prefix. It is named by its own path again when the
      merge holds "<path>" and no "b/<path>" (holding both, it is kept as given), and its fingerprint rebuilt — so a path-only .gitleaksignore line
      ("<path>:<rule>:<line>", judged not a secret wherever it stands), which gitleaks matched against "b/…", is
      applied here, as is a full one.
   2. A finding whose lines stand, exactly and together, in either parent's version of the file is dropped, printing
      nothing: the resolution added nothing there — git's diff moved a parent's line (a "keep both" resolution with
      main's line first). Such a line was read where it was added: by the commits pass if this change added it, or on
      main before the change. A line no parent holds — a resolution's own — is kept.
   Anything that cannot be read (the merge's file, its parents) keeps the finding: unreadable is never green. */
export function settleMerges(repo, findings, offline = false) {
  const env = gitEnv(offline)
  const run = (args) => { try { return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, env, stdio: ['ignore', 'pipe', 'ignore'] }) } catch { return null } }
  const has = (commit, path) => run(['rev-parse', '--verify', '--quiet', `${commit}:${path}`]) !== null
  const linesOf = (commit, path) => { const t = run(['show', `${commit}:${path}`]); return t === null ? null : t.split(/\r?\n/) }
  const ignorePath = join(repo, '.gitleaksignore')
  const ignored = new Set(existsSync(ignorePath) ? readFileSync(ignorePath, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : [])
  const holds = (lines, block) => {
    for (let i = 0; i + block.length <= lines.length; i++) if (block.every((b, k) => lines[i + k] === b)) return true
    return false
  }
  const kept = []
  for (const f0 of findings) {
    const f = { ...f0 }
    const c = String(f.Commit || '')
    if (String(f.File).startsWith('b/') && has(c, f.File.slice(2))) {
      // Both "b/<path>" and "<path>" in the merge: which file gitleaks read cannot be told, so the finding stands as
      // it gave it — never judged by the other file's line (the narrow read of round 3, its 1).
      if (has(c, f.File)) { kept.push(f0); continue }
      f.File = f.File.slice(2)
      f.Fingerprint = `${c}:${f.File}:${f.RuleID}:${f.StartLine}`
    }
    if (ignored.has(f.Fingerprint) || ignored.has(`${f.File}:${f.RuleID}:${f.StartLine}`)) continue
    const mine = linesOf(c, f.File)
    const start = Number(f.StartLine), end = Number(f.EndLine) || start
    const parents = (run(['rev-parse', `${c}^@`]) || '').split(/\s+/).filter(Boolean)
    if (mine && start >= 1 && end >= start && end <= mine.length && parents.length) {
      const block = mine.slice(start - 1, end)
      if (parents.some((p) => { const pl = linesOf(p, f.File); return pl !== null && holds(pl, block) })) continue
    }
    kept.push(f)
  }
  return kept
}

const line = (f, tag) => `- ${f.RuleID} in ${f.File} line ${f.StartLine}, commit ${String(f.Commit || '').slice(0, 12)}${tag} — fingerprint ${f.Fingerprint}`

/* One pass: run, then judge whether the read was real. Returns findings (redacted) or an error, never a value. */
const NOT_DOWNLOADED = 'files missing — the download did not finish; re-run the job'
function pass(bin, repo, logOpts, reportPath, offline = false) {
  const t = Date.now()
  const g = gitleaks(bin, repo, logOpts, reportPath, offline)
  rmSync(reportPath, { force: true })
  if (g.error) return { error: `gitleaks could not be started (${g.error})` }
  if (g.status !== 0 && g.status !== 1) return { error: `gitleaks stopped with exit ${g.status}` }
  if (g.findings === null) return { error: 'gitleaks wrote no report' }
  if (g.status === 0 && g.findings.length) return { error: 'gitleaks found something but exited 0' }
  if (g.status === 1 && !g.findings.length) return { error: 'gitleaks exited 1 with nothing in its report (a failed scan)' }
  if (g.scanned === null) return { error: 'gitleaks did not say how many commits it scanned' }
  let expected
  try { expected = commitsWithAdditions(repo, logOpts, offline) } catch { return { error: offline ? NOT_DOWNLOADED : 'git could not list the commits to compare with' } }
  if (expected > 0 && g.scanned === 0) return { error: `gitleaks read nothing: 0 commits scanned where git shows ${expected} adding lines` }
  // A scan that stops part-way (a file it could not read, a cut-off) reads fewer commits than git shows adding lines;
  // more is not a fault (gitleaks counts a few merges git's count leaves out: 10423 against 10419 on the history).
  if (g.scanned < expected) return { error: `gitleaks read only ${g.scanned} of the ${expected} commits that add lines${offline ? ` (${NOT_DOWNLOADED})` : ''}` }
  return { findings: g.findings, scanned: g.scanned, expected, seconds: Math.round((Date.now() - t) / 1000) }
}

/* The merges pass: read, then settled (settleMerges, above). */
function mergesPass(bin, repo, range, reportPath, offline = false) {
  const p = pass(bin, repo, passMergesOpts(range), reportPath, offline)
  return p.findings ? { ...p, findings: settleMerges(repo, p.findings, offline) } : p
}

/* The whole scan of one mode: passes, summary, decision. Pure apart from running git and gitleaks. */
export function scan({ mode, bin, repo = '.', range = '', landed = '', event = '', offline = false, tmp = tmpdir() }) {
  const dir = mkdtempSync(join(tmp, 'secrets-scan-'))
  const passes = []
  try {
    // With lazy fetching off, a file the download missed would end the read part-way: counted first, so the summary
    // names the download at once rather than whatever error the read would meet.
    if (offline && (mode === 'change' || mode === 'history')) {
      const m = countMissing(repo)
      if (m.count !== 0) {
        const why = m.count === null ? m.error : `the download left ${m.count} files missing — re-run the job`
        return { exit: 1, lines: [`### Secrets scan: ${mode === 'change' ? 'this change' : 'the whole history'} could not be read — ${why}`], annotations: [`::error title=Secrets scan::${why}`] }
      }
    }
    if (mode === 'change') {
      if (!range) return { exit: 1, lines: ['### Secrets scan: no range given — nothing was scanned'], annotations: ['::error title=Secrets scan::no range to scan'] }
      passes.push({ name: 'the commits', ...pass(bin, repo, passOneOpts([range]), join(dir, 'p1.json'), offline) })
      passes.push({ name: 'the merges among them (what each resolution added)', tag: ' (in a merge)', ...mergesPass(bin, repo, [range], join(dir, 'pm.json'), offline) })
      if (landed) passes.push({ name: 'what landed (merges against their first parent)', tag: ' (as landed)', ...pass(bin, repo, passTwoOpts([landed]), join(dir, 'p2.json'), offline) })
    } else if (mode === 'history') {
      passes.push({ name: 'every commit of every branch', ...pass(bin, repo, passOneOpts(['--all']), join(dir, 'p1.json'), offline) })
      // Every two-parent merge's own resolution, on every branch — a pull request's "bring main in" merge that added a key a later
      // commit took out, landed and its branch deleted, is read by no other pass (the narrow read of round 2, finding 3).
      // Measured on his PC's whole history, 12 Dec 26: 414 merges read in 34 s (the pass above: 48 s), nothing found.
      passes.push({ name: 'every two-parent merge\'s resolution, on every branch', tag: ' (in a merge)', ...mergesPass(bin, repo, ['--all'], join(dir, 'pm.json'), offline) })
      const main = ['origin/main', 'main'].find((r) => { try { execFileSync('git', ['-C', repo, 'rev-parse', '--verify', '--quiet', r], { stdio: 'ignore' }); return true } catch { return false } })
      if (main) passes.push({ name: `${main}'s merges against main before them`, tag: ' (as landed)', ...pass(bin, repo, passTwoOpts([main]), join(dir, 'p2.json'), offline) })
    } else {
      return { exit: 2, lines: [`unknown mode ${mode}`], annotations: [] }
    }
  } finally { rmSync(dir, { recursive: true, force: true }) }

  const where = mode === 'change' ? 'this change' : 'the whole history'
  const errors = passes.filter((p) => p.error)
  const found = passes.flatMap((p) => (p.findings || []).map((f) => line(f, p.tag || '')))
  const lines = [`### Secrets scan: ${found.length ? `${found.length} found in ${where} (values redacted)` : `nothing found in ${where}`}`]
  for (const p of passes) lines.push(p.error ? `- ${p.name}: **could not be read** — ${p.error}` : `- ${p.name}: ${p.scanned} commits scanned (${p.expected} add lines) in ${p.seconds} s`)
  lines.push(...found)
  const annotations = []
  let exit = 0
  if (errors.length) { exit = 1; annotations.push(`::error title=Secrets scan::${where} could not be read — ${errors.map((e) => e.error).join('; ')}`) }
  if (found.length) {
    if (mode === 'change' || event === 'workflow_dispatch') { exit = 1; annotations.push(`::error title=Secrets scan::${found.length} found in ${where} — read the run's summary (raptor-port/docs/gates-and-deploy.md, D1408)`) }
    else annotations.push(`::warning title=Secrets in the history::${found.length} found that this change did not add — read the run's summary and decide each (raptor-port/docs/gates-and-deploy.md, D1408)`)
  }
  return { exit, lines, annotations, found: passes.flatMap((p) => p.findings || []) }
}

/* The command line, as the workflow calls it. */
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2)
  const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] || '' : '' }
  if (a[0] === 'download') {
    const d = download({ ref: process.env.GITHUB_REF || '', log: (s) => console.log(s) })
    const head = d.ok ? '### Secrets scan: the history downloaded, no file missing' : `### Secrets scan: the download failed — ${d.lines[d.lines.length - 1]}`
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, [head, ...d.lines.map((l) => `- ${l}`)].join('\n') + '\n\n')
    if (!d.ok) console.log(`::error title=Secrets scan::${d.lines[d.lines.length - 1]}`)
    process.exit(d.ok ? 0 : 1)
  }
  if (a[0] === 'missing') { const m = countMissing('.'); console.log(m.count === null ? m.error : `${m.count} files missing`); process.exit(m.count === null ? 1 : 0) }
  const r = scan({ mode: a[0], bin: opt('--bin'), range: opt('--range'), landed: opt('--landed'), event: opt('--event'), offline: opt('--offline') === 'yes', tmp: process.env.RUNNER_TEMP || tmpdir() })
  console.log(r.lines.join('\n'))
  for (const n of r.annotations) console.log(n)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, r.lines.join('\n') + '\n\n')
  process.exit(r.exit)
}
