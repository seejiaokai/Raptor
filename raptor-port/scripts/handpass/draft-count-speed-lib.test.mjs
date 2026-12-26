import test from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import * as harness from './draft-count-speed.mjs'
import { install } from './draft-count-speed.mjs'
import { BUSY, measureSizes, recipe, versionTools, applyChanges, retained, bytes, stats, comparison, summarize, priorDay } from './draft-count-speed-lib.mjs'

const { slice, changes } = versionTools()
const day = {
  notes: [{ t: 'Check weather' }], allhands: [{ who: 'allavail' }],
  waves: [{ rid: 'w', formations: [{ rid: 'f', to: '09:00', aircraft: [{ p: 'bane' }] }] }],
  sims: { amt: [], oft: [] }, dutywaves: [], ground: [{ rid: 'a', rmks: 'Room 1' }, { rid: 'b' }],
  simnotes: 'OFT', prognotes: 'Brief', dutynotes: 'Early', grndnotes: 'Room', npub: ['pn'],
  oild: { off: true },
}
test('S1 keeps exactly the canonical day fields, OIL decisions and hidden warnings', () => {
  const row = {
    d: { ...day, dt: 'Sep 14', today: true, dow: 'Monday', wc: '', secOrder: [], gman: true,
      oilev: {}, title: 'Stand down', calendarNotes: ['Test'] },
    wo: ['hidden'], sg: {}, cv: 'AL1', dr: [], cd: 'A', cr: 'B', c: {}, p: {}, ad: {}, ok: 1, sb: {},
  }
  assert.deepEqual(slice('day', row), { d: day, wo: ['hidden'] })
  assert.deepEqual(slice('day', { d: day }), { d: day })
})

