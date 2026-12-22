#!/usr/bin/env node
/* THE CHOSEN-TESTS SEND — several unit test files on GitHub's machines instead of the whole PC ([TESTS-SEND], 22 Dec 26:
   his "Yes" to building it; heavy checks go to GitHub first, D3994). Run from raptor-port/, in the background:

     node scripts/ci/tests-send.mjs --chat 515 --files "src/ui/a.test.tsx src/leavewar/b.test.ts" [--files-from list.txt]
          [--name "part of a test's name"] [--out <new or empty folder>] [--anyway] [--dry-run]

   1. STAYS ON THE PC (exit 5): one file (a small job there already), or a set expected to take under about 45 s while
      no heavy check holds the PC. --anyway sends it all the same.
   2. THE SNAPSHOT. Saved and unsaved work go: a commit is built beside the checkout, in an index of its own — HEAD, every
      tracked change, and new code files under src/ and scripts/. The checkout, its index, its branch and the stash are
      not touched. Any other new file there is named and left out. What is sent is PUBLIC, like every pushed branch.
   3. THE SEND. The commit is pushed to a fresh branch, tests/<chat>-<UTC time>-<random>, never the job's own (D151). The
      push itself starts the job (.github/workflows/tests-send.yml), so nothing is left between "pushed" and "started".
   4. THE WAIT. No machine within 4 minutes: the run is stopped and the tests go back to the PC. At most 3 sends at once.
   5. THE RESULT. Every machine's report is downloaded and held against the files asked for (tests-form.mjs judge); the
      spare branch is deleted.
   Exit: 0 every test passed; 1 a test failed; 2 a wrong command; 3 three sends already out; 4 no result — run them on
   the PC; 5 small enough for the PC. GitHub's machines are Linux: a test about Windows itself stays on the PC. */
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FORM, checkForm, judge, machinesFor, readTimes } from './tests-form.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const JOB = '.github/workflows/tests-send.yml'
const MAX_SENDS = 3
const PICKUP_MS = 4 * 60_000
const WHOLE_MS = 30 * 60_000                // past the job's own limit of 20 minutes a machine
const SHORT_MS = 45_000                     // GitHub takes longer than this to get ready
const PC_WIDTH = 8                          // files the PC really works through at once, of its twelve

export function sendBranch(chat, now = new Date()) {
  const c = String(chat).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'chat'
  return `tests/${c}-${now.toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')}-${randomBytes(4).toString('hex')}`
}
/* An unknown file counts as long: guessing short would hold the PC with it. */
function pcTime(files, times) {
  const each = files.map(f => times[f] ?? Infinity)
  return Math.max(...each, each.reduce((a, b) => a + b, 0) / PC_WIDTH)
}

