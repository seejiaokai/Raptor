// D4302. node scripts/test-guard.mjs [--base ref] [--head ref] [--worktree]
// Does each existing statement still stand in order, in the same place? If a
// statement changed or disappeared, say why. Readers judge the reason.
// New files, tests and checks pass freely. So do added imports, test and group
// title edits, comments and formatting. In existing files we also ask about
// added ways out, calls listed below and names of local functions making them.
//
// Blind spots: other additions (mocks, spies, reassignment, shadowing, sleeps,
// extra setup or beforeEach), skips, jumps or limits through imported helpers,
// methods or passed-in callbacks, other runners' words (this.timeout, t.todo),
// misleading titles, comment pragmas and anything outside the watched paths
// (app code, package scripts, workflows and data). Parse tests, never run them.
// TESTGUARD_TODAY (YYYY-MM-DD) sets the Singapore date only in the tests.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

const TRIAL = { end: '2026-12-27', changes: 10 }
let parseSync

const named = new Set([
  'raptor-port/playwright.config.ts', 'raptor-port/vite.config.ts',
  'raptor-port/scripts/docsize-selftest.mjs', 'raptor-port/scripts/drawcheck/selftest.mjs',
  'raptor-port/scripts/tracker/smoke.mjs', 'raptor-port/reference/tfin.js',
  'raptor-port/scripts/handpass/drawmark-selftest.mjs', 'raptor-port/scripts/secrets-scan-selftest.mjs',
  'raptor-port/probes/perf-port.cjs',
])
function watched(path) {
  if (path.startsWith('raptor-port/docs/')) return false
  if (named.has(path) || path.startsWith('raptor-port/probes/adapted/') && path.endsWith('.cjs')) return true
  return /\.(?:[cm]?[jt]s|[jt]sx)$/.test(path) && (/\.(test|spec)\.[^.]+$/.test(path) ||
    /(^|[\/._-])(tests?|testing|test[-_]?(support|utils|helpers|kit|setup)|e2e|__tests__)(\/|\.)/i.test(path))
}

let root
function git(args, input, binary = false) {
  return execFileSync('git', args, { cwd: root, input, encoding: binary ? null : 'utf8',
    maxBuffer: 256 * 1024 * 1024, stdio: ['pipe','pipe','pipe'] })
}
function resolveRef(ref, name) {
  try {
    if (ref) return git(['rev-parse','--verify','--end-of-options',ref + '^{commit}']).trim()
  } catch { /* report the requested side */ }
  throw Error('Cannot read the ' + name + ' commit ' + (ref || '(empty)') + '. Check the name and fetch its history.')
}

// Never ask Git to do similarity detection: that could fetch every deleted picture.
// Use object ids (even for paths containing tabs), and get missing blobs in one trip.
function blobs(ids) {
  const result = new Map()
  if (!ids.length) return result
  const input = ids.join('\n') + '\n'
  const missing = git(['--no-lazy-fetch','cat-file','--batch-check=%(objectname) %(objecttype)'], input)
    .split('\n').filter(line => line.endsWith(' missing')).map(line => line.split(' ')[0])
  if (missing.length) {
    git(['-c','fetch.negotiationAlgorithm=noop','fetch','origin','--no-tags','--no-write-fetch-head',
      '--recurse-submodules=no','--filter=blob:none','--stdin'], missing.join('\n') + '\n')
  }
  const data = git(['cat-file','--batch'], input, true)
  let offset = 0
  for (const id of ids) {
    const end = data.indexOf(10, offset)
    const [hash, type, size] = data.toString('ascii', offset, end).split(' ')
    if (hash !== id || type !== 'blob' || !(Number(size) >= 0)) throw Error('Cannot read a test version from Git.')
    offset = end + 1
    result.set(id, data.subarray(offset, offset + Number(size)))
    offset += Number(size) + 1
  }
  return result
}
// Adjacent reason commits usually share most of the test tree. Keep just
// the last parsed version per path on each side.
const baseFiles = new Map(), headFiles = new Map()
function changes(base, head, worktree) {
  const fields = git(['diff','--no-ext-diff','--no-renames','--raw','--no-abbrev','-z',base,
    ...(worktree ? [] : [head]), '--']).split('\0')
  const old = new Map(), next = new Map(), ids = new Set()
  function include(files, cache, path, id) {
    const cached = cache.get(path)
    if (id && cached?.id === id) files.set(path, cached)
    else {
      if (id) ids.add(id)
      files.set(path, { id })
    }
  }
  for (let i = 0; i < fields.length - 1; i += 2) {
    const path = fields[i + 1]
    if (!watched(path)) continue
    const [oldMode, newMode, before, after, status] = fields[i].slice(1).split(' ')
    if (!['A','M','D'].includes(status) || ![oldMode,newMode].every(mode => ['000000','100644','100755'].includes(mode)))
      throw Error('Cannot check an unresolved or non-regular test file ' + path)
    if (status !== 'A') include(old, baseFiles, path, before)
    if (status !== 'D') include(next, headFiles, path, worktree ? null : after)
  }
  const contents = blobs([...ids])
  function read(files, cache, side) {
    for (const [path, version] of files) {
      if (version.tree) continue
      const file = join(root, path)
      if (!version.id && !lstatSync(file).isFile()) throw Error('Cannot read ' + path)
      version.tree = tree(parse(path, version.id ? contents.get(version.id) : readFileSync(file), side))
      if (version.id) cache.set(path, version)
    }
  }
  read(old, baseFiles, 'base')
  read(next, headFiles, 'head')
  return [old, next]
}

