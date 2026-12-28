// Tests for held-by-runners.mjs, the runner guard ([HELD-BY-RUNNERS], his D3392, 7 Dec 26). Run:
//   node --test raptor-port/scripts/held-by-runners.test.mjs        (the Docs guard runs it on every pull request)
// The reports below are small hand-cut copies of the two runners' JSON reports in the shape GitHub's run wrote them
// (Vitest 4, Playwright 1.62): every field the guard reads is kept as the runner writes it, the rest left out.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { verdict, titleMatcher, unescapeSource, normalisePath, legsOf, fromPlaywright, CANARY, CANARY_FILES } from './held-by-runners.mjs'

/* ---------- the fixtures ---------- */

const WORKFLOW = `jobs:
  unit:
    strategy:
      matrix:
        include:
          - project: raptor
            shard: 1/2
          - project: raptor
            shard: 2/2
  geometry:
    strategy:
      matrix:
        include:
          - project: raptor
            shard: 1/1
          - project: lw-phone
  tracker:
    name: x
`
const ROOT = '/home/runner/work/Raptor/Raptor/raptor-port'
const vitestFile = (rel, tests) => ({ name: `${ROOT}/${rel}`, status: 'passed', assertionResults: tests.map(([title, status]) => ({ ancestorTitles: ['a describe'], fullName: `a describe ${title}`, status, title })) })
const vitest = (...files) => ({ numTotalTests: files.reduce((n, f) => n + f.assertionResults.length, 0), success: true, testResults: files })
const pwSpec = (title, project, outcome = 'expected', last = 'passed', expectedStatus = 'passed', retries = []) =>
  ({ title, file: 'x.spec.ts', tests: [{ projectName: project, expectedStatus, status: outcome, results: [...retries.map((s) => ({ status: s })), { status: last }] }] })
const playwright = (shard, file, specs) => ({
  config: { rootDir: '/__w/Raptor/Raptor/raptor-port/e2e', shard },
  suites: [{ title: file, file, specs: specs.map((s) => ({ ...s, file })), suites: [] }],
})
const canaryUnit = vitestFile(CANARY_FILES.unit, [[CANARY, 'skipped']])
const canaryPw = (project) => playwright(null, 'held-by-runners-canary.spec.ts', [pwSpec(CANARY, project, 'skipped', 'skipped', 'skipped')])

/* A whole run where every leg reported and every cited test passed; each test changes one thing. */
function run({ unit1 = [], unit2 = [], geo = [], phone = [] } = {}) {
  return {
    'unit-raptor-1of2.json': vitest(canaryUnit, ...unit1),
    'unit-raptor-2of2.json': vitest(vitestFile('src/other.test.ts', [['filler', 'passed']]), ...unit2),
    'geometry-raptor-1of1.json': (() => {
      const r = playwright({ current: 1, total: 1 }, 'held-by-runners-canary.spec.ts', [pwSpec(CANARY, 'raptor', 'skipped', 'skipped', 'skipped')])
      for (const [file, specs] of geo) r.suites.push(playwright(null, file, specs).suites[0])
      return r
    })(),
    'geometry-lw-phone-all.json': (() => {
      const r = playwright(null, 'leavewar.spec.ts', [pwSpec('a phone filler', 'lw-phone')])
      for (const [file, specs] of phone) r.suites.push(playwright(null, file, specs).suites[0])
      return r
    })(),
  }
}
const register = (...rows) => ['| Claim | Test file | Test title | Assertion |', '|---|---|---|---|', ...rows.map(([f, t]) => `| 1.1 | \`${f}\` | \`${t}\` | x |`)].join('\n')
const check = (reg, reports) => verdict({ register: reg, workflow: WORKFLOW, reports })
const fails = (reg, reports) => check(reg, reports).fails

/* ---------- the cases ---------- */

test('a unit test that ran and passed holds its row; every leg reported, the canaries read skipped', () => {
  const v = check(register(['src/a.test.ts', 'D1 it holds']), run({ unit1: [vitestFile('src/a.test.ts', [['D1 it holds', 'passed']])] }))
  assert.deepEqual(v.fails, [])
  assert.equal(v.held, 1)
  assert.equal(v.rows, 1)
})