const CODE = /\.(?:tsx?|mts|cts|jsx?|mjs|cjs|json|css|html)$/
export function snapshot(run, form) {
  const dir = mkdtempSync(join(tmpdir(), 'raptor-tests-send-')), index = join(dir, 'index')
  const git = (args, opts = {}) => {
    const r = run('git', args, { env: { ...process.env, GIT_INDEX_FILE: index }, ...opts })
    if (r.status !== 0) throw Error(`git ${args[0]} failed: ${(r.stderr || '').trim().split('\n').at(-1)}`)
    return r.stdout
  }
  const list = text => text.split('\0').filter(Boolean)
  try {
    copyFileSync(resolve(git(['rev-parse', '--show-toplevel'], { env: process.env }).trim(), git(['rev-parse', '--path-format=absolute', '--git-path', 'index'], { env: process.env }).trim()), index)
    git(['add', '-u', '--', ':/'])
    const fresh = list(git(['ls-files', '-z', '--others', '--exclude-standard', '--', 'src', 'scripts']))
    const code = fresh.filter(f => CODE.test(f)), left = fresh.filter(f => !CODE.test(f))
    if (code.length) git(['add', '--pathspec-from-file=-', '--pathspec-file-nul'], { input: code.map(f => ':(literal)' + f).join('\0') })
    const top = git(['rev-parse', '--show-prefix']).trim()
    const blob = git(['hash-object', '-w', '--stdin'], { input: JSON.stringify(form) }).trim()
    git(['update-index', '--add', '--cacheinfo', `100644,${blob},${top}${FORM}`])
    const tree = git(['write-tree']).trim(), why = []
    const there = new Set(list(git(['ls-tree', '-r', '-z', '--name-only', '--full-tree', tree, '--', JOB, ...form.files.map(f => top + f)])))
    if (!there.has(JOB)) why.push('this branch has no job for it on GitHub: bring main in first')
    for (const f of form.files) if (!there.has(top + f)) why.push(`${f}: no such test file (GitHub's names are case-sensitive)`)
    const commit = git(['commit-tree', tree, '-p', 'HEAD', '-m', 'Chosen tests: a snapshot to run, never merged']).trim()
    return { commit, left, why }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

const defaults = { snapshot, times: readTimes, now: Date.now, log: console.log, sleep: ms => new Promise(r => setTimeout(r, ms)),
  run: (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 180_000, maxBuffer: 1 << 26, ...opts }) }

export async function main(argv, deps = defaults) {
  const { run, log, sleep, now } = deps
  const opt = n => { const i = argv.indexOf(n); return i < 0 ? undefined : argv[i + 1] }, has = n => argv.includes(n)
  const chat = opt('--chat'), from = opt('--files-from')
  const words = text => String(text ?? '').split(/\s+/).filter(Boolean).map(f => f.replace(/\\/g, '/').replace(/^(?:\.\/|raptor-port\/)/, ''))
  const files = [...new Set([...words(opt('--files')), ...(from ? words(readFileSync(from, 'utf8')) : [])])]
  if (!chat || !files.length) {
    log('usage: tests-send.mjs --chat <n> --files "<src/a.test.ts src/b.test.tsx>" [--files-from <list>] [--name "<test name>"] [--out <folder>] [--anyway] [--dry-run]')
    return 2
  }
  const times = deps.times(), form = { files, machines: machinesFor(files, times), ...(has('--name') ? { name: opt('--name') } : {}) }
  const refuse = why => { for (const w of why) log('REFUSED: ' + w); return 2 }
  const wrong = checkForm(form)
  if (wrong.length) return refuse(wrong)
  const branch = sendBranch(chat), out = resolve(opt('--out') ?? join(tmpdir(), 'raptor-tests', branch.slice(6)))
  try { if (readdirSync(out).length) return refuse([`${out} is not empty: choose a fresh folder`]) } catch (e) { if (e.code !== 'ENOENT') throw e }

  if (!has('--anyway')) {
    if (files.length === 1) { log(`One test file is a small job on the PC: npx vitest run ${files[0]}. Nothing sent.`); return 5 }
    if (pcTime(files, times) <= SHORT_MS) {
      let held = true
      try { held = JSON.parse(run(process.execPath, [join(ROOT, 'scripts', 'gatelock.mjs'), 'status', '--json']).stdout).held } catch { /* unknown: treat as busy */ }
      if (!held) { log(`These take under a minute and the PC is free: npx vitest run ${files.join(' ')}. Nothing sent.`); return 5 }
    }
  }

  const must = (cmd, args, what) => {
    const r = run(cmd, args)
    if (r.status !== 0) throw Error(`${what} failed: ${(r.stderr || r.stdout || '').trim().split('\n').slice(-2).join(' / ')}`)
    return r.stdout
  }
  const back = why => { log(`${why} No result: run these tests on the PC.`); return 4 }
  const ref = 'refs/heads/' + branch
  let pushed = false, id, url, ended = false
  try {
    const out3 = JSON.parse(must('gh', ['run', 'list', '--limit', '100', '--json', 'headBranch,status'], 'listing the runs'))
      .filter(r => String(r.headBranch).startsWith('tests/') && r.status !== 'completed').length
    if (out3 >= MAX_SENDS) { log(`${out3} sends are already out (at most ${MAX_SENDS} at once): wait for one, or run these on the PC.`); return 3 }

    const { commit, left, why } = deps.snapshot(run, form)
    if (left.length) log('Left out, not code: ' + left.join(', '))
    if (why.length) return refuse(why)
    log(`${files.length} test files → ${form.machines} machine(s), as ${branch}`)
    if (has('--dry-run')) { log('Dry run: nothing pushed.'); return 0 }

    const start = now()
    pushed = true                            // a lost reply may still have made the branch: the tidy-up looks either way
    must('git', ['push', '--porcelain', `--force-with-lease=${ref}:`, 'origin', `${commit}:${ref}`], 'pushing the spare branch')
    const api = async (path, what) => {      // reads only, so trying again is safe
      for (let n = 1; ; n++) {
        try { return JSON.parse(must('gh', ['api', 'repos/{owner}/{repo}/actions/' + path], what)) } catch (e) { if (n === 4) throw e; await sleep(5000) }
      }
    }
    let picked = false, conclusion
    while (!ended) {
      if (now() - start > (picked ? WHOLE_MS : PICKUP_MS)) return back(picked ? 'The run took over 30 minutes.' : 'No machine started within 4 minutes.')
      await sleep(picked ? 10_000 : 5000)
      if (!id) {
        const found = (await api(`runs?head_sha=${commit}`, 'finding the run')).workflow_runs?.[0]
        if (!found) continue
        ;({ id, html_url: url } = found)
        log('Started: ' + url)
      }
      if (!picked) picked = (await api(`runs/${id}/jobs`, 'reading the machines')).jobs.some(j => j.name.startsWith('tests ') && ['in_progress', 'completed'].includes(j.status))
      const state = await api('runs/' + id, 'reading the run')
      if (state.status === 'completed') { ended = true; conclusion = state.conclusion }
    }
    mkdirSync(out, { recursive: true })
    const got = run('gh', ['run', 'download', String(id), '-D', out])
    if (got.status !== 0) log('The reports did not all come back.')
    const reports = readdirSync(out, { recursive: true }).filter(f => String(f).endsWith('.json')).flatMap(f => {
      try { return [JSON.parse(readFileSync(join(out, String(f)), 'utf8'))] } catch { return [] }
    })
    const v = judge(reports, files, conclusion)
    for (const l of v.lines) log(l)
    log(`${v.passed} tests passed, ${v.failed} failed, ${v.missing.length} files with no result; ${Math.round((now() - start) / 1000)} s from the push. Reports: ${out}. Log: ${url}`)
    return v.code === 4 ? back('A file came back with no result.') : v.code
  } catch (e) { return back(e.message + '.') } finally {
    if (id && !ended) { try { must('gh', ['run', 'cancel', String(id)], 'stopping the run'); log('Stopped the run.') } catch { log('The run may still be going: ' + url) } }
    if (pushed) {
      const d = run('git', ['push', 'origin', '--delete', ref])
      if (d.status !== 0) log(`Could not delete the spare branch ${branch}: delete it by hand if it is there.`)
    }
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).then(c => { process.exitCode = c }, e => { console.log('tests-send: ' + (e?.message ?? e)); process.exitCode = 4 })
}
