#!/usr/bin/env node
/* THE BREAK TESTS ON GITHUB'S MACHINES ([CHECKS-ON-GITHUB] stage 1, his D3500, 12 Dec 26). A break-test list
   (scripts/handpass/breaks/<list>.json, run on his PC by scripts/handpass/breaks.mjs — the bug-check order's §8.4)
   breaks one rule at a time and runs the tests that should catch it. Each break is its own vitest run, so a list of 25
   is 25 runs one after another; .github/workflows/breaks.yml deals them across up to eight machines instead. This file
   is the part of that job a test can hold (breaks-plan.test.mjs, run by deploy.yml's build job):

     node scripts/ci/breaks-plan.mjs plan <list> "<only>" <machines> "<plant>"   the machines and their numbers (GITHUB_OUTPUT)
     node scripts/ci/breaks-plan.mjs prepare <list> "<plant>" <out.json>         the list a machine runs (the plant applied)
     node scripts/ci/breaks-plan.mjs report <plan.json> <results dir> [<list>]       the table; red unless every break CAUGHT

   and the verdict of one break's run (verdictOf), which breaks.mjs imports, so his PC and GitHub judge alike.

   WHY A STRICT VERDICT (Revision 1 of the plan, A-H3 / O-M2): the old reading of the printed tally called a break
   CAUGHT whenever vitest exited non-zero with a "failed" count — but a test file that cannot load, a run cut by the
   time limit, or a guard suite already failing before anything was broken all print that too. A catch is now read
   from vitest's own JSON report: the run finished, every named file ran and loaded, and at least one test failed. */
import { readFileSync, writeFileSync, readdirSync, appendFileSync, existsSync } from 'node:fs'
import { join, dirname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))

/* a break's own time limit is breaks.mjs's 240 s, so a machine needs about 4 minutes a break at worst; on top come the
   unbroken run of its guard files (its own limit, UNBROKEN_MINUTES, which breaks.mjs uses) and the set-up before it
   (checkout and npm ci, about 3 minutes on GitHub's machines — 4 allowed); 120 minutes is the most any machine waits */
export const BREAK_MINUTES = 4
export const UNBROKEN_MINUTES = 10
export const SETUP_MINUTES = UNBROKEN_MINUTES + 4
export const MAX_MINUTES = 120
/* what one vitest run costs before its first test: starting, transforming the app's modules (measured on GitHub's
   machines, about 15 s) — so a break of tiny files is not dealt as if it were free */
export const RUN_OVERHEAD_MS = 15000
/* the planted miss: a test file that reads no app code a break can touch, so it cannot see any break */
export const PLANT_FILE = 'src/testing/shard-plan.test.ts'

const isText = v => typeof v === 'string' && v.length > 0

/* the list's own check: a unit-break list is an array of { n, name, file, find, put, tests } — the shape breaks.mjs
   reads. A browser or walk list (breaks-browser.mjs, breaks-walk.mjs: an object with `spec` or `walk`) rebuilds the app
   for each break and is not dealt here yet ([BREAKS-BROWSER-ON-GITHUB]). */
export function checkList(list) {
  if (list && !Array.isArray(list) && typeof list === 'object' && ('spec' in list || 'walk' in list))
    throw new Error('this is a browser or walk list (it names a spec or a walk) — only unit-break lists run on GitHub for now')
  if (!Array.isArray(list)) throw new Error('the file is not a list of breaks')
  if (!list.length) throw new Error('the list is empty')
  const seen = new Set()
  for (const [i, m] of list.entries()) {
    const at = `entry ${i + 1}`
    if (!m || typeof m !== 'object') throw new Error(`${at} is not a break`)
    if (!Number.isInteger(m.n)) throw new Error(`${at} has no whole number (n)`)
    if (seen.has(m.n)) throw new Error(`the list gives the number ${m.n} twice`)
    seen.add(m.n)
    for (const k of ['name', 'file', 'find']) if (!isText(m[k])) throw new Error(`break ${m.n} has no ${k}`)
    if (typeof m.put !== 'string') throw new Error(`break ${m.n} has no put (the line written in its place)`)
    if (!Array.isArray(m.tests) || !m.tests.length || !m.tests.every(isText)) throw new Error(`break ${m.n} names no tests`)
  }
  return list
}

