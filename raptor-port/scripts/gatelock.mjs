#!/usr/bin/env node
/* THE PC-WIDE GATE LOCK (D228, 26 Sep 26 — the owner: "why not both? and deconflict the full checks").
 *
 * Several chats work in parallel worktrees on his one PC, and two full check runs at once give false failures
 * (D86 — measured: one run held the processor at 86–97%). So every chat takes ONE lock before a heavy run: the
 * full unit suite, a browser-test run of more than one file, the Tracker smoke or a speed check. What GitHub can run is
 * refused here first (pc-door.mjs, his D4430): only a typed --why private | windows | timing lets it through, or the door's
 * own finding that GitHub cannot take this folder or that this is a cloud machine. The lock is a
 * FOLDER outside every checkout (so every worktree shares it): making it fails if it exists, which is the atomic
 * "is anyone running?" test on every file system. Inside, owner.txt says who and since when.
 *
 *   node raptor-port/scripts/gatelock.mjs status               who holds it, if anyone
 *   node raptor-port/scripts/gatelock.mjs report [--since <time>] [--json] [--morning]   who had the PC, who waited, what should have
 *        gone elsewhere, in plain words; the last 12 hours, or since the last morning report (pc-report.mjs)
 *   node raptor-port/scripts/gatelock.mjs port [--who "<branch — what>"] | port --release <port> [--force]
 *   node raptor-port/scripts/gatelock.mjs take "<branch — what>"  the merge lock only (RAPTOR_GATE_LOCK naming .raptor-merge-lock):
 *        wait until free, then take it. The checks lock is never taken by hand (his D4032): heavy work
 *        runs through `exec` or `run`, several steps as one command.
 *   node raptor-port/scripts/gatelock.mjs release [--failed] [--force]   force another chat's manual hold (the merge lock, or an older branch's) or a holder past three missed beats, never a live child
 *   node raptor-port/scripts/gatelock.mjs run --why <reason> [--chat <n>] [--from raptor-port] [--logs <dir>]
 *        take it, run the whole gate set in order into log files, print one line per gate, release once the command
 *        has ended. On interrupt, wait for the command to exit and the chosen browser ports to go quiet.
 *        The browser tests use E2E_PORT from the environment (each parallel chat its own port); with none set, a port
 *        found free at that moment is used and printed, and a set one that is already answering is refused
 *        ([GATELOCK-STALE-PORT]) — the Tracker smoke's SMOKE_PORT the same.
 *   node raptor-port/scripts/gatelock.mjs exec "<who — what>" [--why <reason>] [--in <folder>] [--chat <n>] -- <command …>
 *        wait in line for it, five minutes at most (exit 75, "PC BUSY — NOT RUN", its place kept for 15), take it, run that
 *        one command in this folder with its output shown,
 *        release once the command has ended, and exit with the command's code. On interrupt, wait as for run.
 *        A command that books for itself (one test file, a build, an install) runs with no lock.
 *        The push-and-lock guard ([PUSH-LOCK-GUARD], D976) points
 *        here when it refuses a full check run made without the lock.
 *   node raptor-port/scripts/gatelock.mjs beat                 refresh a lock taken by hand (the merge lock, or an older branch's) while its work goes on
 *
 * Stale: a lock with no sign of life for 2 hours is broken by `take` with a line saying so (a run that died without
 * releasing). Its sign of life is the lock folder's own time stamp — the HEARTBEAT ([GATELOCK-STALE-LIVE], 2 Nov 26):
 * `run` and `exec` refresh it every minute while their command runs, and `beat` refreshes a lock taken by hand. Before
 * it, age alone decided, and a waiting run came within three minutes of breaking a hand-taken lock whose Tracker smoke
 * was still running (28 Sep 26). The push guard (.claude/hooks/push-guard.mjs) reads the same time stamp, so the two
 * agree on what is stale without either changing its two hours.
 * RAPTOR_GATE_LOCK overrides the folder. Tests use GATELOCK_BEAT_MS for the heartbeat and GATELOCK_QUIET_MS
 * for the browser port wait. After 60 s by default the launcher gives up and the PC can count itself free. */
import { mkdirSync, rmdirSync, rmSync, writeFileSync, readFileSync, existsSync, statSync, createWriteStream, renameSync, appendFileSync, utimesSync, openSync, closeSync, writeSync, constants } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { spawn, spawnSync } from 'node:child_process'
import { join, resolve, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir, tmpdir } from 'node:os'
import { createServer, connect } from 'node:net'
import { howToStart, startWords } from './start-words.mjs'
import { asksItself, booksItself, door, severalNamed, firstWaiting, hidesByCI, InvalidBooking, isWaiting, joinLine, leaveLine, masked, movedTo, noteAsk, noteBroke, noteRefused, PcBusy, readLine, recordRoot, say, touchLine, unvalued, whose, WAIT, waitLimit, wholeCheck } from './pc-door.mjs'

export const LOCK = process.env.RAPTOR_GATE_LOCK || join(homedir(), '.raptor-gates-lock')
export const STALE_MS = 2 * 60 * 60 * 1000
export const BEAT_MS = Number(process.env.GATELOCK_BEAT_MS) || 60_000
const QUIET_MS = Number(process.env.GATELOCK_QUIET_MS) || 60_000
/* how long a holder goes on beating: past it the lock is left to go stale as before, so a command that HANGS (a web server
   that never comes up, a prompt nobody answers) frees the PC 2 h later instead of never (the fresh read, 2 Nov 26) — the
   longest honest run, the whole gate set or a fanned-out walk, is well inside it */
export const MAX_BEAT_MS = Number(process.env.GATELOCK_MAX_BEAT_MS) || 4 * 60 * 60 * 1000

export function status(lock = LOCK, strict = false) {
  const folder = statSync(lock,{throwIfNoEntry:false})
  if (!folder) return null
  let owner
  try { owner = readFileSync(join(lock, 'owner.txt'), 'utf8').trim() }
  catch (e) {
    if (strict) throw e
    owner = '(no owner.txt)'
  }
  const since = folder.mtimeMs
  return { owner, since, ageMs: Date.now() - since }
}
// A missed read is not evidence that this command is outside its own
// heavy run. All entry points (including the guard) use this decision.
function retryOwner(operation) {
  for (let i = 0; ; i++) {
    try { return operation() }
    catch (e) {
      if (i === 2) throw e
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,4)
    }
  }
}
export function membership(read = () => status(process.env.RAPTOR_GATE_LOCK || LOCK,true),
  key = process.env.RAPTOR_GATE_HOLDER, warn = console.error) {
  let s
  try { s = retryOwner(read) }
  catch (e) {
    const inherited = !!key && /^\d+$/.test(key)
    warn('Cannot read heavy owner. ' + (inherited ? 'Continuing under the supplied key. ' : '') + e.message)
    return { member:null, inside:inherited, live:null }
  }
  const reason = breakReason(s)
  if (reason) warn('Heavy hold is '+reason+'. Ignoring it.')
  if (!s || reason) return { member:false, inside:false, live:null }
  // Only a launcher's own number admits (ownership plan piece 7, D4032): an old manual key gives nothing.
  const holder = /^holder-pid: (\d+)$/m.exec(s.owner)?.[1]
  const member = !!key && key === holder && !/^waiting: drain$/m.test(s.owner)
  return { member, inside:member, live:s }
}

/* Is a process still running? (EPERM: it is, but not ours to signal.) */
const alive = pid => { try { process.kill(pid, 0); return true } catch (e) { return !!(e && e.code === 'EPERM') } }
export function childAlive(owner) {
  // run appends once per gate. Earlier process numbers can already have been reused.
  const child = [...owner.matchAll(/^child-pid: (\d+)$/gm)].at(-1)
  return !!child && alive(Number(child[1]))
}
/* The holder that went away (D976, the guard's fresh read): `exec` and `run` write `holder-pid:` — their own process, which
 * lives as long as the run — so a lock whose run was killed (a tool timeout, a stop, a tree kill that no signal handler
 * sees) is known to be dead at once, not only after two hours. A lock taken by hand with `take` has no holder-pid.
 * Before each command starts, its launcher writes `child-pid: starting`; while that is the last child line the hold is
 * never judged gone by process checks (ownership plan piece 6). */