function parse(path, bytes, side) {
  try {
    const source = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    const { program, errors } = parseSync(path, source)
    if (errors.length) throw Error(errors[0].message)
    return { path, source, program }
  } catch (e) {
    throw Error('Cannot parse ' + path + ' at the ' + side + '. ' + e.message)
  }
}

const fn = node => ['ArrowFunctionExpression','FunctionExpression','FunctionDeclaration'].includes(node?.type)
const keyOf = node => node.name ?? node.value
const digest = value => createHash('sha256').update(value).digest('base64')

// Only the title of it/test/describe[.modifier](title, …, function) is free.
// A modifier may itself take arguments, as in it.each(rows)('name', fn).
function declaration(call) {
  if (call.type !== 'CallExpression' || fn(call.arguments[0]) || !call.arguments.slice(1).some(fn)) return false
  let node = call.callee
  while (node.type === 'MemberExpression' || node.type === 'CallExpression')
    node = node.object ?? node.callee
  return node.type === 'Identifier' && ['it','test','describe'].includes(node.name)
}

function tree({ source, program }) {
  const imports = new Map(), body = []
  let count = 0
  for (const stmt of program.body) {
    if (stmt.type !== 'ImportDeclaration') {
      body.push(statement(stmt))
      continue
    }
    count++
    // Include the local name, original name and source. A side-effect import
    // stands on its source alone.
    for (const spec of stmt.specifiers.length ? stmt.specifiers : [null]) {
      const local = spec?.local.name
      const name = spec?.imported ? keyOf(spec.imported) : spec?.type
      imports.set(JSON.stringify([stmt.source.value, name, local]), { local, stmt, spec })
    }
  }
  return { imports, body, count, source, program }

  // Leave a slot in the shell for each nested list, even an empty one.
  // Keep compact keys because a reason can replay the whole comparison.
  function statement(stmt) {
    count++
    const lists = []
    const shell = digest(JSON.stringify(stmt, function (key, value) {
      if (key === 'start' || key === 'end' || key === 'raw' && this.type === 'Literal') return
      if (typeof value === 'bigint') return String(value)
      if (key === 'arguments' && declaration(this)) return [null, ...value.slice(1)]
      if (key === 'consequent' && this.type === 'SwitchCase' ||
          key === 'body' && ['BlockStatement','ClassBody','StaticBlock','TSModuleBlock'].includes(this.type)) {
        lists.push(value.map(statement))
        return []
      }
      return value
    }))
    const deep = digest(shell + JSON.stringify(lists.map(list => list.map(s => s.deep))))
    return { stmt, shell, lists, deep }
  }
}

// Greedy containment decides whether everything stands. Take the first
// fit, including its children, so later statements have the most room.
function fits(a, b) {
  return a.deep === b.deep || a.shell === b.shell && a.lists.every((list, i) => stands(list, b.lists[i]))
}
function stands(old, next) {
  let j = 0
  for (const a of old) {
    while (j < next.length && !fits(a, next[j])) j++
    if (j++ === next.length) return false
  }
  return true
}

// Longest in-order pairing for the report only.
function pairs(old, next, same) {
  const n = old.length, m = next.length, width = m + 1
  const lengths = new Uint32Array((n + 1) * width)
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const k = i * width + j
      lengths[k] = same(old[i], next[j]) ? 1 + lengths[k + width + 1]
        : Math.max(lengths[k + width], lengths[k + 1])
    }
  }
  const result = []
  for (let i = 0, j = 0; i < n && j < m;) {
    const k = i * width + j
    if (same(old[i], next[j])) result.push([i++, j++])
    else if (lengths[k + width] >= lengths[k + 1]) i++
    else j++
  }
  return result
}