test('a unit test reported skipped, todo, failed or pending holds nothing', () => {
  for (const status of ['skipped', 'todo', 'failed', 'pending', 'disabled']) {
    const f = fails(register(['src/a.test.ts', 'D1 it holds']), run({ unit1: [vitestFile('src/a.test.ts', [['D1 it holds', status]])] }))
    assert.equal(f.length, 1, status)
    assert.match(f[0], /did not pass/, status)
  }
})

test('a cited test no runner ran is red: renamed, deleted, or a file the settings no longer run', () => {
  const f = fails(register(['src/a.test.ts', 'D1 it holds']), run({ unit1: [vitestFile('src/a.test.ts', [['D1 it holds, renamed', 'passed']])] }))
  assert.equal(f.length, 1)
  assert.match(f[0], /no runner ran a test titled/)
  const g = fails(register(['src/gone.test.ts', 'D1 it holds']), run())
  assert.match(g[0], /no runner ran/)
})

test('the same title twice in a file: both must pass (one skipped is red)', () => {
  const f = fails(register(['src/a.test.ts', 'twice']), run({ unit1: [vitestFile('src/a.test.ts', [['twice', 'passed'], ['twice', 'skipped']])] }))
  assert.equal(f.length, 1)
  assert.match(f[0], /did not pass/)
})

test('the same title in two shards or two projects: every one must pass', () => {
  const ok = pwSpec('D9 painted', 'raptor')
  const f = fails(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [ok]]], phone: [['x.spec.ts', [pwSpec('D9 painted', 'lw-phone', 'skipped', 'skipped', 'skipped')]]] }))
  assert.equal(f.length, 1)
  assert.match(f[0], /geometry-lw-phone-all lw-phone skipped/)
  assert.deepEqual(fails(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [ok]]], phone: [['x.spec.ts', [pwSpec('D9 painted', 'lw-phone')]]] })), [])
})

test('a browser test marked to fail (test.fail) reports "expected" but holds nothing (F-H3)', () => {
  const inverted = pwSpec('D9 painted', 'raptor', 'expected', 'failed', 'failed')
  const f = fails(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [inverted]]] }))
  assert.equal(f.length, 1)
  assert.match(f[0], /expected failed/)
})

test('a browser test that failed, timed out or was interrupted holds nothing; one that passed on its retry holds, with a warning', () => {
  for (const last of ['failed', 'timedOut', 'interrupted']) {
    const f = fails(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [pwSpec('D9 painted', 'raptor', 'unexpected', last)]]] }))
    assert.equal(f.length, 1, last)
  }
  const v = check(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [pwSpec('D9 painted', 'raptor', 'flaky', 'passed', 'passed', ['failed'])]]] }))
  assert.deepEqual(v.fails, [])
  assert.equal(v.warns.length, 1)
  assert.match(v.warns[0], /passed only on its retry/)
})

test('a leg with no report, an unreadable report or an empty one is red (F-H6)', () => {
  const r = run()
  delete r['unit-raptor-2of2.json']
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r).some((f) => /unit-raptor-2of2: no report/.test(f)))
  const r2 = run(); r2['geometry-lw-phone-all.json'] = new Error('Unexpected end of JSON input')
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r2).some((f) => /geometry-lw-phone-all: its report cannot be read/.test(f)))
  const r3 = run(); r3['unit-raptor-2of2.json'] = vitest()
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r3).some((f) => /unit-raptor-2of2: its report holds no tests/.test(f)))
})

test('a browser report that is not its leg\'s — another shard, another project — is red', () => {
  const r = run(); r['geometry-raptor-1of1.json'].config.shard = { current: 2, total: 3 }
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r).some((f) => /does not say it is shard 1 of 1/.test(f)))
  const r2 = run(); r2['geometry-lw-phone-all.json'].suites[0].specs[0].tests[0].projectName = 'lw-desktop'
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r2).some((f) => /project "lw-desktop", not "lw-phone"/.test(f)))
})

