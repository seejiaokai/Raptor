#!/usr/bin/env node
/* CHOSEN TESTS ON GITHUB — what the PC and GitHub's machine share ([TESTS-SEND]; the design:
   docs/superpowers/plans/2026-12-22-tests-send-redesign.md). The files to run are lines of the sent commit's message, so
   there is no form file to collide with a chat's own, and they reach vitest as a list, never as a line a shell reads.

     node scripts/ci/tests-form.mjs run     (GitHub: runs the files named in the commit checked out, ends as vitest ended) */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
/* The sender's limits, which the PC's door reads too (scripts/pc-door.mjs). Sends out at once (D4851): targets, not ceilings,
   since two chats asking in one moment can pass them by one or two; GitHub's 40 machines then queue the last. They also run
   the checks that gate merges, so while two of those go the old three hold. */
export const MAX_SENDS = 10
export const CHAT_SENDS = 4                 // of them, one chat's
export const BUSY_SENDS = 3                 // while two full checks are going, or GitHub does not say
export const SPLIT_SENDS = 3                // one ask is split into at most this many
export const TOO_WIDE = 10                  // minutes on one machine
const ALONE = 18                            // one file by itself: the machine's own limit is 20, its install counted
/** Would these files be too much for one machine? `minutes` as minutesFor gives them. */
export const tooWide = (files, minutes) => minutes > (files.length === 1 ? ALONE : TOO_WIDE)
/** One file this slow goes to GitHub at once (D4851): a send costs about 1.3 minutes and the push, so a shorter one costs less here. */
export const SLOW_MS = 60_000
/** It asks git for the list of files the PC's own project holds: on GitHub it would read another's, and prove nothing. */
export const PRIVATE_FILES = 'src/powerapps/private-files.test.ts'
export const TEST_FILE = /^src\/(?:[\w@-][\w.@-]*\/)*[\w@-][\w.@-]*\.test\.tsx?$/

/** A chat's number, as typed, in a branch's name or on an old line: 09 is chat 9. */
export const chatNumber = text => /^\d+$/.test(text) ? String(Number(text)) : String(text)
/** Every push of a sender goes out by these words: git's own setting push.followTags would publish this PC's tags with it, a delete's too. */
export const toGitHub = (...words) => ['push', '--no-follow-tags', '--porcelain', 'origin', ...words]

export const messageOf = (id, files) => `Chosen tests ${id}\n\n${files.join('\n')}\n`
export const filesOf = message => String(message).split(/\r?\n/).filter(l => TEST_FILE.test(l))

/* Each file's own time as GitHub measured it (src/testing/unit-times.ts, written by a script, one file a line). Read as
   text: importing it makes node print a warning about the project's module type. */