/* "only": the numbers to run, as "3,1,7"; empty means the whole list. Returned in the list's own order. */
export function parseOnly(text, list) {
  const all = list.map(m => m.n)
  const s = String(text ?? '').trim()
  if (!s) return all
  const asked = s.split(',').map(x => x.trim())
  const got = new Set()
  for (const x of asked) {
    if (!/^\d+$/.test(x)) throw new Error(`"${x}" in the numbers asked for is not a number`)
    const n = Number(x)
    if (got.has(n)) throw new Error(`the numbers asked for name ${n} twice`)
    if (!all.includes(n)) throw new Error(`break ${n} is not in the list`)
    got.add(n)
  }
  return all.filter(n => got.has(n))
}

export function parseMachines(text) {
  const s = String(text ?? '').trim()
  if (!/^\d+$/.test(s) || Number(s) < 1 || Number(s) > 8) throw new Error(`a machine count of "${s}" is not a whole number from 1 to 8`)
  return Number(s)
}

/* src/testing/unit-times.ts as scripts/unit-times.mjs writes it: one `'path': ms,` a line */
export function readUnitTimes(text) {
  const out = {}
  for (const [, f, ms] of text.matchAll(/^\s*'([^']+)':\s*(\d+),?\s*$/gm)) out[f] = Number(ms)
  return out
}

const median = xs => {
  if (!xs.length) return 1000
  const s = [...xs].sort((a, b) => a - b)
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}

/* a break's cost: one run's start, plus its files' measured times (a file the times do not know costs their median) */
export function breakCost(m, times, med = median(Object.values(times))) {
  return RUN_OVERHEAD_MS + m.tests.reduce((a, f) => a + (Number.isFinite(times[f]) ? times[f] : med), 0)
}

/* The deal: the costliest break first, each to the machine with the least time so far (the lowest machine on a tie);
   breaks of equal cost in number order — so the plan depends on nothing but its inputs. Never more machines than
   breaks: no machine is started with nothing to do. */
export function planMachines(list, numbers, machines, times) {
  const med = median(Object.values(times))
  const chosen = list.filter(m => numbers.includes(m.n))
  const k = Math.min(machines, chosen.length)
  const order = chosen.map(m => ({ n: m.n, ms: breakCost(m, times, med) })).sort((a, b) => b.ms - a.ms || a.n - b.n)
  const plan = Array.from({ length: k }, (_, i) => ({ machine: i + 1, numbers: [], ms: 0 }))
  for (const b of order) {
    const to = plan.reduce((best, p) => (p.ms < best.ms ? p : best), plan[0])
    to.numbers.push(b.n)
    to.ms += b.ms
  }
  for (const p of plan) {
    p.numbers.sort((a, b) => a - b)
    p.minutes = Math.min(MAX_MINUTES, SETUP_MINUTES + BREAK_MINUTES * p.numbers.length)
  }
  return plan
}

/* the planted miss (Revision 1, A-M2 / O-L2): one break's tests swapped for a file that cannot see it, so the run must
   end with that number NOT CAUGHT and the job red. Made inside the job from the committed list — never a committed file. */
export function applyPlant(list, plant) {
  const s = String(plant ?? '').trim()
  if (!s) return list
  const n = Number(s)
  if (!list.some(m => m.n === n)) throw new Error(`break ${s} (the planted miss) is not in the list`)
  return list.map(m => (m.n === n ? { ...m, tests: [PLANT_FILE] } : m))
}

/* ---------- one run's verdict, read from vitest's JSON report ---------- */
const norm = p => String(p).replace(/\\/g, '/')
const fileOf = (report, f) => (report.testResults || []).find(t => norm(t.name).endsWith('/' + norm(f)))
const testName = a => a.fullName || a.title
/* a test that failed only because it ran out of its own time: the break may have made it hang, or the machine was slow —
   either way no assertion said the rule broke, so it earns no catch (the code read, Astra 2) */
const isTimeout = a => (a.failureMessages || []).some(m => /timed out in \d+\s*ms/i.test(String(m)))