test('the canaries: missing from a runner, or not read as skipped, is red (F-H10)', () => {
  const r = run(); r['unit-raptor-1of2.json'] = vitest(vitestFile('src/x.test.ts', [['x', 'passed']]))
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r).some((f) => /canary in src\/testing\/held-by-runners-canary\.test\.ts was not in any unit report/.test(f)))
  const r2 = run(); r2['unit-raptor-1of2.json'] = vitest(vitestFile(CANARY_FILES.unit, [[CANARY, 'passed']]))
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r2).some((f) => /did not read as skipped/.test(f)))
  const r3 = run(); r3['geometry-raptor-1of1.json'].suites = []
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r3).some((f) => /canary in e2e\/held-by-runners-canary\.spec\.ts was not in any geometry report/.test(f)))
})

test('a row of a file no runner reports to the guard is red (F-H7); an empty register is red (F-H8)', () => {
  assert.match(fails(register(['scripts/x.test.mjs', 'a script test']), run())[0], /cannot be cited until its runner reports/)
  assert.ok(fails('# no rows here', run()).some((f) => /no rows read/.test(f)))
})

test('a row the register cannot read stays an error here too', () => {
  const reg = ['| Claim | Test file | Test title |', '|---|---|---|', '| 1.1 | `src/a.test.ts` | not a code span |'].join('\n')
  assert.ok(fails(reg, run()).some((f) => /its third cell is not/.test(f)))
})

test('titles: the source\'s escapes are undone before matching', () => {
  assert.equal(unescapeSource("squadron\\'s \\\"own\\\" \\\\ \\` \\u00e9 \\x41 \\u{1F600}"), 'squadron\'s "own" \\ ` é A 😀')
  const f = fails(register(['src/a.test.ts', "the squadron\\'s own"]), run({ unit1: [vitestFile('src/a.test.ts', [["the squadron's own", 'passed']])] }))
  assert.deepEqual(f, [])
})

test('titles: a template title matches every case its loop made, and every one must pass', () => {
  const t = '${page}: More after Highlight, only Insights'
  const cases = [['Edit Schedule: More after Highlight, only Insights', 'passed'], ['View-only: More after Highlight, only Insights', 'passed']]
  assert.deepEqual(fails(register(['src/a.test.ts', t]), run({ unit1: [vitestFile('src/a.test.ts', cases)] })), [])
  const one = [cases[0], ['View-only: More after Highlight, only Insights', 'skipped']]
  assert.equal(fails(register(['src/a.test.ts', t]), run({ unit1: [vitestFile('src/a.test.ts', one)] })).length, 1)
  const m = titleMatcher("D520 answering ${side==='blue'?'Blue':'Red'} removes the question's space — ${where}")
  assert.ok(m.pattern.test("D520 answering Blue removes the question's space — on the board"))
  assert.ok(!m.pattern.test('D520 answering Blue removes the question\'s space'))
})

test('titles: a template with too few fixed characters, or a test.each title, is refused', () => {
  assert.match(titleMatcher('${a} ${b}').error, /fixed characters/)
  assert.match(titleMatcher('adds %s to %s').error, /test\.each/)
  assert.match(titleMatcher('adds $a to $b').error, /test\.each/)
  assert.equal(titleMatcher('costs $5 a day').exact, 'costs $5 a day')
})

test('paths: Linux, Windows and the browser runner\'s relative form all land under raptor-port/; others are refused', () => {
  assert.equal(normalisePath('/home/runner/work/Raptor/Raptor/raptor-port/src/a.test.ts'), 'src/a.test.ts')
  assert.equal(normalisePath('C:\\Users\\User\\projects\\Raptor\\raptor-port\\src\\a.test.ts'), 'src/a.test.ts')
  assert.equal(normalisePath('/elsewhere/src/a.test.ts'), null)
  const r = fromPlaywright(playwright(null, 'insights.spec.ts', [pwSpec('t', 'raptor')]))
  assert.equal(r[0].file, 'e2e/insights.spec.ts')
})

