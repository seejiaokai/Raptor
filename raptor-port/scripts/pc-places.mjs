// D3994, D4000, D4020. Only current holders are stored. Waiters retry.
// No project dependencies here: npm ci can start from an empty checkout.
import { cpus, tmpdir } from 'node:os'
import { createServer, connect } from 'node:net'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { setTimeout as deadline } from 'node:timers'
import { randomUUID } from 'node:crypto'
import { join, basename, resolve } from 'node:path'
import { spawn, execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync,
  rmdirSync, statSync, unlinkSync, writeFileSync, writeSync } from 'node:fs'
import { LOCK, STALE_MS, status, branchName, mySession, membership, portBusy, childAlive,
  take, keepBeating, releaseIfMine, typicalMs, readHistory, heldBy } from './gatelock.mjs'
import { livePorts, liveLight, claimPort, ownedPort, returnPort } from './pc-record.mjs'
import { door as theDoor, DoorRefused, firstWaiting, insideDoor, InvalidBooking, namesOf, note, noteAsk, noteRefused, PcBusy, programGone, recordRoot, say, WAIT, waitLimit } from './pc-door.mjs'

const PLACES = 12, RESERVE = 2, LIGHT = 4, TEST = 8
const MINUTE = 60_000
const EXPIRY = 15 * MINUTE
// Nothing holds a place longer than this: twice the longest passed walk of a week ([PC-DOOR] D5).
const LONGEST = 45 * MINUTE
/* A booking whose program has ended gives its place back this long after it was first seen gone ([PC-DOOR] D1): a walk's
   browsers hang on its pipe, a test runner's workers on the runner. Undefined keeps the 15 minutes: a build and an install
   start programs that outlive the one that booked, and so may a walk's helper programs; older code (no `v`) marks nothing. */
const deadFor = t => t.v !== 2 || t.children ? undefined
  : t.type === 'walk' ? MINUTE : t.type === 'browser' || t.kind === 'unit file' ? 2 * MINUTE : undefined
/** When a booking whose program has ended frees, or null while it is not known to have ended. */
export const freesAt = t => t.deadAt == null || !deadFor(t) ? null : t.deadAt + deadFor(t)
const due = (t, time) => t.deadAt != null && time - t.deadAt >= deadFor(t)
const current = (t, time) => time - t.last < EXPIRY && !due(t, time)
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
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
    ? ['-NoProfile','-NonInteractive','-Command',"(Get-Process -Id "+pid+" -ErrorAction Stop).StartTime.ToUniversalTime().ToString('o')"]
    : ['-p',String(pid),'-o','lstart='], {windowsHide:true,timeout:3000}, (err,out) => {
      checking.delete(path)
      const actual = Date.parse(out?.trim())
      if (err || !Number.isFinite(actual)) {
        console.error('Cannot check writer '+pid+' start time. Keeping its booking lock. '+(err?.message || 'No start time.'))
      } else if (actual > birth) {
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
    // Cleanup has no deadline (ownership plan R6, D4030): while this process
    // lives its entry reads as a live writer to every chat, so giving up after a
    // set number of tries (read 6: a 2.65 s denial outlasted twenty) blocked the
    // record for everyone. Retry off the driver, slowing to about a second, with
    // one schedule per entry however often release is called, and one log line.
    let done = false, scheduled = false, warned = false
    const attempt = n => {
      scheduled = false
      if (done) return
      try { remove(join(lock,owner)); remove(lock); done = true }
      catch (e) {
        if (!n) return attempt(1)
        // Speak only once the retry has lasted about two seconds: a brief
        // sharing blip must not print into a walk's or a build's output.
        if (n >= 20 && !warned) { warned = true; console.error('Cannot release PC writer yet, still retrying: '+e.message) }
        scheduled = true
        setTimeout(attempt,Math.min(1000,n*10),n+1).unref()
      }
    }
    return function release() { if (!done && !scheduled) attempt(0) }
  } catch (e) {
    remove(join(stage,owner))
    remove(stage)
    if (!existsSync(lock) && !['EEXIST','ENOTEMPTY'].includes(e.code)) throw e
  }
}

// `record` tells a check that wanted the whole PC which of the two it met (gatelock's recordWords).
class WriterBusy extends Error { record = 'busy' }
/* The bookings, read whole. What cannot be read never repairs itself, so the file is named. */
function bookings(file) {
  const broken = why => Object.assign(Error(why), { record: 'broken', file })
  let data
  try { data = read(file) ?? { tickets: [] } } catch (e) { throw e instanceof SyntaxError ? broken(e.message) : e }
  if (!Array.isArray(data?.tickets) || data.tickets.some(t =>
    !Number.isFinite(t?.last) || !Array.isArray(t.numbers) || t.numbers.length !== t.places)) throw broken('Invalid place record')
  return data
}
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

// Yield between attempts. In particular a slow CPU sample must not spend
// the retry allowance for a subsequent port read or record publication.
async function retryIO(operation, ms = 165) {
  const end = performance.now() + ms
  for (;;) {
    try { return await operation() }
    catch (e) {
      if (e instanceof InvalidBooking || performance.now() >= end) throw e
      await sleep(12)
    }
  }
}

