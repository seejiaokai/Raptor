// Tests for e2e-parts.mjs, the browser parts split by time ([CI-SPEED], his D3900, 11 Dec 26). Run:
//   node --test raptor-port/scripts/ci/e2e-parts.test.mjs      (deploy.yml's build job runs it on every code change)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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
