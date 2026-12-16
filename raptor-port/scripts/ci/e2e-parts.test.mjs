// Tests for e2e-parts.mjs, the browser parts split by time ([CI-SPEED], his D3900, 11 Dec 26). Run:
//   node --test raptor-port/scripts/ci/e2e-parts.test.mjs      (deploy.yml's build job runs it on every code change)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { planParts, parsePart, fileFilter, filesOfReport, readTimes, SPLIT_BY_TIME } from './e2e-parts.mjs'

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
  const report = { suites: [{ file: 'a.spec.ts', specs: [{ file: 'a.spec.ts' }, { file: 'a.spec.ts' }], suites: [{ specs: [{ file: 'b.spec.ts' }], suites: [] }] }] }
  assert.deepEqual(filesOfReport(report), ['a.spec.ts', 'b.spec.ts'])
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
function block(rows, key) {
  const start = rows.indexOf(key)
  if (start < 0 || rows.lastIndexOf(key) !== start) throw new Error('expected one ' + key.trim() + ' block')
  const body = rows.slice(start + 1)
  const indent = key.search(/\S/)
  const end = body.findIndex(line => line.search(/\S/) <= indent)
  return end < 0 ? body : body.slice(0, end)
}

function jobLines(yml, job) {
  const lines = yml.split(/\r?\n/).map(line => line.replace(/(^|\s)#.*/, '').trimEnd()).filter(Boolean)
  return block(block(lines, 'jobs:'), '  ' + job + ':')
}

export function matrixLegs(yml, job) {
  const strategy = block(jobLines(yml, job), '    strategy:')
  const matrix = block(strategy, '      matrix:')
  if (matrix[0] !== '        include:' || matrix.length < 2) throw new Error(job + ' matrix needs an include list')
  const entries = []
  for (const line of matrix.slice(1)) {
    const field = /^          ([- ]) (project|shard|part): +(['"]?)([\w./-]+)\3$/.exec(line)
    if (field?.[1] === '-') entries.push({})
    const entry = entries.at(-1)
    if (!field || !entry || Object.hasOwn(entry, field[2])) {
      throw new Error(job + ' has an unsupported or repeated matrix entry: ' + line.trim())
    }
    entry[field[2]] = field[4]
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

// A legitimate change to any of these commands must update this test in the same pull request.
const split = "${{ matrix.shard && format('--shard={0}', matrix.shard) || '' }}"
const unitCommand = 'npx vitest run --project ${{ matrix.project }} ' + split
const unitReports = ' --reporter=default --reporter=json --outputFile.json="results/$LEG.json"'
const partCommand = 'E2E_PART="$PART" npx playwright test --project=${{ matrix.project }} --reporter=list,json "${FILES[@]}"'
const shardCommand = 'npx playwright test --project=${{ matrix.project }} ' + split + ' --reporter=list,json'

export function commandsPassSplit(yml) {
  const problems = []
  const isCommand = line => /\bnpx\s+(?:vitest\b|playwright\s+test\b)/.test(line)
  for (const [job, expected] of [['unit', [unitCommand]], ['geometry', [partCommand, shardCommand]]]) {
    let lines, steps
    try {
      lines = jobLines(yml, job)
      steps = block(lines, '    steps:')
    } catch (error) {
      problems.push(job + ': ' + error.message)
      continue
    }
    // Only literal run blocks count. A comment or a step title cannot supply a missing command.
    const runs = []
    let inRun = false
    for (const line of steps) {
      if (line.search(/\S/) <= 8) inRun = /^      (?:- |  )run: \|$/.test(line)
      else if (inRun && isCommand(line)) runs.push(line.trim())
    }
    if (lines.filter(isCommand).length !== expected.length) problems.push(job + ': unexpected number of test commands')
    for (const command of expected) {
      const matches = runs.filter(line => line === command || (job === 'unit' && line === command + unitReports))
      if (matches.length !== 1) problems.push(job + ': expected exactly once: ' + command)
    }
  }
  return problems
}

// Treat strings, templates and regexes as single tokens so their contents cannot supply a key or delimiter.
function configTokens(ts) {
  const token = /\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\[\r\n])+\/[a-z]*|\.\.\.|\w+|\S/g
  return (ts.match(token) ?? []).filter(t => !t.startsWith('//') && !t.startsWith('/*'))
}

// Split only at this level. A nested test or projects key cannot stand in for the config's own.
function entries(tokens, open, start = 0) {
  if (tokens[start] !== open) throw new Error('expected literal ' + open + ' in test projects')
  const close = { '[': ']', '{': '}', '(': ')' }
  const stack = [close[open]]
  const items = []
  let from = start + 1
  for (let i = from; i < tokens.length; i++) {
    const t = tokens[i]
    if (stack.length === 1 && (t === ',' || t === close[open])) {
      if (i > from) items.push(tokens.slice(from, i))
      if (t === close[open]) {
        if (!start && i !== tokens.length - 1) throw new Error('unexpected expression in test projects')
        return items
      }
      from = i + 1
    } else if (Object.hasOwn(close, t)) stack.push(close[t])
    else if (t === stack.at(-1)) stack.pop()
  }
  throw new Error('unterminated test projects list or object')
}

function propertyKey(token) {
  return token.replace(/^(['"])(\w+)\1$/, '$2')
}

function property(items, key) {
  const found = items.filter(item => propertyKey(item[0]) === key && item[1] === ':')
  if (found.length !== 1) throw new Error('expected exactly one ' + key + ' in test projects')
  return found[0].slice(2)
}

export function vitestProjects(ts) {
  const tokens = configTokens(ts)
  const start = tokens.findIndex((t, i) => t === 'export' && tokens[i + 1] === 'default'
    && tokens[i + 2] === 'defineConfig' && tokens[i + 3] === '(')
  if (start < 0) throw new Error('expected export default defineConfig for Vitest')
  const args = entries(tokens, '(', start + 3)
  if (args.length !== 1) throw new Error('expected one Vitest config')
  // The real config returns its object from ({ mode }) => ({ ... }). Also accept a plain object.
  let [config] = args
  if (config[0] === '(') {
    const arrow = config.indexOf('=')
    if (config[arrow - 1] !== ')' || config[arrow + 1] !== '>' || config[arrow + 2] !== '(' || config.at(-1) !== ')') {
      throw new Error('expected a Vitest config returning a literal object')
    }
    config = config.slice(arrow + 3, -1)
  }
  const test = property(entries(config, '{'), 'test')
  // property stops at the next top-level comma or brace. entries rejects anything after the closing bracket.
  const projects = property(entries(test, '{'), 'projects')
  if (projects.includes('...')) throw new Error('spread in Vitest projects')
  const list = entries(projects, '[')
  if (!list.length) throw new Error('no test projects found')
  return list.map(item => {
    const fields = entries(property(entries(item, '{'), 'test'), '{')
    const name = property(fields, 'name')
    if (name.length !== 1 || !/^(['"])[^'"\\]+\1$/.test(name[0])) throw new Error('expected a literal project name')
    return name[0].slice(1, -1)
  })
}

// A project can still list a file when a filter has discarded some of its tests.
function refuseFilters(ts) {
  const tokens = configTokens(ts)
  for (const [i, token] of tokens.entries()) {
    const key = propertyKey(token)
    if (tokens[i + 1] === ':' && ['grep', 'grepInvert', 'shard'].includes(key)) {
      throw new Error('Playwright config cannot set ' + key + ' because it can leave tests out of the split')
    }
  }
}

const port = fileURLToPath(new URL('../../', import.meta.url))
const e2e = join(port, 'e2e')

export function isBrowserTestFile(name) {
  return /\.(test|spec)\.[cm]?[jt]sx?$/.test(name)
}

function specFiles() {
  return readdirSync(e2e, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && isBrowserTestFile(entry.name))
    .map(entry => join(entry.parentPath, entry.name))
}

function listedProjects(report) {
  if (report.errors?.length) throw new Error('Playwright listing errors: ' + JSON.stringify(report.errors))
  const { rootDir, projects } = report.config
  if (!rootDir || !projects?.length || !report.suites?.length) throw new Error('empty Playwright listing')
  const files = new Map()
  for (const { name } of projects) {
    if (!name || files.has(name)) throw new Error('missing or duplicate Playwright project name: ' + name)
    files.set(name, new Set())
  }
  function walk(suite) {
    for (const spec of suite.specs ?? []) {
      if (!spec.file || !spec.tests?.length) throw new Error('incomplete spec in Playwright listing')
      for (const { projectName } of spec.tests) {
        if (!files.has(projectName)) throw new Error('unknown Playwright project: ' + projectName)
        files.get(projectName).add(resolve(rootDir, spec.file))
      }
    }
    for (const child of suite.suites ?? []) walk(child)
  }
  for (const suite of report.suites) walk(suite)
  if (![...files.values()].some(set => set.size)) throw new Error('Playwright listed no tests')
  return [...files].map(([name, files]) => ({ name, files }))
}

const browserConfig = readFileSync(join(port, 'playwright.config.ts'), 'utf8').replaceAll('\r\n', '\n')
let listing
export function playwrightProjects(source = browserConfig) {
  // The CLI only sees the file on disk. Never attribute its listing to a different in-memory config.
  if (source !== browserConfig) throw new Error('Playwright can only list the config on disk')
  if (!listing) {
    const cli = join(port, 'node_modules', '@playwright', 'test', 'cli.js')
    const json = execFileSync(process.execPath, [cli, 'test', '--list', '--reporter=json'], {
      encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, cwd: port,
      env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: '', PLAYWRIGHT_JSON_OUTPUT_NAME: '' },
    })
    listing = listedProjects(JSON.parse(json))
  }
  return listing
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
  for (const bad of [
    header, include, include + '          - shard: 1/2\n',
    include + leg + '            os: linux\n',
    include + leg + '            project: b\n',
    include + leg + shard + '            part: 1/2\n',
    include + leg + shard + shard,
    header + '        project: [a, b]\n        include:\n' + leg,
    include + leg + '        os: [linux]\n',
  ]) assert.throws(() => matrixLegs(bad, 'check'), /matrix|include/, bad)
})

test('Vitest projects come only from the exported config and must be one literal list', () => {
  const prefix = "const preset = { test: { projects: [{ test: { name: 'other' } }] } }\nexport default defineConfig({"
  const project = "{ test: { name: 'unit' } }"
  const projects = 'projects: [' + project + ']'
  const config = body => prefix + body + '})'
  assert.deepEqual(vitestProjects(config('test: { ' + projects + ' }')), ['unit'])
  for (const bad of [
    'plugins: [{ test: { ' + projects + ' } }]',
    'test: { projects: [] }',
    'test: { ' + projects + ' }, test: {}',
    'test: { ' + projects + ', projects: [] }',
    'test: { ' + projects + ', "projects": [] }',
    'test: { ' + projects + '.concat(extra) }',
    'test: { projects: [' + project + ', ...extra] }',
    'test: { projects: [{ ...extra, test: { name: "unit" } }] }',
  ]) assert.throws(() => vitestProjects(config(bad)), /test|projects/, bad)
  assert.throws(() => vitestProjects("name: 'other'"), /Vitest/)
})

test('Playwright filters are refused by key, ignoring comments and string contents', () => {
  refuseFilters('// grep: /x/\n/* shard: {} */ const text = "grepInvert: /./"')
  for (const key of ['grep', 'grepInvert', 'shard']) {
    assert.throws(() => refuseFilters('projects: [{ ' + key + ' /* filter */ : value }]'), new RegExp(key))
    assert.throws(() => refuseFilters('"' + key + '": value'), new RegExp(key))
  }
})

test('the disk check includes browser tests in each supported file format and leaves helpers alone', () => {
  for (const file of ['x.test.ts', 'x.spec.tsx', 'x.spec.js', 'x.test.mjs', 'x.spec.cts', 'x.test.jsx']) {
    assert.equal(isBrowserTestFile(file), true, file)
  }
  for (const file of ['app.ts', 'x.spec.ts.bak', 'spec.js']) assert.equal(isBrowserTestFile(file), false, file)
})

test('the listing assigns nested specs by test, reporting an unlisted spec and an empty project', () => {
  const config = { rootDir: e2e, projects: [{ name: 'a' }, { name: 'b' }, { name: 'empty' }] }
  const spec = { file: 'sub/a.spec.ts', tests: [{ projectName: 'a' }, { projectName: 'b' }] }
  const report = { config, suites: [{ suites: [{ specs: [spec, spec] }] }] }
  const projects = listedProjects(report)
  const nested = join(e2e, 'sub', 'a.spec.ts')
  const file = join(e2e, 'zz-unlisted-442.spec.ts')
  assert.deepEqual(projects.map(p => [...p.files]), [[nested], [nested], []])
  assert.deepEqual(unmatchedSpecs([nested, nested, file], projects), [file])
  assert.deepEqual(emptyProjects(projects), ['empty'])
  assert.throws(() => listedProjects({ ...report, errors: [{ message: 'broken' }] }), /broken/)
  assert.throws(() => listedProjects({ config, suites: [] }), /empty/)
  assert.throws(() => listedProjects({ config, suites: [{}] }), /no tests/)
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
  refuseFilters(browserConfig)
  const projects = playwrightProjects()
  assert.deepEqual(legsComplete(matrixLegs(workflow, 'geometry'), projects.map(p => p.name)), [])
  const files = specFiles()
  assert.ok(files.length > 0)
  assert.deepEqual(unmatchedSpecs(files, projects), [], 'browser files no project lists')
  assert.deepEqual(emptyProjects(projects), [], 'projects listing no files')
})

test('unit runs every Vitest project in full', () => {
  const projects = vitestProjects(readFileSync(join(port, 'vite.config.ts'), 'utf8'))
  assert.deepEqual(legsComplete(matrixLegs(workflow, 'unit'), projects), [])
})

test('the unit and geometry commands pass the matrix project and split unchanged', () => {
  assert.deepEqual(commandsPassSplit(workflow), [])
})

// Break a fixed example so an unrelated edit to the real workflow cannot invalidate a replacement.
function fixtureWorkflow() {
  const legs = (project, kind, n) => Array.from({ length: n }, (_, i) =>
    '          - project: ' + project + '\n            ' + kind + ': ' + (i + 1) + '/' + n + '\n').join('')
  const job = (name, matrix, commands) =>
    '  ' + name + ':\n    strategy:\n      matrix:\n        include:\n' + matrix +
    '    steps:\n      - name: Test\n        run: |\n' + commands.map(line => '          ' + line + '\n').join('')
  return 'jobs:\n' +
    job('geometry', legs('raptor', 'part', 4) + legs('lw-phone', 'shard', 2) + legs('lw-desktop', 'shard', 2),
      [partCommand, shardCommand]) +
    job('unit', legs('raptor', 'shard', 6) + legs('leavewar', 'shard', 4), [unitCommand + unitReports])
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

test('missing, changed, extra and misplaced test commands are refused', () => {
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
