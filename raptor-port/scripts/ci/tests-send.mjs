#!/usr/bin/env node
/* THE CHOSEN-TESTS SEND — several unit test files on one of GitHub's machines instead of the whole PC ([TESTS-SEND],
   22 Dec 26; heavy checks go to GitHub first, D3994). The design and why each part is as it is:
   docs/superpowers/plans/2026-12-22-tests-send-redesign.md. In the background:

     cd "<this checkout>/raptor-port" && node scripts/ci/tests-send.mjs --chat 515 --files "src/ui/a.test.tsx src/b.test.ts" [--dry-run]

   One send is one commit, one branch, one machine, one report.
   1. THE SNAPSHOT: this checkout as it is on disk, unsaved work too, built in a copy of the index, so nothing in the
      checkout changes. Its parent is the last commit shared with main, already public: never HEAD, which would publish
      every unpushed commit. Its name is neutral. The random ending of its number makes the commit this send's alone.
   2. ITS OWN: the branch refs/heads/tests/<number> at exactly that commit, and the one run of tests-send.yml for both.
      Nothing else is read, stopped or deleted — but for a branch of this tool's own making over an hour old, a killed
      send's (a send lives about 40 minutes at most).
   3. THE VERDICT (tests-form.mjs judge), said by the first word of the last line and by the exit code:
      PASSED 0 · WRONG COMMAND 2, nothing sent · FAILED 3 · NO RESULT 4, neither a pass nor a failure.
      Never 1: node and cd give 1 for a wrong folder, which would pass for "fails before the fix". */
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { copyFileSync, lstatSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { TEST_FILE, judge, messageOf, minutesFor, readTimes } from './tests-form.mjs'

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const JOB = '.github/workflows/tests-send.yml'
const MINUTE = 60_000
const MAX_SENDS = 3                         // GitHub's machines also run the checks that gate merges
const TOO_WIDE = 10                         // minutes on one machine
const PICKUP_MS = 15 * MINUTE               // of 1,304 jobs measured, none waited longer
const WHOLE_MS = 22 * MINUTE                // the job's own limit is 20
const DEAD_MS = 60 * MINUTE
const CODE = /^raptor-port\/(?:src|scripts)\/.*\.(?:tsx?|mts|cts|jsx?|mjs|cjs|css)$/
const OURS = /^refs\/heads\/tests\/\d+-(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)-[0-9a-f]{8}$/

class Wrong extends Error {}
const refuse = why => { throw new Wrong(why) }
export const sendId = (chat, ms) => `${chat}-${new Date(ms).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')}-${randomBytes(4).toString('hex')}`
const list = text => text.split('\0').filter(Boolean)

export function readCommand(argv) {
  let v
  try {
    v = parseArgs({ args: argv, strict: true, allowPositionals: false,
      options: { chat: { type: 'string', multiple: true }, files: { type: 'string', multiple: true }, 'dry-run': { type: 'boolean' } } }).values
  } catch (e) { refuse(e.message) }
  if (v.chat?.length !== 1 || !/^\d+$/.test(v.chat[0])) refuse('--chat takes the chat\'s number, once')
  const files = [...new Set((v.files ?? []).join(' ').split(/\s+/).filter(Boolean))]
  if (!files.length) refuse('--files "<src/a.test.ts src/b.test.tsx>": no test file named')
  const bad = files.filter(f => !TEST_FILE.test(f))
  if (bad.length) refuse('not a test file under src/, from raptor-port/: ' + bad.join(' '))
  return { chat: v.chat[0], files, dry: !!v['dry-run'] }
}

/* The commit to send. `own` is this send's folder, `run` a spawnSync in the checkout. Refuses by throwing Wrong. */
export function snapshot(run, own, files, id, ms) {
  const index = join(own, 'index')
  const git = (args, opts = {}) => {
    const r = run('git', args, { ...opts, env: { ...process.env, GIT_INDEX_FILE: index, ...opts.env } })
    if (r.status !== 0) throw Error(`git ${args[0]} failed: ${(r.stderr || '').trim().split('\n').at(-1)}`)
    return r.stdout
  }
  const real = args => run('git', args).stdout.trim()
  const top = real(['rev-parse', '--show-toplevel'])
  const at = { cwd: top }
  copyFileSync(real(['rev-parse', '--path-format=absolute', '--git-path', 'index']), index)
  // looked for before the add, which would hide them
  if (git(['ls-files', '-u', '-z'], at)) refuse('a merge here still has conflicts: settle them first')
  // --sparse: without it a file kept out of this checkout but written again goes in with its old text
  git(['add', '-u', '--sparse', '--', ':/'], at)
  for (const entry of list(git(['ls-files', '-v', '-z'], at))) {
    const tag = entry[0], path = entry.slice(2)
    if (/[a-z]/.test(tag)) refuse(`${path} is marked assume-unchanged, so git hides its edits: clear the mark first`)
    if (tag === 'S' && lstatSync(join(top, path), { throwIfNoEntry: false })) refuse(`${path} is marked to be skipped but is there: clear the mark first`)
  }
  const fresh = list(git(['ls-files', '-z', '--others', '--exclude-standard', '--', ':/'], at))
  const code = fresh.filter(f => CODE.test(f)), left = fresh.filter(f => !CODE.test(f))
  if (code.length) git(['add', '--sparse', '--pathspec-from-file=-', '--pathspec-file-nul'], { ...at, input: code.map(f => ':(literal)' + f).join('\0') })
  const tree = git(['write-tree'], at).trim()
  const tests = list(git(['ls-tree', '-r', '-z', '--name-only', tree, '--', 'raptor-port/src'], at)).map(f => f.slice(12)).filter(f => TEST_FILE.test(f))
  for (const f of files) {
    if (!tests.includes(f)) refuse(`${f}: no such test file here (capitals count)`)
    // vitest takes a file's name as part of a path, whatever its capitals
    const twin = tests.find(t => t !== f && !files.includes(t) && t.toLowerCase().includes(f.toLowerCase()))
    if (twin) refuse(`${f} would also run ${twin}: ask for both`)
  }
  const base = run('git', ['merge-base', 'HEAD', 'refs/remotes/origin/main'])
  if (base.status !== 0) refuse('no commit shared with origin/main: git fetch origin first')
  const who = { NAME: 'Claude', EMAIL: 'noreply@anthropic.com', DATE: `${Math.floor(ms / 1000)} +0000` }
  const env = Object.fromEntries(['AUTHOR', 'COMMITTER'].flatMap(r => Object.entries(who).map(([k, v]) => [`GIT_${r}_${k}`, v])))
  const commit = git(['commit-tree', tree, '-p', base.stdout.trim()], { ...at, env, input: messageOf(id, files) }).trim()
  const unsaved = list(git(['diff-tree', '-r', '-z', '--name-status', '--no-renames', 'HEAD', tree], at))
  return { commit, left, top, unsaved: unsaved.flatMap((w, i) => i % 2 ? [] : [`${w} ${unsaved[i + 1]}`]), branch: real(['branch', '--show-current']) || 'no branch' }
}

const defaults = { now: Date.now, log: console.log, sleep: ms => new Promise(r => setTimeout(r, ms)), snapshot, times: readTimes,
  run: (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: HERE, encoding: 'utf8', windowsHide: true, timeout: 180_000, maxBuffer: 1 << 28, ...opts }) }

