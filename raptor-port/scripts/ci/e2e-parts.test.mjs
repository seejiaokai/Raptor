// Tests for e2e-parts.mjs, the browser parts split by time ([CI-SPEED], his D3900, 11 Dec 26). Run:
//   node --test raptor-port/scripts/ci/e2e-parts.test.mjs      (deploy.yml's build job runs it on every code change)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { isAbsolute, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { listingPrefix } from './pw-config-reporter.mjs'
import { planParts, parsePart, fileFilter, filesOfReport, listedFiles, readTimes, SPLIT_BY_TIME } from './e2e-parts.mjs'

const names = (parts) => parts.map((p) => p.files)

test('every file lands in exactly one part, whatever the times', () => {
  const files = Array.from({ length: 47 }, (_, i) => `f${String(i).padStart(2, '0')}.spec.ts`)
  const times = Object.fromEntries(files.slice(0, 40).map((f, i) => [f, (i * 7919) % 500000]))
  for (const n of [1, 2, 3, 4, 5, 8]) {
    const all = planParts(files, times, n).flatMap((p) => p.files)
    assert.equal(all.length, files.length, `${n} parts`)
    assert.deepEqual([...all].sort(), [...files].sort(), `${n} parts`)
  }
})

test('the parts carry about equal time: no part more than its share plus the largest file', () => {
  const times = { 'a.spec.ts': 520, 'b.spec.ts': 373, 'c.spec.ts': 196, 'd.spec.ts': 186, 'e.spec.ts': 169, 'f.spec.ts': 153, 'g.spec.ts': 144, 'h.spec.ts': 128, 'i.spec.ts': 113, 'j.spec.ts': 112, 'k.spec.ts': 91, 'l.spec.ts': 86 }
  const parts = planParts(Object.keys(times), times, 4)
  const total = Object.values(times).reduce((a, b) => a + b, 0)
  for (const p of parts) assert.ok(p.ms <= total / 4 + 520, `a part of ${p.ms} against ${total / 4}`)
  // and better than count-based halves of the list in name order would be
  const worst = Math.max(...parts.map((p) => p.ms))
  assert.ok(worst < 520 + 373, `worst part ${worst}`)
})

test('the plan depends on nothing but its inputs — the same on every machine, whatever order the files are listed in', () => {
  const files = ['z.spec.ts', 'a.spec.ts', 'm.spec.ts', 'b.spec.ts', 'q.spec.ts']
  const times = { 'z.spec.ts': 10, 'a.spec.ts': 10, 'm.spec.ts': 30, 'b.spec.ts': 20 }
  assert.deepEqual(names(planParts(files, times, 2)), names(planParts([...files].reverse(), times, 2)))
})

test('a file the times do not know is given the mean time, never left out', () => {
  const parts = planParts(['old1.spec.ts', 'old2.spec.ts', 'new.spec.ts'], { 'old1.spec.ts': 100, 'old2.spec.ts': 300 }, 2)
  assert.ok(parts.some((p) => p.files.includes('new.spec.ts')))
  assert.equal(parts.reduce((a, p) => a + p.ms, 0), 600)
})

test('a list naming a file twice, or a part count that is not a whole number of at least 1, is refused', () => {
  assert.throws(() => planParts(['a.spec.ts', 'a.spec.ts'], {}, 2), /twice/)
  assert.throws(() => planParts(['a.spec.ts'], {}, 0), /whole number/)
  assert.throws(() => planParts(['a.spec.ts'], {}, 1.5), /whole number/)
})

test('a part is written k/n with 1 ≤ k ≤ n', () => {
  assert.deepEqual(parsePart('3/4'), [3, 4])
  for (const bad of ['0/4', '5/4', '1', '1/x', '', undefined]) assert.throws(() => parsePart(bad))
})

test('the filter names one file and no other: its dots escaped, after a separator, at the end', () => {
  const re = new RegExp(fileFilter('geometry.spec.ts'))
  assert.ok(re.test('/w/raptor-port/e2e/geometry.spec.ts'))
  assert.ok(re.test('C:\\w\\raptor-port\\e2e\\geometry.spec.ts'))
  assert.ok(!re.test('/w/raptor-port/e2e/geometryXspec.ts'))
  assert.ok(!re.test('/w/raptor-port/e2e/old-geometry.spec.ts'))
  assert.ok(!re.test('/w/raptor-port/e2e/geometry.spec.ts.bak'))
  for (const bad of ['sub/x.spec.ts', 'x y.spec.ts', 'x$.spec.ts']) assert.throws(() => fileFilter(bad), /plain file name/)
})

test('the files of a report are read from every nested suite, once each', () => {
  const report = { suites: [
    { file: 'a.spec.ts', specs: [{ file: 'a.spec.ts' }, { file: 'a.spec.ts' }], suites: [{ specs: [{ file: 'b.spec.ts' }], suites: [] }] },
    { file: 'b.spec.ts', specs: [], suites: [{ specs: [{ file: 'b.spec.ts' }], suites: [] }] },
  ] }
  assert.deepEqual(filesOfReport(report), ['a.spec.ts', 'b.spec.ts'])
  report.suites.push(
    { file: 'sub\\shared.spec.ts', suites: [{ file: 'app.ts', suites: [{ specs: [{ file: 'app.ts' }] }] }] },
    { file: 'empty.spec.ts', specs: [], suites: [{ specs: [] }] },
  )
  assert.deepEqual(filesOfReport(report), ['a.spec.ts', 'b.spec.ts', 'sub/shared.spec.ts'])
  assert.throws(() => filesOfReport({ suites: [{ specs: [{ file: 'app.ts' }] }] }), /file suite/)
})

