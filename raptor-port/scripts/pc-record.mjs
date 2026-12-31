// Step 2 measurement and port formats remain readable by older branches.
import { atomic, createPC, endRefused, enterHold, noteInside, ownExclusive, startLightJob, startHeavy } from './pc-places.mjs'
import { breakRun, door, DoorRefused, isSlow, namesOf, noteRefused, oneFileWord, unitTarget } from './pc-door.mjs'
import { appendFileSync, linkSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { branchName, kindOf, LOCK, mySession, portBusy, status } from './gatelock.mjs'

const root = () => process.env.RAPTOR_PC_RECORD || LOCK + '.record'
const folder = name => join(root(), name)
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const minute = 60_000

// A hard link publishes the complete file exclusively. On Windows even
// a reader of an empty reservation can prevent renaming over it.
function create(file, ticket) {
  const temp = file + '.' + randomUUID() + '.tmp'
  writeFileSync(temp, JSON.stringify(ticket), { flag: 'wx' })
  try { linkSync(temp, file) } finally { try { unlinkSync(temp) } catch {} }
}

/* A file whose text makes no sense never repairs itself: it is named, as the bookings' own file is (pc-places `bookings`). */
const unreadable = (e, file) => e.code ? e : Object.assign(e, { record: 'broken', file })
/** The small jobs running now. A file nobody can read ends the look when `strict`; else `bad` is told its name. */
export function liveLight(base = root(), strict = false, bad = () => {}) {
  const tickets = []
  try {
    for (const name of readdirSync(join(base, 'light'))) {
      if (!name.endsWith('.json')) continue
      try {
        const file = join(join(base, 'light'), name)
        const t = read(file)
        if (name !== t.id + '.json' || typeof t.kind !== 'string' || typeof t.branch !== 'string' ||
            !Number.isFinite(t.started) || (t.pid != null && !(Number.isInteger(t.pid) && t.pid > 0))) throw Error('Invalid light record')
        // Step 2 writers do not refresh. SIMPLE jobs refresh their own entry instead.
        if (Date.now() - t.started >= 15 * minute) unlinkSync(file)
        else tickets.push(t)
      } catch (e) { if (e.code !== 'ENOENT') { if (strict) throw unreadable(e, join(base, 'light', name)); bad(join(base, 'light', name)) } } // Another command can end during the scan.
    }
  } catch (e) { if (strict && e.code !== 'ENOENT') throw e }
  return tickets.sort((a, b) => a.started - b.started)
}

function sampleLock() {
  // A release between the existence check and stat means free.
  try { return status() } catch { return null }
}

export function startLight(kind, pid = process.pid) {
  try {
    if (process.env.CI !== undefined) return
    const cwd = process.cwd(), id = randomUUID()
    const base = root(), branch = branchName(cwd, 'unknown', 500)
    return atomic(base, () => {
      const started = Date.now(), lock = sampleLock()
      const holder = lock && /^holder-pid: (\d+)$/m.exec(lock.owner)?.[1]
      const alsoLight = liveLight().length
      mkdirSync(join(base, 'light'), { recursive: true })
      create(join(join(base, 'light'), id + '.json'), {
        id, kind, who: kind, branch, session: mySession(), pid, cwd, started,
        alsoLight, lockHeld: !!lock, lockKind: kindOf(lock),
        lockOwn: !!holder && holder === process.env.RAPTOR_GATE_HOLDER,
      })
      return id
    })
  } catch {}
}

export function endLight(id) {
  try {
    if (process.env.CI !== undefined || !id || !/^[\w-]+$/.test(id)) return
    const base = root()
    atomic(base, () => {
      const file = join(join(base, 'light'), id + '.json')
      const { kind, started, alsoLight, lockHeld, lockKind, lockOwn } = read(file)
      if (!Number.isFinite(started) || typeof kind !== 'string') return
      const ended = Date.now(), ms = Math.max(0, ended - started)
      // Only the caller that removed it may count it (error, close and exit can all fire).
      unlinkSync(file)
      const lock = sampleLock()
      appendFileSync(join(root(), 'light-history.jsonl'),
        JSON.stringify({ kind, ms, started, ended, alsoLight, lockHeld, lockKind, lockOwn,
          lockHeldEnd: !!lock, lockKindEnd: kindOf(lock), alsoLightEnd: liveLight().length }) + '\n')
    })
  } catch {}
}

// Both projects extend the root. Vitest always sets up that root, even when
// only the other project's tests matched. Its parsed filters omit option values.
export default async function setup(project, pc, targetOf = unitTarget) {
  if (!project.isRootProject() || process.env.CI !== undefined) return
  const { vitest } = project
  const filters = vitest.filenamePattern, { config } = vitest
  let kind = 'unit suite', files
  // The words after vitest's own name, where this is vitest's program: `run`, `related x.ts`, `list`.
  const typed = /(?:^|[\\/])vitest(?:\.mjs)?$/i.test(process.argv[1] ?? '') ? process.argv.slice(2) : null
  // `related` and --changed choose the files themselves: vitest has them by now, and finding them again takes it half a minute.
  const chosen = config?.related?.length || config?.changed
  if (typed?.[0] === 'list') {
    // It runs no test but loads every file it lists, and vitest has those by now: one is a small job, however it was named.
    files = vitest.state.getPaths()
    if (files.length === 1) kind = 'unit file'
    else if (ownExclusive()) return
    else {
      const e = new DoorRefused(`PC DOOR — NOT RUN (D4430): listing these tests loads ${files.length} test files at once. ` +
        'For the files alone: npx vitest list --filesOnly. For the tests, name one file.')
      if (pc) throw e
      return endRefused(e)
    }
  } else if (filters?.length || chosen) {
    // Without vitest's own list the typed words only say how much to book, never what a send names.
    const hits = chosen ? vitest.state.getPaths().map(moduleId => ({ moduleId }))
      : vitest.globTestSpecifications ? await vitest.globTestSpecifications(filters) : null
    files = hits ? [...new Set(hits.map(h => h.moduleId))] : filters
    kind = files.length === 1 && (hits || /\.test\.tsx?$/.test(files[0])) ? 'unit file' : 'unit files'
  }
  // The door knows vitest's own list of files, never the words typed ([PC-DOOR]): a folder or part of a name is counted here.
  // a test's name, or its line (a.test.ts:12), asks for a part of a file
  /* Whose code it is: this checkout's own, every file of it, or nobody's to send (`unitTarget`). A list of tests is never sent. */
  const target = files?.length && files !== filters && typed?.[0] !== 'list' ? targetOf({ root: config?.root, dir: config?.dir, projects: vitest.projects?.map(p => p.config?.root), files, named: filters }) : null
  if (target) files = target.files
  const facts = { ...target && { cwd: target.tested, tested: target.tested }, files, filtered: !!vitest.config?.testNamePattern || !!filters?.some(f => /:\d+$/.test(f)), command: ['npx', 'vitest', ...typed ?? ['run', ...filters ?? []]] }
  /* One file known to be slow goes to GitHub at once, even with the PC free (D4851). Not a part of one, nor a list of its tests; and a break
     list (handpass/breaks.mjs) marks its own runs, which stay as they are. */
  const one = kind === 'unit file', breaks = breakRun()
  const slow = one && !breaks && typed?.[0] !== 'list' && !facts.filtered && isSlow(files[0])
  let finish
  try {
    // the word is for a small job of its own: inside a hold it says nothing
    if (ownExclusive()) return one && !slow ? noteInside(pc?.root, kind, facts) : enterHold(slow ? 'slow unit file' : kind, pc, facts)
    if (one) facts.why = breaks ? 'breaks' : oneFileWord()
    if (slow && !facts.why) askSlow(pc, facts)
    finish = kind === 'unit file' ? await startLightJob(kind, pc, undefined, files, undefined, facts) : await startHeavy(kind, pc, facts)
  } catch (e) { if (pc) throw e; endRefused(e) }
  return () => finish?.(!process.exitCode && !vitest.getTestModules?.().some(m => m.state() === 'failed'))
}

/* Refused before it books: it throws, and nothing was held. What the door lets through is a small job, as it was. */
function askSlow(pc = createPC(), facts) {
  const kind = 'slow unit file', { branch, root } = pc, asked = (pc.door ?? door)(kind, { branch, tested: facts.tested, files: facts.files })
  if (asked.run) return
  noteRefused(root, { kind, way: asked.way, what: facts.command, branch, session: mySession(), ...namesOf(facts) })
  throw new DoorRefused(asked.text)
}

const portFile = port => join(folder('ports'), port + '.json')
const expired = ticket => Date.now() - ticket.given >= 12 * 60 * minute

// A walk can still be using the preview when its reservation reaches 12 hours.
// Keep the port if we cannot read the bookings to rule that out.
const names = (t, port) => (t.port === port || t.adopted === port) && Date.now() - t.last < 15 * minute
function booked(base, port) {
  try { return read(join(base, 'places.json')).tickets.some(t => names(t, port)) }
  catch (e) { return e.code !== 'ENOENT' }
}

// Only one remover may judge a given port at a time. A second stale scan
// must never unlink the next chat's fresh ticket, even on a forced release.
function removePort(file, allowed) {
  const claim = file + '.removing'
  try { writeFileSync(claim, '', { flag: 'wx' }) }
  catch (e) {
    if (e.code !== 'EEXIST' || Date.now() - statSync(claim).mtimeMs <= 10000) return false
    // A killed remover can strand a port. Retry just once, still exclusively.
    unlinkSync(claim)
    writeFileSync(claim, '', { flag: 'wx' })
  }
  try {
    if (!allowed(read(file))) return false
    unlinkSync(file)
    return true
  } finally { unlinkSync(claim) }
}

export function livePorts(base = root()) {
  const ports = []
  try {
    for (const name of readdirSync(join(base, 'ports'))) {
      if (!/^46[0-4]\d\.json$/.test(name)) continue
      const file = join(base, 'ports', name)
      try {
        const t = read(file)
        if (t.port + '.json' !== name || !Number.isFinite(t.given)) throw Error('Invalid port reservation')
        // Idle reservations expire at 12 hours, FULL's old ones too (D4030).
        if (!t.automatic && expired(t) && !booked(base, t.port)) removePort(file, expired)
        else ports.push(t)
      } catch (e) { if (e.code !== 'ENOENT') throw unreadable(e, file) }
    }
  } catch (e) {
    // Status falls back here after the writer lock failed. If the record
    // itself is a file, no ports can exist below it (ENOTDIR on Linux).
    // A broken ports folder inside a real record must still be reported.
    if (e.code === 'ENOTDIR' && statSync(base).isFile()) return []
    if (e.code !== 'ENOENT') throw e
  }
  return ports
}

/* Another program writes the record for a moment: asked again, until `end`. A chat was told "no port" for that. */
async function patiently(ask, end) {
  for (;;) try { return ask() }
  catch (e) { if (e.record !== 'busy' || Date.now() >= end) throw e; await new Promise(r => setTimeout(r, 20)) }
}
export async function givePort(who, busy = portBusy) {
  try {
    if (process.env.CI !== undefined) return null
    mkdirSync(folder('ports'), { recursive: true })
    const branch = branchName(process.cwd(), 'unknown', 500)
    // Five seconds for the whole ask, not for each port.
    const end = Date.now() + 5000
    const taken = new Set((await patiently(() => createPC({branch,root:root()}).snapshot(), end)).ports.map(t => t.port))
    for (let port = 4600; port <= 4649; port++) {
      try {
        if (taken.has(port) || await busy(port)) continue
        const ticket = { port, who: who || branch, branch, session: mySession(), given: Date.now() }
        await patiently(() => atomic(root(), () => create(portFile(port), ticket)), end)
        return ticket
      } catch (e) { if (e.record === 'busy') throw e } // A probe or claim can fail on just this port.
    }
  } catch {}
  return null
}

export function releasePort(port, force = false) {
  try {
    if (!Number.isInteger(port) || port < 4600 || port > 4649) return false
    const session = mySession()
    const branch = branchName(process.cwd(), 'unknown', 500)
    return atomic(root(), () => {
      try {
        if (read(folder('places.json')).tickets.some(t => names(t, port))) return false
      } catch (e) { if (e.code !== 'ENOENT') throw e }
      return removePort(portFile(port), t => {
        if (force) return true
        if (session !== 'unknown' && t.session !== 'unknown') return session === t.session
        return t.branch !== 'unknown' && !!t.branch && t.branch === branch
      })
    })
  } catch { return false }
}

// A later starter must prove the same ownership as the first one.
export function ownedPort(base, port, t) {
  const found = livePorts(base).find(p => p.port === port)
  if (found && !found.id && !found.automatic) {
    if (found.session !== 'unknown' && t.session !== 'unknown'
      ? found.session !== t.session : !found.branch || found.branch === 'unknown' || found.branch !== t.branch) return
    return found
  }
}

// An automatic port lasts for its ticket. A port given separately to
// an idle preview stays with that server across successive launches.
export function claimPort(base, candidates, t) {
  const dir = join(base, 'ports')
  mkdirSync(dir, { recursive: true })
  if (t.port) return ownedPort(base, t.port, t)
  for (const port of candidates) {
    const ticket = { automatic: true, id: t.id, branch: t.branch, session: t.session, port, who: t.who, given: Date.now() }
    try { create(join(dir, port + '.json'), ticket); return ticket }
    catch (e) { if (e.code !== 'EEXIST') throw e }
  }
}
export function returnPort(base, port, id) {
  if (!id) return
  const file = join(base, 'ports', port + '.json')
  try { if (read(file).id === id) unlinkSync(file) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
}
