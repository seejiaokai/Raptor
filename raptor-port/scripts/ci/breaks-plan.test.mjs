// Tests for breaks-plan.mjs, the break tests dealt across GitHub's machines ([CHECKS-ON-GITHUB] stage 1, his D3500).
// Run:  node --test raptor-port/scripts/ci/breaks-plan.test.mjs   (deploy.yml's build job runs it on every code change)
// Every fixture is written here: the build job's checkout leaves scripts/handpass/ (where the real lists live) out.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  checkList, parseOnly, readUnitTimes, breakCost, planMachines, applyPlant, PLANT_FILE,
  verdictOf, checkReports, parseMachines, BREAK_MINUTES, MAX_MINUTES, checkPlant, passedNames, hitsOf, checkJsonOut,
  SETUP_MINUTES, UNBROKEN_MINUTES,
} from './breaks-plan.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const entry = (n, tests = [`src/a${n}.test.ts`], extra = {}) => ({ n, name: `break ${n}`, file: 'src/x.ts', find: `f${n}`, put: `p${n}`, tests, ...extra })
const list = (k) => Array.from({ length: k }, (_, i) => entry(i + 1))

// ---------- the list ----------
test('a unit-break list passes its check', () => {
  assert.doesNotThrow(() => checkList(list(5)))
})

test('a browser or walk list (an object with spec / walk) is refused, named as such', () => {
  assert.throws(() => checkList({ spec: 'e2e/x.spec.ts', breaks: [] }), /browser or walk list/)
  assert.throws(() => checkList({ walk: 'w.mjs', breaks: [] }), /browser or walk list/)
})

test('an empty list, or one that is not a list, is refused', () => {
  assert.throws(() => checkList([]), /empty/)
  assert.throws(() => checkList('x'), /not a list/)
})

test('a repeated number, a break with no tests, or a break missing its fields is refused', () => {
  assert.throws(() => checkList([entry(1), entry(1)]), /number 1 twice/)
  assert.throws(() => checkList([entry(1, [])]), /no tests/)
  assert.throws(() => checkList([{ n: 2, name: 'x', file: 'f', find: 'a', tests: ['t'] }]), /put/)
  assert.throws(() => checkList([{ n: 'a', name: 'x', file: 'f', find: 'a', put: 'b', tests: ['t'] }]), /number/)
})

// ---------- the numbers asked for ----------
test('"only" is honoured; empty means the whole list', () => {
  assert.deepEqual(parseOnly('', list(4)), [1, 2, 3, 4])
  assert.deepEqual(parseOnly(' 3, 1 ', list(4)), [1, 3])
})

test('"only" naming a number twice, or one the list lacks, is refused', () => {
  assert.throws(() => parseOnly('1,1', list(4)), /twice/)
  assert.throws(() => parseOnly('1,9', list(4)), /9.*not in the list/)
  assert.throws(() => parseOnly('1,x', list(4)), /not a number/)
})

test('a machine count outside 1 to 8 is refused', () => {
  for (const bad of ['0', '9', '2.5', 'x', '']) assert.throws(() => parseMachines(bad), /1 to 8/, bad)
  assert.equal(parseMachines('4'), 4)
})

// ---------- the cost of a break ----------
test('the unit times are read from unit-times.ts as it is written', () => {
  const times = readUnitTimes(readFileSync(join(here, '../../src/testing/unit-times.ts'), 'utf8'))
  assert.ok(Object.keys(times).length > 500, 'the file lists hundreds of test files')
  assert.ok(Object.values(times).every(Number.isFinite))
  assert.ok(Object.keys(times).every(f => f.startsWith('src/')))
})

test("a break costs its files' times; a file the times do not know costs their median", () => {
  const times = { 'src/a.test.ts': 100, 'src/b.test.ts': 300, 'src/c.test.ts': 500 }
  const base = breakCost({ tests: [] }, times)
  assert.equal(breakCost({ tests: ['src/a.test.ts', 'src/c.test.ts'] }, times) - base, 600)
  assert.equal(breakCost({ tests: ['src/new.test.ts'] }, times) - base, 300)
})