const input = { iid: 'i', date: 'Sep 14', yr: 2026, type: 'Meeting', people: [{ p: 'bane' }] }
const cases = [
  ['time', { d: day }, r => { r.d.waves[0].formations[0].to = '09:05' }],
  ['seat', { d: day }, r => { r.d.waves[0].formations[0].aircraft[0].p = 'pump' }],
  ['remark', { d: day }, r => { r.d.ground[0].rmks = 'Room 2' }],
  ['move input', input, r => { r.date = 'Sep 15' }],
  ['person on shared input', { ...input, endDate: 'Sep 18', people: [{ p: 'bane' }, { p: 'pump' }] },
    r => { r.people[1].p = 'stiff' }],
  ['insert row', { d: day }, r => { r.d.ground.unshift({ rid: 'z', rmks: 'New' }) }],
  ['remove row', { d: day }, r => { r.d.ground.shift() }],
  ['printed marks', { q: 'A', san: [] }, r => { r.q = 'B' }],
  ['issue', { issue: 0, named: { bane: true } }, r => { r.issue++ }],
  ['optional fields', { a: null, b: true }, r => { delete r.a; r.b = null; r.c = false }],
]
for (const [kind, before, edit] of cases) test('S2 round trip through JSON — ' + kind, () => {
  const after = structuredClone(before)
  edit(after)
  for (const [a, b] of [[before, after], [after, before], [null, after], [after, null]]) {
    const delta = JSON.parse(JSON.stringify(changes(a, b)))
    assert.deepEqual(applyChanges(a, delta), b)
    if (kind !== 'optional fields') assert.equal(delta.length, 1)
  }
  assert.deepEqual(changes(before, structuredClone(before)), [])
})
test('bytes count UTF-8 and the weekly rate is shared by the three schedulers', () => {
  assert.equal(bytes('é'), 4)
  // 1500 scheduler saves, 200 member saves and 15 issues every week.
  const sizes = retained({ day: 10, input: 4, issue: 5, person: 2 })
  assert.deepEqual(sizes, {
    week: 15875, fiveWeeks: 79497, peopleOnce: 122, withTwoBack: 47747, loadedOnly: 15997,
    peakSecond: 76, stressSecond: 152, sixMonthsAhead: 400, includingAdvance: 79897,
  })
})
test('the opening index includes other writers at the shared daily rate', () => {
  const people = Object.fromEntries(['stiff', 'bane', 'pump', 'a', 'b'].map((id, i) => [id, { quals: { sched: i < 3 } }]))
  const { latest, position } = priorDay(people)
  assert.equal(position, 340)
  assert.deepEqual(Object.values(latest).sort((a, b) => a - b), [298, 299, 300, 339, 340])
})
test('median and spread retain precision, including a miss smaller than display precision', () => {
  const s = stats([1, 3, 2, 15, 10, 9])
  assert.equal(s.median, 6)
  assert.equal(s.minMedian, 2)
  assert.equal(s.spread, 8)
  const c = comparison(10, 12, 13.00001)
  assert.equal(c.insideNoise, false)
  assert.equal(comparison(10, 12, 13).insideNoise, true)
})
test('both controls must agree on every save and open metric, even for a tiny miss', () => {
  const sample = time => Array.from({ length: 6 }, () => ({ time, read: 0, 'time.frames': [0, time] }))
  const data = { 'OFF-1': sample(19), 'OFF-2': sample(21), S1: sample(22), S2: sample(18) }
  const result = summarize(data)
  assert.deepEqual(result.unstable, [])
  assert.deepEqual(Object.keys(result.metrics), ['time', 'read'])
  assert.equal(result.metrics.time.median.S1.insideNoise, true)
  assert.equal(result.metrics.time.minMedian.S2.added, -2)
  data['OFF-2'] = sample(21.00001)
  assert.deepEqual(summarize(data).unstable, ['time'])
})
const people = Object.fromEntries(Array.from({ length: 61 }, (_, i) => ['p' + i, {
  seat: i % 2 ? 'FCP' : 'RCP', quals: { sched: i < 3 },
}]))
const world = recipe(people, { formations: [{ aircraft: [{}, {}, {}, {}] }] })
const dateOf = date => Date.parse(date + ' 2026 UTC') / 86400000
test('60 filed per week, ten spans, five shared and one crossing into next Monday', () => {
  for (let i = 0; i < 5; i++) {
    const monday = dateOf('Aug 31') + 7 * i
    const filed = world.inputs.filter(r => dateOf(r.date) >= monday && dateOf(r.date) < monday + 7)
    assert.equal(filed.length, 60)
    const spans = filed.filter(r => r.allday)
    assert.equal(spans.length, 10)
    assert.deepEqual(new Set(spans.map(r => r.type)), new Set(['LL', 'ATT C', 'OD']))
    assert.deepEqual(new Set(spans.map(r => dateOf(r.endDate) - dateOf(r.date) + 1)), new Set([2, 3, 4, 5]))
    const shared = filed.filter(r => r.people.length > 1)
    assert.equal(shared.length, 5)
    assert.ok(shared.some(r => r.endDate && r.type === 'OD'))
    for (const r of shared) {
      assert.ok(r.people.length >= 4 && r.people.length <= 12)
      assert.equal(new Set(r.people.map(x => x.p)).size, r.people.length)
    }
    assert.equal(spans.filter(r => dateOf(r.endDate) >= monday + 7).length, 1)
    assert.equal(world.inputs.filter(r => dateOf(r.date) < monday + 7 && dateOf(r.endDate || r.date) >= monday).length, i ? 61 : 60)
  }
})
test('weekday passenger list, programme group and demo stores survive in the day', () => {
  for (const d of world.days.slice(0, 5)) {
    assert.equal(d.allhands.filter(r => Array.isArray(r.who) && new Set(r.who).size === 12).length, 1)
    assert.equal([...d.sims.amt, ...d.sims.oft].filter(r => new Set(r.pax).size === 8 && !r.p && !r.w).length, 1)
    const jets = d.waves.flatMap(w => w.formations.flatMap(f => f.aircraft))
    assert.ok(jets.every(j => Object.keys(j.opts).length === 4 && j.rmks.length >= 9))
    for (const key of ['tk2', 'nav', 'bombs', 'tpod']) assert.ok(jets.some(j => j.opts[key]))
    assert.ok(jets.some(j => j.rmks.length >= 25))
  }
})
test('the low rate is sizes only, both peaks span two squadrons', () => {
  assert.deepEqual([BUSY.daySaves, BUSY.lowDaySaves, BUSY.peak, BUSY.stress], [300, 120, 10, 20])
  assert.equal(retained({ day: 10, input: 4, issue: 5, person: 2 }, BUSY.lowDaySaves).fiveWeeks, 34497)
})
test('only days hash the sorted digest, at their own index, in both shapes', () => {
  const calls = []
  const { version } = versionTools((d, di) => { calls.push([d, di]); return 'sorted' })
  for (const arm of ['S1', 'S2']) {
    const row = version(arm, { record: 'day/2026-09-14#1' }, null, { d: day })
    assert.match(row.dg, /^[0-9a-f]{8}$/)
    assert.equal(row.dg, versionTools(() => 'sorted').version(arm, { record: 'day/a#0' }, null, { d: {} }).dg)
    for (const kind of ['input', 'person']) {
      const meta = { record: kind + '/p1' }
      assert.notEqual(version(arm, meta, null, input).dg, version(arm, meta, null, { ...input, date: 'Sep 17' }).dg)
    }
  }
  assert.deepEqual(calls, [[day, 1], [day, 1]])
})
test('journal parsing is deducted per sample before medians, noise and the fixed ceilings are separate', () => {
  const rows = (...pairs) => pairs.map(([write, parse]) => ({ 'seat.write': write, 'seat.parse': parse, seat: write + 20 }))
  const data = {
    'OFF-1': rows([9, 0]), 'OFF-2': rows([11, 0]),
    S1: rows([14, 1], [20, 5], [21, 11]), S2: rows([26.001, 0]),
  }
  const metrics = summarize(data, 'pc').metrics
  const result = metrics['seat.write'].median.S1
  assert.equal(result.added, 3)
  assert.equal(result.asMeasured.added, 10)
  assert.equal(result.asMeasured.underCeiling, false)
  assert.equal(result.underCeiling, true)
  assert.equal(result.insideNoise, false)
  assert.equal(metrics.seat.median.S1.added, 3)
  assert.equal(metrics.seat.median.S1.asMeasured.added, 10)
  assert.equal(metrics['seat.write'].median.S2.underCeiling, false)
  assert.equal(summarize(data, 'phone').metrics['seat.write'].median.S1.asMeasured.underCeiling, true)
  assert.equal(summarize(data, 'phone').metrics['seat.write'].median.S2.underCeiling, false)
  assert.equal(comparison(9, 11, 14, 4).underCeiling, true)
  assert.equal(comparison(9, 11, 14.000001, 4).underCeiling, false)
})