test('the legs are read from deploy.yml, a leg with no shard named "all"', () => {
  assert.deepEqual(legsOf(WORKFLOW, 'unit'), ['unit-raptor-1of2', 'unit-raptor-2of2'])
  assert.deepEqual(legsOf(WORKFLOW, 'geometry'), ['geometry-raptor-1of1', 'geometry-lw-phone-all'])
  assert.ok(fails(register(['src/other.test.ts', 'filler']), run()).length === 0)
  assert.ok(verdict({ register: register(['src/other.test.ts', 'filler']), workflow: 'jobs:\n', reports: run() }).fails.some((f) => /cannot read the unit matrix/.test(f)))
})

/* ---------- the blind reads' findings, 7 Dec 26 — each written here failing before its fix ---------- */

test('Astra 1: a template case whose ${…} is empty is still found, and must pass', () => {
  const t = 'D123 preserves the record: ${value}'
  const skippedEmpty = [['D123 preserves the record: A', 'passed'], ['D123 preserves the record: ', 'skipped']]
  assert.equal(fails(register(['src/a.test.ts', t]), run({ unit1: [vitestFile('src/a.test.ts', skippedEmpty)] })).length, 1)
  assert.deepEqual(fails(register(['src/a.test.ts', t]), run({ unit1: [vitestFile('src/a.test.ts', [['D123 preserves the record: ', 'passed']])] })), [])
})

test('Astra 2: a matrix entry the guard cannot read fully is red, never left out — quoted names, fields reordered', () => {
  const quoted = WORKFLOW.replace('          - project: lw-phone\n', '          - project: lw-phone\n          - project: "alternate"\n')
  assert.ok(verdict({ register: register(['src/other.test.ts', 'filler']), workflow: quoted, reports: run() }).fails.some((f) => /geometry-alternate-all: no report/.test(f)))
  const reordered = WORKFLOW.replace('          - project: raptor\n            shard: 1/1\n', '          - shard: 1/1\n            project: raptor\n')
  assert.deepEqual(legsOf(reordered, 'geometry'), ['geometry-raptor-1of1', 'geometry-lw-phone-all'])
  const odd = WORKFLOW.replace('          - project: lw-phone\n', '          - project: lw-phone\n            os: windows\n')
  assert.ok(verdict({ register: register(['src/other.test.ts', 'filler']), workflow: odd, reports: run() }).fails.some((f) => /cannot read/.test(f)))
})

test('Astra 3: a browser status the guard does not know never passes — a cited test, or the canary', () => {
  const unknown = pwSpec('D9 painted', 'raptor', 'mystery', 'passed')
  assert.equal(fails(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [unknown]]] })).length, 1)
  const r = run()
  const canary = r['geometry-raptor-1of1.json'].suites[0].specs[0].tests[0]
  canary.status = 'mystery'; canary.results = [{ status: 'mystery' }]
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r).some((f) => /canary in e2e\/held-by-runners-canary\.spec\.ts did not read as skipped/.test(f)))
})

/* Fable's check of these tests (7 Dec 26): 23 breaks of the guard, 20 left every test green. Each case below catches one or
   more of them; Fable's numbers in brackets. */

test('Fable 1: the command itself exits 1 on a failure and 0 on a whole good run', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, copyFileSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const { spawnSync } = await import('node:child_process')
  const here = new URL('.', import.meta.url)
  const tree = (reports, reg) => {
    const root = mkdtempSync(join(tmpdir(), 'hbr-'))
    mkdirSync(join(root, 'raptor-port', 'scripts'), { recursive: true }); mkdirSync(join(root, 'raptor-port', 'docs'))
    mkdirSync(join(root, '.github', 'workflows'), { recursive: true }); mkdirSync(join(root, 'raptor-port', 'results'))
    for (const f of ['held-by-runners.mjs', 'held-by-tests.mjs']) copyFileSync(new URL(f, here), join(root, 'raptor-port', 'scripts', f))
    writeFileSync(join(root, 'raptor-port', 'docs', 'held-by-tests.md'), reg)
    writeFileSync(join(root, '.github', 'workflows', 'deploy.yml'), WORKFLOW)
    for (const [n, r] of Object.entries(reports)) writeFileSync(join(root, 'raptor-port', 'results', n), JSON.stringify(r))
    return spawnSync(process.execPath, [join(root, 'raptor-port', 'scripts', 'held-by-runners.mjs'), join(root, 'raptor-port', 'results')], { encoding: 'utf8' })
  }
  const good = register(['src/a.test.ts', 'D1 it holds'])
  assert.equal(tree(run({ unit1: [vitestFile('src/a.test.ts', [['D1 it holds', 'passed']])] }), good).status, 0)
  assert.equal(tree(run({ unit1: [vitestFile('src/a.test.ts', [['D1 it holds', 'skipped']])] }), good).status, 1)
  const missing = run({ unit1: [vitestFile('src/a.test.ts', [['D1 it holds', 'passed']])] }); delete missing['geometry-lw-phone-all.json']
  assert.equal(tree(missing, good).status, 1)
})