// ---------- the deal ----------
const numbersOf = plan => plan.flatMap(m => m.numbers)

test('every chosen number lands on exactly one machine', () => {
  const l = list(25)
  const times = Object.fromEntries(l.map(e => [e.tests[0], (e.n * 7919) % 9000]))
  for (const m of [1, 2, 3, 4, 5, 8]) {
    const plan = planMachines(l, parseOnly('', l), m, times)
    assert.deepEqual([...numbersOf(plan)].sort((a, b) => a - b), l.map(e => e.n), `${m} machines`)
  }
  const plan = planMachines(l, [3, 7, 11], 2, times)
  assert.deepEqual([...numbersOf(plan)].sort((a, b) => a - b), [3, 7, 11])
})

test('machines are capped at the number of breaks: no machine is given nothing', () => {
  const plan = planMachines(list(3), [1, 2, 3], 8, {})
  assert.equal(plan.length, 3)
  assert.ok(plan.every(m => m.numbers.length === 1))
  assert.deepEqual(plan.map(m => m.machine), [1, 2, 3])
})

test('the heaviest machine is within one break of the ideal share', () => {
  const l = list(25).map(e => ({ ...e, tests: [`src/t${e.n}.test.ts`, `src/u${e.n % 4}.test.ts`] }))
  const times = Object.fromEntries(l.flatMap(e => e.tests).map((f, i) => [f, 200 + ((i * 104729) % 30000)]))
  for (const m of [2, 3, 4, 6]) {
    const plan = planMachines(l, parseOnly('', l), m, times)
    const total = plan.reduce((a, p) => a + p.ms, 0)
    const biggest = Math.max(...l.map(e => breakCost(e, times)))
    for (const p of plan) assert.ok(p.ms <= total / m + biggest, `${m} machines: ${p.ms} against ${total / m} + ${biggest}`)
  }
})

test('the deal depends on nothing but its inputs (the same on every machine)', () => {
  const l = list(12)
  const times = Object.fromEntries(l.map(e => [e.tests[0], 1000]))
  assert.deepEqual(planMachines(l, parseOnly('', l), 4, times), planMachines([...l].reverse(), parseOnly('', l), 4, times))
})

test("each machine's time limit is 4 minutes a break plus room to set up, never past the cap", () => {
  const plan = planMachines(list(40), parseOnly('', list(40)), 1, {})
  assert.equal(plan[0].minutes, MAX_MINUTES)
  const small = planMachines(list(2), [1, 2], 2, {})
  assert.ok(small.every(m => m.minutes >= BREAK_MINUTES * m.numbers.length && m.minutes < MAX_MINUTES))
})

// fix round 2 (the fresh Opus read's tidiness note): the set-up room held the unbroken run, which alone may take 10 of
// its 12 minutes, so checkout and npm ci (about 3 on GitHub) could push a machine past its limit before any break ran
// (breaks.mjs imports UNBROKEN_MINUTES by name, so a rename stops it at load; its source is not read here — the build
// job's checkout leaves scripts/handpass/ out, and reading it failed that job on GitHub, run 48971431336)
test("the set-up room holds the unbroken run's own limit plus checkout and install", () => {
  assert.equal(typeof UNBROKEN_MINUTES, 'number')
  assert.ok(SETUP_MINUTES >= UNBROKEN_MINUTES + 3, `${SETUP_MINUTES} < ${UNBROKEN_MINUTES} + 3`)
})

// ---------- the planted miss ----------
test("the planted miss swaps one break's tests for a file that cannot see it, and nothing else", () => {
  const l = list(4)
  const planted = applyPlant(l, '3')
  assert.deepEqual(planted[2].tests, [PLANT_FILE])
  assert.deepEqual(planted.filter((_, i) => i !== 2), l.filter((_, i) => i !== 2))
  assert.equal(l[2].tests[0], 'src/a3.test.ts', 'the list itself is not changed')
  assert.deepEqual(applyPlant(l, ''), l)
  assert.throws(() => applyPlant(l, '9'), /9.*not in the list/)
})

