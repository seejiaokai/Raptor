// Proofs for the fresh Fable read of the eleventh fix, commit 26b47e45a3 (chat 421's brief, Order 6a.14). Made-up
// values only. Each test states the safe behaviour; controls say so in their names. Nothing here reaches any address
// but 127.0.0.1 (no test here opens a browser or a socket at all).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { scripts, timing } from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import { makePage } from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import { simulate } from './limits-standin.mjs'
import { rehearsal } from './limits-rehearsal.mjs'
import { gateRecord } from './limits-live-standin.mjs'
import { Refusal } from './limits-lib.mjs'

// FIX11F-1 (medium, result reported better than its evidence). round() in limits-tries.mjs prints the finished-round
// line "DONE OK A <n> results/" whenever a step after a good try fails (completedTry) - here the flow's switch-off
// after a good C3. The round has stopped after 4 of 13 tries, nothing is removed and the flow is still on.
const source = Object.fromEntries(['index.html', 'driver.mjs', 'tries.mjs', 'live.mjs', 'data.mjs', 'page.mjs', 'timing.mjs']
  .map(n => [n, readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/' + n, import.meta.url), 'utf8')]))
const manual = () => ({ by: 'Opus', date: '2026-12-15', who: 'owner', captureUnreadable: { by: 'Opus', date: '2026-12-15' },
  steps: ['Select the test entry and remove it.'] })
test('FIX11F-1 a round stopped by a failed switch-off after a good C3 does not print the finished-round line', async () => {
  const lines = []
  let good = false, world
  const join = rehearsal('setup', gateRecord('A', 'the documented interface'), manual())
  const bind = join.bind
  join.bind = async (w, ...args) => {
    await bind(w, ...args)
    world = w
    w.log = line => lines.push(line)
    const flow = w.flow
    w.flow = async id => {
      const f = await flow(id), off = f.service.switchOff
      f.service.switchOff = async () => {
        if (!good) return off()
        throw new Refusal('HIS_CLICK', 'C')
      }
      return f
    }
    const C3 = w.scripts.C3
    w.scripts = { ...w.scripts, async C3(x, active) { const r = await C3(x, active); good = true; return r } }
  }
  await simulate({ source, scripts, makePage, join }).catch(() => {})
  assert.ok(good, 'control: C3 itself finished')
  const at = lines.findIndex(line => /switch-off still required/i.test(line))
  assert.ok(at > 0, 'control: the switch-off failure has its own line: ' + lines.slice(-3).join(' | '))
  assert.match(lines[at], /^FAILED HIS_CLICK C 4 /, 'control: that line names the account and the count')
  assert.equal(world.store.get('driver').steps.includes('C3'), false, 'control: the round did not move past C3')
  assert.doesNotMatch(lines[at - 1], /^DONE OK /,
    'the line above it says the whole round finished, with a flow still on and 9 tries not run: ' + lines[at - 1])
})

// FIX11F-2 (medium, measurement). C1 in harness-src/tries.mjs puts both contenders' PC readings on the run's ONE
// ordered stream (timing.clock). Two sends of a race overlap by design: when the save dispatched first is answered
// last, its dispatch time is read second, counts as "running backwards", its gap becomes "unmeasured" with the
// source "inconsistent PC timestamps", and the break makes the whole try's duration unmeasured - although each
// contender's own readings are in order.
function race(firstAnsweredLast) {
  let clock = 1000, serial = 0, changes = 0
  const rows = new Map(), wait = ms => new Promise(done => setTimeout(done, ms))
  const tick = timing.clock()
  const x = { day: 'day', tick, capabilities: { conditional: false }, now: () => ++clock,
    create: (table, title) => ({ table, action: 'create', data: { title } }),
    async write(a, cmd) {
      if (cmd.action === 'create') {
        const row = { table: cmd.table, id: ++serial, data: cmd.data, version: 1 }
        rows.set(row.id, row)
        return { status: 'success', id: row.id, row: structuredClone(row) }
      }
      const sentAt = ++clock, first = changes++ % 2 === 0
      await wait(first === firstAnsweredLast ? 30 : 1)
      const row = { ...rows.get(cmd.id), data: cmd.data, version: rows.get(cmd.id).version + 1 }
      rows.set(row.id, row)
      return { status: 'success', id: row.id, row: structuredClone(row), sentAt }
    },
    fresh: (a, table, id) => structuredClone(rows.get(id)),
    read: (a, table, id) => ({ status: 'success', row: structuredClone(rows.get(id)) }),
    async race(order, read, save) {
      const before = await Promise.all(order.map(read))
      return Promise.all(order.map((a, i) => save(a, before[i])))
    } }
  return { x, tick, now: () => ++clock }
}
async function gaps(firstAnsweredLast) {
  const { x, tick, now } = race(firstAnsweredLast)
  const start = tick(now())
  const { observations: o } = await scripts.C1(x)
  const duration = timing.elapsed(start, tick(now()))
  const [baseline, compare] = ['baseline', 'compare'].map(method => o.trials.find(t => t.method === method))
  return { baseline, compare, duration }
}
const ordered = trial => trial.readings.every(x => x.checked <= x.sentAt)
test('FIX11F-2 control: C1 measures every baseline gap when the replies come back in dispatch order', async () => {
  const { baseline } = await gaps(false)
  assert.ok(baseline.gaps.length === 4 && baseline.gaps.every(Number.isFinite), JSON.stringify(baseline.gaps))
})
test('FIX11F-2 C1 still measures both gaps when the two sends overlap', async () => {
  const late = await gaps(true), early = await gaps(false)
  assert.ok(ordered(late.baseline) && ordered(early.compare), 'control: each contender\'s own readings are in order')
  // Baseline: the save dispatched first is answered last.
  assert.deepEqual(late.baseline.gapSources, Array(4).fill('dispatch'), 'a consistent overlapping race was called inconsistent')
  assert.ok(late.baseline.gaps.every(Number.isFinite), 'a gap was lost: ' + JSON.stringify(late.baseline.gaps))
  // Compare: one contender dispatches before the other's second read ends, even with replies in dispatch order.
  assert.deepEqual(early.compare.gapSources, Array(4).fill('dispatch'), 'compare: a consistent race was called inconsistent')
  assert.ok(Number.isFinite(early.duration), 'the whole try\'s duration was lost: ' + early.duration)
})
