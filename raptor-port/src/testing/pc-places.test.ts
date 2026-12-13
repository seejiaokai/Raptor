// [PC-PLACES] D3993, D3994, D4000. Every process sees only a disposable PC.
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { EventEmitter } from 'node:events'
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import setupBrowser, { createPC, processorPercent, browserRequest, liveDriver } from '../../scripts/pc-places.mjs'
// Only the unit checkout includes the walk drivers. Resolve this fixture at runtime.
const walkModule = '../../scripts/handpass/walk-late.mjs'
const { launchWalk } = await import(/* @vite-ignore */ walkModule)
import { releasePort } from '../../scripts/pc-record.mjs'
import { tryTake, status, breakReason, historyFile } from '../../scripts/gatelock.mjs'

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
const heavy = { type: 'exclusive', kind: 'remote check', github: true }
const finished = { ...walk(), github: true }

it('D3994 shares 12, holds 2 back and leaves all four light jobs beside a scripted walk', async () => {
  const a = await pc.request(walk(12))
  expect(a).toMatchObject({ answer: 'GRANTED', places: 12, port: 4600 })
  expect(pc.snapshot()).toMatchObject({ free: 0, reserve: 2, bridge: true })
  expect((await pc.request(walk())).answer).toBe('WAIT')
  const jobs = []
  for (let i = 0; i < 4; i++) jobs.push(await pc.request(light))
  expect(jobs.map(t => t.alsoLight)).toEqual([0, 1, 2, 3])
  expect((await pc.request(light)).answer).toBe('WAIT')
  expect((await pc.request(heavy)).answer).toBe('GO-GITHUB')
  pc.close(a.id)
  expect(pc.snapshot().queue).toHaveLength(2)
  expect(existsSync(lock)).toBe(true) // A H1: four light jobs still protect the PC
  for (const job of jobs) pc.close(job.id)
  expect(existsSync(lock)).toBe(false)
  expect(pc.snapshot().ports).toHaveLength(0)
  await expect(pc.request(walk(13))).rejects.toThrow()
})

it('a smaller request cannot jump the queue, even with an identical clock', async () => {
  const a = await pc.request(walk(10))
  const b = await pc.request(walk(4))
  const c = await pc.request(walk())
  expect([b.answer, c.answer]).toEqual(['WAIT', 'WAIT'])
  const d = await pc.request(light)
  expect(d.answer).toBe('GRANTED')
  pc.close(a.id)
  expect((await pc.retry(c.id)).answer).toBe('WAIT')
  expect((await pc.retry(b.id)).answer).toBe('GRANTED')
  expect((await pc.retry(c.id)).answer).toBe('GRANTED')
})

it('waits through port exhaustion, rejects another chat’s port and recovers a failed launch', async () => {
  local()
  let busy = true
  const other = createPC({ root, lock, session: 'other', branch: 'test', sample: async () => 0, busy: () => busy })
  const wait = await other.request(walk())
  expect(wait.answer).toBe('WAIT')
  busy = false
  const holder = await other.retry(wait.id)
  expect(holder.port).toBe(4600)
  await expect(pc.request({ ...walk(), port: 4600 })).rejects.toThrow(/reservation/)
  expect(pc.snapshot().free).toBe(11)
  other.close(holder.id)
  vi.stubEnv('WALK_LIVE', undefined)
  await expect(launchWalk(null, { launch: async () => { throw Error('launch failed') } }, {}, pc,
    async () => ({ close: async () => {} }))).rejects.toThrow('launch failed')
  expect(pc.snapshot()).toMatchObject({ free: 12, ports: [], bridge: false })
})

it('explicit exclusive wait drains every lane and holds the whole PC until close', async () => {
  const a = await pc.request(walk())
  const b = await pc.request(light)
  const h = await pc.request({ ...heavy, wait: true })
  expect(h.answer).toBe('WAIT')
  pc.close(a.id)
  expect((await pc.retry(h.id)).answer).toBe('WAIT')
  pc.close(b.id)
  expect(await pc.retry(h.id)).toMatchObject({ answer: 'GRANTED', places: 12 })
  expect(breakReason(status(lock))).toBeNull()
  expect((await pc.request(walk())).answer).toBe('WAIT')
  expect((await pc.request(light)).answer).toBe('WAIT')
  pc.close(h.id)
  expect(existsSync(lock)).toBe(false)
})

it('the bridge keeps old takers out through the last close, old holds stop both lanes', async () => {
  const a = await pc.request(walk()), b = await pc.request(walk())
  pc.close(a.id)
  expect(status(lock)?.owner).toContain('PC places')
  expect(breakReason(status(lock))).toBeNull()
  expect(tryTake('old', lock)).toBe(false)
  pc.close(b.id)
  expect(tryTake('old', lock)).toBe(true)
  expect((await pc.request(walk())).answer).toBe('WAIT')
  expect((await pc.request(light)).answer).toBe('WAIT')
  expect(pc.snapshot().exclusive).toBeTruthy()
})

