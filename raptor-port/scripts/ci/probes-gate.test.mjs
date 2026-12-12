/* The probes gate's own tests ([CHECKS-ON-GITHUB] stage 2, his D3500): the verdict reads both tallies, never trusting an
   exit code alone (the speed check exited 0 whatever failed until 12 Dec 26), and a port already answering is refused.
   Run: node --test scripts/ci/probes-gate.test.mjs (no browser, no server — seconds). */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { verdict, portAnswers } from './probes-gate.mjs'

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