/* a test is known by its file AND its name: vitest's fullName is the describe chain and the title, never the file, so
   two guard files can each hold "the row > saves" (the fresh Opus read of round 2, finding 7) */
const testKey = (t, a) => `${norm(t.name)} :: ${testName(a)}`

/* the tests that passed in one report, each by file and name — the unbroken run's, against which a catch is held
   (Astra 13). Vitest lets one file hold two tests of the same name, and a key cannot tell them apart: such a name
   counts only when every test of it in that file passed (the narrow read of round 3, its 4). */
export function passedNames(report) {
  const out = new Set(), notAll = new Set()
  for (const t of report?.testResults || []) for (const a of t.assertionResults || []) (a.status === 'passed' ? out : notAll).add(testKey(t, a))
  for (const k of notAll) out.delete(k)
  return out
}

/* run: { status, timedOut, error, report } — status is vitest's exit code (null when killed), report its parsed
   JSON (null when missing or unreadable); files: the test files the break names; passedUnbroken (optional): the names
   of the tests that passed with nothing broken — only one of those failing is a catch (a test skipped unbroken that
   fails under the break proves nothing about the rule: Astra 13). */
export function verdictOf(run, files, passedUnbroken = null) {
  if (run.timedOut || run.status === null || run.status === undefined)
    return { verdict: 'ERROR', detail: `the run did not finish${run.timedOut ? ' within its time limit' : ''}${run.error ? ` (${run.error})` : ''}`, names: [] }
  const rep = run.report
  if (!rep || !Array.isArray(rep.testResults)) return { verdict: 'ERROR', detail: 'vitest wrote no readable test report', names: [] }
  const missing = files.filter(f => !fileOf(rep, f))
  if (missing.length) return { verdict: 'ERROR', detail: `a test file did not run: ${missing.join(', ')}`, names: [] }
  const unloaded = files.filter(f => {
    const t = fileOf(rep, f)
    const a = t.assertionResults || []
    return (t.status === 'failed' && !a.length) || (isText(t.message) && !a.some(x => x.status === 'failed'))
  })
  if (unloaded.length) return { verdict: 'ERROR', detail: `a test file did not load: ${unloaded.join(', ')}`, names: [] }
  const idle = files.filter(f => !(fileOf(rep, f).assertionResults || []).some(a => a.status === 'passed' || a.status === 'failed'))
  if (idle.length) return { verdict: 'ERROR', detail: `a test file ran no test (every one skipped): ${idle.join(', ')}`, names: [] }
  const fileOfTest = new Map()
  const all = files.flatMap(f => {
    const t = fileOf(rep, f)
    for (const a of t.assertionResults || []) fileOfTest.set(a, t)
    return t.assertionResults || []
  })
  const failedAll = all.filter(a => a.status === 'failed')
  const passed = all.filter(a => a.status === 'passed').length
  // a report and an exit code that disagree are not evidence: a late report from an earlier run is one way (Astra 18)
  if (run.status === 0 && failedAll.length) return { verdict: 'ERROR', detail: `vitest exited 0 but its report shows ${failedAll.length} failed — the report is not this run's`, names: [] }
  const failedTests = failedAll.filter(a => !isTimeout(a))
  const credited = passedUnbroken ? failedTests.filter(a => passedUnbroken.has(testKey(fileOfTest.get(a), a))) : failedTests
  if (credited.length)
    return { verdict: 'CAUGHT', failed: credited.length, passed, detail: `${credited.length} failed, ${passed} passed`, names: credited.slice(0, 4).map(testName) }
  if (failedTests.length) return { verdict: 'ERROR', detail: `${failedTests.length} failed, but none of them passed unbroken — no proof the break caused it`, names: failedTests.slice(0, 4).map(testName) }
  if (failedAll.length) return { verdict: 'ERROR', detail: `${failedAll.length} failed only by running out of time — no assertion failed`, names: failedAll.slice(0, 4).map(testName) }
  if (run.status === 0) return { verdict: 'NOT CAUGHT', failed: 0, passed, detail: `${passed} passed`, names: [] }
  return { verdict: 'ERROR', detail: `vitest exited ${run.status} with no test failing`, names: [] }
}

