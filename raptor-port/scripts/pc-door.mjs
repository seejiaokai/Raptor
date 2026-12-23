// THE PC'S ONE DOOR ([PC-DOOR], his D4430, 23 Dec 26): who may have the whole PC, the line, the record, the words.
// The design: docs/superpowers/plans/2026-12-23-pc-door-plan.md. Node's own modules only (and the sender's form): the
// guard and a fresh checkout's install both load this file.
//
// ONE RULE: the whole PC is given only by door(). The three things that take the checks lock ask it (gatelock's exec and
// run, pc-places' startHeavy), and a runner inside a hold asks again (insideDoor). It never reads a command's text to
// decide what the command is: each runner knows what it is about to run, and git knows whether GitHub can take this folder.
// On GitHub (CI set) nothing asks it: that check stays the first line of every runner's setup.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MAX_SENDS, minutesFor, readTimes, TEST_FILE, TOO_WIDE } from './ci/tests-form.mjs'

const PORT = fileURLToPath(new URL('../', import.meta.url)).replace(/[\\/]$/, '')
const slash = p => String(p).replaceAll('\\', '/')

// ---- who may have the whole PC ---------------------------------------------------------------------------------------
/* What GitHub can do with each kind: 'send' (the chosen-tests sender), 'run' (the pull request's own run), null (no way
   yet). A kind that is not here has none. WHEN THE REPO GOES PRIVATE (his D3904) the full check returns to his PC: the
   'run' rows become null, here and nowhere else. */
export const ROUTES = {
  'unit files': 'send',
  'unit suite': 'run', 'browser suite': 'run', 'the full gate set': 'run', 'Tracker smoke': 'run', 'speed check': 'run',
  'adapted probes': 'run', 'document self-test': 'run',
  'chosen browser files': null, 'one probe': null, 'node tests': null, other: null,
}
/* What only the chat can know, typed with --why. The door finds the other two itself: 'no-route' and 'copy'. */
export const REASONS = {
  private: 'needs files or a sign-in only this PC has',
  windows: 'tests how Windows itself behaves',
  timing: 'measures speed',
}
export class DoorRefused extends Error {}

/* Can GitHub take this folder? Its sender needs git, a commit shared with main, and itself. Its raptor-port, or null. Two
   git calls, made only when the door is about to refuse. */
