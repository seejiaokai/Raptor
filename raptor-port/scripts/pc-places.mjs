// D3994, D4000, D4020. Only current holders are stored. Waiters retry.
// No project dependencies here: npm ci can start from an empty checkout.
import { cpus } from 'node:os'
import { randomUUID } from 'node:crypto'
import { join, basename, resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync,
  unlinkSync, writeFileSync } from 'node:fs'
import { LOCK, status, breakLock, branchName, mySession, breakReason, portBusy,
  take, keepBeating, releaseIfMine, typicalMs, readHistory } from './gatelock.mjs'
import { livePorts, liveLight, claimPort, returnPort } from './pc-record.mjs'

const PLACES = 12, RESERVE = 2, LIGHT = 4, TEST = 8
const MINUTE = 60_000
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
const sharedFileError = e => ['EPERM','EACCES','EBUSY'].includes(e.code)
function sharing(io, quick = false) {
  const end = Date.now() + (quick ? 30 : 1000)
  for (;;) {
    try { return io() }
    catch (e) {
      if (!sharedFileError(e) || Date.now() >= end) throw e
      pause(8)
    }
  }
}
const read = (file, quick) => {
  try { return JSON.parse(sharing(() => readFileSync(file, 'utf8'), quick)) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
}
const write = (file, data, quick) => {
  const tmp = file + '.' + randomUUID()
  writeFileSync(tmp, JSON.stringify(data))
  try { sharing(() => renameSync(tmp, file), quick) }
  catch (e) { try { unlinkSync(tmp) } catch {}; throw e }
}

// Borrow SQLite's OS-level writer lock only. The data stays in the shared
// JSON files. A paused writer keeps ownership, a killed one loses it at once.
// Load lazily: reading a command or running on CI needs no database.
export function tryWriter(root, name) {
  mkdirSync(root, { recursive: true })
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite')
  const db = new DatabaseSync(join(root, name + '.sqlite'))
  try {
    db.exec('BEGIN IMMEDIATE')
    return () => db.close()
  } catch (e) {
    db.close()
    if (e.errcode !== 5) throw e // SQLITE_BUSY
  }
}

export function atomic(root, change, quick = false) {
  for (;;) {
    const release = tryWriter(root, 'writer')
    if (release) {
      try { return change() } finally { release() }
    }
    if (quick) return
    pause(8)
  }
}

class InvalidBooking extends Error {
  code = 'INVALID_BOOKING'
}

const sharedLock = s => s?.owner.startsWith('PC places — shared browsers\n') &&
  /^session: pc-bridge-/m.test(s.owner)

// D4020 changeover only. FULL is no longer launched. While its final jobs
// drain, re-read their last refresh, never copy them into SIMPLE's tickets.
function changeover(root, lock, time, ports) {
  const file = join(root, 'bookings.json')
  const old = read(file)
  const active = (old?.tickets ?? []).filter(t => t.started != null && time - t.last < 15 * MINUTE)
  for (const p of ports) {
    if (p.id && !p.automatic && !active.some(t => (t.reservation ?? t.id) === p.id))
      returnPort(root, p.port, p.id)
  }
  if (!active.length) {
    const s = currentLock(lock)
    if (sharedLock(s)) breakLock(lock, s)
    if (old) renameSync(file, file + '.retired-' + randomUUID())
  }
  return active
}

export async function processorPercent(readCPU = cpus, wait = sleep) {
  const totals = () => readCPU().reduce(([sum, idle], { times }) =>
    [sum + Object.values(times).reduce((a, b) => a + b, 0), idle + times.idle], [0, 0])
  const [before, idle] = totals()
  await wait(3000)
  const [after, end] = totals()
  return after <= before ? 100 : 100 * (after - before - (end - idle)) / (after - before)
}

function currentLock(lock) {
  try { return status(lock) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
}

export function createPC(options = {}) {
  const { lock = process.env.RAPTOR_GATE_LOCK || LOCK, root = process.env.RAPTOR_PC_RECORD || lock + '.record',
    now = Date.now, sample = processorPercent, busy = portBusy, log = console.error,
    session = mySession(), branch = branchName(process.cwd(), 'unknown', 500) } = options
  const file = join(root, 'places.json')
  const history = join(root, 'history.jsonl')

  function update(change, quick = false) {
    return atomic(root, () => {
      const data = read(file, quick) ?? { tickets: [] }
      if (!Array.isArray(data.tickets) || data.tickets.some(t =>
        !Number.isFinite(t.last) || !Array.isArray(t.numbers) || t.numbers.length !== t.places))
        throw Error('Invalid place record')
      const time = now()
      const held = data.tickets.filter(t => time - t.last < 15 * MINUTE)
      // A stop can separate the port write from the booking write. Only
      // reclaim our automatic ports, while no other writer can be between them.
      let previous = []
      if (!quick) {
        const ports = livePorts(root)
        previous = changeover(root, lock, time, ports)
        for (const port of ports) {
          if (port.automatic && !held.some(t => t.id === port.id)) returnPort(root, port.port, port.id)
        }
      }
      const before = JSON.stringify(held)
      const result = change(held, time, previous)
      if (held.length !== data.tickets.length || JSON.stringify(held) !== before) write(file, { tickets: held }, quick)
      return result
    }, quick)
  }

  function describe(tickets, previous) {
    const used = new Set(tickets.flatMap(t => t.numbers))
    const available = Array.from({ length: PLACES }, (_, i) => i+1).filter(n => !used.has(n))
    const held = tickets.concat(previous.map(t => ({ ...t, numbers: available.splice(0, t.places ?? 0) })))
    const tests = held.filter(t => t.type === 'browser').reduce((n,t) => n+t.places,0)
    const light = [...liveLight(root), ...held.filter(t => t.type === 'light')]
    return { held, available, free: available.length, reserve: RESERVE, tests, light }
  }
  function snapshot() {
    return update((held, _, previous) => ({ ...describe(held, previous), ports: livePorts(root) }))
  }

  async function request(job) {
    const { type, kind = type, grid = false } = job
    const light = type === 'light'
    const wanted = light ? 0 : job.places ?? 1
    if (!light && (!Number.isInteger(wanted) || wanted < 1 || wanted > PLACES)) throw new InvalidBooking('Expected 1–12 browsers')
    const wait = { answer: 'WAIT' }
    if (sharedLock(currentLock(lock)) || existsSync(join(root,'bookings.json'))) snapshot()
    const lockState = currentLock(lock)
    if (lockState && !breakReason(lockState)) return wait
    if (!light && await sample() > 90) return wait
    const candidates = []
    if (!light && !job.port) {
      const taken = new Set(livePorts(root).map(t => t.port))
      for (let p = 4600; p <= 4649 && candidates.length < PLACES; p++) {
        if (!taken.has(p) && !await busy(p)) candidates.push(p)
      }
    }
    let claimed
    try {
      return update((held, time, previous) => {
        // A heavy run takes the old lock BEFORE draining under this same mutex.
        // Either we see it here or it sees us when it first checks for work.
        const s = currentLock(lock)
        if (s && !breakReason(s)) return wait
        const state = describe(held, previous)
        if (light && state.light.length >= LIGHT) return wait
        // Remove both directions together with [LW-TESTS-SETTLE-SWEEP].
        if ((grid && state.held.some(t => t.type === 'walk')) ||
            (type === 'walk' && state.held.some(t => t.grid))) return wait
        const unit = job.perWorker ?? 1
        const places = type === 'browser'
          ? Math.floor(Math.min(wanted, state.free, TEST - state.tests) / unit) * unit : wanted
        if (!light && (!places || places > state.free)) return wait
        const ticket = { id: randomUUID(), branch, session, kind, type, grid, places,
          numbers: state.available.slice(0, places), started: time, last: time,
          alsoLight: state.light.length, pid: process.pid }
        if (!light) {
          const claim = claimPort(root, candidates, { ...ticket, who: kind, port: job.port })
          if (!claim && job.port) throw new InvalidBooking('Check the port reservation for ' + job.port)
          if (!claim) return wait
          ticket.port = claim.port
          if (claim.id === ticket.id) claimed = ticket
        }
        held.push(ticket)
        return { ...ticket, answer: 'GRANTED' }
      })
    } catch (e) {
      if (claimed) atomic(root, () => returnPort(root, claimed.port, claimed.id))
      throw e
    }
  }

  async function book(job) {
    let waiting = false
    for (;;) {
      const ticket = await request(job)
      if (ticket.answer === 'GRANTED') {
        if (ticket.places) log('GRANTED ' + ticket.places + ' places, port ' + (ticket.port || 'already served'))
        return ticket
      }
      if (!waiting) log('WAIT — checking again for ' + (job.kind || job.type))
      waiting = true
      await sleep(1000)
    }
  }

  function touch(id) {
    return update((held, time) => {
      const t = held.find(t => t.id === id)
      if (t) t.last = time
      return !!t
    }, true)
  }
  function close(id, passed = true) {
    const ticket = update(held => {
      const i = held.findIndex(t => t.id === id)
      if (i < 0) return
      const [t] = held.splice(i, 1)
      if (t.port) returnPort(root, t.port, id)
      return t
    })
    if (!ticket) return
    const light = ticket.type === 'light'
    if (!passed && !light) return
    record(ticket, passed)
  }
  function record(ticket, passed, ended = now()) {
    const light = ticket.type === 'light'
    const ms = ended - ticket.started
    const entry = { kind: ticket.kind, started: ticket.started, ended, ms, passed, alsoLight: ticket.alsoLight }
    const path = light ? join(root, 'light-history.jsonl') : history
    appendFileSync(path, JSON.stringify(entry) + '\n')
  }

  async function drain(wait = sleep) {
    let said = false
    while (update((held, _, previous) => held.length || previous.length || liveLight(root).length)) {
      if (!said) log('Waiting for browsers and light jobs to finish.')
      said = true
      await wait(1000)
    }
  }
  async function estimate(n, previews = 1) {
    const { held, free, ports } = snapshot()
    if (held.some(t => t.grid)) return null
    const taken = new Set(ports.map(p => p.port))
    let usable = 0
    for (let p = 4600; p <= 4649 && usable < previews; p++) {
      if (!taken.has(p) && !await busy(p)) usable++
    }
    if (free >= n && usable >= previews) return 0
    const samples = readHistory(history)
    const ends = held.map(t => {
      const ms = typicalMs(t.kind, samples)
      return { t, left: ms && t.started + ms - now() }
    }).filter(e => e.left > 0).sort((a,b) => a.left-b.left)
    let places = free
    for (const {t,left} of ends) {
      places += t.places
      if (ports.some(p => p.automatic && p.id === t.id)) usable++
      if (places >= n && usable >= previews) return left
    }
    return null
  }
  return { request, book, snapshot, drain, touch, close, estimate, log, lock, branch, record, now, sample }
}

export function ownExclusive() {
  const s = currentLock(process.env.RAPTOR_GATE_LOCK || LOCK)
  if (!s || breakReason(s)) return false
  const holder = /^(?:holder-pid|manual-id): ([\w-]+)$/m.exec(s.owner)?.[1]
  return !!holder && holder === process.env.RAPTOR_GATE_HOLDER
}

export function requireExclusive(command) {
  if (process.env.CI === undefined && !ownExclusive()) {
    console.error('Use the GitHub check first, or node scripts/gatelock.mjs exec "<branch> — checks" -- ' + command)
    process.exit(1)
  }
}

export async function startJob(job, pc = createPC(), lost) {
  let ticket
  try { ticket = await pc.book(job) }
  catch (e) {
    if (e instanceof InvalidBooking) throw e
    pc.log('Running ' + job.kind + ' uncounted: ' + e.message)
    return { finish() {} }
  }
  const timer = setInterval(() => {
    try {
      // A busy writer skips a quick tick (undefined). Only false means lost.
      if (pc.touch(ticket.id) === false && lost) {
        clearInterval(timer)
        pc.log('Browser booking expired. Retry the whole group.')
        return lost()
      }
    } catch (e) { pc.log('Could not refresh place: ' + e.message) }
  }, MINUTE)
  timer.unref()
  const exit = code => finish(job.type === 'light' && code === 0)
  // Playwright teardown precedes its verdict. Count duration only after
  // both a normal close and a clean script exit.
  const original = ticket
  function completed() {
    const end = pc.now()
    process.once('exit', code => {
      if (!code) try { pc.record(original, true, end) } catch (e) { pc.log(e.message) }
    })
  }
  function finish(ok = true) {
    if (!ticket) return
    clearInterval(timer)
    process.off('exit', exit)
    try { pc.close(ticket.id, ok) } catch (e) { pc.log('Could not return place: ' + e.message) }
    ticket = null
  }
  process.once('exit', exit)
  return { ...ticket, finish, completed }
}

export async function startLightJob(kind, pc, children) {
  if (process.env.CI !== undefined || ownExclusive()) return
  const inherited = process.env.RAPTOR_LIGHT_TICKET
  if (inherited) {
    pc ??= createPC()
    try {
      if (pc.snapshot().light.some(t => t.id === inherited && t.kind === kind)) return
    } catch (e) { pc.log('Could not check parent booking: ' + e.message) }
  }
  const hold = await startJob({ type: 'light', kind }, pc)
  if (children && hold.id) children.RAPTOR_LIGHT_TICKET = hold.id
  return hold.finish
}

// Declare the peak for staggered opens. Promise.all opens in the same turn
// are collected before the first request, including older direct scripts.
const groups = new WeakMap()
let local
// These older walks retain engines across states. Some also keep a
// separately scaled Chromium. An explicit count can narrow a partial run.
function walkPeak(script) {
  if (script.endsWith('/drawcheck/check.mjs')) return 2
  if (!script.includes('/handpass/')) return 1
  const name = basename(script, '.mjs')
  if (['lwg6-walk','lwdl-walk-appr'].includes(name)) return 3
  if (['bl-walk-a','sre-a-walk','lwsf-walk','lwsf-rewalk','lwpin-walk-l','lwpin-walk-q',
    'lw-whole-walk','lw-whole-rewalk'].includes(name)) return 2
  return /^(lwdl-|wr4-|mgb-walk-[ab]|lw-m3-|lw-m4-(?:walk|rw).*?-?b)/.test(name) ? 2 : 1
}
export async function bookWalk(pc = (local ??= createPC()), port) {
  const script = (process.argv[1] || '').replaceAll('\\','/')
  const peak = Number(process.env.WALK_BROWSERS ?? walkPeak(script))
  if (!Number.isInteger(peak) || peak < 1 || peak > PLACES) throw new InvalidBooking('WALK_BROWSERS must be 1–12')
  let group = groups.get(pc)
  async function stop() {
    group.failed = group.stopped = true
    await Promise.allSettled([...group.open].map(async browser => browser.close()))
  }
  if (!group) {
    group = { users: 0, size: peak, port, open: new Set() }
    groups.set(pc, group)
    group.ready = Promise.resolve().then(() => {
      group.sent = true
      group.size = Math.max(group.size, group.users)
      return startJob({ type: 'walk', places: group.size, port,
        kind: 'walk ' + basename(script || 'interactive') }, pc, stop)
    }).catch(e => { groups.delete(pc); throw e })
  }
  if (group.port !== port) throw new InvalidBooking('Use one reserved preview port for the group.')
  if (group.stopped || (group.sent && group.users >= group.size)) {
    await stop()
    throw new InvalidBooking(group.size < PLACES
      ? 'Retry the whole walk with WALK_BROWSERS=' + (group.size + 1)
      : 'Split the walk into groups of at most 12 browsers.')
  }
  group.users++
  const ticket = await group.ready
  let closed = false
  function finish(ok = false) {
    if (closed) return
    closed = true
    if (!ok) group.failed = true
    if (--group.users === 0) {
      if (groups.get(pc) === group) groups.delete(pc)
      ticket.finish(false)
      if (!group.failed) ticket.completed?.()
    }
  }
  // A disconnect alone can also mean a crash. Record the duration only
  // when the driver closed the browser and the script itself passed.
  async function track(opened, event, cleanup) {
    group.open.add(opened)
    let closing = false
    if (opened.close) {
      const close = opened.close.bind(opened)
      opened.close = (...args) => { closing = true; return close(...args) }
    }
    opened.once(event, () => { group.open.delete(opened); cleanup?.(); finish(closing) })
    if (group.stopped) {
      await opened.close()
      throw new InvalidBooking('Walk stopped during launch. Retry the whole group.')
    }
  }
  if (group.stopped) {
    finish()
    throw new InvalidBooking('Walk stopped. Retry the whole group.')
  }
  return { port: ticket.port, finish, track }
}

export function browserRequest(args, workers) {
  // Playwright positional arguments are regex filters. Only a literal
  // single filename known to select one file may use shared places.
  const files = []
  for (let i = 0; i < args.length; i++) {
    const word = args[i]
    if (/^(--max-failures|--project|--workers|-j|-g|--grep|--grep-invert|--reporter|--timeout|--retries|--repeat-each|--output|--trace|--shard)$/.test(word)) { i++; continue }
    // Unknown flags can consume the only apparent filename as a value.
    if (word.startsWith('-')) {
      if (/^(?:--config|-c|--test-list)(?:=|$)/.test(word)) return { type: 'exclusive', kind: 'browser suite' }
      if (word.includes('=') || /^(--headed|--fully-parallel|--forbid-only|--quiet|--debug|--last-failed|-u|--update-snapshots|--no-deps|--pass-with-no-tests|-x|-j\d+)$/.test(word)) continue
      return { type: 'exclusive', kind: 'browser suite' }
    }
    files.push(word.replace(/:\d+(:\d+)?$/, ''))
  }
  const path = files[0]?.replaceAll('\\','/').replace(/^\.\//,'')
  if (files.length === 1 && /^(?:\.\/)?(?:e2e\/)?[\w-]+\.spec\.ts$/.test(path)) {
    const dir = join(dirnameOfScript(), '..', 'e2e')
    const matches = readdirSync(dir, { recursive: true })
      .filter(f => f.endsWith('.spec.ts') && new RegExp(path, 'i').test('e2e/' + f.replaceAll('\\','/')))
    if (matches.length === 1) {
      // The worker fixture can coexist with the file's own Chromium launch.
      const extra = /\.launch\s*\(/.test(readFileSync(join(dir,matches[0]),'utf8'))
      const perWorker = extra ? 2 : 1
      return { type: 'browser', kind: 'browser ' + matches[0], perWorker, grid: matches[0] === 'leavewar.spec.ts',
        places: Math.min(8, workers * perWorker) }
    }
  }
  return { type: 'exclusive', kind: 'browser suite' }
}
function dirnameOfScript() { return fileURLToPath(new URL('.', import.meta.url)) }


// No shell splitting of test names or install arguments.
function runNode(file, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [file, ...args], { stdio: 'inherit', windowsHide: true, env })
    child.once('error', reject)
    child.once('close', code => resolve(code ?? 1))
  })
}

async function build(env) {
  return await runNode(resolve('node_modules/typescript/bin/tsc'), ['-b'], env) ||
    runNode(resolve('node_modules/vite/bin/vite.js'), ['build'], env)
}

// The guard normally requires exec. A hookless direct test run still
// takes exactly the same lock and drains before starting any workers.
export async function startHeavy(kind, pc = createPC()) {
  const { lock, branch } = pc
  await take(branch + ' — ' + kind, { lock, holderPid: process.pid, kind, pc })
  const stop = keepBeating(lock)
  const old = process.env.RAPTOR_GATE_HOLDER
  process.env.RAPTOR_GATE_HOLDER = String(process.pid)
  return passed => {
    stop()
    if (old === undefined) delete process.env.RAPTOR_GATE_HOLDER
    else process.env.RAPTOR_GATE_HOLDER = old
    releaseIfMine(lock, process.pid, passed)
  }
}

// The Playwright webServer plugin runs before globalSetup. Start the local
// preview here, after the build (light), with the port from the booking.
export default async function setupBrowser(config, deps = {}) {
  if (process.env.CI !== undefined) return
  // These two picture configurations use their own pre-served build.
  if (/[\\/]tapjump[\\/](?:pics|repro)\.config\.ts$/.test(config.configFile)) {
    requireExclusive('npx playwright test -c ' + config.configFile)
    return
  }
  const job = browserRequest(deps.args ?? process.argv.slice(3), config.workers)
  const inside = ownExclusive()
  let finish, server, completed
  const cleanup = async () => {
    try { await server?.close() } finally { finish?.(false) }
  }
  try {
    if (!inside && job.type === 'exclusive') finish = await startHeavy(job.kind, deps.pc)
    const env = { ...process.env }
    const endBuild = await startLightJob('build', deps.pc, env)
    let built = false
    try {
      if (await (deps.build ?? build)(env)) throw Error('Browser build failed')
      built = true
    } finally { endBuild?.(built) }
    let port = Number(process.env.E2E_PORT || 4173)
    if (!inside && job.type === 'browser') {
      const hold = await startJob(job, deps.pc)
      finish = hold.finish
      completed = hold.completed
      config.workers = Math.floor((hold.places ?? job.places) / job.perWorker)
      port = hold.port ?? port
    } else {
      const sample = deps.pc?.sample ?? processorPercent
      while (await sample() > 90) await sleep(1000)
    }
    process.env.E2E_PORT = String(port)
    const preview = deps.preview ?? (await import('vite')).preview
    server = await preview({ configFile: false, preview: { port, strictPort: true } })
    for (const project of config.projects) project.use.baseURL = 'http://localhost:' + port + '/'
    return async () => { await cleanup(); completed?.() }
  } catch (e) { await cleanup(); throw e }
}

async function main([verb, ...args]) {
  if (verb !== 'ci' && verb !== 'install') throw Error('Use npm run pc -- ci | install')
  const env = { ...process.env }
  const finish = await startLightJob('install', undefined, env)
  let code = 1
  try {
    const cli = process.env.npm_execpath || join(process.execPath, '..', 'node_modules/npm/bin/npm-cli.js')
    if (!existsSync(cli)) throw Error('Run npm run pc -- ' + verb)
    code = await runNode(cli, [verb, ...args], env)
    return code
  } finally { finish?.(code === 0) }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code },
    e => { console.error(e.message); process.exitCode = 1 })
}
