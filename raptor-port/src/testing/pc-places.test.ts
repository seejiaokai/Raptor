// [PC-PLACES] D3993, D3994, D4000. Every process sees only a disposable PC.
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import setupBrowser, { createPC, processorPercent, browserRequest } from '../../scripts/pc-places.mjs'
// Only the unit checkout includes the walk drivers. Resolve this fixture at runtime.
const walkModule = '../../scripts/handpass/walk-late.mjs'
const { launchWalk } = await import(/* @vite-ignore */ walkModule)
import { releasePort } from '../../scripts/pc-record.mjs'
import { tryTake, status } from '../../scripts/gatelock.mjs'

let dir: string, lock: string, root: string, now: number, cpu: number, pc: ReturnType<typeof createPC>
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'places-'))
  lock = join(dir, 'lock')
  vi.stubEnv('RAPTOR_GATE_HISTORY', join(dir,'history'))
  root = join(dir, 'record')
  now = Date.now()
  cpu = 0
  pc = createPC({ root, lock, now: () => now, sample: async () => cpu, busy: async () => false,
    session: 'one', branch: 'test', log: () => {} })
})
afterEach(() => {
  vi.unstubAllEnvs()
  rmSync(dir, { recursive: true, force: true })
})
function local() {
  vi.stubEnv('CI', undefined)
  vi.stubEnv('RAPTOR_GATE_LOCK', lock)
  vi.stubEnv('RAPTOR_PC_RECORD', root)
  vi.stubEnv('E2E_PORT', undefined)
}
const walk = (places = 1) => ({ type: 'walk', places, kind: 'group' })
const light = { type: 'light', kind: 'build' }

it('D3994 shares 12, holds 2 back and leaves all four light jobs beside a scripted walk', async () => {
  const a = await pc.request(walk(12))
  expect(a).toMatchObject({ answer: 'GRANTED', places: 12, port: 4600 })
  expect(pc.snapshot()).toMatchObject({ free: 0, reserve: 2 })
  expect((await pc.request(walk())).answer).toBe('WAIT')
  const jobs = []
  for (let i = 0; i < 4; i++) jobs.push(await pc.request(light))
  expect(jobs.map(t => t.alsoLight)).toEqual([0, 1, 2, 3])
  expect((await pc.request(light)).answer).toBe('WAIT')
  pc.close(a.id)
  expect(status(lock)).toBeNull()
  for (const job of jobs) pc.close(job.id)
  expect(existsSync(lock)).toBe(false)
  expect(pc.snapshot().ports).toHaveLength(0)
  await expect(pc.request(walk(13))).rejects.toThrow()
})

it('waits through port exhaustion, rejects another chat’s port and recovers a failed launch', async () => {
  local()
  let busy = true
  const other = createPC({ root, lock, session: 'other', branch: 'test', sample: async () => 0, busy: () => busy })
  const wait = await other.request(walk())
  expect(wait.answer).toBe('WAIT')
  busy = false
  const holder = await other.request(walk())
  expect(holder.port).toBe(4600)
  await expect(pc.request({ ...walk(), port: 4600 })).rejects.toThrow(/reservation/)
  expect(pc.snapshot().free).toBe(11)
  other.close(holder.id)
  vi.stubEnv('WALK_BROWSERS', undefined)
  await expect(launchWalk(null, { launch: async () => { throw Error('launch failed') } }, {}, pc,
    async () => ({ close: async () => {} }))).rejects.toThrow('launch failed')
  expect(pc.snapshot().free).toBe(11)
  await pc.endWalk()
  expect(pc.snapshot()).toMatchObject({ free: 12, ports: [] })
})

it('a live old lock stops both lanes', async () => {
  expect(tryTake('old', lock, process.pid)).toBe(true)
  expect((await pc.request(walk())).answer).toBe('WAIT')
  expect((await pc.request(light)).answer).toBe('WAIT')
})

it('uses processor deltas over three seconds and admits at exactly 90%', async () => {
  const times = (user: number, idle: number) => [{ model: 'test', speed: 1, times: { user, idle, sys: 0, nice: 0, irq: 0 } }]
  let waited = 0
  expect(await processorPercent(() => waited ? times(100, 110) : times(10, 100),
    async (ms: number) => { waited += ms })).toBe(90)
  expect(waited).toBe(3000)
  cpu = 90
  expect((await pc.request(walk())).answer).toBe('GRANTED')
  cpu = 91
  for (const job of [walk(), { type: 'browser' }]) expect((await pc.request(job)).answer).toBe('WAIT')
  expect((await pc.request(light)).answer).toBe('GRANTED')
})

it('D4000 applies the grant to the actual configuration and keeps its port until teardown', async () => {
  local()
  await pc.request(walk(9))
  const config = { workers: 11, projects: [{ use: { baseURL: 'wrong' } }] }
  const close = vi.fn()
  const done = await setupBrowser(config, { pc, args: ['e2e/geometry.spec.ts', '--workers=11'],
    build: async () => 0, preview: async () => ({ close }) })
  try {
    expect(config.workers).toBe(3)
    expect(config.projects[0].use.baseURL).toBe('http://localhost:4601/')
    expect(process.env.E2E_PORT).toBe('4601')
    expect(releasePort(4601, true)).toBe(false)
  } finally { await done?.() }
  expect(close).toHaveBeenCalledOnce()
  expect(pc.snapshot().ports).toHaveLength(1)
})

it('D4000 caps one browser file at eight, takes fewer from the grant, treats ambiguous filters as heavy', async () => {
  const job = browserRequest(['e2e/geometry.spec.ts:23', '--project=raptor'], 16)
  expect(job).toMatchObject({ type: 'browser', places: 8 })
  await pc.request(walk(9))
  expect((await pc.request(job)).places).toBe(3)
  for (const args of [[], ['e2e/'], ['a.spec.ts', 'b.spec.ts'], ['--grep', 'geometry.spec.ts'], ['--test-list', 'geometry.spec.ts']])
    expect(browserRequest(args, 2).type).toBe('exclusive')
})

it('books before invoking npm, forwards its arguments and returns the light place on failure', async () => {
  const npm = join(dir, 'npm.mjs')
  writeFileSync(npm, `
    import { readFileSync } from 'node:fs'
    const { tickets } = JSON.parse(readFileSync(process.env.RAPTOR_PC_RECORD + '/places.json'))
    const [t] = tickets
    console.log(JSON.stringify([tickets.length, t.kind, t.type, t.pid === process.ppid, ...process.argv.slice(2)]))
    process.exitCode = 17
  `)
  // Windows supplies NPM_EXECPATH in some test workers and folds case at spawn.
  const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(ci|npm_execpath)$/i.test(k)))
  const env = { ...clean, npm_execpath: npm, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root }
  await expect(promisify(execFile)(process.execPath, ['--import','./scripts/pc-test-cpu.mjs','scripts/pc-places.mjs', 'install', '--version'], { env }))
    .rejects.toMatchObject({ code: 17, stdout: expect.stringContaining('[1,"install","light",true,"install","--version"]') })
  expect(pc.snapshot().held).toHaveLength(0)
  expect(JSON.parse(readFileSync(join(root, 'light-history.jsonl'), 'utf8')).passed).toBe(false)
}, 30000)
