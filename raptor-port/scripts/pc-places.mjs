// D3994, D4000, D4020. Only current holders are stored. Waiters retry.
// No project dependencies here: npm ci can start from an empty checkout.
import { cpus } from 'node:os'
import { randomUUID } from 'node:crypto'
import { join, basename, resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync,
  rmdirSync, statSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs'
import { LOCK, STALE_MS, status, breakLock, branchName, mySession, breakReason, portBusy,
  take, keepBeating, releaseIfMine, typicalMs, readHistory } from './gatelock.mjs'
import { livePorts, liveLight, claimPort, returnPort } from './pc-record.mjs'

const PLACES = 12, RESERVE = 2, LIGHT = 4, TEST = 8
const MINUTE = 60_000
const EXPIRY = 15 * MINUTE
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
const sharedFileError = e => ['EPERM','EACCES','EBUSY'].includes(e.code)
function sharing(io, end) {
  for (;;) {
    try { return io() }
    catch (e) {
      if (!sharedFileError(e)) throw e
      if (performance.now() >= end) {
        // Only a failed read or replacement is safe to replay. A failure
        // releasing the writer can follow a successful decrement.
        e.unpublished = true
        throw e
      }
      pause(Math.min(8, end - performance.now()))
    }
  }
}
const read = (file, end) => {
  try { return JSON.parse(sharing(() => readFileSync(file, 'utf8'), end)) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
}
const write = (file, data, end) => {
  const tmp = file + '.' + randomUUID()
  writeFileSync(tmp, JSON.stringify(data))
  try { sharing(() => renameSync(tmp, file), end) }
  catch (e) { try { unlinkSync(tmp) } catch {}; throw e }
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
      const pid = /^(\d+)-[\da-f-]+$/.exec(owner)?.[1]
      if (!pid) throw Error('Unknown PC writer')
      try { process.kill(Number(pid), 0); return }
      catch (e) { if (e.code !== 'ESRCH') return }
      remove(join(lock,owner))
    }
    remove(lock)
  }
  const owner = process.pid + '-' + randomUUID()
  const stage = lock + '.' + owner
  mkdirSync(join(stage,owner), { recursive:true })
  try {
    renameSync(stage,lock)
    return () => { remove(join(lock,owner)); remove(lock) }
  } catch (e) {
    remove(join(stage,owner))
    remove(stage)
    if (!['EEXIST','ENOTEMPTY','EPERM','EACCES','EBUSY'].includes(e.code)) throw e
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
function changeover(root, lock, time, ports, end) {
  const file = join(root, 'bookings.json')
  const old = read(file,end)
  const active = (old?.tickets ?? []).filter(t => t.started != null && time - t.last < EXPIRY)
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

  // All synchronous retries share a single clock, including the old record.
  // Leave room for Windows readers that hold the file for 200 ms on close.
  function update(change, quick = false, end = performance.now() + (quick ? 30 : 215), tryOnce = false) {
    const result = atomic(root, () => {
      const data = read(file, end) ?? { tickets: [] }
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
        previous = changeover(root, lock, time, ports, end)
        for (const port of ports) {
          if (port.automatic && !held.some(t => t.id === port.id)) returnPort(root, port.port, port.id)
        }
      }
      const before = JSON.stringify(held)
      const result = change(held, time, previous)
      if (held.length !== data.tickets.length || JSON.stringify(held) !== before)
        write(file, { tickets: held }, end)
      return result
    }, quick, tryOnce ? 0 : Math.min(end,performance.now()+100))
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
  function snapshot(end) {
    return update((held, _, previous) => ({ ...describe(held, previous), ports: livePorts(root) }),false,end)
  }

  // A child inherits the group id, never a private copy of its spare
  // places. Siblings and later local opens compete under the same writer.
  function joinWalk(id, port) {
    const result = update((held,time) => {
      const t = held.find(t => t.id === id && t.type === 'walk')
      if (!t || (port && port !== t.port) || !(t.users < t.places))
        throw new InvalidBooking('Retry the whole walk with WALK_BROWSERS set to the combined peak and one preview.')
      t.users++
      t.last = time
      return { ...t, answer:'GRANTED' }
    },false,performance.now()+120)
    if (result.answer==='RETRY') throw new InvalidBooking('Walk expired during launch. Retry the whole group.')
    return result
  }

  // Re-read membership on each attempt, including the last check before
  // an uncounted start. A shared hold from FULL is never a heavy owner.
  function admission(job, s = status(lock,job.kind==='build')) {
    if (!s || breakReason(s)) return
    if (job.type==='light' && member(s)) return {answer:'INHERITED'}
    if (job.kind==='build' && (sharedLock(s) || !/^(?:holder-pid: [1-9]\d*|taken by hand:)/m.test(s.owner)))
      throw Error('Cannot confirm a heavy run')
    return {answer:'WAIT'}
  }

  async function request(job, retry = true) {
    const { type, kind = type, grid = false } = job
    const light = type === 'light'
    const wanted = light ? 0 : job.places ?? 1
    if (!light && (!Number.isInteger(wanted) || wanted < 1 || wanted > PLACES)) throw new InvalidBooking('Expected 1–12 browsers')
    if (type === 'walk' && job.group) return joinWalk(job.group,job.port)
    const wait = { answer: 'WAIT' }
    const end = performance.now()+165
    let state = status(lock,kind==='build')
    if (sharedLock(state) || existsSync(join(root,'bookings.json'))) {
      snapshot(end)
      state = status(lock,kind==='build')
    }
    const blocked = admission(job,state)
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
    let claimed
    for (;;) {
      const admit = (held, time, previous) => {
        // A heavy run takes the old lock BEFORE draining under this same mutex.
        // Either we see it here or it sees us when it first checks for work.
        const blocked = admission(job)
        if (blocked) return blocked
        const state = describe(held, previous)
        if (light && state.light.length >= LIGHT) return { ...wait, full:true }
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
        if (type === 'walk') ticket.users = 1
        held.push(ticket)
        return { ...ticket, answer: 'GRANTED' }
      }
      try {
        const result = update(admit,false,end,true)
        if (result.answer !== 'RETRY') return result
        return retry ? request(job,false) : wait
      } catch (e) {
        if (e instanceof WriterBusy) {
          if (kind==='build' || performance.now()>=end || claimed) return { ...wait, error:e }
          await sleep(12)
          continue
        }
        if (claimed) atomic(root, () => returnPort(root, claimed.port, claimed.id),false,end)
        throw e
      }
    }
  }

  // A reminder outside the busy writer is enough for the heavy drain.
  // Publish BEFORE the last lock check so either side sees the other.
  const reminder = id => join(root,'running-'+id)
  function active(id) {
    const path = reminder(id)
    const stat = statSync(path,{throwIfNoEntry:false})
    if (!stat) return false
    if (now()-stat.mtimeMs < EXPIRY) return true
    try { unlinkSync(path) } catch (e) { if (e.code!=='ENOENT') throw e }
    return false
  }
  function fallback(job,error,deadline) {
    const id = randomUUID(), path = reminder(id)
    const remove = () => { try { unlinkSync(path) } catch (e) { if (e.code!=='ENOENT') log(e.message) } }
    let marked = false
    try {
      mkdirSync(root,{recursive:true})
      writeFileSync(path,'',{flag:'wx'})
      marked = true
      refreshReminder(id)
    } catch (e) { log('Could not mark running work: '+e.message) }
    try {
      if (!deadline && !job.group && admission(job,status(lock,true))?.answer==='WAIT') {
        remove()
        log('Could not book '+job.kind+': '+error.message)
        return {answer:'WAIT'}
      }
    } catch (e) { log('Cannot verify heavy run: '+e.message) }
    log('Running '+job.kind+' uncounted: '+error.message)
    return {answer:'UNCOUNTED',fallback:marked && id,finish:remove}
  }
  async function book(job) {
    let waiting = false
    const end = now() + STALE_MS
    for (;;) {
      let ticket
      try {
        ticket = await request(job)
        if (ticket.error) throw ticket.error
        if (ticket.full && job.kind==='build') throw Error('Light places full')
      } catch (e) {
        if (e instanceof InvalidBooking) throw e
        ticket = fallback(job,e,now()>=end)
      }
      if (ticket.answer === 'GRANTED') {
        if (ticket.places) log('GRANTED ' + ticket.places + ' places, port ' + (ticket.port || 'already served'))
        return ticket
      }
      if (ticket.answer!=='WAIT') return ticket
      if (now() >= end) {
        if (job.kind==='build') return fallback(job,Error('Heavy wait limit reached'),true)
        throw new InvalidBooking('PC still occupied. Retry the command.')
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
  function close(id, passed = true, end) {
    const ticket = update(held => {
      const i = held.findIndex(t => t.id === id)
      if (i < 0) return
      if (held[i].users > 1) { held[i].users--; return 'shared' }
      const [t] = held.splice(i, 1)
      if (t.port) returnPort(root, t.port, id)
      return t
    }, false, end)
    if (!ticket || ticket==='shared') return ticket
    const light = ticket.type === 'light'
    if (!passed && !light) return
    record(ticket, passed)
  }
  // Longer sharing violations are retried between driver events. Each
  // retry makes one attempt, with no synchronous sleep or writer wait.
  function returnPlace(id,passed,attempt=0) {
    if (attempt && !existsSync(root)) return
    try { return close(id,passed,attempt ? 0 : undefined) }
    catch (e) {
      if (attempt>=10 || (!e.unpublished && !(e instanceof WriterBusy))) {
        log('Could not return place: '+e.message)
        return 'failed'
      }
      return sleep(50).then(()=>returnPlace(id,passed,attempt+1))
    }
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
    while (update((held, _, previous) => held.length || previous.length || liveLight(root,true).length ||
      readdirSync(root).some(name=>/^running-[\da-f-]{36}$/.test(name) && active(name.slice(8))))) {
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
  // The child has no server handle. Only its parent can close the preview.
  // A read of the published file is enough; no writer or refresh here.
  function afterChildren(id,close,failed) {
    const end = performance.now()+STALE_MS
    function check() {
      try {
        const t = read(file,0)?.tickets.find(t=>t.id===id)
        if (!t || now()-t.last>=EXPIRY || (failed && t.users===1)) return close()
      } catch {} // Keep serving on a missed read.
      if (performance.now()<end) setTimeout(check,200)
      else { log('Preview wait limit reached.'); close() }
    }
    check()
  }
  function refreshReminder(id) {
    const time = new Date(now())
    utimesSync(reminder(id),time,time)
  }
  return { request, book, joinWalk, snapshot, drain, touch, close, estimate, log, lock, branch, record, now, sample,
    active,refreshReminder,afterChildren,returnPlace }
}

export function ownExclusive() {
  const s = currentLock(process.env.RAPTOR_GATE_LOCK || LOCK)
  return !!s && !breakReason(s) && member(s)
}
function member(s) {
  if (/^waiting: drain$/m.test(s.owner)) return false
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
    if (e instanceof InvalidBooking && job.kind!=='build') throw e
    pc.log('Running '+job.kind+' uncounted: '+e.message)
    return {finish(){}}
  }
  if (!ticket.id && !ticket.fallback) return {finish(){}}
  let confirmed = ticket.last
  const timer = setInterval(() => {
    if (!ticket) return
    const time = pc.now()
    let renewed
    try {
      if (ticket.fallback) return pc.refreshReminder(ticket.fallback)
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
    let state
    try {
      if (ticket.fallback) ticket.finish()
      else state = pc.returnPlace(ticket.id, ok)
    } catch (e) { state='failed'; pc.log('Could not return place: ' + e.message) }
    ticket = null
    return state
  }
  process.once('exit', exit)
  return { ...ticket, finish, completed:ticket.id ? completed : undefined }
}

export async function startLightJob(kind, pc, children) {
  if (process.env.CI !== undefined) return
  const inherited = process.env.RAPTOR_LIGHT_TICKET
  if (inherited) {
    pc ??= createPC()
    try {
      if (/^running-[\da-f-]{36}$/.test(inherited) && pc.active(inherited.slice(8))) return
      if (pc.snapshot().light.some(t => t.id === inherited && t.kind === kind)) return
    } catch (e) {
      pc.log('Could not check parent booking: ' + e.message + '. Continuing under the parent.')
      return
    }
  }
  const hold = await startJob({ type: 'light', kind }, pc)
  if (children && hold.id) children.RAPTOR_LIGHT_TICKET = hold.id
  if (children && hold.fallback) children.RAPTOR_LIGHT_TICKET = 'running-'+hold.fallback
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
    group = { users: 0, recorded: 0, size: peak, port, open: new Set(), parent: process.env.RAPTOR_WALK_GROUP }
    groups.set(pc, group)
    group.ready = Promise.resolve().then(() => {
      group.sent = true
      group.size = Math.max(group.size, group.users)
      return startJob({ type: 'walk', places: group.size, port, group:group.parent,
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
  const first = group.users++ === 0
  const ticket = await group.ready
  if (ticket.id) {
    if (first) {
      group.recorded++
      process.env.RAPTOR_WALK_GROUP = ticket.id
    }
    else {
      try { pc.joinWalk(ticket.id,port); group.recorded++ }
      catch (e) {
        if (!(e instanceof InvalidBooking)) pc.log('Running browser uncounted: ' + e.message)
        else { group.users--; await stop(); throw e }
      }
    }
  }
  let closed = false
  function finish(ok = false) {
    if (closed) return
    closed = true
    if (!ok) group.failed = true
    if (--group.users === 0) {
      if (groups.get(pc) === group) groups.delete(pc)
      if (!group.parent && ticket.id === process.env.RAPTOR_WALK_GROUP) delete process.env.RAPTOR_WALK_GROUP
      const state = ticket.finish(false)
      if (group.preview) {
        if (process.env.RAPTOR_WALK_PREVIEW===String(ticket.port)) delete process.env.RAPTOR_WALK_PREVIEW
        const close = () => group.preview.then(server=>server.close()).catch(e=>pc.log(e.message))
        if (group.stopped || !state) close()
        else Promise.resolve(state).then(result=>{
          if (result) pc.afterChildren(ticket.id,close,result==='failed')
          else close()
        })
      }
      if (!group.failed && !group.parent) ticket.completed?.()
    } else if (group.recorded > group.users) {
      // Never give back the final recorded share while any local browser
      // remains, even if an additional join could not be published.
      group.recorded--
      pc.returnPlace(ticket.id,false)
    }
  }
  // A disconnect alone can also mean a crash. Record the duration only
  // when the driver closed the browser and the script itself passed.
  async function track(opened, event) {
    group.open.add(opened)
    let closing = false
    if (opened.close) {
      const close = opened.close.bind(opened)
      opened.close = (...args) => { closing = true; return close(...args) }
    }
    opened.once(event, () => { group.open.delete(opened); finish(closing) })
    if (group.stopped) {
      await opened.close()
      throw new InvalidBooking('Walk stopped during launch. Retry the whole group.')
    }
  }
  if (group.stopped) {
    finish()
    throw new InvalidBooking('Walk stopped. Retry the whole group.')
  }
  return { port: ticket.port, inherited: !!group.parent, finish, track,
    preview: serve => group.preview ??= serve() }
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
    try { await current?.close() } finally { finish?.(false) }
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
    } finally { endBuild?.(built) }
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
  } finally { finish?.(code === 0) }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code },
    e => { console.error(e.message); process.exitCode = 1 })
}