/* how many times a break's line is found in its file; -1 when the file is gone (a list goes stale as the code moves —
   the break is SKIPPED and said so, never a crash that loses the machine's other breaks: the fresh Opus read, F2) */
export function hitsOf(m, read = f => (existsSync(f) ? readFileSync(f, 'utf8') : null)) {
  const text = read(m.file)
  return text === null ? -1 : text.split(m.find).length - 1
}

/* where `--json` may write: never onto the list, a file a break rewrites, a test it runs, or anything under src/ —
   the results written there would overwrite the restored source (Astra 12) — and never over any file already there,
   wherever it is: on his PC one file has many spellings (other letters, the checkout's 8.3 short name,
   \\localhost\D$), so no comparison of paths can hold them all (the narrow reads of rounds 2 and 3, finding 6 and
   its 3). On Windows "SRC/x.ts" is "src/x.ts", so the paths are compared in one case. GitHub writes a fresh file. */
export function checkJsonOut(out, list, listPath, resolvePath = p => resolve(p),
  { fold = process.platform === 'win32', exists = existsSync } = {}) {
  const same = p => (fold ? p.toLowerCase() : p)
  const target = same(resolvePath(out))
  const guarded = [listPath, ...list.flatMap(m => [m.file, ...m.tests])].map(p => same(resolvePath(p)))
  if (guarded.includes(target)) throw new Error(`--json ${out} would overwrite the list or a file it breaks or tests`)
  if (target.startsWith(same(resolvePath('src') + sep))) throw new Error(`--json ${out} is inside src/ — write the results outside the project's source`)
  if (exists(resolvePath(out))) throw new Error(`--json ${out} already exists — write the results to a fresh file`)
}

/* the planted miss must be one of the breaks run, or the run proves nothing and says nothing of it (Astra 4) */
export function checkPlant(plant, numbers) {
  const s = String(plant ?? '').trim()
  if (s && !numbers.includes(Number(s))) throw new Error(`break ${s} (the planted miss) is not among the breaks chosen (${numbers.join(',')}) — it would never run`)
}

/* ---------- the report: every machine's results against the plan ---------- */
export function checkReports(plan, outs) {
  const problems = []
  const rows = []
  const planned = new Map(plan.map(p => [p.machine, p.numbers]))
  const byMachine = new Map()
  for (const o of outs) {
    if (!o || !Number.isInteger(o.machine) || !Array.isArray(o.numbers) || !Array.isArray(o.results) || !o.unbroken) {
      problems.push(`machine ${o?.machine ?? '?'}: its report is malformed`)
      continue
    }
    if (byMachine.has(o.machine)) { problems.push(`machine ${o.machine} reported twice`); continue }
    byMachine.set(o.machine, o)
  }
  const sorted = xs => [...xs].sort((a, b) => a - b).join(',')
  for (const [machine, numbers] of planned) {
    const o = byMachine.get(machine)
    if (!o) { problems.push(`machine ${machine}: no report came back`); continue }
    // the runner keeps the list's own order, the planner sorts: compare as sets of numbers (Astra 3)
    if (sorted(o.numbers) !== sorted(numbers)) problems.push(`machine ${machine} ran ${o.numbers.join(',')} where ${numbers.join(',')} was planned`)
    if (!o.unbroken.ok) problems.push(`machine ${machine}: its guard tests fail unbroken — ${o.unbroken.detail || 'no detail'}`)
    // each machine's results held against ITS numbers: one machine sending another's results must not add up (Astra 1)
    const got = (o.results || []).map(r => r.n)
    for (const n of got) if (!numbers.includes(n)) problems.push(`machine ${machine} reported break ${n}, not planned for it`)
    for (const n of numbers) if (!got.includes(n)) problems.push(`machine ${machine}: break ${n} has no result from it`)
  }
  for (const m of byMachine.keys()) if (!planned.has(m)) problems.push(`machine ${m} was not planned`)
  const all = plan.flatMap(p => p.numbers)
  const count = new Map()
  for (const o of byMachine.values()) for (const r of o.results) {
    count.set(r.n, (count.get(r.n) || 0) + 1)
    rows.push({ ...r, machine: o.machine })
    if (!all.includes(r.n)) problems.push(`break ${r.n} was reported but not planned`)
    else if (r.verdict !== 'CAUGHT') problems.push(`break ${r.n}: ${r.verdict}${r.detail ? ` — ${r.detail}` : ''}`)
  }
  for (const n of all) {
    const c = count.get(n) || 0
    if (c === 0 && byMachine.has(plan.find(p => p.numbers.includes(n)).machine)) problems.push(`break ${n} was planned but not reported`)
    if (c > 1) problems.push(`break ${n} was reported more than once`)
  }
  rows.sort((a, b) => a.n - b.n)
  return { problems, rows }
}

