#!/usr/bin/env node
/* WHAT FAILED AND THEN PASSED WITH NO APP FILE CHANGED, BY NAME (28 Dec 26, [CHECKS-EACH-MERGE] step 1; the plan
 * docs/superpowers/plans/2026-12-28-checks-step1-plan.md §6, redesigned by a fresh Fable the same day). A test that fails, is run again
 * and passes used to leave no trace. deploy.yml's job `failed then passed` runs this after the test parts, on every run. It judges
 * nothing: no verdict reads it, and it ends well whatever GitHub answers.
 *
 *   node unsteady.mjs id <out folder>                       one id for the run's app files: to GITHUB_OUTPUT and <out>/app.txt
 *   node unsteady.mjs note <reports folder> <out folder>    REPO, RUN and ATTEMPT in the environment. Writes, where there is something to
 *                                keep, <out>/try.json and <out>/found.txt
 *   node unsteady.mjs list [--days 14]                      for a person: each, how often, when it last failed
 *
 * THE ONE RULE. A failure is "then passed" when a try that BEGAN AFTER THE FAILURE WAS OVER holds a pass of the same thing: that very test,
 * or that step of that part. A browser test that passed on its one retry is found at once.
 * ONLY GITHUB'S OWN TIMES say what came when: when a try began, when a part began and ended, when a report was kept. A second try carries
 * the parts it does not run again over with their first times (measured 28 Dec 26, run 51961627092), so what began before the try, or
 * was kept before it, is an earlier try's and is not read as this one's.
 *
 * WHAT IS KEPT ON GITHUB, nothing with content ever written over:
 *   app-<id>              14 days: a run of these app files. Its name is all it says. The id is git's list of the tested files, the notes
 *                         left out (checks-passed.mjs says what a note is)
 *   unsteady-try-<n>      90 days: one try's failures, and what it found
 *   failed-then-passed    90 days: this run found something. Its name is all it says
 *
 * NOT KNOWN HERE: a failure whose app files then changed (the chat judges that one itself); a pass in a run begun before the failure was
 * over; whatever failed in a run that was then cancelled whole, where this does not run. Two runs that read one failure in the same moment may both name it on
 * their pages: the list counts it once.
 * Tests: node --test raptor-port/scripts/ci/unsteady.test.mjs (deploy.yml's job `build` runs them) */
