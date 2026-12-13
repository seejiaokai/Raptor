// [PC-PLACES] step 2 (D3994, D4000). Exercise real command boundaries without
// counting the fixtures on the PC or needing a running browser or an install.
import { afterEach, beforeEach, expect, it } from 'vitest'
import { execFile, spawnSync } from 'node:child_process'
import { promisify } from 'node:util'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const gate = resolve('scripts/gatelock.mjs')
const record = resolve('scripts/pc-record.mjs')
let dir: string, root: string, env: NodeJS.ProcessEnv
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'pc-record-'))
  root = join(dir, 'record')
  env = { ...process.env, RAPTOR_GATE_LOCK: join(dir, 'lock'), RAPTOR_PC_RECORD: root,
    CLAUDE_CODE_HOST_SESSION_ID: 'one', HP_SHOTS: dir }
  for (const key of ['CI', 'WALK_PORT', 'HP_URL', 'WALK_LATE_MS']) delete env[key]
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
const install = [record, 'light-start', 'install']
const finish = [record, 'light-end', 'install']

it('counts overlapping work under the lock as it was at the start, once only', () => {
  expect(run([gate, 'status'])).toBe('free')
  expect(status()).toMatchObject({ held: false, light: [], ports: [] })
  run(install)
  run([gate, 'take', 'test', '--kind', 'walk'])
  run(install)
  expect(status()).toMatchObject({ held: true, kind: 'walk', light: [
    { kind: 'install', session: 'one', pid: null }, { kind: 'install' },
  ] })
  expect(run([gate, 'status'])).toMatch(/light work now: 2 — install \(.+\).*install \(/)
  run([gate, 'release'])
  run(finish, {}, dir)
  expect(status().light).toHaveLength(2)
  run(finish)
  run(finish)
  run(finish)
  expect(history()).toMatchObject([
    { kind: 'install', alsoLight: 1, lockHeld: true, lockKind: 'walk', ms: expect.any(Number) },
    { alsoLight: 0, lockHeld: false, lockKind: null },
  ])
  expect(run([gate, 'status'])).toBe('free')
})

it('runs the package install commands even with no record, bad storage or CI', () => {
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
  expect(scripts.preinstall).toBe('node scripts/pc-record.mjs light-start install')
  expect(scripts.postinstall).toBe('node scripts/pc-record.mjs light-end install')
  run(install, { CI: 'true' })
  expect(existsSync(root)).toBe(false)
  writeFileSync(root, 'blocked')
  run(install)
  run(finish)
  expect(status().light).toEqual([])
  delete env.RAPTOR_PC_RECORD
  run(install)
  expect(readdirSync(join(dir, 'lock.record/light'))).toHaveLength(1)
  run(finish)
})

it('prunes dead jobs and both ages without losing valid neighbours to bad JSON', () => {
  run(install)
  const light = join(root, 'light')
  const ticket = status().light[0]
  writeFileSync(join(light, 'broken.json'), '{')
  function seed(id: string, pid: number | null, minutes: number) {
    writeFileSync(join(light, id + '.json'), JSON.stringify({ ...ticket, id, pid, started: Date.now() - minutes * 60000 }))
  }
  seed('dead', 999999999, 1)
  seed('lost', null, 16)
  seed('old', process.pid, 31)
  seed('current', process.pid, 16)
  expect(status().light.map((x: {id: string}) => x.id).sort()).toEqual(['current', ticket.id].sort())
  for (const id of ['dead', 'lost', 'old']) expect(existsSync(join(light, id + '.json'))).toBe(false)
})

it('registers one unit job at the root across both projects, using actual filename filters', () => {
  run(js(`
    import setup, {liveLight} from './scripts/pc-record.mjs'
    import assert from 'node:assert/strict'
    for (const filenamePattern of [undefined, ['one.test.ts']]) {
      const project = { isRootProject: () => true, vitest: {filenamePattern} }
      const close = setup(project)
      setup({...project, isRootProject: () => false})
      assert.deepEqual(liveLight().map(t => t.pid), [process.pid])
      close()
      close()
    }
  `))
  expect(history().map(t => t.kind)).toEqual(['unit suite', 'unit file'])
  expect(status().light).toEqual([])
})

it('wires global setup and closes a build on error, normal completion or exit, once each', () => {
  run(js(`
    import {loadConfigFromFile} from 'vite'
    import assert from 'node:assert/strict'
    import {liveLight} from './scripts/pc-record.mjs'
    delete process.env.VITEST
    const {config} = await loadConfigFromFile({command:'build', mode:'production'}, undefined, undefined, 'silent', undefined, 'runner')
    assert.equal(config.test.globalSetup, './scripts/pc-record.mjs')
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

it('skips busy ports, reclaims expired ones and never gives out the same port twice', async () => {
  run(js(`
    import {givePort} from './scripts/pc-record.mjs'
    import assert from 'node:assert/strict'
    const busy = async p => p === 4400
    const tickets = await Promise.all([givePort('a', busy), givePort('b', busy)])
    assert.deepEqual(tickets.map(t => t.port).sort(), [4401, 4402])
    assert.equal(await givePort('full', async () => true), null)
  `))
  const ticket = status().ports[0]
  const file = join(root, 'ports', ticket.port + '.json')
  writeFileSync(file, JSON.stringify({ ...ticket, given: Date.now() - 12 * 3600000 - 1 }))
  expect(status().ports.map((t: {port:number}) => t.port)).toEqual([4402])
  expect(existsSync(file)).toBe(false)
  const take = () => promisify(execFile)(process.execPath, [gate, 'port', '--who', 'my walk'], { env })
  const nums = (await Promise.all([take(), take()])).map(r => Number(r.stdout.trim()))
  expect(new Set(nums).size).toBe(2)
  for (const n of nums) {
    expect(n).toBeGreaterThanOrEqual(4400)
    expect(n).toBeLessThanOrEqual(4449)
    expect(n).not.toBe(4402)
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

it('routes all three drivers to this build and keeps the two shared defaults', () => {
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
    await shared(4173, 4180)
    for (const port of [undefined, '1023', '65536', '4400x']) {
      if (port) process.env.WALK_PORT = port
      await assert.rejects(load(), /gatelock.mjs port/)
    }
    process.env.WALK_PORT = '4407'
    await shared(4407, 4407)
    const local = await load()
    assert.equal(local.BASE, 'http://localhost:4407')
    assert.equal(local.picDir('g1-D'), resolve(process.env.HP_SHOTS, 'g1-D'))
    for (const url of ['http://localhost.example.org', 'bad']) {
      process.env.HP_URL = url
      await assert.rejects(load(), /gatelock.mjs port/)
    }
    process.env.WALK_PORT = 'bad'
    process.env.HP_URL = 'http://localhost:4196'
    await shared(4196, 4196)
    const github = await load()
    assert.equal(github.BASE, process.env.HP_URL)
    assert.equal(github.picDir('g1-D'), resolve(process.env.HP_SHOTS, 'g1-D'))
    process.env.HP_SHOTS = resolve(process.env.HP_SHOTS, 'g4-D')
    assert.equal(github.picDir('g4-D'), process.env.HP_SHOTS)
  `))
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
    const page = {evaluate: async () => 42, screenshot: async () => { throw Error('picture failed') }}
    ctx.emit('page', page)
    await shot(page, 'area', { screenshot: async () => 1 })
    await assert.rejects(shot(page, 'whole'), /picture failed/)
    ctx.emit('close')
  `))
  expect(lines(join(dir, 'walk-lateness.jsonl'))).toMatchObject([
    { picture: 'area.png', pageMs: 42, limitMs: 250 },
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
      evaluate: async fn => fn(),
      screenshot: async () => 7,
    })
    const first = page()
    ctx.pages = () => [first]
    globalThis.window = globalThis
    let now = 0
    globalThis.performance = { now: () => now }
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
