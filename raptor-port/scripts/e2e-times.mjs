#!/usr/bin/env node
/* Writes scripts/ci/e2e-times.json — each browser test file's measured test time on GitHub's machines, for the
   projects whose legs are split by time ([CI-SPEED], his D3900, 11 Dec 26) — from the JSON reports the geometry legs of
   one or more GitHub runs keep as artifacts. The parts are planned by scripts/ci/e2e-parts.mjs; a file the list does not
   know still runs (it is given the list's mean time), so the list only needs refreshing when the parts drift apart
   again (read each leg's time: `gh run view <id> --json jobs`).

     node scripts/e2e-times.mjs <run id> [<run id> …]     (from raptor-port/; needs the gh command, signed in)

   A file's time is the sum of its tests' durations (every retry included) in one run, and the mean across the runs that
   ran it — the work a part's machine must do for that file, whichever of its workers takes each test. */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SPLIT_BY_TIME } from './ci/e2e-parts.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, 'ci', 'e2e-times.json')
const runs = process.argv.slice(2).filter(a => /^\d+$/.test(a))
if (!runs.length) {
  console.error('usage: node scripts/e2e-times.mjs <run id> [<run id> …]')
  process.exit(2)
}

const seen = {} // project -> file -> [ms per run]
for (const run of runs) {
  const dir = mkdtempSync(join(tmpdir(), `e2e-times-${run}-`))
  try {
    execFileSync('gh', ['run', 'download', run, '-p', 'geometry-*', '-D', dir], { stdio: 'inherit' })
    const perRun = {} // project -> file -> ms
    for (const leg of readdirSync(dir)) {
      const f = join(dir, leg, `${leg}.json`)
      if (!existsSync(f)) continue
      const r = JSON.parse(readFileSync(f, 'utf8'))
      const walk = (s) => {
        for (const sp of s.specs || []) for (const t of sp.tests || []) {
          if (!SPLIT_BY_TIME.includes(t.projectName)) continue
          const ms = (t.results || []).reduce((a, x) => a + (x.duration || 0), 0)
          const p = (perRun[t.projectName] ||= {})
          p[sp.file] = (p[sp.file] || 0) + ms
        }
        for (const c of s.suites || []) walk(c)
      }
      for (const s of r.suites || []) walk(s)
    }
    for (const [project, files] of Object.entries(perRun)) for (const [file, ms] of Object.entries(files)) ((seen[project] ||= {})[file] ||= []).push(ms)
    console.log(`run ${run}: ${Object.entries(perRun).map(([p, f]) => `${p} ${Object.keys(f).length} files`).join(', ') || 'no split project found'}`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const result = { _comment: `WRITTEN BY scripts/e2e-times.mjs from run(s) ${runs.join(', ')}; do not edit by hand. Each browser test file's test time in milliseconds on GitHub's machines, read by scripts/ci/e2e-parts.mjs to split a project's legs by time.` }
for (const project of SPLIT_BY_TIME) {
  const files = seen[project] || {}
  if (!Object.keys(files).length) throw new Error(`no report of the ${project} project in run(s) ${runs.join(', ')} — measure a run that ran it`)
  result[project] = Object.fromEntries(Object.keys(files).sort().map(f => [f, Math.round(files[f].reduce((a, b) => a + b, 0) / files[f].length)]))
}
writeFileSync(out, JSON.stringify(result, null, 2) + '\n')
console.log(`wrote ${out}`)
