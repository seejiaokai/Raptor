/* The probes gate's own tests ([CHECKS-ON-GITHUB] stage 2, his D3500): the verdict reads both tallies, never trusting an
   exit code alone (the speed check exited 0 whatever failed until 12 Dec 26), and a port already answering is refused.
   Run: node --test scripts/ci/probes-gate.test.mjs (no browser, no server — seconds). */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { verdict, portAnswers } from './probes-gate.mjs'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { ceilingHolds, scrollHeld } = createRequire(import.meta.url)('../../probes/perf-verdicts.cjs')

const PROBES_OK = '===== aar-async =====\n...\nall 6 adapted probes passed\n'
const PERF_OK = ' ok   perf · the week stays under its recorded DOM ceiling (5450)\n\n4 passed · 0 failed\nperf-port done\n'
const run = (out, code = 0) => ({ out, code })

test('both green: passed', () => {
  const v = verdict({ probes: [run(PROBES_OK)], perf: run(PERF_OK) })
  assert.equal(v.ok, true, v.why.join('; '))
})

test('probes repeated: every run must pass', () => {
  const v = verdict({ probes: [run(PROBES_OK), run('2 adapted probe(s) failed\n', 1), run(PROBES_OK)], perf: run(PERF_OK) })
  assert.equal(v.ok, false)
  assert.match(v.why.join(' '), /adapted probes, run 2 of 3/)
})

test('a probes run that exits 0 without its tally is red', () => {
  const v = verdict({ probes: [run('===== aar-async =====\n')], perf: run(PERF_OK) })
  assert.equal(v.ok, false)
  assert.match(v.why.join(' '), /did not end "all 6 adapted probes passed"/)
})

test('the speed check exiting 0 with a failed check is red (its old fault)', () => {
  const v = verdict({ probes: [run(PROBES_OK)], perf: run('FAIL  perf · the board…\n\n3 passed · 1 failed\nperf-port done\n', 0) })
  assert.equal(v.ok, false)
  assert.match(v.why.join(' '), /speed check/)
})

test('the speed check running fewer than its four checks is red', () => {
  const v = verdict({ probes: [run(PROBES_OK)], perf: run('\n3 passed · 0 failed\nperf-port done\n', 0) })
  assert.equal(v.ok, false)
})

test('a red exit is red whatever the tally says', () => {
  assert.equal(verdict({ probes: [run(PROBES_OK, 1)], perf: run(PERF_OK) }).ok, false)
  assert.equal(verdict({ probes: [run(PROBES_OK)], perf: run(PERF_OK, 1) }).ok, false)
})

test('a run that never started is red', () => {
  assert.equal(verdict({ probes: [], perf: run(PERF_OK) }).ok, false)
  assert.equal(verdict({ probes: [run(PROBES_OK)], perf: null }).ok, false)
})

test('a server that died part-way is red', () => {
  const v = verdict({ probes: [run(PROBES_OK)], perf: run(PERF_OK), serverDied: 'it exited 1' })
  assert.equal(v.ok, false)
  assert.match(v.why.join(' '), /server stopped/)
})

test('a port already answering is seen (the gate refuses it)', async () => {
  const s = createServer((_, res) => res.end('busy'))
  await new Promise((r) => s.listen(0, '127.0.0.1', r))
  const { port } = s.address()
  try {
    assert.equal(await portAnswers(port), true)
  } finally { await new Promise((r) => s.close(r)) }
  assert.equal(await portAnswers(port), false)
})

// ---------- fix round 2 of the code read of 12 Dec 26 ----------

// Astra 9: a passing tally followed by a failing one, with exit 0, was read as passed (the first match won)
test('a pass then a fail in one output is red: the LAST verdict counts, and two verdicts contradict', () => {
  const probes = verdict({ probes: [run(PROBES_OK + '\n2 adapted probe(s) failed\n')], perf: run(PERF_OK) })
  assert.equal(probes.ok, false, 'probes')
  const perf = verdict({ probes: [run(PROBES_OK)], perf: run(PERF_OK + '\n3 passed · 1 failed\n') })
  assert.equal(perf.ok, false, 'perf')
  const twice = verdict({ probes: [run(PROBES_OK)], perf: run(PERF_OK + '\n4 passed · 0 failed\n') })
  assert.equal(twice.ok, false, 'two tallies in one speed check')
})

// the fresh Opus read's tidiness note: output joined chunk by chunk can split a "·" between two chunks
test('the gate reads its children as text, so a "·" split across two chunks survives', () => {
  const src = readFileSync(new URL('./probes-gate.mjs', import.meta.url), 'utf8')
  assert.match(src, /p\.stdout\.setEncoding\('utf8'\)/)
})

// Astra 7: the speed check took a missing board as -1 nodes (under any ceiling) and passed its scroll check when the
// week never left Monday (0 -> 0 "held")
test('the speed check: a surface not found is no pass under its ceiling', () => {
  assert.equal(ceilingHolds(1082, 1150), 'yes')
  assert.notEqual(ceilingHolds(-1, 1150), 'yes')
  assert.notEqual(ceilingHolds(0, 1150), 'yes')
  assert.notEqual(ceilingHolds(1151, 1150), 'yes')
})

test('the speed check itself judges its ceilings and its scroll by those two', () => {
  const src = readFileSync(new URL('../../probes/perf-port.cjs', import.meta.url), 'utf8')
  assert.match(src, /require\('\.\/perf-verdicts\.cjs'\)/)
  assert.match(src, /ceilingHolds\(s\.port\.nodes, cap\)/)
  assert.match(src, /scrollHeld\(r\.before, r\.after\)/)
})

test('the speed check: the scroll is held only if the week first moved away from Monday', () => {
  assert.equal(scrollHeld(400, 400), 'held')
  assert.notEqual(scrollHeld(0, 0), 'held')
  assert.notEqual(scrollHeld(400, 0), 'held')
})
