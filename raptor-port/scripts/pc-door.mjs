// THE PC'S ONE DOOR ([PC-DOOR], his D4430, 23 Dec 26): who may have the whole PC, the line, the record, the words.
// The design: docs/superpowers/plans/2026-12-23-pc-door-plan.md. Node's own modules only (and the sender's form): the
// guard and a fresh checkout's install both load this file.
//
// ONE RULE: the whole PC is given only by door(). The three things that take the checks lock ask it (gatelock's exec and
// run, pc-places' startHeavy), and a runner inside a hold asks again (insideDoor). It never reads a command's text to
// decide what the command is: each runner knows what it is about to run, and git knows whether GitHub can take this folder.
// On GitHub (CI set) nothing asks it: that check stays the first line of every runner's setup.
import { spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { createHash, randomUUID } from 'node:crypto'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { minutesFor, PRIVATE_FILES, readTimes, slowFile, SPLIT_SENDS, TEST_FILE, tooWide } from './ci/tests-form.mjs'

const PORT = fileURLToPath(new URL('../', import.meta.url)).replace(/[\\/]$/, '')
const slash = p => String(p).replaceAll('\\', '/')

// ---- who may have the whole PC ---------------------------------------------------------------------------------------
/* What GitHub can do with each kind: 'send' (the chosen-tests sender), 'run' (the pull request's own run), 'breaks' (its
   break job, breaks.yml), null (no way
   yet). A kind that is not here has none. WHEN THE REPO GOES PRIVATE (his D3904) the full check returns to his PC, and
   D4851 (public only) ends: the 'run' and 'send' rows become null, here and nowhere else. */
export const ROUTES = {
  'unit files': 'send', 'slow unit file': 'send',
  'unit suite': 'run', 'browser suite': 'run', 'the full gate set': 'run', 'Tracker smoke': 'run', 'speed check': 'run',
  'adapted probes': 'run', 'document self-test': 'run',
  'break tests': 'breaks',
  'chosen browser files': null, 'one probe': null, 'node tests': null, other: null,
}
/* What only the chat can know, typed with --why. The door finds the others itself: 'no-route', 'copy', and 'cloud' (a cloud
   machine has its PC to itself, and D4430 is about his). */
export const REASONS = {
  private: 'needs files or a sign-in only this PC has',
  windows: 'tests how Windows itself behaves',
  timing: 'measures speed',
}
/* ONE slow unit test file may still run here, as a SMALL job, with one of those words or `no-result` in PC_ONE_FILE (D4851; D4430's reading:
   after no result, one file at a time here). `no-result` also stands for a version GitHub cannot be given. It is no reason for the
   whole PC, so it is not among them: --why, a hold and several files refuse it. */
const ONE_FILE = ['no-result', ...Object.keys(REASONS)]
export const oneFileWord = (env = process.env) => ONE_FILE.find(w => w === env.PC_ONE_FILE)
/** Is this a break list's own run (handpass/breaks.mjs and its kin mark theirs)? Read where the test program itself starts, whoever set it: its
 *  broken line is in this folder for a moment only, so its test files are never sent, from any folder. */
export const breakRun = (env = process.env) => !!env.PC_BREAK_RUN
/** Is this one unit test file known to be slow? A list of times nobody can read: no, so the PC does as it always did. */
export const isSlow = f => { try { return slowFile(sendName(f)) } catch { return false } }
export class DoorRefused extends Error {}
/* A booking that cannot stand: never "run it uncounted". PcBusy is the one that waited its time out (or could not have
   got the PC within it), or met a record it cannot use: the caller stops, with those words. */
export class InvalidBooking extends Error { code = 'INVALID_BOOKING' }
export class PcBusy extends InvalidBooking {
  busy = true
  // Its words are the whole of it: a stack under them pushes them out of the last lines a chat reads.
  constructor(words, outcome = 'gave-up') { super(words); this.stack = words; this.outcome = outcome }
}

// ---- waiting: five minutes at most, and a line ---------------------------------------------------------------------------
const MINUTE = 60_000
export const WAIT = {
  most: 5 * MINUTE,        // every wait for the PC (D4430)
  look: 2000,              // a waiting check's look
  now: 10_000,             // "waiting right now": touched within five looks
  kept: 15 * MINUTE,       // a place kept for a chat that is away
  settle: 3000,            // the lock seen free this long, by an ask that found it held: small jobs get in between two checks
  worth: 30_000,           // the least time left worth closing the PC to small jobs for
}
/* PC_WAIT_MS shortens the wait for tests, only beside a disposable lock */
export const waitLimit = () => (process.env.RAPTOR_GATE_LOCK && Number(process.env.PC_WAIT_MS)) || WAIT.most
export const programGone = pid => { try { process.kill(pid, 0) } catch (e) { return e.code === 'ESRCH' } return false }

/* THE LINE: one file per heavy ask, `line/<id>.json` in the record folder, written only by its owner, so it needs no shared
   writer. It holds nothing: it says who asked first. A line nobody can read or write counts as nobody waiting, and the
   lock still decides. */
const placeFile = (root, id) => join(root, 'line', id + '.json')
function savePlace(root, e) {
  const file = placeFile(root, e.id), stage = file + '.' + process.pid
  try { writeFileSync(stage, JSON.stringify(e)); renameSync(stage, file) } catch { try { unlinkSync(stage) } catch {} }
}
/** Everyone in line, the first to ask first. A place left 15 minutes ago is cleared on the way. */
export function readLine(root, now = Date.now()) {
  let names = []
  try { names = readdirSync(join(root, 'line')) } catch {}
  const out = []
  for (const name of names) try {
    if (!/^[\da-f-]{36}\.json$/.test(name)) continue
    const e = JSON.parse(readFileSync(join(root, 'line', name), 'utf8'))
    if (!Number.isFinite(e.first) || !Number.isFinite(e.touched)) continue
    if (now - e.touched >= WAIT.kept) unlinkSync(join(root, 'line', name))
    else out.push({ ...e, id: name.slice(0, -5) })
  } catch {}
  return out.sort((a, b) => a.first - b.first || (a.id < b.id ? -1 : 1))
}
export const isWaiting = (e, now = Date.now()) => !e.away && now - e.touched < WAIT.now && !programGone(e.pid)
/** Join it: { branch, session, what }. The line is read out to other chats, so it keeps the command as it may be shown, and
 *  knows the same command again by its hash. The same chat asking the same command again takes up the place it left, by one
 *  claim, so two helpers of one chat never share one: the second joins as new. */
export function joinLine(root, ask, now = Date.now()) {
  const me = { ...ask, branch: ask.branch && whose(ask.branch), what: shown(ask.what), key: createHash('sha256').update([].concat(ask.what).join(' ')).digest('hex'), id: randomUUID(), first: now, touched: now, pid: process.pid, asks: 1, walk: false, away: false }
  const known = s => s && s !== 'unknown'
  const mine = e => e.key === me.key && (known(e.session) && known(me.session) ? e.session === me.session : e.branch === me.branch)
  try { mkdirSync(join(root, 'line'), { recursive: true }) } catch {}
  for (const e of readLine(root, now)) if (mine(e) && !isWaiting(e, now)) {
    // One claim, made with an exclusive create: two renames of one file can both succeed on Windows. The place must still
    // be there after the claim: it goes before the claim does.
    const claim = join(root, 'line', e.id + '.taken'), place = placeFile(root, e.id)
    try { writeFileSync(claim, '', { flag: 'wx' }) } catch { continue }
    let mine = false
    try { if (existsSync(place)) { unlinkSync(place); mine = true } } catch {}
    try { unlinkSync(claim) } catch {}
    if (!mine) continue
    Object.assign(me, { first: e.first, asks: (e.asks ?? 1) + 1 })
    break
  }
  savePlace(root, me)
  return me
}
export const touchLine = (root, e) => savePlace(root, Object.assign(e, { touched: Date.now() }))
/** Out of the line: for good, or away with the place kept. */
export function leaveLine(root, e, keep) {
  if (keep) return savePlace(root, Object.assign(e, { touched: Date.now(), away: true }))
  try { unlinkSync(placeFile(root, e.id)) } catch {}
}
/** The first waiting now, or the first waiting ahead of `me`. */
export const firstWaiting = (root, me) => readLine(root).find(e => isWaiting(e) && (!me || e.id !== me.id && (e.first < me.first || e.first === me.first && e.id < me.id)))

// ---- the record ----------------------------------------------------------------------------------------------------------
/* door.jsonl in the record folder, one line per event ([PC-DOOR] §2.5): who asked for the whole PC and how it ended, what
   was refused, who waited, what ran inside a hold, which places were dropped. pc-report.mjs reads it. Writing it never
   fails anything. A command is cut, and the values of its settings are left out: they can hold a key. */
export const recordRoot = () => process.env.RAPTOR_PC_RECORD || (process.env.RAPTOR_GATE_LOCK || join(homedir(), '.raptor-gates-lock')) + '.record'
export const NOTES = 'door.jsonl'
/* The keys are hidden as WORDS: a text is split into words first, by the reader the guard uses (`parse`), and a value is the rest of its
   word or the next word. No pattern has to find where a value ends: two rounds of patterns each showed a key, or lost the command
   after one. Only then is anything written as a line. */
const SECRET = '(?:token|pass(?:word|wd|phrase)?|pwd|secret|credentials?|key|auth(?:orization)?(?!\\w)|(?<![a-z])pat(?![a-z]))'
const SEP = '(?:^|[\\s;&("\',=])'
// inside one word: [pattern, what stays]
const INSIDE = [
  [/(\/\/)[^\s\/@"']+@/g, '$1…@'],
  [/\b(?:(?:gh[pousr]|github_pat)_|sk-|glpat-|xox[a-z]-|npm_(?=\w{30})|AKIA(?=[A-Z\d]{16}))[\w-]+/g, '…'],
  [/\b(Bearer|Basic)\s+\S+/gi, '$1 …'],
  [RegExp('([?&][\\w.-]*' + SECRET + '[\\w.-]*=)[^\\s&"\']+', 'gi'), '$1…'],
  // from a name to the END OF THE WORD: a setting that names a key, any setting, a key and a colon, -u's own value
  [RegExp('(' + SEP + '(?:--?)?[\\w.:/@-]*' + SECRET + '[\\w-]*\\s*\\+?=\\s*)[^]+', 'i'), '$1…'],
  [RegExp('(' + SEP + '(?:[A-Za-z_]\\w*|\\$\\{?env:\\w+\\}?)\\+?=)[^]+', 'i'), '$1…'],
  [RegExp('([\\w-]*' + SECRET + '[\\w-]*["\']?\\s*:\\s*)[^]+', 'i'), '$1…'],
  [/^(-u|--(?:proxy-)?user=)(?![A-Za-z]:[\\/])[^:]+:[^]+/, '$1…'],
]
const FLAG = RegExp('^--?[\\w-]*' + SECRET + '(?:-(?:string|value|header))?$', 'i')   // its value is the next word
const ENDS_AT_COLON = RegExp(SECRET + '[\\w-]*["\']?:$', 'i')
const GIVEN_TO = /^(?:bash|sh|zsh|pwsh|powershell|cmd)(?:\.exe)?$/i, RUNS_IT = /^(?:-[a-z]*c|-command|\/\/?c)$/i

/** The same words with every key left out. A value is the rest of its word, or the next word: nothing is guessed. */
function hideWords(words, depth = 0) {
  const out = []
  let take = false
  // Each word is cut as a text is: see there.
  for (const [i, x] of words.map(w => String(w).slice(0, 2000)).entries()) {
    const prev = words[i - 1] ?? '', shell = words.slice(0, i).some(w => GIVEN_TO.test(basename(String(w))))
    if (take) { out.push('…'); take = /^(?:Bearer|Basic|token|-value)$/i.test(x); continue }
    // what a shell is given to run is a command of its own, and so is the one word the launcher is given
    if (depth < 3 && (shell && RUNS_IT.test(prev) || prev === '--' && i === words.length - 1 && /\s/.test(x))) { out.push(hideText(x, depth + 1)); continue }
    let y = x
    for (const [pattern, keep] of INSIDE) y = y.replace(pattern, keep)
    out.push(y)
    take = FLAG.test(x) || ENDS_AT_COLON.test(x) || /^(?:Bearer|Basic)$/i.test(x)
      || /^(?:-u|--user|--proxy-user|-U)$/.test(x) && /^(?![A-Za-z]:[\\/])[^:]+:./.test(words[i + 1] ?? '')
      || /^(?:-b|--body)$/.test(x) && /\bsecret set\b/.test(words.slice(0, i).join(' '))
      || /^env:/i.test(x) && /^(?:set-item|si|-path)$/i.test(prev)
      || x === '=' && RegExp('^(?:\\$\\{?env:\\w+\\}?|\\$?\\{?\\w*' + SECRET + '\\w*\\}?)$', 'i').test(prev)
    if (/^--body=./.test(x) && /\bsecret set\b/.test(words.slice(0, i).join(' '))) out[i] = '--body=…'
  }
  return out
}
/* One word as a shell would have to be given it: `parse` reads it back as the same word. For showing only: it hides nothing. */
const QUOTED = /[\s"'&|;<>()$`#]|^$/, inQuotes = s => '"' + s.replace(/\\(?=["\\$`]|$)|["$`]/g, '\\$&') + '"'
const asText = words => words.map(String).map(w => QUOTED.test(w) ? inQuotes(w) : w).join(' ')
/** A typed text with every key left out: its words are found by the reader, hidden as words, and only a changed word is rewritten. */
function hideText(text, depth = 0) {
  // Cut first: a pattern's time grows with the square of a long word's length, and the guard has 30 seconds in all.
  let s = String(text).slice(0, 2000)
  const cuts = [], subs = []
  for (const { w, starts, ends, sub } of parse(s, 'Bash')) {
    const hidden = hideWords(w, depth)
    for (const [j, x] of hidden.entries()) if (x !== w[j]) cuts.push([starts[j], ends[j], asText([x])])
    if (depth < 3) subs.push(...sub)
  }
  for (const [from, to, x] of cuts.sort((a, b) => b[0] - a[0])) s = s.slice(0, from) + x + s.slice(to)
  for (const t of subs) if (t.trim()) s = s.replace(t, () => hideText(t, depth + 1))
  // The reader passes over a here-document's body: each of its lines is a text of its own, so a quote left open in one ends there.
  if (depth < 3) s = s.replace(/(<<-?\s*(["']?)([\w-]+)\2[^\n]*\n)([^]*?)(?=\n[ \t]*\3[ \t]*(?:\n|$)|$)/g, (_, head, q, end, body) => head + body.split('\n').map(l => hideText(l, depth + 1)).join('\n'))
  return s.replace(/[\r\n]+/g, ' ')
}
// What cannot be read is hidden whole: writing the record, or a lock's owner, never fails for it.
const orHidden = read => { try { return read() } catch { return '…' } }
export const unvalued = text => orHidden(() => hideText(text))
/** A command with the values of its settings and its keys left out: its text, or its words. */
export const masked = what => Array.isArray(what) ? orHidden(() => asText(hideWords(what)).replace(/[\r\n]+/g, ' ')) : unvalued(what)
/** Whose a check is, as it may be written down: a branch as it is; any other words a chat typed there with their keys left out. */
export const whose = branch => /^[\w./@+-]*$/.test(branch) ? branch : unvalued(branch)
/** The same, cut, as it may be shown: to another chat, in the record, in his summary. */
export const shown = what => cut(masked(what))
export function note(root, line) {
  try {
    const { what, branch } = line, text = JSON.stringify({ at: Date.now(), ...line, ...what != null && { what: shown(what) }, ...branch && { branch: whose(branch) } }) + '\n'
    try { appendFileSync(join(root, NOTES), text) }
    catch (e) { if (e.code !== 'ENOENT') throw e; mkdirSync(root, { recursive: true }); appendFileSync(join(root, NOTES), text) }
  } catch {}
}
const cut = text => text.length > 300 ? text.slice(0, 300) + '…' : text
/** One ask for the whole PC: { kind, what, why, branch, session, chat }. `wait` follows the wait, `end` closes it, once. An
 *  ask with no end was stopped part-way. */
export function noteAsk(root, facts) {
  const id = randomUUID(), at = Date.now()
  let got, done = false
  note(root, { event: 'ask', id, pid: process.pid, ...facts })
  const end = (outcome, code) => {
    if (done) return
    done = true
    note(root, { event: 'end', id, outcome, waited: (got ?? Date.now()) - at, ran: got ? Date.now() - got : 0, code })
  }
  // `got` is written as well: a check stopped by force never writes its end.
  return { end, async wait(turn) {
    try { await turn; got = Date.now(); note(root, { event: 'got', id }) }
    catch (e) { end(e.outcome ?? 'failed'); throw e }
  } }
}
/** What the door or the guard sent away, and GitHub's way for it as the door's answer gave it (null: it pointed to none). */
export const noteRefused = (root, { by = 'door', kind, way = null, ...facts }) => note(root, { event: 'refused', by, kind, way, ...facts })
/** A lock found with nobody behind it: whose it was, and its last sign of life (ms). */
export function noteBroke(root, owner, last) {
  const pid = /^holder-pid: (\d+)$/m.exec(owner)?.[1]
  if (pid) note(root, { event: 'broke', pid: Number(pid), last })
}

/* Can GitHub take this folder? Its sender needs git, a commit shared with main, and itself: { port }, its raptor-port. A helper's copy
   shares none, but its own git settings, written by the guide's recipe (codex-guide.md), say its chat's folder and the commit it was
   made from: { port: the chat's, copy, commit }. Null: neither, or a chat's folder that is gone or whose sender keeps no copy's private
   files at home (older code: it says so by COPY_RULES). A few git calls, made only when the door is about to refuse. The folder is always
   said, never guessed: another folder's code would go public, and its verdict be taken for this one's
   (docs/superpowers/plans/2026-12-31-tests-to-github-redesign-3.md). */
export const COPY_RULES = 'COPY RULES 2'
/* THE ONE ENVIRONMENT every git of the door and of the sender is asked in (round 6). What a shell hands down that points git at another
   folder, index or history (GIT_DIR, GIT_WORK_TREE, GIT_INDEX_FILE, GIT_CEILING_DIRECTORIES and the rest) is left behind: the folder asked
   is the folder named. Its settings stay (GIT_CONFIG…: they may be what lets git read a folder at all), and so does how a server is
   reached and signed in to. Whatever git gains later is left behind until it is named here. */
const GIT_KEPT = /^GIT_(?:CONFIG|ASKPASS$|SSH|TERMINAL_PROMPT$|SSL_|HTTP_|PROXY_)/i
export const gitEnv = (env = process.env) => Object.fromEntries(Object.entries(env).filter(([k]) => !/^GIT_/i.test(k) || GIT_KEPT.test(k)))
const plainGit = (cmd, args, opts) => spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, timeout: 10_000, ...opts })
// A negative answer is meaningful only when Git actually answered.
export function gitAnswer(r) {
  if (r?.error || r?.signal || !Number.isInteger(r?.status) ||
      r.status < 0 || typeof r.stdout !== 'string') {
    throw Error('git did not answer' +
      (r?.error?.code ? ` (${r.error.code})` : ''))
  }
  return r
}

const badGit = (r, what) => {
  throw Error(`git cannot say ${what}: ` +
    (String(r.stderr ?? '').trim().split('\n')[0] || 'incomplete answer'))
}

/** May this folder be put in a line as it stands? Not where a shell reads a letter of it as something else. */
export const safePlace = p =>
  typeof p === 'string' && !!p &&
  (process.platform === 'win32' || !p.includes('\\')) &&
  safe(slash(p))

/** ONE FOLDER AS ITS GIT HAS IT (round 6): the only reader of these facts, for the door's line (`sendFrom`) and for the sender
 *  (tests-send.mjs `whose`). `folder`: any folder, or null for the one `run` starts in. { at: its real place (null: not there; undefined: not
 *  asked), top: its git's top folder by its real place, said: the same in git's own words, inside: where the folder lies in it ('' at the
 *  top, 'raptor-port/'), home: that git's shared folder (one for all its worktrees), gitDir: its own, check(): `watch`'s, throws where it is another folder by now, host and commit: what that git's OWN settings say (raptor.host as written; raptor.commit only when it is a whole number),
 *  base(): the commit it shares with origin/main, or null, and sends(): has it one, which a sender needs }. Where git says no (no repository, another user's folder):
 *  { at, why: git's first line }, with no top. Where git does not answer (it could not start, ran out of time, or its answer is not whole) it throws: nobody
 *  may take silence for "no git". */
export function folderOf(folder, run = plainGit, env = gitEnv(), watch) {
  const at = folder == null ? undefined : realPlace(folder)
  if (at === null) return { at, why: 'it is not there' }

  const git = (...args) => gitAnswer(
    run('git', args, { env, ...at && { cwd: at } })
  )

  const where = git('rev-parse', '--show-toplevel',
    '--path-format=absolute', '--git-common-dir', '--show-prefix',
    '--absolute-git-dir')

  if (where.status !== 0) {
    return { at, why: String(where.stderr ?? '').trim().split('\n')[0] ||
      'git names no folder for it' }
  }

  const [said, common, inside, privateDir] =
    where.stdout.replaceAll('\r\n', '\n').split('\n')
  const top = said && realPlace(said)
  const home = common && realPlace(common)
  const gitDir = privateDir && realPlace(privateDir)

  if (!top || !home || !gitDir || inside == null)
    badGit(where, 'which checkout this is')

  // Capture the identity before reading the settings that describe it.
  const check = watch?.(top, home, gitDir)

  const set = git('config', '--local', '-z', '--get-regexp',
    '^raptor\\.(host|commit)$')
  if (![0, 1].includes(set.status))
    badGit(set, 'whose settings these are')

  const its = Object.fromEntries(
    (set.status === 0 ? set.stdout : '').split('\0').filter(Boolean)
      .map(w => {
        const n = w.indexOf('\n')
        return n < 0 ? [w, ''] : [w.slice(0, n), w.slice(n + 1)]
      })
  )

  // A recipe copy normally has no origin/main. Git's merge-base gives
  // 128 for an absent ref as well as for operational failures.
  let shared
  function base() {
    if (shared !== undefined) return shared
    const ref = git('rev-parse', '--verify', '--quiet',
      'refs/remotes/origin/main^{commit}')
    if (ref.status === 1) return shared = null
    if (ref.status !== 0 || !/^[0-9a-f]{40}$/.test(ref.stdout.trim()))
      badGit(ref, 'which commit origin/main names')

    const r = git('merge-base', 'HEAD', ref.stdout.trim())
    if (r.status === 1) return shared = null
    if (r.status !== 0 || !/^[0-9a-f]{40}$/.test(r.stdout.trim()))
      badGit(r, 'whether the histories meet')
    return shared = r.stdout.trim()
  }

  check?.()
  return {
    at, top, said, home, gitDir, inside, check, base,
    host: its['raptor.host'] ?? '',
    commit: /^[0-9a-f]{40}$/.test(its['raptor.commit'] ?? '')
      ? its['raptor.commit'] : '',
    sends: () => !!base()
  }
}

function sendFrom(cwd) {
  if (!cwd) return null
  try {
    const env = gitEnv()
    const f = folderOf(cwd, plainGit, env)
    const sender = 'scripts/ci/tests-send.mjs'
    if (!f.top) return null

    const own = join(f.top, 'raptor-port')
    if (f.sends())
      return existsSync(join(own, sender)) ? { port: own } : null

    if (!f.host || !f.commit) return null
    const h = folderOf(f.host, plainGit, env)
    if (!h.top || within(h.top, h.at) !== '' ||
        within(h.home, f.home) === '' || !h.sends()) return null

    const port = join(h.top, 'raptor-port')
    return readFileSync(join(port, sender), 'utf8').includes(COPY_RULES)
      ? { port, copy: f.top, commit: f.commit } : null
  } catch { return null }
}
/* One folder or file by its real place, however it was named: d: or D:, Git Bash's /d/…, a link to it. */
export const realPlace = p => { try { return realpathSync.native(process.platform === 'win32' ? String(p).replace(/^\/([a-zA-Z])(?=\/|$)/, '$1:') : p) } catch { return null } }
/** Where a real place lies in a folder's: '' (the folder itself), its path from there, or null (not in it). */
export function within(root, place) {
  if (!root || !place) return null
  const to = relative(root, place)
  return to === '..' || to.startsWith('..' + sep) || isAbsolute(to) ? null : slash(to)
}
/** WHOSE CODE A RUN TESTS ([SMALL-TESTS-TO-GITHUB]): answered by the test program alone, from its own settings and the very files it chose,
 *  never from words typed. { root, dir, projects: their roots, files, named: the paths typed } to { tested, files: from its folder }. It is a
 *  checkout's own raptor-port, and every one of them lies in it; else null, and nobody is offered a send. */
export function unitTarget({ root, dir, projects = [], files = [], named = [] }) {
  const own = root && realPlace(root)
  if (!own || !files.length) return null
  let f
  try { f = folderOf(own) } catch { return null }
  if (!f.top || within(join(f.top, 'raptor-port'), own) !== '')
    return null
  if (dir && within(own, realPlace(resolve(own, dir))) == null || projects.some(p => within(own, realPlace(p)) !== '')) return null
  // a path typed that leads elsewhere chose nothing here, and its test would be thought run
  if (named.some(f => /^(?:[A-Za-z]:)?[\\/]|^\.\.?[\\/]/.test(f) && within(own, realPlace(resolve(own, f.replace(/:\d+$/, '')))) == null)) return null
  const names = files.map(f => within(own, realPlace(resolve(own, f))))
  return names.every(Boolean) ? { tested: own, files: names } : null
}
/* a test file's name from src/, whatever stood in front of it: for the record and for reading typed words. No send is made from it. */
export const sendName = f => slash(f).replace(/^.*\/raptor-port\//, '').replace(/^(?:\.\/)?(?:raptor-port\/)?/, '')

/* What the record says of a run of unit test files (D4851): the one file, by its path from src/, else by its name alone (a
   path elsewhere may hold anything), and whether only a part of it ran. Left out where there is nothing to say. */
export const namesOf = ({ files, filtered } = {}) => {
  const name = files?.length === 1 ? sendName(files[0]) : null
  return { file: name ? TEST_FILE.test(name) ? name : basename(name) : undefined, filtered: filtered ? true : undefined }
}

/** May this check have the whole PC? { run: true, why } or { run: false, code, text, way (GitHub's, when that is the answer) }.
 *  facts: files (unit test files, from their folder), tested (that folder, by `unitTarget`: without it no send is offered), why (typed), cwd,
 *  branch, command (to run it here all the same), filtered (a test-name filter). typed: several unit test files read from the words of a command,
 *  by the guard or the launcher: refused in words alone, for words do not say whose files they are (D4854). */
export function door(kind, facts = {}) {
  const { why } = facts
  if (why != null) {
    if (Object.hasOwn(REASONS, why)) return { run: true, why }
    return { run: false, code: 2, text: `PC DOOR — NOT RUN (D4430): --why takes one of ${list(REASONS)}. Anything else the door finds by itself.` }
  }
  let route = ROUTES[kind] ?? null
  const files = (facts.files ?? []).map(slash)
  if (route === 'send' && facts.typed && !process.env.CLAUDE_CODE_REMOTE) return { run: false, code: 2, way: route, text: say.grouped({ ...facts, files }) }
  if (route === 'send' && !files.length) return { run: false, code: 2, text: 'PC DOOR — NOT RUN (D4430): no unit test file matches that name.' }
  if (route === 'send' && !files.every(f => TEST_FILE.test(f))) route = null
  if (!route) return { run: true, why: 'no-route' }
  if (process.env.CLAUDE_CODE_REMOTE) return { run: true, why: 'cloud' }
  if (route === 'send' && breakRun()) return { run: true, why: 'breaks' }
  const from = sendFrom(route === 'send' ? facts.tested : facts.cwd ?? process.cwd())
  // a copy's settings send its chosen unit files (tests-send.mjs --copy), and nothing else: its branch is not on GitHub
  if (!from || from.copy && route !== 'send') return { run: true, why: 'copy' }
  return { run: false, code: 2, way: route, text: say.refused(kind, route, { ...facts, files, ...from }) }
}
/** The same question inside a hold, whose owner file says why it was given. Only a hold given to a command nobody could
 *  read ('no-route') asks again: this is what closes pipes, loops, list files and scripts. */
export function insideDoor(kind, facts, owner, ask = door) {
  const why = /^why: (.+)$/m.exec(owner ?? '')?.[1]
  return why === 'no-route' ? ask(kind, { ...facts, inside: true }) : { run: true, why }
}

/** One send is one machine, at most ten minutes (the sender's own limits): the files as one to three sends, or null; `most`: that many of
 *  them are allowed. */
export function splitSends(files, times, most = SPLIT_SENDS) {
  if (!times) try { times = readTimes() } catch { times = {} }
  const groups = [[]]
  for (const f of files) {
    const last = groups.at(-1)
    if (last.length && tooWide([...last, f], minutesFor([...last, f], times))) groups.push([f])
    else last.push(f)
  }
  return groups.length <= most ? groups : null
}

// ---- the words a chat reads --------------------------------------------------------------------------------------------
const list = reasons => Object.entries(reasons).map(([k, v]) => `${k} (${v})`).join(', ')
const clock = ms => new Date(ms).toTimeString().slice(0, 5)
/** Means the same inside "…" in Bash and in PowerShell. */
export const safe = text => /^[\w .:/@+~-]+$/.test(text)
const TYPED = '<private|windows|timing>'
/* NOBODY WRITES A CHAT'S COMMAND BACK (docs/superpowers/plans/2026-12-23-pc-door-line.md): a line rebuilt from the words read
   lost a loop, a setting or a quote each time a new shape came. The guard, which has the typed text, gives that text back
   untouched with the launcher put in front of the heavy step (facts.line); everyone else gives only the words to put there. */
export const say = {
  front: ({ branch = '', why = '', launcher = slash(PORT) + '/scripts/gatelock.mjs' }) =>
    `node "${launcher}" exec "${safe(branch) ? branch : '<branch>'} — <what>" ${why && `--why ${why} `}--`,
  /* How to run it here all the same, always the message's last words. `why`: a reason has to be typed. */
  again(facts, why = '') {
    const reason = why && `Only if it must run on this PC, with a true reason (${list(REASONS)}): `
    if (facts.from === 'exec') return `${reason}start the same command again with --why ${TYPED} before its "--".`
    if (facts.from === 'run') return `${reason}start it again with --why ${TYPED} after "run".`
    // A frozen copy has no branch: named by nobody, the check is nobody's in the record.
    const blanks = safe(facts.branch ?? '') ? '<what>' : '<branch> (this folder has none: your chat\'s number does) and <what>'
    const fill = why ? 'Put the reason in place of ' + TYPED + ', fill in ' + blanks : 'Fill in ' + blanks
    const { text, change, file, first, run, kept } = facts.line?.(why) ?? {}
    if (change) return `${reason}First change the command: ${change}. Then run it again: this guard gives the whole line.`
    if (file) return `${reason}No whole line can be given: ${file}. Put the command in a script file: its first line\n${first}\n` +
      `then your whole command exactly as you typed it.${kept ? ' Typed so, a loop ends as its last turn did: where an earlier turn\'s failure must count, keep each turn\'s result in the file and end it as failed.' : ''} In the background, give the launcher that file. ${fill}, and the file's path:\n${say.front({ ...facts, why })} ${run}`
    if (text) return `${reason}In the background, your command with the launcher in front of that step. ${fill}; change nothing else:\n${text}`
    return `${reason}In the background, from the same folder, type your command again with this in front of the step that started this run. ${fill}:\n${say.front({ ...facts, why })}`
  },
  /* the launcher is in front of the step, and does not cover it */
  behind: (step, because) => `LOCK GUARD (D4430): refused: ${step}. The launcher is in front of it already, but ${because}.`,
  unlessWhy: `. Only if it must run on this PC with CI set, for a true reason (${list(REASONS)}): add --why ${TYPED} before the launcher's "--"`,
  /* who has the PC: first line of its owner, when it began (ms, or null), its age in ms */
  holder: ({ who, since, ageMs }) => who + (since ? ', since ' + clock(since) : '') + `, ${Math.max(0, Math.round((since ? Date.now() - since : ageMs) / 60_000))} min`,
  /* what a wait is for: { who, what, since, freeIn (ms, or null: unknown), ended, older } */
  waiting: (job, on) => `WAIT — ${job} waits for ${say.on(on)}, up to 5 minutes. In the foreground? Stop it and start it in the background.`,
  on(on) {
    const min = ms => Math.max(1, Math.ceil(ms / MINUTE))
    const facts = [on.what, on.since && `since ${clock(on.since)}`, on.ended && 'its program has ended',
      on.freeIn > 0 ? `free in about ${min(on.freeIn)} min` : 'finish time unknown'].filter(Boolean)
    return `${on.who} (${facts.join(', ')})`
  },
  recordBusy: 'PC BUSY — NOT RUN: the PC\'s record is being written by another program. Your place in line is kept for 15 minutes: do other work, and ' +
    'ask again with the same command in about a minute, in the background.',
  recordBroken: (file, why) => `PC BUSY — NOT RUN: the PC's record cannot be read (${slash(file)}: ${why}). Asking again will not help, and nothing ` +
    'on this PC can say what is running now. Ask every running chat: once none has a walk, browser test, build or install on, rename that file. The next ask makes a new one.',
  /** The wait is over with no PC. job: 'heavy', 'walk', 'browser', 'test file' or 'light'; asks: how often this check has asked;
   *  early: it left before its time, because what it waits for cannot end within it. */
  gaveUp({ job, kind, on, waited, asks = 1, files, early, why, filtered, tested }) {
    // One that has waited says how long: "not within 5 minutes" is for an ask that left as it came.
    early &&= waited < 5000
    const n = on.freeIn > 0 ? Math.ceil(on.freeIn / MINUTE) : 5, lines = []
    lines.push('PC BUSY — NOT RUN: ' + (early ? 'the PC will not be free within 5 minutes, held by ' : `waited ${waited < MINUTE ? Math.round(waited / 1000) + ' s' : Math.round(waited / MINUTE) + ' min'} for `) + say.on(on) + '.')
    // Never later than the place is kept.
    if (job === 'heavy') lines.push(`Your place in line is kept for 15 minutes. Do other work; ask again with the same command in about ${Math.min(n, 14)} min, in the background.` +
      (n > 14 ? ' Each ask keeps the place 15 minutes more.' : '') +
      (asks >= 3 ? ' This was ask ' + asks + ': if it cannot wait, stop here. Name it under Not checked in your closing report.' : ''))
    else if (job === 'walk') lines.push('A live walk goes to Claude\'s cloud now (D4424): raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md.',
      `A finished desktop walk script goes to GitHub: raptor-port/scripts/ci/walk-send.mjs. Fit, wrapping and exact looks stay here: ask again in about ${n} min, in the background.`)
    else lines.push((job === 'test file' ? 'This test file did not run: node calls it failed; it is not. ' : '') + `Ask again in about ${n} min, in the background.`)
    // A build or an install made for a walk counts towards that walk's five minutes (D4424, D4402).
    if (kind === 'build' || kind === 'install') lines.push('If it was for a live walk, the walk goes to Claude\'s cloud now (D4424): raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md.')
    // not for one kept here by its chat's word, nor for a part of a file
    const from = ROUTES['unit files'] === 'send' && !why && !filtered && !breakRun() && files?.length === 1 && TEST_FILE.test(slash(files[0])) && slash(files[0]) !== PRIVATE_FILES && sendFrom(tested)
    if (from) lines.push('One unit test file can also go to GitHub (this folder\'s code, unsaved work too; what is sent stays public): ' + say.send(from, files.map(slash)))
    if (on.older) lines.push('It runs older code: ask its chat to bring main in.')
    if (on.since && Date.now() - on.since > 30 * MINUTE) lines.push('It may be stuck: tell its chat.')
    return lines.join('\n') + '\nDo not loop or poll: every ask waits by itself.'
  },
  oneTry: on => `PC BUSY — NOT RUN: ${say.on(on)}. A test cannot wait for the PC inside itself: its own limit would end it first, and the ` +
    'browser would open after it. Set WALK_BROWSERS=1 (or as many browsers as it opens at once) and run the file again: its places are then booked before its first test.',
  tooMany: (booked, wanted) => `This test file opens ${wanted} browsers at once and booked ${booked}. Set WALK_BROWSERS=${wanted} and run the file again.`,
  // By its full address, so the same line works in either shell and from any folder. A name a shell would read as another folder's gets words.
  send: ({ port, copy, commit }, names) => [port, copy].every(p => !p || safePlace(p)) ? `node "${slash(port)}/scripts/ci/tests-send.mjs" --chat <your chat's number> ` +
    (copy ? `--copy "${slash(copy)}" --commit ${commit} ` : '') + `--files "${names.join(' ')}"`
    : 'a folder\'s name holds a character a shell reads, so no line can be given. Quote each folder as your shell needs it: node, the file scripts/ci/tests-send.mjs of the folder ' +
      `${slash(port)}, then --chat and your chat's number, ${copy ? `--copy and the folder ${slash(copy)}, --commit ${commit}, ` : ''}--files and in one word: ${names.join(' ')}`,
  /* Into a folder, ending it all where that fails: after a plain `cd "x";` the rest runs in the folder stood in. Only for a name safe() takes. */
  go: (dir, ps) => ps ? `Set-Location -ErrorAction:Stop -LiteralPath "${slash(dir)}"; ` : `cd "${slash(dir)}" || exit 1; `,
  /* The way back to this PC for ONE unit test file, whatever its length (D4851): each shell's own form, from the folder the test is in: another
     folder's file of that name is other code. `cmd /c` keeps the test's
     own ending, and the setting ends with it. */
  oneHere: (file, dir, word = 'no-result') => safePlace(dir) ? [`  Bash: ${say.go(dir)}PC_ONE_FILE=${word} npx vitest run ${file}`,
    `  PowerShell: ${say.go(dir, true)}cmd /c "set PC_ONE_FILE=${word}&& npx vitest run ${file}"`].join('\n')
    : `  The folder's name holds a character a shell reads, so no line can be given. Go to the folder ${slash(dir)}, set PC_ONE_FILE=${word}, and there: npx vitest run ${file}`,
  smallJob: held => `LOCK GUARD (D4430): another chat's check has the PC (${say.holder(held)}). Run this again in the background, or ` +
    'with a limit of 6 minutes or more: it waits its turn by itself, up to 5 minutes, then says where to go.',
  uncounted: (held, facts) => (!held ? 'LOCK GUARD (D4430): these tests would not be counted: with CI set, or settings of its own, vitest books no place and asks nobody. ' +
    'Run it plainly from raptor-port, with CI taken out if the shell has it set: it runs, or says how GitHub can.' :
    `LOCK GUARD (D4430): another chat's check has the PC (${say.holder(held)}), and this command would not be counted beside it: it sets CI, ` +
    'names its own settings, or runs outside this project\'s raptor-port. Run it plainly from raptor-port, in the background, and it waits its turn; or do other work and ask again later.') +
    '\nIf it cannot run plainly, it needs the PC to itself. ' + say.again(facts),
  /* Several unit test files, known by their typed names alone (D4854). Words, with no folder and no name filled in: a line made here named the wrong
     folder's code three designs running. The exact line comes from the test program, which has the files. */
  grouped: facts => [`PC DOOR — NOT RUN HERE (D4430, D4854): several unit test files go to GitHub as one send (or the few the sender says they need), wherever they are typed. Only words were read, so nobody here can say whose code they are, and no line is given.`,
    'Send them, in the background: node, then raptor-port/scripts/ci/tests-send.mjs of your chat\'s own checkout, by its full address, then --chat <its number> --files "<the names, from src/>". ' +
      'A helper in a copy of its own uses the line in its order, with --copy "<the copy>" --commit <the commit it was made from>: without them your chat\'s code is tested, not yours, unless the send is typed in the copy, where it is refused. ' +
      'A helper in a worktree of this git uses that worktree\'s own tests-send.mjs, with neither. The last line of a send says whose code it was.',
    'Not sure of the line? In the raptor-port the tests are in, by its full address, start them behind the launcher with no reason ' +
      `(${say.front(facts)} npx vitest run <the files>): the test program knows the files and prints the exact line, or, where GitHub cannot take them, runs them with the PC to itself.`,
    'What is sent stays public. If anything in it must stay private, run one file at a time here instead, a slow one with PC_ONE_FILE=private set.' + (facts.filtered ? ' A test-name filter is not sent: the whole files run.' : '') +
      (facts.files?.some(f => /:\d+$/.test(f)) ? ' A line number is not sent: take it out of the name, and the whole files run.' : ''),
    'Cannot push from here? List them in your report for the host. After NO RESULT, run them one at a time here (each is a small job, a slow one with PC_ONE_FILE=no-result set).',
    ...facts.warning ? [facts.warning] : [], say.again(facts, TYPED)].join('\n'),
  refused(kind, route, facts) {
    const { filtered } = facts; let files = facts.files?.filter(f => f !== PRIVATE_FILES)
    // no pull request can test a copy's unsaved work, so where it needs more sends than one ask gives, it gets the first of them (round 8),
    // by name: the test program finds them in another order each time
    if (route === 'send' && facts.copy) files = [...files].sort()
    let sends = route === 'send' && splitSends(files, undefined, facts.copy ? Infinity : SPLIT_SENDS)
    if (sends) sends = sends.slice(0, SPLIT_SENDS)
    const lines = []
    if (kind === 'slow unit file') {
      let min = 1
      try { min = Math.ceil(minutesFor(files, readTimes())) } catch {}
      lines.push(`PC DOOR — NOT RUN HERE (D4430): GitHub runs this one, a slow test file (D4851): ${files[0]}.`,
        `Send it, in the background (about ${min} min): ` + say.send(facts, files),
        `This puts this folder's code, unsaved work too, on a public branch, and what was sent stays public. If anything in it must stay private, run it here with the word private, as below.`,
        'Cannot push from here? List it in your report for your host.')
      if (facts.inside) lines.push('This ran inside a command that was given the PC with no reason. Run the file by itself, outside it; or, with a true reason, ' +
        `start that command again with --why ${TYPED} before its "--".`)
      lines.push(`Only after NO RESULT, or where GitHub cannot be given this version, it runs here by itself, as a small job (in place of no-result, a true reason: ${list(REASONS)}):`, say.oneHere(files[0], facts.copy ? join(facts.copy, 'raptor-port') : facts.port))
      return lines.join('\n')
    }
    if (sends) {
      lines.push(`PC DOOR — NOT RUN HERE (D4430): GitHub can run these ${files.length} unit test files.`)
      let times = {}
      try { times = readTimes() } catch {}
      for (const group of sends) lines.push(`Send them, in the background (about ${Math.ceil(minutesFor(group, times))} min): ` + say.send(facts, group))
      const later = files.length - sends.flat().length
      if (later) lines.push(`These are the first ${files.length - later}. Once their answers are in, ask again with the other ${later}, every one not named above.`)
      if (files.length < facts.files.length) lines.push(`Not among them, since it reads this PC's own list of files: run ${PRIVATE_FILES} here by itself.`)
      lines.push('This puts this folder\'s code, unsaved work too, on a public branch, and what was sent stays public. If anything in it must stay private, run the files one at a time here instead, a slow one with PC_ONE_FILE=private set.')
      if (filtered) lines.push('A test-name filter is not sent: the whole files run.')
      lines.push('Cannot push from here? List them in your report for the host. After NO RESULT, run them one at a time here (each is a small job, a slow one with PC_ONE_FILE=no-result set).')
      if (process.env.PC_ONE_FILE) lines.push('PC_ONE_FILE is for one file alone.')
    } else if (route === 'breaks') {
      lines.push('PC DOOR — NOT RUN HERE (D4430): GitHub\'s break job runs this list, on several machines at once.',
        (facts.copyTo ? `First copy the list to ${facts.list} and commit it: GitHub reads it from the branch. ` : '') + `Push the branch with the list on it, then: gh workflow run breaks.yml --ref ${facts.branch ?? '<branch>'} -f list=${facts.list}${facts.only ? ' -f only=' + facts.only : ''}`,
        'Cannot push from here? Run the breaks whose tests are one file by their numbers (each is a small job), or name the list in your report for the host.')
    } else {
      lines.push(`PC DOOR — NOT RUN HERE (D4430): the pull request's own run does this (${kind}).`,
        'Push, never while its checks are running, and read its full run (a draft\'s quick check does not hold this: mark it ready); with no pull request into main, open one (a branch without one, or based on another branch, runs no checks).',
        'Cannot push from here? Name it in your report for the host.')
    }
    if (facts.warning) lines.push(facts.warning)
    // Inside a hold a second exec changes nothing: the reason belongs to the command that was given the PC.
    if (facts.inside) lines.push('This ran inside a command that was given the PC with no reason. Only if it must run on this PC, with a true reason ' +
      `(${list(REASONS)}): start that command again with --why ${TYPED} before its "--".`)
    else lines.push(say.again(facts, TYPED))
    return lines.join('\n')
  },
  needsLock: facts => ['LOCK GUARD (D4430): a full check run needs the PC to itself' + ({ 'no-route': ', and GitHub cannot run this one yet',
    copy: ', and GitHub cannot take this folder (only a checkout that shares a commit with main)', breaks: ', and a break list\'s broken line is in this folder alone' }[facts.found] ?? '') + (facts.step ? ': ' + facts.step : '') + '.',
    ...facts.held ? ['Held now by ' + say.holder(facts.held) + '.'] : [],
    'It waits up to 5 minutes and keeps its place. One test file at a time needs no lock. Cannot take the lock from here? Name it in your report for the host.',
    ...facts.warning ? [facts.warning] : [],
    say.again(facts)].join('\n'),
}

// ---- what exec reads of a command: only whether its own process books --------------------------------------------------
/* One string runs through cmd on Windows and sh elsewhere: only characters that mean the same in both are read. Of several
   words each is kept whole. A miss only costs a hold, never a count, so this list is strict. */
function plainWords(parts) {
  if (parts.length > 1) return parts.every(w => /^[\w@+=:,./\\ -]+$/.test(w)) ? parts : null
  const text = String(parts[0] ?? '').trim().replace(/(?:\s+(?:2>&1|>\s*[\w@+=:,./-]+))+$/, '')
  return /^[\w@+=:,./ -]+$/.test(text) ? text.split(/ +/) : null
}
/* the tool without Windows' own ending */
const toolOf = w => w && [w[0].replace(/^(np[mx])\.cmd$/i, '$1'), ...w.slice(1)]
/* a word that can take a run to another folder, or to settings of its own: read by its name alone, so a false hit costs a plainer line */
export const MOVES = /^(?:--(?:no-config|config|root|dir|chdir|prefix|workspaces?|global-?setup)|-c|-C|-r|-w)(?:=|$)/i
const same = (a, b) => process.platform === 'win32' ? resolve(a).toLowerCase() === resolve(b).toLowerCase() : resolve(a) === resolve(b)
/** Does the test program, started in this folder, load the booking? The project's settings there name it, it is there, and no settings stand beside
 *  them that vitest would read first. */
export function loadsBooking(dir) {
  try {
    return /^\s*globalSetup:.*pc-record\.mjs/m.test(readFileSync(join(dir, 'vite.config.ts'), 'utf8')) && existsSync(join(dir, 'scripts/pc-record.mjs')) &&
      !readdirSync(dir).some(f => /^vitest\.(?:config|workspace|projects)\.\w+$/i.test(f))
  } catch { return false }
}
/** Of these words, the project's own unit test files named whole: the one count the guard and the launcher go by (D4854). One named twice, by a line
 *  of it or in another spelling, is one, given back as it was typed; a pattern the shell fills in is none. Named from src/, or from a folder that stands in it (`ui/x.test.ts`, typed in src). A file of
 *  nobody's project, a reader's own test elsewhere, GitHub cannot take: it is not counted here, and is held to what stood before. */
export function wholeNames(words) {
  const own = new Map()
  for (const f of words) {
    const n = sendName(String(f).replace(/(?<=[jt]sx?)(?::\d+)+$/, '')), top = /^([\w@-][\w.@-]*)\//.exec(n)?.[1]
    const name = TEST_FILE.test(n) ? n : top && top !== 'src' && TEST_FILE.test('src/' + n) && existsSync(join(PORT, 'src', top)) ? 'src/' + n : null
    const key = process.platform === 'win32' ? name?.toLowerCase() : name
    if (name && !own.has(key)) own.set(key, String(f))
  }
  return [...own.values()]
}
/** The command npx is given to run by a shell of its own (`npx -c "vitest run a b"`), or null: its -c stands before any program's name, whose own -c is
 *  another thing (vitest's names its settings). */
export function npxCall(w, p = commandIndex(w)) {
  if (!/^npx(?:\.cmd)?$/i.test(basename(slash(w[p] ?? '')))) return null
  for (let k = p + 1; k < w.length && w[k].startsWith('-'); k++) {
    if (/^(?:-c|--call)$/.test(w[k])) return w[k + 1] ?? null
    if (w[k].startsWith('--call=')) return w[k].slice(7)
    if (/^(?:-p|--package|--prefix|-C|-w|--workspace|--cache|--userconfig)$/.test(w[k])) k++
  }
  return null
}
/** The unit test files named whole in one step of a command given to exec, where there are several; else null. Read only where the step starts the test
 *  program, or hands a shell a command that does: a search for such words is a search. */
export function severalNamed(parts, depth = 0) {
  const tool = x => basename(slash(x ?? '')).toLowerCase().replace(/\.(?:cmd|exe)$/, '')
  for (const { w, sub = [] } of parts.length > 1 ? [{ w: parts }] : parse(String(parts[0] ?? ''))) {
    // a command inside this one: what stands in a $( … ), and what npx is given to run (his answer C, D4854; more ways are not looked for)
    const p = Math.max(0, commandIndex(w)), starts = tool(w[p]), within = depth < 3 && [...sub, npxCall(w, p)].filter(Boolean).map(x => severalNamed([x], depth + 1)).find(Boolean)
    if (within) return within
    if (!/^(?:npx|p?npm|yarn|node|vitest(?:@.*)?|env|timeout|eval|start-job|bash|sh|zsh|cmd|pwsh|powershell)$/.test(starts)) continue
    const at = w.findIndex((x, i) => i >= p && /^(?:vitest(?:\.mjs)?(?:@.*)?|test|t)$/.test(tool(x))), names = at < 0 || w[at + 1] === 'list' ? [] : wholeNames(files(w, at + 1))   // `vitest list` runs none
    if (names.length > 1) return names
    const deeper = depth < 3 && (starts === 'eval' || w.some(x => /^(?:bash|sh|zsh|cmd|pwsh|powershell)$/.test(tool(x)))) && w.slice(p + 1).filter(x => /\s/.test(x)).map(x => severalNamed([x], depth + 1)).find(Boolean)
    if (deeper) return deeper
  }
  return null
}
/** Does this command's own process book its place (a small job, or its browsers), or meet the door, by itself? Then exec
 *  runs it with no lock. A runner that sees CI books nothing, so with CI set the answer is no. */
export function booksItself(parts, { cwd = process.cwd(), env = process.env, oneBrowserFile, home = PORT, loads = loadsBooking }) {
  const w = toolOf(plainWords(parts)), unit = () => loads(cwd)
  if (!w || env.CI !== undefined || !same(cwd, home) || w.some(x => MOVES.test(x))) return false
  if (w[0] === 'npm') {
    const script = w[1] === 'run' ? w[2] : w[1] === 'test' ? 'test' : null
    let args = w.slice(w[1] === 'run' ? 3 : 2)
    if (args[0] === '--') args = args.slice(1)
    if (script === 'test:e2e') return oneBrowserFile(args)
    return ['build', 'build:powerapps', 'pc', 'e2e:leave'].includes(script) || script === 'test' && unit()
  }
  const at = w[0] === 'npx' ? 1 : 0
  if (w[at] === 'vitest') return w[at + 1] === 'run' && unit()
  return w[at] === 'playwright' && w[at + 1] === 'test' && oneBrowserFile(w.slice(at + 2))
}
const MOVED = /^\s*cd\s+(?:\/d\s+)?(?:"([^"]*)"|([^\s"&|;]+))\s*&&\s*/i
/** The folder a command given to exec runs in: its own, after any `cd … &&` it opens with. */
export function movedTo(parts, cwd = process.cwd()) {
  let text = parts.join(' ')
  for (let m; (m = MOVED.exec(text)); text = text.slice(m[0].length)) cwd = resolve(cwd, m[1] ?? m[2])
  return cwd
}
/** Several unit test files given to exec with no reason (D4854): will the test program ask the door for them itself? Only for a command read whole,
 *  after any `cd … &&` it opens with, with no word that moves it or names other settings, in a folder whose own settings load the booking. A short
 *  list of what is known to ask: anything else is refused, never guessed at, an option too (npm takes `--prefi=` for its --prefix). exec passes no CI on. */
const HARMLESS = /^(?:--|-t|--(?:testNamePattern|project|reporter|bail|testTimeout)(?:=.*)?)$/
export function asksItself(parts, cwd = process.cwd()) {
  const at = movedTo(parts, cwd)
  let own = parts.join(' ')
  while (MOVED.test(own)) own = own.replace(MOVED, '')
  if ((plainWords(parts.length > 1 ? parts : [own]) ?? []).some(x => x.startsWith('-') && !HARMLESS.test(x))) return false
  return booksItself(parts.length > 1 ? parts : [own], { cwd: at, home: at, env: {}, oneBrowserFile: () => false })
}
/** A command that is, word for word, a check the pull request's run covers meets the door before the PC is closed for it
 *  (after a `cd`, too). The document self-test asks no door of its own, so it is looked for in the whole of the command, and in
 *  a script file it runs: nothing inside the hold would refuse it. */
export function wholeCheck(parts, wholeBrowserSuite = allBrowserTests, cwd = process.cwd()) {
  const text = parts.join(' ').trim()
  // A Windows path is read as it stands.
  if (/docsize-selftest|\.(?:sh|bash|ps1|cmd|bat)\b/i.test(text) && needsLock(slash(text), 'Bash', name => readFileSync(resolve(movedTo(parts, cwd), name), 'utf8')) === SELF) return SELF
  let own = text
  while (MOVED.test(own)) own = own.replace(MOVED, '')
  const w = toolOf(plainWords(parts.length > 1 ? parts : [own]))
  if (!w) return 'other'
  const script = w[0] === 'npm' && w[1] === 'run' && w[2]
  const args = script ? w.slice(w[3] === '--' ? 4 : 3) : w[0] === 'npx' && w[1] === 'playwright' && w[2] === 'test' ? w.slice(3) : null
  if (args && (!script || script === 'test:e2e' || script === 'e2e:quick')) return wholeBrowserSuite(args) ? 'browser suite' : 'other'
  return { 'npm run smoke:tracker': 'Tracker smoke', 'npm run perf': 'speed check', 'npm run probes:adapted': 'adapted probes' }[w.join(' ')] ?? 'other'
}
/* no file named, and no setting that could change what runs */
const allBrowserTests = args => !args.some(a => MOVES.test(a)) && !files(args, 0).length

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

// ---- the shell reader, moved whole from the guard --------------------------------------------------------------------
/** Drop text that is never run — heredoc bodies (bash) and here-strings (PowerShell) — then join continued lines: a
 *  `\` line end in bash, a backtick line end in PowerShell. Bodies go first, so a line inside one is never joined. What is dropped
 *  becomes spaces, so a place in the text read is the same place in the text typed. */
/* Words that only join a step to what is around it, and the ones that open and close a group in Bash. `parse` is the one place that sees
   what a step stands in, and says it whole, for both shells: every step carries the groups open around it (`in`: each { k: what opened
   it, loop }, one object for all the steps of one group) and how many are open where it ends (`d`). What a & closes, whether a step
   stands in a loop and where a ( … ) ends are read from that, never worked out again from words. */
const JOINS = /^(?:if|elif|elseif|then|else|do|while|until|!|time|\{|\})$/i
const OPENS = /^(?:\{|if|while|until|for|select|case)$/, CLOSES = /^(?:\}|fi|done|esac)$/
/* A group is a loop by the word that opened it; a PowerShell block, by a word of the step it follows. */
const LOOPS = /^(?:for|while|until|select)$/, PS_LOOPS = /^(?:for|foreach|foreach-object|%|while|do)$|\.foreach$/i
function prepare(cmd, ps) {
  let s = String(cmd).replace(/<<-?\s*(['"]?)([^\s'"<>|&;()]+)\1[^\n]*\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\r?\n|$)/g, (m) => m.slice(0, m.indexOf('\n')) + m.slice(m.indexOf('\n')).replace(/[^\r\n]/g, ' '));
  if (ps) s = s.replace(/@(['"])[ \t]*\r?\n(?:[\s\S]*?\r?\n)?\1@/g, (m) => "''" + ' '.repeat(m.length - 2)).replace(/`\r?\n/g, (m) => ' '.repeat(m.length));
  else s = s.replace(/\\\r?\n/g, (m) => ' '.repeat(m.length));
  return s;
}

/** A command line read as its shell reads it. Returns [{ w: words, starts, ends: their places in it, sub: [texts run inside it] }]:
 *  `&&`, `||`, `&`, `|`, `;` and new lines separate steps only OUTSIDE quotes and `$( … )`; quotes are removed from a
 *  top-level word; `(`, `)`, `{`, `}` that group steps are dropped; a `#` comment (and PowerShell's `<# … #>`) is skipped;
 *  the escape is `\` in bash and the backtick in PowerShell; the text inside `$( … )` (and bash's backticks) is kept as a
 *  command of its own to be read too — `out=$(npx vitest run)` runs the suite. `by`: what ended the step (`&&`, `||`, `|`, `&`, `;`, a
 *  bracket, or `()` after a function's name). */
export function parse(cmd, tool) {
  const ps = /powershell/i.test(tool || ''); const s = prepare(cmd, ps);
  // `q[n]` says word n BEGAN inside a quote ([PUSH-GUARD-LEFTOVERS] (1)): a quoted ">8h rest" is a word, never a
  // redirect — but `2>"err.log"`, a redirect whose file name alone is quoted, is still a redirect (the fix's read)
  const steps = []; const st = []; let words = []; let qs = []; let word = ''; let has = false; let lead = false; let subs = [];
  // `pipeIn`: the text of the steps before this one in its pipeline (`echo main | xargs git push origin`)
  const groups = []; const braces = []; let seen = []; let round = 0; let ahead = []; let fresh = true; let head = true; let stepStart = 0; let pipeIn = ''; let nextPipe = ''; let ends = []; let starts = []; let at = 0;
  const opening = () => { if (word === '' && !has) lead = true; has = true; };
  const enter = (g) => { groups.push(g); seen.push(g); };
  // Is the PowerShell block that opens here a loop's? By the first word of its statement (the word joined to the brace, where that is the
  // first), or by a loop's word later in that statement: each AT THE BLOCK'S OWN BRACKET DEPTH. So a loop inside ( … ) or @( … ) is one,
  // and a word of the ( … ) before a block names nothing (`if (Get-Alias foreach) {`). A quoted word names nothing (`if ($mode -eq
  // 'for') {`), and % is the remainder sign anywhere but first (`if ($i % 2) {`). `ahead[n]`: that word for the statement open at
  // depth n, kept over the ; inside `for (…;…;…)` and over a line end, or the word its ( is joined to (`$x.ForEach({`); `fresh`: the
  // next word is a statement's first.
  const psLoop = () => PS_LOOPS.test((word && !lead && fresh ? word : ahead[round]) ?? '') || !lead && word !== '%' && PS_LOOPS.test(word);
  const endWord = (end) => {
    if (word || has) {
      if (ps) { if (fresh || !lead && word !== '%' && PS_LOOPS.test(word)) ahead[round] = lead ? '' : word; fresh = false; }
      else if (head && !lead) { if (OPENS.test(word)) enter({ k: word, loop: LOOPS.test(word), fn: !words.length && steps.at(-1)?.by === '()' }); else if (CLOSES.test(word)) groups.pop(); }
      head &&= !lead && JOINS.test(word);
      ends.push(end); starts.push(at);
      words.push(word); qs.push(lead);
    }
    word = ''; has = false; lead = false;
  };
  const endStep = (end, piped, left, joined, by = ';') => {
    endWord(end); head = true; const d = groups.length;
    let lead = 0; while (lead < words.length && !qs[lead] && JOINS.test(words[lead])) lead++;
    const keep = words.map((x, j) => j >= lead && x !== '{' && x !== '}');
    const w = words.filter((_, j) => keep[j]); const q = qs.filter((_, j) => keep[j]);
    const empty = !w.length && !subs.length;
    if (!empty) steps.push({ w, q, sub: subs, pipeIn, in: seen, joined: !!joined, by, d, ends: ends.filter((_,j)=>keep[j]), starts: starts.filter((_,j)=>keep[j]) });
    // `{ …; } &` ends in an empty step: the & is the last one's
    // a } alone closes the step before it: that one ends here, at this depth, joined or not
    else if (steps.length && d < steps.at(-1).d) Object.assign(steps.at(-1), { d, joined: !!joined, by });
    if (left && steps.length) Object.assign(steps.at(-1), { left: true, leftAt: d });
    // an empty step (the line break after `echo main |`) passes a pending pipe on rather than dropping it (round 2)
    nextPipe = piped ? pipeIn + s.slice(stepStart, end) + ' | ' : empty ? pipeIn : '';
    words = []; qs = []; subs = []; ends = []; starts = [];
  };
  const newStep = (at) => { stepStart = at; pipeIn = nextPipe; seen = [...groups]; fresh = true; };
  const recorded = () => st.some((e) => e.start >= 0);
  const open = (k, start) => st.push({ k, start: recorded() ? -1 : start });   // only the outermost is read on its own
  const close = (i) => { const e = st.pop(); if (e.start >= 0) subs.push(s.slice(e.start, i)); };
  for (let i = 0; i < s.length; i++) {
    const c = s[i]; const k = st.length ? st[st.length - 1].k : null;
    if (!k && word === '' && !has) at = i;
    if (k === 'sq') {
      // PowerShell writes a quote inside single quotes as two: 'it''s' is one word, it's ([PUSH-GUARD-LEFTOVERS] (2))
      if (c === "'" && ps && s[i + 1] === "'") { word += st.length > 1 ? "''" : "'"; i++; continue; }
      if (c === "'") { st.pop(); if (st.length) word += c; } else word += c;
      continue;
    }
    // bash's $'…' quote, whose \' is an escaped quote, not its end ([PUSH-GUARD-LEFTOVERS] (3))
    if (k === 'ansi') {
      if (c === '\\' && i + 1 < s.length) { word += (st.length > 1 ? c : '') + s[i + 1]; i++; continue; }
      if (c === "'") { st.pop(); if (st.length) word += c; } else word += c;
      continue;
    }
    if (!ps && c === '\\' && /["'\\$`]/.test(s[i + 1] || '')) {
      // inside a top-level "…" bash drops the backslash before $ ` " \ (the word is what the command receives); elsewhere
      // it stays — the fix's read: a suggestion written back in single quotes must not keep it
      const drop = !st.length || (k === 'dq' && st.length === 1 && s[i + 1] !== "'");
      word += (drop ? '' : c) + s[i + 1]; i++; continue;
    }
    if (ps && c === '`' && i + 1 < s.length) { word += (st.length ? c : '') + s[i + 1]; i++; continue; }
    if (k === 'bt') { if (c === '`') close(i); word += c; continue; }
    if (k === 'dq') {
      if (c === '"' && ps && s[i + 1] === '"') { word += st.length > 1 ? '""' : '"'; i++; }   // PowerShell's "" inside "…"
      else if (c === '"') { st.pop(); if (st.length) word += c; }
      else if (c === '$' && s[i + 1] === '(') { word += '$('; i++; open('paren', i + 1); }
      else if (!ps && c === '`') { word += c; open('bt', i + 1); }
      else word += c;
      continue;
    }
    if (k === 'paren') {
      // a comment inside $( … ) — its apostrophe must not open a quote that hides the closing bracket
      if (c === '#' && /[\s(]/.test(s[i - 1] || ' ')) { const nl = s.indexOf('\n', i); const end = nl < 0 ? s.length : nl; word += s.slice(i, end); i = end - 1; continue; }
      if (c === ')') { word += c; close(i); }
      else if (c === '$' && s[i + 1] === '(') { word += '$('; i++; open('paren', i + 1); }
      else if (c === '(') { word += c; st.push({ k: 'paren', start: -1 }); }
      else if (c === '"') { word += c; st.push({ k: 'dq', start: -1 }); }
      else if (!ps && c === '$' && s[i + 1] === "'") { word += "$'"; i++; st.push({ k: 'ansi', start: -1 }); }
      else if (c === "'") { word += c; st.push({ k: 'sq', start: -1 }); }
      else if (!ps && c === '`') { word += c; open('bt', i + 1); }
      else word += c;
      continue;
    }
    // the top level
    if (c === '#' && word === '' && !has) { const nl = s.indexOf('\n', i); i = nl < 0 ? s.length : nl - 1; continue; }
    if (ps && c === '<' && s[i + 1] === '#') { const e = s.indexOf('#>', i + 2); i = e < 0 ? s.length : e + 1; continue; }
    if (!ps && c === '$' && s[i + 1] === "'") { st.push({ k: 'ansi', start: -1 }); opening(); i++; continue; }
    if (c === "'") { st.push({ k: 'sq', start: -1 }); opening(); continue; }
    if (c === '"') { st.push({ k: 'dq', start: -1 }); opening(); continue; }
    if (c === '$' && s[i + 1] === '(') { word += '$('; i++; open('paren', i + 1); continue; }
    if (!ps && c === '`') { word += c; open('bt', i + 1); continue; }
    if (c === '\n' || c === '\r' || c === ';') { endStep(i, false); newStep(i + 1); continue; }
    if (c === '&' || c === '|') {
      if (c === '&' && (s[i - 1] === '>' || s[i + 1] === '>')) { word += c; continue; } // 2>&1, &>file, *>&1
      const piped = c === '|' && s[i + 1] !== '|';                         // a single | hands this step on to the next
      const left = !ps && c === '&' && s[i + 1] !== '&';                   // a single & sends it to the background
      const at = i; if (s[i + 1] === c || (c === '|' && s[i + 1] === '&')) i++;   // `||`, `&&`, and bash's `|&` (a pipe)
      // The call sign & outside ( … ) starts a statement with no word of its own: the block behind it (`& { … }`) is nobody's loop.
      // Every other statement puts its own first word in `ahead`'s place.
      endStep(at, piped, left, !left, piped ? '|' : c === '|' ? '||' : left || s[at + 1] !== '&' ? '&' : '&&'); newStep(i + 1); ahead[round] = ''; continue;
    }
    // a bash function's name, `run() { … }`, is no command: its body starts a step of its own
    if (!ps && c === '(' && s[i + 1] === ')') { endStep(i, false, false, false, '()'); newStep(i + 2); i++; continue; }
    // PowerShell's own rule: a { opens a block wherever it stands, but for @{ (a table) and ${ (a name). `ahead` is the first word of the
    // statement the block belongs to, kept over the ( … ) and the line end between them: `for ($i = 0; …) {`, and a { on a line of its own.
    if (ps && c === '{') { const block = !/[@$]$/.test(word) && { k: c, loop: psLoop() }; braces.push(block); if (block) { endStep(i, false, false, false, c); enter(block); newStep(i + 1); continue; } }
    else if (ps && c === '}' && braces.pop()) { endStep(i, false, false, false, c); groups.pop(); newStep(i + 1); continue; }
    if (c === '(' || c === ')') { const joined = c === '(' && !lead ? word : ''; endWord(i); if (ps) { round = Math.max(0, round + (c === '(' ? 1 : -1)); fresh = c === '('; if (fresh) ahead[round] = joined; } else if (c === '(') enter({ k: c, loop: false }); else if (groups.at(-1)?.k === '(') groups.pop(); continue; }
    if (/\s/.test(c)) { endWord(i); continue; }
    word += c;
  }
  endStep(s.length, false);
  return steps;
}

/** The steps that may still run when the shell that was given them ends: the one a single `&` follows, what is joined to it and the
 *  group it closes (counted in `d`), where no `wait` comes after it. In cmd a single & only joins two steps. */
export function leftRunning(steps, tool = '') {
  const out = new Set()
  if (!/^cmd$/i.test(tool)) for (let i = steps.length - 1; i >= 0; i--) {
    if (!steps[i].left) { if (steps[i].w[0] === 'wait' && !out.has(i)) break; continue }
    out.add(i)
    for (let j = i - 1, D = steps[i].leftAt; j >= 0 && (steps[j].d > D || steps[j].d === D && steps[j].joined); j--) out.add(j)
  }
  return out
}

export const REDIRECT = /^(\d?>>?|\*>>?|&>|<)/;                                   // 2>, >>, *> (PowerShell), &>, <
/** Where a command's own words end: the first redirect that was not written inside quotes (-1: none). */
export const redirectAt = (w, q = []) => w.findIndex((x, j) => !q[j] && REDIRECT.test(x));

/* Programs that only start the next command: the options of theirs that take a value, and how many words they need first. */
const LAUNCHERS = {
  timeout: { valued: /^(?:-k|--kill-after|-s|--signal)$/, words: 1 },
  env: { valued: /^(?:-[0iv]*[uC]|--uns\w*|--ch\w*)$/ },
  nice: { valued: /^(?:-n|--adjustment)$/ },
  stdbuf: { valued: /^(?:-[ioe]|--(?:input|output|error))$/ },
  ionice: { valued: /^(?:-[cnpPu]|--(?:class|classdata|pid|pgid|uid))$/ },
  exec: { valued: /^-a$/ }, setsid: {}, winpty: {}, call: {},
}
/* PowerShell keeps what a step gives, `$r = node …` and `[void](node …)`: how many words that takes. A lone value is none. */
const keptIn = (w, p) => /^\[void\]$/i.test(w[p]) || /^\$[\w:]+=$/.test(w[p]) && w.length > p + 2 ? 1 : /^\$[\w:]+$/.test(w[p]) && w[p + 1] === '=' && w.length > p + 3 ? 2 : 0
/** Where the command itself stands: after the words that only launch the next one. */
export function commandIndex(w) {
  // only the word in COMMAND position counts (the third read, 17 Oct 26): `grep -rn vitest .`, `git add …/smoke.mjs` and
  // `which vitest` name a tool without running it. Words that only launch the next one are skipped first.
  let p = 0;
  while (p < w.length) {
    if (/^(time|nohup|command|sudo|\$\?)$/i.test(w[p]) || /^[A-Za-z_]\w*=/.test(w[p])) { p++; continue; }
    if (keptIn(w, p)) { p += keptIn(w, p); continue; }
    const tool = Object.hasOwn(LAUNCHERS, w[p]) && LAUNCHERS[w[p]];
    if (!tool) break;
    p++;
    while (p < w.length && w[p].startsWith('-')) p += tool.valued?.test(w[p]) ? 2 : 1;
    p += tool.words ?? 0;                                                 // timeout <seconds> <command>
  }
  if (/^npx(?:\.cmd)?$/i.test(w[p]) && /^node(?:\.exe)?$/i.test(w[p + 1])) p++;
  return p;
}

/** Where the launcher goes: the first word that is neither one the shell joins steps with nor a setting. */
export function launchAt(w) {
  let p = 0;
  while (p < w.length && (/^(?:time|command|\$\?)$/i.test(w[p]) || /^[A-Za-z_]\w*=/.test(w[p]) || keptIn(w, p))) p += keptIn(w, p) || 1;
  return p;
}

// ---- node's own test runner, and script files --------------------------------------------------------------------------
// node options whose value is a word of its own, so the value is not a file
export const NODE_VALUED = /^(?:-r|--import|--require|--(?:experimental-)?loader|--env-file(?:-if-exists)?|--conditions|-C|--input-type|--title|--test-(?:name-pattern|skip-pattern|reporter|reporter-destination|concurrency|shard|timeout|global-setup))$/
/** How many test files `node --test` is given (`p` is where node stands). Null: not a test run. Infinity: it cannot be
 *  counted — a variable, a pattern, a folder, or no file at all, where node looks for every test there is. */
export function nodeTestFiles(w, p) {
  let test = false, n = 0
  for (let i = p + 1; i < w.length; i++) {
    const x = w[i]
    if (x === '--test') { test = true; continue }
    if (NODE_VALUED.test(x)) { i++; continue }
    if (x.startsWith('-')) continue
    if (!test) { if (/[$%]/.test(x)) continue; return null }      // a script, whose own words follow
    if (/[$%*?[\]{}]/.test(x) || !/\.[cm]?[jt]sx?$/i.test(x)) return Infinity
    n++
  }
  return test ? n || Infinity : null
}
const nodeAt = (w, p) => /^node(\.exe)?$/i.test(basename(w[p] || ''))
const programAt = (w, p) => basename(w[p] || '').toLowerCase().replace(/\.exe$/, '')
/* Does it hand node one file at a time, one after another: `xargs -n1`, `find … -exec … \;`? `own`: its words before node. */
function oneByOne(tool, own, rest) {
  if (rest.some(x => !x.startsWith('-') && x !== '{}' && !/^[\\;]+$/.test(x))) return false
  if (tool === 'find') return own.at(-1) === '-exec' && /^[\\;]+$/.test(rest.at(-1))
  // One LINE at a time (-L1) can still be several files; -P may be joined to other letters (-0P4).
  const one = own.some((x, i) => /^-[0rtpx]*(?:n1$|I)|^--(?:max-args=1$|replace)/.test(x) || /^(?:-[0rtpx]*n|--max-args)$/.test(x) && own[i + 1] === '1')
  return one && !own.some(x => /^-[0rtpx]*P|^--max-procs/.test(x))
}
/* What a `start` hands on, from node's own word: PowerShell's Start-Process and cmd's start. Null: not one, or no node in it. */
function started(w, p) {
  if (!/^(?:start-process|saps|start)$/.test(programAt(w, p))) return null
  const words = []
  for (let i = p + 1; i < w.length; i++) {
    if (/^-(?:WorkingDirectory|RedirectStandard\w+|WindowStyle|Verb|Credential)$/i.test(w[i])) i++
    else if (!/^[-/][A-Za-z]+$/.test(w[i])) words.push(...w[i].split(/[\s,@]+/).filter(Boolean))
  }
  const at = words.findIndex((_, i) => nodeAt(words, i))
  return at < 0 ? null : words.slice(at)
}
/** The same count for the command at `p`, and for one that hands node its files: xargs, find -exec (what they hand over is
 *  not on the line, so it cannot be counted) and PowerShell's Start-Process. */
export function nodeTests(w, p) {
  const tool = programAt(w, p)
  if (tool === 'xargs' || tool === 'find') {
    const at = w.findIndex((_, i) => i > p && nodeAt(w, i) && nodeTestFiles(w, i) != null)
    return at < 0 ? null : oneByOne(tool, w.slice(p + 1, at), w.slice(at + 1)) ? 1 : Infinity
  }
  const words = started(w, p)
  return words ? nodeTestFiles(words, 0) : nodeAt(w, p) ? nodeTestFiles(w, p) : null
}
const SELF = 'document self-test'
/** Is this node running the document self-test? */
export function runsSelfTest(all, from) {
  const words = started(all, from), w = words ?? all, p = words ? 0 : from
  if (!nodeAt(w, p)) return false
  for (let i = p + 1; i < w.length; i++) {
    // --check only reads the file
    if (/^(?:-e|-p|--eval|--print|-c|--check)(?:=|$)/.test(w[i])) return false
    if (NODE_VALUED.test(w[i])) i++
    else if (!w[i].startsWith('-')) return /(?:^|[\\/])docsize-selftest\.mjs$/i.test(w[i])
  }
  return false
}
/** Where bash, sh or zsh (at `p`) has its `-c`, alone or joined to other letters (`-lc`, `-ec`, `-euxc`): -1 where it is given a file. */
export function commandFlag(w, p) {
  for (let i = p + 1; i < w.length; i++) {
    if (/^-[a-z]*c$/.test(w[i])) return i
    if (/^(?:[-+][a-z]*[oO]|--rcfile|--init-file)$/.test(w[i])) i++
    else if (!/^[-+]/.test(w[i])) return -1
  }
  return -1
}
/* The command a shell is given on its own line (`bash -c "…"`, `cmd /c …`, `powershell -Command …`), or null. */
function innerCommand(w, p) {
  const shell = programAt(w, p), posix = /^(?:bash|sh|zsh)$/.test(shell)
  const flag = shell === 'cmd' ? /^\/\/?[ck]$/i : /^(?:powershell|pwsh)$/.test(shell) ? /^-c(?:ommand)?$/i : null
  const at = posix ? commandFlag(w, p) : flag ? w.findIndex((x, i) => i > p && flag.test(x)) : -1
  if (at < 0 || w.slice(p, at).some(x => /^-f(?:ile)?$/i.test(x))) return null
  return posix ? w[at + 1] : w.slice(at + 1).join(' ')
}
/* Which of the two things that ask nobody a command line holds: the document self-test before node's own tests, several at
   once, since GitHub can run the first. `open`: how the script files it runs are read; none is, inside a script. */
function needsLock(line, tool, open) {
  let found = null
  const seen = kind => { if (kind && found !== SELF) found = kind }
  const read = (text, depth) => { for (const { w: all, q, sub, pipeIn } of parse(text, tool)) {
    if (depth < 3) for (const t of sub) read(t, depth + 1)
    const end = redirectAt(all, q), w = end < 0 ? all : all.slice(0, end), p = commandIndex(w)
    const inner = innerCommand(w, p)
    if (inner) { if (depth < 3) read(inner, depth + 1); continue }
    if (runsSelfTest(w, p)) seen(SELF)
    else if (nodeTests(w, p) > 1) seen('node tests')
    else if (open) { const file = scriptOf(w, p) ?? fedScript(all, p, pipeIn); try { if (file) seen(scriptNeedsLock(open(file), file)) } catch {} }
  } }
  read(line, 0)
  return found
}
/** Does this script file's text need the PC to itself with nobody asking for it? Its kind, or null. Everything else in it books,
 *  or meets the door, by itself. Read one level deep: a script it calls is not opened. */
export const scriptNeedsLock = (source, file = '') => needsLock(String(source), /\.ps1$/i.test(file) ? 'PowerShell' : 'Bash')
/** Does it leave such a run going when it ends? */
export function scriptLeaves(source, file = '') {
  if (/\.(?:cmd|bat)$/i.test(file)) return false
  const text = String(source), tool = /\.ps1$/i.test(file) ? 'PowerShell' : 'Bash', all = parse(text, tool), left = leftRunning(all)
  return all.some(({ w, starts, ends }, i) => left.has(i) && w.length > 0 && !!needsLock(text.slice(starts[0], ends.at(-1)), tool))
}
/** Does `start` or Start-Process, at `p`, come back before its program ends? */
export const startsAndLeaves = (w, p) => /^(?:start-process|saps|start)$/.test(programAt(w, p)) && !w.some(x => /^[-/]w(?:ait)?$/i.test(x))
/** Would this command's runner see CI, ask nobody and not be counted? Read of the words, or the one line, `exec` is given. */
export function hidesByCI(parts) {
  const sets = w => w.some(x => /^CI=/i.test(x))
  let set = false
  return (parts.length > 1 ? [{ w: parts }] : parse(parts[0])).some(({ w }) => {
    const p = commandIndex(w)
    if (/^(?:set|export)$/i.test(w[0])) { set ||= sets(w); return false }
    return (set || sets(w.slice(0, p))) && /^(?:npx|p?npm|vitest|playwright)(?:\.cmd)?$/i.test(basename(w[p] || ''))
  })
}
const SCRIPT = /\.(?:sh|bash|ps1|cmd|bat)$/i
/** The script file a step runs (`bash x.sh`, `./x.sh`, `powershell -File x.ps1`, `source x.sh`), or null. */
export function scriptOf(w, p) {
  const first = w[p] || '', tool = basename(first).toLowerCase().replace(/\.exe$/, '')
  if (SCRIPT.test(first)) return first
  const rest = w.slice(p + 1)
  if (tool === 'powershell' || tool === 'pwsh') return rest.find(x => SCRIPT.test(x)) ?? null
  if (!/^(?:bash|sh|zsh|source|\.)$/.test(tool)) return null
  const at = rest.findIndex((x, i) => !/^[-+]/.test(x) && !/^[-+][oO]$/.test(rest[i - 1] ?? ''))
  // with -s the script is what it is fed, and the words are that script's own
  return at < 0 || rest.slice(0, at).some(x => /^-[a-z]*s$/.test(x)) ? null : rest[at]
}
/** The script a shell is fed when it names none: `bash < x.sh`, `cat x.sh | bash`, `head -20 x.sh | bash`. Or null. */
export function fedScript(all, p, pipeIn = '') {
  if (!/^(?:bash|sh|zsh|pwsh|powershell)$/.test(programAt(all, p))) return null
  const at = all.findIndex(x => /^<(?!<)/.test(x))
  const name = at < 0 ? /(?:^|\|\s*)\s*(?:cat|head|tail|type|gc|get-content)\s+(?:-\S+\s+(?:\d+\s+)?)*["']?([^\s|;&"']+)["']?\s*\|\s*$/i.exec(pipeIn)?.[1] : all[at].slice(1) || all[at + 1]
  return name && SCRIPT.test(name) ? name : null
}
/** Did a check that was started from another program not run at all? Break scripts judge by a failed run: a refusal or a wait
 *  given up is neither a pass nor a break caught. `r` is spawnSync's result, or what execSync threw. */
const NOT_RUN = /^PC (?:DOOR|BUSY) — NOT RUN/m
export function notRun(r) {
  const text = String(r?.stderr ?? '') + String(r?.stdout ?? '')
  return (r?.status === 75 || r?.status === 2) && NOT_RUN.test(text) ? text : null
}
/** The same, for a script: it says so and ends with that code. Called once the broken file is put back. */
export function stopIfNotRun(r) {
  const text = notRun(r)
  if (!text) return
  console.error(text.slice(text.search(NOT_RUN)).trimEnd() + '\nNo break was judged from this one on.')
  process.exit(r.status)
}
/** The same, called while the file is still broken: it throws, so the script's own `finally` puts the file back. `r` may be a
 *  walk's, which ends with 1 where a runner ends with 2 or 75. Gives `r` back. scripts/handpass/not_run.py is its twin. */
export function mustRun(r) {
  const text = String(r?.stderr ?? '') + String(r?.stdout ?? '')
  if (r?.status === 0 || !NOT_RUN.test(text)) return r
  const e = Error('not run')
  e.stack = text.slice(text.search(NOT_RUN)).trimEnd() + '\nNo break was judged from this one on.'
  throw e
}