test('Fable 2: the workflow\'s guard job cannot be made harmless — its command bare, its needs and the gate\'s', async () => {
  const { readFileSync } = await import('node:fs')
  const yml = readFileSync(new URL('../../.github/workflows/deploy.yml', import.meta.url), 'utf8')
  const block = (job) => { const a = yml.indexOf(`\n  ${job}:\n`); assert.ok(a >= 0, job); const b = yml.slice(a + 1).search(/\n {2}[A-Za-z0-9_-]+:\s*\n/); return yml.slice(a, b < 0 ? undefined : a + 1 + b) }
  const g = block('held-by-runners')
  assert.match(g, /\n {4}needs: \[changes, unit, geometry\]\n/)
  /* since 28 Dec 26 (his D4701) a draft's quick check, which runs neither leg, leaves it out; "checks passed" asks for it on every full run */
  assert.match(g, /\n {6}always\(\) && needs\.changes\.outputs\.code == 'true' && needs\.changes\.outputs\.quick != 'true' && \(/)
  assert.ok(!/continue-on-error/.test(g), 'no continue-on-error on the guard')
  const steps = g.split('\n      - ')
  const last = steps[steps.length - 1].split(/\r?\n/).filter((l) => l.trim() && !/^\s*#/.test(l)).map((l) => l.trimEnd())
  assert.deepEqual(last, ['name: Every test the register names ran and passed', '        working-directory: raptor-port', '        run: node scripts/held-by-runners.mjs results'])
  assert.match(block('checks-passed'), /\n {4}needs: \[[^\]]*\bheld-by-runners\b[^\]]*\]\n/)
})

test('Fable 3: a browser test that never started (no try at all) is red', () => {
  const never = { title: 'D9 painted', file: 'x.spec.ts', tests: [{ projectName: 'raptor', expectedStatus: 'passed', status: 'skipped', results: [] }] }
  assert.equal(fails(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [never]]] })).length, 1)
})

test('Fable 4: a missing, unreadable or empty report is red on a unit leg and on a browser leg alike', () => {
  for (const leg of ['unit-raptor-2of2.json', 'geometry-lw-phone-all.json']) {
    const name = leg.replace('.json', '')
    const a = run(); delete a[leg]
    assert.ok(fails(register(['src/other.test.ts', 'filler']), a).some((f) => f.startsWith(`${name}: no report`)), leg)
    const b = run(); b[leg] = new Error('bad')
    assert.ok(fails(register(['src/other.test.ts', 'filler']), b).some((f) => f.startsWith(`${name}: its report cannot be read`)), leg)
    const c = run(); c[leg] = leg.startsWith('unit') ? vitest() : { config: { rootDir: '/x/raptor-port/e2e', shard: null }, suites: [] }
    assert.ok(fails(register(['src/other.test.ts', 'filler']), c).some((f) => f.startsWith(`${name}: its report holds no tests`)), leg)
  }
})

test('Fable 5: a title passing in another file does not hold the cited file\'s row', () => {
  assert.equal(fails(register(['src/a.test.ts', 'D1 it holds']), run({ unit1: [vitestFile('src/b.test.ts', [['D1 it holds', 'passed']])] })).length, 1)
})