// FULL's changeover code is gone (ownership plan piece 4, D4030): FULL never
// went live and nothing of it is active on his PC (checked 14 Dec 26). Its
// shared lock reads as any other old-format lock; its ports expire at 12
// hours (pc-record.mjs); its record is not read. The go-live check confirms.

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
    session = mySession(), branch = branchName(process.cwd(), 'unknown', 80), door = theDoor, waitMs, closeMs = MINUTE } = options
  const file = join(root, 'places.json')
  const history = join(root, 'history.jsonl')

  // Driver writes try once. Synchronous status and drain have a short bound.
  function update(change, quick = false, end) {
    return atomic(root, () => {
      const data = bookings(file)
      const time = now()
      const held = data.tickets.filter(t => current(t, time))
      // A stop can separate the port write from the booking write. Only
      // reclaim our automatic ports, while no other writer can be between them.
      if (!quick) {
        const ports = livePorts(root)
        for (const port of ports) {
          if (port.automatic && !held.some(t => t.id === port.id)) returnPort(root, port.port, port.id)
        }
      }
      const before = JSON.stringify(held)
      // Written once and for good, after `before` or it would not be saved: a number used again never undoes it.
      for (const t of held) if (t.deadAt == null && deadFor(t) && programGone(t.pid)) t.deadAt = time
      const result = change(held, time)
      if (held.length !== data.tickets.length || JSON.stringify(held) !== before) {
        try { write(file, { tickets: held }) }
        catch (e) {
          // A provisional automatic port belongs to this writer until publication.
          if (result?.answer === 'GRANTED' && result.port) returnPort(root,result.port,result.id)
          throw e
        }
        for (const t of data.tickets) if (!current(t, time)) note(root, { event: 'dropped', type: t.type, kind: t.kind, branch: t.branch,
          file: t.file, session: t.session, filtered: t.filtered, why: due(t, time) ? 'its program had ended' : '15 minutes with no sign of life' })
      }
      // A return cannot free a port still named by a published booking.
      if (result?.port && result.id && !result.answer) {
        try { returnPort(root,result.port,result.id) }
        catch (e) { log('Port cleanup deferred until the next booking. '+e.message) }
      }
      return result
    }, quick, end)
  }

  function describe(tickets, strict = false) {
    let unread
    const used = new Set(tickets.flatMap(t => t.numbers))
    const available = Array.from({ length: PLACES }, (_, i) => i+1).filter(n => !used.has(n))
    const held = tickets
    const tests = held.filter(t => t.type === 'browser').reduce((n,t) => n+t.places,0)
    const light = [...liveLight(root,strict,file => { unread ??= file }), ...held.filter(t => t.type === 'light')]
    return { held, available, free: available.length, reserve: RESERVE, tests, light, unread }
  }
  function snapshot() {
    return update(held => ({ ...describe(held), ports: livePorts(root) }))
  }

  // Remove both directions together with [LW-TESTS-SETTLE-SWEEP].
  const gridConflict = (job,held) => held.some(t =>
    job.grid && t.type === 'walk' || job.type === 'walk' && t.grid)

  // The one reading of the heavy lock for every job (ownership plan piece 4):
  // the first check and the check inside the writer are the same call.
  function admission(job, retryUntil = 0) {
    const { member, live, inside } = membership(() => status(lock,true), process.env.RAPTOR_GATE_HOLDER, log)
    if (inside) return {answer:'INHERITED'}
    if (member === null) {
      if (job.kind !== 'build') return {answer:'WAIT', problem:'unreadable heavy owner'}
      if (performance.now() < retryUntil) throw Error('Retrying the heavy owner read.')
      return
    }
    if (!live) {
      // The lock is free, but a check may be first in line for it ([PC-DOOR] §2.3): new browsers wait for it, and new small
      // jobs too while it waits for a walk (D4186). One whose chat is away holds nobody back, and whoever asked before the
      // check goes before it: else checks asked back to back would shut a browser test out for as long as they last.
      const first = firstWaiting(root)
      if (!first || job.asked < first.first || job.type === 'light' && !first.walk) return
      return {answer:'WAIT', on:{who:first.branch, what:'waiting for the PC first: '+first.what.slice(0,120), since:first.first, freeIn:null}}
    }
    const who = live.owner.split('\n')[0], on = heldBy(live,lock)
    const holder = /^holder-pid: ([1-9]\d*)$/m.exec(live.owner)?.[1]
    if (!holder && !childAlive(live.owner)) {
      // An old-format idle lock (a hand hold, FULL's shared lock): wait,
      // named, never aborting; a build goes on, counted, as before.
      if (job.kind !== 'build') return {answer:'WAIT', who, on}
      log('Cannot confirm a heavy run by ' + who + '. Continuing the build.')
      return
    }
    return {answer:'WAIT', on, who:who+' (live heavy process, last beat '+Math.round(live.ageMs/MINUTE)+' min ago)'}
  }

  function capacity(job,state) {
    if (job.type === 'light') return state.light.length < LIGHT ? 0 : null
    if (gridConflict(job,state.held)) return null
    const wanted = job.places ?? 1, unit = job.perWorker ?? 1
    const n = job.type === 'browser'
      ? Math.floor(Math.min(wanted,state.free,TEST-state.tests)/unit)*unit : wanted
    return n > 0 && n <= state.free ? n : null
  }

  async function request(job, retry = true, retryUntil = 0) {
    const { type, kind = type, grid = false } = job
    const light = type === 'light'
    const wanted = light ? 0 : job.places ?? 1
    if (!light && (!Number.isInteger(wanted) || wanted < 1 || wanted > PLACES)) throw new InvalidBooking('Expected 1–12 browsers')
    const wait = { answer:'WAIT' }
    const blocked = admission(job,retryUntil)
    if (blocked) return blocked
    if (!light && await retryIO(sample) > 90) return wait
    const candidates = []
    if (!light && !job.port) {
      const ports = await retryIO(() => livePorts(root),550)
      const taken = new Set(ports.map(t => t.port))
      for (let p = 4600; p <= 4649 && !candidates.length;) {
        const batch = []
        // Probe a few alternatives for simultaneous takers. Probing all
        // twelve together used nearly the whole tick on Windows.
        while (p <= 4649 && batch.length < 4) {
          if (!taken.has(p)) batch.push(p)
          p++
        }
        const used = await Promise.all(batch.map(port => retryIO(()=>busy(port))))
        candidates.push(...batch.filter((_,i) => !used[i]))
      }
    }
    const admit = (held, time) => {
      // A heavy run takes the old lock BEFORE draining under this same mutex.
      const blocked = admission(job,retryUntil)
      if (blocked) return blocked
      const state = describe(held, true)
      const places = capacity(job,state)
      if (places === null) {
        if (light) wait.who = lightHolders(state.light,time)
        return wait
      }
      const ticket = { v: 2, id: randomUUID(), branch, session, kind, type, grid, places,
        numbers: state.available.slice(0, places), started: time, last: time,
        alsoLight: state.light.length, pid: process.pid, ...namesOf(job), why: job.why }
      if (!light) {
        const claim = claimPort(root, candidates, { ...ticket, who: kind, port: job.port })
        if (!claim && job.port) throw new InvalidBooking('Check the port reservation for ' + job.port)
        if (!claim) return wait
        ticket.port = claim.port
      }
      held.push(ticket)
      return { ...ticket, answer: 'GRANTED' }
    }
    let result
    try { result = await retryIO(()=>update(admit,false,0)) }
    catch (e) {
      if (e instanceof WriterBusy) return {...wait, writer:true, problem:e.message}
      throw e
    }
    // From here on the grant is published. Only a confirmed absence can
    // send us back for a different ticket. Never replay a failed refresh.
    if (result.id && now()-result.last >= MINUTE) {
      try {
        const renewed = await retryIO(()=>update((held,time)=>{
          const t = held.find(t=>t.id===result.id)
          if (t) t.last = time
          return t?.last
        },false,0),550)
        if (renewed == null) return retry ? request(job,false) : wait
        result.last = renewed
      } catch (e) { log('Could not refresh delayed booking: '+e.message) }
      // One booking clock (ownership plan R4, D4030): hand over only a booking
      // confirmed under a minute ago, checked after the refresh, which can itself
      // land late. Read 6 handed over a delayed booking with five seconds left.
      if (now()-result.last >= MINUTE) {
        // Give a refused browser booking up at once (one try) so it does not hold
        // places and a port for up to 15 minutes. A build goes on uncounted with
        // its ticket left in place, which keeps it counted while it lasts.
        if (!light) try {
          update(held => {
            const i = held.findIndex(t => t.id === result.id)
            if (i >= 0) return { id: result.id, port: held.splice(i, 1)[0].port }
          }, false, 0)
        } catch {}
        throw new InvalidBooking('Delayed booking could not be confirmed in time. Retry the command.')
      }
    }
    return result
  }

  function lightHolders(jobs,time) {
    return jobs.map(t=>t.branch+' '+t.kind+' (last refresh '+
      Math.round((time-(t.last ?? t.started))/MINUTE)+' min ago)').join(', ')
  }

  async function fallback(job, error) {
    // An unavailable writer or port need not hide a full lane. Retry a
    // missed capacity read here too, then check the heavy lock last.
    const recent = path => retryIO(()=>(read(path)?.tickets ?? [])
      .filter(t=>t.started != null && current(t,now())),500).catch(()=>[])
    const held = await recent(file)
    const blocked = admission(job)
    if (blocked) return blocked
    const state = describe(held)
    const places = capacity(job,state)
    if (places === null) return {answer:'WAIT',who:job.type==='light' ? lightHolders(state.light,now()) : undefined}
    log('Running '+(job.kind || job.type)+' uncounted: '+error.message)
    return {answer:'UNCOUNTED', places}
  }

  // A wait worth a line in the record: past ten seconds, or given up. One that found itself inside a hold says so too.
  async function book(job) {
    const began = now(), facts = { type: job.type, kind: job.kind ?? job.type, branch, session, ...namesOf(job), why: job.why }
    const waited = outcome => { if (now()-began > 10_000 || outcome === 'gave-up') note(root, { event: 'waited', ...facts, ms: now()-began, outcome }) }
    try {
      const ticket = await turn({ ...job, asked: began })
      waited(ticket.answer === 'UNCOUNTED' ? 'uncounted' : 'granted')
      if (ticket.answer === 'INHERITED') noteInside(root, facts.kind, job)
      return ticket
    } catch (e) { waited(e.busy ? 'gave-up' : 'failed'); throw e }
  }
  async function turn(job) {
    const counted = job.type !== 'light'
    const temporary = e => e.code === 'EBUSY' || e.code === 'EPERM'
    let report = 0, failures = 0, refusedSince
    // Five minutes for the PC (D4430); time on a busy record is not counted and keeps its two hours (D4188).
    // `spent`: what this job's own earlier waits took of them.
    const began = now(), hard = began + STALE_MS, spent = job.spent ?? 0
    let end = began + (waitMs ?? waitLimit()) - spent
    for (;;) {
      const from = now()
      let ticket, waitingForRecord = false
      try {
        const retryUntil = performance.now()+450
        ticket = await retryIO(()=>request(job,true,retryUntil),550)
        // A busy writer is still working. Only a continuous minute of
        // sharing errors can send a walk ahead uncounted (D4188).
        refusedSince = undefined
        if (ticket.writer && counted) waitingForRecord = true
        else if (ticket.writer && failures >= 3) ticket = await fallback(job,Error(ticket.problem))
      } catch (e) {
        if (e instanceof InvalidBooking) throw e
        if (counted && temporary(e)) refusedSince ??= now()
        else refusedSince = undefined
        if (refusedSince != null && now()-refusedSince < MINUTE) {
          waitingForRecord = true
          ticket = admission(job) ?? { answer:'WAIT', problem:'PC record unavailable: '+e.message }
        } else ticket = await fallback(job,e)
      }
      if (ticket.answer !== 'WAIT') {
        if (ticket.id && ticket.places) log('GRANTED ' + ticket.places + ' places, port ' + ticket.port)
        return ticket
      }
      failures = ticket.problem && !waitingForRecord ? failures+1 : 0
      if (failures >= 4) throw new InvalidBooking('Cannot verify '+ticket.problem+'. Check the heavy owner and retry.')
      // Inside a test there is no waiting: its own limit would end it first, and the browser would open after it ([PC-DOOR] D3).
      if (job.once) throw new PcBusy(say.oneTry(ticket.on ?? { who: ticket.who || ticket.problem || 'other browsers, or a busy processor', freeIn: null }))
      if (counted && now() >= hard) throw new InvalidBooking('PC still occupied. Retry the command.')
      const on = ticket.on ?? { who: ticket.who || ticket.problem || 'a free place', freeIn: null }
      // A check's usual finish past the limit: no use waiting for it.
      if (!waitingForRecord && (now() >= end || on.freeIn > end-now()))
        throw new PcBusy(say.gaveUp({ job: job.testFile ? 'test file' : job.type, kind: job.kind, on, waited: spent+now()-began, files: job.files, why: job.why, filtered: job.filtered, early: now() < end }))
      if (now() >= report || failures === 1) {
        log(waitingForRecord || ticket.problem && !ticket.on ? 'WAIT — '+(job.kind || job.type)+' waiting for '+ticket.problem : say.waiting(job.kind || job.type,on))
        report = now()+MINUTE
      }
      await sleep(1000)
      if (waitingForRecord) end += now()-from
    }
  }

  function touch(id) {
    return update((held, time) => {
      const t = held.find(t => t.id === id)
      if (t) t.last = time
      return !!t
    }, true)
  }
  // A fact about a booking, written on it. False: it is no longer there.
  function mark(id, facts) {
    return update(held => {
      const t = held.find(t => t.id === id)
      if (t) Object.assign(t, facts)
      return !!t
    }, false, 0)
  }
  async function close(id, passed = true, owner = false) {
    const remove = held => {
      const i = held.findIndex(t => t.id === id)
      if (i < 0) return
      const [t] = held.splice(i, 1)
      return t
    }
    // Retry only until publication. History and writer cleanup are separate.
    // Node's exit event cannot run a timer or resume an await. Allow a
    // light job one immediate retry and write its history in the same turn.
    const end = performance.now() + (owner ? 550 : 215)
    let ticket
    for (let attempt = 0; ; attempt++) {
      try { ticket = update(remove,false,0); break }
      catch (e) {
        if (performance.now() >= end) throw e
        if (attempt) await sleep(10)
      }
    }
    if (ticket && (passed || ticket.type === 'light')) record(ticket,passed)
  }
  // The synchronous form for Node's 'exit' event, which can run no timer or
  // await (ownership plan R3, D4030): retry the return for about half a second,
  // pausing the thread between tries, then record as close does.
  function closeNow(id, passed) {
    const end = performance.now() + 500
    let ticket
    for (;;) {
      try {
        ticket = update(held => {
          const i = held.findIndex(t => t.id === id)
          if (i >= 0) return held.splice(i, 1)[0]
        }, false, 0)
        break
      } catch (e) {
        if (performance.now() >= end) throw e
        pause(10)
      }
    }
    if (ticket && (passed || ticket.type === 'light')) record(ticket, passed)
  }
  function record(ticket, passed, ended = now()) {
    const light = ticket.type === 'light'
    const ms = ended - ticket.started
    const entry = { kind: ticket.kind, started: ticket.started, ended, ms, passed, alsoLight: ticket.alsoLight,
      ...light && { file: ticket.file, session: ticket.session, branch: ticket.branch, filtered: ticket.filtered, why: ticket.why } }
    const path = light ? join(root, 'light-history.jsonl') : history
    appendFileSync(path, JSON.stringify(entry) + '\n')
  }

  /* What a heavy ask waits for before it takes the lock: the walk or browser test that ends last, a booking whose
     program has ended (its place comes back by itself, D1), and the small jobs that will end by themselves. The first look goes
     through the writer: a record that is busy then fails the ask at once (W8). The looks after it do not: every write is
     one rename, so a look every two seconds neither keeps the record busy nor ends a good wait on a moment's contention. */
  async function peek(first = false) {
    if (first) update(() => {})
    const look = () => retryIO(()=>bookings(file).tickets,500)
    let all = await look()
    // Nobody else may be looking: the end of a program is written, and its place given back, by this look too.
    if (all.some(t=>due(t,now()) || t.deadAt == null && deadFor(t) && programGone(t.pid))) {
      try { update(()=>{}); all = await look() } catch {}
    }
    const time = now(), samples = readHistory(history)
    const held = all.filter(t=>current(t,time)), over = t => t.deadAt != null || t.pid && programGone(t.pid)
    const walks = held.filter(t=>t.type !== 'light' && !over(t)).map(t=>{
      const usual = typicalMs(t.kind,samples), left = usual == null ? null : t.started+usual-time
      return { who:t.branch, what:t.kind, since:t.started, freeIn:left > 0 ? left : null, stuck:!(left > 0) && time-t.started > WAIT.most }
    })
    const light = [...liveLight(root), ...held.filter(t=>t.type === 'light')]
    const ended = [...light, ...held.filter(t=>t.type !== 'light')].filter(over).map(t=>
      ({ who:t.branch, what:t.kind, since:t.started, ended:true,
        freeIn:Math.min((t.last ?? t.started)+EXPIRY, t.deadAt == null ? Infinity : t.deadAt+deadFor(t))-time }))
    const weight = on => on.stuck ? Infinity : on.freeIn ?? 0
    const last = list => list.sort((a,b)=>weight(b)-weight(a))[0]
    // A small job is over in seconds, a build in minutes: one booked longer may never end, and the PC is not shut for it.
    const old = light.filter(t=>!over(t) && time-t.started > WAIT.most).sort((a,b)=>a.started-b.started)[0]
    return { walk:last(walks), ended:last(ended), old:old && { who:old.branch, what:old.kind, since:old.started, freeIn:null, stuck:true },
      small:light.length ? { who:lightHolders(light,time), freeIn:null } : undefined }
  }

  async function drain(wait = sleep, most = STALE_MS) {
    let said = false
    const end = now() + most
    // Busy for a moment is not known to be empty: it looks again. The first look still ends the ask (W8).
    const left = () => {
      try { return update(held => held.length || liveLight(root,true).length) }
      catch (e) { if (!said || !(e instanceof WriterBusy) || now() >= end) throw e; return 1 }
    }
    while (left()) {
      if (now() >= end) throw new PcBusy('PC still occupied. Retry the heavy command.')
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
  return { request, book, snapshot, peek, drain, root, touch, mark, closeMs, close, closeNow, estimate, log, lock, branch, record, now, sample, door,
    ownsPort(port) {
      try { return !!ownedPort(root, port, { session, branch }) }
      catch { return false }
    },
    // Check ownership and name the port on the booking under the same
    // writer, so a release cannot slip between the two.
    adoptPort(id, port) {
      return update(held => {
        const t = held.find(t => t.id === id)
        if (!t || !ownedPort(root, port, { session, branch })) return false
        t.adopted = port
        return true
      })
    },
    endWalk() { return groups.get(this)?.end?.() } }
}

// Inside a launcher's own heavy hold? Only its inherited number answers (ownership plan piece 7, his D4032):
// no manual key is activated any more.
export function ownExclusive() {
  return membership().inside
}

/** A job that runs inside a hold, on the record: a hold in which only small jobs ran need not have had the whole PC. */
export function noteInside(root = recordRoot(), kind, facts) {
  note(root, { event: 'inside', kind, session: mySession(), ...namesOf(facts), holder: membership(undefined, undefined, () => {}).live?.owner.split('\n')[0] })
}
/** The door's answer to a script in this folder, inside a hold or out of one. */
export function askHere(kind, more) {
  const { inside, live } = membership(), facts = { branch: branchName(process.cwd(), '<branch>', 500), dir: process.cwd(), ...more }
  return { inside, facts, asked: inside ? insideDoor(kind, facts, live?.owner) : theDoor(kind, facts) }
}
/* vitest and Playwright put an error from their setup under lines of their own ("No test files found") and above a stack,
   and end with 1, a failed test's code. So a refusal, a wait given up, or a booking that could not be made is said here and the
   runner ended: nothing is held. */
export function endRefused(e) {
  if (!(e instanceof DoorRefused || e instanceof InvalidBooking)) throw e
  writeSync(2, (/NOT RUN/.test(e.message) ? '' : 'PC DOOR — NOT RUN: ') + e.message + '\n')
  process.exit(e.busy ? 75 : 2)
}

// A script that needs the PC to itself (the smoke, the probes, the speed check) names its kind. It takes no lock, so
// outside a hold it never runs, whatever the door answers; inside one the door may still send it to GitHub.
export function requireExclusive(command, kind = 'other') {
  if (process.env.CI !== undefined) return
  const { inside, asked, facts } = askHere(kind, { command })
  if (inside && asked.run) return noteInside(undefined, kind)
  noteRefused(recordRoot(), { kind, way: asked.way, what: command, branch: facts.branch, session: mySession() })
  console.error(asked.run ? say.needsLock({ ...facts, found: asked.why }) : asked.text)
  process.exit(1)
}
// What a runner inside a hold is about to do, asked of the door: refused, it throws and nothing runs.
export function enterHold(kind, pc, facts = {}) {
  const asked = insideDoor(kind, { branch: pc?.branch, dir: process.cwd(), ...facts }, membership().live?.owner, pc?.door)
  const root = pc?.root ?? recordRoot()
  // to the summary a slow test file is a small job like any other
  if (asked.run) return noteInside(root, kind === 'slow unit file' ? 'unit file' : kind, facts)
  noteRefused(root, { kind, way: asked.way, what: facts.command, branch: pc?.branch, session: mySession(), ...namesOf(facts) })
  throw new DoorRefused(asked.text)
}

export async function startJob(job, pc = createPC(), lost) {
  let ticket
  try { ticket = await pc.book(job) }
  catch (e) {
    // A delayed grant still lets a build run uncounted; a wait given up never does.
    if (e.busy || e instanceof InvalidBooking && job.kind!=='build') throw e
    pc.log('Running '+job.kind+' uncounted: '+e.message)
    return {finish(){}}
  }
  if (!ticket.id) return { ...ticket, finish(){} }
  let confirmed = ticket.last, interrupted = false
  function expire(why = 'Browser booking expired. Retry the whole group.', short) {
    if (short) note(pc.root, { event: 'dropped', type: ticket.type, kind: ticket.kind, branch: ticket.branch, file: ticket.file, session: ticket.session, filtered: ticket.filtered, why: short })
    interrupted = true
    clearInterval(timer)
    pc.log(why)
    return lost()
  }
  // The backstop ([PC-DOOR] D5): ended from inside, by the route a lost booking takes. A cloud machine has its PC to itself.
  const most = lost && !process.env.CLAUDE_CODE_REMOTE ? LONGEST : Infinity
  const timer = setInterval(() => {
    if (!ticket || interrupted) return
    const time = pc.now()
    if (time-ticket.started >= most) return expire('This has had its places for 45 minutes, the most a walk or a browser test may (D4430). It is ended, not a pass. Split it.','45 minutes')
    // A late timer must not renew a booking already in its shutdown minute.
    if (lost && time-confirmed >= EXPIRY-MINUTE) return expire()
    let renewed
    try {
      renewed = pc.touch(ticket.id)
      if (renewed) confirmed = time
    } catch (e) { pc.log('Could not refresh place: ' + e.message) }
    // Leave a minute to stop workers even if every remaining read fails.
    if (lost && (renewed===false || pc.now()-confirmed >= EXPIRY-MINUTE)) return expire()
  }, MINUTE)
  timer.unref()
  const exit = code => finishNow(job.type === 'light' && code === 0)
  // Playwright teardown precedes its verdict. Count duration only after
  // both a normal close and a clean script exit.
  const original = ticket
  function completed() {
    const end = pc.now()
    process.once('exit', function recordPassedWalk(code) {
      if (!code) try { pc.record(original, true, end) } catch (e) { pc.log(e.message) }
    })
  }
  function finish(ok = true, abandon = false) {
    if (!ticket) return
    clearInterval(timer)
    process.off('exit', exit)
    ticket = null
    if (abandon) return pc.log('Cannot confirm shutdown. Leaving the booking to expire.')
    return pc.close(original.id,ok,true).catch(e=>pc.log('Could not return place: '+e.message))
  }
  // For Node's 'exit' event: the same return, synchronous and bounded.
  function finishNow(ok = true) {
    if (!ticket) return
    clearInterval(timer)
    process.off('exit', exit)
    ticket = null
    try { pc.closeNow(original.id, ok) } catch (e) { pc.log('Could not return place: '+e.message) }
  }
  // An exit handler cannot await browser or child shutdown. An abrupt
  // exit leaves those places to age out without a success entry.
  if (job.type === 'light') process.once('exit', exit)
  // Use needs a confirmation under 14 minutes old: the last minute is kept for
  // stopping workers (ownership plan R4).
  return { ...ticket, finish, finishNow, completed, valid:()=>!interrupted && pc.now()-confirmed < EXPIRY-MINUTE }
}

export async function startLightJob(kind, pc, children, files, spent, { filtered, why } = {}) {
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
  const hold = await startJob({ type: 'light', kind, files, spent, filtered, why }, pc)
  if (children && hold.id) children.RAPTOR_LIGHT_TICKET = hold.id
  return hold.finish
}

// Declare the peak for staggered opens. Promise.all opens in the same turn
// are collected before the first request, including older direct scripts.
const groups = new WeakMap()
let local
// One way to end a walk (ownership plan R3, D4030). Places return only on a
// confirmed shutdown: a natural end or finishWalk (awaited); a process.exit
// once every browser is closed (released synchronously here); or a crash,
// through the preload's route below. Anything else waits out the 15 minutes.
const live = new Set()
let exitHooked = false
function releaseAtExit(code) {
  for (const group of [...live]) {
    live.delete(group)
    const ticket = group.ticket
    if (!ticket?.finishNow) continue
    if (group.open.size || group.uncertain) {
      console.error(group.open.size+' browser'+(group.open.size === 1 ? '' : 's')+
        ' not confirmed closed; places held for about a minute, or up to 15 if it started helper programs. End walks with await finishWalk(code).')
      continue
    }
    // A group already ending may lose its return to the exit; never record a
    // pass for it here, as its own ending may have registered one.
    const passed = !group.ending && !code && !group.failed && ticket.valid?.() !== false
    try { ticket.finishNow(passed) } catch (e) { console.error(e.message) }
  }
}
// The crash route. The preload allows it; it is installed only while a walk
// group lives, so no other process's crash handling changes. Another
// uncaughtException listener means that listener decides: do nothing.
let crashing = false
export const walkCrashed = () => crashing
function crashRoute(error) {
  if (process.listenerCount('uncaughtException') > 1) return
  // No error is excused at any moment. A step still waiting when the
  // browsers close fails the walk, as under plain Node.
  console.error(error?.stack ?? error)
  // A normal shutdown already in progress may have started with exit code 0.
  // It must see the failure before it records a pass.
  for (const group of live) group.failed = true
  // A second error (closing browsers can make other steps throw) is printed and
  // the bounded shutdown is let finish: cutting it short could only hold places.
  if (crashing) return
  crashing = true
  process.exitCode = 1
  endWalks(1).finally(() => process.exit(1))
}
function groupStarted(group) {
  live.add(group)
  if (!exitHooked) { exitHooked = true; process.on('exit', releaseAtExit) }
  if (globalThis[Symbol.for('raptor.crashRoute')] && !process.listeners('uncaughtException').includes(crashRoute))
    process.on('uncaughtException', crashRoute)
}
function groupEnded(group) {
  live.delete(group)
  if (!live.size) process.off('uncaughtException', crashRoute)
}
// The real preview of a walk (ownership plan piece 3b): with no build in this
// folder, refuse before any browser opens rather than serve an empty 404 page,
// which a walk's pictures would then show. Not in servePreview: stand-in
// previews in tests need no build.
export async function servedBuild(port) {
  if (!existsSync(join(process.cwd(), 'dist', 'index.html')))
    throw new InvalidBooking('Build first: no dist/index.html in this folder. Run npm run build.')
  return (await import('vite')).preview({ configFile:false, preview:{ port:port || 4600, strictPort:!!port } })
}
// End every walk group of this process, as a natural end does.
export async function endWalks(code) {
  await Promise.allSettled([...live].map(group => group.end?.(code)))
}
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
// A child uses one of its owner's local places. Only a disconnect
// acknowledgement releases it. Losing the pipe proves no such thing.
async function bounded(work, ms = 3000) {
  let timer
  try {
    return await Promise.race([work,new Promise((_,reject)=>{
      timer = deadline(()=>reject(new InvalidBooking('No reply. Retry the whole group.')),ms)
    })])
  } finally { clearTimeout(timer) }
}

/* A close that has not returned in a minute never will ([PC-DOOR] D4): it is failed, and `stuck` ends the walk there and
   then, so a script kept alive by that browser stops refreshing its booking. The timer keeps nothing alive by itself. */
function monitor(browser,event,done,stuck,ms = MINUTE) {
  let closing = false, pending
  const close = browser.close?.bind(browser)
  const shut = (...args) => {
    closing = true
    if (pending) return pending
    let timer
    pending = Promise.race([Promise.resolve(close(...args)),new Promise((_,reject)=>{
      timer = deadline(()=>{
        reject(new InvalidBooking('The browser did not close within '+Math.round(ms/1000)+' seconds. The walk is ended and is not a pass.'))
        stuck?.()
      },ms).unref()
    })]).finally(()=>clearTimeout(timer))
    pending.catch(()=>{})
    return pending
  }
  if (close) browser.close = shut
  browser.once(event,()=>done(closing))
  // The owner's own close at the end of a walk is a normal close, not a failure.
  return close && (()=>shut())
}

async function childBrowser(key, port, closeMs) {
  const retry = new InvalidBooking('Retry with WALK_BROWSERS set to the combined peak and one preview.')
  const socket = connect(key)
  const lines = createInterface({input:socket})
  let pending, close, stopped = false, finished = false
  function finish(ok = false) {
    if (finished) return
    finished = true
    socket.end(ok ? 'closed\n' : 'failed\n')
    groupEnded(member)
  }
  // A child is a member of its owner's walk in this process (ownership plan
  // piece 3b): finishWalk and the crash route end it as they end a group —
  // close its browser through the tracked closer, so the owner hears
  // "closed", then wait for the pipe to finish. Exit-time release skips it:
  // the places are the owner's.
  const member = { open: new Set(), end() {
    return member.ending ??= (async () => {
      if (!finished) { try { await bounded(Promise.resolve(close?.())) } catch {} }
      if (!finished) socket.destroy()
      if (!socket.closed) { try { await bounded(once(socket,'close')) } catch {} }
      groupEnded(member)
    })()
  } }
  async function stop() {
    if (stopped || finished) return
    stopped = true
    pending?.reject(retry)
    try { await close?.() } catch { socket.destroy() }
  }
  lines.on('error',()=>socket.destroy())
  socket.once('close',stop)
  lines.on('line',reply=>{
    if (reply === 'stop') void stop()
    else pending?.resolve(Number(reply))
  })
  async function ask(command) {
    if (stopped || socket.destroyed) throw retry
    pending = Promise.withResolvers()
    socket.ref()
    if (command) socket.write(command+'\n')
    try {
      const value = await bounded(pending.promise)
      if (stopped || !Number.isInteger(value) || value < 0) throw retry
      return value
    } finally { socket.unref() }
  }
  try {
    const assigned = await ask()
    if (port && port !== assigned) throw retry
    return { port:assigned, finish,
      async preview() {
        const address = await ask('preview')
        return {httpServer:{address:()=>({port:address})}}
      },
      async track(browser,event) {
        // The owner hears the lost pipe and ends the whole walk.
        close = monitor(browser,event,finish,()=>socket.destroy(),closeMs)
        groupStarted(member)
        try { await ask('check') }
        catch {
          if (!finished) {
            try { await bounded(Promise.resolve(close?.())) } catch {}
          }
          if (!finished) socket.destroy()
          throw retry
        }
      } }
  } catch { finish(); throw retry }
}

function validate(group) {
  if (group.stopped || group.ticket?.valid?.() === false) {
    group.failed = true
    throw new InvalidBooking('Walk stopped or booking expired. Retry the whole group.')
  }
}

// Count before yielding so simultaneous starts cannot take the same place.
// Bound the wait in case the script itself is holding every open browser.
async function enter(group) {
  const {open} = group
  if (group.started) {
    // All that ask in this turn are counted before the first is refused: the number to set is exact.
    group.waiting = (group.waiting ?? 0)+1
    group.wanted = Math.max(group.wanted ?? 0,open.size+group.waiting)
    try { for (let i=0; !group.stopped && open.size>=group.size && i<50; i++) await sleep(20) }
    finally { group.waiting-- }
    validate(group)
    if (open.size>=group.size) {
      group.failed = true
      throw new InvalidBooking(group.early ? say.tooMany(group.size,group.wanted)
        : 'Retry the whole walk with a higher WALK_BROWSERS or split the group.')
    }
  }
  const {promise,resolve} = Promise.withResolvers()
  const slot = { done:promise, finish(ok = false) {
    if (!open.delete(slot)) return
    if (!ok) group.failed = true
    resolve()
  } }
  open.add(slot)
  return slot
}

async function servePreview(group,serve) {
  validate(group)
  // A numbered booking already has a server. Its owner keeps it running.
  if (group.port) return {httpServer:{address:()=>({port:group.port})}}
  // Only a refused start means no server exists. Recording its address
  // can fail after it has already started.
  group.preview ??= serve().then(server=>{
    server.httpServer?.unref()
    group.address = server.httpServer?.address().port ?? group.ticket.port
    if (group.address) process.env.RAPTOR_WALK_PREVIEW = String(group.address)
    return server
  }, e => { group.previewRefused = true; throw e })
  const preview = await group.preview
  validate(group)
  return preview
}

/* A walk with a helper program says so on its booking, before the first helper is answered ([PC-DOOR] D2): that helper's
   browser can outlive the walk, so its place must not come back a minute after the walk's own end. Tried until two seconds
   after the helper connected, inside its own three; never written, the helper is refused. */
function markChildren(group,pc,end) {
  if (!group.ticket.id) return true
  return group.children ??= retryIO(()=>pc.mark(group.ticket.id,{children:true}),end-performance.now()).catch(()=>false)
}
async function acceptChild(group,socket,pc) {
  const end = performance.now()+2000
  socket.on('error',()=>socket.destroy())
  let slot
  try { slot = await enter(group) } catch { return socket.end('-1\n') }
  if (!await markChildren(group,pc,end)) {
    console.error('Refused a child browser: the PC record could not be written. Retry the whole group.')
    group.failed = true
    slot.finish()
    return socket.end('-1\n')
  }
  if (socket.destroyed) return slot.finish()
  slot.close = () => socket.write('stop\n')
  slot.destroy = () => socket.destroy()
  socket.once('close',()=>{
    if (!group.open.has(slot)) return
    group.uncertain = true
    slot.finish()
    void group.end()
  })
  // A walk cut short at the stalled child's two-hour bound is not a pass.
  socket.setTimeout(STALE_MS,()=>{ group.failed = true; void group.end() })
  const lines = createInterface({input:socket})
  lines.on('error',()=>socket.destroy())
  lines.on('line',async message=>{
    if (message === 'closed' || message === 'failed') {
      slot.finish(message === 'closed')
      return socket.end()
    }
    try {
      validate(group)
      if (message === 'preview' && !group.port) {
        const port = group.ticket.port
        await servePreview(group,()=>servedBuild(port))
      }
      validate(group)
      socket.write((group.address || group.ticket.port || group.port || 0)+'\n')
    } catch (e) {
      // The child only hears a refusal; say why here.
      console.error('Refused a child browser: '+e.message)
      group.failed = true
      socket.write('-1\n')
    }
  })
  socket.write((group.ticket.port || group.address || group.port || 0)+'\n')
}

// The group answers first (ownership plan piece 5, D4030): a process that
// already has a walk group for this booking, or is a child of one, opens its
// next browser through the group and reads no lock file. Nothing is
// remembered: a process with no group asks the lock afresh every launch.
export const hasWalk = (pc = local) => !!(pc && groups.get(pc)) || !!process.env.RAPTOR_WALK_GROUP

/* A test file books before it starts ([PC-DOOR] D3), as its first launch would, with no browser yet: the wait is over before
   any test's own limit begins. `single`: a test file whose launch was not seen makes one try instead, at that launch. Only for
   this process's own bookings, never those of a stand-in a test made. */
let single = false
export const tryOnce = () => { single = true }
export async function prebookWalk(port) {
  const group = openGroup(local ??= createPC(),port,true)
  group.early = true
  await group.ready
}

export async function bookWalk(pc = (local ??= createPC()), port) {
  let group = groups.get(pc)
  if (!group && process.env.RAPTOR_WALK_GROUP) return childBrowser(process.env.RAPTOR_WALK_GROUP,port,pc.closeMs)
  if (!group) group = openGroup(pc,port)
  else if (port) {
    // A direct launch can come first. Keep the later reservation separate
    // so children still get the automatic preview from the original booking.
    const reserved = group.port || group.adoption?.port
    if (reserved && reserved !== port) {
      group.failed = true
      throw new InvalidBooking('Use one reserved preview port for the group.')
    }
  }
  return takeSlot(group,pc,port)
}

function openGroup(pc,port,testFile) {
    const script = (process.argv[1] || '').replaceAll('\\','/')
    const peak = Number(process.env.WALK_BROWSERS ?? Math.max(walkPeak(script),globalThis[Symbol.for('raptor.walkPeak')] || 1))
    if (!Number.isInteger(peak) || peak < 1 || peak > PLACES) throw new InvalidBooking('WALK_BROWSERS must be 1–12')
    const group = { port, size:peak, open:new Set() }
    groups.set(pc,group)
    group.ready = Promise.resolve().then(async () => {
      group.started = true
      group.size = Math.max(peak,group.open.size)
      const ticket = await startJob({ type:'walk', places:group.size, port, testFile, once:single && pc === local,
        kind:'walk '+basename(script || 'interactive') }, pc, end)
      const key = (process.platform === 'win32' ? '\\\\.\\pipe\\' : tmpdir()+'/')+'walk-'+randomUUID()
      group.ticket = ticket
      const pipe = createServer(socket=>acceptChild(group,socket,pc))
      function end(code) { return group.ending ??= shutdown(code) }
      async function shutdown(code) {
        const exitCode = (typeof code === 'number' ? code : process.exitCode) ?? 0
        group.stopped = true
        process.off('beforeExit',end)
        pipe.close()
        if (process.env.RAPTOR_WALK_GROUP === key) {
          delete process.env.RAPTOR_WALK_GROUP
          delete process.env.RAPTOR_WALK_PREVIEW
        }
        try {
          const stops = await bounded(Promise.allSettled([...group.open].map(async slot=>{
            await slot.close?.()
            await slot.done
          })))
          for (const stop of stops) if (stop.status === 'rejected') throw stop.reason
        } catch (e) {
          group.uncertain = true
          pc.log('Cannot confirm browser shutdown. '+e.message)
          for (const slot of group.open) slot.destroy?.()
        }
        // The preview can still be starting when the walk ends. Check for
        // refusal after it settles so only an unconfirmed stop keeps the booking.
        if (group.preview) {
          try { await bounded(group.preview.then(server=>server.close())) }
          catch (e) { if (!group.previewRefused) { group.uncertain = true; pc.log(e.message) } }
        }
        // Judged after the closes are confirmed: finishWalk(0) with a browser
        // still open is a pass once that browser has closed (ownership plan).
        const passed = !exitCode && !group.failed && !group.uncertain && ticket.valid?.() !== false
        if (passed) ticket.completed?.()
        try { return await ticket.finish(false,group.uncertain) } finally { groupEnded(group) }
      }
      group.end = end
      groupStarted(group)
      process.once('beforeExit',end)
      pipe.listen(key)
      await once(pipe,'listening')
      pipe.unref()
      process.env.RAPTOR_WALK_GROUP = key
      return ticket
    }).catch(async e=>{
      await group.end?.()
      groups.delete(pc)
      throw e instanceof InvalidBooking ? e : new InvalidBooking(e.message)
    })
    return group
}

async function takeSlot(group,pc,port) {
  const slot = await enter(group)
  const ticket = await group.ready
  try {
    validate(group)
    if (port && !group.port) {
      // Several starters can have waited for the same booking. They must
      // agree on one reservation and all wait for it to be confirmed.
      if (group.adoption && group.adoption.port !== port)
        throw new InvalidBooking('Use one reserved preview port for the group.')
      group.adoption ??= {
        port,
        done: retryIO(() => ticket.id ? pc.adoptPort(ticket.id, port) : pc.ownsPort(port), 2000)
      }
      let adopted
      try { adopted = await group.adoption.done }
      catch (e) {
        throw new InvalidBooking('Cannot read the port reservation for ' + port + ': ' + e.message + '. Retry the walk.')
      }
      if (!adopted) throw new InvalidBooking('Check the port reservation for ' + port)
    }
  } catch (e) { slot.finish(); throw e }
  async function track(opened,event) {
    slot.close = monitor(opened,event,slot.finish,()=>{ group.failed = true; void group.end() },pc.closeMs)
    try { validate(group) }
    catch (e) {
      try { await bounded(Promise.resolve(slot.close?.())) } catch {}
      if (group.open.has(slot)) group.uncertain = true
      throw e
    }
  }
  return { port:ticket.port, finish:slot.finish, track,
    preview:serve=>servePreview(group,serve) }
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
      if (/^(?:--config|-c|--test-list)(?:=|$)/.test(word)) return { type: 'exclusive', kind: 'chosen browser files' }
      if (word.includes('=') || /^(--headed|--fully-parallel|--forbid-only|--quiet|--debug|--last-failed|-u|--update-snapshots|--ignore-snapshots|--no-deps|--pass-with-no-tests|-x|-j\d+)$/.test(word)) continue
      return { type: 'exclusive', kind: 'chosen browser files', unknownOption: true }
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
  return { type: 'exclusive', kind: files.length ? 'chosen browser files' : 'browser suite' }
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
// The door is asked first: refused, nothing is taken and nothing runs.
export async function startHeavy(kind, pc = createPC(), facts = {}, waitMs) {
  const { lock, branch } = pc
  const asked = (pc.door ?? theDoor)(kind, { branch, dir: process.cwd(), ...facts })
  const told = { kind, what: facts.command ?? kind, branch, session: mySession() }
  if (!asked.run) { noteRefused(pc.root, { ...told, way: asked.way, ...namesOf(facts) }); throw new DoorRefused(asked.text) }
  const ask = noteAsk(pc.root, { ...told, why: asked.why })
  await ask.wait(take(branch + ' — ' + kind, { lock, holderPid: process.pid, kind, pc, what: told.what, why: asked.why, waitMs }))
  const stop = keepBeating(lock)
  const old = process.env.RAPTOR_GATE_HOLDER
  process.env.RAPTOR_GATE_HOLDER = String(process.pid)
  return passed => {
    stop()
    if (old === undefined) delete process.env.RAPTOR_GATE_HOLDER
    else process.env.RAPTOR_GATE_HOLDER = old
    releaseIfMine(lock, process.pid, passed)
    ask.end('ran', passed ? 0 : 1)
  }
}

// The Playwright webServer plugin runs before globalSetup. Start the local
// preview here, after the build (light), with the port from the booking.
export default async function setupBrowser(config, deps = {}) {
  if (process.env.CI !== undefined) return
  // These two picture configurations use their own pre-served build.
  if (/[\\/]tapjump[\\/](?:pics|repro)\.config\.ts$/.test(config.configFile)) {
    requireExclusive('npx playwright test -c ' + config.configFile, 'chosen browser files')
    return
  }
  const args = deps.args ?? process.argv.slice(3)
  const job = browserRequest(args, config.workers)
  const inside = ownExclusive()
  const facts = { command: ['npx', 'playwright', 'test', ...args] }
  let finish, server, completed, expired, valid, closing
  // Five minutes for all this run waits for together (D4430): the line, its build's place, its browsers, a quiet processor.
  let spent = 0
  const wait = async turn => { const from = performance.now(); try { return await turn } finally { spent += performance.now()-from } }
  function stopPreview() {
    if (server) closing ??= bounded(Promise.resolve().then(()=>server.close()))
    return closing
  }
  const cleanup = async () => {
    try { await stopPreview() }
    catch (e) { await finish?.(false,true); throw e }
    await finish?.(false)
  }
  function checkBooking() {
    if (expired || valid?.() === false) throw Error('Browser booking expired. Retry the whole group.')
  }
  try {
    if (job.type === 'exclusive') try {
      if (inside) enterHold(job.kind, deps.pc, facts)
      else finish = await wait(startHeavy(job.kind, deps.pc, facts))
    } catch (e) { if (deps.pc) throw e; endRefused(e) }
    const env = { ...process.env }
    const endBuild = await wait(startLightJob('build', deps.pc, env, undefined, spent))
    let built = false
    try {
      if (await (deps.build ?? build)(env)) throw Error('Browser build failed')
      built = true
    } finally { await endBuild?.(built) }
    let port = Number(process.env.E2E_PORT || 4173)
    if (!inside && job.type === 'browser') {
      const hold = await wait(startJob({ ...job, spent }, deps.pc, async () => {
        expired = true
        // Playwright's runner interrupts its dispatcher and stops workers
        // on SIGINT. Teardown must also fail if the last test just finished.
        process.emit('SIGINT')
        // Only the runner's teardown confirms that its workers have stopped.
        try { await stopPreview() } catch (e) { console.error(e.message) }
      }))
      finish = hold.finish
      valid = hold.valid
      completed = hold.completed
      config.workers = Math.floor((hold.places ?? job.places) / job.perWorker)
      port = hold.port ?? port
    } else {
      // This run may hold the whole PC.
      const sample = deps.pc?.sample ?? processorPercent, began = performance.now()
      while (await sample() > 90) {
        const waited = spent + performance.now() - began
        if (waited >= waitLimit()) throw new PcBusy(say.gaveUp({ job: 'browser', waited, on: { who: 'this PC', what: 'its processor is over 90% busy', freeIn: null } }))
        await sleep(1000)
      }
    }
    process.env.E2E_PORT = String(port)
    const preview = deps.preview ?? (await import('vite')).preview
    checkBooking()
    server = await preview({ configFile: false, preview: { port, strictPort: true } })
    checkBooking()
    for (const project of config.projects) project.use.baseURL = 'http://localhost:' + port + '/'
    return async () => { await cleanup(); checkBooking(); completed?.() }
  } catch (e) {
    await cleanup()
    if (e instanceof InvalidBooking && !deps.pc) endRefused(e)
    throw e
  }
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
    e => { console.error(e.message); process.exitCode = e.busy ? 75 : 1 })
}
