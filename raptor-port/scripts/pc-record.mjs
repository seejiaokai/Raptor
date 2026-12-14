// [PC-PLACES] step 2 (D3994, D4000). These are measurements, never permission
// to run. Even a broken record must leave a build or unit run alone.
// npm's project preinstall runs after installation. Count installs in
// step 4's in-command checks, where they can cover the actual work.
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

function running(pid) {
  try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' }
}

export function liveLight() {
  const tickets = []
  try {
    for (const name of readdirSync(folder('light'))) {
      if (!name.endsWith('.json')) continue
      try {
        const file = join(folder('light'), name)
        const t = read(file)
        if (name !== t.id + '.json' || typeof t.kind !== 'string' || typeof t.branch !== 'string' ||
            !Number.isFinite(t.started) || (t.pid != null && !(Number.isInteger(t.pid) && t.pid > 0))) continue
        // A slow suite can run for hours. Keep a ceiling even for a live
        // process number because Windows can reuse it after a crash.
        const maxAge = (t.pid ? 6 * 60 : 15) * minute
        if (Date.now() - t.started > maxAge || (t.pid && !running(t.pid))) unlinkSync(file)
        else tickets.push(t)
      } catch {} // Another command can end during the scan.
    }
  } catch {}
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
    const started = Date.now(), lock = sampleLock()
    const holder = lock && /^holder-pid: (\d+)$/m.exec(lock.owner)?.[1]
    const alsoLight = liveLight().length
    const branch = branchName(cwd, 'unknown', 500)
    mkdirSync(folder('light'), { recursive: true })
    create(join(folder('light'), id + '.json'), {
      id, kind, who: kind, branch, session: mySession(), pid, cwd, started,
      alsoLight, lockHeld: !!lock, lockKind: kindOf(lock),
      lockOwn: !!holder && holder === process.env.RAPTOR_GATE_HOLDER,
    })
    return id
  } catch {}
}

export function endLight(id) {
  try {
    if (process.env.CI !== undefined || !id || !/^[\w-]+$/.test(id)) return
    const file = join(folder('light'), id + '.json')
    const { kind, started, alsoLight, lockHeld, lockKind, lockOwn } = read(file)
    if (!Number.isFinite(started) || typeof kind !== 'string') return
    const ended = Date.now(), ms = Math.max(0, ended - started)
    // Only the caller that removed it may count it (error, close and exit can all fire).
    unlinkSync(file)
    const lock = sampleLock()
    appendFileSync(join(root(), 'light-history.jsonl'),
      JSON.stringify({ kind, ms, started, ended, alsoLight, lockHeld, lockKind, lockOwn,
        lockHeldEnd: !!lock, lockKindEnd: kindOf(lock), alsoLightEnd: liveLight().length }) + '\n')
  } catch {}
}

// Both projects extend the root. Vitest always sets up that root, even when
// only the other project's tests matched. Its parsed filters omit option values.
export default async function setup(project) {
  try {
    if (!project.isRootProject() || process.env.CI !== undefined) return
    const { vitest } = project
    const filters = vitest.filenamePattern
    let kind = 'unit suite'
    if (filters?.length) {
      let single = filters.length === 1 && /\.test\.tsx?$/.test(filters[0])
      try {
        if (vitest.globTestSpecifications) single = (await vitest.globTestSpecifications(filters)).length === 1
      } catch {} // Older runners can only tell us the filters.
      kind = single ? 'unit file' : 'unit files'
    }
    const id = startLight(kind)
    return () => endLight(id)
  } catch {}
}

const portFile = port => join(folder('ports'), port + '.json')
const expired = ticket => Date.now() - ticket.given >= 12 * 60 * minute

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

export function livePorts() {
  const ports = []
  try {
    for (const name of readdirSync(folder('ports'))) {
      if (!/^46[0-4]\d\.json$/.test(name)) continue
      const file = join(folder('ports'), name)
      try {
        const t = read(file)
        if (t.port + '.json' !== name || !Number.isFinite(t.given)) continue
        if (expired(t)) removePort(file, expired)
        else ports.push(t)
      } catch {}
    }
  } catch {}
  return ports
}

export async function givePort(who, busy = portBusy) {
  try {
    if (process.env.CI !== undefined) return null
    mkdirSync(folder('ports'), { recursive: true })
    const taken = new Set(livePorts().map(t => t.port))
    const branch = branchName(process.cwd(), 'unknown', 500)
    for (let port = 4600; port <= 4649; port++) {
      try {
        if (taken.has(port) || await busy(port)) continue
        const ticket = { port, who: who || branch, branch, session: mySession(), given: Date.now() }
        create(portFile(port), ticket)
        return ticket
      } catch {} // A probe or claim can fail on just this port.
    }
  } catch {}
  return null
}

export function releasePort(port, force = false) {
  try {
    if (!Number.isInteger(port) || port < 4600 || port > 4649) return false
    const session = mySession()
    return removePort(portFile(port), t => {
      if (force) return true
      if (session !== 'unknown' && t.session !== 'unknown') return session === t.session
      return t.branch !== 'unknown' && !!t.branch && t.branch === branchName(process.cwd(), 'unknown', 500)
    })
  } catch { return false }
}