export function holderGone(s) {
  const m = s && /^holder-pid: (\d+)$/m.exec(s.owner)
  // the run is over only when both are gone: a holder killed without its tree leaves the checks still running
  if (!m) return false
  // Protection is written before the command starts (ownership plan piece 6, D4030): a hold
  // caught between "starting" and the command's number is never judged gone by process
  // checks — only the two-hour age rule, or a forced release, clears it.
  if ([...s.owner.matchAll(/^child-pid: (\S+)$/gm)].at(-1)?.[1] === 'starting') return false
  const pid = Number(m[1]), since = startedOf(s)
  const reused = pid === process.pid && since != null && since < Math.floor(performance.timeOrigin)
  return (reused || !alive(pid)) && !childAlive(s.owner)
}
/* Check and append through the same open file. A retake between the two must never
   send this child to the next holder or recreate a missing owner file. */
export function noteChild(p, lock = LOCK, holderPid = process.pid) {
  if (!p?.pid) return
  try {
    return retryOwner(() => {
      const fd = openSync(join(lock, 'owner.txt'), constants.O_RDWR | constants.O_APPEND)
      try {
        const owner = readFileSync(fd, 'utf8')
        const holder = /^holder-pid: (\d+)$/m.exec(owner)
        if (holder?.[1] !== String(holderPid) || /^waiting: drain$/m.test(owner)) return false
        appendFileSync(fd, 'child-pid: ' + p.pid + '\n')
        return true
      } finally { closeSync(fd) }
    })
  } catch (e) { console.error('Cannot record the heavy command: '+e.message); return false }
}
const NO_ACCESS = 'Cannot take the PC lock from this sandbox. Run a single short unit test file here (a small job), and name several, a slow one or this command in your report for the host.'
/* A move another program can refuse for a moment: every look at the lock opens a file in it, and Windows then refuses to move
   that file or its folder. `still`: asked before each new try, false when there is nothing left to move. */
function move(from, to, still = () => true) {
  for (let i = 0; ; i++) {
    try { renameSync(from, to); return true }
    catch (e) {
      if (i === 12 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 8)
      if (!still()) return false
    }
  }
}
/* one attempt: true when this caller now holds it. The owner file names the chat — its branch in the first line, and the
   app's own number for the session that took it — never the take command's process, which is gone the moment a lock is
   taken by hand and so told a waiter nothing ([GATELOCK-STALE-LIVE]). */
/** @param {string} who @param {string} [lock] @param {number | null} [holderPid] @param {string | null} [kind]
 *  @param {string} [session] @param {boolean} [waiting] @param {string | null} [why] the door's reason (pc-door.mjs) */
export function tryTake(who, lock = LOCK, holderPid = null, kind = null, session = mySession(), waiting = false, why = null) {
  if (existsSync(lock)) return false
  const stage = lock + '.taking-' + randomUUID()
  // Both fields must stay on one line: the guard reads process numbers with a multiline match.
  const oneLine = value => String(value).replace(/[\r\n\u2028\u2029\u0085]+/g, ' ').trim()
  // Every word of this file is shown somewhere, and the kind stays in the lock's history: no key goes in.
  const [branch, ...what] = oneLine(who).split(' — ')
  who = [whose(branch), ...what.length ? [unvalued(what.join(' — '))] : []].join(' — ')
  const k = kind ? unvalued(oneLine(kind)) : ''
  try {
    mkdirSync(stage)
    writeFileSync(join(stage, 'owner.txt'), `${who}\nstarted: ${new Date().toISOString()}\nsession: ${oneLine(session)}\n${k ? `kind: ${k}\n` : ''}${holderPid ? `holder-pid: ${holderPid}\n` : 'taken by hand: refresh it with `gatelock.mjs beat` while its run goes on\n'}`)
    if (why) appendFileSync(join(stage,'owner.txt'), `why: ${oneLine(why)}\n`)
    // Last: the handover takes this line off the end.
    if (waiting) appendFileSync(join(stage,'owner.txt'), 'waiting: drain\n')
    return move(stage, lock, () => !existsSync(lock))
  } catch (e) {
    if (existsSync(lock)) return false
    if (['EPERM','EACCES'].includes(e.code)) {
      throw Error(NO_ACCESS)
    }
    throw e
  } finally {
    if (existsSync(stage)) rmSync(stage, { recursive: true, force: true })
  }
}
/* THE EXPECTED FINISH ([PC-PLACES] step 1, his D3993, 13 Dec 26). A chat finding the lock held must judge whether the
 * PC will be free within about 2½ minutes — under it, it waits; past it, or unknown, a finished desktop walk script goes
 * to GitHub's Windows machines (walk-send.mjs). The holder cannot know its own end (a live walk's length is unknown, a
 * failed run ends early — the three blind reads of 13 Dec 26), so the figure is measured: each hold may name its KIND,
 * the whole command for exec unless named. A successful release records how long it took beside the lock folder,
 * and the expected end uses the median of the same kind's last five successful holds. No kind, no history, or past the
 * expected end: unknown. A broken (dead or stale) lock is not recorded — its length is not a run's. */
// What a chat reads while another holds the PC: the guard's refusal and `status` both say it, so neither sends it to
// wait (his "yes to both", 23 Dec 26: a chat that knew D4424 waited because the guard said only "retry").
export const HEAVY_ELSEWHERE = 'Heavy checks go to GitHub first (D3994): the pull request\'s own run, or '
  + 'raptor-port/scripts/ci/tests-send.mjs for several unit test files or a slow one.'
export const ELSEWHERE = 'Do not just wait. A live walk expected to take over about 15 minutes, and a medium- or high-risk '
  + 'walk\'s extra Opus walker, go to Claude\'s cloud at once. A shorter live walk goes there when its wait is known to be '
  + 'over 5 minutes or reaches 5, counted from the first refusal, an install or a build for it included (D4424): '
  + 'raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md. A finished desktop walk script goes to GitHub '
  + 'when this PC will not be free within about 2½ minutes or that cannot be known (D3993): '
  + 'raptor-port/scripts/ci/walk-send.mjs. ' + HEAVY_ELSEWHERE + ' The rest tries again here once this check finishes: a '
  + 'lone build, install, short unit test file or browser test, a phone script or one still being written or fixed, a look at fit, wrapping or '
  + 'exact looks, and any walk the cloud or GitHub refused or did not start.'
