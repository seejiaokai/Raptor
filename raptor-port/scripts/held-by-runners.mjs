/* THE RUNNER GUARD FOR THE REGISTER OF RULES HELD BY TESTS ([HELD-BY-RUNNERS], his D3312 as D3394 restates it, and his
 * go D3392 — the plan docs/superpowers/plans/2026-12-07-held-by-runners-plan.md §1, revised by a fresh Fable).
 *
 * held-by-tests.mjs reads the test files' TEXT and can be fooled: a skip in an imported helper, a skip through an
 * options object, a file the runner's settings no longer run (the register's head lists each, reproduced 5 Dec 26).
 * This asks the runners instead. Every unit and browser leg of GitHub's run writes its runner's JSON report
 * (.github/workflows/deploy.yml, "Keep the test report"); the job `held by the runners` gathers them into one folder
 * and runs this. For every row of docs/held-by-tests.md it finds every result of that file and title, in every
 * project and shard, and the row is HELD only when at least one was found and every one found ran and passed.
 *
 * It FAILS CLOSED: a leg of deploy.yml's matrices with no readable report, a report with no tests in it, a path it
 * cannot place, a title shape it cannot match, a row of a file no runner reports — each is red, never passed over.
 * A Playwright case that failed once and passed on its one retry ("flaky") is held, and printed as a warning.
 *
 * The canaries (F-H10): src/testing/held-by-runners-canary.test.ts and e2e/held-by-runners-canary.spec.ts each hold one
 * test switched off on purpose, titled CANARY; it must be found, and found skipped, in each runner's reports — so a
 * tool update that changes what a skipped test looks like in a report turns this red at once.
 *
 *   node scripts/held-by-runners.mjs <reports folder>      (from raptor-port/; exit 1 on any failure)
 *
 * Its tests: scripts/held-by-runners.test.mjs (the Docs guard runs them). */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseRegister, unescapeSource, impossibleEscape } from './held-by-tests.mjs'

export const CANARY = 'held-by-runners canary — switched off on purpose; the runner guard must read it as skipped'
export const CANARY_FILES = { unit: 'src/testing/held-by-runners-canary.test.ts', geometry: 'e2e/held-by-runners-canary.spec.ts' }
const MIN_FIXED = 12

/* ---------- titles: from the register's source form to what a runner reports ---------- */

/* Undo the escapes a JavaScript string or template literal may hold. The register quotes a title as its source writes
   it (`squadron\'s`); the runner reports the string's value (`squadron's`). One decoder, shared with the mark's check
   (held-by-tests.mjs carries — Part B fixes round 2, Astra 2): it lives there, and is re-exported here. */
export { unescapeSource }

/* A row's title as a matcher. A plain title must equal the reported one. A template title (`${page}` — a test made in a
   loop) becomes a pattern, each `${…}` matching any text, and it needs MIN_FIXED fixed characters or more, or it would
   match nearly every test of its file. A `%s`-style title of test.each, or a `$name` one, is refused: none is cited
   today, and half-supporting one would hold the wrong cases. */