const journal = 'raptor:__txn'
const group = [{ collection: 'inputs', id: 'i', value: JSON.stringify({ ...input, date: 'Sep 15' }) }]
function fixture(arm) {
  const log = []
  class Storage extends Map {
    setItem(k, v) {
      if (k === this.fail) throw Error('apply failed')
      log.push([k, v])
      this.set(k, v)
    }
    getItem(k) { return this.get(k) ?? null }
    removeItem(k) { log.push([k]); this.delete(k) }
  }
  const storage = new Storage()
  const window = { DAYS: [day], INPUTS: [input], PEOPLE: people }
  const context = { Storage, localStorage: storage, sessionStorage: new Storage(), window, performance, structuredClone, tools: versionTools(() => 'sorted') }
  runInNewContext('(' + install + ')(tools)', context)
  const dc = window.dc
  dc.start(arm, '2026-09-14', 'reader', priorDay(people))
  log.length = 0
  return { storage, dc, log }
}
for (const arm of ['S1', 'S2']) {
  test(arm + ' includes all extras in the journal, applied only after the app, before removal', () => {
    const { storage, log } = fixture(arm)
    storage.setItem(journal, JSON.stringify(group))
    const entries = JSON.parse(storage.getItem(journal))
    assert.equal(entries.length, 4)
    assert.deepEqual(entries[0], group[0])
    assert.deepEqual(log.map(([k]) => k), [journal])
    storage.setItem('raptor:inputs/i', group[0].value)
    storage.removeItem(journal)
    assert.deepEqual(log.slice(1), [...entries.map(e => ['raptor:' + e.collection + '/' + e.id, e.value]), [journal]])
  })
  test(arm + ' failed application advances neither counter, index nor previous value', () => {
    const { storage, dc } = fixture(arm)
    const original = [...storage]
    storage.setItem(journal, JSON.stringify(group))
    storage.fail = 'raptor:inputs/i'
    assert.throws(() => storage.setItem(storage.fail, group[0].value), /apply failed/)
    assert.deepEqual([...storage].filter(([k]) => k !== journal), original)
    storage.fail = null
    storage.setItem(journal, JSON.stringify(group))
    const retry = JSON.parse(storage.getItem(journal)).slice(1).map(r => JSON.parse(r.value)).find(r => r.record)
    assert.equal(retry.pos, 341)
    if (arm === 'S2') assert.deepEqual(retry.changes, [{ addr: ['date'], from: 'Sep 14', to: 'Sep 15' }])
    assert.equal(dc.writes.length, 0)
  })
  test(arm + ' opening fetches and parses the previous working day, stops at the bookmark', () => {
    const { dc } = fixture(arm)
    assert.equal(dc.bookmark, 0)
    const rows = dc.read(dc.bookmark, dc.pid)
    assert.equal(rows.length, 340)
    assert.equal(rows.filter(r => r.record.startsWith('day/')).length, 300)
    assert.equal(rows.filter(r => r.record.startsWith('input/')).length, 40)
    assert.equal(dc.read(339, dc.pid).length, 1)
    assert.equal(dc.read(340, dc.pid).length, 0)
    assert.ok(rows.every(r => arm === 'S1' ? r.body : r.changes.length))
  })
}
test('an S1 edit holds at least a weekday day, even when Sunday is last', () => {
  const sizes = measureSizes({ ...world, week: '2026-09-14', people, issues: [],
    inputs: world.inputs.map((r, i) => ({ ...r, iid: 'i' + i })) }, world.pilots, () => 'sorted')
  const smallest = Math.min(...world.days.slice(0, 5).map(d => bytes({ d })))
  for (const kind of ['time', 'seat', 'remark', 'amended', 'plan']) {
    assert.ok(sizes.S1.edits[kind] >= smallest, kind + ' is smaller than a weekday')
  }
})
test('each edit has its own weekday median, including the middle pair and Tuesday alone', () => {
  const sizes = lengths => measureSizes({
    week: '2026-09-14', people, inputs: [], issues: [],
    days: lengths.map(n => ({ ...day, notes: [{ t: 'x'.repeat(n) }] })),
  }, ['pump'], () => 'sorted').S1.edits
  const base = sizes([0, 0, 0, 0, 0, 0, 0])
  const actual = sizes([80, 500, 40, 60, 20, 0, 0])
  assert.deepEqual(Object.fromEntries(Object.keys(base).map(k => [k, actual[k] - base[k]])),
    { time: 50, seat: 60, remark: 60, amended: 500, plan: 60, person: 0 })
})
test('kept weeks survive a new preview port, never a different recipe, harness, build or damaged file', async t => {
  const folder = mkdtempSync(join(tmpdir(), 'dc-week-'))
  const file = join(folder, 'week.json')
  t.after(() => {
    try { unlinkSync(file) } catch (e) { if (e.code !== 'ENOENT') throw e }
    rmdirSync(folder)
  })
  const key = { recipeHash: 'recipe', harnessVersion: 'version', mainScript: 'index-A.js' }
  let builds = 0
  const build = async () => ({ snapshot: { n: ++builds }, pilots: ['p'],
    storageState: { origins: [{ origin: 'http://localhost:4601', localStorage: [{ name: 'day', value: 'saved' }] }] } })
  const get = (origin = 'http://localhost:4601') => harness.keptWorld(file, key, origin, build)
  const first = await get()
  assert.equal(first.snapshot.n, 1)
  const saved = JSON.parse(readFileSync(file, 'utf8'))
  for (const k of Object.keys(key)) assert.equal(saved[k], key[k])
  const next = await get('http://localhost:4602')
  assert.equal(builds, 1)
  assert.deepEqual(next.storageState.origins, [{ ...first.storageState.origins[0], origin: 'http://localhost:4602' }])
  for (const k of Object.keys(key)) {
    key[k] += '2'
    const n = builds
    assert.equal((await get()).snapshot.n, n + 1)
    assert.equal((await get()).snapshot.n, n + 1)
  }
  writeFileSync(file, '{')
  assert.equal((await get()).snapshot.n, 5)
  const changed = JSON.parse(readFileSync(file, 'utf8'))
  changed.world.snapshot.n = 0
  writeFileSync(file, JSON.stringify(changed))
  assert.equal((await get()).snapshot.n, 6)
})
test('one setting is required and only a positive finite duration overrides its rounds budget', () => {
  for (const DC_SETTING of [undefined, '', 'both', 'mobile']) {
    assert.throws(() => harness.runOptions({ DC_SETTING }), /DC_SETTING/)
  }
  assert.equal(harness.runOptions({ DC_SETTING: 'pc' }).seconds, 60)
  assert.equal(harness.runOptions({ DC_SETTING: 'phone' }).seconds, 120)
  assert.equal(harness.runOptions({ DC_SETTING: 'phone', DC_SECONDS: '0.2' }).seconds, 0.2)
  for (const DC_SECONDS of ['', '0', '-2', 'Infinity', 'bad']) {
    assert.throws(() => harness.runOptions({ DC_SETTING: 'pc', DC_SECONDS }), /DC_SECONDS/)
  }
})
test('even stable controls get two full trials, balanced and sequential after warm-up', async () => {
  let active = false, calls = 0
  const result = await harness.compareRounds(harness.runOptions({ DC_SETTING: 'pc' }), async () => {
    assert.equal(active, false)
    active = true
    await Promise.resolve()
    active = false
    return { open: ++calls <= 4 ? 99 : 1 }
  }, async () => assert.equal(active, false))
  assert.equal(calls, 28)
  assert.equal(result.rounds, 6)
  assert.deepEqual(result.unstable, [])
  for (const arm of Object.values(result.metrics.open.arms)) assert.deepEqual(arm.trials, [1, 1])
})
test('a limit midway through an arm drops that entire comparison, keeping the last complete rounds', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 })
  let calls = 0
  const result = await harness.compareRounds(harness.runOptions({ DC_SETTING: 'phone', DC_SECONDS: '1' }), async () => {
    calls++
    if (calls === 12) t.mock.timers.tick(1001)
    return { open: calls > 8 ? 999 : 20 }
  }, async () => {})
  assert.equal(calls, 12)
  assert.equal(result.rounds, 1)
  assert.equal(result.coldOnly, false)
  for (const rows of Object.values(result.samples)) assert.deepEqual(rows, [{ open: 20 }])
})
test('sizing shows both rates and a multi-person change, plan switch and advance filing', () => {
  const snapshot = { ...world, week: '2026-09-14', people, oilFullMin: 360,
    inputs: world.inputs.map((r, i) => ({ ...r, iid: 'i' + i })), issues: [{ day: 1, issue: 0, named: { p0: true } }] }
  const sizes = measureSizes(snapshot, world.pilots, () => 'sorted')
  assert.equal(sizes.issuesPerWeek, 15)
  for (const arm of ['S1', 'S2']) {
    const { atMedian, low, perVersion, edits } = sizes[arm]
    assert.equal(atMedian.fiveWeeks - low.atMedian.fiveWeeks, 4500 * perVersion.day.median)
    assert.ok(edits.shared > 0 && edits.plan > 0 && edits.amended > 0 && edits.publish > 0)
    assert.ok(atMedian.sixMonthsAhead > 0)
    assert.equal(atMedian.sixMonthsAhead, BUSY.advance * perVersion.filing.median)
    if (arm === 'S2') assert.ok(perVersion.filing.median > perVersion.input.median)
  }
})
test('a publish versions the issue and its printed roster in place of unchanged day content', () => {
  const { storage } = fixture('S1')
  const issuance = { collection: 'weeks', id: '14-09-2026:is:2026-09-14#1~0',
    value: JSON.stringify({ snap: { pa: { a: { archived: false }, b: {} } } }) }
  storage.setItem(journal, JSON.stringify([issuance, { collection: 'weeks', id: '14-09-2026#0', value: JSON.stringify({ d: day, cv: 'x' }) }]))
  const versions = JSON.parse(storage.getItem(journal)).slice(2).map(r => JSON.parse(r.value)).filter(r => r.record)
  assert.deepEqual(versions.map(r => [r.record, r.body]), [['issue/2026-09-14#0', { issue: 1, named: { a: true, b: false } }]])
})
test('S2 round trip for the whole plan and amended Tuesday', () => {
  for (const i of [1, 3]) {
    const old = slice('day', { d: structuredClone(world.days[i]) })
    for (const k of ['waves', 'allhands', 'dutywaves']) old.d[k].forEach((r, j) => { r.rid = k + j })
    const next = structuredClone(old)
    if (i === 1) next.d.waves[0].formations[0].to = '09:35'
    else for (const k of ['waves', 'allhands', 'dutywaves']) next.d[k].reverse()
    for (const [a, b] of [[old, next], [next, old]]) {
      const encoded = JSON.parse(JSON.stringify(changes(a, b)))
      assert.deepEqual(applyChanges(a, encoded), b)
    }
  }
})