export const historyFile = (lock = LOCK) => process.env.RAPTOR_GATE_HISTORY || `${lock}.history.jsonl`
export const kindOf = s => { const m = s && /^kind: (.+)$/m.exec(s.owner); return m ? m[1].trim() : null }
export const startedOf = s => { const m = s && /^started: (.+)$/m.exec(s.owner); const t = m ? Date.parse(m[1]) : NaN; return Number.isFinite(t) ? t : null }
export function readHistory(file = historyFile()) {
  let text = ''
  try { text = readFileSync(file, 'utf8') } catch { return [] }
  const out = []
  for (const line of text.split('\n')) { if (!line.trim()) continue; try { const h = JSON.parse(line); if (h && typeof h.kind === 'string' && Number.isFinite(h.ms)) out.push(h) } catch {} }
  return out
}
export function typicalMs(kind, history, n = 5) {
  if (!kind) return null
  const xs = history.filter(h => h.kind === kind && h.ms >= 0).slice(-n).map(h => h.ms).sort((a, b) => a - b)
  if (!xs.length) return null
  const m = xs.length >> 1
  return xs.length % 2 ? xs[m] : Math.round((xs[m - 1] + xs[m]) / 2)
}
/* milliseconds until the holder is expected to finish (negative: overdue), or null when it cannot be told */
export function expectedLeftMs(s, history, now = Date.now()) {
  const typ = typicalMs(kindOf(s), history), t = startedOf(s)
  return typ == null || t == null ? null : t + typ - now
}
function recordHold(lock, s, now = Date.now()) {
  const k = kindOf(s), t = startedOf(s)
  if (!k || t == null) return
  try { appendFileSync(historyFile(lock), JSON.stringify({ kind: k, ms: Math.max(0, now - t), ended: new Date(now).toISOString() }) + '\n') } catch {}
}
/* A RUN RELEASES ONLY ITS OWN LOCK (the narrow read, 2 Nov 26): a run that outlived its heartbeat's ceiling may have had
   its lock broken as stale and taken by another chat; when it finally ends, a plain release would delete THAT chat's lock
   and let a third run start beside it. So `run`, `exec` and their signal path release only a lock whose owner file still
   names their own process. A successor chat can clear a stopped run by hand, but only the run knows it succeeded. */
export function release(lock = LOCK, record = true, pid = null, { force = false, refuse = () => false, ended = false } = {}) {
  let owner = '', left = null
  try { owner = retryOwner(()=>readFileSync(join(lock, 'owner.txt'), 'utf8')) } catch (e) {
    if (pid != null) return false
    if (e.code !== 'ENOENT') throw e
    const folder = statSync(lock, { throwIfNoEntry: false })
    if (!folder) return false
    if (Date.now() - folder.mtimeMs <= 10_000) return refuse('the lock was just made. Try again shortly.')
    // Only remove an empty folder. Its owner may have arrived since the read.
    try { rmdirSync(lock) } catch (err) {
      if (err.code === 'ENOENT') return false
      if (err.code === 'ENOTEMPTY' || err.code === 'EEXIST') return refuse('the lock changed. Check its owner.')
      throw err
    }
    return true
  }
  const handTaken = !/^holder-pid:/m.test(owner)
  if (pid != null) {
    if (!ended && childAlive(owner)) return false
    if (!new RegExp(`^holder-pid: ${pid}$`, 'm').test(owner)) return false
  } else if (childAlive(owner)) {
    return refuse('still running — ' + owner.split('\n')[0])
  } else if (!handTaken) {
    // A live number alone can be a reused pid. Only force can override it after three missed beats.
    if (!holderGone({ owner })) {
      const folder = statSync(lock, { throwIfNoEntry: false })
      if (!folder) return false
      if (!force || Date.now() - folder.mtimeMs <= 3 * BEAT_MS) return refuse('still running — ' + owner.split('\n')[0])
    }
    left = statSync(lock, { throwIfNoEntry: false })?.mtimeMs
    record = false
  } else {
    const theirs = sessionOf(owner), ours = mySession()
    const byBranch = theirs === 'unknown' || ours === 'unknown'
    if (!mayBeat({ owner }, ours, byBranch ? branchName(process.cwd()) : '')) {
      if (!force) {
        const held = 'held by ' + owner.split('\n')[0]
        if (byBranch && !/^(?:main|\S+\/\S+)$/.test(ownerBranch(owner))) {
          return refuse(held + "; its owner line does not start with '<branch> — ', so this checkout cannot tell it is yours — use --force only if it is")
        }
        return refuse(held + (byBranch ? ' on another branch' : ' in another session') + '. Use --force only if its work has ended.')
      }
      record = false
    }
    // Asking git can take long enough for another chat to have taken the lock.
    if (byBranch && status(lock)?.owner !== owner.trim()) return refuse('the lock changed. Check its owner.')
  }
  // No more file work before removal: a waiter could have taken over a stale lock during a history write.
  // Free the name in one step. A failed cleanup must never leave a lock
  // with no owner to tell the next walk whether it can start.
  const aside = `${lock}.released-${process.pid}-${Date.now()}`
  if (!move(lock, aside, () => { try { return readFileSync(join(lock, 'owner.txt'), 'utf8') === owner } catch (e) { return e.code !== 'ENOENT' } })) return false
  try { rmSync(aside, { recursive: true, force: true }) } catch {}
  if (record) recordHold(lock, { owner })
  if (basename(lock) !== '.raptor-merge-lock') {
    try { writeFileSync(freedFile(lock), '') } catch {}
    if (left != null) noteBroke(dirname(freedFile(lock)), owner, left)
  }
  return true
}
/* When a check last gave the PC back: the next one, whoever asks, leaves the small jobs their three seconds, or checks run
   back to back by one chat would shut them out for as long as they last. */
const freedFile = lock => join(process.env.RAPTOR_PC_RECORD || lock + '.record', 'freed')
function freedAt(lock) {
  // A file's time holds parts of a millisecond, the clock does not, and the two are read apart: a mark made just now can read as a
  // millisecond or two still to come. Up to 20 ms ahead it counts as made now; further ahead it is no mark, as before.
  const now = Date.now(), read = Math.floor(statSync(freedFile(lock), { throwIfNoEntry: false })?.mtimeMs ?? NaN), at = read > now && read - now <= 20 ? now : read
  return at <= now && now - at < WAIT.settle ? at : null
}
export function releaseIfMine(lock = LOCK, pid = process.pid, record = true) {
  return release(lock, record, pid)
}
/* THE HEARTBEAT: the lock folder's time stamp moved to now — the sign of life `take` and the push guard read. False when
   there is no lock to refresh. */
export function beat(lock = LOCK) {
  try { const now = new Date(); utimesSync(lock, now, now); return true } catch { return false }
}
/* a holder's heartbeat for as long as its command runs, up to MAX_BEAT_MS; returns the stop, called before the lock is released */
export function keepBeating(lock = LOCK, everyMs = BEAT_MS, maxMs = MAX_BEAT_MS, log = console.log) {
  const t0 = Date.now()
  // A run can append a new child between beats. Its own identity stays fixed.
  const identity = () => currentOwner(lock)?.split('\nchild-pid:')[0]
  const owner = identity()
  const t = setInterval(() => {
    if (Date.now() - t0 > maxMs) {
      clearInterval(t)
      log(`gatelock: stopped refreshing the lock after ${Math.round(maxMs / 60000)} min — the command may be hung; the lock goes stale 2 h from now`)
      return
    }
    try {
      if (!owner || identity() !== owner) return clearInterval(t)
      beat(lock)
    } catch (e) { log('Cannot verify the owner for this heartbeat. '+e.message) }
  }, everyMs)
  return () => clearInterval(t)
}
/* this chat's session, and the branch of a folder — what `beat` asks before it refreshes a lock taken by hand */
const clock = ms => new Date(ms).toTimeString().slice(0, 5)
export const mySession = () => process.env.CLAUDE_CODE_HOST_SESSION_ID || process.env.CLAUDE_CODE_SESSION_ID || 'unknown'
const sessionOf = owner => /^session: (.+)$/m.exec(owner)?.[1].trim() || 'unknown'
const ownerBranch = owner => owner.split('\n')[0].split(' — ')[0].trim()
/* May this caller refresh this lock? Only its own (the fresh read): a beat left running after its release would otherwise
   keep the NEXT holder's lock alive, and a hand-taken lock has no process for a waiter to find dead. The session decides
   where both sides know it; otherwise the branch, against the owner file's first line. */
export function mayBeat(s, session = mySession(), branch = '') {
  if (!s) return false
  const theirs = sessionOf(s.owner)
  if (theirs !== 'unknown' && session !== 'unknown') return theirs === session
  return !!branch && ownerBranch(s.owner) === branch
}
/* why a lock may be broken now, or null while it is live: its holder process is gone, or it has had no sign of life for
   STALE_MS. A heartbeat keeps a long run's lock young, so age alone never cuts into a run that is still beating. */