/* Everything after the command line is read. Gives the verdict; what must be undone goes on `after`. */
async function send({ chat, files, dry }, { run, log, sleep, now, snapshot, times }, own, after) {
  const none = tally => ({ word: 'NO RESULT', tally })
  const minutes = minutesFor(files, times())
  if (minutes > TOO_WIDE) refuse(`about ${Math.round(minutes)} minutes on one machine: split it in two`)
  const id = sendId(chat, now()), ref = 'refs/heads/tests/' + id
  const { commit, left, unsaved, top, branch } = snapshot(run, own, files, id, now())
  log(`SNAPSHOT TAKEN: you may edit now. ${files.length} test files from ${top} (${branch}).`)
  log(unsaved.length ? 'Unsaved work sent too:\n  ' + unsaved.join('\n  ') : 'No unsaved work.')
  const leftOut = left.length ? 'New files LEFT OUT (git add one to send it):\n  ' + left.join('\n  ') : ''
  if (leftOut) log(leftOut)
  if (dry) return none('a dry run, nothing sent')

  const listing = run('git', ['ls-remote', 'origin', 'refs/heads/tests/*'])
  if (listing.status !== 0) return none('GitHub cannot be reached')
  const oursAt = (sha, was) => {              // somebody may have put work of their own on it since
    const r = run('gh', ['api', 'repos/{owner}/{repo}/commits/' + sha], { timeout: 30_000 })
    try { return JSON.parse(r.stdout).commit.message.startsWith(`Chosen tests ${was}\n`) } catch { return false }
  }
  let out = 0
  for (const line of listing.stdout.split('\n').filter(Boolean)) {
    const [sha, name] = line.trim().split(/\s+/), m = OURS.exec(name)
    if (!m) continue
    if (now() - Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5], m[6]) < DEAD_MS) out++
    else if (oursAt(sha, name.slice(17)) && run('git', ['push', `--force-with-lease=${name}:${sha}`, 'origin', '--delete', name]).status === 0) log('Cleared a killed send: ' + name.slice(11))
  }
  if (out >= MAX_SENDS) return none(`${out} sends are out already, the most at once: wait for one`)

  after.push(() => {
    // git refuses, and changes nothing, if the branch is gone or holds any other commit
    if (run('git', ['push', `--force-with-lease=${ref}:${commit}`, 'origin', '--delete', ref]).status !== 0) log(`The spare branch ${ref.slice(11)} was not deleted, if it was made at all; a send an hour from now clears it.`)
  })
  const push = run('git', ['push', '--porcelain', `--force-with-lease=${ref}:`, 'origin', `${commit}:${ref}`])
  if (push.status !== 0) {
    const there = run('git', ['ls-remote', 'origin', ref])   // the reply may be lost, not the push
    if (there.status !== 0 || there.stdout.trim().split(/\s+/)[0] !== commit) {
      // whole: a secret GitHub refused is named in the middle of it
      log("GitHub's answer to the push:\n" + [push.stderr, push.stdout].filter(Boolean).join('\n').trim())
      return none('the push did not go through')
    }
  }
  const ask = path => {                      // a failed read is "not known yet", never an answer
    const r = run('gh', ['api', 'repos/{owner}/{repo}/actions/' + path], { timeout: 30_000 })
    try { return r.status === 0 ? JSON.parse(r.stdout) : null } catch { return null }
  }
  const pushed = now()
  let mine, job, started
  after.push(() => {
    if (mine && job?.status !== 'completed') { run('gh', ['run', 'cancel', String(mine.id)], { timeout: 30_000 }); log('Asked GitHub to stop it.') }
  })
  while (job?.status !== 'completed') {
    if (started ? now() - started > WHOLE_MS : now() - pushed > PICKUP_MS) return none(started ? 'the machine did not finish in 22 minutes' : 'no machine started in 15 minutes')
    await sleep(started ? 10_000 : 5000)
    if (!mine) {
      mine = ask(`runs?head_sha=${commit}`)?.workflow_runs?.find(r => r.head_sha === commit && r.head_branch === 'tests/' + id && r.path === JOB)
      if (!mine) continue
      log('On GitHub: ' + mine.html_url)
    }
    job = ask(`runs/${mine.id}/jobs`)?.jobs?.find(j => j.name === 'tests') ?? job
    // started_at is no sign: GitHub fills it in for a job still queued
    if (!started && (job?.status === 'in_progress' || (job?.status === 'completed' && job.runner_name))) { started = now(); log(`A machine started after ${Math.round((started - pushed) / 1000)} s.`) }
  }
  let report
  for (let n = 1; n <= 3 && !report; n++) {
    if (n > 1) await sleep(5000)
    const to = join(own, 'report-' + n)
    if (run('gh', ['run', 'download', String(mine.id), '-n', 'tests-report', '-D', to], { timeout: 120_000 }).status !== 0) continue
    try { report = JSON.parse(readFileSync(join(to, 'tests.json'), 'utf8')) } catch { /* cut short: fetch it again */ }
  }
  const v = judge(report, files, job.conclusion)
  for (const l of v.lines) log(l)
  if (v.word === 'FAILED' && leftOut) log(leftOut)
  return { word: v.word, tally: `${v.tally}; ${Math.round((now() - pushed) / 1000)} s from the push. ${mine.html_url}` }
}

