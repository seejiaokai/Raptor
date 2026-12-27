// [PC-PLACES] step 2 (D3994, D4000). Exercise real command boundaries without
// counting the fixtures on the PC or needing a running browser or an install.
import { afterEach, beforeEach, expect, it } from 'vitest'
import { execFile, spawnSync } from 'node:child_process'
import { promisify } from 'node:util'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const gate = resolve('scripts/gatelock.mjs')
const record = resolve('scripts/pc-record.mjs')
let dir: string, root: string, env: NodeJS.ProcessEnv
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'pc-record-'))
  root = join(dir, 'record')
  env = { ...process.env, RAPTOR_GATE_LOCK: join(dir, 'lock'), RAPTOR_PC_RECORD: root,
    NODE_OPTIONS: '--import=' + new URL('../../scripts/pc-test-cpu.mjs', import.meta.url).href,
    CLAUDE_CODE_HOST_SESSION_ID: 'one', HP_SHOTS: dir }
  for (const key of ['CI', 'WALK_PORT', 'HP_URL', 'WALK_LATE_MS', 'RAPTOR_GATE_HOLDER', 'RAPTOR_GATE_HISTORY']) delete env[key]
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))
function run(args: string[], extra = {}, cwd = process.cwd(), code = 0) {
  const r = spawnSync(process.execPath, args, { cwd, env: { ...env, ...extra }, encoding: 'utf8', timeout: 15000 })
  expect(r.status, r.stderr || r.stdout).toBe(code)
  return r.stdout.trim()
}
const status = () => JSON.parse(run([gate, 'status', '--json']))
const lines = (path: string) => readFileSync(path, 'utf8').trim().split('\n').map(l => JSON.parse(l))
const history = () => lines(join(root, 'light-history.jsonl'))
const js = (script: string) => ['--input-type=module', '-e', script]
const begin = js("import {startLight} from './scripts/pc-record.mjs'; console.log(startLight('build', " + process.pid + "))")
const end = (id: string) => js("import {endLight} from './scripts/pc-record.mjs'; endLight(" + JSON.stringify(id) + ")")

it('includes just the four walk imports after the unit checkout exclusion', () => {
  const unit = readFileSync('../.github/workflows/deploy.yml', 'utf8').split('\n  unit:')[1].split('      - uses: actions/setup-node')[0]
  const prefix = '/raptor-port/scripts/handpass/'
  expect(unit.split(/\r?\n/).map(line => line.trim()).filter(line => line.includes(prefix))).toEqual([
    '!' + prefix, ...['walk-late', 'lib', 'trk-lib', 'tf-walk-c-lib'].map(name => prefix + name + '.mjs'),
  ])
})