export function breakReason(s) {
  if (!s) return null
  if (holderGone(s)) return 'gone'
  if (s.ageMs > STALE_MS) return 'stale'
  return null
}
/* Break a dead or stale lock without breaking a fresh one (the guard's second read, 17 Oct 26): two waiting chats can
 * both judge the same lock dead, and the slower one would delete the lock the faster one has just taken. Renaming the
 * folder is atomic — only one rename succeeds — and the renamed folder's owner.txt is compared with the one judged: if
 * it is not the same lock, it is put back. */
export function breakLock(lock, judged) {
  /* LOOK BEFORE MOVING ([PUSH-GUARD-LEFTOVERS] (4), 17 Oct 26): a lock that is no longer the one judged is left where it
     is. Moved first and put back after, a third waiter could take the empty name in that instant and the put-back would
     fail, leaving the real holder's lock set aside and two runs at once. The check below the move stays for the gap
     between these two reads. */
  /* a lock whose owner.txt is not written yet is named as status() names it — a chat that has just made the folder is
     never moved aside before it can write its name (the fix's read, 17 Oct 26) */
  /* a lock that beat since it was judged is alive after all (the heartbeat's fresh read): its time stamp, not only its
     owner, is compared — before the move and after it, as the owner is */
  const beatSince = dir => { try { return judged && judged.since != null && statSync(dir).mtimeMs > judged.since } catch { return false } }
  if (judged) {
    if (!existsSync(lock)) return false
    let now = '(no owner.txt)'; try { now = readFileSync(join(lock, 'owner.txt'), 'utf8').trim() } catch {}
    if (now !== judged.owner || beatSince(lock)) return false
  }
  const aside = `${lock}.broken-${process.pid}-${Date.now()}`
  try { renameSync(lock, aside) } catch { return false }                 // someone else broke (or released) it first
  let owner = ''
  try { owner = readFileSync(join(aside, 'owner.txt'), 'utf8').trim() } catch { owner = '(no owner.txt)' }
  if (judged && (owner !== judged.owner || beatSince(aside))) { try { renameSync(aside, lock) } catch {} return false }
  rmSync(aside, { recursive: true, force: true })
  return true
}
let child = null                                                           // the command a run or an exec is running
let stopping = false, ended = false, stopBeat
let asking                                                                 // this run's line in the record
let chosenPorts = [], waitingForPorts
let exitedChild
const commandExited = p => p === exitedChild || p.exitCode != null || p.signalCode != null
const sleep = ms => new Promise(r => setTimeout(r, ms))

// The waiting command owns the lock until the drain succeeds. Stage the
// handover inside that same folder: a retake loses the unique source file,
// so the final rename cannot overwrite another taker's owner.txt.
const currentOwner = lock => retryOwner(() => status(lock,true)?.owner)
// The drain is over: only the waiting line goes; the launcher's own number stays the holder (no key, piece 7).
function handOver(lock, owner) {
  const staged = join(lock, randomUUID())
  writeFileSync(staged, owner.replace(/\nwaiting: drain$/, '') + '\n', {flag:'wx'})
  try {
    if (currentOwner(lock) !== owner) throw Error('PC lock changed during handover.')
    if (!move(staged, join(lock,'owner.txt'), () => currentOwner(lock) === owner)) throw Error('PC lock changed during handover.')
  } finally { rmSync(staged, {force:true}) }
}

/* a dead or stale lock set aside, and said. A lock that cannot be broken (a folder still in use) is waited on like any
   other — never retried without a pause */
function brokeDead(lock, s, log, root) {
  const broken = breakReason(s)
  if (!broken || !breakLock(lock, s)) return false
  if (root) noteBroke(root, s.owner, s.since)
  const who = s.owner.split('\n')[0]
  log(broken === 'gone' ? `gatelock: broke a lock whose run ended without releasing it — ${who}`
    : `gatelock: broke a stale lock (no sign of life for ${Math.round(s.ageMs / 60000)} min) — ${who}`)
  return true
}
/** Who holds the lock and when it will be free, for the words of a wait (say.on). */
export function heldBy(s, lock = LOCK) {
  const left = expectedLeftMs(s, readHistory(historyFile(lock)))
  return { who: s.owner.split('\n')[0], since: startedOf(s), freeIn: left > 0 ? left : null, older: !/^why: /m.test(s.owner) }
}
/* The bookings' record is busy, or cannot be read (pc-places marks the error): the check did not run, and its place is kept. */
const recordWords = e => new PcBusy(e.record === 'busy' ? say.recordBusy : say.recordBroken(e.file, e.message), 'record-' + e.record)
/* THE PC, FOR A HEAVY CHECK ([PC-DOOR] §2.3, his D4430). It waits in a line and holds nothing: the lock is taken only
   when it can be used, so nobody is shut out for a wait that ends in nothing. Then the small jobs already running are
   waited for, as before. Five minutes in all; the place in line is kept for fifteen. */
async function takePC(who, { lock, everyMs = WAIT.look, log, holderPid, kind, pc, why, what, session = mySession(), waitMs = waitLimit() }) {
  const { createPC } = await import('./pc-places.mjs')
  const box = pc ?? createPC({ lock, log })
  const root = box.root ?? (process.env.RAPTOR_PC_RECORD || lock + '.record')
  // The limit is kept on a clock nobody can set back.
  const clock = () => performance.now(), began = clock(), end = began + waitMs
  const me = joinLine(root, { branch: ownerBranch(who), session, what: what ?? kind ?? who })
  const touch = setInterval(() => touchLine(root, me), WAIT.look)
  let said = false, held = false, freeSince = null, kept = true, looked = false
  /* The bookings. The first look writes, so a sandbox with no access to the record is found here: refused twice, it is told
     what to do. One brief refusal, a file another program has open, is not that. A record that is busy, or that nobody can
     read, ends the ask: what is booked is not known (W8). */
  async function look() {
    for (let again = false; ; again = true) try {
      const seen = await box.peek?.(!looked) ?? {}
      looked = true
      return seen
    } catch (e) {
      if (e.record) throw recordWords(e)
      if (!['EPERM', 'EACCES'].includes(e.code)) throw e
      if (again) throw Error(NO_ACCESS)
      await sleep(250)
    }
  }
  const busy = on => new PcBusy(say.gaveUp({ job: 'heavy', on, waited: clock() - began, asks: me.asks, early: clock() < end }))
  try {
    for (;;) {
      const s = status(lock)
      if (s && brokeDead(lock, s, log, root)) continue
      let on = null, pause = everyMs, settling = false
      if (s) { held = true; freeSince = null; on = heldBy(s, lock) }
      else {
        freeSince ??= Date.now()
        const freed = freedAt(lock)
        if (freed) { held = true; freeSince = Math.max(freeSince, freed) }
        const settle = held ? WAIT.settle - Math.max(0, Date.now() - freeSince) : 0
        const { walk, ended, old, small } = await look()
        // What cannot end in time counts first, whatever else is booked beside it.
        const never = [walk, ended, old].find(on => on && (on.stuck || on.freeIn > end - clock()))
        const first = firstWaiting(root, me)
        // Said in the line at once: while the first ask waits for a walk, new small jobs wait too (D4186).
        if (me.walk !== !!walk) { me.walk = !!walk; touchLine(root, me) }
        if (never || walk || ended) on = never ?? walk ?? ended
        else if (first) on = { who: first.branch, what: 'asked first: ' + first.what.slice(0, 120), since: first.first, freeIn: null }
        else if (settle > 0) { settling = true; pause = Math.min(everyMs, settle) }
        // With nothing left to wait for, the last seconds are as good as the first.
        else if (small && end - clock() < Math.min(WAIT.worth, waitMs / 10)) on = small
        else if (tryTake(who, lock, holderPid, kind, session, true, why)) {
          await closePC(lock, holderPid, box, end - clock(), busy)
          kept = false
          return true
        }
      }
      // It leaves at once when what it waits for cannot end in time.
      if (on && (on.freeIn > end - clock() || on.stuck)) throw busy(on)
      if (clock() >= end) throw busy(on ?? { who: 'the PC', what: 'taken by another check', freeIn: null })
      if (on && !said) { said = true; log(say.waiting(who, on)) }
      if (!settling) pause = Math.min(pause, Math.max(1, end - clock()))
      await sleep(pause)
    }
  } catch (e) {
    // Whatever stopped it, the check did not run, and a runner that shows these words must not call it a failed test.
    throw e instanceof InvalidBooking ? e : new InvalidBooking('PC DOOR — NOT RUN: ' + e.message, { cause: e })
  } finally {
    clearInterval(touch)
    leaveLine(root, me, kept)
  }
}
/* The lock is ours: wait for the small jobs already running, then hand it over to the run. */
async function closePC(lock, holderPid, box, left, busy) {
  let owner, stop
  try {
    owner = currentOwner(lock)
    stop = keepBeating(lock)
    await box.drain(undefined, Math.max(0, left))
    const active = retryOwner(()=>status(lock,true))
    if (!owner || active?.owner !== owner) throw Error('PC lock changed while waiting. Retry the command.')
    if (active.ageMs > STALE_MS) throw Error('Waiting lock expired. Retry the command.')
    handOver(lock,owner)
  } catch (e) {
    // If the count is unknown a heavy run cannot safely start.
    if (!owner || status(lock)?.owner === owner) release(lock, false, holderPid)
    if (e.record) throw recordWords(e)
    if (!e.busy) throw e
    let seen
    try { seen = await box.peek?.() } catch {}
    const { walk, ended, old, small } = seen ?? {}
    throw busy(walk ?? ended ?? old ?? small ?? { who: 'the PC', what: 'small jobs', freeIn: null })
  } finally { stop?.() }
}

