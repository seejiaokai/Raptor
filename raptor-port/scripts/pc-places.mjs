// [PC-PLACES] D3993, D3994, D4000. No app or npm dependency: this must
// also run before npm ci and from the guard in a different checkout.
import { cpus } from 'node:os'
import { randomUUID } from 'node:crypto'
import { join, basename, resolve } from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync,
  rmdirSync, unlinkSync, watch, writeFileSync } from 'node:fs'
import { LOCK, BEAT_MS, STALE_MS, status, tryTake, beat, mayBeat, branchName, mySession, kindOf,
  breakReason, breakLock, portBusy, typicalMs, readHistory, historyFile, release } from './gatelock.mjs'
import { livePorts, liveLight, claimPort, returnPort } from './pc-record.mjs'

export const PLACES = 12, RESERVE = 2, LIGHT = 4, CUTOFF_MS = 150_000, MAX_SENDS = 2
const LEASE = 12 * 60_000
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const alive = pid => {
  try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' }
}
const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
const read = file => {
  try { return JSON.parse(readFileSync(file, 'utf8')) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
}
const write = (file, data) => {
  const tmp = file + '.' + randomUUID()
  writeFileSync(tmp, JSON.stringify(data))
  renameSync(tmp, file)
}

// Publish a populated directory so a killed creator cannot strand an
// ownerless mutex. Only unlink the unique name we inspected, never remove
// a successor's directory recursively. No git, network, CPU waits or
// process enumeration in the critical section.
export function atomic(root, change) {
  mkdirSync(root, { recursive: true })
  const dir = join(root, 'mutex')
  const key = process.pid + '-' + Date.now() + '-' + randomUUID()
  const stage = join(root, key)
  mkdirSync(stage)
  writeFileSync(join(stage, key), '')
  const until = Date.now() + 10000
  let acquired = false
  try {
    for (;;) {
      try { renameSync(stage, dir); acquired = true; break }
      catch (e) {
        if (Date.now() >= until || !['EPERM','EEXIST','ENOTEMPTY','EACCES','EBUSY'].includes(e.code)) throw e
        try {
          const [owner] = readdirSync(dir)
          if (owner) {
            const [pid, at] = owner.split('-').map(Number)
            if (!alive(pid) || (Date.now() - at > 1000 && births([{ pid }]).get(pid) > at)) {
              unlinkSync(join(dir, owner))
              rmdirSync(dir)
            }
          } else rmdirSync(dir)
        } catch {}
        pause(5)
      }
    }
    return change()
  } finally {
    const home = acquired ? dir : stage
    unlinkSync(join(home, key))
    try { rmdirSync(home) } catch (e) {
      if (!['ENOENT','ENOTEMPTY','EEXIST','EPERM','EBUSY'].includes(e.code)) throw e
    }
  }
}

export async function processorPercent(readCPU = cpus, wait = sleep) {
  const totals = () => readCPU().reduce(([sum, idle], { times }) =>
    [sum + Object.values(times).reduce((a, b) => a + b, 0), idle + times.idle], [0, 0])
  const [before, idle] = totals()
  await wait(3000)
  const [after, end] = totals()
  return after <= before ? 100 : 100 * (after - before - (end - idle)) / (after - before)
}

// Windows reuses process numbers. Query start times in one batch outside
// the mutex. A process born after registration cannot be the registrant.
// A failed lookup by itself is never evidence that work stopped.
function births(rows) {
  const pids = [...new Set(rows.flatMap(t => [t.pid, t.child]))].filter(p =>
    Number.isSafeInteger(p) && p > 0 && p !== process.pid && alive(p))
  const map = new Map()
  if (!pids.length) return map
  if (process.platform === 'win32') {
    const cmd = 'Get-Process -Id ' + pids.join(',') + ' -ErrorAction SilentlyContinue | ForEach-Object { if ($_.StartTime) { "$($_.Id) $(([DateTimeOffset]$_.StartTime).ToUnixTimeMilliseconds())" } }'
    const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd],
      { encoding: 'utf8', windowsHide: true, timeout: 2500 })
    for (const m of (r.stdout || '').matchAll(/^(\d+) (\d+)/gm)) map.set(+m[1], +m[2])
  } else {
    for (const pid of pids) {
      try {
        const start = readFileSync('/proc/' + pid + '/stat', 'utf8').split(') ').at(-1).split(' ')[19]
        map.set(pid, 'linux:' + start)
      } catch {}
    }
  }
  return map
}
function ownBirth() {
  try { return 'linux:' + readFileSync('/proc/self/stat', 'utf8').split(') ').at(-1).split(' ')[19] }
  catch { return 'node:' + performance.timeOrigin }
}
const born = ownBirth()