// ---------- the verdict of one run ----------
const fileRes = (name, statuses, extra = {}) => ({
  name: `/home/runner/work/Raptor/Raptor/raptor-port/${name}`, status: statuses.includes('failed') ? 'failed' : 'passed', message: '',
  assertionResults: statuses.map((s, i) => ({ fullName: `${name} case ${i}`, status: s, failureMessages: s === 'failed' ? ['boom'] : [] })), ...extra,
})
const report = files => ({ testResults: files })

test('CAUGHT only when the run finished, every file ran and loaded, and an assertion failed', () => {
  const v = verdictOf({ status: 1, report: report([fileRes('src/a.test.ts', ['passed', 'failed']), fileRes('src/b.test.ts', ['passed'])]) }, ['src/a.test.ts', 'src/b.test.ts'])
  assert.equal(v.verdict, 'CAUGHT')
  assert.equal(v.failed, 1)
  assert.deepEqual(v.names, ['src/a.test.ts case 1'])
})

test('every test passing is NOT CAUGHT', () => {
  const v = verdictOf({ status: 0, report: report([fileRes('src/a.test.ts', ['passed', 'passed'])]) }, ['src/a.test.ts'])
  assert.equal(v.verdict, 'NOT CAUGHT')
})

test('a timeout is ERROR, whatever the report says', () => {
  const v = verdictOf({ status: null, timedOut: true, report: report([fileRes('src/a.test.ts', ['failed'])]) }, ['src/a.test.ts'])
  assert.equal(v.verdict, 'ERROR')
  assert.match(v.detail, /did not finish/)
})

test('a missing or unreadable report is ERROR', () => {
  assert.equal(verdictOf({ status: 1, report: null }, ['src/a.test.ts']).verdict, 'ERROR')
})

test('a file that did not load is ERROR, even when another file failed an assertion', () => {
  const broken = { ...fileRes('src/b.test.ts', []), status: 'failed', message: 'SyntaxError: Unexpected token' }
  const v = verdictOf({ status: 1, report: report([fileRes('src/a.test.ts', ['failed']), broken]) }, ['src/a.test.ts', 'src/b.test.ts'])
  assert.equal(v.verdict, 'ERROR')
  assert.match(v.detail, /did not load: src\/b\.test\.ts/)
})

test('a named file that never ran is ERROR', () => {
  const v = verdictOf({ status: 1, report: report([fileRes('src/a.test.ts', ['failed'])]) }, ['src/a.test.ts', 'src/b.test.ts'])
  assert.equal(v.verdict, 'ERROR')
  assert.match(v.detail, /did not run: src\/b\.test\.ts/)
})

test('a failing exit with no failed assertion is ERROR, never NOT CAUGHT', () => {
  const v = verdictOf({ status: 1, report: report([fileRes('src/a.test.ts', ['passed'])]) }, ['src/a.test.ts'])
  assert.equal(v.verdict, 'ERROR')
})

test('a Windows path in the report is matched too', () => {
  const r = report([{ ...fileRes('src/a.test.ts', ['failed']), name: 'D:\\raptor\\raptor-port\\src\\a.test.ts' }])
  assert.equal(verdictOf({ status: 1, report: r }, ['src/a.test.ts']).verdict, 'CAUGHT')
})

// ---------- the report: planned against reported ----------
const planOf = () => [{ machine: 1, numbers: [1, 3] }, { machine: 2, numbers: [2] }]
const res = (n, verdict = 'CAUGHT') => ({ n, name: `break ${n}`, verdict, detail: '', names: [], seconds: 5 })
const machineOut = (machine, numbers, results) => ({ machine, numbers, unbroken: { ok: true, seconds: 9 }, results })

