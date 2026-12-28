#!/usr/bin/env node
/* WHAT FAILED AND THEN PASSED WITH NO APP FILE CHANGED, BY NAME (28 Dec 26, [CHECKS-EACH-MERGE] step 1; the plan
 * docs/superpowers/plans/2026-12-28-checks-step1-plan.md §6). A test that fails, is run again and passes used to leave no
 * trace. deploy.yml's job `failed then passed` runs this after the test parts, on every run. It judges nothing: no verdict
 * reads it, and it ends well whatever GitHub answers.
 *
 *   node unsteady.mjs note <reports folder> <out folder>    REPO, RUN and ATTEMPT in the environment. Writes, where there is
 *                                something to keep, <out>/failed/failed.json (this try's failures) and
 *                                <out>/log/unsteady-tests.json (what failed and then passed), and says to GITHUB_OUTPUT which
 *   node unsteady.mjs list [--days 14]                      for a person: each, how often, when it last failed
 *
 * HOW ONE IS KNOWN. The run's app files get one id: git's list of the tested files, the notes left out (checks-passed.mjs
 * says what a note is). A try's failures are kept on GitHub under that id. A later try or run of the same id reads them, and
 * where that very test passed in it, or that step of that part, it is written down, once: on the run's page, as a warning, and
 * on the record `unsteady-tests`, kept 90 days. A browser test that passed on its one retry is written down at once.
 * NOT KNOWN HERE: a failure whose app files then changed. The chat judges that one itself.
 *
 * Nor, where two runs of the same files overlap, a pass whose run was read before the other had written its failure down; and two
 * that read one failure in the same moment may both name it on their pages (the list counts it once).
 *
 * EACH RESULT IS KNOWN BY WHEN IT ENDED: "then passed" is a pass that ended after the failure did, whichever run began first, and a
 * second try, which carries the parts it does not run again over with their first times (measured 28 Dec 26, run 51961627092),
 * brings no second failure with them.
 * Tests: node --test raptor-port/scripts/ci/unsteady.test.mjs (deploy.yml's job `build` runs them) */
