#!/usr/bin/env node
/* THE BROWSER PARTS SPLIT BY TIME ([CI-SPEED], his D3900, 11 Dec 26). Playwright's own `--shard` gives each part an
   equal COUNT of tests, but their times differ widely: on run 48618863064 the scheduler's four parts carried 682 s,
   704 s, 1079 s and 1401 s of test time, so the run waited on the heaviest. For the projects named in SPLIT_BY_TIME
   each GitHub leg is given a list of whole test FILES instead, chosen so the parts carry about equal measured time
   (scripts/ci/e2e-times.json, written by scripts/e2e-times.mjs). The project's own `fullyParallel` still spreads one
   file's tests across the leg's workers, so a large file does not run on one worker alone.

   Every leg works the plan out again from the same two inputs — the project's file list as Playwright itself lists it
   (`playwright test --list`, the config's own testMatch: never a copy of it) and the times file — so the parts are
   the same on every machine of one run, cover every file once, and a file the times do not know (a new one) is given
   the list's mean time. A leg then checks its own report afterwards (`verify`): exactly its files ran, no more, no
   fewer — so a filter that matched too much or too little fails the leg instead of passing over a file.

     node scripts/ci/e2e-parts.mjs args <project> <k/n>          the leg's file arguments for `playwright test`
     node scripts/ci/e2e-parts.mjs verify <report.json> <project> <k/n>   red unless the report ran exactly those files
     node scripts/ci/e2e-parts.mjs show <project> <n>            each part's files and its planned time (for a person) */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/* the Playwright projects whose legs are split by time; the Leave War's two keep `--shard` — one file
   (leavewar.spec.ts) is three quarters of each, so whole files cannot be spread, while a count of its many tests can */
export const SPLIT_BY_TIME = ['raptor']

const here = dirname(fileURLToPath(import.meta.url))

/* The parts: the longest file first, each to the part with the least planned time so far (the lowest part number on
   a tie); files of equal time in name order — so the plan depends on nothing but its inputs. */
export function planParts(files, times, n) {
  if (!Number.isInteger(n) || n < 1) throw new Error(`a part count of ${n} is not a whole number of at least 1`)
  const uniq = [...new Set(files)]
  if (uniq.length !== files.length) throw new Error('the file list names a file twice')
  const known = uniq.filter(f => Number.isFinite(times[f]))
  const mean = known.length ? known.reduce((a, f) => a + times[f], 0) / known.length : 1
  const cost = f => (Number.isFinite(times[f]) ? times[f] : mean)
  const order = [...uniq].sort((a, b) => cost(b) - cost(a) || (a < b ? -1 : a > b ? 1 : 0))
  const parts = Array.from({ length: n }, () => ({ files: [], ms: 0 }))
  for (const f of order) {
    let best = 0
    for (let i = 1; i < n; i++) if (parts[i].ms < parts[best].ms) best = i
    parts[best].files.push(f)
    parts[best].ms += cost(f)
  }
  for (const p of parts) p.files.sort()
  return parts
}

/* "k/n" → [k, n], each a whole number, 1 ≤ k ≤ n */
export function parsePart(s) {
  const m = /^(\d+)\/(\d+)$/.exec(String(s || ''))
  if (!m) throw new Error(`"${s}" is not a part written k/n`)
  const k = Number(m[1]), n = Number(m[2])
  if (k < 1 || k > n) throw new Error(`part ${k} of ${n} does not exist`)
  return [k, n]
}

/* a file name → a filter Playwright matches against the test file's path and nothing else: the name with its
   regular-expression characters escaped, after a path separator, at the end */
export function fileFilter(file) {
  if (!/^[A-Za-z0-9._-]+$/.test(file)) throw new Error(`"${file}" is not a plain file name directly in the test folder — the part filter cannot name it safely`)
  return `[/\\\\]${file.replace(/[.]/g, '\\.')}$`
}

/* Playwright groups both --list and run reports by the file it loaded.
   A nested suite or spec can point at the helper that declared it instead. */
export function filesOfReport(report) {
  const out = new Set()
  const hasTests = suite => suite.specs?.length || suite.suites?.some(hasTests)
  for (const suite of report.suites || []) {
    if (!hasTests(suite)) continue
    if (!suite.file) throw new Error('Playwright reported tests without a file suite name')
    out.add(suite.file.replace(/\\/g, '/'))
  }
  return [...out].sort()
}

/* the project's files as Playwright lists them (no browser, no server — about 5 s) */
export function listedFiles(project, readReport = JSON.parse) {
  /* Playwright's own command file, run by this node — no shell, no npx; from raptor-port/, where the config is */
  const cli = join(here, '..', '..', 'node_modules', '@playwright', 'test', 'cli.js')
  const json = execFileSync(process.execPath, [cli, 'test', `--project=${project}`, '--list', '--reporter=json'], {
    encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, cwd: join(here, '..', '..'),
    // the report goes to this command's output, never to a leg's report file the workflow named for the real run
    env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: '', PLAYWRIGHT_JSON_OUTPUT_NAME: '' },
  })
  const files = filesOfReport(readReport(json))
  if (!files.length) throw new Error(`Playwright lists no test file for the ${project} project`)
  return files
}

export function readTimes(project) {
  const all = JSON.parse(readFileSync(join(here, 'e2e-times.json'), 'utf8'))
  const t = all[project]
  if (!t || typeof t !== 'object') throw new Error(`scripts/ci/e2e-times.json has no times for the ${project} project`)
  return t
}

function partOf(project, part) {
  if (!SPLIT_BY_TIME.includes(project)) throw new Error(`the ${project} project is not split by time (SPLIT_BY_TIME)`)
  const [k, n] = parsePart(part)
  const parts = planParts(listedFiles(project), readTimes(project), n)
  return parts[k - 1]
}

/* run as a command, not imported (by its test or scripts/e2e-times.mjs) */
if (process.argv[1] && /[\\/]scripts[\\/]ci[\\/]e2e-parts\.mjs$/.test(process.argv[1])) {
  const [cmd, ...a] = process.argv.slice(2)
  try {
    if (cmd === 'args') {
      const p = partOf(a[0], a[1])
      if (!p.files.length) throw new Error(`part ${a[1]} of ${a[0]} has no file — fewer files than parts`)
      process.stdout.write(p.files.map(fileFilter).join('\n') + '\n')
    } else if (cmd === 'verify') {
      const [reportPath, project, part] = a
      const want = partOf(project, part).files
      const got = filesOfReport(JSON.parse(readFileSync(reportPath, 'utf8')))
      const missing = want.filter(f => !got.includes(f)), extra = got.filter(f => !want.includes(f))
      if (missing.length || extra.length) {
        console.error(`${project} part ${part}: the report does not hold exactly its files —${missing.length ? ` not run: ${missing.join(', ')};` : ''}${extra.length ? ` run but not its own: ${extra.join(', ')}` : ''}`)
        process.exit(1)
      }
      console.log(`${project} part ${part}: its ${want.length} files ran, and no other`)
    } else if (cmd === 'show') {
      const [project, n] = a
      const parts = planParts(listedFiles(project), readTimes(project), Number(n))
      parts.forEach((p, i) => console.log(`part ${i + 1}/${n}: ${Math.round(p.ms / 1000)} s planned, ${p.files.length} files — ${p.files.join(' ')}`))
    } else {
      console.error('usage: e2e-parts.mjs args <project> <k/n> | verify <report.json> <project> <k/n> | show <project> <n>')
      process.exit(2)
    }
  } catch (e) {
    console.error(`e2e-parts: ${e.message}`)
    process.exit(1)
  }
}
