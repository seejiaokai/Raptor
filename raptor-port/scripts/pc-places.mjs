// D3994, D4000, D4020. Only current holders are stored. Waiters retry.
// No project dependencies here: npm ci can start from an empty checkout.
import { cpus, tmpdir } from 'node:os'
import { createServer, connect } from 'node:net'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { join, basename, resolve } from 'node:path'
import { spawn, execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync,
  rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { LOCK, STALE_MS, status, breakLock, branchName, mySession, membership, portBusy,
  take, keepBeating, releaseIfMine, typicalMs, readHistory } from './gatelock.mjs'
import { livePorts, liveLight, claimPort, returnPort } from './pc-record.mjs'

const PLACES = 12, RESERVE = 2, LIGHT = 4, TEST = 8
const MINUTE = 60_000
const EXPIRY = 15 * MINUTE
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
const sharedFileError = e => ['EPERM','EACCES','EBUSY'].includes(e.code)
const read = file => {
  try { return JSON.parse(readFileSync(file, 'utf8')) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
}
const write = (file, data) => {
  const tmp = file + '.' + randomUUID()
  writeFileSync(tmp, JSON.stringify(data))
  try { renameSync(tmp, file) }
  catch (e) { try { unlinkSync(tmp) } catch {}; throw e }
}

// A writer's PID can be recycled. Compare its process start with the
// recorded start, never infer death just from time spent in the writer.
const started = Math.round(performance.timeOrigin)
const checking = new Set()
function abandoned(pid, birth, path) {
  if (pid === process.pid) return birth && birth !== started
  try { process.kill(pid,0) } catch (e) { return e.code === 'ESRCH' }
  if (!birth || checking.has(path)) return false
  // Only investigate prolonged contention. Do not run a synchronous
  // system query on the walk driver. The unique path cannot be reused.
  const info = statSync(path,{throwIfNoEntry:false})
  if (!info || Date.now()-info.mtimeMs < 500) return false
  checking.add(path)
  const windows = process.platform === 'win32'
  execFile(windows ? 'powershell.exe' : 'ps', windows
    ? ['-NoProfile','-NonInteractive','-Command','[DateTimeOffset]::new((Get-Process -Id '+pid+').StartTime).ToUnixTimeMilliseconds()']
    : ['-p',String(pid),'-o','lstart='], {windowsHide:true,timeout:3000}, (err,out) => {
      checking.delete(path)
      if (!err && (windows ? Number(out) : Date.parse(out)) > birth) {
        try { rmdirSync(path) } catch {}
      }
    })
  return false
}

// Publish a non-empty directory in one rename. Never take over by age.
// A dead writer's unique child can only be removed from its own directory.
// rmdir on the parent cannot remove a new owner's non-empty directory.
export function tryWriter(root, name) {
  const lock = join(root, name + '.lock')
  const remove = path => {
    try { rmdirSync(path) }
    catch (e) { if (!['ENOENT','ENOTEMPTY','EEXIST'].includes(e.code)) throw e }
  }
  let owners
  try { owners = readdirSync(lock) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
  if (owners) {
    for (const owner of owners) {
      const id = /^(\d+)-(?:(\d+)-)?[\da-f-]{36}$/.exec(owner)
      if (!id) throw Error('Unknown PC writer')
      if (!abandoned(Number(id[1]),Number(id[2]),join(lock,owner))) return
      remove(join(lock,owner))
    }
    remove(lock)
  }
  const owner = process.pid + '-' + started + '-' + randomUUID()
  const stage = lock + '.' + owner
  mkdirSync(join(stage,owner), { recursive:true })
  try {
    renameSync(stage,lock)
    // Once published, no cleanup failure can replay or undo the change.
    return function release(attempt = 0) {
      try { remove(join(lock,owner)); remove(lock) }
      catch (e) {
        if (!attempt) return release(1)
        if (attempt === 10) console.error('Still releasing PC writer: '+e.message)
        setTimeout(release,Math.min(200,attempt*10),attempt+1).unref()
      }
    }
  } catch (e) {
    remove(join(stage,owner))
    remove(stage)
    if (!existsSync(lock) && !['EEXIST','ENOTEMPTY'].includes(e.code)) throw e
  }
}

class WriterBusy extends Error {}
export function atomic(root, change, quick = false, end = performance.now() + 100) {
  for (;;) {
    const release = tryWriter(root, 'writer')
    if (release) {
      try { return change() } finally { release() }
    }
    if (quick) return
    if (performance.now() >= end) throw new WriterBusy('PC record busy')
    pause(4)
  }
}

class InvalidBooking extends Error {
  code = 'INVALID_BOOKING'
}

export const sharedLock = s => s?.owner.startsWith('PC places — shared browsers\n') &&
  /^session: pc-bridge-/m.test(s.owner)

// D4020 changeover only. FULL is no longer launched. While its final jobs
// drain, re-read their last refresh, never copy them into SIMPLE's tickets.
function changeover(root, lock, time, ports) {
  const file = join(root, 'bookings.json')
  const old = read(file)
  const active = (old?.tickets ?? []).filter(t => t.started != null && time - t.last < EXPIRY)
  for (const p of ports) {
    if (p.id && !p.automatic && !active.some(t => (t.reservation ?? t.id) === p.id))
      returnPort(root, p.port, p.id)
  }
  if (!active.length) {
    // Admission handles an unreadable heavy owner separately from place storage.
    let s
    try { s = status(lock) } catch {}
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

// A clearly idle PC can admit a browser within one driver tick. Near
// the ceiling use the full three-second measurement, as for status.
async function admissionCPU() {
  const first = await processorPercent(cpus, () => sleep(40))
  return first < 50 ? first : processorPercent()
}

export function createPC(options = {}) {
  const { lock = process.env.RAPTOR_GATE_LOCK || LOCK, root = process.env.RAPTOR_PC_RECORD || lock + '.record',
    now = Date.now, sample = admissionCPU, busy = portBusy, log = console.error,
    session = mySession(), branch = branchName(process.cwd(), 'unknown', 80) } = options
  const file = join(root, 'places.json')
  const history = join(root, 'history.jsonl')

  // Driver writes try once. Synchronous status and drain have a short bound.
  function update(change, quick = false, end) {
    const result = atomic(root, () => {
      const data = read(file) ?? { tickets: [] }
      if (!Array.isArray(data.tickets) || data.tickets.some(t =>
        !Number.isFinite(t.last) || !Array.isArray(t.numbers) || t.numbers.length !== t.places))
        throw Error('Invalid place record')
      const time = now()
      const held = data.tickets.filter(t => time - t.last < EXPIRY)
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
      if (held.length !== data.tickets.length || JSON.stringify(held) !== before)
        write(file, { tickets: held })
      return result
    }, quick, end)
    // Publication AND release can pause. Never renew a discarded ticket
    // from a cached copy. The caller must compete again for those places.
    if (result?.answer === 'GRANTED' && now()-result.last >= MINUTE) {
      const renewed = update((held,time)=>{
        const t = held.find(t=>t.id===result.id)
        if (t) t.last = time
        return t
      },false,end)
      if (!renewed) return {answer:'RETRY'}
      if (now()-renewed.last >= MINUTE) throw Error('Could not refresh delayed booking')
      result.last = renewed.last
    }
    return result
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

  // Remove both directions together with [LW-TESTS-SETTLE-SWEEP].
  const gridConflict = (job,held) => held.some(t =>
    job.grid && t.type === 'walk' || job.type === 'walk' && t.grid)

  function admission(job, initial = false) {
    const { member, live, inside } = membership(() => status(lock,true), process.env.RAPTOR_GATE_HOLDER, log)
    if (inside) return {answer:'INHERITED'}
    if (member === null) return job.kind === 'build' ? undefined : {answer:'WAIT'}
    if (!live || (initial && sharedLock(live))) return
    const who = live.owner.split('\n')[0]
    if (job.kind === 'build' && !/^holder-pid: [1-9]\d*$/m.test(live.owner)) {
      log('Cannot confirm a heavy run by ' + who + '. Continuing the build.')
      return
    }
    return {answer:'WAIT', who}
  }

  async function request(job, retry = true) {
    const { type, kind = type, grid = false } = job
    const light = type === 'light'
    const wanted = light ? 0 : job.places ?? 1
    if (!light && (!Number.isInteger(wanted) || wanted < 1 || wanted > PLACES)) throw new InvalidBooking('Expected 1–12 browsers')
    const wait = { answer:'WAIT' }
    // Recheck the old shared hold inside update, after changeover.
    const blocked = admission(job,true)
    if (blocked) return blocked
    if (!light && await sample() > 90) return wait
    const candidates = []
    if (!light && !job.port) {
      const taken = new Set(livePorts(root).map(t => t.port))
      for (let p = 4600; p <= 4649 && !candidates.length;) {
        const batch = []
        // Probe a few alternatives for simultaneous takers. Probing all
        // twelve together used nearly the whole tick on Windows.
        while (p <= 4649 && batch.length < 4) {
          if (!taken.has(p)) batch.push(p)
          p++
        }
        const used = await Promise.all(batch.map(port => busy(port)))
        candidates.push(...batch.filter((_,i) => !used[i]))
      }
    }
    const end = performance.now()+165
    for (;;) {
      let claimed
      const admit = (held, time, previous) => {
        // A heavy run takes the old lock BEFORE draining under this same mutex.
        // Either we see it here or it sees us when it first checks for work.
        const blocked = admission(job)
        if (blocked) return blocked
        const state = describe(held, previous)
        if (light && state.light.length >= LIGHT) return wait
        if (gridConflict(job,state.held)) return wait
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
      }
      try {
        const result = update(admit,false,0)
        if (result.answer !== 'RETRY') return result
        return retry ? request(job,false) : wait
      } catch (e) {
        if (claimed) returnPort(root, claimed.port, claimed.id)
        if (e instanceof InvalidBooking) throw e
        if (performance.now() >= end) {
          if (e instanceof WriterBusy) return wait
          throw e
        }
        await sleep(12)
      }
    }
  }

  async function book(job) {
    let report = 0
    const end = now() + STALE_MS
    for (;;) {
      let ticket
      try { ticket = await request(job) }
      catch (e) {
        if (e instanceof InvalidBooking) throw e
        ticket = admission(job)
        // A port failure need not hide an existing walk or grid booking.
        if (!ticket && job.type !== 'light') {
          try {
            const held = read(file)?.tickets.filter(t=>now()-t.last < EXPIRY) ?? []
            if (gridConflict(job,held)) ticket = {answer:'WAIT'}
          } catch {} // The places themselves are unreadable. Warn below.
        }
        if (!ticket) {
          log('Running '+(job.kind || job.type)+' uncounted: '+e.message)
          return {answer:'UNCOUNTED'}
        }
      }
      if (ticket.answer !== 'WAIT') {
        if (ticket.places) log('GRANTED ' + ticket.places + ' places, port ' + ticket.port)
        return ticket
      }
      if (job.type !== 'light' && now() >= end) throw new InvalidBooking('PC still occupied. Retry the command.')
      if (now() >= report) {
        log('WAIT — '+(job.kind || job.type)+' waiting for '+(ticket.who || 'a free place'))
        report = now()+MINUTE
      }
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
  async function close(id, passed = true, owner = false) {
    const remove = held => {
      const i = held.findIndex(t => t.id === id)
      if (i < 0) return
      const [t] = held.splice(i, 1)
      if (t.port) returnPort(root, t.port, id)
      return t
    }
    // Retry only until publication. History and writer cleanup are separate.
    const end = performance.now() + (owner ? 500 : 210)
    let ticket
    for (;;) {
      try { ticket = update(remove,false,0); break }
      catch (e) {
        if (performance.now() >= end || !(sharedFileError(e) || e instanceof WriterBusy)) throw e
        await sleep(10)
      }
    }
    if (ticket && (passed || ticket.type === 'light')) record(ticket,passed)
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
    const end = now() + STALE_MS
    while (update((held, _, previous) => held.length || previous.length || liveLight(root,true).length)) {
      if (now() >= end) throw Error('PC still occupied. Retry the heavy command.')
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
  return { request, book, snapshot, drain, touch, close, estimate, log, lock, branch, record, now, sample,
    endWalk() { return groups.get(this)?.end?.() } }
}

export function ownExclusive() {
  return membership().inside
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
    if (e instanceof InvalidBooking && job.kind!=='build') throw e
    pc.log('Running '+job.kind+' uncounted: '+e.message)
    return {finish(){}}
  }
  if (!ticket.id) return {finish(){}}
  let confirmed = ticket.last
  const timer = setInterval(() => {
    if (!ticket) return
    const time = pc.now()
    let renewed
    try {
      renewed = pc.touch(ticket.id)
      if (renewed) confirmed = time
    } catch (e) { pc.log('Could not refresh place: ' + e.message) }
    // Leave a minute to stop workers even if every remaining read fails.
    if (lost && (renewed===false || pc.now()-confirmed >= EXPIRY-MINUTE)) {
      clearInterval(timer)
      pc.log('Browser booking expired. Retry the whole group.')
      return lost()
    }
  }, MINUTE)
  timer.unref()
  const exit = code => finish(job.type === 'light' && code === 0)
  // Playwright teardown precedes its verdict. Count duration only after
  // both a normal close and a clean script exit.
  const original = ticket
  function completed() {
    const end = pc.now()
    process.once('exit', function recordPassedWalk(code) {
      if (!code) try { pc.record(original, true, end) } catch (e) { pc.log(e.message) }
    })
  }
  function finish(ok = true) {
    if (!ticket) return
    clearInterval(timer)
    process.off('exit', exit)
    ticket = null
    return pc.close(original.id,ok,true).catch(e=>pc.log('Could not return place: '+e.message))
  }
  process.once('exit', exit)
  return { ...ticket, finish, completed }
}

export async function startLightJob(kind, pc, children) {
  if (process.env.CI !== undefined) return
  const inherited = process.env.RAPTOR_LIGHT_TICKET
  if (inherited) {
    pc ??= createPC()
    try {
      if (pc.snapshot().light.some(t => t.id === inherited && t.kind === kind)) return
    } catch (e) {
      pc.log('Could not check parent booking: ' + e.message + '. Continuing under the parent.')
      return
    }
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
  if (['lwg6-walk','lwdl-walk-appr','mgb-walk-a2','trk-chat9-walk-c','trk-chat9-walk-d'].includes(name)) return 3
  if (['topbar1108-r2-rewalk','alw-draw','talon-claw-build-frames','talon-page-claw-walk',
    'mg1105-mock','mg1105-rewalk','aw1105-mock','sb1105-mock','mgb-mock-q1','mgb-look',
    'nsr1105-today','nsr1106-walk','nsr1106-reason-pics','nsr1106-docnote-probe',
    'trk-chat9-walk-b','trk-chat9-walk-e','trk-chat20-walk','trk-chat20-questions','trk-kept-copies-pixels',
    'bl-walk-a','sre-a-walk','lwsf-walk','lwsf-rewalk','lwpin-walk-l','lwpin-walk-q',
    'lw-whole-walk','lw-whole-rewalk'].includes(name)) return 2
  return /^(lwdl-|wr4-|mgb-walk-[ab]|lw-m3-|lw-m4-(?:walk|rw).*?-?b)/.test(name) ? 2 : 1
}
// Only the script owns the booking. A child uses the same in-memory
// counter via a private local pipe. The connection itself represents
// its open browser, so even a killed child cannot strand a local count.
async function childBrowser(key, port) {
  const retry = new InvalidBooking('Retry with WALK_BROWSERS set to the combined peak and one preview.')
  let socket
  try {
    socket = connect(key)
    socket.setTimeout(3000,()=>socket.destroy(retry))
    socket.once('end',()=>socket.destroy(retry))
    const [reply] = await once(socket,'data')
    const assigned = Number(reply)
    if (!Number.isInteger(assigned) || assigned < 0 || (port && port !== assigned)) throw retry
    socket.setTimeout(0).unref()
    socket.on('error',()=>socket.destroy())
    return { port:assigned, inherited:true, finish:()=>socket.destroy(),
      track(browser,event) {
        if (socket.destroyed) { browser.close?.(); throw retry }
        const stop = async () => { try { await browser.close?.() } catch {} }
        socket.once('close',stop)
        browser.once(event,()=>{ socket.off('close',stop); socket.destroy() })
      } }
  } catch { socket?.destroy(); throw retry }
}

// Count before yielding so simultaneous starts cannot take the same place.
// Bound the wait in case the script itself is holding every open browser.
async function enter(group) {
  const {open} = group
  if (group.started) {
    for (let i=0; !group.stopped && open.size>=group.size && i<50; i++) await sleep(20)
    if (group.stopped || open.size>=group.size)
      throw new InvalidBooking('Retry the whole walk with a higher WALK_BROWSERS or split the group.')
  }
  const slot = {}
  open.add(slot)
  return slot
}

export async function bookWalk(pc = (local ??= createPC()), port) {
  let group = groups.get(pc)
  if (!group && process.env.RAPTOR_WALK_GROUP) return childBrowser(process.env.RAPTOR_WALK_GROUP,port)
  if (!group) {
    const script = (process.argv[1] || '').replaceAll('\\','/')
    const peak = Number(process.env.WALK_BROWSERS ?? walkPeak(script))
    if (!Number.isInteger(peak) || peak < 1 || peak > PLACES) throw new InvalidBooking('WALK_BROWSERS must be 1–12')
    group = { port, size:peak, open:new Set() }
    groups.set(pc,group)
    group.ready = Promise.resolve().then(async () => {
      group.started = true
      group.size = Math.max(peak,group.open.size)
      const ticket = await startJob({ type:'walk', places:group.size, port,
        kind:'walk '+basename(script || 'interactive') }, pc, end)
      const key = (process.platform === 'win32' ? '\\\\.\\pipe\\' : tmpdir()+'/')+'walk-'+randomUUID()
      const pipe = createServer(async socket=>{
        socket.on('error',()=>socket.destroy())
        let slot
        try { slot = await enter(group) } catch { return socket.end('-1') }
        if (socket.destroyed) return group.open.delete(slot)
        slot.close = () => socket.destroy()
        socket.once('close',()=>group.open.delete(slot))
        if (group.stopped) return socket.destroy()
        socket.write(String(ticket.port || group.address || 0))
      })
      // The preview and the listener must not keep an otherwise finished
      // script alive. Real children and open browsers still do.
      async function end() {
        if (group.stopped) return
        group.stopped = true
        process.off('beforeExit',end)
        pipe.close()
        if (process.env.RAPTOR_WALK_GROUP === key) {
          delete process.env.RAPTOR_WALK_GROUP
          delete process.env.RAPTOR_WALK_PREVIEW
        }
        const passed = !group.failed && !group.open.size
        await Promise.allSettled([...group.open].map(async slot=>slot.close?.()))
        try { await (await group.preview)?.close() } catch (e) { pc.log(e.message) }
        if (passed) ticket.completed?.()
        return ticket.finish(false)
      }
      group.end = end
      process.once('beforeExit',end)
      pipe.listen(key)
      await once(pipe,'listening')
      pipe.unref()
      process.env.RAPTOR_WALK_GROUP = key
      return ticket
    }).catch(async e=>{
      await group.end?.()
      groups.delete(pc)
      throw new InvalidBooking(e.message)
    })
  }
  if (group.port !== port) throw new InvalidBooking('Use one reserved preview port for the group.')
  const slot = await enter(group)
  const ticket = await group.ready
  function finish(ok = false) {
    if (group.open.delete(slot) && !ok) group.failed = true
  }
  async function track(opened,event) {
    if (group.stopped) {
      await opened.close()
      throw new InvalidBooking('Walk stopped during launch. Retry the whole group.')
    }
    let closing = false
    if (opened.close) {
      slot.close = opened.close.bind(opened)
      opened.close = (...args) => { closing = true; return slot.close(...args) }
    }
    opened.once(event,()=>finish(closing))
  }
  return { port:ticket.port, finish, track,
    preview:serve=>group.preview ??= serve().then(server=>{
      server.httpServer?.unref()
      group.address = server.httpServer?.address().port
      if (group.address) process.env.RAPTOR_WALK_PREVIEW = String(group.address)
      return server
    }) }
}

export function browserRequest(args, workers) {
  // Playwright positional arguments are regex filters. Only a literal
  // single filename known to select one file may use shared places.
  const files = []
  for (let i = 0; i < args.length; i++) {
    const word = args[i]
    if (/^(--max-failures|--project|--workers|-j|-g|--grep|--grep-invert|--reporter|--timeout|--global-timeout|--retries|--repeat-each|--output|--trace|--shard)$/.test(word)) { i++; continue }
    // Unknown flags can consume the only apparent filename as a value.
    if (word.startsWith('-')) {
      if (/^(?:--config|-c|--test-list)(?:=|$)/.test(word)) return { type: 'exclusive', kind: 'browser suite' }
      if (word.includes('=') || /^(--headed|--fully-parallel|--forbid-only|--quiet|--debug|--last-failed|-u|--update-snapshots|--ignore-snapshots|--no-deps|--pass-with-no-tests|-x|-j\d+)$/.test(word)) continue
      return { type: 'exclusive', kind: 'browser suite', unknownOption: true }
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

async function build(env, args = []) {
  return await runNode(resolve('node_modules/typescript/bin/tsc'), ['-b'], env) ||
    runNode(resolve('node_modules/vite/bin/vite.js'), ['build', ...args], env)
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
  let finish, server, completed, expired
  const cleanup = async () => {
    const current = server
    server = undefined
    try { await current?.close() } finally { await finish?.(false) }
  }
  function checkBooking() {
    if (expired) throw Error('Browser booking expired. Retry the whole group.')
  }
  try {
    if (!inside && job.type === 'exclusive') finish = await startHeavy(job.kind, deps.pc)
    const env = { ...process.env }
    const endBuild = await startLightJob('build', deps.pc, env)
    let built = false
    try {
      if (await (deps.build ?? build)(env)) throw Error('Browser build failed')
      built = true
    } finally { await endBuild?.(built) }
    let port = Number(process.env.E2E_PORT || 4173)
    if (!inside && job.type === 'browser') {
      const hold = await startJob(job, deps.pc, async () => {
        expired = true
        // Playwright's runner interrupts its dispatcher and stops workers
        // on SIGINT. Teardown must also fail if the last test just finished.
        process.emit('SIGINT')
        await cleanup()
      })
      finish = hold.finish
      completed = hold.completed
      config.workers = Math.floor((hold.places ?? job.places) / job.perWorker)
      port = hold.port ?? port
    } else {
      const sample = deps.pc?.sample ?? processorPercent
      const end = Date.now() + STALE_MS
      while (await sample() > 90) {
        if (Date.now() >= end) throw Error('PC still busy. Retry the browser run.')
        await sleep(1000)
      }
    }
    process.env.E2E_PORT = String(port)
    const preview = deps.preview ?? (await import('vite')).preview
    server = await preview({ configFile: false, preview: { port, strictPort: true } })
    checkBooking()
    for (const project of config.projects) project.use.baseURL = 'http://localhost:' + port + '/'
    return async () => { await cleanup(); checkBooking(); completed?.() }
  } catch (e) { await cleanup(); throw e }
}

async function main([verb, ...args]) {
  if (!['ci','install','build'].includes(verb)) throw Error('Use npm run pc -- ci | install | build')
  const env = { ...process.env }
  const finish = await startLightJob(verb === 'build' ? 'build' : 'install', undefined, env)
  let code = 1
  try {
    if (verb === 'build') {
      code = await build(env,args)
      return code
    }
    const cli = process.env.npm_execpath || join(process.execPath, '..', 'node_modules/npm/bin/npm-cli.js')
    if (!existsSync(cli)) throw Error('Run npm run pc -- ' + verb)
    code = await runNode(cli, [verb, ...args], env)
    return code
  } finally { await finish?.(code === 0) }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code },
    e => { console.error(e.message); process.exitCode = 1 })
}