import { execFile, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { notesOnly } from './checks-passed.mjs'
import { normalisePath } from '../held-by-runners.mjs'

export const RECORD = 'unsteady-tests'
export const FILE_ITSELF = '(the file itself)'
/* the summary jobs, which repeat what a part said, and this job */
const NO_PART = ['checks passed', 'quick check only', 'failed then passed']
const HELD = 'held by the runners'
const QUICK = 'unit-quick', QUICK_STEP = 'The tests that only read files'
/* the step of a part that runs its tests, and the guard's own: where a test is named, these failed because of it. Any other step that
   failed (a report not kept, an install) is named by itself */
const TEST_STEPS = { unit: 'Test', geometry: 'Geometry' }, HELD_STEP = 'Every test the register names ran and passed'
/* how many tries of one id are looked back on: GitHub finds a kept file by its exact name alone */
const TRIES = 10
/* a failure is kept 14 days (deploy.yml), so no older record can hold one; and so many files are asked for at once */
const KEPT_MS = 15 * 24 * 3600_000, AT_ONCE = 6
const each = async (list, f) => { const out = []; for (let i = 0; i < list.length; i += AT_ONCE) out.push(...await Promise.all(list.slice(i, i + AT_ONCE).map(f))); return out }
const failedName = (id, attempt) => `failed-${id}-${attempt}`
const isText = v => typeof v === 'string'
const time = t => Date.parse(t) || 0

/** One id for the app files of `git ls-tree -r -z HEAD` */
export function appId(tree) {
  const h = createHash('sha1')
  for (const l of tree.split('\0')) if (l && !notesOnly([l.slice(l.indexOf('\t') + 1)])) h.update(l + '\0')
  return h.digest('hex')
}

/* ---------- the runners' reports ---------- */

/** The job a leg's report comes from: `unit-raptor-3of10` is GitHub's "unit (raptor 3/10)", and `unit-quick`, a draft's file-reading
 *  tests, the job "build"; null for any other file */
export function jobOfLeg(leg) {
  if (leg === QUICK) return 'build'
  const m = /^(unit|geometry)-(.+)-(?:(?:part)?(\d+)of(\d+)|all)$/.exec(leg)
  return m && `${m[1]} (${m[2]}${m[3] ? ` ${m[3]}/${m[4]}` : ''})`
}
/** One leg's report: [{ project, file, name (whole, with its groups), state: passed | failed | retried, at: when it ended }]. A test that was
 *  switched off is not in it. One name met twice in a file passes only where both do. */
export function testsOf(leg, report) {
  const out = new Map(), rank = { passed: 0, retried: 1, failed: 2 }
  const add = (project, file, names, state, ended) => {
    const t = { project, file: file ?? '', name: names.filter(Boolean).join(' › '), state, at: new Date(ended).toISOString() }, k = JSON.stringify([project, file, t.name])
    if (state && !(rank[out.get(k)?.state] >= rank[state])) out.set(k, t)
  }
  if (leg.startsWith('unit-')) {
    const named = /^unit-(.+)-(?:\d+of\d+|all)$/.exec(leg)?.[1]
    for (const f of report.testResults ?? []) {
      const file = normalisePath(f.name), its = f.assertionResults ?? [], ended = f.endTime
      /* the quick run takes both projects' files in one go: vite.config.ts parts them by their folder */
      const project = named ?? (file?.startsWith('src/leavewar/') ? 'leavewar' : 'raptor')
      for (const a of its) add(project, file, [...(a.ancestorTitles ?? []), a.title], { passed: 'passed', failed: 'failed' }[a.status], ended)
      /* a file that stopped before any test of it failed: it could not be loaded, or its set-up fell over */
      if (f.status === 'passed' || !its.some(a => a.status === 'failed')) add(project, file, [FILE_ITSELF], f.status === 'passed' ? 'passed' : 'failed', ended)
    }
    return [...out.values()]
  }
  const root = String(report.config?.rootDir ?? '').replace(/\\/g, '/').replace(/\/$/, '')
  const walk = (suite, groups) => {
    for (const s of suite.specs ?? []) for (const t of s.tests ?? []) {
      /* a pass is one that was meant to pass and whose last try did: a test switched off after a failure is "flaky" to Playwright too */
      const last = t.results?.at(-1), passed = t.expectedStatus === 'passed' && last?.status === 'passed'
      const state = t.status === 'unexpected' || (t.status === 'flaky' && !passed) ? 'failed' : !passed ? undefined : t.status === 'flaky' ? 'retried' : 'passed'
      if (last) add(t.projectName, normalisePath(`${root}/${s.file ?? suite.file}`), [...groups, s.title], state, time(last.startTime) + (last.duration ?? 0))
    }
    for (const s of suite.suites ?? []) walk(s, [...groups, s.title])
  }
  /* the outermost suite is the file: its title is the file's name, no group */
  for (const s of report.suites ?? []) walk(s, [])
  return [...out.values()]
}

/* ---------- GitHub's own list of the run's parts ---------- */

/** How many minutes deploy.yml gives a job, asked by the name GitHub shows; 0 where it cannot be read */
export function limitsOf(workflow) {
  const jobs = []
  let at = null
  for (const l of workflow.slice(workflow.search(/^jobs:/m)).split(/\r?\n/)) {
    const key = /^ {2}([\w-]+):\s*$/.exec(l), name = /^ {4}name: (.+)$/.exec(l), limit = /^ {4}timeout-minutes: (\d+)/.exec(l)
    if (key) jobs.push(at = { name: key[1], minutes: 0 })
    else if (at && name) { at.start = name[1].includes('${{'); at.name = name[1].split('${{')[0] }
    else if (at && limit) at.minutes = Number(limit[1])
  }
  return name => jobs.find(j => (j.start ? j.name && name.startsWith(j.name) : j.name === name))?.minutes ?? 0
}
/** { failed, passed }: each part and step that failed, or was cut off at its part's own time limit, and each that passed.
 *  GitHub calls a part cut off so "cancelled", as it does one whose whole run was cancelled by a newer one (measured 28 Dec 26,
 *  runs 48833907609 and 52242896841): only the first ran its whole time, and only it says something. */
export function partsOf(jobs, workflow) {
  const limit = limitsOf(workflow), failed = [], passed = []
  for (const j of jobs) {
    if (j.status !== 'completed' || NO_PART.includes(j.name)) continue
    const at = j.completed_at, steps = j.steps ?? [], minutes = limit(j.name)
    const cut = j.conclusion === 'cancelled' && minutes > 0 && time(at) - time(j.started_at) >= minutes * 60_000
    if (['failure', 'timed_out'].includes(j.conclusion) || cut) {
      const bad = steps.filter(s => ['failure', 'timed_out', ...(cut ? ['cancelled'] : [])].includes(s.conclusion))
      /* no step to name: the machine was lost, or the part never began */
      for (const step of bad.length ? bad.map(s => s.name) : ['']) failed.push({ part: j.name, step, at })
    }
    for (const s of steps) if (s.conclusion === 'success') passed.push({ part: j.name, step: s.name, at })
    if (j.conclusion === 'success') passed.push({ part: j.name, step: '', at })
  }
  return { failed, passed }
}

/* ---------- what failed and then passed ---------- */

const keyOf = x => JSON.stringify(x.part === undefined ? ['test', x.project, x.file, x.name] : ['part', x.part, x.step])
const sayOf = x => (x.part === undefined ? `${x.project}, ${x.file}: "${x.name}"` : `the part "${x.part}"` + (x.step ? `, step "${x.step}"` : ''))
/* one failure, wherever it is met again: what, in which run, ended when */
const same = f => JSON.stringify([f.key, f.run, f.at])
const good = f => f && isText(f.key) && isText(f.say) && Number.isInteger(f.run) && isText(f.at) && time(f.at) > 0
const goodEntry = e => e && isText(e.key) && isText(e.say) && good({ ...e.failed, key: e.key, say: e.say })

/** This try, read against what earlier tries of the same app files left. `store.named(name, since)` lists the kept files of that name,
 *  `store.open(one)` reads one; each answers null where GitHub gave no answer. Gives { failedName, failed, log, fresh, unread }:
 *  what to keep of this try, the run's record (null: nothing to write), and what is new on it. */
export async function note({ id, run, attempt, jobs, reports, workflow, store }) {
  const unread = [], read = async (name, what) => {
    const all = await store.named(name)
    if (!all) { unread.push(what); return [] }
    return each(all, async a => ({ ...a, what: await store.open(a) }))
  }
  /* this try */
  const parts = partsOf(jobs, workflow), known = new Set(jobs.map(j => j.name)), failures = [], passes = new Map(), retried = [], told = new Set()
  const pass = (key, at) => { if (!(time(passes.get(key)) >= time(at))) passes.set(key, at) }
  for (const [leg, report] of Object.entries(reports)) {
    const part = jobOfLeg(leg)
    if (!known.has(part) || !report) continue
    for (const t of testsOf(leg, report)) {
      const f = { key: keyOf(t), say: sayOf(t), run, attempt, at: t.at }
      /* one that passed on its retry has passed: it answers an earlier try's failure too */
      if (t.state !== 'failed') pass(f.key, t.at)
      if (t.state === 'passed') continue
      if (t.state === 'retried') retried.push(f)
      else { failures.push(f); told.add(part) }
    }
  }
  const leg = p => TEST_STEPS[/^(unit|geometry) \(/.exec(p.part)?.[1]] === p.step
  /* the step that ran the tests named above, and the guard that only repeats a failed leg, are kept but not named besides */
  const besides = p => (told.has(p.part) && (leg(p) || p.step === QUICK_STEP)) || (p.part === HELD && p.step === HELD_STEP && parts.failed.some(leg))
  for (const p of parts.failed) failures.push({ key: keyOf(p), say: sayOf(p), run, attempt, at: p.at, ...(besides(p) ? { besides: true } : {}) })
  for (const p of parts.passed) pass(keyOf(p), p.at)

  /* what earlier tries of these files left */
  const kept = (await Promise.all(Array.from({ length: Math.max(TRIES, attempt) }, (_, i) => read(failedName(id, i + 1), 'the failures of earlier tries')))).flat()
  if (kept.some(k => !Array.isArray(k.what?.failures))) unread.push('the failures of an earlier try')
  const before = kept.flatMap(k => (Array.isArray(k.what?.failures) ? k.what.failures : [])).filter(f => good(f) && !f.besides)
  const found = [...retried.map(f => ({ key: f.key, say: f.say, how: 'its one retry', failed: f, passed: f })),
    ...before.filter(f => time(passes.get(f.key)) > time(f.at)).map(f => ({ key: f.key, say: f.say, how: 'a later try of the same app files', failed: f, passed: { run, attempt, at: passes.get(f.key) } }))]
    .map(e => ({ ...e, id, failed: { run: e.failed.run, attempt: e.failed.attempt, at: e.failed.at }, passed: { run: e.passed.run, attempt: e.passed.attempt, at: e.passed.at } }))
  const out = { failedName: failedName(id, attempt), failed: failures.length ? { id, failures } : null, log: null, fresh: [], unread }
  if (!found.length) return { ...out, unread: [...new Set(unread)] }

  /* once: not again where a record already holds it */
  const lists = await store.named(RECORD, Date.now() - KEPT_MS), records = lists && await each(lists, async a => ({ ...a, what: await store.open(a) }))
  const entries = r => (Array.isArray(r.what?.entries) ? r.what.entries.filter(goodEntry) : []), has = new Set((records ?? []).flatMap(entries).map(e => same({ ...e.failed, key: e.key })))
  for (const e of found) { const k = same({ ...e.failed, key: e.key }); if (!has.has(k)) { has.add(k); out.fresh.push(e) } }
  const mine = (records ?? []).find(r => r.run === run)
  /* a run has one record, and this try's would take the earlier try's place: where that could not be read, it is left as it is */
  if (!records || (mine && !Array.isArray(mine.what?.entries))) unread.push(`the record "${RECORD}"`)
  else if (out.fresh.length) out.log = { entries: [...(mine ? entries(mine) : []), ...out.fresh] }
  return { ...out, unread: [...new Set(unread)] }
}

/** The list for a person: each once, how often, when it last failed; `records` are the entries of each kept record */
export function tally(records) {
  const all = new Map(), seen = new Set()
  for (const e of records.flat().filter(goodEntry)) {
    const k = same({ ...e.failed, key: e.key })
    if (seen.has(k)) continue
    seen.add(k)
    const g = all.get(e.key) ?? { say: e.say, times: 0, last: '' }
    all.set(e.key, { ...g, times: g.times + 1, last: time(e.failed.at) > time(g.last) ? e.failed.at : g.last })
  }
  return [...all.values()].sort((a, b) => b.times - a.times || time(b.last) - time(a.last))
}

/** A name as it may stand in a log line GitHub reads: one line, so none of it can begin a command */
export const calm = s => String(s).replace(/[\r\n\u0085\u2028\u2029]+/g, ' ').slice(0, 400)
/** …and on a run's page: every sign the page would act on, as the sign itself */
export const onPage = s => calm(s).replace(/[&<>`|*_[\]\\#~@!]/g, c => `&#${c.charCodeAt(0)};`)

/* ---------- GitHub ---------- */

const sleep = ms => new Promise(z => setTimeout(z, ms))
const run1 = args => new Promise(done => execFile('gh', args, { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 60_000, windowsHide: true }, (e, out) => done(e ? null : out)))
/* asked three times, 5 seconds apart */
const gh = async args => { for (let i = 1; ; i++) { const got = await run1(args); if (got !== null || i === 3) return got; await sleep(5000) } }
const json = async path => { const t = await gh(['api', path]); try { return t === null ? null : JSON.parse(t) } catch { return null } }

function onGitHub(repo) {
  return {
    /* only files this repository's own runs kept: a stranger's copy cannot write here */
    named: async (name, since = 0) => {
      const all = []
      for (let page = 1; ; page++) {
        const got = await json(`repos/${repo}/actions/artifacts?name=${encodeURIComponent(name)}&per_page=100&page=${page}`)
        if (!Array.isArray(got?.artifacts)) return null
        all.push(...got.artifacts)
        if (got.artifacts.length < 100 || time(got.artifacts.at(-1).created_at) < since) break
      }
      return all.filter(a => a.name === name && !a.expired && time(a.created_at) >= since && a.workflow_run?.head_repository_id === a.workflow_run?.repository_id).map(a => ({ run: a.workflow_run.id, name: a.name }))
    },
    open: async a => {
      const dir = mkdtempSync(join(tmpdir(), 'unsteady-'))
      try {
        if (await gh(['run', 'download', String(a.run), '-R', repo, '-n', a.name, '-D', join(dir, 'its')]) === null) return null
        return JSON.parse(readFileSync(join(dir, 'its', readdirSync(join(dir, 'its'))[0]), 'utf8'))
      } catch { return null } finally { rmSync(dir, { recursive: true, force: true }) }
    },
  }
}

async function noteRun(reportsDir, outDir, env) {
  const repo = env.REPO, run = Number(env.RUN), attempt = Number(env.ATTEMPT), jobs = []
  for (let page = 1; ; page++) {
    const got = await json(`repos/${repo}/actions/runs/${run}/attempts/${attempt}/jobs?per_page=100&page=${page}`)
    if (!Array.isArray(got?.jobs)) throw new Error('GitHub did not list the parts of this run')
    jobs.push(...got.jobs)
    if (got.jobs.length < 100) break
  }
  const reports = {}
  for (const f of existsSync(reportsDir) ? readdirSync(reportsDir) : []) try { reports[f.replace(/\.json$/, '')] = JSON.parse(readFileSync(join(reportsDir, f), 'utf8')) } catch { console.log(`::warning::${calm(f)} could not be read`) }
  const root = fileURLToPath(new URL('../../..', import.meta.url))
  const got = await note({ id: appId(execFileSync('git', ['ls-tree', '-r', '-z', 'HEAD'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 })), run, attempt, jobs, reports,
    workflow: readFileSync(join(root, '.github/workflows/deploy.yml'), 'utf8'), store: onGitHub(repo) })
  const keep = (folder, file, what) => { if (what) { mkdirSync(join(outDir, folder), { recursive: true }); writeFileSync(join(outDir, folder, file), JSON.stringify(what, null, 1)) } }
  keep('failed', 'failed.json', got.failed); keep('log', RECORD + '.json', got.log)
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `name=${got.failedName}\nfailed=${!!got.failed}\nlog=${!!got.log}\n`)
  for (const e of got.fresh) console.log(`::warning title=Failed then passed::${calm(e.say)} failed and then passed, on ${e.how}, with no app file changed`)
  for (const u of got.unread) console.log(`::warning::${u} could not be read: something that failed and then passed may be missing here`)
  console.log(`${Object.keys(reports).length} test reports and ${jobs.length} parts read; ${got.failed?.failures.length ?? 0} failures kept, ${got.fresh.length} failed and then passed`)
  if (env.GITHUB_STEP_SUMMARY && got.fresh.length) {
    appendFileSync(env.GITHUB_STEP_SUMMARY, `### Failed and then passed, no app file changed\n\nLook into each today: mend it, or file it by name.\n\n${got.fresh.map(e => `- ${onPage(e.say)} (on ${e.how})`).join('\n')}\n\n`)
  }
}

async function list(argv, env) {
  const i = argv.indexOf('--days'), days = i < 0 ? 14 : Number(argv[i + 1])
  if (!(days > 0)) throw new Error('usage: unsteady.mjs list [--days 14]')
  const repo = env.REPO || (await json('repos/{owner}/{repo}'))?.full_name, github = onGitHub(repo), all = repo && await github.named(RECORD, Date.now() - days * 24 * 3600_000)
  if (!all) throw new Error('GitHub did not list the records')
  const records = await each(all, a => github.open(a)), lost = records.filter(r => !r).length, rows = tally(records.map(r => r?.entries ?? []))
  console.log(rows.length ? rows.map(r => `${r.times} x  last ${r.last.slice(0, 16).replace('T', ' ')} UTC  ${calm(r.say)}`).join('\n') : `Nothing failed and then passed in the last ${days} days.`)
  if (lost) { console.log(`${lost} of ${all.length} records could not be read: this list may lack some.`); process.exitCode = 3 }
}

async function main([mode, ...rest], env) {
  if (mode === 'list') return list(rest, env)
  if (mode !== 'note' || rest.length !== 2) throw new Error('usage: unsteady.mjs note <reports folder> <out folder> | list [--days 14]')
  /* it judges nothing, so nothing it meets may stop a run */
  try { await noteRun(rest[0], rest[1], env) } catch (e) { console.log(`::warning::What failed and then passed could not be written down: ${calm(e.message)}`) }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2), process.env).catch(e => { console.error('unsteady: ' + e.message); process.exitCode = 2 })
if (process.env.GITHUB_JOB === 'failed-then-passed' && process.env.ATTEMPT === '1') process.exitCode = 1 // TRIAL 635: this step fails on purpose