export async function take(who, { lock = LOCK, everyMs, log = console.log, holderPid = null, kind = null, ...more } = {}) {
  let said = false, warned = false
  const merge = basename(lock) === '.raptor-merge-lock'
  // Heavy work runs only through its owning launcher (ownership plan piece 7, his D4032).
  if (!merge && !holderPid) throw Error('The checks lock is no longer taken by hand (D4032). Run the heavy command through: '
    + 'node scripts/gatelock.mjs exec "<branch> — <what>" -- <command>')
  if (!merge) return takePC(who, { lock, everyMs, log, holderPid, kind, ...more })
  // The merge lock: held by hand, waited for as long as it takes.
  for (;;) {
    if (tryTake(who, lock, holderPid, kind)) return true
    const s = status(lock)
    if (brokeDead(lock, s, log)) continue
    if (!said && s) {
      log(`gatelock: waiting — held by ${s.owner.split('\n')[0]} (last sign of life ${Math.round(s.ageMs / 60000)} min ago)`)
      said = true
    }
    /* a lock taken by hand beats only when its holder says so: past an hour without one, the holder is the one to ask (D302) */
    if (!warned && s && /^taken by hand/m.test(s.owner) && s.ageMs > STALE_MS / 2) {
      log('gatelock: it was taken by hand and is broken after 2 h with no beat — ask its holder before then (D302)')
      warned = true
    }
    await sleep(everyMs ?? 30_000)
  }
}

/* A PORT NOBODY IS ANSWERING ON ([GATELOCK-STALE-PORT], 18 Oct 26 — built the night of 20 Oct 26). Outside CI the browser
 * tests REUSE a server already on their port (playwright.config.ts reuseExistingServer), so a preview another chat left on
 * 4173 had the whole check run test that chat's old build: seven false failures one night, twenty-nine the next. A port is
 * taken as busy when anything answers a connection on localhost, or when it cannot be listened on. */
export function portAnswering(port, host = '127.0.0.1', ms = 400) {
  return new Promise(res => {
    const s = connect({ port, host }); let done = false
    const end = v => { if (!done) { done = true; s.destroy(); res(v) } }
    s.once('connect', () => end(true)); s.once('error', () => end(false)); s.setTimeout(ms, () => end(false))
  })
}
export function portListenable(port) {
  return new Promise(res => {
    const srv = createServer(); srv.once('error', () => res(false))
    srv.listen(port, () => srv.close(() => res(true)))
  })
}
export async function portBusy(port) {
  const answers = await Promise.all([portAnswering(port), portAnswering(port,'::1')])
  return answers.some(Boolean) || !(await portListenable(port))
}
export async function freePort(from = 4300, to = 4399, busy = portBusy) {
  for (let p = from; p <= to; p++) if (!(await busy(p))) return p
  throw new Error(`gatelock: no free port between ${from} and ${to}`)
}
/* the ports the browser runs use: a set one must be free (a busy one would be REUSED — another build tested), an unset one is
 * chosen free; returns the env to run with, or throws with the reason */
export async function browserPorts(env, busy = portBusy) {
  const out = { ...env }, said = []
  for (const [name, from] of [['E2E_PORT', 4300], ['SMOKE_PORT', 4350]]) {
    if (out[name]) {
      if (await busy(Number(out[name]))) throw new Error(`gatelock: ${name}=${out[name]} is already answering — another chat's preview would be tested instead of this build. Stop it, or unset ${name} and a free port is chosen.`)
      said.push(`${name}=${out[name]}`)
    } else { out[name] = String(await freePort(from, from + 49, busy)); said.push(`${name}=${out[name]} (free)`) }
  }
  return { env: out, said: said.join(', ') }
}
/* a command that serves the bundle for browser tests */
export const runsBrowser = cmd => /playwright\s+test|test:e2e|\be2e:(?:board|quick|leave)\b|smoke:tracker|smoke\.mjs/.test(cmd)