// Step 5 removes this bridge. Never name a particular walk's PID or
// session here: old code could break or release the others' hold with it.
export const isBridge = s => !!s?.owner.startsWith('PC places — shared browsers\n') &&
  /^session: pc-bridge-/m.test(s.owner)
function legacy(lock) {
  try { return status(lock) } catch (e) { if (e.code !== 'ENOENT') throw e; return null }
}
function bridge(lock, active) {
  const s = legacy(lock)
  if (!active) {
    if (isBridge(s)) breakLock(lock, s)
    return true
  }
  if (isBridge(s)) return beat(lock)
  if (s) return false
  return tryTake('PC places — shared browsers', lock, null, null, 'pc-bridge-' + randomUUID())
}

const sum = list => list.reduce((n, t) => n + t.places, 0)
const light = t => t.type === 'light'
const exclusive = t => t.type === 'exclusive'
const partial = t => t.type === 'live' || t.type === 'browser'
const queued = t => t.started == null
const active = t => !queued(t)
const shared = t => active(t) && !light(t) && !exclusive(t)
const running = data => data.tickets.filter(active)
const waiting = data => data.tickets.filter(queued)
const same = (a, b) => a.session !== 'unknown' && b.session !== 'unknown'
  ? a.session === b.session : a.branch !== 'unknown' && a.branch === b.branch
function capacity(t, holders) {
  if (holders.some(exclusive)) return 0
  if (light(t)) return holders.filter(light).length < LIGHT ? 1 : 0
  if (exclusive(t)) return holders.length ? 0 : PLACES
  const free = PLACES - sum(holders)
  return free >= t.wanted || partial(t) ? Math.min(free, t.wanted) : 0
}
function before(data, t) {
  const ahead = []
  for (const q of waiting(data)) {
    if (q.id === t.id) break
    if (exclusive(t) || exclusive(q) || light(t) === light(q)) ahead.push(q)
  }
  return ahead
}

// Simulate releases in time order. An unknown end blocks only work
// that actually needs those places. Never promise a time from an overrun.
function predict(data, target, history, now) {
  const holders = running(data).map(t => {
    const ms = typicalMs(t.kind, history)
    return { ...t, end: ms == null || t.started + ms < now ? Infinity : t.started + ms }
  })
  let at = now
  for (const t of [...before(data, target), target]) {
    let grant
    while (!(grant = capacity(t, holders))) {
      const end = Math.min(...holders.map(h => h.end))
      if (!Number.isFinite(end)) return null
      at = Math.max(at, end)
      holders.splice(0, holders.length, ...holders.filter(h => h.end > at))
    }
    if (t === target) return at - now
    holders.push({ ...t, places: light(t) ? 0 : grant, end: at + (typicalMs(t.kind, history) ?? Infinity) })
  }
}