test('the times file holds every project split by time, each file a time in milliseconds', () => {
  for (const p of SPLIT_BY_TIME) {
    const t = readTimes(p)
    assert.ok(Object.keys(t).length > 10, p)
    for (const [f, ms] of Object.entries(t)) assert.ok(/\.spec\.ts$/.test(f) && Number.isFinite(ms) && ms >= 0, `${p} ${f}`)
  }
})

/* every `part: k/n` of a project in deploy.yml, as [k, n] pairs (the fresh Opus code read, 11 Dec 26: a part left out
   of the list leaves every other leg green, its `verify` passing and the runner guard blind to the missing files) */
export function partsInWorkflow(yml, project) {
  return matrixLegs(yml, 'geometry')
    .filter(leg => leg.project === project && leg.kind === 'part')
    .map(({ k, n }) => [k, n])
}

/* red unless the parts are exactly 1/n to n/n of one n, each once */
export function partsComplete(pairs) {
  if (!pairs.length) return 'no part is listed'
  const n = pairs[0][1]
  if (pairs.some(([, m]) => m !== n)) return 'the parts do not share one count'
  const ks = pairs.map(([k]) => k).sort((a, b) => a - b)
  const want = Array.from({ length: n }, (_, i) => i + 1)
  return JSON.stringify(ks) === JSON.stringify(want) ? null : `the parts are ${ks.join(', ')} of ${n}, not 1 to ${n} once each`
}

test('a part list with one left out, one twice or two counts is red', () => {
  assert.equal(partsComplete([[1, 3], [2, 3], [3, 3]]), null)
  assert.match(partsComplete([[1, 4], [2, 4], [4, 4]]), /not 1 to 4/)
  assert.match(partsComplete([[1, 2], [1, 2]]), /not 1 to 2/)
  assert.match(partsComplete([[1, 2], [2, 3]]), /one count/)
  assert.match(partsComplete([]), /no part/)
})

test('deploy.yml splits the scheduler\'s browser legs by part, each running its files, naming its part and checking its report', () => {
  const yml = readFileSync(new URL('../../../.github/workflows/deploy.yml', import.meta.url), 'utf8')
  for (const p of SPLIT_BY_TIME) {
    const pairs = partsInWorkflow(yml, p)
    assert.equal(partsComplete(pairs), null, `${p}: ${partsComplete(pairs)}`)
  }
  assert.match(yml, /node scripts\/ci\/e2e-parts\.mjs args /)
  assert.match(yml, /E2E_PART=/)
  assert.match(yml, /node scripts\/ci\/e2e-parts\.mjs verify /)
})

/* A leg can verify its own report only if it ran. Check both matrices against the
   configs here, in the unsplit build job. Refuse shapes we cannot account for. */