export function titleMatcher(source) {
  if (/%[sdifjoO#%]/.test(source) || /(^|[^\\])\$[A-Za-z_]/.test(source.replace(/\$\{/g, ''))) {
    return { error: 'a test.each title (%s or $name) — the guard cannot tell its cases apart; cite a test with a written-out title' }
  }
  if (impossibleEscape(source)) return { error: 'a title with a \\u{…} escape past U+10FFFF, which no string can hold — cite the test\'s title as it is written' }
  const parts = [], holes = []
  let i = 0, fixed = ''
  while (i < source.length) {
    if (source[i] === '\\') { fixed += source.slice(i, i + 2); i += 2; continue }
    if (source[i] === '$' && source[i + 1] === '{') {
      let depth = 1, j = i + 2
      while (j < source.length && depth) { if (source[j] === '{') depth++; else if (source[j] === '}') depth--; j++ }
      if (depth) return { error: 'a template title whose ${…} never closes' }
      parts.push(fixed); fixed = ''; holes.push(source.slice(i, j)); i = j; continue
    }
    fixed += source[i++]
  }
  parts.push(fixed)
  const lits = parts.map(unescapeSource)
  if (!holes.length) return { exact: lits[0] }
  const fixedLen = lits.join('').length
  if (fixedLen < MIN_FIXED) return { error: `a template title with only ${fixedLen} fixed characters — it would match too many tests` }
  const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  /* `*?`, not `+?`: a substitution may be empty (Astra's read, 7 Dec 26 — an empty case skipped beside a filled one
     passed unseen) */
  return { pattern: new RegExp('^' + lits.map(esc).join('[\\s\\S]*?') + '$') }
}

const matches = (m, title) => (m.exact !== undefined ? title === m.exact : m.pattern.test(title))

/* ---------- paths: every runner's file name to the register's form (from raptor-port/) ---------- */

export function normalisePath(p) {
  const s = String(p || '').replace(/\\/g, '/')
  const at = s.lastIndexOf('/raptor-port/')
  if (at >= 0) return s.slice(at + '/raptor-port/'.length)
  return null
}

/* ---------- reading the reports ---------- */

/* One Vitest JSON report → results { file, title, ok, state }. Vitest's statuses: passed, failed, skipped, pending,
   todo, disabled; only "passed" holds. */
export function fromVitest(report) {
  const out = []
  for (const tr of report.testResults || []) {
    const file = normalisePath(tr.name)
    for (const a of tr.assertionResults || []) out.push({ file, rawFile: tr.name, title: a.title, state: a.status, ok: a.status === 'passed', skipped: a.status === 'skipped', flaky: false })
  }
  return out
}

/* One Playwright JSON report → results. A case holds when it was expected to pass and its last try passed: a
   `test.fail()` case reports "expected" while its result is "failed" (Fable's F-H3), so `outcome` alone is not enough. */
export function fromPlaywright(report) {
  const out = []
  const root = (report.config && report.config.rootDir) || ''
  const walk = (suite, file) => {
    const f = suite.file || file
    for (const spec of suite.specs || []) {
      const rel = spec.file || f
      const path = normalisePath(rel && root ? `${root.replace(/\\/g, '/').replace(/\/$/, '')}/${rel}` : rel)
      for (const t of spec.tests || []) {
        const results = t.results || []
        const last = results[results.length - 1]
        const lastStatus = last ? last.status : 'none'
        /* held only on the three known fields all saying so: outcome "expected" or "flaky", expected to pass, last try
           passed — an outcome the guard does not know never passes (Astra's read, 7 Dec 26) */
        const ok = (t.status === 'expected' || t.status === 'flaky') && t.expectedStatus === 'passed' && lastStatus === 'passed'
        const skipped = t.status === 'skipped' && t.expectedStatus === 'skipped' && lastStatus === 'skipped'
        out.push({ file: path, rawFile: rel, title: spec.title, project: t.projectName, state: ok ? (t.status === 'flaky' ? 'flaky' : 'passed') : `${t.status || 'none'} (expected ${t.expectedStatus}, last try ${lastStatus})`, ok, skipped, flaky: ok && t.status === 'flaky' })
      }
    }
    for (const s of suite.suites || []) walk(s, f)
  }
  for (const s of report.suites || []) walk(s, s.file)
  return out
}

/* ---------- which legs GitHub's run has: read from deploy.yml, never typed in here (F-H6) ---------- */

/* The legs of one job's matrix: `geometry-lw-phone-all`, `unit-raptor-3of6` — the same names the workflow's step
   writes. Read from the job's block of deploy.yml: its `include:` entries, each a `project:` (quoted or not) and an
   optional `shard: k/n` — or, on a browser leg split by time, `part: k/n`, named `…-part<k>of<n>` ([CI-SPEED],
   D3900) — in either order. Anything else inside the list — another key, a line it cannot read, an entry
   with no project — THROWS: a leg the guard cannot name would be a leg whose report it never asks for (Astra's read,
   7 Dec 26: a quoted name was left out in silence). */
export function legsOf(workflow, job) {
  const lines = workflow.split(/\r?\n/)
  const start = lines.findIndex(l => l === `  ${job}:`)
  if (start < 0) throw new Error(`no job "${job}"`)
  let end = lines.findIndex((l, i) => i > start && /^ {2}[A-Za-z0-9_-]+:\s*$/.test(l))
  if (end < 0) end = lines.length
  const block = lines.slice(start + 1, end)
  const inc = block.findIndex(l => /^\s*include:\s*$/.test(l))
  if (inc < 0) throw new Error(`the ${job} job has no matrix include list`)
  const incIndent = block[inc].search(/\S/)
  const entries = []
  let cur = null, dashIndent = -1
  const field = (k, v, at) => {
    const val = v.trim().replace(/^(['"])(.*)\1$/, '$2')
    if (k === 'project' && /^[\w-]+$/.test(val)) cur.project = val
    else if (k === 'shard' && /^\d+\/\d+$/.test(val) && !cur.part) cur.shard = val.replace('/', 'of')
    /* a browser leg split by time ([CI-SPEED], D3900 — scripts/ci/e2e-parts.mjs): `part: k/n`, its leg named
       `geometry-raptor-part1of4`; never beside a shard, never a unit leg's */
    else if (k === 'part' && job === 'geometry' && /^\d+\/\d+$/.test(val) && !cur.shard) cur.part = `part${val.replace('/', 'of')}`
    else throw new Error(`the ${job} matrix's line "${at.trim()}" is not a project, a shard or a part the guard can read`)
  }
  for (const l of block.slice(inc + 1)) {
    if (!l.trim() || /^\s*#/.test(l)) continue
    const ind = l.search(/\S/)
    if (ind <= incIndent) break
    const d = /^(\s*)-\s+([\w-]+):(.*)$/.exec(l)
    if (d) { if (cur) entries.push(cur); cur = {}; dashIndent = d[1].length; field(d[2], d[3].replace(/\s+#.*$/, ''), l); continue }
    const f = /^\s*([\w-]+):(.*)$/.exec(l)
    if (f && cur && ind > dashIndent) { field(f[1], f[2].replace(/\s+#.*$/, ''), l); continue }
    throw new Error(`the ${job} matrix's line "${l.trim()}" cannot be read`)
  }
  if (cur) entries.push(cur)
  if (!entries.length) throw new Error(`the ${job} matrix lists no legs`)
  for (const e of entries) if (!e.project) throw new Error(`an entry of the ${job} matrix has no project`)
  return entries.map(e => `${job}-${e.project}-${e.shard || e.part || 'all'}`)
}

/* ---------- the verdict ---------- */

/* { fails, warns, held, rows } for the register text, deploy.yml's text and the reports folder's files
   ({ name: parsed JSON | Error }). It reads the register with the text check's own reader (parseRegister), so the two
   count the same rows; an empty register is red (F-H8). */
export function verdict({ register, workflow, reports }) {
  const fails = [], warns = []
  const results = []
  const legs = []
  for (const job of ['unit', 'geometry']) {
    try { legs.push(...legsOf(workflow, job)) } catch (e) { fails.push(`deploy.yml: the guard cannot read the ${job} matrix (${e.message}), so it cannot tell which reports to expect`) }
  }
  /* two legs of one name upload one artifact, the later overwriting the earlier: one leg's report would never be read
     (the fresh Opus read, 7 Dec 26) */
  for (const leg of new Set(legs.filter((l, i) => legs.indexOf(l) !== i))) fails.push(`deploy.yml: two legs are both named ${leg} — one's report would overwrite the other's`)
  for (const leg of legs) {
    const r = reports[`${leg}.json`]
    if (r === undefined) { fails.push(`${leg}: no report — that leg never said which tests ran (did it crash, time out, or lose its upload step?)`); continue }
    if (r instanceof Error) { fails.push(`${leg}: its report cannot be read (${r.message})`); continue }
    const got = leg.startsWith('unit-') ? fromVitest(r) : fromPlaywright(r)
    if (!got.length) { fails.push(`${leg}: its report holds no tests`); continue }
    if (leg.startsWith('geometry-')) {
      const project = leg.slice('geometry-'.length).replace(/-(all|\d+of\d+|part\d+of\d+)$/, '')
      const other = got.find(x => x.project !== project)
      if (other) fails.push(`${leg}: its report holds a test of project "${other.project}", not "${project}" — it is not that leg's report`)
      const sh = r.config && r.config.shard
      const want = /-(\d+)of(\d+)$/.exec(leg)
      if (want && !(sh && String(sh.current) === want[1] && String(sh.total) === want[2])) fails.push(`${leg}: its report does not say it is shard ${want[1]} of ${want[2]}`)
      /* a part split by time says which part it is in the config's metadata (playwright.config.ts, E2E_PART), and is
         no shard; that it ran exactly its part's files the leg itself checked (e2e-parts.mjs verify) */
      const part = /-part(\d+)of(\d+)$/.exec(leg)
      const said = r.config && r.config.metadata && r.config.metadata.e2ePart
      if (part && (sh || said !== `${part[1]}/${part[2]}`)) fails.push(`${leg}: its report does not say it is part ${part[1]} of ${part[2]}`)
    }
    for (const x of got) {
      if (x.file === null) fails.push(`${leg}: a result's file "${x.rawFile}" cannot be placed under raptor-port/`)
      else results.push({ ...x, leg })
    }
  }
  /* a report named as a test leg's but of no leg the guard read is red: a leg it failed to name (the fresh Opus read) */
  for (const name of Object.keys(reports)) if (!legs.includes(name.replace(/\.json$/, ''))) (/^(unit|geometry)-/.test(name) ? fails : warns).push(`${name}: a report of no leg deploy.yml names — not read`)

  /* the canaries: each runner must report its canary, skipped */
  for (const [kind, file] of Object.entries(CANARY_FILES)) {
    const found = results.filter(x => x.file === file && x.title === CANARY)
    if (!found.length) fails.push(`the canary in ${file} was not in any ${kind} report — the guard can no longer see that runner's results`)
    else if (found.some(x => !x.skipped)) fails.push(`the canary in ${file} did not read as skipped (${found.map(x => x.state).join(', ')}) — the reports' shape has changed; the guard cannot be trusted until it reads them again`)
  }

  const rows = parseRegister(register)
  let held = 0
  for (const row of rows) {
    const at = `docs/held-by-tests.md line ${row.line}: \`${row.file}\``
    if (row.error) { fails.push(`${at} — ${row.error}`); continue }
    if (!row.file.startsWith('src/') && !row.file.startsWith('e2e/')) { fails.push(`${at} — cannot be cited until its runner reports to the guard (only src/ under Vitest and e2e/ under Playwright do)`); continue }
    const m = titleMatcher(row.title)
    if (m.error) { fails.push(`${at} "${row.title}" — ${m.error}`); continue }
    const found = results.filter(x => x.file === row.file && matches(m, x.title))
    if (!found.length) { fails.push(`${at} — no runner ran a test titled "${row.title}" (renamed, deleted, or a file the settings no longer run?)`); continue }
    const bad = found.filter(x => !x.ok)
    if (bad.length) { fails.push(`${at} — "${row.title}" did not pass: ${bad.map(x => `${x.leg}${x.project ? ` ${x.project}` : ''} ${x.state}`).join('; ')}`); continue }
    for (const x of found.filter(x => x.flaky)) warns.push(`${at} — "${x.title}" passed only on its retry (${x.leg})`)
    held++
  }
  if (!rows.length) fails.push('docs/held-by-tests.md: no rows read — the register is empty or unreadable')
  return { fails, warns, held, rows: rows.length }
}

function readReports(dir) {
  const out = {}
  if (!existsSync(dir)) return out
  for (const f of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    try { out[f] = JSON.parse(readFileSync(join(dir, f), 'utf8')) } catch (e) { out[f] = e }
  }
  return out
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  const here = join(fileURLToPath(import.meta.url), '..', '..')
  const dir = process.argv[2] || join(here, 'results')
  const { fails, warns, held, rows } = verdict({
    register: readFileSync(join(here, 'docs', 'held-by-tests.md'), 'utf8'),
    workflow: readFileSync(join(here, '..', '.github', 'workflows', 'deploy.yml'), 'utf8'),
    reports: readReports(dir),
  })
  for (const w of warns) console.log(`::warning::${w}`)
  console.log(`held by the runners: ${rows} register rows read, ${held} held`)
  if (fails.length) {
    for (const f of fails) console.log(`::error::${f}`)
    console.log(`\n${fails.length} problem(s). A row holds only when every test it names ran and passed in GitHub's run — supply proved cover in the same change, or put the rule's line back on its page (docs/held-by-tests.md).`)
    process.exit(1)
  }
}