test('Fable 6: the browser canary reported as passed is red', () => {
  const r = run()
  const c = r['geometry-raptor-1of1.json'].suites[0].specs[0].tests[0]
  c.status = 'expected'; c.expectedStatus = 'passed'; c.results = [{ status: 'passed' }]
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r).some((f) => /canary in e2e\/held-by-runners-canary\.spec\.ts did not read as skipped/.test(f)))
})

test('Fable 7: the smaller breaks — prefix titles, unknown unit statuses, loose templates, leg identity, tries, nesting', () => {
  const reg1 = register(['src/a.test.ts', 'D1 it holds when X'])
  assert.equal(fails(reg1, run({ unit1: [vitestFile('src/a.test.ts', [['D1 it holds', 'passed']])] })).length, 1)            // [15]
  assert.equal(fails(register(['src/a.test.ts', 'D1 it holds']), run({ unit1: [vitestFile('src/a.test.ts', [['D1 it holds', 'queued']])] })).length, 1) // [10]
  assert.match(titleMatcher('abc ${x} def').error, /fixed characters/)                                                     // [11]
  assert.ok(!titleMatcher('the record at ${w} holds').pattern.test('the record at 390 holds, and another'))                // [12]
  assert.ok(!titleMatcher('the record at ${w} holds').pattern.test('see: the record at 390 holds'))                         // [12]
  const r = run(); r['geometry-lw-phone-all.json'].suites[0].specs.push(pwSpec('second', 'lw-desktop'))
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r).some((f) => /project "lw-desktop", not "lw-phone"/.test(f))) // [13]
  const r2 = run(); r2['geometry-raptor-1of1.json'].config.shard = { current: 1, total: 3 }
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r2).some((f) => /does not say it is shard 1 of 1/.test(f)))     // [14]
  const passFail = pwSpec('D9 painted', 'raptor', 'unexpected', 'failed', 'passed', ['passed'])
  assert.equal(fails(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [passFail]]] })).length, 1)        // [16]
  const r3 = run({ unit1: [{ ...vitestFile('src/a.test.ts', [['x', 'passed']]), name: '/elsewhere/src/a.test.ts' }] })
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r3).some((f) => /cannot be placed under raptor-port/.test(f)))   // [08]
  const r4 = run(); r4['stray.json'] = vitest()
  assert.ok(check(register(['src/other.test.ts', 'filler']), r4).warns.some((w) => /stray\.json: a report of no leg/.test(w))) // [20]
  const nested = playwright({ current: 1, total: 1 }, 'held-by-runners-canary.spec.ts', [pwSpec(CANARY, 'raptor', 'skipped', 'skipped', 'skipped')])
  nested.suites.push({ title: 'x.spec.ts', file: 'x.spec.ts', specs: [], suites: [{ title: 'a describe', file: 'x.spec.ts', specs: [{ ...pwSpec('D9 nested', 'raptor'), file: 'x.spec.ts' }], suites: [] }] })
  const r5 = run(); r5['geometry-raptor-1of1.json'] = nested
  assert.deepEqual(fails(register(['e2e/x.spec.ts', 'D9 nested']), r5), [])                                                  // [09]
  const r6 = run(); r6['unit-raptor-2of2.json'].testResults.push(vitestFile(CANARY_FILES.unit, [[CANARY, 'passed']]))
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r6).some((f) => /canary in src\/testing\/held-by-runners-canary\.test\.ts did not read as skipped/.test(f))) // [22]
  assert.ok(check(register(['e2e/x.spec.ts', 'D9 painted']), run({ geo: [['x.spec.ts', [pwSpec('D9 painted', 'raptor', 'flaky', 'passed', 'passed', ['failed'])]]] })).warns.length === 1)
})

test('Opus 2: two legs of one name, or a leg-named report of no leg read, are red; a trailing comment is read', () => {
  const dup = WORKFLOW.replace('          - project: lw-phone\n', '          - project: lw-phone\n          - project: lw-phone\n')
  assert.ok(verdict({ register: register(['src/other.test.ts', 'filler']), workflow: dup, reports: run() }).fails.some((f) => /two legs are both named geometry-lw-phone-all/.test(f)))
  const r = run(); r['unit-raptor-3of2.json'] = vitest(vitestFile('src/x.test.ts', [['x', 'passed']]))
  assert.ok(fails(register(['src/other.test.ts', 'filler']), r).some((f) => /unit-raptor-3of2\.json: a report of no leg/.test(f)))
  const commented = WORKFLOW.replace('          - project: raptor\n            shard: 1/2\n', '          - project: raptor   # heavy files\n            shard: 1/2\n')
  assert.deepEqual(legsOf(commented, 'unit'), ['unit-raptor-1of2', 'unit-raptor-2of2'])
})