it.each([150000, 150001, -1, null])('D3993 sends on unknown, overdue or beyond the cutoff (%s)', async left => {
  if (left !== null) writeFileSync(historyFile(lock), JSON.stringify({ kind: 'group', ms: Math.max(0, left) }))
  await pc.request(walk(12))
  if (left === -1) now++
  expect((await pc.request(finished)).answer).toBe(left === 150000 ? 'WAIT' : 'GO-GITHUB')
  expect(pc.snapshot().held[0].overdue).toBe(left === -1)
})

it('counts the queue ahead, uses a real successful duration, ignores failure', async () => {
  const first = await pc.request(walk())
  now += 80000
  pc.close(first.id)
  const failed = await pc.request(walk())
  now += 10
  pc.close(failed.id, false)
  await pc.request(walk(12))
  expect(pc.estimate(1)).toBe(80000)
  await pc.request(walk(12))
  expect(pc.estimate(1)).toBe(160000)
  expect((await pc.request(finished)).answer).toBe('GO-GITHUB')
})

it('uses processor deltas over three seconds and admits at exactly 90%', async () => {
  const times = (user: number, idle: number) => [{ model: 'test', speed: 1, times: { user, idle, sys: 0, nice: 0, irq: 0 } }]
  let waited = 0
  expect(await processorPercent(() => waited ? times(100, 110) : times(10, 100),
    async (ms: number) => { waited += ms })).toBe(90)
  expect(waited).toBe(3000)
  cpu = 90
  const running = await pc.request(walk())
  cpu = 91
  for (const job of [light, walk(), { type: 'live' }, { type: 'browser' }])
    expect((await pc.request(job)).answer).toBe('WAIT')
  for (const job of [heavy, finished]) expect((await pc.request(job)).answer).toBe('GO-GITHUB')
  expect(pc.snapshot().held.map((t: any) => t.id)).toEqual([running.id])
})

it('reclaims a dead holder and a reused pid before the next grant', async () => {
  for (const pid of [999999999, process.pid]) {
    const a = await pc.request(walk(12))
    const file = join(root, 'bookings.json')
    const data = JSON.parse(readFileSync(file, 'utf8'))
    Object.assign(data.tickets.find((t: any) => t.id === a.id), { pid, born: 'different' })
    writeFileSync(file, JSON.stringify(data))
    expect(pc.snapshot().free).toBe(12)
    expect(existsSync(lock)).toBe(false)
  }
})