const CODES = { PASSED: 0, 'WRONG COMMAND': 2, FAILED: 3, 'NO RESULT': 4 }
export async function main(argv, deps = {}) {
  const d = { ...defaults, ...deps }, after = []
  let own, v
  try {
    const command = readCommand(argv)
    own = mkdtempSync(join(tmpdir(), 'raptor-tests-send-'))
    v = await send(command, d, own, after)
  } catch (e) { v = e instanceof Wrong ? { word: 'WRONG COMMAND', tally: e.message + '. Nothing sent.' } : { word: 'NO RESULT', tally: String(e?.message ?? e) } }
  for (const undo of after.reverse()) { try { undo() } catch (e) { d.log('Tidying up: ' + (e?.message ?? e)) } }
  if (own) rmSync(join(own, 'index'), { force: true })   // about 19 MB
  if (own && v.word === 'FAILED') d.log('The report is kept in ' + own)
  else if (own) try { rmSync(own, { recursive: true, force: true }) } catch { /* a temporary folder */ }
  if (v.word === 'NO RESULT') d.log('Neither a pass nor a failed test: send again, or run them on the PC through gatelock.mjs exec.')
  d.log(`${v.word}: ${v.tally}`)
  return CODES[v.word]
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).then(c => { process.exitCode = c }, e => { console.log('NO RESULT: ' + (e?.message ?? e)); process.exitCode = 4 })
}