test('every machine back, every break CAUGHT: green', () => {
  const r = checkReports(planOf(), [machineOut(1, [1, 3], [res(1), res(3)]), machineOut(2, [2], [res(2)])])
  assert.deepEqual(r.problems, [])
  assert.equal(r.rows.length, 3)
})

test('a break NOT CAUGHT, SKIPPED or ERROR is red, by number', () => {
  for (const v of ['NOT CAUGHT', 'SKIPPED', 'ERROR']) {
    const r = checkReports(planOf(), [machineOut(1, [1, 3], [res(1), res(3, v)]), machineOut(2, [2], [res(2)])])
    assert.ok(r.problems.some(p => p.includes('3') && p.includes(v)), `${v}: ${r.problems}`)
  }
})

test('a machine whose report is missing is red', () => {
  const r = checkReports(planOf(), [machineOut(1, [1, 3], [res(1), res(3)])])
  assert.ok(r.problems.some(p => /machine 2/.test(p) && /no report/.test(p)))
})

test('a number lost, doubled or unplanned is red', () => {
  const lost = checkReports(planOf(), [machineOut(1, [1, 3], [res(1)]), machineOut(2, [2], [res(2)])])
  assert.ok(lost.problems.some(p => /3/.test(p) && /not reported/.test(p)), lost.problems.join('; '))
  const doubled = checkReports(planOf(), [machineOut(1, [1, 3], [res(1), res(3), res(3)]), machineOut(2, [2], [res(2)])])
  assert.ok(doubled.problems.some(p => /3/.test(p) && /more than once/.test(p)), doubled.problems.join('; '))
  const extra = checkReports(planOf(), [machineOut(1, [1, 3], [res(1), res(3)]), machineOut(2, [2], [res(2), res(4)])])
  assert.ok(extra.problems.some(p => /4/.test(p) && /not planned/.test(p)), extra.problems.join('; '))
})

test("a machine that ran another machine's numbers is red", () => {
  const r = checkReports(planOf(), [machineOut(1, [1, 3], [res(1), res(3)]), machineOut(2, [2], [res(2)]), machineOut(2, [2], [res(2)])])
  assert.ok(r.problems.some(p => /machine 2/.test(p) && /twice/.test(p)), r.problems.join('; '))
  const wrong = checkReports(planOf(), [machineOut(1, [1], [res(1)]), machineOut(2, [2, 3], [res(2), res(3)])])
  assert.ok(wrong.problems.some(p => /machine 1/.test(p) && /planned/.test(p)), wrong.problems.join('; '))
})

test('a malformed report is red', () => {
  const r = checkReports(planOf(), [{ machine: 1 }, machineOut(2, [2], [res(2)])])
  assert.ok(r.problems.some(p => /machine 1/.test(p) && /malformed/.test(p)), r.problems.join('; '))
})

// ---------- the fix round of the code read (chat 369, Astra's findings 1-4, 13, 18) ----------
test("Astra 1: a machine's results are held against ITS numbers, not only the run's total", () => {
  // machine 1 sends nothing back, machine 2 sends all three — the run's total matches, the machines do not
  const r = checkReports(planOf(), [machineOut(1, [1, 3], []), machineOut(2, [2], [res(2), res(1), res(3)])])
  assert.ok(r.problems.some(p => /machine 2/.test(p) && /1/.test(p) && /not planned for it/.test(p)), r.problems.join('; '))
  assert.ok(r.problems.some(p => /machine 1/.test(p) && /3/.test(p) && /no result/.test(p)), r.problems.join('; '))
})

test("Astra 3: a machine that ran its numbers in the list's own order (not sorted) is not red", () => {
  const r = checkReports(planOf(), [machineOut(1, [3, 1], [res(3), res(1)]), machineOut(2, [2], [res(2)])])
  assert.deepEqual(r.problems, [])
})

test('Astra 4: a planted miss outside the numbers chosen is refused', () => {
  assert.throws(() => checkPlant('2', [1]), /2.*not among the breaks chosen/)
  assert.doesNotThrow(() => checkPlant('2', [1, 2]))
  assert.doesNotThrow(() => checkPlant('', [1]))
})