it('counts overlapping work under the lock as it was at the start, once only', () => {
  expect(run([gate, 'status'])).toMatch(/^free\r?\nplaces: 0 held, 12 free, 2 held back/)
  expect(status()).toMatchObject({ held: false, light: [], ports: [] })
  const first = run(begin)
  // Only an older branch can still take a lock over light work.
  run(js("import {tryTake} from './scripts/gatelock.mjs'; tryTake('test',undefined,null,'walk')"))
  const second = run(begin)
  expect(status()).toMatchObject({ held: true, kind: 'walk', light: [
    { kind: 'build', session: 'one', pid: process.pid }, { kind: 'build' },
  ] })
  expect(run([gate, 'status'])).toMatch(/light work now: 2 — build \(.+\).*build \(/)
  run([gate, 'release'])
  run(end(second))
  run(end(second))
  run(js("import {tryTake} from './scripts/gatelock.mjs'; tryTake('other',undefined,null,'heavy')"))
  run(end(first))
  run([gate, 'release'])
  expect(history()).toMatchObject([
    { kind: 'build', alsoLight: 1, lockHeld: true, lockKind: 'walk', ms: expect.any(Number),
      lockOwn: false, lockHeldEnd: false, lockKindEnd: null, alsoLightEnd: 1 },
    { alsoLight: 0, lockHeld: false, lockKind: null, lockOwn: false,
      lockHeldEnd: true, lockKindEnd: 'heavy', alsoLightEnd: 0 },
  ])
  expect(run([gate, 'status'])).toMatch(/^free\r?\nplaces: 0 held, 12 free, 2 held back/)
})

it('does not count installs from npm hooks that run after installation', () => {
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
  expect(scripts.preinstall).toBeUndefined()
  expect(scripts.postinstall).toBeUndefined()
  expect(readFileSync(record, 'utf8')).not.toMatch(/light-start|light-end/)
})

it('keeps working on CI, with broken storage and with the default record', () => {
  run(begin, { CI: 'true' })
  expect(existsSync(root)).toBe(false)
  writeFileSync(root, 'blocked')
  run(begin)
  run(end('broken'))
  expect(status().light).toEqual([])
  delete env.RAPTOR_PC_RECORD
  const id = run(begin)
  expect(readdirSync(join(dir, 'lock.record/light'))).toHaveLength(1)
  run(end(id))
  expect(status().light).toEqual([])
})

it('prunes old jobs by age alone without losing valid neighbours to bad JSON', () => {
  run(begin)
  const light = join(root, 'light')
  const ticket = status().light[0]
  writeFileSync(join(light, 'broken.json'), '{')
  function seed(id: string, pid: number | null, minutes: number) {
    writeFileSync(join(light, id + '.json'), JSON.stringify({ ...ticket, id, pid, started: Date.now() - minutes * 60000 }))
  }
  seed('dead', 999999999, 1)
  seed('lost', null, 16)
  seed('old', process.pid, 361)
  seed('slow', process.pid, 31)
  seed('no-pid', null, 14)
  seed('current', process.pid, 16)
  expect(status().light.map((x: {id: string}) => x.id).sort()).toEqual(['dead', 'no-pid', ticket.id].sort())
  expect(existsSync(join(light, 'dead.json'))).toBe(true)
  for (const id of ['current', 'slow', 'lost', 'old']) expect(existsSync(join(light, id + '.json'))).toBe(false)
})

it('registers one unit job at the root across both projects, using actual filename filters', () => {
  const kinds = run(js(`
    import setup from './scripts/pc-record.mjs'
    import {createPC} from './scripts/pc-places.mjs'
    import {WAIT} from './scripts/pc-door.mjs'
    // Its checks follow each other in one program: the three seconds left to small jobs between two are not its subject.
    WAIT.settle = 0
    const pc = createPC({sample:async()=>0, door:()=>({run:true, why:'windows'})})
    import assert from 'node:assert/strict'
    for (const [filenamePattern, hits] of [[undefined], [['one.test.ts']], [['folder']], [['a','b']],
      [['one'], 1], [['shared.test.ts'], 2], [['folder'], 3], [['none'], 0]]) {
      const vitest = {filenamePattern}
      if (hits != null) vitest.globTestSpecifications = async filters => {
        assert.deepEqual(filters, filenamePattern)
        return Array.from({length:hits}, (_, i) => ({moduleId: 'test' + i}))
      }
      const project = { isRootProject: () => true, vitest }
      const close = await setup(project, pc)
      await setup({...project, isRootProject: () => false})
      const held = pc.snapshot().held
      const state = (await import('./scripts/gatelock.mjs')).status()
      if (state) {
        assert.match(state.owner, new RegExp('holder-pid: ' + process.pid))
        assert.deepEqual(held, [])
        console.log((await import('./scripts/gatelock.mjs')).kindOf(state))
      } else {
        assert.deepEqual(held.map(t => t.pid), [process.pid])
        assert.equal(held[0].type, 'light')
        console.log(held[0].kind)
      }
      close()
      close()
    }
  `)).split(/\r?\n/)
  expect(kinds).toEqual(['unit suite', 'unit file', 'unit files', 'unit files',
    'unit file', 'unit files', 'unit files', 'unit files'])
  expect(status().light).toEqual([])
})

it('wires global setup and closes a build on error, normal completion or exit, once each', () => {
  run(js(`
    import {loadConfigFromFile} from 'vite'
    import assert from 'node:assert/strict'
    import {createPC} from './scripts/pc-places.mjs'
    const pc = createPC()
    const liveLight = () => pc.snapshot().light
    delete process.env.VITEST
    const {config} = await loadConfigFromFile({command:'build', mode:'production'}, undefined, undefined, 'silent', undefined, 'runner')
    assert.equal(config.test.globalSetup[0], './scripts/pc-record.mjs')
    const p = config.plugins.flat().find(p => p.name === 'pc-record')
    assert.equal(p.apply, 'build')
    process.env.VITEST = 'true'
    await p.buildStart()
    assert.equal(liveLight().length, 0)
    delete process.env.VITEST
    await p.buildStart()
    assert.equal(liveLight()[0].kind, 'build')
    await p.buildEnd(new Error())
    assert.equal(liveLight().length, 0)
    await p.closeBundle()
    await p.buildStart()
    await p.buildEnd()
    assert.equal(liveLight().length, 1)
    await p.closeBundle()
    assert.equal(liveLight().length, 0)
    await p.buildStart()
  `))
  expect(history().map(t => t.kind)).toEqual(['build', 'build', 'build'])
  expect(status().light).toEqual([])
})

it('records the holder for exec and distinguishes an unrelated job', () => {
  run([gate, 'exec', 'test', '--kind', 'gate', '--',
    `node -e "import('./scripts/pc-record.mjs').then(m=>m.endLight(m.startLight('build')))"`])
  mkdirSync(join(dir, 'lock')) // no hand take of the checks lock (piece 7, D4032); the owner file follows
  writeFileSync(join(dir, 'lock/owner.txt'), 'other\nholder-pid: 123\n')
  run(js("import {startLight,endLight} from './scripts/pc-record.mjs'; endLight(startLight('build'))"),
    { RAPTOR_GATE_HOLDER: '12' })
  expect(history()).toMatchObject([
    { lockHeld: true, lockKind: 'gate', lockOwn: true, lockHeldEnd: true, lockKindEnd: 'gate' },
    { lockHeld: true, lockOwn: false },
  ])
})

it('passes the holder to every run child without starting any real gates', () => {
  const output = run(js(`
    import cp from 'node:child_process'
    import {syncBuiltinESMExports} from 'node:module'
    import {PassThrough} from 'node:stream'
    import {resolve} from 'node:path'
    cp.spawn = (cmd, args, options) => {
      console.log('own=' + (options.env.RAPTOR_GATE_HOLDER === String(process.pid)))
      const child = new PassThrough()
      child.stdout = new PassThrough()
      child.stderr = new PassThrough()
      setImmediate(() => child.emit('close', 0))
      return child
    }
    syncBuiltinESMExports()
    process.argv = ['node', resolve('scripts/gatelock.mjs'), 'run', '--why', 'windows', '--logs', process.env.HP_SHOTS]
    await import('./scripts/gatelock.mjs')
  `))
  expect(output).toContain('own=true')
  expect(output).not.toContain('own=false')
})

it('still records work if the lock disappears during status', () => {
  run(js(`
    import fs from 'node:fs'
    import {syncBuiltinESMExports} from 'node:module'
    import {startLight,endLight} from './scripts/pc-record.mjs'
    const lock = process.env.RAPTOR_GATE_LOCK
    fs.mkdirSync(lock)
    const stat = fs.statSync
    fs.statSync = (p, ...args) => {
      if (p === lock) fs.rmdirSync(lock)
      return stat(p, ...args)
    }
    syncBuiltinESMExports()
    endLight(startLight('build'))
  `))
  expect(history()).toMatchObject([{ lockHeld: false, lockOwn: false, lockHeldEnd: false }])
})

it('publishes every complete ticket under concurrent writers and scanners', async () => {
  const light = join(root, 'light')
  mkdirSync(light, { recursive: true })
  const child = (source: string) => promisify(execFile)(process.execPath, js(source), { env, timeout: 15000 })
  // Widen the old empty reservation window so even a fast filesystem shows it.
  const writer = `
    import fs from 'node:fs'
    import {syncBuiltinESMExports} from 'node:module'
    import {startLight} from './scripts/pc-record.mjs'
    const write = fs.writeFileSync
    fs.writeFileSync = (file, ...args) => {
      write(file, ...args)
      if (file.endsWith('.json')) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30)
    }
    syncBuiltinESMExports()
    // Each booking is a command of its own in life: without a gap one writer in a loop keeps the others out past their 100 ms.
    // Asking git for the branch used to leave one by accident; the branch is now read from its files.
    // On a busy PC one can still be kept out that long, and is then not counted (startLight gives nothing back): it asks again, twenty
    // times at most, so a booking that never works still fails here.
    const rest = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
    for (let i = 0; i < 10; ++i) {
      let id
      for (let n = 0; n < 20 && !(id = startLight('build', ` + process.pid + `)); n++) rest(50)
      console.log(id)
      rest(60)
    }
  `
  const scanner = `
    import fs from 'node:fs'
    import {join} from 'node:path'
    import {liveLight} from './scripts/pc-record.mjs'
    const folder = join(process.env.RAPTOR_PC_RECORD, 'light')
    let incomplete = false, seen = 0
    while (!fs.existsSync(join(process.env.HP_SHOTS, 'stop'))) {
      seen = Math.max(seen, liveLight().length)
      for (const file of fs.readdirSync(folder)) {
        if (file.endsWith('.json') && !fs.readFileSync(join(folder, file), 'utf8')) incomplete = true
      }
    }
    console.log(JSON.stringify({incomplete, seen}))
  `
  const [reads, jobs] = await Promise.all([
    Promise.all([child(scanner), child(scanner)]),
    Promise.all([child(writer), child(writer), child(writer)])
      .finally(() => writeFileSync(join(dir, 'stop'), '')),
  ])
  for (const read of reads) {
    expect(JSON.parse(read.stdout).incomplete).toBe(false)
    expect(JSON.parse(read.stdout).seen).toBeGreaterThan(0)
  }
  const ids = jobs.flatMap(j => j.stdout.trim().split(/\s+/))
  expect(new Set(ids).size).toBe(30)
  expect(status().light.map((t: {id: string}) => t.id).sort()).toEqual(ids.sort())
  expect(status().light.map((t: {alsoLight: number}) => t.alsoLight).sort((a: number, b: number) => a-b))
    .toEqual(Array.from({ length: 30 }, (_, i) => i))
})

it('tries the next port after an error on a single candidate', () => {
  run(js(`
    import {givePort} from './scripts/pc-record.mjs'
    let first = true
    await givePort('test', () => { if (first) { first = false; throw Error('probe failed') } return false })
  `))
  expect(status().ports).toHaveLength(1)
})

it('recovers an abandoned removal claim but leaves a recent claim alone', () => {
  const port = run([gate, 'port'])
  const claim = join(root, 'ports', port + '.json.removing')
  writeFileSync(claim, '')
  const release = [gate, 'port', '--release', port, '--force']
  run(release, {}, undefined, 1)
  expect(existsSync(claim)).toBe(true)
  const old = new Date(Date.now() - 11000)
  utimesSync(claim, old, old)
  run(release)
  expect(existsSync(claim)).toBe(false)
  expect(status().ports).toEqual([])
})

it('lists port in usage and accepts the owner as a plain word', () => {
  run([gate, 'port', 'traffic'])
  expect(status().ports[0].who).toBe('traffic')
  expect(run([gate], {}, undefined, 2)).toContain('| port ')
})

it('requires the same picture destination for traffic as for the shared drivers', () => {
  delete env.HP_SHOTS
  run(js(`
    import assert from 'node:assert/strict'
    const {picDir} = await import('./scripts/handpass/tf-walk-c-lib.mjs')
    const expected = await import('./scripts/handpass/lib.mjs').catch(e => e.message)
    assert.match(expected, /HP_SHOTS is not set/)
    const {default: fs} = await import('node:fs')
    const {syncBuiltinESMExports} = await import('node:module')
    fs.mkdirSync = () => { throw Error('unexpected write inside project') }
    syncBuiltinESMExports()
    assert.throws(() => picDir('missing-folder'), {message:expected})
  `), { WALK_PORT: '4600' })
})

it('skips busy ports, reclaims expired ones and never gives out the same port twice', async () => {
  run(js(`
    import {givePort} from './scripts/pc-record.mjs'
    import assert from 'node:assert/strict'
    const busy = async p => p === 4600
    const tickets = await Promise.all([givePort('a', busy), givePort('b', busy)])
    assert.deepEqual(tickets.map(t => t.port).sort(), [4601, 4602])
    assert.equal(await givePort('full', async () => true), null)
  `))
  const ticket = status().ports[0]
  const file = join(root, 'ports', ticket.port + '.json')
  writeFileSync(file, JSON.stringify({ ...ticket, given: Date.now() - 12 * 3600000 - 1 }))
  expect(status().ports.map((t: {port:number}) => t.port)).toEqual([4602])
  expect(existsSync(file)).toBe(false)
  const take = () => promisify(execFile)(process.execPath, [gate, 'port', '--who', 'my walk'], { env })
  const nums = (await Promise.all([take(), take()])).map(r => Number(r.stdout.trim()))
  expect(new Set(nums).size).toBe(2)
  for (const n of nums) {
    expect(n).toBeGreaterThanOrEqual(4600)
    expect(n).toBeLessThanOrEqual(4649)
    expect(n).not.toBe(4602)
  }
  expect(run([gate, 'status'])).toContain('my walk')
  const release = [gate, 'port', '--release', String(nums[0])]
  const other = { CLAUDE_CODE_HOST_SESSION_ID: 'two' }
  run(release, other, undefined, 1)
  run([...release, '--force'], other)
  run([gate, 'port', '--release', String(nums[1])])
  expect(status().ports).toHaveLength(1)
})

it('uses a known branch when either session is unknown', () => {
  const git = join(dir, '.git')
  for (const d of ['objects', 'refs']) mkdirSync(join(git, d), { recursive: true })
  const head = (branch: string) => writeFileSync(join(git, 'HEAD'), 'ref: refs/heads/' + branch + '\n')
  head('claude/a')
  const port = run([gate, 'port'], { CLAUDE_CODE_HOST_SESSION_ID: 'unknown' }, dir)
  expect(status().ports[0].branch).toBe('claude/a')
  head('claude/b')
  run([gate, 'port', '--release', port], {}, dir, 1)
  head('claude/a')
  run([gate, 'port', '--release', port], {}, dir)
})

it.each(['lib', 'trk-lib', 'tf-walk-c-lib'])('%s refuses a conflicting preview before the walk starts', driver => {
  run(js(`
    import assert from 'node:assert/strict'
    const load = tag => import('./scripts/handpass/${driver}.mjs?' + tag)
    process.env.HP_URL = 'http://localhost:4600'
    assert.equal((await load('alone')).BASE, process.env.HP_URL)
    process.env.WALK_PORT = '4600'
    assert.equal((await load('match')).BASE, process.env.HP_URL)
    process.env.WALK_PORT = '4601'
    await assert.rejects(load('conflict'), /HP_URL.*4600.*WALK_PORT.*4601/)
    process.env.WALK_PORT = 'bad'
    await assert.rejects(load('invalid'), /HP_URL.*WALK_PORT/)
  `))
})

it('routes all three drivers to this build and removes the two shared defaults', () => {
  // Re-evaluate the address choices but only load Playwright once.
  run(js(`
    import assert from 'node:assert/strict'
    import {resolve} from 'node:path'
    let n = 0
    const load = (driver = 'tf-walk-c-lib') => import('./scripts/handpass/' + driver + '.mjs?' + ++n)
    const shared = async (a, b) => {
      assert.equal((await load('lib')).BASE, 'http://localhost:' + a)
      assert.equal((await load('trk-lib')).BASE, 'http://localhost:' + b)
    }
    for (const name of ['lib','trk-lib']) await assert.rejects(load(name), /gatelock.mjs port/)
    for (const port of [undefined, '1023', '65536', '4600x']) {
      if (port) process.env.WALK_PORT = port
      await assert.rejects(load(), /gatelock.mjs port/)
    }
    process.env.WALK_PORT = '4607'
    await shared(4607, 4607)
    const local = await load()
    assert.equal(local.BASE, 'http://localhost:4607')
    assert.equal(local.picDir('g1-D'), resolve(process.env.HP_SHOTS, 'g1-D'))
    for (const url of ['http://localhost.example.org', 'bad']) {
      process.env.HP_URL = url
      await assert.rejects(load(), /gatelock.mjs port/)
    }
    delete process.env.WALK_PORT
    process.env.HP_URL = 'http://localhost:4196'
    await shared(4196, 4196)
    const github = await load()
    assert.equal(github.BASE, process.env.HP_URL)
    assert.equal(github.picDir('g1-D'), resolve(process.env.HP_SHOTS, 'g1-D'))
    process.env.HP_SHOTS = resolve(process.env.HP_SHOTS, 'g4-D')
    assert.equal(github.picDir('g4-D'), process.env.HP_SHOTS)
  `))
})

it.each(['final', 'followed'])('charges a driver stall once to the picture being taken (%s)', scenario => {
  run(js(`
    import {watchLateness} from './scripts/handpass/walk-late.mjs'
    import {EventEmitter} from 'node:events'
    import {join} from 'node:path'
    let now = 0, tick
    globalThis.performance = {now: () => now}
    globalThis.setInterval = fn => { tick = fn; return {unref(){}} }
    const ctx = new EventEmitter()
    ctx.pages = () => []
    ctx.addInitScript = async () => {}
    await watchLateness(ctx)
    const page = {evaluate: async () => null, screenshot: async () => {
      now = 500
      if ('${scenario}' === 'final') tick()
    }}
    ctx.emit('page', page)
    const shot = name => page.screenshot({path: join(process.env.HP_SHOTS, name)})
    await shot('slow.png')
    if ('${scenario}' === 'followed') {
      // The overdue timer may get its turn only after the picture returned.
      tick()
      await shot('next.png')
    }
  `))
  const slow = { picture: 'slow.png', nodeMs: 400, late: true }
  const next = { picture: 'next.png', nodeMs: 0, late: false }
  expect(lines(join(dir, 'walk-lateness.jsonl'))).toMatchObject(scenario === 'final' ? [slow] : [slow, next])
})

it('keeps the worst and last page ticks before capture, without blaming a busy page on the PC', () => {
  run(js(`
    import {watchLateness} from './scripts/handpass/walk-late.mjs'
    import {EventEmitter} from 'node:events'
    import {join} from 'node:path'
    import {runInNewContext} from 'node:vm'
    let now = 0, tick
    const clock = {timeOrigin: 1000, now: () => now}
    const world = {window:{}, performance:clock, setInterval: fn => {tick = fn}}
    const evaluate = (fn, arg) => runInNewContext('(' + fn + ')(arg)', {...world, arg})
    const ctx = new EventEmitter()
    ctx.pages = () => []
    ctx.addInitScript = evaluate
    await watchLateness(ctx)
    const page = {evaluate, screenshot: async () => { now += 310; tick() }}
    ctx.emit('page', page)
    now = 500; tick()
    now = 610; tick()
    Date.now = () => 1610
    const path = join(process.env.HP_SHOTS, 'render.png')
    await page.screenshot({path})
    Date.now = () => 1920
    await page.screenshot({path})
    // Even a tick that is already overdue but hasn't fired counts towards the worst.
    Date.now = () => 2620
    now = 1620
    await page.screenshot({path})
  `))
  expect(lines(join(dir, 'walk-lateness.jsonl'))).toMatchObject([
    { pageMs: 400, pageRecentMs: 10, late: false },
    { pageMs: 210, pageRecentMs: 210, late: false },
    { pageMs: 290, pageRecentMs: 210, late: false },
  ])
})

it('keeps the original page clock when a walk installs a fake one', () => {
  const name = run(js(`
    import {watchLateness} from './scripts/handpass/walk-late.mjs'
    import {EventEmitter} from 'node:events'
    import {join} from 'node:path'
    import {runInNewContext} from 'node:vm'
    let now = 0, tick
    const world = {window:{}, performance:{timeOrigin: 1000, now: () => now}, setInterval: fn => {tick = fn}}
    const evaluate = (fn, arg) => runInNewContext('(' + fn + ')(arg)', {...world, arg})
    const ctx = new EventEmitter()
    ctx.pages = () => []
    ctx.addInitScript = evaluate
    await watchLateness(ctx)
    const page = {evaluate, screenshot: async () => 1}
    ctx.emit('page', page)
    world.performance.now = () => 100000
    now = 103; tick()
    Date.now = () => 1103
    await page.screenshot({path: join(process.env.HP_SHOTS, 'clock.png')})
    console.log(Object.keys(world.window).join())
  `))
  expect(lines(join(dir, 'walk-lateness.jsonl'))[0].pageMs).toBe(3)
  expect(name).toBe('__raptorWalkTick')
})

it('starts capture immediately and limits a stuck page read to one second', () => {
  run(js(`
    import {watchLateness} from './scripts/handpass/walk-late.mjs'
    import {EventEmitter} from 'node:events'
    import {join} from 'node:path'
    import assert from 'node:assert/strict'
    const ctx = new EventEmitter()
    ctx.pages = () => []
    ctx.addInitScript = async () => {}
    await watchLateness(ctx)
    const calls = []
    const page = {evaluate: () => {calls.push('clock'); return new Promise(() => {})},
      screenshot: async () => {calls.push('picture'); return 7}}
    ctx.emit('page', page)
    const result = page.screenshot({path: join(process.env.HP_SHOTS, 'stuck.png')})
    assert.deepEqual(calls, ['picture'])
    const watchdog = setTimeout(() => process.exit(2), 2500)
    assert.equal(await result, 7)
    clearTimeout(watchdog)
    assert.deepEqual(calls, ['picture','clock'])
  `))
  expect(lines(join(dir, 'walk-lateness.jsonl'))[0]).toMatchObject({ pageMs: null, pageRecentMs: null })
})

it('keeps measuring the driver if a page cannot install its timer', () => {
  run(js(`
    import {watchLateness} from './scripts/handpass/walk-late.mjs'
    import {EventEmitter} from 'node:events'
    import {join} from 'node:path'
    const ctx = new EventEmitter()
    ctx.addInitScript = async () => { throw Error('no page clock') }
    const page = { evaluate: async () => null, screenshot: async () => 1 }
    ctx.pages = () => [page]
    await watchLateness(ctx)
    await page.screenshot({path: join(process.env.HP_SHOTS, 'one.png')})
  `))
  expect(lines(join(dir, 'walk-lateness.jsonl'))).toMatchObject([
    { picture: 'one.png', nodeMs: expect.any(Number), pageMs: null },
  ])
})

it('measures a shared driver’s locator pictures and preserves screenshot errors', () => {
  run(js(`
    import {watchLateness} from './scripts/handpass/walk-late.mjs'
    import {shot} from './scripts/handpass/lib.mjs'
    import {EventEmitter} from 'node:events'
    import assert from 'node:assert/strict'
    const ctx = new EventEmitter()
    ctx.addInitScript = async () => {}
    ctx.pages = () => []
    await watchLateness(ctx)
    class Locator {
      constructor(page) { this.owner = page }
      page() { return this.owner }
      first() { return new Locator(this.owner) }
      async screenshot() { return 1 }
    }
    const page = {evaluate: async () => ({pageMs:42, pageRecentMs:2}),
      locator() { return new Locator(this) }, screenshot: async () => { throw Error('picture failed') }}
    ctx.emit('page', page)
    ctx.emit('page', {...page})
    await shot(page, 'area', page.locator())
    const options = {path: process.env.HP_SHOTS + '/direct.png'}
    assert.equal(await page.locator().first().screenshot(options), 1)
    assert.equal(await new Locator({}).screenshot(options), 1)
    await assert.rejects(shot(page, 'whole'), /picture failed/)
    ctx.emit('close')
  `), { WALK_PORT: '4600' })
  expect(lines(join(dir, 'walk-lateness.jsonl'))).toMatchObject([
    { picture: 'area.png', pageMs: 42, limitMs: 250 },
    { picture: 'direct.png', pageMs: 42, pageRecentMs: 2 },
  ])
})

it('records both worst ticks once per picture, including new tabs, and leaves desktop-only exit 4 intact', () => {
  const script = `
    import { watchLateness } from './scripts/handpass/walk-late.mjs'
    import { EventEmitter } from 'node:events'
    import assert from 'node:assert/strict'
    import { join } from 'node:path'
    import { webkit } from '@playwright/test'
    const ctx = new EventEmitter()
    const page = () => ({
      evaluate: async (fn, arg) => fn(arg),
      screenshot: async () => 7,
    })
    const first = page()
    ctx.pages = () => [first]
    globalThis.window = globalThis
    let now = 0
    globalThis.performance = { now: () => now, timeOrigin: 1000 }
    Date.now = () => 1000 + now
    const ticks = []
    globalThis.setInterval = (fn, ms) => { assert.equal(ms, 100); ticks.push(fn); return {unref(){}} }
    ctx.addInitScript = async fn => fn()
    await watchLateness(ctx)
    await watchLateness(ctx)
    assert.equal(ticks.length, 2)
    now = 500
    ticks.forEach(t => t())
    const shot = (p, name) => p.screenshot({path: join(process.env.HP_SHOTS, name)})
    assert.equal(await shot(first, 'a.png'), 7)
    const other = page()
    ctx.emit('page', other)
    await shot(other, 'b.png')
    other.evaluate = async () => {throw Error()}
    await shot(other, 'c.png')
    await webkit.launch().catch(() => {})
    process.exit(0)
  `
  const result = spawnSync(process.execPath, ['--import', './scripts/ci/desktop-only.mjs', ...js(script)], {
    env: { ...env, WALK_LATE_MS: '300' }, encoding: 'utf8', timeout: 15000,
  })
  expect(result.status, result.stderr).toBe(4)
  expect(result.stdout).toBe('')
  expect(result.stderr).toContain('walk lateness: 1 of 3 pictures taken while the PC ran late (worst 400 ms, limit 300 ms) — re-run this group: ' + dir)
  expect(lines(join(dir, 'walk-lateness.jsonl'))).toMatchObject([
    { picture: 'a.png', at: expect.anything(), nodeMs: 400, pageMs: 400, limitMs: 300, late: true },
    { picture: 'b.png', nodeMs: 0, pageMs: 0, late: false },
    { picture: 'c.png', late: false },
  ])
})
