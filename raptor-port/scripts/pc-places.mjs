// [PC-PLACES] D3993, D3994, D4000. No app or npm dependency: this must
// also run before npm ci and from the guard in a different checkout.
import { supervised } from './pc-worker.mjs'
import { cpus } from 'node:os'
import { randomUUID } from 'node:crypto'
import { join, basename, resolve } from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync,
  rmdirSync, unlinkSync, watch, writeFileSync } from 'node:fs'
import { hostCommand, LockUnavailable, LOCK, BEAT_MS, STALE_MS, status, tryTake, beat, mayBeat, branchName, mySession, kindOf,
  breakReason, breakLock, portBusy, typicalMs, readHistory, historyFile, release } from './gatelock.mjs'
import { livePorts, liveLight, claimPort, returnPort } from './pc-record.mjs'

export const PLACES = 12, RESERVE = 2, LIGHT = 4, CUTOFF_MS = 150_000, MAX_SENDS = 2
const LEASE = 12 * 60_000
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const alive = pid => {
  try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' }
}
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

// Publish a populated directory so a killed creator cannot strand an
// ownerless mutex. Only unlink the unique name we inspected, never remove
// a successor's directory recursively. No git, network, CPU waits or
// process enumeration in the critical section.
export function atomic(root, change, quick = false) {
  mkdirSync(root, { recursive: true })
  const dir = join(root, 'mutex')
  function recover(checkBirth = false) {
    try {
      const [owner] = readdirSync(dir)
      // The owner unlinks only after its change. Even a quick renewal
      // can rmdir the empty directory. A successor publishes nonempty.
      if (owner) {
        const [pid, stamp] = owner.split('-').map(Number)
        if (alive(pid)) {
          // One check before waiting, never in the loop or on a driver's clock.
          if (!checkBirth || Date.now() - stamp < 5000 || !(births([{pid}]).get(pid) > stamp)) return
        }
        unlinkSync(join(dir, owner))
      }
      rmdirSync(dir)
    } catch {} // another contender may already have removed the directory
  }
  if (existsSync(dir)) {
    recover(!quick)
    if (quick && existsSync(dir)) return undefined
  }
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
        if (quick) return undefined
        recover()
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
// A driver that already redeemed this wave can continue with ordinary
// admissions after the last reserved place is spent or returned.
const redeemed = new Map()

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
  if (isBridge(s)) {
    if (beat(lock)) return true
    if (isBridge(legacy(lock))) throw hostCommand()
    return false
  }
  if (s) return false
  return tryTake('PC places — shared browsers', lock, null, null, 'pc-bridge-' + randomUUID())
}

const sum = list => list.reduce((n, t) => n + t.places, 0)
const light = t => t.type === 'light'
const exclusive = t => t.type === 'exclusive'
const partial = t => t.type === 'live' || t.type === 'browser'
const queued = t => t.started == null
const active = t => !queued(t)
// A sandboxed light job still counts in the record, but cannot renew
// the bridge or keep another job's bridge alive after that job finishes.
const usesBridge = t => active(t) && !exclusive(t) && !(light(t) && t.recordOnly)
const running = data => data.tickets.filter(active)
const waiting = data => data.tickets.filter(queued)
const same = (a, b) => a.session !== 'unknown' && b.session !== 'unknown'
  ? a.session === b.session : a.branch !== 'unknown' && a.branch === b.branch