export function readTimes() {
  const text = readFileSync(join(ROOT, 'src/testing/unit-times.ts'), 'utf8')
  return Object.fromEntries([...text.matchAll(/^\s*'(src\/[^']+)': (\d+),?\s*$/gm)].map(m => [m[1], Number(m[2])]))
}
/* Minutes on one machine: never less than its longest file, and it works through three at a time. */
export function minutesFor(files, times) {
  const each = files.map(f => (times[f] ?? 5000) + 1000)
  return Math.max(...each, each.reduce((a, b) => a + b, 0) / 3) / 60_000
}

/** Is this file known to be slow, and one GitHub can run? One with no listed time is not known to be. */
export const slowFile = (f, times = readTimes()) => TEST_FILE.test(f) && f !== PRIVATE_FILES && times[f] >= SLOW_MS && !tooWide([f], minutesFor([f], times))

/* A share of 1/1 starts the longest files first (src/testing/timed-sequencer.ts). */
const vitestArgs = (files, report) => ['vitest', 'run', ...files, '--shard=1/1', '--reporter=default', '--reporter=json', `--outputFile.json=${report}`]
/* The report goes to GitHub's own temporary folder, never into the checkout, where one could have come with the commit. */
export function runHere(run = spawnSync, temp = process.env.RUNNER_TEMP) {
  const message = run('git', ['log', '-1', '--format=%B'], { cwd: ROOT, encoding: 'utf8' })
  const files = message.status === 0 ? filesOf(message.stdout) : []
  // vitest with no file named runs every test there is
  if (!files.length) { console.log('No test file is named in this commit.'); return 1 }
  if (!temp) { console.log('No RUNNER_TEMP: this runs on GitHub only.'); return 1 }
  return run('npx', vitestArgs(files, `${temp}/tests-report/tests.json`), { cwd: ROOT, stdio: 'inherit' }).status ?? 1
}

/* The verdict, from GitHub's report and the job's own conclusion. FAILED: an asked file was seen to fail. PASSED: every
   asked file, and nothing else, is there whole and passed. Anything else is NO RESULT: neither a pass nor a failure. Pure. */
export function judge(report, files, conclusion) {
  const lines = [], first = text => String(text ?? '').split('\n')[0].trim().slice(0, 300)
  const nameOf = t => { const p = String(t?.name ?? '').replace(/\\/g, '/'), at = p.indexOf('/raptor-port/'); return at < 0 ? p : p.slice(at + 13) }
  const results = Array.isArray(report?.testResults) ? report.testResults : []
  const testsOf = t => Array.isArray(t?.assertionResults) ? t.assertionResults : []
  let failed = 0
  for (const t of results) {
    const name = nameOf(t)
    if (!files.includes(name)) continue
    const bad = testsOf(t).filter(a => a?.status === 'failed')
    for (const a of bad) lines.push(`failed: ${name} — ${a.fullName}`, `    ${first(a.failureMessages?.[0]) || 'no message: read the log'}`)
    if (!bad.length && t.status === 'failed') lines.push(`failed: ${name} — the file itself`, `    ${first(t.message) || 'no message: read the log'}`,
      ...testsOf(t).length ? [] : ['    did not load: no test ran, so this proves nothing about a fix'])
    failed += bad.length || (t.status === 'failed' ? 1 : 0)
  }
  if (failed) return { word: 'FAILED', lines, tally: `${failed} failed` }

  const why = [], all = results.flatMap(testsOf), count = s => all.filter(a => a?.status === s).length
  if (!results.length) why.push('no report came back')
  for (const f of files) {
    const mine = results.filter(t => nameOf(t) === f)
    if (mine.length !== 1) { if (results.length) why.push(`${f}: ${mine.length ? 'reported twice' : 'not in the report'}`) }
    else if (mine[0].status !== 'passed' || !testsOf(mine[0]).some(a => a?.status === 'passed')) why.push(`${f}: no test in it passed`)
  }
  for (const t of results) if (!files.includes(nameOf(t))) why.push(`${nameOf(t) || 'a nameless file'}: ran, though nobody asked for it`)
  if (all.some(a => !['passed', 'skipped', 'todo'].includes(a?.status))) why.push('a test did not finish')
  if (results.length && (report.success !== true || report.numFailedTests !== 0 || report.numTotalTests !== all.length)) why.push('the report does not agree with itself')
  if (conclusion !== 'success') why.push(`GitHub's job ended "${first(conclusion) || 'unknown'}" with no failed test in the report: an error outside a test, or the machine's own`)
  if (why.length) return { word: 'NO RESULT', lines: why, tally: 'the report is not whole' }
  const skipped = count('skipped') + count('todo')
  const lost = results.flatMap(t => testsOf(t).filter(a => a.status !== 'passed').map(a => `skipped: ${nameOf(t)} — ${a.fullName}`))
  return { word: 'PASSED', lines: lost, tally: `${count('passed')} tests in ${files.length} files` + (skipped ? `, ${skipped} skipped` : '') }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  if (process.argv[2] === 'run') process.exitCode = runHere()
  else { console.log('usage: tests-form.mjs run'); process.exitCode = 2 }
}