const yamlContent = line => line.replace(/(^|\s)#.*/, '').trimEnd()

function block(rows, key) {
  // Match the enclosing keys without comments, but return the original step lines for exact comparison.
  const keys = rows.map(yamlContent)
  const start = keys.indexOf(key)
  if (start < 0 || keys.lastIndexOf(key) !== start) throw new Error('expected one ' + key.trim() + ' block')
  const body = rows.slice(start + 1)
  const indent = key.search(/\S/)
  const end = body.findIndex(line => line.trim() && line.search(/\S/) <= indent)
  return end < 0 ? body : body.slice(0, end)
}

function jobLines(yml, job) {
  const lines = yml.split(/\r?\n/).filter(line => !/^\s*#/.test(line))
  return block(block(lines, 'jobs:'), '  ' + job + ':')
}

export function matrixLegs(yml, job) {
  const strategy = block(jobLines(yml, job), '    strategy:')
  const matrix = block(strategy, '      matrix:').map(yamlContent).filter(Boolean)
  if (matrix[0] !== '        include:' || matrix.length < 2) throw new Error(job + ' matrix needs an include list')
  const first = /^ +- +/.exec(matrix[1])?.[0]
  if (!first || first.indexOf('-') <= matrix[0].search(/\S/)) throw new Error(job + ' matrix needs indented entries')
  const continuation = ' '.repeat(first.length)
  const entries = []
  for (const line of matrix.slice(1)) {
    const start = line.startsWith(first)
    if (start) entries.push({})
    const field = (start || line.startsWith(continuation)) &&
      /^(project|shard|part): +(['"]?)([\w./-]+)\2$/.exec(line.slice(first.length))
    const entry = entries.at(-1)
    if (!field || !entry || Object.hasOwn(entry, field[1])) {
      throw new Error(job + ' has an unsupported or repeated matrix entry: ' + line.trim())
    }
    entry[field[1]] = field[3]
  }
  return entries.map(({ project, shard, part }) => {
    if (!project || !/^[\w.-]+$/.test(project) || (shard && part)) {
      throw new Error(job + ' matrix needs one project and at most one split per entry')
    }
    const timed = job === 'geometry' && SPLIT_BY_TIME.includes(project)
    if (timed !== Boolean(part)) throw new Error(job + ' matrix: ' + project + (timed ? ' needs part' : ' cannot use part'))
    const [k, n] = parsePart(part ?? shard ?? '1/1')
    return { project, kind: part ? 'part' : shard ? 'shard' : 'bare', k, n }
  })
}

export function legsComplete(legs, projectNames) {
  const problems = []
  for (const project of projectNames) {
    const group = legs.filter(leg => leg.project === project)
    const kind = group[0]?.kind
    if (!group.length) problems.push(project + ': no leg is listed')
    else if (group.some(leg => leg.kind !== kind)) problems.push(project + ': mixed leg kinds')
    else if (kind === 'bare') {
      if (group.length !== 1) problems.push(project + ': more than one bare leg')
    } else if (kind === 'part' || kind === 'shard') {
      const problem = partsComplete(group.map(({ k, n }) => [k, n]))
      if (problem) problems.push(project + ': ' + problem.replace('parts', kind + 's'))
    } else problems.push(project + ': unknown leg kind')
  }
  for (const { project } of legs) {
    if (!projectNames.includes(project)) problems.push(project + ': unknown project')
  }
  return problems
}

// A leg can run and verify the same wrong part. Pin the entire step, including
// how it chooses its files, but leave other steps free to mention the commands.
const unitStep = [
  '      - name: Test',
  '        id: test',
  '        working-directory: raptor-port',
  '        shell: bash',
  '        run: |',
  "          SHARD='${{ matrix.shard }}'",
  '          LEG="unit-${{ matrix.project }}-${SHARD:-all}"',
  '          LEG="${LEG/\\//of}"',
  '          echo "leg=$LEG" >> "$GITHUB_OUTPUT"',
  "          npx vitest run --project ${{ matrix.project }} ${{ matrix.shard && format('--shard={0}', matrix.shard) || '' }} --reporter=default --reporter=json --outputFile.json=\"results/$LEG.json\"",
]
const geometryStep = [
  '      - name: Geometry',
  '        id: test',
  '        working-directory: raptor-port',
  '        shell: bash',
  '        run: |',
  "          SHARD='${{ matrix.shard }}'",
  "          PART='${{ matrix.part }}'",
  '          if [ -n "$PART" ]; then LEG="geometry-${{ matrix.project }}-part$PART"; else LEG="geometry-${{ matrix.project }}-${SHARD:-all}"; fi',
  '          LEG="${LEG/\\//of}"',
  '          echo "leg=$LEG" >> "$GITHUB_OUTPUT"',
  '          if [ -n "$PART" ]; then',
  '            node scripts/ci/e2e-parts.mjs args ${{ matrix.project }} "$PART" > part-files.txt',
  '            mapfile -t FILES < part-files.txt',
  '            [ "${#FILES[@]}" -gt 0 ]',
  '            export PLAYWRIGHT_JSON_OUTPUT_FILE="results/$LEG.json" PLAYWRIGHT_JSON_OUTPUT_NAME="results/$LEG.json"',
  '            E2E_PART="$PART" npx playwright test --project=${{ matrix.project }} --reporter=list,json "${FILES[@]}"',
  '            node scripts/ci/e2e-parts.mjs verify "results/$LEG.json" ${{ matrix.project }} "$PART"',
  '          else',
  '            export PLAYWRIGHT_JSON_OUTPUT_FILE="results/$LEG.json" PLAYWRIGHT_JSON_OUTPUT_NAME="results/$LEG.json"',
  "            npx playwright test --project=${{ matrix.project }} ${{ matrix.shard && format('--shard={0}', matrix.shard) || '' }} --reporter=list,json",
  '          fi',
]
const pinMessage = 'this test step is pinned — if the change is intended, update the pinned lines in raptor-port/scripts/ci/e2e-parts.test.mjs in the same pull request'

export function commandsPassSplit(yml) {
  const problems = []
  for (const [job, expected] of [['unit', unitStep], ['geometry', geometryStep]]) {
    try {
      const steps = block(jobLines(yml, job), '    steps:')
      const start = steps.indexOf(expected[0])
      if (start < 0 || start !== steps.lastIndexOf(expected[0])) throw new Error('expected one ' + expected[0].trim())
      const next = steps.findIndex((line, i) => i > start && line.startsWith('      - '))
      const actual = steps.slice(start, next < 0 ? undefined : next)
      while (actual.length && !actual.at(-1).trim()) actual.pop()
      if (actual.length !== expected.length || expected.some((line, i) => line !== actual[i])) {
        problems.push(job + ': ' + pinMessage)
      }
    } catch (error) {
      problems.push(job + ': ' + error.message + ' — ' + pinMessage)
    }
  }
  return problems
}

const port = fileURLToPath(new URL('../../', import.meta.url))
const e2e = join(port, 'e2e')

export function isBrowserTestFile(name) {
  // node_modules/playwright/lib/common/index.js:639 (default testMatch), :383 (nocase: true).
  return /\.(test|spec)\.[cm]?[jt]sx?$/i.test(name)
}

const browserHelpers = new Set([join(e2e, 'app.ts')])

function needsBrowserProject(file) {
  return isBrowserTestFile(file) || (/\.[cm]?[jt]sx?$/i.test(file) && !browserHelpers.has(file))
}

function browserFiles() {
  return readdirSync(e2e, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name))
    .filter(needsBrowserProject)
}

function browserProjects(report, ci) {
  function checkFilters(config, label) {
    assert.deepEqual(config.grep, { source: '.*', flags: '' }, label + ': unexpected grep')
    assert.equal(config.grepInvert, null, label + ': unexpected grepInvert')
    assert.equal(config.shard, null, label + ': unexpected shard')
  }
  checkFilters(report, 'Playwright')
  if (ci) assert.equal(report.forbidOnly, true, 'Playwright must forbidOnly in CI')
  assert.ok(Array.isArray(report.projects) && report.projects.length, 'empty Playwright listing')
  const names = new Set()
  return report.projects.map(project => {
    const { name, files } = project
    assert.ok(name && !names.has(name), 'missing or duplicate Playwright project name: ' + name)
    names.add(name)
    checkFilters(project, name)
    assert.deepEqual(project.testIgnore, [], name + ': unexpected testIgnore')
    assert.equal(project.testDir, e2e, name + ': unexpected testDir')
    assert.ok(Array.isArray(files) && files.every(file => isAbsolute(file)), name + ': invalid file list')
    return { name, files: new Set(files), helperOnly: project.helperOnly }
  })
}

function checkBrowserFiles(files, projects) {
  const leaveWar = new Set(files.filter(file => /leavewar(-blocked)?\.spec\.ts$/i.test(file)))
  const rest = new Set(files.filter(file => !leaveWar.has(file)))
  const expected = new Map([['raptor', rest], ['lw-phone', leaveWar], ['lw-desktop', leaveWar]])
  for (const project of projects) {
    const wanted = expected.get(project.name)
    assert.ok(wanted, project.name + ': unknown project — extend this rule in the same pull request')
    const missing = [...wanted].filter(file => !project.files.has(file))
    const extra = [...project.files].filter(file => !wanted.has(file))
    assert.equal(missing.length, 0, project.name + ': missing browser files: ' + missing.join(', '))
    assert.equal(extra.length, 0, project.name + ': unexpected browser files: ' + extra.join(', '))
    expected.delete(project.name)
  }
  assert.equal(expected.size, 0, 'missing Playwright projects: ' + [...expected.keys()].join(', '))
}

// execFileSync rejects non-zero exits before we look for the one report among ordinary config logs.
function readListing(stdout) {
  const lines = stdout.split(/\r?\n/).filter(line => line.startsWith(listingPrefix))
  assert.equal(lines.length, 1, 'expected exactly one ' + listingPrefix + 'line')
  return JSON.parse(lines[0].slice(listingPrefix.length))
}

// The guard tolerates config logs before Playwright's JSON report. The planner
// commands keep their strict JSON input. Both use listedFiles for the inventory.
function readPlannerReport(stdout) {
  const start = stdout.search(/^\{\s*"config"\s*:/m)
  assert.notEqual(start, -1, 'missing Playwright JSON report')
  return JSON.parse(stdout.slice(start))
}

// In playwright/lib/runner/index.js, runAllTestsWithConfig's listMode runs
// only load and report-begin. Global setup and the web server plugin are skipped.
function playwrightProjects() {
  const env = { ...process.env }
  for (const key of Object.keys(env)) if (key.startsWith('PLAYWRIGHT_JSON_OUTPUT_')) delete env[key]
  const stdout = execFileSync(process.execPath, [
    'node_modules/@playwright/test/cli.js', 'test', '--list', '--reporter=./scripts/ci/pw-config-reporter.mjs',
  ], { cwd: port, encoding: 'utf8', env })
  return browserProjects(readListing(stdout), process.env.CI)
}

// Keep the independent disk inventory in step with src/testing/shard-plan.test.ts.
function unitFiles() {
  return readdirSync(join(port, 'src'), { recursive: true })
    .map(path => 'src/' + path.replace(/\\/g, '/'))
    .filter(path => /\.test\.tsx?$/.test(path) && !path.includes('/node_modules/'))
}

function unitProjectNames(projects, diskFiles) {
  assert.ok(Array.isArray(projects) && projects.length, 'empty Vitest listing')
  const inventory = new Set(diskFiles)
  const seen = new Set()
  const names = projects.map(({ name, testNamePattern, files }) => {
    assert.ok(typeof name === 'string' && name, 'missing Vitest project name')
    assert.equal(testNamePattern, null, name + ': unexpected testNamePattern')
    assert.ok(Array.isArray(files) && files.length, name + ': Vitest listed no files')
    for (const file of files) {
      assert.ok(inventory.has(file), name + ': unexpected unit file ' + file)
      assert.ok(!seen.has(file), name + ': unit file listed twice: ' + file)
      seen.add(file)
    }
    return name
  })
  const missing = diskFiles.filter(file => !seen.has(file))
  assert.equal(missing.length, 0, 'unit files no project lists: ' + missing.join(', '))
  return names
}

// Resolve the actual test-mode config without starting a test run. Keep
// Vite's handles in a child, with a deadline even if a plugin fails to close.
function vitestProjects(legs) {
  const script = `
    import assert from 'node:assert/strict'
    import { relative, sep } from 'node:path'
    import { createVitest } from 'vitest/node'
    const legs = JSON.parse(process.argv[1])
    const fileOf = spec => relative(process.cwd(), spec.moduleId).split(sep).join('/')

    // vitest/dist/chunks/cli-api.BK8pd4xc.js:13445,11430–11432,11485–11498:
    // the run filters the glob by changed/related sources before sequencing.
    async function inspect(options, read) {
      const vitest = await createVitest('test', { watch: false, run: false, ...options })
      try {
        for (const { config } of [vitest, ...vitest.projects]) {
          assert.ok(!config.related, 'unexpected Vitest related filter')
          assert.ok(!config.changed, 'unexpected Vitest changed filter')
        }
        return await read(vitest, await vitest.getRelevantTestSpecifications())
      } finally {
        await vitest.close()
      }
    }

    const projects = await inspect({}, (vitest, specs) =>
      vitest.projects.map(project => ({
        name: project.name,
        testNamePattern: project.config.testNamePattern ?? vitest.config.testNamePattern ?? null,
        files: specs.filter(spec => spec.project === project).map(fileOf),
      }))
    )

    // Each job starts with its own --project and optional --shard=k/n.
    // coverage.DM_a_rWm.js:208–219 resolves k/n. cli-api.BK8pd4xc.js:3615–3626
    // constructs the configured sequencer, shards a copy, then sorts even on a bare leg.
    for (const { name, files } of projects) {
      const group = legs.filter(leg => leg.project === name)
      assert.ok(group.length, name + ': no leg is listed')
      const assigned = []
      for (const { kind, k, n } of group) {
        const options = { project: [name] }
        if (kind === 'shard') options.shard = k + '/' + n
        await inspect(options, async (vitest, specs) => {
          const sequencer = new vitest.config.sequence.sequencer(vitest)
          const share = vitest.config.shard ? await sequencer.shard([...specs]) : specs
          const sorted = await sequencer.sort(share)
          assert.ok(sorted.length, name + ': empty unit share ' + k + '/' + n)
          assigned.push(...sorted.map(fileOf))
        })
      }
      assert.deepEqual(assigned.sort(), [...files].sort(), name + ': unit shares must run each file exactly once')
    }
    console.log('${listingPrefix}' + JSON.stringify(projects, (_, value) => value instanceof RegExp ? String(value) : value))
  `
  // prepareVitest sets these before createVitest (node_modules/vitest/dist/chunks/cli-api.BK8pd4xc.js:14581–14583).
  const env = { ...process.env, TEST: 'true', VITEST: 'true', NODE_ENV: process.env.NODE_ENV ?? 'test' }
  const stdout = execFileSync(process.execPath, ['--input-type=module', '-e', script, JSON.stringify(legs)],
    { cwd: port, env, encoding: 'utf8', stdio: 'pipe', timeout: 60_000 })
  return unitProjectNames(readListing(stdout), unitFiles())
}

export function unmatchedSpecs(files, projects) {
  return files.filter(file => !projects.some(project => project.files.has(file)))
}

function emptyProjects(projects) {
  return projects.filter(p => !p.files.size).map(p => p.name)
}

test('matrixLegs reads one job and refuses unsupported matrices', () => {
  const header = 'jobs: # all jobs\n  check: # one job\n    strategy:\n      matrix:\n'
  const include = header + '        include:\n'
  const leg = '          - project: a\n'
  const shard = '            shard: 1/2\n'
  const job = include + leg + shard + '          - project: b\n'
  assert.deepEqual(matrixLegs((job + '  next:\n    strategy:\n      matrix: []').replaceAll('\n', '\r\n'), 'check'), [
    { project: 'a', kind: 'shard', k: 1, n: 2 },
    { project: 'b', kind: 'bare', k: 1, n: 1 },
  ])
  assert.throws(() => matrixLegs(job, 'other'), /other/)
  const deeper = include + '            -   project: a\n                shard: 1/2\n            -   project: b\n'
  assert.deepEqual(matrixLegs(deeper, 'check'), matrixLegs(job, 'check'))
  for (const bad of [
    include + '        - project: a\n',
    include + leg + '           - project: b\n',
    include + leg + '             shard: 1/2\n',
    include + leg + '          -  project: b\n',
    header, include, include + '          - shard: 1/2\n',
    include + leg + '            os: linux\n',
    include + leg + '            project: b\n',
    include + leg + shard + '            part: 1/2\n',
    include + leg + shard + shard,
    header + '        project: [a, b]\n        include:\n' + leg,
    include + leg + '        os: [linux]\n',
  ]) assert.throws(() => matrixLegs(bad, 'check'), /matrix|include/, bad)
})

test('each child must report exactly once even when the config logs other lines', () => {
  const line = 'E2E-GUARD-JSON ["a"]\n'
  assert.deepEqual(readListing('Preparing config\r\n' + line + 'Finished\n'), ['a'])
  for (const bad of ['[]', line + line, 'E2E-GUARD-JSON unreadable']) assert.throws(() => readListing(bad))
  const report = '{\n  "config": {}, "suites": []\n}\n'
  assert.deepEqual(readPlannerReport('Preparing config\r\n' + report), { config: {}, suites: [] })
  for (const bad of ['Preparing config', report + report]) assert.throws(() => readPlannerReport(bad))
})

test('Vitest must return named, unfiltered projects with files', () => {
  const files = ['src/a.test.ts', 'src/sub/b.test.tsx']
  const project = { name: 'a', testNamePattern: null, files: [files[0]] }
  const read = changes => unitProjectNames([project, { ...project, name: 'b', files: [files[1]], ...changes }], files)
  assert.deepEqual(read({}), ['a', 'b'])
  assert.throws(() => read({ testNamePattern: '/puck/i' }), /testNamePattern/)
  assert.throws(() => read({ files: [] }), /no files/)
  assert.throws(() => read({ name: '' }), /missing/)
  assert.throws(() => read({ files }), /twice.*a\.test/)
  assert.throws(() => read({ files: [files[1], 'outside.test.ts'] }), /outside\.test/)
  assert.throws(() => unitProjectNames([project], files), /b\.test/)
  for (const bad of ['', 'unreadable', [], {}, [{}]]) assert.throws(() => unitProjectNames(bad, files))
})

test('the disk check includes browser tests in each supported file format and leaves helpers alone', () => {
  assert.equal(isBrowserTestFile('year-leavewar.Spec.ts'), true)
  for (const file of ['x.test.ts', 'x.spec.tsx', 'x.spec.js', 'x.test.mjs', 'x.spec.cts', 'x.test.jsx']) {
    assert.equal(isBrowserTestFile(file), true, file)
  }
  for (const file of ['app.ts', 'x.spec.ts.bak', 'spec.js']) assert.equal(isBrowserTestFile(file), false, file)
  for (const file of ['x.e2e.ts', 'sub/app.ts', 'x.jsx', 'x.mtsx', 'x.cjs', 'spec.js']) {
    assert.equal(needsBrowserProject(join(e2e, file)), true, file)
  }
  for (const file of ['app.ts', 'x.spec.ts.bak', 'notes.txt']) assert.equal(needsBrowserProject(join(e2e, file)), false)
})

test('Playwright must report default filters for the run and for each project', () => {
  const defaults = { grep: { source: '.*', flags: '' }, grepInvert: null, shard: null }
  const project = { ...defaults, name: 'a', testDir: e2e, testIgnore: [], files: [join(e2e, 'sub', 'a.spec.ts')] }
  const report = { ...defaults, forbidOnly: true, projects: [project] }
  const withProject = changes => ({ ...report, projects: [project, { ...project, name: 'b', ...changes }] })
  for (const change of [
    { grep: { source: 'puck', flags: '' } }, { grep: { source: '.*', flags: 'i' } },
    { grepInvert: { source: 'puck', flags: '' } }, { shard: { current: 1, total: 1 } },
  ]) {
    const reason = new RegExp('unexpected ' + Object.keys(change)[0] + '$', 'm')
    assert.throws(() => browserProjects({ ...report, ...change }, true), reason)
    assert.throws(() => browserProjects(withProject(change), true), reason)
  }
  assert.throws(() => browserProjects(withProject({ testIgnore: ['**/a.spec.ts'] }), true), /testIgnore/)
  assert.throws(() => browserProjects(withProject({ testDir: port }), true), /testDir/)
  assert.throws(() => browserProjects({ ...report, forbidOnly: false }, true), /forbidOnly/)
  assert.throws(() => browserProjects({ ...report, projects: [] }, true), /empty/)
  assert.throws(() => browserProjects(withProject({ name: 'a' }), true), /duplicate/)
  const projects = browserProjects({ ...withProject({ files: [] }), forbidOnly: false }, false)
  const unlisted = join(e2e, 'missing.spec.ts')
  assert.deepEqual(unmatchedSpecs([...project.files, unlisted], projects), [unlisted])
  assert.deepEqual(emptyProjects(projects), ['b'])
})

test('both devices need every Leave War file and only raptor gets the rest', () => {
  const lw = ['leavewar.spec.ts', 'year-leavewar.spec.ts']
  const regular = 'sub/other.spec.ts'
  const disk = [...lw, regular]
  const raptor = { name: 'raptor', files: new Set([regular]) }
  const phone = { name: 'lw-phone', files: new Set(lw) }
  const desktop = { name: 'lw-desktop', files: new Set(lw) }
  checkBrowserFiles(disk, [raptor, phone, desktop])
  for (const [device, other] of [[phone, desktop], [desktop, phone]]) {
    const narrowed = { ...device, files: new Set([lw[0]]) }
    assert.throws(() => checkBrowserFiles(disk, [raptor, narrowed, other]), /year-leavewar/)
    assert.throws(() => checkBrowserFiles(disk, [raptor, other]), /missing/)
  }
  assert.throws(() => checkBrowserFiles(disk, [{ ...raptor, files: new Set(disk) }, phone, desktop]), /leavewar/)
  assert.throws(() => checkBrowserFiles(disk, [raptor, phone, desktop, { name: 'tablet' }]), /same pull request/)
})

test('legsComplete accepts whole projects or complete splits and reports gaps, repeats and mixtures', () => {
  const bare = { project: 'a', kind: 'bare', k: 1, n: 1 }
  const part = { ...bare, kind: 'part', n: 2 }
  const shard = { ...part, kind: 'shard' }
  const second = { ...shard, k: 2 }
  for (const legs of [[bare], [part, { ...part, k: 2 }], [second, shard]]) {
    assert.deepEqual(legsComplete(legs, ['a']), [])
  }
  for (const legs of [
    [part], [shard], [shard, second, second], [shard, { ...second, n: 3 }],
    [part, second], [bare, shard, second], [bare, bare], [],
  ]) assert.match(legsComplete(legs, ['a']).join('\n'), /^a:/, JSON.stringify(legs))
  assert.deepEqual(legsComplete([bare, { ...bare, project: 'b' }], ['a']), ['b: unknown project'])
})

const workflow = readFileSync(new URL('../../../.github/workflows/deploy.yml', import.meta.url), 'utf8')

test('geometry runs every Playwright project in full', () => {
  const projects = playwrightProjects()
  const files = browserFiles()
  assert.ok(files.length > 0)
  const missing = unmatchedSpecs(files, projects)
  assert.deepEqual(missing, [], 'browser files no project lists: ' + missing.join(', ') +
    ' — give each file a test name or add it to the helper list in the same pull request')
  checkBrowserFiles(files, projects)
  assert.deepEqual(legsComplete(matrixLegs(workflow, 'geometry'), projects.map(p => p.name)), [])
  assert.deepEqual(emptyProjects(projects), [], 'projects listing no files')
  for (const name of SPLIT_BY_TIME) {
    const project = projects.find(p => p.name === name)
    const reported = [...project.files].map(file => relative(e2e, file).split(sep).join('/')).sort()
    assert.deepEqual(listedFiles(name, readPlannerReport), reported, name + ': the time planner must list exactly the reported files')
    // e2e-times and held-by-runners still credit declarations. A helper-only
    // file gets no results in its own name even though the planner assigns it.
    assert.deepEqual(project.helperOnly, [], name + ': browser files with all results credited to helpers: ' +
      project.helperOnly.join(', '))
  }
})

test('unit runs every Vitest project in full', () => {
  const legs = matrixLegs(workflow, 'unit')
  const projects = vitestProjects(legs)
  assert.deepEqual(legsComplete(legs, projects), [])
})

test('the unit and geometry commands pass the matrix project and split unchanged', () => {
  assert.deepEqual(commandsPassSplit(workflow), [])
})

// Break a fixed example so an unrelated edit to the real workflow cannot invalidate a replacement.
function fixtureWorkflow() {
  const legs = (project, kind, n) => Array.from({ length: n }, (_, i) =>
    '          - project: ' + project + '\n            ' + kind + ': ' + (i + 1) + '/' + n + '\n').join('')
  const job = (name, matrix, step) =>
    '  ' + name + ':\n    strategy:\n      matrix:\n        include:\n' + matrix +
    '    steps:\n' + step.join('\n') + '\n      - name: Report\n        run: echo done\n'
  return 'jobs:\n' +
    job('geometry', legs('raptor', 'part', 4) + legs('lw-phone', 'shard', 2) + legs('lw-desktop', 'shard', 2),
      geometryStep) +
    job('unit', legs('raptor', 'shard', 6) + legs('leavewar', 'shard', 4), unitStep)
}

const fixture = fixtureWorkflow()
function edit(pattern, replacement) {
  const edited = fixture.replace(pattern, () => replacement)
  assert.notEqual(edited, fixture, 'fixture edit had no effect: ' + pattern)
  return edited
}

test('workflow edits expose lost shares, missing projects and unknown projects', () => {
  function check(job, edited, ...expected) {
    const projects = job === 'geometry' ? ['raptor', 'lw-phone', 'lw-desktop'] : ['raptor', 'leavewar']
    const errors = legsComplete(matrixLegs(edited, job), projects)
    assert.deepEqual(errors.map(error => error.split(':')[0]).sort(), expected.sort(), errors.join('\n'))
  }
  check('geometry', fixture)
  check('unit', fixture)
  const phone = '          - project: lw-phone\n            shard: 2/2\n'
  check('geometry', edit(phone, ''), 'lw-phone')
  check('geometry', edit(/^          - project: lw-(?:phone|desktop)\n            shard: [12]\/2\n/gm, ''),
    'lw-phone', 'lw-desktop')
  check('geometry', edit(phone, phone + '          - project: lw-tablet\n'), 'lw-tablet')
  check('geometry', edit(phone, '          - shard: "2/2" # second half\n            project: \'lw-phone\'\n'))
  const quoted = edit('- project: raptor\n            part: 1/4', '- part: \'1/4\'\n            project: "raptor" # first')
  assert.deepEqual(partsInWorkflow(quoted, 'raptor'), [[1, 4], [2, 4], [3, 4], [4, 4]])
  const example = 'run-name: |\n' + fixture.slice(fixture.indexOf('  geometry:'), fixture.indexOf('    steps:'))
  check('geometry', example + edit(phone, ''), 'lw-phone')
  check('unit', edit(/^          - project: raptor\n            shard: \d+\/\d+\n/m, ''), 'raptor')
  // If the unit check itself lands in share 7, it cannot report its own absence.
  const nine = [1, 2, 3, 4, 5, 6, 8, 9].map(k => '          - project: raptor\n            shard: ' + k + '/9\n').join('')
  const edited = edit(/(?:^          - project: raptor\n            shard: \d+\/\d+\n)+/m, nine)
  assert.deepEqual(matrixLegs(edited, 'unit').filter(l => l.project === 'raptor').map(l => [l.k, l.n]),
    [[1, 9], [2, 9], [3, 9], [4, 9], [5, 9], [6, 9], [8, 9], [9, 9]])
  check('unit', edited, 'raptor')
})

test('only geometry projects split by time use part, on every leg', () => {
  assert.throws(() => matrixLegs(edit('part: 1/4', 'shard: 1/4'), 'geometry'), /raptor needs part/)
  assert.throws(() => matrixLegs(edit('shard: 1/2', 'part: 1/2'), 'geometry'), /lw-phone cannot use part/)
  assert.throws(() => matrixLegs(edit('shard: 1/6', 'part: 1/6'), 'unit'), /raptor cannot use part/)
})

test('comments and spaces on the enclosing keys leave the pinned steps unchanged', () => {
  const commented = fixture.replace(/^(jobs:|  (?:geometry|unit):|    steps:)$/gm, '$1  # split jobs')
  assert.notEqual(commented, fixture)
  assert.deepEqual(commandsPassSplit(commented), [])
  assert.deepEqual(commandsPassSplit(commented.replaceAll('# split jobs', '')), [])
  assert.deepEqual(commandsPassSplit(commented.replace('run: |', 'run: |  ')), ['geometry: ' + pinMessage])
})

test('blank lines after a pinned step are harmless, blank lines inside still change it', () => {
  for (const [job, step] of [['unit', unitStep], ['geometry', geometryStep]]) {
    const last = step.at(-1)
    assert.deepEqual(commandsPassSplit(edit(last, last + '\n\n   ')), [])
    assert.deepEqual(commandsPassSplit(edit(last, '\n' + last)), [job + ': ' + pinMessage])
  }
})

test('missing, changed, extra and misplaced test commands are refused', () => {
  const unitCommand = unitStep.at(-1).trim()
  const partCommand = geometryStep.find(line => line.includes('npx playwright test')).trim()
  const shardCommand = geometryStep.at(-2).trim()
  const split = "${{ matrix.shard && format('--shard={0}', matrix.shard) || '' }}"
  assert.deepEqual(commandsPassSplit(fixture), [])
  assert.ok(commandsPassSplit(edit('  unit:', '  missing:')).length)
  for (const command of [unitCommand, partCommand, shardCommand]) {
    for (const replacement of ['', command.replace('${{ matrix.project }}', 'raptor'), command + '\n          ' + command]) {
      assert.ok(commandsPassSplit(edit(command, replacement)).length, command)
    }
  }
  assert.ok(commandsPassSplit(edit(split, '--shard=1/2')).length)
  assert.ok(commandsPassSplit(edit(unitCommand, unitCommand.replace(split, '--shard=3/4'))).length)
  assert.ok(commandsPassSplit(edit(partCommand, partCommand + '\n          npx vitest run')).length)
  assert.ok(commandsPassSplit(edit(unitCommand, 'echo ok\n          npx playwright test')).length)
})

test('the whole test step is pinned, even when both planning and verification use the same wrong part', () => {
  const wrong = edit(/ }} "\$PART"/g, ' }} "${PART/3/1}"')
  assert.equal(wrong.split('${PART/3/1}').length, 3)
  assert.deepEqual(commandsPassSplit(wrong), ['geometry: ' + pinMessage])
  for (const replacement of [
    '      - name: Run npx vitest', '      - name: Test\n        run: echo "Starting npx vitest"',
  ]) assert.match(commandsPassSplit(edit('      - name: Test', replacement)).join(), /this test step is pinned/)
  for (const run of ['run: |-', 'run: |\n', 'run: | # inline', 'run: |\n          echo "Starting npx vitest"']) {
    assert.deepEqual(commandsPassSplit(edit('run: |', run)), ['geometry: ' + pinMessage])
  }
  assert.deepEqual(commandsPassSplit(edit('run: |', 'run: |\n          # explain the command')), [])
})

test('another step can name npx vitest in its title and echo it', () => {
  const other = '      - name: Run npx vitest\n        run: echo "Starting npx vitest"\n'
  assert.deepEqual(commandsPassSplit(edit('      - name: Test', other + '      - name: Test')), [])
})
