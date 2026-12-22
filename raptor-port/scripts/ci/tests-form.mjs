#!/usr/bin/env node
/* CHOSEN TESTS ON GITHUB — what the PC and GitHub's machines both rely on ([TESTS-SEND], 22 Dec 26; tests-send.mjs sends).
   The form is raptor-port/.tests-send.json in the sent commit: { files, machines, name? }. It is checked on the PC before
   a push and again on GitHub, and reaches vitest as a list of arguments, never as a line a shell reads.

     node scripts/ci/tests-form.mjs plan             (GitHub: checks the form, writes shards=<JSON list> to $GITHUB_OUTPUT)
     node scripts/ci/tests-form.mjs run <k/n> <out>  (GitHub: runs that machine's share, its JSON report to <out>) */
import { spawnSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const FORM = '.tests-send.json'
export const MAX_MACHINES = 4               // GitHub's machines also run every pull request's checks, which gate merges
const SHARE_MS = 4 * 60_000                 // test time a machine takes before another one is worth starting
const WORKERS = 3                           // vitest's own width on GitHub's four processors

const FILE = /^src\/(?:[\w@-][\w.@-]*\/)*[\w@-][\w.@-]*\.test\.tsx?$/
export function checkForm(form) {
  const why = [], files = form?.files
  if (!Array.isArray(files) || !files.length) return ['no test file named']
  for (const f of files) if (typeof f !== 'string' || !FILE.test(f)) why.push(`${JSON.stringify(f)}: not a test file under src/ (src/….test.ts or .test.tsx)`)
  for (const f of new Set(files.filter((f, i) => files.indexOf(f) !== i))) why.push(`${f} is named twice`)
  if (!Number.isInteger(form.machines) || form.machines < 1 || form.machines > MAX_MACHINES || form.machines > files.length) why.push(`machines: 1 to ${MAX_MACHINES}, never more than the files`)
  if (form.name !== undefined && (typeof form.name !== 'string' || !form.name || form.name.length > 300 || /[\x00-\x1f]/.test(form.name))) why.push('the test name: one line of text, at most 300 characters')
  return why
}

/* Each file's own time as GitHub measured it (src/testing/unit-times.ts, written by a script, one file a line). Read as
   text: importing it makes node print a warning about the project's module type. */
export function readTimes() {
  const text = readFileSync(join(ROOT, 'src/testing/unit-times.ts'), 'utf8')
  return Object.fromEntries([...text.matchAll(/^\s*'(src\/[^']+)': (\d+),?\s*$/gm)].map(m => [m[1], Number(m[2])]))
}
export function machinesFor(files, times) {
  const total = files.reduce((sum, f) => sum + (times[f] ?? 5000), 0)
  return Math.max(1, Math.min(MAX_MACHINES, files.length, Math.ceil(total / (SHARE_MS * WORKERS))))
}

/* `--name=value` in one argument, so a test name starting with a dash stays a name. The share is vitest's own --shard,
   split by measured time (src/testing/timed-sequencer.ts). */
export function vitestArgs(form, shard, out) {
  const m = /^([1-9])\/([1-9])$/.exec(shard ?? '')
  if (!m || Number(m[2]) !== form.machines || Number(m[1]) > form.machines) throw Error('not a share of this run: ' + shard)
  return ['vitest', 'run', ...form.files, `--shard=${shard}`, ...(form.name === undefined ? [] : [`--testNamePattern=${form.name}`]),
    '--reporter=default', '--reporter=json', `--outputFile.json=${out}`]
}

/* What came back, against what was asked. 0: every file reported and every test passed. 1: a test or a file failed, or
   nothing ran. 4: no result for a file — never a pass, and never a failure of the work. Pure. */
export function judge(reports, files, conclusion) {
  const lines = [], seen = new Set()
  let passed = 0, failed = 0
  const first = text => String(text || 'no message').split('\n')[0].slice(0, 300)
  for (const r of reports) for (const t of r?.testResults ?? []) {
    const path = String(t.name).replace(/\\/g, '/')
    const file = files.find(f => path.endsWith('/' + f)) ?? path.replace(/^.*\/raptor-port\//, '')
    seen.add(file)
    const bad = (t.assertionResults ?? []).filter(a => a.status === 'failed')
    passed += (t.assertionResults ?? []).filter(a => a.status === 'passed').length
    failed += bad.length
    for (const a of bad) lines.push(`FAILED ${file} — ${a.fullName}`, `    ${first(a.failureMessages?.[0])}`)
    if (t.status === 'failed' && !bad.length) { failed++; lines.push(`FAILED ${file} — the file itself`, `    ${first(t.message)}`) }
  }
  const missing = files.filter(f => !seen.has(f))
  for (const f of missing) lines.push(`NO RESULT for ${f}`)
  const code = failed ? 1 : missing.length ? 4 : 1
  if (failed || missing.length) return { code, passed, failed, missing, lines }
  if (!passed) return { code, passed, failed, missing, lines: ['No test ran: check the name, or every test in these files is skipped.'] }
  if (conclusion !== 'success') return { code, passed, failed, missing, lines: ['Every test passed, but the run ended in an error outside a test: read its log.'] }
  return { code: 0, passed, failed, missing, lines }
}

function command([cmd, shard, out]) {
  const form = JSON.parse(readFileSync(join(ROOT, FORM), 'utf8')), why = checkForm(form)
  for (const w of why) console.log('REFUSED: ' + w)
  if (why.length) return 1
  if (cmd === 'plan') {
    const shards = Array.from({ length: form.machines }, (_, i) => `${i + 1}/${form.machines}`)
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `shards=${JSON.stringify(shards)}\n`)
    console.log(`${form.files.length} test file(s) on ${form.machines} machine(s)`)
    return 0
  }
  if (cmd === 'run' && out) return spawnSync('npx', vitestArgs(form, shard, out), { cwd: ROOT, stdio: 'inherit' }).status ?? 1
  console.log('usage: tests-form.mjs plan | run <k/n> <report.json>')
  return 2
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exitCode = command(process.argv.slice(2))
