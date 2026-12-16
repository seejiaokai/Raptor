// Tests for e2e-parts.mjs, the browser parts split by time ([CI-SPEED], his D3900, 11 Dec 26). Run:
//   node --test raptor-port/scripts/ci/e2e-parts.test.mjs      (deploy.yml's build job runs it on every code change)
import { test } from 'node:test'
import assert from 'node:assert/strict'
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
  const re = new RegExp(`- project: ${project}\\r?\\n\\s+part: (\\d+)/(\\d+)\\r?\\n`, 'g')
  return [...yml.matchAll(re)].map((m) => [Number(m[1]), Number(m[2])])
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
export function matrixLegs(yml, job) {
  const lines = yml.split(/\r?\n/).map(line => line.replace(/(^|\s)#.*/, '').trimEnd()).filter(Boolean)
  function block(rows, key) {
    const start = rows.indexOf(key)
    if (start < 0 || rows.lastIndexOf(key) !== start) throw new Error(job + ' needs one ' + key.trim() + ' block')
    const body = rows.slice(start + 1)
    const indent = key.search(/\S/)
    const end = body.findIndex(line => line.search(/\S/) <= indent)
    return end < 0 ? body : body.slice(0, end)
  }
  const strategy = block(block(lines, '  ' + job + ':'), '    strategy:')
  const matrix = block(strategy, '      matrix:')
  if (matrix[0] !== '        include:' || matrix.length < 2) throw new Error(job + ' matrix needs an include list')
  const legs = []
  for (const line of matrix.slice(1)) {
    const entry = /^          - project: +([\w.-]+)$/.exec(line)
    if (entry) {
      legs.push({ project: entry[1], kind: 'bare', k: 1, n: 1 })
      continue
    }
    const split = /^            (shard|part): +(\d+\/\d+)$/.exec(line)
    const leg = legs.at(-1)
    if (!split || leg?.kind !== 'bare') throw new Error(job + ' has an unsupported matrix entry: ' + line.trim())
    const [k, n] = parsePart(split[2])
    Object.assign(leg, { kind: split[1], k, n })
  }
  return legs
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

/* Read the two literal lists without loading TypeScript. Keep quoted strings,
   templates and regexes intact so their brackets, commas and slashes are data.
   Drop comments as tokens too: a comment can itself quote a whole project. */
function configTokens(ts) {
  const token = /\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\[\r\n])+\/[a-z]*|\w+|\S/g
  return (ts.match(token) ?? []).filter(t => !t.startsWith('//') && !t.startsWith('/*'))
}

// Split only at this level. A nested use.name or use.testMatch cannot stand in for a project's own.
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

function property(items, key) {
  const found = items.filter(item => item[0] === key && item[1] === ':')
  if (found.length !== 1) throw new Error('expected exactly one ' + key + ' in test projects')
  return found[0].slice(2)
}

function projectList(ts, vitest) {
  const tokens = configTokens(ts)
  const key = vitest ? 'test' : 'projects'
  const at = tokens.findIndex((t, i) => t === key && tokens[i + 1] === ':')
  if (at < 0) throw new Error('missing ' + key + ' in test config')
  const list = vitest
    ? entries(property(entries(tokens, '{', at + 2), 'projects'), '[')
    : entries(tokens, '[', at + 2)
  if (!list.length) throw new Error('no test projects found')
  return list.map(item => entries(item, '{'))
}

function projectName(fields) {
  const value = property(fields, 'name')
  if (value.length !== 1 || !/^(['"])[^'"\\]+\1$/.test(value[0])) throw new Error('expected a literal project name')
  return value[0].slice(1, -1)
}

export function playwrightProjects(ts) {
  return projectList(ts, false).map(fields => {
    const name = projectName(fields)
    const value = property(fields, 'testMatch')
    const match = value.length === 1 && /^\/(.+)\/([a-z]*)$/.exec(value[0])
    if (!match) throw new Error(name + ' needs a regex literal testMatch')
    return { name, testMatch: new RegExp(match[1], match[2]) }
  })
}

export function vitestProjects(ts) {
  return projectList(ts, true).map(fields => projectName(entries(property(fields, 'test'), '{')))
}

const e2e = fileURLToPath(new URL('../../e2e/', import.meta.url))
function specFiles() {
  return readdirSync(e2e, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.spec.ts'))
    .map(entry => join(entry.parentPath, entry.name))
}

function matches(file, { testMatch }) {
  testMatch.lastIndex = 0
  return testMatch.test(resolve(file).replaceAll('\\', '/'))
}

export function unmatchedSpecs(files, projects) {
  return files.filter(file => !projects.some(project => matches(file, project)))
}

export function unmatchedProjects(files, projects) {
  return projects.filter(project => !files.some(file => matches(file, project))).map(p => p.name)
}

test('matrixLegs reads one job and refuses unsupported matrices', () => {
  const header = '  check:\n    strategy:\n      matrix:\n'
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
    include + leg + shard + '            part: 1/2\n',
    include + leg + shard + shard,
    header + '        project: [a, b]\n        include:\n' + leg,
    include + leg + '        os: [linux]\n',
  ]) assert.throws(() => matrixLegs(bad, 'check'), /matrix|include/, bad)
})

test('playwrightProjects requires one name and a regex literal per project', () => {
  const good = "{ name: 'a', testMatch: /e2e\\/x[0-9]/i, use: { name: 'nested' } }"
  const start = 'projects: [ // ] / " name: ignored\n' + good + ', '
  assert.deepEqual(playwrightProjects(start + ']'), [{ name: 'a', testMatch: /e2e\/x[0-9]/i }])
  for (const bad of [
    "{ name: 'b' }", "{ name: 'b', testMatch: '**/*.spec.ts' }",
    "{ name: 'b', testMatch: [/b/] }", "{ name: 'b', use: { testMatch: /b/ } }",
    "{ name: 'b', name: 'c', testMatch: /c/ }", "{ name: variable, testMatch: /b/ }",
    "{ testMatch: /b/ }", "{ name: 'b', testMatch: /b/ || fallback }",
  ]) assert.throws(() => playwrightProjects(start + bad + ']'), /name|testMatch/, bad)
})

test('vitestProjects reads only test.projects and refuses an empty list', () => {
  const prefix = "plugins: [{ name: 'other' }], test: { projects: ["
  assert.deepEqual(vitestProjects(prefix + "{ test: { name: 'unit' } }] }"), ['unit'])
  assert.throws(() => vitestProjects(prefix + '] }'), /projects/)
  assert.throws(() => vitestProjects("name: 'other'"), /test/)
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

const workflow = readFileSync(new URL('../../../.github/workflows/deploy.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const browserProjects = () => playwrightProjects(readFileSync(new URL('../../playwright.config.ts', import.meta.url), 'utf8'))
const unitProjects = () => vitestProjects(readFileSync(new URL('../../vite.config.ts', import.meta.url), 'utf8'))
function problems(yml, job) {
  const projects = job === 'geometry' ? browserProjects().map(p => p.name) : unitProjects()
  return legsComplete(matrixLegs(yml, job), projects)
}

test('geometry runs every Playwright project in full', () => {
  assert.deepEqual(problems(workflow, 'geometry'), [])
})

test('unit runs every Vitest project in full', () => {
  assert.deepEqual(problems(workflow, 'unit'), [])
})

test('real workflow edits expose lost shares, missing projects and unknown projects', () => {
  function check(job, edited, ...expected) {
    assert.ok(edited !== workflow, 'workflow edit had no effect for ' + expected.join(', '))
    const errors = problems(edited, job)
    assert.deepEqual(errors.map(error => error.split(':')[0]), expected, errors.join('\n'))
  }
  const phone = '          - project: lw-phone\n            shard: 2/2\n'
  check('geometry', workflow.replace(phone, ''), 'lw-phone')
  check('geometry', workflow.replace(/^          - project: lw-(?:phone|desktop)\n            shard: [12]\/2\n/gm, ''),
    'lw-phone', 'lw-desktop')
  check('geometry', workflow.replace(phone, phone + '          - project: lw-tablet\n'), 'lw-tablet')

  const share = /^          - project: raptor\n            shard: \d+\/\d+\n/m
  check('unit', workflow.replace(share, ''), 'raptor')
  // If the unit check itself lands in share 7, it cannot report its own absence.
  const nine = [1, 2, 3, 4, 5, 6, 8, 9].map(k => '          - project: raptor\n            shard: ' + k + '/9\n').join('')
  const edited = workflow.replace(/(?:^          - project: raptor\n            shard: \d+\/\d+\n)+/m, nine)
  assert.deepEqual(matrixLegs(edited, 'unit').filter(l => l.project === 'raptor').map(l => [l.k, l.n]),
    [[1, 9], [2, 9], [3, 9], [4, 9], [5, 9], [6, 9], [8, 9], [9, 9]])
  check('unit', edited, 'raptor')
})

test('every browser spec matches a Playwright project', () => {
  const files = specFiles()
  assert.ok(files.length > 0)
  assert.deepEqual(unmatchedSpecs(files, browserProjects()), [])
})

test('every Playwright project matches a real spec', () => {
  assert.deepEqual(unmatchedProjects(specFiles(), browserProjects()), [])
})

test('an unlisted spec and an empty project are reported', () => {
  const file = join(e2e, 'zz-unlisted-442.spec.ts')
  assert.deepEqual(unmatchedSpecs([file], browserProjects()), [file])
  const projects = [{ name: 'nested', testMatch: /\/e2e\/sub\/a\.spec\.ts$/g }, { name: 'empty', testMatch: /never$/ }]
  const nested = join(e2e, 'sub', 'a.spec.ts')
  assert.deepEqual(unmatchedSpecs([nested, nested], projects), [])
  assert.deepEqual(unmatchedProjects([nested], projects), ['empty'])
})