const timedOut = (name) => ({ ...fileRes(name, []), status: 'failed', assertionResults: [{ fullName: `${name} slow`, status: 'failed', failureMessages: ['Error: Test timed out in 5000ms.\nIf this is a long-running test, pass a timeout value'] }] })

test('Astra 2: a test that only timed out is not a catch; an assertion failing beside it is', () => {
  assert.equal(verdictOf({ status: 1, report: report([timedOut('src/a.test.ts')]) }, ['src/a.test.ts']).verdict, 'ERROR')
  const both = verdictOf({ status: 1, report: report([timedOut('src/a.test.ts'), fileRes('src/b.test.ts', ['failed'])]) }, ['src/a.test.ts', 'src/b.test.ts'])
  assert.equal(both.verdict, 'CAUGHT')
  assert.equal(both.failed, 1)
})

test('Astra 18: a report showing failures with a clean exit contradicts itself: ERROR', () => {
  assert.equal(verdictOf({ status: 0, report: report([fileRes('src/a.test.ts', ['failed'])]) }, ['src/a.test.ts']).verdict, 'ERROR')
})

test('Astra 13: only a test that PASSED unbroken can earn the catch; a file that ran no test is ERROR', () => {
  const unbroken = passedNames(report([fileRes('src/a.test.ts', ['passed', 'skipped'])]))
  // case 1 failed, but it never passed unbroken (it was skipped then): no credit
  const v = verdictOf({ status: 1, report: report([fileRes('src/a.test.ts', ['passed', 'failed'])]) }, ['src/a.test.ts'], unbroken)
  assert.equal(v.verdict, 'ERROR')
  assert.match(v.detail, /none of them passed unbroken/)
  const ok = verdictOf({ status: 1, report: report([fileRes('src/a.test.ts', ['failed', 'passed'])]) }, ['src/a.test.ts'], unbroken)
  assert.equal(ok.verdict, 'CAUGHT')
  const skippedAll = verdictOf({ status: 0, report: report([fileRes('src/a.test.ts', ['skipped', 'skipped'])]) }, ['src/a.test.ts'])
  assert.equal(skippedAll.verdict, 'ERROR')
  assert.match(skippedAll.detail, /ran no test/)
})

test('Opus F2: a break whose file is gone counts -1 hits (SKIPPED), and is never read', () => {
  let reads = 0
  assert.equal(hitsOf({ file: 'src/gone.ts', find: 'x' }, () => { reads++; return null }), -1)
  assert.equal(hitsOf({ file: 'src/a.ts', find: 'ab' }, () => 'ab ab'), 2)
  assert.equal(reads, 1)
})

test('Astra 12: --json is refused onto the list, a file broken or tested, or inside src/', () => {
  const l = [entry(1, ['src/a1.test.ts'])]
  assert.throws(() => checkJsonOut('src/x.ts', l, 'l.json'), /overwrite/)
  assert.throws(() => checkJsonOut('src/a1.test.ts', l, 'l.json'), /overwrite/)
  assert.throws(() => checkJsonOut('l.json', l, 'l.json'), /overwrite/)
  assert.throws(() => checkJsonOut('src/deeper/out.json', l, 'l.json'), /inside src/)
  assert.doesNotThrow(() => checkJsonOut('../out/breaks-1.json', l, 'l.json'))
})