export function createPC(options = {}) {
  const { lock = process.env.RAPTOR_GATE_LOCK || LOCK, now = Date.now, sample = processorPercent,
    busy = portBusy, session = mySession(), branch = branchName(process.cwd(), 'unknown', 1000),
    log = console.error, root = process.env.RAPTOR_PC_RECORD || lock + '.record' } = options
  const file = join(root, 'bookings.json')
  const identity = { branch, session }
  const history = () => [...readHistory(historyFile(lock)), ...readHistory(join(root, 'history.jsonl'))]
  const load = () => read(file) ?? { tickets: [], notes: [], sends: [] }

  function change(fn, inspect = true) {
    const old = inspect && load()
    const ids = old ? births([...old.tickets, ...old.sends]) : new Map()
    return atomic(root, () => {
      const data = load(), time = now()
      const living = (pid, token, since) => {
        if (!pid || !alive(pid)) return false
        if (pid === process.pid && token) return token === born
        const start = ids.get(pid)
        if (typeof start === 'number') return start <= since
        return !start || !token || start === token
      }
      const remove = t => {
        data.tickets = data.tickets.filter(x => x !== t)
        if (t.port && !data.tickets.some(x => x.port === t.port)) returnPort(root, t.port, t.reservation)
      }
      let s = legacy(lock)
      const held = data.tickets.find(t => exclusive(t) && active(t))
      for (const t of [...data.tickets]) {
        if (exclusive(t) && active(t) && !s?.owner.includes('pc-ticket: ' + t.id)) {
          remove(t)
          continue
        }
        if (exclusive(t) && active(t)) {
          t.last = Math.max(t.last, s.since)
          // The old owner file can be one append ahead of the record if
          // the parent died immediately after starting the next command.
          const child = Number([...s.owner.matchAll(/^child-pid: (\d+)$/gm)].at(-1)?.[1])
          if (child && child !== t.child) { t.child = child; t.childAt = time }
        }
        if (active(t) && t.type === 'live') {
          if (time - t.last < LEASE) continue
          data.notes.push({ session: t.session, branch: t.branch, text: t.kind + ': lease lapsed, places returned.' })
        } else if (active(t) && t.manual) {
          if (time - t.last <= STALE_MS) continue
        } else if (living(t.pid, t.born, t.requested) || living(t.child, null, t.childAt)) continue
        if (exclusive(t) && active(t)) {
          if (!breakLock(lock, s)) continue
          log(t.manual ? 'gatelock: broke a stale hand hold after two hours without a beat' :
            'gatelock: broke a lock whose run ended without releasing it')
          s = null
        }
        remove(t)
      }
      // An unmodified branch's exclusive is represented for this transaction
      // only. Preserve the old break-and-verify routine for an abandoned one.
      if (s && !isBridge(s) && !data.tickets.includes(held)) {
        const why = breakReason(s)
        if (inspect && why && breakLock(lock, s)) {
          log(why === 'gone' ? 'gatelock: broke a lock whose run ended without releasing it' :
            'gatelock: broke a stale lock (no sign of life for ' + Math.round(s.ageMs / 60000) + ' min)')
        } else {
          data.tickets.unshift({ legacy: true, type: 'exclusive', places: PLACES, kind: kindOf(s),
            who: s.owner.split('\n')[0], branch: s.owner.split(' — ')[0], session: /^session: (.+)$/m.exec(s.owner)?.[1],
            started: Date.parse(/^started: (.+)$/m.exec(s.owner)?.[1]) || -Infinity, last: s.since })
        }
      }
      data.sends = data.sends.filter(t => living(t.pid, t.born, t.requested) ||
        (t.attempted && time - t.attempted < 40 * 60_000))
      const result = fn(data, remove, time)
      data.tickets = data.tickets.filter(t => !t.legacy)
      write(file, data)
      if (!data.tickets.some(shared) && isBridge(legacy(lock))) bridge(lock, false)
      return result
    })
  }

  function notes() {
    const data = load()
    if (!data.notes.some(t => same(t, identity)) &&
        !data.tickets.some(t => t.type === 'live' && active(t) && now() - t.last >= LEASE)) return []
    return change(data => {
      const mine = data.notes.filter(t => same(t, identity))
      data.notes = data.notes.filter(t => !mine.includes(t))
      return mine.map(t => t.text)
    }, false)
  }

  const estimate = wanted => change((data, _, time) => predict(data, { type: 'walk', wanted }, history(), time))
  function snapshot() {
    return change((data, _, time) => {
      const lengths = history()
      const show = t => {
        const ms = typicalMs(t.kind, lengths)
        const wait = queued(t) ? predict(data, t, lengths, time) : 0
        const end = ms == null || wait == null ? null : (t.started ?? time + wait) + ms
        return { ...t, wait, end, overdue: end != null && end < time }
      }
      const held = running(data).map(show)
      return { held, free: PLACES - sum(held), reserve: RESERVE, exclusive: held.find(exclusive) ?? null,
        queue: waiting(data).map(show), bridge: held.some(shared) && isBridge(legacy(lock)),
        light: held.filter(light), ports: livePorts(root), notes: data.notes, sends: data.sends }
    })
  }

  async function request(job) {
    const type = job.type
    if (!['browser','exclusive','light','walk','live'].includes(type)) throw Error('Unknown PC job')
    const wanted = type === 'exclusive' ? PLACES : type === 'light' ? 0 : job.places ?? 1
    if (!Number.isInteger(wanted) || wanted < 0 || (!wanted && type !== 'light') ||
        wanted > (type === 'browser' ? 8 : PLACES)) throw Error('Invalid number of PC places')
    const t = { ...identity, ...job, type, wanted, places: 0, kind: job.kind === null ? null : job.kind || type, who: job.who || branch,
      pid: process.pid, born, id: randomUUID() }
    // Preserve arrival order through the CPU sample. A heavy request that
    // would queue is never allowed to block later small requests.
    const queuedHere = change((data, _, time) => {
      if (exclusive(t) && !t.wait && data.tickets.length) return false
      t.requested = t.last = time
      data.tickets.push(t)
      return true
    })
    if (!queuedHere) return { answer: 'GO-GITHUB', places: 0 }
    return retry(t.id)
  }

  async function retry(id) {
    try {
      const cpu = await sample()
      const job = load().tickets.find(t => t.id === id)
      if (!job || job.pid !== process.pid || !queued(job)) throw Error('No pending PC request')
      const ports = []
      if (!light(job) && !exclusive(job) && !job.port && cpu <= 90) {
        const taken = new Set(livePorts(root).map(t => t.port))
        for (let from = 4600; from <= 4649 && !ports.length; from += PLACES) {
          const batch = Array.from({ length: PLACES }, (_, i) => from + i).filter(p => p <= 4649 && !taken.has(p))
          const usable = await Promise.all(batch.map(async p => {
            try { return !await busy(p) } catch { return false }
          }))
          ports.push(...batch.filter((_, i) => usable[i]))
        }
      }
      return change((data, remove, time) => {
        const t = data.tickets.find(t => t.id === id)
        if (!t || active(t)) throw Error('PC request ended')
        t.last = time
        const holders = running(data)
        const granted = !before(data, t).length && cpu <= 90 && capacity(t, holders)
        const defer = () => {
          const wait = predict(data, t, history(), time)
          if (!t.wait && (exclusive(t) || (t.github && (cpu > 90 || wait == null ||
              wait > CUTOFF_MS || time - t.requested >= CUTOFF_MS)))) {
            remove(t)
            return { answer: 'GO-GITHUB', places: 0 }
          }
          return { answer: 'WAIT', id, places: 0, wait }
        }
        if (!granted) return defer()
        if (exclusive(t)) {
          if (liveLight(root).length || !tryTake(t.who, lock, t.manual ? null : t.pid, t.kind, session, id)) return defer()
          if (t.manual) t.pid = null
        } else if (!light(t)) {
          // Recover a port published just before a process died writing
          // the matching grant. An idle preview has no ticket id.
          for (const p of livePorts(root)) {
            if (p.id && !data.tickets.some(h => active(h) && h.reservation === p.id)) {
              returnPort(root, p.port, p.id)
            }
          }
          const port = claimPort(root, ports, t)
          if (!port && !t.port) return defer()
          if (!port) throw Error('This preview has no matching reservation. Run "node scripts/gatelock.mjs port" before serving the build.')
          t.port = port.port
          t.reservation = port.id
          if (!bridge(lock, true)) {
            if (!holders.some(h => h.port === t.port)) returnPort(root, t.port, t.reservation)
            delete t.port
            return defer()
          }
          if (t.type === 'live') t.pid = null
        } else {
          const count = holders.filter(light).length + liveLight(root).length
          if (count >= LIGHT) return defer()
          t.alsoLight = count
        }
        t.started = time
        t.places = light(t) ? 0 : granted
        return { ...t, answer: 'GRANTED' }
      })
    } catch (e) { close(id, false); throw e }
  }

  function touch(id, child) {
    return change((data, _, time) => {
      const t = data.tickets.find(t => t.id === id && active(t))
      if (!t || !same(t, identity) && t.pid !== process.pid) return false
      if (shared(t) && !bridge(lock, true)) return false
      if (exclusive(t) && !beat(lock)) return false
      t.last = time
      if (child) { t.child = child; t.childAt = time }
      return true
    }, false)
  }
  function close(id, passed = true) {
    return change((data, remove, time) => {
      const t = data.tickets.find(t => t.id === id && !t.legacy)
      if (!t) return
      if (active(t) && exclusive(t)) {
        if (!release(lock, passed, t.pid)) return
      } else if (active(t)) {
        const record = { kind: t.kind, ms: Math.max(0, time - t.started), started: t.started,
          ended: time, alsoLight: t.alsoLight, alsoLightEnd: running(data).filter(light).length - 1,
          passed }
        if (passed) appendFileSync(join(root, 'history.jsonl'), JSON.stringify(record) + '\n')
        if (light(t)) appendFileSync(join(root, 'light-history.jsonl'), JSON.stringify(record) + '\n')
      }
      remove(t)
    }, false)
  }

  function send(name, runs, attempted = false, dry = false) {
    return change((data, _, time) => {
      const remote = runs.filter(r => r.headBranch?.startsWith('walk/') && r.status !== 'completed')
      const names = new Set(remote.map(r => r.headBranch))
      for (const t of data.sends) names.add(t.name)
      if (names.size >= MAX_SENDS) return false
      if (!dry) data.sends.push({ name, ...identity, requested: time, pid: process.pid, born, attempted: attempted ? time : null })
      return true
    })
  }
  function updateSend(name, done) {
    change((data, _, time) => {
      const t = data.sends.find(t => t.name === name && t.pid === process.pid)
      if (!t) throw Error('Missing GitHub reservation')
      if (done) data.sends.splice(data.sends.indexOf(t), 1)
      else t.attempted = time
    }, false)
  }
  async function book(job) {
    for (const line of notes()) log(line)
    let result = await request(job)
    if (result.answer === 'WAIT') log('WAIT — ' + (job.kind || job.type))
    while (result.answer === 'WAIT') {
      // A close wakes the queue. Poll too, for process death, an old
      // branch's release, an expired lease or a quieter processor.
      await new Promise(resolve => {
        let watcher
        const wake = () => { clearTimeout(timer); watcher?.close(); resolve() }
        const timer = setTimeout(wake, 1500)
        try { watcher = watch(file, wake).on('error', wake) } catch {}
      })
      result = await retry(result.id)
    }
    return result
  }

  return { request, retry, book, snapshot, close, touch, estimate, notes, send, updateSend }
}