function differences(old, next, where, lost, added) {
  function descend(a, b) {
    if (a.deep === b.deep) return
    a.lists.forEach((list, i) => differences(list, b.lists[i], [...where, a], lost, added))
  }
  let i = 0, j = 0
  if (stands(old, next)) {
    for (const a of old) {
      while (!fits(a, next[j])) added(next[j++], where)
      descend(a, next[j++])
    }
    for (; j < next.length; j++) added(next[j], where)
    return
  }

  // Protect identical statements first, then those with only additions.
  // Only then pair shells to locate losses inside a changed statement.
  function gap(endOld, endNext, [same, ...rest]) {
    if (same && i < endOld && j < endNext) {
      const from = i, to = j
      for (const [a,b] of pairs(old.slice(i, endOld), next.slice(j, endNext), same)) {
        gap(from + a, to + b, rest)
        descend(old[i++], next[j++])
      }
      return gap(endOld, endNext, rest)
    }
    const now = next.slice(j, endNext)
    for (; i < endOld; i++) lost(old[i], now, where)
    for (; j < endNext; j++) added(next[j], where)
  }
  gap(old.length, next.length, [(a,b) => a.deep === b.deep, fits, (a,b) => a.shell === b.shell])
}

// Only these additions ask. A jump caught inside the new statement does
// not leave it. A switch catches break but lets continue reach the loop.
const methods = new Set(['skip','fixme','slow','setTimeout','setDefaultTimeout',
  'setDefaultNavigationTimeout','configure','setConfig','retryTimes','exit'])
const loop = n => ['ForStatement','ForOfStatement','ForInStatement','WhileStatement','DoWhileStatement'].includes(n.type)
function children(node) {
  return Object.values(node).flat().filter(value => typeof value?.type === 'string')
}
function jump(node, outerBreak = true, outerContinue = true, labels = []) {
  if (fn(node)) return
  if (node.type === 'ReturnStatement') return 'return'
  if (node.type === 'BreakStatement' && (node.label ? !labels.includes(node.label.name) : outerBreak)) return 'break'
  if (node.type === 'ContinueStatement' && (node.label ? !labels.includes(node.label.name) : outerContinue)) return 'continue'
  if (node.type === 'LabeledStatement') labels = [...labels, node.label.name]
  for (const child of children(node)) {
    const found = jump(child, outerBreak && !loop(node) && node.type !== 'SwitchStatement', outerContinue && !loop(node), labels)
    if (found) return found
  }
}

function listedCall(node, names) {
  if (node.type === 'FunctionDeclaration' || node.type === 'VariableDeclarator' && fn(node.init)) return
  if (node.type === 'Identifier' && names.has(node.name)) return node.name
  if (declaration(node)) {
    for (const arg of [node.callee, ...node.arguments]) {
      if (!fn(arg)) {
        const found = listedCall(arg, names)
        if (found) return found
      }
    }
    return
  }
  if (node.type === 'CallExpression') {
    const c = node.callee
    if (c.type === 'MemberExpression') {
      const word = keyOf(c.property)
      if (methods.has(word) || word === 'fail' && c.object.name === 'test') return '.' + word
    } else if (c.name === 'skip' || c.name === 'fixme') return c.name
  }
  for (const child of children(node)) {
    const found = listedCall(child, names)
    if (found) return found
  }
}

// By name only. Keep all definitions and stop once no new name is found,
// including when the functions call one another in a circle.
function localNames(program) {
  const definitions = [], names = new Set()
  function collect(node) {
    if (node.type === 'FunctionDeclaration' && node.id) definitions.push([node.id.name, node.body])
    if (node.type === 'VariableDeclarator' && fn(node.init) && node.id.type === 'Identifier')
      definitions.push([node.id.name, node.init.body])
    for (const child of children(node)) collect(child)
  }
  collect(program)
  let size
  do {
    size = names.size
    for (const [name, body] of definitions)
      if (!names.has(name) && listedCall(body, names)) names.add(name)
  } while (size !== names.size)
  return names
}