test('Fable 21: a unit result with no title of its own is never matched by its describe-joined full name', () => {
  const f = vitestFile('src/a.test.ts', [['x', 'passed']])
  f.assertionResults = [{ ancestorTitles: [], fullName: 'D1 it holds', status: 'passed' }]
  assert.equal(fails(register(['src/a.test.ts', 'D1 it holds']), run({ unit1: [f] })).length, 1)
})

test('the real deploy.yml names fourteen unit legs and nine browser legs — the scheduler\'s five split by time, the phone set in two', async () => {
  const { readFileSync } = await import('node:fs')
  const yml = readFileSync(new URL('../../.github/workflows/deploy.yml', import.meta.url), 'utf8')
  assert.deepEqual(legsOf(yml, 'unit'), [
    ...Array.from({ length: 10 }, (_, i) => `unit-raptor-${i + 1}of10`), ...Array.from({ length: 4 }, (_, i) => `unit-leavewar-${i + 1}of4`),
  ])
  assert.deepEqual(legsOf(yml, 'geometry'), [
    'geometry-raptor-part1of5', 'geometry-raptor-part2of5', 'geometry-raptor-part3of5', 'geometry-raptor-part4of5', 'geometry-raptor-part5of5',
    'geometry-lw-phone-1of2', 'geometry-lw-phone-2of2', 'geometry-lw-desktop-1of2', 'geometry-lw-desktop-2of2',
  ])
})

/* ---------- the browser parts split by time ([CI-SPEED], his D3900, 11 Dec 26) — each written failing first ---------- */

const PARTED = WORKFLOW.replace('          - project: raptor\n            shard: 1/1\n', '          - project: raptor\n            part: 1/1\n')
const partedRun = (metadata) => {
  const r = run()
  r['geometry-raptor-part1of1.json'] = r['geometry-raptor-1of1.json']
  delete r['geometry-raptor-1of1.json']
  r['geometry-raptor-part1of1.json'].config = { ...r['geometry-raptor-part1of1.json'].config, shard: null, metadata }
  return r
}
const partedFails = (reports) => verdict({ register: register(['src/other.test.ts', 'filler']), workflow: PARTED, reports }).fails

test('a browser leg split by time is read from its `part: k/n` and named geometry-<project>-part<k>of<n>', () => {
  assert.deepEqual(legsOf(PARTED, 'geometry'), ['geometry-raptor-part1of1', 'geometry-lw-phone-all'])
  assert.deepEqual(partedFails(partedRun({ e2ePart: '1/1' })), [])
})

test('a part\'s report must say it is that part, and be no shard', () => {
  assert.ok(partedFails(partedRun({})).some((f) => /geometry-raptor-part1of1: its report does not say it is part 1 of 1/.test(f)))
  assert.ok(partedFails(partedRun({ e2ePart: '2/3' })).some((f) => /does not say it is part 1 of 1/.test(f)))
  const sharded = partedRun({ e2ePart: '1/1' }); sharded['geometry-raptor-part1of1.json'].config.shard = { current: 1, total: 1 }
  assert.ok(partedFails(sharded).some((f) => /does not say it is part 1 of 1/.test(f)))
})

test('a part beside a shard, or a part on a unit leg, cannot be read — red, never left out', () => {
  const both = PARTED.replace('            part: 1/1\n', '            part: 1/1\n            shard: 1/1\n')
  assert.throws(() => legsOf(both, 'geometry'), /not a project, a shard or a part/)
  const unitPart = WORKFLOW.replace('            shard: 1/2\n', '            part: 1/2\n')
  assert.throws(() => legsOf(unitPart, 'unit'), /not a project, a shard or a part/)
})