export function liveDriver(pc, ticket) {
  let current = ticket, pending, closed = false, timer
  function arm() {
    clearTimeout(timer)
    // Release the old folder even if only an old-branch waiter is polling it.
    timer = setTimeout(() => pc.snapshot(), LEASE + 1)
    timer.unref()
  }
  arm()
  const press = async () => {
    if (closed) throw Error('Live walk ended.')
    if (!pc.touch(current.id)) {
      current = await pc.book({ type: 'live', kind: ticket.kind, places: ticket.places, port: ticket.port, resume: true })
      if (closed || current.answer !== 'GRANTED' || current.places !== ticket.places) {
        if (current.id) pc.close(current.id, false)
        throw Error('Live booking lapsed. Restart with the available walkers.')
      }
    }
    arm()
    return current
  }
  // A click and a screenshot may arrive together after the same pause.
  const ensure = () => pending ??= press().finally(() => { pending = undefined })
  ensure.close = (passed = true) => {
    closed = true
    clearTimeout(timer)
    pc.close(current.id, passed)
  }
  return ensure
}

// The old folder represents the entire exclusive, including the builds
// it starts. Never inherit by a matching branch from an automatic hold.
export function ownExclusive() {
  const s = legacy(process.env.RAPTOR_GATE_LOCK || LOCK)
  if (!s || isBridge(s) || breakReason(s)) return false
  const holder = /^holder-pid: (\d+)$/m.exec(s.owner)?.[1]
  return holder ? holder === process.env.RAPTOR_GATE_HOLDER :
    mayBeat(s, mySession(), branchName(process.cwd(), 'unknown', 500))
}
export function requireExclusive(command) {
  if (process.env.CI === undefined && !ownExclusive()) {
    console.error('Run node scripts/gatelock.mjs exec "<branch> — checks" -- ' + command)
    process.exit(1)
  }
}