export function summaryMarkdown(plan, check, list) {
  const name = n => (list.find(m => m.n === n) || {}).name || ''
  const cell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
  const lines = [
    `## Break tests — ${check.problems.length ? 'RED' : 'every break CAUGHT'}`,
    '',
    `${plan.length} machine(s): ${plan.map(p => `${p.machine}: ${p.numbers.join(',')}`).join(' · ')}`,
    '',
    '| n | break | result | machine | s | first failing tests |',
    '|---|---|---|---|---|---|',
    ...check.rows.map(r => `| ${r.n} | ${cell(r.name || name(r.n))} | ${cell(r.verdict)}${r.detail ? ` — ${cell(r.detail)}` : ''} | ${r.machine} | ${r.seconds ?? ''} | ${cell((r.names || []).join('; '))} |`),
  ]
  if (check.problems.length) lines.push('', '### What is wrong', '', ...check.problems.map(p => `- ${cell(p)}`))
  return lines.join('\n') + '\n'
}

/* ---------- the command line ---------- */
function out(key, value) {
  const line = `${key}=${value}\n`
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, line)
  process.stdout.write(line)
}

function readJson(path, what) {
  try { return JSON.parse(readFileSync(path, 'utf8')) } catch (e) { throw new Error(`${what} ${path} could not be read: ${e.message}`) }
}

function main([cmd, ...args]) {
  if (cmd === 'plan') {
    const [listPath, only, machines, plant] = args
    const list = checkList(readJson(listPath, 'the list'))
    applyPlant(list, plant)
    const numbers = parseOnly(only, list)
    checkPlant(plant, numbers)
    const times = readUnitTimes(readFileSync(join(here, '../../src/testing/unit-times.ts'), 'utf8'))
    const plan = planMachines(list, numbers, parseMachines(machines), times)
    for (const p of plan) console.error(`machine ${p.machine}: breaks ${p.numbers.join(',')} — about ${Math.round(p.ms / 1000)} s of tests, ${p.minutes} min limit`)
    out('matrix', JSON.stringify({ include: plan.map(p => ({ machine: p.machine, numbers: p.numbers.join(','), minutes: p.minutes })) }))
    out('plan', JSON.stringify(plan.map(({ machine, numbers }) => ({ machine, numbers }))))
    return 0
  }
  if (cmd === 'prepare') {
    const [listPath, plant, dest] = args
    const list = applyPlant(checkList(readJson(listPath, 'the list')), plant)
    writeFileSync(dest, JSON.stringify(list, null, 1))
    return 0
  }
  if (cmd === 'report') {
    const [planPath, dir, listPath] = args
    const plan = readJson(planPath, 'the plan')
    const outs = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.json')).map(f => {
      try { return JSON.parse(readFileSync(join(dir, f), 'utf8')) } catch { return { machine: f } }
    }) : []
    const list = listPath && existsSync(listPath) ? readJson(listPath, 'the list') : []
    const check = checkReports(plan, outs)
    if (process.env.BREAK_JOB_RESULT && process.env.BREAK_JOB_RESULT !== 'success')
      check.problems.push(`a break machine ended "${process.env.BREAK_JOB_RESULT}" (see its own log: a break not caught, a crash, a time limit, or a file left changed)`)
    const md = summaryMarkdown(plan, check, list)
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md)
    process.stdout.write(md)
    return check.problems.length ? 1 : 0
  }
  console.error('usage: breaks-plan.mjs plan <list> "<only>" <machines> "<plant>" | prepare <list> "<plant>" <out> | report <plan.json> <dir> [<list>]')
  return 2
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (e) { console.error(`REFUSED: ${e.message}`); process.exitCode = 1 }
}