function capacity(t, holders) {
  if (holders.some(exclusive)) return 0
  if (light(t)) return holders.filter(light).length < LIGHT ? 1 : 0
  if (exclusive(t)) return holders.length ? 0 : PLACES
  const free = PLACES - sum(holders)
  const unit = t.perWorker || 1
  const fits = Math.floor(Math.min(free, t.wanted) / unit) * unit
  return free >= t.wanted || partial(t) ? fits : 0
}
function before(data, t) {
  const ahead = []
  const extending = !exclusive(t) && running(data).some(h => (h.ownerPid || h.pid) === t.pid && h.born === t.born && same(h,t))
  for (const q of waiting(data)) {
    if (q.id === t.id) break
    // Everything waiting behind this exclusive depends on the holder
    // finishing. A further browser cannot wait behind that entire line.
    if (exclusive(q) && extending && !light(t)) break
    if (exclusive(q) && light(t) && !q.draining) continue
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

function appendHistory(path, record) {
  appendFileSync(path, JSON.stringify(record) + '\n')
  const lines = sharing(() => readFileSync(path, 'utf8')).trimEnd().split('\n')
  if (lines.length > 500) sharing(() => writeFileSync(path, lines.slice(-400).join('\n') + '\n'))
}

export function createPC(options = {}) {
  const { lock = process.env.RAPTOR_GATE_LOCK || LOCK, now = Date.now, sample = processorPercent,
    busy = portBusy, session = mySession(), branch = branchName(process.cwd(), 'unknown', 1000),
    log = console.error, root = process.env.RAPTOR_PC_RECORD || lock + '.record' } = options
  const file = join(root, 'bookings.json')
  const identity = { branch, session }
  const history = () => [...readHistory(historyFile(lock)), ...readHistory(join(root, 'history.jsonl'))]
  const load = quick => read(file,quick) ?? { tickets: [], notes: [], sends: [] }

  function change(fn, inspect = true, quick = false) {
    const old = inspect && load()
    const ids = old ? births([...old.tickets.filter(t => !t.pool), ...old.sends]) : new Map()
    return atomic(root, () => {
      const data = load(quick), time = now()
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
      data.notes = data.notes.filter(n => time - (n.at ?? 0) < 7 * 86400000)
      let s = legacy(lock)
      // An old branch may be suspended between mkdir and writing owner.txt.
      // Elapsed time cannot prove that writer won't resume.
      const held = data.tickets.find(t => exclusive(t) && active(t))
      for (const t of [...data.tickets]) {
        if (queued(t) && time - t.last >= 30 * 60_000) { remove(t); continue }
        if (active(t) && t.pool) {
          if (time - t.started >= 60000) remove(t)
          continue
        }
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
          data.notes.push({ at: time, session: t.session, branch: t.branch, text: t.kind + ': lease lapsed, places returned.' })
        } else if (active(t) && t.manual) {
          if (time - t.last <= STALE_MS) continue
        } else if (living(t.pid, t.born, t.registered ?? t.requested) || living(t.child, null, t.childAt)) continue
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
        const why = s.owner !== '(no owner.txt)' && breakReason(s)
        if (inspect && why && breakLock(lock, s)) {
          log(why === 'gone' ? 'gatelock: broke a lock whose run ended without releasing it' :
            'gatelock: broke a stale lock (no sign of life for ' + Math.round(s.ageMs / 60000) + ' min)')
        } else {
          data.tickets.unshift({ legacy: true, type: 'exclusive', places: PLACES, kind: kindOf(s),
            who: s.owner.split('\n')[0], branch: s.owner.split(' — ')[0], session: /^session: (.+)$/m.exec(s.owner)?.[1],
            started: Date.parse(/^started: (.+)$/m.exec(s.owner)?.[1]) || -Infinity, last: s.since })
        }
      }
      // An uncertain dispatch is reconciled only against a fresh remote list in send().
      data.sends = data.sends.filter(t => t.attempted != null ||
        (time - t.requested < 5 * 60_000 && living(t.pid, t.born, t.requested)))
      const result = fn(data, remove, time)
      data.tickets = data.tickets.filter(t => !t.legacy)
      write(file, data, quick)
      if (!data.tickets.some(usesBridge) && isBridge(legacy(lock))) bridge(lock, false)
      return result
    }, quick)
  }

  function notes() {
    const data = load()
    const s = legacy(lock)
    const sweep = isBridge(s) && s.ageMs >= 3 * BEAT_MS
    if (!sweep && !data.notes.some(t => same(t, identity)) &&
        !data.tickets.some(t => t.type === 'live' && active(t) && now() - t.last >= LEASE)) return []
    return change(data => {
      const mine = data.notes.filter(t => same(t, identity))
      data.notes = data.notes.filter(t => !mine.includes(t))
      return mine.map(t => t.text)
    }, sweep)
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
        queue: waiting(data).map(show), bridge: held.some(usesBridge) && isBridge(legacy(lock)),
        light: held.filter(light), ports: livePorts(root), notes: data.notes, sends: data.sends }
    })
  }

  async function request(job) {
    const type = job.type
    if (!['browser','exclusive','light','walk','live'].includes(type)) throw Error('Unknown PC job')
    const wanted = type === 'exclusive' ? PLACES : type === 'light' ? 0 : job.places ?? 1
    if (!Number.isInteger(wanted) || wanted < 0 || (!wanted && type !== 'light') ||
        wanted > (type === 'browser' ? 8 : PLACES)) throw Error('Invalid number of PC places')
    if ((job.booking || job.noPort || job.pool) && (type !== 'walk' || (job.booking && (job.pool || wanted !== 1))))
      throw Error('Invalid walk reservation')
    const t = { ...identity, ...job, type, wanted, places: 0, kind: job.kind === null ? null : job.kind || type, who: job.who || branch,
      pid: process.pid, born, id: randomUUID() }
    // Preserve arrival order through the CPU sample. A heavy request that
    // would queue is never allowed to block later small requests.
    const queuedHere = change((data, _, time) => {
      if (exclusive(t) && t.github && !t.wait && data.tickets.length) return false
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
      if (!light(job) && !exclusive(job) && !job.pool && !job.noPort && !job.port && cpu <= 90) {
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
        const pool = t.booking && holders.find(h => h.pool && h.id === t.booking && same(h,t))
        if (t.booking && !pool) {
          const driver = redeemed.get(t.booking)
          if (!driver || !same(driver,t)) throw Error('Walk reservation expired or used. Run walk-send again.')
          delete t.booking
        }
        const ready = !before(data, t).length && cpu <= 90
        // Promote the first eligible exclusive after one cutoff. Only
        // then, with all walks finished, stop refilling the light lane.
        // Its normal renewal/death checks still bound the drain.
        if (exclusive(t) && ready && time - t.requested >= CUTOFF_MS && holders.every(light)) t.draining = true
        const granted = pool ? (cpu <= 90 && !holders.some(exclusive) ? 1 : 0) : ready && capacity(t, holders)
        const defer = () => {
          const wait = predict(data, t, history(), time)
          if (!t.wait && t.github && (exclusive(t) || cpu > 90 || wait == null ||
              wait > CUTOFF_MS || time - t.requested >= CUTOFF_MS)) {
            remove(t)
            return { answer: 'GO-GITHUB', places: 0 }
          }
          return { answer: 'WAIT', id, places: 0, wait }
        }
        if (!granted && pool) throw Error('PC busy again. Run walk-send again for the remaining groups.')
        if (!granted) return defer()
        if (exclusive(t)) {
          if (liveLight(root).length || !tryTake(t.who, lock, t.manual ? null : t.pid, t.kind, session, id)) return defer()
          if (t.manual) t.pid = null
        } else if (light(t)) {
          const count = holders.filter(light).length + liveLight(root).length
          if (count >= LIGHT) return defer()
          try {
            if (!bridge(lock, true)) return defer()
          } catch (e) {
            if (!(e instanceof LockUnavailable)) throw e
            t.recordOnly = true
            log('The old lock was not held. This light job counts in the PC record only.')
          }
          t.alsoLight = count
        } else if (t.pool || t.noPort) {
          if (!bridge(lock, true)) return defer()
        } else {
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
          if (!bridge(lock, true)) {
            if (port.id === t.id) returnPort(root, port.port, port.id)
            return defer()
          }
          t.port = port.port
          t.reservation = port.id
          if (t.type === 'live') { t.ownerPid = t.pid; t.pid = null }
        }
        if (pool) {
          redeemed.set(pool.id,identity)
          t.registered = t.requested
          t.requested = pool.requested
          t.github = pool.github
          if (!--pool.places) remove(pool)
        }
        t.started = time
        t.places = light(t) ? 0 : granted
        return { ...t, answer: 'GRANTED' }
      })
    } catch (e) { close(id, false); throw e }
  }

  function touch(id, child) {
    try { return renew(id, child) }
    catch (e) {
      if (child || !sharedFileError(e)) throw e
      log('PC record busy. Retrying the renewal on the next beat.')
      return undefined
    }
  }
  function renew(id, child) {
    // A periodic renewal can miss a tick. Never stall a walk waiting for another writer.
    const quick = !child
    return change((data, _, time) => {
      const t = data.tickets.find(t => t.id === id && active(t))
      if (!t || !same(t, identity) && t.pid !== process.pid) return false
      if (usesBridge(t) && !bridge(lock, true)) return false
      if (exclusive(t) && !beat(lock)) return false
      t.last = time
      if (child) { t.child = child; t.childAt = time }
      return true
    }, false, quick)
  }
  function confirmed(ticket, ended) {
    if (!existsSync(file)) return
    atomic(root, () => appendHistory(join(root,'history.jsonl'), { kind: ticket.kind, ms: ended-ticket.started,
      started: ticket.started, ended, passed: true }))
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
        const append = name => appendHistory(join(root,name), record)
        if (passed) append('history.jsonl')
        if (light(t)) append('light-history.jsonl')
      }
      remove(t)
    }, false)
  }

  function send(name, runs, attempted = false, dry = false) {
    return change((data, _, time) => {
      const remote = runs.filter(r => r.headBranch?.startsWith('walk/') && r.status !== 'completed')
      const names = new Set(remote.map(r => r.headBranch))
      if (!dry) data.sends = data.sends.filter(t => t.attempted == null ||
        time - t.attempted < 40 * 60_000 || names.has(t.name))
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
    if (result.answer === 'GRANTED') log('GRANTED — ' + (job.kind || job.type) + ' · ' +
      (result.places || 1) + (light(job) ? ' light place' : ' browser places') + (result.port ? ' · port ' + result.port : ''))
    return result
  }

  return { now, confirmed, request, retry, book, snapshot, close, touch, estimate, notes, send, updateSend }
}

export function liveDriver(pc, ticket) {
  let current = ticket, pending, closed = false, timer, renewed = pc.now()
  function arm() {
    clearTimeout(timer)
    // Release the old folder even if only an old-branch waiter is polling it.
    timer = setTimeout(() => { try { pc.snapshot() } catch (e) { console.error(e.message) } }, LEASE + 1)
    timer.unref()
  }
  arm()
  const press = async () => {
    if (closed) throw Error('Live walk ended.')
    if (pc.now() - renewed < 3000) return current
    let held
    do {
      held = pc.touch(current.id)
      if (held === undefined) await sleep(10)
      if (closed) throw Error('Live walk ended.')
    } while (held === undefined)
    if (!held) {
      current = await pc.book({ type: 'live', kind: ticket.kind, places: ticket.places, port: ticket.port, resume: true })
      if (closed || current.answer !== 'GRANTED' || current.places !== ticket.places) {
        if (current.id) pc.close(current.id, false)
        throw Error('Live booking lapsed. Restart with the available walkers.')
      }
    }
    renewed = pc.now()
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
  const timer = setInterval(() => {
    try { pc.touch(t.id) }
    catch (e) { console.error('Heartbeat failed, retrying next beat: ' + e.message) }
  }, BEAT_MS)
  timer.unref()
  const exit = code => finish(code === 0 && !['browser','walk','exclusive'].includes(t.type))
  let recorded = false
  function completed() {
    if (recorded || exclusive(t)) return
    recorded = true
    const ended = pc.now()
    process.once('exit', code => {
      if (code === 0) try { pc.confirmed(t, ended) } catch (e) { console.error(e.message) }
    })
  }
  let closed = false
  function finish(ok = true) {
    if (closed) return
    closed = true
    clearInterval(timer)
    process.off('exit', exit)
    pc.close(t.id, ok)
  }
  process.once('exit', exit)
  return { ...t, finish, completed, child: pid => pc.touch(t.id, pid) }
}

export async function startLightJob(kind, pc) {
  if (process.env.CI !== undefined || ownExclusive()) return
  if (kind === 'build' && process.env.RAPTOR_BUILD_TICKET) {
    const data = read(join(process.env.RAPTOR_PC_RECORD || LOCK + '.record', 'bookings.json'))
    if (data?.tickets.some(t => active(t) && light(t) && t.kind === kind &&
      t.id === process.env.RAPTOR_BUILD_TICKET && (t.pid === process.ppid || t.child === process.ppid))) return
  }
  return (await startJob({ type: 'light', kind }, pc)).finish
}

export function browserRequest(args, workers) {
  // Playwright positional arguments are regex filters. Only a literal
  // single filename known to select one file may use shared places.
  const files = []
  for (let i = 0; i < args.length; i++) {
    const word = args[i]
    if (/^(--project|--workers|-j|-g|--grep|--grep-invert|--reporter|--timeout|--retries|--repeat-each|--output|--trace|--shard)$/.test(word)) { i++; continue }
    // Unknown flags can consume the only apparent filename as a value.
    if (word.startsWith('-')) {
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
      return { type: 'browser', kind: 'browser ' + matches[0], perWorker,
        places: Math.min(8, workers * perWorker) }
    }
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
    if (args[0] === 'install' || args[0] === 'ci') {
      env.RAPTOR_INSTALL_TICKET = hold?.id || env.RAPTOR_GATE_HOLDER || 'exclusive'
    }
    if (hold?.type === 'exclusive') env.RAPTOR_GATE_HOLDER = String(process.pid)
    const child = hold
      ? supervised(process.execPath, [file,...args], { env }, p => hold.child(p.pid))
      : spawn(process.execPath, [file, ...args], { stdio: 'inherit', windowsHide: true, env })
    child.once('error', reject)
    child.once('close', code => resolve(code ?? 1))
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
    if (!exclusive(job)) config.workers = Math.floor(Math.min(job.places, hold?.places ?? job.places) / job.perWorker)
    process.env.E2E_PORT = String(port)
    const preview = deps.preview ?? (await import('vite')).preview
    server = await preview({ configFile: false, preview: { port, strictPort: true } })
    for (const project of config.projects) project.use.baseURL = 'http://localhost:' + port + '/'
    // Teardown runs before the runner has a verdict. Record only a confirmed pass.
    return async () => {
      await cleanup(false)
      hold?.completed()
    }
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