export async function startJob(job, pc = createPC()) {
  const t = await pc.book(job)
  if (t.answer === 'GO-GITHUB') throw Error('GO-GITHUB — use the pull request checks, or gatelock.mjs exec with --wait.')
  const timer = setInterval(() => pc.touch(t.id), BEAT_MS)
  timer.unref()
  const exit = code => finish(code === 0)
  let closed = false
  function finish(ok = true) {
    if (closed) return
    closed = true
    clearInterval(timer)
    process.off('exit', exit)
    pc.close(t.id, ok)
  }
  process.once('exit', exit)
  return { ...t, finish, child: pid => pc.touch(t.id, pid) }
}

export async function startLightJob(kind, pc) {
  if (process.env.CI !== undefined || ownExclusive()) return
  if (kind === 'build' && process.env.RAPTOR_BUILD_TICKET) {
    const data = read(join(process.env.RAPTOR_PC_RECORD || LOCK + '.record', 'bookings.json'))
    if (data?.tickets.some(t => active(t) && light(t) && t.kind === kind &&
      t.id === process.env.RAPTOR_BUILD_TICKET && t.pid === process.ppid)) return
  }
  return (await startJob({ type: 'light', kind }, pc)).finish
}

export function browserRequest(args, workers) {
  // Playwright positional arguments are regex filters. Only a literal
  // single filename known to select one file may use shared places.
  const files = []
  for (let i = 0; i < args.length; i++) {
    const word = args[i]
    if (/^(--project|--workers|-j|-g|--grep|--grep-invert|--reporter|--timeout|--retries|--repeat-each|--output|--shard)$/.test(word)) { i++; continue }
    // Unknown flags can consume the only apparent filename as a value.
    if (word.startsWith('-')) {
      if (word.includes('=') || /^(--headed|--fully-parallel|--forbid-only|--quiet|--debug|--last-failed|--no-deps|--pass-with-no-tests|-x|-j\d+)$/.test(word)) continue
      return { type: 'exclusive', kind: 'browser suite' }
    }
    files.push(word.replace(/:\d+(:\d+)?$/, ''))
  }
  const path = files[0]
  if (files.length === 1 && /^(?:\.\/)?(?:e2e\/)?[\w-]+\.spec\.ts$/.test(path)) {
    const matches = readdirSync(join(dirnameOfScript(), '..', 'e2e'), { recursive: true })
      .filter(f => f.endsWith('.spec.ts') && new RegExp(basename(path), 'i').test(f))
    if (matches.length === 1) return { type: 'browser', kind: 'browser ' + matches[0], places: Math.min(8, workers) }
  }
  return { type: 'exclusive', kind: 'browser suite' }
}
function dirnameOfScript() { return fileURLToPath(new URL('.', import.meta.url)) }