function sendFrom(cwd) {
  const git = (...args) => spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true, timeout: 10_000 })
  const top = git('rev-parse', '--show-toplevel')
  if (top.status !== 0) return null
  const port = join(top.stdout.trim(), 'raptor-port')
  return existsSync(join(port, 'scripts/ci/tests-send.mjs')) && git('merge-base', 'HEAD', 'origin/main').status === 0 ? port : null
}
/* a test file as the sender takes it: src/…, whatever folder or slashes it was named with */
const sendName = f => slash(f).replace(/^.*?\/raptor-port\//, '').replace(/^(?:\.\/)?(?:raptor-port\/)?/, '')

/** May this check have the whole PC? { run: true, why } or { run: false, code, text }.
 *  facts: files (unit test files), why (typed), cwd, branch, command (to run it here all the same), filtered (a test-name filter). */
export function door(kind, facts = {}) {
  const { why, cwd = process.cwd() } = facts
  if (why != null) {
    if (Object.hasOwn(REASONS, why)) return { run: true, why }
    return { run: false, code: 2, text: `PC DOOR — NOT RUN (D4430): --why takes one of ${list(REASONS)}. Anything else the door finds by itself.` }
  }
  let route = ROUTES[kind] ?? null
  const files = (facts.files ?? []).map(sendName)
  if (route === 'send' && !files.length) return { run: false, code: 2, text: 'PC DOOR — NOT RUN (D4430): no unit test file matches that name.' }
  if (route === 'send' && !files.every(f => TEST_FILE.test(f))) route = null
  if (!route) return { run: true, why: 'no-route' }
  const port = sendFrom(cwd)
  if (!port) return { run: true, why: 'copy' }
  return { run: false, code: 2, text: say.refused(kind, route, { ...facts, files, port }) }
}
/** The same question inside a hold, whose owner file says why it was given. Only a hold given to a command nobody could
 *  read ('no-route') asks again: this is what closes pipes, loops, list files and scripts. */
export function insideDoor(kind, facts, owner, ask = door) {
  const why = /^why: (.+)$/m.exec(owner ?? '')?.[1]
  return why === 'no-route' ? ask(kind, facts) : { run: true, why }
}

/** One send is one machine, at most ten minutes (the sender's own limits): the files as one to three sends, or null. */
export function splitSends(files, times) {
  if (!times) try { times = readTimes() } catch { times = {} }
  const groups = [[]]
  for (const f of files) {
    const last = groups.at(-1)
    if (last.length && minutesFor([...last, f], times) > TOO_WIDE) groups.push([f])
    else last.push(f)
  }
  return groups.length <= MAX_SENDS ? groups : null
}

// ---- the words a chat reads --------------------------------------------------------------------------------------------
const list = reasons => Object.entries(reasons).map(([k, v]) => `${k} (${v})`).join(', ')
const launcher = `node "${slash(PORT)}/scripts/gatelock.mjs"`
export const say = {
  exec: ({ branch = '<branch>', command = '<command>', why = '' }) =>
    `${launcher} exec "${branch} — <what>" ${why && `--why ${why} `}-- ${command}`,
  refused(kind, route, facts) {
    const { files, filtered, port } = facts, sends = route === 'send' && splitSends(files)
    const lines = []
    if (sends) {
      lines.push(`PC DOOR — NOT RUN HERE (D4430): GitHub can run these ${files.length} unit test files.`)
      let times = {}
      try { times = readTimes() } catch {}
      for (const group of sends) lines.push(`Send them, in the background (about ${Math.ceil(minutesFor(group, times))} min): cd "${slash(port)}" && ` +
        `node scripts/ci/tests-send.mjs --chat <your chat's number> --files "${group.join(' ')}"`)
      if (filtered) lines.push('A test-name filter is not sent: the whole files run.')
      lines.push('Cannot push from here? Run the files one at a time (each is a small job), or list them in your report for the host.')
    } else {
      lines.push(`PC DOOR — NOT RUN HERE (D4430): the pull request's own run does this (${kind}).`,
        'Push, never while its checks are running, and read its run; with no pull request into main, open one (a branch without one, or based on another branch, runs no checks).',
        'Cannot push from here? Name it in your report for the host.')
    }
    lines.push(`Only if it must run on this PC, with a true reason (${list(REASONS)}):`, '  ' + say.exec({ ...facts, why: '<private|windows|timing>' }))
    return lines.join('\n')
  },
  needsLock: facts => 'LOCK GUARD (D4430): this needs the PC to itself and GitHub cannot run it yet. In the background: ' + say.exec(facts) +
    '\nIt waits up to 5 minutes and keeps its place. One test file at a time needs no lock. Cannot take the lock from here? Name it in your report for the host.',
}

// ---- what exec reads of a command: only whether its own process books --------------------------------------------------
/* One string runs through cmd on Windows and sh elsewhere: only characters that mean the same in both are read. Of several
   words each is kept whole. A miss only costs a hold, never a count, so this list is strict. */
function plainWords(parts) {
  if (parts.length > 1) return parts.every(w => /^[\w@+=:,./\\ -]+$/.test(w)) ? parts : null
  const text = String(parts[0] ?? '').trim().replace(/(?:\s+(?:2>&1|>\s*[\w@+=:,./-]+))+$/, '')
  return /^[\w@+=:,./ -]+$/.test(text) ? text.split(/ +/) : null
}
const MOVES = /^(?:--(?:config|root|dir|prefix|workspaces?|global-?setup)|-c|-C|-w)(?:=|$)/i
const same = (a, b) => process.platform === 'win32' ? resolve(a).toLowerCase() === resolve(b).toLowerCase() : resolve(a) === resolve(b)
/** Does this command's own process book its place (a small job, or its browsers), or meet the door, by itself? Then exec
 *  runs it with no lock. A runner that sees CI books nothing, so with CI set the answer is no. */
export function booksItself(parts, { cwd = process.cwd(), env = process.env, oneBrowserFile }) {
  const w = plainWords(parts)
  if (!w || env.CI !== undefined || !same(cwd, PORT) || w.some(x => MOVES.test(x))) return false
  if (w[0] === 'npm') {
    const script = w[1] === 'run' ? w[2] : w[1] === 'test' ? 'test' : null
    let args = w.slice(w[1] === 'run' ? 3 : 2)
    if (args[0] === '--') args = args.slice(1)
    if (script === 'test:e2e') return oneBrowserFile(args)
    return ['build', 'build:powerapps', 'pc', 'test', 'e2e:leave'].includes(script)
  }
  const at = w[0] === 'npx' ? 1 : 0
  if (w[at] === 'vitest') return w[at + 1] === 'run'
  return w[at] === 'playwright' && w[at + 1] === 'test' && oneBrowserFile(w.slice(at + 2))
}
/** A command that is, word for word, a check the pull request's run covers meets the door before the PC is closed for it. */
export function wholeCheck(parts) {
  const w = plainWords(parts)
  if (!w) return 'other'
  if (w[0] === 'node' && /(?:^|[\\/])docsize-selftest\.mjs$/.test(w[1] ?? '')) return 'document self-test'
  return { 'npm run smoke:tracker': 'Tracker smoke', 'npm run perf': 'speed check', 'npm run probes:adapted': 'adapted probes',
    'npm run test:e2e': 'browser suite', 'npx playwright test': 'browser suite' }[w.join(' ')] ?? 'other'
}

// ---- reading a command's words (shared with the guard, .claude/hooks/push-guard.mjs) --------------------------------
// options that take a value (so the value is not a test file), for npm, vitest and playwright
export const VALUED = /^(--project|--grep|-g|--grep-invert|--reporter|--workers|-j|--config|-c|--retries|--repeat-each|--shard|--timeout|--output|-t|--testNamePattern|--dir|--root|--environment|--pool|--bail|--maxWorkers|--minWorkers|--exclude|--testTimeout|--outputFile|--max-failures|--prefix|-C|--workspace|-w)$/;
/** Words naming test files: not options, not an option's value, not a number, not a whole folder. */
export function files(w, from) {
  const out = [];
  for (let j = from; j < w.length; j++) {
    const x = w[j];
    if (x === '--') continue;
    if (x.startsWith('-')) { if (VALUED.test(x)) j++; continue; }
    const f = x.replace(/^\.[\\/]/, '');
    if (/^\d+$/.test(f) || /[\\/]$/.test(f) || /^((raptor-port[\\/])?(src|e2e)|\.|)$/.test(f)) continue;
    out.push(x);
  }
  return out;
}

// Ignore quoted examples (including the disposable scripts in the tests).
// The pattern must not match its own text: every script that imports the booking code reads as importing this file.
export const launches = source => /\.(?:launch|launchServer|launchPersistentContext)\s*\(/.test(
  String(source).replace(/'(?:\\.|[^'\\\r\n])*'|"(?:\\.|[^"\\\r\n])*"/g,'""'))
// Follow local helpers too (for example itflow/capture -> lib).
export function opensBrowser(file, seen = new Set()) {
  if (seen.has(file)) return false
  seen.add(file)
  let source
  try { source = readFileSync(file, 'utf8') } catch { return false }
  if (launches(source)) return true
  for (const [, name] of source.matchAll(/(?:\bfrom\s*|\b(?:import|require)\s*\(?\s*)['"](\.{1,2}\/[^'"]+\.[cm]?[jt]s)['"]/g))
    if (opensBrowser(resolve(dirname(file),name),seen)) return true
  return false
}