/* the gate set, in the order raptor-port/CLAUDE.md §Build & verify gives */
const GATES = [
  ['unit', 'npx', ['vitest', 'run']],
  ['build', 'npm', ['run', 'build']],
  ['tfin', 'node', ['reference/tfin.js']],
  ['e2e', 'npx', ['playwright', 'test', '--reporter=line']],
  ['smoke', 'npm', ['run', 'smoke:tracker']],
  ['rulecheck', 'node', ['scripts/rulecheck.mjs']],
  ['docsize', 'node', ['scripts/docsize.mjs']],
]
// Builds and unit runs inside this hold are its own work, not competition.
const childEnv = env => ({ ...env, RAPTOR_GATE_HOLDER: String(process.pid) })
// Stop a command and everything it started (Windows: the whole tree).
function stopTree(p) {
  try {
    if (p?.pid && p.exitCode === null && p.signalCode === null) {
      if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(p.pid), '/T', '/F'], { windowsHide: true })
      // Elsewhere the command leads its own process group (see GROUP): the shell and everything under it stop
      // together — signalling the shell alone left the command running on Linux (GitHub's run, 15 Dec 26).
      else { try { process.kill(-p.pid, 'SIGTERM') } catch { p.kill('SIGTERM') } }
    }
  } catch {}
}
// A heavy command starts only once its protection is written, and never runs
// unprotected (ownership plan piece 6): no "starting" line, nothing starts; no
// number line, the command is stopped and its end awaited before failing.
let unprotected = false
function startProtected(start) {
  if (stopping) return null
  if (noteChild({ pid: 'starting' }, LOCK, process.pid) === false) {
    unprotected = true
    return null
  }
  const p = child = start()
  if (noteChild(p, LOCK, process.pid) === false) {
    unprotected = true
    console.error('gatelock: could not record the heavy command; stopping it')
    stopTree(p)
  }
  return p
}
function runOne(cmd, args, cwd, file, env = process.env) {
  return new Promise(res => {
    if (stopping) return res(1)
    const out = createWriteStream(file)
    // GROUP: off Windows the command leads its own process group, so stopTree reaches all of it.
    const p = startProtected(() => spawn(cmd, args, { cwd, shell: process.platform === 'win32', env: childEnv(env), detached: process.platform !== 'win32' }))
    if (!p) { out.end('gatelock: could not protect the heavy command; nothing ran\n'); return res(1) }
    p.stdout.pipe(out); p.stderr.pipe(out)
    p.on('close', code => { out.end(); res(unprotected ? 1 : code ?? 1) })
    p.on('error', () => { out.end(); res(1) })
  })
}
async function runAll(from, logs, why, chat) {
  mkdirSync(logs, { recursive: true })
  const who = `${process.env.GATELOCK_WHO || branchName(from)} — the full gate set`
  asking = noteAsk(recordRoot(), { kind: 'the full gate set', what: 'the full gate set', why, branch: branchName(from), session: mySession(), chat })
  await asking.wait(take(who, { holderPid: process.pid, kind: 'the full gate set', what: 'the full gate set', why }))
  releaseOnSignal()
  stopBeat = keepBeating()
  let bad = 0, passed = false
  try {
    /* the port is chosen once the lock is ours, not before a wait behind another chat (the night's blind read, L2) */
    const ports = await browserPorts(process.env)
    chosenPorts = [Number(ports.env.E2E_PORT), Number(ports.env.SMOKE_PORT)]
    console.log(`gatelock: the browser runs on ${ports.said}`)
    for (const [name, cmd, args] of GATES) {
      if (stopping) break
      const t = Date.now(), file = join(logs, `gate-${name}.log`)
      const code = await runOne(cmd, args, from, file, ports.env)
      if (code !== 0) bad++
      console.log(`${code === 0 ? 'PASS' : 'FAIL'} ${name} (${Math.round((Date.now() - t) / 1000)} s) → ${file}`)
      // An unprotected gate stops the run: no later gate starts (ownership plan piece 6).
      if (unprotected) break
    }
    passed = bad === 0
  } finally {
    if (!stopping || await quietPorts()) endHold(passed)
    asking.end('ran', passed ? 0 : 1)
  }
  return bad
}
// On Ctrl-C npm kills its inner shell, leaving the runner beyond the
// tree stop's reach. The runner holds its port until teardown. Both ways
// out must share one wait and one decision while the lock keeps beating.
function quietPorts() {
  if (!chosenPorts.length) return true
  return waitingForPorts ??= wait()
  async function wait() {
    const deadline = performance.now() + QUIET_MS
    let said = false
    for (;;) {
      const busy = await Promise.all(chosenPorts.map(port => portBusy(port)))
      const index = busy.indexOf(true)
      if (index < 0) return true
      const left = deadline - performance.now()
      if (left <= 0) {
        console.error(`gatelock: the browser test run is still running on port ${chosenPorts[index]} after ${QUIET_MS / 1000} s. Giving up — the PC now counts itself free while it finishes`)
        return false
      }
      if (!said) {
        console.error(`gatelock: waiting for the browser test run to stop (up to ${QUIET_MS / 1000} s)`)
        said = true
      }
      await sleep(Math.min(250, left))
    }
  }
}
// The command can finish while the interrupt waits for it. Whichever path gets
// here first ends the hold, and an interrupted run never counts as a success.
function endHold(passed, note = '') {
  if (ended) return
  ended = true
  stopBeat()
  try {
    // Windows can give the shell's number to another program during the
    // port wait. Trust an exit we witnessed over a second check of that number.
    const options = waitingForPorts && child?.pid && commandExited(child) ? { ended: true } : undefined
    const released = release(LOCK, passed && !stopping, process.pid, options)
    if (!released) console.error(`gatelock: not released${note} — check: node scripts/gatelock.mjs status`)
    else if (note) console.log(`gatelock: released${note}`)
  } catch (e) {
    console.error(`gatelock: release could not be confirmed (${e.message}) — check status`)
  }
}
/* an interrupt (Ctrl-C, a stop) stops the command it is running, THEN releases — a run must never go on after the lock is
 * free; a hard kill of this process is caught by holder-pid instead */
function releaseOnSignal() {
  const stop = async () => {
    if (stopping) return
    try {
      stopping = true
      const p = child
      // A runner orphaned by npm can keep run's output pipes open long
      // after the shell exits. Its port tells us when the runner stops.
      let closed = false
      const stopped = () => !p?.pid || closed || commandExited(p)
      if (!stopped()) {
        p.once('exit', () => { exitedChild = p })
        p.once('close', () => { closed = true })
      }
      stopTree(p)
      // Windows can spend the old timeout inside taskkill. Give Node time
      // after it returns to collect the child and report its exit.
      const deadline = performance.now() + 2000
      while (!stopped() && performance.now() < deadline) await sleep(25)
      if (!stopped()) console.error('gatelock: the command did not stop; keeping the lock')
      else if (await quietPorts()) endHold(false)
    } finally { asking?.end('ran', 130); process.exit(130) }
  }
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP']) { try { process.on(sig, stop) } catch {} }
}
/* a command run with no lock of this launcher's: shown, ended with it, its code passed on */
const notStarted = (name, e) => console.error(`gatelock: "${name}" could not be started (${e.code ?? e.message}). Nothing ran.`)
/* False: it never started. */
async function runPlain(how) {
  const p = child = startWords(how, { stdio: 'inherit', detached: process.platform !== 'win32' })
  // A small job's own runner hands its place back when interrupted: two seconds for that, then the whole tree is stopped.
  // On Windows the console has told it already; elsewhere it leads a group of its own and is told here.
  let interrupted = false
  const stop = () => {
    if (interrupted) return
    interrupted = true
    if (process.platform !== 'win32') stopTree(p)
    setTimeout(() => { stopTree(p); process.exit(130) }, 2000)
  }
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP']) { try { process.on(sig, stop) } catch {} }
  const code = await new Promise(res => { p.on('error', e => { if (!p.pid) notStarted(how.file, e); res(p.pid ? 1 : 2) }); p.on('close', c => res(c ?? 1)) })
  if (interrupted) process.exit(130)
  process.exitCode = code
  return !!p.pid
}
/* The branch as git's own files hold it. Asking git took 54 to 93 ms on a quiet PC and far longer beside a heavy check, so the
   jobs that waited longest were the ones written down as "unknown". Undefined: none, or git keeps it another way. */