test('Opus read 6: on Windows --json is refused onto a guarded file in other letters, and onto any existing project file', () => {
  const l = [entry(1, ['src/a1.test.ts'])]
  const opts = { fold: true, exists: () => false }
  // the same file as the break's own, by other letters — one file on his PC
  assert.throws(() => checkJsonOut('SRC/x.ts', l, 'l.json', undefined, opts), /overwrite/)
  assert.throws(() => checkJsonOut('Src/A1.test.ts', l, 'l.json', undefined, opts), /overwrite/)
  assert.throws(() => checkJsonOut('SRC/new.json', l, 'l.json', undefined, opts), /inside src/)
  // a file already there is never written over, by whatever spelling of its path — package.json, breaks.mjs itself,
  // or the project reached through the checkout's 8.3 short name or \\localhost\D$ (the narrow read of round 3, its 3)
  const there = { fold: false, exists: () => true }
  assert.throws(() => checkJsonOut('proj/package.json', l, 'l.json', undefined, there), /already exists/)
  assert.throws(() => checkJsonOut('D:/x/OBJECT~1/raptor-port/package.json', l, 'l.json', undefined, there), /already exists/)
  assert.throws(() => checkJsonOut('elsewhere/breaks-1.json', l, 'l.json', undefined, there), /already exists/)
  // GitHub's target — a fresh file outside the project — still passes
  assert.doesNotThrow(() => checkJsonOut('../out/breaks-1.json', l, 'l.json', undefined, opts))
})

test('the unbroken run hands back the tests that passed, each held by the file vitest reports as well as its name', () => {
  // a full name with no file in it, as vitest's is: the key must carry the report's own file path
  const named = (name) => ({ ...fileRes(name, ['passed']), assertionResults: [{ fullName: 'the row > saves', status: 'passed', failureMessages: [] }] })
  const got = [...passedNames(report([named('src/a.test.ts'), named('src/b.test.ts')]))]
  assert.equal(got.length, 2)
  assert.ok(got.every(k => k.startsWith('/home/runner/work/Raptor/Raptor/raptor-port/src/')), got.join(' | '))
})

test('the narrow read of round 3, its 4: two tests of one name in one file earn a catch only if both passed unbroken', () => {
  const twin = (statuses) => ({ ...fileRes('src/a.test.ts', statuses), assertionResults: statuses.map(s => ({ fullName: 'the row > saves', status: s, failureMessages: s === 'failed' ? ['boom'] : [] })) })
  // the first passed unbroken, the second was skipped; under the break the second fails: no proof
  const v = verdictOf({ status: 1, report: report([twin(['passed', 'failed'])]) }, ['src/a.test.ts'], passedNames(report([twin(['passed', 'skipped'])])))
  assert.equal(v.verdict, 'ERROR')
  // both passed unbroken: either failing is a catch
  const ok = verdictOf({ status: 1, report: report([twin(['passed', 'failed'])]) }, ['src/a.test.ts'], passedNames(report([twin(['passed', 'passed'])])))
  assert.equal(ok.verdict, 'CAUGHT')
})

test('Opus read 7: a test of the same name that passed unbroken in ANOTHER file earns no catch', () => {
  // vitest's fullName holds the describe chain and the title, never the file
  const named = (name, statuses) => ({ ...fileRes(name, statuses), assertionResults: statuses.map(s => ({ fullName: 'the row > saves', status: s, failureMessages: s === 'failed' ? ['boom'] : [] })) })
  const unbroken = passedNames(report([named('src/a.test.ts', ['passed']), named('src/b.test.ts', ['skipped'])]))
  const v = verdictOf({ status: 1, report: report([named('src/b.test.ts', ['failed'])]) }, ['src/b.test.ts'], unbroken)
  assert.equal(v.verdict, 'ERROR')
  assert.match(v.detail, /none of them passed unbroken/)
  // the same test in its own file, passed unbroken: the catch stands
  const own = verdictOf({ status: 1, report: report([named('src/a.test.ts', ['failed'])]) }, ['src/a.test.ts'], unbroken)
  assert.equal(own.verdict, 'CAUGHT')
})

test('a guard suite failing unbroken is red even when its breaks read CAUGHT', () => {
  const m1 = { ...machineOut(1, [1, 3], [res(1), res(3)]), unbroken: { ok: false, detail: 'src/a.test.ts failed' } }
  const r = checkReports(planOf(), [m1, machineOut(2, [2], [res(2)])])
  assert.ok(r.problems.some(p => /machine 1/.test(p) && /unbroken/.test(p)), r.problems.join('; '))
})