// Use Node for the actual tools. No shell gets to split a test name or
// expand arguments. The child is counted even if its parent is stopped.
async function runNode(file, args, hold) {
  return new Promise((resolve, reject) => {
    const env = { ...process.env }
    if (hold?.type === 'light') env.RAPTOR_BUILD_TICKET = hold.id
    if (hold?.type === 'exclusive') env.RAPTOR_GATE_HOLDER = String(process.pid)
    const child = spawn(process.execPath, [file, ...args], { stdio: 'inherit', windowsHide: true, env })
    child.once('error', reject)
    child.once('close', code => resolve(code ?? 1))
    if (child.pid) hold?.child(child.pid)
  })
}

async function build(args, parent) {
  const hold = parent || (process.env.CI === undefined && !ownExclusive()
    ? await startJob({ type: 'light', kind: 'build' }) : undefined)
  let code = 1
  try {
    code = await runNode(resolve('node_modules/typescript/bin/tsc'), ['-b'], hold) ||
      await runNode(resolve('node_modules/vite/bin/vite.js'), ['build', ...args], hold)
    return code
  } finally { if (!parent) hold?.finish(code === 0) }
}

// Playwright starts its webServer plugin BEFORE globalSetup. On the PC
// own the preview here instead. Workers reload the config, hence E2E_PORT.
export default async function setupBrowser(config, deps = {}) {
  if (process.env.CI !== undefined) return
  const job = browserRequest(deps.args ?? process.argv.slice(3), config.workers)
  const inside = ownExclusive()
  let hold, server
  const cleanup = async ok => {
    try { await server?.close() } finally { hold?.finish(ok) }
  }
  try {
    if (!inside && exclusive(job)) hold = await startJob(job, deps.pc)
    if (await (deps.build ?? build)([], hold)) throw Error('Browser build failed')
    if (!inside && !exclusive(job)) hold = await startJob(job, deps.pc)
    const port = hold?.port || Number(process.env.E2E_PORT || 4173)
    if (!exclusive(job)) config.workers = Math.min(job.places, hold?.places ?? job.places)
    process.env.E2E_PORT = String(port)
    const preview = deps.preview ?? (await import('vite')).preview
    server = await preview({ configFile: false, preview: { port, strictPort: true } })
    for (const project of config.projects) project.use.baseURL = 'http://localhost:' + port + '/'
    return () => cleanup(!process.exitCode)
  } catch (e) { await cleanup(false); throw e }
}

async function main([verb, ...args]) {
  if (verb === 'build') return build(args)
  if (verb === 'ci' || verb === 'install') {
    const hold = process.env.CI === undefined && !ownExclusive()
      ? await startJob({ type: 'light', kind: 'install' }) : undefined
    let code = 1
    try {
      // Under npm use its exact CLI. A clean checkout can also run this
      // script directly before node_modules exists.
      const cli = process.env.npm_execpath || join(process.execPath, '..', 'node_modules/npm/bin/npm-cli.js')
      if (!existsSync(cli)) throw Error('Run npm run pc -- ' + verb)
      code = await runNode(cli, [verb, ...args], hold)
      return code
    } finally { hold?.finish(code === 0) }
  }
  throw Error('Run node scripts/pc-places.mjs build | ci | install')
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code },
    e => { console.error(e.message); process.exitCode = 1 })
}
