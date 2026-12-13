// [PC-PLACES] step 2 (D3994, D4000). These are measurements, never permission
// to run. Even a broken record must leave a build, unit run or install alone.
// Only Node built-ins here and in gatelock: npm ci can remove node_modules.
import { appendFileSync, mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { branchName, kindOf, LOCK, mySession, portBusy, status } from './gatelock.mjs'

const root = () => process.env.RAPTOR_PC_RECORD || LOCK + '.record'
const folder = name => join(root(), name)
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const minute = 60_000

// Reserve the final name exclusively before publishing a complete ticket.
// Readers ignore the empty reservation. A loser never renames over a winner.
function create(file, ticket) {
  const temp = file + '.' + randomUUID() + '.tmp'
  writeFileSync(temp, JSON.stringify(ticket), { flag: 'wx' })
  try {
    writeFileSync(file, '', { flag: 'wx' })
    try { renameSync(temp, file) }
    catch (e) { unlinkSync(file); throw e }
  } finally { try { unlinkSync(temp) } catch {} }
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
        if (Date.now() - t.started > (t.pid ? 30 : 15) * minute || (t.pid && !running(t.pid))) unlinkSync(file)
        else tickets.push(t)
      } catch {} // Another command can end during the scan.
    }
  } catch {}
  return tickets.sort((a, b) => a.started - b.started)
}

export function startLight(kind, who = kind, pid = process.pid) {
  try {
    if (process.env.CI !== undefined) return
    const cwd = process.cwd(), id = randomUUID()
    const started = Date.now(), lock = status()
    const alsoLight = liveLight().length
    const branch = branchName(cwd, 'unknown', 500)
    mkdirSync(folder('light'), { recursive: true })
    // The postinstall process is a different one. Save the overlap here so
    // changes to the lock or the other tickets cannot rewrite that moment.
    create(join(folder('light'), id + '.json'), {
      id, kind, who, branch, session: mySession(), pid, cwd, started,
      alsoLight, lockHeld: !!lock, lockKind: kindOf(lock),
    })
    return id
  } catch {}
}

export function endLight(id) {
  try {
    if (process.env.CI !== undefined || !id || !/^[\w-]+$/.test(id)) return
    const file = join(folder('light'), id + '.json')
    const { kind, started, alsoLight, lockHeld, lockKind } = read(file)
    if (!Number.isFinite(started) || typeof kind !== 'string') return
    const ended = Date.now(), ms = Math.max(0, ended - started)
    // Only the caller that removed it may count it (error, close and exit can all fire).
    unlinkSync(file)
    appendFileSync(join(root(), 'light-history.jsonl'),
      JSON.stringify({ kind, ms, started, ended, alsoLight, lockHeld, lockKind }) + '\n')
  } catch {}
}

// Both projects extend the root. Vitest always sets up that root, even when
// only the other project's tests matched. Its parsed filters omit option values.
export default function setup(project) {
  try {
    if (!project.isRootProject() || process.env.CI !== undefined) return
    const id = startLight(project.vitest.filenamePattern?.length ? 'unit file' : 'unit suite')
    return () => endLight(id)
  } catch {}
}

const portFile = port => join(folder('ports'), port + '.json')
const expired = ticket => Date.now() - ticket.given >= 12 * 60 * minute

// Only one remover may judge a given port at a time. A second stale scan
// must never unlink the next chat's fresh ticket, even on a forced release.
function removePort(file, allowed) {
  const claim = file + '.removing'
  writeFileSync(claim, '', { flag: 'wx' })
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
      if (!/^44[0-4]\d\.json$/.test(name)) continue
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
    for (let port = 4400; port <= 4449; port++) {
      if (taken.has(port) || await busy(port)) continue
      const ticket = { port, who: who || branch, branch, session: mySession(), given: Date.now() }
      try {
        create(portFile(port), ticket)
        return ticket
      } catch (e) { if (e.code !== 'EEXIST') throw e }
    }
  } catch {}
  return null
}

export function releasePort(port, force = false) {
  try {
    if (!Number.isInteger(port) || port < 4400 || port > 4449) return false
    const session = mySession()
    return removePort(portFile(port), t => {
      if (force) return true
      if (session !== 'unknown' && t.session !== 'unknown') return session === t.session
      return t.branch !== 'unknown' && !!t.branch && t.branch === branchName(process.cwd(), 'unknown', 500)
    })
  } catch { return false }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url) &&
    process.env.CI === undefined && process.argv[3] === 'install') {
  try {
    if (process.argv[2] === 'light-start') startLight('install', 'install', null)
    if (process.argv[2] === 'light-end') {
      const ticket = liveLight().findLast(t => t.kind === 'install' && t.cwd === process.cwd())
      if (ticket) endLight(ticket.id)
    }
  } catch {}
}