function flag(kind, where, before, after, place, was, now) {
  const key = JSON.stringify([kind, where.map(a => a.shell), before, after])
  const priority = /\b(?:expect|assert)/.test(was + ' ' + now)
  // Keep the change in view even when a long call ends in an option.
  let first = 0
  while (first < was.length && was[first] === now[first]) first++
  function short(text) {
    if (text.length <= 160) return text
    const start = Math.max(0, Math.min(first - 60, text.length - 158))
    const end = start + 158
    return (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
  }
  const text = kind + ' — ' + place + ' — was: ' + short(was) + ' → now: ' + short(now)
  return { key, priority, text, reasons: [] }
}
function snippet(file, stmt, limit = Infinity) {
  const text = file.source.slice(stmt.start, stmt.end).replace(/\s+/g,' ')
  return text.length > limit ? text.slice(0, limit - 1) + '…' : text
}

function compare(path, old, next) {
  if (!next) return [flag('File deleted', [], [Array.from(old.imports.keys()), old.body.map(a => a.deep)],
    [], 'whole file', path, '(nothing)')]
  const flags = []
  const place = (file, stmt, where) => {
    const line = file.source.slice(0, stmt.start).split('\n').length
    return 'line ' + line + (where.length ? ' in ' + where.map(a => snippet(old, a.stmt, 45)).join(' › ') : '')
  }
  function importText(file, { stmt, spec }) {
    return spec ? snippet(file, spec) + ' from ' + snippet(file, stmt.source) : snippet(file, stmt)
  }
  for (const [key, entry] of old.imports) {
    if (next.imports.has(key)) continue
    const replacement = entry.local && [...next.imports].find(([, other]) => other.local === entry.local)
    flags.push(flag('Import changed or removed', [], key, replacement?.[0], place(old, entry.stmt, []),
      importText(old, entry), replacement ? importText(next, replacement[1]) : '(nothing)'))
  }
  function lost(a, now, where) {
    const replacement = now.map(b => snippet(next, b.stmt)).join(' ⏎ ')
    flags.push(flag('Changed or removed', where, a.deep, now.map(b => b.deep), place(old, a.stmt, where),
      snippet(old, a.stmt), replacement || '(nothing)'))
  }
  let names
  function added(b, where) {
    const why = jump(b.stmt) ?? listedCall(b.stmt, names ??= localNames(next.program))
    if (why) flags.push(flag('Added ' + why, where, null, [b.deep], place(next, b.stmt, where),
      '(nothing)', snippet(next, b.stmt)))
  }
  differences(old.body, next.body, [], lost, added)
  return flags
}

function describe(side, files, ref) {
  const count = [...files.values()].reduce((n, file) => n + file.tree.count, 0)
  return side + ': ' + files.size + (files.size === 1 ? ' file, ' : ' files, ') +
    count + (count === 1 ? ' statement' : ' statements') + ' (' + ref + ')'
}

function snapshot(base, commit, worktree = false) {
  let ancestor
  try { ancestor = git(['merge-base', base, commit]).trim() }
  catch { throw Error('Cannot find a common base. Fetch the full history of both branches.') }
  if (!worktree && ancestor === commit) throw Error('Empty comparison. The common base and head are the same commit.')
  const [old, next] = changes(ancestor, commit, worktree)
  const flags = new Map()
  for (const [path, version] of old) {
    const list = compare(path, version.tree, next.get(path)?.tree)
    if (list.length) flags.set(path, list)
  }
  return { flags, inventory: [describe('Base', old, ancestor), describe('Head', next, worktree ? 'working tree' : commit)] }
}

function reasons(base, head, flags, worktree) {
  // Include merge results but never inherit a reason from the supplied base.
  const log = git(['log', '-z', base + '..' + head, '--format=%H%n%(trailers:key=Test-change,valueonly,unfold)'])
  const paths = [...flags.keys()].sort((a,b) => b.length - a.length)
  const separator = /^(?:\s+[-—]\s+|\s*:\s*)/
  const explained = new Set(), notes = []
  for (const entry of log.split('\0')) {
    const [commit, ...lines] = entry.split(/\r?\n/)
    // One net comparison for all trailers here. A working edit never belongs to HEAD.
    let then = commit === head && !worktree ? flags : undefined
    for (const line of lines.filter(Boolean)) {
      const path = paths.find(p => line.startsWith(p) && separator.test(line.slice(p.length)))
      if (!path) {
        notes.push('Note — no matching flag for ' + line)
        continue
      }
      const reason = line.slice(path.length).replace(separator, '').trim()
      if (!/\p{L}/u.test(reason)) {
        notes.push('Note — reason has no word for ' + path)
        continue
      }
      explained.add(path)
      then ??= snapshot(base, commit).flags
      // Always pair from the first copy. Repeating a reason cannot add
      // permission for more copies than stood together at any one commit.
      const stood = (then.get(path) ?? []).map(item => item.key)
      let covered = 0
      for (const item of flags.get(path)) {
        const index = stood.indexOf(item.key)
        if (index === -1) continue
        stood.splice(index, 1)
        item.reasons.push(reason)
        covered++
      }
      if (!covered) notes.push('Note — no current flag matches this earlier reason for ' + line)
    }
  }
  return { explained, notes }
}

function print(lines) {
  // GitHub also understands the older ##[ ... ] syntax anywhere on a line.
  const safe = lines.map(line => line.replace(/[\x00-\x1f\x7f\u2028\u2029]/g,' ')
    .replace(/:{2,}/g, run => [...run].join(' ')).replace(/##\[/g,'# #['))
  console.log(safe.join('\n'))
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, '\n' + safe.map(l => '    ' + l).join('\n') + '\n')
}

// Follow the live branch, even for a comparison against another base.
// With renames off, a move includes the old path as a deletion. Neither
// history query needs any file contents in a blobless checkout.
function trialCount() {
  const live = git(['for-each-ref','--format=%(objectname)','refs/remotes/origin/main']).trim()
  if (!live) return 0
  const log = ['log','--first-parent','--no-renames']
  const start = git([...log, '--diff-filter=A','--format=%H',live,'--','raptor-port/scripts/test-guard.mjs'])
    .trim().split('\n').at(-1)
  if (!start) return 0
  const changes = git([...log, '--diff-filter=MDT','--name-only','-z','--format=%x00%H',start + '..' + live])
  return changes.split('\0\0').filter(entry => entry.slice(entry.indexOf('\n') + 1).split('\0').some(watched)).length
}

function trialReport() {
  if (typeof TRIAL === 'undefined') return []
  const today = process.env.NODE_TEST_CONTEXT && process.env.TESTGUARD_TODAY ||
    new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Singapore' })
  const n = trialCount()
  const lines = ['The test guard only reports. Trial: ' + n + ' of ' + TRIAL.changes + ' changes.']
  if (today >= TRIAL.end || n >= TRIAL.changes) lines.unshift('The trial is over and needs his decision.')
  return lines
}

function main(values) {
  const base = resolveRef(values.base ?? process.env.TESTGUARD_BASE ?? 'origin/main', 'base')
  const head = resolveRef(values.head ?? 'HEAD', 'head')
  if (values.worktree && values.head && head !== resolveRef('HEAD','head'))
    throw Error('--worktree needs the checked-out head.')
  const { flags, inventory } = snapshot(base, head, values.worktree)
  const { explained, notes } = reasons(base, head, flags, values.worktree)
  const needs = [...flags.keys()].filter(path => flags.get(path).some(item => !item.reasons.length))
  const entries = [...flags].flatMap(([path, list]) => list.map(item => ({ path, item })))
  const count = entries.length
  const lines = ['Test guard — ' + count + (count === 1 ? ' flag' : ' flags') +
    ' in ' + flags.size + (flags.size === 1 ? ' file' : ' files') +
    (needs.length ? '. A reason is needed.' : count ? '. Reasons supplied for review.' : '.'), ...inventory]
  let last
  for (const { path, item } of entries.sort((a,b) => b.item.priority - a.item.priority)) {
    if (path !== last) lines.push(path)
    last = path
    const label = item.reasons.length ? 'Covered — ' : explained.has(path) ? 'Needs a reason — ' : ''
    lines.push('  ' + label + item.text)
    for (const why of item.reasons) lines.push('    Reason — ' + why)
  }
  lines.push(...notes)
  if (needs.length) lines.push('If intentional, add these lines in the last paragraph of a commit message.',
    'A new commit is enough. Replace <reason> with a reason with a word in it.',
    ...needs.map(path => 'Test-change: ' + path + ' — <reason>'))
  return { lines, count, status: needs.length ? 1 : 0 }
}

let trial = [], values = {}
try {
  root = git(['rev-parse','--show-toplevel']).trimEnd()
  trial = trialReport()
  values = parseArgs({ options: {
    base: { type: 'string' }, head: { type: 'string' }, worktree: { type: 'boolean' },
  } }).values
  const parser = await import('rolldown/experimental')
  parseSync = parser.parseSync
  const result = main(values)
  print([...trial, ...result.lines])
  if (result.count && process.env.GITHUB_ACTIONS === 'true')
    console.log('::warning::Test changes flagged. See the job summary for flags and reasons.')
  process.exitCode = result.status
} catch (e) {
  process.exitCode = 2
  const base = values.base ?? process.env.TESTGUARD_BASE ?? 'origin/main'
  const head = values.worktree ? 'working tree' : values.head ?? 'HEAD'
  try {
    print([...trial, 'Test guard could not check. ' + e.message, 'Requested base: ' + base, 'Requested head: ' + head])
  } catch { console.error('Test guard could not write the job summary.') }
  if (process.env.GITHUB_ACTIONS === 'true') console.log('::warning::Test guard could not check. See the job summary.')
}