it('a live group can shrink, each press renews, a lapse rebooks before forwarding', async () => {
  await pc.request(walk(10))
  const live = await pc.request({ type: 'live', places: 5 })
  expect(live.places).toBe(2)
  const driver = liveDriver(pc, live)
  now += 719999
  await driver()
  now += 719999
  expect(pc.snapshot().free).toBe(0)
  now++
  expect(pc.snapshot().free).toBe(2)
  expect(pc.snapshot().notes).toHaveLength(1)
  expect(createPC({ root, lock, session: 'two', branch: 'test' }).notes()).toEqual([])
  await driver()
  expect(pc.snapshot().notes).toHaveLength(0)
  expect(pc.snapshot().free).toBe(0)
  expect(pc.touch(live.id)).toBe(false)
  expect(pc.snapshot().held[1].id).not.toBe(live.id)
  driver.close()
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

it('a live press after expiry reaches the browser only after rebooking, even with two calls', async () => {
  local()
  vi.stubEnv('WALK_LIVE', '1')
  const sends: string[] = []
  const connection = { sendMessageToServer: (_: unknown, method: string) => {
    sends.push(method)
    expect(pc.snapshot().free).toBe(11)
  } }
  const browser = Object.assign(new EventEmitter(), { _connection: connection })
  const close = vi.fn(async () => {})
  await launchWalk(null, { launch: async () => browser }, {}, pc, async () => ({ close }))
  const old = pc.snapshot().held[0]
  now += 720000
  const click = () => connection.sendMessageToServer({ _parent: { _parent: browser } }, 'click')
  await Promise.all([click(), click()])
  expect(sends).toEqual(['click', 'click'])
  expect(pc.snapshot().held[0].id).not.toBe(old.id)
  browser.emit('disconnected')
  expect(close).toHaveBeenCalledOnce()
  expect(pc.snapshot().free).toBe(12)
  expect(existsSync(lock)).toBe(false)
})

it('D4000 caps one browser file at eight, takes fewer from the grant, treats ambiguous filters as heavy', async () => {
  const job = browserRequest(['e2e/geometry.spec.ts:23', '--project=raptor'], 16)
  expect(job).toMatchObject({ type: 'browser', places: 8 })
  await pc.request(walk(9))
  expect((await pc.request(job)).places).toBe(3)
  for (const args of [[], ['e2e/'], ['a.spec.ts', 'b.spec.ts'], ['--grep', 'geometry.spec.ts'], ['--test-list', 'geometry.spec.ts']])
    expect(browserRequest(args, 2).type).toBe('exclusive')
})

it('separate simultaneous takers cannot overbook, lose a neighbour or send three', async () => {
  const run = (code: string) => promisify(execFile)(process.execPath, ['--input-type=module', '-e',
    "import {createPC} from './scripts/pc-places.mjs';const pc=createPC({sample:async()=>0,busy:async()=>false,branch:'test'});" + code],
    { env: { ...process.env, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root } })
  const race = async (code: string) => Promise.all([run(code), run(code), run(code)]).then(rs => rs.map(r => r.stdout.trim()))
  const answers = await race(`
    let t=await pc.request({type:'live',places:7})
    const end=Date.now()+10000
    while(t.answer==='WAIT' && Date.now()<end) {
      const state=pc.snapshot()
      if(state.free<0) throw Error('overbooked')
      if(!state.free) break
      await new Promise(r=>setTimeout(r,25))
      t=await pc.retry(t.id)
    }
    console.log(t.places)
  `)
  expect(answers.sort()).toEqual(['0', '5', '7'])
  expect(new Set(pc.snapshot().ports.map((p: any) => p.port)).size).toBe(2)
  const sends = await race("console.log(!!pc.send('walk/'+process.pid,[],true))")
  expect(sends.sort()).toEqual(['false', 'true', 'true'])
})

it('books before invoking npm, forwards its arguments and returns the light place on failure', async () => {
  const npm = join(dir, 'npm.mjs')
  writeFileSync(npm, `
    import { readFileSync } from 'node:fs'
    const { tickets } = JSON.parse(readFileSync(process.env.RAPTOR_PC_RECORD + '/bookings.json'))
    const [t] = tickets
    console.log(JSON.stringify([tickets.length, t.kind, t.type, (process.platform === 'win32' ? t.child : t.pid) === process.ppid, ...process.argv.slice(2)]))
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

it('a killed process returns its place and port, including after a stopped mutex owner', async () => {
  await promisify(execFile)(process.execPath, ['--input-type=module', '-e', `
    import { createPC, atomic } from './scripts/pc-places.mjs'
    const pc = createPC({sample:async()=>0,busy:async()=>false,branch:'test'})
    const job = await pc.request({type:'walk',places:12})
    if (job.answer !== 'GRANTED') throw Error(job.answer)
    atomic(process.env.RAPTOR_PC_RECORD, () => process.exit(0))
  `], { env: { ...process.env, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root } })
  expect(existsSync(lock)).toBe(true)
  expect(pc.snapshot()).toMatchObject({ free: 12, ports: [], bridge: false })
  expect(existsSync(lock)).toBe(false)
})

it('a hand exclusive survives its command and lapses only after two hours without a beat', async () => {
  const manual = await pc.request({ ...heavy, manual: true })
  expect(manual.pid).toBeNull()
  now += 7199000
  expect(pc.touch(manual.id)).toBe(true)
  now += 7200000
  expect(pc.snapshot().free).toBe(0)
  now++
  expect(pc.snapshot().free).toBe(12)
})

it('a long automatic exclusive warns but keeps the bridge live until the child exits', async () => {
  const probe = join(dir, 'heartbeat.mjs')
  writeFileSync(probe, `
    import { statSync, utimesSync } from 'node:fs'
    const lock = process.env.RAPTOR_GATE_LOCK
    const old = new Date(Date.now() - 7300000)
    utimesSync(lock, old, old)
    const end = Date.now() + 5000
    while (statSync(lock).mtimeMs < Date.now() - 7200000) {
      if (Date.now() > end) throw Error('no heartbeat')
      await new Promise(r => setTimeout(r, 50))
    }
  `)
  const result = await promisify(execFile)(process.execPath,
    ['--import','./scripts/pc-test-cpu.mjs','scripts/gatelock.mjs', 'exec', 'test — heartbeat', '--', process.execPath, probe],
    { env: { ...process.env, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root,
      GATELOCK_BEAT_MS: '50', GATELOCK_MAX_BEAT_MS: '1' } })
  expect(result.stdout).toMatch(/check whether the command is hung/)
  expect(existsSync(lock)).toBe(false)
}, 20000)