import { execFile, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { notesOnly } from './checks-passed.mjs'
import { normalisePath } from '../held-by-runners.mjs'

export const FOUND = 'failed-then-passed'
export const FILE_ITSELF = '(the file itself)'
export const tryName = attempt => `unsteady-try-${attempt}`
export const appName = id => `app-${id}`
const TRY = /^unsteady-try-\d+$/, REPORT = /^(?:unit|geometry)-/
/* the summary jobs, which repeat what a part said, and this job */
const NO_PART = ['checks passed', 'quick check only', 'failed then passed']
/* so many questions at once; and none is begun after four minutes, for the step has five */
const AT_ONCE = 6, ASK_FOR = 4 * 60_000
const each = async (list, f) => { const out = []; for (let i = 0; i < list.length; i += AT_ONCE) out.push(...await Promise.all(list.slice(i, i + AT_ONCE).map(f))); return out }
const isText = v => typeof v === 'string'
const time = t => Date.parse(t) || 0

/** One id for the app files of `git ls-tree -r -z HEAD` */
export function appId(tree) {
  const h = createHash('sha1')
  for (const l of tree.split('\0')) if (l && !notesOnly([l.slice(l.indexOf('\t') + 1)])) h.update(l + '\0')
  return h.digest('hex')
}

/* ---------- the runners' reports ---------- */

/** One report, by the name it was kept under: [{ project, file, name (whole, with its groups), state: passed | failed | retried }]. A test that
 *  was switched off is not in it. One name met twice in a file passes only where both do. */
export function testsOf(leg, report) {
  const out = new Map(), rank = { passed: 0, retried: 1, failed: 2 }
  const add = (project, file, names, state) => {
    const t = { project, file: file ?? '', name: names.filter(Boolean).join(' › '), state }, k = JSON.stringify([project, file, t.name])
    if (state && !(rank[out.get(k)?.state] >= rank[state])) out.set(k, t)
  }
  if (leg.startsWith('unit-')) {
    const named = /^unit-(.+)-(?:\d+of\d+|all)$/.exec(leg)?.[1]
    for (const f of report.testResults ?? []) {
      const file = normalisePath(f.name), its = f.assertionResults ?? []
      /* `unit-quick`, a draft's few, takes both projects' files in one go: vite.config.ts parts them by their folder */
      const project = named ?? (file?.startsWith('src/leavewar/') ? 'leavewar' : 'raptor')
      for (const a of its) add(project, file, [...(a.ancestorTitles ?? []), a.title], { passed: 'passed', failed: 'failed' }[a.status])
      /* a file that stopped before any test of it failed: it could not be loaded, or its set-up fell over */
      if (f.status === 'passed' || !its.some(a => a.status === 'failed')) add(project, file, [FILE_ITSELF], f.status === 'passed' ? 'passed' : 'failed')
    }
    return [...out.values()]
  }
  const root = String(report.config?.rootDir ?? '').replace(/\\/g, '/').replace(/\/$/, '')
  const walk = (suite, groups) => {
    for (const s of suite.specs ?? []) for (const t of s.tests ?? []) {
      /* a pass is one whose last try passed: a test switched off after a failure is "flaky" to Playwright too, and one meant to fail "expected" */
      const passed = t.results?.at(-1)?.status === 'passed'
      const state = t.status === 'unexpected' || (t.status === 'flaky' && !passed) ? 'failed' : !passed ? undefined : t.status === 'flaky' ? 'retried' : 'passed'
      add(t.projectName, normalisePath(`${root}/${s.file ?? suite.file}`), [...groups, s.title], state)
    }
    for (const s of suite.suites ?? []) walk(s, [...groups, s.title])
  }
  /* the outermost suite is the file: its title is the file's name, no group */
  for (const s of report.suites ?? []) walk(s, [])
  return [...out.values()]
}

/* ---------- this try ---------- */

/** { failed, passed } of the parts this try ran, each by part and step ('' the part whole). GitHub calls a part cut off at its own limit
 *  "cancelled", as it does each part of a run a newer one cancelled (measured 28 Dec 26, runs 48833907609 and 52242896841): deploy.yml does not
 *  start this in a cancelled run, whose parts would all be named here (measured in the trial, run 52278074835), so here it means the first. (Not measured: that
 *  GitHub starts this job after a part was cut off. If not, that run is red anyway and its failures go unnamed.) */
export function partsOf(jobs, began) {
  const failed = [], passed = [], bad = ['failure', 'timed_out', 'cancelled']
  for (const j of jobs) {
    if (j.status !== 'completed' || NO_PART.includes(j.name) || !(time(j.started_at) >= time(began))) continue
    const steps = j.steps ?? []
    if (bad.includes(j.conclusion)) {
      const its = steps.filter(s => bad.includes(s.conclusion))
      /* no step to name: the machine was lost, or the part never began */
      for (const step of its.length ? its.map(s => s.name) : ['']) failed.push({ part: j.name, step, over: j.completed_at })
    }
    for (const s of steps) if (s.conclusion === 'success') passed.push({ part: j.name, step: s.name })
    if (j.conclusion === 'success') passed.push({ part: j.name, step: '' })
  }
  return { failed, passed }
}

const keyOf = x => JSON.stringify(x.part === undefined ? ['test', x.project, x.file, x.name] : ['part', x.part, x.step])
const sayOf = x => (x.part === undefined ? `${x.project}, ${x.file}: "${x.name}"` : `the part "${x.part}"` + (x.step ? `, step "${x.step}"` : ''))

/** What this try holds of its own: { failed, retried: [{ key, say, over }], passes: Set of keys }. `mine` is GitHub's list of the run's kept files,
 *  null where it gave none: then no report can be told for this try's, and the parts alone speak. */
export function own({ began, jobs, mine, reports }) {
  const parts = partsOf(jobs, began), failed = [], retried = [], passes = new Set(parts.passed.map(keyOf))
  for (const [leg, report] of Object.entries(reports)) {
    const kept = (mine ?? []).find(a => a.name === leg && time(a.created_at) >= time(began))
    if (!kept || !report) continue
    for (const t of testsOf(leg, report)) {
      const f = { key: keyOf(t), say: sayOf(t), over: kept.created_at }
      if (t.state === 'failed') failed.push(f)
      /* one that passed on its retry has passed: it answers an earlier try's failure too */
      else { passes.add(f.key); if (t.state === 'retried') retried.push(f) }
    }
  }
  return { failed: [...failed, ...parts.failed.map(p => ({ key: keyOf(p), say: sayOf(p), over: p.over }))], retried, passes }
}

/* ---------- what failed and then passed ---------- */

const goodFailure = f => f && isText(f.key) && isText(f.say) && time(f.over) > 0
const goodFound = f => goodFailure(f) && Number.isInteger(f.run) && Number.isInteger(f.attempt)
const goodTry = t => t && isText(t.id) && Number.isInteger(t.run) && Number.isInteger(t.attempt) && time(t.began) > 0 && Array.isArray(t.failed) && Array.isArray(t.found)
/* one failure, wherever it is met again */
const same = f => JSON.stringify([f.key, f.run, f.attempt])

/** The kept tries of these runs: [try…], and in `unread` what could not be read. `known` holds a run's list where it is had already. `store.kept(run)` lists a run's kept files, `store.open(run, name)` reads
 *  one; each answers null where GitHub gave no answer. */
async function triesOf(runs, store, unread, known = {}) {
  const lists = await each(runs, async run => ({ run, files: known[run] ?? await store.kept(run) }))
  if (lists.some(l => !l.files)) unread.push('the files an earlier run kept')
  const names = lists.flatMap(l => (l.files ?? []).filter(a => TRY.test(a.name)).map(a => ({ run: l.run, name: a.name })))
  const tries = await each(names, a => store.open(a.run, a.name))
  if (tries.some(t => !goodTry(t))) unread.push('the failures of an earlier try')
  return tries.filter(goodTry)
}

/** This try, read against what earlier tries of the same app files left. `store.runs(name)` lists the runs of this project that hold a kept file of that
 *  name. `keep(what)` puts this try's file on disk: once before the first question about earlier tries, and again with what they brought.
 *  Gives { kept, fresh, unread }: the file (null: nothing to keep), what is new, what GitHub did not answer. */
export async function note({ id, run, attempt, began, jobs, mine, reports, store, keep }) {
  const unread = mine ? [] : ["this run's kept files"], me = own({ began, jobs, mine, reports })
  /* a report GitHub lists and the download did not bring, or the other way round: its tests are not known here by name */
  const legs = (mine ?? []).filter(a => REPORT.test(a.name))
  if (mine && (legs.some(a => time(a.created_at) >= time(began) && !reports[a.name]) || Object.keys(reports).some(leg => !legs.some(a => a.name === leg)))) unread.push('a test report of this try')
  const found = me.retried.map(f => ({ ...f, run, attempt, how: 'its one retry' }))
  const file = () => (me.failed.length || found.length ? { id, run, attempt, began, failed: me.failed, found } : null)
  if (file()) keep(file())
  const runs = await store.runs(appName(id))
  if (!runs) unread.push('the earlier runs of these files')
  const tries = (await triesOf([...new Set([run, ...(runs ?? [])])], store, unread, mine ? { [run]: mine } : {})).filter(t => t.id === id && !(t.run === run && t.attempt === attempt))
  const has = new Set([...found, ...tries.flatMap(t => t.found.filter(goodFound))].map(same))
  for (const t of tries) for (const f of t.failed.filter(goodFailure)) {
    const e = { key: f.key, say: f.say, over: f.over, run: t.run, attempt: t.attempt, how: 'a later try of the same app files' }
    if (!me.passes.has(f.key) || !(time(began) > time(f.over)) || has.has(same(e))) continue
    has.add(same(e)); found.push(e)
  }
  if (file()) keep(file())
  return { kept: file(), fresh: found, unread: [...new Set(unread)] }
}

/** The list for a person: each once, how often, when it last failed; `tries` are kept tries, told from `since` on */
export function tally(tries, since = 0) {
  const all = new Map(), seen = new Set()
  for (const f of tries.filter(t => time(t.began) >= since).flatMap(t => t.found.filter(goodFound))) {
    if (seen.has(same(f))) continue
    seen.add(same(f))
    const g = all.get(f.key) ?? { say: f.say, times: 0, last: '' }
    all.set(f.key, { ...g, times: g.times + 1, last: time(f.over) > time(g.last) ? f.over : g.last })
  }
  return [...all.values()].sort((a, b) => b.times - a.times || time(b.last) - time(a.last))
}

/** A name as it may stand in a log line GitHub reads: one line, so none of it can begin a command */
export const calm = s => String(s).replace(/[\r\n\u0085\u2028\u2029]+/g, ' ').slice(0, 400)
/** …and on a run's page: every sign the page would act on, as the sign itself */
export const onPage = s => calm(s).replace(/[&<>`|*_[\]\\#~@!]/g, c => `&#${c.charCodeAt(0)};`)

/* ---------- GitHub ---------- */

const sleep = ms => new Promise(z => setTimeout(z, ms))
const run1 = args => new Promise(done => execFile('gh', args, { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 30_000, windowsHide: true }, (e, out) => done(e ? null : out)))

/** GitHub, each question asked twice, 5 seconds apart, and none begun after `until` */
export function onGitHub(repo, until = Infinity) {
  const gh = async args => { for (let i = 1; Date.now() < until; i++) { const got = await run1(args); if (got !== null || i === 2) return got; await sleep(5000) } return null }
  const json = async path => { const t = await gh(['api', path]); try { return t === null ? null : JSON.parse(t) } catch { return null } }
  const all = async (path, key) => {
    const out = []
    for (let page = 1; ; page++) {
      const got = await json(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`)
      if (!Array.isArray(got?.[key])) return null
      out.push(...got[key])
      if (got[key].length < 100) return out
    }
  }
  /* only files this project's own runs kept: a stranger's copy cannot write here */
  const ours = files => files && files.filter(a => !a.expired && a.workflow_run?.head_repository_id === a.workflow_run?.repository_id)
  return {
    json,
    attempt: (run, attempt) => json(`repos/${repo}/actions/runs/${run}/attempts/${attempt}`),
    jobs: (run, attempt) => all(`repos/${repo}/actions/runs/${run}/attempts/${attempt}/jobs`, 'jobs'),
    kept: async run => ours(await all(`repos/${repo}/actions/runs/${run}/artifacts`, 'artifacts')),
    runs: async (name, since = 0) => {
      const files = ours(await all(`repos/${repo}/actions/artifacts?name=${encodeURIComponent(name)}`, 'artifacts'))
      return files && [...new Set(files.filter(a => a.name === name && time(a.created_at) >= since).map(a => a.workflow_run.id))]
    },
    open: async (run, name) => {
      const dir = mkdtempSync(join(tmpdir(), 'unsteady-'))
      try {
        if (await gh(['run', 'download', String(run), '-R', repo, '-n', name, '-D', join(dir, 'its')]) === null) return null
        return JSON.parse(readFileSync(join(dir, 'its', readdirSync(join(dir, 'its'))[0]), 'utf8'))
      } catch { return null } finally { rmSync(dir, { recursive: true, force: true }) }
    },
  }
}

const idNow = () => appId(execFileSync('git', ['ls-tree', '-r', '-z', 'HEAD'], { cwd: fileURLToPath(new URL('../../..', import.meta.url)), encoding: 'utf8', maxBuffer: 1 << 28 }))
/* whole or not at all: the step may be cut off while it writes */
const put = (dir, name, text) => { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, name + '.part'), text); renameSync(join(dir, name + '.part'), join(dir, name)) }

function idRun(outDir, env) {
  const id = idNow()
  put(outDir, 'app.txt', id + '\n')
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `id=${id}\n`)
}

async function noteRun(reportsDir, outDir, env) {
  const run = Number(env.RUN), attempt = Number(env.ATTEMPT), store = onGitHub(env.REPO, Date.now() + ASK_FOR)
  const [about, jobs] = await Promise.all([store.attempt(run, attempt), store.jobs(run, attempt)])
  if (!(time(about?.run_started_at) > 0) || !jobs) throw new Error('GitHub did not say when this try began, or did not list its parts')
  const reports = {}
  for (const f of existsSync(reportsDir) ? readdirSync(reportsDir) : []) try { reports[f.replace(/\.json$/, '')] = JSON.parse(readFileSync(join(reportsDir, f), 'utf8')) } catch { console.log(`::warning::${calm(f)} could not be read`) }
  const got = await note({ id: idNow(), run, attempt, began: about.run_started_at, jobs, mine: await store.kept(run), reports, store,
    keep: what => put(outDir, 'try.json', JSON.stringify(what, null, 1)) })
  if (got.fresh.length) put(outDir, 'found.txt', `${got.fresh.length}\n`)
  for (const f of got.fresh) console.log(`::warning title=Failed then passed::${calm(f.say)} failed and then passed, on ${f.how}, with no app file changed`)
  for (const u of got.unread) console.log(`::warning::${u} could not be read: something that failed and then passed may be missing here`)
  console.log(`${Object.keys(reports).length} test reports and ${jobs.length} parts read; ${got.kept?.failed.length ?? 0} failures kept, ${got.fresh.length} failed and then passed`)
  if (env.GITHUB_STEP_SUMMARY && got.fresh.length) {
    const lines = (title, test) => { const its = got.fresh.filter(f => (JSON.parse(f.key)[0] === 'test') === test); return its.length ? `**${title}**\n\n${its.map(f => `- ${onPage(f.say)} (on ${f.how})`).join('\n')}\n\n` : '' }
    appendFileSync(env.GITHUB_STEP_SUMMARY, `### Failed and then passed, no app file changed\n\nLook into each today: mend it, or file it by name.\n\n${lines('Tests', true)}${lines('Parts and their steps (one that ran a test above failed with it)', false)}`)
  }
}

async function list(argv, env) {
  const i = argv.indexOf('--days'), days = i < 0 ? 14 : Number(argv[i + 1])
  if (!(days > 0)) throw new Error('usage: unsteady.mjs list [--days 14]')
  const repo = env.REPO || (await onGitHub('').json('repos/{owner}/{repo}'))?.full_name, store = onGitHub(repo), since = Date.now() - days * 24 * 3600_000
  const runs = repo && await store.runs(FOUND, since)
  if (!runs) throw new Error('GitHub did not list the runs that found something')
  const unread = [], rows = tally(await triesOf(runs, store, unread), since)
  console.log(rows.length ? rows.map(r => `${r.times} x  last ${r.last.slice(0, 16).replace('T', ' ')} UTC  ${calm(r.say)}`).join('\n') : `Nothing failed and then passed in the last ${days} days.`)
  if (unread.length) { console.log(`Some of what the runs kept could not be read (${unread.join('; ')}): this list may lack some.`); process.exitCode = 3 }
}

async function main([mode, ...rest], env) {
  if (mode === 'list') return list(rest, env)
  if (!(mode === 'id' && rest.length === 1) && !(mode === 'note' && rest.length === 2)) throw new Error('usage: unsteady.mjs id <out folder> | note <reports folder> <out folder> | list [--days 14]')
  /* it judges nothing, so nothing it meets may stop a run */
  try { mode === 'id' ? idRun(rest[0], env) : await noteRun(rest[0], rest[1], env) } catch (e) { console.log(`::warning::What failed and then passed could not be written down: ${calm(e.message)}`) }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2), process.env).catch(e => { console.error('unsteady: ' + e.message); process.exitCode = 2 })