function headBranch(from) {
  if (process.env.GIT_DIR) return
  try {
    for (let dir = resolve(from); ; dir = dirname(dir)) {
      const dot = join(dir, '.git'), found = statSync(dot, { throwIfNoEntry: false })
      if (found) {
        const at = found.isDirectory() ? dot : resolve(dir, /^gitdir: (.+)$/m.exec(readFileSync(dot, 'utf8'))[1].trim())
        return /^ref: refs\/heads\/(?!\.invalid$)(.+)$/m.exec(readFileSync(join(at, 'HEAD'), 'utf8'))?.[1].trim()
      }
      if (dirname(dir) === dir) return
    }
  } catch {}
}
/* the branch, so the lock's owner line names it (the guard matches "<branch> — …"); what its files do not say, git is asked */
export function branchName(from, fallback = 'a chat', timeout = 0) {
  const read = headBranch(from)
  if (read) return read
  try { const r = spawnSync('git', ['symbolic-ref', '--short', '-q', 'HEAD'], { cwd: from, encoding: 'utf8', windowsHide: true, timeout }); return (r.status === 0 && r.stdout.trim()) || fallback } catch { return fallback }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
// Load record helpers after this module has exported the old lock functions.
const codeOf = e => e?.busy ? 75 : e instanceof InvalidBooking ? 2 : 1
if (isMain) main().catch(e => { console.error(e.message); process.exitCode = codeOf(e) })
async function main() {
  const [verb, ...rest] = process.argv.slice(2)
  // an option is read only before a "--": what follows it is exec's command, whose own words are never ours
  const dash = rest.indexOf('--'), ours = dash >= 0 ? rest.slice(0, dash) : rest
  const opt = n => { const i = ours.indexOf(n); return i >= 0 ? ours[i + 1] : null }
  const who = ours.find((word, i) => !word.startsWith('--') && !['--kind', '--why', '--chat', '--in'].includes(ours[i - 1]))
  // a missing value reads as an empty reason, which the door refuses with its list
  const typed = ours.includes('--why') ? opt('--why') ?? '' : undefined
  const chat = opt('--chat') ?? undefined
  if (verb === 'status') {
    const { livePorts } = await import('./pc-record.mjs')
    const { createPC, freesAt, processorPercent } = await import('./pc-places.mjs')
    const pc = createPC()
    const s = status()
    const left = s ? expectedLeftMs(s, readHistory()) : null
    if (opt('--for-walk')) {
      const n = Number(opt('--for-walk'))
      if (!Number.isInteger(n) || n < 1 || n > 12) throw Error('Expected 1–12 browsers')
      // With a check in line the PC is not free, whoever holds it: a walk asked now waits behind it, nobody knows how long.
      const first = firstWaiting(pc.root)
      if (first) return console.log(JSON.stringify({ held: true, owner: first.branch, started: first.first, leftMs: null }))
      if (s && !breakReason(s)) return console.log(JSON.stringify({
        held: true, owner: s.owner.split('\n')[0], started: startedOf(s), leftMs: left }))
      const previews = Number(opt('--previews') ?? 1)
      if (!Number.isInteger(previews) || previews < 1 || previews > n) throw Error('Invalid preview count')
      const leftMs = await processorPercent() > 90 ? null : await pc.estimate(n, previews)
      return console.log(JSON.stringify({ held: leftMs !== 0, leftMs, owner: 'the browser places' }))
    }
    let state, unread, writing = false, ports = []
    try { state = pc.snapshot(); ({ ports, unread } = state) }
    catch (e) {
      unread = e.file
      writing = e.record === 'busy'
      console.error('Cannot read PC bookings: ' + e.message)
      try { ports = livePorts() } catch (e) { unread ??= e.file }
    }
    const light = state?.light ?? []
    const unsure = writing ? 'the PC\'s bookings are being written this moment: look again in a minute' : state && !unread ? '' :
      `the PC's record cannot be read${unread ? ` (${unread.replaceAll('\\', '/')})` : ''}: cannot tell what is running. Ask the running chats`
    if (ours.includes('--json')) return console.log(JSON.stringify({ held: !!s, owner: s ? unvalued(s.owner.split('\n')[0]) : null,
      started: startedOf(s), kind: kindOf(s) && unvalued(kindOf(s)), ageMs: s ? s.ageMs : null, leftMs: left, breakable: s ? breakReason(s) : null,
      light, ports, unread: unread ?? null, free: state?.free ?? null, reserve: 2, tickets: state?.held, tests: state?.tests, testLimit: 8, lightLimit: 4 }))
    else if (!s) console.log(unsure ? `no heavy check, but ${unsure}.` : 'free')
    else if (breakReason(s)) console.log(`${unsure ? `no heavy check, but ${unsure}. A lock is` : 'free:'} left over from ${unvalued(s.owner.split('\n')[0])}, ` +
      (breakReason(s) === 'gone' ? 'whose run ended without releasing it' : `with no sign of life for ${Math.round(s.ageMs / 60000)} min`) + '. The next check that asks clears it.')
    else {
      const when = left == null ? 'finish time unknown' : left < 0 ? `overdue by about ${Math.round(-left / 60000)} min (finish time unknown)` : `expected to finish in about ${Math.round(left / 60000)} min`
      // Its true age, not that of its last beat.
      console.log(`held by ${unvalued(s.owner.replace(/\n/g, ' · '))} (${Math.round((Date.now() - (startedOf(s) ?? s.since)) / 60000)} min) — ${when}`)
      if (/^waiting: drain$/m.test(s.owner) && light.length) console.log('finishing small jobs first: ' + light.map(t => `${t.kind} (${t.branch})`).join(', '))
      // Only for another chat's live check: never this chat's own, a dead one, or the merge lock (it holds no work back).
      const own = sessionOf(s.owner) !== 'unknown' && sessionOf(s.owner) === mySession()
      if (!own && basename(LOCK) !== '.raptor-merge-lock') console.log(ELSEWHERE)
    }
    if (state) {
      console.log(`places: ${12-state.free} held, ${state.free} free, 2 held back · light: ${light.length}/4 · browser tests: ${state.tests}/8`)
      for (const t of state.held) console.log(`${t.numbers.join(',') || 'light'} — ${t.branch} (${t.session}) ${t.kind} · port ${t.port || '-'} · ${Math.round((Date.now() - t.started) / 60000)} min` +
        (freesAt(t) ? ` · program ended, frees at ${clock(freesAt(t))}` : ''))
    }
    for (const e of readLine(pc.root)) console.log(`in line — ${e.branch} · ${e.what.slice(0, 120)} · asked ${clock(e.first)} · ` +
      (isWaiting(e) ? 'waiting now' : `away, its place kept until ${clock(e.touched + WAIT.kept)}`))
    if (light.length) console.log(`light work now: ${light.length} — ` + light.map(t => `${t.kind} (${t.branch})`).join(', '))
    if (ports.length) console.log('ports given out: ' + ports.map(t => `${t.port} (${t.who})`).join(', '))
    console.log('Do not poll this: a job asked for now waits its turn by itself.')
  }
  else if (verb === 'report') {
    const { report } = await import('./pc-report.mjs')
    // The bookings as they stand now: this look gives back what nobody holds, and writes it down.
    let held, unread
    try { ({ held, unread } = (await import('./pc-places.mjs')).createPC().snapshot()) }
    catch (e) {
      // Busy, or no access to write: read as they stand. What cannot be read at all is said, with its name.
      const file = join(recordRoot(), 'places.json')
      if (e.record === 'broken') unread = e.file
      try { held = JSON.parse(readFileSync(file, 'utf8')).tickets.filter(t => Number.isFinite(t?.started)) }
      catch (e) { if (e.code !== 'ENOENT') unread ??= file }
    }
    const s = status(), pid = Number(/^holder-pid: (\d+)$/m.exec(s?.owner ?? '')?.[1])
    // No beat for three minutes: stopped, its number another program's by now, or hung with its command still there (it beats for
    // four hours, and has the PC until the lock goes stale).
    const quiet = !!s && s.ageMs >= 3 * BEAT_MS, live = !!s && !breakReason(s) && (!quiet || childAlive(s.owner))
    process.exitCode = report({ held, unread, lock: pid ? { pid, started: startedOf(s), last: s.since, live, hung: live && quiet } : null, root: recordRoot(), history: historyFile(), since: opt('--since'), json: ours.includes('--json'), morning: ours.includes('--morning'),
      who: chat ? 'chat ' + chat : branchName(process.cwd()) })
  }
  else if (verb === 'port') {
    const { givePort, releasePort } = await import('./pc-record.mjs')
    if (ours.includes('--release')) {
      const port = Number(opt('--release'))
      if (!releasePort(port, ours.includes('--force'))) throw new Error('Port not released. Check the port and owner. Use --force only if its work has ended.')
      console.log(`released port ${port}`)
    } else {
      const ticket = await givePort(opt('--who') || who)
      if (!ticket) throw new Error('Could not reserve a port from 4600 to 4649. Check the available ports and the PC record.')
      console.log(ticket.port)
    }
  }
  else if (verb === 'take') { await take(who || 'a chat', { kind: opt('--kind') }); console.log('gatelock: taken') }
  else if (verb === 'release') {
    const refuse = reason => { console.log('gatelock: not released — ' + reason); process.exitCode = 1; return false }
    if (release(LOCK, !ours.includes('--failed'), null, { force: ours.includes('--force'), refuse })) console.log('gatelock: released')
    else if (!process.exitCode) console.log('gatelock: no lock to release')
  }
  else if (verb === 'beat') {
    const s = status()
    if (!s) { console.log('gatelock: no lock to refresh'); process.exitCode = 1 }
    else if (!mayBeat(s, mySession(), branchName(process.cwd()))) { console.log(`gatelock: not yours — not refreshed (held by ${s.owner.split('\n')[0]})`); process.exitCode = 1 }
    else if (beat()) console.log(`gatelock: refreshed — held by ${s.owner.split('\n')[0]}`)
    else { console.log('gatelock: no lock to refresh'); process.exitCode = 1 }
  }
  else if (verb === 'run') {
    const from = resolve(opt('--from') || join(dirname(fileURLToPath(import.meta.url)), '..'))
    const logs = resolve(opt('--logs') || join(tmpdir(), 'raptor-gates'))
    if (membership().inside) {
      // It would wait for the command it was started by.
      console.error('PC DOOR — NOT RUN: this command already has the PC, and `run` takes it for itself. Start `gatelock.mjs run` on its own, or run the gates one by one here.')
      process.exitCode = 2
      return
    }
    const asked = door('the full gate set', { why: typed, cwd: from, branch: branchName(from), from: 'run' })
    if (!asked.run) { noteRefused(recordRoot(), { kind: 'the full gate set', way: asked.way, what: 'the full gate set', branch: branchName(from), session: mySession(), chat })
      console.error(asked.text); process.exitCode = asked.code; return }
    let code = 1
    try { code = (await runAll(from, logs, asked.why, chat)) ? 1 : 0 } catch (e) { console.log(String(e && e.message || e)); code = codeOf(e) }
    process.exitCode = stopping ? 130 : code
  } else if (verb === 'exec' && who && dash > 0 && rest.length > dash + 1) {
    // one word after "--" is a whole command line, run as written; several are words, each kept whole. `cmd` only names it.
    const parts = rest.slice(rest.indexOf('--') + 1)
    let ran = false
    // Last of all, so a filter typed after the command still shows it.
    process.on('exit', () => { if (!ran) try { writeSync(2, 'gatelock: NOT RUN — the command after "--" did not start.\n') } catch {} })
    const cmd = parts.length === 1 ? parts[0] : parts.map(a => /[\s"&|;<>]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a).join(' ')
    if (opt('--in')) process.chdir(resolve(opt('--in')))
    // A wrong reason is said wherever it is typed. A true one inside a hold changes nothing: the hold's own counts.
    const checked = typed === undefined ? { run: true } : door('other', { why: typed })
    if (!checked.run) { console.error(checked.text); process.exitCode = checked.code; return }
    // Before the door and the lock: what cannot start waits for nothing.
    const how = howToStart(parts)
    if (how.refused) { console.error(how.refused); process.exitCode = 2; return }
    // Inside its own hold: the command is part of that hold, its key unchanged. A command that books for itself (one test
    // file, a build, an install) needs no hold at all: its own runner books a small place, or meets the door.
    if (membership().inside) { ran = true; ran = await runPlain(how); return }
    const { browserRequest } = await import('./pc-places.mjs')
    const oneBrowserFile = args => browserRequest(args, 1).type === 'browser'
    // Several unit test files with no reason go on only where the test program is known to ask the door for them (D4853): asked first, for a command
    // that seems to book for itself may be led elsewhere by an option.
    const named = typed === undefined && !asksItself(parts) && severalNamed(parts)
    if (typed === undefined && !named && booksItself(parts, { oneBrowserFile })) { ran = true; ran = await runPlain(how); return }
    const kind = wholeCheck(parts)
    // A frozen copy has no branch: the words the chat gave say whose it is.
    const branch = branchName(process.cwd(), ownerBranch(who)), told = { kind, what: parts.length > 1 ? parts : cmd, branch, session: mySession(), chat }
    const asked = named ? door('unit files', { typed: true, files: named, filtered: /(?:^|\s)(?:-t|--testNamePattern)(?:[\s=]|$)/.test(parts.join(' ')), branch, from: 'exec' }) : door(kind, { why: typed, cwd: movedTo(parts), branch, from: 'exec' })
    if (!asked.run) { noteRefused(recordRoot(), { ...told, ...named && { kind: 'unit files' }, way: asked.way }); console.error(asked.text); process.exitCode = asked.code; return }
    // Given with no reason, the PC is asked for again by each runner inside, and with CI set none asks: CI is not passed on.
    const unasked = asked.why === 'no-route', ci = unasked && Object.keys(process.env).filter(k => /^CI$/i.test(k))
    if (unasked && hidesByCI(parts)) {
      noteRefused(recordRoot(), { ...told, way: null })
      console.error('PC DOOR — NOT RUN (D4430): CI is set in this command, and with CI set its runner asks nobody and is not counted. Take CI out: it runs, or says how GitHub can. ' + say.again({ from: 'exec' }, 'x'))
      process.exitCode = 2
      return
    }
    // On stderr: a caller may be reading the command's own output.
    if (unasked) console.error('gatelock: this command is not read: anything inside it that GitHub can run will be refused (D4430)' + (ci.length ? '. CI is not passed on to it' : ''))
    // its kind, for the expected finish: named with --kind, else the command line itself (the same command, the same kind)
    asking = noteAsk(recordRoot(), { ...told, why: asked.why })
    await asking.wait(take(who, { holderPid: process.pid, kind: opt('--kind') || masked(told.what), what: told.what, why: asked.why }))
    releaseOnSignal()
    stopBeat = keepBeating()
    let code = 1, started = false
    try {
      /* the port is chosen once the lock is ours (the night's blind read, L2); a refusal still releases it (finally) */
      let env = { ...process.env }
      for (const k of ci || []) delete env[k]
      if (runsBrowser(cmd)) {
        try {
          const ports = await browserPorts(env)
          env = ports.env
          chosenPorts = [Number(env.E2E_PORT), Number(env.SMOKE_PORT)]
          console.log(`gatelock: the browser runs on ${ports.said}`)
        }
        catch (e) { console.log(String(e && e.message || e)); env = null }
      }
      if (env) code = await new Promise(res => {
        // GROUP (as runOne): off Windows the shell and its command form one process group for stopTree.
        const p = startProtected(() => startWords(how, { stdio: 'inherit', env: childEnv(env), detached: process.platform !== 'win32' }))
        if (!p) {
          console.error('gatelock: could not protect the heavy command; nothing ran')
          return res(1)
        }
        started = ran = true
        p.on('error', e => {
          if (p.pid) return res(1)
          started = ran = false
          notStarted(parts[0], e)
          res(2)
        })
        p.on('close', c => res(unprotected ? 1 : c ?? 1))
      })
    } finally {
      if (!stopping || await quietPorts()) endHold(code === 0, started ? ` (the command exited ${code})` : ' (nothing ran)')
      asking.end(started ? 'ran' : 'failed', code)
    }
    process.exitCode = stopping ? 130 : code
  } else { console.log('usage: gatelock.mjs status [--json] | report [--since <time>] [--json] [--morning] | port [--who "<who>"] | port --release <port> [--force] | take "<who — what>" [--kind <k>] | release [--failed] [--force] | beat | run [--why <r>] [--from raptor-port] [--logs dir] | exec "<who — what>" [--why <private|windows|timing>] [--in <folder>] [--chat <n>] [--kind <k>] -- <command>'); process.exitCode = 2 }
}
